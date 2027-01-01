// Cú đá tự tay của đua đơn trên cảm ứng: bấm nút thì hạ ngay đối thủ thường, thủ lĩnh cần nhiều cú.
// reach/front/back: tầm của nút (m) · wait: chờ hồi (giây) · charge: nitro khi trúng · boss: sức đá lên thủ lĩnh
// soft: sức cú đấm tự động · grace: đối thủ vào tầm bao lâu thì xe mới tự đấm, để người chơi kịp bấm trước
const KICK={reach:3.2,front:6.5,back:3.2,wait:1.6,miss:.6,wind:.14,charge:18,boss:1.5,soft:.67,grace:.4};
const kickRules={
 initKick(){this.kickCd=0;this.kickWait=KICK.wait;this.near=0;this.heavy=false},
 kickTarget(){
  let best=null,far=1e9;const p=this.p;if(this.deck||p.fall>0)return null;
  for(const r of this.rivals){
   const dx=Math.abs(r.x-p.x),dz=r.z-p.z;if(r.done||r.fall>0||!r.life||r.safe>.6||dx>KICK.reach||dz>KICK.front||dz<-KICK.back)continue;
   const d=Math.abs(dz)+dx*1.4;if(d<far){far=d;best=r}
  }
  return best
 },
 kickStep(dt){
  this.kickCd=Math.max(0,this.kickCd-dt);this.near=this.target()?this.near+dt:0;
  // Trong nhịp vung chân, đối thủ được hút về đúng chỗ bàn chân chạm tới để nhìn ra là trúng thật.
  const k=this.strike,p=this.p;if(k?.heavy&&k.r&&p.wind>0&&!k.r.fall){const e=1-Math.exp(-dt*18);k.r.z=mix(k.r.z,p.z+.9,e);k.r.x=mix(k.r.x,clamp(p.x+p.side*1.9,-4.93,4.93),e)}
 },
 // Chen ngang được cú đấm đang dở, vì người chơi vừa ra lệnh.
 kick(){
  const p=this.p;if(this.over||this.online||p.fall>0||p.life<=0||this.kickCd>0)return false;
  const r=this.kickTarget(),counter=!!r&&p.counter>0;
  p.side=r?Math.sign(r.x-p.x)||1:p.lean<-.05?-1:1;p.kick=true;p.hit=0;p.wind=KICK.wind;p.cd=KICK.wind+.5;
  this.strike={r,counter,heavy:true};this.kickWait=this.kickCd=r?KICK.wait:KICK.miss;this.signal('swing');return !!r
 }
};
