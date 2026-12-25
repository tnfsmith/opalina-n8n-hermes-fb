// Kết quả một lệnh từ dashboard: gom từ đúng node đã chạy, ghi vào bảng content_lenh để web hiện ra. Lệnh từ Telegram hay lịch thì không làm gì.
const w = $('Cấu hình').first().json.dash; if (!w) return [];
const lay = n => { try { return $(n).isExecuted ? $(n).first().json : null; } catch (e) { return null; } };
const xem = lay('Xem trước: chuẩn bị'), dang = lay('Đăng: kết quả'), sua = lay('Bài: sửa nhanh'), kho = lay('Kho: chụp bản lưu');
let ok = false, bai = '', chu = String($input.first().json.reply || '');
const kqWeb = lay('Web: kết quả'), soanWeb = lay('Web: chuẩn bị'), chonWeb = lay('Web: chọn bài đăng');
if (kqWeb) {
  // Phần báo thêm sau câu kết quả (đã gắn link vào bài Facebook nào, giá nào cần xem lại) lấy nguyên từ tin báo của bot.
  const them = String(lay('Web: tin báo')?.reply || '').slice(String(kqWeb.reply || '').length).trim(), loi = String(kqWeb.error || '');
  ok = kqWeb.loi === undefined ? ['web_posted', 'web_draft'].includes(kqWeb.status) : !kqWeb.loi;
  chu = kqWeb.loi !== undefined ? [kqWeb.loi || 'Đã cập nhật trên opalina.vn: ' + (kqWeb.dem || 'ảnh, clip') + '.', kqWeb.loi ? 'Sản phẩm trên web vẫn đang bán bình thường.' : '', ...(kqWeb.canh || []).map(x => '⚠️ ' + x)].filter(Boolean).join('\n') : [kqWeb.status === 'web_posted' ? 'Sản phẩm đã lên opalina.vn.' : kqWeb.status === 'web_draft' ? 'Đã lưu nháp trong WordPress, khách chưa thấy.' : loi, ok ? '' : /^SKU .* đã có trên web/.test(loi) ? 'Nếu là mẫu khác, ghi mã SKU mới ở mục Bổ sung thông tin. Nếu đúng mẫu đó thì bỏ bài này.' : /^WordPress từ chối/.test(loi) ? 'Kiểm tra credential WordPress trong n8n (mật khẩu ứng dụng còn hạn, tài khoản có quyền quản lý cửa hàng), rồi bấm lại.' : 'Bấm lại để làm tiếp, bot không tạo sản phẩm trùng.', ...(ok ? kqWeb.canh || [] : []).map(x => '⚠️ ' + x), them].filter(Boolean).join('\n');
} else if (['wm', 'wu'].includes(w.act) && lay('Tệp: kết quả')?.di === 'chu') { // chọn ảnh, clip; hoặc chưa cập nhật được vì bài vừa đổi
  const t = lay('Tệp: kết quả'); ok = !t.loi; chu = t.loi || t.reply;
} else if (['wc', 'wk'].includes(w.act) && lay('Danh mục: kết quả')) {
  const t = lay('Danh mục: kết quả'); ok = !t.loi; chu = t.loi || t.dash || t.reply;
} else if (['wn', 'wh', 'wr'].includes(w.act) && lay('Bản sửa: kết quả')) { // bản sửa của sản phẩm đang bán
  const t = lay('Bản sửa: kết quả'); ok = !t.loi; chu = t.loi || t.dash || t.reply;
} else if (soanWeb?._ban) {
  ok = !!lay('Web: cập nhật bài')?.draft_id; const S = ok ? JSON.parse(lay('Web: cập nhật bài').meta_json).sua : null;
  chu = ok ? ['Đã soạn bản sửa, trang đang bán chưa đổi gì. Đọc lại rồi bấm Cập nhật lên opalina.vn.', S.P.loi?.length ? 'Còn ' + S.P.loi.length + ' điểm chưa đạt.' : '', lay('Web: kiểm bài')?._bao || ''].filter(Boolean).join('\n') : 'Bài vừa được sửa ở nơi khác nên chưa lưu bản sửa. Xem lại rồi bấm soạn.';
} else if (soanWeb && soanWeb._route !== 'stop') {
  ok = true; bai = soanWeb.draft_id; let P = {}, W = {}; try { P = JSON.parse(lay('Web: kiểm bài')?.product_json || '{}'); W = JSON.parse(soanWeb.meta_json); } catch (e) {}
  chu = W.thieu ? 'Còn thiếu ' + W.thieu.length + ' thông tin để dựng bài website.' : [P.loi?.length ? 'Đã soạn, còn ' + P.loi.length + ' điểm chặn đăng.' : 'Đã soạn xong bài website, đọc lại rồi đăng.', lay('Web: kiểm bài')?._bao || ''].filter(Boolean).join('\n');
} else if (chonWeb?._route === 'drop') { ok = !!lay('Web: bỏ bài')?.draft_id; chu = 'Đã bỏ bài website. Bài Facebook không ảnh hưởng.' + (chonWeb.product_ids ? ' Bản nháp trong WordPress vẫn còn, xóa trong WordPress nếu không dùng.' : ''); }
else if (dang) { ok = dang.status === 'posted'; chu = dang.reply; }
else if (xem) {
  // Bài mở lại mà không đổi gì (đã đóng, đang hẹn giờ, chưa có bản trước): lệnh sửa coi như chưa làm được.
  const dungYen = sua?._route === 'xem' && w.act !== 'v';
  ok = xem.kb !== 'bao' && !dungYen; bai = xem.draft_id || '';
  chu = xem.kb === 'bao' ? xem.reply : dungYen ? (sua._warn || []).join('\n') || 'Bài không có gì để đổi.' : (xem.nhac || []).join('\n');
} else if (lay('Lịch/hủy: trả lời')) ok = !!lay('Bài: ghi lịch / hủy')?.draft_id;
else if (kho) { ok = kho._ok === true; bai = ok ? kho.draft_id : ''; }
// Bộ tư liệu tải từ web: bỏ bộ, hoặc gửi menu của bộ sang Telegram.
else if (lay('Bỏ tư liệu: trả lời')) ok = !!lay('Bỏ tư liệu: xác nhận')?.msg_id;
else if (lay('Bộ: nội dung menu')) { ok = !$input.first().json.error; chu = ok ? 'Đã gửi bộ #' + w.id + ' sang Telegram, bấm Soạn bài ở đó.' : 'Telegram chưa nhận tin. Bấm gửi lại, hoặc soạn luôn trên web.'; }
else if (lay('Bộ: khóa menu')) chu = 'Bộ này vừa được dùng ở nơi khác nên chưa gửi.';
// Câu của bot nhắc tới lệnh Telegram: đổi sang nút trên web.
chu = chu.replace(/Gửi \/xem \S+ để bot tính lại giá và dựng lại bìa, xem xong rồi bấm đăng\./g, 'Bấm Tính lại giá, xem xong rồi đăng.').replace(/Gửi \/xem \S+ rồi bấm/g, 'Bấm').replace(/\/xem \S+ rồi bấm/g, 'bấm').replace(/Gửi \/xem \S+ để mở (?:bản mới nhất|lại menu)\./g, 'Xem lại bản mới nhất.')
  .replace(/Gửi \/kho để [^.]*\./g, 'Mở lại Kho mẫu.').replace(/\/kho rồi bấm/g, 'mở Kho mẫu, bấm').replace(/gửi \/sua \S+ kèm/gi, 'viết lại bài kèm').replace(/Gửi \/sua \S+ và/g, 'Viết lại bài, thêm').replace(/bấm 🌐 Soạn bài website/gi, 'bấm Soạn bài website').replace(/bấm nút 🌐/gi, 'bấm Soạn bài website').replace(/gửi \/web \S+ kèm mô tả đúng/gi, 'ghi mô tả đúng ở mục Bài website rồi soạn').replace(/bấm ♻️ Viết lại/gi, 'bấm Soạn lại').replace(/Bấm 📂 Danh mục để chọn lại/g, 'Chọn lại ở mục Danh mục')
  .replace(/Bấm 🌐/g, 'Vào mục Bài website').replace(/^🌐 BÀI WEB \S+\n/, '').replace(/\nTrả lời tin này để bổ sung\./, '\nGhi thêm ở mục Bổ sung thông tin.');
return [{ json: { ma_lenh: w.ma, trang_thai: ok ? 'xong' : 'loi', ket_qua: chu.trim().slice(0, 1500), bai_moi: bai && bai !== w.id ? bai : '', updated_ms: Date.now() } }];
