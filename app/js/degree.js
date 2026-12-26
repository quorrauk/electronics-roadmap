// The degree syllabus screen (#degree): four years, each module's units, the module exams and your marks.
//   #degree              the whole syllabus
//   #degree/<module>     one module
//   #degree/u/<unit>     one unit, in the maths runner (see maths.js)
//   #degree/exam/<module>
// The syllabus itself is in degree-data.js, and the lessons in degree-<module>.js.
(function () {
  const { $, $$, esc } = EB;
  const G = EB.DEGREE, M = EB.M;
  const CLASS = [[70, "First"], [60, "Upper second (2:1)"], [50, "Lower second (2:2)"], [40, "Third"]];
  const EXAM_N = 20;
  const written = (m) => m.units.filter((u) => u.lesson);
  const complete = (m) => m.units.length > 0 && m.units.every((u) => u.lesson);
  const doneIn = (m) => written(m).filter((u) => EB.mathsDone(u.lesson.id)).length;
  const marks = () => EB.get("degexam", {});
  const mark = (m) => { const x = marks()[m.id]; return x ? x.best : null; };
  const classOf = (p) => (CLASS.find(([n]) => p >= n) || [0, "Not passed yet"])[1];
  const old = (id) => ((window.ROADMAP || {}).projects || []).find((p) => p.id === id);
  // A unit opens when the one before it is done, when you've started it, or when you choose to open it anyway.
  function open(unit) {
    const l = unit.list, i = l.indexOf(unit);
    return i <= 0 || EB.mathsDone(l[i - 1].id) || EB.mathsState(unit.id).i > 0 || EB.mathsDone(unit.id) || !!EB.get("skipped", {})["d/" + unit.id];
  }
  // Marks count by credits within a year, as at university.
  function yearMark(y) {
    const got = y.modules.filter((m) => mark(m) != null), c = got.reduce((a, m) => a + m.credits, 0);
    return c ? { pct: got.reduce((a, m) => a + mark(m) * m.credits, 0) / c, credits: c, of: y.modules.reduce((a, m) => a + m.credits, 0) } : null;
  }
  const oldLink = (id, label) => { const p = old(id); return p ? `<a class="btn small ghost" href="${EB.hasBuild(id) ? `#build/${id}` : EB.guideUrl(id)}"${EB.hasBuild(id) ? "" : " data-ext"}>🛠️ ${esc(label || p.title)}</a>` : ""; };

  function home(root) {
    const next = G.UNITS.find((u) => !EB.mathsDone(u.id));
    const total = G.MODULES.reduce((a, m) => a + m.units.length, 0), fin = G.UNITS.filter((u) => EB.mathsDone(u.id)).length;
    root.innerHTML = `<h1>🎓 Degree syllabus</h1>
      <p class="lead">Four years of electronic engineering, in the order a university teaches it. Every unit has short lessons and a problem sheet, and most have a lab you build.</p>
      ${next ? `<a class="card nextstep sb-card--hero" href="#degree/u/${next.id}"><small>${EB.mathsState(next.id).i ? "Carry on" : "Next unit"} · ${esc(next.module.title)}</small><b>${next.icon} ${esc(next.code)}: ${esc(next.title)}</b><span class="hint">${esc(next.summary)}</span><span class="btn">${EB.mathsState(next.id).i ? "Continue" : "Start"} →</span></a>` : ""}
      <div class="card"><p><span class="sb-mono">${fin}</span> of <span class="sb-mono">${G.UNITS.length}</span> units done, across four years and the extras.</p>
        <p class="hint">The structure and topic order follow the published <a href="https://www.imperial.ac.uk/study/courses/undergraduate/electrical-electronic-engineering-meng/" data-ext>MEng in Electrical and Electronic Engineering at Imperial College London</a>. The lessons, problems and labs here are our own. This isn't an Imperial course, Imperial has no part in it, and it doesn't award a qualification.</p></div>
      <details class="card group"><summary>Before Year 1: the foundation</summary><p>Be comfortable with the <a href="#maths">maths and logic track</a> up to M13. These two builds help too.</p><div class="row">${G.FOUNDATION.map((id) => oldLink(id)).join("")}</div></details>
      ${G.YEARS.map((y) => {
        const ym = yearMark(y), here = y.modules.some((m) => written(m).length);
        return `<h2>${esc(y.title)} ${ym && !y.extra ? `<small>${Math.round(ym.pct)}% over ${ym.credits} of ${ym.of} credits · ${classOf(ym.pct)}</small>` : ""}</h2><p class="hint">${esc(y.blurb)}${y.extra ? "" : ` Counts for ${y.weight}% of the degree.`}</p>
          ${here ? modules(y) : `<details class="group"><summary>See the ${y.modules.length} modules</summary>${modules(y)}</details>`}`;
      }).join("")}`;
  }
  const size = (m) => (m.from ? `theme from ${esc(m.from)}` : `${m.credits} credits · ${esc(m.term)}`);
  function modules(y) {
    return y.modules.map((m) => {
      const w = written(m).length, mk = mark(m), d = doneIn(m), full = w && d === m.units.length;
      return `<a href="#degree/${m.id}" class="card mrow${full ? " done" : ""}${w ? "" : " planned"}"><div><b>${esc(m.title)}</b><br><span class="hint">${size(m)} · ${m.units.length} units</span></div><span class="m-st">${mk != null ? `${mk}%` : w ? `${d}/${m.units.length}` : "Planned"}</span></a>`;
    }).join("");
  }

  function modulePage(root, m) {
    const w = written(m).length, d = doneIn(m), mk = mark(m);
    root.innerHTML = `<a class="btn small ghost" href="#degree">← Degree syllabus</a><h1>${esc(m.title)}</h1>
      <p class="lead">${esc(m.year.title)} · ${size(m)}</p>${m.note ? `<p>${esc(m.note)}</p>` : ""}
      ${w ? "" : `<div class="card"><p>This module's lessons aren't written yet. Here's what it will cover. Where a unit already has a build, you can do that now.</p></div>`}
      ${m.units.map((u) => {
        const l = u.lesson, b = u.old ? oldLink(u.old, l && EB.hasBuild(u.old) ? "Lab build" : "") : "";
        if (!l) return `<div class="card mrow planned"><span class="m-code">${u.n}</span><div><b>${esc(u.title)}</b>${u.lab ? `<br><span class="hint">Lab: ${esc(u.lab)}</span>` : ""}${b ? `<div class="row">${b}</div>` : ""}</div><span class="m-st">Planned</span></div>`;
        const s = EB.mathsState(l.id), done = EB.mathsDone(l.id), op = open(l);
        return `<div class="card mrow${done ? " done" : ""}"><span class="m-code">${u.n}</span><div><b>${l.icon} ${esc(u.title)}</b><br><span class="hint">${esc(l.summary)}</span>${u.lab ? `<br><span class="hint">Lab: ${esc(u.lab)}</span>` : ""}
          <div class="row">${op ? `<a class="btn small" href="#degree/u/${l.id}">${done ? "Look again" : s.i ? "Continue" : "Start"} →</a>` : `<button type="button" class="btn small ghost" data-any="${l.id}">Open anyway</button>`}${b}</div></div><span class="m-st">${done ? "✅" : !op ? "🔒" : s.i ? `${s.i}/${l.steps.length}` : ""}</span></div>`;
      }).join("")}
      ${complete(m) ? `<div class="card"><h2>📝 Module exam</h2><p>${EXAM_N} questions from every unit, one go each. You need ${m.year.pass}% to pass and 70% for a First. Your best mark counts${m.from ? ", but not towards the degree" : `, and it's weighted by the module's ${m.credits} credits`}.</p>
        ${mk != null ? `<p>Best so far: <b>${mk}%</b> · ${classOf(mk)}</p>` : d < m.units.length ? `<p class="hint">You've finished ${d} of ${m.units.length} units. You can sit it now to see where you stand.</p>` : ""}
        <a class="btn" href="#degree/exam/${m.id}">${mk != null ? "Sit it again" : "Start the exam"} →</a></div>` : ""}`;
    $$("[data-any]", root).forEach((b) => b.onclick = () => {
      const s = EB.get("skipped", {}); s["d/" + b.dataset.any] = new Date().toISOString().slice(0, 10); EB.set("skipped", s); location.hash = `#degree/u/${b.dataset.any}`;
    });
  }

  // Every unit gets an equal share of questions, then the order is shuffled.
  function paper(m) {
    const us = written(m).map((u) => u.lesson), out = [];
    const bags = us.map((u) => M.shuffle(u.gens.slice()));
    for (let i = 0; out.length < EXAM_N; i++) { const k = i % us.length, bag = bags[k], g = bag[Math.floor(i / us.length) % bag.length]; out.push(Object.assign({ mod: us[k].id }, g(), { from: us[k].id })); }
    return M.shuffle(out);
  }
  function exam(root, m) {
    const qs = paper(m), miss = {}; let n = 0, right = 0;
    root.innerHTML = `<a class="btn small ghost" href="#degree/${m.id}">← ${esc(m.title)}</a><h1>📝 ${esc(m.title)}: exam</h1><p class="lead">${EXAM_N} questions, one go each. Use the calculator, your formula sheet and paper. Leaving this page ends the exam without a mark.</p>
      <p class="sb-mono ex-n"></p><div class="card ex-q"></div><div class="row"><button type="button" class="btn" id="ex-next" hidden></button></div>`;
    const next = $("#ex-next", root);
    const show = () => {
      $(".ex-n", root).textContent = `Question ${n + 1} of ${EXAM_N}`;
      EB.mathsQuestion($(".ex-q", root), qs[n], "test", (good) => {
        if (good) right++; else miss[qs[n].from] = (miss[qs[n].from] || 0) + 1;
        next.hidden = false; next.textContent = n < EXAM_N - 1 ? "Next question →" : "See your mark";
      });
    };
    next.onclick = () => {
      next.hidden = true; n++;
      if (n < EXAM_N) return show();
      const pct = Math.round(100 * right / EXAM_N), all = marks(), was = all[m.id], pass = pct >= m.year.pass;
      all[m.id] = { best: Math.max(pct, was ? was.best : 0), last: pct, at: new Date().toISOString().slice(0, 10) }; EB.set("degexam", all);
      if (pass && !(was && was.best >= m.year.pass)) EB.addXP(150, `Passed ${m.title}`);
      $(".ex-n", root).textContent = "";
      const weak = Object.entries(miss).sort((a, b) => b[1] - a[1]);
      $(".ex-q", root).innerHTML = `<div class="done-card"><h2>${pct}%: ${pass ? classOf(pct) : "not a pass yet"}</h2><p>${right} of ${EXAM_N} right.</p>
        ${weak.length ? `<p>Units to go over again:</p><ul>${weak.map(([id, k]) => `<li><a href="#degree/u/${id}">${esc(G.byId[id].code)}: ${esc(G.byId[id].title)}</a> (${k} missed)</li>`).join("")}</ul><p class="hint">The working for each miss is in your <a href="#maths/journal">mistake journal</a>.</p>` : `<p>Full marks.</p>`}
        <a class="btn" href="#degree/${m.id}">Back to the module</a></div>`;
    };
    show();
  }

  EB.screen("degree", function (root) {
    EB.onShow("degree", () => {
      const [, a, b] = location.hash.slice(1).split("/");
      if (a === "u" && G.byId[b]) {
        const u = G.byId[b];
        if (!open(u)) { location.hash = `#degree/${u.module.id}`; return; }
        root.innerHTML = `<a class="btn small ghost" href="#degree/${u.module.id}">← ${esc(u.module.title)}</a><div id="dgr"></div>`;
        EB.mathsRunner($("#dgr", root), u);
      } else if (a === "exam" && G.modById[b] && complete(G.modById[b])) exam(root, G.modById[b]);
      else if (G.modById[a]) modulePage(root, G.modById[a]);
      else home(root);
      window.scrollTo(0, 0);
    });
  });
})();
