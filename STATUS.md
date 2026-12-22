# Trạng thái

Cập nhật: 22/12/2026 13:30 (giờ VN), Claude.

## Đang giữ việc
<!-- agent | phần | giờ bắt đầu (VN). Xóa khi xong. -->

## Từng phần
| Phần | Trạng thái | Còn lại | Ai |
|---|---|---|---|
| Workflow `DCM19IahKqTTl0sT` | ✅ Live **`df0ac954`** (222 node, `webReady: true`, `dryRunPost: false`), Publish 13:25 22/12 theo lời anh Thái. Bản trước: `9fc0d65b` | Anh dùng thử trên Telegram | Anh Thái |
| Bot Telegram Content | Credential giữ nguyên, gắn đủ 25 node trên bản live | | |
| `allowedUserIds`, `notifyChatIds` | Đã có người dùng, chưa bật nhắc dịp; không đổi | Tùy nhu cầu | Anh Thái |
| R2 `opalina-media` | ✅ tạo 21/12, credential đọc/ghi/xóa được | Lifecycle `inbox/test/` 7 ngày | Anh Thái |
| Credential Cloudflare sp.opalina | Token sống, không thấy account (thiếu Account Read) | Không cần cho MVP; sửa nếu muốn tự động hóa bucket | Anh Thái (tùy) |
| Model ảnh | `cx/gpt-image-2.6-flare`, dự phòng `cx/gpt-image-2.5` | | |
| Model viết bài | `cx/gpt-6.3-astra` gọi thẳng 9router, lỗi thì Hermes (docs/CONTENT-MODEL.md) | Tài khoản Antigravity (`ag/*`) trong 9router báo thiếu projectId, đăng nhập lại nếu muốn dùng | Anh Thái (tùy) |
| Skill Hermes | Live trên máy Hermes: hai skill 1.2.0. Repo: `opalina-fb-content` 2.0.0, `opalina-event-visual` 1.4.0, `opalina-web-product` 1.1.0. Chưa cài bản mới thì bot vẫn chạy đúng vì đề bài gửi kèm đủ luật | `git pull && bash hermes/install.sh opalina_cskh` trên máy Hermes | Anh Thái |
| Bìa ghép, logo, dải ưu đãi | ✅ Live. 3 kiểu × 18 dịp, bìa mới + đủ ảnh gốc, logo và dải giá vẽ bằng code, không đè sản phẩm | | |
| Giá, kênh mua hàng, kho mẫu, hẹn giờ | ✅ Live (RUNBOOK §B2–B4) | | |
| Đăng sản phẩm lên opalina.vn | ✅ Live, credential "WordPress opalina.vn" đã gắn. Chưa đăng thử sản phẩm thật nào | Thử một mẫu bằng 📥 Lưu nháp WP. Lắc tay chưa đăng được vì web chưa có danh mục Lắc Tay | Anh Thái |
| Đăng Facebook | Đã thử hai đường chọn file tới tải R2 ở bản QA cách ly, không gọi Graph | Kiểm tra thật sau khi chủ shop duyệt | Anh Thái |
| Lịch dịp | 109 dịp từ telebot (12/2026 → 12/2030), workflow nhúng 2 năm | Chạy lại `gen-occasions` đầu 2028 | |

## Việc còn lại (ưu tiên)
0. Cài 3 skill mới trên máy Hermes; tạo danh mục Lắc Tay trên web nếu muốn đăng lắc tay (báo id để thêm vào `data/web-standard.json`).
1. Trên Telegram thật: gửi một album không caption; trả lời 1–2 dòng khi được hỏi, kiểm menu và chọn Tách hai bài. Thử Viết lại, chọn giọng hoặc dịp, kiểm từng nháp trước khi bấm đăng. Nháp cũ thiếu thông tin: Reply tin nháp hoặc dùng `/sua`. Không đăng nháp chữ tạo nhầm.
2. Đối chiếu `activeVersionId` với CHANGELOG trước lần triển khai sau. Xem RUNBOOK §G.
3. Chuyển khóa 9router sang credential Header Auth (cần anh đồng ý; cùng việc 2 của repo opalina-fb-cskh).
4. Giai đoạn 2 trong PLAN.

## Cần anh Thái quyết
- (Xong) Repo `tnfsmith/opalina-n8n-hermes-fb` anh tạo 21/12; mã đã chuyển về đây. Nhánh tạm `content-studio` của opalina-fb-cskh có thể xóa.
- Giờ đăng mặc định 11:30 và 20:00 có hợp không (`postSlots`).

## Ghi chú bàn giao
- 22/12 13:30, Claude → mọi agent: bản live là `df0ac954`. Bảng `content_posts` có thêm cột `meta_json` (thân bài, ưu đãi, bản trước, kho); đọc DATA.md trước khi sửa caption. Không sửa workflow CSKH. Workflow tạm so model `EX3xnNtK1ksEWNZJ` đã xóa khóa và cho vào lưu trữ, xóa hẳn lúc nào cũng được. Các điểm web đang tự mâu thuẫn, đã né trong bài mới: FAQ bông tai ghi đổi trả 7 ngày trong khi tab chính sách loại trừ bông tai; combo ghi "rẻ hơn 10%" nhưng giá là cộng thẳng; một FAQ ngọc trai ghi tự nhiên trong khi là nuôi cấy; chưa có danh mục Lắc Tay.
- 21/12, Claude → mọi agent: workflow CSKH `AdVljr01b4n7vC8U` **không bị sửa** trong phiên này (chỉ đọc header 9router để chép khi đẩy Content Studio). Content Studio ghi vào `fb_watch_posts` với `source = content`.
