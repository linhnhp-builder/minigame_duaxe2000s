// Chướng ngại theo chặng và mức Truy nã. Tách khỏi Race để thêm luật mới không đụng luật đua.
const laneAt=i=>(i-1.5)*2.52,HEAT_MAX=5;
function buildHazards(level,length,density,seed){
 const law=roadLaws[level],rand=randomStream((seed+level*211+97)*61),plan=[],list=[];
 for(const [kind,gap] of law.layout){
  const step=kind==='pad'?gap:gap/density;
  for(let z=260+rand()*step*.7;z<length-150;z+=step*(.72+rand()*.56))plan.push([z,kind])
 }
 plan.sort((a,b)=>a[0]-b[0]);
 let free=0;
 for(let [z,kind] of plan){
  // Luôn chừa ít nhất 58 m để đọc đường giữa hai chướng ngại.
  z=Math.max(z,free);if(z>length-140)break;
  const lane=Math.floor(rand()*4),o={id:list.length,kind,z,used:false};
  if(kind==='water')Object.assign(o,{len:26+rand()*20,x:lane<2?-2.52:2.52,w:2.6});
  if(kind==='sand')Object.assign(o,{len:22+rand()*14,x:lane<2?-2.52:2.52,w:2.6});
  if(kind==='emp')Object.assign(o,{len:9,open:lane,x:0,w:5.2});
  if(kind==='pad')Object.assign(o,{len:7,x:laneAt(lane),w:1.05});
  if(kind==='block')Object.assign(o,{len:1.4,x:laneAt(lane),w:1.12});
  if(kind==='laser'||kind==='fire')Object.assign(o,{len:0,side:rand()<.5?-1:1,clock:rand()*2,period:kind==='fire'?2.5:2.1,warn:false});
  list.push(o);free=z+(o.len||0)+58
 }
 return list
}
const hazardRules={
 initHazards(seed){
  this.law=roadLaws[this.level];
  this.hazards=buildHazards(this.level,this.stage.len,this.mode.hazard,seed);
  this.strikes=[];this.wind=null;this.strikeId=0;
  this.nextWind=this.law.wind?7:Infinity;this.nextStrike=this.law.strike?7:Infinity;this.nextHunt=6;
  this.heat=this.mode.heat;this.heatFloor=this.rule.heat||(this.mode.heat?1:0);this.heatPeak=Math.floor(this.heat);this.calm=0;
 },
 heatLevel(){return Math.floor(this.heat+1e-6)},
 addHeat(v){
  const before=this.heatLevel();
  this.heat=clamp(this.heat+v,this.heatFloor,HEAT_MAX);if(v>0)this.calm=0;
  const now=this.heatLevel();
  if(now>before){
   if(now>this.heatPeak){this.heatPeak=now;this.style+=12*now}
   this.signal('heat',now)
  }
 },
 // Trả về hệ số lái và tốc độ của mặt đường tại vị trí xe.
 surface(dt){
  const p=this.p,out={grip:1,cap:1};
  if(p.fall)return out;
  for(const h of this.hazards){
   if(h.z>p.z+4)break;
   if(!h.len||p.z>h.z+h.len||p.z<h.z)continue;
   if(h.kind==='emp'){
    if(Math.abs(p.x-laneAt(h.open))<1.2)continue;
    if(!h.used){h.used=true;this.charge(-34);p.block=Math.max(p.block,1.5);p.hurt=.2;this.signal('emp')}
    continue
   }
   if(h.kind==='block'||Math.abs(p.x-h.x)>h.w)continue;
   if(h.kind==='pad'){
    if(!h.used){h.used=true;p.v=Math.min(p.v+8,this.spec.v+dash.push);this.charge(20);p.surge=.9;this.signal('pad')}
   }else{
    out.grip=h.kind==='water'?.24:.62;out.cap=h.kind==='water'?.96:.8;
    if(!h.used){h.used=true;this.signal(h.kind==='water'?'slip':'sand')}
   }
  }
  return out
 },
 hazardStep(dt,lastZ){
  const p=this.p,near=this.stage.len-p.z>170,level=this.heatLevel();
  this.calm+=dt;if(this.calm>4)this.heat=Math.max(this.heatFloor,this.heat-dt*.05);
  if(p.boost)this.addHeat(dt*.05);
  for(const h of this.hazards){
   if(h.z>p.z+260)break;
   if(h.kind==='laser'||h.kind==='fire'){
    // Khóa bên khi xe còn 1,15 giây để cú đổi bên cuối không bất công.
    if(h.z-p.z>p.v*1.15){
     h.clock+=dt;if(h.clock>=h.period){h.clock-=h.period;h.side*=-1}
     h.warn=h.period-h.clock<.42
    }else h.warn=false;
    if(lastZ<h.z&&p.z>=h.z&&!this.deck&&p.x*h.side>.3)this.harm(h.kind==='fire'?19:16,-h.side)
   }else if(h.kind==='block'&&!h.used&&!this.deck&&Math.abs(h.z-p.z)<1.7&&Math.abs(h.x-p.x)<1.16){
    h.used=true;this.harm(22,p.x>h.x?1:-1,true)
   }
  }
  if(this.time>this.nextWind&&near){
   this.wind={age:0,dir:p.x>0?-1:1,push:2.5+this.difficulty*.45};
   if(this.level===9)this.wind.dir=this.rand()<.5?-1:1;
   this.nextWind=this.time+this.law.wind*(.8+this.rand()*.5)/Math.sqrt(this.mode.hazard);this.signal('wind',this.wind.dir)
  }
  if(this.wind){
   const w=this.wind;w.age+=dt;
   if(w.age>1&&!p.fall&&!this.deck){
    const gust=w.dir*w.push*Math.sin(Math.min(1,(w.age-1)/2.1)*Math.PI)*dt;p.x=clamp(p.x+gust,-5.5,5.5);
    // Gió đẩy cả đích lái, nên người chơi cảm ứng cũng phải kéo ngược lại.
    if(this.aim!==null)this.aim=clamp(this.aim+gust,-4.9,4.9)
   }
   if(w.age>3.1)this.wind=null
  }
  if(this.time>this.nextStrike&&near&&!p.fall){
   const [every,skin]=this.law.strike;this.strikeAt(skin);
   this.nextStrike=this.time+every*(.78+this.rand()*.5)/Math.sqrt(this.mode.hazard)
  }
  // Truy nã từ mức 3: drone săn xuất hiện ở mọi chặng.
  if(level>=3&&near&&!p.fall&&!this.event&&!this.strikes.length&&this.time>this.nextHunt){
   this.strikeAt('drone');this.nextHunt=this.time+11-level*1.1+this.rand()*3
  }
  for(const s of this.strikes){
   s.age+=dt;
   if(!s.done&&s.age>=s.wait){
    s.done=true;const hit=Math.abs(p.x-s.x)<1.28&&Math.abs(p.z-s.z)<4.5;
    if(hit)this.harm(15,p.x>s.x?1:-1);else if(Math.abs(p.z-s.z)<9)this.charge(4);
    this.signal('strike',s.x)
   }
  }
  this.strikes=this.strikes.filter(s=>s.age<s.wait+.9)
 },
 strikeAt(skin){
  const p=this.p,wait=1.45-this.difficulty*.07;
  this.strikes.push({id:++this.strikeId,skin,age:0,wait,done:false,x:clamp(Math.round(p.x/2.52-.5)*2.52+1.26,-3.78,3.78),z:p.z+Math.max(p.v,18)*wait});
  this.signal('lock')
 }
};
