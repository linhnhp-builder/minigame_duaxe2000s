// Cảm ứng: người chơi tự lái, tự phóng, tự bấm Đá. Xe chỉ tự đấm nhẹ khi áp sát (soft). Đua nhóm không có nút Đá nên máy chủ vẫn tự đánh như cũ.
function touchAssist(r,keys){return {...keys,hit:!!keys.hit||!!r.target(),soft:!keys.hit}}
