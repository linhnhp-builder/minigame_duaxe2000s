// Luật đường riêng của từng chặng. Chỉ chứa dữ liệu; luật chạy ở game/hazards.js.
// layout: [loại, khoảng cách trung bình (m)] · wind/strike: giây giữa hai lần.
const roadLaws=[
 {name:'Triều neon',danger:1,icon:'wave',tip:'Nước biển tràn mặt đường. Vào vũng nước là xe trượt, chỉnh lái từ trước.',layout:[['water',165],['pad',330]]},
 {name:'Cổng laser',danger:2,icon:'laser',tip:'Laser khóa nửa đường và đổi bên liên tục. Chạy sang nửa đang tắt hoặc bấm Né.',layout:[['laser',250],['pad',420]]},
 {name:'Bão cát',danger:2,icon:'wind',tip:'Gió giật đẩy xe ngang đường, bãi cát hãm tốc độ. Ghì lái ngược chiều gió.',layout:[['sand',230],['pad',420]],wind:9.5},
 {name:'Sét đèo',danger:3,icon:'bolt',tip:'Vòng sáng trên đường là nơi sét sắp đánh. Đổi làn trước khi vòng khép lại.',layout:[['water',300],['pad',460]],strike:[7.4,'lightning']},
 {name:'Giờ cao điểm',danger:3,icon:'block',tip:'Rào chắn đóng làn và lưới điện rút sạch nitro. Nhìn xa để chọn làn.',layout:[['block',235],['emp',420],['pad',470]]},
 {name:'Triều đêm',danger:3,icon:'wave',tip:'Vũng nước nằm ngay trước cổng laser. Vào đúng làn trước khi xe trượt.',layout:[['water',255],['laser',430],['pad',480]]},
 {name:'Lưới xung điện',danger:3,icon:'emp',tip:'Lưới điện rút nitro và khóa tăng tốc. Lách qua khe hở để giữ bình đầy.',layout:[['emp',215],['block',520],['pad',430]]},
 {name:'Rồng phun lửa',danger:4,icon:'fire',tip:'Rồng phun lửa kín nửa cầu rồi đổi bên. Canh nhịp để qua nửa còn lại.',layout:[['fire',265],['emp',620],['pad',470]]},
 {name:'Drone săn',danger:4,icon:'drone',tip:'Drone khóa mục tiêu vào làn bạn đang chạy. Thấy vòng ngắm là đổi làn.',layout:[['water',390],['laser',650],['pad',520]],strike:[6.4,'drone']},
 {name:'Đá lở',danger:5,icon:'rock',tip:'Đá rơi từ vách núi, gió giật ra vực. Vừa né vừa ghì lái.',layout:[['block',400],['sand',640],['pad',520]],strike:[6.6,'rock'],wind:12.5}
];
