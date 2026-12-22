// Đính tối đa hai ảnh gốc cho Hermes nhìn dáng, đo luôn độ nét để nhắc gửi dạng Tệp.
const j = $('Web: chuẩn bị').first().json, content = [{ type: 'text', text: j.messages[1].content }]; let total = 0, small = 0;
function dims(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i < b.length - 9) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } }
  return [0, 0];
}
for (const [i, it] of $input.all().slice(0, 2).entries()) {
  if (!it.binary?.data) continue;
  const buf = await this.helpers.getBinaryDataBuffer(i, 'data'), [w, h] = dims(buf); if (w && Math.max(w, h) < 1500) small = Math.max(small, Math.max(w, h));
  const mime = buf[0] === 0xff && buf[1] === 0xd8 ? 'image/jpeg' : buf[0] === 137 && buf[1] === 80 ? 'image/png' : buf.toString('ascii', 8, 12) === 'WEBP' ? 'image/webp' : '';
  if (!mime || total + buf.length > 6 * 1024 * 1024) continue;
  content.push({ type: 'image_url', image_url: { url: 'data:' + mime + ';base64,' + buf.toString('base64') } }); total += buf.length;
}
if (content.length === 1) content[0].text += '\nKhông đọc được ảnh. Để rỗng những trường cần nhìn ảnh.';
return [{ json: { messages: [j.messages[0], { role: 'user', content }], seen: content.length - 1, small } }];
