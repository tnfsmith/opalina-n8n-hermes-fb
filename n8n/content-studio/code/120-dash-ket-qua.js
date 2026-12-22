// Kết quả một lệnh từ dashboard: gom từ đúng node đã chạy, ghi vào bảng content_lenh để web hiện ra. Lệnh từ Telegram hay lịch thì không làm gì.
const w = $('Cấu hình').first().json.dash; if (!w) return [];
const lay = n => { try { return $(n).isExecuted ? $(n).first().json : null; } catch (e) { return null; } };
const xem = lay('Xem trước: chuẩn bị'), dang = lay('Đăng: kết quả'), sua = lay('Bài: sửa nhanh'), kho = lay('Kho: chụp bản lưu');
let ok = false, bai = '', chu = String($input.first().json.reply || '');
if (dang) { ok = dang.status === 'posted'; chu = dang.reply; }
else if (xem) {
  // Bài mở lại mà không đổi gì (đã đóng, đang hẹn giờ, chưa có bản trước): lệnh sửa coi như chưa làm được.
  const dungYen = sua?._route === 'xem' && w.act !== 'v';
  ok = xem.kb !== 'bao' && !dungYen; bai = xem.draft_id || '';
  chu = xem.kb === 'bao' ? xem.reply : dungYen ? (sua._warn || []).join('\n') || 'Bài không có gì để đổi.' : (xem.nhac || []).join('\n');
} else if (lay('Lịch/hủy: trả lời')) ok = !!lay('Bài: ghi lịch / hủy')?.draft_id;
else if (kho) { ok = kho._ok === true; bai = ok ? kho.draft_id : ''; }
// Câu của bot nhắc tới lệnh Telegram: đổi sang nút trên web.
chu = chu.replace(/Gửi \/xem \S+ để bot tính lại giá và dựng lại bìa, xem xong rồi bấm đăng\./g, 'Bấm Tính lại giá, xem xong rồi đăng.').replace(/Gửi \/xem \S+ rồi bấm/g, 'Bấm').replace(/\/xem \S+ rồi bấm/g, 'bấm').replace(/Gửi \/xem \S+ để mở (?:bản mới nhất|lại menu)\./g, 'Xem lại bản mới nhất.')
  .replace(/Gửi \/kho để [^.]*\./g, 'Mở lại Kho mẫu.').replace(/\/kho rồi bấm/g, 'mở Kho mẫu, bấm').replace(/gửi \/sua \S+ kèm/gi, 'viết lại bài kèm').replace(/Gửi \/sua \S+ và/g, 'Viết lại bài, thêm').replace(/Bấm 🌐/g, 'Trên bot, bấm 🌐');
return [{ json: { ma_lenh: w.ma, trang_thai: ok ? 'xong' : 'loi', ket_qua: chu.trim().slice(0, 1500), bai_moi: bai && bai !== w.id ? bai : '', updated_ms: Date.now() } }];
