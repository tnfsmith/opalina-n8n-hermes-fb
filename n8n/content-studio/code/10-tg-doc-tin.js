// Đọc 1 tin Telegram: ảnh, video, file ảnh/video, chữ, link, lệnh. Kiểm người được phép.
const cfg = $('Cấu hình').first().json;
const m = cfg.m || {};
const chat = String(m.chat && m.chat.id || '');
const uid = String(m.from && m.from.id || '');
const text = boDauChep(String(m.caption || m.text || '').normalize('NFC'));
const base = { chat_id: chat, user_id: uid, msg_id: chat + ':' + m.message_id, media_group: String(m.media_group_id || ''), text: text.slice(0, 2000), dai: text.length > 2000 };
if (!cfg.allowedUserIds.map(String).includes(uid)) {
  return [{ json: { ...base, act: 'reply', reply: '⛔ Bot này chỉ dành cho người quản trị Opalina.\nID Telegram của bạn: ' + uid + '\nNếu bạn là quản trị, thêm ID này vào allowedUserIds trong node "Cấu hình".' } }];
}
if (/^\/(start|help|huongdan)\b/i.test(text)) {
  return [{ json: { ...base, act: 'reply', reply:
    '👋 Content Studio Opalina\n' +
    'Gõ dấu / để hiện danh sách lệnh, chạm vào là chạy. /menu mở bảng nút cho mọi chức năng.\n' +
    '1) Gửi ảnh/video sản phẩm (gửi nhiều ảnh cùng lúc được), kèm tên mẫu, link opalina.vn hoặc vài dòng mô tả.\n' +
    '2) Nếu thiếu mô tả, gõ thẳng 1–2 dòng tên mẫu, chất liệu, giá. Nhiều bộ cùng chờ thì bot hiện nút để bấm chọn, hoặc gõ kèm số bộ: Bộ #49 mặt dây bạc S925 1tr6 30%. Sau đó bấm Soạn bài. Có cả ảnh và clip: chọn Bài ảnh, Video hoặc Tách hai bài, rồi duyệt riêng từng bài.\n' +
    '3) Xem bản nháp rồi bấm ✅ Đăng ngay / 🕚 / 🕗 / 📅 Chọn giờ, hoặc đổi ảnh, đổi trang trí, đổi ưu đãi, viết lại, hủy.\n' +
    '📋 /cho xem mọi mẫu đang chờ: bộ ảnh chưa soạn, bài Facebook và bài website chưa đăng. Bấm vào là làm tiếp.\n' +
    '📄 Bài đã đăng: /baifb bài trên Page, /baiweb sản phẩm trên opalina.vn, /chuaweb bài chưa có trên web, /nhap bản nháp, /loi bài đăng lỗi. Bấm một bài là mở ra sửa: lời trên Page, link, tiêu đề, nội dung, ảnh, danh mục.\n' +
    '🛍 /chuafb: sản phẩm trên opalina.vn chưa đăng Page. Bấm một mẫu, bot lấy ảnh về để soạn bài.\n' +
    '⚡ Lệnh cho bài đang mở: /gia /vietlai /trangtri /dai /hengio cho bài Facebook, /tieude /noidung /anhweb /danhmuc cho bài website. Chưa mở bài nào thì bot hiện danh sách để chọn. /luu cất bản nháp vào kho, /bantruoc quay về bản trước.\n' +
    '✏️ Sửa bài đang mở: gõ thẳng vào chat, không cần bấm trả lời. Bot hiểu dòng đó cho bài anh vừa mở gần nhất. Ví dụ: 3tr 30% · viết vui hơn · 25/12 20:00 · trang trí hoa mai\n' +
    '💸 Giá và khuyến mãi: gõ “3tr 30%” là khách trả 3 triệu, bài ghi giảm 30%, giá gốc tự tính ngược ra khoảng 4,29 triệu, tiết kiệm 1,29 triệu. Tiết kiệm từ 500k trở lên thì số tiền được in to, ít hơn thì phần trăm in to. Chỉ gõ “3tr” là đổi giá, chỉ gõ “40%” là đổi mức giảm. Nhãn hiểu được: sale, hot, flash sale, siêu khuyến mãi, ngày đôi 1-1, black friday, tri ân khách hàng, tạ ơn, khai trương, nhãn “chữ tự đặt”; thêm “đến 31/12” nếu có hạn; “bỏ sale” để gỡ, “ẩn giá” để không in giá.\n' +
    '🎀 Trang trí: bấm nút 🎀 dưới bản nháp để chọn kiểu của dịp, hoặc gõ tên kiểu, ví dụ: trang trí bánh chưng bánh tét · kiểu dân gian ngày Tết · nền dải ngọc trai.\n' +
    '🏷 Dải giảm giá trên bìa: bấm nút 🏷 dưới bản nháp, hoặc gõ: dải trong suốt · dải kính mờ · dải xanh rêu · dải nhũ vàng · dải tự chọn.\n' +
    '📂 Kho mẫu: /kho xem các bản đã lưu, đã đăng, đang hẹn; /kho <tên mẫu> để tìm; ♻️ Dùng lại tạo bản nháp mới từ mẫu cũ, bản cũ giữ nguyên. /lich xem bài đang hẹn. /xem <ID> mở lại bài kèm đủ nút.\n' +
    '📦 Tư liệu: gửi ảnh và clip chung một lần thì bot lưu riêng từng phần. Đăng, hẹn giờ hoặc hủy một bài xong, bot nhắc phần còn lại kèm nút. /tulieu xem lại mọi bộ, phần nào đã đăng, phần nào chưa. Mỗi clip là một bài.\n' +
    '🔁 Đăng lại xoay vòng: /xoay để chọn bài đã đăng, giờ đăng và thời gian bằng nút, hoặc gõ: Đăng ngày 2 lần 8h sáng 18h chiều. Bot tự bỏ bài hết ưu đãi, hết hàng hay hết dịp, tạm dừng lúc nào cũng được. Dịp lễ có từ 2 bài đã đăng thì bot tự gom thành lịch nháp và gợi ý; anh bấm bật mới chạy.\n' +
    '🗂 Thẻ sự kiện: mỗi bài tự có thẻ như Christmas2026, Tet2027, 2-2-2027. /the xem bài theo sự kiện, /kho Tet2027 để lọc.\n' +
    '🔗 Link sản phẩm: đăng mẫu lên web xong, bài cùng mẫu trên Page tự đổi sang link sản phẩm. Clip gửi riêng hoặc bài đăng tay thì gõ /link, bấm bài rồi bấm sản phẩm.\n' +
    'Lệnh khác: /dip <mã dịp> (vd /dip christmas) để soạn theo dịp lễ, /dip tat để bỏ; /bo 49 để bỏ bộ #49, /bo để chọn bộ cần bỏ; /don để rà kho: ảnh và bài nào còn dùng, cái nào dọn được.\n' +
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
const bo = text.match(/^\/bo(?:@\w+)?(?:\s+([\s\S]*))?$/i);
if (bo) return [{ json: { ...base, act: 'drop', so: docSoBo(bo[1], true)?.so || '' } }];
if (/^\/don\b/i.test(text)) return [{ json: { ...base, act: 'don' } }];
const nut = (act, draft_id, arg = '', brief = '') => [{ json: { ...base, act: 'revise', nut: act, draft_id, arg, brief } }];
const kho = text.match(/^\/kho\b\s*([\s\S]*)/i);
if (kho) return nut('k', '', 'luu:0:' + kho[1].trim().slice(0, 60));
if (/^\/(?:tulieu|tl)(?:@\w+)?\s*$/i.test(text) || /^(?:(?:xem |mở )?(?:kho )?tư liệu(?: đã lưu)?|(?:ảnh|clip|video)(?:,? (?:và )?clip)? (?:đã lưu|chưa đăng))\s*[?.]*$/iu.test(text)) return nut('tl', 'ds');
const tuLieu = text.match(/^\/(?:tulieu|tl)(?:@\w+)?\s+(.+)$/i), soTl = tuLieu && docSoBo(tuLieu[1], true)?.so;
if (tuLieu) return nut('tl', soTl || 'ds');
if (/^\/(?:the|sukien|tag)(?:@\w+)?\s*$/i.test(text)) return nut('xv', '', 'n');
const theGo = text.match(/^\/(?:the|sukien|tag)(?:@\w+)?\s+#?([\w-]{3,24})\s*$/i) || text.match(/^#([A-Za-z]{3,20}20\d\d|\d{1,2}-\d{1,2}-20\d\d)$/); if (theGo) return nut('k', '', 'dang:0:' + theGo[1].toLowerCase());
if (/^\/style(?:@\w+)?(?:\s|$)/i.test(text) || /^(?:chọn |xem |mở |đổi )?(?:style|bộ style)(?: theo)? (?:dịp|sự kiện)\s*[?.]*$/iu.test(text)) return nut('st', '', 'm:0');
if (/^\/lich\b/i.test(text)) return nut('k', '', 'hen:0');
// Lệnh mở danh sách và bảng chức năng. Gõ thêm chữ phía sau là lọc theo tên mẫu: /baifb lắc tay.
const moDs = text.match(/^\/(menu|caidat|chuafb|baifb|baiweb|chuaweb|nhap|loi)(?:@\w+)?(?:\s+([\s\S]*))?$/i);
if (moDs) {
  const l = moDs[1].toLowerCase(), loc = (moDs[2] || '').trim().slice(0, 60);
  if (l === 'menu') return nut('mn', ''); if (l === 'caidat') return nut('mn', 'cd');
  if (l === 'chuafb') return /^[1-9]\d{0,9}$/.test(loc) ? nut('sp', loc) : nut('sp', '', '0');
  return nut('ds', { baifb: 'fb', baiweb: 'web', chuaweb: 'chuaweb', nhap: 'nhap', loi: 'loi' }[l], '0' + (loc ? ':' + loc : ''));
}
if (/^\/(?:link|ganlink)(?:@\w+)?\s*$/i.test(text) || /^(?:gắn|sửa|thêm|đổi) link(?: sản phẩm| web)?(?: (?:cho|vào) (?:clip|video|bài(?: đã đăng)?))?\s*[.?!]*$/iu.test(text)) return nut('lk', '');
const xem = text.match(/^(?:\/(?:xem|sua|mota)\s+(D[A-Za-z0-9]{2,35})|(D\d{10}[A-Za-z0-9]{1,24}))\s*$/i), maXem = xem && (xem[1] || xem[2]);
if (maXem) return nut(/W$/i.test(maXem) ? 'wv' : 'v', maXem);
// Chữ cho một mẫu: ghi vào bộ nào, sửa bài nào do "Ghi chú: ghép đúng bộ" quyết, vì ở đó mới biết những mẫu nào đang chờ.
const ghi = (chu, more = {}) => [{ json: { ...base, anchor: '', text: String(chu || '').slice(0, 2000), act: 'note', kind: /https?:\/\//i.test(chu) ? 'link' : 'text', reply: '📝 Đã ghi. Gửi thêm ảnh/video hoặc bấm ✍️ Soạn bài.', ...more } }];
const menu = (chi = '') => ghi('', { kind: 'menu', chi });
// Lệnh cho bài đang mở. Chưa mở bài nào thì hiện danh sách để bấm chọn ("Ghi chú: ghép đúng bộ" quyết). Có chữ phía sau thì coi như gõ thẳng câu đó vào bài đang mở: /gia 3tr 30%.
const viecBai = text.match(/^\/(gia|vietlai|trangtri|dai|hengio|luu|bantruoc|tieude|noidung|anhweb|danhmuc)(?:@\w+)?(?:\s+([\s\S]*))?$/i);
if (viecBai) {
  const l = viecBai[1].toLowerCase(), them = (viecBai[2] || '').trim(), dau = { gia: '', vietlai: 'viết lại ', trangtri: 'trang trí ', dai: 'dải ', hengio: '' }[l];
  if (l === 'luu' || l === 'bantruoc') return nut('ds', l === 'luu' ? 'kl' : 'z', '0'); // hai việc này chạy ngay khi bấm nên luôn cho chọn bài trước
  return them && dau !== undefined ? ghi(dau + them, { so: '', con: '', chac: false, ref: '', tra: '' }) : ghi('', { kind: 'lenhbai', lenh: { gia: 'km', vietlai: 'r', trangtri: 'tt', dai: 'dg', hengio: 'sd', tieude: 'wt', noidung: 'nd', anhweb: 'wm', danhmuc: 'wc' }[l], con: ['tieude', 'noidung'].includes(l) ? them.slice(0, 1000) : '' });
}
if (/^\/(?:cho|dangcho|danhsach|ds)(?:@\w+)?\s*$/i.test(text) || /^(?:cho (?:anh |mình )?)?(?:xem |mở |hiện )?(?:lại )?(?:(?:danh sách|list|các|những)\s*)?(?:(?:bài|bộ|mẫu|ảnh|viết|post)\s*)*(?:nào\s*)?(?:đang |còn )(?:chờ|đợi)(?:\s*(?:xử lý|soạn|đăng|duyệt|mô tả))?\s*[?.]*$|^(?:xem |mở )?danh sách(?:\s+(?:bài|bộ|mẫu))*\s*(?:chờ)?\s*$/iu.test(text)) return menu();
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
// Trả lời tin "SỬA LỜI TRÊN PAGE": mọi chữ là lời mới của bài đó, không đem đi đoán việc khác.
const quoted=m.reply_to_message?.from?.is_bot ? String(m.reply_to_message.text||m.reply_to_message.caption||'') : '';
const loiPage = quoted.match(/^(?:✏️ SỬA LỜI TRÊN PAGE|👀 XEM LẠI LỜI MỚI) · (D\d[A-Za-z0-9]{0,34})/)?.[1];
if (loiPage && text && !text.startsWith('/')) return nut('lp', loiPage, '', text.slice(0, 2000));
// "Đăng ngày 2 lần 8h sáng 18h chiều", "xoay vòng bài Noel…", /xoay: lịch đăng lại bài đã đăng. Câu chỉ có một giờ vẫn là hẹn một bài như cũ.
if (docXoay(text)) return nut('xv', '', 'go', text.slice(0, 300));
const revise=quoted.match(/(?:BẢN NHÁP |BÀI WEB |BẢN LƯU |\/sua |· )(D\d[a-z0-9]{1,34})\b/i)?.[1];
// Trả lời một bản nháp: việc gì do nutSua (sua-bai.js) quyết, giống hệt khi gõ thẳng (13-ghep-mo-ta.js).
const nho=quoted.match(/nhớ giảm (\d{1,2})%/i)?.[1];
const suaBai = (id, tho) => { const brief=themPct(/SỬA TIÊU ĐỀ/.test(quoted) ? laTieuDe(tho) : tho,nho), [act,arg]=nutSua(id,brief,Date.now()); return [{json:{...base,act:'revise',nut:act,draft_id:id,arg,brief}}]; };
const soDau = text.startsWith('/') ? null : docSoBo(text);
if (revise && text && !text.startsWith('/') && !soDau?.chac) return suaBai(revise,text.slice(0,1000));
const web = text.match(/^\/web(?:@\w+)?(?:\s+(D\d[A-Za-z0-9]{1,34}))?(?:\s+([\s\S]+))?$/i);
if (web) return [{json: web[1] ? {...base,act:'revise',nut:'w',draft_id:web[1].replace(/W$/i,'')+'W',brief:(web[2]||'').trim().slice(0,1000)} : menu('web')[0].json}];
const fix = text.match(/^(?:\/(?:sua|mota)\s+)?(D\d[A-Za-z0-9]{1,34})[\s:,–-]+([\s\S]+)/i);
if (fix) return suaBai(fix[1],fix[2].trim().slice(0,1000));
// Lệnh chỉ là lối tắt: thiếu số bộ, thiếu ID hay gõ "/mota #49", "/mota bộ 49" đều hiểu; không có gì để chọn thì hiện menu các mẫu đang chờ.
const lenh = text.match(/^\/(mota|sua|xem)(?:@\w+)?(?:\s+([\s\S]*))?$/i);
if (/^\/[a-z]/i.test(text) && !lenh) return [{json:{...base,act:'reply',reply:'Bot chưa có lệnh này. Gõ /menu để mở bảng mọi chức năng, /cho để xem các mẫu đang chờ, /help để xem hướng dẫn.'}}];
const tho = lenh ? (lenh[2] || '').trim() : text, n = lenh ? docSoBo(tho, true) : soDau;
if (lenh && !tho) return menu();
// Bấm trả lời: tin “Bộ #49” của bot, hoặc chính ảnh mình đã gửi, đều chỉ ra được bộ. Số bộ gõ trong câu vẫn thắng.
const ref = [...new Set([...quoted.matchAll(/Bộ #(\d+)/gi)].map(x => x[1]))], tra = m.reply_to_message && !m.reply_to_message.from?.is_bot ? chat + ':' + m.reply_to_message.message_id : '';
if (tho) return ghi(tho, { so: n?.so || '', con: (n?.con || '').slice(0, 2000), chac: !!n?.chac, ref: ref.length === 1 ? ref[0] : '', tra });
return [{ json: { ...base, act: 'ignore' } }];
