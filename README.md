# Xé Gió · V5 Neon
Mobile-first Vietnamese arcade motorcycle racer with solo and 2–4 player online rooms.

V5 replaces the 2D sprite renderer with a real-time 3D one (three.js, vendored) and gives each track its own hazard. Save data, wallet, room API and online physics are unchanged from V4. No dependencies to install for web development. Node.js 24+ is required.

```sh
npm test
npm run dev
```

Open http://127.0.0.1:4173 in separate tabs to test local multiplayer. The dev server binds to loopback, uses in-memory SQLite and resets rooms on restart. The original ChatGPT-hosted site is independent of the Cloudflare deployment.

## Project map

| Location | Responsibility |
|---|---|
| src/game/ | Solo simulation, hazards and heat (hazards.js), runtime state |
| src/game/render/ | 3D renderer: core (quality, post), mesh, models, themes, signs, props, world, fx, view |
| src/content/ | Tracks, difficulty, bike and kit catalog |
| src/features/solo/ | Track selection, race lifecycle, results |
| src/features/garage/ | Garage and upgrade presentation |
| src/features/progression/ | Save data, wallet and rewards |
| src/features/online/ | Room UI, network sync, QR vendor |
| src/features/ranking/ | Player name and leaderboards |
| src/platform/ | Audio, touch/keyboard and storage event integration |
| src/ui/ | Shell UI, HUD, navigation and styles |
| src/assets/ | Original images and font |
| shared/simulation/ | Identical online simulation on client and server |
| server/rooms/ | Room state, sync and room API |
| server/scores/ | Leaderboard API |
| drizzle/ | D1 schema migration |
| scripts/ | Build and local development |
| tests/ | Build contracts, solo, economy and room regression |
| release/ | Release and mobile readiness |
| docs/ | Architecture and development guide |
| docs/design/ | Design and art rules (DESIGN.md) and tokens, enforced by tests/brand.test.mjs |

## Độ khó riêng

- **Luật đường**: `src/content/hazards.js` khai báo bẫy của từng chặng (loại, khoảng cách, gió, sét). Luật chạy ở `src/game/hazards.js`.
- **Truy nã 0–5**: tăng khi đánh, lách sát, giữ nitro; mỗi mức mới cộng xu, đổi lại đối thủ hung hơn, từ mức 3 có drone.
- **Quá tải**: chế độ thứ tư trong `src/content/tracks.js`, mở khi về top 3 mức Khó của chính chặng đó.
- Chỉnh số xong chạy `VERBOSE=1 RUNS=20 node tests/balance.test.cjs` để xem bot thắng bao nhiêu phần trăm ở từng chặng.

## Điều khiển

- **Cảm ứng**: kéo một ngón trái/phải ở bất kỳ đâu (`race.aim` là vị trí ngang ngón tay chỉ tới, xem `src/platform/input.js`). Nút **Phóng** giữ để tăng tốc. Nút **Đá** (`src/game/kick.js`) hiện khi đối thủ ở sát, chỉ có ở đua đơn. Không bấm thì `src/game/touch-assist.js` tự đấm nhẹ. Hướng dẫn trận đầu nằm ở `src/features/solo/coach.js`.
- **Máy tính**: ←/→ lái, Space đánh, Shift nitro, ↓ phanh; hoặc giữ chuột kéo ngang như cảm ứng. Không có nút trên màn hình.
- **Né**: không có nút. Lách ra khi đối thủ hiện dấu đỏ thì được 18 nitro và phản công.
- **Online**: vị trí ngón tay gửi chung trong trường `keys` (bit 6 và bit 7–12).

## Chơi nhóm mượt

- Mỗi máy ghi nhật ký thao tác có mốc giờ và gửi 8 gói mỗi giây. Máy chủ giữ trạng thái chốt cách hiện tại 700 ms cùng nhật ký sau mốc đó, nên thao tác đến trễ vẫn được tính đúng lúc bấm.
- `src/features/online/predictor.js` phát lại nhật ký để ra hiện tại, làm mượt sai lệch và nội suy cho màn 90/120 Hz.
- `tests/netcode.test.mjs` chạy máy chủ thật qua mạng giả lập và chặn nếu xe lắc trở lại. Xem số đo: `MEASURE=1 node tests/netcode.test.mjs`.

## Bảng xếp hạng

- Bảng `scores` trên D1: `t0`–`t9` là điểm tốt nhất từng chặng, `all` là tổng, `net` là đua nhóm theo thời gian.
- Công thức điểm ở `shared/simulation/scoring.js`. Máy chủ tự tính lại từ số liệu lượt đua và chặn số vô lý. Đua đơn vẫn chạy trên máy người chơi nên không chống được người cố tình gian lận; đua nhóm do máy chủ mô phỏng.

## Đồ họa

Nét trước hết: luôn vẽ theo điểm ảnh thật của màn hình (màn 1x vẽ dư 1,5 lần), khử răng cưa trong bước hậu kỳ, không quang sai, không rung, không nhòe tốc độ. Xe và người dùng PBR, cảnh vật dùng vật liệu rẻ (`sceneryMat`).
Khi trung vị dưới 45 FPS: bỏ phản chiếu trước (tier 2→1), sau đó mới giảm 15% độ nét mỗi bước, có sàn; nếu giảm mà không mượt hơn thì trả lại. Ép mức bằng `?q=0|1|2`. `?fx=1` bật lại hiệu ứng điện ảnh để quay clip. Cần WebGL2.
Đổi cảnh hoặc màu thì chụp lại ảnh chặng bằng `scripts/capture-thumbs.cjs`. File three.js rút gọn được tạo từ `src/game/render/vendor/three-entry.js` bằng esbuild (`--format=iife --global-name=THREE --minify`).

Read [Roadmap](docs/ROADMAP.md), [Architecture](docs/architecture.md) and [Release checklist](release/README.md) before changing cross-cutting features.

The production-specific hosting binding is excluded from this public repository. Local build and tests require no deployment credentials. Configure the target hosting environment separately before publishing.


## Cloudflare deployment

Production: https://xegio.pages.dev (the old https://bui-duong.pages.dev redirects there and carries local progress over). Cloudflare Pages project `xegio` is Git-connected to `main` with automatic production builds. The Cloudflare build command `npm test && npm run build:pages` gates deployment on the regression suite and emits `dist/pages`: static CDN assets plus a small advanced-mode worker for `/api/room` and `/api/score`. The project binds its dedicated D1 database as `DB`; schema is initialized using every file in `drizzle/`, in order. Preview deployments are disabled to avoid sharing production rooms. No credentials belong in the repository.

GitHub Actions runs the simulation/room tests and a Chromium mobile touch test locally; on main, a separate production smoke job waits until `/version.json` reports the exact commit, then exercises four isolated browsers against the public deployment. Test rooms are disposable. The production smoke is post-deploy, not a blocking pre-deploy check. Use branches/PRs for development and review tests before merging, and roll back via Cloudflare deployments if needed.

Mobile test locally: `npm install --no-save --package-lock=false playwright@1.62.1`, `npx playwright install chromium`, `npm run build`, `node tests/mobile.test.cjs`. Use `BASE_URL` to target a deployed instance.

Chơi thật trên 6 cỡ thiết bị: `BROWSER=chromium|webkit|firefox node tests/e2e.test.cjs`. Kết quả và ảnh nằm ở `test-results/`.
