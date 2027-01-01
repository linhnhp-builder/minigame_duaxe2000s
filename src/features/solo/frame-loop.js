function loop(now){
 if(!active)return;
 let dt=Math.max(0,Math.min((now-lastFrame)/1000,.22));lastFrame=now;
 dt*=coach.step(dt);
 if(leftTime>0){
  leftTime-=dt;if(!race.online)race.revUp?.(dt,!!keys.boost);let tick=Math.ceil(leftTime/.9);
  if(tick!==countTick){countTick=tick;count.innerHTML='<small>'+race.stage.name+' · '+race.mode.name+'</small>'+Math.max(1,tick);if(tick)fx('tick')}
  if(leftTime<=0){view='racing';setTimeout(()=>dragHint.hidden=true,2600);count.hidden=true;fx('go');showText('Xuất phát!',.75);if(!race.online)race.launch?.()}
 }else{
  acc+=dt;while(acc>=1/60&&!race.over){race.step(1/60,touchMode?{...touchAssist(race,keys),...(fingers?{}:{soft:false})}:tapLeft>0&&!keys.left&&!keys.right?{...keys,[tapSide]:true}:keys);tapLeft-=1/60;acc-=1/60}
  notice=Math.max(0,notice-dt);if(!notice){
   if(abs(race.p.x)>5.05&&!race.p.fall)showText('Trở lại mặt đường!',.1);
   else if(race.drafting&&!race.p.boost&&!touchMode)showText('Bám đuôi · Nạp nitro',.1);
   else callout.hidden=true
  }
 }
 if(alertLeft>0){alertLeft-=dt;if(alertLeft<=0)alertBox.hidden=true}
 if(race.over)settle(race);else adaptResolution(dt);
 render(race,dt);drawHUD();engineSound(true);
 if(race.over){active=false;engineSound(false);resetKeys();results();return}
 frameId=requestAnimationFrame(loop)
}
