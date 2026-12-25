// Nút sp: "sp||<trang>" danh sách sản phẩm opalina.vn chưa đăng Page · "sp|<số sản phẩm>" xem một mẫu · "sp|<số sản phẩm>|n" xem mẫu có thể đã có bài, phải đọc lại Page để đưa link bài đó · "sp|<số sản phẩm>|lay" lấy ảnh về thành bộ để soạn.
// bao: gõ lệnh thì không có dòng báo nổi như bấm nút, nên gửi một tin chờ (so với 500 bài trên Page mất khoảng 15 giây).
const b = $('TG: đọc nút').first().json, id = /^[1-9]\d{0,9}$/.test(b.draft_id) ? b.draft_id : '';
return [{ json: { viec: id ? (b.arg === 'lay' ? 'lay' : 'mau') : 'menu', chat_id: b.chat_id, product_id: id, xem_page: id && b.arg === 'n' ? '1' : '', bao: !id && !$('Cấu hình').first().json.cq, trang: Number((String(b.arg || '').match(/^\d{1,3}$/) || [0])[0]) } }];
