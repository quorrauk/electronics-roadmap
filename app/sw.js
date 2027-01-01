// Sparkbench service worker: offline copy of the app. Scope is app/ only.
const CACHE = "sparkbench-v63";
const FILES = ["./", "index.html", "app.css", "manifest.webmanifest", "js/core.js", "js/colours.js", "js/sim.js",
  "js/scanner.js", "js/sandbox.js", "js/clinic.js", "js/scope.js", "js/more.js", "js/learn-core.js", "js/learn-data.js", "js/ai.js", "js/helpers.js", "js/wishlist.js", "js/myparts.js", "js/book-data.js", "js/book.js", "js/learn.js", "js/tutorials.js", "js/howto.js", "js/missions.js", "js/workshop.js", "js/qol.js", "js/numbers.js", "js/sparkfall-data.js", "js/sparkfall-novel-data.js", "js/sfn-p1.js", "js/sfn-p2.js", "js/sfn-p3.js", "js/sfn-p4.js", "js/sfn-p5.js", "js/sfn-p6.js", "js/sfn-p7.js", "js/sfn-p8.js", "js/sfn-d1.js", "js/sfn-d2.js", "js/sfn-d3.js", "js/sfn-d4.js", "js/sfn-d5.js", "js/sfn-d6.js", "js/sfn-d7.js", "js/sfn-d8.js", "js/sfn-e1.js", "js/sfn-e2.js", "js/sfn-e3.js", "js/sfn-e4.js", "js/sfn-e5.js", "js/sfn-e6.js", "js/sfn-e7.js", "js/sfn-e8.js", "js/sfn-f1.js", "js/sfn-f3.js", "js/sfn-f4.js", "js/sfn-f5.js", "js/sfn-f7.js", "js/sfn-f8.js", "js/sfn-g1.js", "js/sfn-g2.js", "js/sfn-g3.js", "js/sfn-g4.js", "js/sfn-h1.js", "js/sfn-18.js", "js/sfn-voice.js", "js/sfn-listen.js", "js/sparkfall-novel.js", "js/sparkfall.js", "js/check.js", "js/eqb.js", "js/bb.js", "js/maths-data.js", "js/degree-data.js", "js/degree-kit.js", "js/degree-maths1.js", "js/degree-maths2.js", "js/degree-digital.js", "js/degree-devices.js", "js/degree-programming.js", "js/degree-project1.js", "js/degree-circuits.js", "js/degree-maths3.js", "js/degree-signals.js", "js/degree-systems.js", "js/degree-control.js", "js/degree-comms.js", "js/degree-fields.js", "js/degree-power.js", "js/degree-project2.js", "js/degree-analogue.js", "js/degree-dsp.js", "js/degree-bio.js", "js/degree-ml.js", "js/degree-embedded.js", "js/degree-instruments.js", "js/degree-design.js", "js/degree-pcb.js", "js/degree-client.js", "js/degree-sensors.js", "js/degree-robotics.js", "js/degree-chips.js", "js/degree-vision.js", "js/degree-radio.js", "js/degree-networks.js", "js/degree-portfolio.js", "js/degree-individual.js", "js/degree-extra-signals.js", "js/degree-extra-making.js", "js/degree-extra-embedded.js", "js/degree-extra-small.js", "js/maths.js", "js/degree.js", "js/board.js", "data/builds.js", "data/builds-18.js", "js/pcb-check.js", "js/design.js", "js/builds.js", "data/code-track.js", "js/code-core.js", "js/code-drills.js", "js/code.js",
  "icons/icon-192.png", "icons/icon-512.png", "data/roadmap.js", "js/boot.js", "js/settings.js", "js/sync-core.js", "js/sync.js", "js/profiles.js", "privacy.html", "vendor/anthropic-sdk.mjs"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("sparkbench-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first for same-site files (so updates arrive), falling back to the cache when offline.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
