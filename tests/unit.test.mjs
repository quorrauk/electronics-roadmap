// Unit tests for the app's maths, colour decoding, circuit solver and question bank.
// Run: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// Load the browser scripts into a sandbox with just enough of a browser.
const store = new Map();
const ctx = {
  console, Math, JSON, Date,
  localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), key: (i) => [...store.keys()][i], get length() { return store.size; } },
  navigator: { userAgent: "node" }, location: { hash: "", protocol: "file:" },
  document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { dataset: {}, classList: { add() {}, toggle() {}, contains: () => false } } },
  TextEncoder, TextDecoder, Blob, Response, CompressionStream, DecompressionStream, btoa, atob, Uint8Array, String, setTimeout, clearTimeout,
  addEventListener() {}
};
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["core.js", "colours.js", "sim.js", "learn-core.js", "learn-data.js", "missions.js", "qol.js", "numbers.js", "sparkfall-data.js", "sparkfall-novel-data.js", ...fs.readdirSync(new URL("../app/js/", import.meta.url)).filter((f) => /^sfn-([pdefg]\d+|18)\.js$/.test(f)).sort((a, b) => "pdefg1".indexOf(a[4]) - "pdefg1".indexOf(b[4]) || parseInt(a.slice(5)) - parseInt(b.slice(5)))]) {
  vm.runInContext(fs.readFileSync(new URL(`../app/js/${f}`, import.meta.url), "utf8"), ctx, { filename: f });
}
const { EB } = ctx;

test("answer parser understands prefixes and 4k7 notation", () => {
  const cases = { "4k7": 4700, "2.2mA": 0.0022, "100n": 1e-7, "1e-3": 0.001, "4.7 kΩ": 4700, "330": 330, "1M": 1e6, "10µF": 1e-5 };
  for (const [s, v] of Object.entries(cases)) assert.ok(Math.abs(EB.M.parse(s) - v) < v * 1e-9, s);
  assert.ok(isNaN(EB.M.parse("abc")));
});

test("calculator evaluates safely without eval", () => {
  assert.ok(Math.abs(EB.M.calc("1/(2pi*4.7k*10n)") - 3386.275) < 0.01);
  assert.equal(EB.M.calc("sqrt(3^2+4^2)"), 5);
  assert.ok(Math.abs(EB.M.calc("sin(30)") - 0.5) < 1e-9);
  assert.throws(() => EB.M.calc("alert(1)"));
  assert.throws(() => EB.M.calc("constructor"));
});

test("resistor colour codes decode", () => {
  assert.equal(EB.Colour.decode(["brown", "black", "red", "gold"]).ohms, 1000);
  assert.equal(EB.Colour.decode(["yellow", "violet", "orange", "gold"]).ohms, 47000);
  assert.equal(EB.Colour.decode(["brown", "black", "black", "brown", "brown"]).ohms, 1000);
  assert.equal(EB.Colour.decode(["gold", "red", "red"]), null);
});

test("circuit solver: LED, reversed LED and divider", () => {
  const W = (a, b) => ({ t: "wire", a, b });
  const c = [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 220 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])];
  const I = EB.Sim.solve(c).cur[6];
  assert.ok(I > 0.0125 && I < 0.0145, "LED current " + I);
  c[6] = { ...c[6], a: [4, 3], b: [4, 2] };
  assert.equal(EB.Sim.solve(c).cur[6], 0);
  const d = [{ t: "bat", a: [0, 0], b: [0, 2], v: 9 }, { t: "res", a: [0, 0], b: [0, 1], v: 10000 }, { t: "res", a: [0, 1], b: [0, 2], v: 10000 }];
  assert.ok(Math.abs(EB.Sim.solve(d).v([0, 1]) - 4.5) < 0.01);
});

test("every lesson generator makes valid, self-consistent questions", () => {
  let n = 0;
  for (const t of EB.COURSE) for (const l of t.lessons) for (const g of l.gens) for (let k = 0; k < 60; k++) {
    const q = g(); n++;
    assert.ok(q.q && !/undefined|NaN/.test(q.q + (q.work || "")), `${l.id}: bad text`);
    if (q.choices) { assert.ok(q.a >= 0 && q.a < q.choices.length, `${l.id}: bad answer index`); assert.equal(new Set(q.choices).size, q.choices.length, `${l.id}: duplicate choices`); }
    else assert.ok(Number.isFinite(q.a), `${l.id}: answer not a number`);
  }
  assert.ok(n > 5000);
});

test("course covers zero to degree level", () => {
  const ids = EB.COURSE.map((t) => t.id);
  assert.equal(ids.slice(0, 2).join(), "zero,basics");
  assert.ok(ids.includes("deg1") && ids.includes("deg3") && ids.includes("pro"));
});

test("backup never includes the API key, and import rejects junk", () => {
  EB.set("xp", 123); EB.set("key", "sk-ant-secret");
  const b = EB.exportData();
  assert.ok(!JSON.stringify(b).includes("sk-ant-secret"));
  assert.equal(b.data.xp, "123");
  assert.throws(() => EB.importData({ hello: 1 }));
  EB.importData({ app: "sparkbench", schema: 2, data: { xp: "999", "evil.key": "1", key: "\"stolen\"", "__proto__": "{}" } });
  assert.equal(EB.get("xp"), 999);
  assert.equal(EB.get("key"), "sk-ant-secret");
  assert.ok(![...store.keys()].some((k) => k.includes("evil")));
});

test("profiles keep progress separate", () => {
  const main = EB.profile().id;
  EB.set("xp", 50);
  const id = EB.addProfile("Sam", "🦊");
  assert.equal(EB.profiles().length, 2);
  assert.equal(EB.xpOf(id), 0);
  assert.equal(EB.xpOf(main), 50);
  assert.equal(EB.removeProfile(main), false, "can't delete the active profile");
  store.set(`ebench.p.${id}.xp`, "7");
  assert.equal(EB.removeProfile(id), true);
  assert.ok(![...store.keys()].some((k) => k.includes(id)));
});

test("version 1 data migrates into the first profile", () => {
  store.clear();
  store.set("ebench.xp", "321"); store.set("ebench.schema", "1"); store.set("ebench.key", "\"k\"");
  EB.migrate();
  assert.equal(store.get("ebench.p.main.xp"), "321");
  assert.equal(store.get("ebench.xp"), undefined);
  assert.equal(store.get("ebench.key"), "\"k\"");
});

