(function () {
  const LEVELS = ["", "Beginner", "Improver", "Intermediate", "Advanced", "Stretch goal"];
  const id = new URLSearchParams(location.search).get("p");
  const order = PATH.flat();
  const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
  const p = byId[id];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (x) => document.getElementById(x);

  if (!p) {
    $("g-title").textContent = "Project not found";
    $("g-summary").innerHTML = '<a href="index.html#roadmap">Back to the step-by-step path</a>';
    return;
  }

  const stepNo = order.indexOf(id) + 1;
  const isSide = stepNo === 0;
  const g = GUIDES[id];
  const t = TRACKS[p.track];
  document.title = `${isSide ? (p.degree ? "Degree path" : "Side quest") : "Step " + stepNo}: ${p.title} · Electronics Roadmap`;
  $("g-meta").innerHTML = `<span class="tag">${isSide ? `${p.degree ? "Degree path" : "Side quest"} · after Step ${p.after}` : `Step ${stepNo} of ${order.length}`} · ${t.icon} ${esc(t.name)}</span><span class="level l${p.level}">${LEVELS[p.level]}</span>`;
  $("g-title").textContent = p.title;
  $("g-summary").textContent = p.summary;

  const need = (g && g.need) || p.parts;
  $("g-need").innerHTML = `<h2>What you need</h2><ul>${need.map((x) => `<li>${x}</li>`).join("")}</ul>
    <p class="facts"><span>💷 ${esc(p.cost)}</span><span>⏱️ ${esc(p.time)}</span></p>
    ${g && g.intro ? `<p>${g.intro}</p>` : ""}
    ${p.skills ? `<p class="g-look"><strong>🔎 Topics to look up for this project:</strong> ${p.skills.map((k) => `<a href="https://www.google.com/search?q=${encodeURIComponent(k + " electronics tutorial")}" target="_blank" rel="noopener">${esc(k)}</a>`).join(" · ")}</p>` : ""}
    ${g && g.learn ? `<h2>By the end you'll be able to…</h2><ul>${g.learn.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
    ${g && p.degree && p.links.length ? `<h2>📺 Watch and read</h2><ul>${p.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>` : ""}`;

  const search = (q) => `<a href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">${esc(q)}</a>`;
  let quizN = 0;
  function quizHTML(q) {
    const n = quizN++;
    return `<div class="quiz" data-q="${n}"><p class="quiz-q"><strong>❓ Quick quiz:</strong> ${q.q}</p>
      <div class="quiz-opts">${q.options.map((o, i) => `<button type="button" data-i="${i}" data-a="${q.answer}">${o}</button>`).join("")}</div>
      <p class="quiz-why" hidden>${q.why || ""}</p></div>`;
  }
  function extras(s) {
    return (s.why ? `<p class="g-why"><strong>🧠 Why:</strong> ${s.why}</p>` : "") +
      (s.lookup ? `<p class="g-look"><strong>🔎 Look up:</strong> ${s.lookup.map(search).join(" · ")}</p>` : "") +
      (s.code ? `<details class="g-code"><summary>⌨️ Starter code: fill in the TODOs</summary><button type="button" class="copy">Copy</button><pre><code>${esc(s.code)}</code></pre></details>` : "") +
      (s.quiz ? quizHTML(s.quiz) : "");
  }

  if (p.exact) {
    const ex = document.createElement("section");
    ex.className = "card exact-banner";
    const n = window.EXACT_BUILDS && EXACT_BUILDS[id] ? ` (${EXACT_BUILDS[id].steps} steps)` : "";
    ex.innerHTML = `<h2>🛠️ Want every step spelled out?</h2><p>This guide gives you hints so you work things out yourself. The <strong>exact build</strong> gives you the full wiring, the complete code with the why, an online prototype to try first, and how to assemble it.</p><a class="btn" href="${p.exact}">Open the exact build${n} →</a>`;
    document.querySelector(".howto").before(ex);
  }
  const ON = window.ONLINE && ONLINE[id];
  if (ON) {
    const lab = { online: ["💻", "You can do this one online"], mixed: ["💻🔧", "Partly online, partly real parts"], parts: ["🔧", "Needs real parts"] }[ON.mode];
    const box = document.createElement("section");
    box.className = "card online-box mode-" + ON.mode;
    box.innerHTML = `<h2>${lab[0]} ${lab[1]}</h2><p>${ON.note}</p>`;
    document.querySelector(".howto").before(box);
  }

  function needsParts(i) {
    if (!ON) return false;
    return ON.parts === "all" ? true : (ON.parts || []).includes(i + 1);
  }

  const KEY = "electronics-roadmap-steps-" + id;
  const doneSteps = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));

  if (!g) {
    $("g-steps").outerHTML = `<section class="card"><h2>Walkthrough coming soon</h2>
      <p>The step-by-step guide for this project hasn't been written yet. Until then, use these starting points:</p>
      <ul>${p.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul></section>`;
    $("g-progress").textContent = "";
  } else {
    $("g-steps").innerHTML = g.steps.map((s, i) => `
      <li class="g-step${doneSteps.has(i) ? " done" : ""}${needsParts(i) ? " needs-parts" : ""}" id="s${i + 1}">
        <div class="g-num">${i + 1}</div>
        <div class="g-body">
          ${needsParts(i) ? '<p class="later-tag">🔧 Real parts step. If you\'re working online, skip it for now and come back later.</p>' : ""}
          <h3>${s.t}</h3>
          ${s.warn ? `<p class="g-warn">⚠️ ${s.warn}</p>` : ""}
          <div class="g-do">${s.do}</div>
          ${extras(s)}
          ${s.check ? `<p class="g-check"><strong>✅ Checkpoint:</strong> ${s.check}</p>` : ""}
          ${s.hint ? `<details class="g-hint"><summary>💡 Stuck? Open a hint</summary><div>${s.hint}</div></details>` : ""}
          <label class="done-toggle"><input type="checkbox" data-i="${i}"${doneSteps.has(i) ? " checked" : ""}> Done this step</label>
        </div>
      </li>`).join("");
    if (!g.bridge && ON && ON.mode !== "parts") {
      g.bridge = "<p>Do the online steps first, in the simulator named at the top. When your parts arrive: rebuild the circuit in the same layout as your simulation, copy your code across, then change the <strong>pin numbers</strong> to match your real board's pinout. Add what simulators don't need: a proper power supply sized for your LEDs or motors, a shared ground, and decoupling capacitors. Real parts vary a little, so re-tune any thresholds or timings.</p>";
    }
    $("g-done").innerHTML = (g.bridge ? `<div class="bridge"><h2>🔁 Moving it from online to real parts</h2>${g.bridge}</div>` : "") +
      (g.quiz ? `<div class="final-quiz"><h2>🏁 End-of-project quiz</h2>${g.quiz.map(quizHTML).join("")}</div>` : "") +
      (g.challenge ? `<div class="challenge"><h2>🏆 Challenge (no hints)</h2><p>${g.challenge}</p></div>` : "") +
      `<h2>🎉 You've finished when…</h2><p>${g.doneWhen}</p>
      <label class="done-toggle big"><input type="checkbox" id="proj-done"> I've built this project</label>`;
    $("g-steps").addEventListener("change", (e) => {
      const i = e.target.dataset.i;
      if (i === undefined) return;
      e.target.checked ? doneSteps.add(+i) : doneSteps.delete(+i);
      localStorage.setItem(KEY, JSON.stringify([...doneSteps]));
      e.target.closest(".g-step").classList.toggle("done", e.target.checked);
      progress();
      rankUpdate();
    });
    progress();
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".quiz-opts button");
    if (b) {
      const box = b.closest(".quiz");
      const right = b.dataset.i === b.dataset.a;
      box.querySelectorAll("button").forEach((x) => { x.classList.remove("right", "wrong"); if (x.dataset.i === x.dataset.a && right) x.classList.add("right"); });
      b.classList.add(right ? "right" : "wrong");
      const why = box.querySelector(".quiz-why");
      why.hidden = !right;
      if (right) {
        const QK = "electronics-roadmap-quiz";
        const qs = new Set(JSON.parse(localStorage.getItem(QK) || "[]"));
        qs.add(id + ":" + box.dataset.q);
        localStorage.setItem(QK, JSON.stringify([...qs]));
        rankUpdate();
      }
      if (!right) { box.querySelector(".quiz-q").dataset.tries = "1"; }
      return;
    }
    const c = e.target.closest(".copy");
    if (c) {
      navigator.clipboard && navigator.clipboard.writeText(c.nextElementSibling.textContent);
      c.textContent = "Copied";
      setTimeout(() => (c.textContent = "Copy"), 1500);
    }
  });

  function rankUpdate() { Ranks.celebrate(); Ranks.renderChip($("rank-chip")); }
  Ranks.renderChip($("rank-chip"));
  Ranks.celebrate();

  function progress() {
    if (!g) return;
    const n = doneSteps.size, total = g.steps.length;
    $("g-fill").style.width = (100 * n / total) + "%";
    $("g-progress").textContent = `${n} of ${total} steps done`;
  }

  // Whole-project "built it" flag shares storage with the catalogue page.
  const STORE = "electronics-roadmap-done";
  const built = new Set(JSON.parse(localStorage.getItem(STORE) || "[]"));
  const pd = $("proj-done");
  if (pd) {
    pd.checked = built.has(id);
    pd.addEventListener("change", () => {
      pd.checked ? built.add(id) : built.delete(id);
      localStorage.setItem(STORE, JSON.stringify([...built]));
      rankUpdate();
    });
  }

  ModeSwitch.mount(document.getElementById("mode-switch"));

  if (p.degree) {
    const grp = DEGREE.find((d) => d.ids.includes(p.id)), k = grp.ids.indexOf(p.id);
    const pv = grp.ids[k - 1], nx = grp.ids[k + 1];
    $("g-nav").innerHTML = (pv ? `<a class="btn ghost" href="guide.html?p=${pv}">← ${esc(byId[pv].title)}</a>` : `<a class="btn ghost" href="index.html#degree">← Degree path</a>`) +
      (nx ? `<a class="btn" href="guide.html?p=${nx}">${esc(byId[nx].title)} →</a>` : `<a class="btn" href="index.html#degree">Next track →</a>`);
    return;
  }
  if (isSide) {
    const base = order[p.after - 1];
    $("g-nav").innerHTML = `<a class="btn ghost" href="guide.html?p=${base}">← Step ${p.after}: ${esc(byId[base].title)}</a><a class="btn" href="index.html#side-quests">More side quests →</a>`;
    return;
  }
  const milestones = (window.LEARN_PATH || []).map((s) => s.milestone);
  const mi = milestones.indexOf(id);
  if (mi >= 0) {
    const prevM = milestones[mi - 1], nextM = milestones[mi + 1];
    $("g-nav").innerHTML =
      (prevM ? `<a class="btn ghost" href="guide.html?p=${prevM}">← ${esc(byId[prevM].title)}</a>` : `<a class="btn ghost" href="index.html#roadmap">← Path</a>`) +
      (nextM ? `<a class="btn" href="guide.html?p=${nextM}">${esc(byId[nextM].title)} →</a>` : `<a class="btn" href="index.html#roadmap">Back to the path →</a>`);
    return;
  }
  const prev = order[stepNo - 2], next = order[stepNo];
  $("g-nav").innerHTML =
    (prev ? `<a class="btn ghost" href="guide.html?p=${prev}">← Step ${stepNo - 1}: ${esc(byId[prev].title)}</a>` : "<span></span>") +
    (next ? `<a class="btn" href="guide.html?p=${next}">Step ${stepNo + 1}: ${esc(byId[next].title)} →</a>` : "");
})();
