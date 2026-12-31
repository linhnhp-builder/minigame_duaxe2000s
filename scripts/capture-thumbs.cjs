// Chụp lại ảnh 10 chặng và icon từ chính game 3D. Cần playwright và server dev đang chạy:
//   npm run dev  →  node scripts/capture-thumbs.cjs  →  npm run build
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1360,height:440}});
 await p.goto((process.env.BASE_URL||'http://127.0.0.1:4173')+'/?q=2');await p.waitForTimeout(1500);
 const out=await p.evaluate(async()=>{
  R3.soft=false;pause=()=>{};const atlas=document.createElement('canvas');atlas.width=1360;atlas.height=1100;const g=atlas.getContext('2d');
  const spot=[300,470,560,820,430,640,700,470,520,900];
  for(let l=0;l<10;l++){
   data.bike=l%3;await startRace(l,0);active=false;cancelAnimationFrame(frameId);race.cars=[];race.hazards=[];R3.race=null;const q=race.p;q.z=spot[l];q.v=20;q.x=1.3;race.zoom=0;
   race.rivals.forEach((r,i)=>{r.z=q.z+[9,17,30,44,-40,60,26][i];r.x=[-2.4,2.6,-3.4,.6,0,3,-1][i]});for(let i=0;i<24;i++){q.z+=.3;render(race,1/60)}
   g.drawImage(world,0,0,world.width,world.height,(l%2)*680,Math.floor(l/2)*220,680,220)
  }
  view='menu';lobby.hidden=false;raceScreen.hidden=true;return atlas.toDataURL('image/webp',.86)
 });
 fs.writeFileSync('src/assets/tracks/thumbs.webp',Buffer.from(out.split(',')[1],'base64'));
 await p.setViewportSize({width:600,height:600});const icon=await p.evaluate(async()=>{sizeGame();for(let i=0;i<4;i++)R3.showFrame(.03,false);const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(world,world.width*.44,world.height*.16,world.width*.54,world.height*.54,0,0,192,192);return c.toDataURL('image/png')}).catch(e=>(console.log(e.message),null));
 if(icon)fs.writeFileSync('src/assets/menu/icon.png',Buffer.from(icon.split(',')[1],'base64'));
 await b.close()
})();
