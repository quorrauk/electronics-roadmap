// Browser test of device sync: a pretend PC and phone, a pretend GitHub and a pretend home Wi-Fi.
// The native side is faked here; its own tests are in native/src-tauri/src/sync.rs. Run: node tests/sync-e2e.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
let pw;
try { pw = await import("playwright"); } catch { pw = createRequire(path.join(process.env.NODE_PATH || ".", "_.js"))("playwright"); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../app");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)), f = p.endsWith("/") ? p + "index.html" : p;
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  // Never use the real GitHub app id in the test.
  res.end(f.endsWith("sync.js") ? fs.readFileSync(f, "utf8").replace(/const CLIENT_ID = "[^"]*"/, 'const CLIENT_ID = "test"') : fs.readFileSync(f));
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const errors = [], expect = (ok, msg) => { if (!ok) errors.push(msg); };
const browser = await pw.chromium.launch();

// Pretend GitHub: one account's gists.
const gists = new Map(); let ver = 0, writes = 0, polls = 0;
async function github(route) {
  const q = route.request(), u = new URL(q.url()), id = u.pathname.split("/")[2];
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, if-none-match", "access-control-allow-methods": "*", "access-control-expose-headers": "ETag" };
  const send = (status, json, h) => route.fulfill({ status, headers: { ...cors, ...h }, contentType: "application/json", body: json === undefined ? "" : JSON.stringify(json) });
  if (q.method() === "OPTIONS") return send(204);
  if (u.pathname.includes("/releases/")) return send(404, {});
  if (q.headers().authorization !== "Bearer tok") return send(401, {});
  if (u.pathname === "/user") return send(200, { login: "steve" });
  if (!id && q.method() === "GET") return send(200, u.searchParams.get("page") === "1" ? [...gists.values()] : []);
  if (!id) { const b = q.postDataJSON(); expect(b.public === false, "gist must be private"); const g = { id: "g" + ++ver, v: ver, files: {} }; Object.assign(g.files, b.files); gists.set(g.id, g); writes++; return send(201, g); }
  const g = gists.get(id); if (!g) return send(404, {});
  if (q.method() === "DELETE") { gists.delete(id); return send(204); }
  if (q.method() === "PATCH") { for (const [k, v] of Object.entries(q.postDataJSON().files)) if (v === null) delete g.files[k]; else g.files[k] = v; g.v = ++ver; writes++; return send(200, g); }
  if (q.headers()["if-none-match"] === `"${g.v}"`) return send(304);
  return send(200, g, { etag: `"${g.v}"` });
}
const UA = "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36";
let phone = null, wifiOn = false; const replies = new Map(); let msg = 0;
async function device(name) {
  const ctx = await browser.newContext(name === "phone" ? { userAgent: UA, viewport: { width: 400, height: 860 } } : { viewport: { width: 1280, height: 800 } });
  await ctx.route("https://api.github.com/**", github);
  await ctx.exposeFunction("nativeCall", async (cmd, a) => {
    if (cmd === "gh_device_start") return JSON.stringify({ user_code: "WDJB-MJHT", device_code: "d", interval: -1, expires_in: 900 });
    if (cmd === "gh_device_poll") return JSON.stringify(++polls % 2 ? { error: "authorization_pending" } : { access_token: "tok" });
    if (cmd === "lan_reply") { const r = replies.get(a.id); replies.delete(a.id); if (r) r(a.data); return null; }
    if (cmd === "lan_exchange") {
      if (!wifiOn || !phone || !/^[0-9a-f]{32}$/.test(a.tag)) return null;
      const id = ++msg, got = new Promise((ok) => { replies.set(id, ok); setTimeout(() => ok(null), 5000); });
      await phone.evaluate((p) => window.lanMessage({ payload: p }), { id, data: a.data });
      const data = await got; return data ? { addr: "192.168.1.9", data } : null;
    }
    return null;
  });
  await ctx.addInitScript(() => {
    window.__TAURI_INTERNALS__ = {};
    window.__TAURI__ = { core: { invoke: (c, a) => window.nativeCall(c, a) }, event: { listen: async (n, f) => { window.lanMessage = f; } }, opener: { openUrl: async () => {} } };
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/40[14]|Failed to load/.test(m.text())) errors.push(`${name} console: ${m.text()}`); });
  await page.goto(base + "#home"); await page.waitForTimeout(400);
  return page;
}
// The page may reload under us as progress arrives; try again when it does.
const steady = async (fn) => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i > 8 || !/context was destroyed|navigation/i.test(e.message)) throw e; await new Promise((ok) => setTimeout(ok, 250)); } } };
const settings = (p) => steady(async () => { await p.evaluate(() => { location.hash = "#settings"; }); await p.waitForSelector("#sy-start, #sy-now"); });
const xp = (p) => steady(() => p.evaluate(() => EB.get("xp", 0)));
// Reloads happen when progress arrives, so keep asking until it's true.
const until = async (p, fn, what) => { for (let i = 0; i < 60; i++) { try { if (await p.evaluate(fn)) return; } catch { /* reloading */ } await p.waitForTimeout(150); } errors.push("timed out: " + what); };
const now = async (p) => { await settings(p); await p.click("#sy-now"); await p.waitForTimeout(700); await p.waitForLoadState(); };

