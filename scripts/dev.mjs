// Local dev only. Uses the same built Worker and an ephemeral SQLite database.
import {createServer} from 'node:http';
import {localD1} from './local-d1.mjs';
import worker from '../dist/server/index.js';

const {DB}=localD1();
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
