// Shared "Online first / Real parts" switch, saved in this browser.
window.ModeSwitch = (function () {
  const KEY = "electronics-roadmap-mode";
  const get = () => localStorage.getItem(KEY) || "online";
  function apply() { document.body.classList.toggle("mode-online", get() === "online"); }
  function mount(el, onChange) {
    apply();
    if (!el) return;
    const draw = () => {
      el.innerHTML = `<div class="mode-switch" role="group" aria-label="How are you working?">
        <button data-m="online" aria-pressed="${get() === "online"}">💻 Online first</button>
        <button data-m="parts" aria-pressed="${get() === "parts"}">🔧 Real parts</button></div>`;
    };
    draw();
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-m]");
      if (!b) return;
      localStorage.setItem(KEY, b.dataset.m);
      apply(); draw();
      if (onChange) onChange();
    });
  }
  return { get, mount };
})();
