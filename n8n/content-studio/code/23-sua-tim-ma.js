// Mã bài web cùng mẫu và mã sản phẩm cần hỏi giá mới (khi đổi ưu đãi, dùng lại bài, hoặc mở bản nháp có giá giảm trên web mà bìa chưa in).
const b = $('TG: đọc nút').first().json, row = $input.first().json || {}, M = docMeta(row);
return [{ json: { chat_id: b.chat_id, web_id: (M.goc || b.draft_id) + 'W', can: ['km', 'kn'].includes(b.act) && !!row.draft_id && !(b.act === 'km' && !b.arg && !b.brief) || b.act === 'v' && row.status === 'review' && M.doi === 'web', ids: String(row.product_ids || '').replace(/[^\d,]/g, '') } }];