test("sandbox: parts fail when pushed too far", () => {
  const W = (a, b) => ({ t: "wire", a, b });
  // 9 V across 100 Ω = 0.81 W in a 0.25 W resistor: it burns out.
  const c = [{ t: "bat", a: [0, 0], b: [0, 1], v: 9 }, W([0, 0], [1, 0]), { t: "res", a: [1, 0], b: [1, 1], v: 100, w: 0.25 }, W([1, 1], [0, 1])];
  const d = EB.Sim.damage(c, EB.Sim.solve(c));
  assert.equal(d.failed.length, 1); assert.ok(c[2].blown);
  // A 16 V capacitor on 24 V explodes; reversed electrolytic bursts.
  const cap = [{ t: "bat", a: [0, 0], b: [0, 1], v: 24 }, W([0, 0], [1, 0]), { t: "cap", a: [1, 0], b: [1, 1], rv: 16, pol: true }, W([1, 1], [0, 1])];
  assert.equal(EB.Sim.damage(cap, EB.Sim.solve(cap)).failed.length, 1);
  const rev = [{ t: "bat", a: [0, 0], b: [0, 1], v: 5 }, W([0, 0], [1, 0]), { t: "cap", a: [1, 1], b: [1, 0], rv: 16, pol: true }, W([1, 1], [0, 1])];
  assert.equal(EB.Sim.damage(rev, EB.Sim.solve(rev)).failed.length, 1);
  // A 100 mA fuse blows on a short.
  const fz = [{ t: "bat", a: [0, 0], b: [0, 1], v: 9 }, { t: "fuse", a: [0, 0], b: [1, 0], v: 0.1 }, W([1, 0], [1, 1]), W([1, 1], [0, 1])];
  assert.equal(EB.Sim.damage(fz, EB.Sim.solve(fz)).failed.length, 1);
  // A 6 V lamp on 12 V snaps; on 3 V it's dim but fine.
  const lamp = (v) => [{ t: "bat", a: [0, 0], b: [0, 1], v }, W([0, 0], [1, 0]), { t: "lamp", a: [1, 0], b: [1, 1], v: 6, p: 0.5 }, W([1, 1], [0, 1])];
  const l12 = lamp(12), l3 = lamp(3);
  assert.equal(EB.Sim.damage(l12, EB.Sim.solve(l12)).failed.length, 1);
  assert.equal(EB.Sim.damage(l3, EB.Sim.solve(l3)).failed.length, 0);
});

test("learn path places every project once, with one milestone per section", () => {
  const c = { GUIDES: {}, ONLINE: {}, console };
  c.window = c;
  vm.createContext(c);
  for (const f of ["projects.js", "degree-a.js", "degree-b.js", "learn-path.js"]) {
    vm.runInContext(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"), c, { filename: f });
  }
  const ids = new Set(c.PROJECTS.map((p) => p.id));
  const seen = new Set();
  assert.equal(c.LEARN_PATH.length, 13);
  for (const s of c.LEARN_PATH) {
    assert.ok(ids.has(s.milestone), s.id);
    for (const id of [s.milestone, ...(s.required || []), ...(s.practice || [])]) {
      assert.ok(ids.has(id), `${s.id} ${id}`);
      assert.ok(!seen.has(id), `${id} appears twice`);
      seen.add(id);
    }
  }
  assert.equal(seen.size, ids.size);
  assert.equal(c.LEARN_PATH.find((s) => s.id === "leds").featured.href, "scene-colour.html");
  assert.equal(c.LEARN_PATH.find((s) => s.id === "phone").milestone, "signal-band");
});

test("app data contains no adult lifestyle content", () => {
  const src = fs.readFileSync(new URL("../app/data/roadmap.js", import.meta.url), "utf8");
  assert.ok(!/\b(bdsm|swinger|safeword|kink|fetish|adult lifestyle)\b/i.test(src));
  assert.ok(!/"track":"alt"/.test(src));
});

test("guide data: tool courses are there, safe, and every guide build exists", () => {
  const src = fs.readFileSync(new URL("../app/data/roadmap.js", import.meta.url), "utf8");
  const c = {}; c.window = c; vm.createContext(c); vm.runInContext(src, c);
  const R = c.ROADMAP, ids = new Set(R.projects.map((p) => p.id));
  const courses = Object.fromEntries(R.courses.map((x) => [x.id, x]));
  assert.equal(courses.tinkercad.parts.flatMap((p) => p.steps).length, 15);
  assert.equal(courses.wokwi.parts.flatMap((p) => p.steps).length, 12);
  assert.equal(courses.kicad.parts.flatMap((p) => p.steps).length, 7);
  assert.equal(courses.meter.parts.flatMap((p) => p.steps).length, 9);
  assert.equal(courses.falstad.parts.flatMap((p) => p.steps).length, 3);
  assert.equal(courses.fusion.parts.flatMap((p) => p.steps).length, 4);
  assert.ok(courses.tinkercad.parts.flatMap((p) => p.steps).every((s) => /class="clicks"/.test(s.html)), "every Tinkercad step lists the clicks");
  assert.ok(/Current/.test(courses.tinkercad.parts[0].steps[2].html) && /black terminal/.test(courses.tinkercad.parts[0].steps[2].html), "Tinkercad level 2 says how to wire the meter for current");
  assert.ok(/COM/.test(courses.meter.parts[1].steps[0].html) && /VΩmA/.test(courses.meter.parts[1].steps[0].html), "real meter step names the sockets");
  assert.ok(courses.tinkercad.parts.flatMap((p) => p.steps).some((s) => /Worked example/.test(s.html)), "Tinkercad steps need a worked example");
  assert.ok(courses.kicad.parts.flatMap((p) => p.steps).some((s) => /100 Ω/.test(s.html)), "KiCad course needs the resistor worked example");
  for (const x of R.courses) for (const p of x.parts) for (const s of p.steps) {
    assert.ok(s.t && s.html.length > 50, `${x.id} ${s.n}`);
    assert.ok(!/<script|\son\w+=|javascript:|target="_blank"/i.test(s.html), `${x.id} ${s.n} unsafe`);
  }
  const learn = fs.readFileSync(new URL("../app/js/learn.js", import.meta.url), "utf8");
  const used = [...learn.matchAll(/builds\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/"([\w-]+)"/g)].map((x) => x[1]));
  assert.ok(used.length >= 30);
  for (const id of used) assert.ok(ids.has(id), `guide build ${id} missing`);
  assert.equal(new Set(used).size, used.length, "a build appears twice in the guide");
  assert.ok(R.partCats.length >= 20, "parts box categories missing");
  for (const c of R.partCats) new RegExp(c[4], c[5]);
  for (const id of ["flight-goggles", "scout-drone", "robot-skull"]) assert.ok(ids.has(id), id);
  assert.equal(R.learn.length, 13);
  assert.equal(R.learn[0].milestone, "breadboard-basics");
  assert.equal(R.learn.find((s) => s.id === "phone").milestone, "ble-remote");
  assert.ok(!JSON.stringify(R.learn).includes("signal-band"));
  assert.ok(!JSON.stringify(R.learn).includes("scene-colour"));
});

