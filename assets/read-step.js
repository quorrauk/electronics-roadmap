// Shows one lesson step to read through, with its question, equation builder or diagram live.
// Used by maths.html and degree.html. The guided version, with progress, is in the app (app/js/maths.js).
(function () {
  const { $, esc } = EB;
  EB.READ_STEPS = ["card", "worked", "build", "rearrange", "diagram", "truth", "bits", "cpu"];
  EB.readStep = function (el, st) {
    if (st.t === "card") {
      el.innerHTML = `<div class="card mcard">${st.title ? `<h3>${esc(st.title)}</h3>` : ""}${st.html}${st.diagram ? `<div class="m-diag"></div>` : ""}${st.how ? `<details class="how"><summary>🔎 How would you know?</summary><p>${esc(st.how)}</p></details>` : ""}${st.q ? `<div class="m-q"></div>` : ""}</div>`;
      if (st.diagram) EB.BB.mount($(".m-diag", el), st.diagram);
      if (st.q) EB.mathsQuestion($(".m-q", el), Object.assign({}, st.q), "learn", () => {});
    } else if (st.t === "worked") el.innerHTML = `<div class="card"><h3>${esc(st.title)}</h3><ol class="worked">${st.lines.map(([l, src], i) => `<li${i ? "" : ' class="given"'}>${l}${src ? ` <span class="src">${esc(src)}</span>` : ""}</li>`).join("")}</ol></div>`;
    else if (st.t === "build") { el.innerHTML = `<div class="card"><h3>${esc(st.title)}</h3><div class="m-eq"></div></div>`; EB.EQ.mount($(".m-eq", el), st.spec); }
    else if (st.t === "rearrange") { el.innerHTML = `<div class="card"><h3>${esc(st.title)}</h3><div class="m-eq"></div></div>`; EB.EQ.rearrange($(".m-eq", el), st.spec); }
    else if (st.t === "diagram") { el.innerHTML = `<div class="card"><div class="m-diag"></div></div>`; EB.BB.mount($(".m-diag", el), st.id); }
    else if (EB.mathsLogicStep[st.t]) EB.mathsLogicStep[st.t](el, st, (t) => (t ? `<h3>${esc(t)}</h3>` : ""), () => {});
  };
})();
