# Dashboard content.opalina.vn

Giai đoạn 1 (xem) live từ 22/12/2026, theo phương án thêm mật khẩu riêng sau Google. Giai đoạn 2 (sửa, hẹn giờ, đăng bài Facebook từ web) live từ 22:30 cùng ngày: xem mục Giai đoạn 2. Giai đoạn 3 (soạn bài mới từ web) live từ 08:33 ngày 23/12/2026: xem mục Giai đoạn 3. Giai đoạn 4 (bài website từ web) live từ 10:08 cùng ngày: xem mục Giai đoạn 4. Plan đủ năm giai đoạn: [ke-hoach/plan-dashboard.md](ke-hoach/plan-dashboard.md)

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

## Đang chạy (25/12/2026)
- Worker `opalina-content` ở tài khoản Cloudflare giữ opalina.vn, tự build từ nhánh `main` (Root `/dashboard`, không có build command, tắt Preview builds). D1 `opalina-content-db`.
- Access: ứng dụng `Opalina content dashboard`, policy `Opalina content - Google emails`, chỉ Google, tắt đăng nhập qua Cloudflare One Client.
- n8n: workflow đọc `AZl29nIQmdXptwSB`, workflow ra lệnh `3kNg0DVbPRs2RBSh`, workflow soạn bài `FhAdHHM8xEd4qTYg`, workflow cài đặt và dọn dẹp `qRhQarKbq1RW53Bu`, workflow đồng bộ nguồn `gHZTYEmTLHNa2Vze`; màn Gắn link gọi workflow đồng bộ link `utO9kmdXq4IIXo8x`; bảng `content_lenh` `RVhdKrdfMHdLV1bn`, credential `Opalina Dashboard (đọc)`.
- Khóa phải để loại **Secret**. Lỡ lưu loại Text thì bấm Edit, đổi Type sang Secret rồi Deploy, giá trị giữ nguyên.

## Các lớp bảo vệ
1. Access đứng trước **cả tên miền**, chỉ email trong policy vào được. Danh sách email nằm trên Cloudflare, không ghi vào Git.
2. Worker kiểm lại chữ ký Access (`iss`, `aud`, `exp`, `nbf`, RS256) ở mọi yêu cầu, kể cả tệp giao diện. Thiếu cấu hình hay Access bị gỡ thì trang đóng.
3. Tên và mật khẩu riêng (PBKDF2, khóa 15 phút khi sai 5 lần). Phiên gắn với đúng email Google đã mở nó.
4. `workers_dev` và `preview_urls` tắt, không có địa chỉ vòng.
5. Đường ghi (`POST /api/lenh`, từ giai đoạn 3 thêm `POST /api/soan`, `POST`/`PUT /api/tep`) cần cả Google, mật khẩu, header riêng và `sec-fetch-site: same-origin`; chỉ nhận lệnh có trong `data/lenh-web.json`; tối đa 30 lệnh mỗi phút một tài khoản. Worker chỉ thêm tệp mới vào R2 bằng khóa ghi riêng `R2_GHI_*`, không có mã xóa hay liệt kê. Token Facebook, WordPress, Telegram, 9router không lên Worker.
6. Năm workflow của dashboard không lưu lượt chạy, vì dữ liệu vào của webhook có header chứa khóa.

## Cài đặt lần đầu
Đúng thứ tự này. **Tên miền gắn sau cùng**, khi Access đã có. Khóa do chủ shop tạo và dán thẳng vào Cloudflare, n8n; không gửi qua chat, không ghi vào repo.

1. **n8n, khóa nối:** Credentials → Header Auth, tên đúng là `Opalina Dashboard (đọc)`, Name `x-opalina-key`, Value là chuỗi ngẫu nhiên từ 32 ký tự (`openssl rand -hex 32`).
2. **n8n, workflow:** mở n8n đang đăng nhập, dán `scripts/n8n-push-dashboard.js` vào Console, chọn `n8n/content-dashboard/workflow.json`, chạy `await cdPush()`. Xem lại rồi Publish (cần lời anh Thái).
3. **R2, tài khoản giữ bucket `opalina-media`:** tạo API token loại **Object Read only**, giới hạn đúng bucket này. Tải ảnh lên dùng một khóa khác, xem Giai đoạn 3.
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
   | `TAT_DANG_WEB` | Text, tùy chọn | `1` = ẩn và chặn mọi nút bài website (giai đoạn 4) |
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
- Bài website: xem Giai đoạn 4.

### Bật (đã làm 22/12/2026; đẩy bản mới sau này cũng theo thứ tự này)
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

