// Player HQ: level and XP, unlocks and themes, daily challenge, parts inventory,
// fault finder, build log and backup. Everything is saved in this browser.
(function () {
  const G = window.Game, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const byId = {};
  (window.PROJECTS || []).forEach((p) => (byId[p.id] = p));
  const pName = (id) => (byId[id] ? byId[id].title : id);

  /* ---------- Level card ---------- */
  function renderLevel() {
    const s = G.state(), pct = Math.round(100 * s.into / s.span);
    const rows = [["🛠️ Builds finished", s.built, G.XP.build], ["☑️ Steps ticked", s.steps, G.XP.step], ["❓ Quiz answers right", s.quiz, G.XP.quiz],
      ["📓 Build log entries", s.log, G.XP.log], ["🩺 Faults fixed", s.faults, G.XP.fault]];
    const dailyXp = Object.values(s.daily).reduce((a, b) => a + b, 0);
    $("hq-level").innerHTML = `<div class="card hq-level"><div class="hq-lv">Lv<strong>${s.level}</strong></div><div class="hq-lv-body">
      <h3>${s.title}</h3><div class="xp-big"><span style="width:${pct}%"></span></div>
      <p class="muted">${s.xp} XP · ${s.next - s.xp} XP to Level ${s.level + 1}${s.streak ? ` · 🔥 ${s.streak}-day streak` : ""}</p></div></div>
      <table class="sc-table hq-xp"><tr><th>Where your XP comes from</th><th>Count</th><th>XP</th></tr>
      ${rows.map(([a, n, x]) => `<tr><td>${a} <span class="muted">(${x} each)</span></td><td>${n}</td><td>${n * x}</td></tr>`).join("")}
      <tr><td>📅 Daily challenges <span class="muted">(10–30 each)</span></td><td>${s.dailyDays}</td><td>${dailyXp}</td></tr></table>`;
  }

  /* ---------- Unlocks and themes ---------- */
  function renderUnlocks() {
    const L = G.state().level, cur = G.get("theme", "arc");
    $("hq-unlocks").innerHTML = `<div class="badge-grid">${G.UNLOCKS.map((u) => `<div class="badge${L >= u.level ? " got" : ""}"><div class="b-icon">${L >= u.level ? u.icon : "🔒"}</div><div class="b-name">${u.name}</div><div class="b-how">Level ${u.level} · ${u.how}</div></div>`).join("")}</div>
      <h3>🎨 Site colour theme</h3><div class="theme-row">${G.THEMES.map((t) => `<button type="button" class="theme-btn${t.id === cur ? " on" : ""}" data-theme="${t.id}" ${L < t.level ? "disabled" : ""} style="--c:${t.accent};--c2:${t.accent2}"><span></span>${L < t.level ? "🔒 " : ""}${t.name}${L < t.level ? ` · Lv ${t.level}` : ""}</button>`).join("")}</div>`;
    $("hq-unlocks").querySelectorAll("[data-theme]").forEach((b) => (b.onclick = () => { G.setTheme(b.dataset.theme); renderUnlocks(); }));
  }

  /* ---------- Daily challenge ---------- */
  function rng(seed) {
    let h = 1779033703;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), (h = (h << 13) | (h >>> 19));
    let a = h >>> 0;
    const next = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { next, int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: (arr) => arr[Math.floor(next() * arr.length)] };
  }
  function todaysSet(seed, practice) {
    const r = rng(seed), L = G.state().level;
    const tier = L >= 8 ? 3 : L >= 4 ? 2 : 1;
    const fits = (arr, tiers) => arr.filter((_, i) => (tiers ? tiers[i] || 3 : 1) <= tier);
    const set = [Object.assign({ key: "calc", xp: 20 }, r.pick(fits(DAILY_GEN, window.DAILY_GEN_TIER))(r)), Object.assign({ key: "idea", xp: 10 }, r.pick(fits(DAILY_MCQ, window.DAILY_MCQ_TIER)))];
    if (L >= 10 || practice) set.push(Object.assign({ key: "hard", xp: 15, hard: true }, r.pick(DAILY_HARD)(r)));
    return set;
  }
  const close = (a, b) => Math.abs(a - b) <= Math.max(0.05, Math.abs(b) * 0.03);
  const fmt = (n) => (Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(2)).replace(/\.?0+$/, "");

  function renderDaily(practiceSeed) {
    const practice = !!practiceSeed, day = today();
    const set = todaysSet(practiceSeed || day, practice);
    const answers = G.get("daily-answers", {});
    const mine = practice ? {} : (answers[day] = answers[day] || {});
    const tries = {};
    const s = G.state();
    $("hq-daily").innerHTML = `<p class="muted">${practice ? "🏋️ Practice round: no XP, as many as you like." : `📅 ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} · ${s.streak ? `🔥 ${s.streak}-day streak` : "Start a streak today"}`}${!practice && s.level < 10 ? " · Hard questions unlock at Level 10" : ""}</p>` +
      set.map((c, i) => {
        const done = mine[c.key] !== undefined;
        const input = c.options
          ? `<div class="dq-opts">${shuffle(c.options.map((o, j) => [o, j]), rng(day + c.q)).map(([o, j]) => `<button type="button" class="btn ghost dq-opt" data-j="${j}" ${done ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`
          : `<div class="dq-row"><input type="number" step="any" inputmode="decimal" class="dq-in" ${done ? "disabled" : ""} placeholder="Your answer"><span>${esc(c.unit)}</span><button type="button" class="btn dq-go" ${done ? "disabled" : ""}>Check</button></div>`;
        return `<div class="card dq" data-i="${i}"><div class="dq-tag">${c.hard ? "🧠 Hard" : c.options ? "💡 Idea" : "🧮 Circuit maths"}${practice ? "" : ` · up to ${c.xp} XP`}</div>
          <p class="dq-q">${esc(c.q)}</p>${input}<div class="dq-out">${done ? `✅ Done today (+${mine[c.key]} XP). ${esc(c.why)}` : ""}</div></div>`;
      }).join("") +
      `<p><button type="button" class="btn ghost" id="dq-practice">🏋️ ${practice ? "Another" : "Practice"} round</button>${practice ? ' <button type="button" class="btn ghost" id="dq-back">← Back to today</button>' : ""}</p>`;

    function award(c, box, right) {
      const t = (tries[c.key] = (tries[c.key] || 0) + 1);
      const out = box.querySelector(".dq-out");
      if (!right) {
        out.innerHTML = t === 1 ? `❌ Not quite. Hint: ${esc(c.hint || "Think about what each option would actually do.")}` : `❌ Still not it. ${c.num !== undefined ? `The answer is about <strong>${fmt(c.num)} ${esc(c.unit)}</strong>. ` : ""}${esc(c.why)}`;
        if (t < 2) return;
      }
      const xp = practice ? 0 : right ? (t === 1 ? c.xp : Math.round(c.xp / 2)) : 0;
      if (right) out.innerHTML = `✅ Right${xp ? ` (+${xp} XP)` : ""}. ${esc(c.why)}`;
      box.querySelectorAll("button, input").forEach((b) => (b.disabled = true));
      if (practice) return;
      mine[c.key] = xp;
      G.set("daily-answers", answers);
      const daily = G.get("daily", {});
      daily[day] = Object.values(mine).reduce((a, b) => a + b, 0) || 1; // 1 XP keeps the streak even when every answer was wrong
      G.set("daily", daily);
      G.check(); renderLevel();
    }
    $("hq-daily").querySelectorAll(".dq").forEach((box) => {
      const c = set[+box.dataset.i];
      box.querySelectorAll(".dq-opt").forEach((b) => (b.onclick = () => { b.classList.add(+b.dataset.j === c.answer ? "right" : "wrong"); award(c, box, +b.dataset.j === c.answer); }));
      const go = box.querySelector(".dq-go"), inp = box.querySelector(".dq-in");
      if (go) {
        const run = () => { if (inp.value.trim() === "") return; award(c, box, close(parseFloat(inp.value), c.num)); };
        go.onclick = run;
        inp.onkeydown = (e) => { if (e.key === "Enter") run(); };
      }
    });
    $("dq-practice").onclick = () => renderDaily("practice-" + Math.random());
    if ($("dq-back")) $("dq-back").onclick = () => renderDaily();
  }
  function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- Parts inventory ---------- */
  function needs(p) {
    const n = new Set();
    (p.parts || []).forEach((line) => PART_CATS.forEach((c) => { if (c[4].test(line)) n.add(c[0]); }));
    if (n.has("s3cam")) n.delete("mcu"); // a camera board is also a microcontroller board
    return [...n];
  }
  function renderParts() {
    const owned = new Set(G.get("parts", []));
    if (owned.has("s3cam")) owned.add("mcu");
    $("hq-parts").innerHTML = `<div class="parts-grid">${PART_CATS.map(([id, icon, name, note]) => `<label class="part${G.get("parts", []).includes(id) ? " on" : ""}"><input type="checkbox" data-part="${id}" ${G.get("parts", []).includes(id) ? "checked" : ""}><span class="p-icon">${icon}</span><span><strong>${name}</strong>${note ? `<small>${note}</small>` : ""}</span></label>`).join("")}</div><div id="hq-can"></div>`;
    $("hq-parts").querySelectorAll("[data-part]").forEach((b) => (b.onchange = () => {
      const list = new Set(G.get("parts", []));
      b.checked ? list.add(b.dataset.part) : list.delete(b.dataset.part);
      G.set("parts", [...list]); renderParts(); G.check();
    }));
    renderCan(owned);
  }
  function renderCan(owned) {
    const done = new Set(G.get("done", []));
    const ready = [], one = [], online = [];
    (window.PROJECTS || []).forEach((p) => {
      const n = needs(p);
      if (!n.length) { online.push(p); return; }
      const miss = n.filter((x) => !owned.has(x));
      if (!miss.length) ready.push(p); else if (miss.length === 1) one.push([p, miss[0]]);
    });
    const cat = (id) => PART_CATS.find((c) => c[0] === id);
    const link = (p) => `<a href="guide.html?p=${p.id}">${done.has(p.id) ? "✅ " : ""}${esc(p.title)}</a>`;
    const kind = (p) => (p.degree ? 2 : p.side ? 1 : 0); // the path first, then side quests, then degree levels
    const sortP = (a, b) => kind(a) - kind(b) || (a.level || 0) - (b.level || 0);
    $("hq-can").innerHTML = owned.size === 0
      ? `<p class="muted">Tick what you own and this shows which projects you can build today. ${online.length} projects need nothing but free online tools, so you can start those now.</p>`
      : `<h3>🟢 You can build these today (${ready.length})</h3>${ready.length ? `<ul class="can-list">${ready.sort(sortP).map((p) => `<li>${link(p)}</li>`).join("")}</ul>` : '<p class="muted">Nothing yet. Look at the list below to see what one more part would unlock.</p>'}
        <h3>🟡 One part away (${one.length})</h3>${one.length ? `<ul class="can-list">${one.sort((a, b) => sortP(a[0], b[0])).map(([p, m]) => `<li>${link(p)} <span class="muted">· needs ${cat(m)[1]} ${cat(m)[2]}</span></li>`).join("")}</ul>` : ""}
        ${shopping(one, cat)}
        <p class="muted">🌐 Plus ${online.length} projects that only need free online tools. Everyday bits like tape, card, cables and craft materials aren't counted.</p>`;
  }
  function shopping(one, cat) {
    const count = {};
    one.forEach(([, m]) => (count[m] = (count[m] || 0) + 1));
    const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return top.length ? `<div class="card"><strong>🛒 Best next buy:</strong> ${top.map(([m, n]) => `${cat(m)[1]} ${cat(m)[2]} <span class="muted">(unlocks ${n})</span>`).join(" · ")}</div>` : "";
  }

  /* ---------- Fault finder ---------- */
  let trail = ["start"];
  function renderFault() {
    const id = trail[trail.length - 1], n = FAULTS[id], fixed = new Set(G.get("faults", []));
    let h = trail.length > 1 ? `<p class="ff-trail"><button type="button" class="btn ghost" id="ff-back">← Back</button> <button type="button" class="btn ghost" id="ff-restart">Start again</button></p>` : "";
    if (n.q) h += `<h3>${esc(n.q)}</h3><div class="ff-opts">${n.a.map(([label, to]) => `<button type="button" class="btn ghost ff-opt" data-to="${to}">${esc(label)}</button>`).join("")}</div>`;
    else h += `<div class="card ff-leaf"><h3>🩺 ${esc(n.t)}</h3><p><strong>Most likely:</strong> ${esc(n.likely)}</p><p><strong>🔍 Test it:</strong> ${esc(n.test)}</p><p><strong>🔧 Fix:</strong> ${esc(n.fix)}</p><p class="muted"><strong>💡 Why:</strong> ${esc(n.why)}</p>
      <p><button type="button" class="btn" id="ff-yes">✅ That fixed it${fixed.has(id) ? "" : ` (+${G.XP.fault} XP)`}</button> <button type="button" class="btn ghost" id="ff-no">❌ Still broken</button></p><div id="ff-msg"></div></div>`;
    $("hq-fault").innerHTML = h;
    $("hq-fault").querySelectorAll(".ff-opt").forEach((b) => (b.onclick = () => { trail.push(b.dataset.to); renderFault(); }));
    if ($("ff-back")) $("ff-back").onclick = () => { trail.pop(); renderFault(); };
    if ($("ff-restart")) $("ff-restart").onclick = () => { trail = ["start"]; renderFault(); };
    if ($("ff-yes")) $("ff-yes").onclick = () => { fixed.add(id); G.set("faults", [...fixed]); G.check(); renderLevel(); $("ff-msg").innerHTML = "🎉 Nice detective work. Write it in your build log so future you remembers."; };
    if ($("ff-no")) $("ff-no").onclick = () => { $("ff-msg").innerHTML = 'Go back and try the other answers, then use <strong>half-splitting</strong>: disconnect half the circuit, test, and keep halving until the fault moves. <button type="button" class="btn ghost" id="ff-split">Show me how</button>'; $("ff-split").onclick = () => { trail.push("leaf-split"); renderFault(); }; };
  }

  /* ---------- Build log ---------- */
  function shrink(file) {
    return new Promise((ok, bad) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL("image/jpeg", 0.6));
      };
      img.onerror = bad; img.src = url;
    });
  }
  function renderLog() {
    const log = G.get("log", []);
    const opts = (window.PROJECTS || []).slice().sort((a, b) => a.title.localeCompare(b.title)).map((p) => `<option value="${p.id}">${esc(p.title)}</option>`).join("");
    $("hq-log").innerHTML = `<form class="card log-form" id="log-form">
      <label>Project <select id="log-p"><option value="">Something of my own</option>${opts}</select></label>
      <label>Title <input id="log-t" maxlength="80" placeholder="e.g. First NeoPixel ring works!" required></label>
      <label>What I did, what broke, what I learned <textarea id="log-n" rows="4" maxlength="2000"></textarea></label>
      <label>Photo (optional) <input id="log-f" type="file" accept="image/*"></label>
      <button class="btn" type="submit">📓 Add to log (+${G.XP.log} XP)</button><span id="log-msg" class="muted"></span></form>
      <div class="log-list">${log.length ? log.slice().reverse().map((e) => `<article class="card log-entry">${e.img ? `<img src="${e.img}" alt="">` : ""}<div><div class="muted">${esc(e.date)}${e.p ? ` · ${esc(pName(e.p))}` : ""}</div><h3>${esc(e.t)}</h3><p>${esc(e.n).replace(/\n/g, "<br>")}</p><button type="button" class="btn ghost log-del" data-id="${e.id}">Delete</button></div></article>`).join("") : '<p class="muted">No entries yet. Your log becomes your portfolio: photos and notes of everything you build.</p>'}</div>`;
    $("log-form").onsubmit = async (ev) => {
      ev.preventDefault();
      const f = $("log-f").files[0];
      const e = { id: Date.now(), date: today(), p: $("log-p").value, t: $("log-t").value.trim(), n: $("log-n").value.trim() };
      try { if (f) e.img = await shrink(f); } catch (err) { $("log-msg").textContent = " That photo couldn't be read."; return; }
      const next = log.concat([e]);
      try { G.set("log", next); } catch (err) { $("log-msg").textContent = " The browser's storage is full. Download a backup, then delete some photo entries."; return; }
      G.check(); renderLevel(); renderLog();
    };
    $("hq-log").querySelectorAll(".log-del").forEach((b) => (b.onclick = () => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete"; return; }
      G.set("log", G.get("log", []).filter((e) => String(e.id) !== b.dataset.id)); G.check(true); renderLevel(); renderLog();
    }));
  }

  /* ---------- Backup ---------- */
  function renderBackup() {
    $("hq-backup").innerHTML = `<p>Everything here lives in this browser only. Download a backup now and then, and load it on another phone or computer to carry on there.</p>
      <p><button type="button" class="btn" id="bk-save">⬇️ Download backup</button> <label class="btn ghost">⬆️ Load a backup<input type="file" id="bk-load" accept="application/json,.json" hidden></label></p><p id="bk-msg" class="muted"></p>`;
    $("bk-save").onclick = () => {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("electronics-roadmap-")) data[k] = localStorage.getItem(k); }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "electronics-roadmap", saved: new Date().toISOString(), data })], { type: "application/json" }));
      a.download = `electronics-roadmap-backup-${today()}.json`; a.click();
    };
    $("bk-load").onchange = async (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      try {
        const j = JSON.parse(await f.text());
        if (j.app !== "electronics-roadmap" || !j.data) throw 0;
        Object.entries(j.data).forEach(([k, v]) => { if (k.startsWith("electronics-roadmap-")) localStorage.setItem(k, v); });
        $("bk-msg").textContent = "Backup loaded."; G.check(true); renderAll();
      } catch (e) { $("bk-msg").textContent = "That file isn't a backup from this site."; }
    };
  }

  function renderAll() { renderLevel(); renderUnlocks(); renderDaily(); renderParts(); renderFault(); renderLog(); renderBackup(); }
  renderAll();
  document.addEventListener("parts-changed", renderParts); // the wishlist ticks parts you've bought
  window.addEventListener("storage", () => { renderLevel(); });
})();
