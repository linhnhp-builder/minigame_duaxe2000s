const bikes=[
 {name:'Sét Đỏ',price:0,v:158,force:12.7,armor:0,hue:0},
 {name:'Bão Xanh',price:850,v:176,force:14,armor:.06,hue:198},
 {name:'Hổ Phách',price:1650,v:190,force:15.3,armor:.14,hue:46}
];

// Phóng: giữ nút để vượt tốc độ tối đa. Dùng chung cho đua đơn, chơi nhóm và máy chủ.
// push: cộng vào tốc độ tối đa (m/s) · force: sức kéo thêm · kick: cú giật lúc bấm · drain/regen: bình mỗi giây.
const dash={push:25,force:24,kick:5,drain:24,regen:3.4,draft:12};
// Đòn đánh có lấy đà: thời gian từ lúc ra đòn tới lúc chạm, và thời gian thu về (giây).
const moves={punch:{wind:.11,back:.30},kick:{wind:.20,back:.44}};
