# Sparkbench app: architecture

Sparkbench is an original learning app: one step-by-step guide from zero to degree level,
with a teaching parts scanner, a circuit sandbox and practice tools. PC first (Windows),
then Android and Google Play from the same code.

## Stack
- **One web app in `app/`** (plain JavaScript, one global `EB` namespace, no build step).
  The same files run in three places:
  - **Web/PWA** at `/app/` on the GitHub Pages site (installable, works offline).
  - **PC app** via **Tauri 2** (`native/`): a small native window (WebView2 on Windows),
    a ~5 MB binary, a Windows installer built by GitHub Actions.
  - **Android** via the same Tauri project (`npm run android:init`, then
    `npm run android:build` for the APK).
- **Data stays on the device** in `localStorage`. No accounts of our own and no server. Optional sync shares it
  between a learner's own devices (see Device sync).
- **Optional AI part identification** goes through a small proxy (`server/ai-proxy/`,
  a Cloudflare Worker) that holds the API key, or the learner's own key. No key ships in the app.

## Layers
| Layer | Files |
| --- | --- |
| Core: storage, profiles, XP, badges, routing, toasts | `js/core.js`, `js/boot.js` |
| Maths, answer parser, safe calculator (no `eval`) | `js/learn-core.js` |
| Course content: 8 tiers, question generators with worked answers | `js/learn-data.js` |
| Step-by-step guide, placement check, lessons, practice | `js/learn.js` |
| "How do I…?" recipes, gated by the learner's level | `js/howto.js` |
| Glossary (tap a word), "Stuck?" tips per step, parts box, photo check | `js/helpers.js` |
| Boss fights, challenges, safety coach rules, UK part prices, KiCad netlist export | `js/missions.js` |
| Workshop: encyclopedia, datasheet trainer, symbol to breadboard, soldering simulator, design briefs, challenges, AI tutor, skill map, portfolio and certificates | `js/workshop.js` |
| Quality of life: theme, text size, easy-read, read aloud, resume, search, shortcuts, bookmarks, notebook, pop-out whiteboard, backup and transfer codes, update check, offline notice, Wokwi wiring checker, weekly recap, find-it-at-home tasks, teach mode | `js/qol.js` |
| Shared AI access (proxy or own key; fixed "identify", "check" and "tutor" prompts; the tutor gives hints, never answers) | `js/ai.js` |
| DC circuit solver and failure model (what burns, bursts or blows) | `js/sim.js` |
| Screens | `js/scanner.js`, `sandbox.js`, `clinic.js`, `scope.js`, `colours.js`, `more.js`, `settings.js`, `profiles.js`, `board.js` |
| Data from the website (projects, Tinkercad and Wokwi steps), generated | `data/roadmap.js` from `tools/app/build-data.mjs` |

## The step-by-step guide
The first visit asks where the learner is starting (or runs a quick check: one question per
tier, stopping at the first miss). The guide is one ordered list per tier:
1. hands-on first (for a beginner: open Tinkercad, place a battery and an LED, press play),
2. lessons with fresh questions (3 right to tick a step), with simulator steps spread between them,
3. builds from the roadmap, ending with a 🏆 "put it all together" project.

Every step has a "Stuck?" panel with the likely problems for that step, jargon words can be
tapped for a plain meaning, simulator steps ask you to explain the idea back before the
explanation is shown, builds check their parts list against your parts box, and you can
compare a photo of your build with what the step should do (optionally with an AI check).

Each stage ends with a 👾 boss fight (a broken circuit to fix in the sandbox for the first
stages, a "what's the fault?" diagnosis with 3 lives later) and a 🎓 stage quiz (8 questions,
6 to pass). Passing the quiz unlocks the next stage and gives a certificate. Simulator steps
ask for a prediction before showing the result. Wrong answers come back as spaced reviews
(after 1, 3, 7 and 14 days). A safety coach card appears on any step that involves mains,
LiPo batteries, soldering, lasers, high voltage, drones or heat, until it's acknowledged.

Formulas in the whiteboard and the "How do I…?" recipes only show what fits the
learner's current tier, so ideas aren't introduced too early.

## Sparkfall (the novel)

