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
- Không ghi token, khóa API, cookie, mật khẩu vào code, ghi chú n8n, repo, issue, tin nhắn. Token Page nằm trong Data Table `fb_pages`; khóa 9router nằm trong credential "9router Opalina (IP LAN)" (loại OpenAI, Base URL là IP LAN). Node gọi 9router chỉ gắn credential này, không ghi header Authorization (test kiểm).
- Ảnh: không bao giờ đổi prompt theo hướng cho phép model sửa sản phẩm (đổi màu, thêm đá, đổi kim loại). Giữ luật "keep the jewelry EXACTLY identical".
- Bài website: khung, SKU, SEO nằm ở `data/web-standard.json` + `code/web-chuan.js`. Sửa xong chạy `node scripts/gen-web-skill.mjs` để skill `opalina-web-product` khớp. Sản phẩm luôn tạo ở nháp, chỉ công khai khi đủ ảnh, phân loại, SEO; không xóa sản phẩm trên web.
- Bìa: mọi ảnh bìa phải có logo Opalina (`data/logo.json`, sinh bằng `scripts/gen-logo.mjs`). Bìa ghép/dịp lễ là ảnh thêm, ảnh gốc vẫn đăng đủ. Prompt ảnh trong `code/41-anh-chuan-bi.js` và skill `opalina-event-visual` phải giống nhau (test kiểm).
- Giá và ưu đãi: mọi chỗ đọc giá phải đi qua `code/uu-dai.js` (luật số 2, anh Thái chốt 14:58 22/12: số tiền gõ là giá khách trả, phần trăm gõ là phần trăm in ra, giá gốc tính ngược; `3tr 30%` = 3.000.000đ, giá gốc 4.290.000đ, giảm 30%. **Không bao giờ in phần trăm khác số anh gõ.** 14:59: tiết kiệm từ `nguongGhiTien` trở lên thì in to số tiền, ít hơn in to phần trăm). Đổi công thức thì tăng `LUAT_GIA` để bài cũ được tính lại. Không in giá hay nhãn lên ảnh sản phẩm, không nhờ model vẽ chữ.
- Caption luôn dựng bằng `dungBai` từ `meta_json`, không cắt ghép chuỗi caption. Thao tác nào cũng kết thúc ở `Xem trước: chuẩn bị` để bản nháp luôn đủ menu.
- Chữ gõ thẳng và chữ bấm trả lời phải ra cùng kết quả: cả hai đi qua `code/sua-bai.js` (`nutSua`, `themPct`). Bài đang mở lưu ở dòng `focus` (docs/DATA.md). Thêm nút mới trên bản nháp thì thêm mã nút vào danh sách trong `14-nho-ban-dang-mo.js`. Không để bot hỏi lại câu đã được trả lời.
- Chữ của chủ shop thuộc bộ nào: chỉ quyết ở `13-ghep-mo-ta.js` và `17-chon-mau.js`, dùng chung hàm trong `code/bo-cho.js` (đọc số bộ, gom bộ, menu). Chưa chắc thì hiện menu nút và giữ dòng đã gõ, không bắt gõ lại, không bắt dùng lệnh, không im lặng. n8n bỏ trắng bàn phím viết bằng một biểu thức, nên menu có số nút thay đổi đi qua `Chọn mẫu: mấy nút?` tới một trong các node `TG: chọn mẫu 1…8`.
- Combo (anh Thái chốt 13:43 23/12): nhiều món nối bằng `+`, mỗi món giữ giá và mức giảm riêng; `ud.thu`, `goc`, `giam`, `tiet_kiem` là **tổng để in ra**, từng món nằm ở `ud.mon`, giá chốt riêng cho cả bộ ở `ud.tong`. Bài và bìa in số tổng kèm từng món; bài web lấy giá đúng món (`code/web-chuan.js`). Nhiều mẫu nối bằng dấu phẩy, không có chữ combo, thì không cộng và không in giá. Dòng bot tự ghi (`dongUuDai`) phải đọc lại ra đúng y như cũ (test kiểm).
- Kiểu trang trí: `data/theme-kit.json` (`kieu`) + hình vẽ cùng mã trong `code/hoa-tiet.js`. Đúng phong tục Việt Nam, đọc docs/DIP-LE.md trước khi thêm. Tên kiểu trùng tên món đồ (hoa hồng, trái tim, ngọc trai) phải thêm vào danh sách cần chữ "trang trí" trong `code/kieu.js`.
- Mẫu dải giảm giá: danh sách, tên gõ và mẫu tự chọn theo dịp chỉ nằm ở `code/dai-gia.js`; nét vẽ ở `nenDai` (`code/ve-bia.js`). Mẫu mới phải đủ tương phản chữ (test đo), khác màu nền bìa của dịp dùng nó, và menu `TG: menu dải giá` phải đủ nút. So `image_mode` bằng `tach(mode)`, ghép bằng `ganDai`, không tự nối chuỗi.
- Tin Telegram gửi dạng HTML và thoát `&`, `<`, `>` ngay trong node (hàm `thoat` ở build.mjs). Không dùng Markdown: dấu gạch dưới trong tên bot từng bị nuốt.
- `kenh`, `linkTrongBai`, `modelViet`, `modelWeb`, `nguongGhiTien`, `postSlots`, `occasionLeadDays`, `giuNgay`: giá trị trên n8n thắng repo, script đẩy tự giữ. Bảy khóa đầu còn sửa được trên content.opalina.vn: đã lưu ở bảng `content_config` thì thắng cả node Cấu hình. Luật kiểm và cách gộp chỉ nằm ở `code/cai-dat.js`; thêm khóa mới thì thêm vào đó và vào màn Cài đặt (`dashboard/public/quan-ly.js`). Không đưa `allowedUserIds`, `notifyChatIds`, `dryRunPost` lên web.
- Vị trí node do `n8n/content-studio/sap-xep.mjs` giãn ra lúc build. n8n chạy các nhánh theo vị trí trên dưới, nên chỉ đặt `X()`, `Y()` đúng thứ tự muốn chạy, không kéo node trong n8n (lần đẩy sau ghi đè). Test "Bố cục workflow" phải đạt.
- Tin báo mới (không phải câu trả lời cho người vừa bấm nút) thì nối thêm vào `Kênh báo: tin`.
- Sáu node khởi động của bot nằm ở chỗ anh Thái tự kéo ngày 24/12/2026, ghi ở cuối `build.mjs`. Anh kéo thêm node nào trên n8n thì đọc vị trí đang chạy, chép vào đó trước khi đẩy.
- Link sản phẩm trong bài đã lên Page hoặc đang hẹn giờ do workflow `utO9kmdXq4IIXo8x` sửa (`n8n/dong-bo-link/`, docs/DONG-BO-LINK.md); bot chỉ gắn cho bản nháp và chuyển lời lệnh `/link`. Chỉ tự gắn khi bài và bài web có chung `goc`; mọi trường hợp đoán theo chữ thì chỉ gợi ý, anh Thái bấm mới sửa. Đây là chỗ duy nhất được sửa bài đã đăng, và chỉ được đổi link ở dòng kênh website. Không thêm đường sửa bài Page nào khác khi chưa có lời anh Thái.
- Thêm hay đổi lệnh `/` của bot thì sửa `data/lenh-bot.json`, chạy `gen-lenh-bot.mjs`, nhắc anh dán lại vào BotFather. Lệnh trong danh sách phải chạy được khi đứng một mình và không được xóa gì ngay (chạm là gửi).
- Dọn kho: đọc docs/DON-KHO.md trước khi đụng tới. **Không xóa file R2 hay dòng bảng, không thêm node xóa khi chưa có lời anh Thái.** File dùng chung giữa nhiều bài, chỉ được đếm theo file bằng `raKho` (`code/don.js`). Chỗ nào mới lưu khóa R2 thì phải khai vào `raKho` trong cùng commit.
- Bài viết: đề bài trong `code/30-soan-chuan-bi.js` chép sang skill bằng `node scripts/gen-fb-skill.mjs` (cùng lệnh này sinh bảng giá mẫu, `dip-le.md`, `kieu-trang-tri.md`, `occasions.md`); luật trong `hermes/skills/opalina-fb-content/SKILL.md` và guardrails trong `code/32-kiem-bai.js` phải khớp nhau. Sửa một bên thì sửa bên kia.
- Bài tặng người yêu, mẹ, đồng nghiệp (anh Thái 23/12): viết bằng lời người tặng nói với người nhận, chỉ sửa ở `code/nguoi-nhan.js`. Bài mẫu trong đó phải tự qua `soatGiong` (test kiểm). Không thêm câu sáo, không để phần lời tặng lẫn giọng shop. Cách thêm người nhận: docs/CONTENT-MODEL.md.

