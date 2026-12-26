// Dựng ảnh bìa từ ảnh đã chuẩn hóa (BMP): ghép 2–5 ảnh theo kiểu + dịp, hoặc chỉ đặt logo lên ảnh đơn. Có ưu đãi thì thêm dải giá ở chỗ riêng.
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
// Style anh tự tạo (j._them) không có trong COVER_KIT: ghép vào đúng dịp của bài rồi vẽ như style dựng sẵn.
const dip = j.theme || 'light', kitGoc = COVER_KIT[dip] || COVER_KIT.light, kit = j._them ? { ...kitGoc, kieu: { ...kitGoc.kieu, [j._them.ma]: j._them } } : kitGoc, BO_KIT = { light: COVER_KIT.light, [dip]: kit }, acc = hex(kit.kieu?.[j._ma]?.accent || kit.accent); // màu nhấn cho dải ruy băng, dải trong suốt
const logo = loadLogo(LOGO), ud = j._ud, dai = j._dai || undefined, plain = !j._pair && !j._noi && (!j._ai || !!why), out = [];
let im, spot = 'giữa chân bìa';
if (j._noi) im = photos[0]; // bìa có logo đã dựng lần trước
else if (j._pair) im = buildCover(photos, dip, j.image_mode.split('.')[0].slice(5), BO_KIT, COVER_FONT, logo, ud, j._ma, dai);
else ({ im, spot } = stampLogo(photos[0], logo));
if (!im) return fail('ảnh có tỉ lệ quá dài, không ghép được');
if (!j._pair && ud) { if (j._ai && !plain) out.push([im, true]); im = addDeal(im, ud, plain ? ud.ten : ud.nhan, COVER_FONT, dai, acc); }
out.push([im, false]);
const kq = [];
for (const [x, base] of out) kq.push({ json: { ok: true, why, plain, base, spot, w: x.w, h: x.h }, binary: { data: await this.helpers.prepareBinaryData(writePng(x), 'bia.png', 'image/png') } });
return kq;
