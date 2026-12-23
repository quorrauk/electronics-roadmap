// Exact builds: every project's full step-by-step build (online prototype, parts, wiring, code with the why,
// assembly), from app/data/builds.js, which tools/app/build-data.mjs makes from the website's build pages.
// Route: #build/<project id>. Ticks are saved per profile.
(function () {
  const { $, $$, esc } = EB;
  const B = window.BUILDS || {};
  EB.hasBuild = (id) => !!B[id];
  EB.buildLink = (id, cls) => B[id] ? `<a class="btn${cls ? " " + cls : ""}" href="#build/${encodeURIComponent(id)}">🛠️ Step-by-step build</a>` : "";

  function ticks(id) { return new Set((EB.get("buildticks", {})[id]) || []); }
  function saveTicks(id, s) { const all = EB.get("buildticks", {}); all[id] = [...s]; EB.set("buildticks", all); }

  EB.screen("build", function (root) {
    function render() {
      const id = decodeURIComponent((location.hash.split("/")[1] || ""));
      const b = B[id];
      if (!b) {
        root.innerHTML = `<h1>🛠️ Step-by-step builds</h1><p class="lead">Every project, spelled out: an online prototype first, then the parts, wiring, code and assembly.</p>
          <div class="card"><ul>${Object.entries(B).map(([k, x]) => `<li><a href="#build/${encodeURIComponent(k)}">${esc(x.title)}</a></li>`).join("")}</ul></div>`;
        return;
      }
      const t = ticks(id);
      const total = b.parts.reduce((a, p) => a + p.steps.length, 0);
      const done = EB.built ? EB.built().has(id) : false;
      const firstOpen = Math.max(0, b.parts.findIndex((p) => p.steps.some((s) => !t.has(s.n))));
      root.innerHTML = `<p class="hint"><a href="#paths">← Projects</a></p>
        <h1>🛠️ ${esc(b.title)}</h1><p class="lead">${b.lede}</p>
        <div class="card course-body">${b.howto}</div>
        ${EB.codeLinks ? EB.codeLinks(id) : ""}
        <div class="card"><div class="bprog"><i style="width:${Math.round(100 * t.size / total)}%"></i></div><p class="hint" id="bp-n">${t.size} of ${total} steps done</p>
          <div class="row"><a class="btn small ghost" href="${b.url}" data-ext>Open on the website ↗</a></div></div>
        ${b.parts.map((p, pi) => `<details class="card bpart"${pi === firstOpen ? " open" : ""}>
          <summary><b>${esc(p.name)}</b> <small>${p.steps.filter((s) => t.has(s.n)).length}/${p.steps.length}</small></summary>
          <ol class="bsteps">${p.steps.map((s) => `<li class="${t.has(s.n) ? "done" : ""}" value="${s.n}"><label class="tick"><input type="checkbox" data-n="${s.n}"${t.has(s.n) ? " checked" : ""}> <b>${s.n}. ${s.t}</b></label><div class="course-body">${s.html}</div></li>`).join("")}</ol></details>`).join("")}
        ${b.more ? `<div class="card course-body">${b.more}</div>` : ""}
        <div class="card">${done ? `<p class="ok">✅ Built. +100 XP earned.</p>` : `<button class="btn" id="bd-built">✅ I built it</button>`}</div>`;
      $$(".course-body", root).forEach((el) => EB.gloss && EB.gloss(el));
      if (window.PCBCheck) PCBCheck.mount(root, { get: () => EB.get("pcbCheck", {}), set: (v) => EB.set("pcbCheck", v) });
      $$("input[data-n]", root).forEach((cb) => cb.onchange = () => {
        const s = ticks(id), n = +cb.dataset.n;
        if (cb.checked) { s.add(n); EB.addXP(2, "Build step"); } else s.delete(n);
        saveTicks(id, s);
        cb.closest("li").classList.toggle("done", cb.checked);
        $(".bprog i", root).style.width = Math.round(100 * s.size / total) + "%";
        $("#bp-n", root).textContent = `${s.size} of ${total} steps done`;
        if (s.size === total && !(EB.built && EB.built().has(id))) EB.toast("Every step done! Tap “I built it” to collect your XP.");
      });
      const bb = $("#bd-built", root); if (bb) bb.onclick = () => { EB.setBuilt(id, true); EB.renderBar(); render(); };
    }
    EB.onShow("build", render);
  });
})();
