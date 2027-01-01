// Cảm giác lái: rồ ga xuất phát, sang số, trả số, lạng lách.
const fs=require('fs'),assert=require('node:assert/strict');
const src=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8'))['engine.js'].map(p=>fs.readFileSync(p,'utf8')).join('');
const {Race,RIDE}=new Function(src+';return {Race,RIDE}')();
const log=[];const fresh=()=>{log.length=0;const r=new Race(0,0,[0,0,0],(k,v)=>log.push([k,v,+r.time.toFixed(2)]),1);r.rivals.forEach(a=>a.z=1e5);r.cars=[];r.hazards=[];r.shortcuts=[];r.nextEvent=r.nextWind=r.nextStrike=1e9;return r};
const go=(r,s,k={})=>{for(let i=0;i<s*60;i++){r.p.x=0;r.step(1/60,k)}},reach=(r,v,k)=>{while(r.p.v<v&&r.time<20){r.p.x=0;r.step(1/60,k||{})}return r.time};
let a=fresh(),b=fresh();for(let i=0;i<150;i++)b.revUp(1/60,true);b.launch();a.launch();const slow=reach(a,35),fast=reach(b,35);assert(fast<slow-.5,'rồ ga phải vọt hơn '+slow+' '+fast);
let r=fresh();go(r,7);assert(Math.abs(r.p.v-r.spec.v)<1);const cruise=r.p.gear;assert(cruise>=4&&cruise<6);
log.length=0;const t=r.time;r.p.energy=100;let at=0;for(let i=0;i<120;i++){r.p.x=0;r.step(1/60,{boost:true});if(!at&&r.p.v>r.spec.v+30)at=r.time-t}
assert(at&&at<1.1,'lên gần hết tốc độ trong '+at);const ups=log.filter(x=>x[0]==='up');assert(ups.length>=2,'phóng phải sang số');assert.equal(r.p.gear,6);
const peak=r.p.v;log.length=0;go(r,3.5);assert(log.some(x=>x[0]==='down'),'nhả ra phải trả số');assert(r.p.gear<6);
// Nhấp nhả liên tục không nhanh hơn giữ
const spam=fresh();go(spam,7);spam.p.energy=100;let z=spam.p.z;for(let i=0;i<180;i++){spam.p.x=0;spam.step(1/60,{boost:i%12<6})}const hold=fresh();go(hold,7);hold.p.energy=100;let y=hold.p.z;for(let i=0;i<180;i++){hold.p.x=0;hold.step(1/60,{boost:true})}assert(hold.p.z-y>spam.p.z-z,'giữ phải hơn nhấp nhả');
r=fresh();r.p.v=44;r.time=5;r.weaveBy(1);r.weaveBy(-1);assert.equal(r.weave,2);assert(r.p.surge>.5);r.weaveLeft=0;r.weaveBy(1);assert.equal(r.weave,1);
console.log('PASS ride: rồ ga nhanh hơn '+(slow-fast).toFixed(1)+' giây, phóng '+Math.round(peak*3.6)+' km/h, gần hết tốc độ sau '+at.toFixed(2)+' giây, '+ups.length+' lần sang số');
