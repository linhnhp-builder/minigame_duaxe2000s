# Xé Gió · Roadmap

Cập nhật 1/1/2027, bản đang chạy 5.7.0. Các bản đã ra có gì: `release/README.md`.

**Đang ở giai đoạn 2: cho người thật chơi trên điện thoại thật.** Chưa thêm tính năng lớn cho tới khi qua cổng 2, vì mọi kiểm tra tới giờ đều do máy chạy giả lập.

| Giai đoạn | Mục tiêu | Thời gian | Trạng thái |
|---|---|---|---|
| 0. Nền tảng | Có game đua, có phòng chơi chung | tới 30/12 | Xong |
| 1. Neon và mượt | Đẹp, nét, chơi nhóm không lắc | 30–31/12 | Xong phần code |
| 2. Thử thật | Biết game có ổn và có vui không | 1–10/1 | **Đang làm** |
| 3. Lý do quay lại | Người chơi tự mở lại và rủ bạn | 11/1–5/2 | Chờ |
| 4. Thêm nội dung | Đua nhóm nhiều chặng, có chặng mới | sau Tết | Chờ |
| 5. Lên app | Có trên Google Play và App Store | sau giai đoạn 4 | Chờ |

Ngày và các mức đạt là đề xuất, PO chốt. Tháng 1 ưu tiên game Tết, nên giai đoạn 3 chỉ làm nhẹ.

**Luật chung:** mỗi bản chỉ thêm một tính năng. Qua cổng mới sang giai đoạn sau. Không kịp thì dời tính năng, không dời ngày ra bản.

## Giai đoạn 0 và 1 · Đã xong

- 10 chặng 3D, mỗi chặng một luật đường riêng, 4 mức khó, truy nã.
- Lái một ngón, hình nét trên mọi máy.
- Phòng 2–4 người, đã sửa lắc. Bảng xếp hạng ba loại.
- Quy định thiết kế có máy kiểm tra. Đẩy code là tự lên trang thật.
- 5.4 (1/1, PO yêu cầu): nút Phóng, 10 cảnh riêng dựng bằng Blender, đấm đá có khớp xương.
- 5.5 (1/1, PO yêu cầu): góc nhìn buồng lái, thử thách mỗi ngày, đường tắt ẩn.
- 5.6 (1/1, PO yêu cầu): cảm giác lái mới, gồm rồ ga, sang số, lạng lách, tiếng máy.
- 5.7 (1/1, PO yêu cầu): nút Đá trên điện thoại và hướng dẫn từng bước trong trận đầu.

## Giai đoạn 2 · Thử thật

| Việc | PIC |
|---|---|
| Chơi trên ít nhất 1 iPhone và 2 Android, ghi tên máy, giật, nóng, tiếng | PO |
| Rủ nhóm bạn đua chung 3 buổi, có wifi và 4G | PO |
| Ngồi xem 10 người chơi lần đầu, không chỉ | PO |
| Đếm ẩn danh: bao nhiêu lượt bắt đầu, về đích, quay lại hôm sau | Claude |
| Sửa ba chỗ người chơi kẹt nhiều nhất | Claude |

**Cổng 2, đạt hết mới đi tiếp:**
- 3 máy thật chơi hết một chặng, có tiếng, không giật tới mức khó chơi
- 3 buổi đua nhóm không ai kêu lắc
- 8/10 người tự lái được mà không cần hỏi
- 6/10 người tự bấm đua lại

Không đạt ở câu "đua lại" thì sửa vòng chơi trước, chưa làm giai đoạn 3.

## Giai đoạn 3 · Lý do quay lại

Mỗi tuần một bản, theo thứ tự này. Đổi thứ tự được theo điều người chơi nói ở giai đoạn 2.

| Bản | Tính năng | PIC duyệt |
|---|---|---|
| 5.8 | Bảng xếp hạng theo tuần, đầu tuần ai cũng bắt đầu lại | PO |
| 5.9 | Gửi link thách bạn vượt điểm của mình | PO |
| 5.10 | Bảng xếp hạng chung cho thử thách mỗi ngày (phần chơi đã có ở 5.5) | PO |

**Cổng 3:** 3/10 người mở lại vào hôm sau, và ít nhất một nửa số phòng do người được mời vào chơi tiếp ván hai.

## Giai đoạn 4 · Thêm nội dung

| Việc | Vì sao | PIC |
|---|---|---|
| Đua nhóm ở chặng khác | Hiện phòng chung chỉ có Nha Trang, không có bẫy | Claude |
| Đổi mã chặng sang mã cố định | Phải làm trước khi thêm chặng 11, nếu không hỏng kỷ lục cũ | Claude |
| Chặng 11 | Chọn địa danh, dấu ấn, hai màu neon theo DESIGN.md | PO chọn, Claude làm |

**Cổng 4:** kỷ lục và xu cũ còn nguyên sau khi cập nhật, và người chơi cũ thử chặng mới.

## Giai đoạn 5 · Lên app

| Việc | PIC |
|---|---|
| Tạo tài khoản Google Play và Apple Developer | PO |
| Đóng gói app, icon, chơi đơn không cần mạng | Claude |
| Trang quyền riêng tư, vì game có lưu tên người chơi | PO duyệt |
| Mời ít nhất 12 người thử trên Google Play, liên tục 14 ngày | PO |

Google yêu cầu bước 12 người và 14 ngày với tài khoản cá nhân tạo sau 13/11/2023: https://support.google.com/googleplay/android-developer/answer/14151465

**Cổng 5:** bản app qua đủ `release/README.md`.

## Rủi ro cần canh

| Rủi ro | Cách xử lý |
|---|---|
| Chưa có kết quả từ điện thoại thật | Việc đầu tiên của giai đoạn 2 |
| Hết lượt ghi miễn phí trong ngày (100.000), lúc đó đua nhóm và bảng xếp hạng đều dừng tới 7 giờ sáng hôm sau | Ước tính đủ khoảng 65 ván 4 người một ngày. Gần 50 ván thì nâng gói, từ 5 USD một tháng |
| Gian lận điểm đua đơn | Chấp nhận khi chơi vui. Muốn trao giải thì phải làm chặt trước |
| Tên không phù hợp trên bảng chung | Thêm lọc tên trước khi mở rộng ra ngoài nhóm bạn |

## Dùng lại cho Game Studio

Mỗi giai đoạn để lại một thứ dùng được cho game sau:

| Giai đoạn | Thứ để lại |
|---|---|
| 1 | Quy định thiết kế có máy chặn, bot chơi thử trên 6 cỡ máy, bài đo độ lắc |
| 2 | Mẫu phiếu xem người chơi, bộ đếm ẩn danh |
| 3 | Bảng xếp hạng theo tuần và link thách đấu |
| 5 | Quy trình đóng gói và nộp app |

## Tài liệu nào quản việc gì

| Muốn biết | Đọc |
|---|---|
| Làm gì tiếp, khi nào sang giai đoạn sau | file này |
| Màu, chữ, art, âm thanh | `docs/design/DESIGN.md` |
| Code nằm đâu, sửa sao cho không vỡ | `docs/architecture.md` |
| Bản nào có tính năng gì, kiểm tra trước khi ra bản | `release/README.md` |

Xong một việc hoặc qua một cổng thì sửa bảng trạng thái ở đầu file trong cùng lần đẩy code.
