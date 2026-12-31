// Chạy máy chủ thật và bộ dự đoán thật qua một mạng giả lập có trễ, dao động và rớt gói.
// Đo độ giật: vận tốc trên màn hình thay đổi bao nhiêu mét giữa hai khung hình liền nhau.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {localD1} from '../scripts/local-d1.mjs';
import worker from '../dist/server/index.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {RoadNet,createPredictor}=new Function(read('src/content/bikes.js')+read('shared/simulation/online-physics.js')+read('src/features/online/predictor.js')+';return {RoadNet,createPredictor}')();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),realNow=Date.now,url='https://example.org';
async function race({rtt,jitter,loss=0,fps=60,seed=7,players=3}){
 let r=seed;const rnd=()=>(r=r*16807%2147483647)/2147483647,{DB}=localD1(),T0=1800000000000;let now=0;Date.now=()=>T0+Math.round(now);
 const call=async(i,b)=>(await worker.fetch(new Request(url+'/api/room',{method:'POST',headers:{'content-type':'application/json',origin:url},body:JSON.stringify({code:'NETQ22',token:String(i+1).padStart(32,'0'),name:'P'+i,round:0,...b})}),{DB})).json();
 await call(0,{action:'create'});for(let i=1;i<players;i++){await call(i,{action:'join'});await call(i,{action:'ready',ready:true})}const start=await call(0,{action:'start'});
 // Mỗi máy lệch đồng hồ riêng.
 const C=Array.from({length:players},(_,i)=>({i,p:createPredictor(RoadNet),skew:i*5371+900,next:i*37,fly:0,sent:0,heard:0,last:null,m:[],hist:new Map()})),mail=[];
 for(const c of C){const t=now-c.skew;c.p.sync(t-rtt,t,start.now,0);c.p.accept(structuredClone(start.room),start.log||[],c.i,t)}
 const key=(c,t)=>64|Math.round(clamp((Math.sin(t/700+c.i*2)*3.4+4.8)/9.6,0,1)*63)<<7|(Math.sin(t/2300+c.i)>.55?8:0)|(c.i===1&&t%2400<60?16:0);
 let packets=0,over=0;
 for(let step=0;step<60*fps&&over<players;step++){
  now=step*1000/fps;
  for(const m of mail.filter(m=>!m.done&&m.at<=now)){
   m.done=true;
   if(m.kind==='up'){const o=await call(m.c.i,m.body);packets++;mail.push({kind:'down',at:now+rtt/2+rnd()*jitter,c:m.c,o,sent:m.sent,lost:rnd()<loss})}
   else{const c=m.c;c.fly--;if(m.lost||c.over)continue;const t=now-c.skew;c.p.sync(m.sent,t,m.o.now,m.o.wait);if(m.o.now<c.heard)continue;c.heard=m.o.now;if(m.o.room.status!=='race'){c.over=m.o.room;over++;continue}c.p.accept(m.o.room,m.o.log,c.i,t)}
  }
  for(let i=mail.length;i--;)if(mail[i].done)mail.splice(i,1);
  for(const c of C){
   if(c.over)continue;const t=now-c.skew;
   if(now>=c.next){c.next=now+125;if(c.fly===0||c.fly<4&&now-c.sent>190){c.fly++;c.sent=now;c.p.time(t);c.p.note(key(c,now),c.p.now);const body={action:'sync',racing:true,id:c.i,round:1,...c.p.packet()};if(rnd()<loss)mail.push({kind:'down',at:now+2400,c,lost:true});else mail.push({kind:'up',at:now+rtt/2+rnd()*jitter,c,sent:t,body})}}
   const f=c.p.frame(t,1/fps,key(c,now)),me=f.players.get(c.i),raw=f.state.players[c.i];
   const cur={x:me.x,z:me.z,lean:me.lean,car:f.cars[5].z-me.z,other:f.players.get((c.i+1)%players).z-me.z,ox:f.players.get((c.i+1)%players).x};
   c.m.push([cur,raw.safe>0||raw.hurt>0||raw.fall>0||f.state.players.some(p=>p.hurt||p.fall||p.done)||now<6000]);
   if(step%fps===0)c.hist.set(step/fps,[raw.x,raw.z,f.time-T0-now])
  }
 }
 const jerk=k=>{const d=[];for(const c of C)for(let i=2;i<c.m.length;i++)if(!c.m[i][1]&&!c.m[i-1][1]&&!c.m[i-2][1])d.push(Math.abs(c.m[i][0][k]-2*c.m[i-1][0][k]+c.m[i-2][0][k]));d.sort((a,b)=>a-b);return [d[Math.floor(d.length*.99)],d.at(-1)].map(v=>+v.toFixed(3))};
 Date.now=realNow;
 return {x:jerk('x'),z:jerk('z'),lean:jerk('lean'),car:jerk('car'),rival:jerk('other'),rx:jerk('ox'),clock:Math.max(...C.flatMap(c=>[...c.hist.values()].slice(8).map(v=>Math.abs(v[2])))).toFixed(0),packets,over,result:C.map(c=>c.over?.standings)}
}
const cases=[['Mạng lý tưởng',{rtt:20,jitter:0}],['Máy 120 Hz, wifi 104 ms',{rtt:104,jitter:10,fps:120}],['Máy 90 Hz, wifi 104 ms',{rtt:104,jitter:10,fps:90}],['4G 104 ms ±60',{rtt:104,jitter:60}],['4G yếu 180 ms ±150, rớt 3%',{rtt:180,jitter:150,loss:.03}]];
for(const [name,o] of cases){
 const m=await race(o);console.log(name,JSON.stringify({...m,result:undefined}));
 assert.equal(m.over,3,'mọi máy thấy kết quả');for(const r of m.result)assert.deepEqual(r,m.result[0]);
 if(!process.env.MEASURE){
  // [0] là mức 99% khung hình, [1] là khung tệ nhất. Trước 5.3: ngang 0,08–0,40 m, nghiêng 0,14–0,30.
  assert(m.x[0]<.015&&m.x[1]<.05,name+': xe mình lắc ngang '+m.x);
  assert(m.lean[0]<.01&&m.lean[1]<.03,name+': xe nghiêng giật '+m.lean);
  assert(m.car[0]<.06,name+': ô tô giật '+m.car);
  assert(m.rival[0]<.06&&m.rx[0]<.04,name+': đối thủ giật '+m.rival+' '+m.rx)
 }
}
console.log('PASS netcode');
