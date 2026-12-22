// Mã bài web cùng mẫu và mã sản phẩm cần hỏi giá mới (chỉ khi đổi ưu đãi hoặc dùng lại bài).
const b = $('TG: đọc nút').first().json, row = $input.first().json || {}, M = docMeta(row);
return [{ json: { chat_id: b.chat_id, web_id: (M.goc || b.draft_id) + 'W', can: ['km', 'kn'].includes(b.act) && !!row.draft_id && !(b.act === 'km' && !b.arg && !b.brief), ids: String(row.product_ids || '').replace(/[^\d,]/g, '') } }];
