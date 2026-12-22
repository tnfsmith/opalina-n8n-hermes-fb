// Đọc 1 tin Telegram: ảnh, video, file ảnh/video, chữ, link, lệnh. Kiểm người được phép.
const cfg = $('Cấu hình').first().json;
const m = cfg.m || {};
const chat = String(m.chat && m.chat.id || '');
const uid = String(m.from && m.from.id || '');
const text = String(m.caption || m.text || '').trim();
const base = { chat_id: chat, user_id: uid, msg_id: chat + ':' + m.message_id, media_group: String(m.media_group_id || ''), text: text.slice(0, 2000) };
if (!cfg.allowedUserIds.map(String).includes(uid)) {
  return [{ json: { ...base, act: 'reply', reply: '⛔ Bot này chỉ dành cho người quản trị Opalina.\nID Telegram của bạn: ' + uid + '\nNếu bạn là quản trị, thêm ID này vào allowedUserIds trong node "Cấu hình".' } }];
}
if (/^\/(start|help|huongdan)\b/i.test(text)) {
  return [{ json: { ...base, act: 'reply', reply:
    '👋 Content Studio Opalina\n' +
    '1) Gửi ảnh/video sản phẩm (gửi nhiều ảnh cùng lúc được), kèm tên mẫu, link opalina.vn hoặc vài dòng mô tả.\n' +
    '2) Nếu thiếu mô tả, gửi 1–2 dòng tên mẫu, chất liệu và người nhận. Sau đó bấm Soạn bài. Có cả ảnh và clip: chọn Bài ảnh, Video hoặc Tách hai bài, rồi duyệt riêng từng bài.\n' +
    '3) Xem bản nháp rồi bấm ✅ Đăng ngay / 🕚 / 🕗 / 📅 Chọn giờ, hoặc đổi ảnh, đổi trang trí, đổi ưu đãi, viết lại, hủy.\n' +
    '✏️ Sửa bài đang mở: gõ thẳng vào chat, không cần bấm trả lời. Bot hiểu dòng đó cho bài anh vừa mở gần nhất. Ví dụ: 3tr 30% · viết vui hơn · 25/12 20:00 · trang trí hoa mai\n' +
    '💸 Giá và khuyến mãi: gõ “3tr 30%” là khách trả 3 triệu, bài ghi giảm 30%, giá gốc tự tính ngược ra khoảng 4,29 triệu, tiết kiệm 1,29 triệu. Tiết kiệm từ 500k trở lên thì số tiền được in to, ít hơn thì phần trăm in to. Chỉ gõ “3tr” là đổi giá, chỉ gõ “40%” là đổi mức giảm. Nhãn hiểu được: sale, hot, flash sale, siêu khuyến mãi, ngày đôi 1-1, black friday, tri ân khách hàng, tạ ơn, khai trương, nhãn “chữ tự đặt”; thêm “đến 31/12” nếu có hạn; “bỏ sale” để gỡ, “ẩn giá” để không in giá.\n' +
    '🎀 Trang trí: bấm nút 🎀 dưới bản nháp để chọn kiểu của dịp, hoặc gõ tên kiểu, ví dụ: trang trí bánh chưng bánh tét · kiểu dân gian ngày Tết · nền dải ngọc trai.\n' +
    '📂 Kho mẫu: /kho xem các bản đã lưu, đã đăng, đang hẹn; /kho <tên mẫu> để tìm; ♻️ Dùng lại tạo bản nháp mới từ mẫu cũ, bản cũ giữ nguyên. /lich xem bài đang hẹn. /xem <ID> mở lại bài kèm đủ nút.\n' +
    'Lệnh khác: /dip <mã dịp> (vd /dip christmas) để soạn theo dịp lễ, /dip tat để bỏ; /bo để bỏ tư liệu chưa dùng; /don để rà kho: ảnh và bài nào còn dùng, cái nào dọn được.\n' +
    'Viết lại: chọn giọng hoặc dịp, hoặc trả lời bản nháp điều muốn đổi. /sua <ID nháp> <mô tả mới> để thay thông tin. Video tối đa 20 MB.\n' +
    'Bìa ghép: ghi “ghép làm bìa” (thêm “kiểu tạp chí” hoặc “kiểu lễ hội” nếu muốn). Bìa là ảnh mới, ảnh gốc vẫn đăng đủ.\n' +
    'Mẫu chưa có trên web: bấm 🌐 Soạn bài website, hoặc /web <ID nháp> <loại, đá thiên nhiên hay nhân tạo, mấy li, bạc S925 xi gì, giá>. Gửi ảnh dạng Tệp để ảnh web sắc nét.' } }];
}
const dip = text.match(/^\/dip\s*(\S*)/i);
if (dip) {
  const k = (dip[1] || '').toLowerCase();
  if (k && !['tat','off','auto'].includes(k) && !Object.hasOwn(THEME_KIT,k)) return [{json:{...base,act:'reply',reply:'Mã dịp chưa có. Dùng /dip để chọn theo lịch, /dip christmas cho Noel, /dip tat để bỏ.'}}];
  return [{ json: { ...base, act: 'note', kind: 'theme', text: k === 'tat' || k === 'off' ? 'light' : (k || 'auto'),
    reply: k ? '🎨 Bài tiếp theo sẽ ' + (k === 'tat' || k === 'off' ? 'dùng ảnh nhấn, không theo dịp.' : 'trang trí theo dịp: ' + k) : '🎨 Bài tiếp theo sẽ trang trí theo dịp đang tới gần.' } }];
}
if (/^\/bo\b/i.test(text)) return [{ json: { ...base, act: 'drop' } }];
if (/^\/don\b/i.test(text)) return [{ json: { ...base, act: 'don' } }];
const nut = (act, draft_id, arg = '', brief = '') => [{ json: { ...base, act: 'revise', nut: act, draft_id, arg, brief } }];
const kho = text.match(/^\/kho\b\s*([\s\S]*)/i);
if (kho) return nut('k', '', 'luu:0:' + kho[1].trim().slice(0, 60));
if (/^\/lich\b/i.test(text)) return nut('k', '', 'hen:0');
const xem = text.match(/^\/xem\s+(D[A-Za-z0-9]{2,35})\s*$/i);
if (xem) return nut(/W$/i.test(xem[1]) ? 'wv' : 'v', xem[1]);
let file = null;
if (m.photo && m.photo.length) { const p = m.photo[m.photo.length - 1]; file = { kind: 'photo', file_id: p.file_id, bytes: p.file_size || 0, mime: 'image/jpeg', ext: 'jpg' }; }
else if (m.video) file = { kind: 'video', file_id: m.video.file_id, bytes: m.video.file_size || 0, mime: m.video.mime_type || 'video/mp4', ext: 'mp4' };
else if (m.document && /^image\//.test(m.document.mime_type || '')) file = { kind: 'photo', file_id: m.document.file_id, bytes: m.document.file_size || 0, mime: m.document.mime_type, ext: (m.document.mime_type.split('/')[1] || 'jpg').replace('jpeg', 'jpg') };
else if (m.document && /^video\//.test(m.document.mime_type || '')) file = { kind: 'video', file_id: m.document.file_id, bytes: m.document.file_size || 0, mime: m.document.mime_type, ext: 'mp4' };
if (file) {
  if (file.bytes > 20 * 1024 * 1024 && !base.media_group) return [{ json: { ...base, act: 'reply', reply: '⚠️ File ' + Math.round(file.bytes / 1048576) + 'MB vượt giới hạn 20MB bot Telegram được tải. Nén nhỏ lại rồi gửi lại.' } }];
  const d = new Date(Date.now() + 7 * 3600e3);
  const ym = d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0');
  return [{ json: { ...base, act: 'media', ...file, tooBig: file.bytes > 20 * 1024 * 1024, r2_key: 'inbox/' + ym + '/' + chat.replace('-', 'g') + '-' + m.message_id + '.' + file.ext } }];
}
const quoted=m.reply_to_message?.from?.is_bot ? String(m.reply_to_message.text||m.reply_to_message.caption||'') : '';
const revise=quoted.match(/(?:BẢN NHÁP |BÀI WEB |BẢN LƯU |\/sua |· )(D\d[a-z0-9]{1,34})\b/i)?.[1];
// Trả lời một bản nháp: việc gì do nutSua (sua-bai.js) quyết, giống hệt khi gõ thẳng (13-ghep-mo-ta.js).
const nho=quoted.match(/nhớ giảm (\d{1,2})%/i)?.[1];
const suaBai = (id, tho) => { const brief=themPct(tho,nho), [act,arg]=nutSua(id,brief,Date.now()); return [{json:{...base,act:'revise',nut:act,draft_id:id,arg,brief}}]; };
if (revise && text && !text.startsWith('/')) return suaBai(revise,text.slice(0,1000));
const web = text.match(/^\/web(?:\s+(D[A-Za-z0-9]{2,35}))?(?:\s+([\s\S]+))?$/i);
if (web) return [{json: web[1] ? {...base,act:'revise',nut:'w',draft_id:web[1].replace(/W$/i,'')+'W',brief:(web[2]||'').trim().slice(0,1000)} : {...base,act:'reply',reply:'Dùng /web <ID bản nháp> [thông tin thêm] để soạn bài sản phẩm cho opalina.vn. Ví dụ: /web D2612221030i52 thiên nhiên, giá 1.994.000'}}];
const fix = text.match(/^\/sua\s+(D[A-Za-z0-9]{2,35})\s+([\s\S]+)/i);
if (fix) return suaBai(fix[1],fix[2].trim().slice(0,1000));
const desc = text.match(/^\/mota\s+#?(\d+)\s+([\s\S]+)/i);
if (/^\/(sua|mota)\b/i.test(text) && !desc) return [{json:{...base,act:'reply',reply:'Dùng /mota <số bộ> <mô tả> hoặc /sua <ID nháp> <mô tả mới>.'}}];
if (/^\/xem\b/i.test(text)) return [{json:{...base,act:'reply',reply:'Dùng /xem <ID bản nháp>, ví dụ /xem D2612221154i21. Không nhớ ID thì gửi /kho.'}}];
if (/^\/[a-z]/i.test(text) && !desc) return [{json:{...base,act:'reply',reply:'Bot chưa có lệnh này. Gõ /help để xem các lệnh.'}}];
const ref = quoted.match(/Bộ #(\d+)/i)?.[1];
if (text) return [{ json: { ...base,anchor:desc?.[1] || ref || '',text:(desc?.[2]||text).slice(0,2000),act: 'note', kind: /https?:\/\//i.test(text) ? 'link' : 'text', reply: '📝 Đã ghi. Gửi thêm ảnh/video hoặc bấm ✍️ Soạn bài.' } }];
return [{ json: { ...base, act: 'ignore' } }];
