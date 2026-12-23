// Tests for the early "Here's my design" reviews (app/js/design.js).
// SPOILER: these circuits are answers to the design tasks.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const ctx = { console, Math, JSON, addEventListener() {}, EB: { esc: (s) => s, Colour: { fmt: String } } }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ["sim.js", "design.js"]) vm.runInContext(fs.readFileSync(new URL(`../app/js/${f}`, import.meta.url), "utf8"), ctx, { filename: f });
const review = (id, c) => Array.from(ctx.EB.DESIGNS.find((d) => d.id === id).review(c));
const ids = (r) => r.filter((x) => x.s !== "good").map((x) => x.id);
const bat = (v) => ({ t: "bat", a: [0, 0], b: [0, 9], v }), P = [0, 0], N = [0, 9];
const part = (t, a, b, o) => Object.assign({ t, a, b }, o);
const res = (a, b, v) => part("res", a, b, { v }), led = (a, b, col = "red") => part("led", a, b, { col }), sw = (a, b) => part("sw", a, b, { on: false }), wire = (a, b) => part("wire", a, b);

test("good designs pass with nothing to ask", () => {
  assert.deepEqual(ids(review("torch", [bat(3), sw(P, [1, 0]), res([1, 0], [2, 0], 100), led([2, 0], N)])), []);
  assert.deepEqual(ids(review("pair", [bat(5), res(P, [1, 0], 330), led([1, 0], N), res(P, [2, 0], 330), led([2, 0], N)])), []);
  assert.deepEqual(ids(review("signal", [bat(3.3), ...["green", "yellow", "red"].flatMap((c, i) => [sw(P, [i + 1, 0]), res([i + 1, 0], [i + 1, 1], 270), led([i + 1, 1], N, c)])])), []);
  assert.deepEqual(ids(review("allnight", [bat(9), res(P, [1, 0], 470), led([1, 0], [2, 0]), led([2, 0], [3, 0]), led([3, 0], N)])), []);
  assert.deepEqual(ids(review("fused", [bat(5), part("fuse", P, [1, 0], { v: 0.1 }), sw([1, 0], [2, 0]), part("lamp", [2, 0], N, { v: 6, p: 0.5 })])), []);
  assert.deepEqual(ids(review("half", [bat(9), res(P, [1, 0], 10000), res([1, 0], N, 10000)])), []);
});
test("mistakes raise the right question, with a hint and an answer to ask for", () => {
  const cases = [
    ["torch", [], "nobat"], ["torch", [bat(3), sw(P, [1, 0]), led([1, 0], N)], "hot0"],
    ["torch", [bat(3), sw(P, [1, 0]), res([1, 0], [2, 0], 100), led(N, [2, 0])], "rev0"],
    ["torch", [bat(3), sw(P, [1, 0]), res([1, 0], [2, 0], 100), led([3, 0], N)], "open0"],
    ["torch", [bat(3), res(P, [2, 0], 100), led([2, 0], N)], "nosw"],
    ["torch", [bat(3), sw(P, [1, 0]), wire(P, [1, 0]), res([1, 0], [2, 0], 100), led([2, 0], N)], "leak"],
    ["torch", [bat(3), wire(P, N)], "short"],
    ["pair", [bat(5), res(P, [1, 0], 100), led([1, 0], [2, 0]), led([2, 0], N)], "chain"],
    ["pair", [bat(5), res(P, [1, 0], 100), led([1, 0], N), led([1, 0], N)], "shared"],
    ["signal", [bat(3.3), sw(P, [1, 0]), ...["green", "yellow", "red"].flatMap((c, i) => [res([1, 0], [i + 1, 1], 270), led([i + 1, 1], N, c)])], "sw3"],
    ["allnight", [bat(9), ...[1, 2, 3].flatMap((i) => [res(P, [i, 0], 1000), led([i, 0], N)])], "hours"],
    ["fused", [bat(5), part("fuse", P, [1, 0], { v: 0.05 }), sw([1, 0], [2, 0]), part("lamp", [2, 0], N, { v: 6, p: 0.5 })], "early"],
    ["half", [bat(9), res(P, [1, 0], 1000), res([1, 0], N, 1000)], "waste"], ["half", [bat(9), res(P, [1, 0], 10000), res([1, 0], N, 22000)], "off"]
  ];
  for (const [id, c, want] of cases) {
    const hit = review(id, c).find((x) => x.id === want);
    assert.ok(hit, `${id}: wanted ${want}, got ${ids(review(id, c))}`);
    assert.ok(hit.q && hit.hint && hit.answer, want);
  }
});
test("a burnt or switched-off part doesn't change the review", () => {
  const c = [bat(3), sw(P, [1, 0]), res([1, 0], [2, 0], 100), Object.assign(led([2, 0], N), { blown: true })];
  assert.deepEqual(ids(review("torch", c)), []);
  assert.equal(c[3].blown, true); assert.equal(c[1].on, false);
});
