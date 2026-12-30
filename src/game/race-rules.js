const attackRange=(r,p)=>!r.done && r.fall<=0 && r.safe<=0 && Math.abs(r.x-p.x)<2.5 && r.z-p.z<4.5 && r.z-p.z> -2.25;
const rankCoins=[385,310,245,160,130,105,85,65];
function rewardFor(r){
 if(!r.done)return 0;
 const base=rankCoins[r.rank-1];
 if(r.trial)return r.rank<=3?Math.round(base*r.mode.prize):0;
 const bonus=r.hits*10+r.kos*20+r.dodges*8+(r.style||0);
 return Math.round((base+bonus)*(1+.22*r.level)*r.mode.prize);
}
