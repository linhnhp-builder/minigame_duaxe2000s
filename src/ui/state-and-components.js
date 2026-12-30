const lobby=$('#lobby'),raceScreen=$('#race'),overlay=$('#overlay'),panel=$('#panel'),count=$('#count'),callout=$('#callout');
let view='menu',garageBike=data.bike,backFocus,selected=data.level,toastTimer;
function toast(s){
 let n=$('#toast');n.hidden=false;n.textContent=s;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.hidden=true,2150)
}
const ic=k=>'<i aria-hidden="true" data-icon="'+k+'"></i>';
const btn=(key,label,ico='',css='primary',disabled=false)=>'<button class="'+css+'" data-do="'+key+'" '+(disabled?'disabled':'')+'>'+(ico?ic(ico):'')+'<b>'+label+'</b></button>';
const timeFmt=sec=>{let n=Math.round(sec*100);return String(Math.floor(n/6000)).padStart(2,'0')+':'+String(Math.floor(n%6000/100)).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')};
