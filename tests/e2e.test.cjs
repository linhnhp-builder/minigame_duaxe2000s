// Chơi thật bằng Playwright trên nhiều thiết bị. BROWSER=chromium|webkit|firefox, BASE_URL để test trang đã deploy.
// Kết quả: test-results/<browser>.json và ảnh chụp từng thiết bị.
const pw=require(process.env.PLAYWRIGHT||'playwright'),{spawn}=require('node:child_process'),fs=require('fs'),assert=require('node:assert/strict');
const engine=process.env.BROWSER||'chromium',base=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,''),out='test-results';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const all=[
 {id:'iphone-doc',name:'iPhone dọc',w:390,h:844,dpr:3,touch:true},
 {id:'iphone-ngang',name:'iPhone ngang',w:844,h:390,dpr:3,touch:true},
 {id:'android-nho',name:'Android nhỏ',w:360,h:640,dpr:2,touch:true},
 {id:'ipad',name:'iPad',w:820,h:1180,dpr:2,touch:true},
 {id:'laptop',name:'Laptop',w:1280,h:720,dpr:1},
 {id:'macbook',name:'MacBook retina',w:1440,h:820,dpr:2}
];
const devices=engine==='chromium'?all:engine==='webkit'?all.filter(d=>['iphone-doc','iphone-ngang','ipad','macbook'].includes(d.id)):all.filter(d=>!d.touch);
const results=[];
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=process.env.BASE_URL?null:spawn(process.execPath,['scripts/dev.mjs'],{stdio:'ignore'});
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await delay(200)}
 const browser=await pw[engine].launch({headless:!process.env.HEADED,...(engine==='chromium'?{args:['--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{}),...(engine==='firefox'?{firefoxUserPrefs:{'webgl.force-enabled':true,'webgl.disabled':false}}:{})});
 for(const d of devices){
  const ctx=await browser.newContext({viewport:{width:d.w,height:d.h},deviceScaleFactor:d.dpr,...(d.touch?{hasTouch:true,...(engine!=='firefox'?{isMobile:true}:{})}:{})});
  const page=await ctx.newPage(),errors=[],bad=[];page.setDefaultTimeout(45000);
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>399)bad.push(r.url())});
  page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|THREE/i.test(m.text()))errors.push(m.text().slice(0,300))});
  const check=async(name,fn)=>{
   const t=Date.now();let ok=true,info='';
   try{info=await fn()||''}catch(e){ok=false;info=String(e.message).split('\n')[0].slice(0,260)}
   results.push({device:d.name,name,ok,info,ms:Date.now()-t});console.log(ok?'PASS':'FAIL',d.name,'·',name,info?'· '+info:'')
  };
  const go=id=>d.touch?page.locator('[data-do="'+id+'"]:visible').first().tap():page.locator('[data-do="'+id+'"]:visible').first().click();
  const shot=n=>page.screenshot({path:`${out}/${engine}-${d.id}-${n}.png`,timeout:90000});
  // Kéo ngang: ngón tay thật qua CDP trên Chrome, chuột ở trình duyệt khác. Cùng đi qua pointer event.
  const drag=async dx=>{
   const y=d.h*.7;let x=d.w/2-dx/2;
   if(d.touch&&engine==='chromium'){const c=await ctx.newCDPSession(page),s=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p});await s('touchStart',[{x,y}]);for(let i=0;i<8;i++){x+=dx/8;await s('touchMove',[{x,y}]);await delay(20)}await s('touchEnd',[]);await c.detach()}
   else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y,{steps:8});await page.mouse.up()}
  };
  await check('Mở game, không lỗi, không thiếu file',async()=>{
   await page.goto(base+'/',{waitUntil:'load'});
   try{await page.waitForFunction(()=>document.body.classList.contains('live'),null,{timeout:60000})}
   catch{const why=await page.evaluate(()=>{const c=document.createElement('canvas');let m='';c.addEventListener('webglcontextcreationerror',e=>m=e.statusMessage);const g=c.getContext('webgl2');return {webgl2:!!g,message:m,gl:!!R3.gl,ready:R3.ready,hidden:document.hidden}});throw Error('Không dựng được 3D '+JSON.stringify(why)+' '+errors.join(' | '))}
   await delay(600);
   assert.deepEqual(errors,[]);assert.deepEqual(bad,[])
  });
  await check('Menu, gara, chọn chặng, cách chơi: không tràn ngang, nút đủ lớn',async()=>{
   let n=0;
   for(const id of ['tracks','garage','help','start']){
    await go(id);await delay(250);
    const r=await page.evaluate(()=>{const p=document.querySelector('#panel').getBoundingClientRect(),o=document.querySelector('#overlay');return {wide:p.left<-1||p.right>innerWidth+1||o.scrollWidth>o.clientWidth+1,small:[...document.querySelectorAll('#panel button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect()).filter(b=>b.height<35||b.width<40).length,clip:[...document.querySelectorAll('#panel button b')].filter(b=>b.scrollWidth>b.clientWidth+2&&getComputedStyle(b).overflow!=='visible').length}});
    assert(!r.wide,id+' tràn ngang');assert.equal(r.small,0,id+' có nút quá nhỏ');assert.equal(r.clip,0);n++;
    await page.locator('#panel header [data-do=menu]').click()
   }
   await shot('menu');return n+' bảng'
  });
  await check('Khai báo tên một lần, có trên bảng xếp hạng, lưu lại sau khi tải trang',async()=>{
   await go('start');assert(await page.locator('#nick').isVisible(),'chưa hỏi tên');await go('nickSave');assert(await page.locator('#nick').isVisible(),'nhận tên trống');
   await page.fill('#nick','Lin '+d.id.slice(0,6));await go('nickSave');assert.equal(await page.evaluate(()=>view),'difficulty');await page.locator('#panel header [data-do=menu]').click();
   await go('rank');await page.waitForFunction(()=>!document.querySelector('#rankList').textContent.includes('Đang tải'));
   for(const id of ['rank_t0','rank_net','rank_all']){await go(id);await delay(300);assert.equal(await page.evaluate(()=>{const p=document.querySelector('#panel');return p.scrollWidth>p.clientWidth+1||[...p.querySelectorAll('button b,.tag')].some(b=>b.scrollWidth>b.clientWidth+2)}),false,id+' tràn chữ')}
   await page.locator('#panel header [data-do=menu]').click();await page.reload();await page.waitForFunction(()=>document.body.classList.contains('live'),null,{timeout:60000});
   assert.equal(await page.evaluate(()=>data.name),'Lin '+d.id.slice(0,6));assert.deepEqual(await page.evaluate(()=>{const n=document.querySelector('nav').getBoundingClientRect(),bad=[];if(n.right>innerWidth+1||n.bottom>innerHeight+1)bad.push('nav '+[n.right,n.bottom,innerWidth,innerHeight].map(Math.round));for(const b of document.querySelectorAll('nav button')){const r=b.getBoundingClientRect(),t=b.querySelector('b').getBoundingClientRect();if(t.left<r.left+3||t.right>r.right-3||t.bottom>r.bottom+1||t.top<r.top-1)bad.push(b.textContent.trim()+' '+[t.left-r.left,r.right-t.right,r.bottom-t.bottom].map(Math.round))}return bad}),[],'menu tràn')
  });
  await check('Chữ nét: không viền màu, không bóng nhòe',async()=>{
   const s=await page.evaluate(()=>['#speed','#callout','#count','#combo'].map(k=>getComputedStyle(document.querySelector(k)).textShadow));
   for(const t of s){const layers=t==='none'?[]:t.split(/,(?![^(]*\))/);assert(layers.length<=1,'nhiều lớp bóng: '+t);assert(/^none|rgba?\(0, 0, 0/.test(t),'bóng có màu: '+t)}
  });
  await go('start');await go('mode0');await page.waitForFunction(()=>view==='countdown'||view==='racing',null,{timeout:60000});
  await check('Chỉ có nút Phóng và tạm dừng (Đá ẩn), có hướng dẫn lái',async()=>{
   assert.equal(await page.locator('#race button:visible:not(#kick)').count(),2);assert(!d.touch||await page.evaluate(()=>coach.now==='drive'&&kickBtn.hidden),'trận đầu phải dạy lái trước');const q=await page.locator('#dash').boundingBox();assert(q.width>=80&&q.height>=80&&q.x+q.width<=d.w&&q.y+q.height<=d.h,'nút Phóng sai chỗ '+JSON.stringify(q));
   const t=await page.evaluate(()=>touchMode?document.querySelector('#coach b').textContent:dragHint.hidden?'':dragHint.textContent);assert(t.includes(d.touch?'Kéo để lái':'để lái'),'hướng dẫn: '+t);return t.trim().slice(0,40)
  });
  await page.waitForFunction(()=>view==='racing'&&race.p.v>12,null,{timeout:60000});
  await check('Lái: xe đi theo '+(d.touch?'ngón tay':'chuột và phím ← →'),async()=>{
   const x=()=>page.evaluate(()=>[race.p.x,race.aim]);
   if(!d.touch){const a=(await x())[0];await page.keyboard.down('ArrowLeft');await page.waitForFunction(a=>race.p.x<a-.6||race.p.fall,a);await page.keyboard.up('ArrowLeft')}
   await drag(d.w*.22);const r=await x();assert(r[1]!==null,'chưa nhận thao tác kéo');
   await page.waitForFunction(()=>Math.abs(race.p.x-race.aim)<.9||race.p.fall,null,{timeout:20000});const m=(await x())[1];await drag(-d.w*.22);const e=(await x())[1];assert(e<m-.5,'kéo ngược: '+m+' → '+e);
   return 'đích '+m.toFixed(1)+' → '+e.toFixed(1)+' m'
  });
  await check('Có tiếng máy khi đua, và tự mở lại sau khi hệ thống ngắt tiếng',async()=>{
   const level=()=>page.evaluate(async()=>{const a=ac.createAnalyser();a.fftSize=8192;master.connect(a);await new Promise(r=>setTimeout(r,500));const b=new Float32Array(8192);a.getFloatTimeDomainData(b);master.disconnect(a);return [ac.state,Math.sqrt(b.reduce((s,v)=>s+v*v,0)/b.length)]});
   let r=await level();assert.equal(r[0],'running');assert(r[1]>.01,'quá nhỏ '+r[1]);
   await page.evaluate(()=>ac.suspend());assert.equal(await page.evaluate(()=>ac.state),'suspended');await drag(30);await page.waitForFunction(()=>ac?.state==='running',null,{timeout:20000});
   return 'mức '+(20*Math.log10(r[1])).toFixed(0)+' dB'
  });
  await check('Lách ra khi đối thủ ra đòn: né được, +nitro, đứng yên thì trúng',async()=>{
   const r=await page.evaluate(()=>{const f=dx=>{const r=new Race(0,0,[0,0,0]);r.cars=[];r.hazards=[];r.nextEvent=1e9;r.rivals.forEach(a=>a.z=900);const o=r.rivals[0];r.p.v=o.v=40;r.p.energy=0;o.z=.2;o.x=1.2;o.goal=o.home=1.2;o.brain=9;o.wind=1/60;r.p.x=1.2-dx;r.step(1/60,{});return [r.evades,Math.round(r.p.energy),r.p.life]};return [f(2.6),f(1.2)]});
   assert.equal(r[0][0],1);assert(r[0][1]>=18);assert.equal(r[0][2],100);assert(r[1][2]<100);return '+'+r[0][1]+' nitro'
  });
  await check('Giữ nút Phóng: vượt hẳn tốc độ thường, vẫn lái được, thả ra thì thôi',async()=>{
   await page.evaluate(()=>{race.p.life=100;race.p.fall=0;race.p.energy=race.spec.cap;race.p.block=0;race.cars=[];race.hazards=[];race.nextEvent=1e9;race.rivals.forEach((r,i)=>r.z=race.p.z+300+i*9)});
   const b=await page.locator('#dash').boundingBox(),at={x:b.x+b.width/2,y:b.y+b.height/2};let up;
   if(d.touch&&engine==='chromium'){const c=await ctx.newCDPSession(page),s=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p}),f={x:d.w*.4,y:d.h*.6,id:2},h={...at,id:1};await s('touchStart',[h]);await s('touchStart',[h,f]);const a=await page.evaluate(()=>race.aim);await s('touchMove',[h,{...f,x:f.x-d.w*.2}]);assert(await page.evaluate(a=>race.aim<a-.5,a),'giữ nút thì không lái được');up=async()=>{await s('touchEnd',[]);await c.detach()}}
   else{await page.mouse.move(at.x,at.y);await page.mouse.down();up=()=>page.mouse.up()}
   await page.waitForFunction(()=>race.p.boost&&race.p.v>race.spec.v+12,null,{timeout:40000});const v=await page.evaluate(()=>race.p.v*3.6);await up();await page.waitForFunction(()=>!race.p.boost,null,{timeout:20000});return Math.round(v)+' km/h'
  });
  await check('Đấm đá có nhịp: chạm mới tính, ở xa thì đá, có người lái đủ khớp',async()=>{
   const r=await page.evaluate(()=>{const f=dx=>{const r=new Race(0,0,[0,0,0]);r.cars=[];r.hazards=[];r.nextEvent=1e9;r.rivals.forEach(a=>a.z=900);const o=r.rivals[0];r.p.v=o.v=40;r.p.x=-.6;o.z=.2;o.x=r.p.x+dx;o.goal=o.home=o.x;o.brain=9;o.cd=9;r.hit();const now=r.hits;for(let i=0;i<14;i++)r.step(1/60,{});return [now,r.hits,r.p.kick]};return [f(1.3),f(2.1),R3.packReady.has('common'),!!R3.models.common?.rider.attributes.skinIndex]});
   assert.deepEqual(r,[[0,1,false],[0,1,true],true,true])
  });
  if(d.touch)await check('Tự đánh khi áp sát, không tự phóng thay người chơi',async()=>{
   const r=await page.evaluate(()=>{const r=new Race(0,0,[0,0,0]);r.cars=[];r.hazards=[];r.nextEvent=1e9;r.rivals.forEach(a=>a.z=900);r.p.v=40;r.p.energy=100;const o=r.rivals[0];o.z=1;o.x=1.3;o.v=40;r.aim=0;let b=0;for(let i=0;i<40;i++){r.step(1/60,touchAssist(r,{}));b+=r.p.boost}return [r.hits,b]});assert(r[0]>0,'không tự đánh');assert.equal(r[1],0,'tự phóng');return r[0]+' đòn'
  });
  await check(d.touch?'Nút Đá: hiện khi đối thủ ở sát, bấm là ngã, trượt từ Phóng lên cũng đá, học xong thì thôi dạy':'PC không có nút Đá, phím cách vẫn đánh',async()=>{
   await page.evaluate(()=>{const p=race.p;p.life=100;p.fall=p.safe=p.hurt=0;race.cars=[];race.hazards=[];race.event=null;race.nextEvent=race.nextWind=race.nextStrike=1e9;race.shortcuts=[];race.rivals.forEach((r,i)=>r.z=p.z+400+i*9);
    window.hold=(dx)=>{clearInterval(window.iv);window.iv=setInterval(()=>{const o=race.rivals[0],q=race.p;race.rivals.forEach((r,i)=>{if(i)r.z=Math.max(r.z,q.z+300)});q.life=100;if(!o.fall&&!race.strike?.heavy){o.life=2;o.safe=0;o.cd=9;o.wind=0;o.z=q.z+1.2;o.x=clamp(q.x+dx,-4.9,4.9);o.v=q.v}},8)};hold(race.p.x>0?-2.1:2.1)});
   if(!d.touch){await delay(600);assert(!await page.locator('#kick').isVisible());const h=await page.evaluate(()=>race.hits);let hit=false;for(let i=0;i<40&&!hit;i++){await page.keyboard.press('Space');await delay(400);hit=await page.evaluate(h=>race.hits>h&&!touchMode,h)}assert(hit,'phím cách không ra đòn');await page.evaluate(()=>clearInterval(iv));return}
   await page.waitForFunction(()=>!kickBtn.hidden&&!race.kickCd,null,{timeout:30000});const k0=await page.evaluate(()=>race.kos),q=await page.locator('#kick').boundingBox();assert(q.width>=80&&q.x+q.width<=d.w&&q.y>0,'nút Đá sai chỗ');await shot('da');
   await page.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await page.waitForFunction(k=>race.kos>k,k0,{timeout:20000});assert(await page.evaluate(()=>data.taught.kick===1&&data.taught.drive===1));
   if(engine==='chromium'){await page.waitForFunction(()=>!kickBtn.hidden&&!race.kickCd,null,{timeout:30000});const k1=await page.evaluate(()=>race.kos),b=await page.locator('#dash').boundingBox(),x=b.x+b.width/2,c=await ctx.newCDPSession(page),s=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p});await s('touchStart',[{x,y:b.y+b.height/2}]);for(let i=1;i<=5;i++)await s('touchMove',[{x,y:b.y+b.height/2+(q.y+q.height/2-b.y-b.height/2)*i/5}]);assert(await page.evaluate(()=>!!keys.boost),'trượt lên làm mất Phóng');await page.waitForFunction(k=>race.kos>k,k1,{timeout:20000});await s('touchEnd',[]);await c.detach()}
   await page.evaluate(()=>{clearInterval(iv);race.rivals.forEach((r,i)=>r.z=race.p.z+300+i*9)});await page.waitForFunction(()=>kickBtn.hidden,null,{timeout:20000});assert.equal(await page.evaluate(()=>coach.now),'')
  });
  await check('HUD: các ô không đè nhau, không ra ngoài màn',async()=>{
   const r=await page.evaluate(async()=>{
    active=false;cancelAnimationFrame(frameId);const show=(s,t)=>{const e=document.querySelector(s);e.hidden=false;if(t)e.textContent=t};
    dragHint.hidden=true;count.hidden=true;show('#challenge','Bị áp sát · Lách ra · 6s');showAlert('drone','Đang bị nhắm · Đổi làn',9,'bad');show('#callout','Hoàn thành! +15 nitro');show('#combo','Combo ×8');if(touchMode)show('#kick');hud.gap.textContent='Linh Thông · Trước 128 m';await new Promise(r=>setTimeout(r,350));
    const ids=['#status','#distance','#pace','#rivalHUD','#heat','#challenge','#alert','#callout','#combo','#dash',...(touchMode?['#kick']:[]),'#race [data-do=pause]'],b=ids.map(s=>{const e=document.querySelector(s);const g=document.createRange();g.selectNodeContents(e);const q=['#callout','#pace','#combo'].includes(s)?g.getBoundingClientRect():e.getBoundingClientRect();return [s,q.left,q.top,q.right,q.bottom]}),bad=[];
    for(const a of b)if(a[1]<-1||a[3]>innerWidth+1||a[2]<-1||a[4]>innerHeight+1)bad.push(a[0]+' ra ngoài');
    for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const A=b[i],B=b[j];if(Math.min(A[3],B[3])-Math.max(A[1],B[1])>2&&Math.min(A[4],B[4])-Math.max(A[2],B[2])>2)bad.push(A[0]+' đè '+B[0])}return bad});
   await shot('hud');assert(!r.length,r.join(', '))
  });
  await check('10 chặng: dựng được, đúng độ nét màn hình, hình không trống',async()=>{
   const r=await page.evaluate(async()=>{
    const soft=R3.soft,rows=[];pause=()=>{};document.querySelector('#challenge').hidden=alertBox.hidden=callout.hidden=hud.combo.hidden=true;
    const probe=document.createElement('canvas');probe.width=probe.height=48;const g=probe.getContext('2d',{willReadFrequently:true});
    for(let l=0;l<10;l++){await startRace(l,0);active=false;cancelAnimationFrame(frameId);race.p.z=420;race.rivals.forEach((r,i)=>r.z=425+i*6);R3.soft=false;sizeGame();const full=world.width/innerWidth;R3.soft=soft;sizeGame();render(race,.016);R3.soft=false;render(race,.016);R3.soft=soft;g.drawImage(world,0,0,48,48);const p=g.getImageData(0,0,48,48).data;let s=0,q=0;for(let i=0;i<p.length;i+=4){const v=p[i]+p[i+1]+p[i+2];s+=v;q+=v*v}const n=p.length/4;rows.push([full,Math.sqrt(q/n-(s/n)**2)])}
    count.hidden=true;return rows});
   const want=Math.min(d.touch?2.25:2,Math.max(1.5,d.dpr));for(const [i,[full,sd]] of r.entries()){assert(full>=Math.min(want,Math.sqrt(4200000/(d.w*d.h)))-.05,'chặng '+(i+1)+' chỉ vẽ '+full.toFixed(2)+'x');assert(sd>25,'chặng '+(i+1)+' hình trống '+sd)}
   assert.deepEqual(await page.evaluate(()=>[...Array(10).keys()].filter(i=>!R3.packReady.has('world-'+i))),[],'thiếu model');assert.deepEqual(errors,[]);return 'vẽ '+r[0][0].toFixed(2)+'x'
  });
  await check('Tạm dừng rồi chơi tiếp',async()=>{
   await page.reload();await page.waitForFunction(()=>document.body.classList.contains('live'),null,{timeout:60000});await go('start');await go('mode0');await page.waitForFunction(()=>view==='racing',null,{timeout:60000});await go('pause');const t=await page.evaluate(()=>race.time);await delay(500);assert.equal(await page.evaluate(()=>race.time),t);await go('resume');await page.waitForFunction(t=>race.time>t+.3,t)
  });
  await check('Đua hết chặng 1, nhận xu, tải lại vẫn còn',async()=>{
   await page.evaluate(()=>{const s=Race.prototype.step;Race.prototype.step=function(dt,k){const q=this.p;let g=0,m=-1e9;for(let i=0;i<9;i++){const X=-4.2+i*1.05;let v=-Math.abs(X-q.x)*.3;for(const c of this.cars){const d=c.z-q.z,t=d/Math.max(4,q.v-c.v);if(d>-3&&t<2.4&&Math.abs(c.x-X)<1.5)v-=20/(.3+t)}if(v>m){m=v;g=X}}this.aim=g;s.call(this,dt,touchAssist(this,{}))}});
   await page.locator('.inner.finish').waitFor({timeout:150000});const r=await page.evaluate(()=>[race.done,race.rank,race.total,data.cash,race.time]);await page.waitForFunction(()=>!document.querySelector('#runRank').textContent.includes('Đang gửi'));const rk=await page.evaluate(()=>document.querySelector('#runRank').textContent);await shot('ketqua');assert(rk.includes('chặng này'),'chưa lên bảng: '+rk);assert(r[0],'không về đích');assert(r[2]>0);await page.reload();assert.equal(await page.evaluate(()=>data.cash),r[3]);return 'hạng '+r[1]+', +'+r[2]+' xu, '+r[4].toFixed(1)+' giây · '+rk
  });
  await check('Không có lỗi JavaScript trong cả phiên',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(bad,[])});
  await ctx.close()
 }
 await browser.close();server?.kill();
 fs.writeFileSync(`${out}/${engine}.json`,JSON.stringify(results,null,1));const f=results.filter(r=>!r.ok);console.log(`\n${engine}: ${results.length-f.length}/${results.length} đạt`);if(f.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exit(1)});