- Dashboard (`dashboard/`, docs/DASHBOARD.md) dùng lại `uu-dai.js`, `bai.js`, `kieu.js`, `bia.js` qua workflow đọc `n8n/content-dashboard`. Sửa các tệp đó thì build và đẩy lại cả workflow đọc. Lệnh từ web đi qua `data/lenh-web.json` → cổng `workflow-lenh.json` → `Dash: nhận lệnh` của bot; không viết đường sửa bài thứ hai. Node Telegram mới nằm sau `Nút gì?` phải có cửa `Dash? …` phía trước, nút mới muốn có trên web thì thêm vào `lenh-web.json` và `VIEC` trong `dashboard/public/nut.js` (test kiểm cả ba). Lệnh chỉ dùng cho bài website thì ghi `"bai": "web"`. Cài đặt và Dọn dẹp đi cổng riêng `workflow-quan-ly.json`; Dọn dẹp chỉ báo cáo, nút xóa chờ lời anh Thái.
- Lưới bài trên dashboard dùng lớp `.gridp`, số cột theo khóa `cotLuoi`; không đặt cột riêng. Nguồn bên ngoài (lịch lễ Google, model 9router, Hermes, opalina.vn) đi qua `workflow-dong-bo.json`, chỉ ghi dòng `sync.*`, `thu:*` của `content_config`; không tự đổi ngày dịp hay model đang dùng. Khóa chỉ dành cho web (`cotLuoi`, `dongBo`) có mặc định ở `MAC_DINH_WEB` trong `cai-dat.js`.
- Soạn bài từ web: `data/soan-web.json` → cổng `workflow-soan.json` → `Dash: nhận lệnh`. Cách gom bộ nằm ở `inbox.js` (bot và cổng dùng chung), đổi tệp đó thì build và đẩy lại cả bot lẫn cổng soạn. Bộ `web:…` chưa có menu ở chat thì không nhánh Telegram nào được đụng tới (`anTrenTele`).

