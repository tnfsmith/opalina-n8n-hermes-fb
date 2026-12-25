// Cấu hình của luồng đồng bộ link. Token Page lấy từ bảng fb_pages, tài khoản WordPress và bot Telegram nằm trong credential, không ghi ở đây.
const CFG = {
  pageId: '585501644649938',   // Opalina PEARL, cùng Page với bot Content Studio
  graphVersion: 'v27.0',
  site: 'https://opalina.vn',
  notifyChatIds: [],           // kênh nhận tin báo; script đẩy chép từ node Cấu hình của bot. Rỗng = báo vào chat của người soạn bài
  choWebMs: 180000,            // lượt rà 5 phút bỏ qua bài web vừa đăng chưa tới 3 phút, vì bot đã gọi thẳng luồng này
  toiDa: 20,                   // số bài sửa tối đa trong một lượt
};
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
// Bấm Execute trong n8n, từ node nào cũng vậy, chỉ là xem trước: không sửa bài, không ghi bảng, không gửi tin.
const tay = typeof $execution !== 'undefined' && $execution.mode === 'test';
// Bốn việc bot gọi: web (vừa đăng sản phẩm), menu (danh sách bài), mau (chọn sản phẩm cho một bài), gan (sửa link bài đã chọn).
// loi: thay lời một bài đã đăng (bai = mã bài, chu = lời mới), nhánh riêng "Lời: …".
// content.opalina.vn gọi qua cổng quản lý: dsweb (danh sách bài và sản phẩm để trang tự vẽ), và cùng việc gan ở trên với web = '1'.
const goi = ran('Bot gọi') ? $('Bot gọi').first().json || {} : {}, viec = ['menu', 'mau', 'gan', 'dsweb', 'loi'].includes(goi.viec) ? goi.viec : 'web';
if (['mau', 'gan'].includes(viec) && !/^\d{6,25}(_\d{6,25})?$/.test(goi.fb_id || '') || viec === 'gan' && !/^[1-9]\d{0,9}$/.test(String(goi.product_id || ''))) return [];
if (viec === 'loi' && !/^D[A-Za-z0-9]{1,40}$/.test(goi.bai || '')) return [];
const route = tay || ran('Xem trước (không sửa)') ? 'xem' : ran('Bot gọi') ? viec : 'lich';
return [{ json: { ...CFG, route, goi, now: Date.now() } }];
