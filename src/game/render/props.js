// Cảnh vật ven đường. Mặt trước hướng +z (quay về phía đường khi đặt).
{
 const T=THREE,{Mesher,xf}=R3;
 const conc=c=>({c,r:.85}),metal={c:'#2b3040',r:.4,m:.7},glow=(c,g)=>({c,r:.6,g}),N=g=>({c:'#fff',r:.6,g,t:2});
 const geo={},make={
  // Nhà ống: ban công, cục nóng, cửa cuốn, bồn nước trên mái
  ...Object.fromEntries([0,1,2,3].map(v=>['house'+v,M=>{
   const R=R3.rand(91+v*37),W=4.4,fl=3+v%3,fh=3.1,wall=['#3a3550','#2a3c48','#4a3038','#2e2f45'][v],lit=['#ffc46a','#6fe9ff','#ff7ac0','#ffe2a0'];
   M.box(W,fl*fh+.6,7,0,(fl*fh+.6)/2,-3.5,conc(wall));
   M.box(W-.5,2.3,.1,0,1.2,.03,v%2?{c:'#10131d',r:.35,m:.6}:glow(lit[v],1.5));
   if(v%2)for(let i=0;i<9;i++)M.box(W-.5,.03,.05,0,.3+i*.25,.09,metal);else{M.box(.08,2.3,.16,-.7,1.2,.05,metal);M.box(.08,2.3,.16,.9,1.2,.05,metal);M.box(1.2,.9,.5,.0,.45,.5,{c:'#a9b4c4',r:.3,m:.8})}
   M.box(W+.2,.12,1.5,0,2.75,.7,{c:['#ff3d6e','#1c7f9c','#d8a52a','#6a49c9'][v],r:.7,g:.35},.16);
   for(let f=1;f<fl;f++){
    const y=f*fh+.1;M.box(W,.16,1.15,0,y,.5,conc('#20222f'));
    for(let i=0;i<8;i++)M.box(.035,.85,.035,-W/2+.15+i*(W-.3)/7,y+.5,1.02,metal);M.box(W-.1,.05,.06,0,y+.94,1.02,f%2?N(1.7):metal);
    for(const x of [-1.05,1.05]){const on=R()>.35;M.box(1.35,1.9,.06,x,y+1.25,.02,on?glow(lit[Math.floor(R()*4)],.9+R()*1.1):{c:'#0c1322',r:.1,m:.8});M.box(1.45,.08,.1,x,y+2.24,.03,metal);M.box(.05,1.9,.09,x,y+1.25,.03,metal)}
    if(R()>.3){const x=R()>.5?1.5:-1.5;M.box(.85,.62,.35,x,y+2.55,.2,{c:'#c3cbd6',r:.5});M.cyl(.23,.23,.03,x-.12,y+2.55,.39,black2,PI/2,0,0,12)}
    if(R()>.55)for(let i=0;i<4;i++)M.box(.34,.5,.02,-1.4+i*.5,y+1.75,.95,conc(['#c24a5a','#4a9ac2','#d8d3c5','#c9a53a'][i]))
   }
   const top=fl*fh+.6;M.box(W+.15,.35,.2,0,top,.0,conc('#1c1e2a'));M.box(W,.05,.06,0,top+.2,.1,N(2.4));
   M.cyl(.62,.62,1.5,-1.1,top+1.25,-2,{c:'#cfd8e4',r:.18,m:1},0,0,PI/2,14);M.box(1.3,.6,.9,-1.1,top+.4,-2,metal);
   M.cyl(.03,.03,2.6,1.3,top+1.3,-1.5,metal,0,0,0,5);M.box(.9,.03,.03,1.3,top+2.3,-1.5,metal);M.ball(.07,1.3,top+2.65,-1.5,glow('#ff2020',6),1,1,1,6)
  }])),
  palm:M=>{
   M.tube([[0,0,0],[.25,2.4,0],[.4,4.8,.1],[.9,7.2,.1]],[.22,.16,.13,.11],conc('#4b2f3a'),7);for(let i=0;i<3;i++)M.add(new T.TorusGeometry(.2,.03,5,12),N(3),xf(.22+i*.1,2+i*1.2,.03,PI/2));
   for(let i=0;i<11;i++){
    const a=i/11*PI*2,L=2.7+(i%3)*.35,c=cos(a),s=sin(a),pt=k=>[.9+c*L*k,7.25+.75*Math.sin(k*2.1)-k*k*1.5,.1+s*L*k];
    for(let k=0;k<5;k++){const A=pt(k/5),B=pt((k+1)/5),w1=.42*Math.sin(.35+k/5*2.6),w2=.42*Math.sin(.35+(k+1)/5*2.6),o={c:k%2?'#0f4a45':'#17655a',r:.55,g:.05};
     for(const q of [-1,1]){const e1=[A[0]-s*w1*q,A[1]-.22*w1*2,A[2]+c*w1*q],e2=[B[0]-s*w2*q,B[1]-.22*w2*2,B[2]+c*w2*q];M.quad(A,B,e2,e1,o)}}
   }
  },
  pine:M=>{M.cyl(.12,.2,2.4,0,1.2,0,conc('#2a1f22'),0,0,0,6);for(let i=0;i<6;i++){const y=1.5+i*1.35,r=1.95-i*.28;M.cyl(.04+(5-i)*.06,r,1.9,(i%2-.5)*.1,y+.7,0,{c:i%2?'#0d3a34':'#13503f',r:.9},.03*(i%3-1),i*.7,0,9)}M.ball(.1,0,10.2,0,N(3),1,1,1,6)},
  blossom:M=>{
   const R=R3.rand(5);M.tube([[0,0,0],[.15,1,0],[-.1,1.9,.1]],[.2,.15,.12],conc('#2c1a24'),7);
   for(let i=0;i<5;i++){const a=i*1.26,p=[cos(a)*1.3,3+R()*.6,sin(a)*1.3];M.tube([[-.1,1.8,.1],[p[0]*.5,2.5,p[2]*.5],p],[.09,.06,.03],conc('#2c1a24'),5)}
   for(let i=0;i<26;i++){const a=R()*6.28,q=Math.sqrt(R())*1.75;M.add(new T.IcosahedronGeometry(.34+R()*.34,0),{c:['#ff8fc4','#ffb8dc','#e85fa8'][i%3],r:.8,g:.32},xf(cos(a)*q,3.1+R()*1.35-q*.25,sin(a)*q,R()*3,R()*3))}
  },
  lamp:M=>{M.cyl(.06,.1,7.2,0,3.6,0,metal,0,0,0,8);M.tube([[0,7,0],[0,7.5,.5],[0,7.55,2]],[.06,.05,.045],metal,6);M.box(.3,.09,1.3,0,7.5,1.9,metal);M.box(.2,.03,1.1,0,7.44,1.9,N(9));M.box(.03,3,.03,0,2.6,.1,N(2.6));M.box(.5,.7,.3,0,.35,0,metal)},
  greenhouse:M=>{M.cyl(4,4,14,0,.2,-5,{c:'#c76bff',r:.3,g:.75},0,0,PI/2,18);for(let i=0;i<8;i++)M.add(new T.TorusGeometry(4.05,.06,5,18,PI),metal,xf(-6.9+i*1.97,.2,-5,0,PI/2));M.box(14,.08,.08,0,4.25,-5,N(2))},
  turbine:M=>{M.cyl(.35,.9,30,0,15,0,{c:'#cdd5e2',r:.5},0,0,0,10);M.box(1.1,1.1,3,0,30,-.6,{c:'#cdd5e2',r:.5});M.ball(.2,0,30.9,-1.6,glow('#ff2a2a',14),1,1,1,6);for(let i=0;i<3;i++){const a=i*PI*2/3;M.box(.5,11,.12,sin(a)*-5.6,30+cos(a)*5.6,1.15,{c:'#e4eaf4',r:.5,g:.03,t:3},0,0,a);M.box(.5,.8,.13,sin(a)*-10.8,30+cos(a)*10.8,1.15,{c:'#ff5a3a',r:.5,g:2.5,t:3},0,0,a)}M.ball(.6,0,30,1.1,{c:'#e4eaf4',r:.5,t:3})},
  rock:M=>rocky(M,1.6,2,.36,3,['#5b2a2a','#7e3d33','#3a1c26'],1),
  cliff:M=>rocky(M,8,5,.30,7,['#3a3346','#54445a','#241f30'],2.1),
  karst:M=>rocky(M,9,8,.26,12,['#26433f','#31564a','#1b2f33'],2.4,'#1f6a48'),
  mound:M=>{const g=new T.SphereGeometry(10,28,12,0,PI*2,0,PI/2);g.scale(1,.42,1);M.add(g,{c:'#173f28',r:.9});for(let i=1;i<8;i++){const a=i/8*PI/2,r=sin(a)*10.05,y=cos(a)*4.24;M.add(new T.TorusGeometry(r,.2,3,22),{c:i%2?'#2f8a4c':'#24623a',r:.8,g:i%3?.05:.0},xf(0,y,0,PI/2));if(i%2)M.add(new T.TorusGeometry(r,.05,3,22),N(1.5),xf(0,y+.22,0,PI/2))}},
  dune:M=>{const g=new T.SphereGeometry(12,30,14,0,PI*2,0,PI/2),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setXYZ(i,x+y*.35,y*.34*(1+.18*sin(x*.6+z*.3)),z)}g.computeVertexNormals();M.add(g,{c:'#a34e26',r:.95})},
  boat:M=>{M.panel([[4,.5],[4.6,1.9],[2.6,1.5],[-2.6,1.4],[-4.8,1.8],[-4,.4]],2.6,{c:'#3b2230',r:.7},{bevel:.15,warp:v=>{v.x*=1-clamp((abs(v.z)-2)/2.8,0,1)*.7}});M.box(2,1.2,4,0,2,.6,{c:'#281a28',r:.7});for(let i=0;i<4;i++)M.box(2.05,.4,.6,0,2.1,-.9+i,glow('#ffc05a',2.2));M.box(2.3,.1,4.6,0,2.7,.6,N(1.2));
   for(const [z,h] of [[-2,8],[1.6,9.5]]){M.cyl(.09,.12,h,0,1.5+h/2,z,metal,0,0,0,6);for(let i=0;i<5;i++){const y=3+i*h*.16,w=3.4-abs(i-2)*.45;M.quad([0,y,z-w*.3],[0,y,z+w],[0,y+h*.15,z+w*.95],[0,y+h*.15,z-w*.3],{c:'#e0452e',r:.8,g:.25});M.quad([0,y,z+w],[0,y,z-w*.3],[0,y+h*.15,z-w*.3],[0,y+h*.15,z+w*.95],{c:'#e0452e',r:.8,g:.25});M.box(.05,.05,w*1.3,0,y,z+w*.35,N(1.6))}}},
  lanterns:M=>{for(let i=0;i<=12;i++){const x=-9+i*1.5,y=7.6-1.5*(1-(x/9)**2);if(i<12){const X=x+1.5,Y=7.6-1.5*(1-(X/9)**2);M.tube([[x,y,0],[X,Y,0]],[.015,.015],metal,4,false)}if(i%2){M.ball(.3,x,y-.45,0,glow(['#ff4a2a','#ffb02e','#ff3d8b'][i%3],2.6),1,1.1,1,10);M.box(.05,.3,.05,x,y-.95,0,glow('#ffcf4a',1.4))}}},
  gantry:M=>{for(const s of [-1,1]){M.box(.35,8,.35,s*7.4,4,0,metal);M.box(.06,6,.06,s*7.2,4,.2,N(3))}M.box(15.2,.4,.6,0,8,0,metal);M.box(15.2,.4,.6,0,6.1,0,metal);for(let i=0;i<9;i++)M.box(.1,1.9,.1,-7+i*1.75,7.05,0,metal,0,0,i%2?.6:-.6);M.box(15,.05,.08,0,5.86,.28,N(4));M.box(9,2.2,.2,0,7.1,.32,{c:'#05060b',r:.5})},
  ring:M=>{const p=[[-7.3,0],[-8.4,3.6],[-5.6,7.2],[5.6,7.2],[8.4,3.6],[7.3,0]];for(let i=0;i<5;i++){const a=p[i],b=p[i+1];M.tube([[...a,0],[...b,0]],[.32,.32],metal,4);M.tube([[a[0]*.965,a[1]*.965,.26],[b[0]*.965,b[1]*.965,.26]],[.06,.06],N(6),4)}},
  tunnel:M=>{const p=[[-7.6,0],[-8.8,3.7],[-5.9,7.6],[5.9,7.6],[8.8,3.7],[7.6,0]];for(let i=0;i<5;i++){const a=p[i],b=p[i+1];M.quad([...a,6],[...b,6],[...b,-6],[...a,-6],{c:'#141722',r:.5,m:.4});M.quad([...b,6],[...a,6],[...a,-6],[...b,-6],{c:'#0b0d14',r:.8})}},
  signpost:M=>{M.box(1.25,4.9,.24,0,0,-.14,metal);M.box(.12,.12,1.6,-.9,1.5,-.14,metal);M.box(.9,.1,.1,-.9,-1.5,-.14,metal)},
  dragonhead:M=>{
   const gold={c:'#ffb01f',r:.3,m:.75,g:.28},deep={c:'#8a3a0a',r:.4,m:.6};
   M.tube([[0,0,-.9],[0,2.4,-.7],[0,4,-.1],[0,4.6,.9]],[.75,.62,.52,.5],gold,10);for(let i=0;i<7;i++)M.add(new T.ConeGeometry(.2,.8,5),deep,xf(0,1+i*.6,-1.25+i*.12,-1.2));
   M.tube([[0,4.5,.4],[0,4.75,1.3],[0,4.55,2.3],[0,4.45,2.9]],[[.62,.5],[.6,.42],[.42,.26],[.3,.18]],gold,12);M.tube([[0,4.1,.8],[0,3.85,1.8],[0,3.9,2.6]],[[.45,.18],[.36,.14],[.2,.1]],gold,10);
   M.ball(.3,0,4.2,1.9,glow('#ff7a1a',7),1,.5,1.6,8);
   for(const s of [-1,1]){M.ball(.13,s*.4,4.98,1.5,glow('#6ff6ff',9),1,1,1,8);M.tube([[s*.3,5,.7],[s*.6,5.8,.1],[s*.8,6.3,-.8]],[.14,.1,.02],{c:'#fff0c8',r:.4},7);M.tube([[s*.3,4.4,2.6],[s*.9,4.9,2.9],[s*1.3,4.5,2.5]],[.04,.03,.01],N(3),5);for(let i=0;i<4;i++)M.add(new T.ConeGeometry(.12,.9,4),deep,xf(s*.6,4.5-i*.3,.3-i*.1,-1,0,-s*.8));for(let i=0;i<4;i++)M.add(new T.ConeGeometry(.05,.2,4),{c:'#fff',r:.4},xf(s*.26,4.25,1.6+i*.35,PI))}
  },
  pylon:M=>{M.box(.55,5.2,.55,0,2.6,0,metal);M.box(.7,.5,.7,0,.25,0,{c:'#ffb81f',r:.5});for(let i=0;i<4;i++)M.box(.6,.12,.3,0,.7+i*1.15,0,glow('#ff2a3d',4.5));M.box(.5,.2,.5,0,5.3,0,glow('#ff2a3d',6))},
  barricade:M=>{M.box(2.1,.85,.5,0,.45,0,{c:'#20232e',r:.6});for(let i=0;i<5;i++)M.box(.24,.5,.03,-.86+i*.43,.5,.27,i%2?{c:'#1a1206',r:.6}:glow('#ffc01f',2.6),0,0,-.5);M.box(2.1,.06,.08,0,.93,.24,glow('#ff3a2a',6));for(const s of [-1,1])M.ball(.13,s*.9,1.1,0,glow('#ff8a1f',9),1,1,1,8)},
  drone:M=>{M.ball(.5,0,0,0,{c:'#171b28',r:.3,m:.8},1.2,.5,1.2);M.ball(.2,0,-.12,.45,glow('#ff2540',10),1,1,1,8);for(const s of [-1,1])for(const z of [-1,1]){M.box(.8,.06,.1,s*.5,.06,z*.4,metal,0,s*z*-.7);M.cyl(.42,.42,.05,s*.85,.12,z*.75,{c:'#0c0e16',r:.4},0,0,0,14);M.add(new T.TorusGeometry(.42,.03,4,18),glow('#ff2540',4),xf(s*.85,.12,z*.75,PI/2))}}
 };
 const black2={c:'#11131b',r:.6};
 function rocky(M,R,detail,amp,seed,cols,tall,cap){
  const g=new T.IcosahedronGeometry(R,detail),P=g.attributes.position;
  for(let i=0;i<P.count;i++){
   const v=R3.V(P.getX(i),P.getY(i),P.getZ(i)),n=v.clone().normalize(),k=sin(n.x*3.1+seed)*cos(n.y*4.3+seed*2)*sin(n.z*3.7+seed)+.5*sin(n.x*8+n.y*9+seed)*cos(n.z*7);
   v.multiplyScalar(1+k*amp);v.y*=tall;P.setXYZ(i,v.x,Math.max(v.y,-.6),v.z)
  }
  g.computeVertexNormals();const start=M.p.length/3;M.add(g,{c:cols[0],r:.95});
  for(let i=start;i<M.p.length/3;i+=3){
   const y=(M.p[i*3+1]+M.p[i*3+4]+M.p[i*3+7])/3,up=M.n[i*3+1],band=Math.floor(y*(3/R)+seed)%cols.length,c=new T.Color(cap&&up>.35?cap:cols[abs(band)]);c.multiplyScalar(.8+.4*abs(sin(i*7.3)));
   for(let k=0;k<3;k++){M.c[(i+k)*3]=c.r;M.c[(i+k)*3+1]=c.g;M.c[(i+k)*3+2]=c.b}
  }
 }
 R3.has=k=>!!make[k];
 R3.prop=k=>geo[k]||(geo[k]=(()=>{const M=new Mesher();make[k](M);return M.build()})());
}
