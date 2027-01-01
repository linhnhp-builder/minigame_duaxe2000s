class Race{
 constructor(level,bike,mods,signal=()=>{},difficulty=1,trial=false,seed=0,kit=0,prior=null,rule=null){
  this.level=level;this.stage=stages[level];this.bike=bike;this.spec=stats(bike,mods);this.signal=signal;
  this.rule=rule||{};this.mode=rule?{...modes[difficulty],...rule.mode}:modes[difficulty];this.difficulty=difficulty;this.trial=trial;
  this.kit=kit;fitKit(this.spec,kit);this.prior=prior;
  this.style=this.combo=this.bestCombo=this.chain=this.counters=this.passes=this.kicks=this.evades=0;this.aim=null;
  this.nextEvent=8;this.event=null;this.rand=randomStream((777+seed+level*73)*137);this.queue=[];
  this.tapBuffer=0;this.eventId=0;this.zoom=0;this.eventWins=0;
  const def=this.stage,pace=Math.min(def.pace,this.spec.v*(difficulty===0?1.058:trial?1.0:1.16));
  this.stage={...def,pace:pace*this.mode.speed*this.mode.chase,density:def.density*this.mode.traffic};
  this.time=0;this.rank=8;this.hits=0;this.kos=0;this.dodges=0;this.total=0;this.done=false;this.over=false;
  const rand=this.rng=randomStream(5226+level*67+seed);
  this.p={x:0,z:0,v:0,vx:0,life:100,energy:this.spec.cap*.78,lean:0,hit:0,wind:0,side:1,hurt:0,safe:0,fall:0,boost:false,cd:0,block:0,counter:0,kick:false};
  this.road=[];let prev=0;
  for(let i=0;i<this.stage.len+640;i++){
   let k=this.bend(i);prev+=k;this.road.push(prev);
  }
  this.rivals=[];
  let start=[-1.56,1.56,-3.47,.35,3.52,-1.87,1.91];
  for(let i=0;i<7;i++){
   let x=start[i];
   this.rivals.push({id:i,x,z:[2,3,8,9,8,16,17][i],v:0,home:x,goal:x,lean:0,vx:0,brain:1.7+rand()*2,cd:3.3+rand()*2,safe:0,hit:0,stun:0,hurt:0,fall:0,life:2,side:1,wind:0,pace:this.stage.pace+(i-3)*.88+rand()*.7,phase:rand()*6,done:false});
  }
  const names=['Minh Chớp','An Gió','Mây Tím','Tùng Rêu','Khoa Lam','Sơn Lửa',leaders[level][0]];
  for(let r of this.rivals)r.name=names[r.id];
  this.boss=this.rivals[6];Object.assign(this.boss,{boss:true,life:level===4||level===9?4:3,pace:this.stage.pace+1.96});
  if(this.rule.boss){this.boss.pace+=this.rule.boss.pace;this.boss.life+=this.rule.boss.life}
  this.initHazards(seed);this.initShortcuts();this.initRide();this.initKick();
  this.cars=[];let z=155;
  for(let i=0;z<this.stage.len+300;i++){
   let lane=(i===0?(rand()<.5?1:2):Math.floor(rand()*4)),front=lane===0||lane===1&&rand()>.42;
   let kind=(i+2*level)%7===4?'police':(i%4===2?'van':'car');
   let v=front?-17-rand()*5:14+rand()*5;
   this.cars.push({id:i,x:(lane-1.5)*2.52,z:z*(1-v/this.stage.pace),v,front,kind,passed:false,hits:new Set()});
   z+=this.stage.density*(.62+rand()*.44)
  }
 }
 bend(z){
  const n=this.level,t=z+142*n;
  const ramp=clamp(z/120,0,1);
  if(n===5)return ramp*(.0035*Math.sin(z/117)+.0024*Math.sin(z/46));
  if(n===6)return ramp*(.0012*Math.sin(z/80)+.0045*Math.sin(z/58)*Math.pow(Math.sin(z/211),4));
  if(n===7)return ramp*(.0038*Math.sin(z/83)+.0012*Math.sin(z/37))*(.5+.5*Math.cos(z/195));
  if(n===8)return ramp*(.0051*Math.sin(z/45)+.0023*Math.cos(z/96));
  if(n===9)return ramp*(.0064*Math.tanh(2.8*Math.sin(z/63))+.0019*Math.sin(z/24));
  return this.stage.div*.0039*Math.min(1,Math.max(0,z/110))*(.67*Math.sin(t/88)+.47*Math.sin(t/52.6)+.27*Math.cos(t/128));
 }
 target(){
  let best=null,dist=1e9;
  for(let r of this.rivals)if(attackRange(r,this.p)){
   let d=Math.abs(r.z-this.p.z)+Math.abs(r.x-this.p.x)*1.4;
   if(d<dist){dist=d;best=r}
  }
  return best;
 }
 charge(v){this.p.energy=clamp(this.p.energy+v,0,this.spec.cap)}
 harm(amount,dir,fall=false){
  const p=this.p;if(p.safe>0||p.fall>0)return;
  this.tapBuffer=this.combo=this.chain=0;
  p.life=Math.max(0,p.life-amount*this.mode.damage*(1-this.spec.armor));p.hurt=.4;p.vx=dir*5.6;p.v*=fall?.45:.75;
  p.safe=fall?2.4:1.15;this.addHeat(fall?-1:-.4);
  if(p.life<=0||fall){p.fall=1.14;p.side=dir;p.hit=p.wind=0;this.strike=null;p.boost=false}
  this.signal(fall?'crash':'ouch',dir);
 }
 // Né bằng lái: đối thủ vung tay mà mình đã lách ra thì được nạp nitro và mở phản công.
 dodged(r){
  const p=this.p;this.evades++;p.counter=1.4;p.cd=0;this.counterTarget=r;this.charge(18);this.style+=8;this.signal('dodge')
 }
 // soft: xe tự đấm thay người chơi, nhẹ hơn và không bao giờ đá.
 hit(held=false,soft=false){
  const p=this.p;if(p.cd>0||p.fall>0||p.wind>0||this.over||soft&&this.near<KICK.grace)return;
  const counter=!soft&&p.counter>0&&attackRange(this.counterTarget,p);
  const r=counter?this.counterTarget:this.target();
  p.side=r?Math.sign(r.x-p.x)||1:(p.lean<-.05?-1:1);
  // Đối thủ ở xa tay thì đá, ở gần thì đấm; trong combo thì đấm đá xen kẽ.
  p.kick=!soft&&(!!counter||!!r&&Math.abs(r.x-p.x)>1.75||this.chain>0&&this.combo%2===1);
  const move=p.kick?moves.kick:moves.punch;
  p.cd=(held?.76:.43)+move.wind;p.wind=move.wind;p.hit=0;this.strike={r,counter,held,soft};this.signal('swing')
 }
 // Tay hoặc chân chạm tới nơi: lúc này mới tính trúng hay trượt.
 land(){
  const p=this.p,{r,counter,held,soft,heavy}=this.strike||{};this.strike=null;p.wind=0;p.hit=p.kick?moves.kick.back:moves.punch.back;
  if(!r||r.done||r.fall>0||r.safe>(heavy?.6:0)||Math.abs(r.x-p.x)>(heavy?3.7:3.1)||Math.abs(r.z-p.z)>5.6){this.signal('miss');return}
  this.heavy=!!heavy;this.combo=Math.min(8,this.combo+1);this.chain=2.4;this.bestCombo=Math.max(this.bestCombo,this.combo);
  if(p.kick)this.kicks++;
  r.hurt=.33;r.stun=.34;r.safe=.38;r.wind=0;r.life=Math.max(0,r.life-(heavy?(r.boss?KICK.boss*(counter?2:1):r.life):counter?2:soft?KICK.soft:1));r.vx=p.side*(heavy?8:p.kick?5.4:2.85);r.v*=p.kick?.86:.94;r.cd=r.boss&&this.level===6?.65:2.4;
  this.lastHit=r.name;this.hits++;this.charge(heavy?KICK.charge:held?7:15);if(this.combo>1)this.style+=Math.min(this.combo,5)*2;
  if(counter){this.counters++;this.charge(30);this.style+=25;p.counter=0}
  if(!r.life){r.fall=1.5;r.v*=.52;r.side=p.side;r.safe=2.2;this.kos++;this.charge(12)}
  this.addHeat(!r.life?.62:.3);
  this.signal(counter?'counter':!r.life?'ko':p.kick?'kick':'hit',p.side)
 }
 eventStep(dt){
  const p=this.p;
  if(!this.event&&this.time>=this.nextEvent&&p.z<this.stage.len-Math.max(270,(this.spec.v+14)*6)&&!p.fall){
   if(!this.queue.length){
    this.queue=['chase','narrow','rush','block','pass'];
    for(let j=4;j>0;j--){let i=Math.floor(this.rand()*(j+1));[this.queue[i],this.queue[j]]=[this.queue[j],this.queue[i]]}
    if(this.queue[4]===this.lastEvent)this.queue.reverse()
   }
   let type=this.queue.pop();
   if(type==='pass'&&this.rivals.filter(a=>!a.done&&a.z>p.z&&a.z-p.z<60).length<2)type='rush';
   if(type==='rush'&&!this.rivals.some(a=>!a.done&&!a.fall&&Math.abs(a.z-p.z)<55))type='block';
   if(type===this.lastEvent)type='chase';
   this.lastEvent=type;this.nextEvent=this.time+10+this.rand()*4.8-this.heatLevel()*.7;
   const e=this.event={type,id:++this.eventId,age:0,life:p.life,side:this.rand()<.5?-1:1,passed:new Set(),start:p.z};
   if(type==='block'){
    let x=p.x<0?-1.26:1.26;
    this.cars.push({id:500+e.id,kind:'van',front:false,x,z:p.z+118,v:8,hits:new Set(),passed:false});
    e.side=Math.sign(x)
   }
   if(type==='rush'){
    let a=this.rivals.filter(a=>!a.fall&&!a.done).sort((a,b)=>Math.abs(a.z-p.z)-Math.abs(b.z-p.z))[0];
    if(a){a.rush=6;a.brain=0}
   }
   if(type==='chase')e.gap=23;
   this.signal('event')
  }
  const e=this.event;if(!e)return;
  e.age+=dt;
  if(e.type==='narrow'&&e.age>2&&e.age<6&&!this.deck&&Math.abs(p.x)>3.25){
   this.harm(6,-Math.sign(p.x));p.x=clamp(p.x,-3.2,3.2)
  }
  if(e.type==='chase'){
   e.gap+=dt*(p.v-this.spec.v*1.02);
   if(e.gap<=0){this.harm(9,p.x>0?-1:1);e.failed=true}
  }
  if(e.age>=6||e.failed||e.passed.size>=2){
   const clear=!e.failed&&(e.type==='pass'?e.passed.size>=2:p.life>=e.life);
   if(clear){this.eventWins++;this.style+=20;this.charge(15);this.addHeat(.35)}
   this.event=null;this.signal(clear?'clear':'fail')
  }
 }
  step(dt,keys){
  if(this.over)return;
  this.time+=dt;
  const p=this.p,s=this.spec,level=this.level;
  for(let m of [p,...this.rivals])for(let k of ['hit','safe','hurt','cd','fall'])m[k]=Math.max(0,m[k]-dt);
  if(p.wind>0&&(p.wind=Math.max(0,p.wind-dt))===0)this.land();
  if(p.life<=0){if(!p.fall){this.over=true;this.signal('end')}return}
  p.counter=Math.max(0,p.counter-dt);this.kickStep(dt);
  this.chain=Math.max(0,this.chain-dt);if(!this.chain)this.combo=0;
  this.eventStep(dt);
  const steer=(keys.right?1:0)-(keys.left?1:0),brake=!!keys.brake;
  const curve=this.bend(p.z),deck=this.deck,dirt=!deck&&Math.abs(p.x)>5.04;
  p.block=Math.max(0,p.block-dt);p.surge=Math.max(0,(p.surge||0)-dt);
  const ground=deck?{grip:1,cap:1}:this.surface(dt),lastZ=p.z;if(this.rule.grip&&!deck)ground.grip*=this.rule.grip;p.grip=ground.grip;
  if(this.rule.freeDash){p.energy=s.cap;p.block=0}
  const canBoost=!!(keys.boost&&!this.rule.noDash&&!brake&&!p.fall&&!p.block&&p.energy>(p.boost?0:RIDE.start));
  if(canBoost&&!p.boost){this.signal('boost');p.v+=RIDE.kick*Math.min(1,this.sinceDash/.9);this.sinceDash=0;this.kickdown()}
  if(!canBoost)this.sinceDash+=dt;
  p.boost=canBoost;
  if(p.boost){this.charge(-dt*RIDE.drain);if(!p.energy)p.block=1.7}
  let drafting=false;
  for(let r of this.rivals)if(r.z>p.z+2&&r.z<p.z+16&&Math.abs(r.x-p.x)<.98&&!r.fall)drafting=true;
  if(!p.boost&&!p.fall)this.charge(dt*(drafting?dash.draft:dash.regen));
  this.drafting=drafting;const pull=this.gearStep(dt);this.weaveLeft=Math.max(0,this.weaveLeft-dt);
  if(p.fall){p.v=Math.max(5,p.v-11*dt);p.vx*=Math.exp(-dt*5);p.lean*=.93}
  else{
   let cap=brake?9:dirt?s.v*.57:s.v*ground.cap+(canBoost?RIDE.push:0)+(drafting?1.45:0)+(p.surge?8:0)+(deck?DECK.push:0);
   if(p.v<cap)p.v=Math.min(cap,p.v+dt*(s.force*Math.max(.25,1-.38*p.v/s.v)+(canBoost?RIDE.force:0)+(p.surge?16:0)+(deck?DECK.force:0))*pull);
   else p.v=Math.max(cap,p.v-dt*(brake?32:dirt?22:10));
   let drift=curve*p.v*p.v*(.103+Math.min(level,5)*.007)*this.mode.steer;
   // aim: vị trí ngang mà ngón tay chỉ tới. Có bấm phím thì phím được ưu tiên.
   const drag=this.aim!==null&&!steer,reach=7.4+Math.min(p.v/20,1)*3.2;
   const slide=deck?(drag?clamp((this.aim*DECK.finger-p.off)*6,-5,5):steer*4.2-drift*.35):drag?clamp((this.aim-p.x)*7.5,-reach,reach):steer*(5.2+Math.min(p.v/20,1)*3)-drift;
   p.vx=mix(p.vx,slide,1-Math.exp(-dt*(p.hurt>.21?3:15*ground.grip)));
   p.lean=mix(p.lean,(drag?clamp(p.vx/7,-1,1):steer)*.89+curve*92,1-Math.exp(-dt*8));
   if(this.tapBuffer&&!p.cd){this.hit(false);this.tapBuffer=0}else if(keys.hit)this.hit(this.attackHeld,!!keys.soft);
  }
  this.tapBuffer=Math.max(0,this.tapBuffer-dt);this.attackHeld=!!keys.hit;
  this.zoom=mix(this.zoom,p.boost?1:0,1-Math.exp(-dt*5));
  if(p.fall&&this.aim!==null&&!deck)this.aim=clamp(p.x,-4.7,4.7);
  p.z+=p.v*dt;if(deck)this.deckMove(dt,lastZ);else{p.x=clamp(p.x+p.vx*dt,-5.68,5.68);this.deckEnter(lastZ)}
  if(this.time>3&&!this.deck&&!deck&&Math.abs(p.x)>5.37&&p.safe<=0&&p.v>26){
   let dir=-Math.sign(p.x);this.harm(8,dir);p.x+=dir*.48
  }
  this.hazardStep(dt,lastZ);
  for(let o of this.cars){
   let last=o.z-p.z+p.v*dt;o.z+=o.v*dt;let dz=o.z-p.z;
   if(!o.passed&&last>0&&dz<=0){
    o.passed=true;let dx=Math.abs(o.x-p.x);
    if(dx<2.03&&dx>1.14&&!p.safe&&!p.fall){this.dodges++;this.weaveBy(Math.sign(o.x-p.x));this.addHeat(.2);this.signal('near',p.nearSide)}
   }
   if(Math.abs(dz)<2.17&&Math.abs(o.x-p.x)<1.12&&!o.hits.has(8)&&!this.deck){
    o.hits.add(8);this.harm(o.front?31:25,p.x>o.x?1:-1,true)
   }
  }
  for(let r of this.rivals){
   r.stun=Math.max(0,r.stun-dt);r.brain-=dt;
   if(r.fall>0){r.v*=Math.exp(-dt*.61);r.vx*=Math.exp(-dt*6);r.x=clamp(r.x+r.vx*dt,-4.8,4.8);r.z+=r.v*dt;if(r.z>=this.stage.len&&!r.done){r.done=true;r.finish=this.time-(r.z-this.stage.len)/Math.max(1,r.v)}continue}
   if(r.life===0){r.life=r.boss?(level===4||level===9?4:3)+(this.rule.boss?.life||0):2;r.cd=2.8;r.wind=0}
   let gap=r.z-p.z,dx=r.x-p.x;
   r.rush=Math.max(0,(r.rush||0)-dt);
   const close=r.rush||r.boss&&(level===1&&Math.abs(curve)>.0015||level===8);
   if(close){r.goal=clamp(p.x+(dx>0?1.26:-1.26),-4.2,4.2);r.brain=.25}
   if(r.brain<=0){
    r.brain=1.1+this.rng()*1.9;
    r.goal=Math.abs(gap)<11&&this.rng()<this.mode.pressure+this.heatLevel()*.05?clamp(p.x+(dx>0?1.13:-1.13),-4.25,4.25):clamp(r.home+(this.rng()-.5)*4,-4.25,4.25);
   }
   let target=r.goal+Math.sin(this.time*1.52+r.phase)*.32;
   for(let car of this.cars){
    let d=car.z-r.z;
    if(d>0&&d<(car.front?39:19)&&Math.abs(car.x-r.x)<1.62){
     let avoid=Math.abs(car.x)>2?-Math.sign(car.x):Math.sign(r.x-car.x)||1;
     target=car.x+avoid*2.12;
    }
    if(Math.abs(d)<1.8&&Math.abs(car.x-r.x)<1.17&&!car.hits.has(r.id)){
     r.v*=.72;r.stun=.33;car.hits.add(r.id)
    }
   }
   // Đối thủ cũng phải tránh rào chắn và chọn nửa đường an toàn trước cổng.
   for(let h of this.hazards){
    const d=h.z-r.z;if(d>42)break;if(d<0)continue;
    if(h.kind==='block'&&Math.abs(h.x-r.x)<1.7)target=h.x+(h.x>2?-1:h.x<-2?1:Math.sign(r.x-h.x)||1)*2.2;
    if((h.kind==='laser'||h.kind==='fire')&&target*h.side>-.8)target=-h.side*(1.3+r.id%2*2.3)
   }
   for(let a of this.rivals)if(a!==r&&Math.abs(a.z-r.z)<3&&Math.abs(a.x-r.x)<1.07)target+=Math.sign(r.x-a.x||a.id-r.id)*1.7;
   let aim=clamp((target-r.x)*2.3,-3.85,3.85);
   if(!r.stun)r.vx=mix(r.vx,aim,1-Math.exp(-dt*6));
   r.lean=mix(r.lean,r.vx*.16+this.bend(r.z)*89,1-Math.exp(-dt*7));
   r.x=clamp(r.x+r.vx*dt,-4.93,4.93);
   const catchup=clamp((-gap-18)*.1,0,RIDE.rival.chase)*clamp((this.stage.len-p.z)/250,0,1);
   let cap=r.pace+catchup+Math.sin(r.phase+this.time*.64)*1.24;
   if(r.rush)cap+=clamp(-gap*.35,-7,9);
   if(r.boss){
    if(level===0&&Math.abs(curve)<.001)cap+=1.55;
    if(level===3&&Math.abs(curve)>.002)cap+=2.25;
    if(level===5&&gap<0&&gap>-34)cap+=2.8;
    if(level===7&&this.time%9<2.2)cap+=4.2;
    if(level===9&&r.z>this.stage.len-390)cap+=3.6
   }
   // Đối thủ cũng biết phóng: từng đợt ngắn, độ khó càng cao càng thường xuyên.
   r.dash=Math.max(0,(r.dash||0)-dt);r.nextDash=(r.nextDash??4+r.phase)-dt;
   if(r.nextDash<=0){r.nextDash=this.mode.dash*(.7+.6*((r.id*.37+this.time*.11)%1));if(Math.abs(gap)<80&&!r.stun)r.dash=RIDE.rival.time}
   r.boost=r.dash>0;if(r.boost)cap+=RIDE.rival.push;
   if(gap>65&&p.z<this.stage.len-340)cap-=Math.min(6,(gap-65)*.07);
   r.v+=clamp(cap-r.v,-dt*7,dt*((r.boost?RIDE.rival.force:0)+(10.2+Math.min(level,5)*.7)*this.mode.speed-2*r.v/r.pace));
   r.z+=dt*r.v;
   if(r.z>=this.stage.len&&!r.done){r.done=true;r.finish=this.time-(r.z-this.stage.len)/Math.max(1,r.v)}
   if(this.event?.type==='pass'&&r.z<p.z&&r.z-r.v*dt>=p.z-p.v*dt)this.event.passed.add(r.id);
   if(r.done||p.fall||r.stun||r.hurt)continue;if(this.deck){r.wind=0;continue}
   if(r.wind>0){
    r.wind=Math.max(0,r.wind-dt);
    if(!r.wind){
     r.hit=.29;r.side=dx>0?-1:1;r.cd=(2.6+this.rng()*1.5)*(1-this.heatLevel()*.07);
     if(Math.abs(dx)<1.95&&Math.abs(gap)<2.8)this.harm(12+Math.min(level,6),r.side);else if(Math.abs(dx)<3.8&&Math.abs(gap)<4.5&&!p.fall)this.dodged(r)
    }
   }else if(!r.cd&&!p.safe&&Math.abs(dx)<1.8&&Math.abs(gap)<2.8){r.wind=this.mode.attack*(r.boss&&(level===2||level===8)?.78:1);r.side=dx>0?-1:1;r.kick=r.boss||Math.abs(dx)>1.5||!r.kick}
   if(Math.abs(gap)<1.3&&Math.abs(dx)<.92&&!p.safe){
    let push=(.94-Math.abs(dx))*Math.sign(dx||1);
    p.x=clamp(p.x-push*.29,-5.68,5.68);r.x=clamp(r.x+push*.72,-5,5);
   }
  }
  this.rank=1+this.rivals.filter(r=>r.z>p.z).length;
  if(p.z>=this.stage.len&&p.life>0){
   this.done=true;this.over=true;
   const finish=this.time-(p.z-this.stage.len)/Math.max(1,p.v);
   this.rank=1+this.rivals.filter(a=>a.done&&a.finish<=finish).length;
   this.beatBoss=!this.boss.done||this.boss.finish>finish;
   this.recordBonus=!this.trial&&this.prior&&this.time<this.prior?50:0;
   this.style+=this.recordBonus;
   this.total=rewardFor(this);
   this.signal('end');
  }
 }
}
Object.assign(Race.prototype,hazardRules,shortcutRules,rideRules,kickRules);
