// ✏️ Sửa tiêu đề (wt) và 📝 Sửa nội dung (wt kèm nd) của bài website. Sản phẩm đang bán thì chữ gõ tiếp ra bản sửa, trang chưa đổi. Bot hỏi, chữ gõ tiếp theo (hoặc bấm trả lời tin này) là tiêu đề mới: 10-tg-doc-tin.js và 13-ghep-mo-ta.js thêm "tiêu đề: " rồi đưa vào đường soạn lại.
const b = $('TG: đọc nút').first().json, r = $input.first().json || {}, id = String(b.draft_id).replace(/W$/i, '') + 'W';
const nd = b.arg === 'nd', ra = (reply, hang) => [{ json: { chat_id: b.chat_id, draft_id: id, hoi: !!hang, viec: nd ? 'web' : 'wt', reply, ...(hang ? { ban_phim: { rows: hang.map(([text, callback_data]) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } })) } } : {}) } }];
let P = {}; try { P = JSON.parse(r.product_json || '{}') || {}; } catch (e) {}
if (!r.draft_id || r.chat_id !== b.chat_id || !/^web_/.test(r.status)) return ra('Mẫu này chưa có bài website. Mở bản nháp Facebook rồi bấm 🌐 Soạn bài website.');
const dang = r.status === 'web_posted'; if (dang && !bsDangBan(r)) return ra('Bài này đăng lúc chạy thử nên không có sản phẩm trên opalina.vn để sửa.');
if (r.status === 'web_posting') return ra('Bài web ' + id + ' đang được đăng, chờ một chút nhé.');
if (!P.name) return ra('Bài web ' + id + ' còn thiếu thông tin. Bổ sung cho đủ rồi sửa tiêu đề.');
const S = dang ? bsMeta(r).sua : null, ten = S?.P.name || P.name, xem = [[S ? '📝 Xem bản sửa đang chờ' : '🌐 Xem bài website', 'wv|' + id]];
const cuoi = dang ? '\n\nBot soạn một bản sửa riêng, mất khoảng một phút. Khách chưa thấy gì, trang đang bán chỉ đổi khi bấm ✅ Cập nhật lên opalina.vn. Giá, SKU, cỡ đá, phân loại, ảnh, đường dẫn giữ nguyên.' : '';
if (nd) return ra('📝 SỬA NỘI DUNG · BÀI WEB ' + id + '\n🏷 ' + ten + '\n\nGõ điều cần sửa rồi gửi. Ví dụ: câu mở đầu nói về quà tặng mẹ · tả kỹ hơn phần viền đá · bỏ ý nói về phong cách cổ điển' + (cuoi || '\n\nAI viết lại theo yêu cầu, mất khoảng một phút.'), xem);
return ra('✏️ SỬA TIÊU ĐỀ · BÀI WEB ' + id + '\nĐang là: ' + ten + '\n\nGõ tiêu đề mới rồi gửi, bot giữ đúng từng chữ. Ví dụ: Mặt Dây Hoa Ngọc Trai Biển 8 Li – Bạc S925' + (dang ? '\n\nLời mô tả và SEO được viết lại theo tiêu đề này.' + cuoi : '\n\nLời mô tả, thông số, SEO và đường dẫn được viết lại theo tiêu đề này, mất khoảng một phút. Giá, ảnh, danh mục giữ nguyên.') + ((S?.P || P).tieu_de ? '\nMuốn bot tự đặt lại thì gõ: tự đặt' : ''), xem);
