// ==== danh-muc.js: danh mục sản phẩm trên opalina.vn (dùng chung cho bot, cổng đọc và workflow đồng bộ). DM_BOT = các danh mục bot tự xếp, từ data/web-standard.json ====
// Danh mục thật luôn đọc từ website; DM_BOT chỉ thay khi website không trả lời. Mục "Uncategorized" của WooCommerce không phải danh mục để chọn.
// Lựa chọn nằm ở product_json.danh_muc (thứ sẽ đăng). meta_json: dm = [{id, ten}] anh đã chọn tay, để soạn lại không mất · dmCho = [mã] đã chọn trên Telegram cho sản phẩm đang bán mà chưa đưa lên web · dmLuc = lúc bot cập nhật danh mục lên web gần nhất.
const DM_TOI_DA = 10;
const dmTen = s => String(s || '').replace(/&amp;|&#0?38;/g, '&').replace(/&#8211;/g, '–').replace(/\s+/g, ' ').trim();
const dmMacDinh = d => /^(?:uncategorized|chua-phan-loai|khong-phan-loai)$/.test(d.slug || '');
// Câu trả lời của wp/v2/product_cat → danh sách gọn, theo tên. [] = không đọc được.
const docDmWeb = ds => (Array.isArray(ds) ? ds : []).filter(d => d && Number(d.id) > 0 && d.name && !dmMacDinh(d)).map(d => ({ id: Number(d.id), ten: dmTen(d.name), slug: String(d.slug || ''), so: Number(d.count) || 0 })).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
const dmDuPhong = () => Object.entries(DM_BOT).map(([id, ten]) => ({ id: Number(id), ten, slug: '', so: 0 })).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
// Danh mục của một sản phẩm như website trả về.
const dmCuaSp = p => (p?.categories || []).filter(c => !dmMacDinh(c)).map(c => ({ id: Number(c.id), ten: dmTen(c.name) }));
const dmCuaBai = P => (P?.danh_muc?.ids || [P?.danh_muc?.id]).map(Number).filter(Boolean);
// Đặt danh mục cho bài: bỏ luôn lỗi "web chưa có danh mục" vì đã có chỗ để.
const datDm = (P, chon) => ({ ...P, danh_muc: { ...P.danh_muc, id: P.danh_muc?.id || chon[0].id, ids: chon.map(d => d.id), ten: chon.map(d => d.ten).join(', ') }, loi: (P.loi || []).filter(x => !/^web chưa có danh mục/.test(x)) });
// ==== hết danh-muc.js ====
