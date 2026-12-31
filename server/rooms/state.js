const json=(value,status=200)=>Response.json(value,{status,headers:{'cache-control':'no-store'}});
const fail=(error,status=409)=>json({error},status);
const codePattern=/^[A-Z2-9]{6}$/;
const pidPattern=/^[a-f0-9]{32}$/;
function cleanName(n){
 return String(n||'').normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14)||'Tay đua'
}
// Khi đang đua, room là trạng thái chốt cách hiện tại RoadNet.windowMs, log là các thao tác
// sau mốc đó. Máy chơi tự phát lại log để ra hiện tại.
function snapshot(s,id,now){
 const {secrets,inputs,pids,...room}=s,sent=Date.now();
 return json({room,id,now:sent,wait:Math.max(0,sent-now),...(s.status==='race'?{log:inputs||[]}:{})})
}
function newcomer(s,t,b,now){
 const id=[0,1,2,3].find(i=>!s.secrets[i]);
 s.secrets[id]=t;
 if(pidPattern.test(b.pid||''))(s.pids||(s.pids={}))[id]=b.pid;else if(s.pids)delete s.pids[id];
 s.players.push({id,name:cleanName(b.name),last:now,ready:false});
 return id
}
function prune(s,now){
 if(s.status!=='race'){
  s.players=s.players.filter(p=>{
   if(!p.left&&now-p.last<40000)return true;
   delete s.secrets[p.id];if(s.pids)delete s.pids[p.id];return false
  })
 }
 const connected=s.players.filter(p=>!p.left&&now-p.last<15000);
 if(!connected.some(p=>p.id===s.host))s.host=connected[0]?.id??s.players.find(p=>!p.left)?.id??-1;
}
// Chốt trạng thái phòng tới mốc an toàn. Thao tác mới hơn mốc vẫn nằm trong nhật ký,
// nên một gói đến trễ dưới 700 ms được tính đúng lúc người chơi bấm, không bị giật lùi.
function simulate(s,now){
 if(s.status==='race'){
  s.clock=Math.max(s.clock||s.start-4000,now-RoadNet.windowMs);
  const log=s.inputs||[];
  RoadNet.replay(s,log,s.clock);
  s.inputs=s.status==='race'?log.filter(e=>e[0]>s.clock):[]
 }
 if(s.status==='result'&&!s.standings)s.standings=RoadNet.sorted(s).map(({id,name,finish})=>({id,name,finish}));
 prune(s,now)
}
