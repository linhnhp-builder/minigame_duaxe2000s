const fs=require("fs"), assert=require("assert").strict;
const manifest=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8'));
const bundle=name=>manifest[name].map(p=>fs.readFileSync(p,'utf8')).join('');
const e=bundle('engine.js'),s=bundle('app.js');
const storage=new Map();const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
function tab(store=localStorage){
const dom={parentElement:{setAttribute(){}},addEventListener(){},classList:{toggle(){}}};const events={};
const doc={addEventListener(k,fn){this[k]=fn},body:1};
return new Function('localStorage','window','document','$','$$','drawIcons','setTimeout',e+'\n'+s+`
return {data,settle,refreshSave,home,rewardFor,modes,garage,events:document,dom:$('#cash'),isOpen,Race,results,triggerFinish:r=>{race=r;results()},getSave:()=>canSave};`)(store,{addEventListener(){}},doc,()=>dom,()=>[],()=>{},()=>{});}
const a=tab(),b=tab(),click=(t,k)=>t.events.click({target:{closest:()=>({dataset:{do:k}})}});
let n=0;
for(let d=0;d<3;d++)for(let l=0;l<10;l++)for(let r=1;r<=8;r++)for(let trial of [false,true]){
 let race=new a.Race(l,0,[0,0,0],()=>{},d,trial);
 race.cars=[];race.rivals.forEach((o,i)=>o.z=i<r-1?race.stage.len+4:0);
 race.p.z=race.stage.len-.001;race.p.v=39;race.hits=4;race.kos=2;race.dodges=5;race.step(1/60,{});
 const base=[385,310,245,160,130,105,85,65][r-1],mult=[.8,1,1.4][d];
 const expected=trial?(r<=3?Math.round(mult*base):0):Math.round((base+120)*(1+.22*l)*mult);
 assert.equal(race.total,expected);let before=a.data.cash;let records=JSON.stringify(a.data.records);
 a.settle(race);a.settle(race);assert.equal(a.data.cash,before+expected);if(trial)assert.equal(JSON.stringify(a.data.records),records);n++
}
console.log(n,'rank, mode, payout, idempotence OK');
storage.clear();const t=tab(),stale=tab();
function victory(t,trial=true){
 const r=new t.Race(trial?9:0,0,[0,0,0],()=>{},1,trial);
 r.p.z=r.stage.len-.01;r.p.v=40;r.cars=[];r.step(1/60,{});t.triggerFinish(r);return r
}
let r=victory(t);assert(!t.isOpen(1));assert.equal(t.data.cash,385);assert.match(t.dom.innerHTML,/\+385/);
click(t,'garage');click(t,'upgrade0');assert.equal(t.data.mods[0],1);assert.equal(t.data.cash,185);
assert.equal(tab().data.cash,185);
stale.home();assert.equal(stale.data.cash,185);victory(stale,false);assert.equal(stale.data.cash,570);assert(stale.isOpen(1));
victory(t);assert.equal(t.data.cash,955);click(t,'garage');click(t,'bike1');click(t,'buy');assert.equal(t.data.cash,105);assert.equal(tab().data.bike,1);
click(t,'upgrade1');assert.equal(tab().data.cash,105);
const interrupted=new t.Race(0,0,[0,0,0]);interrupted.p.life=0;interrupted.step(1/60,{});t.triggerFinish(interrupted);assert.equal(t.data.cash,105);
const fail=tab({getItem(){throw Error()},setItem(){throw Error()}});victory(fail);assert.equal(fail.data.cash,385);assert(!fail.getSave());
console.log('Trial win 385 -> upgrade 185 -> reload 185 -> stale tab league win 570 -> trial win 955 -> buy Bão Xanh 105 -> reload 105. Insufficient funds / DNF / blocked storage OK');
