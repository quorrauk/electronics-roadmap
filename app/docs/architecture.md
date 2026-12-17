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
    `npm run android:build` for a Google Play `.aab`).
- **Data stays on the device** in `localStorage`. No accounts and no database.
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
| Shared AI access (proxy or own key; fixed "identify" and "check" prompts) | `js/ai.js` |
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

Formulas in the whiteboard and the "How do I…?" recipes only show what fits the
learner's current tier, so ideas aren't introduced too early.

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
| `built` | projects built (the first profile on the web also shares `electronics-roadmap-done` with the site) |
| `circuit`, `clinic`, `board` | sandbox circuit, fault clinic scores, whiteboard |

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
2. A draft release appears with the `.exe` and `.msi`. Test it, then publish.
3. Windows SmartScreen warns about unsigned apps; a code-signing certificate removes that.

## Google Play checklist (later)
- `npm run android:init` once, then `npm run android:build` for the `.aab`.
- Create an upload signing key; keep it out of the repo.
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
