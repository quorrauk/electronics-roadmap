# Sparkbench app: architecture

Sparkbench is an original learning app, so this plan follows the replica-architect
steps (stack, data, API, risks, build order) without a recon of another app.

## Stack
- **Static PWA in `app/`, served by the existing GitHub Pages site.** Same no-build
  stack as the roadmap, so there is nothing new to host or pay for.
- **Installable on Android** through Chrome's "Install app" (manifest + service worker),
  and it works offline after the first visit.
- **Plain JavaScript, one global `EB` namespace**, no framework or bundler.
- **Data stays on the phone** in `localStorage` (keys start with `ebench.`).
  No accounts, no database, no server.
- **Optional AI part identification** calls the Claude API straight from the phone
  with the learner's own key (official `@anthropic-ai/sdk`, loaded only when used).

## Data (localStorage)
| Key | Holds |
| --- | --- |
| `ebench.xp` | total XP |
| `ebench.badges` | badge id → date earned |
| `ebench.stats` | counters: scans, quiz streak, faults fixed, circuits lit… |
| `ebench.days` | dates the app was used (for the streak badge) |
| `ebench.clinic` | fault id → best probe count |
| `ebench.circuit` | the last sandbox circuit |
| `ebench.learn` | lesson id → right answers |
| `ebench.board` | whiteboard strokes |
| `ebench.key` | the learner's optional Anthropic API key |
| `electronics-roadmap-done` | shared with the website: projects marked built |

## Screens
1. **Home**: level, XP bar, streak, next steps.
2. **Scanner**: camera or photo, drag across a resistor or tap the bands, decode with a
   lesson; SMD and capacitor code readers; part field guide; AI identify; glasses build brief.
3. **Sandbox**: grid circuit builder with a live DC solver and moving-dot current.
4. **Fault clinic**: broken circuits to diagnose with a virtual multimeter.
5. **Scope trainer**: a pretend oscilloscope with measuring challenges.
6. **Colour trainer**: resistor colour code quiz.
7. **Pathways**: the roadmap's main path and side quests, without the adult lifestyle track.
8. **Badges**.
9. **Learn**: zero-to-hero course (`learn-data.js` holds tiers → lessons → question generators; `learn-core.js` has the maths helpers, answer parser and safe calculator).
10. **Whiteboard** overlay (`board.js`): drawing, calculator, formula reference.

## Risky parts
- **Colour accuracy from phone cameras**: lighting shifts colours, so every detected
  band can be corrected by tapping, and the lesson shows how to check with a meter.
- **Offline**: the service worker is scoped to `app/` and the site's own worker leaves
  `app/` alone.
- **API key in the browser**: stored only on the phone, sent only to the Anthropic API,
  and the feature is off until a key is entered.

## Build order
1. App shell, XP and badges, install support.
2. Parts scanner with teaching (resistor first), then code readers and the field guide.
3. Circuit sandbox, then the fault clinic on the same solver.
4. Scope trainer, colour trainer, pathways.
5. Later: Bluetooth device hub, community wall, glasses firmware.
