// ✏️ Sửa tiêu đề bài website. Bot hỏi, chữ gõ tiếp theo (hoặc bấm trả lời tin này) là tiêu đề mới: 10-tg-doc-tin.js và 13-ghep-mo-ta.js thêm "tiêu đề: " rồi đưa vào đường soạn lại.
const b = $('TG: đọc nút').first().json, r = $input.first().json || {}, id = String(b.draft_id).replace(/W$/i, '') + 'W';
const ra = (reply, hang) => [{ json: { chat_id: b.chat_id, draft_id: id, hoi: !!hang, reply, ...(hang ? { ban_phim: { rows: hang.map(([text, callback_data]) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } })) } } : {}) } }];
let P = {}; try { P = JSON.parse(r.product_json || '{}') || {}; } catch (e) {}
if (!r.draft_id || r.chat_id !== b.chat_id || !/^web_/.test(r.status)) return ra('Mẫu này chưa có bài website. Mở bản nháp Facebook rồi bấm 🌐 Soạn bài website.');
if (r.status === 'web_posted') return ra('Sản phẩm đang bán thì sửa tiêu đề và lời bài trong WordPress: https://opalina.vn/wp-admin/post.php?post=' + r.product_ids + '&action=edit');
if (r.status === 'web_posting') return ra('Bài web ' + id + ' đang được đăng, chờ một chút nhé.');
if (!P.name) return ra('Bài web ' + id + ' còn thiếu thông tin. Bổ sung cho đủ rồi sửa tiêu đề.');
return ra('✏️ SỬA TIÊU ĐỀ · BÀI WEB ' + id + '\nĐang là: ' + P.name + '\n\nGõ tiêu đề mới rồi gửi, bot giữ đúng từng chữ. Ví dụ: Mặt Dây Hoa Ngọc Trai Biển 8 Li – Bạc S925' + '\n\nLời mô tả, thông số, SEO và đường dẫn được viết lại theo tiêu đề này, mất khoảng một phút. Giá, ảnh, danh mục giữ nguyên.' + (P.tieu_de ? '\nMuốn bot tự đặt lại thì gõ: tự đặt' : ''), [['🌐 Xem bài website', 'wv|' + id]]);
