const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const chat = ran('TG: đọc nút') ? $('TG: đọc nút').first().json.chat_id : $('TG: đọc tin').first().json.chat_id;
const n = $('Bỏ tư liệu: lấy tư liệu').all().map(i => i.json).filter(r => r && r.chat_id === chat && !r.used_by && r.msg_id).length;
return [{ json: { chat_id: chat, reply: n ? '🗑 Đã bỏ ' + n + ' tư liệu chưa dùng.' : 'Không có tư liệu nào chưa dùng.' } }];
