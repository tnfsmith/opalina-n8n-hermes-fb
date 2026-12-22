# Trạng thái

Cập nhật: 22/12/2026 11:09 (giờ VN), Claude.

## Đang giữ việc
<!-- agent | phần | giờ bắt đầu (VN). Xóa khi xong. -->
- Claude (claude.ai/code) | bìa ghép + logo, đăng sản phẩm lên website, skill; nhánh `claude/project-thread-jg6gip` (PR chờ anh duyệt). Còn: thay logo tạm bằng logo thật từ opalina.vn | 22/12 10:41

## Từng phần
| Phần | Trạng thái | Còn lại | Ai |
|---|---|---|---|
| Workflow `DCM19IahKqTTl0sT` | **Đã Publish `fb343593`**, 137 node; mã nguồn `103f317`. Đã xác minh phiên bản live và các trigger | | |
| Bot Telegram Content | Credential giữ nguyên, gắn đủ 13 node trên bản live | Kiểm thử menu sau Publish | Anh Thái |
| `allowedUserIds`, `notifyChatIds` | Đã có người dùng, chưa bật nhắc dịp; không đổi | Tùy nhu cầu | Anh Thái |
| R2 `opalina-media` | ✅ tạo 21/12, credential đọc/ghi/xóa được | Lifecycle `inbox/test/` 7 ngày | Anh Thái |
| Credential Cloudflare sp.opalina | Token sống, không thấy account (thiếu Account Read) | Không cần cho MVP; sửa nếu muốn tự động hóa bucket | Anh Thái (tùy) |
| Model ảnh | `cx/gpt-image-2.6-flare`, dự phòng `cx/gpt-image-2.5` | | |
| Skill Hermes | Live: `opalina-fb-content`, `opalina-event-visual` 1.2.0. Nhánh mới: hai skill 1.3.0 + `opalina-web-product` 1.0.0 | `bash hermes/install.sh opalina_cskh` trên máy Hermes sau khi merge | Anh Thái |
| Bìa ghép + logo (nhánh mới) | 3 kiểu × 16 dịp, bìa mới + đủ ảnh gốc, logo mọi bìa. Đã chạy trên n8n 2.50 cục bộ với Telegram/R2/model giả lập | **`data/logo.json` đang là logo TẠM**: chạy `scripts/gen-logo.mjs` với 2 logo PNG trên opalina.vn trước khi đẩy | Claude / anh Thái |
| Đăng sản phẩm lên opalina.vn (nhánh mới) | Soạn, xem trước, đăng nháp → công khai, làm tiếp khi lỗi, gắn link vào bài FB. Đã chạy với WordPress giả lập | Anh tạo mật khẩu ứng dụng WP + credential "WordPress opalina.vn" (RUNBOOK §H), rồi đẩy workflow | Anh Thái |
| Đăng Facebook | Đã thử hai đường chọn file tới tải R2 ở bản QA cách ly, không gọi Graph | Kiểm tra thật sau khi chủ shop duyệt | Anh Thái |
| Lịch dịp | 109 dịp từ telebot (12/2026 → 12/2030), workflow nhúng 2 năm | Chạy lại `gen-occasions` đầu 2028 | |

## Việc còn lại (ưu tiên)
0. Nhánh `claude/project-thread-jg6gip`: thay logo thật, anh duyệt PR, tạo credential WordPress, đẩy `workflow.json` (184 node, tên mới "… + Post Website") bằng `scripts/n8n-push.js`, cài 3 skill, Publish; thử một bìa ghép và một bài web với `dryRunPost: true` trước.
1. Trên Telegram thật: gửi một album không caption; trả lời 1–2 dòng khi được hỏi, kiểm menu và chọn Tách hai bài. Thử Viết lại, chọn giọng hoặc dịp, kiểm từng nháp trước khi bấm đăng. Nháp cũ thiếu thông tin: Reply tin nháp hoặc dùng `/sua`. Không đăng nháp chữ tạo nhầm.
2. Đối chiếu `activeVersionId` với CHANGELOG trước lần triển khai sau. Xem RUNBOOK §G.
3. Chuyển khóa 9router sang credential Header Auth (cần anh đồng ý; cùng việc 2 của repo opalina-fb-cskh).
4. Giai đoạn 2 trong PLAN.

## Cần anh Thái quyết
- (Xong) Repo `tnfsmith/opalina-n8n-hermes-fb` anh tạo 21/12; mã đã chuyển về đây. Nhánh tạm `content-studio` của opalina-fb-cskh có thể xóa.
- Giờ đăng mặc định 11:30 và 20:00 có hợp không (`postSlots`).

## Ghi chú bàn giao
- 22/12, Claude → mọi agent: bản live vẫn là `fb343593` (137 node), chưa đẩy bản mới lên n8n (phiên cloud không vào được n8n.ainextbrain.com). Không sửa workflow CSKH. Các điểm web đang tự mâu thuẫn, đã né trong bài mới: FAQ bông tai ghi đổi trả 7 ngày trong khi tab chính sách loại trừ bông tai; combo ghi "rẻ hơn 10%" nhưng giá là cộng thẳng; một FAQ ngọc trai ghi tự nhiên trong khi là nuôi cấy; chưa có danh mục Lắc Tay.
- 21/12, Claude → mọi agent: workflow CSKH `AdVljr01b4n7vC8U` **không bị sửa** trong phiên này (chỉ đọc header 9router để chép khi đẩy Content Studio). Content Studio ghi vào `fb_watch_posts` với `source = content`.
