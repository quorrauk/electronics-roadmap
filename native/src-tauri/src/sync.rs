// Native half of device sync (the logic is in app/js/sync-core.js and sync.js).
// GitHub: its sign-in pages don't answer web pages, so the two sign-in calls are made here.
// Home Wi-Fi: the phone listens, the PC looks for it and connects. Connections only ever go
// out from the PC, so Windows Firewall has nothing to ask about.
// Messages are already encrypted with the learner's sync code before they get here.
use std::collections::HashMap;
use std::io::{ErrorKind, Read, Write};
use std::net::{IpAddr, Ipv4Addr, SocketAddr, TcpListener, TcpStream, UdpSocket};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{mpsc, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, State};

const PORT: u16 = 47821;
const HELLO: &str = "SPARKBENCH-SYNC-1 ";
const MAX: usize = 24 * 1024 * 1024;
const WAIT: Duration = Duration::from_secs(20);

#[derive(Default)]
pub struct Lan {
    // The sync group this device answers to. None = not listening for anyone.
    tag: Mutex<Option<String>>,
    started: Mutex<bool>,
    waiting: Mutex<HashMap<u64, mpsc::Sender<String>>>,
    next: AtomicU64,
}

fn tag_ok(t: &str) -> bool {
    t.len() == 32 && t.bytes().all(|b| b.is_ascii_hexdigit())
}
fn fail<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}
async fn blocking<T: Send + 'static>(f: impl FnOnce() -> Result<T, String> + Send + 'static) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(fail)?
}

// ---------- GitHub sign-in (device flow: no password and no secret in the app) ----------
fn github(path: &str, form: &[(&str, &str)]) -> Result<String, String> {
    let agent: ureq::Agent = ureq::Agent::config_builder()
        .timeout_global(Some(WAIT))
        .https_only(true)
        .build()
        .into();
    agent
        .post(format!("https://github.com/login/{path}"))
        .header("accept", "application/json")
        .header("user-agent", "Sparkbench")
        .send_form(form.iter().copied())
        .map_err(fail)?
        .body_mut()
        .read_to_string()
        .map_err(fail)
}

#[tauri::command]
pub async fn gh_device_start(client_id: String) -> Result<String, String> {
    blocking(move || github("device/code", &[("client_id", &client_id), ("scope", "gist")])).await
}

#[tauri::command]
pub async fn gh_device_poll(client_id: String, device_code: String) -> Result<String, String> {
    blocking(move || {
        github(
            "oauth/access_token",
            &[
                ("client_id", &client_id),
                ("device_code", &device_code),
                ("grant_type", "urn:ietf:params:oauth:grant-type:device_code"),
            ],
        )
    })
    .await
}

// ---------- Home Wi-Fi ----------
// On the wire: the 32-character group tag, a 4-byte length, then that many bytes of text.
fn send_msg(s: &mut TcpStream, tag: &str, data: &str) -> std::io::Result<()> {
    s.write_all(tag.as_bytes())?;
    s.write_all(&(data.len() as u32).to_be_bytes())?;
    s.write_all(data.as_bytes())?;
    s.flush()
}
fn read_msg(s: &mut TcpStream, tag: &str) -> std::io::Result<String> {
    let mut head = [0u8; 36];
    s.read_exact(&mut head)?;
    let len = u32::from_be_bytes([head[32], head[33], head[34], head[35]]) as usize;
    if &head[..32] != tag.as_bytes() || len > MAX {
        return Err(ErrorKind::InvalidData.into());
    }
    let mut buf = Vec::new();
    s.take(len as u64).read_to_end(&mut buf)?;
    if buf.len() != len {
        return Err(ErrorKind::UnexpectedEof.into());
    }
    String::from_utf8(buf).map_err(|_| ErrorKind::InvalidData.into())
}
// Only ever talk to devices on the same local network.
fn local(ip: IpAddr) -> bool {
    match ip {
        IpAddr::V4(v) => v.is_private() || v.is_link_local() || v.is_loopback(),
        IpAddr::V6(_) => false,
    }
}

