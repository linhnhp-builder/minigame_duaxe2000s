# Xé Gió · Quy định thiết kế và art

Mọi thứ tạo ra cho game (màn hình, icon, chặng mới, banner, video, bài đăng) phải theo file này. Người hay AI đều áp dụng như nhau.

**Tinh thần:** Việt Nam 2055, nhìn là muốn vặn ga. Mười nơi là mười cảnh khác nhau. Đẹp nhưng phải nhìn rõ khi đang phóng 250 km/h.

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
10. **Điện thoại trước.** Một ngón kéo trái phải để lái, hai nút ở góc phải dưới: **Phóng**, và **Đá** nằm ngay trên. Cỡ từ 84px. Nút Đá chỉ hiện khi đối thủ ở sát. Không thêm nút nào khác lên màn hình đua. Nút trong bảng cao từ 44px.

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

Icon: một màu, khối đặc, vẽ trên lưới 32×32, thêm vào `icons` trong `src/ui/art.js`. Không dùng bộ icon ngoài. Icon luôn đi kèm chữ, trừ đóng, tạm dừng, trợ giúp, âm thanh và nút Đá (trận đầu có lời chỉ).

## Art 3D

**Hình khối:** khối rõ, ít chi tiết vụn, nhận ra ngay từ cách 80 m. Thân xe tối, đường neon chỉ viền theo cạnh. Neon chiếm dưới 15% bề mặt.

**Mỗi chặng là một nơi thật.** Che tên đi vẫn phải đoán ra. Mỗi chặng phải khác các chặng còn lại ở cả năm thứ: thời khắc trong ngày, dạng đất, lan can, cột đèn, và ít nhất hai công trình có thật. Công trình đầu tiên phải hiện ra trong 200 m đầu.

**Giữ màu thật của vật.** Gạch ra gạch, lá ra lá, cát ra cát. Ánh sáng chỉ được ám nhẹ. Neon mạnh chỉ dành cho Sài Gòn và Đà Nẵng, nơi khác chỉ là điểm nhấn.

**Model dựng bằng Blender** trong `tools/blender`, chạy `python tools/blender/build.py`. Bóng khuất nướng sẵn vào màu đỉnh, không dùng ảnh texture nên nét ở mọi khoảng cách. Mỗi chặng tối đa 300 KB.

**Màu mỗi chặng:** hai màu neon `a` và `b` khác hẳn nhau, cộng một màu chân trời. Xe người chơi phải nổi trên nền chặng.

| Chặng | Neon a · b | Chân trời | Thời khắc | Dấu ấn |
|---|---|---|---|---|
| Nha Trang | #24e8ff · #ff3d9a | #ff9a6a | hoàng hôn tím cam | Tháp Trầm Hương, tháp Bà Ponagar, cáp treo vượt biển, dừa, dù lá, thuyền thúng |
| Đà Lạt | #4dffb8 · #c05cff | #7fb8b0 | đêm sương | rừng thông, nhà thờ Con Gà, ga Đà Lạt, biệt thự Pháp, cẩm tú cầu, nhà kính |
| Mũi Né | #ffd02e · #ff4a2a | #ffd08a | nắng chiều gắt | đồi cát đỏ, tháp Pô Sah Inư, vườn thanh long chong đèn, hải đăng Kê Gà, điện gió |
| Hải Vân | #58b7ff · #ff5a4a | #93a8b4 | giông xám | vách núi bên phải, vực biển bên trái, Hải Vân Quan, tàu Thống Nhất trên cầu cạn |
| Sài Gòn | #22eaff · #ff2f8e | #e0368f | nửa đêm neon | nhà ống, dây điện, chợ Bến Thành, nhà thờ Đức Bà, metro, hai tháp cao |
| Hạ Long | #38fff0 · #8f6bff | #e6f6dc | bình minh ngọc bích | núi đá vôi, cầu dây văng, du thuyền buồm, hòn Trống Mái, làng chài |
| Ninh Bình | #ffdc3a · #5dff9b | #ffe9a0 | nắng vàng | ruộng lúa ô vuông, cổng tam quan, bảo tháp, trâu và bé mục đồng, cây rơm, tre |
| Đà Nẵng | #ffc02e · #3f8cff | #3f7ad0 | đêm xanh thẳm | rồng vàng bay dọc cầu, vòm thép, vòng quay, cầu cánh buồm |
| Mộc Châu | #ff7ad1 · #7dffb0 | #ffe0dc | sáng sớm hồng | đồi chè theo đường đồng mức, hoa mận, hoa đào, nhà sàn, cọn nước |
| Mã Pí Lèng | #ff3b3b · #57d6ff | #ff8a5a | hoàng hôn đỏ | hẻm vực, sông Nho Quế xanh ngọc, cột cờ Lũng Cú, tam giác mạch, nhà trình tường |

