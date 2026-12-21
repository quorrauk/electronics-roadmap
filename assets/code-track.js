// code.html: the "Code the chips" coding track on the website. Lessons are drawn by code-track-core.js (shared with the app).
// Routes: #lesson/<id>, #boss/<level id>, otherwise the overview. Progress is kept in this browser.
(function () {
  const C = window.CTCore, root = document.getElementById("ct-root"), esc = C.esc;
  const KEY = "electronics-roadmap-code-track";
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  // Each finished step also goes in a "steps-" list, which is how the site's XP counts steps (assets/game.js).
  function set(p) {
    localStorage.setItem(KEY, JSON.stringify(p));
    const ticks = [];
    C.all().forEach((lv) => { lv.lessons.forEach((l) => { for (let i = 1; i <= C.stepsDone(p, l.id); i++) ticks.push(l.id + ":" + i); }); if (p["boss:" + lv.id]) for (let i = 0; i < 10; i++) ticks.push("boss:" + lv.id + ":" + i); });
    localStorage.setItem("electronics-roadmap-steps-code", JSON.stringify(ticks));
  }
  const host = {
    getProgress: get, setProgress: set,
    buildHref: (id) => "build-" + id + ".html",
    xp: () => { if (window.Game) window.Game.check(); },
    onChange: bar
  };
  function bar() {
    const c = C.counts(get());
    document.getElementById("g-fill").style.width = (100 * c.done / Math.max(1, c.total)) + "%";
    document.getElementById("g-progress").textContent = c.done + " of " + c.total + " lessons and boss challenges done";
  }

  const COMING = [
    ["📡", "C5 · ESP32 and wireless", "Your XIAO ESP32-S3: Wi-Fi, a phone web page for a prop, ESP-NOW between gadgets, Bluetooth."],
    ["🏗️", "C6 · Bigger code", "Classes, multiple files, PlatformIO in VS Code with Wokwi, git and proper debugging."],
    ["🚀", "C7 · Pro firmware", "Interrupts, FreeRTOS tasks, deep sleep and battery life, over-the-air updates."]
  ];

  function overview() {
    const p = get(), nx = C.next(p);
    root.innerHTML = `<section class="card howto"><h2>How this track works</h2>
      <ul><li>Each lesson is 7 short steps: a new idea, a prediction, a Wokwi build with starter code and <code>// TODO</code>s, a random challenge, a bug hunt, a quick check, and where you'll use it in your projects.</li>
      <li>Each level ends with a <strong>boss challenge</strong>: you write the code from a brief, then its project page shows the full real build.</li>
      <li>Levels C0 to C4 use the <strong>Arduino Uno</strong>, which Wokwi simulates for free (no board needed). Your XIAO ESP32-S3 takes over from C5.</li>
      <li>New to Wokwi itself? Do the first three levels of <a href="wokwi.html">Learn Wokwi</a> first.</li></ul>
      ${nx ? `<p><a class="btn" href="${nx.kind === "lesson" ? "#lesson/" + nx.l.id : "#boss/" + nx.lv.id}">${C.counts(p).done ? "Continue" : "Start"}: ${esc(nx.kind === "lesson" ? nx.l.title : nx.lv.boss.title)} →</a></p>` : `<p class="ct-result ok">🏆 Every level so far is done. More levels are on the way.</p>`}</section>
      <div class="ct-levels">${C.all().map((lv) => `<section class="card ct-level"><h3>${esc(lv.icon + " " + lv.title)}</h3><p class="muted">${esc(lv.blurb)}</p>
        <ul class="ct-items">${lv.lessons.map((l, k) => { const d = C.lessonDone(p, l.id), s = C.stepsDone(p, l.id);
          return `<li><a href="#lesson/${l.id}"><span class="st">${d ? "✅" : s ? "◐" : "○"}</span><span>${k + 1}. ${esc(l.title)}</span><small>${s}/${C.N}</small></a></li>`; }).join("")}
          <li><a href="#boss/${lv.id}"><span class="st">${C.bossDone(p, lv) ? "🏆" : "👾"}</span><span>${esc(lv.boss.title)}</span><small>boss</small></a></li></ul></section>`).join("")}
        ${COMING.map(([ic, t, b]) => `<section class="card ct-level"><h3>${ic} ${t} <small class="muted">· coming next</small></h3><p class="muted">${b}</p></section>`).join("")}</div>
      <section class="card howto" id="ct-drill"></section>`;
    drill();
  }

  // "What does this print?": one random sketch at a time, using only lessons you've finished.
  function drill() {
    const box = document.getElementById("ct-drill"), D = window.CTDrills;
    if (!box || !D) return;
    const p = get(), q = D.roll((id) => C.lessonDone(p, id), 1)[0];
    if (!q) { box.innerHTML = `<h2>🖨️ What does this print?</h2><p class="muted">Short sketches with random numbers: read them like the chip would. Unlocks when you finish the lesson on variables.</p>`; return; }
    box.innerHTML = `<h2>🖨️ What does this print?</h2><p class="muted">Read it like the chip would, then type exactly what the Serial Monitor shows (separate lines with spaces).</p>
      <div class="ct-code"><pre><code>${esc(q.code)}</code></pre></div>
      <div class="ct-row"><input id="dr-in" class="ct-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="What it prints"><button type="button" class="btn" id="dr-go">Check</button><button type="button" class="btn ghost" id="dr-new">Another</button></div><div id="dr-fb"></div>`;
    const go = () => {
      const v = document.getElementById("dr-in").value; if (!v.trim()) return;
      const ok = D.check(q, v);
      document.getElementById("dr-fb").innerHTML = `<p class="ct-result ${ok ? "ok" : "bad"}">${ok ? "✅ Right." : `Not quite. It prints <code>${esc(q.answer)}</code>.`}</p><p>${q.work}</p>`;
    };
    document.getElementById("dr-go").onclick = go;
    document.getElementById("dr-in").onkeydown = (e) => { if (e.key === "Enter") go(); };
    document.getElementById("dr-new").onclick = drill;
  }

  function nav(prev, next) {
    return `<nav class="ct-nav">${prev ? `<a class="btn ghost" href="${prev}">← Previous</a>` : ""}<a class="btn ghost" href="#">All lessons</a>${next ? `<a class="btn" href="${next}">Next →</a>` : ""}</nav>`;
  }
  function order() {
    const o = [];
    C.all().forEach((lv) => { lv.lessons.forEach((l) => o.push("#lesson/" + l.id)); o.push("#boss/" + lv.id); });
    return o;
  }
  function route() {
    const h = location.hash, bits = h.slice(1).split("/");
    const o = order(), i = o.indexOf(h);
    if (bits[0] === "lesson" || bits[0] === "boss") {
      root.innerHTML = `<div id="ct-view"></div>${nav(o[i - 1], o[i + 1])}`;
      const v = document.getElementById("ct-view");
      if (bits[0] === "lesson") C.lesson(v, bits[1], host); else C.boss(v, bits[1], host);
      window.scrollTo(0, 0);
    } else overview();
    bar();
  }
  document.addEventListener("click", (e) => {
    const c = e.target.closest(".copy");
    if (!c) return;
    const code = c.parentElement.querySelector("code");
    navigator.clipboard.writeText(code.textContent).then(() => { c.textContent = "Copied!"; setTimeout(() => { c.textContent = "Copy"; }, 1500); });
  });
  window.addEventListener("hashchange", route);
  route();
})();
