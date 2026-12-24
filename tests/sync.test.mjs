// Tests for joining up progress from several devices (app/js/sync-core.js).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
globalThis.window = globalThis;
(0, eval)(fs.readFileSync(new URL("../app/js/sync-core.js", import.meta.url), "utf8"));
const S = globalThis.EBSync;

// A pretend device: saved data, its copy of the shared document, and what it last recorded.
let clock = 1000;
class Device {
  constructor(id, data = {}, profiles = [{ id: "main", name: "Me", avatar: "🤖" }]) { this.id = id; this.profiles = profiles; this.data = {}; for (const [k, v] of Object.entries(data)) this.set(k, v); }
  set(k, v) { this.data["main." + k] = JSON.stringify(v); }
  get(k) { const t = this.data["main." + k]; return t === undefined ? undefined : JSON.parse(t); }
  flat() { return S.flatten(this.profiles, this.data); }
  start() { this.doc = S.newDoc(); this.shadow = new Map(); this.record(); }
  joinTo(other) { this.doc = S.join(other.send(), this.flat(), this.id, clock++); this.apply(); }
  record() { S.record(this.doc, this.shadow, this.flat(), this.id, clock++); this.shadow = this.flat(); }
  apply() {
    const b = S.build(S.values(this.doc), this.data);
    const keep = Object.fromEntries(Object.entries(this.data).filter(([k]) => S.SKIP.has(k.split(".")[1])));
    this.profiles = b.profiles; this.data = { ...keep, ...b.data }; this.shadow = this.flat();
    assert.ok(S.same(this.shadow, S.values(this.doc)), "saved data and document agree after applying");
  }
  send() { this.record(); return JSON.parse(JSON.stringify(this.doc)); }
  recv(doc) { this.record(); this.doc = S.merge(this.doc, doc); this.apply(); }
}
const swap = (a, b) => { b.recv(a.send()); a.recv(b.send()); };
const agree = async (a, b) => { assert.equal(await S.digest(a.doc), await S.digest(b.doc)); };
const pair = (pcData, phoneData) => { const pc = new Device("pc", pcData), ph = new Device("ph", phoneData); pc.start(); ph.joinTo(pc); pc.recv(ph.send()); return [pc, ph]; };

test("XP earned on both devices while apart adds up", async () => {
  const [pc, ph] = pair({ xp: 100, stats: { scans: 3, bestStreak: 4 }, learn: { "b-ohm": 2 } }, {});
  assert.equal(ph.get("xp"), 100);
  pc.set("xp", 150); ph.set("xp", 120);
  pc.set("stats", { scans: 5, bestStreak: 6 }); ph.set("stats", { scans: 4, bestStreak: 9 });
  swap(pc, ph);
  for (const d of [pc, ph]) { assert.equal(d.get("xp"), 170); assert.deepEqual(d.get("stats"), { scans: 6, bestStreak: 9 }); }
  swap(pc, ph); swap(ph, pc);
  assert.equal(pc.get("xp"), 170, "syncing again changes nothing");
  await agree(pc, ph);
});

test("a phone that was loaded with a transfer code isn't counted twice", () => {
  const [pc, ph] = pair({ xp: 500, learn: { a: 3 } }, { xp: 520, learn: { a: 3, b: 1 }, built: ["x"] });
  assert.equal(pc.get("xp"), 520); assert.deepEqual(pc.get("learn"), { a: 3, b: 1 }); assert.deepEqual(ph.get("built"), ["x"]);
});