// Run the damage model to a steady state, like the sandbox does.
function settle(comps) {
  for (let k = 0; k < 6; k++) { const r = EB.Sim.solve(comps); if (!EB.Sim.damage(comps, r).failed.length) return r; }
  return EB.Sim.solve(comps);
}
const clone = (x) => JSON.parse(JSON.stringify(x));

test("sandbox bosses start broken and can be fixed", () => {
  const B = EB.BOSSES;
  for (const id of ["zero", "basics", "parts"]) {
    const c = clone(B[id].comps);
    assert.equal(B[id].check(c, settle(c)), false, `${id} should start broken`);
  }
  // zero: close the gap between the resistor wire and the LED.
  let c = clone(B.zero.comps); c.push({ t: "wire", a: [4, 1], b: [4, 2] });
  assert.ok(B.zero.check(c, settle(c)), "zero fixed");
  // basics: a 470 Ω resistor keeps the LED alive at about 15 mA.
  c = clone(B.basics.comps); c.find((x) => x.t === "res").v = 470;
  assert.ok(B.basics.check(c, settle(c)), "basics fixed");
  // parts: turn the capacitor round and use a 25 V one.
  c = clone(B.parts.comps); const cap = c.find((x) => x.t === "cap"); [cap.a, cap.b] = [cap.b, cap.a]; cap.rv = 25;
  assert.ok(B.parts.check(c, settle(c)), "parts fixed");
  for (const id of ["mcu", "deg1", "deg2", "deg3", "pro"]) {
    const b = B[id]; assert.equal(b.kind, "diagnose"); assert.ok(b.options[b.answer] && b.why && b.readings.length >= 2, id);
  }
});

test("a challenge solution passes its check", () => {
  const ch = EB.CHALLENGES.find((x) => x.id === "two-one");
  const c = clone(ch.comps).concat([
    { t: "wire", a: [1, 2], b: [2, 2] }, { t: "res", a: [2, 2], b: [3, 2], v: 330 },
    { t: "led", a: [3, 2], b: [4, 2], col: "red" }, { t: "led", a: [4, 2], b: [5, 2], col: "red" },
    { t: "wire", a: [5, 2], b: [5, 3] }, { t: "wire", a: [5, 3], b: [1, 3] }]);
  assert.ok(ch.check(c, settle(c)));
  assert.deepEqual([...EB.costRange("£15–25")], [15, 25]);
  assert.ok(EB.safetyFor("Charge the LiPo").some((s) => s.id === "lipo"));
  assert.equal(EB.safetyFor("Blink an LED").length, 0);
});

