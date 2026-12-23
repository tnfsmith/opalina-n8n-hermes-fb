// Kết quả đăng web → dòng bài web + tin báo.
const cfg = $('Cấu hình').first().json, r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), j = $input.first().json || {};
const pub = $('WP: đăng công khai').isExecuted ? $('WP: đăng công khai').first().json || {} : null, step = $('Web: kiểm phân loại').isExecuted ? $('Web: kiểm phân loại').first().json : {};
// Nhớ số tệp WordPress và những gì đang có trên sản phẩm, kể cả khi lỗi giữa chừng, để lần sau không tải lên lại.
const dung = $('Web: dựng sản phẩm').isExecuted ? $('Web: dựng sản phẩm').first().json : {}, daLuu = $('Web: phân loại').isExecuted && !!$('Web: phân loại').first().json.id, { cu, ...M } = metaWeb(r), canh = [...(dung.canh || []), ...($('Web: phân loại').isExecuted && $('Web: phân loại').first().json._dmThieu ? ['Có danh mục không còn trên opalina.vn nên sản phẩm chưa vào đủ danh mục. Bấm 📂 Danh mục để chọn lại.'] : [])], coTep = dung.dem ? '\n🗂 ' + dung.dem : '';
const meta_json = JSON.stringify({ ...M, ...(dung.wpm ? { wpm: dung.wpm } : cu ? { cu } : {}), ...(daLuu && dung.len ? { len: dung.len } : {}) }), nhac = canh.map(x => '\n⚠️ ' + x).join('');
if (r._act === 'wu') { // cập nhật ảnh, clip của sản phẩm đang bán: dù được hay không, bài vẫn là đã đăng
  const loi = String(j._loi || '');
  return [{ json: { draft_id: r.draft_id, chat_id: r.chat_id, status: 'web_posted', permalink: r.permalink, error: loi, product_ids: String(r.product_ids), meta_json, updated_ms: Date.now(), loi, dem: dung.dem || '', canh,
    reply: loi ? '❌ Chưa cập nhật được ảnh, clip của ' + P.name + '.\n' + loi + '\nSản phẩm trên web vẫn đang bán bình thường.' : j.dry ? '🔄 Chạy thử, chưa đổi gì trên web.' : '🔄 Đã cập nhật ảnh, clip trên opalina.vn\n' + P.name + coTep + '\n' + r.permalink + nhac } }];
}
let status, permalink = '', id = j.id || step.id || '', error = '', reply;
if (j._loi) { status = 'web_failed'; error = j._loi; }
else if (pub && pub.status !== 'publish') { status = 'web_failed'; error = 'Đã lưu nháp nhưng chưa công khai được: ' + String(pub.message || pub.error?.message || pub.error || 'không rõ').slice(0, 200); }
else if (j._route === 'xong' || pub) { status = 'web_posted'; permalink = pub?.permalink || j.permalink || cfg.site + '/san-pham/' + P.slug + '/'; if (j.dry) permalink = 'DRYRUN ' + permalink; }
else status = 'web_draft';
const edit = id ? cfg.site + '/wp-admin/post.php?post=' + id + '&action=edit' : '';
// Mỗi loại lỗi một cách xử lý, không khuyên bấm lại khi bấm lại cũng vô ích
const hint = /^SKU .* đã có trên web/.test(error) ? 'Nếu là mẫu khác, trả lời tin bản nháp này kèm mã mới, ví dụ: ' + P.sku + '-V2. Nếu đúng mẫu đó thì bấm Bỏ bài web.'
  : /^WordPress từ chối/.test(error) ? 'Kiểm tra credential WordPress trong n8n (mật khẩu ứng dụng còn hạn, tài khoản có quyền quản lý cửa hàng), rồi bấm Đăng lên web lại.'
  : 'Bấm Đăng lên web để làm tiếp, bot không tạo sản phẩm trùng.';
if (status === 'web_posted') reply = '✅ Đã đăng sản phẩm lên website\n' + P.name + coTep + '\n' + permalink + nhac;
else if (status === 'web_draft') reply = '📥 BÀI WEB ' + r.draft_id + ' đã lưu nháp trong WordPress, khách chưa thấy.' + coTep + '\n' + edit + nhac + '\nXem ổn thì bấm Đăng lên web.';
else reply = '❌ BÀI WEB ' + r.draft_id + ' chưa đăng được.\n' + error + (edit ? '\nBản nháp: ' + edit : '') + '\n' + hint;
return [{ json: { draft_id: r.draft_id, chat_id: r.chat_id, status, permalink, error, product_ids: String(id), meta_json, updated_ms: Date.now(), dem: dung.dem || '', canh, reply } }];
