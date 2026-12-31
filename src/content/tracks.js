'use strict';
const stages=[
 {name:'Biển Nha Trang',len:1650,pace:41.2,density:172,div:1},
 {name:'Rừng Đà Lạt',len:2050,pace:43,density:161,div:1.35},
 {name:'Cát đỏ Mũi Né',len:2400,pace:46.5,density:153,div:1.08},
 {name:'Đèo Hải Vân',len:2700,pace:49,density:152,div:1.68},
 {name:'Sài Gòn đêm',len:3100,pace:51.7,density:137,div:1.32},
 {name:'Vịnh Hạ Long',len:3300,pace:52,density:151,div:1.32},
 {name:'Đồng lúa Ninh Bình',len:3600,pace:53,density:129,div:1.12},
 {name:'Cầu Rồng Đà Nẵng',len:3750,pace:54,density:126,div:1.18},
 {name:'Đồi chè Mộc Châu',len:3950,pace:54.4,density:144,div:1.56},
 {name:'Đèo Mã Pí Lèng',len:4200,pace:55.2,density:138,div:1.65}
];
const modes=[
 {name:'Dễ',chase:1,dash:16,traffic:1.33,speed:.931,damage:.63,steer:.78,attack:.90,pressure:.43,prize:.8,hazard:.62,heat:0,desc:'Ít ô tô, đối thủ chậm, xe bền hơn'},
 {name:'Vừa',chase:1.075,dash:11,traffic:1,speed:1,damage:1,steer:1,attack:.63,pressure:.72,prize:1,hazard:1,heat:0,desc:'Tốc độ và va chạm tiêu chuẩn'},
 {name:'Khó',chase:1.13,dash:8,traffic:.79,speed:1.054,damage:1.28,steer:1.13,attack:.42,pressure:.91,prize:1.4,hazard:1.3,heat:0,desc:'Đông xe, đối thủ nhanh và hay ra đòn'},
 {name:'Quá tải',chase:1.13,dash:7,traffic:.7,speed:1.075,damage:1.42,steer:1.18,attack:.36,pressure:.97,prize:2,hazard:1.6,heat:2,desc:'Truy nã mức 2 từ vạch xuất phát, bẫy dày gấp rưỡi'}
];
