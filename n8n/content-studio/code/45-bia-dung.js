// Dựng ảnh bìa từ ảnh đã chuẩn hóa (BMP): ghép 2–5 ảnh theo kiểu + dịp, hoặc chỉ đặt logo lên ảnh đơn.
// ve-bia.js, bia.js, COVER_KIT, COVER_FONT, LOGO do build.mjs chèn. Ảnh sản phẩm chỉ thu phóng đều, không cắt, không vẽ lại.
const j = $('Ảnh: chuẩn bị').first().json, items = $input.all();
const why = j._ai ? ($('Ảnh: lấy kết quả').first().json._why || '') : '';
const fail = w => [{ json: { ok: false, why: w } }];
const photos = [];
for (let i = 0; i < items.length; i++) {
  if (!items[i].binary?.data || items[i].json.error) continue;
  const im = readBmp(await this.helpers.getBinaryDataBuffer(i, 'data'));
  if (im) photos.push(im);
}
if (photos.length < j._keys.length) return fail('chỉ đọc được ' + photos.length + '/' + j._keys.length + ' ảnh');
const logo = loadLogo(LOGO);
let im, spot = 'giữa chân bìa';
if (j._pair) im = buildCover(photos, j.theme || 'light', j.image_mode.slice(5), COVER_KIT, COVER_FONT, logo);
else ({ im, spot } = stampLogo(photos[0], logo));
if (!im) return fail('ảnh có tỉ lệ quá dài, không ghép được');
const plain = !j._pair && (!j._ai || !!why);
const data = await this.helpers.prepareBinaryData(writePng(im), 'bia.png', 'image/png');
return [{ json: { ok: true, why, plain, spot, w: im.w, h: im.h }, binary: { data } }];
