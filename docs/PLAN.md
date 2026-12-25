# Kế hoạch triển khai Content Studio (Page Opalina PEARL)

Viết 21/12/2026, cập nhật tiến độ 25/12/2026. Người quyết: anh Lê Quốc Thái. Đây là kế hoạch và lý do ban đầu; đang ở đâu thì xem [BAN-GIAO.md](BAN-GIAO.md).

## 1. Mục tiêu
- Mỗi ngày có bài trên Page Opalina PEARL mà chủ shop chỉ tốn 1–2 phút: gửi ảnh/video + vài chữ, bấm duyệt.
- Bài đúng sản phẩm, đúng giá opalina.vn, đúng luật quảng cáo; ảnh đẹp nhưng **sản phẩm giữ nguyên**.
- Gần các dịp bán hàng (lịch "Đẩy sales" của telebot-shop) thì ảnh và giọng bài theo dịp.
- Tốn ít token: chỉ gọi model ảnh cho ảnh bìa, đọc tối đa hai ảnh gốc để chọn góc viết, nhận mẫu và đánh giá ghép bìa, cache ảnh đã sửa.
- Không lỗi âm thầm: mọi bước lỗi đều có đường lùi (bài mẫu, ảnh gốc) và báo lại trên Telegram; không đăng trùng.

## 2. Quyết định chính (và lý do)
| Vấn đề | Chọn | Vì sao |
|---|---|---|
| Ai làm ảnh theo dịp: n8n hay Hermes skill? | **n8n gọi thẳng model ảnh 9router**; Hermes giữ skill `opalina-event-visual` làm tri thức + dùng tay | Gọi thẳng: 1 request, chạy lại được, có model dự phòng, không tốn token suy nghĩ của agent. Bộ trang trí là dữ liệu (`theme-kit.json`), cả hai dùng chung |
| Ai viết bài | **Từ 22/12: model trong `modelViet` gọi thẳng 9router, lỗi thì Hermes `opalina_cskh`** ([CONTENT-MODEL](CONTENT-MODEL.md)); trước đó chỉ Hermes. Bài website: Hermes, từ 25/12 chọn được model khác ở `modelWeb`. n8n kiểm lại | Hermes đã có kiến thức Opalina + đọc ảnh; n8n giữ luật cứng (giá, link, câu cấm) để không phụ thuộc model |
| Model ảnh | `cx/gpt-image-2.6-flare`, dự phòng `cx/gpt-image-2.5` | So 5 model trên ảnh thật (docs/IMAGE-MODEL.md) |
| Lịch dịp | Lấy **1 thứ** từ telebot-shop: danh sách dịp (`holidays()`), sinh thành `data/occasions.json`, chèn vào workflow | Không phải sửa Worker, không thêm route Cloudflare (CLAUDE.md telebot yêu cầu chủ shop duyệt route mới). Lịch âm (Tết, Trung thu) tính đúng bằng chính code telebot |
| Kênh nhận tư liệu | Bot Telegram **riêng** | 1 bot chỉ có 1 webhook; không đụng bot đang chạy |
| Lưu tư liệu | R2 `opalina-media` (tài khoản sp.opalina) | Rẻ, bền, tách khỏi tài khoản cũ |
| Đăng lên Facebook | Upload multipart từ n8n (ảnh ẩn → `/feed attached_media`; video → `/videos`) | Không cần link R2 công khai, không cần custom domain (zone opalina.vn ở tài khoản Cloudflare cũ) |
| Lên lịch | Lịch trong n8n (5 phút/lần) thay vì `scheduled_publish_time` của Facebook | Một đường đăng duy nhất, đổi/hủy được tới phút chót, ghi log rõ |
| Logo trên ảnh | **Đã làm 22/12**: đóng PNG logo bằng code, không nhờ AI vẽ (trước đó: chưa làm, giai đoạn 3) | Anh yêu cầu không thiết kế quá mức; chữ do AI vẽ hay sai. Nếu làm sẽ chèn PNG logo bằng công cụ xác định, không bằng AI |

## 3. Kiến trúc
Xem sơ đồ trong README. Workflow `DCM19IahKqTTl0sT`, số node theo [danh sách sinh từ build](WORKFLOW-NODES.md), 6 trigger:
- `TG: nhận tin (bot Content)` — tin nhắn và nút bấm.
- `Lịch: đăng bài đến giờ (5 phút)` — đăng bài `scheduled` tới giờ, mỗi lượt 1 bài.
- `Lịch: nhắc dịp lễ (8h05)` — nhắc dịp bắt đầu trong ≤ 3 ngày (mỗi dịp 1 lần).
- `Lịch: rà kho (9h thứ Hai)` — báo cáo kho ảnh, không xóa.
- `Dash: nhận lệnh` — cổng ra lệnh và cổng soạn bài của dashboard gọi vào.
- `Chạy thử bằng tay` — giả lập tin có ảnh, chạy tới bản nháp.

Trạng thái bản nháp: `review → scheduled → posting → posted | failed`, hoặc `cancelled`. `posting` được ghi **trước** khi gọi Facebook để lượt lịch sau không đăng lại.

### Cập nhật album hỗn hợp
Một `chat_id + media_group` có một menu. Không mặc định ưu tiên video. Tách thành hai nháp đơn định dạng, duyệt riêng. Không thay đổi đường đăng Graph hoặc workflow CSKH. Xem `DATA.md` và `RUNBOOK.md` để kiểm tra khóa.

