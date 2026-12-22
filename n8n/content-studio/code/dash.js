// ==== dash.js: lệnh gửi từ dashboard content.opalina.vn (dùng chung). Lệnh Telegram và lịch chạy không có cfg.dash nên các hàm này không đụng tới ====
const lenhDash = () => { try { return $('Cấu hình').first().json.dash || null; } catch (e) { return null; } };
// Người bấm trên web đã xem đúng bản nào thì lệnh chỉ chạy trên bản đó. Bot vừa sửa bài trong lúc ấy thì dừng, không ghi đè, không đăng bản chưa xem.
const dashLech = row => { const w = lenhDash(); return w && row && row.draft_id && Number(row.updated_ms) !== Number(w.rev) ? 'Bài vừa được sửa ở nơi khác nên lệnh chưa chạy. Xem lại bản mới rồi bấm lại.' : ''; };
// ==== hết dash.js ====
