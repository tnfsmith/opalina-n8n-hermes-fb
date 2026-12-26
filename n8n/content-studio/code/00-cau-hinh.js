// Cấu hình Content Studio. Sửa ở đây, không sửa rải rác trong node khác.
// Các khóa kenh, linkTrongBai, postSlots, nguongGhiTien, modelViet, modelWeb, occasionLeadDays, chuyenDip, styleDip, styleThem chỉnh được trên content.opalina.vn, mục Cài đặt. Khóa nào đã lưu trên web thì giá trị ở đây chỉ là mặc định.
// Không ghi token/khóa vào đây: token Page lấy từ Data Table fb_pages, khóa model nằm trong credential/node HTTP.
const CFG = {
  pageId: '585501644649938',            // Opalina PEARL
  graphVersion: 'v27.0',
  bucket: 'opalina-media',              // R2 tài khoản sp.opalina@gmail.com (credential "R2 sp.opalina@gmail.com")
  // Telegram user id được dùng bot. Rỗng = chưa ai được dùng: bot trả lời id của người nhắn để anh thêm vào đây.
  allowedUserIds: [],
  // Kênh hoặc chat nhận mọi tin báo: kết quả đăng Facebook, website, lịch đăng lại, nhắc dịp lễ mỗi sáng, báo cáo kho thứ Hai. Rỗng = không gửi. ID thật chỉ ghi trên n8n.
  notifyChatIds: [],
  imageModel: 'cx/gpt-image-2.6-flare', // chọn 21/12/2026 sau khi so 5 model (docs/IMAGE-MODEL.md)
  imageFallback: 'cx/gpt-image-2.5',
  imageQuality: 'high',               // low | medium | high (high tốn quota hơn, ít khác biệt với ảnh sản phẩm)
  editCoverOnly: true,                  // chỉ sửa ảnh bìa (ảnh đầu); các ảnh còn lại đăng nguyên gốc
  postSlots: ['11:30', '20:00'],        // giờ VN; hai giờ đầu là 2 nút "Lên lịch" trên Telegram
  maxPhotos: 10,
  // === KÊNH MUA HÀNG in ở cuối mỗi bài Facebook, đúng thứ tự dưới đây. Sửa thẳng trong node này, lần đẩy code sau vẫn được giữ ===
  // Thêm kênh: chép một dòng rồi sửa. Tắt tạm: bat: true → bat: false. Bỏ hẳn: xóa dòng.
  // Kênh 'web' tự đổi thành link đúng sản phẩm khi mẫu đã có trên opalina.vn. Hotline dẫn về trang Liên hệ vì Facebook không cho bấm link gọi điện.
  kenh: [
    { ma: 'web', bat: true, icon: '🛍', chu: 'Website Opalina', link: 'https://opalina.vn' },
    { ma: 'shopee', bat: true, icon: '🧡', chu: 'Shopee Mall', link: 'https://shopee.vn/opalina.vn' },
    { ma: 'telegram', bat: true, icon: '🤖', chu: 'Trải nghiệm mua sắm độc lạ 100% trên Telegram @opalinasell_bot', link: 'https://t.me/opalinasell_bot?start=rF8C9QF2K' },
    { ma: 'zalo', bat: true, icon: '💬', chu: 'Zalo 0935.23.1818', link: 'https://zalo.me/0935231818' },
    { ma: 'hotline', bat: true, icon: '☎️', chu: 'Hotline 07 8484 8888', link: 'https://opalina.vn/lien-he/' },
  ],
  // Con số giảm in TO trên bìa và dòng đầu bài: tiết kiệm từ mức này trở lên thì in số tiền, ít hơn thì in phần trăm. Con số kia vẫn in nhỏ bên cạnh.
  nguongGhiTien: 500000,
  // Rà kho (/don): số ngày giữ thứ không còn bài nào dùng. bo: bài hủy, bìa thử, ảnh không chọn; rac: đồ chạy thử, file lỗi, file không ai nhắc tới; chu: tin chữ cũ; nhap: nháp bỏ quên thì nhắc.
  giuNgay: { bo: 30, rac: 7, chu: 60, nhap: 60 },
  linkTrongBai: true,                   // false: chỉ in tên kênh, không in link (dùng khi Facebook giới hạn số bài có link của Page)
  // Model viết bài Facebook, gọi thẳng 9router. Để '' thì dùng Hermes như cũ. Model này lỗi thì bot tự chuyển sang Hermes. So sánh: docs/CONTENT-MODEL.md
  modelViet: 'cx/gpt-6.3-astra',
  // Model viết bài sản phẩm trên website, gọi thẳng 9router. '' = Hermes (profile opalina_cskh) viết. Model này lỗi thì Hermes viết thay.
  modelWeb: '',
  // Style bìa theo dịp (màn Style theo dịp trên web, /style trên bot). Trống = dịp nào cũng dùng mọi style dựng sẵn, xoay vòng.
  styleDip: {},
  styleThem: [],
  occasionLeadDays: 7,                  // dịp bắt đầu trong N ngày tới thì nút 🎨 dùng dịp đó
  chuyenDip: 'nhap',                    // dịp lớn vừa hết, dịp lớn mới đang chạy: 'nhap' tự viết lại bài cũ thành bản nháp cho dịp mới · 'chay' viết xong thì chạy lịch luôn · 'hoi' chỉ hỏi trên Telegram
  dryRunPost: false,                    // true: nút Đăng chỉ giả lập (không gọi Facebook, không ghi WordPress), để thử
  webReady: false,                      // true khi đã gắn credential WordPress; scripts/n8n-push.js tự bật khi tìm thấy credential
  site: 'https://opalina.vn',
  // "Chạy thử bằng tay": ảnh mẫu, mô tả, dịp ('' = không theo dịp). Chạy tới bản nháp, không đăng.
  testImageUrls: [
    'https://opalina.vn/wp-content/uploads/2026/07/OPL-RG-GAR-7-scaled.jpg',
    'https://opalina.vn/wp-content/uploads/2026/07/OPL-RG-GAR-7-2-scaled.jpg'
  ],
  testNote: 'nhẫn garnet đỏ 7 li, quà Noel cho bạn gái, sale 30% 3tr',
  testTheme: 'christmas',
};
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
let route = 'test', payload = {};
if (ran('Dash: nhận lệnh')) { const dash = $('Dash: nhận lệnh').first().json; route = dash.act === 'chuyen' ? 'chuyen' : 'btn'; payload = { dash }; } // lệnh từ content.opalina.vn đi chung đường với nút Telegram; 'chuyen' = web vừa mở một lượt chuyển chiến dịch
else if (ran('TG: nhận tin (bot Content)')) {
  const u = $('TG: nhận tin (bot Content)').first().json || {};
  if (u.callback_query) { route = 'btn'; payload = { cq: u.callback_query }; }
  else if (u.message || u.edited_message) { route = 'msg'; payload = { m: u.message || u.edited_message }; }
  else route = 'ignore';
} else if (ran('Lịch: đăng bài đến giờ (5 phút)')) route = 'post_due';
else if (ran('Lịch: nhắc dịp lễ (8h05)')) route = 'occ';
else if (ran('Lịch: rà kho (9h thứ Hai)')) route = 'don';
const luuWeb = (() => { try { return $('Cài đặt: đọc').all().map(i => i.json); } catch (e) { return []; } })(); // bảng không đọc được thì dùng CFG ở trên
return [{ json: { ...gopCaiDat(CFG, luuWeb), route, ...payload, now: Date.now() } }];