## Giai đoạn 3: soạn bài mới từ web
```
Chọn ảnh, clip trên máy → thu ảnh về 2560 px, tính MD5 → POST /api/tep: tệp nào kho đã có?
   → PUT /api/tep/<md5>.<đuôi>: Worker chuyển thẳng lên R2, kho tự so MD5
   → POST /api/soan (Worker nhìn lại từng tệp trên kho) → "Opalina: Content Dashboard (soạn bài)"
   → ghi cả bộ vào content_inbox một lượt → sổ content_lenh → bot soạn bằng đúng nhánh nút Soạn bài của Telegram
```
- **Một đường soạn bài.** Web gửi mã nút `c` (soạn, kèm `photo`/`video`/`split`), `x0` (bỏ bộ) và `mb` (gửi menu của bộ sang Telegram, chỉ có trên web) cùng số bộ. Danh sách lệnh, loại tệp, giới hạn nằm một chỗ: `data/soan-web.json`.
- **Tệp:** JPG, PNG, WebP tới 10 MB; MP4, MOV tới 99 MB (Cloudflare chặn yêu cầu quá 100 MB). HEIC được đổi sang JPG ngay trên máy nếu trình duyệt đọc được. Bộ tối đa 10 ảnh và 1 clip.
- **Không trùng tệp.** Tên tệp mới là `inbox/YYYY/MM/w<md5>.<đuôi>`, tải lại ra đúng tên cũ. Tệp bot đã có (`ma_file`) thì dùng lại, và ngược lại. Tệp chỉ vào bảng khi cả bộ đã nằm trên kho, nên không có bộ thiếu ảnh. Bỏ dở giữa chừng thì tệp thành "không bài nào nhắc tới", `/don` tự thấy.
- **Không chạy hai lần.** Mỗi lần bấm có một mã. Rớt mạng rồi bấm lại thì mã giữ nguyên: D1 và cổng nhận ra bộ đã ghi và chạy tiếp.
- **Không lẫn với Telegram.** Bộ từ web mang `media_group` = `web:<mã>`. Chưa bấm Gửi sang Telegram thì chữ gõ ở chat, `/dip`, `/bo` không đụng tới bộ đó. Bài thuộc tài khoản Telegram chọn trên màn (chỉ hiện khi có hơn một người, máy nhớ lựa chọn); chỉ người đã dùng bot mới chọn được.
- Thiếu khóa ghi thì không tải lên được, vẫn soạn được bộ gửi từ Telegram.

### Bật (đã làm 23/12/2026; đẩy bản mới sau này cũng theo thứ tự này)
1. **Khóa ghi kho ảnh, anh Thái tạo:** tài khoản Cloudflare giữ bucket → R2 → API Tokens, Manage → Create Account API token → Object Read & Write, chỉ bucket `opalina-media`. Ở tài khoản giữ opalina.vn, Worker `opalina-content` → Settings → Variables and Secrets, thêm hai **Secret**: `R2_GHI_ACCESS_KEY_ID`, `R2_GHI_SECRET_ACCESS_KEY`. Khóa đọc cũ giữ nguyên.
2. `scripts/n8n-push.js` với workflow của bot, Publish. Thử một nút trên Telegram.
3. Merge PR: Worker tự triển khai. Màn mới chưa hiện vì cổng còn tắt.
4. `scripts/n8n-push-dashboard.js` với `n8n/content-dashboard/workflow-soan.json`, Publish. Hai workflow còn lại của dashboard không đổi.

### Quay lui
- Tắt workflow "Opalina: Content Dashboard (soạn bài)": màn Soạn bài mới ẩn đi, sửa và đăng bài vẫn chạy.
- Chỉ chặn tải tệp: xóa hai Secret `R2_GHI_*`.
- Bot có gì lạ: tắt cổng trên rồi Publish lại bản `f89b7f8b`. Bộ web còn đang chờ thì soạn hoặc bỏ trước, vì bản cũ chưa biết tách bộ web khỏi chat.

### Nghiệm thu giai đoạn 3
- Bộ tải từ web soạn được trên Telegram và ngược lại; cùng ảnh, mô tả, giá, dịp thì ra cùng bài.
- Gửi lại ảnh cũ từ web hay Telegram: kho không thêm tệp.
- Ngắt mạng giữa lúc tải: bấm lại chỉ tải phần thiếu, chỉ có một bản nháp.

