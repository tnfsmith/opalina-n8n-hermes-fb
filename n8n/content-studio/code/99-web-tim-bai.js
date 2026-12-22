// Nút 🌐 gắn với đúng bản nháp đang xem; trả lời tin BÀI WEB thì tìm lại bản nháp Facebook của mẫu đó.
const b = $('TG: đọc nút').first().json, web = $input.first().json || {}, goc = /^D[A-Za-z0-9]{2,35}$/.test(b.arg || '') ? b.arg : b.draft_id.replace(/W$/i, '');
let m = {}; try { m = JSON.parse(web.meta_json || '{}'); } catch (e) {}
return [{ json: { chat_id: b.chat_id, goc, fb_id: /W$/i.test(b.draft_id) ? m.fb || goc : b.draft_id } }];
