# Dữ liệu, lưu trữ, credential

## Data Table (n8n, project Personal `Bhz8ZQLKTvHMuLek`)
| Bảng | id | Dùng bởi | Cột |
|---|---|---|---|
| `content_inbox` | `3aln5lmWCPnI10E3` | Content Studio | chat_id, msg_id (khóa, dạng `chat:message_id`), kind (photo/video/text/link/theme), r2_key, mime, bytes, text, media_group, used_by ('' = chưa dùng, `D…` = đã vào bản nháp, `dropped`), created_ms |
| `content_posts` | `QM4qP8onotrKcV9j` | Content Studio | draft_id (khóa, `DyyMMddHHmm+3 ký tự`), chat_id, status (review/scheduled/posting/posted/failed/cancelled), theme, image_mode (light/event/original/none), product_ids, product_json, caption, media_json, notes, schedule_ms, fb_post_id, permalink, error, attempts, created_ms, updated_ms |
| `fb_pages` | `q4nyA0Hw0I5zHTXI` | CSKH ghi, Content Studio đọc | page_id, name, access_token (token Page), enabled, note |
| `fb_watch_posts` | `GQO3ZP6chLCa0tMB` | Content Studio thêm bài mới; CSKH quét comment | post_id, page_id, source (`content`), note, last_activity, active |

`media_json` = `[{key, kind, mime, edits: {light: "edited/…", event_christmas: "edited/…"}}]`.

## R2 (tài khoản Cloudflare sp.opalina@gmail.com)
Bucket `opalina-media` (tạo 21/12/2026 bằng credential n8n "R2 sp.opalina@gmail.com"):
- `inbox/YYYY/MM/<chat>-<message_id>.<ext>` ảnh/video gốc từ Telegram (`inbox/test/…` khi chạy thử).
- `edited/YYYY/MM/<draft_id>-<chế độ>.jpg` ảnh bìa đã sửa.
Bucket private; n8n đọc/ghi qua S3 API. Facebook nhận file bằng upload multipart (không cần link công khai). Đề xuất lifecycle: xóa `inbox/test/` sau 7 ngày; giữ còn lại 365 ngày (đặt trong dashboard R2, anh làm).

## Credential n8n (chỉ ghi tên, không ghi khóa)
| Tên | Loại | Trạng thái 21/12 | Dùng ở |
|---|---|---|---|
| R2 sp.opalina@gmail.com | S3 | ✅ list/tạo bucket/put/get/delete đều chạy | mọi node `R2: …`, `Tư liệu: lưu R2` |
| Cloudflare sp.opalina@gmail.com | Cloudflare API | ✅ token active nhưng `/accounts` rỗng (token không có quyền Account Read). Workflow **không cần** credential này; chỉ cần nếu sau này tự động đặt lifecycle/CORS bucket | chưa dùng |
| Hermes Opalina CSKH (profile opalina_cskh) | Header Auth | ✅ | `Hermes: viết bài` |
| (khóa 9router) | header trong node | ✅ chép từ node "AI Fallback CSKH (9router)" khi đẩy | `Ảnh: gọi model (9router)`, `Ảnh: gọi model dự phòng` |
| **Telegram Opalina Content Bot** | Telegram API | ❌ **chưa có** (anh tạo bot mới) | trigger + 6 node `TG: …` |
| Facebook: token Page | trong `fb_pages` | ✅ user token có `pages_manage_posts` (kiểm 21/12) | `FB: …` |

## ID khác
- Page Opalina PEARL `585501644649938`, Graph API `v27.0`.
- Hermes `http://192.168.1.7:8642/p/opalina_cskh/v1/chat/completions`, model `opalina_cskh`.
- 9router `http://192.168.1.201:20128`.
- Danh mục sản phẩm: `https://opalina.vn/wp-json/wc/store/v1/products?per_page=100` (Woo Store API công khai: tên, giá VND, link, ảnh, mô tả ngắn).
- Lịch dịp: telebot-shop `src/campaigns.js` (`holidays()`, `THEMES`) → `data/occasions.json`.