## Giai đoạn 4: bài website từ web
Đi chung đường lệnh của giai đoạn 2, không có cổng hay khóa mới. Các lệnh thêm trong `data/lenh-web.json`, trùng mã nút của bot: `w` (soạn hoặc soạn lại), `wd` (lưu nháp WordPress), `wp` (đăng), `wx` (bỏ), `wm` (chọn ảnh, clip), `wu` (cập nhật ảnh, clip của sản phẩm đã đăng), `wc` (đổi danh mục, `arg` = các mã danh mục), `wk` (sửa phân loại, SKU, giá, tồn kho, `chu` = JSON). Cột `bai` ghi lệnh nào đi với loại bài nào; cổng và bot cùng kiểm.
- **Soạn:** mở bài Facebook có ảnh hoặc clip → mục Bài website. Cổng tự lấy mã gốc của mẫu, nên mỗi mẫu chỉ có một bài web dù đăng Facebook nhiều lần. Thiếu dữ kiện thì bot ghi danh sách vào `meta_json.thieu`, trang hiện ra và mở sẵn ô điền.
- **Ô điền** đổi thành dòng chữ rồi gửi cho bot như khi gõ trên Telegram (`dongWeb` trong `public/web.js`). Có test cho từng lựa chọn với đúng hàm đọc của bot; thêm loại đá trong `data/web-standard.json` thì ô chọn tự có.
- **Đăng và lưu nháp** luôn hỏi lại, kèm ảnh, giá, phân loại và trọn bài. Còn điểm chặn thì nút khóa.
- **Không tạo trùng.** Bot tìm sản phẩm theo SKU và theo số sản phẩm đã lưu lần trước (node `WP: nháp đã có`), nên sửa số li làm SKU đổi vẫn cập nhật đúng bản nháp cũ. Dấu nhận là `_opalina_studio` = mã bài.
- **Telegram** nhận tin khi sản phẩm đã đăng hoặc đăng lỗi. Soạn, lưu nháp, bỏ bài từ web thì không nhắn.
- Tệp đã lên thư viện WordPress được nhớ số (`meta_json.wpm`), kể cả khi bước sau hỏng, nên bấm lại chỉ tải phần thiếu.
- **Ảnh, clip lên website** (`hopTep` trong `public/web.js`): cổng đọc gom mọi tệp dùng được của mẫu bằng cùng hàm với bot (`code/tu-lieu-web.js`, đọc thêm `content_inbox` khi mở một bài website). Kéo thả hoặc ‹ › để xếp, ★ đặt ảnh chính, tệp mới được chọn sẵn và có nhãn Mới. Ảnh, clip gửi cho bot nhiều lần (trùng loại, trùng đúng số byte, khác lần gửi) chỉ hiện một bản (`boTrung`); tệp chỉ đoán là cùng mẫu nằm trong phần gập lại. Lệnh `wm` lưu lựa chọn, `wu` lưu rồi đưa lên sản phẩm đang bán; cả hai gửi `chu` = các mã tệp theo thứ tự. Chọn dở chưa lưu thì nút Đăng và Lưu nháp nhắc lưu trước. ▶ Chạy đầu trên clip đưa clip lên đầu danh sách (clip mở đầu, xem DATA.md); ảnh chính vẫn là ảnh vì WordPress không nhận clip.
- **Danh mục trên opalina.vn** (`hopDanhMuc`): danh sách lấy từ lần đồng bộ nguồn `web` gần nhất, chưa có thì dùng `dm_ten` trong `data/web-standard.json`. Bài chưa đăng: `wc` chỉ lưu vào bài. Sản phẩm đang bán: hỏi lại, rồi bot gửi WordPress đúng một trường `categories` (node `WP: đổi danh mục`), không đụng ảnh, giá, chữ, tồn kho. Danh mục hiện ra cho sản phẩm đang bán lấy theo website, trừ khi bot vừa đổi sau lần đồng bộ đó. Danh mục mới tạo trong WordPress: bấm **Lấy danh mục mới từ website** là chọn được ngay; muốn bot tự xếp vào thì sửa `data/web-standard.json`.
- **Lưu nhiều phần cùng lúc:** ảnh, danh mục, phân loại đang đổi dở nằm trong `CHUA` (`nut.js`) và giữ qua các lần vẽ lại, nên lưu phần này không mất phần kia. Đổi từ hai phần thì hiện nút **Lưu cả …**: các lệnh xếp trong `XEP`, lệnh sau chỉ gửi khi lệnh trước xong, kèm mốc sửa mới; lệnh nào lỗi thì dừng và giữ lựa chọn. Trước 24/12 hai nút chặn lẫn nhau. Đăng, soạn lại, đóng khung khi còn phần chưa lưu thì trang nhắc.
- **Phân loại, SKU, giá** (`hopPhanLoai`): thêm, bớt, đổi tên, SKU, giá bán, giá gốc, tồn kho cho bài chưa lên web. Kiểm ở trang (`dongPl`) và ở bot (`docPl` trong `code/phan-loai.js`). Sản phẩm đang bán chỉ xem, sửa trong WordPress.
- **Nên xem lại** (`hopNhac`, bảng `NHAC` trong `web.js`): câu nhắc không chặn đăng. Mỗi câu có nghĩa, chỗ sửa và nút tới đúng ô. AI thấy ảnh khác tên dáng thì có nút áp dụng tên AI gợi ý (`product_json.goi_y.kieu`) rồi soạn lại. Thêm câu nhắc mới ở bot thì thêm một dòng vào `NHAC`. Cổng đọc bỏ câu "không dùng nữa" khi ảnh đã được chọn lại, và nhắc khi ảnh đang chọn in giá khác giá bán.
- **Tiêu đề:** ô `hop-td`, gửi lệnh `w` kèm dòng `tiêu đề: …` nên cả bài được soạn lại theo tiêu đề. Chưa lưu thì không cho đăng. Có trong Lưu cả. Cổng đọc trả `sanPham.tieuDe` để biết tiêu đề do người dùng đặt.
- **Sản phẩm đang bán, sửa tiêu đề và nội dung** (`hopTieuDe`, `hopSuaLoi`, `hopBanSua`, `hopCuBan`): `w` soạn bản sửa vào `meta_json.sua`, trang đang bán không đổi. `wn` (`arg` = mã bản sửa, thêm `.<dấu trang>` khi đồng ý thay phần sửa tay) ghi lên opalina.vn, `wh` bỏ bản sửa, `wr` (`arg` = `<mã bản cũ>.ok`) lấy lại bản cũ. Cổng đọc trả `suaDuoc`, `coSua`, `banSua`, `cuBan` (`xemBanSua` trong `code/doc.js`); trang xem hai bản lấy qua thêm `?ban=sua` hoặc `?ban=dang` vào đường dẫn trọn bài. Cập nhật và lấy lại luôn hỏi lại; trang có phần sửa tay thì phải tích ô đồng ý.
- **Bổ sung thông tin, soạn lại:** ô nào cũng hiện giá trị bot đang dùng (`product_json.hieu`). Bot hiểu bằng luật (không qua AI): bỏ hoặc thêm đá phụ, thêm bớt size, chiều dài dây (`42, 45` là hai cỡ, `40-45` là một dây tăng giảm), chỉ bán mặt hoặc bán cả dây, giá mặt và giá dây riêng, không ghi xi, `kiểu …`, `tên là …`. Ý khác đi vào đề bài của AI ở dòng "YÊU CẦU MỚI NHẤT"; AI không làm được thì tự khai ở `chua_lam` và hiện trong Nên xem lại. Kết quả lệnh ghi "Đã đổi: mục: cũ → mới" (`wKhac`), hoặc nói rõ là thông tin không đổi.
- **Khung bên phải** rộng mặc định 907px (680 cũ thêm 1/3), kéo mép trái hoặc dùng phím ← → để đổi, bấm đúp về mặc định, nhớ theo trình duyệt (`NGAN`, `datNgan` trong `app.js`, biến CSS `--ngan`). Dùng cho mọi loại bài; dưới 700px thì khung luôn đầy màn hình.

