// Luật đường và Truy nã: từng loại bẫy phạt đúng, né đúng, và luôn chừa đường sống.
const fs=require('fs'),assert=require('node:assert/strict');
const src=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8'))['engine.js'].map(p=>fs.readFileSync(p,'utf8')).join('');
const {Race,roadLaws,laneAt,modes,stages,touchAssist}=new Function(src+';return {Race,roadLaws,laneAt,modes,stages,touchAssist}')();
const log=[];const fresh=(l=0,m=1)=>{log.length=0;const r=new Race(l,0,[0,0,0],k=>log.push(k),m);r.rivals.forEach(a=>a.z=900);r.cars=[];r.hazards=[];r.nextEvent=r.nextWind=r.nextStrike=1e9;r.time=5;r.p.z=300;r.p.v=40;return r};
const run=(r,s,k={},hold)=>{for(let i=0;i<s*60;i++){if(hold!==undefined&&!r.p.fall)r.p.x=hold;r.step(1/60,k)}};
assert.equal(roadLaws.length,stages.length);assert.equal(new Set(roadLaws.map(l=>l.name)).size,10,'mỗi chặng một luật riêng');
for(let l=0;l<10;l++)for(let m=0;m<4;m++)for(let s=0;s<5;s++){
 const h=new Race(l,0,[0,0,0],()=>{},m,false,s*991).hazards;assert(h.length>=3);
 for(let i=1;i<h.length;i++)assert(h[i].z-h[i-1].z-(h[i-1].len||0)>=57,'khoảng thở giữa hai bẫy');assert(h.at(-1).z<stages[l].len-100);
}
// Laser: phía bị khóa mất máu, phía kia không, và không đổi bên khi đã quá gần
const gate=()=>({id:0,kind:'laser',z:320,len:0,side:1,clock:1.9,period:2.1,warn:false});
let r=fresh(1);r.hazards=[gate()];r.p.x=1.5;run(r,.7);assert(r.p.life<100);assert.equal(r.hazards[0].side,1,'khóa bên ở cự ly gần');
r=fresh(1);r.hazards=[gate()];r.p.x=-1.5;run(r,.7);assert.equal(r.p.life,100);
r=fresh(1);r.hazards=[{...gate(),z:540}];r.p.x=-1.5;run(r,.5);assert.equal(r.hazards[0].side,-1,'đổi bên khi còn xa');
// Nước giảm độ bám, cát hãm tốc, xung điện rút nitro, bàn tăng tốc cho nitro, rào chắn gây ngã
r=fresh();r.hazards=[{kind:'water',z:300,len:60,x:0,w:3}];run(r,.1);assert(r.p.grip<.5);assert(log.includes('slip'));
r=fresh();r.p.v=43;r.hazards=[{kind:'sand',z:290,len:200,x:0,w:3}];run(r,1);assert(r.p.v<37);
r=fresh();r.p.energy=60;r.hazards=[{kind:'emp',z:305,len:9,open:3,x:0,w:5.2}];run(r,.4);assert(r.p.energy<35);assert(r.p.block>0);
r=fresh();r.p.energy=60;r.p.x=laneAt(3);r.hazards=[{kind:'emp',z:305,len:9,open:3,x:0,w:5.2}];run(r,.4);assert(r.p.energy>59,'khe hở an toàn');
r=fresh();r.p.energy=20;r.hazards=[{kind:'pad',z:305,len:7,x:0,w:1}];run(r,.4);assert(r.p.energy>=40);assert(r.p.v>43);
r=fresh(4);r.hazards=[{kind:'block',z:312,len:1.4,x:0,w:1.1}];run(r,.4);assert(r.p.fall>0&&r.p.life<100);
// Sét: đứng yên thì trúng, đổi làn thì thoát. Gió đẩy ngang.
r=fresh(3);r.strikeAt('lightning');r.p.x=r.strikes[0].x;r.p.v=r.spec.v;r.strikes[0].z=r.p.z+r.p.v*r.strikes[0].wait;run(r,2,{},r.strikes[0].x);assert(r.p.life<100);
r=fresh(3);r.strikeAt('lightning');run(r,2,{},r.strikes[0].x>0?-1.3:1.3);assert.equal(r.p.life,100);assert(log.includes('strike'));
r=fresh(2);r.wind={age:0,dir:1,push:3};const x0=r.p.x;run(r,3.2);assert(r.p.x>x0+1.5);assert.equal(r.wind,null);
// Truy nã: tăng khi gây chuyện, thưởng một lần mỗi mức, giảm khi yên, Quá tải bắt đầu ở mức 2
r=fresh();r.addHeat(1.1);assert.equal(r.heatLevel(),1);assert.equal(r.style,12);r.addHeat(-.5);r.addHeat(.5);assert.equal(r.style,12,'không thưởng lặp');r.addHeat(9);assert.equal(r.heatLevel(),5);run(r,8);assert(r.heat<5);
r=fresh(0,3);assert.equal(r.heatLevel(),2);r.addHeat(-9);assert.equal(r.heatLevel(),1);assert.equal(modes[3].name,'Quá tải');
// Lái một ngón: xe tới đúng chỗ ngón tay chỉ, giữ làn khi qua cua, gió kéo lệch đích, phím được ưu tiên
r=fresh(9);r.aim=3;run(r,1.2);assert(Math.abs(r.p.x-3)<.35,'tới vị trí ngón tay '+r.p.x);r.p.v=50;run(r,4);assert(Math.abs(r.p.x-3)<.6,'giữ làn trong cua '+r.p.x);
r=fresh(2);r.aim=0;r.wind={age:0,dir:1,push:3};run(r,3.2);assert(r.aim>1&&r.p.x>.8,'phải kéo ngược gió');
r=fresh();r.aim=3;run(r,.5,{left:true});assert(r.p.x<-.5);
// Trợ lái cảm ứng: tự đánh khi áp sát, chỉ bật nitro khi đầy bình và đường trống
r=fresh();r.p.energy=100;assert(touchAssist(r,{}).boost);r.p.energy=2;assert(!touchAssist(r,{}).boost);
r=fresh();r.p.energy=100;r.cars=[{x:0,z:r.p.z+30,v:14}];assert(!touchAssist(r,{}).boost);
r=fresh();assert(!touchAssist(r,{}).hit);Object.assign(r.rivals[0],{x:1.3,z:r.p.z+1});assert(touchAssist(r,{}).hit);
console.log('PASS hazards: 10 luật, 200 bố cục có khoảng thở, 5 loại bẫy, sét, gió, truy nã');
