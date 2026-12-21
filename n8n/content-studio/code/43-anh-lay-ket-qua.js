// Lấy ảnh model trả về (model chính hoặc dự phòng). Không có ảnh thì giữ ảnh gốc và ghi cảnh báo.
const j = $('Ảnh: chuẩn bị').first().json;
const r = $input.first().json || {};
const b64 = r.data && r.data[0] && r.data[0].b64_json;
if (!b64) {
  const why = String(r.error && (r.error.message || r.error) || r.message || 'không có ảnh').slice(0, 160);
  return [{ json: { _ok: false, _why: why } }];
}
const bin = await this.helpers.prepareBinaryData(Buffer.from(b64, 'base64'), j._editKey.split('/').pop(), 'image/jpeg');
return [{ json: { _ok: true, _key: j._editKey }, binary: { data: bin } }];