test("KiCad netlist export joins wired points into nets", () => {
  const c = [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, { t: "wire", a: [1, 2], b: [2, 2] }, { t: "res", a: [2, 2], b: [3, 2], v: 220 },
    { t: "led", a: [3, 2], b: [4, 2], col: "red" }, { t: "wire", a: [4, 2], b: [1, 3] }];
  const net = EB.kicadNetlist(c);
  assert.match(net, /^\(export \(version "E"\)/);
  assert.equal((net.match(/\(comp /g) || []).length, 3);
  assert.equal((net.match(/\(net /g) || []).length, 3);
  // The LED's cathode (pin 1) is on GND, with the battery's −.
  const gnd = net.split("(net ").find((n) => n.includes('"GND"'));
  assert.ok(gnd.includes('(ref "D1") (pin "1")') && gnd.includes('(ref "J1") (pin "2")'));
  let open = 0; for (const ch of net) open += ch === "(" ? 1 : ch === ")" ? -1 : 0;
  assert.equal(open, 0, "brackets balance");
});

test("Wokwi wiring checker gives hints for common mistakes", () => {
  const good = { parts: [{ type: "wokwi-esp32-devkit-v1", id: "esp" }, { type: "wokwi-led", id: "led1" }, { type: "wokwi-resistor", id: "r1" }],
    connections: [["esp:D2", "r1:1", "green", []], ["r1:2", "led1:A", "green", []], ["led1:C", "esp:GND.1", "black", []]] };
  let r = EB.wiringCheck(JSON.stringify(good));
  assert.equal(r.hints.length, 0, r.hints.join(" | "));
  assert.ok(r.uses.some((u) => u.includes("D2")));
  // No resistor, and backwards.
  const bad = { parts: [{ type: "wokwi-esp32-devkit-v1", id: "esp" }, { type: "wokwi-led", id: "led1" }, { type: "wokwi-pushbutton", id: "btn1" }, { type: "wokwi-servo", id: "s1" }],
    connections: [["esp:D2", "led1:C", "", []], ["led1:A", "esp:GND.1", "", []], ["esp:D4", "btn1:1.l", "", []], ["esp:3V3", "esp:GND.2", "", []]] };
  r = EB.wiringCheck(JSON.stringify(bad));
  const all = r.hints.join(" ");
  assert.match(all, /no resistor/); assert.match(all, /backwards/); assert.match(all, /short circuit/);
  assert.match(all, /other side doesn't go to GND/); assert.match(all, /isn't connected to anything/);
  // Breadboard strips join holes in the same half-column.
  const bb = { parts: [{ type: "wokwi-arduino-uno", id: "uno" }, { type: "wokwi-breadboard", id: "bb1" }, { type: "wokwi-led", id: "led1" }, { type: "wokwi-resistor", id: "r1" }],
    connections: [["uno:13", "bb1:5t.a", "", []], ["r1:1", "bb1:5t.c", "", []], ["r1:2", "bb1:9t.c", "", []], ["led1:A", "bb1:9t.d", "", []], ["led1:C", "bb1:tn.3", "", []], ["uno:GND.1", "bb1:tn.10", "", []]] };
  r = EB.wiringCheck(JSON.stringify(bb));
  assert.equal(r.hints.length, 0, r.hints.join(" | "));
  assert.ok(EB.wiringCheck("not json").error);
});

test("transfer codes round-trip and backups of all profiles restore", async () => {
  const obj = { app: "sparkbench", kind: "all", schema: 2, profiles: [{ id: "uabc", name: "Sam", avatar: "🦊" }], data: { "p.uabc.xp": "250", "p.uabc.bad key": "1", "p.zzz.xp": "9" } };
  const code = await EB.packCode(obj);
  assert.match(code, /^SPARK1:/);
  const back = await EB.unpackCode(code);
  assert.equal(back.profiles[0].name, "Sam");
  EB.importAny(back);
  assert.ok(EB.profiles().some((p) => p.id === "uabc"));
  assert.equal(store.get("ebench.p.uabc.xp"), "250");
  assert.ok(!store.has("ebench.p.zzz.xp"), "data for unknown profiles is ignored");
  await assert.rejects(() => EB.unpackCode("hello"));
});

test("home tasks are gated and safe", () => {
  for (const h of EB.HUNT) assert.ok(EB.COURSE.some((t) => t.id === h.tier), h.id);
  for (const h of EB.HUNT.filter((x) => /open|inside|strip/i.test(x.task))) assert.ok(h.safety, `${h.id} needs a safety note`);
});

test("'where the numbers come from' covers real Tinkercad steps and every sum works", () => {
  const rm = fs.readFileSync(new URL("../app/data/roadmap.js", import.meta.url), "utf8");
  const w = {}; vm.runInNewContext(rm, { window: w });
  const has = (id, n) => w.ROADMAP.courses.find((c) => c.id === id).parts.some((p) => p.steps.some((s) => s.n === n));
  for (const [id, n] of [["tinkercad", 2], ["tinkercad", 3], ["tinkercad", 4], ["tinkercad", 5], ["tinkercad", 6], ["tinkercad", 7], ["tinkercad", 8], ["tinkercad", 9], ["wokwi", 2], ["wokwi", 4]]) {
    const d = EB.numbersFor(`c:${id}:${n}`);
    assert.ok(d && has(id, n), `${id} step ${n}`);
    // Use the middle of each measurement's allowed range as a sample reading.
    const v = {}; for (const q of d.qs) if (q.type === "measure") v[q.id] = q.id === "i" ? 20 : (q.min + q.max) / 2;
    if (id === "tinkercad" && n === 2) { v.vf = 2.28; v.i = 35.9; }
    for (const q of d.qs) {
      if (q.type === "choice") { assert.ok(q.answer < q.options.length && q.why); continue; }
      if (q.type !== "calc") continue;
      const x = q.f(v); assert.ok(Number.isFinite(x) && x > 0, `${n}/${q.id}`);
      assert.ok(q.hints.length && /<b>/.test(q.working(v)), `${n}/${q.id} working`);
      for (const need of q.needs || []) assert.ok(d.qs.some((o) => o.type === "measure" && o.id === need), `${n}/${q.id} needs ${need}`);
    }
  }
  // Steveland's real case: 3 V coin cell, Vf 2.28 V, 35.9 mA → about 20 Ω inside the battery.
  const rint = EB.numbersFor("c:tinkercad:2").qs.find((q) => q.id === "rint");
  assert.ok(Math.abs(rint.f({ vf: 2.28, i: 35.9 }) - 20.06) < 0.1);
});

test("step-by-step flows: every question exists, practice and challenges make fresh, sensible items", () => {
  for (const id of ["tinkercad", "wokwi"]) for (let n = 1; n < 16; n++) {
    const key = `c:${id}:${n}`, flow = EB.numbersFlow(key), d = EB.numbersFor(key);
    if (!flow) continue;
    const ids = new Set(d.qs.map((q) => q.id)), used = new Set();
    for (const it of flow) {
      if (typeof it === "string") { assert.ok(ids.has(it), `${key}: ${it}`); used.add(it); }
      else if (it.practice) assert.ok(EB.numbersPractice[it.practice], `${key}: practice ${it.practice}`);
      else if (it.challenge) assert.ok(EB.numbersChallenges[it.challenge], `${key}: challenge ${it.challenge}`);
      else if (it.sheet) assert.ok(EB.numbersSheets[it.sheet], `${key}: sheet ${it.sheet}`);
      else if (it.worked) assert.ok(EB.numbersWorked[key], `${key}: worked`);
      else assert.ok(it.idea && it.say, `${key}: idea`);
    }
    for (const q of d.qs) assert.ok(used.has(q.id), `${key}: ${q.id} isn't in the flow`);
    // Measurements come before the sums that need them.
    const pos = (x) => flow.indexOf(x);
    for (const q of d.qs) for (const need of q.needs || []) assert.ok(pos(need) < pos(q.id), `${key}: ${q.id} needs ${need} first`);
  }
  for (const [name, g] of Object.entries(EB.numbersPractice)) {
    const seen = new Set();
    for (let k = 0; k < 40; k++) { const q = g(); assert.ok(Number.isFinite(q.want) && q.ask && q.how, name); seen.add(q.ask); }
    assert.ok(seen.size > 3, `${name} repeats too much`);
  }
  for (const [name, g] of Object.entries(EB.numbersChallenges)) { const c = g(); assert.ok(c.title && c.task && c.done && c.hints.length, name); }
});

test("datasheets and worked maths: every figure is in its table, every step has its working", () => {
  for (const [id, d] of Object.entries(EB.numbersSheets)) {
    const rows = d.sections.flatMap(([, r]) => r);
    for (const r of rows) assert.equal(r.length, 6, `${id}: ${r[0]} needs 6 columns`);
    for (const q of d.qs) {
      const row = rows.find((r) => r[1] === q.row || r[0] === q.row);
      assert.ok(row, `${id}: no row ${q.row}`);
      assert.ok(Number.isFinite(q.want) && q.why && q.unit, `${id}: ${q.ask}`);
      // A "find it" answer must be printed in its row (worked answers like hours are exempt when the row holds the input).
      if (!/\(/.test(q.ask)) assert.ok(row.slice(2, 5).some((c) => c && +c === q.want), `${id}: ${q.want} isn't in row ${q.row}`);
    }
  }
  for (const [key, w] of Object.entries(EB.numbersWorked)) {
    assert.ok(EB.numbersFlow(key).some((it) => it.worked), `${key}: worked example not in the flow`);
    for (const v of [{}, { vf: 1.9, i: 40 }]) {
      const out = w(v);
      assert.ok(out.title && out.lines.length >= 4, key);
      const html = out.lines.map((l) => l.join(" ")).join(" ");
      assert.ok(!/NaN|undefined|Infinity/.test(html), `${key}: ${html}`);
      assert.ok(/nm-src/.test(html), `${key}: no sources shown`);
    }
  }
  // With measurements, the worked example uses them.
  assert.match(EB.numbersWorked["c:tinkercad:2"]({ vf: 2.28, i: 35.9 }).lines.map((l) => l[1]).join(" "), /20\.1 Ω/);
});

test("answers can be sums", () => {
  const cases = { "1+1": 2, "(9-2)/470*1000": 14.8936, "4k7*2": 9400, "20mA": 0.02, "7 ÷ 470 × 1000": 14.8936, "(3-2.28)/0.0359 Ω": 20.0557, "-5": -5 };
  for (const [s, v] of Object.entries(cases)) assert.ok(Math.abs(EB.M.answer(s) - v) < Math.abs(v) * 1e-4, s);
  assert.ok(isNaN(EB.M.answer("abc")) && isNaN(EB.M.answer("1/0")));
});

test("Sparkfall: a good design passes each Bench spec and a careless one fails", () => {
  const W = (a, b) => ({ t: "wire", a, b }), S = EB.Sim, SF = EB.SF;
  const run = (comps) => { let res = S.solve(comps); for (let r = 0; r < 6; r++) { if (!S.damage(comps, res).failed.length) break; res = S.solve(comps); } return { comps, res }; };
  const V = (comps) => (fn) => { const c = JSON.parse(JSON.stringify(comps)); c.forEach(fn); return run(c); };
  const passes = (id, comps) => SF.byId[id].bench.check(run(JSON.parse(JSON.stringify(comps))), V(comps)).every((r) => r.ok);
  const ring = (mid) => [{ t: "bat", a: [1, 2], b: [1, 3], v: mid.v }, W([1, 2], [1, 1]), ...mid.top, W([3, 1], [4, 1]), W([4, 1], [4, 2]), mid.part, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])];
  const beacon = (R) => ring({ v: 9, top: [{ t: "res", a: [1, 1], b: [2, 1], v: R, w: 0.25 }, W([2, 1], [3, 1])], part: { t: "led", a: [4, 2], b: [4, 3], col: "red" } });
  assert.ok(passes("beacon", beacon(470)));
  assert.ok(!passes("beacon", beacon(330)), "330 Ω drains the battery too fast");
  assert.ok(!passes("beacon", beacon(680)), "680 Ω is too dim to be seen at 280 m");
  const wake = (v) => ring({ v, top: [W([1, 1], [2, 1]), W([2, 1], [3, 1])], part: { t: "lamp", a: [4, 2], b: [4, 3], v: 3, p: 0.5 } });
  assert.ok(passes("wake", wake(3)));
  assert.ok(!passes("wake", wake(9)), "9 V snaps the 3 V filament");
  // Torch: switch in series passes; a switch across the lamp is a short.
  const torch = ring({ v: 3, top: [{ t: "sw", a: [1, 1], b: [2, 1], on: false }, W([2, 1], [3, 1])], part: { t: "lamp", a: [4, 2], b: [4, 3], v: 3, p: 0.5 } });
  assert.ok(passes("torch", torch));
  const shorted = ring({ v: 3, top: [W([1, 1], [2, 1]), W([2, 1], [3, 1])], part: { t: "lamp", a: [4, 2], b: [4, 3], v: 3, p: 0.5 } }).concat([W([4, 2], [5, 2]), { t: "sw", a: [5, 2], b: [5, 3], on: false }, W([5, 3], [4, 3])]);
  assert.ok(!passes("torch", shorted));
  // Visor: 12k over 6k8 is inside the window; 10k over 10k isn't.
  const visor = (r1, r2) => [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), W([2, 1], [3, 1]), { t: "res", a: [3, 1], b: [3, 2], v: r1, w: 0.25 }, { t: "res", a: [3, 2], b: [3, 3], v: r2, w: 0.25 }, W([3, 3], [3, 4]), W([3, 4], [2, 4]), W([2, 4], [1, 4]), W([1, 4], [1, 3])];
  assert.ok(passes("visor", visor(12000, 6800)));
  assert.ok(!passes("visor", visor(10000, 10000)));
  // Wings: 56 Ω on the white branch passes the 3.0 V model and fails if that LED is 3.2 V.
  const wings = (rw) => {
    const y = (n) => n;
    return [
      { t: "bat", a: [0, 1], b: [0, 2], v: 3.7 },
      W([0, 1], [1, 1]), W([1, 1], [2, 1]), W([2, 1], [3, 1]),
      { t: "res", a: [1, 1], b: [1, 2], v: 150, w: 0.25 }, { t: "led", a: [1, 2], b: [1, 3], col: "red" }, W([1, 3], [0, 3]),
      { t: "res", a: [2, 1], b: [2, 2], v: 150, w: 0.25 }, { t: "led", a: [2, 2], b: [2, 3], col: "green" }, W([2, 3], [0, 3]),
      { t: "res", a: [3, 1], b: [3, 2], v: rw, w: 0.25 }, { t: "led", a: [3, 2], b: [3, 3], col: "white" }, W([3, 3], [0, 3]),
      W([0, 3], [0, 2])
    ];
  };
  assert.ok(!passes("wings", wings(56)), "56 Ω white is too dim if Vf is 3.2 V");
  assert.ok(passes("wings", wings(47)), "47 Ω white should hold 8 mA at 3.2 V");
  // Heat: two 180 Ω resistors share the current. One 330 Ω resistor draws a legal current and cooks.
  const heat = (vals) => {
    const comps = [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1])];
    let x = 1;
    vals.forEach((v) => { comps.push({ t: "res", a: [x, 1], b: [x + 1, 1], v, w: 0.25 }); x++; });
    comps.push(W([x, 1], [x, 2]), W([x, 2], [x, 3]), W([x, 3], [1, 3]));
    return comps;
  };
  assert.ok(passes("heat", heat([180, 180])));
  assert.ok(!passes("heat", heat([330])), "one 330 Ω resistor is over 125 mW");
  // Bands: the marker wants the 4.7 kΩ resistor read from yellow, violet, red, gold.
  const bands = (R) => ring({ v: 9, top: [{ t: "res", a: [1, 1], b: [2, 1], v: R, w: 0.25 }, W([2, 1], [3, 1])], part: { t: "led", a: [4, 2], b: [4, 3], col: "red" } });
  assert.ok(passes("bands", bands(4700)));
  assert.ok(!passes("bands", bands(1000)), "1 kΩ is brighter than the hatch marker");
  // Junction: 470 Ω and 680 Ω branches in parallel. The battery current is the sum.
  const junction = [
    { t: "bat", a: [0, 1], b: [0, 2], v: 9 },
    W([0, 1], [1, 1]), W([1, 1], [2, 1]),
    { t: "res", a: [1, 1], b: [1, 2], v: 470, w: 0.25 }, { t: "led", a: [1, 2], b: [1, 3], col: "red" }, W([1, 3], [0, 3]),
    { t: "res", a: [2, 1], b: [2, 2], v: 680, w: 0.25 }, { t: "led", a: [2, 2], b: [2, 3], col: "red" }, W([2, 3], [0, 3]),
    W([0, 3], [0, 2])
  ];
  assert.ok(passes("junction", junction));
  const seriesLeds = ring({ v: 9, top: [{ t: "res", a: [1, 1], b: [2, 1], v: 470, w: 0.25 }, W([2, 1], [3, 1])], part: { t: "led", a: [4, 2], b: [4, 3], col: "red" } });
  assert.ok(!passes("junction", seriesLeds), "one branch is not two hatch markers");
});

