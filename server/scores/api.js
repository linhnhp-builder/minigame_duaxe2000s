// Bảng xếp hạng. pid là mã bí mật của máy chơi, không bao giờ trả ra ngoài.
// Bảng t0..t9: điểm tốt nhất từng chặng. all: tổng của các chặng. net: đua nhóm, xếp theo thời gian.
const boardPattern=/^(all|net|t[0-9])$/;
async function standing(db,board,pid){
 const mine=await db.prepare('SELECT name,points,time,mode,wins FROM scores WHERE board=? AND pid=?').bind(board,pid).first();
 if(!mine)return null;
 const above=await db.prepare('SELECT count(*) n FROM scores WHERE board=? AND points>?').bind(board,mine.points).first();
 const next=above.n?await db.prepare('SELECT name,points,time FROM scores WHERE board=? AND points>? ORDER BY points LIMIT 1').bind(board,mine.points).first():null;
 return {...mine,place:above.n+1,next}
}
async function scoreApi(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Yêu cầu không hợp lệ',400);
 if(req.headers.get('origin')&&new URL(req.url).host!==new URL(req.headers.get('origin')).host)return fail('Sai địa chỉ',403);
 if(+req.headers.get('content-length')>1024)return fail('Quá dài',413);
 const b=await req.json().catch(()=>null);
 if(!b||!pidPattern.test(b.pid||''))return fail('Thiếu mã người chơi',400);
 const {pid,action}=b,now=Date.now();
 if(action==='top'){
  if(!boardPattern.test(b.board||''))return fail('Không có bảng này',400);
  const rows=(await db.prepare('SELECT pid,name,points,time,mode,bike,wins FROM scores WHERE board=? ORDER BY points DESC,at LIMIT 20').bind(b.board).all()).results;
  const total=(await db.prepare('SELECT count(*) n FROM scores WHERE board=?').bind(b.board).first()).n;
  return json({rows:rows.map(({pid:p,...r})=>({...r,me:p===pid})),me:await standing(db,b.board,pid),total})
 }
 if(action==='rename'){
  await db.prepare('UPDATE scores SET name=? WHERE pid=?').bind(cleanName(b.name),pid).run();
  return json({ok:true,name:cleanName(b.name)})
 }
 if(action==='submit'){
  const r=b.run;if(!Scoring.valid(r))return fail('Kết quả không hợp lệ',400);
  const recent=await db.prepare("SELECT max(at) at FROM scores WHERE pid=? AND board<>'net'").bind(pid).first();
  if(recent?.at>now-12000)return fail('Gửi điểm quá nhanh',429);
  const board='t'+r.level,name=cleanName(b.name),points=Scoring.points(r);
  const old=await db.prepare('SELECT points FROM scores WHERE board=? AND pid=?').bind(board,pid).first();
  await db.prepare('INSERT INTO scores(board,pid,name,points,time,mode,bike,at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(board,pid) DO UPDATE SET name=excluded.name,at=excluded.at,'+
   ['time','mode','bike','points'].map(k=>k+'=CASE WHEN excluded.points>points THEN excluded.'+k+' ELSE '+k+' END').join(',')).bind(board,pid,name,points,r.time,r.mode,r.bike,now).run();
  await db.prepare("INSERT INTO scores(board,pid,name,points,at) SELECT 'all',?,?,sum(points),? FROM scores WHERE pid=? AND board LIKE 't_' ON CONFLICT(board,pid) DO UPDATE SET name=excluded.name,points=excluded.points,at=excluded.at").bind(pid,name,now,pid).run();
  return json({points,improved:!old||points>old.points,first:!old,track:await standing(db,board,pid),all:await standing(db,'all',pid)})
 }
 return fail('Yêu cầu không hợp lệ',400)
}
// Kết quả đua nhóm do máy chủ mô phỏng nên không cần máy chơi gửi lên.
async function recordOnline(db,s,now){
 try{
  const done=(s.standings||[]).filter(p=>p.finish&&s.pids?.[p.id]);
  for(const [i,p] of done.entries())
   await db.prepare("INSERT INTO scores(board,pid,name,points,time,wins,at) VALUES ('net',?,?,?,?,?,?) ON CONFLICT(board,pid) DO UPDATE SET name=excluded.name,at=excluded.at,wins=wins+excluded.wins,time=CASE WHEN excluded.points>points THEN excluded.time ELSE time END,points=max(points,excluded.points)")
    .bind(s.pids[p.id],p.name,10000000-p.finish,p.finish,Number(i===0&&s.standings[0].id===p.id),now).run()
 }catch(e){console.error('score',e)}
}
