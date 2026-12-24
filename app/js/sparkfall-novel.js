// Sparkfall, the novel: reads a chapter as one long page. Scenes and work blocks
// appear one after another; each piece of work opens the next scene. Help is free:
// hints cost nothing, OHMI shows a worked version with different numbers after three
// tries, and Patch's note gets anyone unstuck (the notebook marks it as assisted).
// Called from sparkfall.js with the helpers it needs (EB.sfNovel(api)).
EB.sfNovel = function (api) {
  const { $, $$, esc } = EB;
  const N = EB.SFN, M = EB.M;
  const { root, state, save, panels, face, benchStep, prog } = api;

  // ---------- Progress ----------
  const nv = () => (state().novel || {});
  const chp = (n) => ((nv().ch || {})[n]) || {};
  const setCh = (n, patch) => {
    const s = state(); s.novel = s.novel || {}; s.novel.ch = s.novel.ch || {};
    s.novel.ch[n] = Object.assign(s.novel.ch[n] || {}, patch); save(s); return s.novel.ch[n];
  };
  const chDone = (n) => !!chp(n).done;
  const chOpen = (n) => n === 1 || chDone(n - 1);
  const nextCh = () => N.CH.find((c) => !chDone(c.n));
  const assist = (n, what) => { const a = Object.assign({}, chp(n).assisted || {}); a[what] = 1; setCh(n, { assisted: a }); };

  // ---------- Choices and what they change ----------
  // Flags live in sf.novel.flags. A value like "+1" adds to a number (Heat).
  const flags = () => nv().flags || {};
  function setFlags(patch) {
    const s = state(); s.novel = s.novel || {}; const f = s.novel.flags = Object.assign({}, s.novel.flags || {});
    for (const [k, v] of Object.entries(patch || {})) f[k] = typeof v === "string" && /^[+-]\d+$/.test(v) ? (+f[k] || 0) + +v : v;
    save(s); return f;
  }
  // cond("told_mags"), cond("!told_mags"), cond("heat>=3"), cond("ch12=hospital"), cond("a & b"), cond("a , b") (or).
  function cond(expr) {
    if (!expr) return true;
    const f = flags();
    if (expr.includes(",")) return expr.split(",").some((x) => cond(x.trim()));
    if (expr.includes("&")) return expr.split("&").every((x) => cond(x.trim()));
    const m = expr.trim().match(/^(!?)([\w.]+)\s*(>=|<=|=|!=|>|<)?\s*([\w.-]*)$/);
    if (!m) return false;
    const [, not, k, op, raw] = m, v = f[k];
    let r;
    if (!op) r = !!v && v !== "no";
    else { const n = +raw, isN = raw !== "" && !isNaN(n), a = isN ? +(v || 0) : String(v == null ? "" : v);
      r = op === "=" ? a == (isN ? n : raw) : op === "!=" ? a != (isN ? n : raw) : op === ">=" ? a >= n : op === "<=" ? a <= n : op === ">" ? a > n : a < n; }
    return not ? !r : r;
  }
  // {{flag ? text | other}} and {{codename}} in prose.
  // Chains work too: {{heat>=2 ? a | heat>=1 ? b | c}}.
  const isCond = (x) => /^\s*(?:!?[\w.]+\s*(?:(?:>=|<=|!=|=|>|<)\s*[\w.-]+)?\s*[&,]\s*)*!?[\w.]+\s*(?:(?:>=|<=|!=|=|>|<)\s*[\w.-]+)?\s*\?/.test(x);
  function pickText(body) {
    const q = body.indexOf("?"), rest = body.slice(q + 1), bar = rest.indexOf("|");
    const yes = bar < 0 ? rest : rest.slice(0, bar), no = bar < 0 ? "" : rest.slice(bar + 1);
    if (cond(body.slice(0, q).trim())) return yes.trim();
    return isCond(no) ? pickText(no) : no.trim();
  }
  // Inner {{codename}} inside a conditional is filled first, then the conditional.
  const tpl1 = (t) => t.replace(/\{\{([^{}]+)\}\}/g, (all, body) => {
    if (!isCond(body)) { const k = body.trim(); return k === "codename" ? (flags().codename || "Wirelight") : String(flags()[k] == null ? "" : flags()[k]); }
    return pickText(body);
  });
  const tpl = (t) => { let s = String(t), prev; for (let i = 0; i < 3 && s !== prev; i++) { prev = s; s = tpl1(s); } return s; };

  const partOf = (n) => (N.PARTS.find((p) => p.chapters.includes(n)) || N.PARTS[0]);
  const roman = (n) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] || n;

  // ---------- Hub section ----------
  function hubSection() {
    const nc = nextCh();
    const rows = N.PARTS.filter((p) => p.chapters.some((n) => N.byN[n])).map((p) => `<div class="card nv-part"><p class="hint">📖 The novel · Part ${roman(p.n)}</p><h2>${esc(p.name)}</h2><p class="hint">${esc(p.blurb)}</p>
      ${p.chapters.filter((n) => N.byN[n]).map((n) => { const c = N.byN[n], ok = chDone(n), open = chOpen(n), at = chp(n).at || 0;
        const icon = ok ? "✅" : !open ? "🔒" : at ? "👉" : "○";
        const inner = `<span class="st">${icon}</span><span class="t">Chapter ${n}: ${esc(c.title)}<small>${esc(N.SHAPES[c.shape])} · ${esc(c.time)} · ${esc(c.blurb)}</small></span>`;
        return open ? `<a class="sf-row" href="#sparkfall/ch/${n}">${inner}</a>` : `<div class="sf-row locked">${inner}</div>`; }).join("")}
      <div class="row"><a class="btn small ghost" href="#sparkfall/notebook">📓 Juno's notebook</a></div></div>`).join("");
    const big = nc ? `<a class="card nextstep big" href="#sparkfall/ch/${nc.n}"><small>📖 The novel · Part ${roman(partOf(nc.n).n)} · Chapter ${nc.n}</small><b>${esc(nc.title)}</b><span class="hint">${esc(nc.blurb)}</span><span class="btn">${chp(nc.n).at ? "Keep reading →" : "Start reading →"}</span></a>`
      : `<div class="card"><p>📖 You've read every chapter written so far. The next part is on its way.</p></div>`;
    return { big, rows };
  }

  // ---------- A chapter ----------
  function chapter(n) {
    const c = N.byN[n];
    if (!c || !chOpen(n)) { location.hash = "#sparkfall"; return; }
    const p = chp(n), done = !!p.done;
    const at = done ? c.blocks.length : Math.min(p.at || 0, c.blocks.length);
    const chips = [["🔌", c.teaches.circuit], ["🧮", c.teaches.maths], ["💻", c.teaches.code]].filter((x) => x[1]).map(([i, t]) => `<span class="chip">${i} ${esc(t)}</span>`).join("");
    root.innerHTML = `<div class="row crumbs"><a class="btn small ghost" href="#sparkfall">← Sparkfall</a><span class="hint">Part ${roman(partOf(n).n)} · Chapter ${n} · ${esc(N.SHAPES[c.shape])}</span></div>
      <header class="nv-head"><p class="hint">Chapter ${n}</p><h1>${esc(c.title)}</h1><div class="nv-chips">${chips}</div></header>
      ${c.recap ? `<div class="card nv-recap"><p class="hint">Previously</p><p>${esc(tpl(c.recap))}</p></div>` : ""}
      <div id="nv-blocks"></div><div id="nv-end"></div>`;
    const box = $("#nv-blocks");
    for (let i = 0; i <= Math.min(at, c.blocks.length - 1); i++) addBlock(c, i, i < at);
    if (at >= c.blocks.length) endCard(c);
    if (EB.sfListen) EB.sfListen.mount(c);
  }

  function addBlock(c, i, isDone) {
    const b = c.blocks[i], el = document.createElement("section");
    el.className = "nv-block nv-" + b.k; el.id = "nv-b" + i;
    $("#nv-blocks").appendChild(el);
    const skip = b.when && !cond(b.when);
    const finish = () => {
      if ((chp(c.n).at || 0) > i || chp(c.n).done) return;
      setCh(c.n, { at: i + 1 });
      if (EB.sfListen) EB.sfListen.opened();
      if (i + 1 < c.blocks.length) { const nx = addBlock(c, i + 1, false); setTimeout(() => nx.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }
      else completeChapter(c);
    };
    if (skip) { el.hidden = true; if (!isDone) setTimeout(finish, 0); return el; }
    KINDS[b.k](c, b, i, el, isDone, finish);
    return el;
  }

  function completeChapter(c) {
    const s = state(); s.novel = s.novel || {}; s.novel.ch = s.novel.ch || {};
    const p = s.novel.ch[c.n] = Object.assign(s.novel.ch[c.n] || {}, { done: new Date().toISOString().slice(0, 10), at: c.blocks.length });
    save(s);
    EB.addXP(120, `Chapter ${c.n} finished`);
    EB.toast(`📖 <b>Chapter ${c.n}: ${esc(c.title)}</b> finished`, "badge");
    endCard(c); setTimeout(() => $("#nv-end").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    return p;
  }

  function endCard(c) {
    const p = chp(c.n), nxt = N.byN[c.n + 1], assisted = Object.keys(p.assisted || {});
    const tr = typeof c.transmission === "function" ? c.transmission(flags()) : c.transmission;
    const who = tr[0], text = tpl(tr[1]);
    const isCode = who === "latch";
    $("#nv-end").innerHTML = `<div class="card nv-done"><h2>✅ End of Chapter ${c.n}</h2>
        ${assisted.length ? `<p class="hint">Your notebook marks ${assisted.length} piece${assisted.length === 1 ? "" : "s"} of work as assisted. You can come back to ${assisted.length === 1 ? "it" : "them"} any time.</p>` : `<p class="ok">Every piece of work done by you, unassisted.</p>`}
        <div class="nv-shard"><p class="hint">🧩 ${esc(c.shard.title)} recovered</p><pre><code>${esc(c.shard.text)}</code></pre></div></div>
      <div class="card nv-trans"><p class="hint">📻 Transmission intercepted</p>${isCode ? `<div class="sf-panel">${face("latch")}<div><b>Latch (in code)</b><pre><code>${esc(text)}</code></pre></div></div>` : panels([[who, text]])}</div>
      <div class="card nv-real"><p class="hint">🛠 Built for real (optional)</p>
        ${p.stamp ? `<p class="ok">🏅 Stamped in Juno's notebook on ${esc(p.stamp)}: you built ${esc(c.real.what)}.</p>${panels([[c.real.mate, tpl(c.real.note)]])}`
          : `<p>Nothing in the story needs hardware. If you build ${esc(c.real.what)}, stamp it in the notebook.</p><button class="btn small" id="nv-stamp">🏅 I built it for real</button>`}
        ${c.real.build && EB.buildLink ? `<div class="row">${EB.buildLink(c.real.build, "small ghost")}</div>` : ""}</div>
      ${jobsCard(c)}
      <div class="row"><a class="btn ghost" href="#sparkfall/notebook">📓 Notebook</a>${nxt ? `<a class="btn" href="#sparkfall/ch/${nxt.n}">Chapter ${nxt.n}: ${esc(nxt.title)} →</a>` : `<a class="btn" href="#sparkfall">Back to Sparkfall</a>`}</div>`;
    const st = $("#nv-stamp");
    if (st) st.onclick = () => { setCh(c.n, { stamp: new Date().toISOString().slice(0, 10) }); EB.addXP(30, "Built for real"); endCard(c); };
  }

  // The jobs board: people in the story asking for the projects on the site.
  function jobsCard(c) {
    const jobs = (N.JOBS[c.n] || []).filter(([id]) => (window.ROADMAP ? (ROADMAP.projects || []).some((p) => p.id === id) : true));
    // 18+ jobs: only when the 18+ switch in Settings is on.
    const adult = EB.adultOn && EB.adultOn() ? (N.ADULT_JOBS || {})[c.n] || [] : [];
    const adultCard = adult.length ? `<div class="card nv-jobs"><p class="hint">🔞 18+ jobs · for adults, shown because the 18+ switch is on</p>
      ${adult.map(([id, who, line]) => `<div class="nv-job"><p><b>${esc(tpl(who))}:</b> ${esc(tpl(line))}</p><a class="btn small ghost" href="#build/${encodeURIComponent(id)}">🛠️ ${esc((window.BUILDS18 && BUILDS18[id] && BUILDS18[id].title) || id)}</a></div>`).join("")}</div>` : "";
    if (!jobs.length) return adultCard;
    const href = (id) => (window.BUILDS && BUILDS[id]) ? "#build/" + encodeURIComponent(id) : "#projects/" + encodeURIComponent(id);
    const title = (id) => { const p = window.ROADMAP && (ROADMAP.projects || []).find((x) => x.id === id); return p ? p.title : id; };
    return `<div class="card nv-jobs"><p class="hint">📋 Jobs board · optional builds people in the story asked for</p>
      ${jobs.map(([id, who, line]) => `<div class="nv-job"><p><b>${esc(tpl(who))}:</b> ${esc(tpl(line))}</p><a class="btn small ghost" href="${href(id)}">🛠️ ${esc(title(id))}</a></div>`).join("")}</div>${adultCard}`;
  }

  // ---------- Block kinds ----------
  const paras = (t) => tpl(t).trim().split(/\n\s*\n/).map((x) => `<p>${esc(x.trim()).replace(/&lt;(\/?i)&gt;/g, "<$1>")}</p>`).join("");
  const readOn = (el, isDone, finish, label) => {
    if (isDone) return;
    el.insertAdjacentHTML("beforeend", `<button class="btn nv-on">${label || "Read on ↓"}</button>`);
    $(".nv-on", el).onclick = (e) => { e.target.remove(); finish(); };
  };
  // Tries and help shared by maths, code and bug blocks.
  function helpLadder(el, c, key, opts) {
    const box = document.createElement("div"); box.className = "nv-help"; el.appendChild(box);
    let tries = 0;
    return {
      fail() {
        tries++;
        if (tries === 3 && opts.worked) box.insertAdjacentHTML("beforeend", `<div class="tip nv-ohmi">${face("ohmi")}<div>${opts.worked()}</div></div>`);
        if (tries === (opts.patchAt || 5) && opts.patch) {
          box.insertAdjacentHTML("beforeend", `<button class="btn small ghost nv-patch">📝 Read Patch's note</button>`);
          $(".nv-patch", box).onclick = (e) => { e.target.remove(); assist(c.n, key); box.insertAdjacentHTML("beforeend", `<div class="tip nv-patchnote">${face("patch")}<div><b>Patch's note</b> (pushed under the door)${opts.patch()}<p class="hint">Your notebook marks this one as assisted. The story carries on.</p></div></div>`); opts.onPatch && opts.onPatch(); };
        }
        return tries;
      },
      get tries() { return tries; }
    };
  }

  const KINDS = {
    // A choice that changes later chapters. Final once made: the story remembers.
    choice(c, b, i, el, isDone, finish) {
      const picked = flags()["_c_" + b.key];
      const head = b.who ? `<div class="sf-panel">${face(b.who)}<div><b>${esc((EB.SF.CAST[b.who] || {}).name || b.who)}</b><p>${esc(tpl(b.lead))}</p></div></div>` : `<p>${esc(tpl(b.lead))}</p>`;
      const shown = (k) => `<div class="nv-chosen"><p class="hint">You chose: <b>${esc(b.options[k].label)}</b></p>${b.options[k].then ? `<div class="nv-prose">${paras(b.options[k].then)}</div>` : ""}</div>`;
      el.innerHTML = `<div class="card nv-choice"><p class="hint">⑂ ${esc(b.title || "Your choice")}${b.note ? "" : " · the story will remember"}</p>${head}
        ${picked != null ? shown(picked) : `<div class="nv-opts">${b.options.map((o, k) => `<button class="btn ghost nv-opt" data-k="${k}"><b>${esc(o.label)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</button>`).join("")}</div>`}</div>`;
      if (picked != null) { if (!isDone) finish(); return; }
      $$(".nv-opt", el).forEach((btn) => btn.onclick = () => {
        const k = +btn.dataset.k, o = b.options[k];
        setFlags(Object.assign({ ["_c_" + b.key]: k }, o.set || {}));
        $(".nv-opts", el).outerHTML = shown(k);
        finish();
      });
    },

    // Questions from a maths-track module (fresh numbers each time). Never traps:
    // after three misses the worked answer shows and the story carries on.
    mq(c, b, i, el, isDone, finish) {
      const mod = EB.MATHS && EB.MATHS.byId[b.mod];
      const need = b.n || 2, key = "mq" + i;
      const got = () => ((chp(c.n).mqn || {})[i]) || 0;
      const head = b.who ? `<div class="sf-panel">${face(b.who)}<div><b>${esc((EB.SF.CAST[b.who] || {}).name || b.who)}</b><p>${esc(tpl(b.lead))}</p></div></div>` : `<p class="hint">🧮 ${esc(b.title || (mod ? mod.title : "Maths"))}</p><p>${esc(tpl(b.lead || ""))}</p>`;
      el.innerHTML = `<div class="card">${head}<p class="hint nv-mqn"></p><div class="nv-mqh"></div><div class="nv-out"></div></div>`;
      const count = () => { $(".nv-mqn", el).textContent = got() >= need ? "Done ✔" : `${got()}/${need} right to carry on`; };
      count();
      if (isDone || !mod || !mod.gens || !mod.gens.length) { if (!mod && !isDone) { $(".nv-out", el).innerHTML = `<p class="hint">This puzzle comes from the maths track, which isn't in this version yet. Carry on for now.</p>`; readOn(el, false, finish); } return; }
      let miss = 0;
      const gens = b.gens ? b.gens.map((k) => mod.gens[k]).filter(Boolean) : mod.gens;
      const ask = () => {
        if (got() >= need) { count(); finish(); return; }
        const q = M.pick(gens)();
        EB.mathsQuestion($(".nv-mqh", el), q, "learn", (ok) => {
          if (ok) { const m = Object.assign({}, chp(c.n).mqn || {}); m[i] = got() + 1; setCh(c.n, { mqn: m }); EB.addXP(5, null, true); count(); setTimeout(ask, 900); return; }
          miss++;
          if (miss >= 3) {
            $(".nv-out", el).innerHTML = `<div class="row"><button class="btn small ghost nv-carry">📝 Patch's note: mark it assisted and carry on</button><button class="btn small nv-again">Another one</button></div>`;
            $(".nv-carry", el).onclick = () => { assist(c.n, key); const m = Object.assign({}, chp(c.n).mqn || {}); m[i] = need; setCh(c.n, { mqn: m }); $(".nv-out", el).innerHTML = ""; count(); finish(); };
            $(".nv-again", el).onclick = () => { $(".nv-out", el).innerHTML = ""; ask(); };
          } else setTimeout(ask, 1400);
        });
      };
      ask();
    },

    // A lesson from the code track, the maths track or the guide that this scene leans on.
    lesson(c, b, i, el, isDone, finish) {
      const href = b.track === "code" ? "#code/lesson/" + b.id : b.track === "maths" ? "#maths/" + b.id : "#learn/" + b.id;
      const done = b.track === "code" && window.CTCore ? CTCore.lessonDone(EB.get("codeTrack", {}), b.id) : false;
      const icon = b.track === "code" ? "💻" : b.track === "maths" ? "🧮" : "📘";
      el.innerHTML = `<div class="card nv-lesson"><p class="hint">${icon} ${esc(b.title || "From the course")}</p><p>${esc(tpl(b.lead))}</p>
        <a class="btn${done ? " ghost" : ""}" href="${href}">${done ? "✅ Done. Open it again" : "Open the lesson →"}</a>${b.track === "code" ? `<p class="hint">Code lessons open in order, so you may need the ones before it first. Your place in the story is saved.</p>` : ""}</div>`;
      readOn(el, isDone, finish, done ? "Read on ↓" : "Read on (come back to it later) ↓");
    },

    // A diagram from the maths track (tap the parts).
    diagram(c, b, i, el, isDone, finish) {
      el.innerHTML = `<div class="card"><p class="hint">🔍 ${esc(b.title || "Look closely")}</p>${b.lead ? `<p>${esc(tpl(b.lead))}</p>` : ""}<div class="nv-bb"></div></div>`;
      if (EB.BB && EB.BB.mount) { try { EB.BB.mount($(".nv-bb", el), b.id); } catch (e) { $(".nv-bb", el).innerHTML = ""; } }
      readOn(el, isDone, finish, "Got it ↓");
    },

    scene(c, b, i, el, isDone, finish) {
      el.innerHTML = `<h3 class="nv-scene">${esc(tpl(b.title))}</h3><div class="nv-prose">${paras(b.text)}</div>`;
      readOn(el, isDone, finish);
    },

    concept(c, b, i, el, isDone, finish) {
      el.innerHTML = `<div class="card"><p class="hint">💡 New idea</p><h3>${esc(b.title)}</h3>${b.html}</div>`;
      readOn(el, isDone, finish, "Got it ↓");
    },

    idea(c, b, i, el, isDone, finish) {
      EB.ensure("learn");
      const l = EB.lessonById(b.lesson), key = "idea:" + b.lesson;
      let got = (chp(c.n).idea || {})[b.lesson] || 0;
      el.innerHTML = `<div class="card"><p class="hint">💡 New idea · the guide's lesson "${esc(l.title)}"</p><div class="intro">${l.intro}</div></div>
        ${isDone ? (got ? `<p class="ok">✔ Idea learnt.</p>` : `<p class="hint">Practise it in <a href="#learn/${b.lesson}">the guide</a>.</p>`) : `<div class="mastery"><span class="nv-dots"></span> <small class="nv-n"></small></div><div class="card qcard"></div>`}`;
      if (EB.gloss) EB.gloss($(".intro", el));
      if (isDone) return;
      const dots = () => { $(".nv-dots", el).innerHTML = Array.from({ length: b.n }, (_, k) => `<i class="${k < got ? "on" : ""}"></i>`).join(""); $(".nv-n", el).textContent = got >= b.n ? "Got it ✔" : `${got}/${b.n} right to carry on`; };
      dots();
      let sk = 0;
      EB.qcard($(".qcard", el), () => M.pick(l.gens)(), (ok, skipped) => {
        if (skipped) { sk++; if (sk >= 3 && got < b.n) { assist(c.n, key); got = b.n; dots(); finish(); } return; }
        if (!ok) return;
        got++; const id = Object.assign({}, chp(c.n).idea || {}); id[b.lesson] = got; setCh(c.n, { idea: id });
        const pr = EB.get("learn", {}); pr[b.lesson] = (pr[b.lesson] || 0) + 1; EB.set("learn", pr);
        EB.addXP(5, null, true); EB.renderBar();
        dots(); if (got === b.n) finish();
      });
      if (got >= b.n) finish();
    },

    estimate(c, b, i, el, isDone, finish) {
      const est = (chp(c.n).est || {})[b.key];
      el.innerHTML = `<div class="card nv-est"><p class="hint">🎯 Estimate first</p><p>${esc(b.q)}</p>
        <div class="row ans"><input inputmode="text" autocomplete="off" placeholder="a gut number" value="${est != null ? esc(est) : ""}"${isDone ? " disabled" : ""}><span class="unit">${esc(b.u)}</span>${isDone ? "" : `<button class="btn small">Lock in my guess</button>`}</div>
        <p class="hint fb">${isDone ? "Saved. Juno's notebook will show how close you were." : "There's no wrong answer here. Engineers guess first so they notice when a sum comes out silly."}</p></div>`;
      if (isDone) return;
      const go = () => { const v = M.answer($("input", el).value); if (isNaN(v)) { $(".fb", el).textContent = "Type a number: any number."; return; }
        const e = Object.assign({}, chp(c.n).est || {}); e[b.key] = $("input", el).value.trim(); setCh(c.n, { est: e });
        $("input", el).disabled = true; $("button", el).remove(); $(".fb", el).textContent = "Saved. Juno's notebook will show how close you were."; finish(); };
      $("button", el).onclick = go; $("input", el).onkeydown = (e) => { if (e.key === "Enter") go(); };
    },

    maths(c, b, i, el, isDone, finish) {
      const store = () => Object.assign({}, (chp(c.n).mx || {})[i] || {});
      const put = (o) => { const mx = Object.assign({}, chp(c.n).mx || {}); mx[i] = o; setCh(c.n, { mx }); };
      const head = b.who ? `<div class="sf-panel">${face(b.who)}<div><b>${esc((EB.SF.CAST[b.who] || {}).name || b.who)}</b><p>${esc(tpl(b.lead))}</p></div></div>` : `<p class="hint">🧮 ${esc(b.title)}</p><p>${esc(tpl(b.lead))}</p>`;
      el.innerHTML = `<div class="card">${head}<div class="nv-qs"></div></div>`;
      const qs = $(".nv-qs", el);
      const show = (q, ans, state0) => `<div class="sf-q nv-q"><p>${q.q}</p><div class="row ans"><input inputmode="text" autocomplete="off" value="${ans != null ? esc(ans) : ""}"${ans != null ? " disabled" : ""}><span class="unit">${esc(q.u)}</span>${ans != null ? "" : `<button class="btn small">Check</button>`}</div><p class="fb">${state0 || ""}</p></div>`;
      let st = store();
      if (isDone) { (st.done || []).forEach(([q, a]) => qs.insertAdjacentHTML("beforeend", show(q, a, `<span class="ok">✔</span> <span class="hint">${q.work}</span>`))); return; }
      const ask = () => {
        st = store();
        const j = (st.done || []).length;
        if (j >= b.gens.length) { finish(); return; }
        if (!st.q) { st.q = N.G[b.gens[j]](); put(st); }
        const q = st.q;
        qs.insertAdjacentHTML("beforeend", show(q));
        const box = qs.lastElementChild, inp = $("input", box), fb = $(".fb", box);
        const help = helpLadder(box, c, `maths${i}.${j}`, {
          worked: () => { const o = N.G[b.gens[j]](); return `<p><b>OHMI, a worked version with different numbers.</b> ${o.q}</p><p>${o.work}</p><p class="hint">Now try yours again.</p>`; },
          patch: () => `<p>${q.work}</p><p>Answer: <b>${M.round(q.a, 4)} ${esc(q.u)}</b>.</p>`,
          onPatch: () => { inp.value = String(M.round(q.a, 4)); }
        });
        const go = () => {
          const v = M.answer(inp.value, q.noPrefix);
          if (isNaN(v)) { fb.innerHTML = `<span class="warn">Type a number or a sum.</span>`; return; }
          const ok = q.abs != null ? Math.abs(v - q.a) <= q.abs : M.close(v, q.a, q.tol == null ? 0.02 : q.tol);
          if (!ok) { const t = help.fail(); fb.innerHTML = `<span class="warn">✘ Not yet${t >= 3 ? "" : ". Check the units, then try again"}.</span>`; return; }
          inp.disabled = true; $("button", box).remove(); fb.innerHTML = `<span class="ok">✔</span> <span class="hint">${q.work}</span>`;
          const s2 = store(); s2.done = (s2.done || []).concat([[q, inp.value]]); delete s2.q; put(s2);
          ask();
        };
        $("button", box).onclick = go; inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
      };
      (st.done || []).forEach(([q, a]) => qs.insertAdjacentHTML("beforeend", show(q, a, `<span class="ok">✔</span> <span class="hint">${q.work}</span>`)));
      ask();
    },

    bench(c, b, i, el, isDone, finish) {
      const B = N.BENCH[b.id];
      const m = { id: b.id, act: 0, n: 0, title: c.title, bench: B, onAssist: () => assist(c.n, "bench") };
      const p = prog(b.id);
      const openBench = () => { el.innerHTML = ""; benchStep(m, null, el, () => KINDS.bench(c, b, i, el, true, finish), true, () => {}); };
      // Added to the chapter after this reader finished it.
      if (isDone && !p.design) {
        el.innerHTML = `<div class="card"><p class="hint">🔧 The Bench · extra</p><p>${esc(B.goal)}</p><p class="hint">You've already finished this chapter, so this one is optional.</p><button class="btn small ghost nv-reopen">Open the Bench</button></div>`;
        $(".nv-reopen", el).onclick = openBench;
        return;
      }
      if (isDone) {
        el.innerHTML = `<div class="card"><p class="hint">🔧 The Bench</p><p class="ok">✔ Design locked in${p.passedTests ? ` after ${p.passedTests} power-on test${p.passedTests === 1 ? "" : "s"}` : ""}.</p><p class="hint">${esc(B.goal)}</p><button class="btn small ghost nv-reopen">Open the Bench again</button></div>`;
        $(".nv-reopen", el).onclick = openBench;
        return;
      }
      benchStep(m, null, el, () => finish(), false, () => {});
    },

    real(c, b, i, el, isDone, finish) {
      const saved = (chp(c.n).real || {})[i] || {};
      el.innerHTML = `<div class="card"><p class="hint">🖥️ Real software · ${esc(b.tool)}</p><p>${esc(tpl(b.lead))}</p><a class="btn" href="${b.url}" data-ext>Open ${esc(b.tool)} ↗</a>${b.how}</div>
        <div class="card"><h3>Your readings</h3>${b.inputs.map(([k, label, u]) => `<label class="sf-in">${esc(label)}<div class="row ans"><input data-k="${k}" inputmode="text" autocomplete="off" value="${esc(saved[k] || "")}"${isDone ? " disabled" : ""}><span class="unit">${esc(u)}</span></div></label>`).join("")}
        ${isDone ? `<p class="ok">${(chp(c.n).assisted || {})["real" + i] ? "Skipped for now: the notebook marks it to do." : Object.keys(saved).length ? "✔ Checked." : "You finished this chapter before this check was added, so it's optional."}</p>` : `<div class="row"><button class="btn nv-check">Check my readings</button><button class="btn small ghost nv-skip">Can't open it now: skip</button></div><div class="nv-out"></div>`}</div>`;
      if (isDone) return;
      $(".nv-check", el).onclick = () => {
        const x = {}, raw = {};
        for (const inp of $$("input[data-k]", el)) { raw[inp.dataset.k] = inp.value; x[inp.dataset.k] = M.answer(inp.value, true); if (isNaN(x[inp.dataset.k])) { $(".nv-out", el).innerHTML = `<p class="warn">Fill in every reading as a number.</p>`; return; } }
        const r = Object.assign({}, chp(c.n).real || {}); r[i] = raw; setCh(c.n, { real: r });
        const [ok, msg] = b.verify(x);
        $(".nv-out", el).innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔" : "✘"} ${esc(msg)}</p>`;
        if (ok) { $$("input", el).forEach((x) => { x.disabled = true; }); $(".nv-check", el).parentElement.remove(); finish(); }
      };
      $(".nv-skip", el).onclick = () => { assist(c.n, "real" + i); $(".nv-out", el).innerHTML = `<p class="hint">Skipped for now. The notebook marks it to do, and the story carries on.</p>`; $(".nv-check", el).parentElement.remove(); finish(); };
    },

    predict(c, b, i, el, isDone, finish) {
      const saved = (chp(c.n).pred || {})[i];
      el.innerHTML = `<div class="card"><p class="hint">🔮 Predict first</p><p>${esc(tpl(b.lead))}</p><div><button class="copy btn small ghost">Copy</button><pre class="nv-code"><code>${esc(b.code)}</code></pre></div>
        ${b.inputs.map(([label], k) => `<label class="sf-in">${esc(label)}<div class="row ans"><input data-k="${k}" inputmode="numeric" autocomplete="off" value="${saved ? esc(saved[k]) : ""}"${saved ? " disabled" : ""}></div></label>`).join("")}
        ${saved ? "" : `<button class="btn nv-lock">Lock in my prediction</button>`}<div class="nv-out"></div></div>`;
      const reveal = (vals) => {
        const right = b.inputs.every(([, a], k) => +vals[k] === a);
        $(".nv-out", el).innerHTML = `<p class="${right ? "ok" : "hint"}">${right ? "✔ Spot on." : `"Interesting," says OHMI. "Let's see who's right." You said ${vals.map(esc).join(" and ")}; the board prints ${b.inputs.map(([, a]) => a).join(" and ")}.`}</p>${b.reveal}`;
      };
      if (saved) { reveal(saved); return; }
      $(".nv-lock", el).onclick = () => {
        const vals = $$("input", el).map((x) => x.value.trim());
        if (vals.some((v) => v === "" || isNaN(+v))) { $(".nv-out", el).innerHTML = `<p class="warn">Type a whole number in each box.</p>`; return; }
        const pr = Object.assign({}, chp(c.n).pred || {}); pr[i] = vals; setCh(c.n, { pred: pr });
        $$("input", el).forEach((x) => { x.disabled = true; }); $(".nv-lock", el).remove(); reveal(vals); finish();
      };
    },

    wokwi(c, b, i, el, isDone, finish) {
      const saved = (chp(c.n).wk || {})[i] || "";
      el.innerHTML = `<div class="card"><p class="hint">💻 Prototype in Wokwi</p><p>${esc(tpl(b.lead))}</p><a class="btn" href="${b.url}" data-ext>Open Wokwi (${esc(b.board || "Arduino Uno")}) ↗</a>${b.how}
          <div><button class="copy btn small ghost">Copy</button><pre class="nv-code"><code>${esc(b.starter)}</code></pre></div></div>
        <div class="card"><h3>Telemetry check</h3><p class="hint">Paste what the Serial Monitor printed. Extra spaces, blank lines, capital letters, timestamps and any other lines you print are all fine.</p>
          <textarea class="nv-paste" rows="7" placeholder="${esc(b.placeholder || "Hello, chip!\nBLINK 0\nBLINK 1000\n…")}"${isDone ? " disabled" : ""}>${esc(saved)}</textarea>
          ${isDone ? `<p class="ok">✔ ${(chp(c.n).assisted || {})["wokwi" + i] ? "Done with Patch's help." : "Checked."}</p>` : `<div class="row"><button class="btn nv-check">Check the telemetry</button><button class="btn small ghost nv-hint">💡 Hint (free)</button></div><div class="nv-hints"></div><div class="nv-out"></div>`}</div>`;
      if (isDone) return;
      let h = 0;
      $(".nv-hint", el).onclick = () => { if (h < b.hints.length) $(".nv-hints", el).insertAdjacentHTML("beforeend", `<p class="tip">💡 <b>OHMI, hint ${h + 1}.</b> ${esc(b.hints[h])}</p>`); h++; if (h >= b.hints.length) $(".nv-hint", el).remove(); };
      const help = helpLadder($(".nv-out", el).parentElement, c, "wokwi" + i, {
        worked: () => b.worked ? `<p><b>OHMI, a worked version.</b></p>${b.worked}` : `<p><b>OHMI, a worked version with different numbers.</b> A board that greets once and blinks every <i>two</i> seconds would print:</p><pre class="nv-code"><code>Hello, chip!\nBLINK 0\nBLINK 2000\nBLINK 4000</code></pre><p>Its loop() waits delay(1000), switches the pin LOW, then waits delay(1000) again. Yours needs a blink every second.</p>`,
        patch: () => `<p>Here's a version that works. Read it line by line before you use it.</p><div><button class="copy btn small ghost">Copy</button><pre class="nv-code"><code>${esc(b.solved)}</code></pre></div><button class="btn small nv-carry">Carry on</button>`,
        onPatch: () => { const cb = $(".nv-carry", el); if (cb) cb.onclick = () => { cb.remove(); const r = $(".nv-check", el); if (r) r.parentElement.remove(); finish(); }; }
      });
      $(".nv-check", el).onclick = () => {
        const text = $(".nv-paste", el).value, wk = Object.assign({}, chp(c.n).wk || {}); wk[i] = text; setCh(c.n, { wk });
        const [ok, msg] = b.check(text);
        if (!ok) help.fail();
        $(".nv-out", el).innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔" : "✘"} ${esc(msg)}</p>`;
        if (ok) { $(".nv-paste", el).disabled = true; $(".nv-check", el).parentElement.remove(); finish(); }
      };
    },

    bug(c, b, i, el, isDone, finish) {
      el.innerHTML = `<div class="card"><p class="hint">🐞 ${esc(tpl(b.lead))}</p><ol class="nv-lines">${b.code.map((l, k) => `<li><button class="nv-line${isDone && k === b.bad ? " bad" : ""}" data-k="${k}"${isDone ? " disabled" : ""}><code>${esc(l) || "&nbsp;"}</code></button></li>`).join("")}</ol><div class="nv-out">${isDone ? `<p class="ok">✔ Found it.</p><p>${b.why}</p>` : ""}</div></div>`;
      if (isDone) return;
      let hn = 0;
      const help = helpLadder($(".card", el), c, "bug" + i, {
        worked: () => `<p><b>OHMI.</b> ${esc(b.hints.join(" "))}</p>`,
        patch: () => `<p>Line ${b.bad + 1}. ${esc(b.patchHint || "Look at the last word.")}</p>`,
        onPatch: () => { $$(".nv-line", el)[b.bad].classList.add("hintme"); }
      });
      $$(".nv-line", el).forEach((btn) => btn.onclick = () => {
        const k = +btn.dataset.k;
        if (k === b.bad) { btn.classList.add("bad"); $$(".nv-line", el).forEach((x) => { x.disabled = true; }); $(".nv-out", el).innerHTML = `<p class="ok">✔ Found it.</p><p>${b.why}</p>`; finish(); return; }
        btn.classList.add("fine"); const t = help.fail();
        $(".nv-out", el).innerHTML = `<p class="warn">✘ ${esc((b.wrong && b.wrong[k]) || "That line does what it says. Look again.")}</p>${t < 3 && hn < b.hints.length ? `<p class="tip">💡 ${esc(b.hints[hn++])}</p>` : ""}`;
      });
    }
  };

  // ---------- Juno's notebook ----------
  function notebook() {
    const read = N.CH.filter((c) => chDone(c.n));
    const f = flags(), made = N.CH.flatMap((c) => c.blocks.filter((b) => b.k === "choice" && f["_c_" + b.key] != null).map((b) => [c, b, b.options[f["_c_" + b.key]]]));
    root.innerHTML = `<div class="row crumbs"><a class="btn small ghost" href="#sparkfall">← Sparkfall</a></div>
      <h1>📓 Juno's notebook</h1><p class="lead">What Juno wrote down after each chapter, with your own numbers in it. Stamps show what you built for real.</p>
      ${made.length ? `<div class="card nv-made"><h2>⑂ What you chose</h2><ul>${made.map(([c, b, o]) => `<li>Chapter ${c.n}: <b>${esc(o.label)}</b></li>`).join("")}</ul>${f.heat ? `<p class="hint">🔥 Heat on the Static: ${f.heat}. Every time Juno used her Spark in the open, the city's sensors saw it.</p>` : ""}</div>` : ""}
      ${read.length ? read.map((c) => { const p = chp(c.n), as = Object.keys(p.assisted || {});
        return `<div class="card nv-note"><p class="hint">Chapter ${c.n} · ${esc(c.title)}${p.stamp ? " · 🏅 built for real" : ""}</p>${tpl(c.notebook(p, f))}
          ${as.length ? `<p class="hint">✎ Assisted: ${as.map((a) => /^real/.test(a) ? "the real-software check (to do)" : /^wokwi/.test(a) ? "the Wokwi sketch" : /^bug/.test(a) ? "the bug hunt" : a === "bench" ? "the Bench design" : /^idea/.test(a) ? "an idea card" : "a sum").join(", ")}. <a href="#sparkfall/ch/${c.n}">Go back to it</a>.</p>` : ""}
          <details><summary>🧩 ${esc(c.shard.title)}</summary><pre><code>${esc(c.shard.text)}</code></pre></details></div>`; }).join("")
        : `<div class="card"><p>The notebook is empty. Finish Chapter 1 to start it.</p><a class="btn" href="#sparkfall/ch/1">Read Chapter 1 →</a></div>`}`;
  }

  return { hubSection, chapter, notebook, nextCh, chDone, cond, tpl, flags };
};
