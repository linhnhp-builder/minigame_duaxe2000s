function pause(){
 if(race?.online)return;
 if(view!=='racing'&&view!=='countdown')return;
 active=false;cancelAnimationFrame(frameId);engineSound(false);resetKeys();pauseMenu()
}
function pauseMenu(){
 dialog('pauseMenu','Tạm dừng','<p>'+race.stage.name+' · '+race.mode.name+' · '+Math.max(0,Math.ceil(race.stage.len-race.p.z))+' m tới đích</p>'+lawCard(race.level)+viewCard()+btn('resume','Tiếp tục','play')+btn('retry','Đua lại','replay','dark')+btn('menu','Trang chính','home','dark'),{exit:'resume',sound:true})
}
function resume(){
 initAudio();hideOverlay();view=leftTime>0?'countdown':'racing';active=true;lastFrame=performance.now();frameId=requestAnimationFrame(loop)
}
function showText(label,duration=.87){callout.textContent=label;notice=duration;callout.hidden=false}
function signal(kind,dir){
 if(kind==='end')return;
 if(kind==='near')whoosh(dir,1);else fx(kind);
 if(kind==='up'||kind==='down')return;
 if(kind==='launch'){showText('Vọt!',.7);if(navigator.vibrate)try{navigator.vibrate(30)}catch{}return}
 if(kind==='event'&&race.event.type==='chase'&&ac&&data.sound){
  const siren=ac.createOscillator(),vol=ac.createGain(),t=ac.currentTime;
  siren.type='sine';siren.connect(vol).connect(master);vol.gain.setValueAtTime(.07,t);
  for(let i=0;i<6;i++)siren.frequency.linearRampToValueAtTime(i%2?540:860,t+i*.21);
  vol.gain.exponentialRampToValueAtTime(.001,t+1.3);siren.start(t);siren.stop(t+1.35)
 }
 if(hazardText(kind,dir))return;
 if(kind==='dodge'){showText('Né đẹp! +18 nitro',.85);return}
 if(kind==='fail'){showText('Trượt thử thách',.72);return}
 if(kind==='clear'){showText('Hoàn thành! +15 nitro',.84);return}
 if(kind==='kick'||kind==='counter'||kind==='hit'||kind==='ko'||kind==='ouch'||kind==='crash'){
  let bad=kind==='ouch'||kind==='crash';impact(dir,bad);
  if(navigator.vibrate&&bad)try{navigator.vibrate(38)}catch(e){}
  if(!bad&&navigator.vibrate&&(!touchMode||kind==='ko'))try{navigator.vibrate(kind==='ko'?32:14)}catch(e){}
  if(!bad&&race?.kos&&race.rivals.some(r=>r.fall>1.49))burst(race,dir);
  // Trên cảm ứng: xe tự đấm thì báo thật ngắn, người chơi tự đá thì báo rõ phần thưởng.
  if(touchMode&&fingers&&kind==='hit'&&!race.online){showText('Đấm!',.4);return}
  if(race.heavy&&(kind==='kick'||kind==='counter'||kind==='ko')){showText(kind==='ko'?'Đá bay '+race.lastHit+'! +'+(KICK.charge+12)+' nitro':'Đá trúng! +'+(KICK.charge+(kind==='counter'?30:0))+' nitro',.95);return}
  if(touchMode&&(kind==='hit'||kind==='kick'))return;
  showText(({kick:'Đá trúng '+race.lastHit+'!',counter:'Phản công! +30 nitro',hit:'Đánh trúng!',ko:'Hạ '+race.lastHit+'!',ouch:'Mất thăng bằng!',crash:'Va chạm!'})[kind],kind==='hit'?.44:.85)
 }else if(kind==='near')showText(race.weave>1?'Lạng lách ×'+race.weave+'!':'Lách sát!',.62)
}
// Lời báo của luật đường: ngắn, nói thẳng việc cần làm.
const alertBox=$('#alert');let alertLeft=0;
function showAlert(icon,text,time=1.5,tone=''){alertBox.className=tone;alertBox.firstElementChild.dataset.icon=icon;alertBox.lastElementChild.textContent=text;drawIcons(alertBox);alertBox.hidden=false;alertLeft=time}
function hazardText(kind,dir){
 if(kind==='heat'){showAlert('heat','Truy nã mức '+dir+' · Thưởng +'+12*dir,1.7,'hot');return true}
 if(kind==='wind'){showAlert('wind',dir<0?'Gió giật sang trái · Ghì phải':'Gió giật sang phải · Ghì trái',2.1,'warn');return true}
 if(kind==='lock'){showAlert(race.strikes.at(-1)?.skin==='rock'?'rock':race.strikes.at(-1)?.skin==='drone'?'drone':'bolt','Đang bị nhắm · Đổi làn',1.3,'bad');return true}
 if(kind==='strike')return true;
 if(kind==='shortNear'){showAlert(dir<0?'left':'right','Đường tắt bên '+(dir<0?'trái':'phải')+' · Ép sát mép',2.6,'guide');return true}
 if(kind==='shortIn'){showAlert('flag','Đường tắt · '+race.deck.name,1.9,'guide');return true}
 if(kind==='shortOut'){showText('Ra đường tắt! +15 nitro',.95);return true}
 if(kind==='shortMiss'){showText('Trượt lối vào đường tắt',.8);return true}
 const text={slip:'Đường ngập · Xe trượt',sand:'Cát lún · Giảm tốc',emp:'Dính xung điện · Mất nitro',pad:'Tăng tốc! +20 nitro'}[kind];
 if(!text)return false;showText(text,.8);return true
}
async function startRace(level,difficulty,daily=null){
 refreshSave();
 const trial=!daily&&!isOpen(level);
 if(view==='loading')return;
 initAudio();view='loading';active=false;cancelAnimationFrame(frameId);resetKeys();hideOverlay();
 if(!trial&&!daily){data.level=level;persist()}
 await preload;await R3.loadStage(level);
 if(view!=='loading')return;
  race=daily?new Race(level,daily.bike,[0,0,0],signal,1,false,daily.seed,0,null,daily.rule):new Race(level,data.bike,data.mods,signal,difficulty,trial,Math.floor(Math.random()*2147483647),data.kit,data.records[level]?.byMode?.[difficulty]?.time);
 race.daily=daily;
 $('#rivalHUD').firstElementChild.style.backgroundPosition=(level%5*25)+'% '+(level<5?0:100)+'%';$('#rivalHUD').style.setProperty('--glow',leaders[level][3]);$('#challenge').hidden=$('#combo').hidden=alertBox.hidden=true;alertLeft=0;lobby.hidden=true;raceScreen.hidden=false;particle.length=0;shake=flash=notice=acc=0;
 callout.hidden=true;leftTime=2.7;countTick=0;count.hidden=false;sizeGame();beginDrive();
 try{setupArt();render(race,0)}catch(e){console.error(e);home();toast('Máy này không mở được đồ họa 3D. Hãy thử trình duyệt khác.');return}
 const law=daily?{...daily.rule}:roadLaws[level];showAlert(law.icon,law.name+' · '+law.tip,4.6,'law');
 resume();if(document.hidden)pause()
}
