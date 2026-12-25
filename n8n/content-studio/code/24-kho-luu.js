// 💾 Lưu vào kho (kl): chụp đúng bản đang xem thành một dòng riêng, sửa tiếp bản nháp không ảnh hưởng. 🗑 Bỏ khỏi kho (kx): chỉ ẩn, không xóa bài.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, row = $input.first().json || {}, now = Date.now(), M = docMeta(row);
const bao = reply => [{ json: { _ok: false, chat_id: b.chat_id, reply, goc: M.goc || '', ve: row.draft_id || '' } }];
if (!row.draft_id || row.chat_id !== b.chat_id || /^web_/.test(row.status)) return bao('Không tìm thấy bài này.');
const lech = dashLech(row); if (lech) return bao(lech);
if (b.act === 'kx') {
  if (!['saved', 'posted', 'cancelled', 'failed'].includes(row.status)) return bao('Bài ' + row.draft_id + ' còn đang dùng. Mở bài rồi bấm ❌ Hủy nếu không cần nữa.');
  return [{ json: { ...row, caption: baiHien(M, row, cfg), meta_json: luuMeta({ ...M, an: now }), _ok: true, reply: '🗑 Đã bỏ ' + row.draft_id + ' khỏi kho.' + (row.status === 'posted' ? ' Bài trên Facebook không bị ảnh hưởng.' : '') + ' Bấm 💾 ở bài đó để đưa lại vào kho.', goc: M.goc, ve: row.draft_id } }];
}
if (['saved', 'posted'].includes(row.status)) return row.status === 'posted' && !M.an ? bao('Bài đã đăng luôn có sẵn trong kho, mục Đã đăng.') : [{ json: { ...row, caption: baiHien(M, row, cfg), meta_json: luuMeta({ ...M, an: false }), _ok: true, reply: '💾 Đã đưa ' + row.draft_id + ' trở lại kho.', goc: M.goc, ve: row.draft_id } }];
// Mã suy từ nội dung: bấm lưu hai lần cùng một bản thì vẫn chỉ có một dòng
const so = [...[M.than, M.cau, M.uk, row.theme, row.image_mode, row.notes, (M.the || []).join()].join('|')].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 99991, 7), id = M.goc + (/V$/i.test(row.draft_id) ? '9' : '') + 'k' + String(so).padStart(5, '0');
const { ls, ...m } = M;
return [{ json: { ...row, caption: baiHien(M, row, cfg), draft_id: id, status: 'saved', schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0, created_ms: now, updated_ms: now, meta_json: luuMeta({ ...m, tu: row.draft_id, cd: undefined, xoay: undefined, an: false, ls: [] }), _ok: true, reply: '💾 Đã lưu bản này vào kho (' + id + '). Sửa tiếp bản nháp cũng không làm đổi bản đã lưu.', goc: M.goc, ve: row.draft_id } }];
