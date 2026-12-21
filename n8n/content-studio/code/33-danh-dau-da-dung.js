// Đánh dấu tư liệu đã dùng cho bản nháp (mỗi dòng inbox 1 item, upsert theo msg_id).
const p = $('Kiểm bài').first().json;
return (p._used || []).map(msg_id => ({ json: { msg_id, used_by: p.draft_id } }));
