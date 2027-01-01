// Luật đường tắt: vào bằng cách bám sát mép đường đúng chỗ. Trên cầu không có ô tô và đối thủ, chạy nhanh hơn, nhưng hẹp và có rào chắn.
const DECK={mouth:4.75,enter:.6,clip:.85,push:28,force:22,finger:.42};
const ramp01=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function shortcutsOf(level,len){
 const d=shortcutPlan[level];
 return shortcutAt.map((f,i)=>{const z0=Math.round(len*f),s=(i+level)%2?1:-1;return {...d,id:i,z0,z1:z0+shortcutLen,blocks:[{u:104,off:.85*s},{u:166,off:-.85*s}]}})
}
// Hình dạng cầu tại vị trí dọc z: tim cầu, độ cao và nửa bề rộng.
function deckAt(d,z,out={}){
 const u=z-d.z0,w=d.z1-z;
 out.x=d.side*(DECK.mouth+(d.x-DECK.mouth)*ramp01(20,78,u)*ramp01(20,78,w));
 out.y=d.h*ramp01(0,46,u)*ramp01(0,46,w);
 out.half=.95+1.15*ramp01(0,44,u)*ramp01(0,44,w);
 return out
}
const shortcutRules={
 initShortcuts(){
  this.deck=null;this.found=0;this.shortcuts=shortcutsOf(this.level,this.stage.len);
  // Chừa trống lối vào và lối ra để không bẫy nào chắn mất.
  this.hazards=this.hazards.filter(h=>!this.shortcuts.some(d=>{const a=h.z,b=h.z+(h.len||0);return b>d.z0-70&&a<d.z0+14||b>d.z1-24&&a<d.z1+46}))
 },
 deckEnter(lastZ){
  const p=this.p;if(this.deck||p.fall)return;
  for(const d of this.shortcuts)if(!d.told&&p.z>d.z0-135&&p.z<d.z0-20){d.told=true;this.signal('shortNear',d.side)}
  for(const d of this.shortcuts)if(lastZ<d.z0&&p.z>=d.z0){
   const x=p.x*d.side,gap=Math.abs(x-DECK.mouth);
   if(gap<DECK.enter){
    this.deck=d;p.off=p.x-d.side*DECK.mouth;if(this.aim!==null)this.aim=p.off/DECK.finger;
    d.at=this.time;d.hit=0;this.signal('shortIn',d.side)
   }else if(x<DECK.mouth&&gap<DECK.clip){this.harm(9,-d.side);this.signal('shortMiss',d.side)}
  }
 },
 deckMove(dt,lastZ){
  const p=this.p,d=this.deck,g=deckAt(d,p.z),max=g.half-.42;
  p.off+=p.vx*dt;
  if(Math.abs(p.off)>max){
   const s=Math.sign(p.off);p.off=s*max;if(p.safe<=0&&p.v>26&&p.z-d.z0>24&&d.z1-p.z>24)this.harm(6,-s);if(p.vx*s>0)p.vx=0
  }
  for(const b of d.blocks)if(lastZ<d.z0+b.u&&p.z>=d.z0+b.u&&Math.abs(p.off-b.off)<1.1){d.hit++;this.harm(14,p.off>b.off?1:-1)}
  p.x=g.x+p.off;p.y=g.y;
  if(p.z>=d.z1){
   this.deck=null;p.y=0;p.x=clamp(p.x,-5.2,5.2);p.off=0;this.found|=1<<d.id;if(this.aim!==null)this.aim=clamp(p.x,-4.7,4.7);
   p.safe=Math.max(p.safe,1.4);this.charge(15);this.style+=15;this.signal('shortOut',d.side)
  }
 }
};