### Thứ tự đẩy (đã bật 23/12/2026; làm lại như vầy khi đổi một trong ba workflow)
1. `scripts/n8n-push.js` với workflow của bot, so credential rồi Publish. Node mới `WP: nháp đã có` phải có credential WordPress. Thử một nút trên Telegram.
2. `scripts/n8n-push-dashboard.js` với `workflow.json` (cổng đọc) rồi `workflow-lenh.json` (cổng ra lệnh), Publish.
3. Merge PR: Worker tự triển khai, nút hiện trong vòng một phút. Nút chỉ hiện khi cổng ra lệnh bản mới trả `web: true`.

### Quay lui
- Chỉ tắt phần website: đặt biến `TAT_DANG_WEB` = `1` cho Worker. Nút ẩn, lệnh bị chặn, phần Facebook vẫn chạy; đăng web bằng bot.
- Bot có gì lạ: đặt biến trên rồi Publish lại bản `2d5a96f3`. Cổng đọc bản trước `0ceda843`, cổng ra lệnh bản trước `2622aa71`.

### Nghiệm thu giai đoạn 4
- ✅ 23/12: lắc tay xà cừ đen thành nháp WordPress số 3180, đủ 2 ảnh, giá, SEO; bấm lại vẫn là 3180 và không tải ảnh lần nữa; khách mở link thấy 404. Mẫu này không có size.
- ✅ 23 đến 25/12: đăng năm sản phẩm từ web, chọn ảnh, danh mục, sửa phân loại đều đã dùng thật (3248 có hai phân loại chiều dài dây).
- Chưa thử trên web thật: nhẫn nhiều size, ô Tiêu đề, nút Cập nhật lên opalina.vn, bản sửa của sản phẩm đang bán.
- Đăng từ web xong thì bài Facebook cùng mẫu đang chờ duyệt được gắn link.

## Giai đoạn 5: Cài đặt và Dọn dẹp
Một cổng mới trên n8n, `workflow-quan-ly.json` ("Opalina: Content Dashboard (cài đặt, dọn dẹp)", đường `opalina-dashboard-quan-ly`), dùng chung khóa với các cổng kia. Cổng tắt thì hai màn tự ẩn, bot vẫn dùng cài đặt đã lưu.

**Cài đặt** sửa tám mục của node Cấu hình: `kenh`, `linkTrongBai`, `postSlots`, `nguongGhiTien`, `modelViet` (Người viết bài Facebook), `modelWeb` (Người viết bài website), `occasionLeadDays`, `chuyenDip` (Khi một dịp lớn kết thúc: `nhap`, `hoi`, `chay`; RUNBOOK §B3d). Hai khóa `styleDip`, `styleThem` nằm ở màn Style theo dịp.
- Lưu vào bảng `content_config`, mỗi khóa một dòng. Bot, cổng đọc và cổng quản lý cùng gộp bằng `code/cai-dat.js`, nên web và Telegram luôn dùng một bộ.
- **Đã lưu trên web thì web thắng node Cấu hình.** Sửa khóa đó trong node sẽ không thấy tác dụng cho tới khi bấm Về mặc định trên web.
- Dòng sai luật, bảng trống, bảng mất: bot bỏ qua và dùng node Cấu hình. Riêng màn Cài đặt thì báo lỗi, không hiện mặc định giả làm cài đặt đang dùng.
- Kênh mới vào bài soạn mới và bài được sửa sau khi lưu. Nháp và bài đã hẹn giữ chữ cũ tới khi có người sửa, vì lời bài đã ghi sẵn.
- `allowedUserIds`, `notifyChatIds`, `dryRunPost`, `giuNgay` không sửa được từ web; cổng từ chối mọi khóa lạ.
- Hai người lưu cùng lúc: mỗi mốc sửa chỉ một lượt được ghi (khóa chính trong D1, rồi cổng so mốc lần nữa). Người kia bấm Mở bản mới, phần sửa ở mục khác vẫn còn. Ai lưu gì nằm trong D1 `lenh`, act `cai-dat`.

**Dọn dẹp** chỉ báo cáo, không có nút xóa và cổng không có node xóa. Danh sách lấy từ đúng hàm `raKho` của `/don` (docs/DON-KHO.md); trang không tự xét tệp nào là rác. Nút xóa là việc riêng, cần lời anh Thái sau khi đối chiếu danh sách.

### Thứ tự bật (✅ đã làm 10:40 23/12/2026)
1. Bot: `scripts/n8n-push.js`. Script tạo bảng `content_config` nếu chưa có. So credential, Publish, thử một nút trên Telegram. Bảng còn trống nên bot chạy y như trước.
2. `scripts/n8n-push-dashboard.js` với `workflow.json`, Publish; rồi `workflow-quan-ly.json`, Publish. Node `Dọn: đọc file R2` phải có credential R2, node cổng phải có credential `Opalina Dashboard (đọc)`.
3. Merge PR: Worker tự triển khai, hai mục hiện ở menu trái. Không cần khóa Cloudflare mới.

### Quay lui
- Tắt cổng quản lý: hai màn ẩn, cài đặt đã lưu vẫn có hiệu lực. Muốn bỏ hẳn cài đặt trên web thì bấm Về mặc định ở từng mục trước khi tắt.
- Mã bản đang chạy và bản ngay trước của từng workflow: bảng đầu `docs/BAN-GIAO.md` và `STATUS.md`. Các mã bản ghi trong mục Quay lui của từng giai đoạn là mốc lúc bật giai đoạn đó.
- Bot có gì lạ: Publish lại bản `2a117161`; bản đó không đọc bảng nên về đúng node Cấu hình. Cổng đọc bản trước `10a231a3`. Bảng `content_config` để nguyên.

