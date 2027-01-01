// Đường tắt: mỗi địa điểm hai lối, tách ra ở mép đường rồi nhập lại. Chỉ chứa dữ liệu; luật chạy ở game/shortcuts.js.
// side: -1 trái, 1 phải · x: cách tim đường lúc đi ngoài (m) · h: độ cao · look: màu mặt cầu, màu thành cầu, độ nhám, kim loại.
const shortcutAt=[.33,.62],shortcutLen=260;
const shortcutPlan=[
 {name:'Cầu gỗ ra biển',side:-1,x:12,h:3.6,look:['#9a6a42','#5d3d26',.85,0]},
 {name:'Lối trên ngọn thông',side:1,x:12,h:6.5,look:['#8a6242','#46552f',.85,0]},
 {name:'Sống đồi cát',side:-1,x:12,h:7,look:['#d98a4a','#a8552a',.9,0]},
 {name:'Đường ray cũ',side:-1,x:12.5,h:5,look:['#5b5f68','#8a5a3a',.6,.4]},
 {name:'Hẻm trên cao',side:-1,x:9,h:8.2,look:['#2c3042','#4a5068',.4,.5]},
 {name:'Cầu phao vịnh đá',side:1,x:12.5,h:4,look:['#cfd8da','#7d8c92',.6,.1]},
 {name:'Bờ đê lúa',side:-1,x:12.5,h:3.6,look:['#b8894e','#6f7d3a',.9,0]},
 {name:'Nhịp cầu phụ',side:1,x:14,h:4.6,look:['#c9a24a','#8a6a24',.35,.6]},
 {name:'Dốc đồi chè',side:1,x:12,h:6.5,look:['#a98a5c','#4f7a35',.9,0]},
 {name:'Lối mép vực',side:-1,x:12.5,h:5,look:['#8a8378','#5c574e',.85,0]}
];
