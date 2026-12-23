// Sync core: joins up progress from several devices without losing any of it.
// No network and no screens here (see sync.js), so tests/sync.test.mjs can check it alone.
//
// Saved data is split into small pieces ("paths"), and each piece remembers when and where
// it last changed, so two devices can both change things while apart:
//  - counters (XP, right answers) keep one running total per device, and the totals add up
//  - "best" scores keep the higher one
//  - everything else keeps the latest change
// Merging gives the same answer in any order and any number of times.
window.EBSync = (function () {
  const SEP = "\u001f";
  // Things that belong to one device: how it looks (and the 18+ switch), its voices, reminders and update checks.
  const SKIP = new Set(["prefs", "lastBackup", "updateChecked", "updateInfo", "benchReturn", "castVoices"]);
  const SETS = [/^(built|parts|encyc|days)$/, /^stats\/(cards|tiersDone)$/, /^buildticks\/[^/]+$/];
  const KEYED = [[/^bookmarks$/, (x) => x.hash], [/^wishlist$/, (x) => x.k], [/^myparts$/, (x) => x.id], [/^mjournal$/, (x) => [x.at, x.q, x.given].join("|")]];
  const NEWEST_FIRST = /^(bookmarks|mjournal)$/;
  // Records whose parts only make sense together.
  const WHOLE = [/^(resume|listen|codeDrill|recentQ|start|circuit|board)$/, /^(review|codeSR|hunt)\/[^/]+$/];
  const COUNTERS = [/^xp$/, /^(xplog|learn|mweak)\/[^/]+$/, /^sf\/salvage$/, /^stats\/(?!best|learnMastered$|degMastered$|built$)[^/]+$/];
  const BEST = [/^stats\/(best\w*|learnMastered|degMastered|built)$/, /^mdrill\/[^/]+$/, /^degexam\/[^/]+\/best$/];
  const any = (list, s) => list.some((re) => re.test(s));
  const js = JSON.stringify;
  const plain = (v) => v && typeof v === "object" && !Array.isArray(v);

  // The part of a path after the profile, in the form the rules above use.
  const ruleOf = (segs) => segs.slice(2).join("/");
  const isCounter = (path) => path.startsWith("p" + SEP) && any(COUNTERS, ruleOf(path.split(SEP)));
  const isBest = (path) => path.startsWith("p" + SEP) && any(BEST, ruleOf(path.split(SEP)));
  const keyedBy = (rule) => { const k = KEYED.find(([re]) => re.test(rule)); return k && k[1]; };

  // profiles: [{id,name,avatar}], data: { "<profile>.<key>": JSON text } → Map(path → value)
  function flatten(profiles, data) {
    const out = new Map();
    for (const p of profiles) out.set(["profiles", p.id].join(SEP), { name: p.name, avatar: p.avatar });
    const walk = (segs, v) => {
      const path = segs.join(SEP), rule = ruleOf(segs);
      if (v === undefined || v === null) { if (v === null) out.set(path, null); return; }
      if (any(WHOLE, rule) || typeof v !== "object") { out.set(path, v); return; }
      if (Array.isArray(v)) {
        const key = keyedBy(rule);
        if (!v.length || (!key && !any(SETS, rule))) { out.set(path, v); return; }
        for (const x of v) out.set(path + SEP + (key ? "#" + key(x) : "=" + js(x)), key ? x : 1);
        return;
      }
      const ks = Object.keys(v);
      if (!ks.length) { out.set(path, v); return; }
      for (const k of ks) walk(segs.concat(k), v[k]);
    };
    for (const [k, text] of Object.entries(data)) {
      const i = k.indexOf("."), id = k.slice(0, i), key = k.slice(i + 1);
      if (i < 1 || SKIP.has(key)) continue;
      let v; try { v = JSON.parse(text); } catch (e) { continue; }
      walk(["p", id, key], v);
    }
    return out;
  }

  const newDoc = () => ({ v: 1, L: {}, C: {} });
  const later = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : js(a[2] === undefined ? null : a[2]) > js(b[2] === undefined ? null : b[2]);
  const live = (l) => !!l && l.length > 2;
  function total(c) {
    if (!c) return undefined;
    let sum = 0, n = 0;
    for (const [t, v] of Object.values(c.c)) if (!c.d || t > c.d[0]) { sum += v; n++; }
    return n ? sum : undefined;
  }
  function lastTime(doc) {
    let t = 0;
    for (const l of Object.values(doc.L)) if (l[0] > t) t = l[0];
    for (const c of Object.values(doc.C)) { if (c.d && c.d[0] > t) t = c.d[0]; for (const x of Object.values(c.c)) if (x[0] > t) t = x[0]; }
    return t;
  }
  function addTo(doc, path, dev, delta, now) {
    const c = doc.C[path] || (doc.C[path] = { c: {} });
    const own = c.c[dev], alive = own && (!c.d || own[0] > c.d[0]);
    c.c[dev] = [now, (alive ? own[1] : 0) + delta];
  }

  // Record what changed on this device since the last time (shadow: Map(path → value) as it was then).
  // Returns how many pieces changed.
  function record(doc, shadow, flat, dev, clock) {
    const now = Math.max(clock, lastTime(doc) + 1);
    let n = 0;
    for (const [path, v] of flat) {
      const had = shadow.has(path), was = shadow.get(path);
      if (isCounter(path) && typeof v === "number") {
        const d = v - (had && typeof was === "number" ? was : 0);
        if (d || !had) { addTo(doc, path, dev, d, now); n++; }
      } else if (!had || js(was) !== js(v)) { doc.L[path] = [now, dev, v]; n++; }
    }
    for (const path of shadow.keys()) {
      if (flat.has(path)) continue;
      if (doc.C[path]) doc.C[path].d = [now, dev]; else doc.L[path] = [now, dev];
      n++;
    }
    return n;
  }

  // First time on a device that already has progress of its own: keep everything from both.
  // Where both have the same piece, counters and scores keep the higher one, so progress that
  // was copied across earlier with a transfer code isn't counted twice.
  function join(remote, flat, dev, clock) {
    const doc = JSON.parse(js(remote)), now = Math.max(clock, lastTime(doc) + 1);
    for (const [path, v] of flat) {
      if (isCounter(path) && typeof v === "number") {
        const T = total(doc.C[path]), d = v - (T || 0);
        if (T === undefined || d > 0) addTo(doc, path, dev, d, now);
        continue;
      }
      const r = doc.L[path];
      let take = !live(r);
      let val = v;
      if (!take && js(r[2]) !== js(v)) {
        if (typeof v === "number" && typeof r[2] === "number") take = v > r[2];
        else if (v === true && !r[2]) take = true;
        else if (typeof v === "string" && /^notes\/.*\/text$/.test(ruleOf(path.split(SEP)))) {
          if (!r[2].includes(v)) { take = true; val = v.includes(r[2]) ? v : r[2] + "\n\n" + v; }
        }
      }
      if (take) doc.L[path] = [now, dev, val];
    }
    return doc;
  }

  // "Reset all" for one profile. A marker (a counter that only ever holds a deletion, so older versions
  // pass it along untouched) says when. Everything in the profile except the keys in `keep` is marked deleted.
  const MARK = "reset" + SEP;
  const resetOf = (doc, id) => { const c = doc.C[MARK + id]; return c && c.d; };
  function reset(doc, id, keep, dev, clock) {
    const now = Math.max(clock, lastTime(doc) + 1), mine = (path) => { const s = path.split(SEP); return s[0] === "p" && s[1] === id && !keep.has(s[2]); };
    for (const path of Object.keys(doc.L)) if (mine(path)) doc.L[path] = [now, dev];
    for (const path of Object.keys(doc.C)) if (mine(path)) doc.C[path] = { c: {}, d: [now, dev] };
    doc.C[MARK + id] = { c: {}, d: [now, dev] };
  }
  // Profiles that `b` has reset since `a` last heard: a's progress in them is out of date.
  const newResets = (a, b) => Object.keys(b.C).filter((k) => k.startsWith(MARK) && b.C[k].d).map((k) => k.slice(MARK.length))
    .filter((id) => { const x = resetOf(a, id), y = resetOf(b, id); return !x || later(y, x) && !(x[0] === y[0] && x[1] === y[1]); });
  const without = (doc, ids) => {
    if (!ids.length) return doc;
    const ok = ([path]) => { const s = path.split(SEP); return s[0] !== "p" || !ids.includes(s[1]); };
    return { v: 1, L: Object.fromEntries(Object.entries(doc.L).filter(ok)), C: Object.fromEntries(Object.entries(doc.C).filter(ok)) };
  };

  function merge(a, b) {
    [a, b] = [without(a, newResets(a, b)), without(b, newResets(b, a))];
    const out = newDoc();
    for (const path of new Set([...Object.keys(a.L), ...Object.keys(b.L)])) {
      const x = a.L[path], y = b.L[path];
      if (!x || !y) { out.L[path] = x || y; continue; }
      if (live(x) && live(y) && typeof x[2] === "number" && typeof y[2] === "number" && x[2] !== y[2] && isBest(path)) out.L[path] = x[2] > y[2] ? x : y;
      else out.L[path] = later(x, y) ? x : y;
    }
    for (const path of new Set([...Object.keys(a.C), ...Object.keys(b.C)])) {
      const x = a.C[path], y = b.C[path];
      if (!x || !y) { out.C[path] = x || y; continue; }
      const c = {};
      for (const d of new Set([...Object.keys(x.c), ...Object.keys(y.c)])) { const p = x.c[d], q = y.c[d]; c[d] = !p ? q : !q ? p : p[0] !== q[0] ? (p[0] > q[0] ? p : q) : p[1] >= q[1] ? p : q; }
      const d = !x.d ? y.d : !y.d ? x.d : later(x.d, y.d) ? x.d : y.d;
      out.C[path] = d ? { c, d } : { c };
    }
    return out;
  }

  // The values the document holds now: Map(path → value), the same shape flatten() gives.
  function values(doc) {
    const out = new Map();
    for (const [path, l] of Object.entries(doc.L)) if (live(l)) out.set(path, l[2]);
    for (const [path, c] of Object.entries(doc.C)) { const t = total(c); if (t !== undefined) out.set(path, t); }
    // An "empty" marker loses to anything inside it (two devices can disagree while apart).
    for (const path of [...out.keys()]) { const segs = path.split(SEP); for (let i = 2; i < segs.length; i++) { const up = segs.slice(0, i).join(SEP); if (out.has(up)) out.delete(up); } }
    // Data without its profile (deleted on another device) stays out.
    for (const path of [...out.keys()]) { const s = path.split(SEP); if (s[0] === "p" && !out.has("profiles" + SEP + s[1])) out.delete(path); }
    return out;
  }

  const put = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, enumerable: true, configurable: true });
  const okId = (s) => /^[\w-]{1,40}$/.test(s), okKey = (s) => /^[a-zA-Z][\w-]{0,40}$/.test(s);
  // Turn values back into saved data. `have` is the data on this device now, to keep lists in their order.
  function build(vals, have) {
    const profiles = [], trees = {};
    for (const [path, v] of vals) {
      const segs = path.split(SEP);
      if (segs[0] === "profiles" && okId(segs[1]) && plain(v)) { profiles.push({ id: segs[1], name: String(v.name || "Learner").slice(0, 24), avatar: String(v.avatar || "🙂").slice(0, 8) }); continue; }
      if (segs[0] !== "p" || !okId(segs[1]) || !okKey(segs[2]) || SKIP.has(segs[2])) continue;
      const k = segs[1] + "." + segs[2];
      let node = trees[k] || (trees[k] = { kids: null, v: undefined, rule: segs[2] });
      for (const s of segs.slice(3)) { if (!node.kids) node.kids = new Map(); if (!node.kids.has(s)) node.kids.set(s, { kids: null, v: undefined, rule: node.rule + "/" + s }); node = node.kids.get(s); }
      node.v = v;
    }
    const make = (node, old) => {
      if (!node.kids) return node.v;
      const key = keyedBy(node.rule);
      if (key || any(SETS, node.rule)) {
        const items = new Map([...node.kids].map(([s, n]) => [s, key ? n.v : JSON.parse(s.slice(1))]));
        const out = [];
        for (const x of Array.isArray(old) ? old : []) { const s = key ? "#" + key(x) : "=" + js(x); if (items.has(s)) { out.push(items.get(s)); items.delete(s); } }
        const more = [...items.values()];
        if (node.rule === "days") return out.concat(more).sort();
        return NEWEST_FIRST.test(node.rule) ? more.concat(out) : out.concat(more);
      }
      const o = {};
      for (const [s, n] of node.kids) put(o, s, make(n, plain(old) ? old[s] : undefined));
      return o;
    };
    const data = {};
    for (const [k, node] of Object.entries(trees)) { let old; try { old = JSON.parse(have[k]); } catch (e) { /* new here */ } data[k] = js(make(node, old)); }
    return { profiles, data };
  }

  const same = (a, b) => { if (a.size !== b.size) return false; for (const [k, v] of a) if (!b.has(k) || js(b.get(k)) !== js(v)) return false; return true; };
  const valid = (d) => !!(d && d.v === 1 && plain(d.L) && plain(d.C) && Object.values(d.L).every((l) => Array.isArray(l) && l.length >= 2 && Number.isFinite(l[0])) && Object.values(d.C).every((c) => c && plain(c.c) && Object.values(c.c).every((x) => Array.isArray(x) && Number.isFinite(x[0]) && Number.isFinite(x[1]))));

  // ---------- Sync code and encryption ----------
  // The sync code never leaves your devices. Everything sent to GitHub or over Wi-Fi is locked with it.
  const ALPHA = "ABCDEFGHJKMNPQRSTVWXYZ23456789";
  function newCode() {
    let s = "";
    while (s.length < 16) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 240 && s.length < 16) s += ALPHA[b % 30];
    return s;
  }
  const cleanCode = (s) => { const c = String(s).toUpperCase().replace(/[\s-]+/g, ""); return c.length === 16 && [...c].every((x) => ALPHA.includes(x)) ? c : null; };
  const showCode = (c) => c.replace(/(.{4})(?=.)/g, "$1-");
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  const utf8 = (s) => new TextEncoder().encode(s);
  const toB64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function keysFor(code) {
    const base = await crypto.subtle.importKey("raw", utf8(code), "PBKDF2", false, ["deriveBits"]);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: utf8("sparkbench-sync-v1"), iterations: 200000 }, base, 512));
    return { key: await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]), tag: hex(bits.slice(32, 48)) };
  }
  const pipe = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
  async function seal(keys, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, keys.key, await pipe(utf8(js(obj)), new CompressionStream("gzip"))));
    const all = new Uint8Array(12 + body.length); all.set(iv); all.set(body, 12);
    return toB64(all);
  }
  async function open(keys, text) {
    const u = fromB64(text);
    const body = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, keys.key, u.slice(12)));
    return JSON.parse(new TextDecoder().decode(await pipe(body, new DecompressionStream("gzip"))));
  }
  const sorted = (v) => Array.isArray(v) ? v.map(sorted) : plain(v) ? Object.keys(v).sort().map((k) => [k, sorted(v[k])]) : v;
  const digest = async (doc) => hex(await crypto.subtle.digest("SHA-256", utf8(js(sorted(doc)))));

  return { SEP, SKIP, flatten, newDoc, record, join, merge, reset, newResets, values, build, same, valid, newCode, cleanCode, showCode, keysFor, seal, open, digest };
})();
