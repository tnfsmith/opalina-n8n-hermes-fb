# Sổ tay vận hành Content Studio

## A. Cài đặt lần đầu (anh Thái, ~20 phút)
1. **Bot Telegram riêng** (không dùng AIElsa_bot: bot chỉ có một webhook, gắn trigger n8n vào bot đang dùng nơi khác sẽ cướp tin của nơi đó).
   - Telegram → @BotFather → `/newbot` → tên "Opalina Content", username ví dụ `OpalinaContentBot`.
   - n8n → Credentials → New → Telegram API → dán token → tên **Telegram Opalina Content Bot**.
   - Mở workflow `DCM19IahKqTTl0sT`, mở từng node có biểu tượng Telegram (trigger `TG: nhận tin (bot Content)`, `TG: tải file`, `TG: đáp nút`, `TG: trả lời`, `TG: trả lời + nút Soạn bài`, `TG: gửi ảnh xem trước`, `TG: gửi bài + nút duyệt`, `TG: báo đăng lỗi`) và chọn credential này. (Hoặc nhờ agent gắn hàng loạt bằng REST.)
2. **Người được dùng bot:** nhắn `/start` cho bot sau khi Publish → bot trả lời "ID Telegram của bạn: 123…". Thêm ID vào `allowedUserIds` trong node **Cấu hình**; thêm chat ID của anh vào `notifyChatIds` để nhận nhắc dịp lễ mỗi sáng.
3. **Skill Hermes:** trên máy Hermes (192.168.1.7): `git clone` repo này, `bash hermes/install.sh opalina_cskh`, khởi động lại Hermes. Skill nằm ở `~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-fb-content/`, `.../opalina/opalina-event-visual/` và `.../opalina/opalina-web-product/` (mỗi thư mục có `SKILL.md` + `references/`). Không cài cũng chạy được (lời nhắc n8n đã đủ luật), cài thì bài đều giọng hơn.
4. **Publish** workflow. Kiểm: nhắn `/start` → bot trả lời hướng dẫn.
5. (Nên) R2 dashboard → bucket `opalina-media` → Lifecycle: xóa `inbox/test/` sau 7 ngày.

## B. Dùng hằng ngày
1. Gửi một album cho một mẫu: tối đa 10 ảnh và 1 video; mỗi file ≤ 20 MB. Để mô tả chung trong caption album. Gửi cùng một lượt, không tách tin nếu muốn một menu. Dùng `/dip` trước nếu cần.
2. Bot chờ 4 giây sau khi lưu từng file và đọc lại trạng thái cả bộ. Thiếu mô tả: giữ bộ và hỏi 1–2 dòng, chưa hiện nút soạn. Trả lời tin “Bộ #…” bằng tên mẫu, đặc điểm, khách muốn hướng tới, dịp hoặc link sản phẩm. Ví dụ: “Lắc tay bạc S925 xi bạch kim, xà cừ đen và ngọc biển 8 li. Quà Noel cho người thích sơ mi trắng, ghép 2 ảnh.” Nếu chờ nhiều bộ, dùng `/mota 23 Mô tả…` (23 là số bộ hiển thị). Album ảnh hoặc clip đơn đủ mô tả có **Soạn bài**. Nếu có cả hai, bot hỏi một lần:
   - **Chỉ bài ảnh**: giữ ảnh đúng thứ tự Telegram, bìa theo chế độ chọn; không đăng clip.
   - **Chỉ video**: giữ clip, không gắn ảnh; không hiện nút chỉnh ảnh.
   - **Tách hai bài · duyệt riêng**: một nháp album, một nháp video (ID thêm `V`), hai caption khác nhau. Không có lựa chọn đăng chung hai định dạng trong một bài. Chọn một định dạng cũng đóng bộ tư liệu, phần không chọn không lẫn vào bài sau.
