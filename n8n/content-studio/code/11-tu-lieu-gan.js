// Gắn thông tin tin nhắn vào file vừa tải (từ Telegram hoặc từ "Chạy thử"), kiểm có file không.
const fromTg = (() => { try { return $('TG: đọc tin').isExecuted; } catch (e) { return false; } })();
return $input.all().map((it, i) => {
  const meta = fromTg ? $('TG: đọc tin').itemMatching(i).json : $('Thử: giả lập tư liệu').itemMatching(i).json;
  const ok = !!(it.binary && it.binary.data);
  if (ok) it.binary.data.mimeType = it.binary.data.mimeType && it.binary.data.mimeType !== 'application/octet-stream' ? it.binary.data.mimeType : meta.mime;
  return { json: { ...meta, ok, reply: ok ? '' : '⚠️ Không tải được file từ Telegram. Gửi lại hoặc gửi file nhỏ hơn 20MB.' }, binary: ok ? it.binary : undefined };
});
