// Sparkfall, the novel: who says each line. Splits a paragraph into narration and
// speech, and works out the speaker from the words around each quote ("said Mags",
// a pronoun, an action beside the line, or whose turn it is to talk). Lines the rules
// get wrong are listed in FIX. No page access here, so the tests can run it.
EB.SFV = (function () {
  // Everyone with a voice of their own. g: f, m or n (a machine). names: how the prose calls them.
  // pitch and rate shape the device voice; turn is which of the matching voices they get.
  const CAST = {
    narr: { label: "Narrator", g: "f", names: [], pitch: 1, rate: 1, turn: 0 },
    juno: { label: "Juno", g: "f", names: ["Juno"], pitch: 1.12, rate: 1.04, turn: 1 },
    ohmi: { label: "OHMI", g: "n", names: ["OHMI", "Ohm"], pitch: 1.3, rate: 0.98, turn: 3 },
    mags: { label: "Mags", g: "f", names: ["Mags Achterberg", "Mags"], pitch: 0.78, rate: 0.92, turn: 2 },
    lodestar: { label: "Orrin (Lodestar)", g: "m", names: ["Orrin Hale", "Orrin", "Lodestar"], pitch: 0.85, rate: 0.94, turn: 0 },
    rook: { label: "Rook", g: "m", names: ["Rook Calloway", "Rook"], pitch: 1.1, rate: 1.08, turn: 1 },
    atlas: { label: "Atlas", g: "m", names: ["Atlas", "Dr Kell", "Ambrose", "Kell"], pitch: 0.65, rate: 0.9, turn: 2 },
    kestrel: { label: "Kestrel", g: "m", names: ["Kestrel", "Dax"], pitch: 1.25, rate: 1.1, turn: 2 },
    spectra: { label: "Spectra", g: "f", names: ["Spectra", "Mira"], pitch: 0.95, rate: 0.92, turn: 3 },
    anvil: { label: "Anvil", g: "f", names: ["Anvil", "Bea"], pitch: 0.7, rate: 1.02, turn: 1 },
    vesper: { label: "Vesper", g: "f", names: ["Vesper"], pitch: 0.88, rate: 0.88, turn: 0 },
    relay: { label: "Relay", g: "f", names: ["Relay", "Tilly"], pitch: 1.4, rate: 1.12, turn: 2 },
    wren: { label: "Wren", g: "f", names: ["Wren Osei", "Wren", "Patch"], pitch: 1.02, rate: 0.95, turn: 2 },
    brandt: { label: "Sergeant Brandt", g: "f", names: ["Sergeant Brandt", "Brandt", "Ilse"], pitch: 0.82, rate: 0.98, turn: 3 },
    null: { label: "Null", g: "m", names: ["Null", "Elias Crane", "Crane", "Elias"], pitch: 0.9, rate: 0.86, turn: 3 },
    latch: { label: "Latch", g: "n", names: ["Latch"], pitch: 0.5, rate: 0.95, turn: 4 },
    vik: { label: "Vik", g: "m", names: ["Vik Sorensen", "Vik"], pitch: 1.05, rate: 0.95, turn: 0 },
    thistle: { label: "Thistle", g: "m", names: ["Thistle", "Jory Pell", "Jory"], pitch: 0.92, rate: 0.96, turn: 2 },
    // Smaller parts share four voices.
    woman: { label: "Other women", g: "f", names: [], pitch: 0.92, rate: 0.98, turn: 3 },
    man: { label: "Other men", g: "m", names: [], pitch: 0.95, rate: 0.98, turn: 1 },
    girl: { label: "Girls", g: "f", names: [], pitch: 1.5, rate: 1.05, turn: 1 },
    boy: { label: "Boys", g: "m", names: [], pitch: 1.5, rate: 1.05, turn: 2 }
  };
  // Smaller named parts, and the voice each one shares.
  const PARTS = {
    "Mrs Okonjo": "woman", "Mother Lune": "woman", "Mrs Halloran": "woman", "Mrs Pereira": "woman", Hana: "woman", Brownout: "woman", Varga: "woman", Nell: "woman", Bramble: "woman", Imogen: "woman",
    Dez: "man", Sami: "man", Flux: "man", Callum: "man", Tiago: "boy", "Mr Demir": "man", "Sol Abiodun": "man", Sol: "man",
    Lark: "girl", Piotr: "boy", Felix: "boy"
  };
  const NAMES = [];
  for (const [id, c] of Object.entries(CAST)) for (const n of c.names) NAMES.push([n, id]);
  for (const [n, id] of Object.entries(PARTS)) NAMES.push([n, id]);
  NAMES.sort((a, b) => b[0].length - a[0].length);
  const NAME = NAMES.map((x) => x[0]).join("|"), ID = Object.fromEntries(NAMES);
  const genderOf = (id) => (CAST[id] || {}).g;

  const VERB = "said|says|asked|told|called|whispered|shouted|muttered|murmured|panted|breathed|agreed|repeated|added|answered|replied|read|snapped|went on|began|finished|announced|cried|yelled|sighed|laughed|offered|explained|admitted|warned|ordered|hissed|growled|roared|screamed|wrote|signed|continued|managed|corrected|echoed|declared|observed|demanded|begged|prompted|grumbled|bellowed";
  const NOUNS = { woman: "f", mother: "f", sister: "f", nurse: "f", grandmother: "f", drummer: "f", lady: "f", dancer: "f", girl: "f", man: "m", father: "m", brother: "m", boy: "m", vicar: "m", student: "m", grandfather: "m", technician: "f", warden: "m", guard: "m", driver: "m", doctor: "f", child: "m" };
  const NOUN = "(?:[Aa]n?|[Tt]he|[Hh]er|[Hh]is|[Oo]ne of the)(?: [\\w'-]+){0,3}? (?:" + Object.keys(NOUNS).join("|") + ")";
  const WHO = `\\b(${NAME}|[Ss]he|[Hh]e|[Ii]t|${NOUN})`;
  const AFTER1 = new RegExp(`^\\s*(?:${VERB}) ${WHO}\\b`, "i");
  const AFTER2 = new RegExp(`^\\s*${WHO}(?: \\w+ly)? (?:${VERB})\\b`);
  const BEFORE = new RegExp(`^(?:[^]*[^\\w])?${WHO}(?: \\w+ly)?(?:, [^.?!",]{1,40},)? (?:had |once )?(?:${VERB})\\b[^.?!"]*$`);
  const COLON = new RegExp(`${WHO}\\b[^.?!"]*:\\s*$`);
  const BEAT = new RegExp(`(?:^|[.?!] )\\s*(?:(?:And|But|Then|Now|When) )?(${NAME}|She|He|she|he|Her|His|${NOUN})\\b`);
  const LEAD = new RegExp(`(?:^|[.?!] )(${NAME})\\b`, "g");
  const ANY = new RegExp(`\\b(${NAME}|${NOUN})\\b`, "g");

  // [chapter, start of the line, who]: lines the rules can't get right on their own.
  // A $ at the end means the whole line, not just how it starts.
  const FIX = [
    [1, "Next$", "man"], [1, "Good evening, Districts", "null"],
    [2, "Arch is playing up", "man"], [2, "Nowhere. Go to bed", "juno"], [2, "Spike, Corder Road", "man"], [2, "Nice hum you've got", "rook"], [2, "It is a torch", "rook"], [2, "It's a torch", "juno"],
    [3, "Did it catch", "mags"], [3, "I've had this building", "mags"], [3, "Candles aren't allowed", "woman"], [3, "Not in a room full", "woman"], [3, "We know his wrist", "juno"], [3, "Welder", "juno"], [3, "Shipyard", "vik"], [3, "And the people here", "juno"], [3, "Then why haven't you", "juno"],
    [4, "Why are you helping", "juno"],
    [5, "I'm taking the book", "juno"], [5, "You don't have to go with", "mags"], [5, "Dez can't watch", "juno"], [5, "Dez has been driving", "mags"], [5, "Forty-one$", "spectra"], [5, "You're light. I can", "spectra"], [5, "I'm Juno", "juno"], [5, "I don't have anything", "juno"], [5, "Kestrel$", "rook"], [5, "Nice bottle", "rook"], [5, "Who's Atlas", "juno"], [5, "Why me, then", "juno"], [5, "Dov", "boy"], [5, "OHMI$", "juno"], [5, "What happens now", "juno"], [5, "I didn't say anything", "juno"], [5, "And me", "juno"], [5, "How long have you been", "juno"], [5, "And your mother", "juno"],
    [6, "Yes$", "juno"], [6, "I was taught by a machine", "juno"], [6, "Ah. Good", "atlas"], [6, "No. Why", "atlas"], [6, "You know each other", "juno"], [6, "OHMI$", "juno"], [6, "What happens if I get", "juno"], [6, "Atlas says you're good", "lodestar"], [6, "The man who built this", "lodestar"], [6, "I don't know what they had", "lodestar"], [6, "Forty's still fast", "juno"], [6, "A person standing in front", "lodestar"], [6, "His name was Callum", "lodestar"], [6, "He was eleven", "lodestar"], [6, "Why$", "atlas"], [6, "That's a proof", "atlas"],
    [7, "Draw it properly", "atlas"], [7, "A real circuit board", "atlas"], [7, "Everything you build for us", "atlas"], [7, "That's the winter coming", "man"], [7, "Spike at the Lantern Gate", "man"], [7, "I lit up the gate", "juno"], [7, "You did. They'll have", "spectra"], [7, "OHMI$", "juno"], [7, "Is it always going to be", "juno"], [7, "Did it work", "juno"], [7, "Some of them", "juno"], [7, "What's his name", "juno"], [7, "The marks are still on it", "juno"], [7, "Tell him$", "woman"],
    [8, "for the stage, love", "rook"], [8, "Mags, come down with us", "juno"], [8, "Mrs Achterberg. Sergeant", "brandt"], [8, "Her signature was on", "brandt"], [8, "At the Corder Road", "brandt"], [8, "Get your hands off me", "mags"], [8, "Tell Rook he owes you", "lodestar"], [8, "When you walk past a wire", "spectra"], [8, "I can hear it. It brightens", "spectra"], [8, "Wirelight$", "spectra"], [8, "That's a terrible name", "juno"], [8, "It's a perfect name", "spectra"],
    [9, "Why do you never just", "juno"], [9, "down in the water", "spectra"], [9, "Can't sleep either", "juno"], [9, "Then why did it kill him", "juno"], [9, "Then you'll find the line", "spectra"], [9, "And you'll know. And then", "spectra"], [9, "That's what you do, isn't it", "spectra"], [9, "It's stopped", "relay"],
    [10, "She didn't say anything", "juno"], [10, "Wardens on the Fennick", "relay"], [10, "How$", "juno"], [10, "I gave him the band", "juno"], [10, "If I hadn't, would he", "juno"], [10, "So what do I do", "juno"],
    [11, "How long do you want it", "juno"], [11, "She's here", "juno"], [11, "Ladies and gentlemen! Officers", "rook"], [11, "Ladies and gentlemen, the Great", "rook"], [11, "Wonderful. An honest crowd", "rook"], [11, "Pepper's ghost", "man"], [11, "The old trick, with the", "man"], [11, "I saw something", "juno"], [11, "I don't know what I saw", "juno"], [11, "Tell me anyway", "ohmi"], [11, "So what do I do", "juno"], [11, "Who was she", "juno"],
    [12, "You'll be the engineer", "anvil"], [12, "A Lantern$", "anvil"], [12, "Been inside since August", "anvil"], [12, "It does this when I'm", "anvil"], [12, "Is Orrin up", "anvil"], [12, "Good$", "anvil"], [12, "Then I need all of you", "anvil"], [12, "Bea Kowalski", "anvil"], [12, "I've been with the Lanterns", "anvil"], [12, "He's twelve. He's a Spark", "anvil"], [12, "How long$", "anvil"], [12, "whichever it is", "kestrel"],
    [13, "for three hundred people", "atlas"], [13, "You want me to build her", "juno"], [13, "What do you need", "juno"], [13, "What if I can't", "anvil"], [13, "He'll hug me", "anvil"], [13, "I'll let him", "anvil"],
    [14, "So people look at that", "anvil"], [14, "and not at my hands", "anvil"], [14, "The lock on the doors", "anvil"], [14, "Atlas says it's flip", "anvil"], [14, "I don't want to go in there", "anvil"], [14, "Two keys", "mags"], [14, "One for the incoming", "mags"], [14, "Is that one", "anvil"], [14, "This one$", "anvil"], [14, "Two inputs. The keypad", "anvil"], [14, "But here, after the AND", "anvil"], [14, "You went dim when I", "juno"], [14, "I didn't know. I don't know", "ohmi"], [14, "Please let me think", "ohmi"], [14, "Then we can't get in", "anvil"], [14, "Can you do that", "anvil"], [14, "Nothing's going to go wrong", "juno"],
    [15, "but for spells", "boy"], [15, "Let's go", "anvil"], [15, "I know$", "lodestar"], [15, "Forty-one$", "spectra"], [15, "And a heartbeat I don't", "spectra"], [15, "Hello, Piotr", "spectra"],
    [16, "The children want to be", "woman"], [16, "It helps", "woman"],
    [17, "What's the alternative", "kestrel"], [17, "Dax$", "kestrel"], [17, "What's yours", "kestrel"], [17, "They call me Flux", "man"], [17, "My name's Sami", "man"], [17, "They'll fly you soon", "man"], [17, "Why$", "kestrel"], [17, "You've never answered", "man"], [17, "Sami$", "man"], [17, "What changed", "man"],
    [18, "I can't hear anything", "relay"], [18, "Nothing. Not the Wardens", "relay"], [18, "They know", "girl"], [18, "Nobody will misbehave", "woman"], [18, "but for a club", "woman"],
    [19, "I told you, love", "rook"], [19, "She's got engineer's eyes", "rook"], [19, "Don't tell your sister", "rook"], [19, "like Rook's box", "boy"], [19, "so the children can see", "woman"], [19, "I want to walk to the", "boy"], [19, "What$", "lodestar"], [19, "Engineer$", "lodestar"], [19, "You've known him longer", "lodestar"], [19, "You're a Lantern. You get", "lodestar"], [19, "Keep the box", "rook"], [19, "It's a good trick", "rook"],
    [20, "I asked for this posting", "brandt"], [20, "because I wanted to meet", "brandt"],
    [21, "Is that for me", "brandt"], [21, "Hundreds", "brandt"], [21, "A real-time clock", "juno"], [21, "It counts seconds", "juno"], [21, "And it's got spare memory", "juno"], [21, "You used to call me that", "relay"],
    [22, "Yes$", "juno"], [22, "Read it backwards", "vesper"], [22, "Each one. Right to left", "vesper"],
    [23, "I don't need them", "spectra"], [23, "The others do", "spectra"], [23, "Atlas$", "juno"], [23, "Someone's at the river door", "relay"], [23, "Someone on foot", "relay"], [23, "Someone with a collar", "relay"], [23, "I'd like to see the engineer", "wren"], [23, "Please. Tell her it's Patch", "wren"], [23, "Hello$", "wren"], [23, "I'm sorry about the notes", "wren"], [23, "You're very good. You don't", "wren"], [23, "My name is Wren", "wren"], [23, "I built the Static", "wren"], [23, "And I think my sister", "wren"], [23, "for four years", "wren"],
    [24, "Not a bought one", "wren"], [24, "Design it", "wren"], [24, "Now you know what's in it", "wren"], [24, "She'll hate me", "rook"], [24, "In and out", "lodestar"], [24, "Nobody's a hero", "lodestar"], [24, "I know who you are", "man"], [24, "You're the Lanterns", "man"], [24, "Who sent you", "woman"], [24, "Ninth floor", "woman"], [24, "End flat. They come for", "woman"], [24, "Ninety seconds", "wren"], [24, "Run$", "wren"],
    [25, "If that's more washing-up", "woman"], [25, "And yours", "anvil"], [25, "Hello$", "juno"],
    [26, "The string's not long", "juno"], [26, "Wren$", "juno"], [26, "The collar's bus", "juno"],
    [27, "I've put the children's", "atlas"], [27, "In the lab. Fractions", "atlas"], [27, "I'm only being tidy", "atlas"], [27, "You heard what I heard", "atlas"], [27, "Don't$", "juno"], [27, "Go on", "atlas"], [27, "Thank you, Miss Vale", "null"],
    [28, "Well, you can't stand", "woman"], [28, "They already know it's me", "juno"], [28, "Good$", "juno"],
    [29, "They don't have to shoot", "woman"], [29, "They have to look like", "woman"], [29, "Just once", "woman"], [29, "Just right", "woman"], [29, "I let you, last time", "man"],
    [30, "I'm sorry, Mum", "brandt"], [30, "It's Brandt", "brandt"], [30, "Don't talk. Listen", "brandt"], [30, "Zero Hour is an over", "brandt"], [30, "The update goes out", "brandt"],
    [31, "You absolute idiot", "relay"], [31, "Some of us won't", "lodestar"], [31, "I'm not going to pretend", "lodestar"], [31, "But everything we've done", "lodestar"],
    [32, "He says every hero", "anvil"], [32, "Look after it", "anvil"], [32, "I want it back", "anvil"], [32, "Going in", "juno"], [32, "Miss Vale", "null"], [32, "You've come to stop", "null"],
    [33, "The nail$", "juno"], [33, "In my fuse holder", "juno"], [33, "I pulled the plug", "juno"], [33, "What are you going to say", "juno"],
    [19, "First Sunday of the month", "thistle"], [19, "Hollis Park, by the boating", "thistle"], [22, "Heads off", "man"], [22, "Every one of them. I want", "man"], [22, "And that one$", "man"], [22, "Does it talk", "man"], [22, "Well$", "man"], [22, "Anything$", "man"], [22, "Waste of a Sunday", "man"],
    [7, "Rook did the gate", "juno"], [10, "I didn't give him the band", "juno"], [10, "If I had, would he", "juno"], [8, "What do you want$", "juno"],
    [19, "was a nurse for forty", "atlas"], [19, "I wrote her name", "atlas"], [24, "Well$", "mags"], [24, "Are we going or not", "mags"],
    [2, "I haven't done anything", "boy"], [3, "Right$", "mags"], [17, "It's Dax", "relay"], [17, "It's Brownout", "relay"], [8, "What's down there", "brandt"], [28, "I want to build the bands", "juno"], [33, "It's dark", "null"], [33, "It's all dark", "null"], [33, "Is this what it's like", "null"]
  ];
  const nounId = (w) => { const n = w.toLowerCase().split(" ").pop(); return n === "girl" ? "girl" : n === "boy" || n === "child" ? "boy" : NOUNS[n] === "f" ? "woman" : "man"; };
  const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  let fixes = null;
  function fixFor(n, text) {
    if (!fixes) { fixes = {}; for (const [ch, start, who] of FIX) (fixes[ch] = fixes[ch] || []).push([plain(start), who, /\$$/.test(start)]); }
    const t = plain(text), hit = (fixes[n] || []).find(([s, , whole]) => (whole ? t === s : t.startsWith(s)));
    return hit ? hit[1] : null;
  }

  // Cut one paragraph into [{ q: is speech, t: text }]. A quote left open runs to the
  // end. A few quoted words inside a sentence ("the engineer") stay with the narrator.
  function cut(p, open) {
    const bits = p.split('"'), out = [];
    bits.forEach((t, i) => {
      const q = (i % 2 === 1) !== !!open;
      if (!t.trim()) return;
      const last = i === bits.length - 1, next = bits[i + 1] || "", prev = i ? bits[i - 1] : "";
      const said = !q || last || /[.,?!…:;-]\s*$/.test(t) || new RegExp(`^\\s*(?:${VERB})\\b`).test(next) || (!prev.trim() && !next.trim());
      const quote = q && said;
      const text = q && !said ? `"${t}"` : t;
      if (!quote && out.length && !out[out.length - 1].q) out[out.length - 1].t += text;
      else out.push({ q: quote, t: text });
    });
    return out;
  }

  // Everything said in a run of paragraphs: [[{ who, text, sure }], …], one list for each paragraph.
  // sure: 3 named beside the line, 2 a pronoun or an action, 1 worked out from turns, 4 from FIX.
  function script(paras, n) {
    const turns = [];           // speakers of the last paragraphs with speech, newest last
    let seen = [];              // people mentioned lately, newest last
    let gap = 9, open = false, openWho = null, called = null;
    const note = (id) => { seen = seen.filter((x) => x !== id); seen.push(id); };
    const byG = (g, not) => {
      const ok = (id) => id !== not && genderOf(id) === g;
      const recent = turns.slice(-4).reverse();
      return recent.slice(1).find(ok) || recent.slice(0, 1).find((id) => genderOf(id) === g && id !== not) || seen.slice().reverse().find(ok) || null;
    };
    const resolve = (w, here) => {
      if (ID[w]) return [ID[w], 3];
      const low = w.toLowerCase().replace(/^her$/, "she").replace(/^his$/, "he");
      if (low === "it") return [turns.concat(seen).reverse().find((id) => genderOf(id) === "n") || "ohmi", 2];
      if (low === "she" || low === "he") {
        const g = low === "she" ? "f" : "m";
        const near = here.slice().reverse().find((id) => genderOf(id) === g);
        return [near || (gap < 2 ? byG(g) : null) || seen.slice().reverse().find((id) => genderOf(id) === g) || (g === "f" ? "juno" : "man"), 2];
      }
      return [nounId(low), 3];
    };
    return paras.map((p) => {
      const wasOpen = open, segs = cut(p, open);
      open = ((p.match(/"/g) || []).length % 2 === 1) !== open;
      const names = (t) => [...t.matchAll(ANY)].map((m) => ID[m[1]] || nounId(m[1]));
      // Whoever starts a sentence is the likeliest "she" or "he" after it.
      const leads = (t) => [...t.matchAll(LEAD)].map((m) => ID[m[1]]);
      const speech = segs.some((s) => s.q);
      if (!speech) { for (const id of names(p)) note(id); if (++gap > 3) turns.length = 0; return segs.map((s) => ({ who: "narr", text: s.t.trim(), sure: 3 })); }
      const here = [];
      let main = null;
      segs.forEach((s, i) => {
        if (!s.q) return;
        const after = segs[i + 1] && !segs[i + 1].q ? segs[i + 1].t : "", before = segs[i - 1] && !segs[i - 1].q ? segs[i - 1].t : "";
        const ended = /,\s*$/.test(s.t) || /[?!…-]\s*$/.test(s.t) || /^\s*[a-z]/.test(after);
        const beforeNames = names(before);
        let m, r = null;
        if (i === 0 && wasOpen && openWho) r = [openWho, 3];
        else if (ended && (m = after.match(AFTER1) || after.match(AFTER2))) r = resolve(m[1], here.concat(beforeNames.slice(0, 1), leads(before)));
        else if ((m = before.match(BEFORE)) || (m = before.match(COLON))) r = resolve(m[1], here);
        s.r = r; if (r && r[1] === 3) here.push(r[0]);
        if (r && (!main || r[1] > main[1])) main = r;
      });
      if (!main) {
        // An action in the same paragraph: "Yes." Mags put the kettle on.
        for (const s of segs) { if (s.q) continue; const m = s.t.match(BEAT); if (m) { const r = resolve(m[1], here); main = [r[0], 2]; break; } }
      }
      if (!main) {
        const prev = turns[turns.length - 1], prev2 = turns[turns.length - 2];
        let who = null;
        // Someone who is named in the line isn't the one saying it.
        const to = names(segs.filter((s) => s.q).map((s) => s.t).join(" ").replace(/\b(I'm|I am|This is) \w+/g, "")), can = (id) => id && !to.includes(id) && !(gap < 2 && id === prev);
        if (gap < 2 && can(called)) who = called;
        else if (gap < 2 && can(prev2)) who = prev2;
        else if (gap < 2 && prev !== "juno" && can("juno")) who = "juno";
        else who = seen.slice().reverse().find(can) || (can("ohmi") ? "ohmi" : "juno");
        main = [who, 1];
      }
      let last = null;
      const out = segs.map((s) => {
        if (!s.q) return { who: "narr", text: s.t.trim(), sure: 3 };
        let [who, sure] = s.r || last || main;
        last = [who, sure];
        const f = fixFor(n, s.t); if (f) { who = f; sure = 4; last = [who, 4]; main = last; }
        return { who, text: s.t.trim(), sure, q: true };
      });
      const spoke = out.filter((s) => s.q), end = spoke[spoke.length - 1].who;
      // "Juno, come here" hands the next turn to Juno.
      called = null;
      const voc = spoke.map((s) => s.text).join(" ").match(new RegExp(`(?:^|, )(${NAME})(?:[,.?!]|$)`));
      if (voc && ID[voc[1]] !== end) called = ID[voc[1]];
      for (const id of names(segs.filter((s) => !s.q).map((s) => s.t).join(" "))) note(id);
      if (called) note(called);
      note(end); turns.push(end); gap = 0; if (open) openWho = end;
      return out;
    });
  }

  return { CAST, PARTS, FIX, script, cut };
})();
