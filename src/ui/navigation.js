function dialog(name,title,content,opts={}){
 if(overlay.hidden)backFocus=document.activeElement;
 view=name;overlay.hidden=false;lobby.inert=raceScreen.inert=true;panel.className=opts.wide?'wide':'';
 panel.innerHTML='<header><h2 id="heading">'+title+'</h2>'+(opts.money?'<span class="balance">'+ic('coin')+cashFmt(data.cash)+'</span>':'')+(opts.sound?'<button class="sound round" data-do="sound"></button>':'')+'<button class="round" data-do="'+(opts.exit||'menu')+'" aria-label="Đóng">'+ic('close')+'</button></header><div class="inner '+name+'">'+content+'</div>';
 drawIcons(panel);if(opts.sound)syncSound();
 overlay.scrollTop=0;
 if(document.activeElement===document.body)panel.querySelector('button').focus({preventScroll:true})
}
function hideOverlay(){overlay.hidden=true;lobby.inert=false;raceScreen.inert=false}
function home(){
 view='menu';resetKeys();engineSound(false);hideOverlay();lobby.hidden=false;raceScreen.hidden=true;syncOtherTab();
 if(backFocus&&lobby.contains(backFocus))backFocus.focus({preventScroll:true});
}
function help(){
 const how=(k,title,desc)=>'<div class="helpLine">'+ic(k)+'<div><h4>'+title+'</h4><p>'+desc+'</p></div></div>';
 dialog('help','Cách chơi',
  (touchMode?
   how('steering','Kéo ngón tay để lái','Đặt ngón tay ở bất kỳ đâu rồi kéo trái, phải. Nhấc tay thì xe giữ làn. Tam giác vàng báo ô tô đang chắn đường.')+
   how('fist','Tự đấm đá khi áp sát','Lái sát đối thủ, xe tự ra đòn: gần thì đấm, xa hơn thì đứng lên đạp. Đánh liên tục để lên combo.')+
   how('shield','Lách để né','Đối thủ hiện dấu đỏ là sắp ra đòn. Kéo xe lách ra: né được thì nạp 18 nitro và phản công mạnh gấp đôi.')+
   how('bolt','Giữ nút Phóng','Giữ nút góc phải để tăng tốc, thả ra để dành nitro. Bám đuôi, lách sát ô tô và đánh trúng để đầy nhanh hơn.'):
   how('steering','Lái','Xe tự lên ga. Dùng ← và → hoặc A, D. Có thể giữ chuột kéo trái, phải.')+
   how('brake','Phanh','Giữ phím ↓ để giảm tốc. Tam giác vàng báo ô tô đang chắn đường.')+
   how('fist','Ra đòn','Nhấn phím cách khi có dấu vàng. Nhấn tiếp để đứng lên đạp và nối combo. Giữ để tự đấm chậm hơn.')+
   how('shield','Lách để né','Đối thủ hiện dấu đỏ là sắp ra đòn. Lái lách ra: né được thì nạp 18 nitro và phản công mạnh gấp đôi.')+
   how('bolt','Phóng','Giữ Shift hoặc phím ↑. Bám đuôi, lách sát ô tô và đánh trúng để nạp thêm nitro.'))+
  how('flag','Đấu thủ lĩnh','Về trước xe có vương miện trong Đua giải để nhận bộ đèn. Đổi bộ đèn trong Gara.')+
  how('laser','Luật đường','Mỗi chặng có bẫy riêng: nước, laser, sét, lửa, drone, đá. Dải xanh lá trên đường là bàn tăng tốc.')+
  how('wave','Đường tắt ẩn','Mỗi chặng có hai lối tắt ở sát mép đường, báo bằng mũi tên xanh. Ép sát mép đúng lúc để vào, trượt là mất giáp.')+
  how('friends','Đua với bóng','Lượt về đích nhanh nhất được chiếu thành xe hologram chạy cùng ở lượt sau.')+
  how('heat','Truy nã','Đánh, lách sát và giữ nitro làm tăng mức truy nã. Mức cao được thưởng thêm xu nhưng đối thủ hung hơn và drone kéo tới.')+
  how('cup','Mở chặng','Đua giải có xu khi về đích và mở chặng nếu vào top 3. Đua thử có xu cho top 3. Đổi xu trong gara.')+
  btn('start','Vào đua','play'),{wide:true})
}
