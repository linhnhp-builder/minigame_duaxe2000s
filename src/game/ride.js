// Cảm giác lái của đua đơn: hộp số tự động, rồ ga lúc xuất phát, lạng lách. Chơi nhóm dùng số liệu riêng trong bikes.js.
// start: bình tối thiểu để bắt đầu phóng. Nhấp nhả liên tục không được cú giật đầy.
// push: cộng vào tốc độ tối đa khi phóng (m/s) · force: sức kéo thêm · kick: cú giật lúc bấm · drain: bình mỗi giây.
const RIDE={push:36,force:38,kick:9,drain:27,start:12,hold:.20,cut:.07,tops:[0,.17,.31,.45,.59,.77,1.02],
 // Đối thủ phóng theo để cuộc đua vẫn sát nút
 rival:{push:24,force:16,time:2.4,chase:12}};
const rideRules={
 initRide(){Object.assign(this.p,{gear:1,rpm:.2,shift:0,gearAge:0,jolt:0});this.rev=0;this.weave=0;this.weaveLeft=0;this.sinceDash=9},
 // Trả về hệ số lực kéo: lúc nhả ga sang số thì gần như mất lực trong một nhịp rất ngắn.
 gearStep(dt){
  const p=this.p,top=this.spec.v+RIDE.push,at=g=>RIDE.tops[g]*top;
  p.gearAge+=dt;p.shift=Math.max(0,p.shift-dt);p.jolt*=Math.exp(-dt*6);
  if(p.gearAge>RIDE.hold){
   if(p.v>at(p.gear)*.985&&p.gear<6){p.gear++;p.gearAge=0;p.shift=RIDE.cut;p.jolt=Math.max(p.jolt,.55);if(!p.fall)this.signal('up',p.gear)}
   else if(p.gear>1&&p.v<at(p.gear-1)*.88){p.gear--;p.gearAge=0;if(!p.fall&&p.v>12)this.signal('down',p.gear)}
  }
  const want=clamp(p.v/at(p.gear),.12,1.12);p.rpm=mix(p.rpm,want,1-Math.exp(-dt*(p.shift?30:16)));
  return p.shift?.1:1
 },
 // Bấm phóng: trả về một số để máy gầm lên rồi kéo qua các số cao.
 kickdown(){const p=this.p;p.gear=Math.max(1,p.gear-1);p.gearAge=0;p.rpm=1.12;p.jolt=1},
 revUp(dt,held){this.rev=clamp(this.rev+(held?dt*1.5:-dt*1.8),0,1);this.p.rpm=.2+this.rev*.85+(held?Math.sin(this.rev*40+dt)*.02:0)},
 launch(){if(this.rev<.35)return;const p=this.p;p.v=5+13*this.rev;p.jolt=1;this.signal('launch')},
 // Lách sát liên tiếp thì mỗi lần vọt mạnh hơn.
 weaveBy(side){
  this.weave=this.weaveLeft>0?this.weave+1:1;this.weaveLeft=4;const n=Math.min(this.weave,5),p=this.p;
  p.surge=Math.max(p.surge||0,.45+.12*n);p.v+=1.6;p.jolt=Math.max(p.jolt,.35);this.charge(11+2*n);this.style+=n>1?n*2:0;p.nearSide=side
 }
};
