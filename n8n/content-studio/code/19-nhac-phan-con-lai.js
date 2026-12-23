// Vừa xong một việc với bản nháp (soạn xong, đăng xong, hẹn giờ, hủy): giao cho "Tư liệu: xử lý" xem bộ còn phần nào chưa làm để nhắc.
// Bấm trên web thì chỉ nhắc sau khi đăng, vì Telegram chỉ nhận tin đăng xong hoặc đăng lỗi (anh Thái duyệt 22/12/2026). Chỉ đổi giờ của bài đã hẹn thì không nhắc lại.
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }, web = !!$('Cấu hình').first().json.dash, ra = (r, viec) => r.chat_id && r.chat_id !== 'test' ? [{ json: { chat_id: r.chat_id, draft_id: r.draft_id, viec, moi: !!r.luu_rieng?.length } }] : [];
if (ran('Đăng: tin báo')) { const r = $('Đăng: kết quả').first().json; return r.status === 'posted' && !r.xoay ? ra(r, 'dang') : []; }
if (web) return [];
if (ran('Lịch/hủy: trả lời')) { const r = $('Bài: đặt lịch / hủy').first().json; return $('Bài: ghi lịch / hủy').first().json.draft_id && !(r.status === 'scheduled' && r.previous === 'scheduled') ? ra(r, r.status === 'cancelled' ? 'huy' : 'hen') : []; }
if (ran('Soạn: chuẩn bị') && ran('Bài: lưu bản xem trước')) { const r = $('Soạn: chuẩn bị').first().json; return !r.rewrite && r.nhieu_phan ? ra(r, 'soan') : []; }
return [];
