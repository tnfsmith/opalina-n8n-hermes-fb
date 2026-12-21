// Chỉ khi chưa khớp chắc sản phẩm: gửi kèm ảnh bìa để Hermes nhận mẫu (ảnh base64, vì Hermes không tải được link R2 riêng).
const j = $('Soạn: chuẩn bị').first().json;
const it = $input.first();
let messages = j.messages;
if (it.binary && it.binary.data) {
  const buf = await this.helpers.getBinaryDataBuffer(0, 'data');
  if (buf.length < 6 * 1024 * 1024) {
    const url = 'data:' + (it.binary.data.mimeType || 'image/jpeg') + ';base64,' + buf.toString('base64');
    messages = [messages[0], { role: 'user', content: [{ type: 'text', text: messages[1].content }, { type: 'image_url', image_url: { url } }] }];
  }
}
return [{ json: { ...j, messages } }];
