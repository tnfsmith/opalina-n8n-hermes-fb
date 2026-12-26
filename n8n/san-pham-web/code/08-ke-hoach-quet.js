// Đọc bản lưu của lần quét trước rồi quyết định lần này phải hỏi những gì (quet.js).
const cfg = $('Cấu hình').first().json, bang = quetBang($input.all().map(i => i.json));
return [{ json: { ...keHoach(bang, cfg), sp: Number(cfg.goi.product_id) || 0 } }];