## Sau khi làm
1. `node n8n/content-studio/build.mjs && node n8n/content-dashboard/build.mjs && node n8n/dong-bo-link/build.mjs && node scripts/gen-lenh-bot.mjs && node scripts/gen-node-doc.mjs && node scripts/gen-fb-skill.mjs && node scripts/gen-web-skill.mjs`, rồi `node --test scripts/test-studio.mjs scripts/test-tu-lieu.mjs scripts/test-tu-lieu-web.mjs scripts/test-xoay.mjs scripts/test-nguoi-nhan.mjs scripts/test-dong-bo-link.mjs`.
2. Đẩy lên n8n (`scripts/n8n-push.js`, `csPush('DCM19IahKqTTl0sT')`), chạy thử, ghi `versionId` mới.
3. Lệnh grep bí mật trong README phải rỗng.
4. Cập nhật `STATUS.md` (bỏ dòng giữ việc), thêm mục `CHANGELOG.md` (giờ VN, agent, đổi gì, vì sao, đã kiểm thế nào, versionId), commit `<phần>: <việc>`, push.

## Chỉ anh Thái làm hoặc phải có lời anh
- Tạo bot Telegram, tạo/sửa credential (Telegram, 9router, R2, Cloudflare, Facebook, WordPress), tạo mật khẩu ứng dụng WordPress.
- Bấm ✅ Đăng lên web cho sản phẩm thật.
- Tắt workflow; Publish hay gộp PR cho việc anh chưa nhờ (việc anh đã nhờ, kiểm đạt thì tự Publish và gộp, anh dặn 24/12/2026); đổi `dryRunPost`; thêm người vào `allowedUserIds`.
- Xóa bất cứ thứ gì trên R2 hoặc trong Data Table, kể cả đồ chạy thử; đặt lifecycle R2.
- Cài skill lên máy Hermes; đổi quy tắc Cloudflare; đổi gì trong telebot-shop.