3. Đối chiếu số lượng trước khi bấm. Mỗi nháp duyệt, hẹn giờ hoặc hủy riêng. Không bấm **Đăng ngay** trên nháp video nếu chỉ muốn đăng ảnh. Hai bài cùng giờ sẽ lần lượt đi theo các lượt lịch, không cùng một lượt.
   - **Đăng ngay** · **11:30** · **20:00** (giờ VN gần nhất còn tới).
   - Bài ảnh: **Ảnh gốc** · **Ảnh nhấn** · **Ảnh dịp lễ** · **🧩 Bìa ghép** · **📰 Ghép tạp chí** · **🎉 Ghép lễ hội** (cần ít nhất 2 ảnh). Ảnh dịp lễ và bìa ghép là **ảnh bìa mới thêm vào đầu**, mọi ảnh gốc vẫn đăng sau đó; bản nháp ghi "Sẽ đăng N ảnh: 1 bìa mới + M ảnh gốc". Bìa nào cũng có logo; nếu thấy "ẢNH BÌA CHƯA CÓ LOGO" thì bấm lại hoặc chọn Ảnh gốc. Kiểm màu, số hạt, khóa dây, người đeo; nếu lệch chọn gốc.
   - **Viết lại** / đổi ảnh chỉ dành cho `review`. Không mở lại bài đã đăng. Nháp cũ lẫn ảnh và video: hủy rồi gửi lại album.
4. Đăng xong bot gửi link bài. Comment dưới bài được luồng CSKH trả lời (bài tự vào `fb_watch_posts`).
- Theo dịp: gửi `/dip christmas` (mã: tet, valentine, women83, reunify, mother, national, midautumn, women2010, teacher, culture, double, blackfriday, christmas, newyear) **trước** khi gửi ảnh. `/dip tat` để bỏ. `/dip` không mã = dịp gần nhất.
- `/bo` bỏ tư liệu trống của chat; nút Bỏ tư liệu gắn với bộ chọn. Ghi chú gửi trước chỉ ghép với bộ kế tiếp trong 30 phút. Ghi chú gửi sau dùng số bộ; nếu đang chờ nhiều bộ, trả lời đúng tin hoặc dùng `/mota`. Không cần gửi lại tư liệu.
- **Viết lại** mở menu: Tự chọn theo mẫu, Tạp chí, Gợi ý phối đồ, Quà tặng, Bán hàng, Đời thường (bỏ lễ), Chọn dịp cho bài và bìa. **Theo lịch 7 ngày** chỉ chọn dịp lớn; không có thì dùng bài thường. Không tự áp lễ cho mọi mẫu. Có thể yêu cầu trong mô tả như “quà Noel”, “không ghép”, “giữ nguyên ảnh gốc”.
- Thay toàn bộ mô tả: Reply **tin bản nháp của bot** hoặc gửi `/sua <ID nháp> <mô tả mới>`. Áp dụng ngay cho nháp `review` đó, không sửa bài khác. Nếu thiếu thông tin, bot yêu cầu bổ sung. Nháp cũ chưa có mô tả phải bổ sung trước khi đăng. Nếu viết lại lỗi, giữ bản cũ. Không có mẫu catalog hợp lệ thì không thêm giá hoặc link sản phẩm.
- Nếu có hai góc bổ trợ nhau, Hermes có thể đề xuất bìa ghép. Bìa ghép dùng tối đa 5 ảnh đầu, ảnh đầu làm chính, theo dịp đang chọn (không có dịp thì "Dấu Ấn Tinh Tế"). Không thay ảnh nếu bài chỉ có clip. Lời nhắn có chữ "ghép", "collage", "bìa ghép" cũng bật bìa ghép.

## C. Chạy thử (không đăng)
n8n → workflow → nút Execute → chọn **From Chạy thử bằng tay**. Giả lập tin có ảnh `testImageUrls` + `testNote` (+ `testTheme`), chạy tới bản nháp, lưu `content_posts` với `chat_id = test`. Hai node Telegram gửi sẽ báo lỗi vì chat "test" không có thật: bình thường. Xem kết quả ở node `Xem trước: chuẩn bị`.
Thử đăng không lên Facebook: đặt `dryRunPost: true` trong Cấu hình.

## D. Sự cố
| Hiện tượng | Kiểm | Xử lý |
|---|---|---|
| Bot im lặng | Executions có lượt mới không? Workflow đã Publish? Credential Telegram đúng bot? | Nếu không có lượt: `https://api.telegram.org/bot<TOKEN>/getWebhookInfo` (anh tự gõ, không dán token vào chat); Publish lại |
| "Bot này chỉ dành cho quản trị" | ID chưa có trong `allowedUserIds` | Thêm ID |
| "Không tải được file" | File > 20MB (giới hạn Bot API) | Nén video hoặc gửi ảnh |
| Bài không có giá/link, cảnh báo "Chưa nhận ra mẫu" | Mẫu chưa có trên opalina.vn, hoặc mô tả quá chung | Trả lời tin nháp bằng mô tả kèm đúng link sản phẩm opalina.vn |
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

