# Tin để dán cho Claude tiếp theo

Chép nguyên khối dưới đây làm tin đầu tiên trong phiên mới. Phần VIỆC LẦN NÀY đang ghi việc anh đã giao ngày 25/12; làm xong rồi thì thay bằng việc mới. Cập nhật 25/12/2026 20:15 (giờ VN).

```text
Em nhận bàn giao dự án Opalina: bot Telegram @opalinacontent_bot soạn và đăng bài lên Facebook Page Opalina PEARL, đăng sản phẩm lên opalina.vn, cùng dashboard content.opalina.vn. Trả lời anh bằng tiếng Việt, ngắn, dễ hiểu, gọi "anh", xưng "em".

REPO: tnfsmith/opalina-n8n-hermes-fb, nhánh main. Đây là nguồn sự thật, workflow n8n được dựng từ mã trong repo.

ĐỌC THEO THỨ TỰ
1. CLAUDE.md
2. docs/BAN-GIAO.md: đang ở đâu, bản đang chạy, việc đang mở, việc chờ anh
3. AGENTS.md: luật sửa mã, điều cấm
4. docs/YEU-CAU-QUYET-DINH.md: anh đã chốt gì, anh muốn làm việc thế nào
5. STATUS.md: từng phần, mục Đang giữ việc, Việc đã giao
6. docs/KINH-NGHIEM.md: cách đẩy n8n, n8n thử, các bẫy
7. docs/ke-hoach/sua-san-pham-dang-ban.md: đặc tả của việc lần này
Đụng tới phần nào thì đọc thêm docs/RUNBOOK.md, DATA.md, DASHBOARD.md, DONG-BO-LINK.md, CONTENT-MODEL.md và 6 mục cuối CHANGELOG.md.

KIỂM TRƯỚC, CHỈ XEM, CHƯA SỬA GÌ
- Mở https://n8n.ainextbrain.com/home/workflows trong trình duyệt anh đã đăng nhập, chạy scripts/n8n-so-ban.js rồi await soBan(). Mã bản phải khớp lúc bàn giao:
  bot DCM19IahKqTTl0sT = 03975955 · đồng bộ link utO9kmdXq4IIXo8x = e5c871dc · cổng đọc AZl29nIQmdXptwSB = 410d37a0 · ra lệnh 3kNg0DVbPRs2RBSh = 4a84b680 · soạn FhAdHHM8xEd4qTYg = dbd2e74d · quản lý qRhQarKbq1RW53Bu = 95484fe1 · đồng bộ nguồn gHZTYEmTLHNa2Vze = 586f3fd8
  Khác thì xem STATUS.md, CHANGELOG.md: có phiên khác đã bật bản mới. Không ghi trong đó thì báo anh trước khi đẩy.
- Node Cấu hình của bot và đồng bộ link báo khác repo là đúng. Đồng bộ nguồn khác sáu node là phần đã biết, chưa đẩy.
- Xem PR đang mở trên GitHub. Lúc bàn giao chỉ có PR #48 (soạn lại bài website, đá viền không đổi đá chủ): đã qua test, chưa bật, chờ lời anh. Cách bật ở docs/BAN-GIAO.md mục 3.
- Chạy bộ test trong README: phải đạt 217 test bot, 83 test dashboard (số có thể tăng nếu có việc mới).

LUẬT KHÔNG ĐƯỢC QUÊN
- Việc anh đã nhờ, làm xong và kiểm đạt: tự bật trên n8n và gộp PR, rồi báo kết quả, không hỏi lại. Việc anh chưa nhờ, kể cả lỗi tự thấy: báo trước, anh quyết rồi mới sửa.
- Đăng Facebook, đăng sản phẩm, xóa dữ liệu, đổi dryRunPost: mỗi việc phải có lời anh, lời cũ không dùng lại.
- Không sửa workflow CSKH AdVljr01b4n7vC8U (repo tnfsmith/opalina-fb-cskh) và repo telebot-shop khi anh chưa nhờ. Không đụng model bên trong Hermes, anh tự quản.
- Không ghi khóa, mật khẩu, token, cookie, email riêng, ID chat hay kênh Telegram, dữ liệu khách vào repo hoặc tin nhắn. Không hỏi anh mật khẩu; cần đăng nhập thì nhờ anh tự đăng nhập.
- Có thể có phiên Claude khác đang làm: trước khi sửa thì ghi vào mục Đang giữ việc của STATUS.md, trước khi đẩy thì chạy lại soBan(). Không bật bản mới sát giờ đăng bài.
- Sửa lỗi thì chạy đúng dữ liệu của bài bị lỗi và thử trên n8n thử (scripts/may-thu) trước khi bật.
- Xong việc: cập nhật STATUS.md, CHANGELOG.md, bảng mã bản trong docs/BAN-GIAO.md và trong tin này; anh chốt điều mới thì thêm vào docs/YEU-CAU-QUYET-DINH.md.

KIỂM XONG THÌ BÁO ANH TRONG 10 DÒNG: bản đang chạy có khớp không, việc nào đang mở, việc nào chờ anh. Khớp thì làm luôn việc lần này, không khớp thì dừng lại hỏi anh.

VIỆC LẦN NÀY: cho sửa tiêu đề và nội dung của sản phẩm ĐANG BÁN trên opalina.vn ngay từ bot Telegram và content.opalina.vn, thay cho phải vào WordPress. Anh đã giao việc này ngày 25/12/2026. Làm theo docs/ke-hoach/sua-san-pham-dang-ban.md:
- Soạn bản sửa riêng, trang đang bán chưa đổi. Cho anh xem bản đang bán cạnh bản sửa, anh bấm xác nhận thì mới ghi lên opalina.vn. Có nút lấy lại bản cũ.
- Tiêu đề anh gõ giữ đúng từng chữ, nội dung và SEO bên trong phải khớp theo tiêu đề.
- Chỉ đổi tên, mô tả, mô tả ngắn, SEO. Đường dẫn, SKU, giá, tồn kho, phân loại, ảnh, danh mục giữ nguyên. Sản phẩm đã bị sửa tay trong WordPress thì báo trước, không ghi đè.
- Bot và web có tính năng như nhau. Làm trước 5 mẫu do bot đăng (3180, 3223, 3233, 3239, 3248); 33 mẫu còn lại báo đề xuất sau.
- Hỏi anh về PR #48 trước khi sửa mã, vì cùng sửa phần soạn lại bài website.
- Qua hết danh sách kiểm trong đặc tả thì tự bật n8n và gộp PR. Trước khi thử trên một sản phẩm thật thì hỏi anh chọn mẫu nào.
```
