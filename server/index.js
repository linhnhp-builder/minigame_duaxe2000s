export default {async fetch(req,env,ctx){
 const path=new URL(req.url).pathname;
 if(path==='/api/room')return roomApi(req,env.DB,ctx);
 if(path==='/api/score')return scoreApi(req,env.DB);
 const key=path==='/'?'index.html':path.slice(1);
 if(!Object.hasOwn(assets,key))return new Response('404',{status:404});
 const [type,body]=assets[key];
 const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(body):Uint8Array.from(atob(body),v=>v.charCodeAt(0));
 return new Response(bytes,{headers:{'content-type':type,'cache-control':/image|font/.test(type)?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff','referrer-policy':'no-referrer'}})
}}
