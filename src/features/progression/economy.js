function spend(price){
 if(data.cash<price){toast('Cần thêm '+cashFmt(price-data.cash)+' xu.');return false}
 data.cash-=price;return true
}
function settle(r){
 if(!r.over)return;
 if(r.receipt)return r.receipt;
 refreshSave();
 const before=data.cash,old=data.records[r.level];
 if(r.found){const f=data.finds||{};f[r.level]=(f[r.level]||0)|r.found;data.finds=f}
 if(r.daily){
  const d=dailySettle(r),pay=d.first?150:0;r.total=pay;data.cash+=pay;persist();
  return r.receipt={before,after:data.cash,won:r.done&&(r.daily.rule.boss?r.beatBoss:r.rank<=3),trophy:false,advance:false,firstUnlock:false,newBest:d.better}
 }
 const won=r.done&&r.rank<=3,advance=!r.trial&&won&&r.level<stages.length-1;
 const firstUnlock=advance&&!isOpen(r.level+1);
 let newBest=false;
 if(r.done&&!r.trial){
  const byMode=old?.byMode??[null,old??null,null],prior=byMode[r.difficulty];
  newBest=!prior||r.time<prior.time;
  byMode[r.difficulty]={time:Math.min(prior?.time??Infinity,r.time),rank:Math.min(prior?.rank??8,r.rank)};
  data.records[r.level]={byMode,time:Math.min(old?.time??Infinity,r.time),rank:Math.min(old?.rank??8,r.rank)};
  if(firstUnlock)data.level=r.level+1;
 }
 if(r.done)data.cash+=r.total;
 const trophy=r.done&&!r.trial&&r.beatBoss&&!data.ownedKits[r.level+4];
 if(trophy)data.ownedKits[r.level+4]=true;
 r.receipt={trophy,before,after:data.cash,won,advance,firstUnlock,newBest};
 if(r.found||r.done&&(!r.trial||r.total>0))persist();
 return r.receipt
}