#[derive(Clone, serde::Serialize)]
struct Incoming {
    id: u64,
    data: String,
}

fn serve(app: &AppHandle, mut s: TcpStream, tag: &str) -> std::io::Result<()> {
    use tauri::Manager;
    s.set_nonblocking(false)?;
    s.set_read_timeout(Some(WAIT))?;
    s.set_write_timeout(Some(WAIT))?;
    let data = read_msg(&mut s, tag)?;
    let lan = app.state::<Lan>();
    let id = lan.next.fetch_add(1, Ordering::Relaxed);
    let (tx, rx) = mpsc::channel();
    lan.waiting.lock().unwrap().insert(id, tx);
    let sent = app.emit_to("main", "lan-message", Incoming { id, data });
    let reply = if sent.is_ok() { rx.recv_timeout(WAIT).ok() } else { None };
    lan.waiting.lock().unwrap().remove(&id);
    match reply {
        Some(r) => send_msg(&mut s, tag, &r),
        None => Err(ErrorKind::TimedOut.into()),
    }
}

// Start (or stop, with no tag) answering other devices in this sync group.
#[tauri::command]
pub fn lan_listen(app: AppHandle, lan: State<'_, Lan>, tag: Option<String>) -> Result<(), String> {
    if tag.as_deref().is_some_and(|t| !tag_ok(t)) {
        return Err("bad tag".into());
    }
    let on = tag.is_some();
    *lan.tag.lock().unwrap() = tag;
    let mut started = lan.started.lock().unwrap();
    if !on || *started {
        return Ok(());
    }
    let tcp = TcpListener::bind((Ipv4Addr::UNSPECIFIED, PORT)).map_err(fail)?;
    let udp = UdpSocket::bind((Ipv4Addr::UNSPECIFIED, PORT)).map_err(fail)?;
    *started = true;
    let app2 = app.clone();
    std::thread::spawn(move || {
        use tauri::Manager;
        let mut buf = [0u8; 128];
        loop {
            let Ok((n, from)) = udp.recv_from(&mut buf) else {
                std::thread::sleep(Duration::from_millis(200));
                continue;
            };
            let mine = app2.state::<Lan>().tag.lock().unwrap().clone();
            if let Some(t) = mine {
                if local(from.ip()) && buf[..n] == *format!("{HELLO}{t}").as_bytes() {
                    let _ = udp.send_to(&buf[..n], from);
                }
            }
        }
    });
    std::thread::spawn(move || {
        use tauri::Manager;
        // One at a time is plenty for a household, and means nobody can pile up connections.
        for s in tcp.incoming() {
            let Ok(s) = s else {
                std::thread::sleep(Duration::from_millis(200));
                continue;
            };
            let mine = app.state::<Lan>().tag.lock().unwrap().clone();
            if let (Some(t), Ok(from)) = (mine, s.peer_addr()) {
                if local(from.ip()) {
                    let _ = serve(&app, s, &t);
                }
            }
        }
    });
    Ok(())
}

#[tauri::command]
pub fn lan_reply(lan: State<'_, Lan>, id: u64, data: String) {
    if let Some(tx) = lan.waiting.lock().unwrap().remove(&id) {
        let _ = tx.send(data);
    }
}

// Call out on every network this device is on and wait for one device in the group to answer.
fn find(tag: &str, last: Option<IpAddr>) -> Option<IpAddr> {
    let sock = UdpSocket::bind((Ipv4Addr::UNSPECIFIED, 0)).ok()?;
    sock.set_broadcast(true).ok()?;
    sock.set_read_timeout(Some(Duration::from_millis(250))).ok()?;
    let msg = format!("{HELLO}{tag}");
    let mut to: Vec<IpAddr> = vec![Ipv4Addr::BROADCAST.into()];
    to.extend(last.filter(|ip| local(*ip)));
    for i in if_addrs::get_if_addrs().unwrap_or_default() {
        if let if_addrs::IfAddr::V4(v) = i.addr {
            to.extend(v.broadcast.map(IpAddr::V4));
        }
    }
    let end = Instant::now() + Duration::from_millis(2000);
    let mut again = Instant::now();
    let mut buf = [0u8; 128];
    while Instant::now() < end {
        if Instant::now() >= again {
            for ip in &to {
                let _ = sock.send_to(msg.as_bytes(), SocketAddr::new(*ip, PORT));
            }
            again += Duration::from_millis(700);
        }
        if let Ok((n, from)) = sock.recv_from(&mut buf) {
            if buf[..n] == *msg.as_bytes() && local(from.ip()) {
                return Some(from.ip());
            }
        }
    }
    None
}