const pc = await device("pc"); phone = await device("phone");
await pc.evaluate(() => { EB.addXP(200); EB.set("learn", { "b-ohm": 3 }); EB.set("notes", { "#home": { text: "from the PC", at: "2026-12-23", pics: [{ img: "data:image/png;base64," + "A".repeat(20000), at: "x" }] } }); EB.setPref("adult18", true); });
await settings(pc); await pc.click("#sy-start"); await pc.waitForSelector("#sy-show");
const code = (await pc.innerText("#sy-show")).trim();
expect(/^\w{4}-\w{4}-\w{4}-\w{4}$/.test(code), "no sync code shown: " + code);
if (process.env.SHOTS) await pc.screenshot({ path: process.env.SHOTS + "/sync-pc.png" });

// GitHub: sign in on both, and the phone picks everything up.
await pc.click("#sy-in"); await pc.waitForSelector("#sy-out", { timeout: 15000 });
for (let i = 0; i < 40 && !gists.size; i++) await pc.waitForTimeout(100);
expect(gists.size === 1, "the PC didn't save to GitHub");
const stored = JSON.stringify([...gists.values()]);
expect(!/b-ohm|from the PC|AAAAAAAA/.test(stored), "progress on GitHub isn't encrypted");
expect(!stored.includes(code.replace(/-/g, "")), "the sync code was sent to GitHub");
await settings(phone); await phone.click("#sy-have"); await phone.fill("#sy-code", code.toLowerCase());
if (process.env.SHOTS) await phone.screenshot({ path: process.env.SHOTS + "/sync-phone-join.png" });
await phone.click("#sy-join"); await phone.waitForSelector("#sy-in");
await phone.click("#sy-in"); await phone.waitForSelector("#sy-copy");
if (process.env.SHOTS) await phone.screenshot({ path: process.env.SHOTS + "/sync-phone-signin.png" });
await phone.waitForFunction(() => document.querySelector("#sy-out"), null, { timeout: 15000 }).catch(() => {});
await phone.waitForTimeout(500);
await now(phone);
await until(phone, () => EB.get("learn", {})["b-ohm"] === 3, "phone gets the PC's lessons through GitHub");
expect(await phone.evaluate(() => EB.get("notes", {})["#home"].pics[0].img.length) === 20022, "picture didn't arrive whole");
expect(!(await phone.evaluate(() => EB.prefs().adult18)), "the 18+ switch must not sync");

// Both earn XP while apart: it adds up on both.
await now(pc); await now(phone); await now(pc);
const x0 = await xp(pc); expect(x0 === await xp(phone), `XP differs after joining: ${x0} and ${await xp(phone)}`);
await pc.evaluate(() => EB.addXP(30, null, true)); await phone.evaluate(() => EB.addXP(12, null, true));
await now(pc); await now(phone); await now(pc);
expect(await xp(pc) === x0 + 42 && await xp(phone) === x0 + 42, `XP should be ${x0 + 42}: PC ${await xp(pc)}, phone ${await xp(phone)}`);
const w = writes; await now(pc); await now(phone); expect(writes === w, "syncing with nothing new still wrote to GitHub");

// Wi-Fi only: sign the phone out of GitHub.
await settings(phone); await phone.click("#sy-out"); await phone.waitForSelector("#sy-in"); wifiOn = true;
await phone.evaluate(() => EB.addXP(5, null, true)); await pc.evaluate(() => EB.addXP(3, null, true));
await now(pc); await phone.evaluate(() => { location.hash = "#home"; });
await until(pc, `EB.get("xp",0) === ${x0 + 50}`, "Wi-Fi sync on the PC"); await until(phone, `EB.get("xp",0) === ${x0 + 50}`, "Wi-Fi sync on the phone");

// In the middle of something: don't reload, offer a button instead.
await phone.waitForTimeout(1200); // let the last reload finish
await steady(() => phone.evaluate(() => { location.hash = "#learn/mix"; })); await phone.waitForTimeout(100); await phone.mouse.click(200, 300);
await steady(() => pc.evaluate(() => EB.addXP(7, null, true)));
for (let i = 0; i < 4 && !(await phone.locator("#sync-pill").count()); i++) await now(pc);
await phone.waitForSelector("#sync-pill", { timeout: 6000 }).catch(() => errors.push("no 'new progress' button in the middle of a lesson"));
if (process.env.SHOTS) await phone.screenshot({ path: process.env.SHOTS + "/sync-phone-pill.png" });
await phone.click("#sync-pill").catch(() => {}); await until(phone, `EB.get("xp",0) === ${x0 + 57}`, "loading from the button");

