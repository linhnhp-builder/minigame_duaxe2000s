// Bóng của mình: ghi lại lượt về đích nhanh nhất rồi chiếu thành xe hologram ở lượt sau. Chỉ lưu trên máy.
const ghostKey='buiDuong.ghost.1',GHOST_STEP=.1;
let ghostLog=null,ghostRun=null,ghostPose=null;
const ghostStore=()=>{try{const v=JSON.parse(localStorage.getItem(ghostKey));return v&&typeof v==='object'?v:{}}catch{return {}}};
const ghostId=r=>r.daily?'d'+r.daily.day:r.level+'-'+r.difficulty;
const ghostOf=id=>{const g=ghostStore()[id];return g&&Array.isArray(g.d)&&g.d.length>=8&&g.time>0?g:null};
function ghostStart(r){
 ghostLog=[];ghostPose=null;ghostRun=data.ghostOff?null:ghostOf(ghostId(r));r.ghost=null
}
// Mỗi mẫu 4 số: dọc (dm), ngang (cm), cao (cm), cờ (1 phóng, 2 ra đòn, 4 đá, 8 ngã, 16 đánh bên trái).
function ghostRecord(r){
 if(r.online||!ghostLog)return;const p=r.p;
 if(r.time>=ghostLog.length/4*GHOST_STEP)ghostLog.push(Math.round(p.z*10),Math.round(p.x*100),Math.round((p.y||0)*100),(p.boost?1:0)|(p.hit>0||p.wind>0?2:0)|(p.kick?4:0)|(p.fall>0?8:0)|(p.side<0?16:0))
}
function ghostStep(r){
 const g=ghostRun;if(!g)return;
 const d=g.d,n=d.length/4,t=r.time/GHOST_STEP,i=Math.min(n-2,Math.floor(t)),f=Math.min(1.5,t-i),a=i*4,b=a+4,o=ghostPose||(ghostPose={name:'Bóng',hit:0,wind:0,hurt:0,safe:0,fall:0,lean:0});
 const flag=d[a+3],side=flag&16?-1:1;
 o.z=(d[a]+(d[b]-d[a])*f)/10;o.x=(d[a+1]+(d[b+1]-d[a+1])*f)/100;o.y=(d[a+2]+(d[b+2]-d[a+2])*f)/100;
 o.v=(d[b]-d[a])/10/GHOST_STEP;o.vx=(d[b+1]-d[a+1])/100/GHOST_STEP;o.lean=mix(o.lean,clamp(o.vx/7,-1,1)*.89+r.bend(o.z)*92,.1);
 o.boost=!!(flag&1);o.kick=!!(flag&4);o.side=side;o.hit=flag&2?Math.max(.02,(o.hit||.3)-1/60):0;o.fall=flag&8?.8:0;
 o.done=r.time>g.time;r.ghost=o;
 // Chênh lệch tính theo giây tại đúng chỗ xe mình đang chạy. Dương là mình chậm hơn.
 const z=r.p.z*10;let k=o.at||0;while(k<n-1&&d[k*4+4]<z)k++;o.at=k;
 o.gap=r.time-(k+clamp((z-d[k*4])/Math.max(1,(d[k*4+4]??d[k*4]+1)-d[k*4]),0,1))*GHOST_STEP
}
// Trả về chênh lệch với bóng cũ (âm là nhanh hơn); lưu lại nếu đây là lượt nhanh nhất.
function ghostFinish(r){
 if(!r.done||r.online||!ghostLog||r.ghostDone)return r.ghostDone;
 const all=ghostStore(),id=ghostId(r),old=ghostOf(id),out=r.ghostDone={first:!old,diff:old?r.time-old.time:0,saved:false};
 if(!old||r.time<old.time){
  for(const k of Object.keys(all))if(k[0]==='d'&&k!==id&&!(r.daily&&k===id))delete all[k];
  all[id]={time:r.time,d:ghostLog};
  try{localStorage.setItem(ghostKey,JSON.stringify(all));out.saved=true}catch{try{localStorage.setItem(ghostKey,JSON.stringify({[id]:all[id]}));out.saved=true}catch{}}
 }
 ghostLog=null;return out
}