#[derive(serde::Serialize)]
pub struct Reply {
    addr: String,
    data: String,
}

// Send one message to the other device and return its answer, or None if it isn't around.
#[tauri::command]
pub async fn lan_exchange(tag: String, last: Option<String>, data: String) -> Result<Option<Reply>, String> {
    if !tag_ok(&tag) || data.len() > MAX {
        return Err("bad message".into());
    }
    blocking(move || {
        let Some(ip) = find(&tag, last.and_then(|s| s.parse().ok())) else {
            return Ok(None);
        };
        let mut s = TcpStream::connect_timeout(&SocketAddr::new(ip, PORT), Duration::from_secs(5)).map_err(fail)?;
        s.set_read_timeout(Some(WAIT)).map_err(fail)?;
        s.set_write_timeout(Some(WAIT)).map_err(fail)?;
        send_msg(&mut s, &tag, &data).map_err(fail)?;
        let data = read_msg(&mut s, &tag).map_err(fail)?;
        Ok(Some(Reply { addr: ip.to_string(), data }))
    })
    .await
}

// ---------- Saving files on Android ----------
// Android's web view can't download files the app makes (backups, certificates), so write them
// to the phone's Download folder. Never overwrites: a number is added instead.
#[tauri::command]
pub async fn save_download(name: String, data: Vec<u8>) -> Result<String, String> {
    if !cfg!(target_os = "android") {
        return Err("Android only".into());
    }
    let ok = |c: char| c.is_ascii_alphanumeric() || "-_.".contains(c);
    if name.is_empty() || name.len() > 100 || name.starts_with('.') || !name.chars().all(ok) {
        return Err("bad file name".into());
    }
    blocking(move || {
        let dir = std::path::Path::new("/storage/emulated/0/Download");
        let (stem, ext) = name.rsplit_once('.').unwrap_or((&name, "txt"));
        for n in 0..100 {
            let file = if n == 0 { name.clone() } else { format!("{stem}-{n}.{ext}") };
            match std::fs::OpenOptions::new().write(true).create_new(true).open(dir.join(&file)) {
                Ok(mut f) => return f.write_all(&data).map(|_| file).map_err(fail),
                Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
                Err(e) => return Err(fail(e)),
            }
        }
        Err("too many copies".into())
    })
    .await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn messages_survive_the_trip_and_strangers_are_refused() {
        let tag = "ab".repeat(16);
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = l.local_addr().unwrap();
        let t2 = tag.clone();
        let h = std::thread::spawn(move || {
            let (mut s, _) = l.accept().unwrap();
            let got = read_msg(&mut s, &t2).unwrap();
            send_msg(&mut s, &t2, &got.to_uppercase()).unwrap();
            let (mut s, _) = l.accept().unwrap();
            assert!(read_msg(&mut s, &t2).is_err());
        });
        let mut s = TcpStream::connect(addr).unwrap();
        send_msg(&mut s, &tag, "hello").unwrap();
        assert_eq!(read_msg(&mut s, &tag).unwrap(), "HELLO");
        let mut s = TcpStream::connect(addr).unwrap();
        send_msg(&mut s, &"cd".repeat(16), "hello").unwrap();
        h.join().unwrap();
    }

    #[test]
    fn only_local_addresses() {
        assert!(local("192.168.1.20".parse().unwrap()));
        assert!(!local("8.8.8.8".parse().unwrap()));
    }
}