// A sync that went wrong can be undone: the phone goes back to before sync, and the PC isn't touched.
await settings(phone); await phone.click("#sy-back-box summary"); await phone.waitForTimeout(100);
expect(await phone.locator('[id^="sy-c1"]').count() === 2, "expected two safety copies: before sync, and today's");
if (process.env.SHOTS) await phone.screenshot({ path: process.env.SHOTS + "/sync-phone-copies.png" });
const first = phone.locator('[id^="sy-c1"]', { hasText: "before sync was turned on" }); await first.click(); await phone.locator('[id^="sy-c1"]', { hasText: "Tap again" }).click();
await until(phone, `EB.get("xp",0) < 50 && !EB.syncOn() && !EB.get("learn",{})["b-ohm"]`, "going back to before sync"); await now(pc);
expect(await xp(pc) === x0 + 57, "going back on the phone changed the PC");
await settings(phone); await phone.click("#sy-have"); await phone.fill("#sy-code", code); await phone.click("#sy-join"); await phone.waitForSelector("#sy-now"); await now(pc);
await until(phone, `EB.get("xp",0) === ${x0 + 57}`, "joining again after going back");

// (A fresh start earns the 10 XP daily visit again, like a new learner, on each device.)
// Reset all on the PC starts the phone afresh too, even with unsent work there; undo brings it back on both.
await steady(() => phone.evaluate(() => { EB.addXP(4, null, true); location.hash = "#home"; })); await now(pc); await now(phone); await now(pc);
const full = await xp(pc);
await steady(() => phone.evaluate(() => EB.addXP(9, null, true)));
await settings(pc); expect(await pc.locator("#rs-go").isHidden(), "reset must ask first");
await pc.click("#rs-open"); if (process.env.SHOTS) { await pc.locator("#rs-card").screenshot({ path: process.env.SHOTS + "/reset-pc.png" }); await settings(phone); await phone.click("#rs-open"); await phone.locator("#rs-card").screenshot({ path: process.env.SHOTS + "/reset-phone.png" }); await phone.click("#rs-no"); }
await pc.click("#rs-go"); await until(pc, `location.hash === "#home" && EB.get("xp",0) <= 20 && !EB.get("learn",{})["b-ohm"]`, "reset on the PC"); await pc.waitForTimeout(1000); // the app reloads
expect(await pc.evaluate(() => EB.prefs().adult18 && EB.syncOn()), "reset should leave the 18+ switch and sync alone");
await steady(() => phone.evaluate(() => { location.hash = "#home"; })); await now(pc); await now(pc);
await until(phone, `EB.get("xp",0) <= 20 && !EB.get("learn",{})["b-ohm"] && !EB.get("notes",{})["#home"]`, "reset reaches the phone");
await now(pc); expect(await xp(pc) <= 20, // 10 for today's visit on each device
  "the phone's old progress undid the reset: " + await xp(pc));
await settings(phone); await phone.waitForSelector("[data-undo]"); expect(await phone.locator("[data-undo]").count() === 1, "phone should keep a copy from before the reset");
await settings(pc); await pc.waitForSelector("[data-undo]"); await pc.click("[data-undo]"); await pc.click("[data-undo]");
await until(pc, `location.hash === "#home" && EB.get("xp",0) === ${full} && EB.get("learn",{})["b-ohm"] === 3`, "undo on the PC"); await pc.waitForTimeout(1000); await now(pc); await now(pc);
await until(phone, `EB.get("xp",0) === ${full} && EB.get("learn",{})["b-ohm"] === 3`, "undo reaches the phone");
await steady(() => phone.evaluate(() => { location.hash = "#home"; })); await now(pc);

// Deleting everything on the phone leaves the PC alone.
await settings(phone); await phone.click("#st-del"); await phone.click("#st-del"); await phone.waitForTimeout(400);
expect(await xp(phone) === 0, "phone data not deleted"); await now(pc); await now(pc);
expect(await xp(pc) === full, "deleting on the phone deleted the PC's progress");
await settings(pc); await pc.click("#sy-del"); await pc.click("#sy-del"); await pc.waitForSelector("#sy-in"); expect(gists.size === 0, "the GitHub copy wasn't deleted");
await browser.close(); server.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("sync e2e: GitHub and Wi-Fi sync passed between a pretend PC and phone");
process.exit(0);
