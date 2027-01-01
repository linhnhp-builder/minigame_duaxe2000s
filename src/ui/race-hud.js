let hud={};for(let id of ['rank','speed','remaining','hp','boost','progress','gap','challenge','combo','heat'])hud[id]=$('#'+id);
function textSet(n,s){if(n.textContent!==s)n.textContent=s}
const gearBox=$('#gear');let dashFill=-1,dashMode='';
function drawDash(r,p){
 const fill=Math.round(p.energy/r.spec.cap*50)/50,mode=p.boost?'on':p.block||p.energy<12?'off':fill>=.6?'full':'';
 if(fill!==dashFill){dashFill=fill;dashBtn.style.setProperty('--fill',fill)}
 if(mode!==dashMode){dashMode=mode;dashBtn.className=mode}
 raceScreen.classList.toggle('dashing',!!p.boost)
}
// Nút Đá giữ lại thêm một nhịp sau khi đối thủ ra khỏi tầm, để không chớp tắt.
let kickSeen=0,kickMode='',kickFill=-1;
function drawKick(r,p){
 const t=touchMode&&fingers&&!r.online&&view==='racing'&&coach.now!=='drive'?r.kickTarget():null,now=r.time||0;
 if(t)kickSeen=now;else if(now<kickSeen)kickSeen=-1;
 const show=!!t||touchMode&&fingers&&!r.online&&view==='racing'&&!p.fall&&kickSeen>0&&now-kickSeen<.45;
 if(kickBtn.hidden===show)kickBtn.hidden=!show;if(!show)return;
 const hot=p.wind>0&&p.kick||p.hit>0&&p.kick,fill=hot||!r.kickCd?1:Math.round((1-r.kickCd/r.kickWait)*25)/25;
 const mode=(hot?'on':r.kickCd?'wait':'')+((t?t.x<p.x:p.side<0)?' flip':'');
 if(mode!==kickMode){kickMode=mode;kickBtn.className=mode}if(fill!==kickFill){kickFill=fill;kickBtn.style.setProperty('--fill',fill)}
}
function drawHUD(){
 const r=race,p=r.p;drawDash(r,p);drawKick(r,p);
 textSet(hud.rank,String(r.rank));textSet(hud.speed,String(Math.round(p.v*3.6)));if(gearBox.hidden!==(p.gear===undefined))gearBox.hidden=p.gear===undefined;if(p.gear){textSet(gearBox.firstElementChild,String(p.gear));gearBox.style.setProperty('--rpm',clamp(p.rpm,0,1).toFixed(2));const hot=p.rpm>.9?'hot':'';if(gearBox.className!==hot)gearBox.className=hot}textSet(hud.remaining,Math.max(0,Math.ceil(r.stage.len-p.z))+' m');
 hud.hp.style.transform='scaleX('+p.life/100+')';hud.boost.style.transform='scaleX('+p.energy/r.spec.cap+')';hud.progress.style.transform='scaleX('+Math.min(1,p.z/r.stage.len)+')';
 const heat=r.online?0:r.heatLevel();if(hud.heat.dataset.level!==String(heat)){hud.heat.dataset.level=heat;for(let i=0;i<5;i++)hud.heat.lastElementChild.children[i].className=i<heat?'on':''}
 const gap=Math.round(r.boss.z-p.z);
 textSet(hud.gap,leaders[r.level][0]+' · '+(r.boss.done?'Đã về đích':r.boss.fall?'Đang ngã':Math.abs(gap)<3?'Sát bên':(gap>0?'Trước ':'Sau ')+Math.abs(gap)+' m'));
 const e=r.event;
 if(hud.challenge.hidden!==!e)hud.challenge.hidden=!e;
 if(e){
  const msg={pass:'Vượt 2 xe · '+e.passed.size+'/2',rush:'Bị áp sát · Lách ra',chase:'Cảnh sát · '+Math.ceil(e.gap)+' m',narrow:'Đường hẹp · Vào giữa',block:'Xe chắn '+(e.side<0?'trái':'phải')}[e.type];
  hud.challenge.classList.toggle('police',e.type==='chase');textSet(hud.challenge,msg+' · '+Math.ceil(6-e.age)+'s')
 }
 const hideCombo=r.combo<2&&!p.counter;if(hud.combo.hidden!==hideCombo)hud.combo.hidden=hideCombo;
 textSet(hud.combo,p.counter?'Phản công':'Combo ×'+r.combo);
}