test("Sparkfall Act 1 continues through heat, bands, junction and the Glitch boss", () => {
  const act = EB.SF.ACTS.find((a) => a.n === 1);
  assert.equal(act.missions.join(), "beacon,visor,wings,heat,bands,junction");
  assert.equal(act.boss, "basics");
  assert.ok(EB.SF.BOSS_STORY.basics && EB.SF.BOSS_STORY.basics.length >= 2);
  assert.equal(EB.Colour.decode(["yellow", "violet", "red", "gold"]).ohms, 4700);
  assert.equal(EB.SF.byId.heat.worked.q[1], 112.5);
  assert.equal(EB.SF.byId.bands.sheet.qs[0][1], 4700);
  assert.equal(EB.SF.byId.junction.worked.q[1], 14);
});

test("segmented meter lights cyan then orange and clamps the value", () => {
  const html = EB.meter(5, 10, { segments: 10, splitAt: 4 });
  assert.match(html, /role="meter"/);
  assert.match(html, /aria-valuenow="5"/);
  assert.equal((html.match(/sb-meter__seg/g) || []).length, 10);
  assert.equal((html.match(/is-on-cyan/g) || []).length, 4);
  assert.equal((html.match(/is-on-orange/g) || []).length, 1);
  const full = EB.meter(99, 10, { segments: 8 });
  assert.match(full, /aria-valuenow="10"/);
  assert.equal((full.match(/is-on-/g) || []).length, 8);
});

