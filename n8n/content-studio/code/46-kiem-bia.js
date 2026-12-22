// Chỉ nhận JPEG hợp lệ có logo. Model hỏng thì bìa là ảnh gốc + logo (khóa v3_original…).
const j = $('Ảnh: chuẩn bị').first().json, src = $('Bìa: dựng').all().map(i => i.json), items = $input.all();
if (!src[0]?.ok) return [{ json: { _ok: false, _why: src[0]?.why || 'không xuất được ảnh' } }];
const kq = [];
for (let i = 0; i < src.length; i++) {
  const b = src[i], it = items[i];
  if (!it?.binary?.data || it.json.error) { kq.push({ json: { _ok: false, _why: b.why || 'không xuất được ảnh' } }); continue; }
  const buf = await this.helpers.getBinaryDataBuffer(i, 'data');
  if (buf.length < 5000 || buf[0] !== 255 || buf[1] !== 216) { kq.push({ json: { _ok: false, _why: 'ảnh bìa không hợp lệ' } }); continue; }
  kq.push({ json: { _ok: true, _plain: b.plain, _why: b.why, _key: b.plain ? j._plainKey : b.base ? j._baseFile : j._editKey, _cacheKey: b.plain ? j._plainCache : b.base ? j._baseKey : j._cacheKey }, binary: { data: it.binary.data } });
}
// Thiếu một bản thì coi như hỏng cả lượt, để bước lưu chỉ chạy một lần.
const hong = kq.find(k => !k.json._ok); return hong ? [hong] : kq;
