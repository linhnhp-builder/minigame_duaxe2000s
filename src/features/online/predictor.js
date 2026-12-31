'use strict';
// Dự đoán và làm mượt trận online. Không đụng DOM nên test được bằng Node.
// 1. Đồng hồ: lấy mẫu có độ trễ thấp nhất rồi trôi dần về đó, không nhảy theo từng gói.
// 2. Xe mình: phát lại đúng nhật ký thao tác của mình, nên gói mạng về không kéo xe giật lùi.
// 3. Sai lệch còn lại (xe khác đổi hướng, va chạm) được trả dần như lò xo giảm chấn, giữ liền cả vị trí lẫn vận tốc.
// 4. Vị trí nội suy giữa hai bước mô phỏng 60 Hz, nên màn 90/120 Hz cũng mượt.
function createPredictor(RoadNet){
 let s=null,id=-1,mine=[],future=[],samples=[],offset=null,goal=0,clock=0,heard=0,seq=0,acked=0,error=new Map(),carError=new Map(),view=new Map(),cars=[];
 const reset=()=>{s=null;mine=[];future=[];clock=0;heard=0;seq=acked=0;error.clear();carError.clear();view.clear();cars=[]};
 function sync(sent,got,server,wait=0){
  const rtt=Math.max(0,got-sent-wait),fresh=server+rtt/2-got;
  samples.push([rtt,fresh,got]);samples=samples.filter(v=>got-v[2]<15000).slice(-24);
  goal=samples.reduce((a,b)=>b[0]<a[0]?b:a)[1];
  if(offset===null||Math.abs(goal-offset)>400)offset=goal;
  return rtt
 }
 function time(now,dt=0){
  const early=!s||now+offset<s.start-400,step=dt*(early?500:35);
  offset+=Math.max(-step,Math.min(step,(goal-offset)*(early?1:Math.min(1,dt*2.5))));
  return clock=Math.max(clock,now+offset)
 }
 const me=()=>s.players.find(p=>p.id===id);
 const raw=()=>{
  const live=s.status==='race',k=live?Math.max(0,Math.min(1,(limit()-s.start)*.06-s.tick))/60:0;
  return {k,vx:p=>p.done||p.out||!live?0:p.vx,vz:p=>p.done||p.out||!live?0:p.v,x:p=>p.x+(p.done||p.out?0:p.vx*k),z:p=>p.z+(p.done||p.out?0:p.v*k)}
 };
 // Mất mạng quá lâu thì đứng chờ thay vì đoán tiếp.
 const limit=()=>Math.min(clock,heard+6000);
 function note(keys,now){
  const last=mine.at(-1),at=Math.max(Math.round(now),last?.[0]||0),before=last?.[3]??0;
  if(last){
   if(keys===before){if(at-last[0]<400)return}
   else if((keys&63)===(before&63)&&at-last[0]<45)return
  }
  mine.push([at,id,++seq,keys]);
  if(s.status==='race'){RoadNet.advance(s,Math.min(at,limit()));const p=me();if(at<=limit()){p.keys=keys;p.seq=seq;p.last=at}else future.push(mine.at(-1))}
 }
 function packet(){
  const list=mine.filter(e=>e[2]>acked).slice(-60);
  return list.length?{t:list[0][0],events:list.map(e=>[e[2],e[0]-list[0][0],e[3]])}:{t:Math.round(clock),events:[]}
 }
 function accept(room,log,who,now){
  const old=s&&s.round===room.round&&s.status==='race'&&clock?{r:raw(),s}:null;
  if(!old&&s?.round!==room.round)reset();
  id=who;if(!clock)clock=now+offset;heard=Math.max(heard,now+offset);
  const base=room.players.find(p=>p.id===id),own=log.filter(e=>e[1]===id);
  acked=Math.max(base.seq,...own.map(e=>e[2]));seq=Math.max(seq,acked);
  mine=mine.filter(e=>e[2]>base.seq);
  const known=new Set(mine.map(e=>e[2])),all=[...log.filter(e=>e[1]!==id||!known.has(e[2])),...mine];
  if(!mine.length)mine=own.slice();
  s=room;const to=limit();RoadNet.replay(s,all,to);future=all.filter(e=>e[0]>to);
  if(old){
   const r=raw();
   for(const p of s.players){
    const q=old.s.players.find(q=>q.id===p.id),e=error.get(p.id)||{x:0,z:0,vx:0,vz:0};if(!q)continue;
    e.x+=old.r.x(q)-r.x(p);e.z+=old.r.z(q)-r.z(p);e.vx+=old.r.vx(q)-r.vx(p);e.vz+=old.r.vz(q)-r.vz(p);
    if(Math.abs(e.z)>30||Math.abs(e.x)>9)e.x=e.z=e.vx=e.vz=0;error.set(p.id,e)
   }
   for(const c of s.cars){const q=old.s.cars[c.id];carError.set(c.id,(carError.get(c.id)||0)+(q.z+q.v*old.r.k)-(c.z+c.v*r.k))}
  }
 }
 // Lò xo giảm chấn tới hạn, nghiệm chính xác nên không phụ thuộc tốc độ khung hình.
 const spring=(e,x,v,dt)=>{const w=9,a=e[x],b=e[v]+w*a,k=Math.exp(-w*dt);e[x]=(a+b*dt)*k;e[v]=(b-w*(a+b*dt))*k};
 // Mỗi khung hình: ghi thao tác, chạy mô phỏng tới hiện tại, trả về vị trí để vẽ.
 function frame(now,dt,keys){
  time(now,dt);
  if(s.status==='race'){
   note(keys,clock);const to=limit();
   if(future.length){RoadNet.replay(s,future,to);future=future.filter(e=>e[0]>to)}
   RoadNet.advance(s,to)
  }
  const r=raw(),fade=Math.exp(-dt*7),lean=1-Math.exp(-dt*15);
  for(const p of s.players){
   const e=error.get(p.id)||{x:0,z:0,vx:0,vz:0};spring(e,'x','vx',dt);spring(e,'z','vz',dt);error.set(p.id,e);
   let v=view.get(p.id);const tilt=v?v.lean+(p.lean-v.lean)*lean:p.lean;
   if(!v)view.set(p.id,v={});
   Object.assign(v,p,{x:r.x(p)+e.x,z:Math.min(RoadNet.length,r.z(p)+e.z),lean:tilt})
  }
  for(const c of s.cars||[]){
   const e=(carError.get(c.id)||0)*fade;carError.set(c.id,e);
   Object.assign(cars[c.id]||(cars[c.id]={}),c,{z:c.z+c.v*r.k+e})
  }
  return {players:view,cars,state:s,time:clock,age:clock-heard}
 }
 return {sync,time,accept,frame,packet,note,reset,get state(){return s},get now(){return clock},get offset(){return offset}}
}
