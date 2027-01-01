// Hướng dẫn trong trận đầu trên cảm ứng: mỗi lúc chỉ dạy một việc, làm đúng thì biến mất và không hiện lại.
const coach=(()=>{
 const box=$('#coach'),words={drive:'Kéo để lái',dash:'Giữ để phóng',kick:'Bấm để đá'};
 let on=false,step='',moved=0,held=0,rest=0,slow=0;
 const known=()=>data.taught||(data.taught={});
 function show(s){if(s===step)return;step=s;box.className=s;box.hidden=!s;raceScreen.classList.toggle('coaching',!!s);if(s)box.lastElementChild.textContent=words[s]}
 function done(k){if(!on||known()[k])return;known()[k]=1;persist();if(step===k){show('');rest=.6;fx('tick')}}
 // Chưa học đá mà đường vắng thì gọi một đối thủ thường chạy lại gần.
 function call(){
  const p=race.p,r=race.rivals.filter(r=>!r.done&&!r.fall&&!r.boss).sort((a,b)=>abs(a.z-p.z)-abs(b.z-p.z))[0];if(!r)return;
  r.rush=.5;if(r.z<p.z-3)r.dash=.3;else if(r.z>p.z+6&&r.z<p.z+70)r.v=Math.max(16,r.v-.2)
 }
 return {
  // Trả về true nếu trận này dùng hướng dẫn từng bước thay cho bảng gợi ý chung.
  start(){
   show('');on=touchMode&&fingers&&!race.online;moved=held=0;rest=0;slow=2.5;if(!on)return false;
   const k=known();if(data.records.some(Boolean))k.drive=k.dash=1;return true
  },
  drag(px){if(!on||known().drive)return;moved+=px;if(moved>50)done('drive')},
  done,
  // Trả về hệ số thời gian: lúc dạy đá thì chậm lại một chút để kịp đọc.
  step(dt){
   if(!on||race.over)return 1;if(!touchMode){on=false;show('');return 1}
   const k=known();if(keys.boost&&!k.dash){held+=dt;if(held>.35)done('dash')}
   if(k.drive&&k.dash&&!k.kick&&view==='racing'&&race.time>6&&!race.deck)call();
   rest=Math.max(0,rest-dt);
   show(rest?'':view==='racing'&&!k.kick&&k.drive&&!kickBtn.hidden&&race.kickTarget()?'kick':!k.drive?'drive':!k.dash&&!race.rule.noDash&&race.p.energy>30?'dash':'');
   if(step==='kick'&&slow>0){slow-=dt;return .45}return 1
  },
  get now(){return step}
 }
})();
