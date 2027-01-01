# Architecture (5.7)

The source is grouped by ownership. V4 (9dfe2b4) set this structure, which keeps the public asset URLs, load order, save key, D1 table, HTTP requests and game rules. The build assembles classic browser scripts from ordered source files listed in scripts/bundles.json. The shared online simulation is included in both browser and Worker. The intermediate files are not yet independent ES modules; some use shared lexical state. Avoid loading fragments directly. Do not introduce new globals or dependencies between sibling features without recording the contract.

## Feature workflow

1. Define a user story, target metric, acceptance criteria and the data/runtime invariants.
2. Identify the owning folder. Separate content, simulation rules and UI.
3. Create a short branch from main, make a small change and update its tests.
4. Run npm test. Inspect both mobile orientations and test two to four players, including refresh, leave and rematch, when networking changes.
5. Review the diff and test results, then merge. A push to `main` deploys the web build automatically once `npm test` passes on Cloudflare. Store releases are separate.

## Ownership and migration

- Track additions: content + track assets. Current track IDs, thumbnails and page count still assume the original ten tracks. Migrate to stable IDs and verify old saves before adding chặng 11.
- Bikes and kit: content + garage + progression. The existing wallet is local; preserve buiDuong.save.1 and receipts. Online rewards must eventually be server-authoritative.
- Network: features/online, shared/simulation and server/rooms. Current transport is HTTPS polling. Since 5.3 each packet carries timestamped input events; race snapshots are a checkpoint 700 ms in the past plus the input log after it, replayed by `RoadNet.replay` on both sides. Future WebSocket experiments should have separate measurement and a rollback.
- Platform: store, audio and controls are the first integration boundary. Web today; native projects can be added when building for Android/iOS. Do not confuse a source move with native integration.
- UI: keep rendering and layout from changing race state directly where possible. Split explicit contracts before introducing dynamic module loading.

## Technical groundwork by phase

Priorities and gates live in [ROADMAP.md](ROADMAP.md). What each phase needs from the code:

1. Phase 2: anonymous counters for race start, finish and next-day return; real-device FPS and first-load numbers. Today's first load is about 1 MB, then 0.45 MB of models for the lobby city and 0.1-0.3 MB per track on demand.
2. Phase 4: stable content IDs with a tested save migration before chặng 11; server-simulated hazards before online races leave Nha Trang.
3. Phase 5: native wrapper, offline solo play, platform store and audio integration.
4. Only if measured need appears: WebSocket transport, ES modules with lazy loading. In December 2026 the round trip from Vietnam was about 105 ms, so transport was not the cause of shaking.

Cloudflare Pages builds and deploys `main` automatically. Production data is never copied to the repository. Local dev rooms are ephemeral. Do not commit secrets or personal data. Do not publish Native project placeholders as functional builds.

## V5 renderer contract

`render.js` is built from `src/game/render/*.js`. The rest of the game only calls `setupArt()`, `sizeGame()`, `adaptResolution(dt)`, `render(race, dt)`, `impact()`, `burst()` and `R3.startLobby()`. The renderer reads race state and never writes it. Track geometry is integrated from `race.bend(z)`, so visuals always match the simulation. Online races set `race.hazards = []`; hazards must not be added there until the server simulates them.

## World models (5.4)

`tools/blender/*.py` builds every landmark, tree and the rider with Blender (`pip install bpy`, then `python tools/blender/build.py [common 0 ... 9]`). Output is `src/assets/world/{common,world-N}.bin`: gzip, header `XG01`, JSON index, then quantized vertex channels. `render/packs.js` fetches a pack when a track is chosen and falls back to the old procedural props if it fails. `render/places.js` holds terrain height functions and placement per track; `render/themes.js` holds light, colour, rail and lamp choices. Repeated props use one InstancedMesh per kind: `R3.updateChunks` copies only the instances within sight, and `name~` is the light version used farther away.

`render/rider.js` poses a 15-bone rider with two-bone IK. It reads `wind` (time to contact), `hit` (time since contact), `kick`, `side`, `hurt` and `fall` from race state. `dash` and `moves` in `content/bikes.js` are shared by solo, online and the Worker, so change them in one place.

## Shortcuts, daily challenge, cockpit (5.5)

- Shortcuts: data in `src/content/shortcuts.js`, rules in `src/game/shortcuts.js`, meshes in `src/game/render/extras.js`. `world.js` skips scenery in their path.
- Daily: rules and the day seed in `src/content/daily.js`, page in `src/features/solo/daily.js`. Results stay in the local save. It never submits to the leaderboard.
- Cockpit: `src/game/render/cockpit.js`, models from `tools/blender/cockpit.py` into `cockpit.bin`. Solo only. The choice is `data.view`.

## Ride feel (5.6)

- Touch kick button: numbers and rules in `src/game/kick.js` (`KICK`), button state in `src/ui/race-hud.js`, first-race lessons in `src/features/solo/coach.js` (progress saved in `data.taught`). Solo only; group racing still auto-attacks on the server.
- Gears, launch, near-miss chain and solo dash numbers: `src/game/ride.js` (`RIDE`). Group racing still uses `dash` in `src/content/bikes.js`.
- Motion cues: road shader in `world.js`, roadside posts in `extras.js`, camera in `view.js` and `cockpit.js`. Engine sound follows `p.rpm` and `p.gear` in `audio.js`.
