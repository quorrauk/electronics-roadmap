// Tutorials: every tool course, open from the first step, with the program clicks in the step.
// Ticking a step uses the same saved progress as the guide, so a level finished here counts there too.
EB.screen("tutorials", function (root) {
  const { $, esc } = EB;
  const courses = () => (window.ROADMAP && ROADMAP.courses) || [];
  const ticks = () => EB.get("guide", {});
  const keyOf = (id, n) => `c:${id}:${n}`;
  const stepsOf = (c) => c.parts.flatMap((p) => p.steps.map((st) => ({ st, part: p })));

  function home() {
    root.innerHTML = `<h1>🧰 Tutorials</h1>
      <p class="lead">One tutorial for each program. Every step says what to click, what you should see, and how you know it worked. Nothing here is locked.</p>
      <div class="tiles">${courses().map((c) => {
        const steps = stepsOf(c), done = steps.filter(({ st }) => ticks()[keyOf(c.id, st.n)]).length;
        return `<a class="tile wide" href="#tutorials/${c.id}"><span>${c.icon}</span><b>${esc(c.name)}</b><small>${done} of ${steps.length} steps done. Open any step.</small></a>`;
      }).join("")}</div>
      <p class="hint">If a step says measure, open <a href="#tutorials/meter">Use a multimeter</a> first. Wokwi has no multimeter: measure that circuit in Tinkercad.</p>`;
  }

  function course(id) {
    const c = courses().find((x) => x.id === id);
    if (!c) return home();
    const steps = stepsOf(c);
    root.innerHTML = `<a class="btn small ghost" href="#tutorials">← Tutorials</a>
      <h1>${c.icon} ${esc(c.name)}</h1>
      <p class="lead">Follow the numbered clicks in the program. Tick a step when the check at the bottom is true.</p>
      <p><a class="btn ghost" href="${esc(c.url)}" data-ext>Open ${esc(c.name)} ↗</a></p>
      <ol class="gsteps">${steps.map(({ st, part }) => {
        const d = !!ticks()[keyOf(c.id, st.n)];
        return `<li><a class="gstep${d ? " done" : ""}" href="#tutorials/${c.id}/${st.n}"><span class="st">${d ? "✅" : "○"}</span><span class="t">${esc(st.t)}</span><small>${esc(part.name)}</small></a></li>`;
      }).join("")}</ol>`;
  }

  function step(id, n) {
    const c = courses().find((x) => x.id === id);
    const found = c && stepsOf(c).find(({ st }) => st.n === +n);
    if (!found) return course(id);
    const { st, part } = found;
    const steps = stepsOf(c);
    const i = steps.findIndex(({ st: s }) => s.n === st.n);
    const prev = steps[i - 1], next = steps[i + 1];
    const d = !!ticks()[keyOf(c.id, st.n)];
    root.innerHTML = `<a class="btn small ghost" href="#tutorials/${c.id}">← ${esc(c.name)}</a>
      <p class="hint">${c.icon} ${esc(c.name)} · ${esc(part.name)} · step ${i + 1} of ${steps.length}</p>
      <h1>${esc(st.t)}</h1>
      <div class="card course-body">${st.html}</div>
      <div class="row"><a class="btn ghost" href="${esc(c.url)}" data-ext>Open ${esc(c.name)} ↗</a></div>
      <div class="stepbar">
        ${prev ? `<a class="btn small ghost" href="#tutorials/${c.id}/${prev.st.n}">← Back</a>` : `<a class="btn small ghost" href="#tutorials/${c.id}">← Steps</a>`}
        <span class="sb-n">${i + 1} / ${steps.length}</span>
        <div class="sb-r">${d ? `<span class="ok">✅ Done</span>` : `<button class="btn" id="tu-done">✅ Done it</button>`}
        ${next ? `<a class="btn" href="#tutorials/${c.id}/${next.st.n}">Next step →</a>` : `<a class="btn" href="#tutorials">All tutorials →</a>`}</div>
      </div>`;
    if (EB.gloss) EB.gloss($(".course-body", root));
    const done = $("#tu-done");
    if (done) done.onclick = () => {
      const g = ticks();
      const k = keyOf(c.id, st.n);
      if (!g[k]) {
        g[k] = new Date().toISOString().slice(0, 10);
        EB.set("guide", g);
        if (c.id === "tinkercad" || c.id === "wokwi") { EB.addXP(15, "Tutorial step"); EB.bump("simSteps"); }
        else EB.addXP(10, "Tutorial step");
      }
      location.hash = next ? `tutorials/${c.id}/${next.st.n}` : `tutorials/${c.id}`;
    };
  }

  function show() {
    const bits = location.hash.slice(1).split("/");
    if (bits[1] && bits[2]) step(bits[1], bits[2]);
    else if (bits[1]) course(bits[1]);
    else home();
  }
  EB.onShow("tutorials", show);
  show();
});
