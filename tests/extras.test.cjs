// Đường tắt, thử thách mỗi ngày và bóng của mình.
const fs=require('fs'),assert=require('node:assert/strict');
const files=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8')),src=files['engine.js'].map(p=>fs.readFileSync(p,'utf8')).join('');
const {Race,stages,deckAt,shortcutsOf,DECK,dailyOf,dailyRules,dayNow,dash}=new Function(src+';return {Race,stages,deckAt,shortcutsOf,DECK,dailyOf,dailyRules,dayNow,dash}')();
const log=[];const fresh=(l,i,rule)=>{log.length=0;const r=new Race(l,0,[0,0,0],k=>log.push(k),1,false,7,0,null,rule);r.rivals.forEach(a=>a.z=1e5);r.cars=[];r.nextEvent=r.nextWind=r.nextStrike=1e9;r.time=5;const d=r.shortcuts[i];r.p.z=d.z0-12;r.p.v=42;return [r,d]};
const gains=[];
for(let l=0;l<10;l++)for(let i=0;i<2;i++)for(const touch of [false,true]){
 let [r,d]=fresh(l,i);r.p.x=d.side*DECK.mouth;if(touch)r.aim=r.p.x>0?4.7:-4.7;
 assert(d.z1<stages[l].len-200,'lối ra còn xa đích');
 for(const h of r.hazards)assert(h.z+(h.len||0)<=d.z0-70||h.z>=d.z0+14);
 let top=0,guard=0;const t0=r.time,life=r.p.life;
 while((r.p.z<d.z1+5)&&guard++<900){
  const k={};
  if(!r.deck){if(r.p.z<d.z0&&!touch)r.p.x=d.side*DECK.mouth}
  else{const u=r.p.z-d.z0,b=d.blocks.find(b=>b.u>u-2),goal=b?-Math.sign(b.off)*.75:0;if(touch)r.aim=goal/DECK.finger;else{k.left=r.p.off>goal+.12;k.right=r.p.off<goal-.12}}
  r.step(1/60,k);top=Math.max(top,r.p.y||0)
 }
 assert(log.includes('shortIn')&&log.includes('shortOut'),l+' '+i+' '+log);assert.equal(r.deck,null);assert(Math.abs(top-d.h)<.01);assert.equal(r.p.y,0);assert(Math.abs(r.p.x)<5.4);assert.equal(r.p.life,life,'chạy sạch không mất giáp');assert.equal(r.found,1<<i);
 const on=r.time-t0;let [b]=fresh(l,i);b.hazards=[];guard=0;const s0=b.time;while(b.p.z<d.z1+5&&guard++<900){b.p.x=0;b.step(1/60,{})}gains.push(b.time-s0-on)
}
assert(Math.min(...gains)>1,'đường tắt phải nhanh hơn: '+Math.min(...gains));
{let [r,d]=fresh(0,0);while(r.p.z<d.z0+3){r.p.x=d.side*(DECK.mouth-.72);r.step(1/60,{})}assert(log.includes('shortMiss')&&!r.deck&&r.p.life<100)}
{let [r,d]=fresh(0,0);while(r.p.z<d.z0+3){r.p.x=d.side*3.78;r.step(1/60,{})}assert(!log.includes('shortMiss')&&!r.deck&&r.p.life===100,'đi giữa làn ngoài thì không bị gì')}
{let [r,d]=fresh(0,0);r.p.x=d.side*DECK.mouth;let g=0;while(r.p.z<d.z1+2&&g++<900){if(!r.deck&&r.p.z<d.z0)r.p.x=d.side*DECK.mouth;if(r.deck)r.p.off=d.blocks[0].off;r.step(1/60,{})}assert(r.p.life<100,'đâm rào chắn thì mất giáp')}
// Mỗi ngày: cùng ngày thì giống hệt, 7 ngày đủ 7 luật
const day=dayNow(Date.UTC(2027,0,1,17));assert.equal(dayNow(Date.UTC(2027,0,1,16,59)),day-1);
assert.equal(new Set(Array.from({length:7},(_,i)=>dailyOf(day+i).rule.id)).size,7);
const make=c=>new Race(c.level,c.bike,[0,0,0],()=>{},1,false,c.seed,0,null,c.rule),a=make(dailyOf(day)),b=make(dailyOf(day));assert.deepEqual(a.hazards,b.hazards);assert.deepEqual(a.cars.map(c=>[c.x,c.z,c.v]),b.cars.map(c=>[c.x,c.z,c.v]));
assert(new Set(Array.from({length:60},(_,i)=>dailyOf(day+i).level)).size>=8);
const rule=id=>dailyRules.find(r=>r.id===id);
{const [r]=fresh(0,0,rule('nodash'));r.p.x=0;r.step(1/60,{boost:true});assert.equal(r.p.boost,false)}
{const [r]=fresh(0,0,rule('storm'));r.p.x=0;for(let i=0;i<300;i++){r.p.x=0;r.step(1/60,{boost:true})}assert(r.p.boost&&r.p.energy>50)}
{const [r]=fresh(0,0,rule('glass')),[n]=fresh(0,0);r.harm(10,1);n.harm(10,1);assert(Math.abs((100-r.p.life)-2*(100-n.p.life))<1e-9)}
{const [r]=fresh(0,0,rule('wanted'));assert.equal(r.heatLevel(),5);for(let i=0;i<900;i++)r.hazardStep(1/60,r.p.z);assert.equal(r.heatLevel(),5)}
{const [r]=fresh(0,0,rule('boss')),[n]=fresh(0,0);assert(r.boss.pace>n.boss.pace&&r.boss.life===n.boss.life+2)}
// Bóng: ghi, lưu lượt nhanh nhất, phát lại đúng chỗ
const mem=new Map(),G=new Function('localStorage','data',src+fs.readFileSync('src/features/solo/ghost.js','utf8')+';return {ghostStart,ghostRecord,ghostStep,ghostFinish,Race}')({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},{});
const run=(v)=>{const r=new G.Race(0,0,[0,0,0],()=>{},1,false,3);r.difficulty=1;r.rivals.forEach(a=>a.z=1e5);r.cars=[];r.hazards=[];r.nextEvent=r.nextWind=1e9;G.ghostStart(r);let worst=0;while(!r.over){r.p.x=0;r.p.v=Math.min(r.p.v,v);r.step(1/60,{});G.ghostRecord(r);G.ghostStep(r)}return [r,G.ghostFinish(r)]};
const [r1,f1]=run(36);assert(f1.first&&f1.saved);const [r2,f2]=run(40);assert(!f2.first&&f2.diff<0&&f2.saved);assert(Math.abs(r2.ghost.gap-f2.diff)<.25,'chênh lệch trên màn hình khớp kết quả '+r2.ghost.gap+' '+f2.diff);
const [,f3]=run(34);assert(f3.diff>0&&!f3.saved);assert(mem.get('buiDuong.ghost.1').length<30000);
console.log('PASS extras: 20 đường tắt × 2 kiểu lái nhanh hơn '+Math.min(...gains).toFixed(1)+'–'+Math.max(...gains).toFixed(1)+' giây, 7 luật ngày, bóng ghi và phát đúng ('+mem.get('buiDuong.ghost.1').length+' byte)');
