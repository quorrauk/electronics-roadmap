// Builds app/data/roadmap.js from the website's data files.
// The app ships only plain data (no code from the site), and the adult lifestyle
// track is removed here, so it is never included in the app at all.
// Run: node tools/app/build-data.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ctx = { GUIDES: {}, ONLINE: {}, console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["data/projects.js", "data/degree-a.js", "data/degree-b.js", "data/learn-path.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
}

const isAdultGroup = (g) => /adult|lifestyle/i.test(g.title);
const adultIds = new Set(ctx.SIDE.filter(isAdultGroup).flatMap((g) => g.ids));
const keep = (p) => p.track !== "alt" && !adultIds.has(p.id);
const FIELDS = ["id", "track", "level", "title", "summary", "skills", "parts", "cost", "time"];
const pick = (p) => Object.fromEntries(FIELDS.filter((k) => p[k] != null).map((k) => [k, p[k]]));

const projects = ctx.PROJECTS.filter(keep).map(pick);
const ids = new Set(projects.map((p) => p.id));
const tracks = Object.fromEntries(Object.entries(ctx.TRACKS).filter(([k]) => k !== "alt").map(([k, t]) => [k, { name: t.name, icon: t.icon, blurb: t.blurb }]));
const data = {
  generated: new Date().toISOString().slice(0, 10),
  tracks,
  projects,
  path: ctx.PATH.map((stage) => stage.filter((id) => ids.has(id))),
  side: ctx.SIDE.filter((g) => !isAdultGroup(g)).map((g) => ({ title: g.title, blurb: g.blurb, ids: g.ids.filter((id) => ids.has(id)) })),
  degree: (ctx.DEGREE || []).map((g) => ({ title: g.title, blurb: g.blurb, ids: g.ids.filter((id) => ids.has(id)) })),
  learn: (ctx.LEARN_PATH || []).map((s) => {
    const milestone = ids.has(s.milestone) ? s.milestone : s.appMilestone;
    const keepId = (id) => ids.has(id) && id !== milestone;
    return {
      id: s.id,
      title: s.title,
      milestone,
      software: s.appSoftware || s.software,
      tool: s.appTool || s.tool || null,
      featured: null,
      required: (s.required || []).filter(keepId),
      practice: (s.practice || []).filter((id) => ids.has(id))
    };
  }).filter((s) => s.milestone && ids.has(s.milestone))
};

// Tool courses (Tinkercad, Wokwi): pull each part and step out of the generated pages,
// so the app's step-by-step guide can show them without going online.
const SITE = "https://quorrauk.github.io/electronics-roadmap/";
function course(file, id, name, icon, url) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const parts = [];
  const partRe = /<h2>([^<]+)<\/h2>(?:<p class="muted">[\s\S]*?<\/p>)?<ol class="sc-steps"[^>]*>([\s\S]*?)<\/ol>(?=\s*(?:<h2>|<\/section>|<section|<nav|$))/g;
  let m;
  while ((m = partRe.exec(html))) {
    const steps = [];
    const stepRe = /<li class="g-step" data-n="(\d+)">[\s\S]*?<strong>([\s\S]*?)<\/strong><\/label><div class="sc-body">([\s\S]*?)<\/div><\/li>(?=<li class="g-step"|$)/g;
    let s;
    while ((s = stepRe.exec(m[2]))) steps.push({ n: +s[1], t: s[2], html: clean(s[3]) });
    parts.push({ name: m[1].trim(), steps });
  }
  if (!parts.length || !parts.every((p) => p.steps.length)) { console.error(`Couldn't read the steps in ${file}`); process.exit(1); }
  return { id, name, icon, url, parts };
}
function clean(h) {
  // Check the real tags only: escaped code shown as text (like &lt;button onclick=...&gt;) is safe.
  const tags = (h.match(/<[^>]*>/g) || []).join(" ");
  if (/<script|\son\w+\s*=|javascript:/i.test(tags)) { console.error("Unsafe markup in a step"); process.exit(1); }
  return h
    .replace(/\s(target|rel)="[^"]*"/g, "")
    .replace(/href="degree\.html#([a-z]+\d)"/g, 'href="#degree/u/$1"')
    .replace(/href="(https:\/\/[^"]+)"/g, 'href="$1" data-ext')
    .replace(/href="(?!https:|#)([^"]+)"/g, (_, rel) => `href="${SITE}${rel}" data-ext`);
}
// Parts categories from Player HQ, so the app's parts box matches the website's.
{
  const hq = { console }; hq.window = hq; vm.createContext(hq);
  vm.runInContext(fs.readFileSync(path.join(root, "assets/hq-data.js"), "utf8"), hq, { filename: "assets/hq-data.js" });
  data.partCats = hq.PART_CATS.map(([id, icon, name, hint, re]) => [id, icon, name, hint, re.source, re.flags]);
  data.commonParts = hq.COMMON_PARTS; // the wishlist's common components
}
data.courses = [
  course("meter.html", "meter", "Multimeter", "📟", "https://www.tinkercad.com/circuits"),
  course("tinkercad.html", "tinkercad", "Tinkercad", "🖥️", "https://www.tinkercad.com/"),
  course("wokwi.html", "wokwi", "Wokwi", "🔌", "https://wokwi.com/"),
  course("falstad.html", "falstad", "Falstad", "〰", "https://www.falstad.com/circuit/circuitjs.html"),
  course("kicad.html", "kicad", "KiCad", "🟩", "https://www.kicad.org/"),
  course("fusion.html", "fusion", "Fusion", "🧊", "https://www.autodesk.com/products/fusion-360/personal")
];

