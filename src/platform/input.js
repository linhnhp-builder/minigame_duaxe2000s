const controls=$$('#touch button'),keys={},pointers=new Map(),held=new Set(),codeMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',ShiftLeft:'boost',ShiftRight:'boost',ArrowUp:'boost',KeyW:'boost',Space:'hit',KeyF:'hit',KeyE:'dodge'};
function readInput(){
 for(let elem of controls){
  let act=elem.dataset.act;let down=held.has(act)||Array.from(pointers.values()).includes(act);
  if(keys[act]!==down){keys[act]=down;elem.classList.toggle('down',down);if(race?.online)net.change()}
 }
}
let tapSide='',tapLeft=0;
function resetKeys(){if(race)race.tapBuffer=0;tapLeft=0;tapSide='';pointers.clear();held.clear();readInput()}
function press(k){
 if(race?.online){net.tap(k);return}
 if(k==='left'||k==='right'){tapSide=k;tapLeft=.085}
 if(view==='racing'&&k==='hit'){if(!race.p.fall&&race.p.cd>0&&race.p.cd<=.28)race.tapBuffer=.30;else race.hit();race.attackHeld=true}
 if(view==='racing'&&k==='dodge'){race.evade();race.dodgeHeld=true}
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
 e.preventDefault();if(e.repeat)return;held.add(k);press(k);readInput();
});
window.addEventListener('keyup',e=>{held.delete(codeMap[e.code]);readInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{resetKeys();pause()});
