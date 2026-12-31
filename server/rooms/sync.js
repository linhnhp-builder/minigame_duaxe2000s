// Mỗi gói mang mọi thao tác chưa được xác nhận: mất một gói thì gói sau bù lại.
function readEvents(b,now){
 const list=Array.isArray(b.events)&&Number.isSafeInteger(b.t)?b.events.slice(0,60):[[b.seq,0,b.keys]],base=Array.isArray(b.events)?b.t:now,out=[];
 for(const e of list){
  if(!Array.isArray(e)||!Number.isSafeInteger(e[0])||!Number.isFinite(e[1]))continue;
  out.push([Math.round(Math.min(now,Math.max(now-RoadNet.windowMs,base+e[1]))),b.id,e[0],(e[2]|0)&8191])
 }
 return out
}
// Atomically append inputs. A four-player burst never needs competing
// read/modify/write retries. Each observer replays the same ordered suffix.
async function syncRace(db,b,ctx){
 const now=Date.now(),{id,code,round,token}=b,events=readEvents(b,now);
 const set=events.length?"json_insert(state"+",'$.inputs[#]',json(?)".repeat(events.length)+")":"state";
 const row=await db.prepare(
  "UPDATE rooms SET state="+set+",rev=rev+"+events.length+" "+
  "WHERE code=? AND expires>? AND json_extract(state,'$.status')='race' "+
  "AND json_extract(state,'$.round')=? AND json_extract(state,?)=? RETURNING state,rev"
 ).bind(...events.map(e=>JSON.stringify(e)),code,now,round,'$.secrets."'+id+'"',token).first();
 if(!row)return null;
 const s=JSON.parse(row.state),n=s.inputs.length;
 simulate(s,now);
 const over=s.status==='result';
 if(n-s.inputs.length>=40||over){
  // Only compact a prefix of this exact race. Preserve later inputs, even
  // if other players appended several while this checkpoint was in flight.
  const {inputs,...rest}=s;
  const update=db.prepare(
   "UPDATE rooms SET state=json_set(?,'$.inputs',json((SELECT json_group_array(json(value)) FROM (SELECT value FROM json_each(?) UNION ALL SELECT value FROM json_each(rooms.state,'$.inputs') WHERE key>=?)))),rev=rev+1 "+
   "WHERE code=? AND rev-json_array_length(state,'$.inputs')=? AND json_extract(state,'$.start')=? AND json_extract(state,'$.status')='race'"
  ).bind(JSON.stringify(rest),JSON.stringify(inputs),n,code,row.rev-n,s.start).run();
  if(over){if((await update).meta.changes)await recordOnline(db,s,now)}
  else if(ctx)ctx.waitUntil(update);else await update
 }
 return snapshot(s,id,now)
}