- **The novel**: `EB.SFN` (`js/sparkfall-novel-data.js`) holds chapters as a list of blocks (scene, idea, concept, estimate, maths, bench, real, predict, wokwi, bug), Bench specs with Patch's working design, maths generators and the telemetry checker (`checkFirstWords`, unit-tested). `EB.sfNovel(api)` (`js/sparkfall-novel.js`) renders `#sparkfall/ch/<n>` and `#sparkfall/notebook`, using the Bench in `js/sparkfall.js` (`benchStep`, with `onAssist`). Progress: `sf.novel.ch[n]` = { at, done, est, mx, idea, pred, wk, real, assisted, stamp }.
- `js/sparkfall.js` runs the `#sparkfall` screen: the chapter list, the Home card, the portraits and the Bench. `js/sparkfall-data.js` holds the first cast members.
- The stand-alone Bench missions were folded into the novel in 1.26.0. Old `#sparkfall/m/<id>` links open the matching chapter (`MOVED`). A Bench with `was` starts from that old mission's saved design. Old progress (`sf.m`, `salvage`, `bosses`, `rig`) stays saved and synced but is no longer shown.
- New blocks go at the end of a chapter only, because `sf.novel.ch[n].at` is a block position. Someone who has finished the chapter sees them as optional extras.
- Bench designs are solved with `EB.Sim`; each Bench's `check(d, V)` returns spec rows, and `V(fn)` re-solves a copy with switches changed (on/off, fault). A design passes only with a prediction within 10% (`predict`), and a powered design can't change its prediction. The prediction lock is saved with the design, so a reload cannot change it.
- Real-software checks (`real.verify`) compare typed readings with the learner's own design and the physics. No AI decides pass or fail.

## Learning check
- `#check` (`js/check.js`) summarises lesson mastery, saved simulator predictions, Sparkfall Bench predictions re-solved from the locked design, reviews due, and stage quizzes.
- `#check/redo/<lesson>` asks a fresh question with the worked answer hidden until submit. A miss is scheduled for review the next day.
- Bench designs and predictions live in `sf.m[<bench id>]`.

## Book companion
- `#book` and `#book/<n>` (`js/book.js`, data in `js/book-data.js`) go alongside Make: Electronics, Third Edition. Only titles, page numbers and part quantities come from the book. Never add its text, diagrams or photos.
- Owned parts come from My parts: resistors and capacitors by the values listed on their cards (`EB.partValues`), other parts by name. Each part's `near` is a stand-in and `wrong` is a part that looks right but won't work.
- A part can be flagged `"opt"` (optional, left out of the shopping list) or `"?"` (quantity not confirmed from the book). Remove a `"?"` only when it has been checked.

## Data (localStorage)
Device keys: `ebench.profiles`, `ebench.profile` (active id), `ebench.schema` (2), `ebench.key` (optional API key).
Each profile's data is under `ebench.p.<id>.<key>`:

| Key | Holds |
| --- | --- |
| `xp`, `badges`, `stats`, `days` | progress, badges and streak |
| `start` | the tier the learner chose to start at |
| `learn` | lesson id → right answers |
| `guide` | Tinkercad/Wokwi steps done |
| `explained` | your "explain it back" answers |
| `parts` | parts box: the part categories you own |
| `myparts` | My parts: a picture card for each part you own, under headings by kind of part (`GROUPS` in `js/myparts.js`, worked out from the name; see Parts file) |
| `book` | book companion: experiments done, parts you said you have or don't, notes, parts you added |
| `built` | projects built (the first profile on the web also shares `electronics-roadmap-done` with the site) |
| `circuit`, `clinic`, `board` | sandbox circuit, fault clinic scores, whiteboard |
| `predicted`, `review` | predict-first answers; spaced review queue (lesson id → due date and gap) |
| `bosses`, `gates`, `challenges`, `briefs`, `sheets` | dates won or passed |
| `safety` | safety rules acknowledged |
| `prefs` | theme, text size, easy-read, read-aloud speed |
| `resume`, `lastStep`, `bookmarks`, `fstars`, `notes` | last page, bookmarked pages and formulas, notebook (text plus up to 5 whiteboard snapshots per step) |
| `xplog`, `recapSeen`, `hunt`, `lastBackup`, `updateChecked`, `updateInfo` | XP per day for the recap, home tasks, backup reminder, daily update check |

### Parts file
`js/myparts.js` loads a JSON file: `{ "app": "sparkbench-parts", "v": 1, "parts": [...] }`. Each part is
`{ id, name, q, cats, match, has, can, note, warn, unsure, link, pics }`, and only `name` is required.
`cats` are parts-box ids (`PART_CATS` in `assets/hq-data.js`). `match` holds words to look for in each
build's parts list (without it, any build that needs that kind of part is listed). `has` and `can` are short
lines. `warn` is for safety and `unsure` says what still needs checking. `pics` are up to 3 JPEG, PNG or WebP
data URLs of at most 150,000 characters each (about 480 px on the longest side). Loading a part whose `id` is
already there updates it and keeps the quantity. The whole list is capped at 1.8 MB so that it fits in a backup.
A parts file is personal: don't commit one.

Device-level `ebench.teach` holds teach-mode challenges (from one profile to another).

## Updates
The PC app checks GitHub's latest published release once a day and offers a download
link when a newer version is out (needs `https://api.github.com` in the CSP). Fully silent
self-updating would use Tauri's updater plugin, which needs a signing key pair: generate one
with `npx tauri signer generate`, add the private key as the `TAURI_SIGNING_PRIVATE_KEY`
repository secret and the public key to `tauri.conf.json`, then turn on `createUpdaterArtifacts`.

