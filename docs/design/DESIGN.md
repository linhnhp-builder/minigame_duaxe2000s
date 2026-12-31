# Bụi Đường · Quy định thiết kế và art

Mọi thứ tạo ra cho game (màn hình, icon, chặng mới, banner, video, bài đăng) phải theo file này. Người hay AI đều áp dụng như nhau.

**Tinh thần:** đêm Việt Nam nhuộm neon, nhìn là muốn vặn ga. Đậm, gọn, góc cạnh. Đẹp nhưng phải nhìn rõ khi đang chạy 158 km/h.

## 10 điều bắt buộc

1. **Nền tối, hai màu chủ đạo.** Vàng `sun #ffe81f` và xanh `blue #22eaff` trên nền `ground #06070d`. Mỗi màn hình chỉ có một nút vàng.
2. **Đỏ chỉ để báo nguy hiểm.** Không dùng đỏ để trang trí giao diện.
3. **Không bo góc.** Nút và bảng có góc cắt chéo ở dưới bên phải.
4. **Chữ phải nét.** Một màu đặc. Nếu cần bóng thì dùng đúng một lớp bóng đen. Cấm viền màu, chữ phát sáng, chữ đè hai lớp.
5. **Một font:** Chakra Petch (trong code tên là `Neon`), đủ dấu tiếng Việt. Nhỏ nhất 12px.
6. **Không làm mỏi mắt.** Mặc định không rung camera, không nhòe chuyển động, không tách màu ở viền, không chớp toàn màn hình quá 3 lần một giây.
7. **Đường đua luôn là chỗ rõ nhất.** Không đặt gì lên giữa đường ngoài lời báo dưới 2 giây.
8. **Chất Việt Nam thật.** Bối cảnh là địa danh thật, biển hiệu tiếng Việt có dấu. Không dùng chữ Nhật, Hàn, Trung để tạo cảm giác cyberpunk.
9. **Tự vẽ, không vay mượn.** Không dùng logo, nhân vật, tên hay font của game và thương hiệu khác, kể cả Cyberpunk 2077.
10. **Điện thoại trước.** Chỉ một ngón kéo trái phải, không thêm nút lên màn hình đua. Nút trong bảng cao từ 44px.

## Màu

Giá trị gốc nằm ở `tokens.json`. Không tự thêm mã màu mới.

| Dùng cho | Màu | Đi với |
|---|---|---|
| Nút chính, tiêu đề, hạng, điểm, xu | `sun` #ffe81f | chữ `ink` |
| Chơi nhóm, nitro, mục đang chọn | `blue` #22eaff | chữ `ink` |
| Neon phụ trong cảnh, hạng 3 | `pink` #ff3d9a | không làm nền nút |
| Máu, truy nã, bẫy | `red` #ff2a4d | chữ dùng `red-soft` #ff6a80 |
| Được thưởng, mức Dễ | `green` #4dffb8 | nền tối |
| Mức Khó · Gió, giảm tốc | `orange` #ff7a2a · `amber` #ffb02e | nền tối |
| Nền ngoài → bảng → thẻ | `ground` · `panel` · `card` | viền `line` |
| Chữ chính · chữ phụ | `paper` #eaf4fb · `mute` #a9bccb | nền tối |

Bốn mức khó luôn theo thứ tự xanh lá, vàng, cam, đỏ, kèm số vạch 1 đến 4 để người mù màu vẫn phân biệt được.

## Chữ

- Số và tiêu đề: đậm, nghiêng. Tên và nút: đậm, đứng, viết hoa. Câu giải thích: thường, không viết hoa cả câu.
- Lời báo khi đang đua: tối đa 6 chữ, nói việc cần làm. "Đổi làn", không phải "Bạn đang bị nhắm mục tiêu".
- Số viết kiểu Việt Nam: `1.650 m`, `×1,4`. Giờ đua: `00:43.20`.
- Giọng văn: như bạn đua cùng xóm, gọi người chơi là "bạn". Không tiếng Anh nếu có từ Việt. Không emoji.

## Thành phần giao diện

| Thành phần | Quy định |
|---|---|
| Nút chính | Nền `sun`, chữ `ink`, góc cắt 12px |
| Nút nhóm | Nền `blue`, chữ `ink`, góc cắt 12px |
| Nút phụ | Nền `card`, viền 1.5px `blue` mờ, góc dưới phải tô `blue` |
| Bảng | Nền `panel`, vạch `sun` 4px ở cạnh trên, góc cắt 22px |
| Thẻ, dòng danh sách | Nền `card`, viền `line`, vạch 4px bên trái mang màu ý nghĩa |
| Đang chọn, dòng của bạn | Nền `selected`, viền `sun` |
| Ô HUD | Nền `ground` mờ 79%, ghim ở mép, không đè lên nhau |

