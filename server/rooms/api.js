async function roomApi(req,db,ctx){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Yêu cầu không hợp lệ',400);
 if(req.headers.get('origin')&&new URL(req.url).host!==new URL(req.headers.get('origin')).host)return fail('Sai địa chỉ',403);
 if(+req.headers.get('content-length')>4096)return fail('Quá dài',413);
 const b=await req.json().catch(()=>null);
 if(!b||typeof b.token!=='string'||!/^[a-f0-9]{32}$/.test(b.token)||typeof b.code!=='string'||!codePattern.test(b.code))return fail('Kiểm tra lại mã phòng 6 ký tự',400);
 const {token,code,action}=b;
 const hour=3600000;
 if(action==='create'){
  const now=Date.now(),s={code,status:'lobby',host:0,round:0,players:[],secrets:{}};
  newcomer(s,token,b,now);
  await db.prepare('DELETE FROM rooms WHERE expires <= ?').bind(now).run();
  const insert=await db.prepare('INSERT OR IGNORE INTO rooms(code,rev,expires,state) VALUES (?,1,?,?)').bind(code,now+hour,JSON.stringify(s)).run();
  if(insert.meta.changes)return snapshot(s,0,now);
 }
 if(action==='sync'&&b.racing&&Number.isInteger(b.id)&&b.id>=0&&b.id<=3&&(Array.isArray(b.events)||Number.isSafeInteger(b.seq))&&Number.isInteger(b.round)){
  const r=await syncRace(db,b,ctx);
  if(r)return r
 }
 // A stale read may never overwrite a simultaneous join, input or host change.
 for(let tries=0;tries<6;tries++){
  const row=await db.prepare('SELECT state,rev,expires FROM rooms WHERE code=?').bind(code).first();
  if(!row||row.expires<=Date.now())return fail('Phòng không tồn tại hoặc đã hết hạn',404);
  const s=JSON.parse(row.state),now=Date.now();
  const before=s.host,prev=s.players.length;
  const wasResult=!!s.standings;
  simulate(s,now);
  let p=s.players.find(p=>s.secrets[p.id]===token);
  // A lobby client must learn that the race started even while active racers
  // continuously append inputs. It does not need a competing CAS write.
  if(p&&!p.left&&s.status==='race'&&(action==='join'||action==='sync'&&(!b.racing||b.round!==s.round)))return snapshot(s,p.id,now);
  if(action==='create'&&!p)return fail('Mã đã có chủ. Hãy tạo lại phòng.');
  if(!p&&action==='join'){
   if(!s.players.length)return fail('Phòng đã đóng',404);
   if(s.status!=='lobby')return fail('Đang đua hoặc xem kết quả. Chờ chủ phòng mở ván mới.');
   if(s.players.length>=4)return fail('Phòng đã đủ 4 người');
   const id=newcomer(s,token,b,now);p=s.players.find(x=>x.id===id)
  }
  if(!p||p.left)return fail('Bạn đã rời phòng. Hãy vào lại bằng mã phòng.',403);
  const id=p.id;
  if(action==='sync'&&(s.status==='lobby'||s.status==='result'&&wasResult)&&before===s.host&&prev===s.players.length&&now-p.last<3500)return snapshot(s,id,now);
  p.last=now;
  if(action==='leave'){
   p.left=true;p.out=true;p.keys=0;delete s.secrets[id];prune(s,now)
  }else if(action==='ready'&&s.status==='lobby'&&s.round===b.round){
   p.ready=!!b.ready
  }else if(action==='start'&&s.status==='lobby'){
   if(s.host!==id||b.round!==s.round)return fail('Chỉ chủ phòng được xuất phát');
   if(s.players.length<2||s.players.some(q=>now-q.last>9000||q.id!==id&&!q.ready))return fail('Cần ít nhất 2 người và mọi người sẵn sàng');
   RoadNet.grid(s,now);s.clock=now;s.inputs=[]
  }else if(action==='again'&&s.status==='result'&&s.host===id&&s.round===b.round){
   s.players=s.players.map(({id,name,last})=>({id,name,last,ready:false}));
   s.status='lobby';delete s.cars;delete s.standings;delete s.clock;delete s.inputs
  }else if(s.status==='race'&&action==='sync'&&b.round===s.round){
   s.inputs.push(...readEvents({...b,id},now))
  }
  const update=Object.keys(s.secrets).length?
    db.prepare('UPDATE rooms SET state=?,rev=rev+1,expires=? WHERE code=? AND rev=?').bind(JSON.stringify(s),now+hour,code,row.rev):
    db.prepare('DELETE FROM rooms WHERE code=? AND rev=?').bind(code,row.rev);
  if((await update.run()).meta.changes){
   if(s.status==='result'&&!wasResult)await recordOnline(db,s,now);
   return action==='leave'?json({ok:true}):snapshot(s,id,now)
  }
 }
 return fail('Đang đồng bộ lại',503)
}
