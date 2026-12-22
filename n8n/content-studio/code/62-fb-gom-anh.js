// Gom id ảnh đã tải lên (ẩn) để đăng 1 bài nhiều ảnh. Có ảnh lỗi thì dừng, không đăng bài thiếu ảnh.
const row = $('Đăng: chọn bài').first().json;
const ids = [], errs = [];
for (const it of $input.all()) {
  const j = it.json || {};
  if (j.kind === 'text') continue;
  if (j.id) ids.push(j.id); else errs.push(String(j.error && (j.error.message || j.error) || 'tải ảnh lên lỗi').slice(0, 200));
}
const expected = $('Đăng: danh sách media').all().filter(i=>i.json.kind==='photo').length; // gồm cả bìa mới
if (ids.length !== expected || new Set(ids).size !== expected) errs.push('Số ảnh Facebook nhận không khớp bản duyệt.');
return [{ json: { _ok: !errs.length, _errors: errs, body: { message: row.caption, published: true, ...(ids.length ? { attached_media: ids.map(id => ({ media_fbid: id })) } : {}) } } }];