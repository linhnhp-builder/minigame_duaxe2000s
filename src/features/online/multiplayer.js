'use strict';
const net=(()=>{
 const opts={exit:'netExit'},slots={left:1,right:2,brake:4,boost:8,hit:16};
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)));
 const mint=()=>random(16).map(v=>v.toString(16).padStart(2,'0')).join('');
 const get=k=>{try{return sessionStorage.getItem('bd4.'+k)}catch{return null}};
 const save=(k,v)=>{try{if(v)sessionStorage.setItem('bd4.'+k,v);else sessionStorage.removeItem('bd4.'+k)}catch{}};
 const base=location.origin+location.pathname,link=c=>base+'?room='+c;
 let session=null,latched=0,prediction,offset=0,received=0,stamp=0,visual=new Map(),confirming=false;
 const mine=(s,id)=>s.players.find(p=>p.id===id);
 const bits=()=>{
  const drag=touchMode&&race?.online&&race.aim!==null,k=drag?touchAssist(race,keys):keys;
  let n=Object.keys(slots).reduce((n,b)=>k[b]?n|slots[b]:n,0);
  if(drag)n|=64|Math.round(clamp((race.aim+4.8)/9.6,0,1)*63)<<7;
  return n
 };
 function qr(c,url){
  const q=new RoomQR(-1,0);q.addData(url);q.make();
  const n=q.getModuleCount(),scale=8;c.width=c.height=(n+8)*scale;
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#071224';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))g.fillRect((x+4)*scale,(y+4)*scale,scale,scale)
 }
 function open(code=''){
  const invite=!!code;
  dialog('netEntry',invite?'Lời mời đua':'Đua cùng bạn',
   '<div class="coast"><b>Biển Nha Trang</b><span>2–4 tay đua · 1.650 m · Xe ngang sức</span></div>'+
   '<label>Tên tay đua<input id="netName" maxlength="14" autocomplete="nickname" placeholder="Nhập biệt danh" enterkeyhint="done"></label>'+
   (invite?'':btn('netCreate','Tạo phòng','friends'))+
   '<div class="join"><label>Mã phòng<input id="netCode" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="6 ký tự" spellcheck="false"></label>'+
   btn('netJoin','Vào phòng','',invite?'primary':'dark')+'</div>'+
   '<p class="netHint" role="status" id="netNote">'+(invite?'Nhập tên để tham gia cùng bạn bè.':'Chỉ cần một người tạo phòng rồi gửi link hoặc mã QR cho cả nhóm.')+'</p>',opts);
  $('#netCode').value=code;$('#netName').value=get('name')||'';
  $('#netCode').oninput=e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'');
  for(const el of $$('.netEntry input'))el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();enter($('#netCode').value?'join':'create')}};
  if(code&&get(code))enter('join')
 }
 function enter(action){
  if(session)return;
  const code=action==='create'?random(6).map(n=>alphabet[n%32]).join(''):$('#netCode').value.trim().toUpperCase();
  if(!/^[A-Z2-9]{6}$/.test(code)){note('Nhập đủ 6 ký tự của mã phòng.');return}
  const token=get(code)||mint(),name=$('#netName').value.trim()||'Tay đua '+token.slice(-3).toUpperCase();
  save('name',name);save(code,token);
  session={code,name,token,seq:0,lastBits:0,errors:0,screen:'',timer:0,waiting:false,queue:null};
  note('Đang kết nối…');send(action)
 }
 function note(txt){const el=$('#netNote');if(el)el.textContent=txt;else if(txt)toast(txt)}
 function close(sendLeave=true){
  const c=session;session=null;
  if(c){
   clearTimeout(c.timer);clearTimeout(c.edge);
   if(sendLeave){save(c.code,null);post(c,{action:'leave'},true).catch(()=>{})}
  }
  stopRide();home();history.replaceState(null,'',base)
 }
 function post(c,params,keepalive=false){
  return fetch('/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:c.code,name:c.name,token:c.token,...params}),keepalive,signal:keepalive?undefined:c.controller.signal})
 }
 // Steering changes and releases travel immediately, even if a full
 // snapshot is still on its way. Sequence numbers reject late packets.
 function change(){
  const c=session;if(!c||c.room?.status!=='race'||!race?.online)return;
  clearTimeout(c.edge);
  c.edge=setTimeout(()=>{
   if(session!==c||c.room?.status!=='race')return;
   const next=bits()|latched;
   if(next===c.lastBits)return;
   if(!c.waiting){send('sync');return}
   if(c.pending>=3)return;
   c.lastBits=next;latched=0;c.pending=(c.pending||0)+1;
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),2900);
   post({...c,controller:abort},{action:'sync',racing:true,id:c.id,seq:++c.seq,round:c.room.round,keys:next})
    .catch(()=>{}).finally(()=>{clearTimeout(timer);c.pending--})
  },touchMode?45:12)
 }
 function schedule(c,delay){
  clearTimeout(c.timer);
  c.timer=setTimeout(()=>{if(session===c)send('sync')},delay)
 }
 async function send(action,extra={}){
  const c=session;if(!c)return;
  if(c.waiting){if(action!=='sync')c.queue=[action,extra];return}
  clearTimeout(c.timer);c.waiting=true;
  const start=performance.now(),taps=latched;
  latched=0;c.controller=new AbortController();
  const timeout=setTimeout(()=>c.controller.abort(),c.room?.status==='race'?2900:6500);
  let res,r;
  try{
   c.lastBits=bits()|taps;
   res=await post(c,{action,id:c.id,racing:c.room?.status==='race',round:c.room?.round,seq:++c.seq,keys:c.lastBits,...extra});
   if(res.status>=500)throw Error();
   r=await res.json();
   if(!r.room&&!r.error)throw Error()
  }catch{
   if(c!==session)return;
   latched|=taps;c.errors++;c.waiting=false;
   if(!c.room){note('Không kết nối được. Kiểm tra mạng rồi thử lại.');session=null;return}
   if(c.errors===1)note('Mất kết nối · Đang thử lại…');
   schedule(c,Math.min(1800,220*c.errors));return
  }finally{clearTimeout(timeout)}
  if(c!==session)return;
  c.waiting=false;
  if(!res.ok){
   if(!c.room){session=null;save(c.code,null);note(r.error);return}
   if([403,404].includes(res.status)){save(c.code,null);close(false);toast(r.error);return}
   toast(r.error);schedule(c,600);return
  }
  const now=performance.now(),rtt=now-start;
  if(!c.room){history.replaceState(null,'',link(c.code));save(c.code,c.token)}
  if(c.errors){note('');toast('Đã kết nối lại');c.errors=0}
  c.id=r.id;c.room=r.room;c.server=r.now;
  c.seq=Math.max(c.seq,mine(r.room,c.id)?.seq||0);
  const ms=r.now-now+Math.min(rtt/2,650);
  offset=!received||Math.abs(offset-ms)>600?ms:offset*.8+ms*.2;received=now;
  const racing=r.room.status==='race';
  if(racing){
   prediction=JSON.parse(JSON.stringify(r.room));
   if(c.screen!=='race'+r.room.round)ride(c);
  }else{
   if(race?.online||c.screen.startsWith('race'))stopRide();
   roomView(c)
  }
  if(c.queue){const q=c.queue;c.queue=null;send(...q)}
  else schedule(c,racing?Math.max(12,145-rtt):r.room.status==='result'?1400:840)
 }
 function roomView(c){
  if(c.room.status!=='race')window.view3d?.warm(0);
  const {room:s,id}=c,host=s.host===id,result=s.status==='result',self=mine(s,id);
  const key=s.status+s.round;
  if(c.screen!==key){
   c.screen=key;c.sig='';
   dialog('netLobby',result?'Kết quả · Ván '+s.round:'Phòng '+s.code,
    '<div class="party"><div id="listTitle"></div><div id="roster"></div><div id="netAction"></div><p class="netHint" id="netNote" role="status"></p></div>'+
    (result?'':'<div class="invitation"><canvas id="netQR" role="img" aria-label="Mã QR vào phòng"></canvas><div><b>Quét mã để vào</b><input id="netLink" aria-label="Link mời" readonly>'+btn('netCopy','Chép link','','dark')+btn('netShare','Mời bạn','friends','dark')+'</div></div>'),
    {...opts,wide:!result});
   if(!result){
    $('#netLink').value=link(c.code);$('#netLink').onclick=e=>e.target.select();
    qr($('#netQR'),link(c.code))
   }else fx(self.finish?'win':'ouch')
  }
  const rows=result?s.standings:s.players;
  const slow=p=>c.server-p.last>9000;
  const sig=JSON.stringify([s.host,rows.map(p=>[p.id,p.name,p.ready,slow(p),p.finish])]);
  if(c.sig===sig)return;c.sig=sig;
  $('#listTitle').textContent='Biển Nha Trang · '+rows.length+(result?' tay đua':'/4 tay đua');
  const roster=$('#roster');roster.replaceChildren();
  rows.forEach((p,i)=>{
   const row=document.createElement('div'),tag=document.createElement('b'),a=document.createElement('span'),b=document.createElement('small');
   row.style.setProperty('--rider',RoadNet.colors[p.id]);
   tag.textContent=result?(p.finish?'#'+(i+1):'–'):'0'+(p.id+1);
   a.textContent=p.name+(p.id===id?' (bạn)':'');
   b.textContent=result?(p.finish?(p.finish/1000).toFixed(3)+' s':'Bỏ cuộc'):slow(p)?'Mất mạng':p.id===s.host?'Chủ phòng':p.ready?'Sẵn sàng':'Đang chờ';
   if(!slow(p)&&(p.ready||p.id===s.host||p.finish))b.className='ok';
   row.append(tag,a,b);roster.append(row)
  });
  const ready=rows.length>=2&&rows.every(p=>!slow(p)&&(p.id===s.host||p.ready));
  const action=$('#netAction');
  action.innerHTML=result?(host?btn('netAgain','Mở ván mới','replay'):'<p>Chờ chủ phòng mở ván mới…</p>')+btn('netExit','Rời phòng','home','dark'):
   host?btn('netStart',ready?'Xuất phát':rows.length===1?'Đợi bạn vào':'Chờ sẵn sàng','flag','primary',!ready):
   btn('netReady',self.ready?'Huỷ sẵn sàng':'Sẵn sàng',self.ready?'replay':'check',self.ready?'dark':'primary');
  drawIcons(action)
 }
 async function invite(share){
  const url=link(session.code);
  if(share&&navigator.share)try{await navigator.share({title:'Bụi Đường',text:'Đua Nha Trang cùng mình nhé! Mã '+session.code,url});return}catch(e){if(e.name==='AbortError')return}
  try{
   const el=$('#netLink');el.focus({preventScroll:true});el.select();
   if(!document.execCommand('copy'))await navigator.clipboard.writeText(url);
   el.blur();toast('Đã chép link mời')
  }
  catch{const el=$('#netLink');if(el){el.focus();el.select();toast('Giữ và sao chép link mời')}}
 }
 async function ride(c){
  c.screen='race'+c.room.round;
  await preload;
  if(c!==session||c.room.status!=='race')return;
   resetKeys();hideOverlay();lobby.hidden=true;raceScreen.hidden=false;
  race=new Race(0,0,[0,0,0],signal,1,true,0);
  race.online=true;race.hazards=[];race.heat=0;alertBox.hidden=true;race.spec.cap=100;race.event=null;race.rivals=[];race.zoom=0;
  raceScreen.classList.add('online');$('#rankbox span').textContent='/'+c.room.players.length;
  $('#race [data-do=pause]').setAttribute('aria-label','Tuỳ chọn trận đua');
  hud.combo.hidden=hud.challenge.hidden=callout.hidden=true;
  count.hidden=true;view='countdown';race.p.x=mine(c.room,c.id).x;beginDrive();stamp=performance.now();notice=shake=flash=0;countTick=0;
  sizeGame();
  try{setupArt()}catch{close();toast('Máy này không mở được đồ họa 3D.');return}
  stamp=performance.now();frameId=requestAnimationFrame(frame)
 }
 function stopRide(){
  if(race?.online){
   cancelAnimationFrame(frameId);engineSound(false);resetKeys();
   raceScreen.classList.remove('online');$('#rankbox span').textContent='/8';
   $('#race [data-do=pause]').setAttribute('aria-label','Tạm dừng');
   raceScreen.hidden=true;lobby.hidden=false;race=null
  }
  visual.clear();latched=0;confirming=false;received=0
 }
 function frame(now){
  const c=session;if(!c||c.room.status!=='race'||!race?.online)return;
  const dt=Math.min(.12,Math.max(0,(now-stamp)/1000)),s=prediction,id=c.id;
  stamp=now;
  const time=now+offset,delay=Math.ceil((s.start-time)/1000),me=mine(s,id),age=now-received;
  if(me.fall&&race.aim!==null)race.aim=clamp(me.x,-4.7,4.7);
  me.keys=bits()|latched;if(touchMode&&(me.keys&63)!==(c.lastBits&63))change();me.last=time;
  RoadNet.advance(s,Math.min(time,received+offset+1900));
  const order=RoadNet.sorted(s);
  race.time=s.tick/60;race.cars=s.cars;race.rank=order.indexOf(me)+1;
  const alpha=1-Math.exp(-dt*19);
  for(const q of s.players){
   const prev=visual.get(q.id);
   const a={...q};
   if(prev&&!q.done&&Math.abs(q.z-prev.z)<15){
    a.x=prev.x+(q.x-prev.x)*alpha;
    a.z=prev.z+(q.z-prev.z)*alpha;
    if(q.id===id){
     if(q.hurt>prev.hurt+.15)signal('ouch',q.side);
     if(q.hits>prev.hits)signal('hit',q.side);
     if(q.boost&&!prev.boost)fx('boost')
    }
   }
   visual.set(q.id,a)
  }
  race.p=visual.get(id);
  race.rivals=Array.from(visual.values()).filter(p=>p.id!==id&&!p.out&&!p.done);
  race.boss=race.rivals.slice().sort((a,b)=>abs(a.z-me.z)-abs(b.z-me.z))[0]||me;
  if(!confirming)view=delay>0?'countdown':'racing';
  if(delay!==countTick&&delay>=0){
   countTick=delay;count.hidden=delay<=0;
   if(delay>0){count.innerHTML='<small>Biển Nha Trang · '+s.players.length+' xe</small>'+delay;fx('tick')}
   else{fx('go');showText('Xuất phát!',.8);setTimeout(()=>dragHint.hidden=true,2600)}
  }
  if(delay<=0)count.hidden=true;
  notice=Math.max(0,notice-dt);if(!notice)callout.hidden=true;
  race.zoom+=(Number(me.boost)-race.zoom)*alpha;
  adaptResolution(dt);render(race,dt);drawHUD();engineSound(!confirming&&!me.done&&!me.out&&!document.hidden);
  const other=race.boss,gap=Math.round(other.z-me.z);
  textSet(hud.gap,other===me?'Chặng cuối':other.name+' · '+(Math.abs(gap)<3?'Sát bên':(gap>0?'+':'−')+Math.abs(gap)+' m'));
  const msg=age>1900?'Đang nối lại…':me.out?'Bỏ cuộc · Đợi kết quả':me.done?'Đã về đích · Chờ kết quả':s.stop<5400?'Còn '+Math.max(0,Math.ceil((s.stop-s.tick)/60))+' giây':abs(me.x)>5&&!touchMode?'Trở lại mặt đường':'';
  hud.challenge.hidden=!msg;if(msg)textSet(hud.challenge,msg);
  frameId=requestAnimationFrame(frame)
 }
 function back(){
  if(race?.online){
   resetKeys();confirming=!confirming;
   if(confirming)dialog('netOptions','Trận đang diễn ra','<p>Cuộc đua vẫn tiếp tục khi bạn mở bảng này.</p>'+btn('netResume','Tiếp tục','play')+btn('netLeave','Rời cuộc đua','home','dark'),{exit:'netResume',sound:true});
   else{hideOverlay();view='racing'}
  }else close()
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-do]'),k=el?.dataset.do;
  if(k==='pause'&&race?.online){back();return}
  if(!k?.startsWith('net')||el.disabled)return;
  initAudio();fx('click');
  if(k==='netOpen')open();
  if(k==='netExit'||k==='netLeave')close();
  if(k==='netResume')back();
  if(k==='netCreate')enter('create');
  if(k==='netJoin')enter('join');
  if(k==='netCopy'||k==='netShare')invite(k==='netShare');
  if(k==='netReady')send('ready',{ready:!mine(session.room,session.id).ready});
  if(k==='netStart')send('start');
  if(k==='netAgain')send('again')
 });
 function wake(){if(session?.room&&!document.hidden)send('sync')}
 window.addEventListener('online',wake);
 document.addEventListener('visibilitychange',()=>{resetKeys();if(document.hidden)engineSound(false);else wake()});
 const code=new URLSearchParams(location.search).get('room')?.toUpperCase();
 if(code&&/^[A-Z2-9]{6}$/.test(code))open(code);
 return {tap(k){
  latched|=slots[k]||0;
  change()
 },back,change}
})();
