// Địa hình và cách xếp danh thắng của từng chặng. Model lấy từ gói Blender (R3.model).
{
 const T=THREE;
 const grid=(()=>{const R=R3.rand(4177);return Float32Array.from({length:4096},()=>R())})();
 const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),g=(p,q)=>grid[((q&63)<<6)+(p&63)];return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)};
 const S01=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},fbm=(x,y)=>vn(x,y)*.6+vn(x*2.1+9,y*2.1)*.28+vn(x*4.3,y*4.3+5)*.12;
 // Độ cao đất tại vị trí dọc s, ngang x (âm là trái). Trả về null nếu bên đó là nước.
 const land=[
  (s,x)=>x>0?.06:-.12-S01(8.8,36,-x)*2.6-.12*vn(s*.09,x*.12),
  (s,x)=>{const a=abs(x);return -.1+S01(9,60,a)*(5+15*fbm(s*.012+(x>0?40:0),a*.02))+S01(8,14,a)*(vn(s*.11,a*.13)-.4)*1.4},
  (s,x)=>{const a=abs(x),k=s*.0165+(x>0?31:0)+a*.012,r=1-abs(vn(k,a*.022+3)*2-1);return -.1+S01(8.5,46,a)*(1.5+17*r*r)+S01(8,16,a)*vn(s*.07,a*.1)*1.1},
  (s,x)=>{const a=abs(x);if(x<0)return .05-S01(7.6,13,a)*7-S01(12,40,a)*20-S01(8,16,a)*3*vn(s*.08,a*.2);return -.1+S01(8,17,a)*(5+7*vn(s*.045,2))+S01(13,60,a)*(18+26*fbm(s*.014,a*.03))+S01(8,20,a)*3*(vn(s*.13,a*.16)-.5)},
  ()=>.08,null,
  (s,x)=>{const a=abs(x);return -.12-S01(7.6,9.6,a)*.55},
  null,
  (s,x)=>{const a=abs(x),q=x>0?17:0;return -.1+S01(9,30,a)*(2+9*fbm(s*.021+q,a*.035))+S01(26,80,a)*(3+15*vn(s*.012+q,a*.018))},
  (s,x)=>{const a=abs(x);if(x<0)return .1-S01(7.8,15,a)*(9+4*vn(s*.06,1))-S01(14,58,a)*(25+4*vn(s*.02,a*.03))-S01(8.6,20,a)*3*(vn(s*.11,a*.13)-.4)+S01(142,245,a)*(95+90*fbm(s*.009,a*.013));return -.1+S01(8.2,13,a)*(8+9*vn(s*.05,7))+S01(12,34,a)*(24+20*fbm(s*.022,a*.05))+S01(30,80,a)*(20+34*vn(s*.012,a*.02))+S01(8.5,18,a)*5*(vn(s*.14,a*.17)-.5)}
 ];
 R3.landAt=(level,s,x)=>land[level]?land[level](s,x):0;
 // Lưới địa hình hai bên đường, bước dọc 6 m, dày ở gần và thưa dần ra xa.
 R3.terrain=(level,path,z0,z1,side)=>{
  if(!land[level])return null;
  const flat=level===4,xs=level===9&&side<0?[6.3,7.4,8.6,10.2,12.5,16,21,28,38,52,75,110,140,158,178,200,225,260]:flat?[6.3,30,130]:[6.3,7.6,9,10.8,13,16,20,25.5,33,44,60,84,116],step=flat?14:R3.tier===0?8:5.5,rows=Math.ceil((z1-z0)/step),n=xs.length,pos=new Float32Array((rows+1)*n*3),nor=new Float32Array(pos.length),rd=new Float32Array((rows+1)*n*2),idx=[],p={},q={};
  for(let i=0;i<=rows;i++){const s=Math.min(z1,z0+i*step);for(let j=0;j<n;j++){
   const k=i*n+j,x=xs[j]*side,h=j?land[level](s,x):-.03;path.at(s,x,0,p);pos.set([p.x,h,p.z],k*3);rd.set([x,s],k*2);
   // Pháp tuyến từ hàm độ cao, xoay theo hướng đường
   const e=.8,dx=(land[level](s,x+e*side)-land[level](s,x-e*side))/(2*e)*side,dz=(land[level](s+e,x)-land[level](s-e,x))/(2*e),l=Math.hypot(dx,1,dz),c=cos(p.h),v=sin(p.h);
   nor.set([(-dx*c-dz*v)/l,1/l,(-dx*v+dz*c)/l],k*3)
  }}
  for(let i=0;i<rows;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;side>0?idx.push(a,b,d,a,d,c):idx.push(a,d,b,a,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('rd',new T.BufferAttribute(rd,2));g.setIndex(idx);return g
 };

 // --- Xếp cảnh. k = công cụ do world.js đưa vào: put (gần, lặp nhiều), far (công trình lớn nhìn từ xa) ---
 const every=(a,b,d,f)=>{for(let z=a,i=0;z<b;z+=d,i++)f(z,i)};
 R3.arrange=[
  k=>{ // Nha Trang: bãi cát, dừa, dù lá bên trái; khách sạn bên phải; cáp treo và Tháp Trầm Hương
   const {put,far,R,end,len}=k;
   every(-60,end,13,(z,i)=>{put(i%3?'palmA':'palmB',z+R()*4,-8.6-R()*1.4,{s:.82+R()*.25,turn:2.2+R()*1.6});if(i%2)put('palmB',z+5,-14-R()*7,{s:.8+R()*.3,turn:R()*6});put('palmA',z+R()*3,8.7,{s:.72+R()*.2,turn:R()*6})});
   every(-40,end,17,z=>put('parasol',z+R()*5,-13.5-R()*6,{turn:PI/2+R()*.5-.25,s:1.15}));every(10,end,46,z=>put('thung',z+R()*20,-22-R()*4,{turn:R()*6,s:1.3}));every(30,end,82,z=>put('fishboat',z+R()*30,-40-R()*46,{y:-1.5,turn:R()*6,s:1.5}));
   every(-50,end,29,(z,i)=>put('hotel',z,33+(i%3)*9+R()*4,{s:.8+R()*.5,sy:.7+R()*.75}));every(-40,end,15,z=>put('palmA',z+R()*6,15+R()*2,{s:.8+R()*.2,turn:R()*6}));k.skyline(1,-60,end,80,.7);
   far('tramhuong',130,-21,{s:1.15,turn:.3});far('ponagar',len*.42,29,{s:1,y:4});far('tramhuong',len*.74,-21,{s:1.15,turn:.3});
   // Cáp treo Vinpearl chạy dọc vịnh
   every(40,end,190,z=>far('cablepylon',z,-118,{y:-1,s:1.35,face:'back'}));every(20,end,38,z=>far('cabin',z,-114+(R()<.5?0:-9),{y:51,s:2.3,face:'back'}));k.cable(-118,58)
  },
  k=>{ // Đà Lạt: rừng thông dày, cẩm tú cầu, biệt thự, nhà kính
   const {put,far,R,end,len,low}=k;
   for(const s of [-1,1]){every(-70,end,low?9:4.4,z=>{const x=s*(11+R()*R()*46);put(R()<.5?'pineA':'pineB',z+R()*4,x,{s:.8+R()*.5,turn:R()*6})});every(-60,end,9,z=>R()<.7&&put('hydrangea',z+R()*5,s*(8.3+R()*1.3),{s:.7+R()*.5,turn:R()*6}))}
   far('conga',150,-24,{s:1.05,turn:.35});far('gadalat',len*.36,31,{s:1.1});far('conga',len*.7,-24,{s:1.05,turn:.35});every(230,end,190,(z,i)=>far('villa',z+R()*40,(i%2?-1:1)*(21+R()*6),{s:1.05}));every(70,end,150,(z,i)=>far('nhakinh',z+R()*30,(i%2?1:-1)*(27+R()*8),{s:.9}))
  },
  k=>{ // Mũi Né: đồi cát, thanh long chong đèn, cột đất đỏ, hải đăng, điện gió
   const {put,far,R,end,len}=k;
   every(-50,end,8.5,(z,i)=>Math.floor((z+400)/190)%2&&[0,1,2].forEach(r=>put('thanhlong',z,(Math.floor((z+400)/380)%2?1:-1)*(12+r*4.4),{s:.95})));
   for(const s of [-1,1]){every(-60,end,7,z=>put('cobui',z+R()*6,s*(7.7+R()*8),{s:.8+R()*.9,turn:R()*6}));every(-40,end,31,z=>put('dadoA',z+R()*20,s*(9+R()*7),{s:.35+R()*.7,turn:R()*6}))}
   every(70,end,170,(z,i)=>far('doido',z+R()*40,(i%2?-1:1)*(19+R()*5),{s:.9+R()*.5,turn:R()*6}));every(40,end,88,(z,i)=>{const x=(i%2?-1:1)*(58+R()*40),y=R3.landAt(2,z,x)-1,s=.95+R()*.25;far('turbine2',z,x,{y,s,face:'back'});far('blades',z,x,{y:y+46.8*s-30*s*.82,dz:3.4*s,s:s*.82,face:'back'})});
   far('pochsanu',165,-27,{s:1.15,y:2.5});far('haidang',len*.4,38,{s:1.1});far('pochsanu',len*.66,27,{s:1.15,y:2.5});every(110,end,64,z=>put('palmA',z,(R()<.5?-1:1)*(9.5+R()*4),{s:.8,turn:R()*6}))
  },
  k=>{ // Hải Vân: vách núi phải, vực biển trái, tàu hỏa trên cầu cạn, Hải Vân Quan
   const {put,far,R,end,len,low}=k;
   every(-70,end,low?9:5,z=>{put('cayrung',z+R()*4,12+R()*R()*34,{s:.8+R()*.7,turn:R()*6});if(R()<.55)put('cayrung',z,-10-R()*9,{s:.7+R()*.5,turn:R()*6})});every(-50,end,24,z=>put('vachda',z+R()*8,16+R()*6,{s:.55+R()*.45,sy:.5+R()*.6,turn:R()*6}));every(-40,end,12,z=>put('dareu',z+R()*6,8.6+R()*1.6,{s:.4+R()*.55,turn:R()*6}));
   far('haivanquan',170,21,{s:1.25,y:3.5,turn:-.25});far('locot',len*.3,15,{s:1,y:5});far('haivanquan',len*.62,21,{s:1.25,y:3.5,turn:-.25});every(-60,end,14,z=>put('cauray',z,-34,{y:-5}));every(120,end,430,z=>far('tau',z,-34,{y:-4.5}));every(60,end,120,z=>put('fishboat',z,-80-R()*50,{y:-26.4,turn:R()*6,s:1.8}))
  },
  k=>{ // Sài Gòn: nhà ống, dây điện, metro trên cao, chợ Bến Thành, Đức Bà, hai tháp
   const {put,far,R,end,len,sign,board,holo,tower}=k,gapAt=[[115,165],[len*.34-34,len*.34+34],[len*.62-24,len*.62+24]],free=(z,s)=>gapAt.some(([a,b],i)=>z>a&&z<b&&s===(i===1?-1:1));
   for(const s of [-1,1]){for(let z=-70;z<end;z+=4.55){if(free(z,s))continue;put('ong'+Math.floor(R()*4),z,s*(9.7+R()*.4),{sy:.94+R()*.2});if(R()>.5)sign(z+1.9,s*(8.05+R()*.5),4.2+R()*4,2.6+R()*1.8);if(R()>.9)board(['TRÀ SỮA 24H','VÁ XE TẠI CHỖ','ĐỘ XE CHÍNH HÃNG','HỦ TIẾU GÕ','TẠP HÓA CÔ BA','NƯỚC MÍA SIÊU SẠCH','ĂN ĐÊM','QUÁN ỐC NEON'][Math.floor(R()*8)],z,s*9.0,3.7,4.1,'in')}every(-60,end,24,z=>put('cotdien',z,s*7.55,{face:'back'}))}
   k.skyline(-1,-70,end,30);k.skyline(1,-70,end,34);far('benthanh',140,19,{s:1.05});far('ducba',len*.34,-20,{s:1.1});far('benthanh',len*.62,19,{s:1.05});far('bitexco',260,-62,{s:1,face:'back',turn:.4});far('landmark',470,74,{s:1,face:'back'});far('bitexco',len*.55,66,{s:1,face:'back'});far('landmark',len*.8,-78,{s:1,face:'back'});
   every(-60,end,24,z=>put('metro',z,-22.5,{face:'back'}));every(80,end,310,z=>far('metrotrain',z,-22.5,{y:10.1,face:'back'}));for(let z=90;z<end;z+=120+R()*60)holo(z,17+R()*4,15+R()*6,14+R()*6)
  },
  k=>{ // Hạ Long: chạy giữa vịnh, núi đá dựng đứng, du thuyền buồm, cầu dây văng
   const {put,far,R,end,len}=k;
   for(const s of [-1,1]){every(-60,end,42,z=>put(['daA','daB','daC'][Math.floor(R()*3)],z+R()*24,s*(34+R()*30),{y:-7.6,s:1+R()*.9,turn:R()*6}));every(-60,end,52,z=>far(['daA','daB'][Math.floor(R()*2)],z+R()*30,s*(105+R()*80),{y:-7.6,s:2+R()*1.6,turn:R()*6}))}
   every(70,end,130,(z,i)=>far('duthuyen',z+R()*40,(i%2?-1:1)*(23+R()*9),{y:-7.3,s:1.1,turn:R()*.8-.4,face:'back'}));every(30,end,75,z=>put('beca',z+R()*20,(R()<.5?-1:1)*(17+R()*8),{y:-7.1,turn:R()*6}));every(40,end,60,z=>put('fishboat',z,(R()<.5?-1:1)*(16+R()*30),{y:-7.5,turn:R()*6}));
   for(const f of [.055,.34,.66,.93])far('baichay',f<.1?175:len*f,0,{face:'back',s:1.06});far('trongmai',115,-24,{y:-7.2,s:1.5,turn:.5});far('trongmai',len*.5,25,{y:-7.2,s:1.6,turn:-.5})
  },
  k=>{ // Ninh Bình: ruộng lúa, trâu, cây rơm, cổng tam quan, bảo tháp
   const {put,far,R,end,len}=k;
   for(const s of [-1,1]){every(-60,end,74,z=>put(['daA','daB','daC'][Math.floor(R()*3)],z+R()*36,s*(56+R()*44),{y:-1.2,s:1.1+R()*1.2,turn:R()*6}));every(-40,end,58,z=>R()<.75&&put('tre',z+R()*20,s*(9.6+R()*2),{s:.8+R()*.35,turn:R()*6}));every(-30,end,47,z=>R()<.6&&put('cayrom',z+R()*20,s*(12+R()*14),{y:-.7,s:.85+R()*.4}))}
   every(40,end,92,z=>put('trau',z+R()*30,(R()<.5?-1:1)*(11.5+R()*7),{y:-.7,s:1.25,turn:R()*6}));every(60,end,70,z=>put('nongdan',z+R()*30,(R()<.5?-1:1)*(12+R()*12),{y:-.65,s:1.15,turn:R()*6}));every(100,end,110,z=>put('dolua',z,(R()<.5?-1:1)*(18+R()*6),{y:-.6,turn:R()*6}));every(20,end,83,z=>put('palmB',z,(R()<.5?-1:1)*(10+R()*3),{s:.85,turn:R()*6}));
   for(const f of [.04,.37,.7])far('tamquan',f<.1?120:len*f,0,{face:'back'});far('baidinh',215,34,{y:-.6,s:1.1});far('baidinh',len*.52,-36,{y:-.6,s:1.2});far('baidinh',len*.84,35,{y:-.6,s:1.1})
  },
  k=>{ // Đà Nẵng: cầu Rồng thép vàng, vòng quay, cầu cánh buồm, thành phố bên sông
   const {put,far,R,end,len,tower,holo}=k;
   for(const s of [-1,1]){every(-60,end,30,z=>tower(z+R()*8,s*(84+R()*46),14+R()*12,26+R()*R()*110,14+R()*12));every(0,end,60,z=>put('vomthep',z+30,s*8.7,{face:'back'}))}
   k.dragon(70,210);every(330,end-120,300,z=>k.dragon(z,z+170));far('sunwheel',250,-74,{y:-9,s:1.15,face:'back',turn:.5});far('sunwheel',len*.62,76,{y:-9,s:1.15,face:'back',turn:-.5});far('canhbuom',360,96,{y:-9,face:'back',turn:PI/2.4});far('canhbuom',len*.4,-100,{y:-9,face:'back',turn:PI/2});
   every(60,end,140,z=>put('fishboat',z,(R()<.5?-1:1)*(24+R()*24),{y:-9.4,s:1.5,turn:R()*6}));for(let z=170;z<end;z+=300)holo(z,(R()<.5?-1:1)*26,-2,26,2)
  },
  k=>{ // Mộc Châu: đồi chè, hoa mận trắng, hoa đào, nhà sàn, cọn nước
   const {put,far,R,end,len}=k;
   for(const s of [-1,1]){every(-60,end,9.5,z=>R()<.8&&put(R()<.62?'man':'dao',z+R()*5,s*(9+R()*3.2),{s:1.05+R()*.5,turn:R()*6}));every(-60,end,17,z=>put(R()<.7?'man':'dao',z+R()*9,s*(18+R()*30),{s:1.3+R()*.7,turn:R()*6}));every(-60,end,6.4,z=>R()<.6&&put('luongche',z,s*(8.9+R()*.5),{s:.95}));every(-50,end,8,z=>R()<.5&&put('hoacai',z+R()*4,s*(7.7+R()*.6),{s:.7+R()*.5}))}
   far('nhasan',110,-21,{s:1.15});every(260,end,240,(z,i)=>{far('nhasan',z+R()*50,(i%2?-1:1)*(20+R()*8),{s:1.1,turn:R()*.6-.3});far('nhasan',z+22+R()*50,(i%2?-1:1)*(31+R()*8),{s:1.1,turn:R()*.6-.3})});every(60,end,95,z=>put('haiche',z+R()*30,(R()<.5?-1:1)*(12+R()*8),{s:1.2,turn:R()*6}));every(150,end,330,(z,i)=>far('connuoc',z,(i%2?1:-1)*15,{s:1.1}))
  },
  k=>{ // Mã Pí Lèng: vực sông Nho Quế, vách tai mèo, cột cờ Lũng Cú, nhà trình tường
   const {put,far,R,end,len}=k;
   every(-60,end,26,z=>put(['nhonC','nhonA'][Math.floor(R()*2)],z+R()*10,17+R()*7,{s:.42+R()*.4,turn:R()*6}));every(-60,end,58,z=>put(['nhonA','nhonB'][Math.floor(R()*2)],z+R()*30,58+R()*30,{y:20,s:1.5+R()*1.1,turn:R()*6}));every(-60,end,76,z=>far(['nhonA','nhonB'][Math.floor(R()*2)],z+R()*40,-250-R()*70,{y:-20,s:4+R()*2.6,turn:R()*6}));
   every(-40,end,11,z=>R()<.65&&put('tamgiacmach',z+R()*4,8.7+R()*.8,{s:.95,turn:R()<.5?0:PI}));every(-40,end,15,z=>put('daA',z+R()*8,9+R()*3,{s:.35+R()*.7,turn:R()*6}));every(-40,end,19,z=>put('daA',z+R()*8,-8.4-R()*1.5,{s:.4+R()*.5,turn:R()*6}));
   far('cotco',150,24,{y:13,s:1.25});far('cotco',len*.48,24,{y:13,s:1.25});far('cotco',len*.86,24,{y:13,s:1.25});every(260,end,310,z=>far('nhatrinh',z,17,{s:.95,y:.4}))
  }
 ]
}
