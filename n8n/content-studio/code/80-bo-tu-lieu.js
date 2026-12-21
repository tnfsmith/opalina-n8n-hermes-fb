// /bo hoặc nút 🗑: bỏ mọi tư liệu chưa dùng của chat (đánh dấu used_by = dropped).
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const chat = ran('TG: đọc nút') ? $('TG: đọc nút').first().json.chat_id : $('TG: đọc tin').first().json.chat_id;
return $input.all().map(i => i.json).filter(r => r && r.chat_id === chat && !r.used_by && r.msg_id).map(r => ({ json: { msg_id: r.msg_id, used_by: 'dropped' } }));
