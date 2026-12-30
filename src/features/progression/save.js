'use strict';
const saveKey='buiDuong.save.1',cashFmt=v=>v.toLocaleString('vi-VN');
let data={kit:0,ownedKits:[true],cash:0,level:0,bike:0,bought:[true,false,false],mods:[0,0,0],records:[],sound:true},canSave=true;
let lastSave=null;
function displayWallet(){
 $('#cash').textContent=cashFmt(data.cash);
 $('#cash').parentElement.setAttribute('aria-label','Gara · '+cashFmt(data.cash)+' xu');
}
function refreshSave(){
 if(!canSave)return false;
 try{
  const raw=localStorage.getItem(saveKey);
  if(!raw||raw===lastSave)return false;
  const v=JSON.parse(raw);
  if(!v||!Array.isArray(v.records)||!Array.isArray(v.bought)||!Array.isArray(v.mods)||!Number.isSafeInteger(v.cash)||v.cash<0)throw Error('Invalid save');
  Object.assign(data,v);lastSave=raw;displayWallet();return true
 }catch(e){canSave=false;return false}
}
function persist(){
 if(canSave)try{
  const raw=JSON.stringify(data);
  localStorage.setItem(saveKey,raw);
  if(localStorage.getItem(saveKey)!==raw)throw Error('Save failed');
  lastSave=raw;
 }catch(e){canSave=false}
 displayWallet()
}
refreshSave();
