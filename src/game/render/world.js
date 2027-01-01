// Dựng thế giới của một chặng: đường cong thật, mặt đường phản chiếu, nhà cửa, bầu trời.
{
 const T=THREE,{xf,V}=R3,BACK=90;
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
 const U=R3.U={time:R3.uTime,fogC:{value:new T.Color()},fogD:{value:.005},nA:{value:new T.Color()},nB:{value:new T.Color()},mirror:{value:null},mirrorM:{value:new T.Matrix4()},mirrorOn:{value:1},rider:{value:new T.Vector4()},wet:{value:.8},horC:{value:new T.Color()},zenC:{value:new T.Color()},bolt:{value:0},finish:{value:0},noise:{value:null},glowPow:{value:1},calm:{value:0},sunD:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color()},skyA:{value:new T.Color()},gndA:{value:new T.Color()},roadA:{value:new T.Color()},roadB:{value:new T.Color()},dustC:{value:new T.Color()},dustK:{value:0},neonK:{value:1}};
 const head=`uniform float time,fogD,mirrorOn,wet,bolt,finish,glowPow,calm;uniform vec3 fogC,nA,nB,horC,zenC,skyA,gndA,sunC,sunD,roadA,roadB,dustC;uniform float dustK,neonK;uniform sampler2D mirror,noise;uniform vec4 rider;varying vec3 wp;varying vec2 r2;varying vec4 mp;`+R3.glsl+`
  vec3 fogged(vec3 c,float d){float f=1.-exp(-fogD*fogD*d*d);return mix(c,fogC*(1.+bolt*1.4),f);}
  vec3 mirrored(vec2 n,float lod){vec2 q=mp.xy/mp.w+n;return textureLod(mirror,q,lod).rgb;}`;
 const surfVS=`attribute vec2 rd;uniform mat4 mirrorM;varying vec3 wp,n3;varying vec2 r2;varying vec4 mp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;n3=normal;r2=rd;mp=mirrorM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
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
  float grain=texture2D(noise,r2*1.7).g,streak=texture2D(noise,vec2(x*.31,z*.012)).r;vec3 base=mix(roadA,roadB,clamp(.5+(grain-.5)*1.1*exp(-d*.035)+(streak-.5)*1.3,0.,1.))*(.84+.26*n1.b);base*=1.-puddle*.55;float du=dustK*smoothstep(.42,.72,n1.r*.72+streak*.22+grain*.10+ax*.055);base=mix(base,dustC*(.78+.3*grain),du*.92);
  // Nhịp cho mắt thấy đường trôi: mảng vá, vệt dài và khe ngang đi qua dưới bánh xe. Tắt dần khi quá xa để không lấp lánh.
  float nearK=exp(-d*.030),pid=floor(z/7.)+floor((x+6.3)/2.52)*31.,ph=h1(pid*1.37);base*=1.-nearK*.34*step(.66,ph)*step(.10,fract(z/7.))*smoothstep(0.,.06,fract((x+6.3)/2.52));
  base*=1.+nearK*.55*(texture2D(noise,vec2(x*.34,z*.050)).g-.5)+nearK*.32*(texture2D(noise,vec2(x*1.3,z*.42)).b-.5);
  base*=1.-nearK*.5*(1.-smoothstep(.10-az,.16+az,abs(fract(z/11.)-.5)*11.));
  float tyre=exp(-pow((ax-1.26)/.34,2.))+exp(-pow((ax-3.78)/.34,2.));base*=1.-.28*tyre;
  float seam=smoothstep(.06,.0,abs(fract(z/22.+n1.b*.02)-.5)*22.-.02)*.4;base*=1.-seam;
  // Dịu mắt: vũng nước ít hơn, phản chiếu mềm và đều, vạch kẻ rõ hơn.
  puddle*=1.-calm*.55;float wear=(.45+.55*smoothstep(.25,.6,n2.r))*(1.-du*.72);
  float dash=1.-smoothstep(5.-az,5.+az,mod(z,9.));
  #define LN(c,w) (1.-smoothstep(w-aa,w+aa,abs(x-(c))))
  float white=(LN(-2.52,.075)+LN(2.52,.075))*dash,edge=LN(-5.12,.07)+LN(5.12,.07),yel=LN(-.12,.05)+LN(.12,.05);
  base*=mix(1.,.55+.45*smoothstep(.2,.6,n2.r),.5);vec3 paint=vec3(.42,.46,.52)*white+vec3(.42,.46,.52)*edge+vec3(.75,.46,.05)*yel;
  float rumble=smoothstep(5.36,5.42,ax)*(1.-smoothstep(5.94,6.,ax));float rb=step(.5,fract(z/4.));
  base=mix(base,mix(vec3(.05),mix(vec3(.55,.52,.5),mix(nB,nA,step(0.,x))*.16,neonK),rb),rumble);
  // Ô cờ vạch đích và vạch xuất phát phát sáng
  float fz=abs(z-finish),chk=mod(floor(x/.9)+floor(z/.9),2.);vec3 goal=mix(vec3(.01),vec3(1.6,1.5,1.1),chk)*step(fz,1.8)*step(ax,5.3);goal+=vec3(1.3,1.2,.8)*step(abs(z),.22)*step(ax,5.3);
  vec3 light=skyA*.34+sunC*max(sunD.y,0.)*.22+vec3(bolt*1.4)+horC*.04;
  // Đèn pha của người chơi, hắt neon từ hai lề và biển hiệu
  float hd=z-rider.y,hx=x-rider.x-rider.w*hd*.12;float beam=exp(-pow(hx/(.55+.13*max(hd,0.)),2.))*smoothstep(.2,4.,hd)*exp(-max(hd,0.)/19.);
  light+=vec3(1.,.95,.86)*beam*mix(7.5,3.4,calm)*rider.z*clamp(1.3-skyA.g*1.3,.12,1.);
  float cell=floor(z/17.),cz=(fract(z/17.)-.5)*17.,ra=h1(cell*1.7),rb2=h1(cell*3.1+5.);
  vec3 spill=nB*exp(-(6.4+x)*.62)+nA*exp(-(6.4-x)*.62);
  spill+=(mix(nA,nB,step(.5,ra))*exp(-(6.+x)*.32)*ra+mix(nB,nA,step(.5,rb2))*exp(-(6.-x)*.32)*rb2)*exp(-cz*cz*.03)*1.5*glowPow;
  light+=spill*1.1*neonK;
  vec3 c=(base+paint*wear)*light*2.6;
  // Đinh phản quang trên vạch: điểm sáng lướt qua đều đều, nhanh chậm thấy ngay
  float sz=abs(fract(z/4.5)-.5)*4.5,sx=min(abs(ax-2.52),abs(ax-5.12)),stud=(1.-smoothstep(.16,.24+az,sz))*(1.-smoothstep(.05,.09+aa,sx))*exp(-d*.022);c+=mix(vec3(1.25,1.05,.55),mix(nB,nA,step(0.,x))*1.5,step(3.8,ax))*stud*1.5;
  vec3 view=normalize(cameraPosition-wp);float fr=.045+.955*pow(1.-max(view.y,0.),4.2);
  vec2 rip=(n2.rg-.5)*mix(.030,.008,puddle)*(1.-calm*.6)+vec2(sin(z*2.+time*3.),cos(x*3.-time*2.))*.0012*puddle;
  vec3 ref=mirrorOn>.5?mirrored(rip,mix(3.6,mix(.7,2.6,calm),puddle)):mix(horC,fogC,.5)*.6+spill*.7;
  c+=ref*fr*mix(.10+.6*wet,1.15,puddle)*(1.-rumble*.6)*(1.-calm*.42)*(1.-du);
  c+=paint*wear*calm*.35;
  c+=goal*wear*.6+paint*edge*0.;c+=(nB*step(x,0.)+nA*step(0.,x))*(LN(-6.12,.05)+LN(6.12,.05))*mix(2.6,1.5,calm)*neonK;
  gl_FragColor=vec4(fogged(c,d),1.);}`;
 // Mặt đất theo từng nơi. vh = độ cao tại điểm đó, n3 = pháp tuyến thật của địa hình.
 const landFS=kind=>`uniform vec3 lA,lB;varying vec3 n3;void main(){
  float d=distance(wp,cameraPosition),ax=abs(r2.x),n=texture2D(noise,wp.xz*.021).r,m=texture2D(noise,wp.xz*.16).g,k=texture2D(noise,wp.xz*.9).g;vec3 N=normalize(n3);float near=exp(-d*.022);
  vec3 c=mix(lA,lB,smoothstep(.35,.7,n)*.75+(m-.5)*.6);float glow=0.;
  ${{
   beach:`float wetS=smoothstep(-.35,-1.15,wp.y);c*=.86+.28*mix(m,k,near);c=mix(c,c*vec3(.52,.47,.46),wetS);float foam=smoothstep(.16,.0,abs(wp.y+1.02+.12*sin(wp.z*.09+time*.8)+.16*(m-.5)));c=mix(c,vec3(.95),foam*smoothstep(.35,.6,m+.15));if(r2.x>0.||ax<9.2){vec2 q=abs(fract(wp.xz*.5)-.5);c=mix(vec3(.42,.36,.36),vec3(.55,.48,.46),step(.5,h2(floor(wp.xz*.5))))*(.85+.3*k)*(1.-.35*smoothstep(.45,.5,max(q.x,q.y))*near);}`,
   forest:`float leaf=smoothstep(.5,.62,k*.6+m*.5);c=mix(vec3(.12,.085,.045),c,.35+.65*smoothstep(.3,.6,n+m*.3));c*=.7+.55*leaf;c+=vec3(.10,.07,.02)*smoothstep(.62,.7,k)*near;`,
   sand:`float rip=sin(dot(wp.xz,vec2(1.9,1.15))+n*16.+wp.y*2.2);c*=.93+.12*rip*exp(-d*.03)+.10*(m-.5);c=mix(c*.72,c*1.12,smoothstep(.55,.98,N.y));`,
   cliff:`float rock=smoothstep(.80,.62,N.y+(m-.5)*.35);vec3 st=mix(vec3(.23,.24,.24),vec3(.40,.40,.37),m)*(.75+.35*sin(wp.y*2.1+n*9.));c=mix(c*(.65+.6*k),st,rock);c=mix(c,vec3(.12,.2,.07),.4*(1.-rock)*smoothstep(.4,.6,m));`,
   canyon:`float rock=smoothstep(.93,.74,N.y+(m-.5)*.3);float str=.72+.24*sin(wp.y*1.35+n*7.+m*2.)+.2*(k-.5);vec3 st=mix(vec3(.26,.25,.27),vec3(.54,.50,.47),smoothstep(.3,.7,m*.6+n*.5))*str;vec3 gr=mix(vec3(.17,.20,.08),vec3(.36,.34,.14),m)*(.7+.6*k);float fl=smoothstep(.56,.62,n)*smoothstep(.45,.6,k+m*.25);gr=mix(gr,vec3(.80,.36,.54),fl*.75);c=mix(gr,st,rock);`,
   pave:`vec2 q=abs(fract(wp.xz*.8)-.5);c*=.8+.5*step(.5,h2(floor(wp.xz*.8)))*.4+.3*k;c*=1.-.4*smoothstep(.44,.5,max(q.x,q.y))*near;glow=1.;`,
   rice:`vec2 g=vec2((ax-7.)/11.,r2.y/17.+step(0.,r2.x)*.37);vec2 id=floor(g),f=abs(fract(g)-.5);float edge=max(f.x*11.,f.y*17.)-vec2(5.5,8.5).x;float dk=smoothstep(.46,.485,f.x)+smoothstep(.472,.488,f.y);float t=h2(id+7.*step(0.,r2.x));
    float rows=.5+.5*sin(r2.x*7.5+m*2.),tuft=mix(.5,k,near);vec3 young=vec3(.22,.46,.06),ripe=vec3(.86,.60,.10),mid=vec3(.50,.60,.09);vec3 v=normalize(cameraPosition-wp);vec3 mir=mix(horC,zenC,.35)*.8;
    c=t<.22?mix(mir,young*.8,step(.72,rows)*step(.42,tuft)*near):t<.5?young*(.62+.38*rows+.5*(tuft-.5)):t<.8?ripe*(.66+.3*rows+.6*(tuft-.5)):mid*(.62+.36*rows+.5*(tuft-.5));c=mix(c,vec3(.30,.27,.10)*(.7+.6*m),clamp(dk,0.,1.));if(ax<8.4)c=mix(vec3(.26,.34,.09),vec3(.42,.36,.18),m)*(.7+.6*k);`,
   tea:`float t=wp.y*.95+ax*.42+n*1.4;float f=abs(fract(t)-.5)*2.;float bush=sqrt(max(0.,1.-f*f*1.05));float aw=smoothstep(.0,.5,fwidth(t));bush=mix(bush,.62,aw);c=mix(vec3(.10,.075,.04),mix(lA,lB,.25+.75*bush*(.55+.6*k)),smoothstep(.25,.5,bush))*(.45+.68*bush);c+=vec3(.12,.18,.03)*smoothstep(.75,1.,bush)*near*step(.55,k);if(ax<8.2)c=mix(vec3(.36,.24,.14),vec3(.2,.34,.1),smoothstep(.4,.6,m))*(.7+.5*k);`,
   none:``}[kind]}
  vec3 L=mix(gndA,skyA,N.y*.5+.5)*.62+sunC*max(dot(N,sunD),0.)*.62+bolt*1.6;c*=L;
  if(glow>.5||neonK>.4){c+=c*2.2*spillAt()*neonK;c+=spillAt()*.012*neonK;}
  gl_FragColor=vec4(fogged(c,d),1.);}`.replace('void main(){','vec3 spillAt(){float a=abs(r2.x);return (r2.x<0.?nB:nA)*exp(-(a-6.4)*.2);}\nvoid main(){');
 const waterFS=`uniform vec3 deep;void main(){
  float d=distance(wp,cameraPosition);vec2 p=wp.xz;vec2 n=texture2D(noise,p*.012+time*.006).rg+texture2D(noise,p*.05-time*.013).gr-1.;
  vec3 view=normalize(cameraPosition-wp);float fr=.03+.97*pow(1.-max(view.y,0.),3.6);
  vec3 sky=mix(zenC,horC,pow(1.-max(view.y,0.),5.)*.9);vec3 ref=mirrorOn>.5?mirrored(n*.035,2.2):sky;
  vec3 c=deep*(.55+.6*n.x*n.x)*(skyA*.9+sunC*.35)+mix(sky,ref,.8)*fr*.9*mix(vec3(1.),deep/max(max(deep.r,max(deep.g,deep.b)),.02)*1.1,.62*(1.-neonK));
  float g=smoothstep(.36,.75,n.x+n.y);c+=mix(nA*neonK,horC,.7)*g*.2*exp(-d*.006);c+=bolt*vec3(.10,.14,.2);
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
  fragmentShader:head+`varying vec3 n3,c3;varying vec4 m4;void main(){vec3 c3k=c3;float d=distance(wp,cameraPosition);vec3 n=normalize(n3),v=(cameraPosition-wp)/d;
   if(m4.x>.79){vec2 tq=vec2(wp.x*.8+wp.z*.6,wp.y*.9+wp.x*.2);float tx=texture2D(noise,tq*.11).b*.5+texture2D(noise,tq*.47).g*.5;c3k*=.62+.76*tx;}vec3 amb=mix(gndA,skyA,n.y*.5+.5)*.74;float nl=dot(n,sunD);vec3 dif=sunC*max(nl,0.)*.86;
   vec3 rf=reflect(-v,n);float gl=(1.-m4.x);vec3 env=mix(gndA*.5,mix(horC,zenC,clamp(rf.y,0.,1.)),smoothstep(-.1,.25,rf.y))*.9+mix(nB,nA,step(0.,rf.x))*pow(max(0.,1.-abs(rf.y)),3.)*.35*neonK;
   float rim=pow(1.-max(dot(n,v),0.),3.);
   vec3 c=c3k*(amb+dif+bolt*1.6)*(1.-m4.y*.6)+env*mix(vec3(.05),c3k,m4.y)*gl*gl*1.1+c3k*skyA*rim*.35;c+=c3k*m4.z*mix(.7,.42,clamp(skyA.g*1.2-.2,0.,1.));gl_FragColor=vec4(fogged(c,d),1.);}`});
 // --- Bầu trời: nướng một lần vào texture rồi chỉ còn một lần đọc ---
 function bakeSky(th){
  const size=R3.tier===0?1024:2048,rt=R3.skyRT||(R3.skyRT=new T.WebGLRenderTarget(size,size/2,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping}));
  const kind={coast:0,mount:1,dune:2,city:3,karst:4}[th.ridge],C=h=>({value:R3.col(h)});
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{zen:C(th.zen),mid:C(th.mid),hor:C(th.hor),fog:C(th.fog),nA:C(th.a),nB:C(th.b),star:{value:clamp(1.2-R3.col(th.zen).g*30-R3.col(th.mid).g*3,0,1)},sunC:C(th.sun[3]),sun:{value:new T.Vector4(th.sun[0],th.sun[1],th.sun[2],th.sun[4])},kind:{value:kind}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform float star;uniform vec3 zen,mid,hor,fog,nA,nB,sunC;uniform vec4 sun;uniform float kind;${R3.glsl}
   float wrapN(float a,float f,float s){return mix(vn(vec2(a*f,s)),vn(vec2((a-6.2831853)*f,s)),smoothstep(5.2,6.2831853,a));}
   void main(){
    float az=(v.x-.5)*6.2831853,el=(v.y-.5)*3.1415927,a=az+3.1415927,e=max(el,0.);
    vec3 c=mix(hor,mid,smoothstep(0.,.32,e));c=mix(c,zen,smoothstep(.18,.95,e));c+=hor*exp(-e*13.)*.55;
    vec3 dir=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));
    vec2 st=vec2(az*160.,el*170.);float s=h2(floor(st));float tw=smoothstep(.5,.1,length(fract(st)-.5));c+=vec3(.8,.9,1.)*step(.994,s)*tw*smoothstep(.12,.6,e)*1.3*star;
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
  const th=R3.themes[level],path=new Path(race),root=new T.Group(),S=R3.stage={level,th,path,root,kinds:[],fars:[],len:race.stage.len,full:R3.packReady.has('world-'+level)};R3.scene.add(root);
  const C=h=>R3.col(h);
  U.fogC.value.set(th.fog);U.fogD.value=th.fogD;U.nA.value.set(th.a);U.nB.value.set(th.b);U.horC.value.set(th.hor);U.zenC.value.set(th.zen);U.wet.value=th.wet;U.finish.value=race.stage.len;U.calm.value=R3.calm?1:0;U.glowPow.value=[4,7].includes(level)?1.15:.8;
  U.skyA.value.set(th.sky).multiplyScalar(th.amb*.74);U.gndA.value.set(th.gnd).multiplyScalar(th.amb*.66);U.roadA.value.set(th.road[0]).multiplyScalar(.82);U.roadB.value.set(th.road[1]).multiplyScalar(.82);U.dustC.value.set(th.dust[0]).multiplyScalar(.62);U.dustK.value=th.dust[1];U.neonK.value=th.neon;
  R3.scene.fog=new T.FogExp2(th.fog,th.fogD);S.env=envFor(th);R3.scene.environment=S.env.texture;R3.scene.environmentIntensity=.78;
  const [ka,ke,kc,kp]=th.key;U.sunD.value.set(sin(ka)*cos(ke),sin(ke),cos(ka)*cos(ke)).normalize();U.sunC.value.set(kc).multiplyScalar(kp);
  R3.sun.color.set(kc);R3.sun.intensity=1.25*Math.min(1.3,kp);R3.sun.position.copy(U.sunD.value).multiplyScalar(40);R3.hemi.color.set(th.sky);R3.hemi.groundColor.set(th.gnd);R3.hemi.intensity=.95*Math.min(1.15,th.amb);
  R3.sky.material.uniforms.t.value=bakeSky(th).texture;R3.mFinal.uniforms.lift.value.set(th.b).lerp(C(th.zen),.5).multiplyScalar(th.neon);
  const mats=S.mats={prop:R3.mProp,scenery:R3.mScenery||(R3.mScenery=sceneryMat()),road:R3.mRoad||(R3.mRoad=surf(roadFS)),tower:R3.mTower||(R3.mTower=towerMat()),sign:R3.mSign||(R3.mSign=signMat(false)),holo:R3.mHolo||(R3.mHolo=signMat(true))};
  mats.prop.userData.neon.value.set(th.a);
  const surface=(geo,m,layer=1)=>{const o=new T.Mesh(geo,m);o.userData.own=true;o.layers.set(layer);o.frustumCulled=!!geo.userData.cull;root.add(o);return o};
  surface(path.ribbon(-80,S.len+620,4,[[-6.3,0],[-3,0],[0,0],[3,0],[6.3,0]]),mats.road);
  const lk=th.ground,lm=(R3.mLand||(R3.mLand={}))[lk]||(R3.mLand[lk]=surf(landFS(lk)));lm.uniforms={...U,lA:{value:C(th.land)},lB:{value:C(th.land2)}};
  // Nền xa đi theo người chơi: nước hoặc đất
  const far=new T.PlaneGeometry(3200,3200,1,1);far.rotateX(-PI/2);far.setAttribute('rd',new T.Float32BufferAttribute([80,0,80,0,80,0,80,0],2));
  const wm=R3.mWater||(R3.mWater=surf(waterFS));wm.uniforms={...U,deep:{value:C(th.river||{0:'#2a8aa8',3:'#20424e',5:'#17b8a6',7:'#0a1f4a'}[level]||'#123')}};
  S.base=surface(far,th.base==='water'?wm:lm);S.base.position.y=th.low;
  for(const s of [-1,1]){const g=R3.terrain(level,path,-80,S.len+520,s);if(g)for(const part of slice(g))surface(part,lm)}
  // Lan can hoặc thành cầu liền dải; phần có chân trụ đặt bằng model trong place()
  const rail=(s,prof,o)=>{const g=path.ribbon(-80,S.len+620,5,prof);const n=g.attributes.position.count,c=C(o.c),cs=new Float32Array(n*3),ms=new Float32Array(n*4);for(let i=0;i<n;i++){cs.set([c.r,c.g,c.b],i*3);ms.set([o.r,o.m||0,o.g||0,0],i*4)}g.setAttribute('col',new T.BufferAttribute(cs,3));g.setAttribute('mat',new T.BufferAttribute(ms,4));surface(g,mats.scenery,0)};
  for(const s of [-1,1]){
   const w=x=>x*s,f=a=>s>0?a:a.slice().reverse(),city=th.rail==='neon'||th.rail==='bridge',edge=s<0?th.b:th.a;
   if(city){
    rail(s,f([[w(6.32),0],[w(6.42),.34],[w(6.5),.80],[w(6.74),.80],[w(6.95),0]]),{c:th.rail==='bridge'?'#c9a24a':'#1b1e2a',r:.5,m:.2});
    rail(s,f([[w(6.44),.40],[w(6.455),.47]]),{c:edge,r:.5,g:5});rail(s,f([[w(6.5),.81],[w(6.6),.81]]),{c:edge,r:.5,g:2.6})
   }else rail(s,f([[w(6.32),0],[w(6.36),.16],[w(6.62),.17],[w(6.7),-.1]]),{c:{white:'#e6ecee',balus:'#d8cfc6',stone:'#8a857c',guard:'#8e9498'}[th.rail]||'#b8aa94',r:.8});
   if(th.rail==='white'){for(const y of [.42,.74])rail(s,f([[w(6.62),y-.03],[w(6.59),y],[w(6.62),y+.03],[w(6.66),y]]),{c:'#dfe8ea',r:.4});rail(s,f([[w(6.6),.79],[w(6.63),.81]]),{c:edge,r:.5,g:1.6})}
   if(!R3.landAt(level,0,50)&&th.base==='water')rail(s,f([[w(6.6),-.02],[w(9.2),-.02],[w(9.3),-1.3],[w(6),-2.3]]),{c:level===7?'#c9a24a':'#cfd8da',r:.7});
   if(level===4)rail(s,f([[w(6.95),.12],[w(9.3),.14],[w(9.3),0]]),{c:'#3a3a48',r:.35,m:.1});
  }
  place(S,race);R3.applyTier?.();return S
 };
 // Cắt lưới dài thành từng đoạn để chỉ vẽ phần trong tầm nhìn.
 function slice(g){
  const I=g.index.array,n=I.length,parts=Math.max(1,Math.round(n/9000)),k=Math.ceil(n/3/parts)*3,out=[];
  for(let i=0;i<n;i+=k){const h=new T.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(Array.from(I.subarray(i,i+k)));const B=new T.Box3(),v=R3.V(0,0,0),P=g.attributes.position;for(let j=i;j<Math.min(n,i+k);j+=3)B.expandByPoint(v.fromBufferAttribute(P,I[j]));h.boundingSphere=B.getBoundingSphere(new T.Sphere());h.boundingSphere.radius+=30;h.userData.cull=true;out.push(h)}
  return out
 }
 function place(S,race){
  const {path,level,mats,th}=S,R=R3.rand(level*919+31),bins=new Map(),p={},low=R3.tier===0,end=S.len+420;
  const bin=(z,k)=>bins.get(k)||bins.set(k,[]).get(k);
  const q=new T.Quaternion(),e=new T.Euler();
  const matrix=(z,x,{y=null,s=1,sx=s,sy=s,sz=s,face='in',turn=0,dz=0}={})=>{path.at(z-dz,x,0,p);const ry=(face==='in'?(x<0?PI/2:-PI/2):0)-p.h+turn;q.setFromEuler(e.set(0,ry,0));return new T.Matrix4().compose(V(p.x,y??(abs(x)>7?R3.landAt(level,z,x)-.12:0),p.z),q,V(sx,sy,sz))};
  // face: 'in' quay vào đường, 'back' quay về phía người chơi. Không ghi y thì vật đứng trên mặt đất.
  // Chừa chỗ cho đường tắt: bỏ vật đứng đúng đường cầu đi qua
  const decks=race.shortcuts||[],dq={},blocked=(z,x,r)=>decks.some(d=>{if(x*d.side<6.5||z<d.z0+8-r||z>d.z1-8+r)return false;deckAt(d,clamp(z,d.z0,d.z1),dq);return abs(x-dq.x)<dq.half+r});
  const put=(k,z,x,o={})=>{if(k!=='tower'&&abs(x)>6.5&&decks.length&&blocked(z,x,Math.min(3.2,.45+.45*(R3.model(k,level)?.boundingSphere?.radius||1)*(o.s||1))))return;if(R3.model(k,level)||R3.has(k)||['sign','holo','tower'].includes(k))bin(z,k).push({z,sy:o.sy||o.s||1,m:matrix(z,x,o),extra:o.extra})};
  const far=(k,z,x,o={})=>{const g=R3.model(k,level);if(!g||z<-70||decks.length&&k!=='cabin'&&blocked(z,x,Math.min(13,g.boundingSphere.radius*(o.s||1)*.7)))return;const m=new T.Mesh(g,mats.scenery);m.matrixAutoUpdate=false;m.matrix.copy(matrix(z,x,o));m.frustumCulled=k!=='blades';m.userData.z=z;m.userData.big=g.boundingSphere.radius*(o.s||1);S.root.add(m);S.fars.push(m)};
  const vert=(i)=>[i/16+.001,.5+.004,1/16-.002,.492],wide=i=>[(i%4)/4+.002,.375-(i>>2)*.125+.004,.246,.117];
  const sign=(z,x,y,h=3.4)=>{put('sign',z,x,{y,sx:h*.25,sy:h,face:'back',extra:[...vert(Math.floor(R()*16)),R()]});put('signpost',z,x,{y,sx:h*.25/1.25,sy:h/4.9,face:'back'})};
  const board=(t,z,x,y,w,face='back')=>put('sign',z,x,{y,sx:w,sy:w*.25,face,extra:[...wide(R3.signIndex[t]),0]});
  const holo=(z,x,y,h,i=Math.floor(R()*4))=>put('holo',z,x,{y:y+h/2,sx:h/2,sy:h,face:'back',turn:(x<0?.35:-.35),extra:[i/4,0,.25,1,R()]});
  const tower=(z,x,w,h,d)=>{const y=th.base==='water'?th.low:0;put('tower',z,x,{y:y+h/2-1,sx:d,sy:h,sz:w,extra:[R(),R(),R(),R()]});if(R()>.45)put('tower',z,x,{y:y+h+h*.11-1,sx:d*.62,sy:h*.24,sz:w*.62,extra:[R(),R(),R(),R()]})};
  const skyline=(s,z0,z1,near=26,tall=1)=>{for(let z=z0;z<z1;z+=17+R()*13){tower(z,s*(near+R()*18),11+R()*10,(22+R()*R()*75)*tall,11+R()*10);if(!low||R()>.5)tower(z+6,s*(near+40+R()*40),16+R()*14,(40+R()*90)*tall,16+R()*12)}};
  // Dây cáp treo chạy song song đường
  const cable=(x,y)=>{const M=new R3.Mesher();for(const dx of [0,-9]){const pts=[];for(let z=-60;z<end;z+=30){path.at(z,x+dx+4,y-5*Math.sin(((z-40)%190+190)%190/190*PI),p);pts.push([p.x,p.y,p.z])}M.tube(pts,pts.map(()=>.16),{c:'#dfe6ea',r:.6},3,false)}const o=new T.Mesh(M.build(),mats.scenery);o.userData.own=true;o.frustumCulled=false;S.root.add(o)};
  // Thân rồng uốn phía trên cầu từ đuôi (z1) về đầu (z0), đầu quay về phía người chơi
  const dragon=(z0,z1)=>{
   if(!R3.model('daurong',level))return;const M=new R3.Mesher(),pts=[],rad=[],L=z1-z0,at=z=>{const k=(z-z0)/L;return [2.6*sin(k*9.4)*S01(0,.1,k),11.6+3.6*sin(k*15.7+.6)-S01(.8,1,k)*2,.3+1.05*(1-k)**.55]};
   for(let z=z0;z<=z1;z+=2){const [x,y,r]=at(z);path.at(z,x,y,p);pts.push([p.x,p.y,p.z]);rad.push(r)}M.tube(pts,rad,{c:'#e08a10',r:.3,m:.6,g:.25},10);
   for(let z=z0+16;z<z1-8;z+=30)for(const s of [-1,1]){const [x,y]=at(z);const A=path.at(z,x,y,{}),B=path.at(z,s*8.7,y-3.4,{});M.tube([[A.x,A.y,A.z],[B.x,B.y,B.z]],[.14,.14],{c:'#e9d9a0',r:.4,m:.3},5,false)}
   const o=new T.Mesh(M.build(),mats.scenery);o.userData={own:true,z:z0,big:L};o.frustumCulled=false;S.root.add(o);S.fars.push(o);
   const u=new T.Matrix4(),t=V(0,0,0),b=V(0,0,0);for(let z=z0+1;z<z1;z+=low?2.1:1.25){const [x,y,r]=at(z),[x2,y2]=at(z+.6);path.at(z,x,y,p);t.set(p.x,p.y,p.z);path.at(z+.6,x2,y2,p);b.set(p.x,p.y,p.z);u.lookAt(b,t,V(0,1,0));u.scale(V(r/1.12,r/1.12,.8+.35*r));u.setPosition(t);bin(z,'vay').push({z,m:u.clone()})}
   const [x,y]=at(z0);far('daurong',z0-1.5,x,{y:y-.6,s:1.25,face:'back'})
  };
  R3.arrange[level]({put,far,R,end,len:S.len,low,sign,board,holo,tower,skyline,cable,dragon});
  // Lan can có chân, cọc tiêu, cột đèn
  const step={balus:4,guard:4,woodfence:4,stone:4,coc:5}[th.rail];
  if(step)for(let z=-60;z<end;z+=step)for(const s of [-1,1]){
   const at=s*6.98;
   if(th.rail==='balus'){if(s<0)put('balus',z,at,{y:0});else if(z%8===0)put('coc',z,at,{y:0,s:.8})}
   else if(th.rail==='stone')put(s<0?'raoda':'coc',z,at,s<0?{y:0,s:.95}:{y:0,s:z%8?0.001:1});
   else if(th.rail==='guard'){if(s<0)put('guard',z,at,{y:0});else if(z%8===0)put('coc',z,at,{y:0})}
   else put(th.rail,z,at,{y:0})
  }
  S.lamps=[];if(th.lamp!=='none')for(let z=-60,i=0;z<end;z+=34,i++){const s=i%2?1:-1;put(th.lamp,z,s*7.35,{y:0});S.lamps.push([z,s*({lamp:5.25,lampwood:5.85,lampold:7.35,lamplotus:7.35}[th.lamp]),{lamp:7.35,lampwood:5.1,lampold:3.8,lamplotus:6.45}[th.lamp]])}
  const names=['GIẢM TỐC ĐỘ','CẢNH BÁO','ĂN ĐÊM','GIẢM TỐC ĐỘ'];let g=0;
  if(level===4)for(let z=330;z<S.len-160;z+=520,g++){put('gantry',z,0,{face:'back'});board(names[g%4],z-.45,0,7.1,8.4)}
  for(const [z,t] of [[0,'XUẤT PHÁT'],[S.len,'ĐÍCH']]){put('gantry',z,0,{face:'back'});board(t,z-.45,0,7.1,8.4)}
  if([3,9].includes(level))for(const f of [.24,.78]){const z0=S.len*f;for(let z=z0;z<z0+110;z+=12){put('ring',z,0,{face:'back'});put('tunnel',z,0,{face:'back'})}}
  for(let z=60,last=0;z<S.len;z+=12){const b=race.bend(z);if(abs(b)>.0032&&z-last>=12){last=z;board(b>0?'›››››':'‹‹‹‹‹',z,b>0?-7.6:7.6,1.5,level===4?3:2.3)}}
  // Mỗi loại vật là một InstancedMesh. Khi chạy chỉ chép các vật trong tầm nhìn vào, nên một loại chỉ tốn một lần vẽ.
  const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(1,1,1),sight=[270,350,560][R3.tier],near=[62,85,150][R3.tier];
  for(const [k,L] of bins){
   L.sort((a,b)=>a.z-b.z);const spec=k==='sign'||k==='holo'||k==='tower',base=spec?(k==='tower'?cube:plane).clone():R3.model(k,level)||R3.prop(k);if(!base.boundingSphere)base.computeBoundingSphere();
   const big=spec?(k==='sign'?5:40):base.boundingSphere.radius,reach=Math.min(sight*(k==='tower'?1.35:1),Math.max(105,big*(L[0].sy||1)*62)),far=!spec&&R3.model(k+'~',level);
   const span=(a,b)=>{let n=0,t=0;for(let i=0,j=0;i<L.length;i++){while(L[i].z-L[j].z>b-a)j++;n=Math.max(n,i-j+1)}return n+2};
   const make=(g,cap)=>{
    const o=new T.InstancedMesh(g,spec?mats[k]:mats.scenery,cap);o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.userData.own=spec;o.frustumCulled=false;if(k==='holo')o.renderOrder=3;
    if(spec){g.setAttribute(k==='tower'?'seed':'rect',o.userData.ex=new T.InstancedBufferAttribute(new Float32Array(cap*4),4));if(k!=='tower')g.setAttribute('sd',o.userData.sd=new T.InstancedBufferAttribute(new Float32Array(cap),1))}
    S.root.add(o);return o
   };
   S.kinds.push({k,L,reach,near:far?near:reach,big,mesh:make(base,span(-30,far?near+8:reach+8)),low:far?make(far,span(near,reach+8)):null})
  }
 }
 const S01=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
R3.updateChunks=z=>{
  const S=R3.stage,reach=[330,480,700][R3.tier];for(const m of S.fars){const d=m.userData.z-z,b=m.userData.big;m.visible=d>-b-14&&d<reach+b*2.2}
  if(S.shown!==undefined&&abs(z-S.shown)<6)return;S.shown=z;
  for(const v of S.kinds){
   const fill=(o,a,b)=>{let n=0,lo=0,hi=v.L.length;while(lo<hi){const m=lo+hi>>1;v.L[m].z<z+a?lo=m+1:hi=m}for(let i=lo;i<v.L.length&&v.L[i].z<z+b&&n<o.instanceMatrix.count;i++,n++){const e=v.L[i];o.instanceMatrix.array.set(e.m.elements,n*16);if(o.userData.ex)o.userData.ex.array.set(e.extra.slice(0,4),n*4);if(o.userData.sd)o.userData.sd.array[n]=e.extra[4]}o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;if(o.userData.ex)o.userData.ex.needsUpdate=true;if(o.userData.sd)o.userData.sd.needsUpdate=true};
   fill(v.mesh,-Math.min(28,8+v.big),v.near+6);if(v.low)fill(v.low,v.near+6,v.reach)
  }
 };
 R3.setupScene=()=>{
  if(R3.scene)return;const s=R3.scene=new T.Scene();
  R3.sun=new T.DirectionalLight('#fff',1.5);R3.hemi=new T.HemisphereLight('#fff','#000',.7);s.add(R3.sun,R3.sun.target,R3.hemi);
  R3.mProp=R3.propMaterial();R3.sky=new T.Mesh(new T.SphereGeometry(10,24,16),skyMat());R3.sky.frustumCulled=false;R3.sky.renderOrder=-10;s.add(R3.sky)
 }
}
