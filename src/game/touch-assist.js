// Chơi một ngón: người chơi chỉ lái, xe tự đánh khi áp sát và tự bật nitro khi đầy bình.
const assistState={boost:false};
function touchAssist(r,keys){
 const p=r.p,cap=r.spec.cap,v=Math.max(12,p.v);
 // Không bật nitro khi phía trước có xe, rào hoặc cổng đang khóa phía mình.
 const blocked=r.cars.some(c=>{const t=(c.z-p.z)/Math.max(6,v+10-c.v);return t>0&&t<1.7&&Math.abs(c.x-p.x)<1.5})||
  (r.hazards||[]).some(h=>{const t=(h.z-p.z)/(v+8);return t>0&&t<1.3&&(h.kind==='block'&&Math.abs(h.x-p.x)<1.5||h.side&&p.x*h.side>.2)});
 if(assistState.boost?p.energy<4||p.fall||blocked:p.energy>cap*.88&&p.v>22&&!blocked&&!p.fall)assistState.boost=!assistState.boost;
 return {...keys,boost:assistState.boost||!!keys.boost,hit:!!keys.hit||!!r.target()}
}
