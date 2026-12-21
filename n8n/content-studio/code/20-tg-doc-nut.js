// Đọc nút bấm. callback_data: "<act>|<draft_id>|<arg>" (≤ 64 byte).
const cfg = $('Cấu hình').first().json;
const q = cfg.cq || {};
const uid = String(q.from && q.from.id || '');
const chat = String(q.message && q.message.chat && q.message.chat.id || uid);
const [act, draft_id = '', arg = ''] = String(q.data || '').split('|');
const ok = cfg.allowedUserIds.map(String).includes(uid);
const LABEL = { c: 'Đang soạn bài…', p: 'Đang đăng…', f: 'Đang đăng lại…', s: 'Đã nhận, đang lên lịch…', o: 'Dùng ảnh gốc…', l: 'Đang tạo điểm nhấn…', e: 'Đang trang trí theo dịp…', r: 'Đang viết lại…', x: 'Đang kiểm tra bản nháp…', x0: 'Đang kiểm tra tư liệu…' };
return [{ json: { act: ok ? act : 'deny', draft_id, arg, chat_id: chat, user_id: uid, query_id: q.id, answer: ok ? (LABEL[act] || 'OK') : 'Bạn không có quyền dùng bot này.' } }];