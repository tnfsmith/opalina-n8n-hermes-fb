// Kết quả đăng web → dòng bài web + tin báo.
const cfg = $('Cấu hình').first().json, r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), j = $input.first().json || {};
const pub = $('WP: đăng công khai').isExecuted ? $('WP: đăng công khai').first().json || {} : null, step = $('Web: kiểm phân loại').isExecuted ? $('Web: kiểm phân loại').first().json : {};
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
if (status === 'web_posted') reply = '✅ Đã đăng sản phẩm lên website\n' + P.name + '\n' + permalink;
else if (status === 'web_draft') reply = '📥 BÀI WEB ' + r.draft_id + ' đã lưu nháp trong WordPress, khách chưa thấy.\n' + edit + '\nXem ổn thì bấm Đăng lên web.';
else reply = '❌ BÀI WEB ' + r.draft_id + ' chưa đăng được.\n' + error + (edit ? '\nBản nháp: ' + edit : '') + '\n' + hint;
return [{ json: { draft_id: r.draft_id, chat_id: r.chat_id, status, permalink, error, product_ids: String(id), updated_ms: Date.now(), reply } }];
