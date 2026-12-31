// Bảng màu và cảnh quan từng chặng. a/b là hai màu neon chủ đạo, sun = [phương vị, độ cao, bán kính, màu, sọc].
R3.themes=[
 {zen:'#0a0a2c',mid:'#5a1a6e',hor:'#ff5f8f',fog:'#5b2452',fogD:.0044,a:'#24e8ff',b:'#ff3d9a',sun:[.16,.10,.15,'#ffb347',1],ridge:'coast',base:'water',land:'#2a2030',land2:'#4a2f45',wet:.75,weather:'mist',amb:1},
 {zen:'#04121c',mid:'#0d3a45',hor:'#35b6a0',fog:'#1c4a4c',fogD:.0092,a:'#4dffb8',b:'#c05cff',sun:[-.35,.24,.06,'#d9fff2',0],ridge:'mount',base:'land',land:'#0c1f1b',land2:'#17382c',wet:.6,weather:'mist',amb:.9},
 {zen:'#1c0a1e',mid:'#8a2a1c',hor:'#ff9a3c',fog:'#8a3a1e',fogD:.0058,a:'#ffd02e',b:'#ff4a2a',sun:[-.12,.13,.2,'#ffd98a',1],ridge:'dune',base:'land',land:'#5a2413',land2:'#9a4a22',wet:.22,weather:'sand',amb:1.15},
 {zen:'#050914',mid:'#16283f',hor:'#4c7ea6',fog:'#22374c',fogD:.0068,a:'#58b7ff',b:'#ff5a4a',sun:[.5,.32,.035,'#cfe6ff',0],ridge:'mount',base:'water',land:'#101a22',land2:'#1d2f38',wet:1,weather:'rain',amb:.85},
 {zen:'#070616',mid:'#2a1050',hor:'#e0368f',fog:'#33164e',fogD:.0052,a:'#22eaff',b:'#ff2f8e',sun:[.3,.42,.05,'#ffd9ef',0],ridge:'city',base:'land',land:'#0b0a14',land2:'#15131f',wet:1,weather:'rain',amb:1},
 {zen:'#030b1c',mid:'#0d3352',hor:'#2fc4c0',fog:'#12404f',fogD:.0050,a:'#38fff0',b:'#8f6bff',sun:[-.2,.26,.10,'#e6fbff',0],ridge:'karst',base:'water',land:'#0c1c20',land2:'#16322f',wet:.8,weather:'mist',amb:.95},
 {zen:'#120a2a',mid:'#7a3a3a',hor:'#ffc04d',fog:'#6e4426',fogD:.0050,a:'#ffdc3a',b:'#5dff9b',sun:[.22,.09,.17,'#ffe9a8',1],ridge:'karst',base:'land',land:'#16301a',land2:'#2f5a20',wet:.45,weather:'ember',grid:1,amb:1.1},
 {zen:'#04081f',mid:'#142a6a',hor:'#ff9a3a',fog:'#22305e',fogD:.0046,a:'#ffc02e',b:'#3f8cff',sun:[-.4,.34,.05,'#fff1cf',0],ridge:'city',base:'water',land:'#0c1020',land2:'#141a30',wet:.85,weather:'ember',amb:1},
 {zen:'#150a30',mid:'#6a2a7a',hor:'#ff8fb8',fog:'#5e2f62',fogD:.0062,a:'#ff7ad1',b:'#7dffb0',sun:[.1,.15,.12,'#ffe0ec',0],ridge:'mount',base:'land',land:'#12301f',land2:'#23583a',wet:.4,weather:'petal',amb:1.05},
 {zen:'#080410',mid:'#3a0d22',hor:'#d6322e',fog:'#3e141f',fogD:.0066,a:'#ff3b3b',b:'#57d6ff',sun:[.06,.2,.17,'#ff5a3c',1],ridge:'mount',base:'land',land:'#1a1016',land2:'#33202a',wet:.55,weather:'ember',amb:.95}
];
R3.glsl=`
 float h1(float n){return fract(sin(n)*43758.5453);}
 float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
`;
