function syncOtherTab(){
 if(refreshSave()){
  syncSound();
  if(view==='garage')garage();else if(view==='kits')accessories()
 }
}
window.addEventListener('storage',e=>{if(e.key===saveKey)syncOtherTab()});
window.addEventListener('pageshow',syncOtherTab);
window.addEventListener('focus',syncOtherTab);

