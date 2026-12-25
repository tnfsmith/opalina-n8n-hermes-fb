// Nhận đúng ảnh thật (đọc mấy byte đầu, không tin đuôi tệp), dưới 10 MB như giới hạn ảnh của Facebook.
const ds = $('Ảnh: danh sách').all().map(i => i.json), ra = [];
for (const [i, it] of $input.all().entries()) {
  if (!it.binary?.data) continue; const b = await this.helpers.getBinaryDataBuffer(i, 'data'), mime = b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b.subarray(0, 4).toString('latin1') === '\x89PNG' ? 'image/png' : b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' ? 'image/webp' : '';
  if (!mime || b.length > 10e6) continue; it.binary.data.mimeType = mime;
  const { url, ...d } = ds[i]; ra.push({ json: { ...d, mime, bytes: b.length, r2_key: d.r2_key.replace(/\.\w+$/, '.' + { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[mime]) }, binary: it.binary });
}
return ra.length ? ra : [{ json: { trong: true } }];