## H. Đăng sản phẩm lên website
**Cài một lần (anh Thái, ~5 phút):**
1. opalina.vn/wp-admin → Người dùng → Hồ sơ (tài khoản có quyền Quản lý cửa hàng) → **Mật khẩu ứng dụng** → tên "n8n Content Studio" → Thêm. Chép mật khẩu (chỉ hiện một lần), không dán vào chat hay repo.
2. n8n → Credentials → New → **WordPress API** → URL `https://opalina.vn`, Username = tên đăng nhập WP, Password = mật khẩu ứng dụng → tên **WordPress opalina.vn** → Save.
3. Đẩy workflow bằng `scripts/n8n-push.js` (`csPush('DCM19IahKqTTl0sT')`). Kết quả có dòng `website: Đã nối WordPress…`: script đã gắn credential vào 6 node `WP: …` và bật `webReady: true`. Nếu ghi `CHƯA nối`, các node `WP: …` bị tắt để vẫn Publish được; bot vẫn soạn và xem trước bài web nhưng chưa đăng. Script giữ nguyên `dryRunPost`, `allowedUserIds`, `notifyChatIds` đang chạy.
4. Thử lần đầu: giữ `dryRunPost: false`, bấm **📥 Lưu nháp WP** với một mẫu, mở link wp-admin trong tin trả lời để xem. Khách chưa thấy bản nháp. Ổn thì bấm ✅ Đăng lên web, không thì xóa nháp trong wp-admin. `dryRunPost: true` chỉ giả lập, **không ghi gì lên WordPress**, và đánh dấu bài web thử là đã đăng, nên muốn đăng thật mẫu đó phải soạn từ bản nháp mới.

**Dùng:**
- Bản nháp Facebook có mẫu chưa có trên web → bot gửi thêm tin "🌐 Soạn bài website". Hoặc gửi `/web <ID nháp> <loại, đá thiên nhiên hay nhân tạo, mấy li, bạc S925 xi gì, giá gốc, giá bán>`.
- Thiếu dữ kiện thì bot hỏi; trả lời ngay tin "BÀI WEB …W" bằng một dòng. Giá viết kiểu 890k, 1tr250, 3tr6, 1.178.000 đều hiểu.
- Bot gửi tệp HTML đọc trọn bài + tin tóm tắt (tên, SKU, giá, phân loại, SEO, lỗi, nhắc). Có ⛔ thì nút đăng bị khóa tới khi sửa.
- ✅ Đăng lên web: ảnh gốc (không dùng bìa trang trí) lên thư viện → sản phẩm nháp → phân loại → công khai. 📥 Lưu nháp WP dừng ở nháp. ♻️ Viết lại soạn lại. ❌ Bỏ bài web.
- Đăng xong: bài Facebook cùng mẫu còn chờ duyệt được gắn "Giá …" và "Xem mẫu: <link>". Bài đã lên lịch hoặc đã đăng thì không đụng.

**Sự cố:**
| Tin báo | Xử lý |
|---|---|
| WordPress từ chối … | Mật khẩu ứng dụng sai/hết, tài khoản thiếu quyền, hoặc plugin bảo mật chặn REST API. Sửa credential rồi bấm lại |
| SKU … đã có trên web | Mẫu đã có: bấm Bỏ bài web. Mẫu khác: trả lời tin bản nháp kèm mã mới, ví dụ `OPL-RG-GAR-7-V2` |
| Tạo phân loại chưa đủ / Tải ảnh lên web lỗi | Sản phẩm đang là nháp, khách chưa thấy. Bấm Đăng lên web lại: bot tìm đúng nháp của mình (meta `_opalina_studio`) và làm tiếp, không tạo trùng |
| web chưa có danh mục Lắc Tay | Tạo danh mục trong WooCommerce trước, báo người giữ repo thêm id vào `data/web-standard.json` |
| khung bài trên web đã đổi | Cập nhật `data/web-standard.json`, chạy build + `scripts/gen-web-skill.mjs`, cài lại skill |
