let hud={};for(let id of ['rank','speed','remaining','hp','boost','progress','gap','challenge','combo','heat'])hud[id]=$('#'+id);
function textSet(n,s){if(n.textContent!==s)n.textContent=s}
function drawHUD(){
 const r=race,p=r.p;
 textSet(hud.rank,String(r.rank));textSet(hud.speed,String(Math.round(p.v*3.6)));textSet(hud.remaining,Math.max(0,Math.ceil(r.stage.len-p.z))+' m');
 hud.hp.style.transform='scaleX('+p.life/100+')';hud.boost.style.transform='scaleX('+p.energy/r.spec.cap+')';hud.progress.style.transform='scaleX('+Math.min(1,p.z/r.stage.len)+')';
 const threat=r.rivals.some(o=>o.wind>0&&!o.done&&Math.abs(o.z-p.z)<4);
 controls[4].classList.toggle('ready',!!r.target());controls[4].classList.toggle('counter',p.counter>0);
 controls[5].classList.toggle('ready',threat&&!p.evadeCD);controls[5].classList.toggle('empty',!!p.evadeCD);
 const heat=r.online?0:r.heatLevel();if(hud.heat.dataset.level!==String(heat)){hud.heat.dataset.level=heat;for(let i=0;i<5;i++)hud.heat.lastElementChild.children[i].className=i<heat?'on':''}
 const gap=Math.round(r.boss.z-p.z);
 textSet(hud.gap,leaders[r.level][0]+' · '+(r.boss.done?'Đã về đích':r.boss.fall?'Đang ngã':Math.abs(gap)<3?'Sát bên':(gap>0?'Trước ':'Sau ')+Math.abs(gap)+' m'));
 const e=r.event;
 if(hud.challenge.hidden!==!e)hud.challenge.hidden=!e;
 if(e){
  const msg={pass:'Vượt 2 xe · '+e.passed.size+'/2',rush:'Bị áp sát · Né đòn',chase:'Cảnh sát · '+Math.ceil(e.gap)+' m',narrow:'Đường hẹp · Vào giữa',block:'Xe chắn '+(e.side<0?'trái':'phải')}[e.type];
  hud.challenge.classList.toggle('police',e.type==='chase');textSet(hud.challenge,msg+' · '+Math.ceil(6-e.age)+'s')
 }
 const hideCombo=r.combo<2&&!p.counter;if(hud.combo.hidden!==hideCombo)hud.combo.hidden=hideCombo;
 textSet(hud.combo,p.counter?'Phản công':'Combo ×'+r.combo);
 controls[3].classList.toggle('empty',p.energy<1||p.block>0);
}
