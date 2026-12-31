async function syncRace(db,b,ctx){
 const now=Date.now(),{id,code,seq,round,token}=b;
 const row=await db.prepare(
  "UPDATE rooms SET state=json_insert(state,'$.inputs[#]',json_array(?,?,?,?)),rev=rev+1 "+
  "WHERE code=? AND expires>? AND json_extract(state,'$.status')='race' "+
  "AND json_extract(state,'$.round')=? AND json_extract(state,?)=? RETURNING state,rev"
 ).bind(now,id,seq,(b.keys|0)&8191,code,now,round,'$.secrets."'+id+'"',token).first();
 if(!row)return null;
 const s=JSON.parse(row.state),n=s.inputs.length;
 simulate(s,now);
 if(n>=24||s.status==='result'){
  // Only compact a prefix of this exact race. Preserve later inputs, even
  // if other players appended several while this checkpoint was in flight.
  const update=db.prepare(
   "UPDATE rooms SET state=json_set(?,'$.inputs',json((SELECT json_group_array(json(value)) FROM json_each(rooms.state,'$.inputs') WHERE key>=?))),rev=rev+1 "+
   "WHERE code=? AND rev-json_array_length(state,'$.inputs')=? AND json_extract(state,'$.start')=? AND json_extract(state,'$.status')='race'"
  ).bind(JSON.stringify(s),n,code,row.rev-n,s.start).run();
  if(ctx&&s.status!=='result')ctx.waitUntil(update);else await update
 }
 return snapshot(s,id,s.clock)
}
