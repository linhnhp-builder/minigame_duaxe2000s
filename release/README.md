# Kiểm tra trước khi ra bản

## Mỗi bản web

Máy tự kiểm tra (`npm test` và GitHub Actions):
- [ ] Luật chơi, thưởng, xu, bảng xếp hạng, độ lắc khi đua nhóm, quy định thiết kế
- [ ] Chơi thử trên 6 cỡ màn hình với Chrome, Safari, Firefox
- [ ] Sau khi lên trang thật: 4 máy đua chung một phòng

Người kiểm tra trên điện thoại thật:
- [ ] iPhone và Android, màn dọc và màn ngang: có tiếng, không giật, không nóng máy bất thường
- [ ] Kỷ lục, xu và xe cũ còn nguyên
- [ ] Phòng 2, 3, 4 người; người thứ 5 bị từ chối; tải lại trang vẫn vào lại được; đua ván hai
- [ ] Có bảng dữ liệu mới thì đã chạy SQL trong `drizzle/` trên D1 trước khi đẩy code
- [ ] Cập nhật trạng thái trong `docs/ROADMAP.md`

Có lỗi nặng thì vào Cloudflare Pages, mở bản chạy tốt gần nhất và chọn quay lại bản đó.

## Riêng bản app (giai đoạn 5)

- [ ] Mã ứng dụng và chữ ký để ngoài repo
- [ ] Icon, ảnh giới thiệu, trang quyền riêng tư
- [ ] Thử bản đã ký trên máy thật rồi mới nộp

Hiện chưa có dự án Android hay iOS.
