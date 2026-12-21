// Chọn bài để đăng: nút ✅/🔁 (đúng bản nháp) hoặc lịch 5 phút (bài đã lên lịch tới giờ, cũ nhất trước, mỗi lượt 1 bài).
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const now = Date.now();
if (ran('Bài: đọc (đăng)')) {
  const b = $('TG: đọc nút').first().json;
  const row = $input.first().json || {};
  if (!row.draft_id) return [{ json: { _skip: true, chat_id: b.chat_id, reply: 'Không tìm thấy bản nháp ' + b.draft_id + '.' } }];
  if (!['review', 'scheduled', 'failed'].includes(row.status)) return [{ json: { _skip: true, chat_id: b.chat_id, reply: 'Bản nháp ' + row.draft_id + ' đang ở trạng thái "' + row.status + '", không đăng lại.' } }];
  return [{ json: { ...row, _skip: false } }];
}
const due = $input.all().map(i => i.json).filter(r => r && r.status === 'scheduled' && Number(r.schedule_ms) > 0 && Number(r.schedule_ms) <= now)
  .sort((a, b) => a.schedule_ms - b.schedule_ms);
return due.length ? [{ json: { ...due[0], _skip: false } }] : [];
