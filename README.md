# opalina-n8n-hermes-fb · Content Studio cho Page Opalina PEARL

Đăng bài Facebook hằng ngày cho Page **Opalina PEARL** (id `585501644649938`) bằng **n8n + Hermes Agent + model ảnh Codex (9router) + R2**. Chủ shop chỉ gửi ảnh/video và vài dòng mô tả qua bot Telegram; hệ thống nhận ra mẫu trên opalina.vn, viết bài, sửa nhẹ ảnh bìa (hoặc trang trí theo dịp lễ), gửi bản nháp có nút để duyệt, rồi đăng ngay hoặc theo lịch. Mẫu chưa có trên web thì bot mời đăng luôn lên opalina.vn theo khung bài chuẩn.

Repo này là **nguồn sự thật** cho Content Studio. Workflow trong n8n được dựng từ code ở đây (`n8n/content-studio/build.mjs`). Luồng **trả lời comment** (CSKH) vẫn ở repo `tnfsmith/opalina-fb-cskh` (workflow `AdVljr01b4n7vC8U`); hai luồng nối với nhau qua Data Table `fb_watch_posts`: bài Content Studio vừa đăng được thêm vào đó để CSKH quét comment.

```
Telegram (bot Content riêng)          n8n "Opalina: Content Studio Page" (DCM19IahKqTTl0sT)
 ảnh/video/link/mô tả ──────────────▶ lưu R2 opalina-media/inbox/… + Data Table content_inbox
 ✍️ Soạn bài ───────────────────────▶ Woo Store API opalina.vn (danh mục, giá, link)
                                      ├─ Hermes opalina_cskh + skill opalina-fb-content → caption JSON
                                      ├─ guardrails: giá thật, chỉ link opalina.vn, bỏ câu cấm, thêm hotline/Zalo/hashtag
                                      └─ 9router cx/gpt-image-2.6-flare (dự phòng cx/gpt-image-2.5) → ảnh bìa sửa nhẹ / theo dịp → R2 edited/…
 bản nháp + nút ◀──────────────────── Data Table content_posts (status review)
 ✅ Đăng ngay / 🕚 11:30 / 🕗 20:00 ─▶ Graph API v27.0: ảnh ẩn → /feed attached_media, hoặc /videos
                                      → fb_watch_posts (CSKH trả lời comment) → báo Telegram
 lịch dịp lễ (telebot-shop, Đẩy sales) → nhắc mỗi sáng 8:05, nút 🎨 Ảnh dịp lễ trong 7 ngày trước dịp
```

