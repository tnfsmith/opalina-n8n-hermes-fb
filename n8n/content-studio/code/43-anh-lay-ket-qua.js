// Lấy ảnh model trả về (model chính hoặc dự phòng). Không có ảnh thì trả lại ảnh gốc để vẫn gắn được logo, kèm lý do.
const j = $('Ảnh: chuẩn bị').first().json;
const r = $input.first().json || {};
const b64 = r.data && r.data[0] && r.data[0].b64_json;
if (b64) {
  const bin = await this.helpers.prepareBinaryData(Buffer.from(b64, 'base64'), j._editKey.split('/').pop(), 'image/jpeg');
  return [{ json: { _why: '' }, binary: { data: bin } }];
}
const why = String(r.error && (r.error.message || r.error) || r.message || 'không có ảnh').slice(0, 160);
const src = $('R2: tải ảnh bìa').first();
return [{ json: { _why: why || 'không có ảnh' }, ...(src.binary ? { binary: { data: src.binary.data } } : {}) }];
