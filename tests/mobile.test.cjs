// Real browser regression: four independent touch-only browser sessions,
// sharing one game server. BASE_URL optionally targets a deployed instance.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const url = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/,'');
const delay = ms => new Promise(r=>setTimeout(r,ms));
(async()=>{
 const server = process.env.BASE_URL ? null : spawn(process.execPath,['scripts/dev.mjs'],{stdio:'inherit'});
 let browser;
 try {
  if(process.env.EXPECTED_COMMIT){
   let ready=false;
   for(let n=0;n<120;n++){try{const r=await fetch(url+'/version.json?check='+Date.now());if(r.ok&&(await r.json()).commit===process.env.EXPECTED_COMMIT){ready=true;break}}catch{}await delay(5000)}
   assert(ready,'Expected Cloudflare commit did not become live');
   console.log('Verified production commit:',process.env.EXPECTED_COMMIT);
  }else for(let n=0;n<50;n++){try{if((await fetch(url)).ok)break}catch{}await delay(200)}
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const names=['Linh QA','Binh QA','An QA','Minh QA'];
  const pages=[],contexts=[],errors=[];
  const sizes=[{width:390,height:844},{width:360,height:800},{width:844,height:390},{width:412,height:915}];
  const act=(p,id)=>p.locator('[data-do="'+id+'"]:visible').first();
  async function create(i){
   const ctx=await browser.newContext({viewport:sizes[i%4],isMobile:true,hasTouch:true,deviceScaleFactor:1});
   contexts.push(ctx);
   const p=await ctx.newPage();pages.push(p);
   p.on('pageerror',e=>errors.push(e.message));
   const response=await p.goto(url+'/',{waitUntil:'load',timeout:30000});
   console.log('Game navigation',i,response?.status(),p.url(),await p.title());
   assert(response?.ok(),'Game HTML failed: '+response?.status()+' '+(await p.locator('body').innerText()).slice(0,500));
   if(!await p.locator('[data-do=netOpen]').count()) throw Error('Game menu absent: '+(await p.locator('body').innerText()).slice(0,500));
   return p;
  }
  const host=await create(0);
  await act(host,'netOpen').tap();
  await host.locator('#netName').fill(names[0]);
  await act(host,'netCreate').tap();
  await host.locator('#netLink').waitFor({state:'visible',timeout:20000});
  const invite=await host.locator('#netLink').inputValue();
  assert.match(invite,/\?room=[A-Z2-9]{6}$/);
  assert(await host.locator('#netQR').isVisible(),'QR visible');
  for(let i=1;i<4;i++){
   const p=await create(i);
   await p.goto(invite,{waitUntil:'domcontentloaded'});
   await p.locator('#netName').fill(names[i]);
   await act(p,'netJoin').tap();
   await act(p,'netReady').waitFor({state:'visible',timeout:20000});
   await act(p,'netReady').tap();
  }
  await host.waitForFunction(()=>document.querySelector('#roster')?.children.length===4&& !document.querySelector('[data-do=netStart]')?.disabled);
  const fifth=await create(4);
  await fifth.goto(invite);await fifth.locator('#netName').fill('Extra QA');await act(fifth,'netJoin').tap();
  await fifth.waitForFunction(()=>document.querySelector('#netNote')?.textContent.includes('đủ 4'));
  await contexts[4].close();
  await act(host,'netStart').tap();
  await Promise.all(pages.slice(0,4).map(async (p,i)=>{try{await p.locator('#race').waitFor({state:'visible',timeout:25000});console.log('Race visible',i)}catch(e){console.error('Race not visible',i,(await p.locator('body').innerText()).slice(0,600),errors);throw e}}));
  for(const p of pages.slice(0,4)){
    await p.waitForFunction(()=>parseInt(document.querySelector('#speed').textContent,10)>0,null,{timeout:25000});
    assert.equal(await p.locator('#race button:visible').count(),1,'only the pause button stays on screen');
  }
  // Một ngón kéo ngang: xe phải đi theo cả hai chiều.
  async function drag(p,dx){
   const cdp=await p.context().newCDPSession(p),v=p.viewportSize(),y=v.height*.72;let x=v.width*.5-dx/2;
   const send=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
   await send('touchStart',[{x,y}]);for(let i=0;i<8;i++){x+=dx/8;await send('touchMove',[{x,y}]);await delay(25)}
   await send('touchEnd',[]);await cdp.detach()
  }
  await Promise.all(pages.slice(0,4).map(async(p,i)=>{
   const dir=i%2?1:-1,at=()=>p.evaluate(()=>race?.aim);
   await drag(p,dir*110);const a=await at();assert(a*dir>.8,'drag moves the target: '+a);
   await p.waitForFunction(([a,dir])=>race&&(race.p.fall>0||Math.abs(race.p.x-a)<1.1),[a,dir],{timeout:15000});
   await drag(p,-dir*110);const b=await at();assert((a-b)*dir>.8,'drag back: '+b)
  }));
  await contexts[1].setOffline(true);await delay(4000);await contexts[1].setOffline(false);
  await pages[1].reload({waitUntil:'domcontentloaded'});
  await pages[1].locator('#race').waitFor({state:'visible',timeout:25000});
  await Promise.all(pages.slice(0,4).map(p=>p.locator('#heading').filter({hasText:'Kết quả'}).waitFor({state:'visible',timeout:110000})));
  const result=await Promise.all(pages.slice(0,4).map(p=>p.locator('#roster > div').evaluateAll(rows=>rows.map(r=>[r.children[0].textContent,r.children[1].textContent.replace(' (bạn)',''),r.children[2].textContent]))));
  for(const r of result)assert.deepEqual(r,result[0]);
  assert(result[0].some(row=>row[2].endsWith(' s')),'at least one finisher');
  // Bảng đua nhóm: máy chủ tự ghi, chỉ kiểm tra trên máy chủ thử (bot không được ghi vào bảng thật).
  if(!process.env.BASE_URL){
   const top=await host.evaluate(()=>scoreCall({action:'top',board:'net'}));
   assert.equal(top.rows.length,result[0].filter(r=>r[2].endsWith(' s')).length,'group board');assert.equal(top.rows.reduce((n,r)=>n+r.wins,0),1);
  }
  await act(host,'netAgain').tap();
  await host.locator('#netLink').waitFor({state:'visible'});
  await act(host,'netExit').tap();
  await pages[1].waitForFunction(()=>!!document.querySelector('[data-do=netStart]'));
  for(const p of pages.slice(1,4))await act(p,'netExit').tap();
  assert.deepEqual(errors,[]);
  console.log('PASS: 4 mobile sizes, QR, invite, full room, one-finger drag steering, outage/reload, shared standings, rematch, host migration');
  console.log(result[0]);
 } finally {await browser?.close();server?.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
