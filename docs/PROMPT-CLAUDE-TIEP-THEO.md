# Tin để dán cho Claude tiếp theo

Chép nguyên khối dưới đây làm tin đầu tiên trong phiên mới. Phần VIỆC LẦN NÀY để trống cho anh ghi việc mới; chuyển chiến dịch cũ sang dịp mới, thẻ đăng 1 lần / đăng lại và style theo dịp, giá đang giảm từ website và bài ngắn hơn đã xong (PR #58 đến #63), tab Bài opalina.vn mở nhanh đã xong (PR #65). Cập nhật 26/12/2026 18:55 (giờ VN).

```text
Em nhận bàn giao dự án Opalina: bot Telegram @opalinacontent_bot soạn và đăng bài lên Facebook Page Opalina PEARL, đăng sản phẩm lên opalina.vn, cùng dashboard content.opalina.vn. Trả lời anh bằng tiếng Việt, ngắn, dễ hiểu, gọi "anh", xưng "em".

REPO: tnfsmith/opalina-n8n-hermes-fb, nhánh main. Đây là nguồn sự thật, workflow n8n được dựng từ mã trong repo.

ĐỌC THEO THỨ TỰ
1. CLAUDE.md
2. docs/BAN-GIAO.md: đang ở đâu, bản đang chạy, việc đang mở, việc chờ anh
3. AGENTS.md: luật sửa mã, điều cấm
4. docs/YEU-CAU-QUYET-DINH.md: anh đã chốt gì, anh muốn làm việc thế nào
5. STATUS.md: Đang giữ việc (ai đang làm gì), Sắp làm (việc nào chờ gì), từng phần
6. docs/KINH-NGHIEM.md: cách đẩy n8n, n8n thử, các bẫy
Đụng tới phần nào thì đọc thêm docs/RUNBOOK.md, DATA.md, DASHBOARD.md, DONG-BO-LINK.md, SAN-PHAM-WEB.md, CONTENT-MODEL.md và 6 mục cuối CHANGELOG.md.

KIỂM TRƯỚC, CHỈ XEM, CHƯA SỬA GÌ
- Mở https://n8n.ainextbrain.com/home/workflows trong trình duyệt anh đã đăng nhập, chạy scripts/n8n-so-ban.js rồi await soBan(). Mã bản phải khớp lúc bàn giao:
  bot DCM19IahKqTTl0sT = a9fd8018 · đồng bộ link utO9kmdXq4IIXo8x = 320c0d96 · lấy sản phẩm htTwYK4uISsr7oqN = 54748f57 · cổng đọc AZl29nIQmdXptwSB = 7f1cdacd · ra lệnh 3kNg0DVbPRs2RBSh = d5046127 · soạn FhAdHHM8xEd4qTYg = f48cd3ea · quản lý qRhQarKbq1RW53Bu = ea5a2e5e · đồng bộ nguồn gHZTYEmTLHNa2Vze = 81fb3cdf
  Khác thì xem STATUS.md, CHANGELOG.md: có phiên khác đã bật bản mới. Không ghi trong đó thì báo anh trước khi đẩy.
- Node Cấu hình của bot và đồng bộ link báo khác repo là đúng.
- Xem PR đang mở trên GitHub. Lúc bàn giao không còn PR nào mở. PR #58 đến #65 (tab Bài opalina.vn chỉ đọc phần mới, chuyển chiến dịch cũ sang dịp mới, thẻ đăng 1 lần / đăng lại, mỗi bài một cảnh, màn Style theo dịp và /style, giá đang giảm từ website vào bài và bìa) đã bật và gộp ngày 26/12.
- Chạy bộ test trong README: phải đạt 304 test bot, 111 test dashboard (số có thể tăng nếu có việc mới).

LUẬT KHÔNG ĐƯỢC QUÊN
- Việc anh đã nhờ, làm xong và kiểm đạt: tự bật trên n8n và gộp PR, rồi báo kết quả, không hỏi lại. Việc anh chưa nhờ, kể cả lỗi tự thấy: báo trước, anh quyết rồi mới sửa.
- Đăng Facebook, đăng sản phẩm, xóa dữ liệu, đổi dryRunPost: mỗi việc phải có lời anh, lời cũ không dùng lại.
- Không sửa workflow CSKH AdVljr01b4n7vC8U (repo tnfsmith/opalina-fb-cskh) và repo telebot-shop khi anh chưa nhờ. Không đụng model bên trong Hermes, anh tự quản.
- Không ghi khóa, mật khẩu, token, cookie, email riêng, ID chat hay kênh Telegram, dữ liệu khách vào repo hoặc tin nhắn. Không hỏi anh mật khẩu; cần đăng nhập thì nhờ anh tự đăng nhập.
- Có thể có phiên Claude khác đang làm: trước khi sửa thì ghi vào mục Đang giữ việc của STATUS.md, trước khi đẩy thì chạy lại soBan(). Không bật bản mới sát giờ đăng bài.
- Sửa lỗi thì chạy đúng dữ liệu của bài bị lỗi và thử trên n8n thử (scripts/may-thu) trước khi bật.
- Đưa anh lệnh cập nhật skill Hermes thì luôn kèm version cần có của từng skill (RUNBOOK §A mục 3, hermes/phien-ban.json).
- Xong việc: cập nhật STATUS.md, CHANGELOG.md, bảng mã bản trong docs/BAN-GIAO.md và trong tin này; anh chốt điều mới thì thêm vào docs/YEU-CAU-QUYET-DINH.md.

KIỂM XONG THÌ BÁO ANH TRONG 10 DÒNG: bản đang chạy có khớp không, việc nào đang mở, việc nào chờ anh. Khớp thì làm luôn việc lần này, không khớp thì dừng lại hỏi anh.

VIỆC LẦN NÀY: <anh ghi việc mới ở đây>
Nếu anh để trống: chỉ báo phần kiểm ở trên rồi hỏi anh các việc đang chờ:
- Thử sửa tiêu đề, nội dung trên một sản phẩm đang bán thật: mẫu nào (3180, 3223, 3233, 3239, 3248), anh bấm hay em bấm. Chưa có lời anh thì không ghi gì lên sản phẩm thật.
- Lịch Năm mới viết từ bài Giáng sinh: anh đã xem các bản nháp và bật lịch chưa. Chưa có lời anh thì không bật hộ.
- Bộ style từng dịp ở màn Style theo dịp: anh có muốn tắt hay thêm style nào không.
- Đã dán 35 lệnh vào BotFather chưa; có gì cần chỉnh không.
- Có làm tiếp cho 33 mẫu không do bot đăng không (docs/ke-hoach/sua-san-pham-dang-ban.md, bước 2).
```