test("lists join up, and removing something removes it everywhere", () => {
  const [pc, ph] = pair({ built: ["led"], days: ["2026-12-20"], wishlist: [{ k: "l:led", n: "LED", q: 1 }], bookmarks: [{ hash: "#a", title: "A" }] }, {});
  pc.set("built", ["led", "timer"]); ph.set("built", ["led", "servo"]);
  pc.set("days", ["2026-12-20", "2026-12-22"]); ph.set("days", ["2026-12-20", "2026-12-21"]);
  pc.set("bookmarks", [{ hash: "#b", title: "B" }, { hash: "#a", title: "A" }]);
  ph.set("wishlist", []);
  swap(pc, ph);
  for (const d of [pc, ph]) {
    assert.deepEqual([...d.get("built")].sort(), ["led", "servo", "timer"]);
    assert.deepEqual(d.get("days"), ["2026-12-20", "2026-12-21", "2026-12-22"]);
    assert.deepEqual(d.get("wishlist"), []);
    assert.deepEqual(d.get("bookmarks").map((x) => x.hash), ["#b", "#a"]);
  }
});

test("my parts from both devices join up, pictures included", () => {
  const pic = "data:image/jpeg;base64," + "A".repeat(9000);
  const [pc, ph] = pair({ myparts: [{ id: "imu", name: "MPU6050", q: 1, pics: [pic] }] }, {});
  assert.equal(ph.get("myparts")[0].pics[0], pic);
  pc.set("myparts", [...pc.get("myparts"), { id: "oled", name: "OLED", q: 1, pics: [] }]);
  ph.set("myparts", [{ ...ph.get("myparts")[0], q: 3 }, { id: "servo", name: "SG90", q: 2, pics: [] }]);
  swap(pc, ph);
  for (const d of [pc, ph]) {
    assert.deepEqual(d.get("myparts").map((p) => p.id).sort(), ["imu", "oled", "servo"]);
    assert.equal(d.get("myparts").find((p) => p.id === "imu").q, 3);
  }
});

test("the latest change wins for settings-like values, and nested progress joins up", () => {
  const [pc, ph] = pair({ sf: { m: { beacon: { done: true } }, salvage: 20, rig: ["a"] }, notes: { "#home": { text: "hi", pics: [] } } }, {});
  const a = pc.get("sf"); a.m.visor = { done: true }; a.salvage = 35; pc.set("sf", a);
  const b = ph.get("sf"); b.m.wings = { step: 2 }; b.salvage = 15; b.rig = ["b"]; ph.set("sf", b);
  ph.set("notes", { "#home": { text: "hi there", pics: [] } });
  swap(pc, ph);
  for (const d of [pc, ph]) { const s = d.get("sf"); assert.equal(s.salvage, 30); assert.ok(s.m.visor && s.m.wings && s.m.beacon); assert.equal(d.get("notes")["#home"].text, "hi there"); }
});

test("different notes written before the first sync are both kept", () => {
  const [pc] = pair({ notes: { "#x": { text: "from the PC" } } }, { notes: { "#x": { text: "from the phone" } } });
  assert.match(pc.get("notes")["#x"].text, /from the PC[\s\S]*from the phone/);
});

test("looks and the 18+ switch stay on their own device", () => {
  const [, ph] = pair({ prefs: { theme: "light", adult18: true }, xp: 1 }, {});
  assert.equal(ph.get("prefs"), undefined);
});

test("deleted profiles go everywhere and don't come back", () => {
  const pc = new Device("pc", { xp: 5 }, [{ id: "main", name: "Me", avatar: "🤖" }, { id: "u1", name: "Sam", avatar: "🦊" }]); pc.data["u1.xp"] = "40";
  pc.start(); const ph = new Device("ph"); ph.joinTo(pc); pc.recv(ph.send());
  assert.equal(ph.data["u1.xp"], "40");
  pc.profiles = pc.profiles.slice(0, 1); delete pc.data["u1.xp"];
  ph.data["u1.xp"] = "45";
  swap(pc, ph); swap(ph, pc);
  for (const d of [pc, ph]) { assert.equal(d.profiles.length, 1); assert.equal(d.data["u1.xp"], undefined); }
});

