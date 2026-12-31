const controls=$$('#touch button'),keys={},pointers=new Map(),held=new Set(),codeMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',ShiftLeft:'boost',ShiftRight:'boost',ArrowUp:'boost',KeyW:'boost',Space:'hit',KeyF:'hit'};
function readInput(){
 for(let elem of controls){
  let act=elem.dataset.act;let down=held.has(act)||Array.from(pointers.values()).includes(act);
  if(keys[act]!==down){keys[act]=down;elem.classList.toggle('down',down);if(race?.online)net.change()}
 }
}
// --- Lái một ngón: kéo ngang ở bất kỳ đâu, xe đi theo ngón tay và giữ làn khi nhấc tay ---
let touchMode=!!window.matchMedia?.('(pointer:coarse)')?.matches,finger=null,dragHints=3;
const dragHint=$('#dragHint');
function setTouchMode(on){touchMode=on;document.body.classList?.toggle('touch',on);if(race&&!on)race.aim=null}
setTouchMode(touchMode);
const metersPerPixel=()=>9.8/(Math.min(innerWidth,innerHeight)*.62);
raceScreen.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||!race||!['racing','countdown'].includes(view)||e.target.closest('button'))return;
 e.preventDefault();if(!touchMode)setTouchMode(true);
 finger={id:e.pointerId,x:e.clientX};try{raceScreen.setPointerCapture(e.pointerId)}catch{}
 if(race.aim===null)race.aim=clamp(race.p.x,-4.7,4.7)
});
raceScreen.addEventListener('pointermove',e=>{
 if(!finger||finger.id!==e.pointerId||!race)return;
 const dx=e.clientX-finger.x;if(!dx)return;finger.x=e.clientX;
 race.aim=clamp((race.aim??race.p.x)+dx*metersPerPixel(),-4.7,4.7);
 if(!dragHint.hidden&&view==='racing')dragHint.hidden=true;
 if(race.online)net.change()
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])raceScreen.addEventListener(type,e=>{if(finger?.id===e.pointerId)finger=null});
function beginDrive(){
 finger=null;assistState.boost=false;if(!touchMode){dragHint.hidden=true;return}
 race.aim=clamp(race.p.x,-4.7,4.7);dragHint.hidden=dragHints<=0;dragHints--
}
let tapSide='',tapLeft=0;
function resetKeys(){if(race)race.tapBuffer=0;tapLeft=0;tapSide='';pointers.clear();held.clear();readInput()}
function press(k){
 if(race?.online){net.tap(k);return}
 if(k==='left'||k==='right'){tapSide=k;tapLeft=.085}
 if(view==='racing'&&k==='hit'){if(!race.p.fall&&race.p.cd>0&&race.p.cd<=.28)race.tapBuffer=.30;else race.hit();race.attackHeld=true}
}
for(let button of controls){
 button.onpointerdown=e=>{
  if(!['racing','countdown'].includes(view))return;
  e.preventDefault();button.setPointerCapture(e.pointerId);pointers.set(e.pointerId,button.dataset.act);readInput();press(button.dataset.act)
 };
 button.onpointermove=e=>{
  const key=pointers.get(e.pointerId);if(key!=='left'&&key!=='right')return;
  let side=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act]')?.dataset.act;
  if((side==='left'||side==='right')&&side!==key){pointers.set(e.pointerId,side);readInput()}
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{pointers.delete(e.pointerId);readInput()};
 button.oncontextmenu=e=>e.preventDefault()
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