### Nghiệm thu giai đoạn 5
- Đổi một kênh, soạn một nháp trên Telegram: cuối bài có kênh mới. Bấm Về mặc định, soạn lại: về kênh cũ.
- Đổi giờ đăng: hai nút 🕗 dưới nháp mới trên Telegram đổi theo.
- Số tệp ở màn Dọn dẹp khớp với `/don`.
- ✅ 23/12: lưu "số ngày trước dịp lễ" 8 trên web, lượt chạy theo lịch kế tiếp của bot đã dùng 8; bấm Về mặc định thì về 7. Màn Dọn dẹp đọc R2 thật trong dưới 8 giây: 75 tệp, 4 đang dùng, 71 trong hạn giữ, 0 hết hạn; đối chiếu tay với hai bảng thì khớp.
- Chưa thử trên thật: đổi kênh, đổi giờ, đổi model rồi soạn bài (đã thử trong máy).

## Đăng lại FB (lịch đăng lại)
Trước 25/12/2026 menu tên "Đăng lại". Đầu màn có thẻ **Màn này làm gì?** nói rõ: đăng lại lên Facebook Page Opalina Pearl, không lên website. Màn **Đăng lại FB** (`public/xoay.js`) tạo, sửa, tạm dừng, dừng hẳn lịch xoay vòng bài đã đăng; màn Lịch đăng hiện thêm các lượt dự kiến. `GET /api/xoay` đọc, `POST /api/xoay` với `lam` = `thu` (tính thử, không ghi), `bat`, `nhap` (lưu nháp), `doi`, `dung`, `chay`, `huy`, `them` và `khong` (bài mới của dịp, kèm `bai`), `the` (đổi thẻ sự kiện của một bài). Cổng quản lý tính bằng đúng `xoay.js` của bot; trang không tự tính. Cổng chỉ ghi bảng `content_xoay` và gỡ bài hẹn của lịch vừa dừng, không gọi Facebook.
- Chống ghi đè: mỗi lịch có `rev` = `updated_ms`, cổng chỉ ghi khi còn khớp; D1 giữ chỗ theo `ma` + `rev`. Bấm hai lần vẫn một lịch.
- **Gợi ý theo dịp và thẻ sự kiện:** Tổng quan và Đăng lại FB hiện lịch nháp bot gom, dịp chưa có lịch, bài mới chưa vào lịch. Bài viết FB và Kho mẫu lọc theo thẻ. Đổi thẻ chỉ ghi `meta_json.nhan` khi `updated_ms` còn khớp, không đổi `updated_ms`. Lần này đổi **ba** workflow: bot, cổng đọc, cổng quản lý; bảng `content_xoay` thêm cột `de_xuat` trước khi đẩy.
- **Ảnh, clip và lưới gợi ý:** mọi thẻ bài có nhãn Ảnh hoặc Clip (`nhanLoai`, `loaiBai` trong `app.js`). Thẻ clip hiện khung hình đầu, trình duyệt chỉ tải phần đầu tệp khi thẻ sắp hiện ra (`hinhClip`; khóa `clip` do cổng đọc trả). Lịch nháp, dịp chưa có lịch, bài mới và bài trong lịch dùng chung `luoiBai`: lớp `gridp`, chia trang bằng `phanTrang`. Cách xoay gửi trong `lich.xep`; cổng trả `bai` theo thứ tự đã xếp, trang bản cũ không gửi `xep` vẫn dùng được.
- **Thứ tự bật:** 1) bot bằng `scripts/n8n-push.js` (tạo bảng `content_xoay` nếu chưa có), Publish; 2) `workflow-quan-ly.json` bằng `scripts/n8n-push-dashboard.js`, Publish; 3) merge PR để Worker triển khai. Trang mới gặp cổng cũ thì tự ẩn màn này. Cổng đọc, ra lệnh, soạn không đổi. Không cần khóa hay quy tắc Cloudflare mới.
- **Quay lui:** tạm dừng các lịch đang chạy, rồi Publish lại bot `717f20d0` và cổng quản lý `ba74451b`. Bản cũ không đọc bảng `content_xoay` nên không lịch nào chạy nữa; dòng đã xếp sẵn thì hủy ở màn Lịch đăng. Bảng để nguyên.
- **Nghiệm thu:** tạo lịch một giờ gần nhất với một bài, xem lượt lên Page đúng giờ và tin 🔁 trên Telegram; tạm dừng thì các lượt dự kiến ở màn Lịch đăng biến mất.

### Chuyển chiến dịch cũ sang dịp mới (26/12/2026)
Cách dùng và luật: RUNBOOK §B3d. Luật nằm ở `n8n/content-studio/code/chien-dich.js`, dùng chung cho bot và cổng quản lý.
- `GET /api/xoay` trả thêm `nguon[].chuyen`: các dịp đích đang bán hoặc sắp tới, mỗi dịp có những chiến dịch cũ còn bài chuyển được. Cổng bản cũ không trả thì trang ẩn nút.
- `POST /api/xoay` với `lam` = `chuyen` (`chat`, `tu` thẻ nguồn, `theme` dịp đích, `bai`, `che` = `nhap`/`chay`, `rev` = 0) và `thoi` (dừng viết tiếp). Cổng ghi lịch vào `content_xoay` rồi gọi bot viết bài đầu tiên (`Chuyển: gọi bot`, không chờ). Bot đang tắt thì lịch 5 phút làm tiếp khi bật lại.
- Đang viết thì trang đọc lại mỗi 15 giây.
- **Khớp với bot:** lịch đã kết thúc sửa được giờ, thời gian, bài rồi chạy lại (`doi`); lịch hết dịp không chạy lại được thì nút Chạy lại mờ đi, có ghi lý do và chỉ sang nút chuyển.

