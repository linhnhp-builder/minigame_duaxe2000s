// Tên tay đua và bảng xếp hạng chung. Máy chơi chỉ gửi số liệu lượt đua, máy chủ tự tính điểm.
const queueKey='buiDuong.runs.1',pointsFmt=v=>v.toLocaleString('vi-VN');
let rankBoard='all',rankCall=0,nameNext=null;
function playerId(){
 if(!/^[a-f0-9]{32}$/.test(data.pid||'')){data.pid=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');persist()}
 return data.pid
}
// Trình duyệt chạy test tự động không được ghi vào bảng thật.
const ranked=()=>!lab&&!(navigator.webdriver&&/\.pages\.dev$/.test(location.hostname));
const tidyName=n=>String(n||'').normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14);
function setPlayerName(n){
 n=tidyName(n);if(!n||n===data.name)return;
 const had=!!data.name;data.name=n;persist();if(had)scoreCall({action:'rename',name:n}).catch(()=>{})
}
async function scoreCall(body){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
 try{
  const r=await fetch('/api/score',{method:'POST',headers:{'content-type':'application/json'},signal:c.signal,body:JSON.stringify({pid:playerId(),...body})}),v=await r.json();
  if(!r.ok)throw Object.assign(Error(v.error),{status:r.status});return v
 }finally{clearTimeout(t)}
}
function askName(next){
 nameNext=next;
 dialog('nameEntry',data.name?'Đổi tên':'Bạn là ai?','<label>Tên tay đua<input id="nick" maxlength="14" autocomplete="nickname" placeholder="Nhập biệt danh" enterkeyhint="done"></label><p class="netHint" id="nickNote" role="status">Tên này hiện trên bảng xếp hạng cho mọi người cùng thấy.</p>'+btn('nickSave',data.name?'Lưu tên':'Vào đua',data.name?'check':'play'),{exit:data.name?'rank':'menu'});
 const el=$('#nick');el.value=data.name||'';el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();saveNick()}};if(!touchMode)el.focus()
}
function saveNick(){
 const n=tidyName($('#nick').value);
 if(!n){$('#nickNote').textContent='Nhập ít nhất một chữ hoặc số.';return}
 setPlayerName(n);const go=nameNext;nameNext=null;(go||home)()
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const msFmt=ms=>timeFmt(ms/1000);
function rankRow(r,place,board){
 const row=el('div','rankRow'+(place<4?' p'+place:'')+(r.me?' me':'')),who=el('span');
 who.append(el('b','',r.name+(r.me?' (bạn)':'')));
 who.append(el('small','',board==='all'?'Tổng điểm các chặng':board==='net'?(r.wins?r.wins+' lần thắng':'Chưa thắng ván nào'):modes[r.mode].name+' · '+msFmt(r.time)));
 row.append(el('strong','digits',place),who,el('b','digits pts',board==='net'?msFmt(r.time):pointsFmt(r.points)));return row
}
function ranking(board=rankBoard){
 rankBoard=board;const track=board[0]==='t',call=++rankCall;
 const tab=(k,label,on)=>'<button class="tag '+(on?'chosen':'')+'" aria-pressed="'+on+'" data-do="rank_'+k+'">'+label+'</button>';
 dialog('ranking','Bảng xếp hạng',
  '<div class="switcher three">'+tab('all','Tổng điểm',board==='all')+tab('t'+(track?board[1]:selected),'Từng chặng',track)+tab('net','Đua nhóm',board==='net')+'</div>'+
  (track?'<div class="chips" role="group" aria-label="Chọn chặng">'+stages.map((s,i)=>'<button class="'+(board==='t'+i?'chosen':'')+'" aria-pressed="'+(board==='t'+i)+'" aria-label="'+s.name+'" data-do="rank_t'+i+'">'+routeNumber(i)+'</button>').join('')+'</div><b class="boardName">'+stages[board[1]].name+'</b>':'')+
  '<div class="rankList" id="rankList" aria-live="polite"><p class="netHint">Đang tải…</p></div>'+
  '<div class="cols">'+(board==='net'?btn('netOpen','Đua cùng bạn','friends'):btn(track?'stage'+board[1]:'start','Vào đua','play'))+btn('nick','Đổi tên','','dark')+'</div>',{wide:true});
 (async()=>{
  await flushRuns();
  const v=await scoreCall({action:'top',board});if(call!==rankCall||view!=='ranking')return;
  const list=$('#rankList');list.replaceChildren(...v.rows.map((r,i)=>rankRow(r,i+1,board)));
  if(!v.rows.length)list.append(el('p','netHint',board==='net'?'Chưa có ván nào. Rủ bạn vào đua để mở bảng.':'Chưa có ai. Về đích là bạn đứng đầu.'));
  if(v.me&&!v.rows.some(r=>r.me)){list.append(el('div','rankGap','···'),rankRow({...v.me,me:true},v.me.place,board))}
 })().catch(()=>{if(call===rankCall&&view==='ranking')$('#rankList').replaceChildren(el('p','netHint','Không tải được bảng. Kiểm tra mạng rồi mở lại.'))})
}
const queued=()=>{try{const v=JSON.parse(localStorage.getItem(queueKey));return Array.isArray(v)?v:[]}catch{return []}};
const queueSave=v=>{try{localStorage.setItem(queueKey,JSON.stringify(v.slice(-8)))}catch{}};
// Lượt đua lúc mất mạng được giữ lại và gửi bù, mỗi lần một lượt.
async function flushRuns(){
 const q=queued();if(!q.length||!data.name)return;
 try{await scoreCall({action:'submit',name:data.name,run:q[0]});queueSave(q.slice(1))}catch(e){if(e.status===400)queueSave(q.slice(1))}
}
async function submitRun(r){
 const box=$('#runRank');if(!r.done||!box||r.daily||!ranked()){if(box)box.hidden=true;return}
 const run={level:r.level,mode:r.difficulty,bike:data.bike,rank:r.rank,time:Math.round(r.time*1000),kos:r.kos,hits:r.hits,dodges:r.dodges};
 try{
  const v=await scoreCall({action:'submit',name:data.name||'Tay đua',run});if(!box.isConnected)return;
  const t=v.track,b=el('b','','Hạng '+t.place+' chặng này'),s=el('small','',v.improved?(v.first?'Lần đầu lên bảng':'Điểm tốt nhất mới'):'Điểm tốt nhất: '+pointsFmt(t.points));
  if(t.next)s.textContent+=' · Thêm '+pointsFmt(t.next.points-t.points+10)+' để vượt '+t.next.name;else s.textContent+=' · Bạn đang dẫn đầu';
  const mid=el('span');mid.append(b,s);box.classList.toggle('lead',t.place===1);
  box.replaceChildren(el('strong','digits','+'+pointsFmt(v.points)),mid);box.dataset.do='rank_t'+r.level;box.disabled=false;
  if(v.improved&&t.place<=3)fx('win')
 }catch(e){
  if(e.status!==400)queueSave([...queued(),run]);
  if(box.isConnected)box.replaceChildren(el('small','',e.status?'Lượt này chưa lên bảng xếp hạng.':'Chưa có mạng. Điểm sẽ được gửi khi có mạng lại.'))
 }
}
