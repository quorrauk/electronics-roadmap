// The step-by-step guide: zero to hero in one ordered list of lessons (fresh questions
// every time, worked answers), simulator practice and real builds. Learners pick their
// starting point or take a quick check. Also mixed practice and a rank from Zero to Hero.
EB.screen("learn", function (root) {
  const { $, $$, esc } = EB;
  const M = EB.M, T = EB.COURSE;
  const NEED = 3; // right answers to finish a lesson step
  const all = T.flatMap((t) => t.lessons.map((l) => Object.assign(l, { tier: t })));
  const byId = Object.fromEntries(all.map((l) => [l.id, l]));
  const prog = () => EB.get("learn", {});
  const RANKS = ["Zero", "Spark", "Apprentice", "Technician", "Maker", "Engineer", "Graduate", "Hero"];

  function syncStats() {
    const p = prog();
    const mastered = all.filter((l) => (p[l.id] || 0) >= NEED);
    EB.setStat("learnMastered", mastered.length);
    EB.setStat("degMastered", mastered.filter((l) => l.tier.id.startsWith("deg")).length);
    EB.setStat("tiersDone", T.filter((t) => t.lessons.every((l) => (p[l.id] || 0) >= NEED)).map((t) => t.id));
    EB.setStat("hero", mastered.length === all.length);
    return mastered.length;
  }
  function rank(n) { return RANKS[Math.min(RANKS.length - 1, Math.floor(n / all.length * (RANKS.length - 1)))]; }

  // ---------- The step-by-step guide ----------
  // One ordered list: for each tier, its lessons, then simulator practice (Tinkercad, Wokwi),
  // then real builds from the roadmap. Learners say where to start, or take a quick check.
  const RD = window.ROADMAP || { projects: [], courses: [] };
  const projById = Object.fromEntries((RD.projects || []).map((p) => [p.id, p]));
  const courseById = Object.fromEntries((RD.courses || []).map((c) => [c.id, c]));
  const courseSteps = (id, from, to) => {
    const c = courseById[id];
    if (!c) return [];
    return c.parts.flatMap((p) => p.steps.map((st) => ({ st, part: p }))).filter(({ st }) => st.n >= from && st.n <= to)
      .map(({ st, part }) => ({ key: `c:${id}:${st.n}`, kind: "course", course: c, part, st, title: `${c.name}: ${st.t}` }));
  };
  const builds = (...ids) => ids.filter((id) => projById[id]).map((id) => ({ key: "p:" + id, kind: "build", p: projById[id], title: projById[id].title }));
  // How each tier runs: "first" steps are hands-on before any theory (open the simulator and
  // build something), "mixed" steps are spread between the lessons, then the builds. The last
  // build of each tier is a "put it all together" project that uses everything from it.
  const PLAN = {
    zero: () => ({ first: courseSteps("tinkercad", 1, 2), mixed: [], builds: builds("breadboard-basics") }),
    basics: () => ({ first: courseSteps("tinkercad", 3, 3), mixed: courseSteps("tinkercad", 4, 9), builds: builds("soldering-kit", "555-timer") }),
    parts: () => ({ first: [], mixed: courseSteps("tinkercad", 10, 15), builds: builds("bench-psu", "arduino-starter") }),
    mcu: () => ({ first: courseSteps("wokwi", 1, 2), mixed: courseSteps("wokwi", 3, 11), builds: builds("esp32-web", "pico-servo", "ha-setup", "esphome-sensors", "arc-reactor", "ble-remote", "zigbee") }),
    deg1: () => ({ first: courseSteps("kicad", 1, 3), mixed: courseSteps("wokwi", 12, 12).concat(courseSteps("kicad", 4, 7)), builds: builds("kicad-led-badge", "smd-breakout", "led-cuffs", "repulsor", "gesture-ml", "light-blade") }),
    deg2: () => ({ first: [], mixed: [], builds: builds("fitness-band", "esp32-devboard", "servo-helmet", "wake-word", "notify-glasses", "vision-pi") }),
    deg3: () => ({ first: [], mixed: [], builds: builds("flex-pcb", "custom-ha-pcb", "smartwatch", "hud-glasses", "local-assistant") }),
    pro: () => ({ first: [], mixed: [], builds: builds("hud-helmet", "ai-glasses", "suit-network") })
  };
  function tierSteps(t) {
    const plan = PLAN[t.id] ? PLAN[t.id]() : { first: [], mixed: [], builds: [] };
    const lessons = t.lessons.map((l) => ({ key: "l:" + l.id, kind: "lesson", l, title: l.title }));
    // Spread the mixed steps evenly through the lessons.
    const out = [...plan.first], m = plan.mixed;
    // Maths modules sit straight after the lesson they build on (and a demo after its module).
    const maths = (after) => ((EB.MATHS && EB.MATHS.MODULES) || []).filter((m) => m.after === after)
      .flatMap((m) => [{ key: "m:" + m.id, kind: "maths", mod: m, title: `${m.code}: ${m.title}`, icon: m.icon }, ...maths(m.id)]);
    lessons.forEach((l, i) => {
      out.push(l, ...maths(l.l.id));
      const from = Math.round(i * m.length / lessons.length), to = Math.round((i + 1) * m.length / lessons.length);
      out.push(...m.slice(from, to));
    });
    // End of the learning part: a boss fight, then the stage quiz that unlocks the next stage.
    if (EB.BOSSES && EB.BOSSES[t.id]) out.push({ key: "b:" + t.id, kind: "boss", title: EB.BOSSES[t.id].title });
    out.push({ key: "g:" + t.id, kind: "gate", title: `Stage quiz: ${t.name.split(":")[0]}` });
    if (plan.builds.length) plan.builds[plan.builds.length - 1].capstone = true;
    return out.concat(plan.builds);
  }
  const KIND = {
    lesson: { icon: "📖", name: "Lesson and quiz" },
    course: { icon: "🖥️", name: "Simulator practice" },
    build: { icon: "🔧", name: "Build it" },
    capstone: { icon: "🏆", name: "Put it all together" },
    boss: { icon: "👾", name: "Boss fight" },
    gate: { icon: "🎓", name: "Stage quiz" },
    maths: { icon: "🧮", name: "Maths module" }
  };
  const STEPS = T.flatMap((t) => tierSteps(t).map((st) => Object.assign(st, { tier: t })));
  STEPS.forEach((st, i) => {
    st.i = i;
    st.route = st.kind === "lesson" ? st.l.id : st.kind === "course" ? `c/${st.course.id}/${st.st.n}` : st.kind === "boss" ? `boss/${st.tier.id}` : st.kind === "gate" ? `gate/${st.tier.id}` : st.kind === "maths" ? `m/${st.mod.id}` : `p/${st.p.id}`;
    if (st.kind === "course") st.icon = st.course.icon;
    if (st.capstone) st.icon = "🏆";
  });
  const stepByKey = Object.fromEntries(STEPS.map((st) => [st.key, st]));
  const ticks = () => EB.get("guide", {});
  function isDone(st) {
    if (st.kind === "lesson") return (prog()[st.l.id] || 0) >= NEED;
    if (st.kind === "course") return !!ticks()[st.key];
    if (st.kind === "boss") return !!EB.get("bosses", {})[st.tier.id];
    if (st.kind === "gate") return !!EB.get("gates", {})[st.tier.id];
    if (st.kind === "maths") return !!(EB.mathsDone && EB.mathsDone(st.mod.id));
    return EB.built ? EB.built().has(st.p.id) : false;
  }
  // ---------- Mastery gates ----------
  // A stage opens once the stage before it has passed its quiz (stages before your start are open).
  function tierLocked(t) {
    const i = T.indexOf(t), si = Math.max(0, T.findIndex((x) => x.id === startTier()));
    return i > si && !EB.get("gates", {})[T[i - 1].id];
  }
  function lockCard(st) {
    const prev = T[T.indexOf(st.tier) - 1];
    if (!tierLocked(st.tier)) {
      const cur = nextStep();
      root.innerHTML = `${crumbs(st)}<div class="card lock"><h2>🔒 One step at a time</h2>
        <p>This step opens when you reach it. Each step builds on the ones before, so nothing comes too early.</p>
        <a class="btn" href="#learn/${cur.route}">Go to your step: ${stepIcon(cur)} ${esc(cur.title)} →</a></div>`;
      return;
    }
    root.innerHTML = `${crumbs(st)}<div class="card lock"><h2>🔒 Not unlocked yet</h2>
      <p>${esc(st.tier.name)} opens when you pass the <b>${esc(prev.name)}</b> stage quiz. That way every new idea builds on something you've already got.</p>
      <a class="btn" href="#learn/gate/${prev.id}">🎓 Take the ${esc(prev.name.split(":")[0])} stage quiz</a></div>`;
  }

  // ---------- Spaced review ----------
  // Topics you get wrong come back after 1, 3, 7 and 14 days until you get them right.
  const DAY = 864e5, today = () => new Date().toISOString().slice(0, 10);
  const addDays = (n) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10);
  const GAPS = [1, 3, 7, 14];
  function scheduleReview(id) { const r = EB.get("review", {}); r[id] = { due: addDays(1), box: 0 }; EB.set("review", r); }
  function reviewed(id, ok) {
    const r = EB.get("review", {}); if (!r[id]) return;
    if (!ok) r[id] = { due: addDays(1), box: 0 };
    else if (r[id].box + 1 >= GAPS.length) delete r[id];
    else r[id] = { due: addDays(GAPS[r[id].box + 1]), box: r[id].box + 1 };
    EB.set("review", r);
  }
  const dueReviews = () => Object.entries(EB.get("review", {})).filter(([id, x]) => byId[id] && x.due <= today()).map(([id]) => id);
  EB.reviewsDue = () => dueReviews().length;

  const START = [
    ["zero", "🌱", "Complete beginner", "I've never done electronics."],
    ["basics", "⚡", "I know the basics", "Volts, amps and ohms make sense to me."],
    ["parts", "🧩", "I've built simple circuits", "LEDs, resistors, a breadboard."],
    ["mcu", "🧠", "I've coded an Arduino or ESP32", "I can make things blink and read buttons."],
    ["deg1", "📐", "I'm studying electronics", "College or university level."]
  ];
  const startTier = () => EB.get("start", null);
  const startIndex = () => { const s = startTier(); const i = STEPS.findIndex((st) => st.tier.id === s); return i < 0 ? 0 : i; };
  // Steps you chose to skip (builds you can't do yet, a quiz you're stuck on) don't hold you up.
  const skipped = () => EB.get("skipped", {});
  const passed = (st) => isDone(st) || !!skipped()[st.route];
  function nextStep() {
    const from = startIndex();
    return STEPS.slice(from).find((st) => !passed(st)) || STEPS.find((st) => !passed(st)) || null;
  }
  // One step at a time: steps after your current one open when you get there.
  function stepLocked(st) {
    if (tierLocked(st.tier)) return true;
    const cur = nextStep();
    return !!cur && st.i > cur.i && !passed(st);
  }
  // Used by the home screen.
  EB.guideNext = function () {
    const st = nextStep();
    if (!st) return null;
    return { route: st.route, n: st.i + 1, total: STEPS.length, title: st.title, icon: stepIcon(st), kindName: kindName(st) };
  };
  // For search, the notebook and teach mode.
  EB.guideSteps = () => STEPS.map((st) => ({ route: st.route, title: st.title, icon: stepIcon(st), kind: kindName(st), tier: st.tier.name, tierId: st.tier.id, done: isDone(st), locked: stepLocked(st),
    text: st.kind === "lesson" ? st.l.title + " " + (st.l.intro || "") : st.kind === "course" ? plain(st.st.html).slice(0, 600) : st.kind === "build" ? (st.p.summary || "") + " " + (st.p.parts || []).join(" ") : "" }));
  EB.stepDone = (route) => { const st = STEPS.find((x) => x.route === route); return !!(st && isDone(st)); };
  // How far the learner has reached: used to hold back ideas that would come too early.
  EB.guideTierIndex = function () {
    const nx = nextStep(), si = T.findIndex((t) => t.id === startTier());
    return Math.max(si, nx ? T.indexOf(nx.tier) : T.length - 1, 0);
  };
  const stepIcon = (st) => st.icon || KIND[st.kind].icon;
  const kindName = (st) => (st.capstone ? KIND.capstone.name : KIND[st.kind].name);
  function nextLink(st) {
    const n = STEPS[st.i + 1];
    return n ? `<a class="btn" href="#learn/${n.route}">Next step: ${stepIcon(n)} ${esc(n.title)} →</a>` : `<p class="ok">🏆 That's the last step. You went from zero to hero!</p>`;
  }
  // The bar at the bottom of every step: back, where you are, and the one thing to do next.
  function stepBar(st) {
    const prev = STEPS[st.i - 1], next = STEPS[st.i + 1];
    let right;
    const nextBtn = next ? `<a class="btn" id="sb-next" href="#learn/${next.route}">Next step →</a>` : `<a class="btn" href="#learn">🏆 Finished!</a>`;
    if (isDone(st)) right = nextBtn;
    else if (skipped()[st.route] && (st.kind === "lesson" || st.kind === "boss" || st.kind === "gate" || st.kind === "maths")) right = `<span class="hint">Skipped for now</span>${nextBtn}`;
    else if (st.kind === "course") right = `<button class="btn" id="sb-done">✅ Done it: next step →</button>`;
    else if (st.kind === "build") right = `${skipped()[st.route] ? "" : `<button class="btn small ghost" id="sb-skip">Skip for now</button>`}<button class="btn" id="sb-built">✅ I built it →</button>`;
    else if (st.kind === "gate") right = `<span class="hint">Pass the quiz to go on</span>`;
    else if (st.kind === "maths") right = `<span class="hint">Finish the module to go on</span><button class="btn small ghost" id="sb-skip">Skip for now</button>`;
    else right = `<span class="hint">${st.kind === "lesson" ? `Get ${NEED} right to go on` : "Win to go on"}</span><button class="btn small ghost" id="sb-skip">Skip</button>`;
    return `<div class="stepbar" id="stepbar">${prev ? `<a class="btn small ghost" href="#learn/${prev.route}">← Back</a>` : `<a class="btn small ghost" href="#learn">← Guide</a>`}<span class="sb-n">${st.i + 1} / ${STEPS.length}</span><div class="sb-r">${right}</div></div>`;
  }
  function wireBar(st) {
    const go = () => { const n = STEPS[st.i + 1]; location.hash = n ? "learn/" + n.route : "learn"; };
    const dn = $("#sb-done"); if (dn) dn.onclick = () => {
      const g = ticks(); g[st.key] = new Date().toISOString().slice(0, 10); EB.set("guide", g);
      EB.addXP(15, "Simulator step"); EB.bump("simSteps"); EB.renderBar(); go();
    };
    const bl = $("#sb-built"); if (bl) bl.onclick = () => { EB.setBuilt(st.p.id, true); EB.renderBar(); go(); };
    const sk = $("#sb-skip"); if (sk) sk.onclick = () => { const k = skipped(); k[st.route] = new Date().toISOString().slice(0, 10); EB.set("skipped", k); EB.toast("Skipped. It stays in the guide for later."); go(); };
  }
  function refreshBar(st) { const b = $("#stepbar"); if (b) { b.outerHTML = stepBar(st); wireBar(st); } }
  function crumbs(st) {
    return `<div class="row crumbs"><a class="btn small ghost" href="#learn">← Guide</a><span class="hint">Step ${st.i + 1} of ${STEPS.length} · ${st.tier.icon} ${esc(st.tier.name)}</span></div>`;
  }

  function home() {
    if (!startTier()) return chooseStart();
    const n = syncStats();
    const nx = nextStep(), si = startIndex();
    const doneCount = STEPS.filter(isDone).length;
    const curTier = nx ? nx.tier.id : null;
    const startName = (START.find((x) => x[0] === startTier()) || START[0])[2];
    root.innerHTML = `<h1>🧭 Step-by-step guide</h1>
      <p class="lead">From zero to hero, one step at a time: learn it, try it in a simulator, then build it for real.</p>
      ${nx ? `<a class="card nextstep sb-card--hero" href="#learn/${nx.route}"><small>Your next step · ${nx.i + 1} of ${STEPS.length}</small><b>${stepIcon(nx)} ${esc(nx.title)}</b><span class="hint">${kindName(nx)} · ${nx.tier.icon} ${esc(nx.tier.name)}</span><span class="btn">Start →</span></a>`
        : `<div class="card"><h3>🏆 Every step done!</h3><p>You're a hero. Keep sharp with mixed practice.</p></div>`}
      ${dueReviews().length ? `<a class="card review-due" href="#learn/review"><b>🔁 Review time: ${dueReviews().length} topic${dueReviews().length > 1 ? "s" : ""} to revisit</b><span class="hint">Things you found tricky come back a few days later. That's how they stick.</span></a>` : ""}
      <div class="card"><p>Rank: <b class="accent">${rank(n)}</b> · <span class="sb-mono">${doneCount}/${STEPS.length}</span> steps done · <span class="sb-mono">${n}</span> lessons mastered</p>
        <div class="xpbig">${EB.meter(doneCount, Math.max(1, STEPS.length), { segments: 24 })}</div>
        <div class="row"><a class="btn small ghost" href="#maths">🧮 Maths track</a><a class="btn small ghost" href="#check">✅ Learning check</a><a class="btn small ghost" href="#tutorials">🧰 Tutorials</a><a class="btn small ghost" href="#code">💻 Code the chips</a><a class="btn small ghost" href="#degree">🎓 Degree syllabus</a><a class="btn small ghost" href="#map">🗺️ Skill map</a><a class="btn small ghost" href="#portfolio">🎓 Portfolio</a><button class="btn small ghost" id="ln-mix">🎲 Mixed practice</button><button class="btn small ghost" id="ln-wb">✏️ Whiteboard</button><button class="btn small ghost" id="ln-start">🎯 Starting point: ${esc(startName)}</button></div></div>
      ${T.map((t) => {
        const steps = STEPS.filter((st) => st.tier === t);
        const done = steps.filter(isDone).length;
        const before = steps[steps.length - 1].i < si;
        const locked = tierLocked(t);
        const left = steps.filter((x) => x.kind === "build" && !isDone(x)).map((x) => EB.costRange(x.p.cost));
        const cost = left.reduce((a, c) => [a[0] + c[0], a[1] + c[1]], [0, 0]);
        return `<details class="card tier${locked ? " locked" : ""}"${t.id === curTier ? " open" : ""}><summary>${locked ? "🔒" : t.icon} ${esc(t.name)} <small>${done}/${steps.length}</small></summary>
          <p class="hint">${locked ? `Opens when you pass the ${esc(T[T.indexOf(t) - 1].name.split(":")[0])} stage quiz.` : before ? "You said you already know this part. Dip in any time to check." : esc(t.blurb)}</p>
          ${cost[1] ? `<p class="hint">💷 Builds left in this stage: about £${cost[0]}–${cost[1]} · <a href="#learn/shop/${t.id}">🛒 Shopping list</a>${EB.get("gates", {})[t.id] ? ` · <a href="#learn/cert/${t.id}">🎓 Certificate</a>` : ""}</p>` : EB.get("gates", {})[t.id] ? `<p class="hint"><a href="#learn/cert/${t.id}">🎓 Your certificate</a></p>` : ""}
          <ol class="gsteps">${steps.map((st) => {
            const d = isDone(st), cur = nx && st === nx;
            const extra = st.kind === "lesson" ? `<small>${Math.min(NEED, prog()[st.l.id] || 0)}/${NEED}</small>` : `<small>${kindName(st)}</small>`;
            const sk = !d && skipped()[st.route], lk = !d && !cur && stepLocked(st);
            const inner = `<span class="st">${d ? "✅" : cur ? "👉" : sk ? "⏭" : lk ? "🔒" : "○"}</span><span class="k">${stepIcon(st)}</span><span class="t">${esc(st.title)}</span>${extra}`;
            return lk ? `<li><span class="gstep locked">${inner}</span></li>` : `<li><a class="gstep${d ? " done" : ""}${cur ? " cur" : ""}" href="#learn/${st.route}">${inner}</a></li>`;
          }).join("")}</ol></details>`;
      }).join("")}
      <p class="hint">Lessons need ${NEED} right answers. Simulator steps and builds are ticked when you've done them. The full guides open on the roadmap website.</p>`;
    $("#ln-mix").onclick = () => { location.hash = "learn/mix"; };
    $("#ln-wb").onclick = () => EB.Board.open();
    $("#ln-start").onclick = () => chooseStart(true);
    const cur = $(".gstep.cur", root);
    if (cur && location.hash === "#learn") cur.scrollIntoView({ block: "nearest" });
  }

  function chooseStart(changing) {
    root.innerHTML = `${changing ? `<a class="btn small ghost" href="#learn">← Guide</a>` : ""}<h1>🎯 Where are you starting?</h1>
      <p class="lead">Tell the app what you already know, and the guide starts there. You can change it any time, and earlier steps stay open if you want to check.</p>
      <div class="startpick">${START.map(([id, icon, name, sub]) => `<button class="tile" data-s="${id}"><span>${icon}</span><b>${esc(name)}</b><small>${esc(sub)}</small></button>`).join("")}
        <button class="tile" id="st-check"><span>🤔</span><b>Not sure? Take a quick check</b><small>A few questions that get harder. Stop when you don't know.</small></button></div>`;
    $$("[data-s]", root).forEach((b) => b.onclick = () => { EB.set("start", b.dataset.s); location.hash = "learn"; home(); });
    $("#st-check").onclick = placement;
  }

  // A short check: one question per tier, getting harder. The first miss sets the start.
  function placement() {
    const tiers = T.filter((t) => t.id !== "pro");
    let ti = 0, done = false;
    root.innerHTML = `<a class="btn small ghost" href="#learn">← Guide</a><h1>🤔 Quick check</h1>
      <p class="lead">Answer what you can. If you don't know, tap <b>Skip</b>: that's useful too. Use the ✏️ whiteboard if you need to work something out.</p>
      <p class="hint" id="pl-n"></p><div class="card qcard" id="pl-q"></div><div id="pl-out"></div>`;
    const label = () => { $("#pl-n").textContent = `Question ${ti + 1} of up to ${tiers.length} · ${tiers[ti].icon} ${tiers[ti].name}`; };
    function finish(i) {
      done = true;
      const t = tiers[Math.min(i, tiers.length - 1)];
      const nxt = $("#q-next"); if (nxt) nxt.hidden = true;
      $("#pl-out").innerHTML = `<div class="card done-card"><h3>${i === 0 ? "Start at the very beginning" : `Start at: ${t.icon} ${esc(t.name)}`}</h3>
        <p>${i === 0 ? "Perfect: everything is explained from scratch." : "You know the earlier parts. They stay open if you ever want to check."}</p>
        <button class="btn" id="pl-go">Start the guide →</button></div>`;
      $("#pl-go").onclick = () => { EB.set("start", t.id); location.hash = "learn"; home(); };
      $("#pl-out").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    label();
    card($("#pl-q"), () => { const l = M.pick(tiers[ti].lessons); return M.pick(l.gens)(); }, (ok) => {
      if (done) return;
      if (!ok) return finish(ti);
      ti++;
      if (ti >= tiers.length) return finish(ti);
      label();
    });
  }

  // Words of the ✅ check paragraph, used as "what it should do" for the photo check.
  const plain = (h) => h.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  function courseView(id, n) {
    const st = stepByKey[`c:${id}:${n}`];
    if (!st) return home();
    if (stepLocked(st)) return lockCard(st);
    const d = isDone(st);
    const predicted = !!(EB.get("predicted", {})[st.key]);
    const hasCheck = /class="check"/.test(st.st.html);
    const explained = !!(EB.get("explained", {})[st.key]);
    const hasWhy = /class="why"/.test(st.st.html);
    const checks = (st.st.html.match(/<p class="check">([\s\S]*?)<\/p>/g) || []).map((x) => plain(x).replace(/^✅\s*(Done when:\s*)?/, ""));
    root.innerHTML = `${crumbs(st)}
      <p class="hint">${st.course.icon} ${esc(st.course.name)} · ${esc(st.part.name)}</p><h1>${esc(st.st.t)}</h1>
      ${EB.safetyHtml(st.st.t + " " + plain(st.st.html))}
      <div class="card course-body${hasWhy && !d && !explained ? " lock-why" : ""}${hasCheck && !d && !predicted ? " lock-check" : ""}">${st.st.html}</div>
      <div class="row"><a class="btn ghost" href="${st.course.url}" data-ext>Open ${esc(st.course.name)} ↗</a><button class="btn small ghost" id="cs-wb">✏️ Whiteboard</button></div>
      ${EB.numbersHtml ? EB.numbersHtml(st.key) : ""}
      ${EB.stuckHtml(st)}
      ${EB.photoCheckHtml(checks.length ? checks : [st.st.t])}
      ${st.course.id === "wokwi" && EB.wiringHtml ? EB.wiringHtml() : ""}
      ${EB.notesHtml ? EB.notesHtml() : ""}
      <div class="card" id="cs-end"></div>
      <p class="hint">${esc(st.course.name)} runs in your browser and needs a computer or tablet. It's free.</p>
      ${stepBar(st)}`;
    wireBar(st);
    if (EB.wireNumbers) EB.wireNumbers(root, st.key);
    EB.gloss($(".course-body", root));
    EB.wirePhotoCheck(root, `Step: ${st.course.name}, ${st.st.t}. It should: ${checks.join(" ") || "work as described"}`);
    $("#cs-wb").onclick = () => EB.Board.open();
    const end = $("#cs-end");
    function finish(note) {
      end.innerHTML = (note || "") + `<p>When it works, tap <b>✅ Done it</b> at the bottom to go to the next step.</p>`;
    }
    function explainStage(note) {
      if (!(hasWhy && !explained)) return finish(note);
      explain(note);
    }
    if (d) end.innerHTML = `<p class="ok">✅ Done. Nice work.</p>`;
    else if (hasCheck && !predicted) {
      // Predict first: guess what will happen before you run it, then compare.
      end.innerHTML = `<h3>🔮 Predict first</h3><p>Before you press play: what do you think will happen? A guess is fine. Being wrong is how you learn the most.</p>
        <textarea id="cs-pred" rows="2" maxlength="400" placeholder="I think…"></textarea>
        <button class="btn" id="cs-ran" disabled>I've run it: show what should happen</button>`;
      const ta = $("#cs-pred"), go = $("#cs-ran");
      ta.oninput = () => { go.disabled = ta.value.trim().length < 5; };
      go.onclick = () => {
        $(".course-body", root).classList.remove("lock-check");
        const pr = EB.get("predicted", {}); pr[st.key] = ta.value.trim().slice(0, 400); EB.set("predicted", pr);
        EB.bump("predictions"); EB.addXP(5, "Predicted first");
        const c = $(".course-body .check", root); if (c) { c.classList.add("reveal"); c.scrollIntoView({ behavior: "smooth", block: "center" }); }
        explainStage(`<p class="hint">You predicted: “${esc(ta.value.trim())}”. Compare it with the ✅ result above. Surprised? That's the bit worth remembering.</p>`);
      };
    } else explainStage();
    function explain(prevNote) {
      // Explain it back: say why it works in your own words, then compare with the explanation.
      end.innerHTML = (prevNote || "") + `<h3>🧠 Explain it back</h3><p>Before you tick this step: in a sentence, <b>why</b> does it work (or why is it done this way)? Writing it down is what makes it stick.</p>
        <textarea id="cs-exp" rows="3" maxlength="600" placeholder="In my own words…"></textarea>
        <button class="btn" id="cs-cmp" disabled>Compare with the explanation</button>`;
      const ta = $("#cs-exp"), cmp = $("#cs-cmp");
      ta.oninput = () => { cmp.disabled = ta.value.trim().length < 15; };
      cmp.onclick = () => {
        $(".course-body", root).classList.remove("lock-why");
        const e = EB.get("explained", {}); e[st.key] = ta.value.trim().slice(0, 600); EB.set("explained", e);
        EB.bump("explained"); EB.addXP(5, "Explained it back");
        const why = $(".course-body .why", root); if (why) { why.classList.add("reveal"); why.scrollIntoView({ behavior: "smooth", block: "center" }); }
        finish(`<p class="hint">Your answer: “${esc(ta.value.trim())}”. Does the 🤔 explanation above match? If not, read it again: that's the bit to remember.</p>`);
      };
    }
  }

  function buildView(id) {
    const st = stepByKey["p:" + id];
    if (!st) return home();
    if (stepLocked(st)) return lockCard(st);
    const p = st.p, d = isDone(st);
    root.innerHTML = `${crumbs(st)}
      <p class="hint">${st.capstone ? "🏆 Put it all together: this build uses everything from this stage" : "🔧 Build it"}</p><h1>${esc(p.title)}</h1>
      <div class="card"><p>${esc(p.summary)}</p>
        ${p.skills ? `<p><b>You'll learn:</b> ${p.skills.map(esc).join(", ")}</p>` : ""}
        <p class="hint">${"●".repeat(p.level)}${"○".repeat(Math.max(0, 5 - p.level))} · ${esc(p.cost || "")} · ${esc(p.time || "")}</p>
        <div class="row">${EB.buildLink(p.id)}<a class="btn${EB.hasBuild(p.id) ? " ghost" : ""}" href="${EB.guideUrl(p.id)}" data-ext>${EB.hasBuild(p.id) ? "Hints-only guide ↗" : "Open the step-by-step build guide ↗"}</a></div>
        <p class="hint">${EB.hasBuild(p.id) ? "The step-by-step build starts with an online prototype you can do for free, then the real parts, wiring, code and assembly." : "Most builds can be prototyped online first; the guide shows which steps."}</p></div>
      ${EB.codeLinks ? EB.codeLinks(p.id) : ""}
      ${EB.safetyHtml(p.title + " " + p.summary + " " + (p.parts || []).join(" "))}
      ${EB.partsHtml(p.parts, p)}
      ${EB.stuckHtml(st)}
      ${EB.photoCheckHtml(["Match the build guide's wiring for the step you're on", "Have every + and − the right way round", "Share one ground between every board and power supply"])}
      ${EB.notesHtml ? EB.notesHtml() : ""}
      ${d ? `<div class="card"><p class="ok">✅ Built. +100 XP earned.</p><button class="btn small ghost" id="bd-undo">Untick</button></div>` : ""}
      ${stepBar(st)}`;
    wireBar(st);
    EB.gloss($(".card", root));
    EB.wirePhotoCheck(root, `Build: ${p.title}. ${p.summary} Parts: ${(p.parts || []).join("; ")}`);
    $$("[data-cat]", root).forEach((cb) => cb.onchange = () => { EB.setPart(cb.dataset.cat, cb.checked); buildView(id); });
    const b = $("#bd-done"); if (b) b.onclick = () => { EB.setBuilt(p.id, true); EB.renderBar(); buildView(id); };
    const u = $("#bd-undo"); if (u) u.onclick = () => { EB.setBuilt(p.id, false); buildView(id); };
  }

  // ---------- Question card ----------
  // The question card is shared with Sparkfall (call EB.ensure("learn") first).
  EB.qcard = card;
  EB.lessonById = (id) => byId[id];
  function card(el, getQ, onAnswer) {
    let q = null, answered = false;
    function next() {
      answered = false;
      // Fresh questions: skip any this learner has seen recently (same wording and numbers).
      const recent = EB.get("recentQ", []), key = (x) => String(x.q).replace(/<[^>]+>/g, "").slice(0, 160);
      try { for (let t = 0; t < 12; t++) { q = getQ(); if (!recent.includes(key(q))) break; } }
      catch (e) { q = { q: "Couldn't make that question. Tap Next.", a: 0, u: "", work: String(e) }; }
      EB.set("recentQ", [key(q), ...recent.filter((k) => k !== key(q))].slice(0, 60));
      const isMC = !!q.choices;
      el.innerHTML = `<div class="qtext">${q.q}</div>
        ${isMC ? `<div class="opts">${q.choices.map((c, i) => `<button class="btn ghost opt" data-i="${i}">${esc(c)}</button>`).join("")}</div>`
          : `<div class="row ans"><input id="q-in" inputmode="text" autocomplete="off" placeholder="Your answer: a number or a sum${q.noPrefix ? "" : " (4.7k, (9-2)/470)"}"><span class="unit">${esc(q.u || "")}</span><button class="btn" id="q-go">Check</button></div>`}
        <div class="row"><button class="btn small ghost" id="q-wb">✏️ Work it out</button><button class="btn small ghost" id="q-skip">Skip / show answer</button></div>
        <div id="q-fb"></div>`;
      if (isMC) $$(".opt", el).forEach((b) => b.onclick = () => mark(+b.dataset.i === q.a, b));
      else {
        const inp = $("#q-in", el);
        $("#q-go", el).onclick = () => check(inp.value);
        inp.onkeydown = (e) => { if (e.key === "Enter") check(inp.value); };
        setTimeout(() => inp.focus({ preventScroll: true }), 50);
      }
      $("#q-wb", el).onclick = () => EB.Board.open();
      $("#q-skip", el).onclick = () => { if (!answered) { answered = true; show(false, true); onAnswer(false, true); } };
    }
    function check(v) {
      if (answered) return;
      const got = M.answer(v, q.noPrefix);
      if (isNaN(got)) { $("#q-fb", el).innerHTML = `<p class="warn">Type a number or a sum, like 14.9, 4.7k or (9-2)/470.</p>`; return; }
      const ok = q.abs != null ? Math.abs(got - q.a) <= q.abs || M.close(got, q.a, q.tol) : M.close(got, q.a, q.tol);
      mark(ok);
    }
    function mark(ok, btn) {
      if (answered) return; answered = true;
      if (btn) btn.classList.add(ok ? "right" : "wrong");
      if (q.choices && !ok) $$(".opt", el)[q.a].classList.add("right");
      show(ok); onAnswer(ok);
    }
    function show(ok, skipped) {
      const ans = q.choices ? q.choices[q.a] : `${M.round(q.a, 4)} ${q.u || ""}`;
      $("#q-fb", el).innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔ Correct!" : skipped ? `The answer: <b>${esc(ans)}</b>` : `✘ Not quite. The answer is <b>${esc(ans)}</b>.`}</p>
        <div class="work"><b>Worked answer</b><div>${q.work || ""}</div></div>
        <button class="btn" id="q-next">Next question →</button>`;
      $("#q-next", el).onclick = next;
      $("#q-next", el).scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    next();
  }

  // "How do I…?" recipes that go with this lesson.
  function helpFor(id) {
    const hs = (EB.HOWTO || []).filter((h) => h.links.some(([, href]) => href === "#learn/" + id));
    return hs.length ? `<div class="row help">${hs.map((h) => `<a class="btn small ghost" href="#howto/${h.id}">🛟 How to: ${esc(h.title.toLowerCase())}</a>`).join("")}</div>` : "";
  }
  function lesson(id) {
    const l = byId[id];
    if (!l) return home();
    const p = prog();
    const st = stepByKey["l:" + id];
    if (stepLocked(st)) return lockCard(st);
    root.innerHTML = `${crumbs(st)}<h1>${esc(l.title)}</h1>
      ${EB.safetyHtml(l.title + " " + l.intro)}
      <div class="card intro">${l.intro}
        <div class="row">${l.ref ? `<button class="btn small ghost" id="ls-ref">📖 Formula reference</button>` : ""}${l.link ? `<a class="btn small ghost" href="${EB.guideUrl(l.link)}" data-ext>🔧 Build it: full guide</a>` : ""}</div></div>
      ${helpFor(id)}
      <div class="mastery"><span id="ls-dots"></span> <small id="ls-n"></small></div>
      <div class="card qcard" id="ls-q"></div>
      ${EB.stuckHtml(st, (EB.HOWTO || []).filter((h) => h.links.some(([, href]) => href === "#learn/" + id)))}
      ${EB.notesHtml ? EB.notesHtml() : ""}
      ${stepBar(st)}`;
    wireBar(st);
    if (l.ref) $("#ls-ref").onclick = () => EB.Board.open("ref", l.ref);
    const dots = () => { const k = prog()[id] || 0; $("#ls-dots").innerHTML = Array.from({ length: NEED }, (_, i) => `<i class="${i < k ? "on" : ""}"></i>`).join(""); $("#ls-n").textContent = k >= NEED ? "Mastered ✔ (keep practising for XP)" : `${k}/${NEED} to master`; };
    dots();
    EB.gloss($(".intro", root));
    const isDeg = l.tier.id.startsWith("deg") || l.tier.id === "pro";
    card($("#ls-q"), () => M.pick(l.gens)(), (ok, skipped) => {
      if (dueReviews().includes(id)) reviewed(id, ok && !skipped);
      if (!ok || skipped) { scheduleReview(id); return; }
      const pr = prog(); const before = pr[id] || 0; pr[id] = before + 1; EB.set("learn", pr);
      EB.addXP(isDeg ? 10 : 5, null, true); EB.renderBar();
      if (before + 1 === NEED) { EB.toast(`🎓 Step done: <b>${esc(l.title)}</b>`, "badge"); EB.addXP(50, "Lesson mastered"); syncStats(); refreshBar(st); }
      dots();
    });
    void p;
  }

  function mix() {
    const p = prog();
    const started = all.filter((l) => (p[l.id] || 0) > 0);
    let pool = started.length >= 3 ? started : all.slice(0, 13);
    let n = 0, right = 0;
    root.innerHTML = `<a class="btn small ghost" href="#learn">← Guide</a><h1>🎲 Mixed practice</h1>
      <p class="lead">10 questions from ${started.length >= 3 ? "lessons you've started" : "the first tiers"}. Different every time.</p>
      <div class="row seg"><button class="on" data-m="mine">${started.length >= 3 ? "My lessons" : "Starter"}</button><button data-m="all">Everything</button><button data-m="deg">Degree only</button></div>
      <p id="mx-n" class="hint"></p><div class="card qcard" id="mx-q"></div>`;
    const label = () => { $("#mx-n").textContent = `Question ${Math.min(n + 1, 10)} of 10 · ${right} right`; };
    $$(".seg button", root).forEach((b) => b.onclick = () => {
      $$(".seg button", root).forEach((x) => x.classList.toggle("on", x === b));
      pool = b.dataset.m === "all" ? all : b.dataset.m === "deg" ? all.filter((l) => l.tier.id.startsWith("deg") || l.tier.id === "pro") : (started.length >= 3 ? started : all.slice(0, 13));
      n = 0; right = 0; label(); start();
    });
    function start() {
      card($("#mx-q"), () => { const l = M.pick(pool); const q = M.pick(l.gens)(); q.q = `<p class="hint">${l.tier.icon} ${esc(l.title)}</p>` + q.q; return q; }, (ok) => {
        n++; if (ok) { right++; EB.addXP(5, null, true); EB.renderBar(); }
        label();
        if (n >= 10) {
          const fb = $("#q-fb");
          fb.insertAdjacentHTML("beforeend", `<div class="card done-card"><h3>${right}/10 ${right === 10 ? "🏆 Perfect!" : right >= 7 ? "👏 Great work" : "Keep going"}</h3><button class="btn" id="mx-again">Another 10</button></div>`);
          $("#q-next").hidden = true;
          if (right === 10) EB.bump("perfectMix");
          EB.addXP(right * 2, "Mixed practice");
          $("#mx-again").onclick = () => { n = 0; right = 0; label(); start(); };
        }
      });
    }
    label(); start();
  }

  // ---------- Boss fights ----------
  function bossView(tid) {
    const st = stepByKey["b:" + tid], B = EB.BOSSES[tid];
    if (!st || !B) return home();
    if (stepLocked(st)) return lockCard(st);
    const won = isDone(st);
    const win = () => { const b = EB.get("bosses", {}); if (!b[tid]) { b[tid] = today(); EB.set("bosses", b); EB.addXP(75, "Boss defeated"); EB.bump("bosses"); } };
    root.innerHTML = `${crumbs(st)}<p class="hint">👾 Boss fight · use only what you've learnt in this stage</p><h1>${B.icon} ${esc(B.title.replace(/^Boss: /, ""))}</h1>
      ${won ? `<div class="card"><p class="ok">🏆 Defeated on ${esc(EB.get("bosses", {})[tid])}.</p></div>` : ""}
      <div class="card boss" id="bs"></div>
      ${stepBar(st)}`;
    wireBar(st);
    const el = $("#bs");
    if (B.kind === "sandbox") {
      el.innerHTML = `<p>${esc(B.goal)}</p><p class="hint">The broken circuit opens in the sandbox. Fix it there; you'll come back here when you win.</p>
        <button class="btn" id="bs-go">⚔️ Start the boss fight</button>`;
      $("#bs-go").onclick = () => EB.startMission(Object.assign({}, B, { kind: "👾 Boss fight", back: "#learn/boss/" + tid, onWin: win }));
      return;
    }
    let lives = 3;
    const draw = (msg) => {
      el.innerHTML = `<p>${esc(B.story)}</p><h3>📟 Your measurements</h3><ul>${B.readings.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <p><b>What's the fault?</b> <span class="lives">${"❤️".repeat(lives)}${"🖤".repeat(3 - lives)}</span></p>
        <div class="opts">${B.options.map((o, i) => `<button class="btn ghost opt" data-i="${i}">${esc(o)}</button>`).join("")}</div><div id="bs-out">${msg || ""}</div>`;
      $$(".opt", el).forEach((b) => b.onclick = () => {
        if (+b.dataset.i === B.answer) {
          b.classList.add("right"); $$(".opt", el).forEach((x) => x.disabled = true);
          $("#bs-out").innerHTML = `<p class="ok">🏆 Boss defeated! ${esc(B.why)}</p>`; win(); refreshBar(st);
        } else {
          lives--; b.classList.add("wrong"); b.disabled = true;
          if (lives <= 0) { $$(".opt", el).forEach((x) => x.disabled = true); $$(".opt", el)[B.answer].classList.add("right"); $("#bs-out").innerHTML = `<p class="warn">Out of lives. ${esc(B.why)}</p><button class="btn small" id="bs-again">↺ Try again</button>`; $("#bs-again").onclick = () => { lives = 3; draw(); }; }
          else { $(".lives", el).textContent = "❤️".repeat(lives) + "🖤".repeat(3 - lives); $("#bs-out").innerHTML = `<p class="warn">Not that. Look at the measurements again: which one is odd?</p>`; }
        }
      });
    };
    draw();
  }

  // ---------- Stage quiz (mastery gate) ----------
  function gateView(tid) {
    const st = stepByKey["g:" + tid], t = T.find((x) => x.id === tid);
    if (!st || !t) return home();
    if (stepLocked(st)) return lockCard(st);
    const N = 8, PASS = 6;
    let n = 0, right = 0, curL = null;
    const missed = new Set();
    const passed = EB.get("gates", {})[tid];
    root.innerHTML = `${crumbs(st)}<h1>🎓 Stage quiz: ${esc(t.name)}</h1>
      <p class="lead">${N} mixed questions from this stage. Get ${PASS} right to pass${T[T.indexOf(t) + 1] ? ` and unlock <b>${esc(T[T.indexOf(t) + 1].name)}</b>` : " and finish the guide"}.</p>
      ${passed ? `<p class="ok">✔ Passed on ${esc(passed)}. <a href="#learn/cert/${tid}">See your certificate</a></p>` : ""}
      <p class="hint" id="gt-n"></p><div class="card qcard" id="gt-q"></div><div id="gt-out"></div>
      ${stepBar(st)}`;
    wireBar(st);
    const label = () => { $("#gt-n").textContent = `Question ${Math.min(n + 1, N)} of ${N} · ${right} right`; };
    label();
    card($("#gt-q"), () => { curL = M.pick(t.lessons); const q = M.pick(curL.gens)(); q.q = `<p class="hint">${esc(curL.title)}</p>` + q.q; return q; }, (ok) => {
      n++; if (ok) right++; else { missed.add(curL.id); scheduleReview(curL.id); }
      label();
      if (n < N) return;
      $("#q-next").hidden = true;
      if (right >= PASS) {
        const g = EB.get("gates", {}); const first = !g[tid]; g[tid] = g[tid] || today(); EB.set("gates", g);
        if (first) { EB.addXP(100, "Stage passed"); EB.bump("gates"); }
        $("#gt-out").innerHTML = `<div class="card done-card"><h3>🎉 Passed: ${right}/${N}</h3><p>${T[T.indexOf(t) + 1] ? `${esc(T[T.indexOf(t) + 1].name)} is unlocked.` : "You've finished every stage. Hero!"}</p>
          <div class="row"><a class="btn" href="#learn/cert/${tid}">🎓 Get your certificate</a></div></div>`;
        refreshBar(st);
      } else {
        $("#gt-out").innerHTML = `<div class="card done-card"><h3>${right}/${N}: not quite</h3><p>You need ${PASS}. Brush up on these, then try again (they'll also come back in your reviews):</p>
          <ul>${[...missed].map((id) => `<li><a href="#learn/${id}">${esc(byId[id].title)}</a></li>`).join("")}</ul><button class="btn" id="gt-again">↺ Try again</button></div>`;
        $("#gt-again").onclick = () => gateView(tid);
      }
    });
  }

  // ---------- A maths module as a guide step ----------
  // The whole module runs inside the step; finishing it unlocks Next.
  function mathsView(id) {
    const st = stepByKey["m:" + id];
    if (!st) return home();
    if (stepLocked(st)) return lockCard(st);
    root.innerHTML = `${crumbs(st)}<div id="gm"></div>${stepBar(st)}`;
    wireBar(st);
    EB.mathsRunner($("#gm", root), st.mod, { guide: true, onDone: () => { syncStats(); refreshBar(st); } });
  }

  // ---------- Spaced review session ----------
  function reviewView() {
    const due = dueReviews();
    root.innerHTML = `<a class="btn small ghost" href="#learn">← Guide</a><h1>🔁 Review</h1>
      <p class="lead">${due.length ? `${due.length} topic${due.length > 1 ? "s" : ""} you found tricky. Get one right and it comes back later, further apart each time, until it's stuck for good.` : "Nothing due. Topics you get wrong come back here a day later."}</p>
      <p class="hint" id="rv-n"></p><div class="card qcard" id="rv-q"${due.length ? "" : " hidden"}></div>`;
    if (!due.length) return;
    let i = 0, curId = null;
    const label = () => { $("#rv-n").textContent = `${Math.max(0, dueReviews().length)} still due`; };
    label();
    card($("#rv-q"), () => { const list = dueReviews(); curId = list.length ? list[i++ % list.length] : M.pick(due); const l = byId[curId]; const q = M.pick(l.gens)(); q.q = `<p class="hint">${l.tier.icon} ${esc(l.title)}</p>` + q.q; return q; }, (ok, skipped) => {
      reviewed(curId, ok && !skipped); if (ok) { EB.addXP(5, null, true); EB.bump("reviews"); EB.renderBar(); }
      label();
      if (!dueReviews().length) { $("#q-next").hidden = true; $("#rv-q").insertAdjacentHTML("beforeend", `<p class="ok">🎉 All reviewed for today.</p><a class="btn" href="#learn">Back to the guide</a>`); }
    });
  }

  // ---------- Certificates ----------
  function certView(tid) {
    const t = T.find((x) => x.id === tid), date = EB.get("gates", {})[tid];
    if (!t) return home();
    if (!date) { root.innerHTML = `<a class="btn small ghost" href="#learn">← Guide</a><h1>🎓 Certificate</h1><p>Pass the <a href="#learn/gate/${tid}">${esc(t.name)} stage quiz</a> to earn this one.</p>`; return; }
    root.innerHTML = `<a class="btn small ghost" href="#learn">← Guide</a><h1>🎓 Stage certificate</h1>
      <canvas id="ct-cv" class="cert" width="1200" height="840"></canvas>
      <div class="row"><button class="btn" id="ct-dl">⬇️ Download</button>${navigator.share ? `<button class="btn ghost" id="ct-sh">📤 Share</button>` : ""}<a class="btn ghost" href="#portfolio">Portfolio</a></div>`;
    const cv = $("#ct-cv");
    EB.drawCertificate(cv, { name: EB.profile().name, stage: t.name, icon: t.icon, n: T.indexOf(t) + 1, date, lessons: t.lessons.length });
    $("#ct-dl").onclick = () => { const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `sparkbench-certificate-${tid}.png`; document.body.appendChild(a); a.click(); a.remove(); };
    const sh = $("#ct-sh");
    if (sh) sh.onclick = () => cv.toBlob(async (b) => { try { const f = new File([b], `sparkbench-${tid}.png`, { type: "image/png" }); await navigator.share({ files: [f], title: "My Sparkbench certificate" }); } catch (e) { /* cancelled */ } });
  }

  // ---------- Shopping list for a stage ----------
  function shopView(tid) {
    const t = T.find((x) => x.id === tid); if (!t) return home();
    const builds = STEPS.filter((x) => x.tier === t && x.kind === "build" && !isDone(x));
    const need = new Map();
    builds.forEach((b) => (b.p.parts || []).forEach((line) => (EB.PART_CATS || []).filter((c) => c.re.test(line)).forEach((c) => { if (!need.has(c.id)) need.set(c.id, { c, for: new Set() }); need.get(c.id).for.add(b.p.title); })));
    const box = EB.partsBox();
    const rows = [...need.values()];
    const missing = rows.filter((x) => !box.has(x.c.id));
    const sum = missing.reduce((a, x) => { const p = EB.PRICES[x.c.id] || [0, 0]; return [a[0] + p[0], a[1] + p[1]]; }, [0, 0]);
    const est = builds.reduce((a, b) => { const c = EB.costRange(b.p.cost); return [a[0] + c[0], a[1] + c[1]]; }, [0, 0]);
    root.innerHTML = `<a class="btn small ghost" href="#learn">← Guide</a><h1>🛒 Shopping list: ${esc(t.name)}</h1>
      <p class="lead">One basket for the ${builds.length} build${builds.length === 1 ? "" : "s"} left in this stage, minus what's already in your parts box.</p>
      <div class="card"><p><b>Still to buy: about £${sum[0]}–${sum[1]}</b> · ${missing.length} kinds of part</p><p class="hint">The builds' own estimates add up to £${est[0]}–${est[1]}, as many parts are shared. Rough UK prices for planning: check before you buy.</p>
        ${builds.length ? `<div class="row"><button class="btn small" data-wish-proj="${builds.map((b) => b.p.id).join(",")}">🛒 Put these builds' parts on my wishlist</button><a class="btn small ghost" href="#wishlist">Open wishlist</a></div>` : ""}</div>
      <div class="card shop"><ul>${rows.map(({ c, for: f }) => { const p = EB.PRICES[c.id] || [0, 0]; const have = box.has(c.id);
        return `<li class="${have ? "have" : ""}"><label><input type="checkbox" data-cat="${c.id}"${have ? " checked" : ""}> ${c.icon} <b>${esc(c.name)}</b>${c.hint ? ` <small>${esc(c.hint)}</small>` : ""}</label><span class="price">${have ? "have it" : `£${p[0]}–${p[1]}`}</span><small class="for">For: ${[...f].map(esc).join(", ")}</small></li>`; }).join("")}</ul></div>`;
    $$("[data-cat]", root).forEach((cb) => cb.onchange = () => { EB.setPart(cb.dataset.cat, cb.checked); shopView(tid); });
  }

  function render() {
    const sub = location.hash.split("/")[1];
    const parts = location.hash.slice(1).split("/");
    if (!sub) home();
    else if (sub === "mix") mix();
    else if (sub === "start") chooseStart(true);
    else if (sub === "c") courseView(parts[2], +parts[3]);
    else if (sub === "p") buildView(parts[2]);
    else if (sub === "boss") bossView(parts[2]);
    else if (sub === "gate") gateView(parts[2]);
    else if (sub === "m") mathsView(parts[2]);
    else if (sub === "review") reviewView();
    else if (sub === "cert") certView(parts[2]);
    else if (sub === "shop") shopView(parts[2]);
    else lesson(sub);
    window.scrollTo(0, 0);
  }
  EB.onShow("learn", render);
  EB.learnTotal = all.length;
});
