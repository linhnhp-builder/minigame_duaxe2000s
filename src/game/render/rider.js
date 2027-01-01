// Người lái có 16 xương. Mỗi khung hình: chọn tư thế → tính khuỷu, gối theo điểm tay chân cần chạm → ghi xương.
// Toạ độ theo xe: x phải, y lên, -z là hướng chạy. Đòn đánh tính theo thời gian tới lúc chạm (o.wind) và sau khi chạm (o.hit).
{
 const T=THREE,{V}=R3;
 const names=['pelvis','chest','head','uarmL','farmL','handL','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR'];
 const J={pelvis:[0,0,0],chest:[0,.15,0],head:[0,.56,-.01]};for(const [s,S] of [[-1,'L'],[1,'R']])Object.assign(J,{['uarm'+S]:[s*.205,.47,0],['farm'+S]:[s*.205,.175,0],['hand'+S]:[s*.205,-.085,0],['thigh'+S]:[s*.105,-.03,0],['shin'+S]:[s*.105,-.5,0],['foot'+S]:[s*.105,-.96,0]});
 const UA=.295,FA=.26,TH=.47,SH=.46;
 // Tư thế = mảng số để trộn được với nhau
 const P=['px','py','pz','pp','pw','pr','cp','cw','cr','hp','hw','hr','lx','ly','lz','rx','ry','rz','lf','rf','ax','ay','az','bx','by','bz','la','ra','le','re'],N=P.length,ix=Object.fromEntries(P.map((k,i)=>[k,i]));
 // p: hông (vị trí, gập, xoay, nghiêng) · c: ngực · h: đầu · l/r: cổ tay · a/b: cổ chân trái/phải · lf/rf: bàn chân xoay thành thế đạp · la/ra: gối mở ngoài · le/re: khuỷu nâng
 const base={px:0,py:1.06,pz:.37,pp:-.45,pw:0,pr:0,cp:-1.0,cw:0,cr:0,hp:-.12,hw:0,hr:0,lx:-.35,ly:1.10,lz:-.37,rx:.35,ry:1.10,rz:-.37,lf:0,rf:0,ax:-.18,ay:.47,az:.30,bx:.18,by:.47,bz:.30,la:.35,ra:.35,le:0,re:0};
 const make=o=>Float32Array.from(P,k=>o[k]??base[k]);
 const ride=make({}),tuck=make({py:1.03,pz:.50,pp:-.72,cp:-1.30,hp:.10,la:.12,ra:.12,le:.75,re:.75});
 // Đòn cho bên s: tay/chân bên s ra đòn, bên kia giữ xe
 const side=(s,o)=>{const r={};for(const k in o){const v=o[k];
  if(k==='hand'){const c=s<0?'l':'r';r[c+'x']=s*v[0];r[c+'y']=v[1];r[c+'z']=v[2]}
  else if(k==='foot'){const c=s<0?'a':'b';r[c+'x']=s*v[0];r[c+'y']=v[1];r[c+'z']=v[2]}
  else if(k==='sole')r[s<0?'lf':'rf']=v;else if(k==='knee')r[s<0?'la':'ra']=v;else if(k==='elbow')r[s<0?'le':'re']=v;
  else if(['px','pw','pr','cw','cr','hw','hr'].includes(k))r[k]=s*v;else r[k]=v}return make(r)};
 const moves3={};
 for(const s of [-1,1])moves3[s]={
  // Đấm: xoay người lấy đà, nắm tay kéo về sát mang tai, rồi vai và hông cùng tống ra ngang
  punch:[side(s,{px:-.03,py:1.10,cp:-.70,cw:.38,cr:.16,pr:.05,hw:-.55,hand:[.30,1.52,.16],elbow:1.1}),side(s,{px:.09,py:1.12,pz:.32,cp:-.62,cw:-.62,cr:-.36,pr:-.10,pw:-.15,hp:-.05,hw:-1.05,hand:[1.12,1.40,-.12],elbow:.7}),side(s,{px:.07,py:1.10,cp:-.74,cw:-.80,cr:-.26,hw:-.7,hand:[.78,1.20,-.40],elbow:.4})],
  // Đá: đứng hẳn lên gác chân bên kia, thân ngả ra làm đối trọng, co gối rồi đạp thẳng bàn chân ra ngang
  kick:[side(s,{px:-.13,py:1.30,pz:.20,pp:-.50,pr:.26,pw:.12,cp:-1.18,cr:.24,cw:.1,hp:-.1,hw:-.65,foot:[.30,1.10,.10],sole:.75,knee:1.5}),side(s,{px:-.07,py:1.31,pz:.20,pp:-.42,pr:.52,pw:-.10,cp:-1.10,cr:.50,cw:-.12,hp:-.05,hw:-1.0,hr:.1,foot:[1.02,1.20,.02],sole:1,knee:.9}),side(s,{px:-.12,py:1.27,pz:.22,pp:-.48,pr:.30,cp:-1.12,cr:.28,hw:-.6,foot:[.42,.98,.12],sole:.6,knee:1.3})],
  // Trúng đòn từ phía -s: thân trên văng về phía s, tay gần đối thủ tuột khỏi tay lái
  hurt:side(s,{px:.13,py:1.09,pr:-.14,cr:-.80,cw:.42,cp:-.72,hr:-.55,hw:.6,hp:.12}),hurtHand:s
 };
 const flail=t=>make({py:0,pz:0,pp:-.2,cp:-.25+.3*sin(t*7),cw:.4*sin(t*5),hp:.2,lx:-.62,ly:.62+.28*sin(t*9),lz:-.1,rx:.60,ry:.70+.25*sin(t*8+2),rz:-.2,ax:-.36,ay:-.72,az:-.15+.3*sin(t*8+1),bx:.32,by:-.66,bz:.22+.3*sin(t*7),la:.8,ra:.7,le:.6,re:.6});
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},out=x=>1-(1-clamp(x,0,1))**3;
 const X=V(),Y=V(),Z=V(),d=V(),pole=V(),A=V(),B=V(),C=V(),H=V(),m=new T.Matrix4(),e=new T.Euler(0,0,0,'YXZ'),qa=new T.Quaternion(),qb=new T.Quaternion(),off=new T.Matrix4();
 R3.makeRider=()=>{
  const g=R3.models.common?.rider;if(!g)return null;
  const mat=R3.propMaterial(),mesh=new T.SkinnedMesh(g,mat),bones=names.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;mesh.add(b);return b});
  mesh.bind(new T.Skeleton(bones,names.map(n=>new T.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2]))),new T.Matrix4());mesh.frustumCulled=false;
  return {mesh,mat,bones,cur:ride.slice(),to:ride.slice(),tuck:0,lean:0,hurt:0,fallT:0,back:0}
 };
 // Trộn b vào a theo k
 const blend=(a,b,k)=>{if(k>0)for(let i=0;i<N;i++)a[i]+=(b[i]-a[i])*k};
 const setBone=(rig,n,p,q)=>{const b=rig.bones[names.indexOf(n)];b.matrix.makeRotationFromQuaternion(q).setPosition(p);b.matrixWorldNeedsUpdate=true};
 function limb(rig,S,root,target,l1,l2,poleDir,front,up,low,tip,tipQ){
  // Khớp hai đoạn: tìm khuỷu hoặc gối, rồi hướng từng xương dọc theo đoạn của nó
  d.copy(target).sub(root);let L=d.length();d.divideScalar(L);L=Math.min(L,l1+l2-.004);const ca=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);
  pole.copy(poleDir).addScaledVector(d,-poleDir.dot(d)).normalize();B.copy(root).addScaledVector(d,l1*ca).addScaledVector(pole,l1*Math.sqrt(1-ca*ca));C.copy(root).addScaledVector(d,L);
  for(const [a,b,n] of [[root,B,up],[B,C,low]]){Y.copy(a).sub(b).normalize();Z.copy(pole).multiplyScalar(front).addScaledVector(Y,-front*pole.dot(Y)).normalize();X.crossVectors(Y,Z);m.makeBasis(X,Y,Z);qa.setFromRotationMatrix(m);setBone(rig,n+S,a,qa)}
  setBone(rig,tip+S,C,tipQ||qa)
 }
 const chestQ=new T.Quaternion(),pelQ=new T.Quaternion(),footQ=new T.Quaternion(),kickQ=new T.Quaternion(),pd=V();
 function solve(rig,p){
  const g=k=>p[ix[k]];
  H.set(g('px'),g('py'),g('pz'));pelQ.setFromEuler(e.set(g('pp'),g('pw'),g('pr')));setBone(rig,'pelvis',H,pelQ);
  const Cx=V(0,.15,0).applyQuaternion(pelQ).add(H);chestQ.setFromEuler(e.set(g('cp'),g('cw'),g('cr')));setBone(rig,'chest',Cx,chestQ);
  A.set(0,.41,-.01).applyQuaternion(chestQ).add(Cx);qb.setFromEuler(e.set(g('hp'),g('hw'),g('hr')));setBone(rig,'head',A,qb);
  for(const [s,S,h,f,sole,kn,el] of [[-1,'L','l','a','lf','la','le'],[1,'R','r','b','rf','ra','re']]){
   const root=V(s*.205,.32,0).applyQuaternion(chestQ).add(Cx),lift=g(el);
   limb(rig,S,root,V(g(h+'x'),g(h+'y'),g(h+'z')),UA,FA,pd.set(s*(.75+lift*.2),-1+lift*1.3,.45),1,'uarm','farm','hand',null);
   const hip=V(s*.105,-.03,0).applyQuaternion(pelQ).add(H),k=clamp(g(sole),0,1);
   footQ.setFromEuler(e.set(.16,-s*.12,0));m.makeBasis(X.set(0,s,0),Y.set(-s,0,0),Z.set(0,0,1));kickQ.setFromRotationMatrix(m);footQ.slerp(kickQ,k);
   limb(rig,S,hip,V(g(f+'x'),g(f+'y'),g(f+'z')),TH,SH,pd.set(s*g(kn),.25+k*.5,-1),-1,'thigh','shin','foot',footQ)
  }
 }
 // r: trạng thái tay đua từ luật chơi. Trả về độ nghiêng thêm của xe do lực ra đòn hoặc trúng đòn.
 R3.poseRider=(rig,r,i,dt,own)=>{
  const t=R3.time,q=rig.to,k1=1-Math.exp(-dt*9),fall=r.fall>0;let push=0;
  rig.tuck+=((r.boost?1:0)-rig.tuck)*k1;rig.lean+=(clamp(r.lean||0,-1,1)-rig.lean)*k1;q.set(ride);blend(q,tuck,rig.tuck);
  // Ôm cua: hông trượt vào trong, gối trong mở ra, đầu giữ thăng bằng
  const L=rig.lean,buzz=Math.min(1,(r.v||0)/40)*(reduced?0:1);q[ix.px]+=L*.15;q[ix.cr]-=L*.16;q[ix.hr]+=L*.42;q[ix.hw]-=L*.18;q[ix[L<0?'la':'ra']]+=abs(L)*.9;q[ix.py]+=sin(t*23+i*2)*.004*buzz;q[ix.hp]+=sin(t*3.1+i)*.02;
  if(fall){
   if(!rig.fell){rig.fell=true;rig.total=r.fall;rig.dir=r.side<0?-1:1}
   rig.fallT+=dt;q.set(flail(t+i));rig.cur.set(q);rig.back=1
  }else{
   rig.fell=false;rig.fallT=0;rig.back=Math.max(0,rig.back-dt*3.2);
   const s=r.side<0?-1:1,M=moves3[s],kick=!!r.kick,set=kick?M.kick:M.punch;
   if(r.wind>0){
    // Lấy đà. Đòn thật bung ra trong nhịp cuối trước khi chạm.
    const snap=kick?.085:.055,arm=ease(1-(r.wind-snap)/(kick?.13:.10));
    if(r.wind>snap){blend(q,set[0],r.wind>.3?ease((.62-r.wind)*6):arm);push=-s*.05*arm}else{q.set(set[0]);blend(q,set[1],out(1-r.wind/snap))}
    rig.cur.set(q)
   }else if(r.hit>0){
    const all=(kick?moves.kick:moves.punch).back,a=clamp(1-r.hit/all,0,1);
    // Dừng ngắn ở điểm chạm cho cảm giác có lực, rồi thu về
    if(a<.2)q.set(set[1]);else if(a<.52){q.set(set[1]);blend(q,set[2],ease((a-.2)/.32))}else{const b=q.slice();q.set(set[2]);blend(q,b,ease((a-.52)/.48))}
    push=s*(kick?.16:.07)*(1-ease(a*1.3));rig.cur.set(q)
   }else if(r.hurt>0){
    const h=clamp(r.hurt/.33,0,1),a=1-h,v=r.vx||0,w=abs(v)>.4?Math.sign(v):rig.hs||1;if(!rig.hurting){rig.hurting=true;rig.hs=w}
    const D=moves3[rig.hs],k=a<.22?out(a/.22):1-ease((a-.22)/.78);blend(q,D.hurt,k);const o=rig.hs>0?'l':'r';q[ix[o+'x']]=mix(q[ix[o+'x']],-rig.hs*.62,k);q[ix[o+'y']]=mix(q[ix[o+'y']],1.42,k);q[ix[o+'z']]=mix(q[ix[o+'z']],-.02,k);push=-rig.hs*.2*k*cos(a*9);blend(rig.cur,q,1-Math.exp(-dt*40));
    solve(rig,rig.cur);return push
   }else rig.hurting=false;
   if(!(r.wind>0||r.hit>0))blend(rig.cur,q,1-Math.exp(-dt*14))
  }
  solve(rig,rig.cur);return push
 };
 // Ngã xe: người văng khỏi xe theo hướng bị đánh, lộn trên không rồi trượt trên mặt đường
 R3.throwRider=(rig,o)=>{
  const f=rig.fallT,s=rig.dir||1,M=o.riderRoot;
  const y=Math.max(.24,1.05+2.5*f-6.2*f*f),air=Math.min(f,.62),slide=Math.max(0,f-.62);
  M.position.set(s*(.5*f+1.5*air+.5*(1-Math.exp(-slide*3))),y,1.6*air+1.1*(1-Math.exp(-slide*2)));M.rotation.set(-air*3.1-.2,s*air*2.2,-s*(air*6.4)-s*1.2*(1-Math.exp(-slide*4)),'YXZ')
 }
}
