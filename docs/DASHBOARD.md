# Dashboard content.opalina.vn

Giai đoạn 1 (xem) live từ 22/12/2026, theo phương án thêm mật khẩu riêng sau Google. Giai đoạn 2 (sửa, hẹn giờ, đăng bài Facebook từ web) live từ 22:30 cùng ngày: xem mục Giai đoạn 2. Plan đủ năm giai đoạn: https://claude.ai/artifact/8DppwqaMfTnt6cssHFG18G

## Chạy thế nào
```
Trình duyệt → Cloudflare Access (Google) → Worker opalina-content → n8n "Opalina: Content Dashboard (đọc)" → content_posts
                                             │  kiểm chữ ký Access       chỉ có thao tác đọc
                                             ├─ D1: tài khoản, phiên (không có nội dung bài)
                                             └─ R2 opalina-media qua S3 API, khóa chỉ đọc
```
- `dashboard/`: mã Worker (`src/`), giao diện (`public/`), bài kiểm tra (`test/`). Màu, chữ, thanh bên theo trang quản trị telebot-shop.
- `n8n/content-dashboard/`: workflow chỉ đọc. Chèn thẳng `uu-dai.js`, `bai.js`, `kieu.js`, `bia.js` của bot, nên giá, chữ, bìa khớp `/kho`, `/lich` (có test so trực tiếp với node `Kho: dựng trang`).
- Tắt cổng ra lệnh thì trang tự về chỉ xem. Gỡ cả dashboard thì bot vẫn chạy như cũ.

## Đang chạy (22/12/2026)
- Worker `opalina-content` ở tài khoản Cloudflare giữ opalina.vn, tự build từ nhánh `main` (Root `/dashboard`, không có build command, tắt Preview builds). D1 `opalina-content-db`.
- Access: ứng dụng `Opalina content dashboard`, policy `Opalina content - Google emails`, chỉ Google, tắt đăng nhập qua Cloudflare One Client.
- n8n: workflow đọc `AZl29nIQmdXptwSB`, workflow ra lệnh `3kNg0DVbPRs2RBSh`, bảng `content_lenh` `RVhdKrdfMHdLV1bn`, credential `Opalina Dashboard (đọc)`.
- Khóa phải để loại **Secret**. Lỡ lưu loại Text thì bấm Edit, đổi Type sang Secret rồi Deploy, giá trị giữ nguyên.

## Các lớp bảo vệ
1. Access đứng trước **cả tên miền**, chỉ email trong policy vào được. Danh sách email nằm trên Cloudflare, không ghi vào Git.
2. Worker kiểm lại chữ ký Access (`iss`, `aud`, `exp`, `nbf`, RS256) ở mọi yêu cầu, kể cả tệp giao diện. Thiếu cấu hình hay Access bị gỡ thì trang đóng.
3. Tên và mật khẩu riêng (PBKDF2, khóa 15 phút khi sai 5 lần). Phiên gắn với đúng email Google đã mở nó.
4. `workers_dev` và `preview_urls` tắt, không có địa chỉ vòng.
5. Đường ghi duy nhất là `POST /api/lenh`: cần cả Google, mật khẩu, header riêng và `sec-fetch-site: same-origin`; chỉ nhận lệnh có trong `data/lenh-web.json`; tối đa 30 lệnh mỗi phút một tài khoản. Worker không ghi vào R2. Token Facebook, WordPress, Telegram, 9router không lên Worker.
6. Hai workflow của dashboard không lưu lượt chạy, vì dữ liệu vào của webhook có header chứa khóa.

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

## Giai đoạn 2: ra lệnh từ web
```
Nút trên web → POST /api/lenh (Worker: soát, ghi sổ D1 `lenh`) → "Opalina: Content Dashboard (ra lệnh)" (cổng: soát lại, ghi bảng content_lenh)
             → Execute Workflow, không chờ → bot: Dash: nhận lệnh → TG: đọc nút → đúng nhánh nút của Telegram → Dash: ghi kết quả
Web hỏi GET /api/lenh/<mã bài> vài giây một lần tới khi có kết quả rồi đọc lại bài
```
- **Bot vẫn là bên làm.** Web gửi cùng mã nút với Telegram (`km`, `r`, `g`, `tt`, `s`, `p`…), nên kết quả giống nhau. Riêng `sl` (sửa thẳng lời bài) chỉ có trên web. Danh sách lệnh nằm một chỗ: `data/lenh-web.json`.
- **Không ghi đè, không đăng trùng.** Lệnh mang `rev` = `updated_ms` của bản đang xem; bài đã đổi thì dừng. Mỗi lần bấm có một mã, D1 chỉ cho đi một lần. Một bài chỉ chạy một lệnh từ web một lúc. Bước giành bài trước khi đăng của bot giữ nguyên. Lỗi mạng sau khi Facebook đã nhận bài thì vẫn phải mở Page xem trước khi thử lại, nên nút Thử đăng lại bắt tích xác nhận.
- **Telegram** chỉ nhận tin bài đã đăng hoặc đăng lỗi. Lệnh từ web không đổi "bài đang mở" của bot.
- **Sổ lệnh:** D1 `lenh` (tên, email, lệnh, bài, giờ, cổng có nhận không) và `content_lenh` (kết quả từng lệnh). Chưa có việc tự xóa sổ.
- Bài website, soạn bài mới từ ảnh: vẫn làm trên bot (giai đoạn 3, 4).

### Bật (đã làm 22/12/2026; đẩy bản mới sau này cũng theo thứ tự này, cần lời anh Thái)
Không cần khóa hay biến mới trên Cloudflare. Đúng thứ tự:
1. `scripts/n8n-push.js` với workflow của bot: tạo bảng `content_lenh`, đẩy bản mới. Publish bot. Thử một nút trên Telegram.
2. `scripts/n8n-push-dashboard.js` với `n8n/content-dashboard/workflow.json`, Publish.
3. Merge PR: Worker tự triển khai. Nút chưa hiện vì cổng còn tắt.
4. `scripts/n8n-push-dashboard.js` với `n8n/content-dashboard/workflow-lenh.json`, Publish. Nút hiện trong vòng một phút.

### Quay lui
- Chỉ bỏ nút trên web: tắt workflow "Opalina: Content Dashboard (ra lệnh)". Có hiệu lực ngay, bot không đổi.
- Bot có gì lạ: tắt cổng ra lệnh, rồi Publish lại bản `14c9794b` trong lịch sử phiên bản n8n của bot. Bảng `content_lenh` để nguyên, bản cũ không đọc tới.

### Nghiệm thu giai đoạn 2
- Cùng một lệnh từ web và Telegram ra cùng kết quả.
- Bấm đăng hai lần, hoặc web và Telegram cùng bấm: chỉ một bài trên Page.
- Sửa bài trên Telegram rồi bấm ở trang web chưa tải lại: web báo có bản mới, không ghi đè.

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
| Đang ở chế độ chỉ xem | Chưa Publish cổng ra lệnh |
| Workflow của bot trên n8n đang tắt | Bot chưa Publish, hoặc bản bot cũ chưa có node `Dash: nhận lệnh` |
| Không rõ kết quả | Lượt chạy bị ngắt giữa chừng (n8n khởi động lại). Mở lại bài xem trạng thái rồi mới bấm tiếp |
| Chưa tải được ảnh | Tệp không còn trong R2, hoặc khóa R2 sai hay hết hạn |
