const modPrices=[[200,420,690],[150,340,570],[175,375,630]];
function nextGoal(){
 let opts=[];
 for(let i=1;i<3;i++)if(!data.bought[i])opts.push([bikes[i].price,bikes[i].name]);
 for(let i=0;i<3;i++)if(data.mods[i]<3)opts.push([modPrices[i][data.mods[i]],['Động cơ','Giáp xe','Nitro'][i]+' cấp '+(data.mods[i]+1)]);
 for(let i=1;i<=3;i++)if(!data.ownedKits[i])opts.push([kits[i][2],'Đèn '+kits[i][0]]);
 const goal=opts[0];
 if(!goal)return 'Đã mua đủ trang bị';
 return goal[1]+' · '+(goal[0]>data.cash?'Thiếu '+cashFmt(goal[0]-data.cash)+' xu':'Đủ xu mua')
}
function accessories(){
 let items=kits.map(([name,color,price,info],i)=>{
  let owned=data.ownedKits[i],on=i===data.kit,locked=!owned&&price===null;
  return '<div class="kitRow" style="--glow:'+color+'"><div class="kitInfo">'+(i>=4?face(i-4):'<span class="lamp"></span>')+'<div><b>'+name+'</b><small>'+info+'</small>'+(locked?'<small>Thắng '+leaders[i-4][0]+' · Chặng '+routeNumber(i-4)+'</small>':'')+'</div></div>'+btn('fit'+i,on?'Đang gắn':owned?'Gắn':locked?'Đua':cashFmt(price),locked?'flag':owned?'':'coin','buy',on)+'</div>'
 }).join('');
 dialog('kits','Bộ đèn xe',btn('garage','Về gara','wrench','dark')+'<small>Gắn một bộ cho mọi xe. Thắng thủ lĩnh trong Đua giải để mở đèn đặc biệt.</small><div class="kitList">'+items+'</div>',{money:true,exit:'garage'})
}
function garage(){
 let bike=bikes[garageBike],owned=data.bought[garageBike],st=stats(garageBike,data.mods);fitKit(st,data.kit);
 let bikeList=bikes.map((b,i)=>'<button class="bikeChoice '+(i===garageBike?'current':'')+'" data-do="bike'+i+'"><b>'+b.name+'</b><small>'+(i===data.bike?'Đang lái':data.bought[i]?'Đã mua':ic('coin')+' '+cashFmt(b.price))+'</small></button>').join('');
 let tune=['Động cơ','Giáp xe','Bình nitro'].map((s,i)=>{
  let n=data.mods[i],cost=modPrices[i][n];
  return '<div class="stat"><div class="tag">'+s+'<small>'+['+6 km/h mỗi cấp','Giảm sát thương','Tăng thời gian nitro'][i]+'</small></div><div class="tier" aria-label="Cấp '+n+' trên 3">'+[0,1,2].map(j=>'<span class="'+(j<n?'on':'')+'"></span>').join('')+'</div>'+btn('upgrade'+i,cost?cashFmt(cost):'Tối đa',cost?'coin':'','buy',!cost)+'</div>'
 }).join('');
 let act=owned?garageBike===data.bike?btn('start','Vào đua','play'):btn('equip','Chọn xe','check'):btn('buy','Mua xe · '+cashFmt(bike.price),'coin');
 dialog('garage','Gara','<div class="garageGrid"><div class="showcase"><img src="garage.webp" alt="'+bike.name+'" style="filter:drop-shadow(0 3px 7px '+kits[data.kit][1]+') hue-rotate('+bike.hue+'deg) drop-shadow(0 5px 2px #0c142144)"><h3>'+bike.name+'</h3><span class="tag">'+Math.round(st.v*3.6)+' km/h</span></div><div class="bikes">'+bikeList+'</div><div class="bikeStats"><h4>Nâng cấp cho mọi xe</h4>'+tune+'</div></div>'+btn('kits','Đèn xe · '+kits[data.kit][0],'bolt','dark kitOpen')+(!owned&&data.cash<bike.price?'<small>Thiếu '+cashFmt(bike.price-data.cash)+' xu để mua '+bike.name+'</small>':'')+(canSave?'':'<small class="saveWarn">Xu và vật phẩm chỉ được giữ trong phiên này.</small>')+act,{money:true,wide:true})
}
