// The book companion's data and its reading of part values. Run: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const saved = {};
const ctx = vm.createContext({ EB: { screen() {}, get: (k, d) => saved[k] ?? d } });
for (const f of ["book-data.js", "book.js"]) vm.runInContext(fs.readFileSync(new URL("../app/js/" + f, import.meta.url), "utf8"), ctx, { filename: f });
const { EB } = ctx, same = (a, b) => assert.deepEqual([...a].map((x) => +x.toPrecision(6)), b);

test("30 experiments in page order, and every part is known", () => {
  assert.equal(EB.BOOK.EX.length, 30);
  EB.BOOK.EX.forEach((e, i, a) => {
    assert.equal(e.n, i + 1);
    if (i) assert.ok(e.p > a[i - 1].p && e.s >= a[i - 1].s, `experiment ${e.n} is out of order`);
    e.parts.forEach(([k, q]) => assert.ok(EB.BOOK.PARTS[k] && q > 0, `${e.n}: ${k}`));
    assert.equal(new Set(e.parts.map(([k]) => k)).size, e.parts.length, `${e.n}: a part is listed twice`);
  });
});

test("Section Four quantities add up to the book's own totals", () => {
  const total = (k) => EB.BOOK.EX.filter((e) => e.s === 3).flatMap((e) => e.parts).filter(([x]) => x === k).reduce((a, [, q]) => a + q, 0);
  const want = { ne555: 13, slide: 4, trim500k: 2, btn: 21, led3: 29, spk: 1, trim10k: 3, diode: 2, cd4026: 3, seg: 3, v5: 5, ic08: 4, ic32: 3, relay9: 1, npn: 1, ic02: 1, ic393: 1, ic27: 1, r100: 1, r470: 17, r1k: 13,
    r4k7: 1, r10k: 34, r47k: 5, r100k: 2, r470k: 5, c10n: 10, c47n: 1, c100n: 8, c470n: 11, c10u: 8, c100u: 5 };
  for (const k in want) assert.equal(total(k), want[k], k);
});

test("values are read from a card's lists, but not from its ranges", () => {
  const ohm = "kΩ|MΩ|Ω";
  same(EB.partValues("1, 2.2 and 4.7 kΩ; 10 MΩ", ohm), [1000, 2200, 4700, 1e7]);
  same(EB.partValues("Resistor kit, 64 values, 1 Ω to 10 MΩ", ohm), []);
  same(EB.partValues("From the listing, 1 to 10 kΩ: 3, 3.9 kΩ", ohm), [3000, 3900]);
  same(EB.partValues("over 1 MΩ: 2 MΩ", ohm), [2e6]);
  same(EB.partValues("25 V: 47 µF (15), 100 µF (15)", "pF|nF|µF"), [4.7e-5, 1e-4]);
});

test("owned, stand-in, wrong type and missing parts", () => {
  const st = (n, k) => EB.bookCheck(n).find((r) => r.k === k);
  saved.myparts = [{ id: "r", name: "1 kΩ resistors", q: 1 }, { id: "r2", name: "2.2 kΩ resistors", q: 1 }, { id: "t", name: "S8050 transistor (NPN)", q: 4 }, { id: "s", name: "7-segment display (5161BS)", has: ["Common anode"], q: 1 },
    { id: "b", name: "Push button", q: 2 }, { id: "y", name: "Relay, 5 V coil", q: 1 }, { id: "l", name: "9 V battery lead", q: 1 }, { id: "p", name: "Photoresistor 10 kΩ", q: 1 }, { id: "c", name: "1N5817 Schottky diode", q: 1 }];
  assert.equal(st(3, "r1k").st, "have");
  assert.match(st(3, "r3k3").why, /1 kΩ and 2.2 kΩ/);
  assert.equal(st(9, "r10k").st, "buy", "a light sensor isn't a resistor");
  assert.equal(st(10, "npn").st, "near");
  assert.equal(st(18, "seg").st, "buy"); assert.match(st(18, "seg").why, /common cathode/);
  assert.equal(st(20, "btn").short, 2);
  assert.match(st(15, "psu9").st, /buy/);
  assert.equal(st(7, "relay9").st, "buy", "a 5 V relay isn't a 9 V one");
  assert.equal(st(1, "bat9").st, "buy", "a battery lead isn't a battery");
  saved.book = { got: { bat9: 1 } }; assert.equal(st(1, "bat9").st, "have");
  assert.equal(st(15, "psu9").st, "near", "a battery stands in for the supply");
  saved.myparts = [{ id: "p", name: "Prototype board (perfboard)", q: 1 }]; assert.equal(st(14, "plain").st, "buy"); assert.match(st(14, "plain").why, /copper/);
});
