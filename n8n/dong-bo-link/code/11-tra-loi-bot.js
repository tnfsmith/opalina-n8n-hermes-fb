// Trả về cho bot (node "Link: gọi workflow"): menu có nút, hoặc kết quả sửa link. Chỉ trả đúng ba trường, không kèm dữ liệu khác.
// Gọi từ content.opalina.vn (web = '1', dsweb) thì trả dữ liệu gọn để trang tự vẽ.
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }, cfg = $('Cấu hình').first().json;
if (cfg.route === 'dsweb') return [{ json: $('Clip: soạn tin').first().json.web }];
if (cfg.route !== 'gan') return ran('Clip: soạn tin') ? $('Clip: soạn tin').all().filter(i => !i.json.hoi).map(({ json: j }) => ({ json: { chat_id: j.chat_id, reply: j.reply, ...(j.ban_phim ? { ban_phim: j.ban_phim } : {}), ...(j.ds ? { ds: j.ds } : {}) } })) : [];
const b = $('Ghi gì?').first().json;
if (cfg.goi.web === '1') return [{ json: { ok: true, luc: cfg.now, viec: b.viec, loi: b.loi || '', ten: b.ten || '', url: b.url || '', fb: b.fb || '' } }];
const bai = b.clip ? 'clip' : 'bài', xem = '\n' + b.fb;
const reply = { xong: '✅ Đã gắn link vào ' + bai + ' trên Page\n' + b.ten + '\n' + b.url + '\n\nXem ' + bai + ':' + xem, du: '👌 ' + (b.clip ? 'Clip' : 'Bài') + ' này đã có đúng link đó rồi.' + xem, cho: '⏳ Facebook đã nhận lệnh sửa nhưng chưa hiện chữ mới. Mở ' + bai + ' xem lại sau vài phút:' + xem, mat: '⚠️ Không thấy ' + bai + ' này trên Page, có thể đã xóa hoặc ẩn.' + (b.ngoai ? '' : ' Đã đổi link trong kho mẫu.') }[b.viec] || '⚠️ Chưa sửa được ' + bai + ': ' + b.loi + (b.url ? '\n\nLink để anh dán tay:\n' + b.url + '\nSửa ở:' + xem : '');
return [{ json: { chat_id: cfg.goi.chat_id, reply: reply + '\n\nGắn tiếp bài khác: /link' } }];
