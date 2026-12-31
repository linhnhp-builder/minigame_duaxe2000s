// Điểm xếp hạng của một lượt đua đơn. Máy chủ tự tính lại bằng đúng hàm này, không nhận điểm từ máy chơi.
const Scoring=(()=>{
 const place=[300,220,160,110,80,50,25,0],hard=[1,1.25,1.6,2];
 const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 // Chặn số liệu không thể có: nhanh hơn 280 km/h trung bình, hoặc số đòn phi lý.
 const valid=r=>!!r&&whole(r.level,0,stages.length-1)&&whole(r.mode,0,modes.length-1)&&whole(r.bike,0,bikes.length-1)&&whole(r.rank,1,8)&&whole(r.kos,0,60)&&whole(r.hits,0,400)&&whole(r.dodges,0,300)&&Number.isInteger(r.time)&&r.time>=stages[r.level].len/78*1000&&r.time<900000;
 function points(r){
  const s=stages[r.level],pace=Math.min(1.6,s.len/s.pace/(r.time/1000)),fight=Math.min(300,r.kos*40+r.hits*5+r.dodges*10);
  return Math.round((pace*1000+place[r.rank-1]+fight)*hard[r.mode]*(1+.05*r.level)/10)*10
 }
 return {valid,points}
})();