test("learning check script is loaded by the app shell", () => {
  const html = fs.readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
  assert.match(html, /js\/check\.js/);
  assert.match(html, /id="s-check"/);
});

test("Sparkfall: every mission has a worked example between the sheet and the Bench", () => {
  for (const m of EB.SF.MISSIONS) {
    assert.ok(m.sheet && m.worked, `${m.id}: missing sheet or worked example`);
    assert.ok(m.worked.title && m.worked.lead && m.worked.lines.length >= 4 && m.worked.q, `${m.id}: thin worked example`);
    const html = m.worked.lines.map((l) => l.join(" ")).join(" ");
    assert.ok(!/NaN|undefined|Infinity/.test(html), `${m.id}: ${html}`);
    if (m.bench) assert.ok(m.worked, `${m.id}: bench without a worked example`);
  }
  assert.equal(EB.SF.byId.wake.worked.q[1], 25);
});

// ---------- Maths track ----------
for (const f of ["eqb.js", "bb.js", "maths-data.js", "degree-data.js", "degree-maths1.js", "degree-maths2.js", "degree-digital.js", "degree-devices.js", "degree-programming.js", "degree-project1.js", "degree-circuits.js"]) vm.runInContext(fs.readFileSync(new URL(`../app/js/${f}`, import.meta.url), "utf8"), ctx, { filename: f });

