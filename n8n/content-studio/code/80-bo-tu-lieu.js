// /bo bỏ tất cả tư liệu chưa dùng. Nút của album chỉ bỏ bộ đã chọn.
const b = $('TG: đọc nút').isExecuted ? $('TG: đọc nút').first().json : $('TG: đọc tin').first().json;
const all = $input.all().map(i=>i.json).filter(r=>r.chat_id===b.chat_id && r.msg_id);
const an = anTrenTele(all); // /bo không bỏ bộ đang tải trên web mà chưa gửi sang Telegram
const rows = b.draft_id ? selectInbox(all,b.chat_id,b.draft_id) : all.filter(r=>!an(r)).filter(r=>!r.used_by || ['menu','upload_error','error_menu'].includes(r.used_by));
return rows.map(r=>({json:{msg_id:r.msg_id,used_by:'dropped',state:r.used_by}}));
