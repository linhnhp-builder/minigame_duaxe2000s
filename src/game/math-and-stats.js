const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
function randomStream(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function stats(which,mods){
 let bike=bikes[which];
 return {v:(bike.v+mods[0]*6)/3.6,force:bike.force+mods[0]*.7,armor:bike.armor+mods[1]*.115,cap:100+mods[2]*27};
}
