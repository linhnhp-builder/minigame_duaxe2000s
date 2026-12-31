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
  how('steering','Giữ trái / phải','Xe tự lên ga. Giữ nút để lái, thả để chạy thẳng. Trên máy tính dùng ← và →.')+
  how('brake','Phanh','Giữ nút phanh hoặc phím ↓ để giảm tốc. Tam giác vàng báo ô tô đang chắn đường.')+
  how('fist','Ra đòn','Chạm nút đấm hoặc phím cách khi có dấu vàng. Chạm tiếp để đá và nối combo. Giữ để tự đấm chậm hơn.')+
  how('shield','Né và phản công','Khi có dấu đỏ, chạm Né (E) rồi đánh trong 1,2 giây. Phản công trúng nạp 30 nitro. Vẫn phải lái tránh ô tô.')+
  how('flag','Đấu thủ lĩnh','Về trước xe có vương miện trong Đua giải để nhận bộ đèn. Đổi bộ đèn trong Gara.')+
  how('bolt','Tăng tốc','Giữ nút sét hoặc Shift. Bám đuôi, lách sát ô tô và đánh trúng để nạp thêm nitro.')+
  how('laser','Luật đường','Mỗi chặng có bẫy riêng: nước, laser, sét, lửa, drone, đá. Dải xanh lá trên đường là bàn tăng tốc.')+
  how('heat','Truy nã','Đánh, lách sát và giữ nitro làm tăng mức truy nã. Mức cao được thưởng thêm xu nhưng đối thủ hung hơn và drone kéo tới.')+
  how('cup','Mở chặng','Đua giải có xu khi về đích và mở chặng nếu vào top 3. Đua thử có xu cho top 3. Đổi xu trong gara.')+
  btn('start','Vào đua','play'),{wide:true})
}
