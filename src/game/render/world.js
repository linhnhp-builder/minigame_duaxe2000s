// Dựng thế giới của một chặng: đường cong thật, mặt đường phản chiếu, nhà cửa, bầu trời.
{
 const T=THREE,{xf,V}=R3,BACK=90,CHUNK=220;
 class Path{
  constructor(race){
   this.len=race.stage.len;this.n=BACK+this.len+900;this.x=new Float32Array(this.n);this.z=new Float32Array(this.n);this.h=new Float32Array(this.n);
   let x=0,z=BACK,h=0;
   for(let i=0;i<this.n;i++){this.x[i]=x;this.z[i]=z;this.h[i]=h;const s=i-BACK;if(s>=0)h+=race.bend(s);x+=sin(h);z-=cos(h)}
  }
  at(s,lx=0,y=0,out={}){
   const q=clamp(s+BACK,0,this.n-2),i=Math.floor(q),f=q-i,h=mix(this.h[i],this.h[i+1],f);
   out.h=h;out.x=mix(this.x[i],this.x[i+1],f)+cos(h)*lx;out.z=mix(this.z[i],this.z[i+1],f)+sin(h)*lx;out.y=y;return out
  }
  // Dải băng chạy theo đường; prof = [[x,y],…]; ghi (x,s) vào thuộc tính rd.
  ribbon(s0,s1,step,prof){
   const pos=[],nor=[],rd=[],idx=[],p={},rows=Math.ceil((s1-s0)/step);
   for(let j=0;j<prof.length-1;j++){
    const [ax,ay]=prof[j],[bx,by]=prof[j+1],l=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/l,ny=(bx-ax)/l,base=pos.length/3;
    for(let i=0;i<=rows;i++){const s=Math.min(s1,s0+i*step);for(const [x,y] of [[ax,ay],[bx,by]]){this.at(s,x,y,p);pos.push(p.x,p.y,p.z);nor.push(cos(p.h)*nx,ny,sin(p.h)*nx);rd.push(x,s)}}
    for(let i=0;i<rows;i++){const a=base+i*2;idx.push(a,a+1,a+3,a,a+3,a+2)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('rd',new T.Float32BufferAttribute(rd,2));g.setIndex(idx);return g
  }
 }
 R3.Path=Path;
 // Uniform dùng chung cho đất, nước, đường, nhà.
 const U=R3.U={time:R3.uTime,fogC:{value:new T.Color()},fogD:{value:.005},nA:{value:new T.Color()},nB:{value:new T.Color()},mirror:{value:null},mirrorM:{value:new T.Matrix4()},mirrorOn:{value:1},rider:{value:new T.Vector4()},wet:{value:.8},horC:{value:new T.Color()},zenC:{value:new T.Color()},bolt:{value:0},finish:{value:0},noise:{value:null},glowPow:{value:1},calm:{value:0},sunD:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color()}};
 const head=`uniform float time,fogD,mirrorOn,wet,bolt,finish,glowPow,calm;uniform vec3 fogC,nA,nB,horC,zenC;uniform sampler2D mirror,noise;uniform vec4 rider;varying vec3 wp;varying vec2 r2;varying vec4 mp;`+R3.glsl+`
  vec3 fogged(vec3 c,float d){float f=1.-exp(-fogD*fogD*d*d);return mix(c,fogC*(1.+bolt*1.4),f);}
  vec3 mirrored(vec2 n,float lod){vec2 q=mp.xy/mp.w+n;return textureLod(mirror,q,lod).rgb;}`;
 const surfVS=`attribute vec2 rd;uniform mat4 mirrorM;varying vec3 wp;varying vec2 r2;varying vec4 mp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;r2=rd;mp=mirrorM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const surf=(fs,extra={})=>new T.ShaderMaterial({uniforms:U,vertexShader:surfVS,fragmentShader:head+fs,...extra});
 function noiseTex(){
  if(U.noise.value)return;const n=256,[c,g]=R3.canvas(n,n),im=g.createImageData(n,n),R=R3.rand(77);
  const lay=(f,seed)=>{const q=R3.rand(seed),G=Array.from({length:f*f},q);return (x,y)=>{x=x/n*f;y=y/n*f;const i=x|0,j=y|0,a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),s=(p,r)=>G[(r%f)*f+p%f];return mix(mix(s(i,j),s(i+1,j),u),mix(s(i,j+1),s(i+1,j+1),u),v)}};
  const a=lay(4,3),b=lay(9,5),d=lay(20,8),e=lay(48,11),k=lay(40,17);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;im.data[i]=255*(a(x,y)*.5+b(x,y)*.3+d(x,y)*.2);im.data[i+1]=255*(e(x,y)*.6+d(x,y)*.4);im.data[i+2]=255*(k(x,y)*.6+b(x,y)*.4);im.data[i+3]=255*(.35+R()*.65)}
  // Kênh alpha không dùng để tránh nhân alpha; hạt mịn nằm trong shader.
  for(let i=3;i<im.data.length;i+=4)im.data[i]=255;g.putImageData(im,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;U.noise.value=t
 }
 const roadFS=`void main(){
  float d=distance(wp,cameraPosition),x=r2.x,z=r2.y,ax=abs(x);vec3 n1=texture2D(noise,r2*.045).rgb,n2=texture2D(noise,r2*.37).rgb;
  float aa=fwidth(x)*.8+.004,az=fwidth(z)*.8+.004;
  float puddle=smoothstep(.50,.66,n1.r+wet*.16-.05)*wet;
  vec3 base=mix(vec3(.020,.022,.032),vec3(.040,.042,.055),n2.g)*(.65+.6*n1.b);base*=1.-puddle*.55;
  float tyre=exp(-pow((ax-1.26)/.34,2.))+exp(-pow((ax-3.78)/.34,2.));base*=1.-.28*tyre;
  float seam=smoothstep(.06,.0,abs(fract(z/22.+n1.b*.02)-.5)*22.-.02)*.4;base*=1.-seam;
  // Dịu mắt: vũng nước ít hơn, phản chiếu mềm và đều, vạch kẻ rõ hơn.
  puddle*=1.-calm*.55;float wear=.45+.55*smoothstep(.25,.6,n2.r);
  float dash=1.-smoothstep(5.-az,5.+az,mod(z,9.));
  #define LN(c,w) (1.-smoothstep(w-aa,w+aa,abs(x-(c))))
  float white=(LN(-2.52,.075)+LN(2.52,.075))*dash,edge=LN(-5.12,.07)+LN(5.12,.07),yel=LN(-.12,.05)+LN(.12,.05);
  vec3 paint=vec3(.42,.46,.52)*white+vec3(.42,.46,.52)*edge+vec3(.75,.46,.05)*yel;
  float rumble=smoothstep(5.36,5.42,ax)*(1.-smoothstep(5.94,6.,ax));float rb=step(.5,fract(z/4.));
  base=mix(base,mix(vec3(.05),mix(nB,nA,step(0.,x))*.16,rb),rumble);
  // Ô cờ vạch đích và vạch xuất phát phát sáng
  float fz=abs(z-finish),chk=mod(floor(x/.9)+floor(z/.9),2.);vec3 goal=mix(vec3(.01),vec3(1.6,1.5,1.1),chk)*step(fz,1.8)*step(ax,5.3);goal+=vec3(1.3,1.2,.8)*step(abs(z),.22)*step(ax,5.3);
  vec3 light=vec3(.16,.17,.24)*(.6+bolt*9.)+horC*.10;
  // Đèn pha của người chơi, hắt neon từ hai lề và biển hiệu
  float hd=z-rider.y,hx=x-rider.x-rider.w*hd*.12;float beam=exp(-pow(hx/(.55+.13*max(hd,0.)),2.))*smoothstep(.2,4.,hd)*exp(-max(hd,0.)/19.);
  light+=vec3(1.,.95,.86)*beam*mix(7.5,3.4,calm)*rider.z;
  float cell=floor(z/17.),cz=(fract(z/17.)-.5)*17.,ra=h1(cell*1.7),rb2=h1(cell*3.1+5.);
  vec3 spill=nB*exp(-(6.4+x)*.62)+nA*exp(-(6.4-x)*.62);
  spill+=(mix(nA,nB,step(.5,ra))*exp(-(6.+x)*.32)*ra+mix(nB,nA,step(.5,rb2))*exp(-(6.-x)*.32)*rb2)*exp(-cz*cz*.03)*1.5*glowPow;
  light+=spill*1.1;
  vec3 c=(base*wear+paint*wear)*light*2.6;
  vec3 view=normalize(cameraPosition-wp);float fr=.045+.955*pow(1.-max(view.y,0.),4.2);
  vec2 rip=(n2.rg-.5)*mix(.030,.008,puddle)*(1.-calm*.6)+vec2(sin(z*2.+time*3.),cos(x*3.-time*2.))*.0012*puddle;
  vec3 ref=mirrorOn>.5?mirrored(rip,mix(3.6,mix(.7,2.6,calm),puddle)):mix(horC,fogC,.5)*.6+spill*.7;
  c+=ref*fr*mix(.34+.35*wet,1.15,puddle)*(1.-rumble*.6)*(1.-calm*.42);
  c+=paint*wear*calm*.35;
  c+=goal*wear*.6+paint*edge*0.;c+=(nB*step(x,0.)+nA*step(0.,x))*(LN(-6.12,.05)+LN(6.12,.05))*mix(2.6,1.5,calm);
  gl_FragColor=vec4(fogged(c,d),1.);}`;
 const landFS=(grid,dune)=>`uniform vec3 lA,lB;void main(){
  float d=distance(wp,cameraPosition);float n=texture2D(noise,wp.xz*.021).r,m=texture2D(noise,wp.xz*.16).g;
  vec3 c=mix(lA,lB,smoothstep(.35,.7,n)*.8+m*.25)*(.35+.5*m);${dune?'c*=.8+.35*sin(wp.x*1.1+wp.z*.7+n*14.);':''}
  c*=vec3(.5)+horC*.55+bolt*5.;float ax=abs(r2.x);c+=(r2.x<0.?nB:nA)*exp(-(ax-6.4)*.22)*.075;
  ${grid?`vec2 q=vec2(r2.x/3.4,r2.y/9.);vec2 f=abs(fract(q)-.5);float w=fwidth(q.x)+fwidth(q.y);float L=smoothstep(.5-.035-w*.6,.5,f.x)+smoothstep(.5-.02-w*.6,.5,f.y);float pulse=.35+.65*pow(.5+.5*sin(r2.y*.05-time*2.4+floor(q.x)*.9),6.);c+=nB*L*pulse*.75*exp(-d*.012);c+=horC*.12*smoothstep(.45,.6,m);`:''}
  gl_FragColor=vec4(fogged(c,d),1.);}`;
 const waterFS=`void main(){
  float d=distance(wp,cameraPosition);vec2 p=wp.xz;vec2 n=texture2D(noise,p*.012+time*.006).rg+texture2D(noise,p*.05-time*.013).gr-1.;
  vec3 view=normalize(cameraPosition-wp);float fr=.03+.97*pow(1.-max(view.y,0.),3.6);
  vec3 sky=mix(zenC,horC,pow(1.-max(view.y,0.),5.)*.9);vec3 ref=mirrorOn>.5?mirrored(n*.035,2.2):sky;
  vec3 c=mix(vec3(.004,.012,.022),zenC*.25,.4)+mix(sky,ref,.8)*fr*.9;
  float g=smoothstep(.36,.75,n.x+n.y);c+=mix(nA,horC,.6)*g*.16*exp(-d*.006);c+=bolt*vec3(.10,.14,.2);
  gl_FragColor=vec4(fogged(c,d),1.);}`;
 // Cao ốc: một hộp instanced, cửa sổ sinh trong shader nên rẻ mà vẫn dày chi tiết.
 const towerMat=()=>new T.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 seed;varying vec3 wp,nw;varying vec2 r2;varying vec4 mp,sd;varying vec3 sz;varying vec3 lp;
  void main(){sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lp=position*sz;nw=normal;sd=seed;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;r2=vec2(0.);mp=vec4(0.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:head+`varying vec3 nw,sz,lp;varying vec4 sd;void main(){
  float d=distance(wp,cameraPosition);float u=abs(nw.x)>.5?lp.z:lp.x,w=abs(nw.x)>.5?sz.z:sz.x,y=lp.y+sz.y*.5;
  vec3 c=vec3(.016,.017,.030)*(.7+.5*sd.x);
  if(nw.y>.5)c*=.4;else{
   vec2 cs=vec2(1.5+sd.y*1.6,2.7+sd.x*1.3),q=vec2(u+w*.5,y)/cs,id=floor(q),f=fract(q);float fw=max(fwidth(q.x),fwidth(q.y));
   float on=step(.60-.2*sd.z,h2(id+sd.xy*91.));float block=step(.42,h2(floor(id/vec2(3.,5.))+sd.yz*37.));
   float win=smoothstep(.12,.12+fw+.01,f.x)*smoothstep(.12,.12+fw+.01,1.-f.x)*smoothstep(.2,.2+fw+.01,f.y)*smoothstep(.18,.18+fw+.01,1.-f.y);
   float k=h2(id*1.7+sd.zx*11.);vec3 lit=k<.55?vec3(1.,.66,.34):k<.8?mix(vec3(.4,.85,1.),nA,.5):mix(vec3(1.,.4,.7),nB,.5);
   float fade=smoothstep(.40,.12,fw);c+=lit*mix(.13,win*on*block*(.45+1.5*h2(id+3.)),fade)*glowPow*(1.-calm*.45);
   c+=vec3(.02,.03,.05)*win*(1.-on);
   float ed=min(u+w*.5,w*.5-u);c+=mix(nA,nB,step(.5,sd.x))*(1.-smoothstep(.10,.22,ed))*step(.62,sd.w)*2.4*(.6+.4*sin(time*1.5+y*.12-sd.y*9.));
   float band=abs(fract(y/(18.+sd.z*16.))-.5)*(18.+sd.z*16.);c+=mix(nB,nA,step(.5,sd.y))*(1.-smoothstep(.12,.3,band))*step(.7,sd.y)*2.2;
   c+=mix(nB,nA,sd.x)*exp(-y*.10)*.20;c+=horC*pow(clamp(y/90.,0.,1.),2.)*.09+bolt*.12;
  }
  gl_FragColor=vec4(fogged(c,d),1.);}`});
 const signMat=(holo)=>new T.ShaderMaterial({uniforms:{...U,map:{value:holo?R3.holoTex:R3.signTex}},transparent:!!holo,depthWrite:!holo,blending:holo?T.AdditiveBlending:T.NormalBlending,side:holo?T.DoubleSide:T.FrontSide,
  vertexShader:`attribute vec4 rect;attribute float sd;varying vec2 v,lv;varying float s;varying vec3 wp;void main(){lv=uv;v=rect.xy+uv*rect.zw;s=sd;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D map;uniform float time,fogD,bolt;uniform vec3 fogC;varying vec2 v,lv;varying float s;varying vec3 wp;${R3.glsl}void main(){
  float d=distance(wp,cameraPosition),f=exp(-fogD*fogD*d*d);vec2 uvs=v;
  ${holo?`uvs.x+=step(.985,h2(vec2(floor(lv.y*40.),floor(time*9.+s*7.))))*.012;vec3 c=texture2D(map,uvs).rgb;float l=.72+.28*sin(lv.y*420.-time*7.);float e=smoothstep(0.,.06,lv.x)*smoothstep(0.,.06,1.-lv.x)*smoothstep(0.,.05,lv.y);float fl=.82+.18*step(.12,fract(sin(floor(time*11.)+s*31.)*43.));
  gl_FragColor=vec4((c*2.3*l+vec3(.02,.05,.08)*e)*fl*e*f,1.);`:`vec3 c=texture2D(map,uvs).rgb;float fl=s>.8?.35+.65*step(.25,fract(sin(floor(time*13.)+s*57.)*91.)):1.;c=c*c*3.6*fl+c*.12;gl_FragColor=vec4(mix(fogC,c,f),1.);`}}`});

 // Nhà cửa, cây, đèn, vách đá: chiếu sáng đơn giản, rẻ hơn nhiều so với PBR dành cho xe và người.
 const sceneryMat=()=>new T.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 col;attribute vec4 mat;uniform float time;uniform vec3 nA;varying vec3 wp,n3,c3;varying vec4 m4;varying vec2 r2;varying vec4 mp;
  void main(){vec3 p=position,n=normal;if(mat.w>2.5){float a=time*1.1;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));p.xy=r*(p.xy-vec2(0.,30.))+vec2(0.,30.);n.xy=r*n.xy;}
   mat4 M=modelMatrix;
   #ifdef USE_INSTANCING
   M=M*instanceMatrix;
   #endif
   vec4 w=M*vec4(p,1.);wp=w.xyz;n3=normalize(mat3(M)*n);c3=mat.w>1.5&&mat.w<2.5?col*nA:col;m4=mat;r2=vec2(0.);mp=vec4(0.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:head+`uniform vec3 sunD,sunC;varying vec3 n3,c3;varying vec4 m4;void main(){float d=distance(wp,cameraPosition);vec3 n=normalize(n3),v=(cameraPosition-wp)/d;
   vec3 amb=mix(zenC*.8,horC*.62,n.y*.5+.5)+vec3(.09,.095,.12);vec3 dif=sunC*max(dot(n,sunD),0.)*.42;
   vec3 rf=reflect(-v,n);float gl=(1.-m4.x);vec3 env=mix(zenC,horC,smoothstep(-.1,.7,rf.y))*.9+mix(nB,nA,step(0.,rf.x))*pow(max(0.,1.-abs(rf.y)),3.)*.35;
   vec3 c=c3*(amb+dif+bolt*3.)*(1.-m4.y*.6)+env*mix(vec3(.05),c3,m4.y)*gl*gl*1.1;c+=c3*m4.z*.7;gl_FragColor=vec4(fogged(c,d),1.);}`});
 // --- Bầu trời: nướng một lần vào texture rồi chỉ còn một lần đọc ---
 function bakeSky(th){
  const size=R3.tier===0?1024:2048,rt=R3.skyRT||(R3.skyRT=new T.WebGLRenderTarget(size,size/2,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping}));
  const kind={coast:0,mount:1,dune:2,city:3,karst:4}[th.ridge],C=h=>({value:R3.col(h)});
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{zen:C(th.zen),mid:C(th.mid),hor:C(th.hor),fog:C(th.fog),nA:C(th.a),nB:C(th.b),sunC:C(th.sun[3]),sun:{value:new T.Vector4(th.sun[0],th.sun[1],th.sun[2],th.sun[4])},kind:{value:kind}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform vec3 zen,mid,hor,fog,nA,nB,sunC;uniform vec4 sun;uniform float kind;${R3.glsl}
   float wrapN(float a,float f,float s){return mix(vn(vec2(a*f,s)),vn(vec2((a-6.2831853)*f,s)),smoothstep(5.2,6.2831853,a));}
   void main(){
    float az=(v.x-.5)*6.2831853,el=(v.y-.5)*3.1415927,a=az+3.1415927,e=max(el,0.);
    vec3 c=mix(hor,mid,smoothstep(0.,.32,e));c=mix(c,zen,smoothstep(.18,.95,e));c+=hor*exp(-e*13.)*.55;
    vec3 dir=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));
    vec2 st=vec2(az*160.,el*170.);float s=h2(floor(st));float tw=smoothstep(.5,.1,length(fract(st)-.5));c+=vec3(.8,.9,1.)*step(.994,s)*tw*smoothstep(.12,.6,e)*1.3;
    vec2 cp=dir.xz/(dir.y+.14)*1.1;float cl=fbm(cp+3.),c2=fbm(cp*2.1+cl*1.6+9.);float cd=smoothstep(.42,.78,cl*.6+c2*.5)*smoothstep(0.,.10,e);
    vec3 under=mix(hor,nB,.25)*(.35+.9*exp(-e*3.4));c=mix(c,mix(zen*.6,under,smoothstep(.35,.75,c2)),cd*.72);
    vec2 sd=vec2((az-sun.x)*cos(el),el-sun.y);float sr=length(sd);float disc=1.-smoothstep(sun.z-.003,sun.z,sr);
    float t=(sd.y+sun.z)/(2.*sun.z);float cut=sun.w>.5?smoothstep(.0,.10,abs(fract(t*7.)-.5)-(.30-.42*t)*.9*step(t,.62)):1.;if(sun.w>.5&&t>.62)cut=1.;
    vec3 sc=mix(mix(hor,nB,.35)*1.5,sunC*2.1,smoothstep(.1,.8,t));if(sun.w<.5)sc=sunC*(1.15+.35*fbm(sd*30.));
    c=mix(c,sc,disc*mix(1.,cut,1.)*.96);c+=sunC*exp(-max(sr-sun.z,0.)*7.)*.30+sunC*exp(-max(sr-sun.z,0.)*24.)*.35;
    // Dãy chân trời ba lớp
    for(int i=0;i<3;i++){
     float fi=float(i),k=1.-fi*.27,h;vec3 tone=mix(mix(fog,hor,.35),zen*.5,.25+fi*.33);
     if(kind>2.5&&kind<3.5||(kind<.5&&i==1)){
      float w=kind<.5?46.:34.+fi*16.,q=a*w/6.2831853*3.,id=floor(q),f=fract(q),r=h1(id*1.37+fi*17.);h=(kind<.5?.018:.035)+pow(r,3.)*(kind<.5?.085:.20)*k;
      if(h1(id+7.)>.62)h*=1.+.22*step(abs(f-.5),.24);if(h1(id+3.)>.8)h+=.03*step(abs(f-.5),.03);
      float m=step(el,h);c=mix(c,tone*.55,m);vec2 g=vec2(f*7.,el*420.);float on=step(.66,h2(floor(g)+id))*step(.2,fract(g.x))*step(.35,fract(g.y));
      c+=mix(vec3(1.,.72,.4),mix(nA,nB,step(.5,r)),step(.62,h2(floor(g)*1.3+id)))*on*m*(.5+.35*fi)*step(.004,el);c+=mix(nA,nB,r)*m*step(.86,h1(id*2.1))*step(abs(f-.06),.04)*1.6;
     }else if(kind>3.5){
      float q=a*(7.+fi*3.),id=floor(q),f=fract(q)-.5,r=h1(id*2.3+fi*9.);float w=.28+.2*r;h=(.05+.20*r)*k*pow(max(0.,1.-pow(abs(f)/w,2.6)),.55)+.012+.014*wrapN(a,30.,fi);c=mix(c,tone*(.75+.2*vn(vec2(a*60.,el*90.))),step(el,h));
     }else{
      float f0=kind>1.5?2.2:4.+fi*2.;h=(wrapN(a,f0,fi*3.+kind)*.55+wrapN(a,f0*2.7,fi*5.+1.)*.28+wrapN(a,f0*8.,fi+9.)*(kind>1.5?.02:.12))*(kind>1.5?.12:kind<.5?.13:.24)*k;
      float m=1.-smoothstep(h-.0015,h,el);c=mix(c,tone*(.8+.25*vn(vec2(a*40.,el*70.))),m);
      if(kind<1.5){vec2 g=vec2(a*230.,el*330.);c+=vec3(1.,.75,.4)*step(.985,h2(floor(g)+fi))*m*step(el,.05)*.9;}
     }
    }
    c=mix(c,fog*1.05,exp(-max(el,0.)*26.)*.80);if(el<0.)c=fog;gl_FragColor=vec4(c,1.);}`});
  R3.pass(m,rt);R3.gl.setRenderTarget(null);m.dispose();return rt
 }
 const skyMat=()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:null},bolt:U.bolt,yaw:{value:0},time:R3.uTime},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:'varying vec3 d;uniform sampler2D t;uniform float bolt;void main(){vec3 n=normalize(d);float a=atan(n.x,-n.z);vec2 q=vec2(a/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5);vec3 c=textureLod(t,q,0.).rgb;c+=bolt*vec3(.5,.62,.9)*(.35+c);gl_FragColor=vec4(c,1.);}'});
 function envFor(th){
  const s=new T.Scene(),box=(c,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:R3.col(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.background=R3.col(th.zen).lerp(R3.col(th.mid),.35).multiplyScalar(.55);
  box(th.a,5,3,9,9,2,-1);box(th.b,5,3,9,-9,2,-1);box(th.hor,2.6,26,3,0,1.2,-12);box('#dfeaff',2.4,7,2.2,0,9,1);box(th.a,3,1.2,6,5,4,9);box(th.b,3,1.2,6,-5,4,9);box('#ffffff',1.6,9,.7,0,5,10);box(th.fog,.6,30,30,0,-9,0);
  const p=new T.PMREMGenerator(R3.gl),rt=p.fromScene(s,.03);p.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return rt
 }

 // --- Xếp cảnh ---
 R3.buildWorld=(race,level)=>{
  noiseTex();R3.makeSigns();
  const old=R3.stage;if(old){R3.scene.remove(old.root);old.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own)o.geometry.dispose()});old.env.dispose()}
  const th=R3.themes[level],path=new Path(race),root=new T.Group(),S=R3.stage={level,th,path,root,chunks:[],len:race.stage.len};R3.scene.add(root);
  U.fogC.value.set(th.fog);U.fogD.value=th.fogD;U.nA.value.set(th.a);U.nB.value.set(th.b);U.horC.value.set(th.hor);U.zenC.value.set(th.zen);U.wet.value=th.wet;U.finish.value=race.stage.len;U.calm.value=R3.calm?1:0;U.glowPow.value=[4,7].includes(level)?1.15:.8;
  R3.scene.fog=new T.FogExp2(th.fog,th.fogD);S.env=envFor(th);R3.scene.environment=S.env.texture;R3.scene.environmentIntensity=1.15*th.amb;
  R3.sun.color.set(th.sun[3]).lerp(R3.col(th.hor),.4);R3.sun.intensity=1.5*th.amb;R3.sun.position.set(sin(th.sun[0])*40,18+th.sun[1]*40,-cos(th.sun[0])*40);R3.hemi.color.set(th.hor);R3.hemi.groundColor.set(th.zen);R3.hemi.intensity=.75*th.amb;
  R3.sky.material.uniforms.t.value=bakeSky(th).texture;R3.mFinal.uniforms.lift.value.set(th.b).lerp(R3.col(th.zen),.5);
  U.sunD.value.copy(R3.sun.position).normalize();U.sunC.value.copy(R3.sun.color).multiplyScalar(th.amb);
  const mats=S.mats={prop:R3.mProp,scenery:R3.mScenery||(R3.mScenery=sceneryMat()),road:surf(roadFS),tower:R3.mTower||(R3.mTower=towerMat()),sign:R3.mSign||(R3.mSign=signMat(false)),holo:R3.mHolo||(R3.mHolo=signMat(true))};
  mats.prop.userData.neon.value.set(th.a);
  const surface=(geo,m,layer=1)=>{const o=new T.Mesh(geo,m);o.userData.own=true;o.layers.set(layer);o.frustumCulled=false;root.add(o);return o};
  surface(path.ribbon(-80,S.len+620,4,[[-6.3,0],[-3,0],[0,0],[3,0],[6.3,0]]),mats.road);
  const land=surf(landFS(!!th.grid,th.ridge==='dune'));land.uniforms={...U,lA:{value:R3.col(th.land)},lB:{value:R3.col(th.land2)}};
  // Nền xa đi theo người chơi: nước hoặc đất
  const far=new T.PlaneGeometry(2600,2600,1,1);far.rotateX(-PI/2);far.setAttribute('rd',new T.Float32BufferAttribute([80,0,80,0,80,0,80,0],2));
  S.base=surface(far,th.base==='water'?surf(waterFS):land);S.base.position.y=th.base==='water'?-1.1:-.32;
  const side={0:[0,1],3:[0,1],5:[0,0],7:[0,0]}[level]||[1,1];
  if(th.base==='water'||side[0])for(const s of [-1,1])if(side[s<0?0:1])surface(path.ribbon(-80,S.len+620,6,s<0?[[-130,-.15],[-30,-.08],[-6.3,-.03]]:[[6.3,-.03],[30,-.08],[130,-.15]]),land);
  // Dải phân cách có đèn chạy dọc hai bên
  const rail=(s,prof,o)=>{const g=path.ribbon(-80,S.len+620,5,prof);const n=g.attributes.position.count,c=R3.col(o.c),cs=new Float32Array(n*3),ms=new Float32Array(n*4);for(let i=0;i<n;i++){cs.set([c.r,c.g,c.b],i*3);ms.set([o.r,o.m||0,o.g||0,0],i*4)}g.setAttribute('col',new T.BufferAttribute(cs,3));g.setAttribute('mat',new T.BufferAttribute(ms,4));surface(g,mats.scenery,0)};
  for(const s of [-1,1]){
   const w=x=>x*s,f=a=>s>0?a:a.slice().reverse();
   rail(s,f([[w(6.32),0],[w(6.42),.34],[w(6.5),.80],[w(6.74),.80],[w(6.95),0]]),{c:'#1b1e2a',r:.55,m:.3});
   rail(s,f([[w(6.44),.40],[w(6.455),.47]]),{c:s<0?th.b:th.a,r:.5,g:5});rail(s,f([[w(6.5),.81],[w(6.6),.81]]),{c:s<0?th.b:th.a,r:.5,g:2.6});
   if(th.base==='water'&&!side[s<0?0:1])rail(s,f([[w(6.95),0],[w(8.8),0],[w(8.9),-2.4]]),{c:'#12141d',r:.7});
   if([4,7].includes(level)||(level===0&&s>0))rail(s,f([[w(6.95),.12],[w(9.3),.14],[w(9.3),0]]),{c:'#1d1f2b',r:.35,m:.2});
  }
  if(level===7)for(const s of [-1,1]){ // Thân rồng uốn hai bên cầu
   const M=new R3.Mesher(),pts=[],rad=[],p={};for(let z=-40;z<S.len+60;z+=1.5){path.at(z,s*9.6,1.8+3.4*(.5+.5*sin(z/13)),p);pts.push([p.x,p.y,p.z]);rad.push(.75)}
   const n0=M.c.length;M.tube(pts,rad,{c:'#ffab1a',r:.3,m:.75,g:.42},12,false);for(let i=n0;i<M.c.length;i+=18){const k=i/18,ring=Math.floor(k/24),seg=Math.floor(k/2)%12,v=(ring+seg)%2?1:.38;for(let j=0;j<18;j++)M.c[i+j]*=v}
for(let i=0;i<pts.length;i+=3){M.add(new T.ConeGeometry(.28,1.1,4),{c:'#ff5a1a',r:.5,g:1.7},xf(pts[i][0],pts[i][1]+1.05,pts[i][2]));}
   const o=new T.Mesh(M.build(),mats.scenery);o.userData.own=true;o.frustumCulled=false;root.add(o)
  }
  place(S,race);R3.applyTier?.();return S
 };
 function place(S,race){
  const {path,level,mats}=S,R=R3.rand(level*919+31),bins=new Map(),p={},low=R3.tier===0;
  const bin=(z,k)=>{const c=Math.max(0,Math.floor((z+80)/CHUNK));let b=bins.get(c);if(!b)bins.set(c,b={});return b[k]||(b[k]=[])};
  const q=new T.Quaternion(),e=new T.Euler();
  // face: 'in' quay vào đường, 'back' quay về phía người chơi
  const put=(k,z,x,{y=0,s=1,sx=s,sy=s,sz=s,face='in',turn=0,extra}={})=>{
   path.at(z,x,y,p);const ry=(face==='in'?(x<0?PI/2:-PI/2):0)-p.h+turn;q.setFromEuler(e.set(0,ry,0));
   bin(z,k).push({m:new T.Matrix4().compose(V(p.x,p.y,p.z),q,V(sx,sy,sz)),extra})
  };
  const vert=(i)=>[i/16+.001,.5+.004,1/16-.002,.492],wide=i=>[(i%4)/4+.002,.375-(i>>2)*.125+.004,.246,.117],end=S.len+420;
  const sign=(z,x,y,h=3.4)=>{put('sign',z,x,{y,sx:h*.25,sy:h,face:'back',extra:[...vert(Math.floor(R()*16)),R()]});if(level===4)put('sign',z,x,{y,sx:h*.25,sy:h,face:'back',turn:PI,extra:[...vert(Math.floor(R()*16)),R()]});put('signpost',z,x,{y,sx:h*.25/1.25,sy:h/4.9,face:'back'})};
  const board=(t,z,x,y,w,face='back')=>put('sign',z,x,{y,sx:w,sy:w*.25,face,extra:[...wide(R3.signIndex[t]),0]});
  const holo=(z,x,y,h,i=Math.floor(R()*4))=>put('holo',z,x,{y:y+h/2,sx:h/2,sy:h,face:'back',turn:(x<0?.35:-.35),extra:[i/4,0,.25,1,R()]});
  const tower=(z,x,w,h,d)=>{put('tower',z,x,{y:h/2-1,sx:d,sy:h,sz:w,extra:[R(),R(),R(),R()]});if(R()>.45)put('tower',z,x,{y:h+h*.11-1,sx:d*.62,sy:h*.24,sz:w*.62,extra:[R(),R(),R(),R()]})};
  const street=(s,z0,z1,gap=0)=>{for(let z=z0;z<z1;z+=4.55){if(R()<gap||R()<[.35,.1,0][R3.tier]){z+=2;continue}put('house'+Math.floor(R()*4),z,s*(9.4+R()*.5),{sy:.92+R()*.22});if(R()>.52)sign(z+1.9,s*(8.05+R()*.5),4.2+R()*4,2.6+R()*1.8);if(R()>.9)board(['TRÀ SỮA 24H','VÁ XE TẠI CHỖ','ĐỘ XE CHÍNH HÃNG','HỦ TIẾU GÕ','TẠP HÓA CÔ BA','NƯỚC MÍA SIÊU SẠCH','ĂN ĐÊM','QUÁN ỐC NEON'][Math.floor(R()*8)],z,s*9.2,3.4,4.1,'in')}};
  const skyline=(s,z0,z1,near=26,tall=1)=>{for(let z=z0;z<z1;z+=15+R()*12){tower(z,s*(near+R()*18),11+R()*10,(22+R()*R()*85)*tall,11+R()*10);if(!low||R()>.5)tower(z+6,s*(near+36+R()*40),16+R()*14,(45+R()*110)*tall,16+R()*12)}};
  if(level===4){for(const s of [-1,1]){street(s,-70,end,.05);skyline(s,-70,end,24)}for(let z=60;z<end;z+=64)put('lanterns',z,0,{face:'back'});for(let z=90;z<end;z+=105+R()*60)holo(z,(R()<.5?-1:1)*(15+R()*5),13+R()*8,15+R()*8)}
  if(level===0){street(1,-70,end,.16);skyline(1,-70,end,27,.8);for(let z=-60;z<end;z+=11.5){put('palm',z,7.9,{s:.8+R()*.25,turn:R()*6});if(R()>.4)put('palm',z+4,-7.5,{s:.72+R()*.2,turn:R()*6,y:-.4})}for(let z=60;z<end;z+=120)put('boat',z,-38-R()*50,{y:-1.2,turn:R()*6,s:1.2});for(let z=140;z<end;z+=230)holo(z,-19,1,17)}
  if(level===7){for(const s of [-1,1])for(let z=-60;z<end;z+=26+R()*14){tower(z,s*(62+R()*46),14+R()*12,30+R()*R()*110,14+R()*12)}for(let z=60;z<end;z+=150)put('boat',z,(R()<.5?-1:1)*(26+R()*22),{y:-1.2,turn:R()*6});for(let z=170;z<end;z+=240)holo(z,(R()<.5?-1:1)*24,3,24,2)}
  if(level===1||level===3){for(const s of [-1,1]){if(level===3&&s<0)continue;for(let z=-70;z<end;z+=low?8:4.6)put('pine',z+R()*3,s*(9+R()*R()*46),{s:.75+R()*.75,turn:R()*6})}}
  if(level===1)for(let z=60;z<end;z+=70+R()*60)put('greenhouse',z,(R()<.5?-1:1)*(24+R()*14),{s:.9+R()*.3});
  if(level===3){for(let z=-60;z<end;z+=17){const s=.9+R()*.6;put('cliff',z,9+s*11.5+R()*5,{s,sy:1.3+R(),turn:R()*6})};for(let z=60;z<end;z+=160)put('boat',z,-50-R()*50,{y:-1.2,turn:R()*6,s:1.3})}
  if(level===2){for(let z=-60;z<end;z+=low?26:16)for(const s of [-1,1]){const k=.8+R()*1.3;put('dune',z+R()*10,s*(10+k*16+R()*36),{s:k,turn:R()*6,y:-.6})};for(let z=-40;z<end;z+=13)put('rock',z,(R()<.5?-1:1)*(8.8+R()*8),{s:.4+R()*.7,turn:R()*6});for(let z=60;z<end;z+=95)put('turbine',z,(R()<.5?-1:1)*(32+R()*50),{face:'back',turn:R()*.4-.2});for(let z=20;z<end;z+=75)put('palm',z,(R()<.5?-1:1)*(8.6+R()*3),{s:.75,turn:R()*6})}
  if(level===5||level===6)for(const s of [-1,1])for(let z=-60;z<end;z+=(level===5?46:78)+R()*34)put('karst',z,s*(30+R()*62),{s:.75+R()*1.1,sy:.8+R()*1.1,turn:R()*6,y:level===5?-1.5:-.6});
  if(level===5)for(let z=30;z<end;z+=78)put('boat',z,(R()<.5?-1:1)*(16+R()*30),{y:-1.2,turn:R()*6});
  if(level===6){for(let z=20;z<end;z+=52)put('palm',z,(R()<.5?-1:1)*(8.4+R()*4),{s:.85,turn:R()*6});for(let z=120;z<end;z+=200)holo(z,(R()<.5?-1:1)*22,1,16,0)}
  if(level===8){for(let z=-60;z<end;z+=low?20:13)for(const s of [-1,1]){const k=.8+R()*1.1;put('mound',z+R()*6,s*(10+k*10.5+R()*30),{s:k,y:-.6,turn:R()*6})};for(let z=-50;z<end;z+=8.5)for(const s of [-1,1])if(R()>.25)put('blossom',z+R()*4,s*(8.4+R()*2.6),{s:.95+R()*.5,turn:R()*6})}
  if(level===9){for(const s of [-1,1])for(let z=-60;z<end;z+=11.5){const k=.8+R()*.8;put('cliff',z+R()*4,s*(8.6+k*11.5+R()*5),{s:k,sy:1.6+R()*1.9,turn:R()*6})};for(let z=0;z<end;z+=14)put('rock',z,(R()<.5?-1:1)*(8+R()*3),{s:.35+R()*.6,turn:R()*6})}
  // Đèn đường, cổng bảng điện, đường hầm, biển cua
  for(let z=-60,i=0;z<end;z+=34,i++)if(level!==8||i%2)put('lamp',z,(i%2?1:-1)*7.15);
  const names=['GIẢM TỐC ĐỘ','CẢNH BÁO','ĂN ĐÊM','GIẢM TỐC ĐỘ'];let g=0;
  for(let z=330;z<S.len-160;z+=430,g++){put('gantry',z,0,{face:'back'});path.at(z,0,0,p);board(names[g%4],z-.45,0,7.1,8.4)}
  for(const [z,t] of [[0,'XUẤT PHÁT'],[S.len,'ĐÍCH']]){put('gantry',z,0,{face:'back'});board(t,z-.45,0,7.1,8.4)}
  if([3,9,1].includes(level))for(let t=0;t<(level===1?1:3);t++){const z0=S.len*(.24+t*.27);for(let z=z0;z<z0+(level===1?70:150);z+=12){put('ring',z,0,{face:'back'});if(level!==1)put('tunnel',z,0,{face:'back'})}}
  if(level===4)for(const f of [.35,.72])for(let z=S.len*f;z<S.len*f+90;z+=10)put('ring',z,0,{face:'back'});
  for(let z=60,last=0;z<S.len;z+=12){const b=race.bend(z);if(abs(b)>.0032&&z-last>=12){last=z;board(b>0?'›››››':'‹‹‹‹‹',z,b>0?-7.4:7.4,1.75,3)}}
  const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(1,1,1);
  for(const [c,kinds] of bins){
   const group=new T.Group();group.userData.c=c;S.root.add(group);S.chunks.push(group);
   for(const k in kinds){
    const L=kinds[k],spec=k==='sign'||k==='holo'||k==='tower';let g=spec?(k==='tower'?cube:plane).clone():R3.prop(k);
    if(spec){const w=k==='tower'?4:5,a=new Float32Array(L.length*(w===4?4:4)),b=new Float32Array(L.length);L.forEach((o,i)=>{a.set(o.extra.slice(0,4),i*4);if(w===5)b[i]=o.extra[4]});g.setAttribute(k==='tower'?'seed':'rect',new T.InstancedBufferAttribute(a,4));if(w===5)g.setAttribute('sd',new T.InstancedBufferAttribute(b,1))}
    const o=new T.InstancedMesh(g,spec?mats[k]:mats.scenery,L.length);L.forEach((x,i)=>o.setMatrixAt(i,x.m));o.userData.own=spec;o.userData.kind=k;o.frustumCulled=false;if(k==='holo')o.renderOrder=3;group.add(o)
   }
  }
 }
 R3.updateChunks=z=>{const S=R3.stage,c=R3.chunkNow=(z+80)/CHUNK,ahead=[1.15,1.35,1.75][R3.tier];for(const g of S.chunks)g.visible=g.userData.c+1>c-.12&&g.userData.c<c+ahead};
 R3.setupScene=()=>{
  if(R3.scene)return;const s=R3.scene=new T.Scene();
  R3.sun=new T.DirectionalLight('#fff',1.5);R3.hemi=new T.HemisphereLight('#fff','#000',.7);s.add(R3.sun,R3.sun.target,R3.hemi);
  R3.mProp=R3.propMaterial();R3.sky=new T.Mesh(new T.SphereGeometry(10,24,16),skyMat());R3.sky.frustumCulled=false;R3.sky.renderOrder=-10;s.add(R3.sky)
 }
}
