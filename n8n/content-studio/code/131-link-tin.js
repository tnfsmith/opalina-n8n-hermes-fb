// Kết quả workflow đồng bộ link trả về. Không có tin nào thì nói rõ, không im lặng.
const j = $input.first()?.json || {}, g = $('Link: đọc nút').first().json;
if (typeof j.reply === 'string' && j.reply) return [{ json: { chat_id: g.chat_id, reply: j.reply.slice(0, 3900), ...(j.ban_phim?.rows?.length ? { ban_phim: j.ban_phim } : {}) } }];
return [{ json: { chat_id: g.chat_id, reply: g.viec === 'gan' ? '⚠️ Chưa gắn được link: sản phẩm này chưa công khai trên opalina.vn, hoặc workflow Đồng bộ link đang tắt.' : '⚠️ Chưa mở được danh sách bài. Kiểm tra workflow Đồng bộ link trên n8n có đang bật không.' } }];
