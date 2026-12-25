// Nhớ bài đang mở để chữ gõ thẳng sau đó áp vào đúng bài. Một dòng mỗi chat trong content_inbox: msg_id "<chat>:focus", text = mã bài, media_group = việc vừa bấm.
// used_by "focus" nên các bước gom ảnh, /bo, soạn bài không bao giờ đụng tới dòng này.
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }, now = Date.now();
if ($('Cấu hình').first().json.dash) return []; // web mở bài khác không làm đổi bài đang mở trên Telegram
let chat = '', id = '', viec = '', bo = false;
if (ran('Xem trước: chuẩn bị')) { const x = $('Xem trước: chuẩn bị').all().map(i => i.json).find(r => r.draft_id && r.kb !== 'bao'); if (x) { chat = x.chat_id; id = x.draft_id; viec = 'xem'; } }
else if (ran('Web: xem trước')) { const x = $('Web: xem trước').first().json; chat = x.chat_id; id = x.draft_id; viec = 'webxem'; }
else if (ran('Web: tin báo')) { const x = $('Web: tin báo').first().json; chat = x.chat_id; id = x.fb_id; viec = 'xem'; } // đăng web xong: quay về bài Facebook của mẫu đó
else if (ran('Web: chuẩn bị')) { const x = $('Web: chuẩn bị').first().json; if (x._route === 'need') { chat = x.chat_id; id = x.draft_id; viec = 'web'; } }
else if (ran('Tiêu đề: hỏi')) { const x = $('Tiêu đề: hỏi').first().json; if (x.hoi) { chat = x.chat_id; id = x.draft_id; viec = x.viec || 'wt'; } }
else if (ran('TG: đọc nút')) { const b = $('TG: đọc nút').first().json; if (['cn', 'ck'].includes(b.act)) { chat = b.chat_id; id = b.draft_id; viec = 'bo'; bo = true; } else if (['km', 'r', 'sd', 'g', 'o', 'l', 'e', 'tt', 'dg', 'v', 'z', 'u', 's', 'lp'].includes(b.act)) { chat = b.chat_id; id = b.draft_id; viec = b.act === 'lp' && b.arg === 'ok' ? 'v' : b.act + (b.act === 'km' && b.arg ? ':' + b.arg : ''); } }
// Bộ ảnh vừa chọn (gõ số bộ hoặc bấm trong menu): chữ gõ tiếp theo vào đúng bộ đó. text = số bộ thay cho mã bài.
else if (ran('Ghi chú: ghép đúng bộ')) { const g = $('Ghi chú: ghép đúng bộ').first().json; if (g.nho) { chat = g.chat_id; id = String(g.nho); viec = 'bo'; bo = true; } }
if (!chat || chat === 'test' || !(bo ? /^\d{1,15}$/ : /^D[A-Za-z0-9]{2,35}$/).test(id)) return [];
return [{ json: { chat_id: chat, msg_id: chat + ':focus', kind: 'focus', text: id, media_group: viec, used_by: 'focus', created_ms: now } }];
