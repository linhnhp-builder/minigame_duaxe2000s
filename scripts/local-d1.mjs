// D1 giả lập bằng SQLite của Node, dùng cho dev và test.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function localD1(){
 const db=new DatabaseSync(':memory:'),dir=new URL('../drizzle/',import.meta.url);
 for(const f of readdirSync(dir).filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync(new URL(f,dir),'utf8'));
 return {db,DB:{prepare(sql){
  const st=db.prepare(sql),api=args=>({
   async first(){return st.get(...args)??null},
   async all(){return {results:st.all(...args)}},
   async run(){return {meta:st.run(...args)}}
  });
  return {...api([]),bind:(...args)=>api(args)}
 }}}
}
