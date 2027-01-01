function isOpen(i){return i===0||lab||!!(data.records[i-1]?.rank<=3)}
const routeNumber=i=>String(i+1).padStart(2,'0'),km=i=>(stages[i].len/1000).toLocaleString('vi-VN')+' km';
const stageArt=(i,cls='')=>'<span class="scene '+cls+' t'+i+'"><canvas data-view="'+i+'" width="680" height="220"></canvas></span>';
function previews(){
 const canvases=$$('canvas[data-view]');
 preload.then(()=>{for(let c of canvases){
  if(!c.isConnected)continue;
  let g=c.getContext('2d'),i=Number(c.dataset.view);
  const im=pictures.thumbs;if(im?.width)g.drawImage(im,(i%2)*680,Math.floor(i/2)*220,680,220,0,0,680,220);
 }})
}
function tracks(page=Math.floor(selected/5)){
 const tabs=[0,1].map(n=>'<button class="tag '+(page===n?'chosen':'')+'" aria-pressed="'+(page===n)+'" data-do="page'+n+'">Chặng '+(n?'06 – 10':'01 – 05')+'</button>').join('');
 const rows=stages.slice(page*5,page*5+5).map((s,j)=>{
  let i=page*5+j,rec=data.records[i],ok=isOpen(i);
  let detail=ok?(rec?'Hạng '+rec.rank+' · '+timeFmt(rec.time):'Chưa có kỷ lục'):'Đua thử · Top 3 có xu';
  return '<button class="level '+(selected===i?'current':'')+'" data-do="stage'+i+'">'+stageArt(i,'thumb')+'<span class="routeText"><b>'+routeNumber(i)+' · '+s.name+'</b><small>'+km(i)+' · '+detail+'</small></span>'+(!ok?ic('lock'):rec?.rank===1?ic('cup'):ic('flag'))+'</button>'
 }).join('');
 dialog('tracks','Chặng đua','<div class="switcher">'+tabs+'</div><div class="list">'+rows+'</div><small>Chạm để chọn chặng. Về top 3 trong giải để mở chặng kế tiếp.</small>',{wide:true});
 previews()
}
function lawCard(i){
 const l=roadLaws[i];
 return '<div class="lawCard">'+ic(l.icon)+'<div><b>'+l.name+'</b><small>'+l.tip+'</small></div><span class="danger" aria-label="Nguy hiểm '+l.danger+' trên 5">'+[1,2,3,4,5].map(n=>'<s class="'+(n<=l.danger?'on':'')+'"></s>').join('')+'</span></div>'
}
const modeOpen=(level,j)=>j<3||lab||data.records[level]?.byMode?.[2]?.rank<=3;
// Chọn góc nhìn: Cầm lái (từ ghế lái) hoặc Nhìn từ sau
const viewCard=()=>'<div class="views" role="group" aria-label="Góc nhìn">'+[['cockpit','Cầm lái','Nhìn từ ghế lái'],['rear','Nhìn từ sau','Thấy cả xe']].map(([k,a,b])=>{const on=(data.view==='rear'?'rear':'cockpit')===k;return '<button data-do="view_'+k+'" class="'+(on?'chosen':'')+'" aria-pressed="'+on+'"><b>'+a+'</b><small>'+b+'</small></button>'}).join('')+'</div>';
function setDriveView(k){data.view=k;persist();if(k!=='rear')R3.loadCockpit?.()}
function face(i){return '<span class="face" style="background-position:'+((i%5)*25)+'% '+(i<5?0:100)+'%"></span>'}
function leaderCard(i,trial){
 const [name,tactic,prize,color]=leaders[i];
 return '<div class="bossCard" style="--glow:'+color+'">'+face(i)+'<div><b>Thủ lĩnh · '+name+'</b><small>'+tactic+'</small><small class="prize">'+(data.ownedKits[i+4]?'Đã có đèn '+prize:trial?'Đua giải để nhận đèn '+prize:'Về trước để nhận đèn '+prize)+'</small></div></div>'
}
function pickMode(level){
 selected=level;
 const trial=!isOpen(level),rec=data.records[level],history=rec?.byMode||[null,rec,null];
 const rows=modes.map((m,j)=>{
  let best=history[j];
  return '<button data-do="mode'+j+'" class="mode m'+j+(modeOpen(level,j)?'':' shut')+'" '+(modeOpen(level,j)?'':'disabled')+'><span class="stripes"><s></s><s></s><s></s><s></s></span><span class="modeCopy"><b>'+m.name+'</b><small>'+(modeOpen(level,j)?m.desc:'Về top 3 mức Khó ở chặng này để mở')+'</small>'+(best?'<small class="record">Kỷ lục · '+timeFmt(best.time)+'</small>':'')+'</span>'+(trial?'<span class="payout trialPay"><small>Hạng 1</small><b>'+ic('coin')+cashFmt(rewardFor({done:true,trial:true,rank:1,mode:m}))+'</b></span>':'<span class="payout">'+ic('coin')+'×'+m.prize.toLocaleString('vi-VN',{minimumFractionDigits:1})+'</span>')+'</button>'
 }).join('');
 dialog('difficulty','Chọn độ khó','<button class="routeBanner" data-do="routes">'+stageArt(level)+'<span><b>'+stages[level].name+'</b><small>'+(trial?'Đua thử':'Chặng '+routeNumber(level))+' · '+km(level)+'</small></span><em>Đổi chặng</em></button>'+lawCard(level)+leaderCard(level,trial)+viewCard()+'<div class="options">'+rows+'</div><small>'+(trial?'Đua thử có xu cho top 3, không ghi kỷ lục. Về top 3 chặng '+routeNumber(level-1)+' để mở khóa.':(touchMode?'Kéo ngón tay để lái, xe tự đánh khi áp sát. Thấy dấu đỏ thì lách ra để né.':'Nhấn liên tiếp để đấm, đá. Thấy dấu đỏ thì lách ra để né rồi phản công.'))+'</small>',{wide:true});
 previews()
}
