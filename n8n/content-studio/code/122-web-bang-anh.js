// Vẽ một ảnh gồm mọi tệp chọn được, đánh số trùng với nút bấm. Ảnh sản phẩm chỉ thu nhỏ đều, không cắt. Clip hiện ô có dấu ▶; ảnh nào không đọc được thì để ô xám.
// ve-bia.js và COVER_FONT do build.mjs chèn.
const o = $('Tệp: kết quả').first().json.anh, tai = $('Tệp: ảnh cần xem').all().map(i => i.json.so), items = $input.all(), hinh = new Map();
for (let i = 0; i < items.length; i++) { if (!items[i].binary?.data || items[i].json.error) continue; try { const im = readBmp(await this.helpers.getBinaryDataBuffer(i, 'data')); if (im) hinh.set(tai[i], im); } catch (e) {} }
const cot = Math.min(o.length, o.length <= 4 ? 2 : o.length <= 12 ? 4 : 5), S = cot === 2 ? 480 : 300, G = 10, hang = Math.ceil(o.length / cot), c = canvas(cot * (S + G) + G, hang * (S + G) + G); c.d.fill(246);
o.forEach((x, i) => {
  const X = G + (i % cot) * (S + G), Y = G + Math.floor(i / cot) * (S + G), im = hinh.get(x.so); fill(c, [rect(X, Y, S, S)], x.kind === 'video' ? [38, 50, 56] : [226, 226, 224]);
  if (im) { const k = Math.min(S / im.w, S / im.h), w = Math.max(1, Math.round(im.w * k)), h = Math.max(1, Math.round(im.h * k)); paste(c, resample(im, w, h), X + (S - w >> 1), Y + (S - h >> 1)); }
  if (x.kind === 'video') { const m = S / 2, r = S * .2; fill(c, [disc(X + m, Y + m, r)], [255, 255, 255], .92); fill(c, [[[X + m - r * .32, Y + m - r * .5], [X + m + r * .55, Y + m], [X + m - r * .32, Y + m + r * .5]]], [38, 50, 56]); }
  const R = Math.round(S * .1); fill(c, [disc(X + R + 8, Y + R + 8, R)], x.vai === 'trang' ? [176, 128, 44] : [24, 24, 24], .94); write(c, COVER_FONT, String(x.so), X + R + 8, Y + R + 8 + R * .42, R * 1.2, [255, 255, 255]);
});
return [{ json: { ok: true }, binary: { data: await this.helpers.prepareBinaryData(writePng(c), 'bang.png', 'image/png') } }];
