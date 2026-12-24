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
const route = tay || ran('Xem trước (không sửa)') ? 'xem' : ran('Web vừa đăng') ? 'web' : 'lich';
return [{ json: { ...CFG, route, goi: route === 'web' ? $('Web vừa đăng').first().json || {} : {}, now: Date.now() } }];
