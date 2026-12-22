# Luật cho agent (Claude, Hermes, người) làm việc với repo này

## Nguồn sự thật
- **Code Content Studio = repo này.** Sửa `n8n/content-studio/code/*.js`, `build.mjs`, `data/*.json`; chạy build; đẩy lên n8n bằng `scripts/n8n-push.js`; commit. Không sửa tay trong n8n rồi bỏ đó: lần đẩy sau sẽ ghi đè. Nếu buộc phải sửa nóng trong n8n, chép ngay thay đổi về code/*.js và ghi CHANGELOG.
- Workflow n8n: `DCM19IahKqTTl0sT` ("▶️ Opalina: Content Studio Page (Telegram → Facebook + Post Website)"), có thêm nhánh đăng sản phẩm lên opalina.vn (WooCommerce), project Personal trên n8n.ainextbrain.com.
- Workflow CSKH `AdVljr01b4n7vC8U` thuộc repo `tnfsmith/opalina-fb-cskh` và luật `AGENTS.md` ở đó. Repo này **không sửa** workflow CSKH; chỉ dùng chung Data Table `fb_pages` (đọc token Page) và `fb_watch_posts` (thêm bài mới đăng).

## Trước khi làm
1. `git pull`, đọc `STATUS.md` (Đang giữ việc, Việc còn lại) và cuối `CHANGELOG.md`.
2. Nhận việc: thêm dòng vào "Đang giữ việc" (agent, phần, giờ VN), commit `claim: …`, push.
3. Mở workflow n8n, so `versionId` với dòng cuối CHANGELOG. Khác thì có người sửa tay: so lại trước khi đẩy đè.

## Trong khi làm
- Tên node là khóa (code gọi `$('Cấu hình')`, `$('TG: đọc nút')`…). Đổi tên phải sửa mọi chỗ gọi trong code/*.js và build.mjs.
- Mỗi thay đổi hành vi phải chạy **Chạy thử bằng tay** (giả lập tin Telegram, chạy tới bản nháp, không đăng) và xem execution không có node đỏ ngoài 2 node Telegram gửi (chat "test" không tồn tại).
- Không bấm nút đăng thật, không đặt `dryRunPost: false → true` hay ngược lại khi chưa có lời anh Thái. Muốn thử đăng: `dryRunPost: true`.
- Không ghi token, khóa API, cookie, mật khẩu vào code, ghi chú n8n, repo, issue, tin nhắn. Token Page nằm trong Data Table `fb_pages`; khóa 9router nằm trong node của n8n (repo chỉ có `__COPY_9ROUTER_AUTH__`).
- Ảnh: không bao giờ đổi prompt theo hướng cho phép model sửa sản phẩm (đổi màu, thêm đá, đổi kim loại). Giữ luật "keep the jewelry EXACTLY identical".
- Bài website: khung, SKU, SEO nằm ở `data/web-standard.json` + `code/web-chuan.js`. Sửa xong chạy `node scripts/gen-web-skill.mjs` để skill `opalina-web-product` khớp. Sản phẩm luôn tạo ở nháp, chỉ công khai khi đủ ảnh, phân loại, SEO; không xóa sản phẩm trên web.
- Bìa: mọi ảnh bìa phải có logo Opalina (`data/logo.json`, sinh bằng `scripts/gen-logo.mjs`). Bìa ghép/dịp lễ là ảnh thêm, ảnh gốc vẫn đăng đủ. Prompt ảnh trong `code/41-anh-chuan-bi.js` và skill `opalina-event-visual` phải giống nhau (test kiểm).
- Giá và ưu đãi: mọi chỗ đọc giá phải đi qua `code/uu-dai.js` (luật anh Thái chốt 22/12: giá ghi kèm mức giảm là giá thu về, niêm yết = giá đó cộng phần trăm, số giảm in ra tính lại từ hai giá). Không in giá hay nhãn lên ảnh sản phẩm, không nhờ model vẽ chữ.
- Caption luôn dựng bằng `dungBai` từ `meta_json`, không cắt ghép chuỗi caption. Thao tác nào cũng kết thúc ở `Xem trước: chuẩn bị` để bản nháp luôn đủ menu.
- `kenh`, `linkTrongBai`, `modelViet`: giá trị trên n8n thắng repo, script đẩy tự giữ.
- Bài viết: đề bài trong `code/30-soan-chuan-bi.js` chép sang skill bằng `node scripts/gen-fb-skill.mjs`; luật trong `hermes/skills/opalina-fb-content/SKILL.md` và guardrails trong `code/32-kiem-bai.js` phải khớp nhau. Sửa một bên thì sửa bên kia.

## Sau khi làm
1. `node n8n/content-studio/build.mjs && node scripts/gen-node-doc.mjs && node scripts/gen-fb-skill.mjs && node scripts/gen-web-skill.mjs`, rồi `node --test scripts/test-studio.mjs`.
2. Đẩy lên n8n (`scripts/n8n-push.js`, `csPush('DCM19IahKqTTl0sT')`), chạy thử, ghi `versionId` mới.
3. Lệnh grep bí mật trong README phải rỗng.
4. Cập nhật `STATUS.md` (bỏ dòng giữ việc), thêm mục `CHANGELOG.md` (giờ VN, agent, đổi gì, vì sao, đã kiểm thế nào, versionId), commit `<phần>: <việc>`, push.

## Chỉ anh Thái làm hoặc phải có lời anh
- Tạo bot Telegram, tạo/sửa credential (Telegram, 9router, R2, Cloudflare, Facebook, WordPress), tạo mật khẩu ứng dụng WordPress.
- Bấm ✅ Đăng lên web cho sản phẩm thật.
- Publish/tắt workflow; đổi `dryRunPost`; thêm người vào `allowedUserIds`.
- Cài skill lên máy Hermes; đổi quy tắc Cloudflare; đổi gì trong telebot-shop.
