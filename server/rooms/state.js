const json=(value,status=200)=>Response.json(value,{status,headers:{'cache-control':'no-store'}});
const fail=(error,status=409)=>json({error},status);
const codePattern=/^[A-Z2-9]{6}$/;
function cleanName(n){
 return String(n||'').normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14)||'Tay đua'
}
function snapshot(s,id,now){
 const {secrets,inputs,...room}=s;
 return json({room,id,now})
}
function newcomer(s,t,name,now){
 const id=[0,1,2,3].find(i=>!s.secrets[i]);
 s.secrets[id]=t;
 s.players.push({id,name:cleanName(name),last:now,ready:false});
 return id
}
function prune(s,now){
 if(s.status!=='race'){
  s.players=s.players.filter(p=>{
   if(!p.left&&now-p.last<40000)return true;
   delete s.secrets[p.id];return false
  })
 }
 const connected=s.players.filter(p=>!p.left&&now-p.last<15000);
 if(!connected.some(p=>p.id===s.host))s.host=connected[0]?.id??s.players.find(p=>!p.left)?.id??-1;
}
// Atomically append inputs. A four-player burst no longer needs four competing
// read/modify/write retries. Each observer replays the same ordered suffix.
function simulate(s,now){
 let t=s.clock||0;
 for(const [at,id,seq,keys] of s.inputs||[]){
  t=Math.max(t,at);
  RoadNet.advance(s,t);
  const p=s.players.find(x=>x.id===id);
  if(p&&seq>p.seq&&!p.left){p.keys=keys;p.seq=seq;p.last=t}
 }
 s.clock=Math.max(now,t);
 RoadNet.advance(s,s.clock);s.inputs=[];
 if(s.status==='result'&&!s.standings)s.standings=RoadNet.sorted(s).map(({id,name,finish})=>({id,name,finish}));
 prune(s,s.clock)
}
