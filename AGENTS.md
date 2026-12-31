# Dành cho AI và người làm việc trên repo này

Tên game là **Xé Gió** (tên cũ: Bụi Đường). Giữ nguyên địa chỉ `bui-duong.pages.dev`, khoá lưu `buiDuong.*`, tên project và database, để người chơi không mất dữ liệu.

Trước khi tạo hoặc sửa bất cứ thứ gì nhìn thấy được (giao diện, chặng, model 3D, icon, chữ, banner), đọc `docs/design/DESIGN.md` và làm đúng theo đó. Màu và cỡ chữ lấy từ `docs/design/tokens.json`.

- Đang ở giai đoạn nào, được làm gì tiếp: `docs/ROADMAP.md`. Không tự thêm tính năng của giai đoạn sau.
- Kiến trúc và ranh giới module: `docs/architecture.md`
- Chạy thử: `npm run dev`. Kiểm tra: `npm test` (gồm kiểm tra thương hiệu và độ giật khi chơi nhóm)
- Đẩy lên `main` là tự lên https://bui-duong.pages.dev. Chỉ đẩy khi test đã qua.
- Bảng dữ liệu mới: thêm file SQL vào `drizzle/` và chạy trên D1 trước khi đẩy code.
