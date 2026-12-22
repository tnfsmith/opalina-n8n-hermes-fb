// Ảnh bìa → data URL cho model ảnh 9router (cx/gpt-image-*: trường "image").
const j = $('Ảnh: chuẩn bị').first().json;
const it = $input.first();
if (!it.binary || !it.binary.data) return [{ json: { image: '', message: 'không tải được ảnh gốc từ kho ảnh' } }]; // không có ảnh gốc thì không gọi model, tránh model tự vẽ ra sản phẩm
const buf = await this.helpers.getBinaryDataBuffer(0, 'data');
// Kích thước ảnh gốc (PNG/JPEG) để giữ hướng ảnh: dọc 1024x1536, ngang 1536x1024, còn lại vuông.
function dims(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i < b.length - 9) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } }
  return [0, 0];
}
const [w, h] = dims(buf);
const size = w && h ? (h / w > 1.2 ? '1024x1536' : w / h > 1.2 ? '1536x1024' : '1024x1024') : '1024x1024';
return [{ json: { model: j._model, fallback: j._fallback, prompt: j._prompt, quality: j._quality, size, src_w: w, src_h: h,
  image: 'data:' + (it.binary.data.mimeType || 'image/jpeg') + ';base64,' + buf.toString('base64') } }];
