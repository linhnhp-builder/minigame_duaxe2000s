// Cầu đường tắt và mũi tên lối vào.
{
 const T=THREE,p={},q={},g={};
 const arrows=()=>R3.arrowTex||(R3.arrowTex=(()=>{const [c,k]=R3.canvas(64,128);k.fillStyle='#4dffb8';for(let i=0;i<2;i++){const y=i*64;k.beginPath();k.moveTo(6,y+46);k.lineTo(32,y+14);k.lineTo(58,y+46);k.lineTo(58,y+62);k.lineTo(32,y+30);k.lineTo(6,y+62);k.fill()}const t=new T.CanvasTexture(c);t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})());
 // Dải lưới chạy theo cầu. prof(u) trả về các điểm [ngang, cao] tính từ tim cầu.
 function strip(path,d,step,prof,o){
  const pos=[],nor=[],col=[],mat=[],idx=[],c=R3.col(o.c),L=d.z1-d.z0,rows=Math.ceil(L/step);let n=0;
  for(let i=0;i<=rows;i++){const u=Math.min(L,i*step),e=prof(u);n=e.length;deckAt(d,d.z0+u,g);for(const [x,y] of e){path.at(d.z0+u,g.x+x,g.y+y,p);pos.push(p.x,p.y,p.z);nor.push(0,1,0);col.push(c.r,c.g,c.b);mat.push(o.r??.7,o.m||0,o.g||0,0)}}
  for(let i=0;i<rows;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,e=a+n,f=e+1;idx.push(a,b,f,a,f,e)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('col',new T.Float32BufferAttribute(col,3));G.setAttribute('mat',new T.Float32BufferAttribute(mat,4));G.setIndex(idx);if(!o.g)G.computeVertexNormals();return G
 }
 R3.buildDecks=race=>{
  const S=R3.stage,path=S.path;if(S.decks){S.root.remove(S.decks);S.decks.traverse(o=>{if(o.userData.own)o.geometry.dispose()})}
  const G=S.decks=new T.Group();S.root.add(G);S.deckViews=[];if(race.online||!race.hazards?.length)return;
  const add=(geo,m,v)=>{const o=new T.Mesh(geo,m);o.userData.own=true;o.frustumCulled=false;G.add(o);v.push(o);return o};
  for(const d of race.shortcuts){
   const v=[],[top,side,r,m]=d.look,L=d.z1-d.z0,M=S.mats.scenery,half=u=>deckAt(d,d.z0+u,q).half;
   const lift=u=>.035+.02*Math.min(1,u/10);
   add(strip(path,d,3,u=>{const h=half(u);return [[-h,lift(u)],[h,lift(u)]]},{c:top,r,m}),M,v);
   // Thành cầu, đáy cầu
   for(const s of [-1,1])add(strip(path,d,3,u=>{const h=half(u),k=ramp01(6,20,u)*ramp01(6,20,L-u),a=[[s*h,.03+.34*k],[s*(h+.16),.03+.34*k],[s*(h+.2),-.55*k]];return s>0?a:a.reverse()},{c:side,r,m}),M,v);
   add(strip(path,d,4,u=>{const h=half(u)+.2,k=ramp01(6,20,u)*ramp01(6,20,L-u);return [[h,-.55*k],[-h,-.55*k]]},{c:side,r,m}),M,v);
   // Viền sáng hai mép: xanh lá, khác hẳn vạch của đường chính
   for(const s of [-1,1])add(strip(path,d,3,u=>{const h=half(u),k=ramp01(6,20,u)*ramp01(6,20,L-u),a=[[s*h-.03,.05+.34*k],[s*h+.1,.05+.34*k]];return a},{c:'#4dffb8',r:.5,g:2.6}),M,v);
   // Vạch ngang mặt cầu cho thấy tốc độ, trụ đỡ và rào chắn
   const B=new R3.Mesher();
   for(let u=10;u<L-8;u+=5){deckAt(d,d.z0+u,g);path.at(d.z0+u,g.x,g.y+.065,p);B.box(g.half*2,.012,.16,p.x,p.y,p.z,{c:side,r},0,-p.h)}
   for(let u=34;u<L-30;u+=16){deckAt(d,d.z0+u,g);path.at(d.z0+u,g.x,0,p);const low=Math.min(-1,(S.th.base==='water'?S.th.low:0)-1,(R3.landAt(S.level,d.z0+u,g.x)??0)-1),bot=Math.max(low,-26),H=g.y-.5-bot;B.cyl(.2,.26,H,p.x,bot+H/2,p.z,{c:side,r,m},0,0,0,8);B.box(g.half*1.7,.3,.5,p.x,g.y-.62,p.z,{c:side,r,m},0,-p.h)}
   for(const b of d.blocks){const z=d.z0+b.u;deckAt(d,z,g);path.at(z,g.x+b.off,g.y,p);B.box(1.5,.95,.3,p.x,p.y+.56,p.z,{c:'#1a1d28',r:.5},0,-p.h);for(const e of [-.5,0,.5])B.box(.26,.7,.06,p.x+e*cos(p.h)-sin(p.h)*.17,p.y+.58,p.z+e*sin(p.h)+cos(p.h)*.17,{c:'#ff2a4d',r:.5,g:2.4},0,-p.h,.35)}
   // Khung cửa nhỏ ở lối vào
   for(const s of [-1,1]){deckAt(d,d.z0+4,g);path.at(d.z0+4,g.x+s*1.12,0,p);B.box(.12,2.9,.12,p.x,1.45,p.z,{c:'#4dffb8',r:.5,g:1.8},0,-p.h)}
   path.at(d.z0+4,d.side*DECK.mouth,2.95,p);B.box(2.5,.12,.12,p.x,p.y,p.z,{c:'#4dffb8',r:.5,g:1.8},0,-p.h);
   add(B.build(),M,v);
   // Mũi tên trên mặt đường, chỉ hiện khi đã gần
   const rb=path.ribbon(d.z0-34,d.z0+8,2,[[d.side*DECK.mouth-.52,.03],[d.side*DECK.mouth+.52,.03]]),rd=rb.attributes.rd,uv=new Float32Array(rd.count*2);for(let i=0;i<rd.count;i++){uv[i*2]=(rd.getX(i)-d.side*DECK.mouth)/1.04+.5;uv[i*2+1]=(rd.getY(i)-d.z0)/3.4}rb.setAttribute('uv',new T.BufferAttribute(uv,2));
   const am=new T.MeshBasicMaterial({map:arrows(),transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3}),a=add(rb,am,v);a.layers.set(1);a.renderOrder=3;
   S.deckViews.push({d,v,a})
  }
 };
 // Cọc phản quang sát mép đường và tiếng gió khi lướt ngang xe khác: mốc gần mắt để thấy tốc độ.
 const GAP=9,COUNT=17,M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),ONE=new T.Vector3(1,1,1),AT=new T.Vector3();let posts=null;const seen=new WeakMap();
 R3.postsView=(race,z,dt)=>{
  if(!posts){const k=new R3.Mesher().box(.10,.78,.10,0,.39,0,{c:'#141824',r:.6}).box(.13,.16,.13,0,.70,0,{c:'#ffffff',r:.5,g:1.5,t:2}).build();posts=new T.InstancedMesh(k,R3.mProp,COUNT*2);posts.frustumCulled=false;R3.scene.add(posts)}
  const S=R3.stage,a=Math.floor((z-6)/GAP);let n=0;for(let i=0;i<COUNT;i++){const s=(a+i)*GAP;if(s<12||s>S.len+60)continue;for(const e of [-1,1]){if((race.shortcuts||[]).some(d=>d.side===e&&s>d.z0-4&&s<d.z0+44||d.side===e&&s>d.z1-44&&s<d.z1+4))continue;S.path.at(s,e*6.16,0,p);M4.compose(AT.set(p.x,0,p.z),Q.setFromEuler(E.set(0,-p.h,0)),ONE);posts.setMatrixAt(n++,M4)}}
  posts.count=n;posts.visible=!R3.lobby;posts.instanceMatrix.needsUpdate=true;
  if(!race.p.fall&&!race.deck)for(const o of [...race.rivals,...race.cars]){const d=o.z-race.p.z,was=seen.get(o);seen.set(o,d);if(was>0&&d<=0&&race.p.v-(o.v||0)>7&&abs(o.x-race.p.x)<4.6&&!(race.cars.includes(o)&&abs(o.x-race.p.x)<2.03))whoosh(Math.sign(o.x-race.p.x),.5)}
 };
 R3.deckView=(race,dt)=>{
  const S=R3.stage,z=race.p.z;
  for(const o of S.deckViews||[]){
   const on=o.d.z1>z-20&&o.d.z0<z+[240,330,420][R3.tier];for(const m of o.v)m.visible=on;
   if(on){const d=o.d.z0-z;o.a.visible=d<150&&d>-12;o.a.material.opacity=clamp((150-d)/50,0,1);o.a.material.map.offset.y=-R3.time*1.3%1}
  }
 };
}
