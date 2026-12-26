// The website's degree page: the four-year syllabus, with every written unit to read through and try.
// Progress, the 10-question problem sheets and the module exams are on the Degree screen in the Sparkbench app.
(function () {
  const { $, $$, esc } = EB;
  const G = EB.DEGREE, STEP = EB.READ_STEPS, root = $("#mp");
  const EXACT = window.EXACT_BUILDS || {};
  const build = (id, label) => `<a class="btn small ghost" href="${EXACT[id] ? EXACT[id].href : `guide.html?p=${id}`}">🛠️ ${esc(label)}</a>`;
  const count = G.MODULES.filter((m) => !m.from).reduce((a, m) => a + m.units.length, 0);
  const unit = (u) => u.lesson
    ? `<details class="card mp-mod" id="${u.lesson.id}"><summary><span class="m-code">${u.n}</span><div><h2>${u.lesson.icon} ${esc(u.title)}</h2><span class="hint">${esc(u.lesson.summary)}</span></div></summary>
        ${u.lesson.steps.map((st, i) => STEP.includes(st.t) || st.t === "ask" ? `<div class="mp-step" data-i="${i}"></div>` : "").join("")}
        <div class="card"><h3>🎲 Try a problem</h3><p class="hint">New numbers every time. Prefixes are fine (14.7 mA, 4k7).</p><div class="mp-q"></div><button type="button" class="btn small" data-new="${u.lesson.id}">Another problem</button></div></details>`
    : `<li><b>${esc(u.title)}</b>${u.lab ? `<br><span class="hint">Lab: ${esc(u.lab)}</span>` : ""}${u.old ? `<br>${build(u.old, "Build for this unit")}` : ""}</li>`;
  const mod = (m) => {
    const any = m.units.some((u) => u.lesson), head = `<span class="hint">${m.from ? `theme from ${esc(m.from)}` : `${m.credits} credits · ${esc(m.term)}`} · ${m.units.length} units${any ? "" : " · planned"}</span>`;
    return any ? `<details class="mp-group" id="${m.id}"><summary><b>${esc(m.title)}</b><br>${head}</summary>${m.units.map(unit).join("")}</details>`
      : `<details class="card" id="${m.id}"><summary><b>${esc(m.title)}</b><br>${head}</summary>${m.note ? `<p>${esc(m.note)}</p>` : ""}<ol>${m.units.map(unit).join("")}</ol></details>`;
  };
  root.insertAdjacentHTML("beforeend", `<h1>🎓 Degree syllabus</h1>
    <p class="lead">Four years of electronic engineering, in the order a university teaches it. Every unit has short lessons and a problem sheet, and most have a lab you build. All ${count} units are written, and there are extras for afterwards.</p>
    <div class="card"><p>The structure and topic order follow the published <a href="https://www.imperial.ac.uk/study/courses/undergraduate/electrical-electronic-engineering-meng/">MEng in Electrical and Electronic Engineering at Imperial College London</a>. The lessons, problems and labs here are our own. This isn't an Imperial course, Imperial has no part in it, and it doesn't award a qualification.</p></div>
    <div class="card"><h2>Before Year 1</h2><p>Be comfortable with the <a href="maths.html">maths and logic track</a> up to M13. These two builds help too.</p><div class="row">${build("deg-m1", "Algebra for circuits")}${build("deg-x1", "Reading datasheets")}</div></div>
    ${G.YEARS.map((y) => `<h2>${esc(y.title)}</h2><p class="hint">${esc(y.blurb)}${y.extra ? "" : ` Counts for ${y.weight}% of the degree.`}</p>${y.modules.map(mod).join("")}`).join("")}`);
  // Fill each unit the first time it's opened.
  function fill(det) {
    if (det.dataset.ready) return; det.dataset.ready = "1";
    const u = G.byId[det.id];
    $$(".mp-step", det).forEach((el) => {
      const st = u.steps[+el.dataset.i];
      EB.readStep(el, st.t === "ask" ? { t: "card", title: "Your turn", html: "", q: st.q } : st);
    });
    ask(u);
  }
  function ask(u) { EB.mathsQuestion($(`#${u.id} .mp-q`), Object.assign({ mod: u.id }, EB.M.pick(u.gens)()), "test", () => {}); }
  $$(".mp-mod", root).forEach((d) => d.addEventListener("toggle", () => d.open && fill(d)));
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-new]"); if (b) ask(G.byId[b.dataset.new]); });
  const open = () => {
    const d = location.hash && document.getElementById(location.hash.slice(1)); if (!d) return;
    const group = d.parentElement.closest("details"); if (group) group.open = true;
    if (d.tagName === "DETAILS") { d.open = true; if (d.classList.contains("mp-mod")) fill(d); }
    d.scrollIntoView();
  };
  window.addEventListener("hashchange", open); open();
})();