### Bài viết FB: bài đăng 1 lần và bài đăng lại (26/12/2026)
- Mỗi bài đã đăng có thẻ **Đăng 1 lần** hoặc **🔁 Đăng lại n lần**. Tab **🔁 Đăng lại FB** chỉ hiện bài đã lên Page từ 2 lần và bài đang có lịch đăng lại; tab Đã đăng có hàng nút lọc theo số lần.
- Lượt đăng lại là một dòng riêng trong bảng (`D…x…`), trang gom về bài gốc nên số ở Bài viết FB và Đăng lại FB đếm cùng một cách: đếm mẫu, không đếm lượt. Trước đó Bài viết FB đếm cả lượt, nên Christmas2026 có 14 ở đây mà chỉ có 9 ở Đăng lại FB.
- Mở bài thì thấy **Các lần đăng trên Page** (giờ, link từng lần), **Viết lại từ**, **Đã viết lại cho**. Cổng đọc trả `tu` (bài gốc của lượt đăng lại) và `cu` (bài cũ mà bài này viết lại từ đó).

## Style theo dịp (màn Style theo dịp, 26/12/2026)
Cách dùng: RUNBOOK §B2c. Mã: `public/style.js`; đường vào từ menu, từ thẻ dịp ở màn Dịp lễ, từ hộp chuyển chiến dịch và nút 🎀 của một bài.
- **Bìa trên trang là bìa thật:** `public/ve.js` chính là bộ vẽ của bot (`ve-bia.js`, `hoa-tiet.js`, `dai-gia.js`, bộ chữ, logo) gói lại bằng `node scripts/gen-ve-web.mjs`, chạy trong Web Worker của trình duyệt. Sửa bộ vẽ hay bộ style thì chạy lại lệnh đó; `test/style.test.js` báo khi tệp cũ. Trang không gọi n8n, không tốn lượt model để vẽ.
- **Lưu:** dùng chung `POST /api/cai-dat` với màn Cài đặt, hai khóa `styleDip`, `styleThem` (docs/DATA.md), cùng cách chống ghi đè bằng `rev`. Cổng quản lý bản cũ không trả hai khóa này thì trang báo màn đang tắt.
- **Gợi ý style mới** (`nghiStyle`) ghép họa tiết hợp dịp (`hopHoa`), 16 bộ màu và tiêu đề trong `data/tieu-de-style.json`; loại mẫu trùng tên, trùng tiêu đề, hoặc gần màu với style cùng họa tiết. Muốn có thêm gợi ý thì thêm dòng vào tệp đó rồi chạy lại `gen-ve-web.mjs`.
- **Ảnh mẫu trên Telegram** là `docs/style/<dịp>.jpg` trên `main`, dựng bằng `node scripts/gen-style-anh.mjs` (chỉ dựng lại dịp có thay đổi). `test-style.mjs` báo khi ảnh cũ.
- **Thứ tự bật:** gộp PR trước (ảnh mẫu cần có trên `main`), rồi bot, cổng đọc, cổng quản lý, đồng bộ nguồn.

## Số cột và đồng bộ nguồn bên ngoài
**Số cột:** khóa `cotLuoi` = `{mo, dong}` (menu trái mở, đóng), mỗi giá trị 5, 6 hoặc 7, mặc định 5 và 6. `datCot` trong `app.js` đặt biến CSS `--cot`; mọi danh sách dùng lớp `.gridp` tự theo, không chia cột riêng. Thẻ không nhỏ hơn 128px nên khung hẹp tự bớt cột; dưới 700px luôn 2 cột.

**Nguồn bên ngoài** do workflow riêng `workflow-dong-bo.json` ("Opalina: Content Dashboard (đồng bộ nguồn)", đường `opalina-dashboard-dong-bo`) kiểm tra. Mỗi giờ (phút 23) nó chạy các nguồn đã tới hạn theo khóa `dongBo` (số giờ, 0 = chỉ khi bấm); nút Kiểm tra ngay trên web gọi cùng workflow qua `POST /api/dong-bo`.

| Nguồn | Lấy ở đâu | Mặc định | Dùng làm gì |
|---|---|---|---|
| `dip` | Lịch lễ Việt Nam công khai của Google | mỗi tuần | So với `data/occasions*.json`, báo dịp lệch ngày, hiện ngày lễ khác ở màn Dịp lễ. **Không tự đổi lịch**; lịch của app vẫn sinh từ telebot-shop (RUNBOOK §E) |
| `model` | `GET /v1/models` của 9router | mỗi ngày | Danh sách model ở "Người viết bài Facebook" (ô tìm **Thử model khác**; bỏ model ảnh, nhạc, video, giữ tối đa 1.000) |
| `hermes` | `GET …/p/opalina_cskh/v1/models` | mỗi ngày | Chỉ xem Hermes có trả lời không. Model bên trong Hermes chỉnh trên máy Hermes |
| `web` | Woo Store API và `wp/v2/product_cat` của opalina.vn | mỗi ngày | Xem website có trả lời không; lấy danh mục đang có và danh mục của từng sản phẩm (100 sản phẩm mới nhất) cho ô Danh mục. Bot vẫn đọc thẳng giá, tồn kho và danh mục mỗi lần dùng |