**Bẫy trên đường** phải thấy trước ít nhất 1,5 giây. Màu có nghĩa cố định: xanh lá là có lợi, đỏ là chặn, vàng là xe phía trước.

**Ánh sáng:** một nguồn chính là trời, neon chỉ điểm. Quầng sáng không được làm mất hình xe hay vạch đường.

**Giới hạn máy:** một khung hình dưới 80 lần vẽ và 300.000 tam giác ở mức đồ họa thấp nhất. Không tải ảnh ngoài lúc đang đua.

**Chân dung thủ lĩnh:** nét mực đậm, bóng khối, bán thân, tối và rõ nét. Không vẽ giống người thật.

## Tốc độ và đòn đánh

- **Góc nhìn Cầm lái:** số và trạng thái nằm trên màn hình cong của xe. Gương đỏ là bên đó sắp ra đòn. Không rung, đầu chỉ nghiêng nhẹ khi vào cua.
- **Cảm giác tốc độ** đến từ mặt đường trôi, cọc và đinh phản quang lướt qua, góc nhìn mở rộng và tiếng máy. Không dùng rung hay nhòe.
- **Ga và số:** mỗi lần sang số có tiếng, giật nhẹ và lửa ống xả. Nhả Phóng thì trả số, ống xả nổ lụp bụp.
- **Nút Phóng:** cảm ứng dùng tia sét, PC dùng mũi tên lên trùng phím ↑.
- **Nút Đá:** chiếc giày neon `sun` trên nền `ground`, viền `sun`. Chân quay về bên có đối thủ. Bấm thì cả nút thành vàng, chờ hồi thì xám và đầy dần. Đang giữ Phóng, trượt ngón lên cũng đá được.
- **Dạy chơi:** mỗi lúc một việc, tối đa 4 chữ, chỉ bằng chấm hoặc vòng `paper`. Làm đúng thì biến mất và không hiện lại.
- **Chỉ dẫn đường tắt** màu xanh, chỉ hiện khi đã gần.

- **Phóng phải thấy khác ngay:** nhanh hơn ít nhất 80 km/h, máy quay lùi và mở rộng góc nhìn, vỏ gió xé trước mũi xe, vệt gió hai bên, tiếng gió rít. Vệt gió không che giữa đường. Không làm nhòe hình.
- **Đòn đánh có ba nhịp:** lấy đà, chạm, thu về. Chỉ tính trúng ở đúng nhịp chạm, kèm chớp sáng và tiếng.
- **Đá:** đứng hẳn lên gác chân bên kia, tay giữ lái, thân ngả ra làm đối trọng, đá thẳng bàn chân sang ngang.
- **Trúng đòn:** thân trên văng theo hướng lực, một tay tuột khỏi lái. **Bị hạ:** người rời khỏi xe, xe trượt riêng.

## Chuyển động và âm thanh

- Giao diện xuất hiện trong 0,16 đến 0,2 giây. Tôn trọng cài đặt giảm chuyển động của máy.
- Tiếng máy phải nghe được trên loa điện thoại: năng lượng chính trên 450 Hz. Mỗi việc quan trọng có một tiếng riêng, ngắn dưới 0,6 giây.
- Rung điện thoại chỉ khi va chạm hoặc hạ được đối thủ.

## Logo và hình truyền thông

- Dùng nguyên logo từ `titleArt()` trong `src/ui/art.js`: XÉ trắng, GIÓ vàng, cờ ca rô xanh, nghiêng. Không đổi màu, không vẽ lại, không kéo méo. Chừa khoảng trống quanh logo ít nhất bằng chiều cao chữ X.
- Banner, video, bài đăng: chụp từ game thật, một xe là nhân vật chính, một câu ngắn, một nút vàng.

## Kiểm tra trước khi giao

- [ ] Nheo mắt nhìn: thấy xe và đường trước tiên
- [ ] Chỉ có một nút vàng, đỏ chỉ ở chỗ nguy hiểm
- [ ] Mọi màu có trong `tokens.json`
- [ ] Xem ở 390×844, 844×390 và 1280×720, không tràn, không đè chữ
- [ ] Nhìn 30 giây không mỏi mắt
- [ ] `npm test` qua. `tests/brand.test.mjs` tự chặn sai màu, bo góc, sai font, bóng chữ, chữ quá nhỏ, emoji và icon lạ

Muốn đổi quy định: sửa `tokens.json` và file này trong cùng một lần, rồi mới sửa game.