test("reset all clears every device, even one that was busy offline, and can be undone", async () => {
  const [pc, ph] = pair({ xp: 500, stats: { scans: 9 }, learn: { a: 3 }, built: ["led"], notes: { "#x": { text: "keep me" } }, days: ["2026-12-20"] }, {});
  const before = { ...pc.data };
  ph.set("xp", 540); ph.set("learn", { a: 3, b: 1 }); ph.record(); // not sent yet
  pc.record(); S.reset(pc.doc, "main", new Set(["notes"]), "pc", clock++); pc.apply();
  assert.equal(pc.get("xp"), undefined); assert.deepEqual(pc.get("notes"), { "#x": { text: "keep me" } });
  ph.set("xp", 550); ph.record(); // still offline, now after the reset
  assert.deepEqual(S.newResets(ph.doc, pc.doc), ["main"]);
  swap(pc, ph); swap(ph, pc);
  for (const d of [pc, ph]) { for (const k of ["xp", "stats", "learn", "built", "days"]) assert.equal(d.get(k), undefined, k); assert.equal(d.get("notes")["#x"].text, "keep me"); }
  assert.deepEqual(S.newResets(ph.doc, pc.doc), []);
  await agree(pc, ph);
  ph.set("xp", 10); pc.set("xp", 5); swap(pc, ph);
  assert.equal(pc.get("xp"), 15); assert.equal(ph.get("xp"), 15);
  pc.data = before; swap(pc, ph); // undo
  for (const d of [pc, ph]) { assert.equal(d.get("xp"), 500); assert.deepEqual(d.get("learn"), { a: 3 }); assert.deepEqual(d.get("built"), ["led"]); }
});

test("three devices end up the same whatever order they meet in", async () => {
  let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 40; round++) {
    const [a, b] = pair({ xp: 10, learn: {}, built: [] }, { xp: 3 }); const c = new Device("tab", { xp: 1 }); c.joinTo(a);
    const all = [a, b, c]; let earned = 0; const start = [a, b, c].map((d) => d.get("xp"));
    swap(a, b); swap(a, c); swap(a, b); const base = a.get("xp"); assert.ok(base >= Math.max(...start));
    for (let k = 0; k < 25; k++) {
      const d = all[rnd(3)];
      if (rnd(3)) { const n = 5 + rnd(20); earned += n; d.set("xp", d.get("xp") + n); const l = d.get("learn") || {}; l["q" + rnd(4)] = (l["q" + rnd(4)] || 0) + 1; d.set("learn", l); d.set("built", [...new Set([...(d.get("built") || []), "p" + rnd(9)])].filter(() => rnd(6))); }
      else { const o = all[rnd(3)]; if (o !== d) o.recv(d.send()); }
    }
    swap(a, b); swap(b, c); swap(a, c); swap(a, b); swap(b, c);
    for (const d of all) assert.equal(d.get("xp"), base + earned);
    await agree(a, b); await agree(b, c);
  }
});

test("sync codes lock and unlock, and the wrong code can't read anything", async () => {
  const code = S.newCode(); assert.equal(S.cleanCode(S.showCode(code).toLowerCase()), code);
  assert.equal(S.cleanCode("ABCD"), null); assert.equal(S.cleanCode("0000-0000-0000-0000"), null);
  const k = await S.keysFor(code), box = await S.seal(k, { hello: "⚡" });
  assert.deepEqual(await S.open(k, box), { hello: "⚡" });
  await assert.rejects(S.keysFor(S.newCode()).then((w) => S.open(w, box)));
});

test("every value the app saves comes back exactly the same", () => {
  const d = new Device("pc", { xp: 0, clinic: {}, circuit: [{ t: "bat", a: [1, 2] }], numbers: { "c:t:1": { v: {}, ok: { a: true }, pos: 2 } }, review: { x: { due: "2026-12-24", box: 1 } }, start: "basics", lastStep: "", wishlist: [], stats: { cards: ["led"], hero: false } });
  const before = JSON.stringify(Object.entries(d.data).sort().map(([k, v]) => [k, JSON.parse(v)]));
  d.start(); d.apply();
  assert.equal(JSON.stringify(Object.entries(d.data).sort().map(([k, v]) => [k, JSON.parse(v)])), before);
});
