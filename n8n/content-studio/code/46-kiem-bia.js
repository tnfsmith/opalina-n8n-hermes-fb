// Chỉ nhận JPEG hợp lệ có logo. Model hỏng thì bìa là ảnh gốc + logo (khóa v3_original).
const it = $input.first(), j = $('Ảnh: chuẩn bị').first().json, b = $('Bìa: dựng').first().json;
if (!b.ok || !it.binary?.data || it.json.error) return [{ json: { _ok: false, _why: b.why || 'không xuất được ảnh' } }];
const buf = await this.helpers.getBinaryDataBuffer(0, 'data');
if (buf.length < 5000 || buf[0] !== 255 || buf[1] !== 216) return [{ json: { _ok: false, _why: 'ảnh bìa không hợp lệ' } }];
return [{ json: { _ok: true, _plain: b.plain, _why: b.why, _key: b.plain ? j._plainKey : j._editKey, _cacheKey: b.plain ? 'v3_original' : j._cacheKey }, binary: { data: it.binary.data } }];
