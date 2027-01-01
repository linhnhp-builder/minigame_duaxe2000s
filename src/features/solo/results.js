const gapFmt=v=>v.toFixed(1).replace('.',',');
function results(){
 const r=race;
 const {trophy,before,after,won,advance,firstUnlock,newBest}=settle(r);
 let message=!r.done?'Xe hỏng trước khi về đích nên không có thưởng.':
  r.trial?(won?'Đua thử có thưởng. Đua giải để mở chặng mới.':'Đua thử chỉ thưởng xu cho 3 hạng đầu.'):
  !won?(r.level===stages.length-1?'Về top 3 để hoàn thành giải.':'Về top 3 để mở chặng tiếp theo.'):
  advance?(firstUnlock?'Đã mở chặng ':'Chặng kế tiếp · ')+stages[r.level+1].name:'Bạn đã chinh phục cả 10 chặng!';
 if(r.daily)message=!r.done?'Xe hỏng trước khi về đích. Chạy lại được ngay.':r.total?'Lượt đầu hôm nay, thưởng '+r.total+' xu.':newBest?'Lượt nhanh nhất của bạn hôm nay.':'Lượt này chưa nhanh hơn lượt tốt nhất.';
 const g=ghostFinish(r),ghostLine=g&&!data.ghostOff?'<div class="ghostLine'+(g.diff<0?' up':'')+'">'+ic('friends')+'<span>'+(g.first?'Đã ghi bóng của bạn. Lượt sau bóng sẽ chạy cùng.':g.diff<0?'Nhanh hơn bóng cũ '+gapFmt(-g.diff)+' giây. Bóng mới đã lưu.':'Chậm hơn bóng '+gapFmt(g.diff)+' giây.')+'</span></div>':'';
 const stat=(label,val)=>'<div><small>'+label+'</small><b>'+val+'</b></div>';
 const wallet='<div class="receipt" role="status">'+
   stat('Ví trước đua',cashFmt(before))+
   stat('Thưởng','+'+cashFmt(r.total))+
   stat('Ví hiện tại',ic('coin')+cashFmt(after))+'</div>';
 const details='<div class="summary">'+stat(r.daily?'Thử thách':r.trial?'Đua thử':'Đua giải',r.daily?r.daily.rule.name:r.mode.name)+stat(r.done?(newBest?'Kỷ lục mới':'Thời gian'):'Đã đi',r.done?timeFmt(r.time):Math.floor(r.p.z)+' m')+stat('Hạ đối thủ',r.kos)+'</div>';
 const info='<div class="report">'+face(r.level)+'<div><b>'+(trophy?'Mở đèn '+leaders[r.level][2]:r.done&&r.beatBoss?'Đã vượt '+leaders[r.level][0]:leaders[r.level][0]+' thắng')+'</b><small>Combo ×'+r.bestCombo+' · Lách sát '+r.dodges+' · Thử thách '+r.eventWins+'</small></div></div>';
 const bonus=r.done&&!r.trial&&!r.daily?'<small class="breakdown">Hạng +'+Math.round(rankCoins[r.rank-1]*(1+.22*r.level)*r.mode.prize)+' · Kỹ năng +'+(r.total-Math.round(rankCoins[r.rank-1]*(1+.22*r.level)*r.mode.prize))+'</small>':'';
 const warning=canSave?'':'<small class="saveWarn">Trình duyệt chưa lưu được xu. Dùng xu trong gara trước khi đóng trang.</small>';
 dialog('finish',r.stage.name,'<div class="result"><div class="big digits">'+(r.done?'Hạng '+r.rank+' / 8':'Hỏng xe')+'</div>'+details+'<button class="runRank" id="runRank" disabled><small>Đang gửi điểm…</small></button>'+ghostLine+wallet+info+'<p>'+message+'</p>'+bonus+warning+'</div>'+btn(r.daily?'dayGo':advance?'next':'retry',advance?'Chặng tiếp':'Đua lại',advance?'flag':'replay')+'<div class="cols">'+btn('routes','Chặng đua','flag','dark')+btn('garage','Gara','wrench','dark')+'</div><div class="goal">'+(trophy?btn('fit'+(r.level+4),'Gắn đèn '+leaders[r.level][2],'bolt','dark'):nextGoal())+'</div>');
 fx(won?'win':'ouch');submitRun(r)
}

