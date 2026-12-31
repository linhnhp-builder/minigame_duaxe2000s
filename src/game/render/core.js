'use strict';
// Lõi hiển thị 3D: canvas, chất lượng, hậu kỳ. Các file render/*.js dùng chung không gian tên R3.
const world=$('#world'),PI=Math.PI,abs=Math.abs,sin=Math.sin,cos=Math.cos;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let shake=0,flash=0,particle=[];
const R3={time:0,ready:false,tier:2,W:0,H:0,portrait:false};
const pictures={};
const preload=Promise.all([
 ...['thumbs'].map(key=>new Promise(resolve=>{const img=pictures[key]=new Image();img.onload=img.onerror=resolve;img.src=key+'.webp'})),
 // Biển hiệu trong thành phố vẽ bằng chữ thật nên phải có font trước.
 Promise.race([Promise.all(['700 40px Neon','italic 700 40px Neon'].map(f=>document.fonts.load(f,'PHỞ ĐÊM'))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))])
]);
R3.col=h=>new THREE.Color(h);
R3.rand=seed=>{let s=seed>>>0;return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
R3.canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};

R3.init=()=>{
 if(R3.gl!==undefined)return !!R3.gl;
 let gl=null;
 try{gl=new THREE.WebGLRenderer({canvas:world,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false})}catch(e){console.error(e)}
 R3.gl=gl;if(!gl)return false;
 gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.toneMapping=THREE.NoToneMapping;gl.autoClear=false;gl.info.autoReset=false;
 const ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info');
 const name=ext?String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'',forced=new URLSearchParams(location.search).get('q');
 R3.calm=matchMedia('(pointer:coarse)').matches;
 R3.soft=/swiftshader|llvmpipe|software/i.test(name);
 R3.tier=R3.soft?0:matchMedia('(pointer:coarse)').matches?1:2;
 if(/^[0-2]$/.test(forced||'')){R3.tier=Number(forced);R3.locked=true}
 world.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Mất kết nối đồ họa. Hãy tải lại trang.')});
 R3.camera=new THREE.PerspectiveCamera(60,1,.12,1600);R3.camera.layers.enable(1);
 R3.mirror=new THREE.PerspectiveCamera(60,1,.12,1600);
 R3.buildPost();return true
};