Icon: một màu, khối đặc, vẽ trên lưới 32×32, thêm vào `icons` trong `src/ui/art.js`. Không dùng bộ icon ngoài. Icon luôn đi kèm chữ, trừ đóng, tạm dừng, trợ giúp và âm thanh.

## Art 3D

**Hình khối:** khối rõ, ít chi tiết vụn, nhận ra ngay từ cách 80 m. Thân xe tối, đường neon chỉ viền theo cạnh. Neon chiếm dưới 15% bề mặt.

**Màu mỗi chặng:** đúng hai màu neon `a` và `b` khác hẳn nhau, cộng một màu chân trời. Xe người chơi phải nổi trên nền chặng.

| Chặng | Neon a · b | Chân trời | Dấu ấn |
|---|---|---|---|
| Nha Trang | #24e8ff · #ff3d9a | #ff5f8f | biển, dừa, thuyền |
| Đà Lạt | #4dffb8 · #c05cff | #35b6a0 | thông, sương |
| Mũi Né | #ffd02e · #ff4a2a | #ff9a3c | đồi cát, quạt gió |
| Hải Vân | #58b7ff · #ff5a4a | #4c7ea6 | đèo, mưa, sét |
| Sài Gòn | #22eaff · #ff2f8e | #e0368f | nhà ống, biển hiệu |
| Hạ Long | #38fff0 · #8f6bff | #2fc4c0 | núi đá trên biển |
| Ninh Bình | #ffdc3a · #5dff9b | #ffc04d | ruộng lúa, núi đá |
| Đà Nẵng | #ffc02e · #3f8cff | #ff9a3a | cầu Rồng |
| Mộc Châu | #ff7ad1 · #7dffb0 | #ff8fb8 | đồi chè, cánh hoa |
| Mã Pí Lèng | #ff3b3b · #57d6ff | #d6322e | vực, đá, tàn lửa |

**Bẫy trên đường** phải thấy trước ít nhất 1,5 giây. Màu có nghĩa cố định: xanh lá là có lợi, đỏ là chặn, vàng là xe phía trước.

**Ánh sáng:** một nguồn chính là trời, neon chỉ điểm. Quầng sáng không được làm mất hình xe hay vạch đường.

**Giới hạn máy:** một khung hình dưới 80 lần vẽ và 300.000 tam giác ở mức đồ họa thấp nhất. Không tải ảnh ngoài lúc đang đua.

**Chân dung thủ lĩnh:** nét mực đậm, bóng khối, bán thân, tối và rõ nét. Không vẽ giống người thật.

## Chuyển động và âm thanh

- Giao diện xuất hiện trong 0,16 đến 0,2 giây. Tôn trọng cài đặt giảm chuyển động của máy.
- Tiếng máy phải nghe được trên loa điện thoại: năng lượng chính trên 450 Hz. Mỗi việc quan trọng có một tiếng riêng, ngắn dưới 0,6 giây.
- Rung điện thoại chỉ khi va chạm hoặc hạ được đối thủ.

## Logo và hình truyền thông

- Dùng nguyên logo từ `titleArt()` trong `src/ui/art.js`: BỤI trắng, ĐƯỜNG vàng, cờ ca rô xanh, nghiêng. Không đổi màu, không vẽ lại, không kéo méo. Chừa khoảng trống quanh logo ít nhất bằng chiều cao chữ B.
- Banner, video, bài đăng: chụp từ game thật, một xe là nhân vật chính, một câu ngắn, một nút vàng.

## Kiểm tra trước khi giao

- [ ] Nheo mắt nhìn: thấy xe và đường trước tiên
- [ ] Chỉ có một nút vàng, đỏ chỉ ở chỗ nguy hiểm
- [ ] Mọi màu có trong `tokens.json`
- [ ] Xem ở 390×844, 844×390 và 1280×720, không tràn, không đè chữ
- [ ] Nhìn 30 giây không mỏi mắt
- [ ] `npm test` qua. `tests/brand.test.mjs` tự chặn sai màu, bo góc, sai font, bóng chữ, chữ quá nhỏ, emoji và icon lạ

Muốn đổi quy định: sửa `tokens.json` và file này trong cùng một lần, rồi mới sửa game.
