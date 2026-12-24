// Tries the real Android app on a connected emulator (or phone with USB debugging):
// it starts, the native parts answer, and home Wi-Fi sync works with this script playing the PC.
// Run by .github/workflows/android.yml after a debug build. Needs adb.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { _android } from "playwright";
const adb = (...a) => execFileSync("adb", a, { encoding: "utf8", maxBuffer: 64e6 });
// Reading the log fails half way ("Unexpected EOF") if a busy emulator writes over the part being read,
// so give it a big buffer and read again when that happens.
adb("logcat", "-G", "16M");
const readLog = (...a) => {
  for (let i = 1; ; i++) try { return adb("logcat", "-d", ...a); } catch (e) { if (i === 5) throw e; console.log("reading the log again"); }
};
// Slow CI emulators show "Pixel Launcher isn't responding" over the app, and that box takes the key presses.
// Hiding the boxes hides ours too, so the end of the run looks in the log for our app freezing or crashing.
adb("shell", "settings", "put", "global", "hide_error_dialogs", "1");
const PKG = "io.github.quorrauk.sparkbench", OUT = "android-shots";
fs.mkdirSync(OUT, { recursive: true });
const errors = [], expect = (ok, m) => { console.log(ok ? "ok  " : "FAIL", m); if (!ok) errors.push(m); };
globalThis.window = globalThis;
(0, eval)(fs.readFileSync(new URL("../app/js/sync-core.js", import.meta.url), "utf8"));
const S = globalThis.EBSync, sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

