// Trang Thử thách mỗi ngày. Bản thử giữ kết quả trên máy, chưa có bảng xếp hạng chung.
let dailyPick=null;
// Địa chỉ chơi thử: mở hết chặng, cho đổi luật và không gửi điểm lên bảng thật.
const lab=typeof location!=='undefined'&&(/thu-nghiem\./.test(location.hostname)||/^(localhost|127\.)/.test(location.hostname)&&new URLSearchParams(location.search).has('thu'));
const dayText=d=>{const t=new Date(d*864e5);return String(t.getUTCDate()).padStart(2,'0')+'/'+String(t.getUTCMonth()+1).padStart(2,'0')};
const dailyLog=day=>data.daily?.[day]||null;
function dailyStreak(){let n=0,d=dayNow();if(!dailyLog(d)?.time)d--;while(dailyLog(d)?.time){n++;d--}return n}
function dailyMenu(day=dayNow()){
 const c=dailyPick=dailyOf(day),today=day===dayNow(),log=dailyLog(day),runs=log?.runs||[],left=Math.max(1,Math.ceil(((day+1)*864e5-7*3600e3-Date.now())/36e5)),streak=dailyStreak();
 const list=runs.length?runs.map((v,i)=>'<div class="rankRow'+(i?'':' p1')+'"><strong class="digits">'+(i+1)+'</strong><span><b>'+timeFmt(v.time)+'</b><small>Hạng '+v.rank+'</small></span><b class="digits pts">'+(i?'+'+(v.time-runs[0].time).toFixed(2).replace('.',',')+'s':'Nhanh nhất')+'</b></div>').join(''):'<p class="netHint">Chưa chạy lượt nào. Lượt đầu về đích được thưởng 150 xu.</p>';
 const chips=lab?'<small class="labNote">Chơi thử luật của ngày khác</small><div class="chips" role="group" aria-label="Chọn ngày">'+Array.from({length:7},(_,i)=>{const d=dayNow()+i;return '<button class="'+(d===day?'chosen':'')+'" aria-pressed="'+(d===day)+'" data-do="day'+i+'">'+dayText(d)+'</button>'}).join('')+'</div>':'';
 dialog('daily','Thử thách '+(today?'hôm nay':dayText(day)),
  '<div class="routeBanner still">'+stageArt(c.level)+'<span><b>'+stages[c.level].name+'</b><small>'+km(c.level)+' · Xe '+bikes[c.bike].name+', không nâng cấp</small></span></div>'+
  '<div class="dayRule">'+ic(c.rule.icon)+'<div><b>'+c.rule.name+'</b><small>'+c.rule.tip+'</small></div></div>'+
  '<small>Ai vào hôm nay cũng gặp đúng chặng, xe và luật này. '+(today?'Đổi sau '+left+' giờ.':'')+(streak?' Chuỗi '+streak+' ngày liền.':'')+'</small>'+
  viewCard()+btn('dayGo',runs.length?'Chạy lại':'Vào đua','play')+'<div class="rankList dayList">'+list+'</div>'+chips,{wide:true});
 previews()
}
function dailySettle(r){
 const day=r.daily.day,all=data.daily||{},log=all[day]||{runs:[]},first=!log.time,better=first||r.time<log.time;
 if(r.done){
  log.runs=[...log.runs,{time:r.time,rank:r.rank}].sort((a,b)=>a.time-b.time).slice(0,5);log.time=log.runs[0].time;all[day]=log;
  for(const k of Object.keys(all))if(k<day-40)delete all[k];data.daily=all
 }
 return {first:r.done&&first,better:r.done&&better}
}