- Kết quả là các dòng `sync.<nguồn>` và `thu:<model>` trong `content_config`. Chúng không phải cài đặt, không tính vào `rev`, nên không làm người đang sửa bị báo có bản mới. Nguồn lỗi thì giữ dữ liệu lần tốt gần nhất, một giờ sau thử lại.
- Model ngoài `MODEL_VIET` phải bấm **Thử model này** và đạt (cùng điều kiện với node `9router trả bài?`) thì mới lưu được. Bot dùng cùng luật, nên bảng bị sửa tay thành model lạ thì bot về model mặc định.
- Khóa 9router: hai node `9router: …` dùng credential "9router Opalina (IP LAN)" chung với bot. Đổi khóa thì chỉ sửa credential.
- **Thứ tự đẩy:** 1) bot, chỉ node `Cấu hình`; 2) cổng đọc, node `Cấu hình`; 3) cổng quản lý, node `Cấu hình` và `Xét`; 4) `workflow-dong-bo.json`; 5) merge. Trang mới gặp cổng cũ thì ẩn hai mục mới.
- **Quay lui:** tắt workflow đồng bộ là hết tự kiểm tra, phần khác giữ nguyên. Trước khi về bản bot cũ, chọn lại một model trong danh sách "Đã thử với bot".

## Gắn link sản phẩm (màn Gắn link)
Bản trên web của lệnh `/link` (docs/DONG-BO-LINK.md). Cùng danh sách, cùng gợi ý và cùng workflow sửa bài với bot.
```
GET  /api/link → cổng quản lý, viec link-ds  ┐ Gắn link? → Link: gọi workflow (Execute Workflow, có chờ)
POST /api/link → cổng quản lý, viec link-gan ┘ → "▶️ Opalina: Đồng bộ link website → bài Facebook" → Link: trả lời
```
- **Danh sách:** 100 clip mới nhất trên Page và bài ảnh bot đã đăng. Mục Cần gắn, Nghi nhầm mẫu, Có gợi ý, Đã có link, Tất cả; mặc định chỉ hiện 3 tháng gần đây. Số trên menu là bài nghi nhầm mẫu cộng bài chưa có link mà bot nhận ra mẫu.
- **Đổi link:** bấm bài → chọn sản phẩm (⭐ là gợi ý) → xem dòng Đang ghi, Sẽ ghi (địa chỉ opalina.vn trong hai dòng này bấm được, mở thẻ mới để đối chiếu với bài trên Page) → **Đổi link trên Page**. Trang chờ tới khi workflow đọc lại bài và thấy link mới, khoảng 10 giây. Facebook từ chối thì hiện lý do, nút chép link và nút mở bài.
- Bài Facebook đã đăng, mở trong ngăn xem bài, cũng có khung Link sản phẩm trong bài.
- **Đọc Facebook tiết chế:** lúc mở trang, lúc vào màn này nếu bản đọc cũ hơn 5 phút, và khi bấm nút làm mới. Không hỏi lại mỗi phút.
- **An toàn:** Worker không giữ token Facebook. Đường ghi cần đủ lớp như `POST /api/lenh`, tối đa 30 lượt một phút, mỗi lần bấm một mã; sổ D1 `lenh` ghi `act = link`, `bai` là mã bài Facebook, `arg` là số sản phẩm. Sửa hai lần cùng một mẫu cho kết quả như một lần. Cổng gửi sang workflow kia đúng năm trường, không kèm header có khóa.
- **Ảnh từ bên ngoài:** hình clip lấy từ `*.fbcdn.net`, hình sản phẩm từ `opalina.vn`; CSP `img-src` chỉ mở thêm hai chỗ này. Địa chỉ hình của Facebook hết hạn sau vài ngày nên không lưu lại.
- **Tắt:** bỏ Publish workflow đồng bộ link hoặc cổng quản lý thì màn này tự ẩn. n8n chỉ cho Publish cổng quản lý khi workflow đồng bộ link đang bật, nên bật workflow đó trước.
- Kiểm: `dashboard/test/link.test.js`; cổng thật gọi workflow thật với Page giả: `scripts/may-thu/kb8.mjs`; bấm thử trên trình duyệt: `scripts/may-thu/xem-link.mjs` cùng `kb-link.cjs`.

## Thẻ website ↔ Page
Mỗi bài ở **Bài viết FB** (trước là "Bài viết") có thẻ 🌐 cho biết mẫu đó đã lên opalina.vn chưa; mỗi bài ở **Bài website** có thẻ 📄 cho biết mẫu đã đăng Page chưa. Bấm thẻ là mở bài bên kia. Hàng nút lọc: Mọi bài, Đã lên website, Chưa lên website (Bài website: Đã đăng Page, Chưa đăng Page).
- Tính ở cổng đọc (`doc.js` gọi `lapCheo` trong `n8n/content-studio/code/cheo.js`), trả `lenWeb`, `lenFb` = `{ tt, id, link }`. Trang chỉ vẽ (`theLen`, `locLen` trong `public/san-pham.js`), không tự tính, nên bot và web luôn cùng kết quả.
- `lenWeb.tt`: `co` đã bán trên web, `nhap` nháp WordPress, `soan` đang soạn bài web, `chua`. `lenFb.tt`: `co`, `hen`, `soan`, `chua`.
- Bài clip đang trỏ nhầm sản phẩm thì xét theo mẫu của nó (`goc`, `product_ids`), sửa link ở màn Gắn link.

