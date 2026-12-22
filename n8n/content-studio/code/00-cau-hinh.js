// Cấu hình Content Studio. Sửa ở đây, không sửa rải rác trong node khác.
// Không ghi token/khóa vào đây: token Page lấy từ Data Table fb_pages, khóa model nằm trong credential/node HTTP.
const CFG = {
  pageId: '585501644649938',            // Opalina PEARL
  graphVersion: 'v27.0',
  bucket: 'opalina-media',              // R2 tài khoản sp.opalina@gmail.com (credential "R2 sp.opalina@gmail.com")
  // Telegram user id được dùng bot. Rỗng = chưa ai được dùng: bot trả lời id của người nhắn để anh thêm vào đây.
  allowedUserIds: [],
  // Chat nhận nhắc dịp lễ mỗi sáng (thường là chat riêng của anh với bot). Rỗng = không nhắc.
  notifyChatIds: [],
  imageModel: 'cx/gpt-image-2.6-flare', // chọn 21/12/2026 sau khi so 5 model (docs/IMAGE-MODEL.md)
  imageFallback: 'cx/gpt-image-2.5',
  imageQuality: 'high',               // low | medium | high (high tốn quota hơn, ít khác biệt với ảnh sản phẩm)
  editCoverOnly: true,                  // chỉ sửa ảnh bìa (ảnh đầu); các ảnh còn lại đăng nguyên gốc
  postSlots: ['11:30', '20:00'],        // giờ VN cho 2 nút "Lên lịch"
  maxPhotos: 10,
  hotline: '07 8484 8888',
  zalo: '0935.23.1818',
  occasionLeadDays: 7,                  // dịp bắt đầu trong N ngày tới thì nút 🎨 dùng dịp đó
  dryRunPost: false,                    // true: nút Đăng chỉ giả lập (không gọi Facebook, không ghi WordPress), để thử
  webReady: false,                      // true khi đã gắn credential WordPress; scripts/n8n-push.js tự bật khi tìm thấy credential
  site: 'https://opalina.vn',
  // "Chạy thử bằng tay": ảnh mẫu, mô tả, dịp ('' = không theo dịp). Chạy tới bản nháp, không đăng.
  testImageUrls: [
    'https://opalina.vn/wp-content/uploads/2026/07/OPL-RG-GAR-7-scaled.jpg',
    'https://opalina.vn/wp-content/uploads/2026/07/OPL-RG-GAR-7-2-scaled.jpg'
  ],
  testNote: 'nhẫn garnet đỏ 7 li, quà Noel cho bạn gái',
  testTheme: 'christmas',
};
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
let route = 'test', payload = {};
if (ran('TG: nhận tin (bot Content)')) {
  const u = $('TG: nhận tin (bot Content)').first().json || {};
  if (u.callback_query) { route = 'btn'; payload = { cq: u.callback_query }; }
  else if (u.message || u.edited_message) { route = 'msg'; payload = { m: u.message || u.edited_message }; }
  else route = 'ignore';
} else if (ran('Lịch: đăng bài đến giờ (5 phút)')) route = 'post_due';
else if (ran('Lịch: nhắc dịp lễ (8h05)')) route = 'occ';
return [{ json: { ...CFG, route, ...payload, now: Date.now() } }];