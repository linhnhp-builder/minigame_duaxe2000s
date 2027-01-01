// Bot chạy mọi chặng × độ khó. Bot chơi ở mức khá, xe và nâng cấp theo tiến trình thường gặp.
const fs=require('fs'),assert=require('node:assert/strict');
const src=JSON.parse(fs.readFileSync('scripts/bundles.json','utf8'))['engine.js'].map(p=>fs.readFileSync(p,'utf8')).join('');
const {Race,laneAt,roadLaws,modes,touchAssist}=new Function(src+';return {Race,laneAt,roadLaws,modes,touchAssist}')();
const N=Number(process.env.RUNS||6),verbose=!!process.env.VERBOSE;
function drive(level,mode,seed,gear,touch){
 const r=new Race(level,gear.bike,gear.mods,()=>{},mode,false,seed,0),k={};let think=0,goal=0,seen=0,skip=false,kicks=0,hurtBy={};
 const harm=r.harm;r.harm=function(a,d,f){const l=this.p.life;harm.call(this,a,d,f);if(this.p.life<l){hurtBy[a]=(hurtBy[a]||0)+1}};
 while(!r.over&&r.time<240){
  const p=r.p;think-=1/60;
  if(think<=0){
   think=.12;let best=-1e9;
   for(let i=0;i<9;i++){
    const x=-4.2+i*1.05;let s=-Math.abs(x-p.x)*.35-Math.abs(x)*.05;
    for(const c of r.cars){const d=c.z-p.z,t=d/Math.max(4,p.v-c.v);if(d>-3&&t<2.6&&Math.abs(c.x-x)<1.5)s-=22/(.35+t)}
    for(const h of r.hazards){
     const d=h.z-p.z,t=d/Math.max(8,p.v);if(d+(h.len||0)<0||t>2.6)continue;
     if((h.kind==='laser'||h.kind==='fire')&&x*h.side>-.3)s-=16/(.5+Math.max(0,t));
     if(h.kind==='block'&&Math.abs(h.x-x)<1.5)s-=20/(.4+Math.max(0,t));
     if(h.kind==='emp'&&Math.abs(laneAt(h.open)-x)>1.1)s-=4;
     if((h.kind==='water'||h.kind==='sand')&&Math.abs(h.x-x)<h.w)s-=3;
     if(h.kind==='pad'&&Math.abs(h.x-x)<.8)s+=3
    }
    if(seed%3)for(const a of r.rivals){const g=Math.abs(a.x-x);if(a.wind>0&&Math.abs(a.z-p.z)<4&&g<2.2)s-=7}
    for(const q of r.strikes)if(!q.done&&Math.abs(q.x-x)<1.6)s-=20;
    if(s>best){best=s;goal=x}
   }
  }
  const lead=p.x+p.vx*.12+(r.wind&&r.wind.age>1?r.wind.dir*.3:0);
  k.left=lead>goal+.16;k.right=lead<goal-.16;
  k.hit=!!r.target()&&r.time%.3<.02;k.boost=p.energy>30||k.boost&&p.energy>4;
  k.brake=false;
  // Cảm ứng: chỉ có ngón tay, phản xạ chậm hơn một nhịp; đánh và nitro do trợ lái lo.
  if(touch==='da'){const t=!r.kickCd&&r.kickTarget();seen=t?seen+1/60:0;if(!t)skip=(r.kos*7+Math.floor(r.time*3))%3===0;if(seen>.3&&!skip){r.kick();kicks++;seen=0}}
  if(touch){r.aim??=0;r.aim+=Math.max(-.22,Math.min(.22,goal-r.aim));r.step(1/60,touchAssist(r,{boost:k.boost}))}else r.step(1/60,k)
 }
 return {done:r.done,rank:r.rank,life:r.p.life,time:r.time,heat:r.heatPeak,hurtBy,kicks,kos:r.kos}
}
const gearFor=l=>l<2?{bike:0,mods:[0,0,0]}:l<4?{bike:0,mods:[1,1,1]}:l<7?{bike:1,mods:[2,2,1]}:{bike:2,mods:[3,3,3]};
// 'da': người chơi cảm ứng có bấm nút Đá, chậm khoảng 0,3 giây sau khi nút hiện và bỏ lỡ một phần ba số lần.
for(const touch of [false,true,'da']){
const label=touch==='da'?'cảm ứng, có bấm Đá':touch?'cảm ứng':'bàn phím',table=[];
for(let m=0;m<modes.length;m++)for(let l=0;l<10;l++){
 const runs=Array.from({length:N},(_,s)=>drive(l,m,s*7919+13,gearFor(l),touch));
 const top=runs.filter(r=>r.done&&r.rank<=3).length/N,done=runs.filter(r=>r.done).length/N;
 const mean=k=>runs.reduce((a,r)=>a+r[k],0)/N;table.push({m,l,top,done,kicks:mean('kicks'),kos:mean('kos')});
 if(verbose){const h={};for(const r of runs)for(const k in r.hurtBy)h[k]=(h[k]||0)+r.hurtBy[k];
  console.log(modes[m].name.padEnd(8),String(l+1).padStart(2),roadLaws[l].name.padEnd(15),'top3',(top*100).toFixed(0).padStart(3)+'%','về đích',(done*100).toFixed(0).padStart(3)+'%','máu',(runs.reduce((a,r)=>a+r.life,0)/N).toFixed(0).padStart(3),'t',(runs.reduce((a,r)=>a+r.time,0)/N).toFixed(0),'truy nã',(runs.reduce((a,r)=>a+r.heat,0)/N).toFixed(1),JSON.stringify(h))}
}
const avg=(m,k)=>table.filter(t=>t.m===m).reduce((a,t)=>a+t[k],0)/10;
if(touch==='da')console.log('Mỗi trận bấm đá',(table.reduce((a,t)=>a+t.kicks,0)/table.length).toFixed(1),'lần, hạ',(table.reduce((a,t)=>a+t.kos,0)/table.length).toFixed(1));
console.log('Tỷ lệ top 3 của bot ('+label+'):',modes.map((m,i)=>m.name+' '+Math.round(avg(i,'top')*100)+'%').join(' · '));
if(!process.env.TUNE){
 for(const t of table.filter(t=>t.m===0))assert(t.top>=.5,'Dễ phải thắng được: chặng '+(t.l+1)+' '+t.top);
 for(const t of table.filter(t=>t.m===1))assert(t.top>0,'Vừa phải có cửa thắng: chặng '+(t.l+1));
 assert(avg(0,'top')>=avg(1,'top')&&avg(1,'top')>=avg(2,'top')&&avg(2,'top')>=avg(3,'top'),'Độ khó phải tăng dần');
 assert(avg(3,'top')>0,'Quá tải vẫn phải có cửa thắng');
}
}
console.log('PASS balance');
