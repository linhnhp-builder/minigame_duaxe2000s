// Góc nhìn Cầm lái: buồng lái gắn vào mắt người lái, màn hình cong vẽ số thật, gương hologram chiếu cảnh thật phía sau.
{
 const T=THREE,p={},V=R3.V,CY='#22eaff',RD='#ff2a4d',MINT='#4dffb8';
 const font=(s,i)=>(i?'italic ':'')+'700 '+s+'px Neon';
 const cut=(g,x,y,w,h,k)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h-k);g.lineTo(x+w-k,y+h);g.lineTo(x,y+h);g.closePath()};
 const flat=(map,o={})=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,fog:false,toneMapped:false,...o});
 const bright=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.rgb*=1.25+1.1*dot(gl_FragColor.rgb,vec3(.33));')};return m};
 const texture=(w,h)=>{const [c,g]=R3.canvas(w,h),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return {c,g,t,w,h}};
 let K=null,tick=0,lastDraw=0,key='';
 const inside=r=>!r.online&&data.view!=='rear'&&!!R3.models.cockpit;
 R3.inCockpit=inside;R3.cockpitOff=()=>{if(K)K.root.visible=false};
 function build(){
  const C=R3.models.cockpit,pm=R3.propMaterial('#ff2038','#22eaff');K={root:new T.Group(),bar:new T.Group(),strike:new T.Group(),turn:0,down:0,roll:0,fall:0,y:0,yaw:0};
  const add=(g,m,to=K.root)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;to.add(o);return o};K.pm=pm;
  add(C.hull,pm);add(C.dash,pm);for(const k of ['barL','barR','handL','handR'])K[k]=add(C[k],pm,K.bar);K.root.add(K.bar,K.strike);K.fist=add(C.fist,pm,K.strike);K.boot=add(C.boot,pm,K.strike);
  // Kính chắn gió
  const n=16,rows=[],idx=[];for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,k=j/5,w=.285-.085*k*k;rows.push(u*w,-.455+.07*(1-u*u)*(1-k)+.285*k-.055*u*u*k,-.93+.07*k-(1-u*u)*.24*(1-.30*k))}
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(rows,3));g.setIndex(idx);g.computeVertexNormals();
  K.glass=add(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.5);gl_FragColor=vec4(mix(vec3(.01,.02,.03),vec3(.5,.9,1.),f*.5),.14+.3*f);}'}));K.glass.renderOrder=12;
  const at=(j,i)=>{const o=(j*(n+1)+i)*3;return [rows[o],rows[o+1],rows[o+2]]},M=new R3.Mesher(),top=[];for(let i=0;i<=n;i++)top.push(at(5,i));M.tube(top,top.map(()=>.0022),{c:CY,r:.5,g:1.5},6);for(const e of [0,n]){const a=[];for(let j=0;j<=5;j++)a.push(at(j,e));M.tube(a,a.map(()=>.005),{c:'#5b6472',r:.3,m:.8},6)}K.rim=add(M.build(),pm);
  // Màn hình cong
  const N=24,P=[],uv=[],ii=[];for(let i=0;i<=N;i++){const a=-1+2*i/N;for(const [y,v] of [[-.434,0],[-.322,1]]){P.push(Math.sin(a)*.302,y,-.656-Math.cos(a)*.162);uv.push(i/N,v)}}for(let i=0;i<N;i++){const a=i*2;ii.push(a,a+2,a+3,a,a+3,a+1)}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(P,3));sg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));sg.setIndex(ii);K.scr=texture(1024,200);add(sg,bright(new T.MeshBasicMaterial({map:K.scr.t,fog:false,toneMapped:false})));
  // Gương: một lần vẽ cảnh sau lưng, chia đôi cho hai bên
  K.rt=new T.WebGLRenderTarget(512,160,{type:T.HalfFloatType,depthBuffer:true});K.cam=new T.PerspectiveCamera(34,3.2,.3,420);K.cam.layers.enable(1);K.mir=[];
  const edge=(title,c,warn)=>{const t=texture(320,180),k=t.g;k.strokeStyle=c;k.lineWidth=warn?9:4;if(warn){cut(k,5,5,310,170,24);k.fillStyle='#ff2a4d40';k.fill()}cut(k,5,5,310,170,24);k.stroke();k.fillStyle='#06070db0';k.fillRect(10,140,warn?230:150,30);k.font=font(24);k.fillStyle=warn?'#ffb3bf':'#eaf4fb';k.fillText(warn?'SẮP RA ĐÒN':title,18,164);t.t.needsUpdate=true;return t.t};
  for(const s of [-1,1]){
   const pts=[[-.5,-.5],[.42,-.5],[.5,-.36],[.5,.5],[-.5,.5]],q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(a=>[...a,0]),3));q.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(([x,y])=>[s<0?1-(x+.5)*.5:.5-(x+.5)*.5,y+.5]),2));q.setIndex([0,1,2,0,2,3,0,3,4]);
   const G=new T.Group(),a=add(q,flat(K.rt.texture,{transparent:false}),G),b=add(new T.PlaneGeometry(1,1),bright(flat(null)),G);a.renderOrder=29;b.renderOrder=30;K.root.add(G);K.mir.push({s,G,b,ok:edge(s<0?'SAU TRÁI':'SAU PHẢI',CY),bad:edge('',RD,true)})
  }
  // Bảng nhận vân tay lúc nổ máy
  const t=K.boott=texture(720,420);K.start=add(new T.PlaneGeometry(.50,.292),bright(flat(t.t)));K.start.position.set(0,.10,-1);K.start.renderOrder=31;K.start.visible=false;
  R3.scene.add(K.root)
 }
 function startPanel(k){
  const {g,t,w,h}=K.boott;g.clearRect(0,0,w,h);cut(g,6,6,w-12,h-12,44);g.fillStyle='#06111bd8';g.fill();g.strokeStyle=CY;g.lineWidth=5;g.stroke();
  g.save();g.beginPath();g.rect(0,0,330,h);g.clip();g.translate(175,215);for(let i=0;i<7;i++){const r=20+i*17,y=-r+2*r*k;g.beginPath();g.ellipse(0,0,r*.8,r,0,-Math.PI*(1.06-.03*i)+(i%2)*.35,Math.PI*(.2+.05*(i%3)));g.strokeStyle=k>.14*i?'#ffe81f':'#4b5a2c';g.lineWidth=7;g.stroke()}const y=-130+260*k;g.strokeStyle=CY;g.lineWidth=5;g.beginPath();g.moveTo(-135,y);g.lineTo(135,y);g.stroke();g.restore();
  g.fillStyle='#eaf4fb';g.font=font(42,1);g.fillText(k<1?'NHẬN VÂN TAY':'MỞ KHÓA',345,92);g.font=font(28);[['LÕI GIÓ','SẴN SÀNG'],['GIÁP','100%'],['NITRO','ĐẦY'],['KÍNH SỐ','BẬT']].forEach(([a,b],i)=>{g.fillStyle='#a9bccb';g.textAlign='left';g.fillText(a,345,165+i*54);if(k>.2+.2*i){g.fillStyle=MINT;g.textAlign='right';g.fillText(b,680,165+i*54)}});g.textAlign='left';t.needsUpdate=true
 }
 function screen(r){
  const pl=r.p,now=R3.time;if(now-lastDraw<.07)return;const v=Math.round(pl.v*3.6),n=pl.energy/r.spec.cap,a=pl.life/100,left=Math.max(0,Math.ceil((r.stage.len-pl.z)/10)*10),mode=pl.boost?'d':a<.35?'b':'',k=[v,Math.round(n*14),Math.round(a*50),left,mode,r.rank,!!r.deck,pl.gear,Math.round((pl.rpm||0)*24)].join();if(k===key)return;key=k;lastDraw=now;
  const {g,t,w,h}=K.scr;g.fillStyle=mode==='d'?'#04202a':mode==='b'?'#220408':'#05080f';g.fillRect(0,0,w,h);g.textAlign='center';g.fillStyle=mode==='d'?CY:'#eaf4fb';g.font=font(130,1);g.fillText(v,w/2-6,132);g.font=font(24);g.fillStyle='#a9bccb';g.fillText('KM/H',w/2,166);
  const seg=(x,f,c,d)=>{for(let i=0;i<14;i++){g.fillStyle=i/14<f?c:'#2b3a4e';const X=x+d*i*18;g.beginPath();g.moveTo(X,62);g.lineTo(X+d*13,62);g.lineTo(X+d*20,104);g.lineTo(X+d*7,104);g.fill()}};
  seg(w/2-166,n,CY,-1);seg(w/2+166,a,a<.35?RD:MINT,1);g.font=font(25);g.textAlign='right';g.fillStyle=CY;g.fillText('NITRO',w/2-164,46);g.fillStyle='#a9bccb';g.fillText('HẠNG '+r.rank+'/8',w/2-164,142);g.textAlign='left';g.fillStyle=a<.35?'#ff6a80':MINT;g.fillText('GIÁP '+Math.ceil(pl.life)+'%',w/2+164,46);g.fillStyle='#a9bccb';g.fillText('CÒN '+left.toLocaleString('vi-VN')+' M',w/2+164,142);
  // Vòng tua chạy dọc mép trên, số đang gài ở hai bên con số tốc độ
  const rp=clamp(pl.rpm||0,0,1.05);for(let i=0;i<40;i++){const k=(i+1)/40;g.fillStyle=k<=rp/1.05?(k>.86?RD:k>.66?'#ffe81f':CY):'#1a2433';g.fillRect(12+i*25,4,20,k>.86?17:12)}
  g.textAlign='center';g.fillStyle='#ffe81f';g.font=font(54,1);g.fillText(pl.gear||1,w/2+133,182);g.font=font(19);g.fillStyle='#a9bccb';g.fillText('SỐ',w/2+133,134);
  const note=r.deck?'ĐƯỜNG TẮT':pl.boost?'ĐANG PHÓNG':a<.35?'GIÁP YẾU':'';if(note){g.textAlign='center';g.font=font(25);g.fillStyle=a<.35&&!r.deck?'#ff6a80':'#ffe81f';g.fillText(note,w/2,194)}g.textAlign='left';t.needsUpdate=true
 }
 // Gọi sau khi máy quay đuổi đã đặt xong. Trả về true nếu đang ở góc nhìn buồng lái.
 R3.cockpitView=(r,dt,own)=>{
  const on=inside(r);raceScreen.classList.toggle('cockpit',on);if(!on){if(K)K.root.visible=false;return false}
  if(!K)build();const C=R3.camera,S=R3.stage,pl=r.p,port=R3.portrait,soft=k=>1-Math.exp(-dt*k),L=K;L.root.visible=true;own.G.visible=false;
  const neon=r.kit?kits[r.kit][1]:CY;L.pm.userData.neon.value.set(neon);L.pm.userData.tint.value.set(['#ff2038','#1f7dff','#ffb01a'][r.bike]);
  const lean=clamp(pl.lean||0,-1,1),fall=pl.fall>0?Math.min(1,pl.fall*2.4):0;
  L.turn=mix(L.turn,lean*.18,soft(11));L.roll=mix(L.roll,reduced?0:lean*(R3.calm?.085:.11),soft(7));L.down=mix(L.down,pl.boost?1:0,soft(6));L.fall=mix(L.fall,fall,soft(8));
  // Mắt đặt tại chỗ người lái; trên cầu đường tắt thì nhìn dọc theo cầu
  const y=pl.y||0;S.path.at(pl.z,pl.x,0,p);const h=p.h;let yaw=0,tilt=0;
  if(r.deck){const a=deckAt(r.deck,clamp(pl.z+12,r.deck.z0,r.deck.z1),{}),b=deckAt(r.deck,pl.z,{});yaw=-Math.atan2(a.x-b.x,12);tilt=Math.atan2(a.y-b.y,12)}
  L.yaw=mix(L.yaw,yaw,soft(7));L.y=mix(L.y,tilt,soft(7));
  C.position.set(p.x,y+1.50-.10*L.down-.55*L.fall,p.z);
  const pitch=(port?-.10:-.145)+.035*L.down+L.y*.8+(reduced?0:(pl.jolt||0)*.022),roll=-L.roll-(pl.side||1)*.42*L.fall;
  C.up.set(0,1,0);C.rotation.set(pitch,-h+L.yaw,roll,'YXZ');C.fov=(port?84:C.aspect<1.5?72:66)+(reduced?0:r.zoom)*16+(reduced?0:clamp((pl.v-20)/30,0,1)*4+(pl.jolt||0)*3.5);C.near=.05;C.updateProjectionMatrix();
  L.root.position.copy(C.position);L.root.rotation.set(pitch+.135,-h+L.yaw,-L.roll*.5-(pl.side||1)*.42*L.fall,'YXZ');L.root.position.y+=.035-(reduced?0:(pl.jolt||0)*.018);// Góc nhìn mở rộng khi tăng tốc, nhưng buồng lái giữ nguyên cỡ để số vẫn đọc được
  const z=1+(Math.tan(C.fov*PI/360)/Math.tan((port?80:60)*PI/360)-1)*.8;L.root.scale.set((port?.80:1)*z,z,1);
  const P=V(0,-.40,-.72),q=new T.Quaternion().setFromEuler(new T.Euler(-.10*L.down,-L.turn*.9,-L.turn,'YXZ'));L.bar.quaternion.copy(q);L.bar.position.copy(P).sub(P.clone().applyQuaternion(q));L.bar.position.y-=.025*L.down;L.bar.position.z-=.05*L.down;L.glass.position.y=L.rim.position.y=-.075*L.down;
  // Đấm, đạp: lấy đà rồi bung ra, thu về đúng nhịp của luật chơi
  const M=pl.kick?moves.kick:moves.punch,s=pl.side<0?-1:1;let k=0;if(pl.wind>0)k=.25*(1-pl.wind/M.wind);else if(pl.hit>0){const a=1-pl.hit/M.back;k=a<.16?.25+.75*a/.16:1-((a-.16)/.84)**1.6}
  const act=k>0&&!pl.fall;L.fist.visible=act&&!pl.kick;L.boot.visible=act&&pl.kick;L.handL.visible=!(L.fist.visible&&s<0);L.handR.visible=!(L.fist.visible&&s>0);
  if(L.fist.visible){L.strike.position.set(s*(port?.27+.06*k:.33+.20*k),-.34+.27*k,-.50-.38*k);L.strike.rotation.set(.50-.16*k,-s*(.02+.16*k),-s*.25,'YXZ');L.strike.scale.set(.85,.85,1.2)}
  if(L.boot.visible){L.strike.position.set(s*(port?.25+.13*k:.34+.46*k),-.62+.30*k,-.55-.42*k);L.strike.rotation.set(.34-.10*k,-s*(port?.10+.16*k:.35+.38*k),s*.2,'YXZ');L.strike.scale.setScalar(1)}
  // Gương
  const [mx,my,mw]=port?[.205,.02,.17]:[.50,-.02,.215];for(const m of L.mir){const d=r.rivals.some(o=>o.wind>0&&!o.fall&&Math.abs(o.z-pl.z)<5&&Math.sign(o.x-pl.x||1)===m.s);m.G.position.set(m.s*mx,my,-.94);m.G.rotation.y=-m.s*(port?.2:.42);m.G.scale.set(mw,mw*.5625,1);const t=d?m.bad:m.ok;if(m.b.material.map!==t){m.b.material.map=t;m.b.material.needsUpdate=true}}
  const wait=view==='countdown'||leftTime>0;L.start.visible=wait&&leftTime>.25;if(L.start.visible){const a=clamp((2.7-leftTime)/1.5,0,1);startPanel(a);const o=clamp((leftTime-.25)/.3,0,1);L.start.position.y=port?.24:.10;L.start.scale.set(port?1.02:1,o,1)}
  const open=wait?clamp((2.3-leftTime)/.6,0,1):1;for(const m of L.mir){m.G.scale.x*=.02+.98*open;m.G.visible=open>.02}
  screen(r);return true
 };
 // Vẽ cảnh sau lưng vào gương. Máy yếu thì cập nhật thưa hơn.
 R3.cockpitMirror=r=>{
  if(!K?.root.visible)return;if(tick++%[6,3,2][R3.tier])return;
  const gl=R3.gl,c=K.cam,S=R3.stage,pl=r.p,F=R3.fx;S.path.at(pl.z-.6,pl.x,0,p);c.position.set(p.x,(pl.y||0)+1.75,p.z);c.rotation.set(-.07,-p.h+PI,0,'YXZ');c.updateMatrixWorld();
  const mo=R3.U.mirrorOn.value,gh=F.glow.material.uniforms.h,old=gh.value;K.root.visible=false;R3.U.mirrorOn.value=0;gh.value=180;
  const far=[];for(const v of S.fars)if(v.visible){v.visible=false;far.push(v)}
  gl.setRenderTarget(K.rt);gl.clear();gl.render(R3.scene,c);gl.setRenderTarget(null);
  for(const v of far)v.visible=true;gh.value=old;R3.U.mirrorOn.value=mo;K.root.visible=true
 };
}
