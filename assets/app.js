(function () {
  const LEVELS = ["", "Beginner", "Improver", "Intermediate", "Advanced", "Stretch goal"];
  const STORE = "electronics-roadmap-done";
  const done = new Set(JSON.parse(localStorage.getItem(STORE) || "[]"));
  const state = { track: "all", level: 0, q: "", hideDone: false };

  const grid = document.getElementById("project-grid");
  const chips = document.getElementById("track-chips");
  const blurb = document.getElementById("track-blurb");
  const empty = document.getElementById("empty");

  const STEP = {};
  PATH.flat().forEach((id, i) => { STEP[id] = i + 1; });
  const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Every project with an exact step-by-step build, grouped by track (from data/exact-builds.js).
  (function allBuilds() {
    const box = document.getElementById("all-builds");
    if (!box) return;
    const have = PROJECTS.filter((p) => p.exact);
    const groups = Object.entries(TRACKS).map(([id, t]) => [t, have.filter((p) => p.track === id)]).filter(([, ps]) => ps.length);
    box.innerHTML = `<details class="card all-builds"><summary><strong>📚 Every exact build (${have.length})</strong>: every project, spelled out step by step</summary>` +
      groups.map(([t, ps]) => `<h3>${t.icon} ${esc(t.name)}</h3><ul>${ps.map((p) => `<li><a href="${p.exact}">${esc(p.title)}</a>${window.EXACT_BUILDS && EXACT_BUILDS[p.id] ? ` <span class="muted">· ${EXACT_BUILDS[p.id].steps} steps</span>` : ""}</li>`).join("")}</ul>`).join("") + `</details>`;
  })();

  function renderChips() {
    const all = [["all", { name: "All", icon: "✨" }], ...Object.entries(TRACKS)];
    chips.innerHTML = all.map(([id, t]) => {
      const n = id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.track === id).length;
      return `<button class="chip${state.track === id ? " active" : ""}" data-track="${id}" aria-pressed="${state.track === id}">${t.icon} ${esc(t.name)} <span>${n}</span></button>`;
    }).join("");
  }

  function card(p) {
    const t = TRACKS[p.track];
    const isDone = done.has(p.id);
    return `<article class="project${isDone ? " done" : ""}" id="p-${p.id}">
      <div class="meta">
        <span class="tag">${t.icon} ${esc(t.name)}</span>
        <span class="level l${p.level}">${LEVELS[p.level]}</span>
      </div>
      <h3>${STEP[p.id] ? `<span class="step-no">Step ${STEP[p.id]}</span> ` : p.degree ? `<span class="step-no">Degree</span> ` : p.side ? `<span class="step-no">Side quest</span> ` : ""}${esc(p.title)}</h3>
      <p>${esc(p.summary)}</p>
      <div class="facts"><span>💷 ${esc(p.cost)}</span><span>⏱️ ${esc(p.time)}</span></div>
      <a class="btn guide-btn" href="guide.html?p=${p.id}">${GUIDES[p.id] ? "Open step-by-step guide →" : "Open project page →"}</a>${p.exact ? `<a class="btn exact-btn" href="${p.exact}">🛠️ Exact build: wiring, code, the why →</a>` : ""}
      <details>
        <summary>Skills, parts & links</summary>
        <h4>You'll learn</h4>
        <ul class="pills">${p.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <h4>Parts</h4>
        <ul>${p.parts.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <h4>Start here</h4>
        <ul>${p.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>
      </details>
      <label class="done-toggle"><input type="checkbox" data-id="${p.id}"${isDone ? " checked" : ""}> Built it</label>
    </article>`;
  }

  function render() {
    const q = state.q.toLowerCase();
    const list = PROJECTS.filter((p) =>
      (state.track === "all" || p.track === state.track) &&
      (!state.level || p.level === state.level) &&
      (!state.hideDone || !done.has(p.id)) &&
      (!q || [p.title, p.summary, ...p.skills, ...p.parts, ...(p.tags || [])].join(" ").toLowerCase().includes(q))
    ).sort((a, b) => (STEP[a.id] || 999) - (STEP[b.id] || 999));
    grid.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    blurb.textContent = state.track === "all" ? "" : TRACKS[state.track].blurb;
    renderChips();
    updateProgress();
  }

  function projectLine(id, role) {
    const p = byId[id];
    if (!p) return "";
    const later = ModeSwitch.get() === "online" && ONLINE[id] && ONLINE[id].mode === "parts";
    return `<li class="${done.has(id) ? "done" : ""}${later ? " needs-parts" : ""}${role === "milestone" ? " milestone-item" : ""}"><a href="guide.html?p=${id}">${esc(p.title)}</a>${p.exact ? ` <a class="exact-pill" href="${p.exact}">🛠️ Exact build</a>` : ""}${later ? ' <span class="later-pill">later, with parts</span>' : ""}
      <span class="step-meta">${role === "milestone" ? "Milestone · " : role === "required" ? "Needed first · " : ""}${ONLINE[id] ? ({ online: "💻 Online", mixed: "💻🔧 Part online", parts: "🔧 Real parts" })[ONLINE[id].mode] + " · " : ""}${LEVELS[p.level]} · ${esc(p.cost)}</span></li>`;
  }

  function renderPath() {
    const box = document.getElementById("learn-stages");
    if (!box || !window.LEARN_PATH) return;
    const sections = LEARN_PATH;
    box.innerHTML = sections.map((s, i) => {
      const tool = s.tool ? `<a class="stage-link" href="${esc(s.tool.href)}"${/^https?:/.test(s.tool.href) ? ' target="_blank" rel="noopener"' : ""}>${esc(s.tool.label)}</a>` : "";
      const featured = s.featured ? `<p class="featured"><a href="${esc(s.featured.href)}">${esc(s.featured.label)}</a></p>` : "";
      const practice = (s.practice || []).map((id) => projectLine(id, "practice")).filter(Boolean);
      return `<li class="stage" id="section-${esc(s.id)}">
        <div class="stage-num">${i + 1}</div>
        <div>
          <h3>${esc(s.title)}</h3>
          <p class="software"><strong>Software first.</strong> ${esc(s.software)}</p>
          ${tool ? `<p>${tool}</p>` : ""}
          ${featured}
          ${(s.required || []).length ? `<p class="path-label">Needed first</p><ul class="path plain">${s.required.map((id) => projectLine(id, "required")).join("")}</ul>` : ""}
          <p class="milestone">Milestone</p>
          <ul class="path plain">${projectLine(s.milestone, "milestone")}</ul>
          ${practice.length ? `<details class="practice"><summary>Practice in this section (${practice.length})</summary><ol class="path">${practice.join("")}</ol></details>` : ""}
        </div>
      </li>`;
    }).join("");
  }

  function renderSide() {
    renderGroups("side-list", window.SIDE);
    renderGroups("degree-list", window.DEGREE);
  }

  function renderGroups(elId, groups) {
    const el = document.getElementById(elId);
    if (!el || !groups) return;
    const online = ModeSwitch.get() === "online";
    el.innerHTML = groups.map((g) => `<div class="card side-group"><h3>${esc(g.title)}</h3><p class="muted">${esc(g.blurb)}</p><ul class="side">${
      g.ids.map((id) => {
        const p = byId[id], o = ONLINE[id];
        const later = online && o && o.mode === "parts";
        return `<li class="${done.has(id) ? "done" : ""}${later ? " needs-parts" : ""}"><a href="guide.html?p=${id}">${esc(p.title)}</a>${p.exact ? ` <a class="exact-pill" href="${p.exact}">🛠️ Exact build</a>` : ""}${later ? ' <span class="later-pill">later, with parts</span>' : ""}
          <span class="step-meta">After Step ${p.after} · ${o ? ({ online: "💻 Online", mixed: "💻🔧 Part online", parts: "🔧 Real parts" })[o.mode] + " · " : ""}${LEVELS[p.level]} · ${esc(p.cost)}</span></li>`;
      }).join("")}</ul></div>`).join("");
  }

  function updateProgress() {
    renderPath();
    renderSide();
    const n = PROJECTS.filter((p) => done.has(p.id)).length;
    document.getElementById("progress-fill").style.width = (100 * n / PROJECTS.length) + "%";
    document.getElementById("progress-text").textContent = `${n} of ${PROJECTS.length} projects built`;
  }

  chips.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-track]");
    if (!b) return;
    state.track = b.dataset.track;
    render();
  });
  document.getElementById("roadmap").addEventListener("click", (e) => {
    const a = e.target.closest("a[data-goto]");
    if (!a) return;
    e.preventDefault();
    Object.assign(state, { track: "all", level: 0, q: "", hideDone: false });
    document.getElementById("level-filter").value = "0";
    document.getElementById("search").value = "";
    document.getElementById("hide-done").checked = false;
    render();
    const el = document.getElementById("p-" + a.dataset.goto);
    el.querySelector("details").open = true;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 1500);
  });
  document.getElementById("level-filter").addEventListener("change", (e) => { state.level = +e.target.value; render(); });
  document.getElementById("search").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  document.getElementById("hide-done").addEventListener("change", (e) => { state.hideDone = e.target.checked; render(); });
  grid.addEventListener("change", (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    e.target.checked ? done.add(id) : done.delete(id);
    localStorage.setItem(STORE, JSON.stringify([...done]));
    Ranks.celebrate(); Ranks.renderChip(document.getElementById("rank-chip")); Ranks.renderBadges(document.getElementById("badge-area"));
    e.target.closest(".project").classList.toggle("done", e.target.checked);
    updateProgress();
  });

  ModeSwitch.mount(document.getElementById("mode-switch"), () => { renderPath(); renderSide(); });
  render();
  Ranks.renderChip(document.getElementById("rank-chip"));
  Ranks.renderBadges(document.getElementById("badge-area"));
  Ranks.celebrate();
})();
