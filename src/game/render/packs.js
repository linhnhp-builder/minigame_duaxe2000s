// Nạp model dựng bằng Blender (tools/blender). Mỗi chặng một gói, chỉ tải khi cần.
{
 const T=THREE,asked=new Map();R3.models={};R3.packReady=new Set();
 const lin=Float32Array.from({length:256},(_,i)=>{const v=i/252;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
 function parse(buf){
  const D=new DataView(buf);if(D.getUint32(0)!==0x58473031)throw Error('Gói model sai định dạng');
  const n=D.getUint32(4,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),base=8+n,out={};
  for(const k in head.models){
   const [at,v,t,lo,ex,skin]=head.models[k],q=new Uint16Array(buf,base+at,v*3),i8=new Int8Array(buf,base+at+v*6,v*3),c8=new Uint8Array(buf,base+at+v*9,v*3),mi=new Uint8Array(buf,base+at+v*12,v);
   const P=new Float32Array(v*3),N=new Int8Array(v*4),C=new Float32Array(v*3),M=new Float32Array(v*4);
   for(let i=0;i<v;i++){
    for(let a=0;a<3;a++){P[i*3+a]=lo[a]+q[a*v+i]/65535*ex[a];N[i*4+a]=i8[a*v+i];C[i*3+a]=lin[c8[a*v+i]]}
    M.set(head.mats[mi[i]].slice(3),i*4)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('col',new T.BufferAttribute(C,3));g.setAttribute('mat',new T.BufferAttribute(M,4));
   let o=at+v*13;
   if(skin){const s=new Uint8Array(buf,base+o,v*3),I=new Uint8Array(v*4),W=new Float32Array(v*4);for(let i=0;i<v;i++){I[i*4]=s[i];I[i*4+1]=s[v+i];W[i*4+1]=s[2*v+i]/255;W[i*4]=1-W[i*4+1]}g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));o+=v*3}
   g.setIndex(new T.BufferAttribute(new Uint16Array(buf.slice(base+o,base+o+t*6)),1));g.computeBoundingSphere();out[k]=g
  }
  return out
 }
 const get=name=>{
  if(!asked.has(name))asked.set(name,(async()=>{
   const r=await fetch(name+'.bin');if(!r.ok)throw Error(r.status);
   const s=r.body.pipeThrough(new DecompressionStream('gzip'));R3.models[name]=parse(await new Response(s).arrayBuffer());R3.packReady.add(name)
  })().catch(e=>{console.warn('Không tải được model '+name,e);asked.delete(name)}));
  return asked.get(name)
 };
 // Chờ đủ model của một chặng. Mạng quá chậm thì vẫn cho đua, cảnh dùng hình dự phòng.
 R3.loadStage=level=>Promise.race([Promise.all([get('common'),get('world-'+level),...(typeof data!=='undefined'&&data.view!=='rear'?[get('cockpit')]:[])]),new Promise(r=>setTimeout(r,9000))]);
 R3.loadCockpit=()=>get('cockpit');
 R3.model=(k,level=R3.stage?.level)=>R3.models['world-'+level]?.[k]||R3.models.common?.[k]
}