## Tab Bài opalina.vn
Bài website → **🛍 Bài opalina.vn**: sản phẩm đang bán mà chưa có bài trên Page, lấy ảnh về để soạn. Luật xếp nhóm và workflow: [SAN-PHAM-WEB.md](SAN-PHAM-WEB.md).
```
GET  /api/san-pham?quet=luu|moi|het → viec sp-ds ┐ Sản phẩm web? → Sản phẩm: gọi workflow (có chờ)
POST /api/san-pham → cổng quản lý, viec sp-lay   ┘ → "▶️ Opalina: Lấy sản phẩm opalina.vn về soạn bài FB" → Sản phẩm: trả lời
```
- **Soạn ngay ở đây:** lấy ảnh rồi mở màn Soạn bài mới của đúng bộ đó. **Đưa vào bot Telegram:** lấy ảnh rồi gửi menu soạn sang chat (cùng đường với nút Gửi sang Telegram).
- **Mở là hiện ngay:** `quet=luu` trả kết quả lần quét gần nhất mà n8n giữ (bảng `content_quet`). Mở đúng tab thì trang hỏi thêm `quet=moi` ở phía sau, cách nhau ít nhất 5 phút; mỗi ngày một lần `quet=het`. Nút ↻ là `moi`, nút **Đối chiếu lại từ đầu** là `het`. Lỗi thì giữ danh sách cũ và ghi rõ bản đó đọc lúc nào.
- Đường này không trả `quetLuc` thì cổng hoặc workflow đang là bản cũ (trước 26/12/2026). Workflow tắt thì tab báo đang tắt, phần khác vẫn chạy.
- Đường ghi đủ lớp bảo vệ như `POST /api/lenh`; sổ D1 ghi `act = sp-lay`.

## Sửa lời bài trên Page
Khung **Sửa lời bài trên Page** trong ngăn của bài đã đăng. `POST /api/loi-page` `{ bai, chu }` → cổng quản lý `loi-page` → workflow Đồng bộ link, `viec: 'loi'` ([DONG-BO-LINK.md](DONG-BO-LINK.md)). Hộp hỏi lại hiện nguyên lời mới trước khi gửi.

Kiểm ba mục trên: `dashboard/test/san-pham.test.js`; cổng thật gọi workflow thật: `scripts/may-thu/kb13.mjs sp`; bấm thử trên trình duyệt: `scripts/may-thu/xem-sp.mjs` cùng `kb-sp.cjs`.

## Hai cách xem danh sách
Màn Bài website và Gắn link có nút **Danh sách** / **Lưới**. Danh sách: mỗi hàng một bài, ảnh 168×210, kèm giá, SKU, danh mục, số ảnh và clip. Lưới: số cột theo mục Số bài mỗi hàng trong Cài đặt. Mỗi màn nhớ lựa chọn riêng trên từng trình duyệt (`content.kieu.web`, `content.kieu.link`); mặc định là Danh sách.

## Phân trang
Bài viết FB, Kho mẫu, Bài website, Gắn link và Dọn dẹp chia trang như telebot.opalina.vn: ô **Mỗi trang** 10/20/30 ở góc trên (mặc định 20, nhớ theo trình duyệt), dưới danh sách có ‹ Trang trước, ô chọn trang và Trang sau ›. Màn danh sách mới dùng lại `phanTrang(ds, trang, sang, donVi)` hoặc `luoi(…)` trong `public/app.js` và khai `trang: () => true` trong `MAN` để hiện ô Mỗi trang; danh sách giữ trong `loc["<khóa>.t"]` (số trang, từ 0), đổi bộ lọc thì đặt lại 0.
- Tải cho Worker nằm ở ảnh: mỗi ảnh là một lượt gọi. Chỉ ảnh của trang đang xem được tải; thẻ không đổi thì lượt tự làm mới giữ nguyên, không gọi lại ảnh. Ảnh gốc `inbox/` trình duyệt giữ một ngày, bìa vẽ lại giữ 5 phút.
- Danh sách chữ vẫn về một lần (`/api/ds`, khoảng 0,5 KB mỗi bài) để đếm số, tìm, lọc và vẽ lịch; sang trang không gọi Worker. Khi kho lên vài nghìn bài thì tính tới việc chia ở cổng đọc trên n8n.

## Sửa và triển khai
- `cd dashboard && npm ci && npm test`. Test chạy Worker thật trong máy với Access, n8n, R2 giả; không gọi ra Internet.
- Đổi tệp mã dùng chung với bot thì build lại hết và đẩy đủ các workflow theo bảng "Sửa tệp nào thì đẩy lại đâu" ở [KINH-NGHIEM.md](KINH-NGHIEM.md), nếu không giá trên web lệch với bot.
- Đổi giá trị trong node Cấu hình của bot (kể cả `giuNgay`) thì chạy lại `scripts/n8n-push-dashboard.js` cho `workflow.json` và `workflow-quan-ly.json` để chép sang. Đổi trên màn Cài đặt thì không cần.
- Đổi `cai-dat.js` hoặc `don.js` thì đẩy lại bot và cổng quản lý; `cai-dat.js` thêm cả cổng đọc.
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
| Workflow … (đồng bộ nguồn) chưa bật | Chưa Publish workflow đồng bộ; các phần khác vẫn chạy |
| Không thấy mục Cài đặt, Dọn dẹp | Chưa Publish cổng quản lý |
| Rà kho dừng giữa chừng | Khóa R2 trên n8n sai hoặc bảng bài đọc ra rỗng; bot cố ý không phân loại tiếp |
| Phần bài website đang tắt trên trang này | Biến `TAT_DANG_WEB` đang là `1` |
| Không rõ kết quả | Lượt chạy bị ngắt giữa chừng (n8n khởi động lại). Mở lại bài xem trạng thái rồi mới bấm tiếp |
| Kho ảnh từ chối khóa ghi | `R2_GHI_*` sai, hết hạn hoặc không có quyền trên bucket |
| Chưa tải được ảnh | Tệp không còn trong R2, hoặc khóa R2 sai hay hết hạn |
