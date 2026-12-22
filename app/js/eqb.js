// Equation builder: drag tiles (or tap them) into an equation, or type it, and the app
// works out the number AND the unit as you go. A unit that comes out wrong is shown in
// red before you even check, so you can see that V ÷ A is ohms and A ÷ V isn't.
// Also: the rearranger, where you move a symbol across the equals sign and the app
// says what you did to both sides.
EB.EQ = (function () {
  const { $, $$, esc } = EB;

  // ---------- Units as powers of volts, amps and seconds ----------
  // Ω = V/A, W = V·A, F = A·s/V, Hz = 1/s. Anything else is built from those three.
  const UNITS = {
    "": {}, V: { V: 1 }, A: { A: 1 }, "Ω": { V: 1, A: -1 }, W: { V: 1, A: 1 }, s: { s: 1 }, Hz: { s: -1 },
    F: { A: 1, s: 1, V: -1 }, C: { A: 1, s: 1 }, J: { V: 1, A: 1, s: 1 }, S: { A: 1, V: -1 }, H: { V: 1, s: 1, A: -1 }
  };
  const NAMES = { V: "volts", A: "amps", "Ω": "ohms", W: "watts", s: "seconds", Hz: "hertz", F: "farads", C: "coulombs", J: "joules", S: "siemens", H: "henries", "": "no unit" };
  const KEYS = ["V", "A", "s"];
  const dimOf = (u) => Object.assign({}, UNITS[u] || {});
  const same = (a, b) => KEYS.every((k) => (a[k] || 0) === (b[k] || 0));
  const mul = (a, b, sign) => { const o = {}; KEYS.forEach((k) => { const v = (a[k] || 0) + sign * (b[k] || 0); if (v) o[k] = v; }); return o; };
  const pow = (a, n) => { const o = {}; KEYS.forEach((k) => { if (a[k]) o[k] = a[k] * n; }); return o; };
  function unitName(d) {
    if (d == null) return "?";
    for (const [u, x] of Object.entries(UNITS)) if (same(d, x)) return u;
    const sup = (n) => String(n).replace(/-/g, "⁻").replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]);
    const top = KEYS.filter((k) => d[k] > 0).map((k) => k + (d[k] > 1 ? sup(d[k]) : "")).join("·");
    const bot = KEYS.filter((k) => d[k] < 0).map((k) => k + (d[k] < -1 ? sup(-d[k]) : "")).join("·");
    return (top || "1") + (bot ? "/" + bot : "");
  }
  // Split "15 mA" into a value in base units and the unit: { v: 0.015, u: "A" }.
  const PRE = { p: 1e-12, n: 1e-9, "µ": 1e-6, u: 1e-6, m: 1e-3, k: 1e3, M: 1e6, G: 1e9 };
  function quantity(s) {
    const m = String(s).trim().replace(/ohms?/i, "Ω").match(/^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*([pnµumkMG]?)(Ω|V|A|W|s|Hz|F|C|J|H)?$/);
    if (!m) return null;
    let v = parseFloat(m[1]), u = m[3] || "";
    if (m[2]) { if (!u && m[2] === "m") return { v: v * 1e-3, u: "", wild: true }; v *= PRE[m[2]]; }
    return { v, u, wild: !m[3] };
  }

  // ---------- Parse and evaluate a list of tokens ----------
  // Tokens: {k:"var", s:"Vs"} {k:"num", v, u, wild} {k:"op", s:"+−×÷"} {k:"(" } {k:")"} {k:"sq"} {k:"sqrt"}
  // Result: { v, d, wild } or { err, tip }.
  function evaluate(toks, vars) {
    let i = 0;
    const peek = () => toks[i];
    const fail = (err, tip) => { const e = new Error(err); e.tip = tip; throw e; };
    function primary() {
      const t = toks[i];
      if (!t) fail("The equation stops too early.", "Finish it with a value or a closing bracket.");
      if (t.k === "(") { i++; const v = expr(); if (!peek() || peek().k !== ")") fail("A bracket is still open.", "Add a closing bracket )."); i++; return v; }
      if (t.k === "sqrt") { i++; const v = primary(); if (v.v < 0) fail("Square root of a negative number."); return { v: Math.sqrt(v.v), d: pow(v.d, 0.5), wild: v.wild }; }
      if (t.k === "var") { i++; const x = vars[t.s]; if (!x) fail(`I don't know ${t.s}.`); return { v: x.v, d: dimOf(x.u), wild: false }; }
      if (t.k === "num") { i++; return { v: t.v, d: dimOf(t.u), wild: !!t.wild && t.v !== 1 }; }
      if (t.k === "op" && t.s === "−") { i++; const v = primary(); return { v: -v.v, d: v.d, wild: v.wild }; }
      fail(`${t.s || t.k} can't go there.`, "Each operator needs a value on both sides.");
    }
    function postfix() { let v = primary(); while (peek() && peek().k === "sq") { i++; v = { v: v.v * v.v, d: pow(v.d, 2), wild: v.wild }; } return v; }
    function term() {
      let v = postfix();
      for (;;) {
        const t = peek();
        if (t && t.k === "op" && (t.s === "×" || t.s === "÷")) {
          i++; const r = postfix();
          if (t.s === "÷" && r.v === 0) fail("That divides by zero.");
          v = { v: t.s === "×" ? v.v * r.v : v.v / r.v, d: mul(v.d, r.d, t.s === "×" ? 1 : -1), wild: v.wild || r.wild };
        } else if (t && (t.k === "var" || t.k === "num" || t.k === "(" || t.k === "sqrt")) fail(`Put an operator between ${label(toks[i - 1])} and ${label(t)}.`, "Two values side by side need ×, ÷, + or − between them.");
        else return v;
      }
    }
    function expr() {
      let v = term();
      for (;;) {
        const t = peek();
        if (t && t.k === "op" && (t.s === "+" || t.s === "−")) {
          i++; const r = term();
          if (!v.wild && !r.wild && !same(v.d, r.d)) {
            const hasBr = toks.some((x) => x.k === "(");
            fail(`You can't ${t.s === "+" ? "add" : "take"} ${unitName(r.d)} ${t.s === "+" ? "to" : "away from"} ${unitName(v.d)}.`,
              hasBr ? "Only like with like: volts with volts, amps with amps." : "× and ÷ happen before + and −. Put brackets round the part that should be worked out first, like (Vs − Vf).");
          }
          v = { v: t.s === "+" ? v.v + r.v : v.v - r.v, d: v.wild ? r.d : v.d, wild: v.wild && r.wild };
        } else return v;
      }
    }
    try {
      if (!toks.length) return { empty: true };
      const v = expr();
      if (i < toks.length) fail(toks[i].k === ")" ? "There's a closing bracket with no opening one." : `${label(toks[i])} can't go there.`);
      return v;
    } catch (e) { return { err: e.message, tip: e.tip }; }
  }
  function label(t) {
    if (!t) return "";
    if (t.k === "var") return t.s;
    if (t.k === "num") return t.text || EB.M.eng(t.v, t.u);
    if (t.k === "sq") return "²";
    if (t.k === "sqrt") return "√";
    return t.s || t.k;
  }

  // ---------- Typed equations ----------
  // "(Vs - Vf) / I", "(3V-2V)/15mA", "I^2*R", "sqrt(P/R)". Variable names win over numbers with units.
  function tokenize(src, vars) {
    const names = Object.keys(vars).sort((a, b) => b.length - a.length);
    const s = String(src).replace(/\s+/g, " ").trim();
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === " ") { i++; continue; }
      if ("+-−".includes(c)) { out.push({ k: "op", s: c === "+" ? "+" : "−" }); i++; continue; }
      if ("*×xX·".includes(c) && !/[a-z]/i.test(s[i + 1] || "") || c === "*" || c === "×" || c === "·") { out.push({ k: "op", s: "×" }); i++; continue; }
      if ("/÷".includes(c)) { out.push({ k: "op", s: "÷" }); i++; continue; }
      if (c === "(" || c === ")") { out.push({ k: c }); i++; continue; }
      if (c === "²") { out.push({ k: "sq" }); i++; continue; }
      if (c === "π" || /^pi(?![A-Za-z0-9])/i.test(s.slice(i))) { out.push({ k: "num", v: Math.PI, u: "", wild: false, text: "π" }); i += c === "π" ? 1 : 2; continue; }
      if (c === "^") { if (s[i + 1] === "2") { out.push({ k: "sq" }); i += 2; continue; } throw new Error("Only ^2 (squared) is supported here."); }
      if (c === "√" || /^sqrt/i.test(s.slice(i))) { out.push({ k: "sqrt" }); i += c === "√" ? 1 : 4; continue; }
      const nm = names.find((n) => s.startsWith(n, i) && !/[A-Za-z0-9]/.test(s[i + n.length] || ""));
      if (nm) { out.push({ k: "var", s: nm }); i += nm.length; continue; }
      const m = s.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?\s?(?:[pnµumkMG](?=[ΩVAWsFCJH]|ohm|\b|$))?(?:Ω|ohms?|V|A|W|s|Hz|F|C|J|H)?/i);
      if (m && m[0]) {
        const q = quantity(m[0].trim());
        if (!q) throw new Error(`I couldn't read “${m[0].trim()}”.`);
        out.push({ k: "num", v: q.v, u: q.u, wild: q.wild, text: m[0].trim() }); i += m[0].length; continue;
      }
      const w = s.slice(i).match(/^[A-Za-z_]\w*/);
      throw new Error(w ? `I don't know “${w[0]}”. Use ${names.join(", ")}.` : `I couldn't read “${c}”.`);
    }
    return out;
  }

  // ---------- The builder ----------
  // spec: { target: "R", unit: "Ω", vars: { Vs: { v: 3, u: "V", note: "battery" }, ... },
  //         solution: "(Vs − Vf) ÷ I", ops: [...], showValues: true, tol: 0.02, why: "html after a pass" }
  const DEFAULT_OPS = ["+", "−", "×", "÷", "(", ")"];
  function mount(host, spec, onPass) {
    host.innerHTML = ""; const el = document.createElement("div"); host.appendChild(el);
    const vars = spec.vars;
    const sol = evaluate(tokenize(spec.solution, vars), vars);
    const want = { v: spec.answer != null ? spec.answer : sol.v, d: dimOf(spec.unit) };
    const ops = spec.ops || DEFAULT_OPS;
    let line = [], typed = false, passed = false;
    const tileFor = (t) => t.k === "var" ? { k: "var", s: t.s } : t.k === "op" ? { k: "op", s: t.s } : Object.assign({}, t);
    const tray = [
      ...Object.keys(vars).map((s) => ({ k: "var", s })),
      // Number tiles are fixed constants (1.44, 0.693), so they don't switch the unit check off.
      ...(spec.numbers || []).map((q) => Object.assign({ k: "num", text: q }, quantity(q), { wild: false })),
      ...ops.map((o) => o === "(" || o === ")" ? { k: o } : o === "²" ? { k: "sq" } : o === "√" ? { k: "sqrt" } : o === "1" ? { k: "num", v: 1, u: "", text: "1" } : o === "π" ? { k: "num", v: Math.PI, u: "", text: "π" } : { k: "op", s: o })
    ];
    const tileHtml = (t, idx, where) => `<button type="button" class="eq-tile eq-${t.k === "var" ? "var" : t.k === "num" ? "num" : "op"}" data-${where}="${idx}" aria-label="${esc(label(t))}${where === "line" ? ", tap to remove" : ", tap to add"}">${esc(label(t))}</button>`;
    el.classList.add("eqb"); el.eqSpec = spec;
    el.innerHTML = `<div class="eq-vars">${Object.entries(vars).map(([s, x]) => `<span><b>${esc(s)}</b> = ${esc(x.show || EB.M.eng(x.v, x.u))}${x.note ? ` <small>${esc(x.note)}</small>` : ""}</span>`).join("")}</div>
      <div class="eq-mode seg"><button type="button" data-m="drag" class="on">✋ Drag tiles</button><button type="button" data-m="type">⌨️ Type it</button></div>
      <div class="eq-wrap"><span class="eq-target">${esc(spec.target)} =</span><div class="eq-line" aria-label="Your equation" tabindex="-1"></div></div>
      <div class="eq-typed" hidden><span class="eq-target">${esc(spec.target)} =</span><input class="eq-in" autocomplete="off" spellcheck="false" placeholder="e.g. ${esc(spec.placeholder || "(Vs - Vf) / I")}"></div>
      <div class="eq-tray">${tray.map((t, i) => tileHtml(t, i, "tray")).join("")}</div>
      <div class="eq-live" aria-live="polite"></div>
      <div class="row"><button type="button" class="btn" data-eq="check">Check</button><button type="button" class="btn small ghost" data-eq="clear">Clear</button></div>
      <div class="eq-out"></div>`;
    const lineEl = $(".eq-line", el), live = $(".eq-live", el), out = $(".eq-out", el), inp = $(".eq-in", el);
    function current() {
      if (!typed) return { toks: line };
      try { return { toks: tokenize(inp.value, vars).map((t) => t.k === "num" && (spec.numbers || []).includes(t.text) ? Object.assign(t, { wild: false }) : t) }; } catch (e) { return { toks: null, err: e.message }; }
    }
    function draw() {
      lineEl.innerHTML = line.length ? line.map((t, i) => tileHtml(t, i, "line")).join("") : `<span class="eq-empty">Drag tiles here, or tap them</span>`;
      showLive();
    }
    function showLive() {
      const c = current();
      if (c.err) { live.innerHTML = `<span class="eq-no">${esc(c.err)}</span>`; return; }
      const r = evaluate(c.toks, vars);
      if (r.empty) { live.innerHTML = `<span class="hint">The answer will be in <b>${esc(spec.unit || "no unit")}</b> (${esc(NAMES[spec.unit] || unitName(want.d))}).</span>`; return; }
      if (r.err) { live.innerHTML = `<span class="hint">${esc(r.err)}</span>`; return; }
      const unitOk = r.wild || same(r.d, want.d);
      live.innerHTML = `= <b>${esc(EB.M.eng(r.v, r.wild ? "" : unitName(r.d)))}</b> · <span class="${r.wild ? "hint" : unitOk ? "ok" : "eq-no"}">${r.wild ? "units not checked: add units to your numbers (15mA, 3V) to check them" : `unit: ${esc(unitName(r.d))}${unitOk ? " ✓" : ` ✗ (${esc(spec.target)} is in ${esc(spec.unit)})`}`}</span>`;
    }
    function check() {
      const c = current();
      if (c.err) { out.innerHTML = `<p class="bad">${esc(c.err)}</p>`; return; }
      const r = evaluate(c.toks, vars);
      if (r.empty) { out.innerHTML = `<p class="hint">Build the right-hand side first.</p>`; return; }
      if (r.err) { out.innerHTML = `<p class="bad">${esc(r.err)}</p>${r.tip ? `<p class="hint">${esc(r.tip)}</p>` : ""}`; return; }
      const unitOk = r.wild || same(r.d, want.d);
      const valOk = EB.M.close(r.v, want.v, spec.tol || 0.02);
      let msg;
      if (unitOk && valOk) {
        passed = true;
        out.innerHTML = `<p class="ok">✅ ${esc(spec.target)} = ${esc(EB.M.eng(r.v, spec.unit))}. ${r.wild ? "Right number. Next time add units to the numbers and the app checks them too." : "Right number and the right unit."}</p>${spec.why ? `<div class="tip">${spec.why}</div>` : ""}`;
        if (onPass) onPass({ value: r.v, typed });
        return;
      }
      if (!unitOk) {
        msg = same(r.d, pow(want.d, -1)) ? `It comes out in ${unitName(r.d)}, which is ${esc(spec.unit)} upside down. Swap what's on top and what's underneath.`
          : `It comes out in ${unitName(r.d)} (${NAMES[unitName(r.d)] || "a mix"}), but ${esc(spec.target)} is in ${esc(spec.unit)}. Look at which quantities you divided and multiplied.`;
      } else if ([1e3, 1e-3, 1e6, 1e-6].some((k) => EB.M.close(r.v * k, want.v, 0.02))) msg = "Right unit, but the number is out by a factor of 1,000 or more. That's a prefix slip: go back to base units (A, not mA).";
      else msg = "The unit is right, but the number isn't. Check which values you used and where the brackets go.";
      out.innerHTML = `<p class="bad">Not yet. ${msg}</p>`;
    }
    // Tap to add or remove; drag to place exactly.
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || !el.contains(b) || b.dataset.dragged) { if (b) delete b.dataset.dragged; return; }
      if (b.dataset.tray != null) { if (typed) { inp.value += (inp.value && !/[\s(]$/.test(inp.value) ? " " : "") + label(tray[+b.dataset.tray]).replace("²", "^2").replace("√", "sqrt") + " "; inp.focus(); showLive(); } else { line.push(tileFor(tray[+b.dataset.tray])); draw(); } }
      else if (b.dataset.line != null) { line.splice(+b.dataset.line, 1); draw(); }
      else if (b.dataset.m) { typed = b.dataset.m === "type"; $$(".eq-mode button", el).forEach((x) => x.classList.toggle("on", x === b)); $(".eq-wrap", el).hidden = typed; $(".eq-typed", el).hidden = !typed; if (typed && !inp.value && line.length) inp.value = line.map(label).join(" ").replace(/²/g, "^2").replace(/√/g, "sqrt"); showLive(); if (typed) inp.focus(); }
      else if (b.dataset.eq === "check") check();
      else if (b.dataset.eq === "clear") { line = []; inp.value = ""; out.innerHTML = ""; draw(); }
    });
    inp.addEventListener("input", showLive);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    dragify(el, "[data-tray], [data-line]", (b, x, y) => {
      const from = b.dataset.tray != null ? { tray: +b.dataset.tray } : { line: +b.dataset.line };
      const over = lineEl.getBoundingClientRect();
      const inside = x >= over.left - 20 && x <= over.right + 20 && y >= over.top - 24 && y <= over.bottom + 24;
      if (typed) return;
      if (!inside) { if (from.line != null) { line.splice(from.line, 1); draw(); } return; }
      const tile = from.tray != null ? tileFor(tray[from.tray]) : line[from.line];
      let at = insertIndex(lineEl, x, y);
      if (from.line != null) { line.splice(from.line, 1); if (at > from.line) at--; }
      line.splice(at, 0, tile); draw();
    }, (x, y) => { if (!typed) markDrop(lineEl, x, y); });
    draw();
    return { passed: () => passed };
  }
  // Where in the line a tile dropped at (x, y) should go.
  function insertIndex(lineEl, x, y) {
    const kids = $$("[data-line]", lineEl);
    for (let i = 0; i < kids.length; i++) {
      const r = kids[i].getBoundingClientRect();
      if (y < r.top - 4) return i;
      if (y <= r.bottom + 4 && x < r.left + r.width / 2) return i;
    }
    return kids.length;
  }
  function markDrop(lineEl, x, y) {
    $$(".drop-before, .drop-after", lineEl).forEach((k) => k.classList.remove("drop-before", "drop-after"));
    const kids = $$("[data-line]", lineEl); if (!kids.length) return;
    const i = insertIndex(lineEl, x, y);
    if (i < kids.length) kids[i].classList.add("drop-before"); else kids[kids.length - 1].classList.add("drop-after");
  }

  // ---------- Drag with a pointer (mouse, finger or pen) ----------
  // A press that doesn't move is a tap (the click handler deals with it).
  function dragify(root, sel, onDrop, onMove) {
    root.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(sel); if (!b || !root.contains(b) || e.button > 0) return;
      const sx = e.clientX, sy = e.clientY; let ghost = null;
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        if (!ghost) {
          ghost = b.cloneNode(true); ghost.classList.add("eq-ghost"); document.body.appendChild(ghost);
          b.classList.add("eq-lift"); root.classList.add("dragging");
          try { b.setPointerCapture(e.pointerId); } catch (er) { /* older browsers */ }
        }
        ev.preventDefault();
        ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
        if (onMove) onMove(ev.clientX, ev.clientY);
      };
      const up = (ev) => {
        b.removeEventListener("pointermove", move); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", up);
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
        if (!ghost) return;
        ghost.remove(); b.classList.remove("eq-lift"); root.classList.remove("dragging");
        $$(".drop-before, .drop-after", root).forEach((k) => k.classList.remove("drop-before", "drop-after"));
        b.dataset.dragged = "1"; setTimeout(() => { delete b.dataset.dragged; }, 50);
        if (ev.type === "pointerup") onDrop(b, ev.clientX, ev.clientY);
      };
      b.addEventListener("pointermove", move); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    });
  }

  // ---------- The rearranger ----------
  // Each side is a product: { num: ["I", "R"], den: [] }. Moving a symbol across the equals
  // sign does the opposite to both sides: something multiplying arrives dividing, and back.
  // spec: { left: "V", right: "I × R", goal: "R", why: "..." }
  function parseSide(s) {
    const side = { num: [], den: [] }; let bottom = false;
    s.split(/\s*([×÷])\s*/).forEach((p) => { if (p === "×") bottom = false; else if (p === "÷") bottom = true; else if (p && p !== "1") (bottom ? side.den : side.num).push(p); });
    return side;
  }
  const sideText = (sd) => { const t = sd.num.length ? sd.num.join(" × ") : "1"; return sd.den.length ? (sd.num.length > 1 ? `(${t})` : t) + " ÷ " + (sd.den.length > 1 ? `(${sd.den.join(" × ")})` : sd.den[0]) : t; };
  function rearrange(host, spec, onPass) {
    host.innerHTML = ""; const el = document.createElement("div"); host.appendChild(el);
    let L = parseSide(spec.left), R = parseSide(spec.right), log = [], done = false;
    el.classList.add("eqb", "rearr");
    function render() {
      const side = (sd, k) => `<div class="rr-side" data-side="${k}">${sd.num.length ? sd.num.map((s, i) => `<button type="button" class="eq-tile eq-var" data-sym="${k}:num:${i}">${esc(s)}</button>`).join(`<span class="rr-op">×</span>`) : `<span class="rr-one">1</span>`}${sd.den.length ? `<span class="rr-bar"></span><div class="rr-den">${sd.den.map((s, i) => `<button type="button" class="eq-tile eq-var" data-sym="${k}:den:${i}">${esc(s)}</button>`).join(`<span class="rr-op">×</span>`)}</div>` : ""}</div>`;
      el.innerHTML = `<p class="hint">Goal: get <b>${esc(spec.goal)}</b> on its own. Drag a symbol across the = sign, or tap it to move it. Whatever you do, you do to both sides.</p>
        <div class="rr">${side(L, "L")}<span class="rr-eq">=</span>${side(R, "R")}</div>
        <ol class="rr-log">${log.map((x) => `<li>${x}</li>`).join("")}</ol>
        <div class="row"><button type="button" class="btn small ghost" data-rr="reset">↺ Start again</button></div><div class="eq-out"></div>`;
      const alone = (a) => a.num.length === 1 && !a.den.length && a.num[0] === spec.goal;
      if (alone(L) || alone(R)) {
        const other = alone(L) ? R : L;
        done = true;
        $(".eq-out", el).innerHTML = `<p class="ok">✅ <b>${esc(spec.goal)} = ${esc(sideText(other))}</b>${log.length > 2 ? ` <span class="hint">(done in ${log.length} moves; it can be done in fewer)</span>` : ""}</p>${spec.why ? `<div class="tip">${spec.why}</div>` : ""}`;
        if (onPass) onPass(sideText(other));
      }
    }
    function move(ref) {
      if (done) return;
      const [k, part, i] = ref.split(":");
      const from = k === "L" ? L : R, to = k === "L" ? R : L;
      const s = from[part][+i];
      from[part].splice(+i, 1);
      to[part === "num" ? "den" : "num"].push(s);
      // Cancel a symbol that is now on the top and bottom of the same side.
      [L, R].forEach((sd) => sd.num.slice().forEach((x) => { const j = sd.den.indexOf(x); if (j >= 0) { sd.den.splice(j, 1); sd.num.splice(sd.num.indexOf(x), 1); } }));
      log.push(part === "num" ? `÷ both sides by <b>${esc(s)}</b>: it was multiplying, so it moves across and divides.` : `× both sides by <b>${esc(s)}</b>: it was dividing, so it moves across and multiplies.`);
      render();
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || b.dataset.dragged) return;
      if (b.dataset.sym) move(b.dataset.sym);
      if (b.dataset.rr === "reset") { L = parseSide(spec.left); R = parseSide(spec.right); log = []; done = false; render(); }
    });
    dragify(el, "[data-sym]", (b, x, y) => {
      const k = b.dataset.sym[0];
      const other = $(`[data-side="${k === "L" ? "R" : "L"}"]`, el).getBoundingClientRect();
      const eq = $(".rr-eq", el).getBoundingClientRect();
      const crossed = k === "L" ? x > eq.left : x < eq.right;
      if (crossed || (x >= other.left && x <= other.right && y >= other.top - 30 && y <= other.bottom + 30)) move(b.dataset.sym);
    });
    render();
  }

  return { mount, rearrange, evaluate, tokenize, quantity, unitName, dimOf, same, dragify };
})();