const dir = "native/src-tauri/gen/android/app/build/outputs/apk";
const find = (re) => fs.readdirSync(dir, { recursive: true }).find((f) => re.test(f));
// The release build leaves out unused code and can't be inspected, so just check that it starts and stays up.
const release = find(/release(?!.*unsigned).*\.apk$/);
if (release) {
  adb("install", "-r", path.join(dir, release)); adb("logcat", "-c");
  adb("shell", "am", "start", "-W", "-n", `${PKG}/.MainActivity`); await sleep(15000);
  let pid = ""; try { pid = adb("shell", "pidof", PKG).trim(); } catch { /* not running */ }
  expect(!!pid && !/FATAL EXCEPTION/.test(readLog()), "the release build starts and stays up");
  adb("uninstall", PKG);
}
const apk = find(/-debug\.apk$/);
adb("install", "-r", path.join(dir, apk));
adb("shell", "am", "start", "-W", "-n", `${PKG}/.MainActivity`);
// Connecting to the app's page can hang for good, with no error, so give each try a time limit.
const within = (ms, job) => { let t; return Promise.race([job, new Promise((_, no) => { t = setTimeout(() => no(new Error("no answer: connection closed")), ms); })]).finally(() => clearTimeout(t)); };
console.log("test build started, connecting to it");
let [device] = await within(60000, _android.devices());
// After a restart, Playwright can hand back the old, closed page for a moment, so ask again until it's a live one.
const open = async () => {
  for (let i = 0; ; i++) {
    try {
      const p = await within(45000, device.webView({ pkg: PKG }).then((v) => v.page()));
      await p.waitForFunction(() => window.EB && document.querySelector("#s-home h1, #s-home .card"), null, { timeout: 60000 });
      return p;
    } catch (e) { if (i > 14 || !/closed|destroyed|navigation/i.test(e.message)) throw e;
      console.log("connecting to the app again:", e.message.split("\n")[0]);
      if (/no answer/.test(e.message)) {   // start afresh: Playwright remembers the connection that hung
        within(5000, device.close()).catch(() => {});
        [device] = await within(45000, _android.devices());
      }
      await sleep(1000);
    }
  }
};
const shot = async (n) => { await sleep(600); await device.screenshot({ path: `${OUT}/${n}.png` }); };
try {
  let page = await open();
  page.on("pageerror", (e) => errors.push("page error: " + e.message));
  expect(await page.evaluate(() => EB.PLATFORM) === "android", "the app knows it's on Android");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "home fits the screen width");
  // The system bars take some of the screen's height; the app must sit between them, not underneath.
  const high = +adb("shell", "wm", "size").match(/x(\d+)/)[1], app = await page.evaluate(() => innerHeight * devicePixelRatio);
  expect(app < high - 60 && app > high * 0.8, `the app stays clear of the system bars (${Math.round(app)} of ${high} pixels)`);
  await shot("home");

  // Earn something, save a file, use the back button.
  await page.evaluate(() => { EB.addXP(100); location.hash = "#settings"; });
  await page.waitForSelector("#bk-all"); await page.evaluate(() => document.querySelector("#bk-all").click()); await sleep(1500);
  expect(/sparkbench-all-profiles/.test(adb("shell", "ls", "/sdcard/Download")), "a backup lands in the Download folder");
  const focus = () => (adb("shell", "dumpsys", "window").match(/mCurrentFocus=.*/) || [""])[0];
  // A box that was up before they were hidden closes when the frozen app behind it is stopped.
  const frozen = (focus().match(/Not Responding: ([\w.]+)/) || [])[1];
  if (frozen && frozen !== PKG) { console.log("closing the emulator's own frozen app:", frozen); adb("shell", "am", "force-stop", frozen); await sleep(2000); }
  const before = focus(); // if this isn't the app, something of Android's own is on top and gets the key instead
  adb("shell", "input", "keyevent", "4");
  const back = await page.waitForFunction(() => location.hash !== "#settings", null, { timeout: 10000 }).then(() => true, () => false);
  expect(back, `the back button goes back inside the app (in front: ${before})`);

  // The phone's own voices, through the same speechSynthesis the PC has.
  const spoke = await page.evaluate(async () => {
    if (!window.SparkVoice) return "no voice bridge";
    for (let i = 0; i < 60 && !speechSynthesis.getVoices().length; i++) await new Promise((ok) => setTimeout(ok, 500));
    const n = speechSynthesis.getVoices().length; if (!n) return "no voices";
    return new Promise((ok) => { const u = new SpeechSynthesisUtterance("Hello."); u.onend = () => ok("said it, " + n + " voices"); u.onerror = (e) => ok("error " + e.error); speechSynthesis.speak(u); setTimeout(() => ok("never finished"), 30000); });
  });
  expect(/^said it/.test(spoke), "read aloud works: " + spoke);

  // Start sync on the phone, then act as the PC on the same network.
  await page.evaluate(() => { location.hash = "#settings"; });
  await page.waitForSelector("#sy-start"); await page.evaluate(() => document.querySelector("#sync-card").scrollIntoView()); await shot("sync-off");
  await page.click("#sy-start"); await page.waitForSelector("#sy-show"); await shot("sync-on");
  // GitHub sign-in: the real app id gives a real one-time code to type in (nobody signs in here).
  await page.click("#sy-in"); await page.waitForSelector("#sy-copy", { timeout: 30000 }).catch(() => {});
  const card = await page.evaluate(() => (document.querySelector(".sy-big") || document.querySelector("#sync-in")).textContent.replace(/\s+/g, " "));
  expect(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(card), "GitHub gives a sign-in code" + (card.length > 12 ? ". The card says: " + card.slice(300) : ""));
  const keys = await S.keysFor(S.cleanCode(await page.innerText("#sy-show")));
  adb("forward", "tcp:47821", "tcp:47821");
  const say = (m) => S.seal(keys, m).then((data) => new Promise((ok, bad) => {
    const s = net.connect(47821, "127.0.0.1"), len = Buffer.alloc(4), got = []; len.writeUInt32BE(data.length);
    s.setTimeout(30000, () => s.destroy(new Error("no answer from the phone")));
    s.on("connect", () => s.write(Buffer.concat([Buffer.from(keys.tag), len, Buffer.from(data)])));
    s.on("data", (d) => got.push(d)); s.on("error", bad);
    s.on("end", () => { const b = Buffer.concat(got); if (b.length < 36) return bad(new Error("empty answer")); S.open(keys, b.subarray(36).toString()).then(ok, bad); });
  }));
  const r = await say({ t: "hi", h: "" });
  expect(r.t === "doc" && S.valid(r.doc), "the phone sends its progress over the network");
  const vals = S.values(r.doc), xp = vals.get(["p", "main", "xp"].join(S.SEP));
  expect(xp >= 100, "the phone's XP is in it: " + xp);
  const flat = new Map(vals); flat.set(["p", "main", "xp"].join(S.SEP), xp + 40); flat.set(["p", "main", "built", '="timer-555"'].join(S.SEP), 1);
  S.record(r.doc, vals, flat, "dPC", Date.now());
  await page.evaluate(() => { location.hash = "#home"; });
  expect((await say({ t: "doc", doc: r.doc })).t === "ok", "the phone accepts the PC's progress");
  await sleep(4000); page = await open();
  expect(await page.evaluate(() => EB.get("xp", 0)) >= xp + 40, "the PC's XP shows on the phone");
  expect((await page.evaluate(() => EB.get("built", []))).includes("timer-555"), "the PC's build shows on the phone");

  // Everything is still there after closing the app.
  adb("shell", "am", "force-stop", PKG); adb("shell", "am", "start", "-W", "-n", `${PKG}/.MainActivity`); page = await open();
  expect(await page.evaluate(() => EB.get("xp", 0)) >= xp + 40, "progress survives a restart");
  for (const s of ["learn", "sandbox", "scanner", "sparkfall"]) { await page.evaluate((h) => { location.hash = "#" + h; }, s); await sleep(700); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), s + " fits the screen width"); await shot(s); }
} catch (e) {
  errors.push(String(e && e.stack || e));
  await device.screenshot({ path: `${OUT}/failure.png` }).catch(() => {});
  fs.writeFileSync(`${OUT}/logcat.txt`, readLog("-t", "1500"));
}
const log = readLog(), name = PKG.replaceAll(".", "\\.");
expect(!new RegExp(`ANR in ${name}|FATAL EXCEPTION.*\\n.*Process: ${name}`).test(log), "the app never froze or crashed");
adb("shell", "settings", "delete", "global", "hide_error_dialogs");
await within(10000, device.close()).catch(() => {});
if (errors.length) { console.error("\n" + errors.join("\n")); process.exit(1); }
console.log("android: all checks passed");
process.exit(0);
