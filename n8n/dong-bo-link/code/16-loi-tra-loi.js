// Kết quả sửa lời, trả về cho bot hoặc cổng quản lý. Chỉ các trường này, không kèm dữ liệu khác.
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const b = $(['Lời: ghi gì?', 'Lời: tìm bài'].find(ran)).first().json;
return [{ json: { ok: true, luc: $('Cấu hình').first().json.now, viec: b.viec, loi: b.loi || '', fb: b.fb || '', id: b.draft_id || '' } }];
