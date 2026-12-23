// Tests for the PCB design reviewer (assets/pcb-check.js).
// SPOILER: the sample design below is one possible schematic for the Status Band PCB challenge.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const ctx = { console, Math }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../assets/pcb-check.js", import.meta.url), "utf8"), ctx);
const P = ctx.PCBCheck;

// parts: { REF: [value, part, { pin: [name, net] }] }
function netlist(parts) {
  const nets = {};
  const comps = Object.entries(parts).filter(([, p]) => p).map(([ref, [value, part, pins]]) => {
    Object.entries(pins).forEach(([pin, [fn, net]]) => (nets[net] = nets[net] || []).push(`(node (ref "${ref}") (pin "${pin}") (pinfunction "${fn}") (pintype "passive"))`));
    return `(comp (ref "${ref}") (value "${value}") (footprint "Lib:${part}") (libsource (lib "Lib") (part "${part}") (description "")))`;
  });
  return `(export (version "E") (components ${comps.join(" ")}) (nets ${Object.entries(nets).map(([n, x], i) => `(net (code "${i + 1}") (name "${n}") ${x.join(" ")})`).join(" ")}))`;
}
const two = (value, part, a, b, fa = "", fb = "") => [value, part, { 1: [fa, a], 2: [fb, b] }];
const design = () => ({
  U1: ["ESP32-C6-SuperMini", "SuperMini", { 1: ["5V", "VSYS_5V"], 2: ["GND", "GND"], 3: ["3V3", "+3V3"], 4: ["GPIO0", "BTN_GREEN"], 5: ["GPIO1", "BTN_YELLOW"], 6: ["GPIO2", "BTN_RED"], 7: ["GPIO3", "LED_GREEN"], 8: ["GPIO6", "LED_YELLOW"], 9: ["GPIO7", "LED_RED"] }],
  ...Object.fromEntries(["GREEN", "YELLOW", "RED"].flatMap((c, i) => [
    [`R${i + 1}`, two("270", "R", `LED_${c}`, `N${i}`)], [`D${i + 1}`, two(c, "LED", "GND", `N${i}`, "K", "A")], [`SW${i + 1}`, two("Push", "SW_Push", `BTN_${c}`, "GND")]])),
  BT1: two("LiPo", "Battery_Cell", "VBAT", "GND", "+", "-"),
  SW4: ["Off", "SW_SPDT", { 1: ["A", "VSWITCHED"], 2: ["B", "VBAT"] }],
  U2: ["MCP73831-2-OT", "MCP73831-2-OT", { 1: ["STAT", "STAT"], 2: ["VSS", "GND"], 3: ["VBAT", "VBAT"], 4: ["VDD", "VBUS"], 5: ["PROG", "PROG"] }],
  R4: two("10k", "R", "PROG", "GND"), C1: two("4.7uF", "C", "VBUS", "GND"), C2: two("4.7uF", "C", "VBAT", "GND")
});
const run = (d, o = { mAh: "150", maxmA: "150" }) => P.net(netlist(d), o).items;
const ids = (items) => Array.from(items).filter((x) => x.s !== "good").map((x) => x.id);

test("a sound design gets no questions", () => assert.deepEqual(ids(run(design())), []));

test("each mistake gets its own question, with a hint and an answer held back", () => {
  const cases = {
    "led-rev-D1": (d) => { d.D1 = two("GREEN", "LED", "N0", "GND", "K", "A"); },
    "led-nor-D1": (d) => { d.R1 = null; d.D1 = two("GREEN", "LED", "GND", "LED_GREEN", "K", "A"); },
    "led-hot-D2": (d) => { d.R2[0] = "47"; },
    "led-dim-D2": (d) => { d.R2[0] = "4k7"; },
    "btn-gnd-SW1": (d) => { d.SW1 = two("Push", "SW_Push", "BTN_GREEN", "+3V3"); },
    "btn-short-SW1": (d) => { d.SW1 = two("Push", "SW_Push", "BTN_GREEN", "BTN_GREEN"); },
    "pin-strap": (d) => { d.U1[2][9][0] = "GPIO5"; },
    "pin-usb": (d) => { d.U1[2][9][0] = "GPIO13"; },
    "bat-usb": (d) => { d.U1[2][1][1] = "VBAT"; },
    "bat-sw": (d) => { d.U1[2][1][1] = "VSWITCHED"; },
    "prog": (d) => { d.R4 = null; },
    "prog-fast": (d) => { d.R4[0] = "2k"; },
    "chg-cap": (d) => { d.C1 = null; },
    "off": (d) => { d.SW4 = null; },
    "chg": (d) => { d.U2 = null; }
  };
  for (const [id, breakIt] of Object.entries(cases)) {
    const d = design(); breakIt(d);
    const hit = run(d).find((x) => x.id === id);
    assert.ok(hit, `${id} not raised: ${ids(run(d))}`);
    assert.ok(hit.q && hit.hint && hit.answer, id);
    const html = P.html({ items: [hit] });
    assert.match(html, /hidden data-k="hint"/); assert.match(html, /hidden data-k="answer"/);
  }
});

