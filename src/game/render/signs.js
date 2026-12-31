// Biển neon tiếng Việt và hologram, vẽ một lần vào atlas.
{
 const T=THREE;
 const vertical=['PHỞ','CÀ PHÊ','KARAOKE','BÚN BÒ','SỬA XE','BÁNH MÌ','BIA HƠI','TRÀ ĐÁ','ỐC ĐÊM','XÔI GÀ','CHÈ','LẨU DÊ','HỚT TÓC','RỬA XE','CƠM TẤM','NHÀ NGHỈ'];
 const wide=['TRÀ SỮA 24H','VÁ XE TẠI CHỖ','GIẢM TỐC ĐỘ','ĐÍCH','XUẤT PHÁT','ĐỘ XE CHÍNH HÃNG','HỦ TIẾU GÕ','›››››','‹‹‹‹‹','CẢNH BÁO','TẠP HÓA CÔ BA','NƯỚC MÍA SIÊU SẠCH','ĂN ĐÊM','GIAO HÀNG','QUÁN ỐC NEON','ĐƯỜNG CONG'];
 R3.signIndex=Object.fromEntries(wide.map((w,i)=>[w,i]));
 const inks=['#ff3d8b','#27e9ff','#ffe13a','#ff6a2a','#7dff8a','#c98bff','#ff4040','#ffffff'];
 R3.makeSigns=()=>{
  if(R3.signTex)return;
  const [c,g]=R3.canvas(2048,1024);g.fillStyle='#04050a';g.fillRect(0,0,2048,1024);g.textAlign='center';g.textBaseline='middle';
  const glowText=(s,x,y,ink,size)=>{g.font='700 '+size+'px Neon,Race,sans-serif';g.shadowColor=ink;g.shadowBlur=size*.35;g.fillStyle=ink;g.fillText(s,x,y);g.shadowBlur=0;g.fillStyle='#ffffffb0';g.fillText(s,x,y);g.fillStyle=ink;g.globalAlpha=.55;g.fillText(s,x,y);g.globalAlpha=1};
  vertical.forEach((s,i)=>{
   const x=i*128,ink=inks[i%8];g.save();g.beginPath();g.rect(x,0,128,512);g.clip();
   g.fillStyle=i%3?'#0a0a14':ink+'2b';g.fillRect(x+4,4,120,504);g.strokeStyle=inks[(i+3)%8];g.lineWidth=5;g.shadowColor=g.strokeStyle;g.shadowBlur=14;g.strokeRect(x+11,11,106,490);g.shadowBlur=0;
   const words=s.split(' '),chars=words.length>1&&words.every(w=>w.length<=4)?words:[...s.replace(' ','')];
   const stack=chars.length>1&&chars.some(w=>w.length>1);
   chars.forEach((ch,k)=>glowText(ch,x+64,(k+.5)*(452/chars.length)+30,ink,stack?[0,0,60,50,40][ch.length]||38:Math.min(88,400/chars.length)));g.restore()
  });
  wide.forEach((s,i)=>{
   const x=(i%4)*512,y=512+(i>>2)*128,ink=s==='CẢNH BÁO'||s==='GIẢM TỐC ĐỘ'?'#ffb020':inks[(i*3+1)%8];
   g.fillStyle='#090a14';g.fillRect(x+3,y+3,506,122);g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(x+9,y+9,494,110);
   g.font='700 70px Neon,Race';let size=70;while(g.measureText(s).width>450&&size>24){size-=3;g.font='700 '+size+'px Neon,Race'}glowText(s,x+256,y+68,ink,size)
  });
  // Lưới LED để biển trông như màn hình thật khi lại gần.
  g.fillStyle='#0000002e';for(let y=0;y<1024;y+=4)g.fillRect(0,y,2048,1);
  R3.signTex=new T.CanvasTexture(c);R3.signTex.colorSpace=T.SRGBColorSpace;R3.signTex.anisotropy=4;
  const [h,k]=R3.canvas(2048,1024);R3.holoArt(k);R3.holoTex=new T.CanvasTexture(h);R3.holoTex.colorSpace=T.SRGBColorSpace
 };
 R3.holoArt=g=>{
  const at=(i,f)=>{g.save();g.translate(i*512+256,512);g.lineCap='round';g.lineJoin='round';f();g.restore()},glow=(c,w,b=22)=>{g.strokeStyle=c;g.lineWidth=w;g.shadowColor=c;g.shadowBlur=b};
  at(0,()=>{ // Hoa sen
   for(let ring=0;ring<3;ring++)for(let i=0;i<=6+ring*2;i++){
    const n=6+ring*2,a=(i/n-.5)*(1.5+ring*.75),L=300-ring*36;g.save();g.translate(0,150);g.rotate(a);glow(ring%2?'#ff5fb2':'#ff9ad5',5);g.fillStyle=ring%2?'#ff2f9a26':'#ff86c81f';
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-78,-L*.35,-56,-L*.8,0,-L);g.bezierCurveTo(56,-L*.8,78,-L*.35,0,0);g.fill();g.stroke();g.restore()
   }
   glow('#59ffd0',5);for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,190+i*42,210-i*50,26-i*5,0,0,PI*2);g.stroke()}
  });
  at(1,()=>{ // Hai cá chép
   for(const s of [1,-1]){g.save();g.scale(s,s);g.translate(-20,-150);g.rotate(-.35);glow(s>0?'#ff7a2a':'#2fe6ff',6);g.fillStyle=s>0?'#ff6a1e2e':'#1fd8ff26';
    g.beginPath();g.moveTo(-170,40);g.bezierCurveTo(-120,-70,40,-110,150,-10);g.bezierCurveTo(60,80,-80,110,-170,40);g.fill();g.stroke();
    g.beginPath();g.moveTo(-165,40);g.bezierCurveTo(-240,-20,-230,-80,-250,-110);g.bezierCurveTo(-190,-60,-180,-20,-165,40);g.bezierCurveTo(-240,70,-240,130,-262,150);g.bezierCurveTo(-200,120,-170,90,-165,40);g.fill();g.stroke();
    g.lineWidth=3;for(let i=0;i<5;i++)for(let j=0;j<3;j++){g.beginPath();g.arc(-90+i*38+(j%2)*18,-20+j*26,18,-1.2,1.2);g.stroke()}
    g.beginPath();g.arc(112,-18,7,0,PI*2);g.stroke();g.beginPath();g.moveTo(-10,-72);g.quadraticCurveTo(-50,-150,-90,-130);g.lineTo(-70,-54);g.stroke();g.restore()}
  });
  at(2,()=>{ // Mặt trống đồng
   glow('#ffd23a',5);for(const r of [228,206,168,150,104,92]){g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
   g.fillStyle='#ffc62a33';g.beginPath();for(let i=0;i<28;i++){const a=i/28*PI*2,r=i%2?34:88;g.lineTo(sin(a)*r,-cos(a)*r)}g.closePath();g.fill();g.stroke();
   g.lineWidth=3;for(let i=0;i<72;i++){const a=i/72*PI*2;g.beginPath();g.moveTo(sin(a)*208,cos(a)*208);g.lineTo(sin(a+.04)*226,cos(a+.04)*226);g.stroke()}
   for(let i=0;i<10;i++){g.save();g.rotate(i/10*PI*2);g.translate(0,-187);glow('#ffe88a',4,14);g.beginPath();g.moveTo(-34,6);g.quadraticCurveTo(-6,-14,14,-2);g.lineTo(38,-8);g.moveTo(-4,-4);g.lineTo(-22,-16);g.moveTo(0,2);g.lineTo(-10,15);g.stroke();g.restore()}
   for(let i=0;i<24;i++){const a=i/24*PI*2;g.beginPath();g.arc(sin(a)*127,cos(a)*127,9,0,PI*2);g.stroke()}
  });
  at(3,()=>{ // Tô phở bốc khói
   glow('#27e9ff',7);g.fillStyle='#1fd8ff1f';g.beginPath();g.moveTo(-200,20);g.bezierCurveTo(-180,200,-90,230,0,230);g.bezierCurveTo(90,230,180,200,200,20);g.closePath();g.fill();g.stroke();
   g.beginPath();g.ellipse(0,20,200,44,0,0,PI*2);g.stroke();glow('#ffe13a',5);for(let i=0;i<7;i++){g.beginPath();g.moveTo(-140+i*18,14);g.bezierCurveTo(-90+i*20,48,-30+i*20,-10,40+i*14,26);g.stroke()}
   glow('#ff3d8b',8);for(const x of [0,26]){g.beginPath();g.moveTo(60+x,10);g.lineTo(190+x,-230+x*.4);g.stroke()}
   glow('#7dff8a',5);for(let i=0;i<4;i++){g.beginPath();g.ellipse(-100+i*30,4+i%2*12,17,8,i,0,PI*2);g.stroke()}
   glow('#ffffff',5);for(let i=0;i<3;i++){g.beginPath();g.moveTo(-100+i*70,-50);g.bezierCurveTo(-150+i*70,-110,-50+i*70,-150,-100+i*70,-220);g.stroke()}
   glow('#ff3d8b',4);g.font='italic 700 92px Neon,Race';g.textAlign='center';g.fillStyle='#ff9ac4';g.fillText('PHỞ 24H',0,350)
  })
 };
}
