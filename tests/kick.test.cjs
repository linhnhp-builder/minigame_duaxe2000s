// Nút Đá của đua đơn trên cảm ứng: tự bấm thì mạnh, xe tự đánh thì nhẹ.
const fs=require('fs'),assert=require('node:assert/strict');
const src=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8'))['engine.js'].map(p=>fs.readFileSync(p,'utf8')).join('');
const {Race,KICK,touchAssist}=new Function(src+';return {Race,KICK,touchAssist}')();
const fresh=(who=0,dx=2.1,dz=1)=>{const r=new Race(0,0,[0,0,0],()=>{},1);r.cars=[];r.hazards=[];r.shortcuts=[];r.nextEvent=r.nextWind=r.nextStrike=1e9;r.rivals.forEach(a=>a.z=1e5);const p=r.p,o=r.rivals[who];p.v=o.v=40;p.energy=20;r.aim=0;Object.assign(o,{x:dx,z:dz,goal:dx,home:dx,brain:99,cd:99});return [r,o]};
const go=(r,s,k={})=>{for(let i=0;i<s*60;i++)r.step(1/60,k)};
let [r,o]=fresh();assert.equal(r.kickTarget(),o);assert(r.kick());assert(r.p.kick&&r.p.side===1);assert.equal(r.hits,0,'chưa chạm chưa tính');go(r,.2);assert.equal(r.kos,1,'đối thủ thường ngã ngay');assert(o.fall>0);assert(r.p.energy>=20+KICK.charge+12);
assert(!r.kick(),'đang chờ hồi');assert.equal(r.kickTarget(),null,'đã ngã thì hết là mục tiêu');go(r,KICK.wait);assert.equal(r.kickCd,0);
// Bên trái, và ở mép tầm: vẫn trúng
[r,o]=fresh(0,-3.1,6);assert(r.kick());assert.equal(r.p.side,-1);go(r,.2);assert.equal(r.kos,1);
// Ngoài tầm: đá hụt, chờ ngắn hơn
[r,o]=fresh(0,2,12);assert(!r.kick());go(r,.2);assert.equal(r.hits,0);assert(r.kickCd<KICK.miss);
// Thủ lĩnh cần nhiều cú, phản công thì mạnh gấp đôi
let n=0;[r,o]=fresh(6);while(!r.kos&&n<9){Object.assign(o,{x:r.p.x+2.1,z:r.p.z+1,safe:0});r.kick();n++;go(r,KICK.wait+.1)}assert(n>=2&&n<=4,'thủ lĩnh ngã sau '+n+' cú');
[r,o]=fresh(6);r.p.counter=1;r.kick();go(r,.2);assert.equal(r.counters,1);
// Xe tự đánh: chờ một nhịp, chỉ đấm, không đá, yếu hơn
[r,o]=fresh(0,2.1,1);let kicks=0,punch=0;for(let i=0;i<20;i++)r.step(1/60,touchAssist(r,{}));assert.equal(r.hits,0,'phải chờ người chơi trước');
for(let i=0;i<600&&!r.kos;i++){Object.assign(o,{x:r.p.x+2.1,z:r.p.z+1});r.step(1/60,touchAssist(r,{}));kicks+=r.p.kick?1:0}assert.equal(kicks,0,'không tự đá');assert(r.hits>=3,'đấm nhẹ phải cần từ 3 đòn: '+r.hits);
// Bấm Đá chen ngang cú đấm đang dở
[r,o]=fresh(0,1.3,1);r.near=1;r.hit(false,true);assert(!r.p.kick);assert(r.kick());assert(r.p.kick);go(r,.2);assert.equal(r.kos,1);
r.p.fall=1;r.kickCd=0;assert(!r.kick());
console.log('PASS kick: hạ ngay đối thủ thường, thủ lĩnh '+n+' cú, tự đấm '+KICK.soft+' sức');
