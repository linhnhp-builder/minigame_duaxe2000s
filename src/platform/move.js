'use strict';
// Game dọn từ bui-duong.pages.dev sang xegio.pages.dev. Trình duyệt tách dữ liệu lưu theo
// địa chỉ, nên địa chỉ cũ gói tiến trình vào phần # (không gửi lên máy chủ) rồi chuyển sang.
{
 const oldHost='bui-duong.pages.dev',home='https://xegio.pages.dev/',keys=['buiDuong.save.1','buiDuong.runs.1'];
 if(location.hostname===oldHost){
  const bag={};for(const k of keys)try{const v=localStorage.getItem(k);if(v)bag[k]=v}catch{}
  const hash=Object.keys(bag).length?'#move='+encodeURIComponent(JSON.stringify(bag)):'';
  location.replace(home+location.search+hash);
 }else if(location.hash.startsWith('#move=')){
  try{
   const bag=JSON.parse(decodeURIComponent(location.hash.slice(6)));
   // Không ghi đè tiến trình đã có ở địa chỉ mới.
   for(const k of keys)if(typeof bag[k]==='string'&&bag[k].length<20000&&!localStorage.getItem(k))localStorage.setItem(k,bag[k]);
  }catch{}
  history.replaceState(null,'',location.pathname+location.search);
 }
}
