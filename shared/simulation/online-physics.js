// Same fixed-step simulation on the server and in mobile prediction.
const RoadNet=(()=>{
 const length=1650, dt=1/60, bound=(n,a,b)=>Math.max(a,Math.min(b,n));
 const colors=['#ff714c','#40e8ff','#c6ff65','#e49aff'];
 function grid(s,now){
  s.status='race';s.round++;s.start=now+4000;s.tick=0;s.stop=90*60;
  s.players.forEach((p,i)=>Object.assign(p,{
   ready:false,last:now,x:(i-(s.players.length-1)/2)*2.18,z:0,v:0,vx:0,life:100,energy:78,
   lean:0,hit:0,side:1,hurt:0,safe:0,fall:0,boost:false,cd:0,block:0,evade:0,evadeCD:0,
   wind:0,keys:0,done:false,out:false,finish:0,kick:false,hits:0,seq:0
  }));
  s.cars=Array.from({length:13},(_,id)=>{
   const lane=[2,0,3,1,2,1,3,0,2,3,1,2,0][id],front=lane<2,v=front?-17:14;
   return {id,x:((lane+s.round-1)%4-1.5)*2.52,z:(205+id*136)*(1-v/43),v,front,kind:id%3===2?'van':'car'}
  })
 }
 function harm(p,side,crash){
  p.hurt=.37;p.vx=side*4.6;p.life-=crash?35:24;p.side=side;p.v*=crash?.52:.79;
  p.safe=crash?1.75:1;p.wind=0;
  if(p.life<=0){p.fall=1.15;p.safe=2.6;p.v=8;p.life=100}
 }
 function advance(s,now){
  if(s.status!=='race')return;
  const to=Math.min(5400,Math.floor((now-s.start)*.06));
  while(s.tick<to){
   const time=s.start+(++s.tick)*1000/60;
   for(const c of s.cars)c.z+=c.v*dt;
   for(const p of s.players){
    if(p.done||p.out)continue;
    if(time-p.last>16000){p.out=true;continue}
    const k=time-p.last>1150?0:p.keys;
    for(const key of ['cd','hit','safe','hurt','evade','evadeCD','fall','block'])if(p[key])p[key]=Math.max(0,p[key]-dt);
    if(p.fall){p.vx*=.9;p.z+=p.v*dt;continue}
    if(k&32&&!p.evadeCD){p.evade=.42;p.evadeCD=1.6}
    if(k&16&&!p.cd&&!p.wind){
     p.wind=.2;p.cd=.84;p.kick=!p.kick;
     const near=s.players.filter(q=>q!==p&&!q.out&&!q.done&&Math.abs(q.z-p.z)<5).sort((a,b)=>Math.abs(a.z-p.z)-Math.abs(b.z-p.z)||a.id-b.id)[0];
     if(near)p.side=near.x<p.x?-1:1
    }
    const steer=Number(!!(k&2))-Number(!!(k&1)),brake=k&4,dirt=Math.abs(p.x)>5.04,z=p.z;
    const bend=.0039*Math.min(1,z/110)*(.67*Math.sin(z/88)+.47*Math.sin(z/52.6)+.27*Math.cos(z/128));
    const draft=s.players.some(q=>!q.out&&!q.done&&q.z>z+2&&q.z<z+16&&Math.abs(p.x-q.x)<1);
    const rush=!!(k&8&&!brake&&!p.block&&p.energy>0);if(rush&&!p.boost)p.v+=dash.kick;p.boost=rush;
    p.energy=bound(p.energy+(p.boost?-dash.drain:draft?dash.draft:dash.regen)*dt,0,100);
    if(!p.energy)p.block=1.7;
    const cap=brake?9:dirt?24:43+(p.boost?dash.push:0)+(draft?1.45:0);
    p.v+=bound(cap-p.v,-dt*(brake?32:dirt?22:10),dt*(15-.115*p.v+(p.boost?dash.force:0)));
    // Bit 6: lái cảm ứng, bit 7-12 là vị trí ngang ngón tay chỉ tới.
    const drag=k&64&&!steer,slide=drag?bound((((k>>7)&63)/63*9.6-4.8-p.x)*6,-7.4,7.4):steer*6.65-bend*p.v*p.v*.10;
    p.vx+=(slide-p.vx)*(p.hurt>.21?.05:.18);
    p.lean+=((drag?bound(p.vx/7,-1,1):steer)*.89+bend*92-p.lean)*.125;
    p.x=bound(p.x+p.vx*dt,-6.1,6.1);p.z+=p.v*dt;
    if(p.z>=length){
     p.finish=Math.round((s.tick/60-(p.z-length)/p.v)*1000);p.z=length;p.done=true;
     s.stop=Math.min(s.stop,s.tick+1320);continue
    }
    if(!p.safe)for(const c of s.cars)if(Math.abs(c.z-p.z)<2.22&&Math.abs(c.x-p.x)<1.27){harm(p,p.x<c.x?-1:1,true);break}
   }
   for(const p of s.players)if(!p.out&&!p.done&&p.wind>0&&(p.wind=Math.max(0,p.wind-dt))===0){
    const q=s.players.filter(q=>p!==q&&!q.out&&!q.done&&!q.safe&&!q.evade&&Math.abs(q.x-p.x)<2.5&&q.z-p.z<4.5&&q.z-p.z>-2.25)
     .sort((a,b)=>Math.abs(a.z-p.z)-Math.abs(b.z-p.z))[0];
    p.hit=p.kick?moves.kick.back:moves.punch.back;
    if(q){p.side=q.x<p.x?-1:1;harm(q,p.side,false);p.hits++;p.energy=Math.min(100,p.energy+18)}
   }
   if(s.tick>=s.stop||s.players.every(p=>p.done||p.out)){
    s.status='result';for(const p of s.players)if(!p.done)p.out=true;
    break
   }
  }
 }
 // Nhật ký thao tác: [thời điểm, id, số thứ tự, phím]. Máy chủ và mọi máy chơi phát lại
 // cùng một nhật ký từ cùng một mốc nên ra cùng một kết quả, dù gói tin đến trễ.
 const windowMs=700;
 function replay(s,log,to){
  for(const [at,id,seq,keys] of log.slice().sort((a,b)=>a[0]-b[0])){
   if(at>to)break;
   advance(s,at);
   const p=s.players.find(p=>p.id===id);
   if(p&&seq>p.seq&&!p.left){p.keys=keys;p.seq=seq;p.last=Math.max(p.last,at)}
  }
  advance(s,to)
 }
 const sorted=s=>s.players.slice().sort((a,b)=>(a.finish||Infinity)-(b.finish||Infinity)||Number(a.out)-Number(b.out)||b.z-a.z||a.id-b.id);
 return {advance,replay,windowMs,grid,sorted,colors,length}
})();
