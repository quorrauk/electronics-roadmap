// Home, colour trainer, pathways and badges screens.
(function () {
  const { $, $$, esc } = EB;
  const STAGES = ["Foundations", "Microcontrollers", "PCB design", "Wearables & armour", "Glasses, AI & integration"];
  const SITE_DONE = "electronics-roadmap-done"; // shared with the website, so progress matches

  // Keep the adult lifestyle track on the website only.
  function projects() {
    const adultIds = new Set((window.SIDE || []).filter((g) => /adult/i.test(g.title)).flatMap((g) => g.ids));
    return (window.PROJECTS || []).filter((p) => p.track !== "alt" && !adultIds.has(p.id));
  }
  function sideGroups() { return (window.SIDE || []).filter((g) => !/adult/i.test(g.title)); }
  const built = () => new Set(JSON.parse(localStorage.getItem(SITE_DONE) || "[]"));
  function syncBuiltStats() {
    const b = built(), ok = new Set(projects().map((p) => p.id));
    EB.setStat("built", [...b].filter((id) => ok.has(id)).length);
    if (window.PATH) EB.setStat("stage1", PATH[0].every((id) => b.has(id)));
  }

  // ---------- Home ----------
  EB.screen("home", function (root) {
    let deferred = null;
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; const b = $("#hm-install"); if (b) b.hidden = false; });
    function render() {
      const xp = EB.get("xp", 0), L = EB.levelOf(xp), streak = EB.dayStreak();
      const have = EB.get("badges", {});
      const recent = EB.BADGES.filter((b) => have[b.id]).sort((a, b) => have[b.id] < have[a.id] ? -1 : 1).slice(0, 4);
      const b = built();
      let next = null;
      if (window.PATH) for (const ids of PATH) { const id = ids.find((x) => !b.has(x)); if (id) { next = projects().find((p) => p.id === id); break; } }
      root.innerHTML = `
        <div class="hero"><div class="big">⚡</div><h1>Sparkbench</h1>
          <p class="lvlline">Level ${L.n} · <b>${L.title}</b></p>
          <div class="xpbig"><i style="width:${Math.round(100 * (xp - L.from) / (L.to - L.from))}%"></i></div>
          <p class="hint">${xp} XP · ${L.to - xp} to level ${L.n + 1} · 🔥 ${streak}-day streak</p>
          <button class="btn" id="hm-install" hidden>⬇️ Install the app</button></div>
        <div class="tiles">
          <a href="#learn" class="tile wide"><span>🎓</span><b>Learn: zero to hero</b><small>From "what is electricity?" to degree level. New questions every time.</small></a>
          <a href="#scanner" class="tile"><span>🔍</span><b>Parts scanner</b><small>Snap a resistor, learn the colours</small></a>
          <a href="#sandbox" class="tile"><span>🧪</span><b>Circuit sandbox</b><small>Build it, watch current flow</small></a>
          <a href="#clinic" class="tile"><span>🩺</span><b>Fault clinic</b><small>Diagnose broken circuits</small></a>
          <a href="#scope" class="tile"><span>📈</span><b>Scope trainer</b><small>Learn the oscilloscope</small></a>
          <a href="#trainer" class="tile"><span>🌈</span><b>Colour trainer</b><small>Quick-fire resistor quiz</small></a>
          <a href="#paths" class="tile"><span>🗺️</span><b>Pathways</b><small>Your build roadmap</small></a>
          <a href="#badges" class="tile"><span>🏅</span><b>Badges</b><small>Everything you've earned</small></a>
          <button class="tile" id="hm-wb"><span>✏️</span><b>Whiteboard</b><small>Work it out, with formulas</small></button>
        </div>
        ${next ? `<div class="card"><h3>Next build</h3><p><b>${esc(next.title)}</b></p><p>${esc(next.summary)}</p><a class="btn small" href="#paths">Open pathways</a></div>` : ""}
        <div class="card"><h3>Badges <a href="#badges" class="small">see all</a></h3>
          ${recent.length ? `<div class="badgerow">${recent.map((x) => `<span title="${esc(x.name)}">${x.icon}</span>`).join("")}</div>` : `<p class="hint">No badges yet. Scan your first resistor to earn one.</p>`}</div>
        <p class="hint center">Your progress is saved on this phone. <a href="../">Open the full roadmap website</a></p>`;
      $("#hm-wb").onclick = () => EB.Board.open();
      const ib = $("#hm-install");
      if (deferred) ib.hidden = false;
      ib.onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; ib.hidden = true; };
    }
    EB.onShow("home", render);
  });

  // ---------- Colour trainer ----------
  EB.screen("trainer", function (root) {
    const C = EB.Colour;
    root.innerHTML = `<h1>🌈 Colour trainer</h1>
      <p class="lead">Read the resistor. Streaks earn badges. Every answer explains itself.</p>
      <div class="row seg" id="tr-mode"><button data-m="read" class="on">What value?</button><button data-m="pick">Which colours?</button><button data-m="five">5-band</button></div>
      <div class="card"><div id="tr-q"></div><div class="opts" id="tr-opts"></div><div id="tr-fb"></div>
      <p class="hint">Streak: <b id="tr-s">0</b> · Best: <b id="tr-b">0</b></p></div>
      <details class="card"><summary>Cheat sheet</summary><div class="cheat">${C.NAMES.map((n) => `<span class="chip" style="--c:${C.C[n].sw}">${n} ${C.C[n].d != null ? C.C[n].d : ""}${C.C[n].t ? ` · ±${C.C[n].t}%` : ""}</span>`).join("")}</div><p>${C.MEMO}</p></details>`;
    let mode = "read", streak = 0, ans = null, done = false;
    $$("#tr-mode button").forEach((b) => b.onclick = () => { mode = b.dataset.m; $$("#tr-mode button").forEach((x) => x.classList.toggle("on", x === b)); q(); });
    const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, r) => p[0] - r[0]).map((x) => x[1]);
    function q() {
      done = false; $("#tr-fb").innerHTML = "";
      const bands = C.randomBands(mode === "five" ? 5 : 4), r = C.decode(bands);
      ans = { bands, r };
      if (mode === "pick") {
        $("#tr-q").innerHTML = `<p class="value">${C.fmt(r.ohms)} <small>±${r.tol}%</small></p><p>Which resistor is it?</p>`;
        const wrong = new Set();
        while (wrong.size < 3) { const w = C.randomBands(4); if (C.decode(w).ohms !== r.ohms) wrong.add(w.join(",")); }
        const opts = shuffle([bands.join(","), ...wrong]);
        $("#tr-opts").innerHTML = opts.map((o) => `<button class="opt svgopt" data-o="${o}">${C.svg(o.split(","))}</button>`).join("");
        $$("#tr-opts .opt").forEach((b) => b.onclick = () => answer(b, b.dataset.o === bands.join(",")));
      } else {
        $("#tr-q").innerHTML = C.svg(bands, { body: mode === "five" ? "#7fa7d9" : undefined }) + `<p>What's its value?</p>`;
        const vals = new Set([r.ohms]);
        // Plausible wrong answers: off by ×10, digits swapped, neighbour value.
        const cands = [r.ohms * 10, r.ohms / 10, C.decode([bands[1], bands[0], ...bands.slice(2)]) && C.decode([bands[1], bands[0], ...bands.slice(2)]).ohms, r.ohms * 100, r.ohms / 100];
        for (const c of shuffle(cands)) { if (vals.size >= 4) break; if (c && c >= 0.1 && c <= 1e8) vals.add(c); }
        while (vals.size < 4) vals.add(C.decode(C.randomBands(4)).ohms);
        $("#tr-opts").innerHTML = shuffle([...vals]).map((v) => `<button class="btn ghost opt" data-v="${v}">${C.fmt(v)}</button>`).join("");
        $$("#tr-opts .opt").forEach((b) => b.onclick = () => answer(b, Math.abs(+b.dataset.v - r.ohms) < 1e-9 * r.ohms + 1e-12));
      }
      $("#tr-s").textContent = streak; $("#tr-b").textContent = EB.stats().bestStreak || 0;
    }
    function answer(btn, ok) {
      if (done) return; done = true;
      btn.classList.add(ok ? "right" : "wrong");
      if (ok) {
        streak++; EB.addXP(mode === "five" ? 8 : 5, null, true); EB.renderBar();
        if (streak > (EB.stats().bestStreak || 0)) EB.setStat("bestStreak", streak);
        $("#tr-fb").innerHTML = `<p class="ok">✔ ${C.fmt(ans.r.ohms)}. +${mode === "five" ? 8 : 5} XP</p><button class="btn small" id="tr-next">Next →</button>`;
      } else {
        streak = 0;
        $("#tr-fb").innerHTML = `<p class="warn">Not this time. Here's how to read it:</p>${C.lesson(ans.bands)}<button class="btn small" id="tr-next">Next →</button>`;
      }
      $("#tr-s").textContent = streak; $("#tr-b").textContent = EB.stats().bestStreak || 0;
      $("#tr-next").onclick = q;
    }
    q();
  });

  // ---------- Pathways ----------
  EB.screen("paths", function (root) {
    function card(p, b) {
      return `<details class="card proj${b.has(p.id) ? " built" : ""}"><summary><b>${esc(p.title)}</b>${b.has(p.id) ? " ✔" : ""}<small>${"●".repeat(p.level)}${"○".repeat(Math.max(0, 5 - p.level))} · ${esc(p.cost || "")} · ${esc(p.time || "")}</small></summary>
        <p>${esc(p.summary)}</p>
        ${p.skills ? `<p><b>You'll learn:</b> ${p.skills.map(esc).join(", ")}</p>` : ""}
        ${p.parts ? `<p><b>Parts:</b> ${p.parts.map(esc).join(", ")}</p>` : ""}
        <div class="row"><a class="btn small" href="../guide.html?p=${encodeURIComponent(p.id)}">Open the step-by-step guide</a>
        <label class="btn small ghost"><input type="checkbox" data-id="${p.id}"${b.has(p.id) ? " checked" : ""}> Built it</label></div></details>`;
    }
    function render() {
      if (!window.PROJECTS) { root.innerHTML = `<h1>🗺️ Pathways</h1><p class="warn">Couldn't load the project list. Open the app online once so it can save a copy.</p>`; return; }
      const all = projects(), byId = Object.fromEntries(all.map((p) => [p.id, p])), b = built();
      let h = `<h1>🗺️ Pathways</h1><p class="lead">The roadmap, build by build. Each guide walks you through it. Ticking a build here also ticks it on the website.</p>`;
      PATH.forEach((ids, i) => {
        const ps = ids.map((id) => byId[id]).filter(Boolean);
        const n = ps.filter((p) => b.has(p.id)).length;
        h += `<h2>Stage ${i + 1}: ${STAGES[i] || ""} <small>${n}/${ps.length}</small></h2>${ps.map((p) => card(p, b)).join("")}`;
      });
      if (window.DEGREE && DEGREE.length) {
        h += `<h2>🎓 Degree path</h2><p class="hint">University-level tracks, each level with a hands-on prototype. Pair them with the degree tiers in <a href="#learn">Learn</a>.</p>`;
        DEGREE.forEach((g) => {
          const ps = g.ids.map((id) => byId[id]).filter(Boolean);
          h += `<details class="group"><summary>${esc(g.title)} <small>${ps.filter((p) => b.has(p.id)).length}/${ps.length}</small></summary><p class="hint">${esc(g.blurb)}</p>${ps.map((p) => card(p, b)).join("")}</details>`;
        });
      }
      h += `<h2>Side quests</h2>`;
      sideGroups().forEach((g) => {
        const ps = g.ids.map((id) => byId[id]).filter(Boolean);
        if (!ps.length) return;
        h += `<details class="group"><summary>${esc(g.title)} <small>${ps.filter((p) => b.has(p.id)).length}/${ps.length}</small></summary><p class="hint">${esc(g.blurb)}</p>${ps.map((p) => card(p, b)).join("")}</details>`;
      });
      root.innerHTML = h;
      $$("input[data-id]", root).forEach((cb) => cb.onchange = () => {
        const s = built();
        if (cb.checked) { s.add(cb.dataset.id); EB.addXP(100, "Project built"); } else s.delete(cb.dataset.id);
        localStorage.setItem(SITE_DONE, JSON.stringify([...s]));
        syncBuiltStats(); render();
      });
    }
    EB.onShow("paths", render);
  });

  // ---------- Badges ----------
  EB.screen("badges", function (root) {
    EB.onShow("badges", () => {
      const have = EB.get("badges", {});
      const n = Object.keys(have).length;
      root.innerHTML = `<h1>🏅 Badges</h1><p class="lead">${n} of ${EB.BADGES.length} earned. Each badge is worth 25 XP.</p>
        <div class="badges">${EB.BADGES.map((b) => `<div class="badge${have[b.id] ? " got" : ""}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.how)}</small>${have[b.id] ? `<em>${have[b.id]}</em>` : ""}</div>`).join("")}</div>
        <h2>Levels</h2><p class="hint">Earn XP by scanning parts, fixing faults, passing scope challenges, building projects and visiting each day.</p>`;
    });
  });

  document.addEventListener("DOMContentLoaded", () => { syncBuiltStats(); });
})();