// --- Hậu kỳ: bloom nhiều tầng, quang sai, tone map ---
const quadVS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
R3.buildPost=()=>{
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene=new THREE.Scene(),mesh=new THREE.Mesh(geo);
 mesh.frustumCulled=false;scene.add(mesh);
 const mat=(fragmentShader,uniforms,extra={})=>new THREE.ShaderMaterial({vertexShader:quadVS,fragmentShader,uniforms,depthTest:false,depthWrite:false,...extra});
 R3.pass=(m,target)=>{mesh.material=m;R3.gl.setRenderTarget(target);R3.gl.render(scene,cam)};
 R3.mBright=mat(`varying vec2 v;uniform sampler2D t;uniform vec2 px,th;void main(){
  vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 s=min(texture2D(t,v+o*px).rgb,vec3(24.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(th.x,th.y,l)/(1.+l*.12);}
  gl_FragColor=vec4(c*.25,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:new THREE.Vector2(...(R3.calm?[1.15,3.2]:[.72,1.9]))}});
 R3.mDown=mat(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){
  vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-vec2(px.x,-px.y)).rgb;
  gl_FragColor=vec4(c*.125,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()}});
 R3.mUp=mat(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){
  vec3 c=vec3(0.);c+=texture2D(t,v+vec2(-2.*px.x,0.)).rgb+texture2D(t,v+vec2(2.*px.x,0.)).rgb+texture2D(t,v+vec2(0.,2.*px.y)).rgb+texture2D(t,v+vec2(0.,-2.*px.y)).rgb;
  c+=2.*(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-vec2(px.x,-px.y)).rgb);
  gl_FragColor=vec4(c/12.*k,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},k:{value:1}},{blending:THREE.AdditiveBlending,transparent:true});
 R3.mFinal=mat(`varying vec2 v;uniform sampler2D t,b;uniform float time,ab,hurt,boost,aspect,dim,calm;uniform vec3 lift;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){
   vec2 uv=v,d=v-.5;float r=dot(d,d);
   if(hurt>.01&&calm<.5){float row=floor(v.y*26.);float g=h(vec2(row,floor(time*24.)));if(g>1.-hurt*.55)uv.x+=(h(vec2(row,time))-.5)*.09*hurt;}
   vec2 o=d*(ab+r*.006+hurt*.012)*(1.-calm);
   vec3 c=vec3(texture2D(t,uv+o).r,texture2D(t,uv).g,texture2D(t,uv-o).b);
   vec3 g=vec3(texture2D(b,uv+o*1.6).r,texture2D(b,uv).g,texture2D(b,uv-o*1.6).b);
   if(boost>.01){vec3 s=vec3(0.);for(int i=1;i<6;i++)s+=texture2D(t,uv-d*float(i)*.022*boost*smoothstep(.03,.3,r)).rgb;c=mix(c,s*.2,boost*smoothstep(.02,.22,r)*.75);}
   c+=g*mix(1.,.62,calm);c=aces(c*1.02+lift*.02);
   float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,mix(1.12,1.0,calm));c+=lift*(1.-l)*.03;
   c*=1.-r*mix(.85,.35,calm);c=mix(c,vec3(1.,.09,.16)*(.25+l),hurt*.35*smoothstep(.02,.4,r));
   c=pow(max(c,0.),vec3(1./2.2));c+=(h(v*vec2(913.,717.)+fract(time))-.5)*.028*(1.-calm);
   gl_FragColor=vec4(c*dim,1.);}`,{t:{value:null},b:{value:null},time:{value:0},ab:{value:.0015},hurt:{value:0},boost:{value:0},aspect:{value:1},dim:{value:1},calm:{value:R3.calm?1:0},lift:{value:new THREE.Color('#123')}});
};
const target=(w,h,opt={})=>new THREE.WebGLRenderTarget(Math.max(4,w|0),Math.max(4,h|0),{type:THREE.HalfFloatType,depthBuffer:false,...opt});
R3.resizeTargets=(w,h)=>{
 for(const k of ['main','mirrorRT'])R3[k]?.dispose();for(const b of R3.blooms||[])b.dispose();
 R3.main=target(w,h,{depthBuffer:true,samples:R3.tier===2?4:R3.tier===1?2:0});
 const s=R3.tier===2?.5:.34;
 R3.mirrorRT=target(w*s,h*s,{depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 R3.blooms=[];let a=w/2,b=h/2;const n=R3.tier===0?4:6;
 for(let i=0;i<n;i++){R3.blooms.push(target(a,b));a/=2;b/=2}
};
R3.post=()=>{
 const gl=R3.gl,B=R3.blooms,px=(m,t)=>m.uniforms.px.value.set(1/t.width,1/t.height);
 R3.mBright.uniforms.t.value=R3.main.texture;px(R3.mBright,R3.main);R3.pass(R3.mBright,B[0]);
 for(let i=1;i<B.length;i++){R3.mDown.uniforms.t.value=B[i-1].texture;px(R3.mDown,B[i-1]);R3.pass(R3.mDown,B[i])}
 for(let i=B.length-1;i>0;i--){R3.mUp.uniforms.t.value=B[i].texture;R3.mUp.uniforms.k.value=.54;px(R3.mUp,B[i]);R3.pass(R3.mUp,B[i-1])}
 const u=R3.mFinal.uniforms;u.t.value=R3.main.texture;u.b.value=B[0].texture;u.time.value=R3.time%97;R3.pass(R3.mFinal,null)
};

// --- Kích thước và tự hạ chất lượng khi máy yếu ---
let renderLimit=matchMedia('(pointer:coarse)').matches?2.25:1.75,elapsedFrames=0,drawTime=0;
function sizeGame(){
 const w=innerWidth,h=innerHeight;R3.W=w;R3.H=h;R3.portrait=h>w;
 if(!R3.gl||!w||!h)return;
 const budget=R3.calm?[1150000,2100000,2600000][R3.tier]:[620000,1350000,2600000][R3.tier];
 const scale=Math.max(R3.soft?.25:R3.calm?Math.min(1.35,devicePixelRatio||1):.6,Math.min(devicePixelRatio||1,renderLimit,Math.sqrt((R3.soft?100000:budget)/(w*h))));
 R3.gl.setPixelRatio(1);R3.gl.setSize(Math.round(w*scale),Math.round(h*scale),false);
 R3.resizeTargets(world.width,world.height);R3.scale=scale
}
function adaptResolution(dt){
 if(dt<=0||R3.locked)return;
 drawTime+=dt;elapsedFrames++;
 if(drawTime<2)return;
 const fps=elapsedFrames/drawTime;elapsedFrames=0;drawTime=0;
 if(R3.soft||!(R3.calm&&R3.trial)&&fps>=(R3.calm?48:38))return;
 // Điện thoại: bỏ phản chiếu và khử răng cưa trước, giữ độ nét tới cùng. Nếu hạ mà không
 // mượt hơn (máy khóa 30 FPS khi tiết kiệm pin) thì trả lại mức cũ và thôi không hạ nữa.
 if(R3.calm){
  if(R3.trial){
   if(fps<R3.trial.fps*1.12){R3.tier=R3.trial.tier;renderLimit=R3.trial.limit;R3.locked=true;R3.applyTier?.();sizeGame();return}
   R3.trial=null;if(fps>=48)return
  }
  if(R3.tier===0&&R3.scale<=1.4)return;
  R3.trial={fps,tier:R3.tier,limit:renderLimit};
  if(R3.tier>0){R3.tier--;R3.applyTier?.()}else renderLimit=Math.max(1.35,R3.scale*.85);
  sizeGame();return
 }
 if(R3.scale>.82){renderLimit=Math.max(.75,R3.scale*.8);sizeGame()}
 else if(R3.tier>0){R3.tier--;renderLimit=1;R3.applyTier?.();sizeGame()}
}
window.addEventListener('resize',sizeGame);
