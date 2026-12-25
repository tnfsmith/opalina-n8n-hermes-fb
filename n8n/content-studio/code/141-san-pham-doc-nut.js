// Nút sp: "sp||<trang>" danh sách sản phẩm opalina.vn chưa đăng Page · "sp|<số sản phẩm>" xem một mẫu · "sp|<số sản phẩm>|lay" lấy ảnh về thành bộ để soạn.
const b = $('TG: đọc nút').first().json, id = /^[1-9]\d{0,9}$/.test(b.draft_id) ? b.draft_id : '';
return [{ json: { viec: id ? (b.arg === 'lay' ? 'lay' : 'mau') : 'menu', chat_id: b.chat_id, product_id: id, trang: Number((String(b.arg || '').match(/^\d{1,3}$/) || [0])[0]) } }];
