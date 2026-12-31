import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {localD1} from '../scripts/local-d1.mjs';
import worker from '../dist/server/index.js';
const {db,DB}=localD1();
const RoadNet=new Function(readFileSync('src/content/bikes.js','utf8')+readFileSync('shared/simulation/online-physics.js','utf8')+';return RoadNet')();
let now=1800000000000;Date.now=()=>now;
const token=i=>String(i+1).padStart(32,'0'),pid=i=>String(i+1).padStart(32,'a');
let count=0;
const url='https://example.org';
async function call(i,action,options={},status=200){
 const req=new Request(url+'/api/room',{method:'POST',headers:{'content-type':'application/json',origin:url},body:JSON.stringify({code:'TEST22',racing:options.round>0,id:i,name:'Tài '+i,token:token(i),pid:pid(i),action,round:0,...options})});
 const r=await worker.fetch(req,{DB}),body=await r.text();
 assert.equal(r.status,status,body.slice(0,200));count++;
 assert(!body.includes('secrets')&&!body.includes(token(0)));
 const v=JSON.parse(body);assert(!body.includes('pids')&&!body.includes(pid(0)));
 // Máy chơi phát lại nhật ký để ra hiện tại.
 if(v.log)RoadNet.replay(v.room,v.log,v.now);
 return v
}
for(const f of ['/','/physics.js','/multiplayer.js','/qr.js','/three.js','/render.js','/thumbs.webp','/icon.png','/style.css']){
 const res=await worker.fetch(new Request(url+f));assert.equal(res.status,200);assert((await res.arrayBuffer()).byteLength>500)
}
await call(0,'create');
await call(0,'start',{},409);
await call(1,'join',{code:'TEST33'},404);
await Promise.all([1,2,3].map(i=>call(i,'join')));
assert.equal((await call(2,'join')).room.players.length,4);
await call(4,'join',{},409);
await call(0,'start',{},409);
await Promise.all([1,2,3].map(i=>call(i,'ready',{ready:true})));
await call(2,'start',{},409);
const start=await call(0,'start');
assert.equal(start.room.players.length,4);
assert.equal(start.room.start,now+4000);
// Late lobby clients observe a new race without competing against racing CAS writes.
const revision=()=>db.prepare('SELECT rev FROM rooms WHERE code=?').get('TEST22').rev;
const rev=revision();
for(let i=1;i<4;i++){const transition=await call(i,'sync');assert.equal(transition.room.status,'race');assert.equal(transition.room.players[i].last,now)}
assert.equal(revision(),rev);
await call(4,'join',{},409);
await call(7,'sync',{round:1,id:1,seq:123,keys:8},403);
await call(0,'sync',{round:1,seq:1,keys:8});
// Gói đến trễ được ghi đúng thời điểm bấm, không quá 700 ms về trước và không ở tương lai.
now+=1000;const {t:_,...ev}={events:[[1,0,4],[2,-90000,4],[3,99999,2]]};
const events=await call(1,'sync',{round:1,t:now-300,...ev});assert.equal(events.room.players[1].keys,2);assert.equal(events.room.players[1].seq,3);
assert.deepEqual(events.log.filter(e=>e[1]===1).map(e=>e[0]-now),[-300,0]);
assert.equal((await call(1,'sync',{round:1,t:now,events:[[2,0,8]]})).room.players[1].keys,2);
const late=await call(0,'sync',{round:1,seq:0,keys:4});
assert.equal(late.room.players[0].keys,8);
assert(!late.room.inputs);
let rows;
for(let t=4;t<=600;t++){
 now+=180;
 let ids=t>55&&t<85?[0,1,3]:[0,1,2,3];
 if(t===85)assert.equal((await call(2,'join')).id,2);
 rows=await Promise.all(ids.map(i=>call(i,'sync',{round:1,seq:t,keys:i===0?8:i===1?16:0,z:9000,finish:1})));
 if(t===4)assert.equal(rows[0].room.players[0].z,0);
 if(t===60)assert(rows[0].room.players[1].hits>0);
 if(rows.every(r=>r.room.status==='result'))break
}
assert.equal(rows.length,4);
const times=rows[0].room.players.map(p=>p.finish);
console.log(rows[0].room.players.map(p=>[p.id,p.hits,p.z,p.finish,p.out,p.x]));
assert(times.every(t=>t>28000));
for(const r of rows)assert.deepEqual(r.room.players.map(p=>p.finish),times);
// Bảng đua nhóm: ghi đúng một lần cho mỗi người về đích, chỉ một người thắng.
const net=()=>db.prepare("SELECT pid,time,wins FROM scores WHERE board='net' ORDER BY points DESC").all().map(r=>({...r}));
assert.equal(net().length,0);now+=1000;await Promise.all([0,1,2,3].map(i=>call(i,'sync',{round:1,seq:900,keys:0})));
assert.deepEqual(net().map(r=>r.time),[...times].sort((a,b)=>a-b));assert.equal(net().reduce((n,r)=>n+r.wins,0),1);
await Promise.all([0,1,2,3].map(i=>call(i,'sync',{round:1,seq:901,keys:0})));assert.equal(net().reduce((n,r)=>n+r.wins,0),1);
console.log('4 players + 5s outage, all see',times);
assert.equal((await call(0,'again',{round:1})).room.status,'lobby');
await call(0,'leave');await call(3,'leave');
assert.equal((await call(2,'sync')).room.host,1);
await call(2,'ready',{ready:true,round:1});await call(1,'start',{round:1});
for(let j=0;j<24;j++){now+=1000;await call(2,'sync',{round:2,seq:j+1})}
let room=(await call(2,'sync')).room;
assert.equal(room.host,2);assert(room.players[0].out);
await call(2,'leave');
now+=3601000;await call(1,'sync',{},404);
console.log('PASS',count,'API calls, rematch, host migration, 2 riders, disconnect, expiry');
