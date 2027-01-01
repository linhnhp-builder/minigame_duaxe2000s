let ac,master,motor,motor2,gain,wind,white,filter,airFilter,silent;
// Loa điện thoại gần như không phát được dưới 400 Hz. Tiếng máy vì vậy gồm hai dao động lệch nhau,
// bóp méo nhẹ để có họa âm cao, rồi nhấn quanh 900 Hz.
function buildSound(){
 const A=ac,limit=A.createDynamicsCompressor();limit.threshold.value=-14;limit.ratio.value=8;limit.attack.value=.004;limit.release.value=.16;
 master=A.createGain();master.gain.value=.9;master.connect(limit).connect(A.destination);
 motor=A.createOscillator();motor.type='sawtooth';motor2=A.createOscillator();motor2.type='square';
 const sub=A.createGain();sub.gain.value=.4;const drive=A.createWaveShaper(),curve=new Float32Array(257);for(let i=0;i<257;i++)curve[i]=Math.tanh((i/128-1)*2.6);drive.curve=curve;
 const body=A.createBiquadFilter();body.type='peaking';body.frequency.value=900;body.Q.value=.8;body.gain.value=9;
 filter=A.createBiquadFilter();filter.type='lowpass';filter.frequency.value=900;gain=A.createGain();gain.gain.value=0;
 motor.connect(drive);motor2.connect(sub).connect(drive);drive.connect(body).connect(filter).connect(gain).connect(master);motor.start();motor2.start();
 white=A.createBuffer(1,A.sampleRate,A.sampleRate);const samples=white.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const air=A.createBufferSource();air.buffer=white;air.loop=true;wind=A.createGain();wind.gain.value=0;
 airFilter=A.createBiquadFilter();airFilter.type='lowpass';airFilter.frequency.value=970;air.connect(airFilter).connect(wind).connect(master);air.start()
}
// iPhone đang gạt nút im lặng sẽ tắt tiếng Web Audio, trừ khi trang báo mình phát nội dung chính.
// iOS cũ chưa có audioSession thì phát kèm một thẻ audio câm để đạt cùng kết quả.
function claimSpeaker(){
 try{
  if(navigator.audioSession){navigator.audioSession.type='playback';return}
  if(silent||!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return;
  const n=4000,b=new DataView(new ArrayBuffer(44+n)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);
  silent=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));silent.loop=true
 }catch{}
}
let askedAt=0,rebuilt=0;
function initAudio(){
 if(!data.sound)return;
 try{
  // Đã xin mở lại hơn 2,5 giây mà vẫn kẹt thì dựng mới, tối đa ba lần để máy không có loa khỏi dựng mãi.
  if(ac&&ac.state!=='running'&&askedAt&&performance.now()-askedAt>2500&&rebuilt<3){rebuilt++;askedAt=0;ac.close().catch(()=>{});ac=null}
  if(!ac||ac.state==='closed'){claimSpeaker();ac=new (window.AudioContext||window.webkitAudioContext)();buildSound()}
  silent?.play().catch(()=>{});
  // iOS còn có trạng thái "interrupted" sau cuộc gọi, khóa màn hình hoặc chuyển ứng dụng.
  if(ac.state==='running'){askedAt=rebuilt=0;return}
  askedAt=askedAt||performance.now();ac.resume().then(()=>{askedAt=rebuilt=0}).catch(()=>{})
 }catch(e){ac=null}
}
// Mọi cú chạm đều mở lại tiếng, kể cả kéo ngón tay lúc đang đua.
for(const type of ['pointerdown','pointerup','touchend','keydown'])window.addEventListener(type,()=>{if(data.sound&&ac?.state!=='running')initAudio()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)silent?.pause();else if(ac&&data.sound)initAudio()});
function fx(k){
 if(!ac||!data.sound)return;
 if(k==='down'){crackle();return}
 const d={swing:[500,1500,.13,.16,1],pad:[300,1700,.3,.22],slip:[900,300,.3,.32,1],sand:[700,200,.35,.4,1],emp:[1900,120,.45,.2],wind:[300,900,.9,.4,1],lock:[1250,1240,.12,.14],strike:[2600,70,.6,.8,1],heat:[420,980,.4,.14],kick:[1500,55,.26,1.15,1],counter:[1600,90,.25,1,1],event:[480,870,.23,.12],dodge:[710,1480,.14,.18],clear:[620,1450,.27,.18],fail:[260,130,.2,.1],click:[330,140,.07,.14],tick:[620,600,.09,.22],go:[960,950,.25,.21],boost:[260,3800,.7,.75,1],up:[900,70,.085,.75,1],launch:[200,2600,.8,.8,1],crash:[2400,130,.64,.85,1],hit:[1900,150,.17,1,1],ouch:[610,95,.25,.65,1],miss:[680,100,.1,.17,1],ko:[1800,180,.29,.93,1],near:[800,400,.12,.17,1],win:[450,1210,.31,.16]}[k];
 if(!d)return;
 let [start,end,duration,volume,noisy]=d,now=ac.currentTime,node=noisy?ac.createBufferSource():ac.createOscillator(),amp=ac.createGain(),freq;
 if(noisy){
  node.buffer=white;let f=ac.createBiquadFilter();f.type='lowpass';freq=f.frequency;node.connect(f).connect(amp);
 }else{node.type='triangle';freq=node.frequency;node.connect(amp)}
 freq.setValueAtTime(start,now);freq.exponentialRampToValueAtTime(end,now+duration);
 amp.gain.setValueAtTime(volume,now);amp.gain.exponentialRampToValueAtTime(.001,now+duration);amp.connect(master);
 node.start(now);node.stop(now+duration+.01)
}
// Nhả ga, trả số: ống xả nổ lụp bụp vài tiếng ngắn không đều
function crackle(){
 const t=ac.currentTime;for(let i=0;i<4;i++){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),a=t+i*.055+Math.random()*.03;s.buffer=white;f.type='bandpass';f.frequency.value=500+Math.random()*900;f.Q.value=1.1;g.gain.setValueAtTime(.0001,t);g.gain.setValueAtTime(.55-.1*i,a);g.gain.exponentialRampToValueAtTime(.001,a+.05);s.connect(f).connect(g).connect(master);s.start(a,Math.random()*.8);s.stop(a+.06)}
}
// Vật lướt sát bên tai: tiếng gió quét từ cao xuống thấp, lệch hẳn về một bên
function whoosh(side,k=.6){
 if(!ac||!data.sound)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?.();s.buffer=white;f.type='bandpass';f.Q.value=.9;
 f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(2400,t+.09);f.frequency.exponentialRampToValueAtTime(320,t+.42);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.95*k,t+.10);g.gain.exponentialRampToValueAtTime(.001,t+.44);
 s.connect(f).connect(g);if(p){p.pan.value=clamp(side||0,-1,1)*.85;g.connect(p).connect(master)}else g.connect(master);s.start(t,Math.random()*.5);s.stop(t+.46)
}
function hpWind(t,p){if(airFilter)airFilter.frequency.setTargetAtTime(420+p.v*24+(p.boost?1700+sin(race.time*9)*260:0),t,.09)}
function engineSound(active){
 if(!ac)return;
 let t=ac.currentTime;
 if(active&&data.sound){
  let p=race.p;let gear=Math.min(5,Math.floor(p.v/11)),rpm=p.rpm!==undefined?58+p.rpm*118+(p.gear||1)*6+p.v*.35+sin(race.time*43)*1.8*(1+p.rpm):64+p.v*2.1+(p.v-gear*11)*5.4+sin(race.time*39)*1.6+(p.boost?44:0);const load=p.rpm===undefined?1:p.shift?.25:.72+.5*p.rpm;
  filter.frequency.setTargetAtTime(620+p.v*20+(p.rpm||.6)*900+(p.boost?1100:0),t,.055);
  hpWind(t,p);
  motor.frequency.setTargetAtTime(rpm,t,.022);motor2.frequency.setTargetAtTime(rpm*1.507,t,.022);
  gain.gain.setTargetAtTime(p.fall?.015:.074*load,t,.022);wind.gain.setTargetAtTime(.00004*p.v*p.v+(p.boost?.2:0),t,p.boost?.16:.3)
 }else{gain.gain.setTargetAtTime(0,t,.025);wind.gain.setTargetAtTime(0,t,.025)}
}
function syncSound(){
 for(let s of $$('.sound')){s.setAttribute('aria-label',data.sound?'Tắt âm thanh':'Bật âm thanh');s.innerHTML=ic(data.sound?'sound':'mute');drawIcons(s)}
 if(ac)master.gain.value=data.sound?.9:0
}
