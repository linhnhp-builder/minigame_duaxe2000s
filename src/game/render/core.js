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
 let gl=null;const q=new URLSearchParams(location.search);
 try{gl=new THREE.WebGLRenderer({canvas:world,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false})}catch(e){console.error(e)}
 R3.gl=gl;if(!gl)return false;
 gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.toneMapping=THREE.NoToneMapping;gl.autoClear=false;gl.info.autoReset=false;
 const ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info');
 const name=ext?String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'',forced=q.get('q');
 // Mặc định là hình sạch. ?fx=1 bật lại quang sai, rung và nhòe tốc độ để quay clip.
 R3.calm=!q.has('fx');R3.phone=matchMedia('(pointer:coarse)').matches;
 R3.soft=/swiftshader|llvmpipe|software/i.test(name);
 R3.tier=R3.soft?0:R3.phone?1:2;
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
 R3.mFinal=mat(`varying vec2 v;uniform sampler2D t,b;uniform float time,ab,hurt,boost,aspect,dim,calm,sharpen;uniform vec2 edge;uniform vec3 lift;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  vec3 sq(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
  float lu(vec3 c){return dot(sq(c),vec3(.3,.59,.11));}
  void main(){
   vec2 uv=v,d=v-.5;float r=dot(d,d);
   if(hurt>.01&&calm<.5){float row=floor(v.y*26.);float g=h(vec2(row,floor(time*24.)));if(g>1.-hurt*.55)uv.x+=(h(vec2(row,time))-.5)*.09*hurt;}
   vec2 o=d*(ab+r*.006+hurt*.012)*(1.-calm);
   vec3 c,g;
   if(calm>.5){
    // Khử răng cưa theo hướng cạnh, tính trên độ sáng đã nén để nét neon không bị rỗ.
    vec3 m=texture2D(t,uv).rgb;float M=lu(m),a=lu(texture2D(t,uv+edge*vec2(-1.,-1.)).rgb),b1=lu(texture2D(t,uv+edge*vec2(1.,-1.)).rgb),c1=lu(texture2D(t,uv+edge*vec2(-1.,1.)).rgb),d1=lu(texture2D(t,uv+edge*vec2(1.,1.)).rgb);
    float lo=min(M,min(min(a,b1),min(c1,d1))),hi=max(M,max(max(a,b1),max(c1,d1)));c=m;
    if(hi-lo>max(.035,hi*.11)){
     vec2 dir=vec2(-((a+b1)-(c1+d1)),(a+c1)-(b1+d1));float k=1./(min(abs(dir.x),abs(dir.y))+max((a+b1+c1+d1)*.03,.008));dir=clamp(dir*k,-6.,6.)*edge;
     vec3 A=.5*(sq(texture2D(t,uv-dir*.1667).rgb)+sq(texture2D(t,uv+dir*.1667).rgb)),B=A*.5+.25*(sq(texture2D(t,uv-dir*.5).rgb)+sq(texture2D(t,uv+dir*.5).rgb));
     float L=dot(B,vec3(.3,.59,.11));vec3 r1=(L<lo||L>hi)?A:B;c=r1/max(1.-max(r1.r,max(r1.g,r1.b)),.02);
    }else if(sharpen>.01){vec3 n=texture2D(t,uv+vec2(edge.x,0.)).rgb+texture2D(t,uv-vec2(edge.x,0.)).rgb+texture2D(t,uv+vec2(0.,edge.y)).rgb+texture2D(t,uv-vec2(0.,edge.y)).rgb;c=max(m*.6,min(m*1.5,m+(m-n*.25)*sharpen*2.));}
    g=texture2D(b,uv).rgb;
   }else{c=vec3(texture2D(t,uv+o).r,texture2D(t,uv).g,texture2D(t,uv-o).b);g=vec3(texture2D(b,uv+o*1.6).r,texture2D(b,uv).g,texture2D(b,uv-o*1.6).b);}
   if(boost>.01){vec3 s=vec3(0.);for(int i=1;i<6;i++)s+=texture2D(t,uv-d*float(i)*.022*boost*smoothstep(.03,.3,r)).rgb;c=mix(c,s*.2,boost*smoothstep(.02,.22,r)*.75);}
   c+=g*mix(1.,.5,calm);c=aces(c*1.02+lift*.02);
   float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,mix(1.12,1.0,calm));c+=lift*(1.-l)*.03;
   c*=1.-r*mix(.85,.35,calm);c=mix(c,vec3(1.,.09,.16)*(.25+l),hurt*.35*smoothstep(.02,.4,r));
   c=pow(max(c,0.),vec3(1./2.2));c+=(h(v*vec2(913.,717.)+fract(time))-.5)*.028*(1.-calm);
   gl_FragColor=vec4(c*dim,1.);}`,{t:{value:null},b:{value:null},time:{value:0},ab:{value:.0015},hurt:{value:0},boost:{value:0},aspect:{value:1},dim:{value:1},calm:{value:R3.calm?1:0},sharpen:{value:0},edge:{value:new THREE.Vector2(.001,.001)},lift:{value:new THREE.Color('#123')}});
};
const target=(w,h,opt={})=>new THREE.WebGLRenderTarget(Math.max(4,w|0),Math.max(4,h|0),{type:THREE.HalfFloatType,depthBuffer:false,...opt});
R3.resizeTargets=(w,h)=>{
 for(const k of ['main','mirrorRT'])R3[k]?.dispose();for(const b of R3.blooms||[])b.dispose();
 // Không dùng MSAA: tốn gấp ba mà vẫn răng cưa ở nét neon. Khử răng cưa nằm trong mFinal.
 R3.main=target(w,h,{depthBuffer:true});
 R3.mirrorRT=R3.tier===2?target(w*.3,h*.3,{depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}):null;
 R3.blooms=[];let a=w/4,b=h/4;for(let i=0;i<(R3.tier===0?3:4);i++){R3.blooms.push(target(a,b));a/=2;b/=2}
};
R3.post=()=>{
 const gl=R3.gl,B=R3.blooms,px=(m,t)=>m.uniforms.px.value.set(1/t.width,1/t.height);
 R3.mBright.uniforms.t.value=R3.main.texture;px(R3.mBright,R3.main);R3.pass(R3.mBright,B[0]);
 for(let i=1;i<B.length;i++){R3.mDown.uniforms.t.value=B[i-1].texture;px(R3.mDown,B[i-1]);R3.pass(R3.mDown,B[i])}
 for(let i=B.length-1;i>0;i--){R3.mUp.uniforms.t.value=B[i].texture;R3.mUp.uniforms.k.value=.54;px(R3.mUp,B[i]);R3.pass(R3.mUp,B[i-1])}
 const u=R3.mFinal.uniforms;u.t.value=R3.main.texture;u.b.value=B[0].texture;u.time.value=R3.time%97;R3.pass(R3.mFinal,null)
};

