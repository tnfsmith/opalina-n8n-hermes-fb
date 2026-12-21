const b = $('TG: đọc nút').isExecuted ? $('TG: đọc nút').first().json : $('TG: đọc tin').first().json;
const n = $input.all().filter(i=>i.json.msg_id).length;
return [{json:{chat_id:b.chat_id,reply:n?'Đã bỏ '+n+' tư liệu.':'Không có tư liệu trống để bỏ.'}}];
