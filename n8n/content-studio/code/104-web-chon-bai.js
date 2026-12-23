// Nút ✅ Đăng lên web (wp), 📥 Lưu nháp WP (wd), 🔄 Cập nhật ảnh, clip của sản phẩm đã đăng (wu), ❌ Bỏ bài web (wx). Chỉ chủ shop bấm mới chạy, không có lịch tự đăng.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, r = $input.first().json || {};
const stop = reply => [{ json: { _route: 'stop', chat_id: b.chat_id, reply } }];
if (!r.draft_id || r.chat_id !== b.chat_id) return stop('Không tìm thấy bài web ' + b.draft_id + '.');
// wu đi qua "Tệp: xử lý" trước: lựa chọn vừa lưu làm mốc sửa đổi, nên đã so mốc ở đó rồi thì không so lại.
const lech = b.act === 'wu' ? '' : dashLech(r); if (lech) return stop(lech);
if (b.act === 'wu') {
  if (r.status === 'web_posting') return stop('Đang đăng, chờ một chút nhé.');
  if (r.status !== 'web_posted' || !/^[1-9]\d*$/.test(r.product_ids || '') || !/^https:/.test(r.permalink || '')) return stop('Bài web ' + r.draft_id + ' chưa lên opalina.vn. Bấm Đăng lên web thì ảnh và clip đi cùng luôn.');
  if (!cfg.webReady && !cfg.dryRunPost) return stop('Chưa nối WordPress nên chưa cập nhật được.');
  return [{ json: { ...r, _route: 'post', _act: 'wu' } }];
}
if (r.status === 'web_posted') return stop('Đã đăng rồi: ' + r.permalink);
const stuck = r.status === 'web_posting' && Date.now() - r.updated_ms > 15 * 60e3;
if (r.status === 'web_posting' && !stuck) return stop('Đang đăng, chờ một chút nhé.');
if (b.act === 'wx') return r.status === 'web_cancelled' ? stop('Bài web này đã bỏ.') : [{ json: { ...r, _route: 'drop' } }];
if (!stuck && !['web_review', 'web_draft', 'web_failed'].includes(r.status)) return stop('Bài web ' + r.draft_id + ' chưa sẵn sàng. Bấm 🌐 Soạn bài website hoặc bổ sung thông tin đang thiếu.');
let P; try { P = JSON.parse(r.product_json); } catch (e) { return stop('Bài web lỗi dữ liệu, bấm ♻️ Viết lại.'); }
const loi = b.act === 'wd' ? P.loi.filter(x => !/danh mục/.test(x)) : P.loi;
if (loi.length) return stop('🌐 BÀI WEB ' + r.draft_id + '\n⛔ Chưa đăng được:\n• ' + loi.join('\n• ') + '\nTrả lời tin này để bổ sung.');
if (!cfg.webReady && !cfg.dryRunPost) return stop('Chưa nối WordPress nên chưa đăng được. Tạo credential WordPress trong n8n rồi chạy lại script đẩy workflow (RUNBOOK mục Đăng website). Bài ' + r.draft_id + ' vẫn được giữ.');
return [{ json: { ...r, _route: 'post', _act: b.act } }];