## 4. Giai đoạn
### Giai đoạn 1 — MVP (đã dựng 21/12/2026)
- [x] Kiểm credential R2 (đọc/ghi/xóa, tạo bucket `opalina-media`) và Cloudflare (token sống, không có quyền Account Read: không cần cho MVP).
- [x] Chọn model ảnh (so 5 model + bản Giáng sinh).
- [x] Data Table `content_inbox`, `content_posts`.
- [x] Workflow Content Studio: nhận tư liệu, soạn bài (Hermes + guardrails), sửa ảnh bìa (light/event/original, cache), bản nháp có nút, lên lịch, đăng ảnh/video/chữ, thêm `fb_watch_posts`, báo kết quả, nhắc dịp.
- [x] Skill Hermes `opalina-fb-content`, `opalina-event-visual` + `install.sh`.
- [x] Chạy thử bằng tay 2 lần (dây chuyền bướm ngọc trai: ảnh nhẹ; nhẫn Garnet: Giáng sinh) — xem CHANGELOG.
- [x] **Anh:** tạo bot + credential Telegram, điền `allowedUserIds`, cài skill, Publish. `notifyChatIds` là kênh báo từ 24/12.
- [x] Đăng thật: 15 lượt lên Page từ 21 đến 25/12/2026, gồm 3 lượt đăng lại theo lịch.
- [ ] Xem comment dưới bài mới có được CSKH nhận không.

### Giai đoạn 2 — ổn định (sau 1–2 tuần dùng)
- [x] Khóa 9router vào credential n8n, cho cả CSKH (24/12/2026).
- [x] Mọi tin báo của bot vào một kênh Telegram riêng (24/12/2026).
- Error workflow chung: node lỗi → Telegram. Mới đề xuất, cần lời anh.
- Báo cáo tuần: số bài, giờ đăng, reach/engagement (`/{post}/insights`), comment nhận được.
- Gợi ý chủ động: mỗi sáng nếu hôm qua không có bài thì nhắc; trong mùa dịp gợi ý 3 mẫu hợp dịp (dùng cách chấm điểm của telebot `src/autoplan.js`) và ảnh có sẵn trên opalina.vn để anh chỉ bấm duyệt.
- Dọn `content_inbox` cũ và file thừa trên R2: báo cáo `/don` đã có, bước xóa chờ duyệt (docs/DON-KHO.md).

### Giai đoạn 3 — mở rộng
- [x] Logo/khung thương hiệu chèn xác định cho mọi ảnh bìa; bìa ghép 3 kiểu × 18 dịp (22/12/2026).
- [x] Giá và nhãn ưu đãi trên bìa và bài, kênh mua hàng cấu hình được, kho mẫu, bản trước, hẹn giờ tùy ý (22/12/2026).
- [x] Dashboard content.opalina.vn, đăng lại theo lịch, đồng bộ link website sang bài Facebook, sửa tiêu đề bài website (22 đến 25/12/2026).
- Sửa tiêu đề và nội dung sản phẩm đang bán từ bot và web: **đã giao 25/12/2026**, chưa làm. [ke-hoach/sua-san-pham-dang-ban.md](ke-hoach/sua-san-pham-dang-ban.md).
- [x] Đăng sản phẩm mới lên opalina.vn từ Telegram theo khung bài chuẩn (22/12/2026). Danh mục Lắc Tay (id 21) đã nối 23/12/2026.
- Reels (video dọc 9:16, 3–90 giây) qua `/video_reels`; Instagram nếu Page nối IG.
- Đăng song song Zalo OA / kênh Telegram khuyến mãi của telebot (`promo_channel`).

## 5. Tiêu chí nghiệm thu giai đoạn 1
1. Gửi 3 ảnh + "nhẫn garnet 7 li" → ≤ 3 phút có bản nháp đúng mẫu #1523, giá đúng web, link đúng, ảnh bìa giữ nguyên nhẫn.
2. Bấm 🎨 trong 7 ngày trước Giáng sinh → ảnh bìa theo Giáng sinh, sản phẩm không đổi; bấm 🖼 → ảnh gốc ngay (không gọi model).
3. 🕗 20:00 → 20:00–20:05 bài lên Page; bot gửi link; `fb_watch_posts` có `post_id`.
4. Video ≤ 20MB → đăng video, caption đúng.
5. Tắt Hermes → vẫn có bài mẫu từ dữ liệu sản phẩm; 9router lỗi → dùng ảnh gốc, có cảnh báo.
6. Người lạ nhắn bot → bị từ chối, không tạo dữ liệu.

## 6. Rủi ro còn lại
- Bot API chỉ tải file ≤ 20MB: video dài phải nén (hoặc giai đoạn 3: tải lên R2 bằng trang upload).
- Woo Store API trả tối đa 100 sản phẩm/lượt: shop > 100 mẫu thì phải phân trang (`code/30`).
- Token Page phụ thuộc user token ~60 ngày (luồng CSKH kiểm mỗi sáng 8h).
- Model ảnh vẫn có thể đổi chi tiết nhỏ: luôn có bước người duyệt; nút 🖼 Ảnh gốc luôn sẵn.
