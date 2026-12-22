# Dashboard content.opalina.vn

Giai đoạn 1: **chỉ xem**. Anh Thái duyệt ngày 22/12/2026 theo phương án thêm mật khẩu riêng sau Google. Plan đủ năm giai đoạn: https://claude.ai/artifact/8DppwqaMfTnt6cssHFG18G

## Chạy thế nào
```
Trình duyệt → Cloudflare Access (Google) → Worker opalina-content → n8n "Opalina: Content Dashboard (đọc)" → content_posts
                                             │  kiểm chữ ký Access       chỉ có thao tác đọc
                                             ├─ D1: tài khoản, phiên (không có nội dung bài)
                                             └─ R2 opalina-media qua S3 API, khóa chỉ đọc
```
- `dashboard/`: mã Worker (`src/`), giao diện (`public/`), bài kiểm tra (`test/`). Màu, chữ, thanh bên theo trang quản trị telebot-shop.
- `n8n/content-dashboard/`: workflow chỉ đọc. Chèn thẳng `uu-dai.js`, `bai.js`, `kieu.js`, `bia.js` của bot, nên giá, chữ, bìa khớp `/kho`, `/lich` (có test so trực tiếp với node `Kho: dựng trang`).
- Workflow của bot `DCM19IahKqTTl0sT` không bị sửa. Gỡ dashboard thì bot chạy như cũ.

## Đang chạy (22/12/2026)
- Worker `opalina-content` ở tài khoản Cloudflare giữ opalina.vn, tự build từ nhánh `main` (Root `/dashboard`, không có build command, tắt Preview builds). D1 `opalina-content-db`.
- Access: ứng dụng `Opalina content dashboard`, policy `Opalina content - Google emails`, chỉ Google, tắt đăng nhập qua Cloudflare One Client.
- n8n: workflow `AZl29nIQmdXptwSB`, credential `Opalina Dashboard (đọc)`.
- Khóa phải để loại **Secret**. Lỡ lưu loại Text thì bấm Edit, đổi Type sang Secret rồi Deploy, giá trị giữ nguyên.

## Các lớp bảo vệ
1. Access đứng trước **cả tên miền**, chỉ email trong policy vào được. Danh sách email nằm trên Cloudflare, không ghi vào Git.
2. Worker kiểm lại chữ ký Access (`iss`, `aud`, `exp`, `nbf`, RS256) ở mọi yêu cầu, kể cả tệp giao diện. Thiếu cấu hình hay Access bị gỡ thì trang đóng.
3. Tên và mật khẩu riêng (PBKDF2, khóa 15 phút khi sai 5 lần). Phiên gắn với đúng email Google đã mở nó.
4. `workers_dev` và `preview_urls` tắt, không có địa chỉ vòng.
5. Không có đường nào ghi vào bài viết, n8n hay R2. Token Facebook, WordPress, Telegram, 9router không lên Worker.
6. Workflow đọc không lưu lượt chạy, vì dữ liệu vào của webhook có header chứa khóa.

## Cài đặt lần đầu
Đúng thứ tự này. **Tên miền gắn sau cùng**, khi Access đã có. Khóa do chủ shop tạo và dán thẳng vào Cloudflare, n8n; không gửi qua chat, không ghi vào repo.

1. **n8n, khóa nối:** Credentials → Header Auth, tên đúng là `Opalina Dashboard (đọc)`, Name `x-opalina-key`, Value là chuỗi ngẫu nhiên từ 32 ký tự (`openssl rand -hex 32`).
2. **n8n, workflow:** mở n8n đang đăng nhập, dán `scripts/n8n-push-dashboard.js` vào Console, chọn `n8n/content-dashboard/workflow.json`, chạy `await cdPush()`. Xem lại rồi Publish (cần lời anh Thái).
3. **R2, tài khoản giữ bucket `opalina-media`:** tạo API token loại **Object Read only**, giới hạn đúng bucket này. Giai đoạn 3 (tải ảnh lên) mới cần quyền ghi.
4. **Cloudflare, tài khoản giữ opalina.vn:** Workers & Pages → tạo Worker từ repo này, tên `opalina-content`, Root directory `dashboard`, Deploy command `npx wrangler deploy`. D1 tự tạo ở lần triển khai đầu. Lúc này Worker chưa có địa chỉ nào.
5. **Access:** Zero Trust → Access → Applications → Self-hosted, tên miền `content.opalina.vn`, để trống đường dẫn (phủ cả trang), chỉ Google, phiên 24 giờ, policy cho phép đúng các email được chọn. Chép **Application Audience (AUD) tag**.
6. **Biến của Worker** (Settings → Variables and Secrets):

   | Tên | Loại | Giá trị |
   |---|---|---|
   | `ACCESS_TEAM_DOMAIN` | Text | `https://<đội>.cloudflareaccess.com` |
   | `ACCESS_AUD` | Text | AUD ở bước 5 |
   | `N8N_READ_URL` | Text | `https://n8n.ainextbrain.com/webhook/opalina-dashboard-doc` |
   | `R2_ENDPOINT` | Text | `https://<account id>.r2.cloudflarestorage.com` |
   | `NGUOI_DUNG` | Text, tùy chọn | `{"<Telegram ID>":"Tên hiện"}` |
   | `N8N_READ_KEY` | Secret | khóa ở bước 1 |
   | `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Secret | khóa ở bước 3 |
   | `SETUP_KEY` | Secret | chuỗi ngẫu nhiên khác, từ 32 ký tự |
7. **Tên miền:** Worker → Settings → Domains & Routes → Custom domain `content.opalina.vn`. Tên đang có bản ghi CNAME thì xem bản ghi đó dùng cho việc gì trước khi gỡ.
8. **Tài khoản đầu:** mở trang, qua Google, nhập `SETUP_KEY`, đặt tên và mật khẩu. Quên mật khẩu thì làm lại bước này.

## Nghiệm thu giai đoạn 1
- Cửa sổ ẩn danh và email ngoài danh sách không vào được, kể cả `/app.js`.
- Số bài ở Kho mẫu, Lịch đăng khớp `/kho`, `/lich` của từng người dùng.
- Mở một bài có bìa và một clip: ảnh, clip hiện đúng thứ tự.

## Sửa và triển khai
- `cd dashboard && npm ci && npm test`. Test chạy Worker thật trong máy với Access, n8n, R2 giả; không gọi ra Internet.
- Đổi `uu-dai.js`, `bai.js`, `kieu.js`, `bia.js`, `theme-kit.json` thì build lại **cả hai** workflow (`node n8n/content-dashboard/build.mjs`) và đẩy lại cả hai, nếu không giá trên web lệch với bot.
- Đổi `kenh`, `nguongGhiTien`, `linkTrongBai`, `maxPhotos` trong Cấu hình của bot thì chạy lại bước 2 để chép sang. Chỉ ảnh hưởng chữ xem trước của bài còn theo luật giá cũ.
- Quay lui: gỡ Custom domain khỏi Worker, tắt workflow đọc. Không có dữ liệu bài nào nằm ở Worker.

## Khi lỗi
| Trang báo | Nguyên nhân |
|---|---|
| Trang chưa cấu hình Cloudflare Access | Thiếu hoặc sai `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` |
| Workflow … chưa bật | Chưa Publish workflow đọc |
| n8n từ chối khóa | `N8N_READ_KEY` khác credential trên n8n |
| Không kết nối được n8n | Máy n8n tắt, mất mạng |
| Chưa tải được ảnh | Tệp không còn trong R2, hoặc khóa R2 sai hay hết hạn |
