import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localD1} from '../scripts/local-d1.mjs';
import worker from '../dist/server/index.js';
const {DB}=localD1(),url='https://example.org',pid=i=>String(i).padStart(32,'b');let now=1800000000000;Date.now=()=>now;
const {Scoring}=new Function(readFileSync('src/content/tracks.js','utf8')+readFileSync('src/content/bikes.js','utf8')+readFileSync('shared/simulation/scoring.js','utf8')+';return {Scoring}')();
async function call(i,b,status=200){
 const r=await worker.fetch(new Request(url+'/api/score',{method:'POST',headers:{'content-type':'application/json',origin:url},body:JSON.stringify({pid:pid(i),...b})}),{DB}),t=await r.text();
 assert.equal(r.status,status,t);assert(!t.includes(pid(1))&&!t.includes('"pid"'),'lộ mã người chơi');return JSON.parse(t)
}
const run={level:0,mode:1,bike:0,rank:1,time:40000,kos:2,hits:9,dodges:3},submit=(i,name,o={},s)=>{now+=13000;return call(i,{action:'submit',name,run:{...run,...o}},s)};
assert.equal((await call(1,{action:'top',board:'all'})).rows.length,0);
let r=await submit(1,'Linh');assert(r.first&&r.improved);assert.equal(r.track.place,1);assert.equal(r.points,Scoring.points(run));assert.equal(r.track.next,null);
r=await submit(2,'<b>Minh</b>',{time:45000});assert.equal(r.track.place,2);assert.equal(r.track.next.name,'Linh');
// Chạy tệ hơn không làm mất điểm tốt, chạy tốt hơn thì vượt lên.
r=await submit(1,'Linh',{time:60000,rank:8});assert(!r.improved);assert.equal(r.track.points,Scoring.points(run));assert.equal(r.track.time,40000);
r=await submit(2,'Minh',{time:36000,mode:2});assert(r.improved);assert.equal(r.track.place,1);
r=await submit(1,'Linh',{level:1,time:46000});assert.equal(r.all.points,Scoring.points(run)+r.points);assert.equal(r.all.place,1);
let top=await call(2,{action:'top',board:'t0'});assert.deepEqual(top.rows.map(r=>[r.name,r.me]),[['Minh',true],['Linh',false]]);assert.equal(top.total,2);
await call(1,{action:'rename',name:'Linh NP'});assert.equal((await call(1,{action:'top',board:'all'})).rows[0].name,'Linh NP');
// Số liệu vô lý, gửi dồn, bảng lạ, sai địa chỉ đều bị từ chối.
for(const bad of [{time:9000},{rank:0},{level:10},{mode:4},{kos:999},{time:'40000'},{hits:1.5}])await submit(3,'Gian',bad,400);
await submit(3,'An');await call(3,{action:'submit',name:'An',run},429);await call(3,{action:'top',board:"t0' OR 1"},400);await call('x'.repeat(5),{action:'top',board:'all'},400);
assert.equal((await worker.fetch(new Request(url+'/api/score',{method:'POST',headers:{'content-type':'application/json',origin:'https://evil.test'},body:'{}'}),{DB})).status,403);
for(let i=10;i<35;i++)await submit(i,'P'+i,{time:50000+i*2500});
top=await call(34,{action:'top',board:'t0'});assert.equal(top.rows.length,20);assert.equal(top.me.place,28);assert.equal(top.me.next.name,'P33');
console.log('PASS scores: submit, best kept, totals, rename, rank outside top 20, invalid runs');
