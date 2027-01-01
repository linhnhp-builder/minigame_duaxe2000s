document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 const k=el.dataset.do,n=Number(k.slice(-1));
 if(k.startsWith('net')||k==='pause'&&race?.online)return;
 if(refreshSave()&&view==='garage'&&(k.startsWith('upgrade')||k==='buy'||k==='equip')){garage();toast('Đã cập nhật ví. Kiểm tra lại trước khi mua.');return}
 initAudio();if(k!=='sound')fx('click');
 if(k==='menu')home();
 if(k==='start')data.name?pickMode(data.level):askName(()=>pickMode(data.level));
 if(k==='daily')dailyMenu();
 if(/^day\d$/.test(k))dailyMenu(dayNow()+n);
 if(k==='dayGo'){const c=dailyPick||dailyOf(dayNow());startRace(c.level,1,c)}
 if(k.startsWith('view_')){setDriveView(k.slice(5));if(view==='pauseMenu')pauseMenu();else if(view==='daily')dailyMenu(dailyPick.day);else pickMode(selected)}
 if(k==='rank')ranking();
 if(k.startsWith('rank_'))ranking(k.slice(5));
 if(k==='nick')askName(()=>ranking());
 if(k==='nickSave')saveNick();
 if(k==='routes')tracks();
 if(k.startsWith('page'))tracks(n);
 if(k.startsWith('mode')&&view==='difficulty'&&modeOpen(selected,n))startRace(selected,n);
 if(k==='retry')race.daily?dailyMenu(race.daily.day):pickMode(race.level);
 if(k==='next')pickMode(race.level+1);
 if(k==='pause')pause();
 if(k==='resume')resume();
 if(k==='help')help();
 if(k==='kits')accessories();
 if(k.startsWith('fit')){
  const i=Number(k.slice(3)),kit=kits[i];if(!kit)return;
  if(!data.ownedKits[i]){
   if(kit[2]===null){pickMode(i-4);return}
   if(!spend(kit[2]))return;
   data.ownedKits[i]=true
  }
  data.kit=i;persist();if(view==='finish'){garageBike=data.bike;garage()}else accessories();
  toast('Đã gắn '+kit[0]+' · Còn '+cashFmt(data.cash)+' xu')
 }
 if(k==='garage'){garageBike=data.bike;garage()}
 if(k==='tracks'){selected=data.level;tracks()}
 if(k==='sound'){data.sound=!data.sound;initAudio();syncSound();persist();fx('click')}
 if(k.startsWith('stage'))pickMode(n)
 if(k.startsWith('bike')){garageBike=n;garage()}
 if(k==='equip'&&data.bought[garageBike]){data.bike=garageBike;persist();garage()}
 if(k==='buy'&&!data.bought[garageBike]&&spend(bikes[garageBike].price)){
  data.bought[garageBike]=true;data.bike=garageBike;persist();garage();toast('Đã mua '+bikes[garageBike].name+' · Còn '+cashFmt(data.cash)+' xu')
 }
 if(k.startsWith('upgrade')&&data.mods[n]<3&&spend(modPrices[n][data.mods[n]])){
  data.mods[n]++;persist();garage();toast('Đã nâng cấp · Còn '+cashFmt(data.cash)+' xu')
 }
});
overlay.addEventListener('click',e=>{if(e.target===overlay&&view!=='pauseMenu'&&!view.startsWith('net'))home()});
syncSound();displayWallet();
if(typeof R3!=='undefined')R3.startLobby();
if(!canSave)toast('Tiến trình chỉ được giữ trong phiên này.');
