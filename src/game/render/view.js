// Khung hình cuộc đua, sảnh chờ và gara. Đây là API mà phần còn lại của game gọi.
{
 const T=THREE,{V}=R3,p={},q={},cam={x:0,roll:0,init:false},look=V(0,0,0);
 const paints=['#ff2038','#1f7dff','#ffb01a'],rivalPaint=['#b8c4d8','#1fd6c4','#c93cff','#ff6a1f','#2f6bff','#e8e23a'],white=R3.col('#eaf6ff'),tail=R3.col('#ff1838'),blue=R3.col('#2f7dff');
 const bikes3=[],cars3=new Map();let riderGeo,bikeGeos=[],carGeos=[];
 function makeBike(){
  const G=new T.Group(),lean=new T.Group(),mat=R3.propMaterial();G.add(lean);
  const o={G,lean,mat,style:-1,parts:{}};o.bike=new T.Mesh(bikeGeos[0]||(bikeGeos[0]=R3.bikeGeo(0)),mat);lean.add(o.bike);
  // Người lái đứng riêng với xe để khi ngã còn văng ra được. Chưa tải xong model thì dùng hình đơn giản.
  o.rider=o.riderRoot=new T.Group();G.add(o.rider);o.plain=new T.Mesh(riderGeo,mat);o.rider.add(o.plain);o.cone=new T.Mesh(R3.fx.coneGeo,R3.fx.coneMat());o.cone.renderOrder=6;o.cone.visible=false;o.cone.frustumCulled=false;G.add(o.cone);
  o.blob=new T.Mesh(R3.fx.blobGeo,R3.fx.blobMat);o.blob.position.y=.028;o.blob.scale.set(1.5,1,3);o.blob.layers.set(1);o.blob.renderOrder=2;G.add(o.blob);
  o.under=new T.Mesh(R3.fx.blobGeo,R3.fx.under('#0ff'));o.under.position.y=.034;o.under.scale.set(3,1,4.2);o.under.layers.set(1);o.under.renderOrder=3;G.add(o.under);
  o.mark=new T.Sprite(R3.fx.icons.hit);o.mark.renderOrder=9;o.mark.layers.set(1);o.mark.visible=false;o.tag=new T.Sprite(new T.SpriteMaterial({depthTest:false,fog:false,transparent:true}));o.tag.renderOrder=8;o.tag.layers.set(1);o.tag.visible=false;o.crown=new T.Sprite(R3.fx.icons.crown);o.crown.renderOrder=8;o.crown.layers.set(1);o.crown.visible=false;G.add(o.mark,o.tag,o.crown);
  G.scale.setScalar(1.2);R3.scene.add(G);return o
 }
 const getBike=i=>{while(bikes3.length<=i)bikes3.push(makeBike());return bikes3[i]};
 function rigFor(o){if(!o.rig&&R3.models.common){o.rig=R3.makeRider();if(o.rig){o.rider.remove(o.plain);o.rider.add(o.rig.mesh);Object.assign(o.rig.mat.userData,{});o.rig.mat.userData.tint.value=o.mat.userData.tint.value;o.rig.mat.userData.neon.value=o.mat.userData.neon.value;o.rig.mat.userData.power.value=.7}}return o.rig}
 function dress(o,style,paint,neon){
  if(o.style!==style){o.bike.geometry=bikeGeos[style]||(bikeGeos[style]=R3.bikeGeo(style));o.style=style}
  o.mat.userData.tint.value.set(paint);o.mat.userData.neon.value.set(neon);o.neon=R3.col(neon);o.under.material.uniforms.c.value.set(neon)
 }
 function poseBike(o,r,i,dt,{own=false,power=1,ghost=false}={}){
  const S=R3.stage,t=R3.time,Y=r.y||0,rear=ghost?o.neon:tail;S.path.at(r.z,r.x,0,p);o.G.visible=true;o.G.position.set(p.x,Y,p.z);o.G.rotation.y=-p.h-clamp(r.vx||0,-7,7)*.012;
  const f=r.fall||0;let roll=-clamp(r.lean||0,-1.2,1.2)*.52+(r.hurt>0?sin(t*46)*.09:0),y=0,yaw=0;
  if(f>0){const k=Math.min(1,f*2.4);roll=-r.side*1.38*k;y=.12*k;yaw=r.side*sin(f*3)*.5;if(Math.random()<.8&&r.v>4)for(let j=0;j<3;j++)R3.spark(p.x+(Math.random()-.5),.1,p.z+(Math.random()-.5),(Math.random()-.5)*5,Math.random()*4,2+Math.random()*4,.4,R3.sparkCol,.2)}
  const rig=rigFor(o);if(rig&&!f)roll+=R3.poseRider(rig,r,i,dt,own);else if(rig)R3.poseRider(rig,r,i,dt,own);
  const wheelie=r.boost?.05:0;o.pitch=mix(o.pitch||0,wheelie,1-Math.exp(-dt*7));
  o.lean.rotation.set(o.pitch,yaw,roll,'YXZ');o.lean.position.y=y+(reduced||R3.calm?0:sin(t*31+i*2)*.006*Math.min(1,(r.v||0)/30));
  if(rig&&f)R3.throwRider(rig,o);else{const k=rig?rig.back:0;if(k>0){o.rider.position.multiplyScalar(k>.5?.86:.7);o.rider.quaternion.slerp(o.lean.quaternion,.3)}else{o.rider.position.copy(o.lean.position);o.rider.rotation.copy(o.lean.rotation)}}
  // Màn gió bị xé ra trước mũi xe khi phóng
  o.gust=mix(o.gust||0,r.boost&&!f?1:0,1-Math.exp(-dt*(r.boost?7:4)));o.cone.visible=o.gust>.02;if(o.cone.visible){o.cone.rotation.set(0,0,roll*.5);const u=o.cone.material.uniforms;u.k.value=o.gust*(own?1:.75);u.c.value.set('#ffffff').lerp(o.neon,.25)}
  o.mat.userData.power.value=(R3.calm?.72:1)*(r.safe>.4&&!f&&Math.floor(t*12)%2?.25:1)*power;if(rig)rig.mat.userData.power.value=o.mat.userData.power.value;
  o.under.material.uniforms.k.value=(own?.55:.42)*(R3.calm?.6:1)*(.3+.7*S.th.neon)*(r.boost?1.35:1);
  const c=cos(p.h),n=sin(p.h),L=roll*-1.2,bx=p.x-n*1.35+c*L,bz=p.z+c*1.35+n*L;
  R3.glowAt(bx,Y+1.28*(f?.4:1),bz,rear,(r.v<20&&own?1.1:.5)*(R3.calm?.45:1),own?.6:.9);
  if(!own||R3.lobby)R3.glowAt(p.x+n*1.25,Y+1.08,p.z-c*1.25,white,.55,1.2);
  if(r.boost){for(const e of [-.26,.26]){const k=.8+Math.random()*.5;R3.glowAt(bx+c*e,Y+.92,bz+n*e,o.neon,.85*k,.8);R3.glowAt(bx+c*e-n*.5,Y+.95,bz+n*e+c*.5,white,.7*k,.35);if(!reduced&&Math.random()<.6)R3.spark(bx+c*e,Y+.9,bz+n*e,(Math.random()-.5)*2,.6,3+Math.random()*3,.2,o.neon,.13,0)}}
  if(!R3.lobby)R3.trailStep(i,bx,Y+1.27*(f?.4:1),bz,r.boost?o.neon:rear,R3.calm?(own?0:r.boost?.8:.35):r.boost?2.2:1.5);
  return p
 }
 // Xe bóng dùng chung khung xe và người lái, chỉ thay chất liệu. Vệt sáng dùng rãnh số 8.
 let ghostBike;
 function drawGhost(r,dt){
  const o=r.ghost,d=o?o.z-r.p.z:999,see=!!o&&!o.done&&d<230&&d>-14;
  if(!see){if(ghostBike)ghostBike.G.visible=false;R3.trailOff(8);return}
  if(!ghostBike){ghostBike=makeBike();ghostBike.ghostMat=R3.ghostMat();dress(ghostBike,0,'#22eaff','#22eaff');ghostBike.blob.visible=false;ghostBike.tag.material.map=R3.nameTag('Bóng','#22eaff',0);ghostBike.tag.material.needsUpdate=true}
  const b=ghostBike,style=r.daily?r.daily.bike:data.bike;if(b.style!==style)dress(b,style,'#22eaff','#22eaff');
  poseBike(b,o,8,dt,{ghost:true});b.bike.material=b.plain.material=b.ghostMat;if(b.rig)b.rig.mesh.material=b.ghostMat;
  // Mờ dần khi trùng chỗ với xe mình để không rối mắt
  const near=clamp((Math.hypot(d,(o.x-r.p.x)*2)-1)/7,.25,1);b.ghostMat.opacity=.7*near;b.under.material.uniforms.k.value*=near;b.cone.visible=false;b.mark.visible=b.crown.visible=false;
  b.tag.visible=d>3&&d<90;const w=clamp(.11*(d+7),1.1,5);b.tag.scale.set(w,w*.28,1);b.tag.position.y=2.15+w*.1
 }
 function carMesh(o){
  let m=cars3.get(o);if(m)return m;const k=o.kind==='police'?3:o.kind==='van'?2:o.id%4===1?1:0;
  const mat=(R3.carMats||(R3.carMats=['#d8dde8','#1b2f55','#6d1526','#c8a21a','#2a2f3a','#0f6b63','#e4e9f2'].map((c,i)=>R3.propMaterial(c,['#36f3ff','#ff3d9a','#ffd02e'][i%3]))))[o.kind==='police'?6:o.id%6];
  m=new T.Group();const b=new T.Mesh(carGeos[k]||(carGeos[k]=R3.carGeo(k)),mat);m.add(b);const s=new T.Mesh(R3.fx.blobGeo,R3.fx.blobMat);s.position.y=.026;s.scale.set(3.1,1,6.2);s.layers.set(1);s.renderOrder=2;m.add(s);m.scale.set(1.08,1.08,1.05);m.userData.k=k;R3.scene.add(m);cars3.set(o,m);return m
 }
 function clearCars(){for(const m of cars3.values())R3.scene.remove(m);cars3.clear()}
 R3.boot=()=>{
  if(R3.ready)return true;if(!R3.init())return false;
  R3.setupScene();R3.setupFx();R3.sparkCol=R3.col('#ffb84a');riderGeo=R3.riderGeo();
  if(R3.calm)R3.mProp.userData.power.value=.7;
  R3.ready=true;sizeGame();return true
 };
 R3.applyTier=()=>{R3.U.mirrorOn.value=R3.tier===2?1:0};
 function ensureStage(r){
  if(R3.stage?.level!==r.level||!R3.stage.full&&R3.packReady.has('world-'+r.level)){R3.buildWorld(r,r.level);R3.weather(R3.stage.th.weather)}
  if(R3.race!==r){R3.race=r;R3.buildHazards(r);R3.buildDecks(r);clearCars();for(let i=0;i<9;i++)R3.trailOff(i);R3.fx.sparks.length=0;cam.init=false;R3.restartMeter();for(const b of bikes3){b.G.visible=false;b.tagKey=''}}
 }
 // Vẽ một khung: gương mặt đường → cảnh chính → hậu kỳ.
 function draw(){
  const gl=R3.gl,c=R3.camera,F=R3.fx,h=world.height;R3.glowFlush();R3.trailFlush();gl.info.reset();
  F.glow.material.uniforms.h.value=h*1.1;F.dust.material.uniforms.h.value=h;F.dust.material.uniforms.cam.value.copy(c.position);F.rain.material.uniforms.cam.value.copy(c.position);
  c.updateMatrixWorld();
  if(R3.tier===2){
   const m=R3.mirror;m.fov=c.fov;m.aspect=c.aspect;m.near=.12;m.far=700;m.updateProjectionMatrix();
   const d=V(0,0,-1).applyQuaternion(c.quaternion),up=V(0,1,0).applyQuaternion(c.quaternion);
   m.position.set(c.position.x,-c.position.y,c.position.z);look.set(c.position.x+d.x,-(c.position.y+d.y),c.position.z+d.z);m.up.set(up.x,-up.y,up.z);m.lookAt(look);m.updateMatrixWorld();
   R3.U.mirrorM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
   F.glow.material.uniforms.h.value=R3.mirrorRT.height*1.1;R3.U.mirror.value=null;gl.setRenderTarget(R3.mirrorRT);gl.clear();const far=[];for(const v of R3.stage.kinds)if(v.big<4&&v.mesh.visible){v.mesh.visible=false;far.push(v.mesh)}gl.render(R3.scene,m);for(const g of far)g.visible=true;R3.U.mirror.value=R3.mirrorRT.texture;F.glow.material.uniforms.h.value=h*1.1
  }
  gl.setRenderTarget(R3.main);gl.clear();gl.render(R3.scene,c);R3.stats={calls:gl.info.render.calls,tris:gl.info.render.triangles};R3.post()
 }
 function flyers(z,dt){
  const F=R3.fx,S=R3.stage,on=[4,7].includes(S.level);F.fly.visible=on;if(!on)return;const m=new T.Matrix4(),e=new T.Euler(),Q=new T.Quaternion(),one=V(1.3,1.3,1.3);
  F.flyers.forEach((f,i)=>{f.o+=(f.v-(race&&!R3.lobby?race.p.v:0)*.0)*dt;let s=((f.o-z)%520+520)%520-60;S.path.at(z+s,f.x,f.y,q);m.compose(V(q.x,q.y,q.z),Q.setFromEuler(e.set(0,-q.h+(f.v<0?PI:0),0)),one);F.fly.setMatrixAt(i,m);R3.glowAt(q.x,q.y+.4,q.z,f.v>0?tail:white,.7,3.4)});F.fly.instanceMatrix.needsUpdate=true
 }
 function common(dt,z){
  R3.time+=dt;R3.uTime.value=R3.time%3600;R3.U.bolt.value=Math.max(0,R3.U.bolt.value-dt*4.2);
  const S=R3.stage;if(S.level===3&&!reduced&&Math.random()<dt*.16)R3.U.bolt.value=.5;
  R3.updateChunks(z);S.path.at(z+200,0,0,q);S.base.position.x=q.x;S.base.position.z=q.z;
  // Quầng sáng đèn đường gần nhất
for(let k=Math.max(0,Math.floor((z+60)/34)-1),n=0;n<(R3.tier===0?3:8)&&k<S.lamps.length;n++,k++){const [lz,lx,ly]=S.lamps[k];S.path.at(lz,lx,ly,q);R3.glowAt(q.x,q.y,q.z,S.lampC||(S.lampC=S.th.lamp==='lamp'?R3.col(S.th.a):R3.col('#ffd9a0')),.5*clamp(1.35-S.th.amb*.6,.3,1),3)}
 }
 // --- API ---
 window.view3d={
  ready:()=>R3.boot(),
  // Dựng cảnh và biên dịch shader khi còn ở phòng chờ, để vào đua là chạy ngay.
  warm(level){
   if(R3.warmed===level&&R3.stage?.level===level)return;R3.warmed=level;
   R3.loadStage(level).then(()=>{try{if(active||overlay.hidden||!R3.boot())return;const r=new Race(level,0,[0,0,0]);r.online=true;r.hazards=[];r.rivals=[];R3.race=null;const back=race;race=null;paint(r,1/60);race=back}catch(e){console.error(e)}})
  },
  race:R3
 };
 window.setupArt=()=>{if(!R3.boot())throw Error('WebGL2 không khả dụng');if(race)ensureStage(race)};
 window.impact=(side,bad=false)=>{
  if(!R3.ready||!race)return;if(!reduced)shake=bad?1:.35;if(bad)flash=.34;
  const kick=!bad&&race.p.kick;R3.stage.path.at(race.p.z+(bad?-.4:.1),race.p.x+side*(kick?1.25:1.2),(race.p.y||0)+(kick?1.42:1.62),p);R3.pop(p.x,p.y,p.z,kick||bad?1.35:1);const c=R3.col(bad?'#ff5a3a':'#ffe9a0');
  for(let j=0;j<(bad?34:20);j++)R3.spark(p.x,p.y,p.z,(Math.random()-.5)*9,(Math.random()-.2)*7,(Math.random()-.5)*8-(race.p.v||0)*.75,.2+Math.random()*.35,c,.16)
 };
 window.burst=(r,side)=>{
  if(!R3.ready||reduced)return;shake=.7;R3.stage.path.at(r.p.z,r.p.x+side*1.3,1.3,p);
  for(let i=0;i<46;i++){const a=i*2.4;R3.spark(p.x,p.y,p.z,cos(a)*(4+i%5*2),2+i%6*1.4,sin(a)*(4+i%5)-(r.p.v||0)*.7,.4+i%4*.12,i%2?R3.sparkCol:R3.col('#ff3d6a'),.17)}
 };
 const onlineColors=()=>RoadNet.colors;
 // Máy không có GPU: chỉ vẽ khi luồng chính còn rảnh, để lái và mạng luôn được ưu tiên.
 let owed=0,drawn=0,cost=0;const px=new Uint8Array(4);
 // finish() của WebGL trong Chrome chỉ flush; đọc một điểm ảnh mới chờ vẽ xong thật.
 const sync=()=>{const g=R3.gl.getContext();g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)};
 window.render=(r,dt)=>{
  if(!R3.boot())return;
  if(R3.soft&&R3.race===r&&dt>0){owed+=dt;const now=performance.now();if(now-drawn<Math.min(700,cost*4))return;dt=Math.min(.25,owed);owed=0;const t=now;paint(r,dt);sync();drawn=performance.now();cost=drawn-t;return}
  paint(r,dt)
 };
 const paint=(r,dt)=>{
  ensureStage(r);R3.lobby=false;R3.glowReset();
  const S=R3.stage,pl=r.p,z=pl.z,U=R3.U,F=R3.fx;common(dt,z);
  shake=Math.max(0,shake-dt*2.6);flash=Math.max(0,flash-dt);
  // Người chơi
  const kitC=r.kit?kits[r.kit][1]:'#22eaff',me=getBike(0),key=(r.online?'o'+pl.id:'s'+r.bike)+kitC;
  if(me.key!==key){me.key=key;r.online?dress(me,0,onlineColors()[pl.id],onlineColors()[pl.id]):dress(me,r.bike,paints[r.bike],kitC)}
  poseBike(me,pl,0,dt,{own:true});me.mark.visible=me.tag.visible=me.crown.visible=false;
  const target=r.target?.();let i=1;
  for(const o of r.rivals){
   const b=getBike(i),d=o.z-z,see=d<230&&(d>-1.7||d<-9&&d>-14);b.G.visible=see;if(!see){R3.trailOff(i);i++;continue}
   const k=(r.online?'o'+o.id:o.boss?'b'+r.level:'r'+o.id);
   if(b.key!==k){b.key=k;b.tagKey='';if(r.online)dress(b,0,onlineColors()[o.id],onlineColors()[o.id]);else if(o.boss)dress(b,2,leaders[r.level][3],leaders[r.level][3]);else dress(b,o.id%3===2?1:0,rivalPaint[o.id%6],['#ff3d9a','#ffd02e','#7dff8a'][o.id%3])}
   poseBike(b,o,i,dt);
   const wind=o.wind>0,aim=target===o,sz=clamp(.055*Math.max(9,abs(d)+6),.62,2.4);b.mark.visible=!o.fall&&(wind||aim&&!touchMode);b.mark.material=wind?F.icons.wind:F.icons.hit;b.mark.scale.setScalar(sz*(wind?1.12+.16*sin(R3.time*24):1));b.mark.position.set(0,2.05+sz*.5,0);
   const tk=r.online?o.name+Math.ceil(o.life/5):o.boss?'L'+o.life:'';
   if(tk&&b.tagKey!==tk){b.tagKey=tk;b.tag.material.map?.dispose();b.tag.material.map=r.online?R3.nameTag(o.name,onlineColors()[o.id],o.life):R3.lifeTag(Math.ceil(o.life),([4,9].includes(r.level)?4:3)+(r.rule?.boss?.life||0),leaders[r.level][3]);b.tag.material.needsUpdate=true}
   b.tag.visible=!!tk&&d<80&&!o.fall;if(b.tag.visible){const w=r.online?clamp(.17*(abs(d)+7),1.5,6):sz*1.3;b.tag.scale.set(w,w*(r.online?.28:.25),1);b.tag.position.y=2.1+(b.mark.visible?sz*1.05:0)+w*.1}
   b.crown.visible=!!o.boss&&!r.online&&!o.fall;if(b.crown.visible){b.crown.scale.setScalar(sz*.8);b.crown.position.y=2.1+(b.mark.visible?sz*1.05:0)+sz*.72}
   i++
  }
  for(;i<bikes3.length;i++){bikes3[i].G.visible=false;R3.trailOff(i)}
  if(!r.online)drawGhost(r,dt);else if(ghostBike)ghostBike.G.visible=false;
  // Ô tô
  let w=0;const live=new Set();
  for(const o of r.cars){
   const d=o.z-z;if(d<-14||d>250)continue;live.add(o);const m=carMesh(o);S.path.at(o.z,o.x,0,p);m.position.set(p.x,0,p.z);m.rotation.y=-p.h+(o.front?PI:0);
   const c=cos(p.h),n=sin(p.h);
   if(o.front)for(const s of [-.68,.68])R3.glowAt(p.x-n*2.45+c*s,.8,p.z+c*2.45+n*s,white,.42,1.7);else for(const s of [-.72,.72])R3.glowAt(p.x-n*2.4+c*s,m.userData.k===2?1:.88,p.z+c*2.4+n*s,tail,.7,1.35);
   if(o.kind==='police'){const k=Math.floor(R3.time*7)%2;R3.glowAt(p.x+c*(k?-.4:.4),1.75,p.z+n*(k?-.4:.4),k?tail:blue,2.4,3.4)}
   if(w<4&&abs(o.x-pl.x)<1.43&&d>1&&d<(pl.v-o.v)*1.35&&!pl.fall){const e=F.warns[w++];e.visible=true;e.position.set(p.x,(m.userData.k===2?3.2:2.2)+.02*d,p.z);e.scale.setScalar(clamp(d*.035,.7,2.6))}
  }
  for(;w<4;w++)F.warns[w].visible=false;for(const [o,m] of cars3)if(!live.has(o)){if(o.z<z-60){R3.scene.remove(m);cars3.delete(o)}else m.visible=false}else m.visible=true;
  // Đuổi bắt: đèn xanh đỏ hắt từ phía sau
  if(r.event?.type==='chase'){const k=Math.floor(R3.time*6)%2;S.path.at(z-3.2,pl.x+(k?-2.6:2.6),1,p);R3.glowAt(p.x,p.y,p.z,k?tail:blue,1.4,7)}
  if(r.event?.type==='narrow')for(let a=Math.ceil((z-4)/7)*7;a<z+130;a+=7){const k=clamp((r.event.age-1.2+(a-z)/Math.max(18,pl.v))*1.25,0,1);for(const s of [-1,1]){S.path.at(a,s*(5.3-k*1.52),.5,p);R3.glowAt(p.x,p.y,p.z,R3.sparkCol,1.7,1.3);R3.glowAt(p.x,.12,p.z,R3.sparkCol,.6,1.9)}}
  R3.hazardView(r,dt);R3.deckView(r,dt);
  if(!pl.fall&&(abs(pl.x)>5.1||pl.grip<.9)&&pl.v>15&&!reduced){S.path.at(z-1,pl.x,.15,p);const c=pl.grip<.5?R3.col('#8fe6ff'):R3.col('#ffa860');for(let k=0;k<2;k++)R3.spark(p.x+(Math.random()-.5)*.6,.1,p.z,(Math.random()-.5)*4,1.5+Math.random()*2.6,-pl.v*.4,.4,c.multiplyScalar(.5),.35,6)}
  flyers(z,dt);R3.sparkStep(dt);R3.popStep(dt);
  // Camera đuổi
  const C=R3.camera,zoom=reduced?0:r.zoom,port=R3.portrait;cam.x=cam.init?mix(cam.x,pl.x,1-Math.exp(-dt*7)):pl.x;cam.roll=cam.init?mix(cam.roll,pl.lean||0,1-Math.exp(-dt*5)):0;cam.init=true;
  C.aspect=R3.W/R3.H;C.fov=(port?(R3.calm?66:72):C.aspect<1.5?62:56)+zoom*(R3.calm?15:20)+clamp(pl.v/60,0,1)*(R3.calm?2:4);
  const surge=cam.surge=mix(cam.surge||0,zoom,1-Math.exp(-dt*2.2)),back=(port?6.9:5.7)+(zoom-surge)*2.2-zoom*.9,hgt=(port?3.35:2.45)-zoom*(port?.75:.6);
  // Trên đường tắt máy quay bám theo cầu, chuyển qua lại mượt ở hai đầu
  const dk=pl.deckView=r.deck||(cam.deck>.01?pl.deckView:null);cam.deck=mix(cam.init2===r?cam.deck||0:0,r.deck?1:0,1-Math.exp(-dt*3.2));cam.init2=r;
  let ax=cam.x*(port?.86:.78),ay=hgt,bx=cam.x*(port?.62:.45),by=port?.55:1.05;
  if(dk&&cam.deck>.01){const k=cam.deck,A=deckAt(dk,clamp(z-back,dk.z0,dk.z1),{}),B=deckAt(dk,clamp(z+15,dk.z0,dk.z1),{}),off=pl.off||0;ax=mix(ax,A.x+off*.7,k);ay=mix(ay,hgt+A.y,k);bx=mix(bx,B.x+off*.4,k);by=mix(by,(port?.55:1.05)+B.y,k)}
  S.path.at(z-back,ax,ay,p);S.path.at(z+15,bx,by,q);
  const sh=R3.calm?0:shake*shake*.22;C.position.set(p.x+(Math.random()-.5)*sh,p.y+(Math.random()-.5)*sh,p.z+(Math.random()-.5)*sh);C.up.set(0,1,0);C.lookAt(q.x,q.y,q.z);if(!reduced)C.rotateZ(-cam.roll*(R3.calm?.012:.055));C.updateProjectionMatrix();
  R3.gustView(dt,zoom,pl.v);
  F.rain.material.uniforms.vel.value.set(sin(p.h)*pl.v,0,-cos(p.h)*pl.v);
  U.rider.value.set(pl.x,z+1.2,pl.fall||r.deck?.2:1,clamp((pl.vx||0)*.05,-.3,.3));
  const u=R3.mFinal.uniforms;u.hurt.value=reduced||R3.calm?flash*.9:flash*2.6;u.boost.value=R3.tier===0||R3.calm?0:zoom;u.ab.value=.0012+zoom*.004;u.dim.value=1;
  draw()
 };

 // --- Sảnh và gara: cùng một thành phố, camera xoay quanh xe ---
 let raf=0,last=0,stageRace,orbit=0,shown='';
 R3.showFrame=(dt,garage)=>{
  if(!R3.boot())return false;
  if(!stageRace){stageRace=new Race(4,0,[0,0,0]);stageRace.hazards=[]}
  ensureStage(stageRace);R3.lobby=true;R3.glowReset();const z=150,S=R3.stage,F=R3.fx;common(dt,z);orbit+=dt;
  const id=garage?garageBike:data.bike,neon=data.kit?kits[data.kit][1]:'#22eaff',b=getBike(0),key='L'+id+neon;
  if(b.key!==key){b.key=key;dress(b,id,paints[id],neon)}for(let i=1;i<bikes3.length;i++)bikes3[i].G.visible=false;
  b.mark.visible=b.tag.visible=b.crown.visible=false;const pose={z,x:0,v:0,vx:0,lean:garage?0:.10,hit:0,side:1,hurt:0,safe:0,fall:0};poseBike(b,pose,0,dt,{own:true});b.rider.visible=!garage;
  R3.hazardView({p:{z},strikes:[]},dt);flyers(z,dt);R3.sparkStep(dt);for(const w of F.warns)w.visible=false;
  const C=R3.camera,port=R3.portrait;C.aspect=R3.W/R3.H;
  // Góc máy chậm: trước chếch trái ↔ trước chếch phải
  const a=garage?.9+orbit*.28:(port?.42:.62)+(reduced?0:sin(orbit*.16)*.34),rad=garage?3.9:port?5.4:4.5,hgt=garage?1.5:port?1.25:.95;
  C.fov=garage?(port?2*Math.atan(Math.tan(.46)/C.aspect)*180/PI:44):port?56:40;S.path.at(z,0,0,p);const dx=sin(a),dz=-cos(a);C.position.set(p.x+dx*rad,hgt,p.z+dz*rad);C.up.set(0,1,0);
  const shift=garage?0:port?0:-1.05,rx=-dz,rz=dx;C.lookAt(p.x+rx*shift*-1,garage?.78:port?.92:1.15,p.z+rz*shift*-1);C.updateProjectionMatrix();
  R3.U.rider.value.set(0,z+1.2,.9,0);const u=R3.mFinal.uniforms;u.hurt.value=0;u.boost.value=0;u.ab.value=.0018;u.dim.value=1;flash=0;
  draw();b.rider.visible=true;return true
 };
 function tick(now){
  raf=requestAnimationFrame(tick);
  const garage=view==='garage'&&!!$('#bike3d'),menu=!lobby.hidden&&overlay.hidden;
  if(document.hidden||!(garage||menu)||active&&!raceScreen.hidden){last=now;return}
  const gap=R3.soft?180:30;if(now-last<gap)return;const dt=Math.min(.1,(now-last)/1000);last=now;
  if(!R3.showFrame(dt,garage))return;if(!shown){shown='1';document.body.classList.add('live');if(R3.soft)toast('Trình duyệt đang tắt tăng tốc đồ họa nên hình sẽ mờ và giật. Bật lại trong cài đặt trình duyệt.')}
  if(garage){const c=$('#bike3d'),g=c.getContext('2d'),k=Math.max(c.width/world.width,c.height/world.height),w=c.width/k,h=c.height/k;g.drawImage(world,(world.width-w)/2,(world.height-h)*.5,w,h,0,0,c.width,c.height)}
 }
 R3.startLobby=()=>{if(!raf)preload.then(()=>R3.loadStage(4)).then(()=>{if(!raf)raf=requestAnimationFrame(tick)})}
}
