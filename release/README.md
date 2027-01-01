# Xé Gió · Các bản đã ra

**Đang chạy: 5.7.0** tại https://xegio.pages.dev. Xem bản nào đang chạy thật: https://xegio.pages.dev/version.json

| Bản | Ngày | Có gì mới |
|---|---|---|
| **5.7** | 1/1/2027 | Nút Đá hình giày neon trên điện thoại: đối thủ ở sát thì hiện, đá trúng là ngã ngay, thủ lĩnh cần vài cú, được tới 30 nitro. Đang giữ Phóng trượt ngón lên cũng đá được. Không bấm thì xe tự đấm nhẹ. Trận đầu dạy từng bước: kéo để lái, giữ để phóng, bấm để đá |
| **5.6** | 1/1/2027 | Cảm giác lái mới. Giữ Phóng lúc đếm ngược để rồ ga. Phóng tới 288 km/h. Tự sang số, trả số, ống xả phụt lửa. Nghiêng sâu, lách sát liên tiếp thì vọt mạnh hơn. Tiếng máy và mặt đường làm lại để thấy rõ tốc độ |
| **5.5** | 1/1/2027 | Góc nhìn buồng lái, chọn được Cầm lái hoặc Nhìn từ sau. Thử thách mỗi ngày với 7 luật lạ. 20 đường tắt ẩn, tới gần game mới chỉ. PC: nút Phóng là mũi tên lên |
| **5.4** | 1/1/2027 | Nút Phóng, nhanh tới khoảng 250 km/h. 10 địa điểm dựng riêng bằng Blender. Đấm đá có lấy đà, đứng lên đạp |
| **5.3** | 31/12/2026 | Đổi tên thành Xé Gió, logo mới, địa chỉ xegio.pages.dev, ảnh khi share link. Bảng xếp hạng có tên. Đua nhóm hết lắc, mobile có tiếng |
| **5.2** | 31/12/2026 | Hình và chữ nét trên mọi máy, hết nhòe. Màn hình dọc không còn đè chữ |
| **5.1** | 31/12/2026 | Lái bằng một ngón, né bằng cách lách xe |
| **5.0** | 31/12/2026 | Đồ họa 3D neon. Mỗi chặng một luật đường, có Truy nã và mức Quá tải |
| **4.0** | 30/12/2026 | Bụi Đường: 10 chặng, gara, đua chung phòng 2–4 người. Lên Cloudflare |

Ngày theo giờ Việt Nam. Số cuối (ví dụ 5.3.4) là bản sửa lỗi nhỏ, gộp chung vào bản chính.

## Chưa làm

- 5.5, 5.6 và 5.7 chưa thử trên điện thoại thật.
- Thử thách mỗi ngày mới lưu kết quả trên từng máy, chưa có bảng xếp hạng chung.
- Buồng lái, đường tắt, rồ ga, sang số và nút Đá chỉ có ở đua đơn.
- Mức Dễ: ai phóng liên tục sẽ bỏ xa đối thủ nên ít gặp nút Đá.
- Đã vẽ storyboard, chờ duyệt: gọi sửa xe và drone, kính quét bẫy, trùm gọi khiêu khích.

Mỗi lần ra bản: thêm một dòng lên đầu bảng, sửa dòng "Đang chạy" và mục "Chưa làm".

## Kiểm tra trước khi ra bản web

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
