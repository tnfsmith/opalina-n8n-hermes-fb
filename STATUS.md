# Trạng thái

Cập nhật: 21/12/2026 ~17:45 (giờ VN), Claude (claude.ai, phiên Content Studio).

## Đang giữ việc
<!-- agent | phần | giờ bắt đầu (VN). Xóa khi xong. -->

## Từng phần
| Phần | Trạng thái | Còn lại | Ai |
|---|---|---|---|
| Workflow `DCM19IahKqTTl0sT` | Đã tạo, **chưa Publish** (trigger Telegram chưa có credential). versionId `727b7f50`. Chạy thử: soạn bài → sửa ảnh → bản nháp (exec 931911) và lịch đăng ở chế độ `dryRunPost` (exec 931920) đều qua | Publish sau khi có bot | Anh Thái |
| Bot Telegram Content | **Chưa có** | Tạo bot @BotFather, credential "Telegram Opalina Content Bot", gắn vào 8 node Telegram (RUNBOOK A1) | Anh Thái |
| `allowedUserIds`, `notifyChatIds` | Rỗng (bot từ chối mọi người, không nhắc dịp) | Điền ID sau khi nhắn /start | Anh Thái |
| R2 `opalina-media` | ✅ tạo 21/12, credential đọc/ghi/xóa được | Lifecycle `inbox/test/` 7 ngày | Anh Thái |
| Credential Cloudflare sp.opalina | Token sống, không thấy account (thiếu Account Read) | Không cần cho MVP; sửa nếu muốn tự động hóa bucket | Anh Thái (tùy) |
| Model ảnh | `cx/gpt-image-2.6-flare`, dự phòng `cx/gpt-image-2.5` | | |
| Skill Hermes | Viết xong trong repo | Cài lên máy Hermes (`hermes/install.sh`) | Anh Thái |
| Đăng Facebook | Upload ảnh ẩn đã thử thật (ảnh tạm, xóa ngay); quyền `pages_manage_posts` có | Thử 1 bài `dryRunPost: true` rồi 1 bài thật qua bot; video chưa thử thật | Anh Thái + agent |
| Lịch dịp | 109 dịp từ telebot (12/2026 → 12/2030), workflow nhúng 2 năm | Chạy lại `gen-occasions` đầu 2028 | |

## Việc còn lại (ưu tiên)
1. Anh: bot + credential Telegram, ID, Publish (RUNBOOK A).
2. Thử thật theo tiêu chí nghiệm thu PLAN §5 (ghi exec id vào CHANGELOG).
3. Chuyển khóa 9router sang credential Header Auth (cần anh đồng ý; cùng việc 2 của repo opalina-fb-cskh).
4. Giai đoạn 2 trong PLAN.

## Cần anh Thái quyết
- Repo `tnfsmith/opalina-n8n-hermes-fb` chưa tồn tại / phiên này không có quyền tạo repo. Tạm đẩy lên nhánh `content-studio` của `tnfsmith/opalina-fb-cskh` (thư mục `content-studio/`). Anh tạo repo trống `opalina-n8n-hermes-fb` và cấp quyền thì agent chuyển sang.
- Giờ đăng mặc định 11:30 và 20:00 có hợp không (`postSlots`).

## Ghi chú bàn giao
- 21/12, Claude → mọi agent: workflow CSKH `AdVljr01b4n7vC8U` **không bị sửa** trong phiên này (chỉ đọc header 9router để chép khi đẩy Content Studio). Content Studio ghi vào `fb_watch_posts` với `source = content`.
