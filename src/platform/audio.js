let ac,master,motor,gain,wind,white,filter,airFilter;
function initAudio(){
 if(!data.sound)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   master=ac.createGain();master.gain.value=.48;master.connect(ac.destination);
   motor=ac.createOscillator();motor.type='sawtooth';gain=ac.createGain();gain.gain.value=0;filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=240;
   motor.connect(filter).connect(gain).connect(master);motor.start();
   white=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let samples=white.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   let air=ac.createBufferSource();air.buffer=white;air.loop=true;wind=ac.createGain();wind.gain.value=0;
   let hp=airFilter=ac.createBiquadFilter();hp.type='lowpass';hp.frequency.value=970;air.connect(hp).connect(wind).connect(master);air.start();
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch(e){ac=null}
}
function fx(k){
 if(!ac||!data.sound)return;
 const d={pad:[300,1700,.3,.22],slip:[900,300,.3,.32,1],sand:[700,200,.35,.4,1],emp:[1900,120,.45,.2],wind:[300,900,.9,.4,1],lock:[1250,1240,.12,.14],strike:[2600,70,.6,.8,1],heat:[420,980,.4,.14],kick:[1200,70,.2,1,1],counter:[1600,90,.25,1,1],event:[480,870,.23,.12],dodge:[710,1480,.14,.18],clear:[620,1450,.27,.18],fail:[260,130,.2,.1],click:[330,140,.07,.14],tick:[620,600,.09,.22],go:[960,950,.25,.21],boost:[280,1500,.36,.27,1],crash:[2400,130,.64,.85,1],hit:[1500,260,.14,.91,1],ouch:[610,95,.25,.65,1],miss:[680,100,.1,.17,1],ko:[1800,180,.29,.93,1],near:[800,400,.12,.17,1],win:[450,1210,.31,.16]}[k];
 if(!d)return;
 let [start,end,duration,volume,noisy]=d,now=ac.currentTime,node=noisy?ac.createBufferSource():ac.createOscillator(),amp=ac.createGain(),freq;
 if(noisy){
  node.buffer=white;let f=ac.createBiquadFilter();f.type='lowpass';freq=f.frequency;node.connect(f).connect(amp);
 }else{node.type='triangle';freq=node.frequency;node.connect(amp)}
 freq.setValueAtTime(start,now);freq.exponentialRampToValueAtTime(end,now+duration);
 amp.gain.setValueAtTime(volume,now);amp.gain.exponentialRampToValueAtTime(.001,now+duration);amp.connect(master);
 node.start(now);node.stop(now+duration+.01)
}
function hpWind(t,p){if(airFilter)airFilter.frequency.setTargetAtTime(420+p.v*24+(p.boost?850:0),t,.09)}
function engineSound(active){
 if(!ac)return;
 let t=ac.currentTime;
 if(active&&data.sound){
  let p=race.p;let gear=Math.min(5,Math.floor(p.v/11)),rpm=42+p.v*1.45+(p.v-gear*11)*3.2+sin(race.time*39)*1.45+(p.boost?18:0);
  filter.frequency.setTargetAtTime(210+p.v*5+(p.boost?195:0),t,.055);
  hpWind(t,p);
  motor.frequency.setTargetAtTime(rpm,t,.045);
  gain.gain.setTargetAtTime(p.fall?.018:.095,t,.04);wind.gain.setTargetAtTime(.00125*p.v+(p.boost?.08:0),t,.1)
 }else{gain.gain.setTargetAtTime(0,t,.025);wind.gain.setTargetAtTime(0,t,.025)}
}
function syncSound(){
 for(let s of $$('.sound')){s.setAttribute('aria-label',data.sound?'Tắt âm thanh':'Bật âm thanh');s.innerHTML=ic(data.sound?'sound':'mute');drawIcons(s)}
 if(ac)master.gain.value=data.sound?.48:0
}
