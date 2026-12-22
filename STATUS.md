# Trạng thái

Cập nhật: 22/12/2026 09:03 (giờ VN), Hermes.

## Đang giữ việc
<!-- agent | phần | giờ bắt đầu (VN). Xóa khi xong. -->
- Claude (claude.ai/code) | bìa ghép + logo, đăng sản phẩm lên website, skill; nhánh `claude/project-thread-jg6gip` | 22/12 10:41

## Từng phần
| Phần | Trạng thái | Còn lại | Ai |
|---|---|---|---|
| Workflow `DCM19IahKqTTl0sT` | **Đã Publish `fb343593`**, 137 node; mã nguồn `103f317`. Đã xác minh phiên bản live và các trigger | | |
| Bot Telegram Content | Credential giữ nguyên, gắn đủ 13 node trên bản live | Kiểm thử menu sau Publish | Anh Thái |
| `allowedUserIds`, `notifyChatIds` | Đã có người dùng, chưa bật nhắc dịp; không đổi | Tùy nhu cầu | Anh Thái |
| R2 `opalina-media` | ✅ tạo 21/12, credential đọc/ghi/xóa được | Lifecycle `inbox/test/` 7 ngày | Anh Thái |
| Credential Cloudflare sp.opalina | Token sống, không thấy account (thiếu Account Read) | Không cần cho MVP; sửa nếu muốn tự động hóa bucket | Anh Thái (tùy) |
| Model ảnh | `cx/gpt-image-2.6-flare`, dự phòng `cx/gpt-image-2.5` | | |
| Skill Hermes | `opalina-fb-content` và `opalina-event-visual` 1.2.0 đồng bộ, enabled ở `opalina_cskh` | | |
| Đăng Facebook | Đã thử hai đường chọn file tới tải R2 ở bản QA cách ly, không gọi Graph | Kiểm tra thật sau khi chủ shop duyệt | Anh Thái |
| Lịch dịp | 109 dịp từ telebot (12/2026 → 12/2030), workflow nhúng 2 năm | Chạy lại `gen-occasions` đầu 2028 | |

## Việc còn lại (ưu tiên)
1. Trên Telegram thật: gửi một album không caption; trả lời 1–2 dòng khi được hỏi, kiểm menu và chọn Tách hai bài. Thử Viết lại, chọn giọng hoặc dịp, kiểm từng nháp trước khi bấm đăng. Nháp cũ thiếu thông tin: Reply tin nháp hoặc dùng `/sua`. Không đăng nháp chữ tạo nhầm.
2. Đối chiếu `activeVersionId` với CHANGELOG trước lần triển khai sau. Xem RUNBOOK §G.
3. Chuyển khóa 9router sang credential Header Auth (cần anh đồng ý; cùng việc 2 của repo opalina-fb-cskh).
4. Giai đoạn 2 trong PLAN.

## Cần anh Thái quyết
- (Xong) Repo `tnfsmith/opalina-n8n-hermes-fb` anh tạo 21/12; mã đã chuyển về đây. Nhánh tạm `content-studio` của opalina-fb-cskh có thể xóa.
- Giờ đăng mặc định 11:30 và 20:00 có hợp không (`postSlots`).

## Ghi chú bàn giao
- 21/12, Claude → mọi agent: workflow CSKH `AdVljr01b4n7vC8U` **không bị sửa** trong phiên này (chỉ đọc header 9router để chép khi đẩy Content Studio). Content Studio ghi vào `fb_watch_posts` với `source = content`.
