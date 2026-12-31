// Mỗi chặng là một nơi và một thời khắc riêng.
// a/b: hai màu neon · sun: [phương vị, độ cao, bán kính, màu, sọc] · sky/gnd: ánh sáng trời và hắt từ đất (giữ màu thật của vật)
// key: [phương vị, độ cao, màu, cường độ] nguồn sáng chính · road: màu mặt đường · dust: bụi phủ [màu, mức] · neon: độ mạnh đèn viền đường
// rail/lamp: lan can và cột đèn · land: kiểu đất (xem landFS) · low: cao độ mặt nước hoặc đất nền
R3.themes=[
 // Nha Trang: hoàng hôn trên biển
 {zen:'#2b1c55',mid:'#b04a86',hor:'#ff9a6a',fog:'#c9728a',fogD:.0030,a:'#24e8ff',b:'#ff3d9a',sun:[-.42,.10,.15,'#ffd27a',0],ridge:'coast',base:'water',ground:'beach',land:'#d9b98c',land2:'#f0d9ae',low:-1.25,wet:.35,weather:'mist',amb:1.15,
  sky:'#c9b4d6',gnd:'#8a6a62',key:[-.9,.5,'#ffc58a',1.5],road:['#3a3844','#56525e'],dust:['#d9b98c',.35],neon:.45,rail:'balus',lamp:'lamplotus'},
 // Đà Lạt: đêm sương trong rừng thông
 {zen:'#0a2030',mid:'#1f5560',hor:'#7fb8b0',fog:'#5d9090',fogD:.0082,a:'#4dffb8',b:'#c05cff',sun:[-.35,.30,.05,'#f2fff8',0],ridge:'mount',base:'land',ground:'forest',land:'#24452c',land2:'#4a6a38',low:-.3,wet:.7,weather:'mist',amb:.9,
  sky:'#8fb0b4',gnd:'#2c3a34',key:[.8,.8,'#dff2ff',.75],road:['#262c30','#3c4446'],dust:['#5a4a2c',.45],neon:.25,rail:'woodfence',lamp:'lampold'},
 // Mũi Né: nắng cuối ngày trên đồi cát đỏ
 {zen:'#3a4a8a',mid:'#e08a5a',hor:'#ffd08a',fog:'#eeb07a',fogD:.0034,a:'#ffd02e',b:'#ff4a2a',sun:[-.12,.12,.13,'#fff0b8',0],ridge:'dune',base:'land',ground:'sand',land:'#c4602e',land2:'#eb9a55',low:-.6,wet:0,weather:'sand',amb:1.5,
  sky:'#e2c6b0',gnd:'#b06a44',key:[-1.1,.42,'#ffd9a0',1.9],road:['#6a5a54','#867268'],dust:['#d9834a',1],neon:.12,rail:'coc',lamp:'lampwood'},
 // Hải Vân: giông trên đèo, biển sâu bên trái
 {zen:'#141c26',mid:'#3a4a58',hor:'#93a8b4',fog:'#7c909c',fogD:.0046,a:'#58b7ff',b:'#ff5a4a',sun:[.5,.32,.02,'#dfe9f2',0],ridge:'mount',base:'water',ground:'cliff',land:'#3f5a3a',land2:'#6a7266',low:-26,wet:1,weather:'rain',amb:1.15,
  sky:'#a6b6c0',gnd:'#3c4640',key:[-.6,.9,'#dbe8f0',.7],road:['#2c3136','#474e54'],dust:['#4a5040',.2],neon:.15,rail:'guard',lamp:'none'},
 // Sài Gòn: nửa đêm, mưa vừa tạnh
 {zen:'#070616',mid:'#2a1050',hor:'#e0368f',fog:'#33164e',fogD:.0046,a:'#22eaff',b:'#ff2f8e',sun:[.3,.42,.05,'#ffd9ef',0],ridge:'city',base:'land',ground:'pave',land:'#1a1826',land2:'#2a2636',low:-.32,wet:1,weather:'rain',amb:1,
  sky:'#7a74a8',gnd:'#4a2c50',key:[.7,.7,'#c9b8ff',.55],road:['#15161e','#26272f'],dust:['#15161e',0],neon:1,rail:'neon',lamp:'lamp'},
 // Hạ Long: bình minh ngọc bích trên vịnh
 {zen:'#2a7a9a',mid:'#7fd0cc',hor:'#e6f6dc',fog:'#b4e2da',fogD:.0036,a:'#38fff0',b:'#8f6bff',sun:[-.3,.20,.07,'#ffffff',0],ridge:'karst',base:'water',ground:'none',land:'#2c5a58',land2:'#4a807a',low:-7,wet:.3,weather:'mist',amb:1.45,
  sky:'#cfe8e6',gnd:'#5a9a92',key:[.9,.6,'#fff6dc',1.25],road:['#525c62','#6e7a7e'],dust:['#525c62',0],neon:.35,rail:'white',lamp:'lamplotus'},
 // Ninh Bình: nắng vàng trên đồng lúa
 {zen:'#4a86b8',mid:'#c8cf9a',hor:'#ffe9a0',fog:'#ece2b4',fogD:.0032,a:'#ffdc3a',b:'#5dff9b',sun:[.3,.14,.08,'#fffbe0',0],ridge:'karst',base:'land',ground:'rice',land:'#7a9a2c',land2:'#e0b83a',low:-.75,wet:.1,weather:'none',amb:1.6,
  sky:'#e4e6e0',gnd:'#868a5a',key:[-.8,.55,'#ffeeb0',1.7],road:['#625e58','#807a70'],dust:['#a08c60',.35],neon:.08,rail:'coc',lamp:'lampwood'},
 // Đà Nẵng: đêm xanh thẳm, rồng vàng trên sông Hàn
 {zen:'#050a2c',mid:'#12307c',hor:'#3f7ad0',fog:'#1c3a7a',fogD:.0030,a:'#ffc02e',b:'#3f8cff',sun:[-.5,.40,.04,'#fff1cf',0],ridge:'city',base:'water',ground:'none',land:'#0c1020',land2:'#141a30',low:-9,wet:.8,weather:'ember',amb:1.1,
  sky:'#7f98d0',gnd:'#4a4060',key:[.7,.8,'#ffe2b0',.9],road:['#1c2234','#303850'],dust:['#1c2234',0],neon:.9,rail:'bridge',lamp:'lamplotus'},
 // Mộc Châu: sáng sớm hồng, đồi chè và hoa mận
 {zen:'#6a78c0',mid:'#e0a8cc',hor:'#ffe0dc',fog:'#ecc6d4',fogD:.0046,a:'#ff7ad1',b:'#7dffb0',sun:[.25,.16,.07,'#fffaf0',0],ridge:'mount',base:'land',ground:'tea',land:'#2f6a24',land2:'#8cc84a',low:-.6,wet:.2,weather:'petal',amb:1.5,
  sky:'#e6d6e2',gnd:'#6a8a52',key:[.9,.55,'#fff0dc',1.35],road:['#5c5654','#7a7270'],dust:['#9a7452',.55],neon:.1,rail:'woodfence',lamp:'lampwood'},
 // Mã Pí Lèng: hoàng hôn đỏ trên hẻm vực, sông Nho Quế xanh ngọc
 {zen:'#241a44',mid:'#8a3a52',hor:'#ff8a5a',fog:'#94606e',fogD:.0030,a:'#ff3b3b',b:'#57d6ff',sun:[.10,.16,.10,'#ffd0a0',0],ridge:'mount',base:'water',ground:'canyon',land:'#5a5860',land2:'#8a8680',low:-31,river:'#18e0c4',wet:.15,weather:'ember',amb:1.15,
  sky:'#b8a2b4',gnd:'#5c4650',key:[-.9,.5,'#ffb48a',1.35],road:['#443f44','#5e585a'],dust:['#7a6a5c',.5],neon:.12,rail:'coc',lamp:'none'}
];
R3.glsl=`
 float h1(float n){return fract(sin(n)*43758.5453);}
 float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
`;
