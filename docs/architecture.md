# Foundation v4.0.1

The original V4 (9dfe2b4) is the baseline. This change groups source by ownership and keeps the public asset URLs, load order, save key, D1 table, HTTP requests and game rules. The build assembles classic browser scripts from ordered source files listed in scripts/bundles.json. The shared online simulation is included in both browser and Worker. The intermediate files are not yet independent ES modules; some use shared lexical state. Avoid loading fragments directly. Do not introduce new globals or dependencies between sibling features without recording the contract.

## Feature workflow

1. Define a user story, target metric, acceptance criteria and the data/runtime invariants.
2. Identify the owning folder. Separate content, simulation rules and UI.
3. Create a short branch from main, make a small change and update its tests.
4. Run npm test. Inspect both mobile orientations and test two to four players, including refresh, leave and rematch, when networking changes.
5. Review the diff and test results, then merge. Web deployment and store releases are separate from a source push.

## Ownership and migration

- Track additions: content + track assets. Current track IDs, thumbnails and page count still assume the original ten tracks. Migrate to stable IDs and verify old saves before adding chặng 11.
- Bikes and kit: content + garage + progression. The existing wallet is local; preserve buiDuong.save.1 and receipts. Online rewards must eventually be server-authoritative.
- Network: features/online, shared/simulation and server/rooms. Current transport is HTTPS polling. Since 5.3 each packet carries timestamped input events; race snapshots are a checkpoint 700 ms in the past plus the input log after it, replayed by `RoadNet.replay` on both sides. Future WebSocket experiments should have separate measurement and a rollback.
- Platform: store, audio and controls are the first integration boundary. Web today; native projects can be added when building for Android/iOS. Do not confuse a source move with native integration.
- UI: keep rendering and layout from changing race state directly where possible. Split explicit contracts before introducing dynamic module loading.

## Next milestones

1. Measure mobile load, FPS, memory and synchronization. Load assets by demand and preserve preloading in room waiting time.
2. Extract typed/explicit interfaces, reduce shared global state, then implement lazy-loading. Keep generated browser URLs compatible where needed.
3. Add stable content IDs with tested save migration; preserve solo payouts and replay behavior.
4. Evaluate real-time WebSocket transport based on test data. Ship native wrappers after mobile gameplay is verified.

The build uses the existing Workers configuration; it does not auto-deploy. Production data is never copied to the repository. Local dev rooms are ephemeral. Do not commit secrets or personal data. Do not publish Native project placeholders as functional builds.

## V5 renderer contract

`render.js` is built from `src/game/render/*.js`. The rest of the game only calls `setupArt()`, `sizeGame()`, `adaptResolution(dt)`, `render(race, dt)`, `impact()`, `burst()` and `R3.startLobby()`. The renderer reads race state and never writes it. Track geometry is integrated from `race.bend(z)`, so visuals always match the simulation. Online races set `race.hazards = []`; hazards must not be added there until the server simulates them.