## Device sync
- `js/sync-core.js` (pure, tested by `tests/sync.test.mjs`): splits saved data into small paths and keeps a document with
  a time and device for each. Counters (XP, right answers) keep one total per device and add up; best scores keep the
  highest; the rest is latest-change-wins, with markers for deletions. Merging works in any order. **When you add a saved
  key**, check the rules at the top of the file: is it a counter, a set, a list with ids, or a record to keep whole?
- `js/sync.js`: the Settings card, when to sync, GitHub (OAuth device flow, `gist` scope, one private gist) and Wi-Fi.
  Its state (document, sync code, GitHub token) is in IndexedDB `sparkbench-sync`, so backups never contain it.
  Incoming progress reloads the app only when that interrupts nothing; otherwise a button appears.
- `native/src-tauri/src/sync.rs`: the two GitHub sign-in calls (GitHub doesn't answer web pages there) and the sockets.
  The phone listens on port 47821 (TCP and UDP) and the PC calls out, so Windows Firewall isn't involved.
- Safety copies (`copies` in the same IndexedDB): one from before sync was turned on, one before each day's first incoming
  change, three days kept. Going back restores this device only and turns sync off on it.
- Reset all (`EB.resetAll`, Settings): clears one profile on every synced device. A `reset` marker in the document makes merging drop
  whatever a device had in that profile from before it, even work not sent yet. Each device keeps a copy first; undo puts it back everywhere.
- Encryption: 16-character sync code, PBKDF2 to an AES-256-GCM key plus a group tag. GitHub and the network see only the tag and ciphertext.
- Never synced: `prefs` (looks and the 18+ switch), `castVoices`, backup reminders, update checks, the AI key, teach-mode tasks.
- `CLIENT_ID` in `js/sync.js` is the public id of the GitHub OAuth app (device flow on). Empty hides GitHub sign-in.
- `tests/sync-e2e.mjs` runs a pretend PC and phone; `tests/android.mjs` runs the real app on an emulator.

## Pop-out whiteboard
`#wb` opens the whiteboard on its own. On the web it's a pop-up window; in the PC app it's a
second Tauri window called `board` (allowed by `core:webview:allow-create-webview-window`).
Both windows share the board through localStorage and stay in step with the `storage` event.

Schema 1 data (`ebench.<key>`) is moved into the first profile on start.

## Security
- **Content Security Policy** in `index.html` and in Tauri: scripts only from the app
  itself (no inline scripts), no `eval`, network only to the app and the AI endpoint.
- **No secrets in the app.** The AI proxy keeps the key server-side and checks origin,
  size, image type and a rate limit. A learner's own key is stored on the device only,
  never put in backups.
- **Backups** are validated on import: only known key shapes, JSON values, and never
  device keys or the API key.
- **Tauri**: least-privilege capability; external links open only for this site and the
  Anthropic console. `freezePrototype` on.
- **Course content** imported from the website is checked at build time for scripts,
  inline handlers and `javascript:` links.
- **Adult lifestyle content never enters the app**: the build drops that track and fails
  if any of its words appear.

## Release: PC first
1. Actions → **PC app (Windows installer)** → Run workflow (or push a tag `v1.0.0`).
2. The workflow builds a draft release, scans the `.exe` and `.msi` with Microsoft
   Defender, and publishes only if the scan is clean. Untick **publish** to build and
   scan without releasing.
3. The installers aren't code-signed, so SmartScreen shows "Windows protected your PC"
   for a copy downloaded in a browser. Every unsigned version starts with no reputation,
   so tidying the build can't remove it. Apps from the Microsoft Store are signed by
   Microsoft and don't show it.
4. If Defender itself names a threat, report the file as a false positive at
   https://www.microsoft.com/wdsi/filesubmission.

## Release: Android
The **Android app (APK)** workflow runs after each PC release, builds the APK, signs it with the
`ANDROID_KEYSTORE_BASE64` secret and adds it to the same release. `native/android/` holds our
MainActivity, the speech bridge (`Voice.kt`, used by `app/js/android.js`) and `prepare.mjs`, which finishes the project that `tauri android init` generates.

## Google Play checklist (later)
- Build with `tauri android build --aab`. Apps that target Android 17 must also ask for the local network permission (Wi-Fi sync).
- Privacy policy (`privacy.html`) needs a contact email for Play.
- Data safety form: no data collected; camera used on-device; photos sent for AI only when the learner taps.
- Content rating questionnaire; target age 13+.
- Check the camera permission works in the Android WebView.
- Guide links open the website, which has an adult section: consider a separate
  app-only guide page set before publishing to Play.

## Risky parts
- **Camera colour accuracy**: every band can be corrected by tapping.
- **Offline**: the service worker is scoped to `app/`; the site's worker skips `app/`.
- **Simulation is DC only**: capacitors are open circuits, and failures are teaching
  models (thresholds), not physics-grade.