test("equation builder works out the value and the unit", () => {
  const Q = EB.EQ, vars = { Vs: { v: 3, u: "V" }, Vf: { v: 2, u: "V" }, I: { v: 0.015, u: "A" } };
  const r = Q.evaluate(Q.tokenize("(Vs - Vf) / I", vars), vars);
  assert.ok(Math.abs(r.v - 66.667) < 0.01);
  assert.equal(Q.unitName(r.d), "Ω");
  const bad = Q.evaluate(Q.tokenize("Vs - Vf / I", vars), vars);
  assert.match(bad.err, /can't take Ω away from V/);
  assert.match(bad.tip, /brackets/);
  const up = Q.evaluate(Q.tokenize("I / (Vs - Vf)", vars), vars);
  assert.equal(Q.unitName(up.d), "S");
  assert.ok(!Q.same(up.d, Q.dimOf("Ω")));
  const typed = Q.evaluate(Q.tokenize("(3V - 2V) / 15mA", {}), {});
  assert.ok(Math.abs(typed.v - 66.667) < 0.01);
  assert.equal(Q.unitName(typed.d), "Ω");
  const pw = { I: { v: 0.07, u: "A" }, R: { v: 100, u: "Ω" } };
  const p = Q.evaluate(Q.tokenize("I^2 * R", pw), pw);
  assert.ok(Math.abs(p.v - 0.49) < 1e-9);
  assert.equal(Q.unitName(p.d), "W");
  assert.match(Q.evaluate(Q.tokenize("I R", pw), pw).err, /operator/);
  assert.throws(() => Q.tokenize("alert(1)", pw));
});

test("every builder step's own solution passes its unit check", () => {
  for (const m of EB.MATHS.MODULES.concat(EB.DEGREE.UNITS)) for (const st of m.steps.filter((s) => s.t === "build")) {
    const toks = EB.EQ.tokenize(st.spec.solution, st.spec.vars).map((t) => t.k === "num" && (st.spec.numbers || []).includes(t.text) ? Object.assign(t, { wild: false }) : t);
    const r = EB.EQ.evaluate(toks, st.spec.vars);
    assert.ok(!r.err && isFinite(r.v), `${m.id}: ${st.spec.solution}`);
    assert.ok(EB.EQ.same(r.d, EB.EQ.dimOf(st.spec.unit)), `${m.id}: ${st.spec.solution} is not in ${st.spec.unit}`);
  }
});

test("maths practice questions are always answerable", () => {
  for (const m of EB.MATHS.MODULES.concat(EB.DEGREE.UNITS)) for (const g of m.gens) for (let i = 0; i < 40; i++) {
    const q = g();
    if (q.kind === "choice") { assert.ok(q.answer >= 0 && q.answer < q.options.length, m.id); continue; }
    assert.ok(isFinite(q.a) && q.a > 0, `${m.id}: ${q.q}`);
    // The answer, typed back the way a learner would, must be accepted.
    const typed = q.kind === "plain" ? String(q.exact ? q.a : EB.M.round(q.a, 4)) : EB.M.eng(q.a, q.unit).replace(/\s/g, "");
    assert.ok(q.exact ? EB.M.answer(typed, true) === q.a : EB.M.close(EB.M.answer(typed, q.kind === "plain"), q.a, q.tol || 0.02), `${m.id}: ${typed} for ${q.q}`);
  }
});

test("breadboard diagrams only use real holes", () => {
  for (const [id, d] of Object.entries(EB.BB.D)) for (const p of d.parts) for (const h of [p.a, p.b].filter(Boolean)) assert.ok(EB.BB.group(h).length >= 5, `${id}: ${h}`);
  assert.equal(EB.BB.group("c7").join(), "a7,b7,c7,d7,e7");
  assert.equal(EB.BB.group("-t3").length, 16);
});

test("code drills: every generator makes a question its own answer passes, and wrong answers fail", () => {
  const c = { window: {}, Math }; vm.createContext(c);
  vm.runInContext(fs.readFileSync(new URL("../app/js/code-drills.js", import.meta.url), "utf8"), c);
  const D = c.window.CTDrills;
  for (const g of D.GENS) for (let i = 0; i < 30; i++) {
    const q = D.make(g);
    assert.ok(q.code.includes("void setup()") && q.answer && q.work, g.id);
    assert.ok(D.check(q, q.answer), `${g.id}: own answer fails`);
    assert.ok(D.check(q, "  " + q.answer.toLowerCase().split(" ").join(",  ") + " "), `${g.id}: spacing or case matters`);
    assert.ok(!D.check(q, q.answer + " 1"), `${g.id}: extra output passes`);
  }
  assert.equal(D.roll(() => false, 5).length, 0);
  assert.ok(D.roll((id) => id === "c0-2", 5).every((q) => q.after === "c0-2"));
});

test("Sparkfall novel: Patch's designs pass every chapter Bench, and careless ones fail", () => {
  const S = EB.Sim, N = EB.SFN, W = (a, b) => ({ t: "wire", a, b });
  const run = (comps) => { let res = S.solve(comps); for (let r = 0; r < 6; r++) { if (!S.damage(comps, res).failed.length) break; res = S.solve(comps); } return { comps, res }; };
  const V = (comps) => (fn) => { const c = JSON.parse(JSON.stringify(comps)); c.forEach(fn); return run(c); };
  const check = (id, comps) => N.BENCH[id].check(run(JSON.parse(JSON.stringify(comps))), V(comps));
  for (const id of Object.keys(N.BENCH)) {
    const rows = check(id, N.BENCH[id].patch());
    assert.ok(rows.every((r) => r.ok), id + ": " + JSON.stringify(rows.filter((r) => !r.ok)));
    const pred = N.BENCH[id].predict.get(run(N.BENCH[id].patch()), V(N.BENCH[id].patch()));
    assert.ok(pred > 0, id + " predicts a current");
  }
  // Chapter 1: 9 V snaps the 3 V filament.
  const core9 = N.BENCH["n1-core"].patch(); core9[0].v = 9;
  assert.ok(!check("n1-core", core9).every((r) => r.ok));
  // Chapter 2: 47 Ω pushes the white LED past 20 mA; 120 Ω is too dim.
  for (const R of [47, 120]) { const t = N.BENCH["n2-torch"].patch(); t.find((c) => c.t === "res").v = R; assert.ok(!check("n2-torch", t).every((r) => r.ok), R + " Ω"); }
  // Chapter 3: 100 Ω on red drains the pack in under 12 hours.
  const band = N.BENCH["n3-band"].patch(); band.filter((c) => c.t === "res")[2].v = 100;
  assert.ok(!check("n3-band", band).every((r) => r.ok));
  // Chapter 3: one shared switch lights all three at once, which fails "one switch, one colour".
  const shared = N.BENCH["n3-band"].patch().map((c) => c.t === "sw" && c.a[0] !== 1 ? W(c.a, c.b) : c);
  assert.ok(!check("n3-band", shared)[0].ok);
});

test("Sparkfall novel: the telemetry check is forgiving but strict on the spec", () => {
  const ok = (t) => EB.SFN.checkFirstWords(t)[0];
  assert.ok(ok("Hello, chip!\nBLINK 0\nBLINK 1000\nBLINK 2001\nBLINK 3000"));
  assert.ok(ok("  hello chip  \n\n[12:00:01.123] blink   0\nled on\nBLINK 1003\nblink 2004\nBLINK 3002\n"), "spaces, case, timestamps and extra lines");
  assert.ok(!ok("Hello, chip!\nBLINK 0\nHello, chip!\nBLINK 1000\nBLINK 2000\nBLINK 3000"), "greeting in loop()");
  assert.ok(!ok("Hello, chip!\nBLINK 0\nBLINK 500\nBLINK 1000\nBLINK 1500"), "blinks twice a second");
  assert.ok(!ok("BLINK 0\nBLINK 1000\nBLINK 2000\nBLINK 3000"), "no greeting");
  assert.ok(!ok("Hello, chip!\nBLINK 0\nBLINK 1000"), "too few blinks");
  assert.ok(ok(EB.SFN.SOLVED4.includes("delay(500)") ? "Hello, chip!\nBLINK 0\nBLINK 1000\nBLINK 2000\nBLINK 3000" : ""));
});

test("Sparkfall novel: the dead-drop check reads the bits back, and catches the mirrored forgery", () => {
  const b = EB.SFN.byN[22].blocks.find((x) => x.k === "wokwi");
  const out = (rev) => [..."LANTERN"].map((ch) => { let s = ch.charCodeAt(0).toString(2).padStart(8, "0"); if (rev) s = [...s].reverse().join(""); return "SHOW " + s; }).join("\n");
  assert.ok(b.check(out(false))[0]);
  assert.ok(b.check(out(false).toLowerCase().split("\n").map((l) => "[00:00:01.000] " + l.replace(" ", "   ")).join("\n\n"))[0], "timestamps and case");
  assert.match(b.check(out(true))[1], /backwards/);
  assert.ok(!b.check(out(false).replace(/SHOW 0/g, "SHOW "))[0], "leading zeros dropped");
  assert.ok(b.solved.includes("MSBFIRST") && !b.starter.includes("MSBFIRST, b"));
});

test("Sparkfall novel: every chapter's maths generator gives a checkable answer", () => {
  for (const [k, g] of Object.entries(EB.SFN.G)) for (let i = 0; i < 30; i++) {
    const q = g();
    assert.ok(typeof q.q === "string" && q.q.length > 10, k);
    assert.ok(isFinite(q.a) && (q.a > 0 || (q.zeroOk && q.a === 0)), k + " answer " + q.a);
    assert.ok(q.work && q.work.length > 10, k + " work");
  }
  for (const c of EB.SFN.CH) {
    for (const b of c.blocks) if (b.k === "maths") b.gens.forEach((g) => assert.ok(EB.SFN.G[g], c.n + ": " + g));
    for (const b of c.blocks) if (b.k === "bench") assert.ok(EB.SFN.BENCH[b.id], c.n + ": " + b.id);
    assert.ok(c.shard && c.transmission && c.real && typeof c.notebook === "function");
  }
  assert.ok(EB.SFN.CH.length >= 4);
  EB.SFN.CH.forEach((c, i) => assert.equal(c.n, i + 1, "chapters run in order with no gaps"));
});

test("Sparkfall novel: choices, conditions and the jobs board are well formed", () => {
  const keys = new Set(), flagsSet = new Set(["heat", "codename"]);
  for (const c of EB.SFN.CH) for (const b of c.blocks) if (b.k === "choice") {
    assert.ok(!keys.has(b.key), "choice key used twice: " + b.key); keys.add(b.key);
    assert.ok(b.options.length >= 2 && b.options.every((o) => o.label), c.n + ": " + b.key);
    b.options.forEach((o) => Object.keys(o.set || {}).forEach((k) => flagsSet.add(k)));
    flagsSet.add("_c_" + b.key);
  }
  // Every flag a condition reads is one a choice sets (so no condition is always false).
  const text = JSON.stringify(EB.SFN.CH.map((c) => [c.blocks, c.recap, c.transmission])) + EB.SFN.CH.map((c) => String(c.notebook)).join("");
  for (const m of text.matchAll(/\{\{\s*!?([\w.]+)\s*(?:>=|<=|!=|=|>|<)?[^?{}]*\?/g)) assert.ok(flagsSet.has(m[1]), "condition on an unknown flag: " + m[1]);
  for (const b of EB.SFN.CH.flatMap((c) => c.blocks)) if (b.when) for (const w of b.when.split(/[,&]/)) assert.ok(flagsSet.has(w.trim().replace(/^!/, "").split(/[<>=!]/)[0]), "when on an unknown flag: " + b.when);
  const c2 = { console }; c2.window = c2; vm.createContext(c2);
  vm.runInContext(fs.readFileSync(new URL("../data/projects.js", import.meta.url), "utf8"), c2);
  const ids = new Set(c2.PROJECTS.map((p) => p.id));
  for (const [n, jobs] of Object.entries(EB.SFN.JOBS)) for (const [id, who, line] of jobs) {
    assert.ok(ids.has(id), `chapter ${n}: job for unknown project ${id}`);
    assert.ok(who && line, `chapter ${n}: job ${id} needs a person and a line`);
    const p = c2.PROJECTS.find((x) => x.id === id);
    assert.ok(p.track !== "alt", `chapter ${n}: adult project ${id} on the jobs board`);
  }
  const all = Object.values(EB.SFN.JOBS).flat().map((j) => j[0]);
  assert.equal(new Set(all).size, all.length, "each project appears on the jobs board once");
  // 18+ jobs: adult projects only, each with a full build in app/data/builds-18.js, never on the main boards.
  const b18 = { console }; b18.window = b18; vm.createContext(b18);
  vm.runInContext(fs.readFileSync(new URL("../app/data/builds-18.js", import.meta.url), "utf8"), b18);
  const adultJobs = Object.values(EB.SFN.ADULT_JOBS || {}).flat();
  assert.equal(adultJobs.length, Object.keys(b18.BUILDS18).length, "every 18+ build is on an 18+ jobs board");
  for (const [id, who, line] of adultJobs) {
    assert.ok(c2.PROJECTS.find((x) => x.id === id).track === "alt", `18+ job ${id} is not an adult project`);
    assert.ok(b18.BUILDS18[id] && who && line, `18+ job ${id} needs a build, a person and a line`);
    assert.ok(!all.includes(id), `18+ project ${id} is on a main jobs board`);
  }
});

test("read aloud: every line of the novel gets a speaker, and known lines get the right one", () => {
  vm.runInContext(fs.readFileSync(new URL("../app/js/sfn-voice.js", import.meta.url), "utf8"), ctx, { filename: "sfn-voice.js" });
  const V = EB.SFV, who = (ps, n) => V.script(ps, n || 0).map((p) => p.filter((s) => s.q).map((s) => s.who).join(","));
  // Named, named first, a pronoun, taking turns, a quote left open over two paragraphs.
  assert.deepEqual([...who(['"Sit," said Mags. "Eat."', 'Rook said, very quietly, "No."', 'Orrin put the visor down. "Enough," he said.'])], ["mags,mags", "rook", "lodestar"]);
  assert.deepEqual([...who(['"Who?" said Juno.', '"Me," said Kestrel.', '"Why?"', '"Because."'])], ["juno", "kestrel", "juno", "kestrel"]);
  assert.deepEqual([...who(['"One thing," said Atlas. "First', 'and second."'])], ["atlas,atlas", "atlas"]);
  // A few quoted words in a sentence stay with the narrator.
  assert.deepEqual([...who(['They called her "the engineer" after that.'])], [""]);
  // The whole book: nothing lost, nobody unknown.
  const words = (t) => t.replace(/[^\p{L}\p{N}]+/gu, "");
  for (const c of EB.SFN.CH) for (const b of c.blocks) for (const t of [b.k === "scene" ? b.text : "", ...(b.options || []).map((o) => o.then || "")]) {
    const ps = t.replace(/\{\{[^{}]*\}\}/g, "").trim().split(/\n\s*\n/).filter(Boolean), out = V.script(ps, c.n);
    ps.forEach((p, i) => {
      assert.equal(words(out[i].map((s) => s.text).join(" ")), words(p), `chapter ${c.n}: text lost from "${p.slice(0, 40)}"`);
      out[i].forEach((s) => assert.ok(V.CAST[s.who], `chapter ${c.n}: no voice for ${s.who}`));
    });
  }
  for (const [n, start, id] of V.FIX) assert.ok(V.CAST[id] && EB.SFN.byN[n], `bad speaker fix: ${n} ${start}`);
});

test("the tiny CPU runs the L8 programs, and every truth-table step has a full table", () => {
  const C = EB.tinyCPU;
  const prog = (o) => Array.from({ length: 16 }, (_, i) => o[i]);
  assert.equal(C.run(prog({ 0: ["LDA", 14], 1: ["ADD", 15], 2: ["OUT"], 3: ["HLT"], 14: 28, 15: 14 })).out.join(), "42");
  assert.equal(C.run(prog({ 0: ["LDA", 14], 1: ["ADD", 15], 2: ["OUT"], 3: ["HLT"], 14: 200, 15: 100 })).out.join(), "44");
  for (const m of EB.MATHS.MODULES) for (const st of m.steps) {
    if (st.t === "cpu") { const c = C.run(st.prog); assert.ok(c.halt && c.steps < 500 && c.out.length, `${m.id}: ${st.title}`); }
    if (st.t === "truth") for (let r = 0; r < 1 << st.ins.length; r++) assert.ok([0, 1, true, false].includes(st.f(...st.ins.map((_, i) => (r >> (st.ins.length - 1 - i)) & 1))), `${m.id}: ${st.title}`);
    if (st.t === "bits") assert.ok(st.target > 0 && st.target < 2 ** (st.n || 8), `${m.id}: ${st.title}`);
  }
});
