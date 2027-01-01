// Thử thách mỗi ngày: cùng một chặng, một xe, một luật lạ cho tất cả mọi người. Đổi lúc 0 giờ Việt Nam.
// mode: ghi đè lên độ khó Vừa. Các khóa khác được Race đọc trực tiếp.
const dailyRules=[
 {id:'nodash',name:'Cấm phóng',tip:'Nút Phóng bị khóa. Thắng bằng cách bám đuôi và lách sát.',icon:'bolt',noDash:true,mode:{}},
 {id:'glass',name:'Xe giấy',tip:'Mọi cú va chạm mất giáp gấp đôi. Chạy sạch là thắng.',icon:'shield',mode:{damage:2}},
 {id:'ice',name:'Đường trơn',tip:'Cả mặt đường trơn như đổ mỡ. Lái sớm hơn bình thường.',icon:'wave',grip:.42,mode:{}},
 {id:'rush',name:'Kẹt xe',tip:'Ô tô đông gần gấp đôi. Luồn lách để nạp nitro.',icon:'block',mode:{traffic:.55}},
 {id:'storm',name:'Nitro vô tận',tip:'Bình nitro không bao giờ cạn, nhưng va chạm đau hơn hẳn.',icon:'fire',freeDash:true,mode:{damage:1.6}},
 {id:'wanted',name:'Truy nã mức 5',tip:'Cả thành phố săn bạn từ vạch xuất phát.',icon:'heat',heat:5,mode:{heat:5,hazard:1.25}},
 {id:'boss',name:'Thủ lĩnh nổi giận',tip:'Thủ lĩnh chạy nhanh hơn và trâu hơn. Về trước nó mới tính là thắng.',icon:'cup',boss:{pace:2.2,life:2},mode:{}}
];
const dayNow=(t=Date.now())=>Math.floor((t+7*3600e3)/864e5);
function dailyOf(day){
 const rand=randomStream((day*7919+31)%4294967);for(let i=0;i<5;i++)rand();
 return {day,rule:dailyRules[day%dailyRules.length],level:Math.floor(rand()*10),bike:Math.floor(rand()*3),seed:Math.floor(rand()*1e9)}
}
