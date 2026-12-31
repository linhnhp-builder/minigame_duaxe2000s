// Bộ dựng mesh: mọi vật thể gộp thành ít draw call, vật liệu ghi thẳng vào đỉnh.
// mat = (độ nhám, kim loại, phát sáng, kênh tô): 1 = màu xe, 2 = màu đèn, 3 = quay (turbine).
{
 const T=THREE,m4=new T.Matrix4(),V=(x,y,z)=>new T.Vector3(x,y,z);
 class Mesher{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[]}
  add(geo,{c='#fff',r=.6,m=0,g=0,t=0}={},at){
   const src=geo.index?geo.toNonIndexed():geo;if(at)src.applyMatrix4(at);
   const P=src.attributes.position,N=src.attributes.normal,col=new T.Color(c);
   for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.c.push(col.r,col.g,col.b);this.m.push(r,m,g,t)}
   src.dispose();if(src!==geo)geo.dispose();return this
  }
  box(w,h,d,x,y,z,o,rx=0,ry=0,rz=0){return this.add(new T.BoxGeometry(w,h,d),o,xf(x,y,z,rx,ry,rz))}
  cyl(r1,r2,h,x,y,z,o,rx=0,ry=0,rz=0,n=12){return this.add(new T.CylinderGeometry(r1,r2,h,n),o,xf(x,y,z,rx,ry,rz))}
  ball(r,x,y,z,o,sx=1,sy=1,sz=1,n=14){return this.add(new T.SphereGeometry(r,n,Math.round(n*.7)),o,xf(x,y,z,0,0,0,sx,sy,sz))}
  // Ống mềm qua các điểm, bán kính (ngang, dọc) riêng từng điểm: tay, chân, thân người.
  tube(pts,radii,o,n=10,cap=true){
   const pos=[],idx=[],dir=V(),up=V(),side=V();
   const P=pts.map(p=>V(...p));
   P.forEach((p,i)=>{
    dir.copy(P[Math.min(i+1,P.length-1)]).sub(P[Math.max(i-1,0)]).normalize();
    side.set(1,0,0);if(abs(dir.x)>.9)side.set(0,0,1);
    up.crossVectors(side,dir).normalize();side.crossVectors(dir,up).normalize();
    const [a,b]=Array.isArray(radii[i])?radii[i]:[radii[i],radii[i]];
    for(let j=0;j<n;j++){const k=j/n*PI*2,x=cos(k)*a,y=sin(k)*b;pos.push(p.x+side.x*x+up.x*y,p.y+side.y*x+up.y*y,p.z+side.z*x+up.z*y)}
   });
   for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
   if(cap)for(const [i,f] of [[0,1],[P.length-1,0]]){const k=pos.length/3;pos.push(P[i].x,P[i].y,P[i].z);for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;f?idx.push(k,b,a):idx.push(k,a,b)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
   return this.add(g,o)
  }
  // Tấm vỏ cắt theo hình chiếu cạnh [z,y], dày w, vát cạnh; warp bóp phom theo vị trí.
  panel(side,w,o,{bevel=.04,warp,at}={}){
   const s=new T.Shape(side.map(p=>new T.Vector2(-p[0],p[1])));
   const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,w-bevel*2),bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:1});
   g.translate(0,0,-(w-bevel*2)/2);g.rotateY(PI/2);
   if(warp){const P=g.attributes.position;for(let i=0;i<P.count;i++){const v=V(P.getX(i),P.getY(i),P.getZ(i));warp(v);P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals()}
   return this.add(g,o,at)
  }
  quad(a,b,c,d,o){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();return this.add(g,o)
  }
  build(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
   g.setAttribute('col',new T.Float32BufferAttribute(this.c,3));g.setAttribute('mat',new T.Float32BufferAttribute(this.m,4));
   g.computeBoundingSphere();this.p=this.n=this.c=this.m=null;return g
  }
 }
 function xf(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  return new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz))
 }
 R3.Mesher=Mesher;R3.xf=xf;R3.V=V;
 R3.uTime={value:0};
 R3.propMaterial=(tint='#ffffff',neon='#36f3ff',extra={})=>{
  const m=new T.MeshStandardMaterial({envMapIntensity:1,...extra});
  m.userData.tint={value:new T.Color(tint)};m.userData.neon={value:new T.Color(neon)};m.userData.power={value:1};
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{uTint:m.userData.tint,uNeon:m.userData.neon,uPower:m.userData.power,uTime:R3.uTime});
   s.vertexShader='attribute vec3 col;attribute vec4 mat;uniform vec3 uTint,uNeon;uniform float uTime;varying vec3 vCol;varying vec4 vM;\n'+s.vertexShader
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
     float spin=step(2.5,mat.w)*uTime*1.1;mat2 sr=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));objectNormal.xy=sr*objectNormal.xy;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
     if(mat.w>2.5)transformed.xy=sr*(transformed.xy-vec2(0.,30.))+vec2(0.,30.);
     vM=mat;vec3 tt=uTint;
     #ifdef USE_INSTANCING_COLOR
     tt*=instanceColor;
     #endif
     vCol=mat.w>2.5?col:mat.w>1.5?col*uNeon:mix(col,col*tt,mat.w);`);
   s.fragmentShader='uniform float uPower;varying vec3 vCol;varying vec4 vM;\n'+s.fragmentShader
    .replace('#include <color_fragment>','diffuseColor.rgb*=vCol;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vCol*vM.z*uPower;')
  };
  m.customProgramCacheKey=()=>'prop';return m
 }
}
