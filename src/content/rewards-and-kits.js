const leaders=[
 ['Hải Sóng','Bứt tốc ở đoạn thẳng','Sóng biếc','#31caff'],
 ['Linh Thông','Ép sát ở khúc cua','Ngọc lục','#35eda7'],
 ['Cát Lửa','Ra đòn nhanh','Hổ lửa','#ff7431'],
 ['Vy Đèo','Tăng tốc khi ôm cua','Tử đinh hương','#cd82ff'],
 ['Kim Long','Giáp dày, cần bốn đòn','Hoàng kim','#ffe246'],
 ['Lam Triều','Bám đuôi để vượt','Thủy triều','#10ede5'],
 ['Bạc Phong','Phản công nhanh khi trúng đòn','Mây bạc','#d6e7ff'],
 ['Ngân Vũ','Tăng tốc theo từng đợt','Điện tím','#9e89ff'],
 ['Đào Hồng','Ép sát và ra đòn nhanh','Anh đào','#ff72c5'],
 ['Quỷ Đèo','Giáp dày, nước rút mạnh','Hồng ngọc','#ff3858']
];
const kits=[
 ['Nguyên bản','#b3c4cb',0,'Không gắn đèn'],
 ['Lốc xanh','#48e3ff',450,'Tốc độ tối đa +4 km/h'],
 ['Lửa cam','#ff8538',650,'Dung tích nitro +20'],
 ['Cực quang','#94f067',800,'Giảm 6% sát thương'],
 ...leaders.map((l,i)=>[l[2],l[3],null,['Tốc độ tối đa +5 km/h','Dung tích nitro +24','Giảm 7% sát thương'][i%3]])
];
function fitKit(spec,k){
 if(!k)return;
 const type=k<4?k-1:(k-4)%3,rare=k>=4;
 if(type===0)spec.v+=(rare?5:4)/3.6;
 if(type===1)spec.cap+=rare?24:20;
 if(type===2)spec.armor+=rare?.07:.06
}
