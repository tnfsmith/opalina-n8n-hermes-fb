# Sổ tay vận hành Content Studio

## A. Cài đặt lần đầu (anh Thái, ~20 phút)
1. **Bot Telegram riêng** (không dùng AIElsa_bot: bot chỉ có một webhook, gắn trigger n8n vào bot đang dùng nơi khác sẽ cướp tin của nơi đó).
   - Telegram → @BotFather → `/newbot` → tên "Opalina Content", username ví dụ `OpalinaContentBot`.
   - n8n → Credentials → New → Telegram API → dán token → tên **Telegram Opalina Content Bot**.
   - Mở workflow `DCM19IahKqTTl0sT`, mở từng node có biểu tượng Telegram (trigger `TG: nhận tin (bot Content)`, `TG: tải file`, `TG: đáp nút`, `TG: trả lời`, `TG: trả lời + nút Soạn bài`, `TG: gửi ảnh xem trước`, `TG: gửi bài + nút duyệt`, `TG: báo đăng lỗi`) và chọn credential này. (Hoặc nhờ agent gắn hàng loạt bằng REST.)
2. **Người được dùng bot:** nhắn `/start` cho bot sau khi Publish → bot trả lời "ID Telegram của bạn: 123…". Thêm ID vào `allowedUserIds` trong node **Cấu hình**; thêm chat ID của anh vào `notifyChatIds` để nhận nhắc dịp lễ mỗi sáng.
3. **Skill Hermes:** trên máy Hermes (192.168.1.7): `git clone` repo này, `bash hermes/install.sh opalina_cskh`, khởi động lại Hermes. Skill nằm ở `~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-fb-content/` và `.../opalina/opalina-event-visual/` (mỗi thư mục có `SKILL.md` + `references/`). Không cài cũng chạy được (lời nhắc n8n đã đủ luật), cài thì bài đều giọng hơn.
4. **Publish** workflow. Kiểm: nhắn `/start` → bot trả lời hướng dẫn.
5. (Nên) R2 dashboard → bucket `opalina-media` → Lifecycle: xóa `inbox/test/` sau 7 ngày.

## B. Dùng hằng ngày
1. Gửi cho bot: 1–10 ảnh (gửi một album) hoặc 1 video ≤ 20MB, kèm caption: tên mẫu / link opalina.vn / ý muốn nói ("quà 20/10 cho mẹ, nhấn mạnh đá thiên nhiên").
2. Bot báo "Đã nhận". Gửi thêm được. Bấm **✍️ Soạn bài**.
3. ~1–2 phút sau có ảnh bìa xem trước + bài viết + nút:
   - **✅ Đăng ngay** · **🕚 11:30** · **🕗 20:00** (giờ VN gần nhất còn tới).
   - **🖼 Ảnh gốc** · **✨ Ảnh nhẹ** · **🎨 Ảnh dịp lễ** (dịp trong 7 ngày tới theo lịch telebot).
   - **♻️ Viết lại** (giữ ảnh, viết bản khác) · **❌ Hủy**.
4. Đăng xong bot gửi link bài. Comment dưới bài được luồng CSKH trả lời (bài tự vào `fb_watch_posts`).
- Theo dịp: gửi `/dip christmas` (mã: tet, valentine, women83, reunify, mother, national, midautumn, women2010, teacher, culture, double, blackfriday, christmas, newyear) **trước** khi gửi ảnh. `/dip tat` để bỏ. `/dip` không mã = dịp gần nhất.
- `/bo` bỏ mọi tư liệu chưa soạn. `/help` xem hướng dẫn.
- Muốn sửa chữ trước khi đăng: chép bài, sửa, gửi lại như ghi chú rồi bấm ♻️ Viết lại; hoặc đăng rồi sửa trên Facebook.

## C. Chạy thử (không đăng)
n8n → workflow → nút Execute → chọn **From Chạy thử bằng tay**. Giả lập tin có ảnh `testImageUrls` + `testNote` (+ `testTheme`), chạy tới bản nháp, lưu `content_posts` với `chat_id = test`. Hai node Telegram gửi sẽ báo lỗi vì chat "test" không có thật: bình thường. Xem kết quả ở node `Xem trước: chuẩn bị`.
Thử đăng không lên Facebook: đặt `dryRunPost: true` trong Cấu hình.

## D. Sự cố
| Hiện tượng | Kiểm | Xử lý |
|---|---|---|
| Bot im lặng | Executions có lượt mới không? Workflow đã Publish? Credential Telegram đúng bot? | Nếu không có lượt: `https://api.telegram.org/bot<TOKEN>/getWebhookInfo` (anh tự gõ, không dán token vào chat); Publish lại |
| "Bot này chỉ dành cho quản trị" | ID chưa có trong `allowedUserIds` | Thêm ID |
| "Không tải được file" | File > 20MB (giới hạn Bot API) | Nén video hoặc gửi ảnh |
| Bài không có giá/link, cảnh báo "Chưa nhận ra mẫu" | Mẫu chưa có trên opalina.vn, hoặc mô tả quá chung | Gửi link opalina.vn của mẫu rồi ♻️ Viết lại |
| "Hermes không trả bài, dùng bài mẫu" | Hermes 192.168.1.7 sống? Execution node `Hermes: viết bài` | Bài mẫu vẫn đăng được; sửa Hermes rồi ♻️ |
| "Không sửa được ảnh" | Node `Ảnh: gọi model…` lỗi quota/429 | Bản nháp dùng ảnh gốc; thử ✨ sau; đổi `imageModel`/`imageFallback` trong Cấu hình |
| "Đăng … lỗi" | `error` trong `content_posts`; token Page (`fb_pages`), quyền `pages_manage_posts` | **Mở Page xem bài đã lên chưa** rồi mới 🔁 Thử lại (tránh trùng). Token hỏng: chạy "Danh sách Page: làm mới" ở workflow CSKH |
| Bài kẹt `posting` | Lượt đăng bị ngắt giữa chừng | Xem Page; chưa có bài thì sửa status thành `failed` trong `content_posts` rồi 🔁 |
| Lịch không đăng | Workflow phải đang Publish (trigger 5 phút chỉ chạy khi active) | Publish |

## E. Cập nhật lịch dịp (mỗi năm hoặc khi telebot đổi)
```bash
node scripts/gen-occasions.mjs ../telebot-shop > data/occasions.json
node n8n/content-studio/build.mjs && node scripts/gen-node-doc.mjs
# đẩy lên n8n bằng scripts/n8n-push.js, commit
```
build.mjs chỉ chèn 2 năm tới vào workflow. Đầu mỗi năm chạy lại.

## F. Đổi model ảnh / giọng bài
- Model: `imageModel`, `imageFallback`, `imageQuality` trong `code/00-cau-hinh.js`. Thử model mới như `docs/IMAGE-MODEL.md`.
- Bối cảnh trang trí: `data/theme-kit.json` (chỉ mô tả bối cảnh quanh sản phẩm).
- Giọng/luật bài: `hermes/skills/opalina-fb-content/` + lời nhắc trong `code/30-soan-chuan-bi.js` + guardrails `code/32-kiem-bai.js`.
