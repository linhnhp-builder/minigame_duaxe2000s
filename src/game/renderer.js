'use strict';
const world=$('#world'),gfx=world.getContext('2d',{alpha:false,desynchronized:true}),pictures={};
const sceneY=[0,307,614,921,1228];
const preload=Promise.all(['sky','routes','rider','enemy','garage'].map(key=>new Promise(resolve=>{
 let img=pictures[key]=new Image();img.onload=resolve;img.onerror=resolve;img.src=key+'.webp';
})));
const PI=Math.PI,abs=Math.abs,sin=Math.sin,cos=Math.cos;
function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(g,c,...pos){g.fillStyle=c;g.beginPath();g.moveTo(pos[0],pos[1]);for(let i=2;i<pos.length;i+=2)g.lineTo(pos[i],pos[i+1]);g.closePath();g.fill()}
function ellipse(g,c,x,y,rx,ry){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,PI*2);g.fill()}
function ink(g,c,d,w=0){let p=new Path2D(d);g.fillStyle=c;g.fill(p);if(w){g.lineWidth=w;g.strokeStyle='#0c1320';g.stroke(p)}}
function buffer(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function paintSprite(img,hue=0){
 const c=buffer(img.width,img.height),g=c.getContext('2d');
 g.drawImage(img,0,0);
 if(!hue)return c;
 let pixel=g.getImageData(0,0,img.width,img.height),d=pixel.data;
 for(let i=0;i<d.length;i+=4){
  let r=d[i],b=d[i+2],v=d[i+1];
  if(r>b*1.53&&r>50&&r>=v&&!(img===pictures.enemy&&r>v*1.9)){
   let m=Math.min(b,v),k=r-m,h=hue/60,f=k*(1-abs(h%2-1)),colors=[[k,f,0],[f,k,0],[0,k,f],[0,f,k],[f,0,k],[k,0,f]][Math.floor(h)];
   d[i]=colors[0]+m;d[i+1]=colors[1]+m;d[i+2]=colors[2]+m;
  }
 }
 g.putImageData(pixel,0,0);return c;
}
function palm(pine=false){
 let c=buffer(516,760),g=c.getContext('2d');g.translate(258,753);
 if(pine){
  rect(g,'#21182a',-15,-350,30,350);
  for(let i=0;i<6;i++){
   let h=170+i*91,w=225-i*30;
   poly(g,'#0d383b',0,-h-115,w*.72,-h,w*.54,-h+6,w,-h+102,w*.65,-h+94,w*.7,-h+118,0,-h+97,-w,-h+103,-w*.58,-h+11,-w*.75,-h+19);
   poly(g,'#177064',0,-h-115,-w*.75,-h+19,-w*.51,-h+10,-w,-h+96,-w*.35,-h+52,-w*.5,-h+80,3,-h+12);
   poly(g,'#60a357',-w*.67,-h+3,0,-h-115,-w*.31,-h-25,-w*.24,-h-23,-w*.63,-h+42);
  }return c;
 }
 ink(g,'#41212a','M-26 0 Q-9 -360 27 -500L49 -500Q14 -340 26 0Z',5);
 ink(g,'#d47b34','M-21 -3 Q-7 -355 29 -500L38 -500Q3 -290 -6 -4Z');
 for(let j=0;j<18;j++){let y=-j*26,x=(j/18)**2*32;poly(g,'#552428',x-21,y,x+9,y-12,x-21,y-7)}
 g.translate(39,-496);
 for(let j=0;j<12;j++){
  g.save();g.rotate([.91,.55,.21,-.26,-.77,-1.17,-.87,-.34,.11,.42,.91,1.34][j]);let s=j%2?.85:1.05;g.scale(j<6?s:-s,s);
  let f=j%3===1?'#0e4742':'#092f35';
  ink(g,f,'M0 0 Q65 -126 225 -18L191 -18L205 -7L154 -12L154 3L127 -8L91 -2L82 -13L73 8L62 -5L40 13Z',3);
  ink(g,j%2?'#388250':'#73a343','M0 0 Q65 -111 214 -24 Q65 -79 0 0');
  for(let a=0;a<6;a++)poly(g,f,56+23*a,-18,80+21*a,-16,90+21*a,22-a*5);
  g.restore()
 }
 return c
}
function tower(index){
 let c=buffer(282,592),g=c.getContext('2d');let rng=randomStream(index+44);
 rect(g,'#14162e',25,64,232,530);rect(g,'#252644',29,69,147,525);rect(g,'#673b66',29,72,6,516);
 rect(g,'#161c36',54,33,132,31);rect(g,'#13182f',86,8,5,29);rect(g,'#f24748',86,4,5,5);
 for(let i=0;i<8;i++)for(let j=0;j<18;j++){
  rect(g,rng()>.61?(rng()>.42?'#ffd598':'#64cbe3'):'#2e3b58',41+i*27,82+27*j,13,11);
 }
 if(index%2){rect(g,'#0b1429',3,155,49,246);rect(g,'#fb476c',8,161,39,233);g.fillStyle='#fff4b5';g.font='33px Race';for(let j=0;j<4;j++)g.fillText('ĐÊM!'[j],16,214+j*47)}
 return c;
}
function marker(type){
 let c=buffer(132,230),g=c.getContext('2d');
 rect(g,'#172634',57,48,18,182);rect(g,'#fff3cf',60,48,7,182);
 if(type===0){
  rect(g,'#171a1a',5,9,122,126);rect(g,'#ffc62a',10,14,112,116);
  poly(g,'#131628',29,24,74,24,111,71,74,119,29,119,67,71);
 }else{
  poly(g,'#fff6ca',64,0,130,118,0,118);poly(g,'#d62618',64,5,126,115,5,115);poly(g,'#ffda46',64,23,111,106,20,106);rect(g,'#151928',60,54,10,30);rect(g,'#151928',60,89,10,10);
 }
 return c;
}
function carSprite(id,front,kind){
 let c=buffer(360,288),g=c.getContext('2d');
 let color=kind==='police'?'#f7efd5':['#f5be28','#3e9ac1','#ef5035','#ece8da','#65807c','#dc6125'][id%6],inkC='#0e1725',van=kind==='van',Y=van?5:53;
 g.lineJoin='round';
 for(let x of [22,280]){rect(g,inkC,x,210,58,71);rect(g,'#232334',x+8,243,42,28)}
 ink(g,color,'M20 158L46 '+(Y+14)+'Q50 '+Y+' 78 '+Y+'H282Q310 '+Y+' 314 '+(Y+14)+'L340 158L345 223L329 248H31L15 223Z',8);
 for(let x of [0,319]){rect(g,inkC,x,112,41,23);rect(g,color,x+6,115,28,10)}
 poly(g,inkC,36,148,57,Y+14,303,Y+14,324,148);
 poly(g,'#255075',47,139,64,Y+22,296,Y+22,313,139);
 poly(g,'#7bb5cd',66,Y+23,142,Y+23,72,139,47,139);
 poly(g,'#52829f',161,Y+23,183,Y+23,122,139,96,139);
 if(van)rect(g,inkC,176,Y+12,8,143-Y);
 rect(g,'#ffffff99',28,155,304,6);rect(g,'#111526',21,185,318,44);
 rect(g,'#00000050',25,229,310,16);rect(g,'#838594',19,235,320,10);
 for(let x of [29,245]){
  rect(g,front?'#ffef93':'#ea201a',x,190,86,31);
  rect(g,front?'#fffbe1':'#ff7050',x+6,194,73,12);
  rect(g,'#f69b1e',x+(x>80?66:0),190,21,30)
 }
 for(let j=0;j<3;j++)rect(g,'#424657',122,190+j*7,115,3);
 rect(g,'#ffeece',148,216,64,19);
 if(kind==='police'){
  rect(g,inkC,96,26,168,28);rect(g,'#fd343e',101,30,77,19);rect(g,'#4282f3',181,30,75,19);
  g.font='21px Race';g.fillStyle=inkC;g.fillText('TUẦN TRA',143,181);
 }
 return c;
}
const cache={};
function blossom(){
 const c=buffer(310,350),g=c.getContext('2d'),rand=randomStream(28);
 ink(g,'#4b2535','M133 348L151 239L61 170L138 202L94 113L160 183L211 70L180 199L264 144L187 228L171 348Z',4);
 for(let j=0;j<58;j++){
  let a=rand()*6.28,r=Math.sqrt(rand()),x=155+Math.cos(a)*r*128,y=104+Math.sin(a)*r*78;
  ellipse(g,'#a83f63',x,y+7,26,25);ellipse(g,'#ef7c98',x,y,26,22);ellipse(g,'#ffd3cd',x-5,y-12,19,13)
 }
 return c
}
function setupArt(){
 if(cache.road)return;
 cache.friends=[0,182,91,283].map(h=>paintSprite(pictures.rider,h));cache.players=bikes.map(b=>paintSprite(pictures.rider,b.hue));cache.foes=[0,186,310,99,230,22,276].map(h=>paintSprite(pictures.enemy,h));
 cache.blossom=blossom();cache.palm=palm();cache.pine=palm(true);cache.towers=[tower(0),tower(1),tower(2)];
 cache.sign=marker(0);cache.warn=marker(1);
 cache.road=buffer(384,384);let g=cache.road.getContext('2d'),rand=randomStream(5391);
 for(let i=0;i<4900;i++)rect(g,rand()<.51?'#ffedb521':'#080a1820',rand()*384,rand()*384,rand()*2+.4,rand()*3+.25);
 cache.texture=gfx.createPattern(cache.road,'repeat');
 cache.skies=[];
 for(let i=0;i<5;i++){
  let c=buffer(1700,566),q=c.getContext('2d');
  q.filter=['none','hue-rotate(-25deg) saturate(.86)','sepia(.6) saturate(1.85) hue-rotate(-34deg)','hue-rotate(29deg) brightness(.91)','hue-rotate(67deg) saturate(1.4) brightness(.65)'][i];q.drawImage(pictures.sky,0,0,c.width,c.height);q.filter='none';
  if(i===4){
   let dusk=q.createLinearGradient(0,0,0,566);dusk.addColorStop(0,'#080d2dfa');dusk.addColorStop(.63,'#271663c2');dusk.addColorStop(1,'#ca327e44');rect(q,dusk,0,0,1700,566);
   for(let x=0;x<1700;x+=30+rand()*40){let h=45+rand()*148;q.drawImage(cache.towers[Math.floor(rand()*3)],x,560-h,h*.6,h)}
  }
  cache.skies.push(c)
 }
}
let W=0,H=0,U=0,horizon=0,foot=0,shake=0,flash=0,particle=[],portrait=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderLimit=1.75,elapsedFrames=0,drawTime=0;
function adaptResolution(dt){
 if(dt<=0)return;
 drawTime+=dt;elapsedFrames++;
 if(drawTime<2)return;
 const fps=elapsedFrames/drawTime,actual=world.width/Math.max(1,W);
 elapsedFrames=0;drawTime=0;
 if(fps<35&&actual>.82){
  renderLimit=Math.max(.8,actual*.79);sizeGame()
 }
}
function sizeGame(){
 W=innerWidth;H=innerHeight;portrait=H>W;
 const scale=Math.max(.75,Math.min(devicePixelRatio||1,renderLimit,Math.sqrt(1540000/(W*H))));
 world.width=Math.round(W*scale);world.height=Math.round(H*scale);gfx.setTransform(scale,0,0,scale,0,0);
 horizon=H*(portrait?.397:.414);foot=H*(portrait?.795:.912);
 U=Math.min(W*.122,H*(portrait?.133:.154));
}
window.addEventListener('resize',sizeGame);sizeGame();
function impact(side,bad=false){
 if(!reduced)shake=bad?12:4;
 if(bad)flash=.29;
 for(let j=0;j<25;j++)particle.push({x:W*.5+side*.72*U,y:foot-1.38*U,vx:(Math.random()-.5)*7*U,vy:(Math.random()-.7)*6*U,life:Math.random()*.34+.08,col:j%2?'#fff9d2':'#ffad19'})
}
function burst(race,side){
 if(reduced)return;
 shake=7;
 for(let i=0;i<21;i++){
  let a=i*2.4,v=U*(3+i%4);
  particle.push({x:W/2+side*U,y:foot-1.42*U,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.23+i%4*.045,col:i%2?'#fff6bc':'#ff572b'})
 }
}
function drawBike(g,r,spr,x,y,u,own,aim,t){
 let f=r.fall,hit=r.hit>0?sin(r.hit/.31*PI):0;
 g.save();g.translate(x,y);g.scale(u,u);
 ellipse(g,'#0f1027a8',0,.005,.83,.118);
 if(f){g.rotate(r.side*(1.44*Math.min(1,f*2.5)));g.scale(.84,.84)}
 else g.rotate(clamp(r.lean,-1,1)*.32+(r.hurt>0?sin(t*48)*.1:0));
 if(!f&&(r.boss||own&&race.kit)){
  const tint=r.boss?leaders[race.level][3]:kits[race.kit][1];
  ellipse(g,tint+'69',0,-.09,.85,.2);
  for(let side of [-1,1]){
   let x=side*.41;poly(g,tint+'b0',x-.07,-.7,x+.06,-.7,x*1.3,r.boost?1.3:.26)
  }
 }
 if(r.evade)g.scale(1,1-.25*sin(r.evade/.42*PI));
 if(own&&r.boost){
  for(let side of [-1,1]){
   let b=.395*side,h=.26+.17*sin(t*67);
   poly(g,'#18daf5',b-.12,-.76,b+.11,-.76,b+.03*side,h);poly(g,'#ffe89c',b-.078,-.76,b+.078,-.76,b,h*.4-.26);
  }
 }
 const high=own?(portrait?2.39:2.12):2.05,wide=high*.667;
 if(hit>.01&&!f&&r.kick){
  g.save();g.scale(r.side,1);g.translate(.2,-1.01);g.rotate(.95-hit*1.12);
  ink(g,'#243044','M0 -.18 L.74 -.22 L1.47 -.14 L1.46 .14 L.72 .2 L0 .13Z',.055);
  ink(g,'#f53720','M.58 -.21L.83 -.21L.81 .13L.63 .14Z',.04);
  ink(g,'#141729','M1.32 -.15L1.49 -.35L1.65 -.31L1.68 .16L1.28 .17Z',.045);
  rect(g,'#ffe6bb',1.58,-.23,.06,.34);g.restore()
 }else if(hit>.01&&!f){
  g.save();g.scale(r.side,1);g.translate(.45,-1.52);g.rotate(-.19*hit);g.scale(hit*1.25+.25,1);
  ink(g,own?'#e92818':'#212438','M-.13 -.24 L.83 -.16L.84 .15L-.1 .12Z',.046);
  rect(g,'#fff0d5',.49,-.16,.085,.26);
  ink(g,'#121324','M.73 -.22L1.07 -.28L1.17 -.16L1.14 .01L1.05 .13L.74 .12Z',.05);rect(g,'#77747b',.86,-.21,.18,.05);g.restore()
 }
 if(r.safe>.4&&!f&&Math.floor(t*12)%2)g.globalAlpha=.69;
 g.drawImage(spr,-wide*.5,-high+sin(t*65)*.008,wide,high);
 if(r.boss&&!f){
  let h=-high-.25-(aim||r.wind?.58:0);
  g.save();g.translate(0,h);let k=clamp(19/u,.92,3);g.scale(k,k);
  ink(g,'#ffce21','M-.36 -.34 L-.15 -.18 L0 -.43 L.15 -.18 L.36 -.34 L.28 0 H-.28Z',.055);
  rect(g,'#101725',-.43,.05,.86,.13);rect(g,'#ff6c40',-.4,.08,.8*r.life/([4,9].includes(race.level)?4:3),.065);g.restore()
 }
 if(!own&&!f&&(aim||r.wind)){
  g.translate(0,-high-.34);
  ellipse(g,'#0d1423',0,0,.223,.223);
  ellipse(g,r.wind?'#f33827':'#ffc72b',0,0,.18,.18);
  if(r.wind){rect(g,'white',-.027,-.125,.054,.14);rect(g,'white',-.027,.055,.054,.05)}
  else{g.scale(.008,.008);g.translate(-16,-16);g.fillStyle='#131624';g.fill(new Path2D(icons.fist),'evenodd')}
 }
 g.restore()
}
const projectedCurve=new Float64Array(239);
function render(race,dt){
 let g=gfx,p=race.p,lv=race.level,t=race.time,z=p.z,deg=race.bend(z),night=lv===4||lv===7;
 shake=Math.max(0,shake-35*dt);flash=Math.max(0,flash-dt);
 let head=(race.road[Math.min(Math.floor(z),race.road.length-1)]||0);
 const zoom=reduced?0:race.zoom,center=W*.5,vanY=horizon-zoom*H*.022,span=foot-vanY,depth=(portrait?8.8:6.65)-zoom*.96,camera=p.x*(portrait?.8:.51)+(!reduced?p.lean*.17:0);
 const evt=race.event;
 g.save();
 if(shake>0)g.translate(sin(t*133)*shake,cos(t*117)*shake*.65);
 const skyH=Math.max(vanY+10,W*.375),skyW=skyH*3;
 let xscroll=clamp((lv>=5?[.50,.49,.79,.46,.57][lv-5]:portrait?.652:.51)+head*.21,.02,.98);
 if(lv>=5)g.drawImage(pictures.routes,0,sceneY[lv-5]+2,1024,302,-(skyW-W)*xscroll,vanY-skyH+4,skyW,skyH);
 else g.drawImage(cache.skies[lv],-(skyW-W)*xscroll,vanY-skyH+5,skyW,skyH);
 let ground=['#e6bb72','#628847','#eba253','#77935d','#3c3b55','#027c8a','#efbe37','#22266f','#70a038','#35476d'][lv],stripe=['#cf9958','#47703e','#d37b3b','#526e45','#2d2c43','#118fa1','#deb031','#333386','#529335','#394674'][lv];
 rect(g,ground,-12,vanY,W+24,H);
 let bend=0,lateral=0,road=projectedCurve,near=-depth*(1-span/(H+14-vanY)),draw=[];
 for(let i=0;i<=238;i++){bend+=race.bend(z+i);lateral+=bend;road[i]=lateral}
 function project(d,x=0){
  let a=Math.floor(Math.max(0,d)),q=depth/(depth+d),u=U*q,drift=d<=0?0:mix(road[a],road[a+1],d-a);
  return {x:center+(x-camera+drift)*u,y:vanY+span*q,u,d}
 }
 let line=Math.floor(z+218),end=Math.floor(z+near),curvePoints=[];
 // World-space ribbon. A single contour per material avoids seams on scaled canvases.
 for(let d=near;d<217;d+=d<24?3:d<75?6:12)curvePoints.push(project(d));
 curvePoints.push(project(218));
 function ribbon(l,r,c,h1=0,h2=0){
  let a=curvePoints[0],i;
  g.fillStyle=c;g.beginPath();g.moveTo(a.x+l*a.u,a.y-h1*a.u);
  for(i=1;i<curvePoints.length;i++){a=curvePoints[i];g.lineTo(a.x+l*a.u,a.y-h1*a.u)}
  for(i=curvePoints.length-1;i>=0;i--){a=curvePoints[i];g.lineTo(a.x+r*a.u,a.y-h2*a.u)}
  g.closePath();g.fill()
 }
 function stamp(l,r,j,k,c){
  if(k<=z+near||j>=z+197)return;
  let a=project(Math.max(near,j-z)),b=project(Math.min(k-z,203));
  poly(g,c,a.x+l*a.u,a.y,a.x+r*a.u,a.y,b.x+r*b.u,b.y,b.x+l*b.u,b.y);
 }
 if([0,3,5,7,9].includes(lv)){
  rect(g,lv===0?'#169d9f':lv===3?'#236b87':ground,-5,vanY,W+15,H-vanY);
  for(let j=0;j<24;j++){
   let b=project(3+((j*61-z*.3)%124+124)%124),x=(j*327%479)/479*W;
   if(lv!==9)rect(g,lv===7?'#ffb74ab0':'#fff0be7a',x,b.y,b.u*.94,1.6);
  }
  if(lv===0||lv===3)ribbon(-8.5,140,ground);
 }else{
  for(let j=Math.floor(end/12)*12;j<line-40;j+=12){
   let a=project(Math.max(j-z,near)),b=project(Math.max(near,j+5-z));
   if(a.y-b.y>.4)rect(g,stripe,-5,b.y,W+12,a.y-b.y)
  }
 }
 ribbon(-7.5,7.5,lv===1?'#a3975e':night?'#44465e':'#c9995c');
 ribbon(-6.3,6.3,night?'#42455e':'#e9cc91');
 ribbon(-5.82,5.82,'#fff0ca');
 ribbon(-5.4,5.4,night?'#25263c':'#50535e');
 for(let j=Math.floor(end/8)*8;j<line-22;j+=8){
  for(let k of [-5.82,5.38])stamp(k,k+.44,j,j+4,night?'#c43962':'#db4431');
  stamp(-5.4,5.4,j,j+4,'#0f122111')
 }
 for(let k of [-3.78,-1.26,1.26,3.78])ribbon(k-.38,k+.38,'#0d15231b');
 for(let k of [-5.12,5.12])ribbon(k-.077,k+.077,'#fff5d6');
 for(let k of [-.104,.104])ribbon(k-.05,k+.05,'#ffbf3e');
 for(let j=Math.floor(end/9)*9;j<line-26;j+=9){
  stamp(-2.59,-2.45,j,j+5,'#fef5dc');stamp(2.45,2.59,j,j+5,'#fef5dc')
 }
 let finish=race.stage.len;
 if(finish-z<190)for(let j=0;j<2;j++)for(let k=0;k<20;k++)stamp(-5+k*.5,-4.5+k*.5,finish-1+j,finish+j,(k+j)%2?'#fff5d9':'#090e22');
 g.save();g.beginPath();g.rect(0,vanY,W,H-vanY);g.clip();g.translate(0,(z*13)%384);rect(g,cache.texture,0,vanY-385,W,H+385);g.restore();
 if(lv===0||lv===3||night||lv===5||lv===9){
  let sides=lv===0?[-1]:[-1,1];
  for(let side of sides){
   let x=6.42*side;ribbon(x,x,'#192033',.71,.46);ribbon(x,x,night?'#f35595':'#ffefd1',.7,.63);ribbon(x,x,night?'#445276':'#9e9fa8',.61,.53);
  }
 }
 for(let j=Math.ceil((z+near)/5)*5;j<z+142;j+=5)for(let side of [-1,1])draw.push({kind:'post',side,...project(j-z,6.24*side)});
 for(let j=Math.ceil((z+near)/17)*17;j<line;j+=17){
  let n=Math.abs(Math.floor(j/17));for(let side of [-1,1]){
    if(n%6===3)draw.push({kind:'sign',side,...project(j-z,side*6.65)});
    else if(lv>=5||night||side===1||lv===1||lv===2||n%4===0)
     draw.push({kind:'tree',side,n,...project(j-z,side*((side===-1&&(lv===0||lv===3))?7.1:7.28+(n*13%5)*.74))});
  }
 }
 if(evt?.type==='narrow'){
  for(let d=Math.ceil((z+near)/7)*7;d<z+158;d+=7){
   const k=clamp((evt.age-1.2+(d-z)/Math.max(18,p.v))*1.25,0,1);
   for(let side of [-1,1])draw.push({kind:'cone',...project(d-z,side*(5.3-k*1.52))})
  }
 }
 const target=race.target(),playerX=center+(p.x-camera)*U;
 for(let o of race.cars)if(o.z-z>near&&o.z-z<208)draw.push({kind:'car',o,...project(o.z-z,o.x)});
 for(let r of race.rivals)if(r.z-z>near&&r.z-z<208)draw.push({kind:'bike',r,...project(r.z-z,r.x)});
 for(let finish of [0,race.stage.len]){
  let d=finish-z;
  if(d>=near&&d<200)draw.push({kind:'gate',finish,...project(d)})
 }
 draw.push({kind:'hero',...project(0,p.x)});
 draw.sort((a,b)=>b.d-a.d);
 for(let a of draw){
  let {x,y,u,kind,side,n}=a;
  if(kind!=='gate'&&(x<-u*5||x>W+u*5))continue;
  if(kind==='hero'||kind==='bike'){
   let own=kind==='hero';
   drawBike(g,own?p:a.r,race.online?cache.friends[(own?p:a.r).id]:own?cache.players[race.bike]:cache.foes[a.r.id],x,y,u,own,target===a.r,t);
   if(race.online&&!own&&a.d<70){
    const f=clamp(u*.34,12,19),h=f*1.6,ty=y-u*2.6-h-(a.r.id%2)*h*.8;
    g.save();g.font='bold '+f+'px Arial';g.textAlign='center';
    const w=Math.min(g.measureText(a.r.name).width+16,130),tx=clamp(x,w/2+4,W-w/2-4);
    rect(g,'#071526ed',tx-w/2,ty,w,h);rect(g,RoadNet.colors[a.r.id],tx-w/2,ty+h-3,w*a.r.life/100,3);
    g.fillStyle='#fff7df';g.fillText(a.r.name,tx,ty+f*1.09,w-8);g.restore()
   }
  }else if(kind==='cone'){
   poly(g,'#ff5814',x-u*.32,y,x,y-u*1.32,x+u*.32,y);rect(g,'#fff6d5',x-u*.15,y-u*.68,u*.30,u*.21);rect(g,'#201925',x-u*.4,y-u*.1,u*.8,u*.1)
  }else if(kind==='post'){
   rect(g,'#141e2d',x-u*.09,y-.88*u,.18*u,.88*u);rect(g,'#eee7ca',x-u*.085,y-.84*u,.135*u,.51*u);rect(g,'#d54228',x-u*.092,y-.88*u,.18*u,.2*u);
  }else if(kind==='tree'){
   let h=u*(night?10+n%6:5.7+n%4),w=h*(night?.55:.68);
   if(lv===5||lv===7){
    if(n%2===0)continue;
    let l=lv===7?'#ffc342':'#f4eee1';
    rect(g,'#182b47',x-.058*u,y-4.3*u,.116*u,4.3*u);
    rect(g,l,x-.052*u,y-4.26*u,.043*u,4.21*u);
    poly(g,'#162c46',x-.06*u,y-4.12*u,x+.06*u,y-4.29*u,x-side*.94*u,y-4.63*u,x-side*1.0*u,y-4.48*u);
    ellipse(g,l,x-side*.9*u,y-4.5*u,u*.36,u*.095);
    if(lv===7)ellipse(g,'#ffc34238',x-side*.9*u,y-4.5*u,u*.51,u*.43);
    continue;
   }
   if(lv===9){
    let h=u*(side===-1?1.3:3+(n%4)),w=u*(2+n%3);
    poly(g,'#2b324e',x-w*.52,y,x-w*.35,y-h*.75,x+w*.04,y-h,x+w*.45,y-h*.64,x+w*.58,y);
    poly(g,'#784659',x-w*.52,y,x-w*.35,y-h*.75,x+w*.04,y-h,x-w*.12,y-h*.48,x-w*.21,y-h*.43,x-w*.25,y);
    poly(g,'#de8157',x-w*.35,y-h*.75,x+w*.04,y-h,x-w*.26,y-h*.65,x-w*.48,y-h*.12);continue
   }
   if(lv===8){w=4.1*u;h=4.8*u}
   if(lv===6&&n%3!==1)continue;
   let img=lv===8?cache.blossom:night?cache.towers[n%3]:lv===1||lv===3?cache.pine:cache.palm;
   if(lv===2&&n%3!==2){h*=.31;w*=.7;poly(g,'#944327',x-w*.61,y,x-w*.46,y-h*.62,x+.02*w,y-h,x+w*.47,y-h*.69,x+w*.67,y);poly(g,'#ffc266',x-w*.61,y,x-w*.46,y-h*.62,x+.02*w,y-h,x+w*.08,y-h*.5,x-w*.27,y-h*.45,x-w*.35,y)}
   else g.drawImage(img,x-w*.5,y-h,w,h);
  }else if(kind==='sign'){
   let cur=race.bend(z+a.d+28);
   g.save();g.translate(x,y);g.scale(cur<0?-1:1,1);g.drawImage(abs(cur)>.0014?cache.sign:cache.warn,-u*.64,-2.23*u,u*1.28,2.23*u);g.restore()
  }else if(kind==='car'){
   let o=a.o,key='car'+o.kind+(o.id%6)+o.front;
   if(!cache[key])cache[key]=carSprite(o.id,o.front,o.kind);
   ellipse(g,'#12162caa',x,y,1.22*u,.14*u);
   g.drawImage(cache[key],x-1.06*u,y-1.69*u,u*2.12,u*1.69);
   if(abs(o.x-p.x)<1.43&&a.d>1&&a.d<(p.v-o.v)*1.28&&!p.fall){
    const sz=clamp(u*.51,10,19),yy=y-1.77*u-sz-3;
    poly(g,'#1b1827',x,yy-sz-4,x+sz+4,yy+sz+2,x-sz-4,yy+sz+2);
    poly(g,'#ffce2d',x,yy-sz,x+sz,yy+sz,x-sz,yy+sz);
    rect(g,'#131421',x-sz*.11,yy-sz*.25,sz*.22,sz*.64);
    rect(g,'#131421',x-sz*.11,yy+sz*.51,sz*.22,sz*.22);
   }
   if(o.kind==='police'){let k=Math.floor(t*6)%2;ellipse(g,k?'#ff2a47ab':'#55ccffbc',x+u*(k?-.26:.26),y-1.47*u,.39*u,.21*u)}
  }else if(kind==='gate'&&a.finish){
   for(let s of [-1,1])rect(g,'#161727',x+5.59*u*s-.14*u,y-5.59*u,.28*u,5.59*u);
   rect(g,'#141725',x-5.9*u,y-5.82*u,u*11.8,1.41*u);
   for(let i=0;i<28;i++)for(let j=0;j<3;j++)if((i+j)%2)rect(g,'#fff5cf',x+(-5.83+.415*i)*u,y-(5.73-.411*j)*u,.42*u,.413*u);
   rect(g,'#e63422',x-1.61*u,y-5.95*u,u*3.22,1.68*u);
   g.fillStyle='white';g.textAlign='center';g.font=u+'px Race';g.fillText('ĐÍCH',x,y-4.77*u)
  }
 }
 if(evt?.type==='chase'){
  for(let side of [-1,1]){
   let x=center+side*center,gradient=g.createLinearGradient(x,0,x-side*W*.21,0);
   gradient.addColorStop(0,side<0?'#ff2d42':'#218bff');gradient.addColorStop(1,'transparent');
   g.globalAlpha=reduced?.28:.37+side*.15*sin(t*7);rect(g,gradient,0,0,W,H)
  }g.globalAlpha=1
 }
 if((p.boost||p.v>39)&&!reduced){
  g.globalAlpha=.18+zoom*.82;
  let f=t*(1.8+zoom*1.65);
  for(let j=0;j<(renderLimit<1.1?18:36);j++){
   let k=(j*.37+f)%1,bx=(j%2?-1:1)*W*(.4+.25*sin(j*7)),by=H*(.34+.4*cos(j*77));
   poly(g,j%2?'#a8ffff99':'#ffffdf70',center+bx*k,vanY+by*k,center+bx*(k+.18),vanY+by*(k+.18)+1.5,center+bx*(k+.18),vanY+by*(k+.18)-1)
  }
 }
 g.globalAlpha=1;if(p.boost||abs(p.x)>5||p.fall){
  for(let i=0;i<9;i++){let a=(i*.15+t*2.4)%1;ellipse(g,p.boost?'#66f8ff5c':'#fff0c155',playerX+sin(i*4.35)*a*.78*U,foot+a*.45*U,a*U*.17,a*U*.085)}
 }
 for(let s of particle){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=dt*U*14;poly(g,s.col,s.x,s.y,s.x+s.vx*.044,s.y+s.vy*.044,s.x+4,s.y+3)}
 particle=particle.filter(a=>a.life>0);
 if(flash>0)rect(g,'rgba(245,47,18,'+flash+')',-20,-20,W+40,H+40);
 g.restore();
}
