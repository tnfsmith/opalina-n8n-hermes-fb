// Báo đã nhận tư liệu: 1 lần cho mỗi album (media_group), không báo khi chạy thử.
const sd = $getWorkflowStaticData('global'); sd.mg = sd.mg || {};
const now = Date.now(); for (const k of Object.keys(sd.mg)) if (now - sd.mg[k] > 3600e3) delete sd.mg[k];
const out = [];
for (const it of $('Tư liệu: gắn thông tin').all()) {
  const j = it.json;
  if (!j.ok || j.chat_id === 'test') continue;
  if (j.media_group) { if (sd.mg[j.media_group]) continue; sd.mg[j.media_group] = now; }
  out.push({ json: { chat_id: j.chat_id, reply: (j.kind === 'video' ? '🎬 Đã nhận video.' : '🖼 Đã nhận ảnh' + (j.media_group ? ' (album)' : '') + '.') + ' Gửi thêm tư liệu/mô tả hoặc bấm ✍️ Soạn bài.' } });
}
return out;
