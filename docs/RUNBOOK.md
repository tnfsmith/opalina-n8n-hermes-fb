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
1. Gửi một album cho một mẫu: tối đa 10 ảnh và 1 video; mỗi file ≤ 20 MB. Để mô tả chung trong caption album. Gửi cùng một lượt, không tách tin nếu muốn một menu. Dùng `/dip` trước nếu cần.
2. Bot chờ 4 giây sau khi lưu từng file và đọc lại trạng thái cả bộ. Album ảnh hoặc clip đơn có **Soạn bài**. Nếu có cả hai, bot hỏi một lần:
   - **Chỉ bài ảnh**: giữ ảnh đúng thứ tự Telegram, bìa theo chế độ chọn; không đăng clip.
   - **Chỉ video**: giữ clip, không gắn ảnh; không hiện nút chỉnh ảnh.
   - **Tách hai bài · duyệt riêng**: một nháp album, một nháp video (ID thêm `V`), hai caption khác nhau. Không có lựa chọn đăng chung hai định dạng trong một bài. Chọn một định dạng cũng đóng bộ tư liệu, phần không chọn không lẫn vào bài sau.
3. Đối chiếu số lượng trước khi bấm. Mỗi nháp duyệt, hẹn giờ hoặc hủy riêng. Không bấm **Đăng ngay** trên nháp video nếu chỉ muốn đăng ảnh. Hai bài cùng giờ sẽ lần lượt đi theo các lượt lịch, không cùng một lượt.
   - **Đăng ngay** · **11:30** · **20:00** (giờ VN gần nhất còn tới).
   - Bài ảnh: **Ảnh gốc** · **Ảnh nhấn** · **Ảnh dịp lễ**. Kiểm màu, số hạt, khóa dây, người đeo; nếu lệch chọn gốc. Chỉ bìa được chỉnh.
   - **Viết lại** / đổi ảnh chỉ dành cho `review`. Không mở lại bài đã đăng. Nháp cũ lẫn ảnh và video: hủy rồi gửi lại album.
4. Đăng xong bot gửi link bài. Comment dưới bài được luồng CSKH trả lời (bài tự vào `fb_watch_posts`).
- Theo dịp: gửi `/dip christmas` (mã: tet, valentine, women83, reunify, mother, national, midautumn, women2010, teacher, culture, double, blackfriday, christmas, newyear) **trước** khi gửi ảnh. `/dip tat` để bỏ. `/dip` không mã = dịp gần nhất.
- `/bo` bỏ tư liệu trống của cả chat; nút Bỏ tư liệu của album gắn với bộ đang chọn. Ghi chú chữ và `/dip` chưa dùng được dùng chung trong chat, nên soạn xong một mẫu rồi mới gửi ghi chú cho mẫu khác. `/help` xem hướng dẫn.
- Viết lại chỉ dùng ghi chú đã lưu trong nháp. Muốn thay dữ kiện, hủy rồi gửi lại đủ bộ. Không có mẫu catalog hợp lệ thì không thêm giá hoặc link sản phẩm, kể cả khi caption có giá viết tắt.

## C. Chạy thử (không đăng)
n8n → workflow → nút Execute → chọn **From Chạy thử bằng tay**. Giả lập tin có ảnh `testImageUrls` + `testNote` (+ `testTheme`), chạy tới bản nháp, lưu `content_posts` với `chat_id = test`. Hai node Telegram gửi sẽ báo lỗi vì chat "test" không có thật: bình thường. Xem kết quả ở node `Xem trước: chuẩn bị`.
Thử đăng không lên Facebook: đặt `dryRunPost: true` trong Cấu hình.

## D. Sự cố
| Hiện tượng | Kiểm | Xử lý |
|---|---|---|
| Bot im lặng | Executions có lượt mới không? Workflow đã Publish? Credential Telegram đúng bot? | Nếu không có lượt: `https://api.telegram.org/bot<TOKEN>/getWebhookInfo` (anh tự gõ, không dán token vào chat); Publish lại |
| "Bot này chỉ dành cho quản trị" | ID chưa có trong `allowedUserIds` | Thêm ID |
| "Không tải được file" | File > 20MB (giới hạn Bot API) | Nén video hoặc gửi ảnh |
| Bài không có giá/link, cảnh báo "Chưa nhận ra mẫu" | Mẫu chưa có trên opalina.vn, hoặc mô tả quá chung | Hủy và gửi lại kèm đúng link opalina.vn của mẫu |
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

## G. Kiểm thử và xử lý album
- `node n8n/content-studio/build.mjs && node scripts/gen-node-doc.mjs && node --test scripts/test-studio.mjs`. Kiểm tra case 2 ảnh + 1 clip, callback cũ, ảnh thiếu, giá/link và trạng thái đã đóng. Không gọi Facebook trong test.
- Không dùng `$getWorkflowStaticData` làm khóa album. `content_inbox` giữ chỗ trước khi tải. Kiểm `chat_id`, `media_group`, `msg_id`, `used_by`. Video chậm: đợi hết `uploading`; bấm khi chưa đủ thì gửi lại đúng album. Nếu lỗi tải, `/bo` rồi gửi lại. Không gộp hai album khác ID.
- Nếu `busy:D…` treo: kiểm tra execution đã dừng và `content_posts` theo cả `D…` và `D…V`. Nếu đã có nháp thì không chạy lại. Nếu không có nháp và không còn execution, quản trị mới trả dòng neo về `menu` và dùng nút cũ. Tương tự với `uploading` bị ngắt: xác minh rồi đánh `dropped` cho cả bộ lỗi trước khi gửi lại.
- Cập nhật workflow đã Publish bằng Public API: `PUT /api/v1/workflows/DCM19IahKqTTl0sT?publishIfActive=false` để lưu **draft**. Không bỏ tham số: server tự republish theo mặc định. Đọc lại `versionId`, `activeVersionId`, kiểm cấu hình đang chạy, credential, lịch, webhook và `dryRunPost`. Chỉ Publish theo AGENTS.md.
