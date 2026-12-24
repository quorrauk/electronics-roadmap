// Device sync: keeps progress the same on your PC and phone, through your own GitHub account
// (anywhere) and over home Wi-Fi (when both have Sparkbench open). Everything is locked with
// your sync code first. The joining-up rules are in sync-core.js; sockets are in native/ (sync.rs).
(function () {
  const S = window.EBSync, { $, esc } = EB, P = "ebench.";
  // Public id of the "Sparkbench" GitHub OAuth app (not a secret; Steveland registered it). Empty hides GitHub sign-in.
  const CLIENT_ID = "Ov23liWXVmTaX5BT52iY";
  const T = window.__TAURI__;
  const NATIVE = !!(T && T.core && EB.PLATFORM !== "web");
  const PHONE = EB.PLATFORM === "android";
  const OTHER = PHONE ? "PC" : "phone";
  const call = (cmd, args) => T.core.invoke(cmd, args);
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const popout = () => /popout|benchpop/.test(document.documentElement.className);

  // ---------- This device's sync state (its own database, so backups never include it) ----------
  let dbP = null;
  const db = () => dbP || (dbP = new Promise((ok, bad) => { const r = indexedDB.open("sparkbench-sync", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); }));
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, bad) => { const t = d.transaction("kv", mode), r = fn(t.objectStore("kv")); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => bad(t.error); }); };
  const load = (k) => tx("readonly", (s) => s.get(k));
  const save = (o) => tx("readwrite", (s) => { for (const [k, v] of Object.entries(o)) s.put(v, k); });
  const wipe = () => tx("readwrite", (s) => { for (const k of ["cfg", "doc", "shadow"]) s.delete(k); });
  // Safety copies, so a sync that goes wrong can be undone: one from before sync was first turned on,
  // and one a day from before the first change another device makes. The last three days are kept.
  // A reset keeps its own copy too, so it can be undone; the last two are kept.
  async function resetCopy(ids) {
    const list = await load("copies") || [], resets = list.filter((c) => c.reset);
    await save({ copies: [...list.filter((c) => !c.reset), { id: Date.now(), day: new Date().toISOString().slice(0, 10), reset: ids, data: EB.exportAll() }, ...resets.slice(0, 1)] });
  }
  async function snapshot(first) {
    const all = await load("copies") || [], resets = all.filter((c) => c.reset), list = all.filter((c) => !c.reset), day = new Date().toISOString().slice(0, 10);
    if (!first && list.some((c) => !c.first && c.day === day)) return;
    const days = list.filter((c) => !c.first).slice(0, first ? 3 : 2), firsts = list.filter((c) => c.first).slice(0, first ? 1 : 2);
    const copy = { id: Date.now(), day, first: !!first, data: EB.exportAll() };
    await save({ copies: first ? [copy, ...firsts, ...days, ...resets] : [...firsts, copy, ...days, ...resets] });
  }

  // cfg: { code, dev, joining, wifi, token, login, gist, lanAt, lanAddr, ghAt }
  let cfg = null, keys = null, doc = null, shadow = null, raw = null;
  let fresh = false, pending = false, pushed = "", etag = "", lastGh = 0, lastLan = 0, epoch = 0;
  let note = { gh: "", lan: "" }, redraw = null, touched = false;
  const saveCfg = () => save({ cfg });
  const tell = (k, m) => { note[k] = m; if (redraw) redraw(); };

  function readLocal() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + "p.")) data[k.slice(P.length + 2)] = localStorage.getItem(k); }
    return { profiles: EB.profiles(), data };
  }
  // Note what changed here since last time. Cheap when nothing did.
  async function record() {
    if (!cfg || cfg.joining) return false;
    const now = readLocal(), text = JSON.stringify(now);
    if (text === raw) return false;
    const flat = S.flatten(now.profiles, now.data);
    const lost = shadow.size > 5 && ![...flat.keys()].some((p) => p[0] === "p" && p[1] === S.SEP);
    if (lost) { pending = true; return false; } // storage was cleared: bring it back, don't delete it everywhere
    const n = S.record(doc, shadow, flat, cfg.dev, Date.now());
    shadow = flat; raw = text;
    if (n) await save({ doc, shadow });
    return n > 0;
  }
  // Put joined-up progress from the other device into the app.
  const QUIET = /^p\u001f[^\u001f]+\u001f(resume|lastStep|recentQ|listen)(\u001f|$)/;
  function calm() {
    if (EB.sfListen && EB.sfListen.mode === "play") return false;
    if (!touched) return true;
    const r = document.documentElement.dataset.route, a = document.activeElement;
    return (r === "home" || r === "badges") && !(a && /^(INPUT|TEXTAREA)$/.test(a.tagName));
  }
  // Straight after joining, load it without asking: that's what you pressed Join for.
  async function apply(force) {
    if (!cfg || cfg.joining) return;
    await record();
    const vals = S.values(doc);
    if (S.same(vals, shadow)) { pending = false; pill(); return; }
    const quiet = [...new Set([...vals.keys(), ...shadow.keys()])].every((k) => QUIET.test(k) || JSON.stringify(vals.get(k)) === JSON.stringify(shadow.get(k)));
    if (!quiet && !force && !fresh && !calm()) { pending = true; pill(); return; }
    const here = readLocal(), b = S.build(vals, here.data);
    if (!b.profiles.length) return;
    if (!quiet) try { await snapshot(false); } catch (e) { tell("gh", "Couldn't make a safety copy on this device, so new progress is waiting. Free some space, then try again."); return; }
    b.profiles.sort((x, y) => { const i = (p) => { const n = here.profiles.findIndex((q) => q.id === p.id); return n < 0 ? 1e6 : n; }; return i(x) - i(y); });
    const old = {};
    try {
      for (const k of Object.keys(here.data)) if (!S.SKIP.has(k.slice(k.indexOf(".") + 1)) && !(k in b.data)) { old[k] = here.data[k]; localStorage.removeItem(P + "p." + k); }
      for (const [k, v] of Object.entries(b.data)) if (v !== here.data[k]) { old[k] = here.data[k]; localStorage.setItem(P + "p." + k, v); }
      localStorage.setItem(P + "profiles", JSON.stringify(b.profiles));
    } catch (e) { // out of space: put everything back as it was
      for (const [k, v] of Object.entries(old)) { if (v === undefined) localStorage.removeItem(P + "p." + k); else localStorage.setItem(P + "p." + k, v); }
      tell("gh", "This device's storage is full, so progress from your " + OTHER + " couldn't be added."); return;
    }
    const now = readLocal(); shadow = S.flatten(now.profiles, now.data); raw = JSON.stringify(now);
    await save({ doc, shadow });
    pending = false;
    fresh = false;
    if (!quiet) { sessionStorage.setItem("ebench.synced", "1"); location.reload(); }
  }
  function pill() {
    let p = $("#sync-pill");
    if (!pending) { if (p) p.remove(); return; }
    if (p) return;
    p = document.createElement("button"); p.id = "sync-pill"; p.className = "btn small"; p.textContent = "🔄 New progress: tap to load";
    p.onclick = () => run(() => apply(true)); document.body.appendChild(p);
  }

  // Take in a document from another device. Returns true if this device learnt something.
  async function take(other) {
    if (!S.valid(other)) throw new Error("The other device sent something unreadable.");
    if (cfg.joining) {
      const now = readLocal();
      doc = S.join(other, S.flatten(now.profiles, now.data), cfg.dev, Date.now());
      shadow = S.flatten(now.profiles, now.data); raw = JSON.stringify(now);
      cfg.joining = false; pending = true; fresh = true;
      await save({ doc, shadow, cfg });
      return true;
    }
    await record();
    const was = await S.digest(doc), resets = S.newResets(doc, other);
    if (resets.length) await resetCopy(resets); // reset on the other device: keep a copy of what was here
    doc = S.merge(doc, other);
    if (await S.digest(doc) === was) return false;
    await save({ doc }); pending = true;
    return true;
  }

  // One job at a time, so nothing reads the document half way through a change.
  let queue = Promise.resolve();
  const run = (fn) => { const p = queue.then(fn); queue = p.catch(() => {}); return p; };

  // ---------- GitHub: one private gist in your own account ----------
  const NAME = "sparkbench-sync.json", DESC = "Sparkbench sync (encrypted, made by the Sparkbench app)", PART = 700000;
  async function gh(path, opts) {
    const o = Object.assign({ cache: "no-store" }, opts);
    o.headers = Object.assign({ accept: "application/vnd.github+json", authorization: "Bearer " + cfg.token }, o.headers);
    const r = await fetch("https://api.github.com" + path, o);
    if (r.status === 401) { cfg.token = cfg.login = cfg.gist = null; await saveCfg(); throw new Error("GitHub signed you out. Sign in again."); }
    if (r.status === 403 || r.status === 429) { lastGh = Date.now() + 5 * 60000; throw new Error("GitHub asked for a short break. Sync will try again in a few minutes."); }
    return r;
  }
  // Pictures are stored once each, in their own files, so a small change doesn't send them all again.
  const swapText = (v, fn) => typeof v === "string" ? fn(v) : Array.isArray(v) ? v.map((x) => swapText(x, fn)) : v && typeof v === "object" ? (typeof v.$pic === "string" && Object.keys(v).length === 1 ? fn(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swapText(x, fn)]))) : v;
  const swapDoc = (d, fn) => ({ v: 1, C: d.C, L: Object.fromEntries(Object.entries(d.L).map(([k, l]) => [k, l.length > 2 ? [l[0], l[1], swapText(l[2], fn)] : l])) });
  async function pictures(d) {
    const all = new Set(); swapDoc(d, (s) => { if (typeof s === "string" && s.length > 8000) all.add(s); return s; });
    const out = new Map(); for (const s of all) out.set(s, (await S.digest({ s, k: keys.tag })).slice(0, 32));
    return out;
  }
  const cut = (name, text) => { const out = {}; for (let i = 0; i * PART < text.length; i++) out[`${name}.${i}.txt`] = { content: text.slice(i * PART, (i + 1) * PART) }; return out; };
  function glue(files, name) { let s = ""; for (let i = 0; files[`${name}.${i}.txt`]; i++) { const f = files[`${name}.${i}.txt`]; if (f.truncated) throw new Error("The synced copy on GitHub is too big to read."); s += f.content; } if (!s) throw new Error("The synced copy on GitHub is missing a piece."); return s; }
  async function unpackGist(files) {
    const slim = await S.open(keys, glue(files, "progress")), need = new Set();
    swapDoc(slim, (x) => { if (typeof x !== "string") need.add(x.$pic); return x; });
    const have = new Map([...await pictures(doc || S.newDoc())].map(([s, h]) => [h, s]));
    for (const h of need) if (!have.has(h)) { if (!/^[0-9a-f]{32}$/.test(h)) throw new Error("bad picture"); have.set(h, await S.open(keys, glue(files, "picture-" + h))); }
    return swapDoc(slim, (x) => typeof x === "string" ? x : have.get(x.$pic));
  }
  async function packGist(files) {
    const pics = await pictures(doc), out = {};
    Object.assign(out, { [NAME]: { content: JSON.stringify({ app: "sparkbench", v: 1, group: keys.tag, note: "Locked with your sync code. Delete this gist to delete the synced copy." }, null, 1) } },
      cut("progress", await S.seal(keys, swapDoc(doc, (s) => pics.has(s) ? { $pic: pics.get(s) } : s))));
    const want = new Set(pics.values());
    for (const [s, h] of pics) if (!files[`picture-${h}.0.txt`]) Object.assign(out, cut("picture-" + h, await S.seal(keys, s)));
    for (const f of Object.keys(files)) if ((/^progress\./.test(f) && !out[f]) || (/^picture-/.test(f) && !want.has(f.slice(8, 40)))) out[f] = null;
    return out;
  }
  const groupOf = (g) => { try { return JSON.parse(g.files[NAME].content).group; } catch (e) { return null; } };
  async function findGist() {
    let others = 0;
    for (let page = 1; page < 30; page++) {
      const r = await gh("/gists?per_page=100&page=" + page); if (!r.ok) throw new Error("GitHub didn't answer properly (" + r.status + ").");
      const list = await r.json();
      for (const g of list) if (g.files[NAME]) { const f = await gh("/gists/" + g.id); if (f.ok && groupOf(await f.json()) === keys.tag) return g.id; others++; }
      if (list.length < 100) break;
    }
    if (cfg.joining) throw new Error(others ? "Your GitHub account has synced progress, but under a different sync code. Check the code." : `Nothing synced in this GitHub account yet. Sign in to GitHub in Sparkbench on your ${OTHER} first.`);
    return null;
  }
  async function syncGitHub() {
    const me = epoch;
    if (!cfg || !cfg.token) return;
    lastGh = Date.now();
    await record();
    if (!cfg.gist) { cfg.gist = await findGist(); etag = ""; await saveCfg(); }
    let files = {}, theirs = "";
    if (cfg.gist) {
      const r = await gh("/gists/" + cfg.gist, etag ? { headers: { "if-none-match": etag } } : {});
      if (r.status === 404) { cfg.token = cfg.login = cfg.gist = null; await saveCfg(); throw new Error("The synced copy on GitHub was deleted, so this device signed out of GitHub. Its progress is safe here."); }
      if (r.status === 304) { if (await S.digest(doc) === pushed) return done(); const again = await gh("/gists/" + cfg.gist); if (!again.ok) throw new Error("GitHub didn't answer properly (" + again.status + ")."); files = (await again.json()).files; }
      else { if (!r.ok) throw new Error("GitHub didn't answer properly (" + r.status + ")."); etag = r.headers.get("etag") || ""; files = (await r.json()).files; }
      const other = await unpackGist(files);
      if (me !== epoch) return;
      theirs = await S.digest(other);
      await take(other);
    }
    const mine = await S.digest(doc);
    if (mine !== theirs) {
      const body = JSON.stringify(Object.assign({ description: DESC, files: await packGist(files) }, cfg.gist ? {} : { public: false }));
      if (me !== epoch) return;
      const r = await gh(cfg.gist ? "/gists/" + cfg.gist : "/gists", { method: cfg.gist ? "PATCH" : "POST", body });
      if (!r.ok) throw new Error("GitHub couldn't save the synced copy (" + r.status + ").");
      const g = await r.json(); etag = "";
      if (!cfg.gist) cfg.gist = g.id;
    }
    pushed = mine;
    await done();
    async function done() { cfg.ghAt = Date.now(); await saveCfg(); tell("gh", ""); }
  }
  let signing = null;
  async function signIn(show) {
    const me = signing = {};
    const s = JSON.parse(await call("gh_device_start", { clientId: CLIENT_ID }));
    if (!s.user_code) throw new Error(s.error_description || "GitHub sign-in isn't available right now.");
    show(s.user_code, "https://github.com/login/device");
    let gap = (s.interval || 5) + 1; const end = Date.now() + (s.expires_in || 900) * 1000;
    while (Date.now() < end && signing === me && cfg) {
      await sleep(gap * 1000);
      let r; try { r = JSON.parse(await call("gh_device_poll", { clientId: CLIENT_ID, deviceCode: s.device_code })); } catch (e) { continue; } // offline while you're in the browser
      if (signing !== me || !cfg) return false;
      if (r.access_token) {
        cfg.token = r.access_token; const u = await gh("/user"); cfg.login = u.ok ? (await u.json()).login : "GitHub"; signing = null; await saveCfg(); return true;
      }
      if (r.error === "slow_down") gap += 5;
      else if (r.error !== "authorization_pending") throw new Error(r.error === "access_denied" ? "Sign-in was cancelled on GitHub." : r.error_description || "GitHub sign-in failed.");
    }
    if (signing === me) throw new Error("That sign-in code ran out. Try again.");
    return false;
  }

  // ---------- Home Wi-Fi ----------
  // PC: "hi, my progress has this fingerprint". Phone: "same", or its document. The PC joins them up and sends the result back.
  async function answer(m) {
    if (m.t === "hi") return cfg.joining ? { t: "need" } : (await record(), m.h === await S.digest(doc)) ? { t: "same" } : { t: "doc", doc };
    if (m.t === "doc") { await take(m.doc); return { t: "ok" }; }
    return { t: "no" };
  }
  async function wifiMessage(ev) {
    await run(async () => {
      let out;
      try { if (!cfg || !cfg.wifi) return; out = await S.seal(keys, await answer(await S.open(keys, ev.payload.data))); cfg.lanAt = Date.now(); await saveCfg(); tell("lan", ""); }
      catch (e) { return; } // not from one of our devices
      await call("lan_reply", { id: ev.payload.id, data: out });
    });
    run(() => apply()).catch(() => {});
  }
  async function syncWifi() {
    if (!cfg || !cfg.wifi || PHONE) return;
    lastLan = Date.now();
    const say = async (m) => { const r = await call("lan_exchange", { tag: keys.tag, last: cfg.lanAddr || null, data: await S.seal(keys, m) }); if (!r) return null; cfg.lanAddr = r.addr; return S.open(keys, r.data); };
    await record();
    const r = await say({ t: "hi", h: cfg.joining ? "" : await S.digest(doc) });
    if (!r) { tell("lan", `Your ${OTHER} isn't on this Wi-Fi with Sparkbench open right now.`); return; }
    if (r.t === "need" && cfg.joining) { tell("lan", "Both devices are waiting for progress. Turn sync off on one, then press Start sync there."); return; }
    if (r.t === "doc") { await take(r.doc); }
    if (r.t === "doc" || r.t === "need") await say({ t: "doc", doc });
    cfg.lanAt = Date.now(); await saveCfg(); tell("lan", "");
  }
  const listen = () => PHONE && NATIVE ? call("lan_listen", { tag: cfg && cfg.wifi ? keys.tag : null }).catch(() => tell("lan", "Couldn't listen on this Wi-Fi.")) : null;

  // ---------- When to sync ----------
  const oops = (k) => (e) => tell(k, (e && e.message) || String(e));
  async function tick(now) {
    if (!cfg || (document.hidden && !now)) return;
    const changed = await run(record), t = Date.now();
    if (cfg && cfg.token && navigator.onLine && (now || ((changed || pushed === "") && t > lastGh) || t - lastGh > 60000)) await run(syncGitHub).catch(oops("gh"));
    if (cfg && cfg.wifi && !PHONE && (now || changed || t - lastLan > 45000)) await run(syncWifi).catch((e) => { lastLan = 0; oops("lan")(e); }); // try again on the next tick
    await run(() => apply()).catch(oops("gh"));
  }
  let ticking = false;
  const tock = async (now) => { if (ticking && !now) return; ticking = true; try { await tick(now); } catch (e) { /* tried again next time */ } ticking = false; };
  async function begin() {
    if (!NATIVE || popout()) return;
    try { cfg = await load("cfg") || null; if (cfg) { keys = await S.keysFor(cfg.code); doc = await load("doc") || S.newDoc(); shadow = await load("shadow") || new Map(); } } catch (e) { cfg = null; }
    if (T.event) T.event.listen("lan-message", wifiMessage);
    if (sessionStorage.getItem("ebench.synced")) { sessionStorage.removeItem("ebench.synced"); EB.toast("🔄 Progress synced from your other device"); }
    if (redraw) redraw();
    listen(); tock(true);
    setInterval(() => tock(false), 20000);
  }
  for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => { touched = true; }, { capture: true, passive: true });
  window.addEventListener("hashchange", () => { if (pending) run(() => apply(true)).catch(() => {}); });
  document.addEventListener("visibilitychange", () => { if (cfg) tock(true); });
  window.addEventListener("online", () => { if (cfg) tock(true); });

  // ---------- Turning it on and off ----------
  async function turnOn(code) {
    const c = { code, dev: "d" + S.newCode().slice(0, 8), joining: false, wifi: true };
    keys = await S.keysFor(code); doc = S.newDoc(); shadow = new Map(); raw = null; pushed = etag = ""; epoch++;
    return c;
  }
  const start = () => run(async () => { await snapshot(true); cfg = await turnOn(S.newCode()); await record(); await save({ cfg, doc, shadow }); listen(); });
  const joinWith = (code) => run(async () => { await snapshot(true); const c = await turnOn(code); c.joining = true; cfg = c; await save({ cfg, doc, shadow }); listen(); });
  const stop = () => { cfg = null; signing = null; pending = false; pill(); epoch++; note = { gh: "", lan: "" }; listen(); return run(wipe); };
  // Going back turns sync off here first, so the older progress isn't merged straight back or sent anywhere.
  const goBack = (id) => run(async () => {
    const c = (await load("copies") || []).find((x) => x.id === id); if (!c) return;
    cfg = null; epoch++; pending = false; listen(); await wipe();
    const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + "p.")) ks.push(k); }
    const old = new Map([...ks, P + "profiles"].map((k) => [k, localStorage.getItem(k)]));
    try { ks.forEach((k) => localStorage.removeItem(k)); localStorage.setItem(P + "profiles", JSON.stringify(c.data.profiles)); EB.importAny(c.data); }
    catch (e) { for (const [k, v] of old) localStorage.setItem(k, v); throw e; }
    location.hash = "#home"; location.reload();
  });
  // Deleting data here must not delete it on your other devices, so sync lets go first.
  const deleteAll = EB.deleteAll;
  EB.deleteAll = () => { if (cfg) stop(); run(() => tx("readwrite", (s) => s.delete("copies"))); deleteAll(); };
  EB.syncOn = () => !!cfg;

  // ---------- Reset all ----------
  // Puts this profile back to the start on every synced device. Looks and the 18+ switch stay.
  const mineOf = (id) => Object.keys(localStorage).filter((k) => k.startsWith(P + "p." + id + ".") && !S.SKIP.has(k.slice((P + "p." + id + ".").length)));
  async function settle() { const now = readLocal(); shadow = S.flatten(now.profiles, now.data); raw = JSON.stringify(now); await save({ doc, shadow }); }
  const restart = (msg) => { sessionStorage.setItem("ebench.fresh", msg); location.hash = "#home"; location.reload(); };
  EB.resetAll = (keepKeys) => run(async () => {
    if (cfg && cfg.joining) throw new Error("This device is still waiting for progress from your other one. Let that finish, or turn sync off, then reset.");
    const id = EB.profile().id, keep = new Set(keepKeys || []);
    if (EB.built) EB.set("built", [...EB.built()]); // on the website, some ticks are only in the site's own list
    await record();
    try { await resetCopy([id]); } catch (e) { throw new Error("Couldn't make a safety copy, so nothing was reset. Free some space, then try again."); }
    for (const k of mineOf(id)) if (!keep.has(k.slice((P + "p." + id + ".").length))) localStorage.removeItem(k);
    if (EB.setSiteBuilt) EB.setSiteBuilt([]);
    if (cfg) { S.reset(doc, id, keep, cfg.dev, Date.now()); await settle(); }
    restart("🌱 All reset. This is your fresh start.");
  });
  EB.resetCopies = async () => (await load("copies") || []).filter((c) => c.reset && c.reset.includes(EB.profile().id)).map((c) => ({ id: c.id }));
  // Puts the profile back as it was. Sync sees that as ordinary changes, so it comes back everywhere.
  EB.undoReset = (copyId) => run(async () => {
    const list = await load("copies") || [], c = list.find((x) => x.id === copyId && x.reset); if (!c) return;
    await record();
    const id = EB.profile().id, pre = P + "p." + id + ".", old = new Map(mineOf(id).map((k) => [k, localStorage.getItem(k)]));
    try {
      for (const k of old.keys()) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(c.data.data)) if ((P + k).startsWith(pre) && !S.SKIP.has((P + k).slice(pre.length))) localStorage.setItem(P + k, v);
    } catch (e) { mineOf(id).forEach((k) => localStorage.removeItem(k)); for (const [k, v] of old) localStorage.setItem(k, v); throw new Error("This device's storage is full, so nothing was changed."); }
    if (EB.setSiteBuilt) EB.setSiteBuilt(EB.get("built", []));
    await record();
    await save({ copies: list.filter((x) => x !== c) });
    restart("↩️ Your progress is back.");
  });

  // ---------- Settings card ----------
  const ago = (t) => { if (!t) return "not yet"; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} minute${m === 1 ? "" : "s"} ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString("en-GB"); };
  EB.syncCardHtml = () => `<div class="card" id="sync-card"><h3>🔄 Sync your PC and phone</h3><div id="sync-in"></div></div>`;
  EB.wireSync = function (root) {
    const box = $("#sync-in", root); if (!box) return;
    let ask = false, showCode = false, sure = "", device = null, err = "";
    const on = (id, fn) => { const b = $("#" + id, box); if (b) b.onclick = async () => { err = ""; try { await fn(b); } catch (e) { err = (e && e.message) || String(e); } draw(); }; };
    const twice = (id, fn) => on(id, async () => { if (sure !== id) { sure = id; setTimeout(() => { if (sure === id) { sure = ""; draw(); } }, 4000); return; } sure = ""; await fn(); });
    const lab = (id, t) => sure === id ? "Tap again to confirm" : t;
    let copies = [];
    const getCopies = () => load("copies").then((l) => { copies = (l || []).filter((c) => !c.reset).map((c) => ({ id: c.id, day: c.day, first: c.first })); draw(true); }, () => {});
    const backHtml = () => !copies.length ? "" : `<details id="sy-back-box"><summary>Go back to earlier progress</summary><p class="hint">Safety copies kept on this device. Going back changes this device only, and turns sync off here.</p>
      ${copies.map((c) => `<div class="row"><button class="btn small ghost" id="sy-c${c.id}">${lab("sy-c" + c.id, `${new Date(c.day).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${c.first ? "before sync was turned on" : "before that day's first sync"}`)}</button></div>`).join("")}</details>`;
    const wireBack = () => { copies.forEach((c) => twice("sy-c" + c.id, () => goBack(c.id))); const d = $("#sy-back-box", box); if (d) { d.open = backOpen; d.ontoggle = () => { backOpen = d.open; }; } };
    let backOpen = false;
    // quiet: a background update. Leave the buttons alone if nothing changed, or a tap in progress would be lost.
    let shown = "";
    const paint = (html, quiet) => { if (quiet && html === shown) return false; shown = html; box.innerHTML = html; return true; };
    function draw(quiet) {
      quiet = quiet === true;
      if (!box.isConnected) { if (redraw === later) redraw = null; return; }
      if (document.activeElement && document.activeElement.id === "sy-code") return; // don't wipe what you're typing
      if (!NATIVE) { paint(`<p class="hint">Sync works in the PC and Android apps. In the browser, use a backup or a transfer code below.</p>`); return; }
      if (!cfg) {
        if (!paint(`<p class="hint">Keeps your progress the same on both devices by itself, through your own GitHub account or your home Wi-Fi. It's locked with a sync code that only your devices know.</p>
          ${ask ? `<label>Sync code from your other device <input id="sy-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKMN-PQRS"></label>
            <div class="row"><button class="btn" id="sy-join">Join</button><button class="btn ghost" id="sy-back">Cancel</button></div>`
          : `<div class="row"><button class="btn" id="sy-start">Start sync</button><button class="btn ghost" id="sy-have">I have a sync code</button></div>
            <p class="hint">Press <b>Start sync</b> on the device with your progress. Then use its code on the other one.</p>`}${backHtml()}${err ? `<p class="warn">${esc(err)}</p>` : ""}`, quiet)) return;
        on("sy-start", async () => { await start(); showCode = true; getCopies(); tock(true); });
        wireBack();
        on("sy-have", () => { ask = true; }); on("sy-back", () => { ask = false; });
        on("sy-join", async () => { const c = S.cleanCode($("#sy-code", box).value); if (!c) throw new Error("A sync code has 16 letters and numbers. Check it and try again."); await joinWith(c); ask = false; getCopies(); tock(true); });
        return;
      }
      const code = S.showCode(cfg.code);
      if (!paint(`${cfg.joining ? `<p class="warn">Waiting for your progress. ${CLIENT_ID ? "Sign in to GitHub below, or have" : "Have"} Sparkbench open on both devices on the same Wi-Fi.</p>` : ""}
        <p>Sync code: <b class="sb-mono" id="sy-show">${showCode ? code : "•••• •••• •••• ••••"}</b> <button class="btn small ghost" id="sy-eye">${showCode ? "Hide" : "Show"}</button></p>
        <p class="hint">On your other device: Settings → Sync → <b>I have a sync code</b>. Anyone with this code and your GitHub or Wi-Fi could read your progress, so keep it to yourself. Keep a copy: it can't be recovered.</p>
        ${CLIENT_ID ? `<h4>GitHub (works anywhere)</h4>${cfg.token ? `<p class="hint">Signed in as <b>${esc(cfg.login)}</b>. Last synced: ${ago(cfg.ghAt)}.</p><div class="row"><button class="btn small ghost" id="sy-out">Sign out</button><button class="btn small ghost danger" id="sy-del">${lab("sy-del", "Delete the copy on GitHub")}</button></div>`
          : device ? `<p>1. Copy this code: <b class="sb-mono sy-big">${esc(device.code)}</b> <button class="btn small ghost" id="sy-copy">📋 Copy</button></p><p>2. <a class="btn small" href="${device.url}" data-ext>Open GitHub</a> and paste it.</p><p class="hint">Then come back here. This page updates by itself.</p>`
          : `<p class="hint">Sparkbench can only reach your gists (GitHub's notes), where it keeps one private, encrypted file.</p><button class="btn small" id="sy-in">Sign in with GitHub</button>`}${note.gh ? `<p class="warn">${esc(note.gh)}</p>` : ""}` : ""}
        <h4>Home Wi-Fi</h4><label class="check-row"><input type="checkbox" id="sy-wifi"${cfg.wifi ? " checked" : ""}> Sync when both devices are on the same Wi-Fi with Sparkbench open</label>
        <p class="hint">Last synced: ${ago(cfg.lanAt)}.${cfg.wifi && note.lan ? " " + esc(note.lan) : ""}</p>
        ${err ? `<p class="warn">${esc(err)}</p>` : ""}
        <div class="row"><button class="btn" id="sy-now">🔄 Sync now</button><button class="btn ghost" id="sy-off">${lab("sy-off", "Turn sync off here")}</button></div>${backHtml()}`, quiet)) return;
      on("sy-eye", () => { showCode = !showCode; });
      on("sy-now", async (b) => { b.disabled = true; b.textContent = "Syncing…"; await tock(true); if (cfg && !cfg.joining) await run(() => apply(true)); });
      twice("sy-off", stop);
      on("sy-out", () => run(async () => { cfg.token = cfg.login = cfg.gist = null; note.gh = ""; await saveCfg(); }));
      twice("sy-del", () => run(async () => { if (!cfg.gist) return; const r = await gh("/gists/" + cfg.gist, { method: "DELETE" }); if (!r.ok && r.status !== 404) throw new Error("GitHub couldn't delete it (" + r.status + ")."); cfg.token = cfg.login = cfg.gist = null; await saveCfg(); EB.toast("Deleted from GitHub. Your progress is still on your devices."); }));
      on("sy-in", async () => { signIn((c, url) => { device = { code: c, url }; draw(); }).then((ok) => { device = null; draw(); if (ok) { EB.toast("Signed in to GitHub"); tock(true).then(draw); } }, (e) => { device = null; err = (e && e.message) || String(e); draw(); }); });
      on("sy-copy", () => navigator.clipboard.writeText(device.code).then(() => EB.toast("Copied"), () => EB.toast("Couldn't copy: type it in instead")));
      const w = $("#sy-wifi", box); w.onchange = async () => { cfg.wifi = w.checked; await saveCfg(); await listen(); if (w.checked) tock(true); };
      wireBack();
    }
    const later = () => draw(true);
    redraw = later; draw(); getCopies();
  };

  const freshMsg = sessionStorage.getItem("ebench.fresh");
  if (freshMsg) { sessionStorage.removeItem("ebench.fresh"); setTimeout(() => EB.toast(freshMsg), 300); }
  begin();
})();
