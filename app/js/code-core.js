// "Code the chips" lesson renderer, shared by the website (code.html) and the Sparkbench app (copied to app/js/code-core.js
// by tools/exact/codetrack.py: edit this file, not the copy). No inline handlers, so it runs under the app's CSP.
// A lesson is 7 steps; each unlocks the next: idea, predict, build, challenge, bug hunt, quiz, wrap-up.
// The host passes: getProgress() / setProgress(obj), buildHref(id), xp(n, why), onChange().
window.CTCore = (function () {
  const STEPS = [["💡", "New idea"], ["🔮", "Predict first"], ["🛠️", "Build it in Wokwi"], ["🎲", "Your challenge"], ["🐞", "Bug hunt"], ["📝", "Quick check"], ["🔎", "Look it up, and where you'll use it"]];
  const N = STEPS.length;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener" data-ext>${text}</a>`;
  const code = (text, label) => `<div class="ct-code">${label ? `<span class="ct-code-label">${esc(label)}</span>` : ""}<button type="button" class="copy">Copy</button><pre><code>${esc(text)}</code></pre></div>`;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Fill a challenge template: [lo, hi] of whole numbers is a random number in that range; any other list is a random pick.
  function rollChallenge(list) {
    const c = list[Math.floor(Math.random() * list.length)];
    const vals = {};
    Object.entries(c.v || {}).forEach(([k, opts]) => {
      vals[k] = opts.length === 2 && opts.every((x) => typeof x === "number") ? opts[0] + Math.floor(Math.random() * (opts[1] - opts[0] + 1)) : opts[Math.floor(Math.random() * opts.length)];
    });
    const fill = (s) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m));
    return { t: fill(c.t), done: fill(c.done) };
  }

  const all = () => (window.CODE_TRACK ? CODE_TRACK.levels : []);
  function find(id) {
    for (const lv of all()) { const l = lv.lessons.find((x) => x.id === id); if (l) return { lv, l }; }
    return null;
  }
  const stepsDone = (p, id) => Math.min(N, p[id] || 0);
  const lessonDone = (p, id) => stepsDone(p, id) >= N;
  const bossDone = (p, lv) => !!p["boss:" + lv.id];
  const levelDone = (p, lv) => lv.lessons.every((l) => lessonDone(p, l.id)) && bossDone(p, lv);
  // Strict order: a lesson opens when the one before it is finished; a level's first lesson when the level before is beaten.
  function unlocked(p, id) {
    const lvs = all();
    for (let i = 0; i < lvs.length; i++) {
      const k = lvs[i].lessons.findIndex((l) => l.id === id);
      if (k < 0) continue;
      if (k > 0) return lessonDone(p, lvs[i].lessons[k - 1].id);
      return i === 0 || levelDone(p, lvs[i - 1]);
    }
    return false;
  }
  const bossUnlocked = (p, lv) => lv.lessons.every((l) => lessonDone(p, l.id));
  // The next thing to do across the whole track.
  function next(p) {
    for (const lv of all()) {
      for (const l of lv.lessons) if (!lessonDone(p, l.id)) return { kind: "lesson", lv, l };
      if (!bossDone(p, lv)) return { kind: "boss", lv };
    }
    return null;
  }
  function counts(p) {
    let done = 0, total = 0;
    all().forEach((lv) => { lv.lessons.forEach((l) => { total++; if (lessonDone(p, l.id)) done++; }); total++; if (bossDone(p, lv)) done++; });
    return { done, total };
  }

  const libsStep = (x) => x.libs && x.libs.length ? `<li>Open the <strong>Library Manager</strong> tab (📚) above the code, press <strong>+</strong>, and add ${x.libs.map((n) => `<strong>${esc(n)}</strong>`).join(", ")}. (Wokwi saves the list in a file called libraries.txt.)</li>` : "";
  const plain = (h) => String(h).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  function circuitBlock(x, intro) {
    if (!x.diagram) return `<p>No extra parts: this lesson uses the LED built into the Uno (marked <strong>L</strong>, on pin 13) and the Serial Monitor.</p>`;
    const realBoard = (lvBoard || "Arduino Uno").replace("Arduino ", "");
    return `<p>${intro}</p><p><strong>Parts:</strong> ${x.parts.map(esc).join(", ")}.</p>${code(x.diagram, "diagram.json")}
      <details class="ct-more"><summary>Got a real ${esc(realBoard)}? Wire it like this</summary><table class="ct-table"><tr><th>From</th><th>To</th></tr>${x.wiring.map((w) => `<tr><td>${esc(w[0])}</td><td>${esc(w[1])}</td></tr>`).join("")}</table>
      <p class="ct-small">Use a breadboard and jumper wires. LEDs: long leg (anode) towards the resistor and pin, short leg to GND.${/XIAO/.test(realBoard) ? " The XIAO's pins are 3.3 V: power sensors and knobs from 3V3, never 5V." : ""}</p></details>`;
  }

  let lvBoard = "Arduino Uno";
  const newProject = (lv) => (/XIAO/.test(lv.board) ? `Open a new ESP32-S3 project in Wokwi ↗` : `Open a new Arduino Uno project in Wokwi ↗`);
  const boardNote = (lv) => (/XIAO/.test(lv.board) ? " Pasting the circuit swaps the board for a XIAO ESP32-S3." : "");
  function stepBody(i, lv, l, st) {
    const W = lv.wokwiNew || CODE_TRACK.wokwiNew;
    lvBoard = lv.board;
    switch (i) {
      case 0: return `${l.idea}<p class="ct-why">🤔 <strong>Why it matters:</strong> ${l.why}</p>
        <button type="button" class="btn ct-next" data-act="next">Got it →</button>`;
      case 1: {
        const p = l.predict, picked = st.predict;
        const opts = st.predictOrder || (st.predictOrder = shuffle(p.opts.map((_, k) => k)));
        return `${code(p.code)}<p><strong>${esc(p.q)}</strong> Decide before you run anything.</p>
          <div class="ct-opts">${opts.map((k) => `<button type="button" class="ct-opt${picked == null ? "" : k === p.a ? " ok" : k === picked ? " bad" : ""}" data-act="predict" data-k="${k}"${picked == null ? "" : " disabled"}>${esc(p.opts[k])}</button>`).join("")}</div>
          ${picked == null ? "" : `<p class="ct-result ${picked === p.a ? "ok" : "bad"}">${picked === p.a ? "✅ Right." : "Not this time, and that's how you learn it."} ${p.why}</p>
          <button type="button" class="btn ct-next" data-act="next">Next: build it →</button>`}`;
      }
      case 2: return `${voltwrenStep(l)}<ol class="ct-list"><li>${ext(W, newProject(lv))} (sign in so you can save it).</li>
          ${l.diagram ? `<li>Click the <strong>diagram.json</strong> tab, select everything and paste the circuit below over it.${boardNote(lv)}</li>` : ""}
          ${libsStep(l)}<li>Click the <strong>sketch.ino</strong> tab and paste the starter code over it.</li>
          <li>Do each <code>// TODO</code> yourself, then press the green <strong>▶</strong>. The Serial Monitor opens under the board.</li></ol>
        ${circuitBlock(l, "The circuit:")}
        ${code(l.starter, "sketch.ino (starter)")}
        <details class="ct-more" open><summary>What each bit means</summary><table class="ct-table"><tr><th>This bit</th><th>Means</th></tr>${l.explain.map((e) => `<tr><td><code>${esc(e[0])}</code></td><td>${e[1]}</td></tr>`).join("")}</table></details>
        <p class="ct-check"><strong>✅ Done when:</strong> ${l.done}</p>
        <p class="ct-small">Stuck on a TODO? Re-read the idea card and the table first. In the app, 🧑‍🏫 Ask the bench gives hints, never the answer.</p>
        ${host.review ? host.review(l.id + ":build", `Lesson "${l.title}" (${lv.title}). Finish the TODOs in the starter sketch. Done when: ${plain(l.done)}`) : ""}
        <button type="button" class="btn ct-next" data-act="next">✅ Done it</button>`;
      case 3: {
        const c = st.challenge || (st.challenge = rollChallenge(l.challenges));
        return `<p>Change your sketch to do this. Each time you open it you may get a different one.</p>
          <p class="ct-task"><strong>${c.t}</strong></p>
          <p class="ct-check"><strong>✅ Done when:</strong> ${c.done}</p>
          ${host.review ? host.review(l.id + ":challenge", `Lesson "${l.title}" challenge: ${plain(c.t)} Done when: ${plain(c.done)}`) : ""}
          <div class="ct-row"><button type="button" class="btn ghost" data-act="reroll">🎲 Give me another</button><button type="button" class="btn ct-next" data-act="next">✅ Done it</button></div>`;
      }
      case 4: {
        const b = l.bug, found = st.bugFound, tries = st.bugTries || 0;
        const lines = b.code.split("\n");
        return `<p><strong>The problem:</strong> ${b.symptom}</p><p>Tap the line with the bug.${tries >= 2 && !found ? " Hint: compare it with the code in this lesson's build step." : ""}</p>
          <div class="ct-bug">${lines.map((t, k) => `<button type="button" class="ct-line${found && k + 1 === b.line ? " ok" : ""}${(st.bugWrong || []).includes(k + 1) ? " bad" : ""}" data-act="bug" data-n="${k + 1}"${found ? " disabled" : ""}><span class="ln">${k + 1}</span><span class="tx">${esc(t) || " "}</span></button>`).join("")}</div>
          ${found ? `<p class="ct-result ok">✅ Found it on line ${b.line}. ${b.why}</p><button type="button" class="btn ct-next" data-act="next">Next →</button>`
            : tries ? `<p class="ct-result bad">Not that line (${tries} ${tries === 1 ? "try" : "tries"}). Ask: what would this line need to be for the problem to happen?</p>` : ""}`;
      }
      case 5: {
        const order = st.quizOrder || (st.quizOrder = l.quiz.map((q) => shuffle(q.opts.map((_, k) => k))));
        const ans = st.quiz || (st.quiz = {});
        const allRight = l.quiz.every((q, n) => ans[n] === q.a);
        return `<p>All ${l.quiz.length} right to finish. A wrong pick just lets you try again.</p>${l.quiz.map((q, n) => {
          const got = ans[n], right = got === q.a;
          return `<div class="ct-q"><p><strong>${n + 1}. ${esc(q.q)}</strong></p><div class="ct-opts">${order[n].map((k) => `<button type="button" class="ct-opt${got === k ? (right ? " ok" : " bad") : ""}" data-act="quiz" data-n="${n}" data-k="${k}"${right ? " disabled" : ""}>${esc(q.opts[k])}</button>`).join("")}</div>
            ${got == null ? "" : right ? `<p class="ct-result ok">✅ ${q.why}</p>` : `<p class="ct-result bad">Not quite. Try another.</p>`}</div>`;
        }).join("")}${allRight ? `<button type="button" class="btn ct-next" data-act="next">Next →</button>` : ""}`;
      }
      case 6: return `<p>🔎 <strong>Look it up:</strong> ${l.look}</p>
        ${l.used.length ? `<p>🧩 <strong>You'll use this in:</strong></p><ul class="ct-list">${l.used.map((u) => `<li>${link(u.id)}: ${esc(u.why)}.</li>`).join("")}</ul>` : ""}
        ${host.extraWrap ? host.extraWrap(l.id) : ""}
        <button type="button" class="btn ct-next" data-act="next">🏁 Finish lesson</button>`;
    }
    return "";
  }

  // "Open in Voltwren": a .voltwren file is a plain zip of the sketch, the wiring list and a few settings.
  const crc = (b) => { let c = -1; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), out = [], list = [];
    let at = 0;
    const head = (sig, name, data, extra) => {
      const h = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)), o = sig === 0x04034b50 ? 4 : 6;
      h.setUint32(0, sig, true); if (o === 6) h.setUint16(4, 20, true);
      h.setUint16(o, 20, true); h.setUint16(o + 2, 0x0800, true); // names are UTF-8, nothing is squashed
      h.setUint16(o + 8, 0x21, true); // 1 January 1980, because the time doesn't matter
      h.setUint32(o + 10, crc(data), true); h.setUint32(o + 14, data.length, true); h.setUint32(o + 18, data.length, true);
      h.setUint16(o + 22, name.length, true); if (o === 6) h.setUint32(42, extra, true);
      return new Uint8Array(h.buffer);
    };
    for (const [n, text] of files) {
      const name = enc.encode(n), data = enc.encode(text);
      list.push(head(0x02014b50, name, data, at), name);
      out.push(head(0x04034b50, name, data), name, data);
      at += 30 + name.length + data.length;
    }
    const size = list.reduce((n, b) => n + b.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
    return new Blob([...out, ...list, end.buffer], { type: "application/octet-stream" });
  }
  function voltwrenFile(lv, x) {
    const meta = { name: x.title.slice(0, 60), board: lv.boardId, lang: "cpp", libs: x.vw.libs, maybePatent: false, lesson: null };
    return zip([["voltwren.json", JSON.stringify(meta, null, 2)], ["wiring.json", JSON.stringify({ parts: x.vw.parts }, null, 2)], ["src/main.ino", x.starter.trimEnd() + "\n"]]);
  }
  function saveVoltwren(lv, x) {
    const a = document.createElement("a"), u = URL.createObjectURL(voltwrenFile(lv, x));
    a.href = u; a.download = x.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".voltwren";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  const voltwrenStep = (x) => x.vw ? `<div class="ct-row"><button type="button" class="btn ghost" data-act="voltwren">🐦 Open in Voltwren</button></div>
    <p class="ct-small">Got Voltwren 0.2 or newer on your PC? This saves a file with the starter code and the parts already wired. Open the file and it starts in Voltwren.${x.vw.radio ? " Voltwren's simulator has no Wi-Fi or Bluetooth, so the wireless part needs your real board." : ""}</p>` : "";

  let host = null;
  function link(id) {
    const t = (CODE_TRACK.titles && CODE_TRACK.titles[id]) || id;
    const h = host.buildHref(id);
    return /^https:/.test(h) ? ext(h, esc(t)) : `<a href="${esc(h)}">${esc(t)}</a>`;
  }

  // Draw one lesson into root. state holds the per-visit bits (which answer was picked, the challenge rolled).
  function lesson(root, id, h) {
    host = h;
    const f = find(id);
    if (!f) { root.innerHTML = "<p>That lesson doesn't exist.</p>"; return; }
    const { lv, l } = f, st = {};
    function draw(scrollTo) {
      const p = host.getProgress(), at = stepsDone(p, l.id);
      root.querySelector(".ct-steps").innerHTML = STEPS.map(([ic, name], i) => {
        if (i > at) return `<li class="ct-step locked"><h3>🔒 ${i + 1}. ${name}</h3></li>`;
        const body = i < at ? `<details class="ct-done"><summary>Done. Look again</summary>${stepBody(i, lv, l, st).replace(/<button type="button" class="btn ct-next"[^>]*>[^<]*<\/button>/g, "")}</details>` : stepBody(i, lv, l, st);
        return `<li class="ct-step${i < at ? " done" : " current"}" id="ct-s${i}"><h3>${i < at ? "✅" : ic} ${i + 1}. ${name}</h3>${body}</li>`;
      }).join("");
      const bar = root.querySelector(".ct-fill"); if (bar) bar.style.width = (100 * at / N) + "%";
      if (scrollTo != null) { const el = root.querySelector("#ct-s" + scrollTo); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
    function complete(i) {
      const p = host.getProgress();
      if (stepsDone(p, l.id) !== i) return;
      p[l.id] = i + 1;
      host.setProgress(p);
      host.xp(i === N - 1 ? 30 : 10, i === N - 1 ? "Lesson finished" : "Lesson step");
      if (host.onChange) host.onChange();
      draw(Math.min(i + 1, N - 1));
    }
    root.innerHTML = `<div class="ct-lesson"><p class="ct-small">${esc(lv.icon + " " + lv.title)} · lesson ${lv.lessons.indexOf(l) + 1} of ${lv.lessons.length} · ${esc(lv.board)} in Wokwi</p>
      <h2 class="ct-title">${esc(l.title)}</h2><div class="ct-bar"><div class="ct-fill"></div></div><ol class="ct-steps"></ol></div>`;
    root.onclick = (e) => {
      const b = e.target.closest("[data-act]"); if (!b || !root.contains(b)) return;
      const p = host.getProgress(), at = stepsDone(p, l.id), act = b.dataset.act;
      if (act === "next") return complete(at);
      if (act === "predict") { st.predict = +b.dataset.k; if (st.predict === l.predict.a) host.xp(5, "Good prediction"); return draw(); }
      if (act === "voltwren") return saveVoltwren(lv, l);
      if (act === "reroll") { st.challenge = rollChallenge(l.challenges); return draw(); }
      if (act === "bug") {
        const n = +b.dataset.n;
        if (n === l.bug.line) st.bugFound = true; else { st.bugTries = (st.bugTries || 0) + 1; (st.bugWrong = st.bugWrong || []).push(n); }
        return draw();
      }
      if (act === "quiz") { st.quiz[+b.dataset.n] = +b.dataset.k; return draw(); }
    };
    draw();
  }

  function boss(root, levelId, h) {
    host = h;
    const lv = all().find((x) => x.id === levelId);
    if (!lv) { root.innerHTML = "<p>That level doesn't exist.</p>"; return; }
    const b = lv.boss;
    lvBoard = lv.board;
    let shown = 0;
    function draw() {
      const p = host.getProgress(), done = bossDone(p, lv);
      root.innerHTML = `<div class="ct-lesson"><p class="ct-small">${esc(lv.icon + " " + lv.title)} · boss challenge</p><h2 class="ct-title">👾 ${esc(b.title)}</h2>
        <div class="ct-step current"><h3>The brief</h3>${b.brief}<p class="ct-small">No step-by-step this time: you write it. Plan it on paper first, then build it a piece at a time and test each piece.</p></div>
        <div class="ct-step current"><h3>Your bench in Wokwi</h3>${voltwrenStep(b)}<p>${ext(lv.wokwiNew || CODE_TRACK.wokwiNew, newProject(lv).replace(" in Wokwi", ""))}, paste the circuit into diagram.json and the skeleton into sketch.ino.${boardNote(lv)}</p>${b.libs && b.libs.length ? `<ol class="ct-list">${libsStep(b)}</ol>` : ""}
          ${circuitBlock(b, "The circuit (already wired for you):")}${code(b.starter, "sketch.ino (skeleton only)")}
          <p>💡 <strong>Hints</strong> (one at a time, only if you're stuck):</p><ol class="ct-list">${b.hints.slice(0, shown).map((x) => `<li>${x}</li>`).join("")}</ol>
          ${shown < b.hints.length ? `<button type="button" class="btn ghost" data-act="hint">Show hint ${shown + 1} of ${b.hints.length}</button>` : ""}
          <p class="ct-check"><strong>✅ Done when:</strong> ${b.done}</p>
          ${host.review ? host.review(lv.id + ":boss", `Boss challenge "${b.title}" (${lv.title}): ${plain(b.brief)} Done when: ${plain(b.done)}`) : ""}</div>
        <div class="ct-step current"><h3>🧩 Where this goes next</h3><p>This challenge is the code at the heart of ${link(b.build)}. ${b.real}</p><p>Its build page has the full step-by-step: the parts, the real wiring and how to put it together.</p>${host.extraBoss ? host.extraBoss(lv) : ""}</div>
        ${done ? `<p class="ct-result ok">🏆 Boss beaten.${host.afterBoss ? " " + host.afterBoss(lv) : ""}</p>` : `<button type="button" class="btn" data-act="beat">🏆 I beat the boss</button>`}</div>`;
    }
    root.onclick = (e) => {
      const t = e.target.closest("[data-act]"); if (!t || !root.contains(t)) return;
      if (t.dataset.act === "voltwren") saveVoltwren(lv, b);
      if (t.dataset.act === "hint") { shown++; draw(); }
      if (t.dataset.act === "beat") {
        const p = host.getProgress();
        if (!p["boss:" + lv.id]) { p["boss:" + lv.id] = new Date().toISOString().slice(0, 10); host.setProgress(p); host.xp(100, "Boss beaten"); if (host.onChange) host.onChange(); }
        draw();
      }
    };
    draw();
  }

  // Which lessons and boss challenges teach the code a project needs: { projectId: [{ kind, lv, l?, why }] }.
  function forProject(id) {
    const out = [];
    all().forEach((lv) => {
      lv.lessons.forEach((l) => l.used.forEach((u) => { if (u.id === id) out.push({ kind: "lesson", lv, l, why: u.why }); }));
      if (lv.boss.build === id) out.push({ kind: "boss", lv, why: "its core code is this level's boss challenge" });
    });
    return out;
  }

  return { forProject, STEPS, N, esc, all, find, stepsDone, lessonDone, bossDone, levelDone, unlocked, bossUnlocked, next, counts, lesson, boss, rollChallenge, voltwrenFile };
})();