test("a bare module is also asked about its supply, enable pin and download mode", () => {
  const d = design(); d.U1[0] = "ESP32-C6-MINI-1"; d.U1[1] = "ESP32-C6-MINI-1"; d.U1[2][10] = ["EN", "EN"];
  for (const id of ["decap", "en", "boot", "usb"]) assert.ok(ids(run(d)).includes(id), id);
});

const board = (w, h, extra, v10) => `(kicad_pcb (version 1) (layers (0 "F.Cu" signal) (31 "B.Cu" signal)) (net 0 "") (net 1 "GND") (net 2 "+3V3")
  (gr_rect (start 100 100) (end ${100 + w} ${100 + h}) (layer "Edge.Cuts"))
  (footprint "x" (at 105 105) (property "Reference" "U1"))
  (segment (start 1 1) (end 2 2) (width 0.5) (layer "F.Cu") (net ${v10 ? '"+3V3"' : 2}))
  (via (at 1 1) (size 0.6) (drill 0.3)) (zone (net ${v10 ? '"GND"' : '1) (net_name "GND"'})) (zone (keepout (tracks not_allowed)))
  (gr_text "Status Band rev A" (layer "F.SilkS")) ${extra || ""})`;
test("board review, in the older and the KiCad 10 net formats", () => {
  for (const v10 of [false, true]) {
    assert.deepEqual(ids(P.pcb(board(45, 26, "", v10), { form: "bracelet" }).items), []);
    assert.deepEqual(ids(P.pcb(board(45, 26, `(segment (width 0.2) (net ${v10 ? '"+3V3"' : 2}))`, v10), {}).items), ["power"]);
  }
  assert.deepEqual(ids(P.pcb(board(50, 30), { form: "bracelet" }).items), ["size"]);
  assert.deepEqual(ids(P.pcb(board(40, 40), { form: "pendant" }).items), []);
  assert.ok(ids(P.pcb(board(45, 26, '(gr_line (start 0 0) (end 5 0) (layer "Edge.Cuts"))'), {}).items).includes("edge-open"));
  assert.ok(ids(P.pcb(board(45, 26, '(footprint "y" (at 300 300) (property "Reference" "R9"))'), {}).items).includes("parked"));
});
test("a round outline made of two arcs is measured across its full width", () => {
  const r = P.pcb('(kicad_pcb (gr_arc (start 79 100) (mid 100 79) (end 121 100) (layer "Edge.Cuts")) (gr_arc (start 121 100) (mid 100 121) (end 79 100) (layer "Edge.Cuts")))', { form: "pendant" });
  assert.ok(Math.abs(r.box.y1 - r.box.y0 - 42) < 1e-6); assert.ok(!ids(r.items).includes("size"));
});
test("wrong or cut-off files get a plain explanation", () => {
  assert.match(P.net("(kicad_sch (version 1))").error, /Export/); assert.match(P.pcb("(export (version 1))").error, /kicad_pcb/);
  assert.ok(P.net("hello").error); assert.ok(P.net("").error); assert.ok(P.net('(export (components (comp (ref "R1"').error);
});
test("values are read the way people write them", () => {
  for (const [s, v] of Object.entries({ "4k7": 4700, "5.1k": 5100, "10 kΩ": 1e4, "270R": 270, "4.7uF": 4.7e-6, "100n": 1e-7, "0R": 0 })) assert.ok(Math.abs(P.value(s) - v) <= v * 1e-9, s);
});
