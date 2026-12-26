// Helpers shared by the degree modules from Year 2 on. Use: const { calc, plain, ... } = EB.DEGREE.kit;
(function () {
  const M = EB.M, G = EB.DEGREE;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const kit = {
    M, G, r3: (x) => M.round(x, 3), eng: (x, u) => M.eng(x, u), PI: Math.PI,
    sum: "🧮 worked out", part: "🏷️ on the part", meas: "📏 measured", sheet: "📄 datasheet", mine: "🎯 your choice",
    calc: (q, a, unit, working, more) => Object.assign({ kind: "calc", q, a, unit, tol: 0.02, working }, more || {}),
    plain: (q, a, unit, working, more) => Object.assign({ kind: "plain", q, a, unit, tol: 0.02, working }, more || {}),
    whole: (q, a, working) => ({ kind: "plain", q, a, unit: "", exact: true, working }),
    choice: (q, options, answer, why) => ({ kind: "choice", q, options, answer, why }),
    // One question picked from a list of [question, options, answer, why].
    oneOf: (list) => { const [q, options, answer, why] = M.pick(list); return { kind: "choice", q, options, answer, why }; },
    card: (title, html, q) => ({ t: "card", title, html, q }),
    worked: (title, lines) => ({ t: "worked", title: `Worked example: ${title}`, lines }),
    ask: (q) => ({ t: "ask", q }),
    lab: (id, title, html) => ({ t: "card", title: `Lab: ${title}`, html: `${html}<p><a class="btn" href="${G.buildHref(id)}">🛠️ Open the step-by-step build</a></p><p class="hint">Make your prediction before you build. Come back here with your reading.</p>` }),
    reading: (id, ask, unit, min, max) => ({ t: "measure", id, ask, unit, min, max }),
    compare: (id, label, value, unit, explain) => ({ t: "compare", label, pred: () => value, meas: (v) => v[id], unit, explain }),
    practice: { t: "practice", title: "Problem sheet" },
    hide: (title, html) => `<details class="sc-why"><summary>${title}</summary>${html}</details>`,
    table: (rows) => `<div style="overflow-x:auto"><table class="mini">${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`,
    c: (s) => `<code>${esc(s)}</code>`,
    code: (s) => `<pre class="sb-mono" style="overflow-x:auto;white-space:pre">${esc(s)}</pre>`
  };
  G.kit = kit;
})();