// Exact step-by-step builds: every build-<id>.html page (plus the hand-made exact pages for kept projects),
// parsed into parts and steps so the app shows them in full, offline. Written to app/data/builds.js.
{
  const ex = { console, PROJECTS: ctx.PROJECTS }; ex.window = ex; vm.createContext(ex);
  vm.runInContext(fs.readFileSync(path.join(root, "data/exact-builds.js"), "utf8"), ex, { filename: "data/exact-builds.js" });
  const byId = Object.fromEntries(ctx.PROJECTS.map((p) => [p.id, p]));
  const builds = {}, builds18 = {};
  // The adult (18+) builds go to their own file, app/data/builds-18.js, which the app shows only when the
  // 18+ switch in Settings is on. They never go into roadmap.js or builds.js.
  const adultBuildIds = ctx.PROJECTS.filter((p) => p.track === "alt" || adultIds.has(p.id)).map((p) => p.id);
  for (const id of [...ids, ...adultBuildIds]) {
    const out = ids.has(id) ? builds : builds18;
    const p = byId[id], file = p.exact;
    if (!file || !fs.existsSync(path.join(root, file))) continue;
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const main = html.slice(html.indexOf('<main class="guide-main">'), html.indexOf('<nav class="g-nav">'));
    const lede = (html.match(/<p class="lede-left">([\s\S]*?)<\/p>/) || [])[1] || "";
    const howto = (main.match(/<section class="card howto">([\s\S]*?)<\/section>/) || [])[1] || "";
    const parts = [];
    const partRe = /<h2>([^<]+)<\/h2>(?:<p class="muted">[\s\S]*?<\/p>)?<ol class="sc-steps"[^>]*>([\s\S]*?)<\/ol>(?=\s*(?:<h2>|<section|<\/main>|$))/g;
    let m;
    while ((m = partRe.exec(main))) {
      const steps = [];
      const stepRe = /<li class="g-step" data-n="(\d+)">[\s\S]*?<strong>([\s\S]*?)<\/strong><\/label><div class="sc-body">([\s\S]*?)<\/div><\/li>(?=<li class="g-step"|$)/g;
      let st;
      while ((st = stepRe.exec(m[2]))) steps.push({ n: +st[1], t: st[2], html: clean(st[3]) });
      parts.push({ name: m[1].trim(), steps });
    }
    const n = parts.reduce((a, x) => a + x.steps.length, 0);
    if (!parts.length || n !== (html.match(/data-step="/g) || []).length) { console.error(`Couldn't read every step in ${file} (got ${n})`); process.exit(1); }
    const moreAt = main.search(/<h2>💡/);
    out[id] = { title: p.title, url: SITE + file, lede: clean(lede), howto: clean(howto), parts, more: moreAt >= 0 ? clean(main.slice(moreAt)) : "" };
  }
  const btext = JSON.stringify(builds);
  const bannedB = /\b(bdsm|swinger|safeword|kink|fetish|adult lifestyle)\b/i;
  if (bannedB.test(btext)) { console.error("Adult content found in build data:", btext.match(bannedB)[0]); process.exit(1); }
  const bout = `// Generated by tools/app/build-data.mjs from the website's exact build pages. Do not edit by hand.\nwindow.BUILDS = ${btext};\n`;
  fs.writeFileSync(path.join(root, "app/data/builds.js"), bout);
  console.log(`app/data/builds.js: ${Object.keys(builds).length} exact builds (${(bout.length / 1024).toFixed(0)} KB)`);
  const b18 = `// Generated by tools/app/build-data.mjs. 18+ builds: shown only when the 18+ switch in Settings is on. Do not edit by hand.\nwindow.BUILDS18 = ${JSON.stringify(builds18)};\n`;
  fs.writeFileSync(path.join(root, "app/data/builds-18.js"), b18);
  console.log(`app/data/builds-18.js: ${Object.keys(builds18).length} 18+ builds (${(b18.length / 1024).toFixed(0)} KB)`);
}

// The coding track (Code the chips): data/code-track.js is made by tools/exact/codetrack.py, which also copies its renderer
// to app/js/code-core.js. Copy the data as-is, after the same adult-content check.
{
  const ct = fs.readFileSync(path.join(root, "data/code-track.js"), "utf8");
  const bannedC = /\b(bdsm|swinger|safeword|kink|fetish|adult lifestyle)\b/i;
  if (bannedC.test(ct)) { console.error("Adult content found in the coding track:", ct.match(bannedC)[0]); process.exit(1); }
  fs.writeFileSync(path.join(root, "app/data/code-track.js"), ct);
  console.log(`app/data/code-track.js copied (${(ct.length / 1024).toFixed(0)} KB)`);
}

// The PCB design reviewer is shared with the website: assets/pcb-check.js is the one to edit.
fs.copyFileSync(path.join(root, "assets/pcb-check.js"), path.join(root, "app/js/pcb-check.js"));

// Safety net: fail the build if anything adult slipped through.
const text = JSON.stringify(data);
const banned = /\b(bdsm|swinger|safeword|kink|fetish|adult lifestyle)\b/i;
if (banned.test(text)) { console.error("Adult content found in app data:", text.match(banned)[0]); process.exit(1); }

const out = `// Generated by tools/app/build-data.mjs from the website's data. Do not edit by hand.\nwindow.ROADMAP = ${JSON.stringify(data)};\n`;
fs.mkdirSync(path.join(root, "app/data"), { recursive: true });
fs.writeFileSync(path.join(root, "app/data/roadmap.js"), out);
console.log(`app/data/roadmap.js: ${projects.length} projects, ${data.courses.map((c) => c.name + ' ' + c.parts.map((p) => p.steps.length).join('+')).join(', ')} course steps, ${data.side.length} side groups, ${data.degree.length} degree tracks (${(out.length / 1024).toFixed(0)} KB)`);
