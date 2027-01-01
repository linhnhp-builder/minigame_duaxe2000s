const actions=['left','right','brake','boost','hit'],keys={},held=new Set(),codeMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',ShiftLeft:'boost',ShiftRight:'boost',ArrowUp:'boost',KeyW:'boost',Space:'hit',KeyF:'hit'};
function readInput(){
 for(const act of actions){const down=held.has(act);keys[act]=down}
}
// --- Lái một ngón (hoặc giữ chuột): kéo ngang ở bất kỳ đâu, xe đi theo ngón tay và giữ làn khi nhấc tay ---
let touchMode=!!window.matchMedia?.('(pointer:coarse)')?.matches,finger=null,dragHints=3;
// Chạm thật bằng ngón tay. Kéo chuột trên PC cũng lái được nhưng không có nút Đá và hướng dẫn cảm ứng.
let fingers=touchMode;
const dragHint=$('#dragHint');
function setTouchMode(on){touchMode=on;document.body.classList?.toggle('touch',on);if(race&&!on)race.aim=null}
setTouchMode(touchMode);
const metersPerPixel=()=>9.8/(Math.min(innerWidth,innerHeight)*.62);
raceScreen.addEventListener('pointerdown',e=>{
 if(!race||!['racing','countdown'].includes(view)||e.target.closest('button'))return;
 e.preventDefault();if(e.pointerType==='touch')fingers=true;if(!touchMode)setTouchMode(true);
 finger={id:e.pointerId,x:e.clientX};try{raceScreen.setPointerCapture(e.pointerId)}catch{}
 if(race.aim===null)race.aim=clamp(race.p.x,-4.7,4.7)
});
raceScreen.addEventListener('pointermove',e=>{
 if(!finger||finger.id!==e.pointerId||!race)return;
 const dx=e.clientX-finger.x;if(!dx)return;finger.x=e.clientX;
 race.aim=clamp((race.aim??race.p.x)+dx*metersPerPixel(),-4.7,4.7);coach.drag(abs(dx));
 if(!dragHint.hidden&&view==='racing')dragHint.hidden=true;
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])raceScreen.addEventListener(type,e=>{if(finger?.id===e.pointerId)finger=null});
function beginDrive(){
 finger=null;if(touchMode)race.aim=clamp(race.p.x,-4.7,4.7);
 dragHint.querySelector?.('b').replaceChildren(touchMode?'Kéo một ngón để lái · Giữ nút để phóng':'← → để lái · Space đánh · giữ ↑ để phóng');
 dragHint.querySelector?.('small').replaceChildren(touchMode?'Giữ Phóng lúc đếm ngược để rồ ga':'Giữ ↑ lúc đếm ngược để rồ ga');
 // Đua đơn trên cảm ứng có hướng dẫn từng bước riêng (coach.js)
 if(coach.start())dragHint.hidden=true;else{dragHint.hidden=dragHints<=0;dragHints--}
}
// Nút Phóng: giữ để tăng tốc. Ngón cái giữ nút, ngón kia vẫn lái được cùng lúc.
const dashBtn=$('#dash');
dashBtn.addEventListener('pointerdown',e=>{
 e.preventDefault();e.stopPropagation();if(!race||!['racing','countdown'].includes(view))return;
 try{dashBtn.setPointerCapture(e.pointerId)}catch{}
 slid=false;held.add('boost');readInput();press('boost');if(navigator.vibrate)try{navigator.vibrate(12)}catch{}
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])dashBtn.addEventListener(type,()=>{held.delete('boost');readInput()});
dashBtn.addEventListener('contextmenu',e=>e.preventDefault());
// Nút Đá: chỉ hiện khi đối thủ ở sát. Đang giữ Phóng, trượt ngón lên nút này cũng đá, xe vẫn phóng.
const kickBtn=$('#kick');let slid=false;
function kickNow(){
 if(view!=='racing'||!race||race.online||kickBtn.hidden)return;
 if(race.kickCd>0||race.p.fall)return;
 if(race.kick())coach.done('kick');if(navigator.vibrate)try{navigator.vibrate(12)}catch{}
}
kickBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();kickNow()});
kickBtn.addEventListener('contextmenu',e=>e.preventDefault());
dashBtn.addEventListener('pointermove',e=>{
 if(!held.has('boost')||kickBtn.hidden){slid=false;return}
 const q=kickBtn.getBoundingClientRect(),on=e.clientX>q.left-12&&e.clientX<q.right+20&&e.clientY>q.top-30&&e.clientY<q.bottom;
 if(on&&!slid)kickNow();slid=on
});
let tapSide='',tapLeft=0;
function resetKeys(){if(race)race.tapBuffer=0;tapLeft=0;tapSide='';held.clear();readInput()}
function press(k){
 if(race?.online){net.tap(k);return}
 if(k==='left'||k==='right'){tapSide=k;tapLeft=.085}
 if(view==='racing'&&k==='hit'){if(!race.p.fall&&race.p.cd>0&&race.p.cd<=.28)race.tapBuffer=.30;else race.hit();race.attackHeld=true}
}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'||e.code==='KeyP'){
  if(e.repeat)return;
  if(view.startsWith('net')||race?.online){net.back();return}
  if(view==='racing'||view==='countdown')pause();
  else if(view==='pauseMenu')resume();
  else if(view!=='menu')home();return
 }
 if(view==='menu'&&e.code==='Enter'&&(document.activeElement===document.body||document.activeElement===lobby)){pickMode(data.level);return}
 if(view!=='racing'&&view!=='countdown')return;
 let k=codeMap[e.code];if(!k)return;
 if(touchMode)setTouchMode(false);
 e.preventDefault();if(e.repeat)return;held.add(k);press(k);readInput();
});
window.addEventListener('keyup',e=>{held.delete(codeMap[e.code]);readInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{resetKeys();pause()});