## Khi gửi thiếu mô tả hoặc muốn sửa bài
Bot giữ bộ ảnh/video và hỏi 1–2 dòng. Trả lời đúng tin của bot, không gửi lại album. **Viết lại** cho chọn kiểu kể và dịp. Reply nháp hoặc `/sua <ID nháp> <mô tả mới>` để thay dữ kiện. Bìa ghép dùng hai ảnh gốc với khung theo dịp, không vẽ lại sản phẩm. [Cách sử dụng](docs/RUNBOOK.md#b-dùng-hằng-ngày).

## Ảnh bìa có logo, bìa ghép theo dịp
Bìa nào cũng có logo Opalina ở góc trống, không đè sản phẩm. Gửi 2–5 ảnh rồi bấm 🧩 Bìa ghép, 📰 Ghép tạp chí hoặc 🎉 Ghép lễ hội: bot vẽ **một ảnh bìa mới** 1080×1350 theo dịp đang tới (20 dịp, 130 kiểu trang trí: hoa mai hoa đào, bánh chưng bánh tét, dân gian ngày Tết, đèn ông sao, tuyết pha lê…; đổi bằng nút 🎀, chọn bộ dùng cho từng dịp ở màn Style theo dịp hoặc `/style`) từ chính ảnh gốc, rồi đăng bìa mới + toàn bộ ảnh gốc. Không gọi model ảnh nên không đổi sản phẩm. Chi tiết: [skill ảnh](hermes/skills/opalina-event-visual/SKILL.md).

## Giá, ưu đãi, kênh mua hàng, kho mẫu
Gõ `3tr 30%` cùng ảnh hoặc gõ thẳng khi đang mở bài: khách trả 3.000.000đ, bài và bìa in giảm 30%, giá gốc 4.290.000đ, tiết kiệm 1.290.000đ. Tiết kiệm từ 500.000đ thì số tiền in to, ít hơn thì phần trăm in to. Bìa có dải giá riêng, không đè sản phẩm. Kênh mua hàng (web, Shopee, bot Telegram, Zalo, hotline) bật tắt trong node Cấu hình. Mọi bản nháp lưu 5 bản trước; `/kho` xem lại và ♻️ Dùng lại để đăng cùng mẫu với bìa, giá, lời văn khác. Chi tiết: [RUNBOOK §B2–B4](docs/RUNBOOK.md#b2-giá-và-khuyến-mãi).

## Rà kho ảnh
Gõ `/xoay` hoặc “đăng ngày 2 lần 8h sáng 18h chiều” để bot tự đăng xoay vòng các bài đã đăng, trong dịp hoặc trong số ngày anh chọn (RUNBOOK §B3c). Mỗi bài tự có thẻ sự kiện (`Christmas2026`, `Tet2027`, `2-2-2027`…); dịp có từ 2 bài đã đăng thì bot tự gom lịch nháp và gợi ý.

Gõ `/don` để xem kho R2 và hai bảng đang giữ gì: đang dùng, trong hạn giữ, hết hạn, trùng. Bản hiện tại chỉ báo cáo, không xóa. Gửi lại ảnh hoặc clip cũ thì bot dùng file đã có, không lưu thêm. Luật: [`docs/DON-KHO.md`](docs/DON-KHO.md).

## Đăng sản phẩm mới lên opalina.vn
Mẫu chưa có trên web: bấm 🌐 Soạn bài website dưới bản nháp, hoặc `/web <ID nháp> <thông tin>`. Bot tự dựng tên, SKU, đường dẫn, danh mục, thẻ, phân loại (size nhẫn, mặt/dây/combo), thông số, ý nghĩa, phong thủy, FAQ, SEO Rank Math theo 33 bài đang bán; thiếu dữ kiện thì hỏi; gửi tệp HTML đọc trọn bài. Sửa được tiêu đề (✏️), lời bài viết lại theo tiêu đề. Bấm ✅ Đăng lên web: ảnh gốc lên thư viện, sản phẩm tạo ở nháp, đủ mới công khai, bài Facebook đang chờ được gắn giá và link. Cài đặt: [RUNBOOK §H](docs/RUNBOOK.md#h-đăng-sản-phẩm-lên-website).

## Album Telegram có cả ảnh và video
Một album, một menu: **Chỉ bài ảnh**, **Chỉ video**, **Tách hai bài · duyệt riêng**. Tách tạo hai ID và hai caption, không tự đăng. Chỉ sửa ảnh bìa; các ảnh khác giữ gốc. Clip dùng `/videos`, không chuyển album thành Reel. Bài đã đăng muốn đăng lại thì ♻️ Dùng lại. Chi tiết: [Sổ tay](docs/RUNBOOK.md#b-dùng-hằng-ngày) và [trạng thái](STATUS.md).

## Đọc theo thứ tự
Mới nhận việc: đọc [`docs/BAN-GIAO.md`](docs/BAN-GIAO.md) trước (tin để dán cho Claude mới: [`docs/PROMPT-CLAUDE-TIEP-THEO.md`](docs/PROMPT-CLAUDE-TIEP-THEO.md)), rồi [`docs/YEU-CAU-QUYET-DINH.md`](docs/YEU-CAU-QUYET-DINH.md) (anh Thái muốn gì, đã chốt gì).
1. [`docs/PLAN.md`](docs/PLAN.md) – kiến trúc, quyết định, các giai đoạn, tiêu chí nghiệm thu.
2. [`AGENTS.md`](AGENTS.md) – luật cho agent khác: sửa ở đâu, build/đẩy thế nào, điều cấm.
3. [`STATUS.md`](STATUS.md) – đang ở đâu, việc còn lại, việc chỉ anh Thái làm.
4. [`docs/RUNBOOK.md`](docs/RUNBOOK.md) – vận hành hằng ngày, cài đặt lần đầu, xử lý sự cố.
5. [`docs/DATA.md`](docs/DATA.md) – bảng dữ liệu, R2, credential, ID; [`docs/DON-KHO.md`](docs/DON-KHO.md) – file nào còn dùng, file nào là rác.
6. [`docs/IMAGE-MODEL.md`](docs/IMAGE-MODEL.md) – vì sao chọn `cx/gpt-image-2.6-flare`, kết quả thử.
7. [`docs/CONTENT-MODEL.md`](docs/CONTENT-MODEL.md) – model viết bài đang dùng và cách so.
8. [`docs/DIP-LE.md`](docs/DIP-LE.md) – phong tục, thói quen mua, kiểu trang trí từng dịp, kèm nguồn.
9. [`docs/DASHBOARD.md`](docs/DASHBOARD.md) – dashboard content.opalina.vn: cách chạy, bảo mật, cài đặt.
10. [`docs/KINH-NGHIEM.md`](docs/KINH-NGHIEM.md) – đẩy n8n an toàn, dựng máy thử, các bẫy đã gặp.
11. [`docs/ke-hoach/`](docs/ke-hoach/) – hai kế hoạch anh Thái đã duyệt (dashboard, dọn rác) và [việc đang giao](docs/ke-hoach/sua-san-pham-dang-ban.md): sửa sản phẩm đang bán từ bot và web.
12. [`docs/WORKFLOW-NODES.md`](docs/WORKFLOW-NODES.md) – danh sách node (sinh tự động).
13. [`docs/DONG-BO-LINK.md`](docs/DONG-BO-LINK.md) – workflow gắn link sản phẩm vào bài đã đăng trên Page.
14. [`docs/LENH-BOT.md`](docs/LENH-BOT.md) – danh sách lệnh hiện khi gõ `/`, khối dán vào BotFather.
15. [`docs/SAN-PHAM-WEB.md`](docs/SAN-PHAM-WEB.md) – workflow lấy sản phẩm opalina.vn chưa đăng Page về soạn bài.

## Cấu trúc
| Đường dẫn | Nội dung |
|---|---|
| `n8n/content-studio/code/*.js` | Code của từng Code node (sửa ở đây) |
| `n8n/content-studio/build.mjs` | Dựng `workflow.json`: node, dây nối, credential, chèn lịch dịp + bộ trang trí |
| `n8n/content-studio/workflow.json` | Workflow đã dựng, **không chứa khóa** (khóa 9router nằm trong credential n8n) |
| `dashboard/` | Worker Cloudflare của content.opalina.vn: soạn, sửa, hẹn giờ, đăng bài Facebook và website, lịch đăng lại, cài đặt |
| `n8n/content-dashboard/` | Năm workflow n8n cho dashboard: cổng đọc, ra lệnh, soạn bài, quản lý, đồng bộ nguồn; dùng lại code của bot |
| `n8n/dong-bo-link/` | Workflow đồng bộ link: sản phẩm vừa lên opalina.vn thì sửa link ở các bài Facebook cùng mẫu |
| `n8n/san-pham-web/` | Workflow lấy sản phẩm opalina.vn chưa đăng Page về thành bộ ảnh để soạn bài |
| `data/lenh-bot.json` | Danh sách lệnh `/` của bot, sinh ra `docs/LENH-BOT.md` bằng `scripts/gen-lenh-bot.mjs` |
| `scripts/n8n-push-link.js` | Đẩy hai workflow con: đồng bộ link, lấy sản phẩm (bản nháp) |
| `n8n/content-studio/STICKY.md` | Ghi chú hiện trên canvas n8n |
| `hermes/skills/opalina-fb-content/` | Skill Hermes viết bài (giọng thương hiệu, luật, ví dụ) |
| `hermes/skills/opalina-event-visual/` | Skill Hermes làm ảnh theo dịp (prompt, bộ trang trí, lịch dịp) |
| `hermes/skills/opalina-web-product/` | Skill Hermes viết bài sản phẩm website (khung, luật, bài mẫu sinh từ `data/web-standard.json`) |
| `hermes/install.sh` | Cài 3 skill vào Hermes |
| `data/theme-kit.json` | Bộ trang trí ảnh theo dịp (khóa = theme của telebot-shop) |
| `data/occasions.json` | Lịch dịp sinh từ telebot-shop |
| `data/cover-kit.json`, `data/cover-font.json` | Màu, tiêu đề, họa tiết bìa ghép theo dịp; nét chữ tiếng Việt (Great Vibes, Playfair Display, Be Vietnam Pro, OFL 1.1) |
| `data/logo.json` | Logo Opalina đóng lên bìa (sinh bằng `scripts/gen-logo.mjs`) |
| `data/web-standard.json` | Chuẩn bài sản phẩm opalina.vn: loại, kiểu, đá, khung, FAQ, SEO |
| `scripts/gen-occasions.mjs` | Sinh lại lịch dịp từ repo telebot-shop |
| `scripts/gen-node-doc.mjs` | Sinh `docs/WORKFLOW-NODES.md` |
| `scripts/gen-web-skill.mjs`, `scripts/gen-fb-skill.mjs` | Sinh tài liệu skill web; chép đề bài viết content và bộ trang trí vào skill |
| `scripts/gen-logo.mjs`, `scripts/gen-cover-font.py` | Sinh logo; sinh nét chữ cho bìa |
| `scripts/may-thu/` | n8n chạy tại chỗ với mọi dịch vụ giả, để thử luồng bot trước khi bật |
| `scripts/n8n-push.js`, `scripts/n8n-push-dashboard.js` | Đẩy bản nháp của bot, của các cổng dashboard (chạy trong tab n8n) |
| `scripts/n8n-so-ban.js` | Chỉ đọc: so bản đang chạy với repo, so bản nháp trước khi bật |

## Lệnh hay dùng
```bash
node n8n/content-studio/build.mjs && node n8n/content-dashboard/build.mjs && node n8n/dong-bo-link/build.mjs && node n8n/san-pham-web/build.mjs && node scripts/gen-lenh-bot.mjs && node scripts/gen-node-doc.mjs && node scripts/gen-fb-skill.mjs && node scripts/gen-web-skill.mjs   # sau mỗi lần sửa code/data
node --test scripts/test-*.mjs   # kiểm tra offline sau build
(cd dashboard && npm ci && npm test)   # test dashboard, Worker thật chạy trong máy với dịch vụ giả
node scripts/gen-occasions.mjs ../telebot-shop > data/occasions.json   # khi telebot đổi lịch, hoặc đầu mỗi năm
grep -rnE 'EAA[A-Za-z0-9]{20,}|Bearer [A-Za-z0-9._-]{20,}|sk-[A-Za-z0-9]{20,}' . --exclude-dir=.git   # phải rỗng trước khi commit
```
