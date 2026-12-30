// Local dev only. Uses the same built Worker and an ephemeral SQLite database.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../dist/server/index.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../drizzle/0000_rooms.sql',import.meta.url),'utf8'));
const DB={prepare(sql){
  const st=db.prepare(sql);
  return {bind(...args){return {
    async first(){return st.get(...args)},
    async run(){return {meta:st.run(...args)}}
  }}};
}};
const port=Number(process.env.PORT || 4173);
const server=createServer(async(req,res)=>{
  try{
    const buffers=[];
    for await(const chunk of req){
      buffers.push(chunk);
      if(buffers.reduce((n,b)=>n+b.length,0)>65536){res.writeHead(413);res.end();return}
    }
    const body=Buffer.concat(buffers);
    const request=new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body})});
    const response=await worker.fetch(request,{DB},{waitUntil(p){p.catch(console.error)}});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){console.error(error);res.writeHead(500);res.end('Local server error')}
});
server.listen(port,'127.0.0.1',()=>console.log('Local game: http://127.0.0.1:'+port));
