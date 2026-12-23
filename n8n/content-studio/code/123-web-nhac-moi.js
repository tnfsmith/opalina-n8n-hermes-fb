// Vừa đăng Facebook một ảnh trang trí hoặc clip mà bài website của mẫu đó chưa có: nhắc một tin kèm nút, không tự đổi gì trên web.
const cfg = $('Cấu hình').first().json, vua = $('Nhắc web: việc gì?').first().json, posts = $('Nhắc web: đọc bài').all().map(i => i.json).filter(r => r.draft_id && r.chat_id === vua.chat_id), fb = posts.find(r => r.draft_id === vua.draft_id); if (!fb) return [];
const goc = docMeta(fb).goc, web = posts.find(r => r.draft_id === goc + 'W') || posts.find(r => /^web_/.test(r.status) && /^[1-9]\d*$/.test(r.product_ids || '') && String(r.product_ids) === String(fb.product_ids));
if (!web || !['web_posted', 'web_draft', 'web_review'].includes(web.status)) return [];
const P = rdJson(web.product_json, {}) || {}, bang = bangTep(web, ungVienWeb({ web: webCuaRow(web), posts, inbox: $input.all().map(i => i.json), now: Date.now(), gia: giaTuBai(P) })), moi = bang.filter(x => x.moi);
if (!moi.some(x => x.bai === fb.draft_id)) return []; // bài vừa đăng không có gì mới cho web thì im lặng
const nut = (text, callback_data) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } });
return [{ json: { chat_id: vua.chat_id, reply: '🌐 Bài website của mẫu này chưa có ' + demTep(moi) + ' vừa đăng trên Facebook.\n🏷 ' + (P.name || web.draft_id) + (web.status === 'web_posted' ? '\nThêm vào thư viện ảnh trên opalina.vn không?' : '\nThêm vào trước khi đăng lên opalina.vn không?'),
  ban_phim: { rows: [nut('➕ Thêm ' + moi.length + ' mục vào bài website', 'wm|' + web.draft_id + '|moi'), nut('🗂 Xem ảnh, clip rồi chọn', 'wm|' + web.draft_id)] } } }];
