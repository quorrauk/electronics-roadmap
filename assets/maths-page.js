// The website's maths page: every maths module to read through, with the live equation
// builder, the breadboard diagrams and a "try a question" generator. The guided version,
// with progress, practice tests and measuring, is the Maths track in the Sparkbench app.
(function () {
  const { $, $$, esc } = EB;
  const D = EB.MATHS;
  const root = $("#mp");
  const STEP = { card: "Idea", worked: "Worked example", build: "Build the equation", rearrange: "Rearrange", diagram: "Diagram", truth: "Truth table", bits: "Bits", cpu: "Tiny CPU" };
  let html = `<h1>🧮 Maths and logic track</h1>
    <p class="lead">The maths behind every circuit. Each module goes: one idea at a time (and how you'd know the numbers), a worked example, then you build the equation yourself by dragging tiles or typing. The unit strip under the equation tells you straight away if the units come out wrong.</p>
    <div class="card"><h2>The method, every time</h2><ol><li><b>Find the figures:</b> datasheet 📄, on the part 🏷️, measured 📏, or your choice 🎯.</li><li><b>Back to base units:</b> 15 mA → 0.015 A, 4.7 kΩ → 4,700 Ω.</li><li><b>Estimate,</b> in your head, to one figure.</li><li><b>Build the equation and calculate.</b></li><li><b>Pick a real part</b> (the next standard value up), and check its power.</li><li><b>Build it, measure it, explain the gap.</b></li></ol></div>
    <nav class="mp-toc">${D.MODULES.map((m) => `<a class="btn small ghost" href="#${m.id}">${esc(m.code)} ${esc(m.title)}</a>`).join("")}<a class="btn small ghost" href="#diagrams">🔌 All circuit diagrams</a></nav>`;
  html += D.MODULES.map((m) => `<details class="card mp-mod" id="${m.id}"><summary><span class="m-code">${esc(m.code)}</span><div><h2>${m.icon} ${esc(m.title)}</h2><span class="hint">${esc(m.summary)}</span></div></summary>
    ${m.steps.map((st, i) => st.t in STEP ? `<div class="mp-step" data-m="${m.id}" data-i="${i}"></div>` : "").join("")}
    ${m.gens.length ? `<div class="card"><h3>🎲 Try a question</h3><p class="hint">New numbers every time. Estimate first, then answer: prefixes are fine (14.7 mA, 4k7).</p><div class="mp-q" data-m="${m.id}"></div><button type="button" class="btn small" data-new="${m.id}">Another question</button></div>` : ""}
    </details>`).join("");
  html += `<h2 id="diagrams">🔌 Circuit diagrams</h2><p class="lead">Series, parallel and the common mistakes, as a schematic and on a breadboard. Tap a hole to see what it's joined to.</p><div id="mp-dg"></div>
    ${D.COMING.length ? `<div class="card"><h2>Coming next</h2><ul>${D.COMING.map(([c, t, s]) => `<li><b>${esc(c)} ${esc(t)}:</b> ${esc(s)}</li>`).join("")}</ul></div>` : ""}`;
  root.insertAdjacentHTML("beforeend", html);
  // Fill each module the first time it's opened.
  function fill(det) {
    if (det.dataset.ready) return; det.dataset.ready = "1";
    const m = D.byId[det.id];
    $$(".mp-step", det).forEach((el) => {
      const st = m.steps[+el.dataset.i];
      if (st.t === "card") {
        el.innerHTML = `<div class="card mcard">${st.title ? `<h3>${esc(st.title)}</h3>` : ""}${st.html}${st.diagram ? `<div class="m-diag"></div>` : ""}${st.how ? `<details class="how"><summary>🔎 How would you know?</summary><p>${esc(st.how)}</p></details>` : ""}${st.q ? `<div class="m-q"></div>` : ""}</div>`;
        if (st.diagram) EB.BB.mount($(".m-diag", el), st.diagram);
        if (st.q) EB.mathsQuestion($(".m-q", el), Object.assign({}, st.q), "learn", () => {});
      } else if (st.t === "worked") el.innerHTML = `<div class="card"><h3>${esc(st.title)}</h3><ol class="worked">${st.lines.map(([l, src], i) => `<li${i ? "" : ' class="given"'}>${l}${src ? ` <span class="src">${esc(src)}</span>` : ""}</li>`).join("")}</ol></div>`;
      else if (st.t === "build") { el.innerHTML = `<div class="card"><h3>${esc(st.title)}</h3><div class="m-eq"></div></div>`; EB.EQ.mount($(".m-eq", el), st.spec); }
      else if (st.t === "rearrange") { el.innerHTML = `<div class="card"><h3>${esc(st.title)}</h3><div class="m-eq"></div></div>`; EB.EQ.rearrange($(".m-eq", el), st.spec); }
      else if (st.t === "diagram") { el.innerHTML = `<div class="card"><div class="m-diag"></div></div>`; EB.BB.mount($(".m-diag", el), st.id); }
      else if (EB.mathsLogicStep[st.t]) EB.mathsLogicStep[st.t](el, st, (t) => (t ? `<h3>${esc(t)}</h3>` : ""), () => {});
    });
    const q = $(".mp-q", det); if (q) ask(q, m);
  }
  function ask(el, m) { EB.mathsQuestion(el, Object.assign({ mod: m.id }, EB.M.pick(m.gens)()), "test", () => {}); }
  $$(".mp-mod", root).forEach((det) => det.addEventListener("toggle", () => det.open && fill(det)));
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-new]"); if (b) ask($(`.mp-q[data-m="${b.dataset.new}"]`, root), D.byId[b.dataset.new]); });
  const open = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.classList.contains("mp-mod")) { d.open = true; fill(d); d.scrollIntoView(); } };
  window.addEventListener("hashchange", open); open();
  EB.BB.gallery($("#mp-dg"));
})();
