// The website's maths page: every maths module to read through, with the live equation
// builder, the breadboard diagrams and a "try a question" generator. The guided version,
// with progress, practice tests and measuring, is the Maths track in the Sparkbench app.
(function () {
  const { $, $$, esc } = EB;
  const D = EB.MATHS;
  const root = $("#mp");
  const STEP = EB.READ_STEPS;
  let html = `<h1>🧮 Maths and logic track</h1>
    <p class="lead">The maths behind every circuit. Each module goes: one idea at a time (and how you'd know the numbers), a worked example, then you build the equation yourself by dragging tiles or typing. The unit strip under the equation tells you straight away if the units come out wrong.</p>
    <div class="card"><h2>The method, every time</h2><ol><li><b>Find the figures:</b> datasheet 📄, on the part 🏷️, measured 📏, or your choice 🎯.</li><li><b>Back to base units:</b> 15 mA → 0.015 A, 4.7 kΩ → 4,700 Ω.</li><li><b>Estimate,</b> in your head, to one figure.</li><li><b>Build the equation and calculate.</b></li><li><b>Pick a real part</b> (the next standard value up), and check its power.</li><li><b>Build it, measure it, explain the gap.</b></li></ol></div>
    <nav class="mp-toc">${D.MODULES.map((m) => `<a class="btn small ghost" href="#${m.id}">${esc(m.code)} ${esc(m.title)}</a>`).join("")}<a class="btn small ghost" href="#diagrams">🔌 All circuit diagrams</a></nav>`;
  html += D.MODULES.map((m) => `<details class="card mp-mod" id="${m.id}"><summary><span class="m-code">${esc(m.code)}</span><div><h2>${m.icon} ${esc(m.title)}</h2><span class="hint">${esc(m.summary)}</span></div></summary>
    ${m.steps.map((st, i) => STEP.includes(st.t) ? `<div class="mp-step" data-m="${m.id}" data-i="${i}"></div>` : "").join("")}
    ${m.gens.length ? `<div class="card"><h3>🎲 Try a question</h3><p class="hint">New numbers every time. Estimate first, then answer: prefixes are fine (14.7 mA, 4k7).</p><div class="mp-q" data-m="${m.id}"></div><button type="button" class="btn small" data-new="${m.id}">Another question</button></div>` : ""}
    </details>`).join("");
  html += `<h2 id="diagrams">🔌 Circuit diagrams</h2><p class="lead">Series, parallel and the common mistakes, as a schematic and on a breadboard. Tap a hole to see what it's joined to.</p><div id="mp-dg"></div>
    ${D.COMING.length ? `<div class="card"><h2>Coming next</h2><ul>${D.COMING.map(([c, t, s]) => `<li><b>${esc(c)} ${esc(t)}:</b> ${esc(s)}</li>`).join("")}</ul></div>` : ""}`;
  root.insertAdjacentHTML("beforeend", html);
  // Fill each module the first time it's opened.
  function fill(det) {
    if (det.dataset.ready) return; det.dataset.ready = "1";
    const m = D.byId[det.id];
    $$(".mp-step", det).forEach((el) => EB.readStep(el, m.steps[+el.dataset.i]));
    const q = $(".mp-q", det); if (q) ask(q, m);
  }
  function ask(el, m) { EB.mathsQuestion(el, Object.assign({ mod: m.id }, EB.M.pick(m.gens)()), "test", () => {}); }
  $$(".mp-mod", root).forEach((det) => det.addEventListener("toggle", () => det.open && fill(det)));
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-new]"); if (b) ask($(`.mp-q[data-m="${b.dataset.new}"]`, root), D.byId[b.dataset.new]); });
  const open = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.classList.contains("mp-mod")) { d.open = true; fill(d); d.scrollIntoView(); } };
  window.addEventListener("hashchange", open); open();
  EB.BB.gallery($("#mp-dg"));
})();
