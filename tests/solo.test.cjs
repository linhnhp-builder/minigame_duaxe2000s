const fs=require('fs'),assert=require('node:assert/strict')
const manifest=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8'));
const bundle=name=>manifest[name].map(p=>fs.readFileSync(p,'utf8')).join('');
const src=bundle('engine.js'),app=bundle('app.js')
const {Race,kits}=new Function(src+';return {Race,kits}')();
function active(){
 const r=new Race(0,0,[0,0,0]);r.rivals.forEach(a=>a.z=100);r.cars=[];const a=r.rivals[0];a.z=.2;a.x=1.2;return r;
}
let r=active(),o=r.rivals[0];r.nextEvent=1e9;r.p.energy=0;r.p.v=o.v=40;o.home=o.goal=o.x;o.brain=9;o.wind=1/60;r.p.x=-1.2;r.step(1/60,{});assert.equal(r.evades,1,'lách ra là né được');assert.equal(r.p.life,100);assert(r.p.energy>=18);r.p.x=0;r.p.energy=0;o.x=1.2;o.z=r.p.z+.2;r.hit();assert.equal(r.counters,0,'chưa chạm thì chưa tính');r.land();assert.equal(r.counters,1);assert(r.p.energy>=30);assert.equal(r.kos,1);
r=active();r.hit();r.land();r.p.cd=0;r.rivals[0].safe=0;r.hit();r.land();assert.equal(r.kicks,1);assert.equal(r.bestCombo,2);assert.equal(r.kos,1);r.harm(5,1);assert.equal(r.combo,0);
r=active();o=r.rivals[0];r.nextEvent=1e9;r.p.v=o.v=40;o.wind=1/60;r.step(1/60,{});assert(r.p.life<100,'đứng yên thì trúng đòn');
// Đòn có lấy đà: chạm sau một nhịp, đối thủ chạy khỏi tầm thì trượt
r=active();o=r.rivals[0];r.nextEvent=1e9;r.p.v=o.v=40;o.goal=o.home=1.2;o.brain=9;r.hit();for(let i=0;i<4;i++)r.step(1/60,{});assert.equal(r.hits,0);for(let i=0;i<4;i++)r.step(1/60,{});assert.equal(r.hits,1);
r=active();r.hit();r.rivals[0].z=60;r.land();assert.equal(r.hits,0);
// Phóng: vượt hẳn tốc độ thường, hết bình thì thôi
r=active();r.nextEvent=1e9;r.hazards=[];r.rivals.forEach(a=>a.z=900);r.p.v=r.spec.v;for(let i=0;i<90;i++)r.step(1/60,{boost:true});assert(r.p.v>r.spec.v+22,'phóng '+r.p.v);for(let i=0;i<240;i++)r.step(1/60,{boost:true});assert(!r.p.boost&&r.p.v<r.spec.v+22);
r=active();r.harm(20,1,true);assert.equal(r.p.life,80);assert(r.p.fall)
for(let kit=1;kit<kits.length;kit++){
 const r=new Race(1,0,[0,0,0],()=>{},1,false,1,kit);const plain=active().spec;
 assert(r.spec.v>plain.v||r.spec.cap>plain.cap||r.spec.armor>plain.armor)
}
for(const t of ['chase','rush','pass','narrow','block']){
 let r=active();r.time=10;r.queue=[t];r.rivals[1].z=20;r.p.v=44;r.eventStep(.1);
 assert.equal(r.event.type,t);if(t==='block')assert.equal(r.cars.at(-1).kind,'van')
 if(t==='pass'){r.event.passed.add(1);r.event.passed.add(2)}
 r.event.age=5.99;r.eventStep(.02);assert.equal(r.style,20);assert.equal(r.eventWins,1)
}
r=active();r.time=10;r.queue=['chase'];r.eventStep(.01);r.event.gap=.1;r.eventStep(.1);assert.equal(r.event,null);assert.equal(r.eventWins,0);assert(r.p.life<100)
const fresh={cash:600,level:1,bike:1,bought:[true,true,false],mods:[1,2,0],records:[{time:55,rank:2}],sound:false};let saved=JSON.stringify(fresh);
const storage={getItem(){return saved},setItem(k,v){saved=v}};
function tab(){
 let dom={addEventListener(){},classList:{toggle(){}},parentElement:{setAttribute(){}},style:{}},doc={addEventListener(k,f){this[k]=f},body:1};
 const win={addEventListener(k,f){this[k]=f}};
 return new Function('localStorage','window','document','$','$$','drawIcons','setTimeout','navigator','impact','burst',src+'\n'+app+';return {data,settle,win:window,keys,resetKeys,results,play:r=>{race=r;view="racing"},click:k=>document.click({target:{closest:()=>({dataset:{do:k}})}})}')(storage,win,doc,()=>dom,()=>[],()=>{},()=>{},{},()=>{},()=>{});
}
const a=tab();assert.equal(a.data.cash,600);assert.equal(a.data.bike,1);assert.deepEqual(a.data.mods,[1,2,0]);assert.equal(a.data.kit,0);
a.click('fit1');assert.equal(a.data.cash,150);assert.equal(tab().data.kit,1);a.click('fit2');assert.equal(a.data.cash,150);
for(let i=0;i<10;i++){
 let r=new Race(i,0,[0,0,0],()=>{},1,false,43,0,61);r.time=52;r.p.z=r.stage.len-.25;r.p.v=45;r.step(1/60,{});
 assert(r.beatBoss);assert.equal(r.recordBonus,50);assert(a.settle(r).trophy);let cash=a.data.cash;
 a.settle(r);assert.equal(a.data.cash,cash);a.click('fit'+(i+4));assert.equal(tab().data.kit,i+4);assert.equal(a.data.cash,cash);
}
let loss=active();loss.boss.z=loss.stage.len+2;loss.p.z=loss.stage.len-.001;loss.p.v=42;loss.step(1/60,{});assert.equal(loss.beatBoss,false);assert.equal(loss.rank,2);
const key=code=>({code,preventDefault(){}});
a.play(active());a.win.keydown(key('ArrowLeft'));a.win.keydown(key('ShiftLeft'));assert(a.keys.left&&a.keys.boost);a.win.keyup(key('ShiftLeft'));assert(a.keys.left&&!a.keys.boost);a.win.keydown(key('Space'));assert(a.keys.left&&a.keys.hit);a.resetKeys();assert(!Object.values(a.keys).some(Boolean));
console.log('PASS combo, counter, dodge, crash, 5 event types, pursuit loss, 13 kits, 10 trophies, record bonus, equipment, old save, exact-once payout, simultaneous input and cancel');
