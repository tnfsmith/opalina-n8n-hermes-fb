// Đánh dấu tư liệu đã dùng cho bản nháp (mỗi dòng inbox 1 item, update theo msg_id). Dòng tư liệu lưu riêng thì mở khóa lại, vì còn dùng tiếp.
if (!$('Kiểm bài').isExecuted) return [];
const p = $('Kiểm bài').first().json;
if (p._split && $input.all().length !== 2) throw new Error('Chưa ghi đủ hai bản nháp.');
return (p._used || []).map(msg_id => ({ json: { msg_id, used_by: /:tl\d+[av]\d*$/.test(msg_id) ? 'tulieu' : p.draft_id } }));