// --- Kích thước và tự hạ chất lượng ---
// Thứ tự hy sinh khi máy yếu: phản chiếu (tier 2→1), rồi mới tới 15% độ nét mỗi bước (tier 0).
let sharp=1;
function sizeGame(){
 const w=innerWidth,h=innerHeight;R3.W=w;R3.H=h;R3.portrait=h>w;
 if(!R3.gl||!w||!h)return;
 const dpr=devicePixelRatio||1;
 // Màn 1x vẽ dư 1,5 lần cho mịn nét; màn retina vẽ đúng điểm ảnh thật, tối đa 2,25.
 const full=R3.soft?1:Math.min(R3.phone?2.25:2,Math.max(1.5,dpr)),floor=R3.soft?.25:Math.min(full,Math.max(1,dpr*.62));
 const scale=Math.max(floor,Math.min(full*sharp,Math.sqrt((R3.soft?100000:4200000)/(w*h))));
 R3.gl.setPixelRatio(1);R3.gl.setSize(Math.round(w*scale),Math.round(h*scale),false);
 R3.resizeTargets(world.width,world.height);R3.scale=scale;R3.floor=floor;
 R3.mFinal.uniforms.edge.value.set(1/world.width,1/world.height);
 R3.mFinal.uniforms.sharpen.value=clamp((Math.min(dpr,full)/scale-1)*.9,0,.45)
}
// Dùng trung vị thời gian khung: vài khung khựng lúc nạp cảnh không được làm game mờ đi.
let frames=[],settle0=0;
R3.restartMeter=()=>{frames=[];settle0=performance.now()+2500;R3.trial=null};
function adaptResolution(dt){
 if(dt<=0||R3.locked||R3.soft||performance.now()<settle0)return;
 frames.push(dt);if(frames.length<90)return;
 frames.sort((a,b)=>a-b);const fps=1/frames[45];frames=[];
 if(R3.trial){
  // Hạ mà không mượt hơn (máy khóa 30 FPS khi tiết kiệm pin): trả lại và thôi không hạ nữa.
  if(fps<R3.trial.fps*1.1){R3.tier=R3.trial.tier;sharp=R3.trial.sharp;R3.locked=true;R3.applyTier?.();sizeGame();return}
  R3.trial=null
 }
 if(fps>=45||R3.tier===0&&R3.scale<=R3.floor+.01)return;
 R3.trial={fps,tier:R3.tier,sharp};
 if(R3.tier===2)R3.tier=1;else{R3.tier=0;sharp*=.85}
 R3.applyTier?.();sizeGame()
}
window.addEventListener('resize',sizeGame);
