// Chơi một ngón: người chơi lái bằng một ngón và giữ nút Phóng khi muốn tăng tốc. Xe tự đánh khi áp sát.
function touchAssist(r,keys){return {...keys,hit:!!keys.hit||!!r.target()}}
