// Hiệu ứng động: quầng sáng, vệt đèn, tia lửa, thời tiết, bẫy trên đường, biểu tượng trên đầu đối thủ.
{
 const T=THREE,{V}=R3,p={},q={};
 const GLOW=420,TRAIL=26,RIDERS=9;
 R3.setupFx=()=>{
  if(R3.fx)return;const F=R3.fx={},s=R3.scene;
  // Quầng sáng: một Points duy nhất cho mọi đèn trong khung hình.
  const g=new T.BufferGeometry();F.gp=new Float32Array(GLOW*3);F.gc=new Float32Array(GLOW*4);
  g.setAttribute('position',new T.BufferAttribute(F.gp,3).setUsage(T.DynamicDrawUsage));g.setAttribute('gc',new T.BufferAttribute(F.gc,4).setUsage(T.DynamicDrawUsage));
  F.glow=new T.Points(g,new T.ShaderMaterial({uniforms:{h:{value:800},fogD:R3.U.fogD},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'attribute vec4 gc;uniform float h,fogD;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(gc.w*h/max(.2,-m.z),h*.5);c=gc.rgb*exp(-fogD*fogD*m.z*m.z*.5)*smoothstep(1.2,5.2,-m.z);}',
   fragmentShader:'varying vec3 c;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float a=pow(max(0.,1.-r),3.);a+=.35*pow(max(0.,1.-abs(d.y)*22.),2.)*pow(max(0.,1.-abs(d.x)*2.),2.);gl_FragColor=vec4(c*a,1.);}'}));
  F.glow.frustumCulled=false;F.glow.renderOrder=5;s.add(F.glow);
  // Vệt đèn hậu
  const tg=new T.BufferGeometry();F.tp=new Float32Array(RIDERS*TRAIL*2*3);F.tc=new Float32Array(RIDERS*TRAIL*2*3);const ti=[];
  for(let r=0;r<RIDERS;r++)for(let i=0;i<TRAIL-1;i++){const a=(r*TRAIL+i)*2;ti.push(a,a+1,a+2,a+1,a+3,a+2)}
  tg.setAttribute('position',new T.BufferAttribute(F.tp,3).setUsage(T.DynamicDrawUsage));tg.setAttribute('color',new T.BufferAttribute(F.tc,3).setUsage(T.DynamicDrawUsage));tg.setIndex(ti);
  F.trail=new T.Mesh(tg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));F.trail.frustumCulled=false;F.trail.renderOrder=4;s.add(F.trail);F.hist=Array.from({length:RIDERS},()=>[]);
  // Bóng tiếp xúc và gầm đèn
  F.blobMat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',uniforms:{},fragmentShader:'varying vec2 v;void main(){float a=pow(max(0.,1.-length(v*2.)),1.1);gl_FragColor=vec4(0.,0.,.01,min(.92,a*1.7));}'});
  F.blobGeo=new T.PlaneGeometry(1,1);F.blobGeo.rotateX(-PI/2);
  F.under=(c)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:R3.col(c)},k:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;uniform float k;void main(){float a=pow(max(0.,1.-length(v*2.)),2.);gl_FragColor=vec4(c*a*k,1.);}'});
  // Màn gió: vỏ parabol trước mũi xe, vệt gió chạy ngược về sau
  {const pts=[];for(let i=0;i<=12;i++){const k=i/12;pts.push(new T.Vector2(.10+1.28*Math.sqrt(k),k))}F.coneGeo=new T.LatheGeometry(pts,28,.35,PI*2-.7);F.coneGeo.rotateX(PI/2);F.coneGeo.scale(1,1.08,3.5);F.coneGeo.rotateZ(PI);F.coneGeo.translate(0,.82,-2.05)}
  F.coneMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:R3.uTime,k:{value:0},c:{value:R3.col('#fff')}},vertexShader:'varying vec2 v;varying float f;void main(){v=uv;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=1.-abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
   fragmentShader:R3.glsl+'varying vec2 v;varying float f;uniform float time,k;uniform vec3 c;void main(){float a=v.x*120.;float s=vn(vec2(a,v.y*2.1-time*11.)),q=vn(vec2(a*2.1+9.,v.y*3.-time*19.));float l=smoothstep(.62,.90,s*.62+q*.5);float e=smoothstep(0.,.10,v.y)*smoothstep(1.,.35,v.y);float o=(l*.8+pow(f,3.)*.16)*e*k;gl_FragColor=vec4(c*(1.+l*.6),o*.5);}'});
  // Vệt gió hai bên màn hình khi phóng. Chừa giữa đường để vẫn đọc được lối chạy.
  {const n=R3.tier===0?70:130,a=new Float32Array(n*12),w=new Float32Array(n*8),ii=[],R=R3.rand(31);for(let i=0;i<n;i++){const t=R()*PI*2,r=2.3+R()*4.2,z=R(),s=.5+R();for(let k=0;k<4;k++){a.set([cos(t)*r*1.35,sin(t)*r*.9+.5,z],(i*4+k)*3);w[(i*4+k)*2]=k;w[(i*4+k)*2+1]=s}ii.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)}
   const wg=new T.BufferGeometry();wg.setAttribute('position',new T.BufferAttribute(a,3));wg.setAttribute('w',new T.BufferAttribute(w,2));wg.setIndex(ii);
   F.gust=new T.Mesh(wg,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,uniforms:{run:{value:0},k:{value:0}},vertexShader:'attribute vec2 w;uniform float run,k;varying float a,x;void main(){float z=-fract(position.z-run*w.y)*46.;float end=mod(w.x,2.),row=floor(w.x/2.);vec3 q=vec3(position.xy,-46.-z+row*(3.+7.*w.y));float wd=.012+.016*w.y;q.xy+=normalize(vec2(-position.y,position.x))*(end-.5)*wd*2.;a=k*smoothstep(-46.,-22.,q.z)*smoothstep(0.,-4.,q.z)*(row<.5?1.:.0);x=end;gl_Position=projectionMatrix*vec4(q,1.);}',fragmentShader:'varying float a,x;void main(){gl_FragColor=vec4(1.,1.,1.,a*.5);}'}));F.gust.frustumCulled=false;F.gust.renderOrder=7;F.gust.layers.set(1);F.gust.visible=false;s.add(F.gust)}
  F.pops=[];
  // Hạt: tia lửa, khói, mảnh
  F.sparks=[];
  // Mưa: vạch dài; thời tiết khác: hạt trôi. Bọc quanh camera trong shader.
  const n=R3.tier===0?220:R3.tier===1?520:950,rp=new Float32Array(n*6),re=new Float32Array(n*2),R=R3.rand(9);
  for(let i=0;i<n;i++){const a=[R()*36,R()*18,R()*44];rp.set([...a,...a],i*6);re[i*2+1]=1}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));rg.setAttribute('e',new T.BufferAttribute(re,1));
  const wrap='vec3 b=vec3(36.,18.,44.);vec3 w=mod(p-cam+b*.5,b)-b*.5+cam;';
  F.rain=new T.LineSegments(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:R3.uTime,cam:{value:V(0,0,0)},vel:{value:V(0,0,0)},c:{value:R3.col('#9fc4ff')},op:{value:R3.calm?.45:1}},
   vertexShader:`attribute float e;uniform float time;uniform vec3 cam,vel;varying float a;void main(){vec3 p=position+vec3(1.4,-24.,0.)*time;${wrap}w+=e*(vec3(.05,-.85,0.)-vel*.016);vec4 m=viewMatrix*vec4(w,1.);a=(1.-e)*.9*smoothstep(26.,4.,-m.z);gl_Position=projectionMatrix*m;}`,
   fragmentShader:'uniform vec3 c;uniform float op;varying float a;void main(){gl_FragColor=vec4(c*a*.34*op,1.);}'}));F.rain.frustumCulled=false;F.rain.layers.set(1);s.add(F.rain);
  const dg=new T.BufferGeometry(),dp=new Float32Array(n*3),ds=new Float32Array(n);for(let i=0;i<n;i++){dp.set([R()*36,R()*18,R()*44],i*3);ds[i]=R()}dg.setAttribute('position',new T.BufferAttribute(dp,3));dg.setAttribute('s',new T.BufferAttribute(ds,1));
  F.dust=new T.Points(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:R3.uTime,cam:{value:V(0,0,0)},c:{value:R3.col('#fff')},fall:{value:V(0,-1,0)},size:{value:.1},h:{value:800},pet:{value:0},op:{value:1}},
   vertexShader:`attribute float s;uniform float time,size,h;uniform vec3 cam,fall;varying float a,k;void main(){vec3 p=position+fall*time*(.6+s*.8)+vec3(sin(time*1.3+s*40.),cos(time+s*20.)*.4,cos(time*.9+s*30.))*.6;${wrap}vec4 m=viewMatrix*vec4(w,1.);k=s;a=smoothstep(24.,8.,-m.z)*smoothstep(.6,2.5,-m.z);gl_PointSize=size*(.5+s)*h/max(.5,-m.z);gl_Position=projectionMatrix*m;}`,
   fragmentShader:'uniform vec3 c;uniform float pet,op;varying float a,k;void main(){vec2 d=gl_PointCoord-.5;if(pet>.5){float r=k*6.;d=mat2(cos(r),sin(r),-sin(r),cos(r))*d;d.x*=1.9;}float f=smoothstep(.5,pet>.5?.42:.0,length(d));gl_FragColor=vec4(c,f*a*op);}'}));F.dust.frustumCulled=false;F.dust.layers.set(1);s.add(F.dust);
  // Xe bay trên cao
  F.fly=new T.InstancedMesh(R3.flyerGeo(),R3.mProp,26);F.fly.frustumCulled=false;s.add(F.fly);F.flyers=Array.from({length:26},(_,i)=>({x:(i%2?1:-1)*(9+R()*34),y:17+R()*34,o:R()*520,v:(i%2?1:-1)*(26+R()*34)}));
  // Biểu tượng
  const icon=(draw)=>{const [c,g]=R3.canvas(128,128);g.translate(64,64);g.lineJoin='round';draw(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false,color:new T.Color(1.25,1.25,1.25)})};
  const dia=(g,c)=>{g.beginPath();g.moveTo(0,-54);g.lineTo(54,0);g.lineTo(0,54);g.lineTo(-54,0);g.closePath();g.fillStyle='#07080eee';g.fill();g.lineWidth=7;g.strokeStyle=c;g.stroke()};
  F.icons={
   hit:icon(g=>{dia(g,'#ffe13a');g.scale(1.7,1.7);g.translate(-16,-16);g.fillStyle='#ffe13a';g.fill(new Path2D(icons.fist),'evenodd')}),
   wind:icon(g=>{dia(g,'#ff2d4a');g.fillStyle='#ff2d4a';g.fillRect(-7,-32,14,38);g.fillRect(-7,14,14,14)}),
   warn:icon(g=>{g.beginPath();g.moveTo(0,-44);g.lineTo(50,42);g.lineTo(-50,42);g.closePath();g.fillStyle='#07080ecc';g.fill();g.lineWidth=8;g.strokeStyle='#ffe13a';g.stroke();g.fillStyle='#ffe13a';g.fillRect(-5,-16,10,30);g.fillRect(-5,20,10,9)}),
   crown:icon(g=>{g.beginPath();[[-44,-22],[-20,2],[0,-36],[20,2],[44,-22],[34,34],[-34,34]].forEach(a=>g.lineTo(...a));g.closePath();g.fillStyle='#ffd02e';g.fill();g.lineWidth=6;g.strokeStyle='#07080e';g.stroke()})
  };
  F.marks=[];F.warns=Array.from({length:4},()=>{const o=new T.Sprite(F.icons.warn);o.renderOrder=9;o.layers.set(1);o.visible=false;s.add(o);return o})
 };
 R3.weather=kind=>{
  if(kind==='none'){R3.fx.rain.visible=R3.fx.dust.visible=false;return}R3.fx.dust.visible=true;
  const F=R3.fx,d=F.dust.material.uniforms,cfg={mist:['#9fd8e8',[.6,.1,0],.05,.22,0],sand:['#ffb36a',[16,-.6,2],.09,.42,0],petal:['#ff9fcf',[1.6,-1.3,.4],.16,.95,1],ember:['#ffb04a',[.8,1.0,0],.055,.85,0],rain:['#b8d4ff',[0,-1,0],.03,.18,0]}[kind];
  F.rain.visible=kind==='rain';d.c.value.set(cfg[0]).multiplyScalar(kind==='ember'?2.4:1);d.fall.value.set(...cfg[1]);d.size.value=cfg[2];d.op.value=cfg[3]*(R3.calm?.5:1);d.pet.value=cfg[4]
 };
 let run=0;R3.gustView=(dt,k,v)=>{const g=R3.fx.gust;k=Math.max(k,.34*clamp((v-30)/22,0,1));run=(run+dt*v*.036)%997;g.visible=!reduced&&k>.03;g.material.uniforms.run.value=run;g.material.uniforms.k.value=k};
 // Chớp ở điểm chạm của đòn: lõi trắng nở nhanh rồi tắt
 R3.pop=(x,y,z,size)=>R3.fx.pops.push({x,y,z,size,t:0});
 R3.popStep=dt=>{const L=R3.fx.pops;for(const o of L){o.t+=dt;const k=1-o.t/.16;if(k>0){R3.glowAt(o.x,o.y,o.z,popC,3.2*k,o.size*(1.2+2.2*(1-k)));R3.glowAt(o.x,o.y,o.z,popW,5*k*k,o.size*.7)}}R3.fx.pops=L.filter(o=>o.t<.16)};
 const popC=R3.col('#ffd27a'),popW=R3.col('#ffffff');
 let gi=0;
 R3.glowReset=()=>{gi=0};
 R3.glowAt=(x,y,z,c,k,size)=>{if(gi>=GLOW)return;const F=R3.fx;F.gp[gi*3]=x;F.gp[gi*3+1]=y;F.gp[gi*3+2]=z;F.gc[gi*4]=c.r*k;F.gc[gi*4+1]=c.g*k;F.gc[gi*4+2]=c.b*k;F.gc[gi*4+3]=size;gi++};
 R3.glowFlush=()=>{const F=R3.fx,g=F.glow.geometry;g.setDrawRange(0,gi);g.attributes.position.needsUpdate=true;g.attributes.gc.needsUpdate=true};
 R3.trailStep=(i,x,y,z,c,power)=>{
  const F=R3.fx,h=F.hist[i],l=h[0];if(!l||Math.hypot(l[0]-x,l[2]-z)>40)h.length=0;
  if(!h.length||Math.hypot(h[0][0]-x,h[0][2]-z)>.55){h.unshift([x,y,z]);if(h.length>TRAIL)h.pop()}
  for(let k=0;k<TRAIL;k++){
   const a=k===0?[x,y,z]:h[Math.min(k,h.length-1)]||[x,y,z],o=(i*TRAIL+k)*6,f=k<h.length?(1-k/TRAIL)**2*power:0,w=.045*(1-k/TRAIL*.6);
   F.tp.set([a[0],a[1]+w,a[2],a[0],a[1]-w,a[2]],o);F.tc.set([c.r*f,c.g*f,c.b*f,c.r*f,c.g*f,c.b*f],o)
  }
 };
 R3.trailOff=i=>{R3.fx.hist[i].length=0;R3.fx.tc.fill(0,i*TRAIL*6,(i+1)*TRAIL*6)};
 R3.trailFlush=()=>{const g=R3.fx.trail.geometry;g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true};
 R3.spark=(x,y,z,vx,vy,vz,life,c,size=.22,grav=12)=>{const S=R3.fx.sparks;if(S.length<150)S.push({x,y,z,vx,vy,vz,life,max:life,c,size,grav})};
 R3.sparkStep=dt=>{
  const F=R3.fx;let n=0;
  for(const s of F.sparks){s.life-=dt;if(s.life<=0)continue;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.vy-=s.grav*dt;if(s.y<.03){s.y=.03;s.vy*=-.35}R3.glowAt(s.x,s.y,s.z,s.c,2.6*s.life/s.max,s.size);F.sparks[n++]=s}
  F.sparks.length=n
 };

 // --- Luật đường ---
 const hazMat=mode=>new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{...R3.U,used:{value:0},len:{value:10},w:{value:2},gap:{value:0}},vertexShader:'attribute vec2 rd;uniform mat4 mirrorM;varying vec2 r;varying vec3 wp;varying vec4 mp;void main(){r=rd;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;mp=mirrorM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float time,used,len,w,fogD,mirrorOn,gap;uniform vec3 nA,nB,horC;uniform sampler2D noise,mirror;varying vec2 r;varying vec3 wp;varying vec4 mp;void main(){
   float d=distance(wp,cameraPosition),f=exp(-fogD*fogD*d*d),ex=w-abs(r.x),ez=min(r.y,len-r.y);vec3 c=vec3(0.);float a=0.;
   ${mode==='water'?`float n=texture2D(noise,r*.09).r,s=smoothstep(.0,.9,min(ex,ez*.5)+(n-.5)*1.3);vec2 rp=texture2D(noise,r*.22+vec2(time*.05,-time*.21)).rg-.5;vec3 m=mirrorOn>.5?textureLod(mirror,mp.xy/mp.w+rp*.05,.6).rgb:horC*.5;float ring=smoothstep(.05,.0,abs(fract(texture2D(noise,r*.05).g*5.-time*.5)-.5)-.38);
    c=m*1.15+vec3(.01,.10,.14)+vec3(.15,.75,1.)*(.10+.5*pow(max(0.,rp.x+rp.y+.28),2.)*4.+ring*.10);c+=vec3(.2,.9,1.)*smoothstep(.35,.0,abs(s-.35))*.75;a=s*.94;`
   :mode==='sand'?`float n=texture2D(noise,r*.1).r,s=smoothstep(.0,.8,min(ex,ez*.5)+(n-.5)*1.2);c=mix(vec3(.30,.13,.05),vec3(.75,.38,.14),texture2D(noise,r*.5+vec2(0.,time*.1)).g)*(.55+.5*sin(r.y*2.6+n*9.))*.9+horC*.05;c+=vec3(1.,.55,.12)*smoothstep(.3,0.,abs(s-.3))*.35;a=s*.96;`
   :mode==='emp'?`vec2 q=abs(fract(r*vec2(1.2,1.2)+vec2(0.,-time*.6))-.5);float g=smoothstep(.40,.5,max(q.x,q.y));float z=texture2D(noise,vec2(r.x*.12+time*.9,r.y*.12)).g;float arc=smoothstep(.06,.0,abs(z-.5));float open=smoothstep(1.05,1.2,abs(r.x-gap));
    c=(vec3(.55,.25,1.)*g*1.3+vec3(.75,.7,1.)*arc*2.2+vec3(.35,.1,.8)*.22)*open+vec3(.3,1.,.6)*(1.-open)*smoothstep(.95,1.02,abs(r.x-gap))*3.;c+=vec3(.8,.5,1.)*open*(smoothstep(.22,.0,ez))*3.;a=(open*(.35+g*.5+arc*.6)+.05)*(1.-used*.7);`
   :`float v=fract(r.y*.42-abs(r.x)*.5-time*2.2);float ch=smoothstep(.45,.5,v)*(1.-smoothstep(.85,.9,v));c=vec3(.15,1.,.75)*(ch*3.4+.18)+vec3(.4,1.,.9)*smoothstep(.12,.02,ex)*2.6;a=(.25+ch*.75)*(1.-used*.6);`}
   gl_FragColor=vec4(c,a*f);}`});
 const beamMat=fire=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:R3.uTime,on:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:R3.glsl+`varying vec2 v;uniform float time,on;void main(){${fire?`vec2 q=vec2(v.x*5.-time*5.,v.y*3.);float n=fbm(q)+.5*fbm(q*2.3-vec2(time*4.,0.));float b=abs(v.y-.42)*2.;float s=smoothstep(.95,.1,b+(1.-n)*.75-.12);vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.82,.35),smoothstep(.35,1.,s))*s*4.2;gl_FragColor=vec4(c*on,1.);`
   :`float l=0.;for(int i=0;i<4;i++){float y=.13+float(i)*.235+.006*sin(time*40.+float(i));l+=.0022/(abs(v.y-y)+.0022)+.16*exp(-abs(v.y-y)*46.);}vec3 c=vec3(1.,.07,.16)*l*2.6+vec3(1.,.6,.6)*pow(l*.5,4.)*.4;c+=vec3(.5,.0,.06)*(.10+.06*sin(v.y*160.-time*20.));gl_FragColor=vec4(c*on*(.86+.14*sin(time*61.)),1.);`}}`});
 R3.buildHazards=race=>{
  const S=R3.stage,F=R3.fx;if(S.haz)S.root.remove(S.haz);
  const G=S.haz=new T.Group();S.root.add(G);S.hazViews=[];
  for(const h of race.hazards||[]){
   const o={h};
   if(h.kind==='laser'||h.kind==='fire'){
    o.beams={};for(const s of [-1,1]){
     S.path.at(h.z,s*7.1,0,p);const head=h.kind==='fire'&&R3.model('daurong',race.level),m=new T.Mesh(head||R3.prop(h.kind==='fire'?'dragonhead':'pylon'),R3.mProp);m.position.set(p.x,head?1.9:0,p.z);m.rotation.y=-p.h+(h.kind==='fire'?(s<0?PI/2:-PI/2):0);if(h.kind==='fire')m.scale.setScalar(head?.5:.8);G.add(m);(o.meshes||(o.meshes=[])).push(m);
     S.path.at(h.z,s*3.35,h.kind==='fire'?2.0:2.2,p);const b=new T.Mesh(new T.PlaneGeometry(6.7,h.kind==='fire'?4.6:4.2),beamMat(h.kind==='fire'));if(h.kind==='fire'&&s>0)b.scale.x=-1;b.position.set(p.x,p.y,p.z);b.rotation.y=-p.h;b.renderOrder=4;G.add(b);o.beams[s]=b;o.meshes.push(b)
    }
    S.path.at(h.z,0,0,p);if(h.kind==='laser'){const m=new T.Mesh(R3.gateTop||(R3.gateTop=new R3.Mesher().box(14.6,.3,.4,0,5.25,0,{c:'#262b3a',r:.4,m:.7}).box(14,.06,.06,0,5.07,.2,{c:'#ff2a3d',r:.5,g:5}).build()),R3.mProp);m.position.set(p.x,0,p.z);m.rotation.y=-p.h;G.add(m);o.meshes.push(m)}
   }else if(h.kind==='block'){
    S.path.at(h.z,h.x,0,p);const m=new T.Mesh(R3.prop('barricade'),R3.mProp);m.position.set(p.x,0,p.z);m.rotation.y=-p.h;m.scale.setScalar(1.12);G.add(m);o.meshes=[m]
   }else{
    const g=S.path.ribbon(h.z,h.z+h.len,2,[[h.x-h.w,.022],[h.x+h.w,.022]]),rd=g.attributes.rd;for(let i=0;i<rd.count;i++)rd.setXY(i,rd.getX(i)-h.x,rd.getY(i)-h.z);
    const m=new T.Mesh(g,hazMat(h.kind));m.material.uniforms.len.value=h.len;m.material.uniforms.w.value=h.w;if(h.kind==='emp')m.material.uniforms.gap.value=laneAt(h.open);m.layers.set(1);m.renderOrder=1;m.frustumCulled=false;G.add(m);o.meshes=[m];o.strip=m
   }
   S.hazViews.push(o)
  }
  for(const v of F.strikes||[])R3.scene.remove(v.group);
  F.strikes=Array.from({length:3},()=>{
   const group=new T.Group(),ring=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0},time:R3.uTime,c:{value:R3.col('#f33')}},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float k,time;uniform vec3 c;void main(){float r=length(v)*2.,a=atan(v.y,v.x);float o=smoothstep(.05,.0,abs(r-.92))*step(.3,fract(a*1.9099+time*.8));float i=smoothstep(.05,.0,abs(r-(1.-k)*.92));float x=(smoothstep(.02,.0,abs(v.x))+smoothstep(.02,.0,abs(v.y)))*step(r,.92)*.5;gl_FragColor=vec4(c*(o*3.+i*3.5+x+step(r,.92)*(.10+.5*k*k*(.5+.5*sin(time*30.)))),1.);}'}));
   ring.rotation.x=-PI/2;ring.position.y=.05;ring.scale.set(2.9,9,1);ring.renderOrder=2;ring.layers.set(1);
   const beam=new T.Mesh(new T.CylinderGeometry(.16,.5,46,10,1,true),new T.MeshBasicMaterial({color:new T.Color(6,8,14),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));beam.position.y=23;
   const drone=new T.Mesh(R3.prop('drone'),R3.mProp),rock=new T.Mesh(R3.prop('rock'),R3.mProp);rock.scale.setScalar(.62);group.add(ring,beam,drone,rock);group.visible=false;R3.scene.add(group);return {group,ring,beam,drone,rock}
  })
 };
 const orange=R3.col('#ff8a2a'),redC=R3.col('#ff2a3d'),cyan=R3.col('#7ad8ff'),bright=R3.col('#dff2ff');
 R3.hazardView=(race,dt)=>{
  const S=R3.stage,F=R3.fx,z=race.p.z,t=R3.time;
  for(const o of S.hazViews){
   const h=o.h,on=h.z+(h.len||0)>z-12&&h.z<z+290;for(const m of o.meshes)m.visible=on;if(!on)continue;
   if(o.strip)o.strip.material.uniforms.used.value=h.used&&h.kind!=='water'&&h.kind!=='sand'?1:0;
   if(o.beams){
    for(const s of [-1,1]){const live=s===h.side,b=o.beams[s],u=b.material.uniforms.on;const want=live?(h.warn?.35+.65*step(sin(t*44)):1):(h.warn?.16*step(sin(t*44)):0);u.value=want;b.visible=want>.01;
     if(live&&h.kind==='fire'&&!reduced){S.path.at(h.z,s*(1+Math.random()*5),1+Math.random()*2.4,p);R3.glowAt(p.x,p.y,p.z,orange,1.1,2.6);if(Math.random()<.5)R3.spark(p.x,p.y,p.z,(Math.random()-.5)*3,1+Math.random()*3,2,.5,orange,.2,-2)}}
    // Mũi tên xanh dẫn sang nửa đường an toàn
   }
   if(h.kind==='block'){S.path.at(h.z,h.x,1.35,p);const k=step(sin(t*9));for(const s of [-1,1])R3.glowAt(p.x+s*.95*cos(p.h),p.y,p.z+s*.95*sin(p.h),orange,k*1.5,1.6)}
  }
  F.strikes.forEach((v,i)=>{
   const s=race.strikes?.[i];v.group.visible=!!s;if(!s)return;
   S.path.at(s.z,s.x,0,p);v.group.position.set(p.x,0,p.z);v.group.rotation.y=-p.h;const k=clamp(s.age/s.wait,0,1),after=s.age-s.wait;
   v.ring.visible=!s.done;v.ring.material.uniforms.k.value=k;v.ring.material.uniforms.c.value.set(s.skin==='lightning'?'#7fd4ff':s.skin==='rock'?'#ff8a2a':'#ff2a4a');
   v.drone.visible=s.skin==='drone';v.drone.position.set(sin(t*5)*.25,5.2+(1-k)*7+(after>0?after*8:0),0);v.drone.rotation.y=t*2;if(s.skin==='drone')R3.glowAt(p.x,v.drone.position.y,p.z,redC,1.2,2.6);
   v.rock.visible=s.skin==='rock';v.rock.position.y=s.done?.4:.4+34*(1-k*k);v.rock.rotation.set(t*4*(s.done?0:1),t*3*(s.done?0:1),0);
   const flashK=s.done?Math.max(0,1-after*4.5):0;v.beam.visible=flashK>0&&s.skin!=='rock';v.beam.material.opacity=flashK;v.beam.scale.x=v.beam.scale.z=.6+Math.random()*.9;
   if(s.done&&v.last!==s.id){v.last=s.id;if(s.skin==='lightning'&&!reduced)R3.U.bolt.value=.95;const c=s.skin==='rock'?orange:cyan;for(let j=0;j<34;j++)R3.spark(p.x,.4,p.z,(Math.random()-.5)*13,Math.random()*10,(Math.random()-.5)*13,.35+Math.random()*.5,c,.34)}
  })
 };
 const step=x=>x>0?1:0;
 // Nhãn tên cho phòng online và thanh máu thủ lĩnh
 R3.nameTag=(name,color,life)=>{
  const [c,g]=R3.canvas(256,72);g.fillStyle='#07080ee6';g.beginPath();g.moveTo(0,0);g.lineTo(256,0);g.lineTo(256,50);g.lineTo(238,68);g.lineTo(0,68);g.closePath();g.fill();g.fillStyle=color;g.fillRect(0,60,238*life/100,8);g.fillRect(0,0,6,68);g.font='700 34px Neon,Race,sans-serif';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(name,130,31,226);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 };
 R3.lifeTag=(life,max,color)=>{
  const [c,g]=R3.canvas(128,32);for(let i=0;i<max;i++){g.fillStyle=i<life?color:'#2a2d3a';g.beginPath();const w=116/max;g.moveTo(8+i*w,4);g.lineTo(4+i*w+w,4);g.lineTo(i*w+w,26);g.lineTo(4+i*w,26);g.closePath();g.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }
}
