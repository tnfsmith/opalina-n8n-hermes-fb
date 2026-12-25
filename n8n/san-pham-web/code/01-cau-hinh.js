// Cấu hình của luồng lấy sản phẩm opalina.vn. Token Page lấy từ bảng fb_pages, kho R2 dùng credential của bot, không ghi khóa ở đây.
const CFG = {
  pageId: '585501644649938',   // Opalina PEARL, cùng Page với bot Content Studio (script đẩy chép từ node Cấu hình của bot)
  graphVersion: 'v27.0',
  site: 'https://opalina.vn',
  maxPhotos: 10,               // số ảnh tối đa của một bài, cùng mức với bot
};
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
// Bấm Execute trong n8n chỉ là xem trước: liệt kê sản phẩm chưa đăng Page, không tải ảnh, không ghi bảng.
const tay = typeof $execution !== 'undefined' && $execution.mode === 'test';
// Bốn việc: menu (danh sách nút cho bot), mau (thẻ một sản phẩm cho bot), dsweb (danh sách cho content.opalina.vn), lay (lấy ảnh và link về thành một bộ đang chờ).
const goi = ran('Bot gọi') ? $('Bot gọi').first().json || {} : {}, viec = ['menu', 'mau', 'dsweb', 'lay'].includes(goi.viec) ? goi.viec : '';
if (['mau', 'lay'].includes(viec) && !/^[1-9]\d{0,9}$/.test(String(goi.product_id || '')) || viec === 'lay' && !/^-?\d{1,20}$/.test(String(goi.chat_id || ''))) return [];
const route = tay || ran('Xem trước (không ghi)') ? 'xem' : viec; if (!route) return [];
return [{ json: { ...CFG, route, goi, now: Date.now() } }];
