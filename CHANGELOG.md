# Nhật ký thay đổi

## 21/12/2026 — Claude (claude.ai, phiên Content Studio)
**Kiểm tra trước khi dựng**
- Credential "R2 sp.opalina@gmail.com": workflow tạm chạy list bucket, tạo bucket `opalina-media`, upload/download/delete `_healthcheck/healthcheck.txt`: đều thành công.
- Credential "Cloudflare sp.opalina@gmail.com": `/user/tokens/verify` = active; `/accounts` trả rỗng → token thiếu quyền Account Read. Không dùng trong workflow.
- 9router: model ảnh nằm ở `/v1/models/image` (không có trong `/v1/models`). So 5 model `cx/` trên ảnh bông tai #1525, chọn `cx/gpt-image-2.6-flare` (docs/IMAGE-MODEL.md).
- User token Facebook có `pages_manage_posts` (`/me/permissions`).
- Danh mục: Woo Store API `opalina.vn/wp-json/wc/store/v1/products` trả 33 sản phẩm có link, giá. (telebot `/api/catalog/opalina` chỉ 6 mẫu/trang, không có link sản phẩm → không dùng.)

**Dựng**
- Data Table `content_inbox` (`3aln5lmWCPnI10E3`), `content_posts` (`QM4qP8onotrKcV9j`). (`content_occasions` `qUS5gNT0A4Cgxbux` tạo rồi bỏ, chờ xóa.)
- Workflow `DCM19IahKqTTl0sT` 88 node + 1 ghi chú, dựng từ `n8n/content-studio/build.mjs`.
- Skill Hermes `opalina-fb-content`, `opalina-event-visual`, `hermes/install.sh`.
- Lịch dịp: `scripts/gen-occasions.mjs` chạy chính `holidays()` của telebot-shop → `data/occasions.json` (109 dịp).

**Chạy thử bằng tay**
- Exec 931841 (dây chuyền bướm ngọc trai, ảnh banner có người mẫu, chế độ ảnh nhẹ): Hermes nhận đúng #2859 (confidence 0.99, có đọc ảnh, 43 giây), giá 2.990.000đ đúng web, link đúng; ảnh sửa 35 giây. **Lỗi phát hiện:** prompt cũ "no people" làm model dựng lại ảnh đeo thành ảnh trải phẳng → sửa prompt giữ bố cục/người mẫu, ra ảnh theo hướng ảnh gốc.
- Exec 931865 (nhẫn Garnet #1523, 2 ảnh, dịp Giáng sinh): đúng mẫu, giá 1.994.000đ, ảnh 1024x1536 giữ nguyên nhẫn và bố cục, thêm cành thông/quả đỏ/đèn ở mép. Hermes 129 giây vì phải đọc ảnh 1706x2560 → sửa khớp tên theo độ hiếm từ (IDF) để ít phải gửi ảnh; tăng timeout Hermes lên 240 giây; hashtag bỏ dấu.
- Thử node "FB: tải ảnh lên (ẩn)" bằng workflow tạm với `temporary=true`: Graph trả id ảnh, đã xóa ngay (DELETE success).
- Hai node Telegram gửi báo "Node does not have any credentials set" (đúng, chưa có bot).
- Exec 931911 (sau khi sửa khớp tên): nhẫn Garnet khớp chắc #1523 không cần đọc ảnh, Hermes 8,5 giây, ảnh 30 giây, hashtag không dấu.
- Exec 931917: trigger lịch 5 phút khi không có bài: dừng ở `Đăng: chọn bài`, không lỗi.
- Exec 931920: bật tạm `dryRunPost: true`, đặt bản nháp thử thành `scheduled` quá giờ → khóa `posting` (attempts 1) → `posted` với id `DRYRUN-…`, các cột khác giữ nguyên (upsert từng phần không xóa cột). Đã trả `dryRunPost: false`. versionId cuối: `727b7f50-69ea-445b-b141-482b1601a25c`.
- Dọn: xóa workflow tạm `nPUVxG2ciHpyi17L`, xóa Data Table `content_occasions`.
- Repo `tnfsmith/opalina-n8n-hermes-fb` chưa có và phiên này không tạo được repo (GitHub 403) → đẩy tạm nhánh `content-studio` của `tnfsmith/opalina-fb-cskh`, thư mục `content-studio/`.
- 18:30: anh tạo repo `opalina-n8n-hermes-fb`, bot + credential "Telegram Opalina Content Bot" (8 node), Publish (versionId `dd178260-1687-4a50-bf90-238f56f495cc`). Mã chuyển từ nhánh tạm sang repo này. `hermes/install.sh` chỉ cài vào thư mục skills của đúng profile.

## 22/12/2026 00:05 VN — Hermes · album hỗn hợp và chống đăng lại
- Bản live trước sửa `6623501c-d46d-4a3b-8a94-8a76087c8871`. Ba execution 934188–934190 ghi cùng media group nhưng cả ba gửi menu. 934234 đăng video; 934265 Viết lại đã biến `posted` về `review` và xóa ID; 934270 đăng lại video. Nhánh cũ luôn lấy video đầu. 934195 còn nhận sai lắc tay thành dây chuyền #2859 do trùng cụm ngọc biển 8 li.
- Giữ chỗ trước khi tải, đọc lại bảng sau 4 giây, một menu theo chat/album, cập nhật có điều kiện. Chọn ảnh, video hoặc tách hai caption/ID; duyệt và đặt lịch riêng. Chặn đăng bản trộn, khóa đăng theo trạng thái và phiên bản dòng; không upsert lại bài đã đóng. Không sửa bài cũ trên Page.
- Lọc loại trang sức trước khi chấm điểm, chỉ lấy giá và link từ danh mục. Hai skill 1.1.0 ở profile `opalina_cskh`: hook cụ thể, emoji gắn sản phẩm, nhịp riêng theo định dạng, nét cọ ánh xà cừ ở góc trống. Đồng bộ cả prompt trực tiếp của n8n. Giữ các chỉnh sửa live: ảnh high, timeout chính 600 giây, Hermes 4096 token, credential, lịch, webhook, ACL và `dryRunPost`.
- Bản **draft** `987793b4-9b7c-4898-b20a-8d86729e5a42` (112 node), lưu bằng `publishIfActive=false`. Kiểm tra đọc lại, không Publish. Chạy thử bằng tay 934523 thành công đến xem trước; hai node gửi tới chat `test` báo `chat not found` đúng dự kiến. Không có node Facebook chạy.
- QA cách ly (đã dọn workflow và hai Data Table thử): 934552 dùng lại tư liệu thật đã có trên R2, một menu hỗn hợp, hai nháp khác caption, không gắn nhầm sản phẩm. 934570 tải hai file ảnh, 934572 tải một video, dừng trước Facebook. 934582–934584 mô phỏng ba update đồng thời với bước tải file giả lập, chỉ một menu. 934595 phát lại update video: dừng ở kiểm tin mới. Không thử đăng Page thật. 11 test offline qua; linter hai skill sạch.

## 22/12/2026 07:57 VN — Hermes · phát hành bản sửa album
- Anh Thái xác nhận Publish và push GitHub. Đã phát hành `987793b4-9b7c-4898-b20a-8d86729e5a42` thay `6623501c-d46d-4a3b-8a94-8a76087c8871` cho workflow `DCM19IahKqTTl0sT`. Commit mã nguồn `a35d799`.
- Kiểm tra sau phát hành: `published`, `activeVersionId` khớp `versionId`, 112 node và đồ thị live khớp bản đã thử, các trigger đã kích hoạt. Build tái lập, hai skill khớp profile, 11/11 test qua. Không đăng bài Facebook trong lần phát hành này. Chờ kiểm tra album mới từ Telegram.

## 22/12/2026 09:03 VN — Hermes · chờ mô tả, chọn giọng và ghép bìa
- Đã Publish `fb343593-1ff0-4297-947d-27406ac2f31f` thay `987793b4-9b7c-4898-b20a-8d86729e5a42`, commit `103f317`. Xác minh 137 node, cấu hình, credential Telegram, đồ thị, phiên bản live và trigger. Giữ nguyên workflow CSKH và trạng thái các bài thật.
- Nguyên nhân: 938100 soạn khi không có ghi chú, 938115 soạn chữ thành bài riêng. Giờ chờ 1–2 dòng rồi gắn vào đúng bộ; Reply, `/mota`, `/sua` và menu Viết lại. Tham khảo mô tả Woo và bài WordPress theo từng lần viết. Hai skill 1.2.0. Ghép hai ảnh gốc bằng Edit Image v2; cache theo dịp, không vẽ lại sản phẩm, không đưa ảnh vào nhánh đăng video.
- 19/19 test offline đạt. QA tách biệt: 938329 hỏi và gắn ghi chú; 938345 đọc hai ảnh lắc tay, 33 sản phẩm, 5 trích đoạn, tạo hai nháp riêng; 938352 viết lại Quà tặng; 938370 đổi mô tả và dịp Valentine chỉ trên nháp ảnh; 938403 kiểm JPEG 1440×1080 đủ hai góc. Đã dọn workflow và hai bảng QA.
- 938405 chạy thủ công bản cuối, Hermes nhận đúng nhẫn #1523, ghép bìa, lưu nháp, không có node Facebook. Hai node Telegram thử báo chat test không tồn tại như dự kiến. Chưa kiểm gửi thật từ người dùng sau khi Publish.

## 22/12/2026 11:09 VN — Claude (claude.ai/code) · bìa ghép có logo, đăng sản phẩm lên website
**Vì sao:** anh Thái nhờ (22/12 10:25): ghép nhiều ảnh làm bìa phải hiểu là ảnh bìa MỚI + ảnh gốc, bìa đẹp hơn và có logo; mẫu chưa có trên opalina.vn thì đăng lên web đúng chuẩn bài và SEO; skill Hermes theo chuẩn đó.
**Đổi gì (nhánh `claude/project-thread-jg6gip`, chưa đẩy lên n8n, live vẫn `fb343593`):**
- Bìa: bộ vẽ thuần JS (`code/ve-bia.js`, `code/bia.js`, `45-bia-dung.js` thay `45-bia-ghep.js`), 3 kiểu (🧩 thiệp, 📰 tạp chí, 🎉 lễ hội) × 16 dịp (`data/cover-kit.json`), chữ tiếng Việt từ nét vector (`data/cover-font.json`, OFL 1.1). Bìa ghép/dịp lễ là ảnh thêm, đăng kèm đủ ảnh gốc (tối đa 10). Mọi bìa có logo ở góc trống (`data/logo.json`, hiện là bản TẠM). Model ảnh lỗi thì dùng ảnh gốc + logo và báo lý do. Khóa cache mới `v3_…`. Bối cảnh dịp trong `data/theme-kit.json` phong phú hơn.
- Website: nhánh "Web: …"/"WP: …" (47 node mới, tổng 184): mời đăng khi nháp không khớp mẫu, `/web <ID>`, rút dữ kiện + hỏi phần thiếu, dựng bài theo `data/web-standard.json` (rút từ 33 sản phẩm), Hermes chỉ viết phần riêng và bị lọc, tệp HTML xem trước, nút Đăng/Lưu nháp/Viết lại/Bỏ. Đăng: tìm SKU → ảnh gốc lên thư viện → sản phẩm nháp → phân loại (gộp theo SKU) → kiểm → công khai → gắn giá + link vào bài FB đang chờ. `webReady` + `dryRunPost` chặn ghi thật.
- `scripts/n8n-push.js`: tự gắn credential WordPress API (tên có "Opalina") và bật `webReady`; không có thì tắt node `WP: …` để vẫn Publish được; giữ `dryRunPost` đang chạy. Tên workflow: "▶️ Opalina: Content Studio Page (Telegram → Facebook + Post Website)".
- Skill: `opalina-web-product` 1.0.0 (mới, tham chiếu sinh bằng `scripts/gen-web-skill.mjs`), `opalina-event-visual` 1.3.0 (bìa mới + ảnh gốc, logo, prompt mới khớp code), `opalina-fb-content` 1.3.0; `install.sh` cài 3 skill. `scripts/gen-logo.mjs` sinh logo từ PNG.
**Đã kiểm:** `node --test scripts/test-studio.mjs` 36/36 (17 bài mới: bìa, logo, web, skill khớp prompt). Chạy workflow.json thật trên n8n 2.50.17 cục bộ với Telegram/R2/9router/Hermes/WordPress/Facebook giả lập: album 3 ảnh → nháp; ba kiểu bìa ghép + dịp lễ + model lỗi; đăng FB 4 ảnh (bìa + 3 gốc) kèm giá/link web; đăng nhẫn Garnet (10 size) và mặt dây Moissanite (mặt/dây/2 combo); WordPress 401; lỗi phân loại giữa chừng rồi Lưu nháp và Đăng tiếp không trùng; trùng SKU; push script có/không credential; Publish được khi node WP tắt. So bộ dựng với 26 bài thật: tên + SKU khớp (trừ 2 dây chuyền ngọc trai), bài mẫu của anh ra đúng slug và SKU `OPL-E4-MSW-4`. Sau khi anh mở mạng: thay logo tạm bằng logo thật trên opalina.vn (`scripts/gen-logo.mjs`, 360 px, hex); trên nền tối nâng màu thành vàng sáng vì màu gốc chỉ tương phản ~2,5:1, dựng lại bìa bằng ảnh sản phẩm thật của web (dây chuyền bướm ngọc trai, bông tai 3 cánh): logo rõ, không đè sản phẩm. Chưa đẩy lên n8n thật.

## 22/12/2026 11:49 VN — Claude (claude.ai/code) · lưu bản Post Website lên n8n (chưa Publish)
- Anh Thái nhờ đẩy workflow. Trước khi đẩy: bản trên n8n đúng `fb343593`, dây nối khớp commit `cbf27a0`, node chỉ khác ID người dùng, khóa 9router và giá trị mặc định n8n tự lược.
- Đẩy bằng `scripts/n8n-push.js` qua trình duyệt của anh: bản nháp `9fc0d65b-42ce-4f7a-977c-f9c3732e525b`, 184 node, 234 dây nối. Đọc lại: code khớp repo (trừ Cấu hình), 18 node Telegram, 10 R2, 2 Hermes, 6 WordPress đủ credential; giữ 2 người dùng, `dryRunPost: false`; `webReady: true`. `activeVersionId` vẫn là `fb343593`. Không sửa workflow CSKH.
- `n8n-push.js` giờ gộp cài đặt workflow đang có trên n8n (ví dụ `availableInMCP`) thay vì ghi đè. Chưa thử credential WordPress với web thật.

## 22/12/2026 13:30 VN — Claude (claude.ai/code) · giá và ưu đãi, kênh mua hàng, kho mẫu, menu đồng bộ (Publish `df0ac954`)
**Vì sao:** anh Thái nhờ (22/12 12:43): kênh mua hàng có link và dễ thêm bớt; bài Facebook hay hơn và chọn model; nổi bật sale/hot/ngày đôi/tri ân trên bìa và bài theo đúng chữ anh gõ; nút soạn bài website bị mất khi bấm menu khác; lưu mẫu để đăng lại; xong thì Publish và merge.
**Đổi gì:**
- Luật giá (anh chốt 12:44–12:46): giá ghi kèm mức giảm là giá thu về, niêm yết = giá đó cộng phần trăm, số giảm in ra tính từ hai giá. Một chỗ duy nhất đọc giá: `code/uu-dai.js`, dùng cho bài, bìa, bài web. AI đọc lại để đối chiếu, chỉ dùng khi luật không đọc được và có cảnh báo.
- Bìa: dải giá + con dấu giảm giá vẽ bằng JS, chừa chỗ riêng; thêm dịp Tri Ân Khách Hàng, Mùa Tạ Ơn; đổi giá không gọi lại model ảnh.
- Kênh mua hàng `kenh`, `linkTrongBai`, `modelViet` ở node Cấu hình; script đẩy giữ giá trị trên n8n.
- Menu: mọi thao tác đi về một chỗ dựng tin xem trước nên luôn đủ nút. Trước đây lời mời đăng web là tin riêng chỉ gửi một lần khi soạn. Nút 🌐 đổi nhãn theo tình trạng bài web, có Về bài Facebook, Cập nhật bài web khi giá đổi.
- Kho mẫu (`/kho`, `/lich`, `/xem`), 💾 Lưu, ♻️ Dùng lại, ↩️ 5 bản trước, 📅 hẹn ngày giờ, ✏️ gỡ lịch để sửa. Dữ liệu ở cột mới `meta_json`.
- Viết bài: đề bài mới, gọi thẳng `cx/gpt-6.3-astra`, lỗi thì qua Hermes. So model: docs/CONTENT-MODEL.md.
- Sửa lỗi cũ tìm ra khi thử: không đọc được ảnh gốc trên R2 thì vẫn gọi model ảnh với yêu cầu trống (có thể ra ảnh sản phẩm bịa). Giờ dừng và báo. Lệnh `/…` gõ sai không còn bị ghi thành mô tả sản phẩm.
- Skill: `opalina-fb-content` 2.0.0 (đề bài chép tự động bằng `scripts/gen-fb-skill.mjs`), `opalina-event-visual` 1.4.0, `opalina-web-product` 1.1.0.
**Đã kiểm:** 48/48 test offline. Chạy workflow.json trên n8n 2.50.17 cục bộ với dịch vụ giả lập: soạn ảnh, tách ảnh/clip, đổi 6 kiểu bìa, đổi giá bằng nút và bằng chữ, bài web soạn/thiếu tin/cập nhật/đăng, kho, dùng lại, bản trước, hẹn/gỡ/đăng theo lịch, Facebook từ chối rồi thử lại, 9router hết quota chuyển Hermes, model ảnh lỗi, bản nháp cũ không có `meta_json`, mất ảnh gốc, bấm nút cũ của bài đã đăng. Trên n8n thật: exec 940287 "Chạy thử bằng tay" 53 giây, model mới đọc được ảnh, nhận đúng nhẫn #1523, bìa và bài cùng in 3.000.000đ / 3.900.000đ / 23%, không gọi Facebook. Chưa đăng bài thật nào từ bản này.
**Đẩy:** `csPush` thêm cột `meta_json`, giữ 2 người dùng, `dryRunPost: false`, `webReady: true`; đọc lại 222 node, 286 dây nối, code khớp repo trừ Cấu hình. Publish 13:25, `activeVersionId` = `df0ac954-0712-4202-a27b-e63b7ddb6e65`.

## 22/12/2026 15:50 VN — Claude (claude.ai/code) · luật giá mới, gõ thẳng vào bài đang mở, 82 kiểu trang trí (Publish `ab8aaebf` 15:45)
**Vì sao:** anh Thái báo (22/12 14:55, kèm 5 ảnh): mẫu trong kho chưa có giá, bấm 💸 rồi gõ "3tr 30%" thì bot không hiểu và hỏi lặp lại; bìa ghi giảm 23% trong khi anh yêu cầu 30%; cần thêm nhiều kiểu trang trí đẹp theo dịp, bài viết thúc mua hơn, skill và model chuẩn. 14:58 anh chọn "Ghi -30% nổi bật, giá gốc khoảng 4,29 triệu". 14:59: tiết kiệm nhiều tiền thì ghi số tiền, ít thì ghi phần trăm.
**Nguyên nhân:**
- Hỏi lặp lại: bot chỉ nhận giá khi anh **bấm trả lời** đúng tin bản nháp. Anh gõ thẳng vào chat nên câu đó bị coi là mô tả cho mẫu mới, bản nháp đang mở bị quên.
- 23%: đợt 2 hiểu "3tr 30%" là cộng thêm 30% vào giá thu về (3.900.000đ), rồi in mức giảm tính từ hai giá đó. Đúng số học nhưng sai ý anh.
- Dấu gạch dưới trong @opalinasell_bot bị nuốt: node Telegram mặc định gửi Markdown. Chỉ hỏng ở tin xem trước, bài Facebook không ảnh hưởng.
**Đổi gì:**
- `code/uu-dai.js` luật số 2 (`LUAT_GIA`): số tiền gõ là giá khách trả, phần trăm gõ là phần trăm in ra, giá gốc = giá / (1 − %) làm tròn lên chục nghìn. Hiểu thêm "30% 3tr6", "3tr6 -30%", "890 30%", "tiết kiệm 900k giá 3tr", "3tr giảm 30". Ba số không khớp thì chỉ in tiền và báo. Con số in to theo `nguongGhiTien` (500.000đ, ở Cấu hình, script đẩy giữ giá trị trên n8n).
- Bài đang mở: `14-nho-ban-dang-mo.js` ghi dòng `focus`, `13-ghep-mo-ta.js` áp chữ gõ thẳng vào đúng bài, dùng chung `sua-bai.js` với cách bấm trả lời. Bấm 30% khi chưa có giá thì bot nhớ, chỉ cần gõ "3tr". Bài trong kho hoặc đã đăng: gõ giá là tự có bản nháp mới. Bài web cũng nhận chữ gõ thẳng.
- Bài soạn theo luật cũ: tính lại và dựng lại bìa khi mở; nút Đăng trên tin cũ bị chặn và hướng dẫn `/xem`.
- Trang trí: `data/theme-kit.json` thêm `kieu`, `mua`, `tranh` cho từng dịp; `code/hoa-tiet.js` 29 họa tiết mới; `code/kieu.js`; nút 🎀 và gõ tên kiểu; mỗi nháp mới một kiểu. Thêm dịp Vía Thần Tài, Thất Tịch, Vu Lan. Dải giá và con dấu vẽ lại.
- Viết bài: đề bài 13 luật theo mạch thuyết phục, cam kết có nguồn trên web, phong tục và thói quen mua theo dịp. Token: 9router 16.000, Hermes 8.192; bài bị cắt (`finish_reason: length`) thì chuyển Hermes. Model giữ `cx/gpt-6.3-astra`.
- Telegram gửi HTML có thoát ký tự ở mọi node gửi chữ.
- Skill: `opalina-fb-content` 3.0.0, `opalina-event-visual` 2.0.0, `opalina-web-product` 1.2.0. `scripts/gen-fb-skill.mjs` sinh thêm bảng giá mẫu, `dip-le.md`, `kieu-trang-tri.md`, `occasions.md`. Tài liệu mới: `docs/DIP-LE.md`.
**Đã kiểm:** 55/55 test offline, gồm đúng các câu trong ảnh anh gửi và vẽ thử mọi dịp × mọi kiểu. Chạy workflow.json trên n8n 2.50.17 cục bộ với dịch vụ giả lập: kho → ♻️ Dùng lại hoặc 👁 Xem → 💸 → "3tr 30%"; "30% 3tr6"; "3tr6 30%, quà giáng sinh rực rỡ"; 30% rồi "3tr"; "40%"; "bỏ sale"; đổi kiểu bằng nút và bằng chữ; tách ảnh/clip; bài web; đăng ngay và đăng theo lịch (Facebook giả lập nhận đúng chữ và đủ ảnh). Trên n8n thật: exec 941269 và 941294 "Chạy thử bằng tay" 35 giây, model thật, bài và bìa cùng in 3.000.000đ / 4.290.000đ / 30%, không node lỗi, không gọi Facebook. Chưa đăng bài thật nào từ bản này; chưa gõ thử trên Telegram thật.
**Đẩy:** `csPush` giữ 2 người dùng, `kenh`, `linkTrongBai`, `modelViet`, `dryRunPost: false`, `webReady: true`. Đọc lại 227 node, 296 dây nối, code khớp repo trừ Cấu hình. Trước khi đẩy bản live đúng `df0ac954`, không ai sửa tay. Không sửa workflow CSKH.
**Publish:** 15:45, anh Thái chọn "Bật ngay" trên thẻ hỏi. Đọc lại `activeVersionId` = `ab8aaebf`, 227 node, đủ 4 trigger đang bật. Cần quay lại thì chọn bản `df0ac954` trong lịch sử phiên bản n8n.

## 22/12/2026 20:50 VN — Claude (claude.ai/code) · dashboard content.opalina.vn, giai đoạn 1 chỉ xem (chưa triển khai)
**Vì sao:** anh Thái duyệt plan dashboard (22/12 20:31), chọn "Duyệt, thêm mật khẩu".
**Đổi gì:** thêm `dashboard/` (Worker `opalina-content`: Tổng quan, Bài viết, Lịch đăng, Kho mẫu, Bài website, Dịp lễ, Hướng dẫn), `n8n/content-dashboard/` (workflow chỉ đọc), `scripts/n8n-push-dashboard.js`, `docs/DASHBOARD.md`. Khác plan ở hai chỗ: có D1 để giữ tài khoản và phiên (vì thêm mật khẩu riêng), khóa R2 chỉ cần quyền đọc ở giai đoạn này. Không sửa workflow của bot, không sửa telebot-shop.
**Đã kiểm:** 16/16 test (Worker chạy thật trong workerd với Access, n8n, R2 giả; so danh sách và bìa với node `Kho: dựng trang` của bot). Workflow đọc và script đẩy chạy trên n8n 2.50.18 cục bộ: tạo, cập nhật, Publish, sai khóa bị từ chối, không lưu lượt chạy. Xem mọi màn hình trên máy tính và điện thoại, nền sáng và tối.
**Chưa kiểm:** Access, D1, R2 và n8n thật; làm khi cài đặt theo docs/DASHBOARD.md.

## 22/12/2026 20:50 VN — Claude · Rà kho (chỉ báo cáo) và chặn lưu trùng
Anh Thái yêu cầu 20:20: dọn tài nguyên thừa trong bảng dữ liệu và R2, không xóa nhầm, không làm trùng, vẫn dùng lại được. Duyệt bản phác thảo 20:31 ("Duyệt như khuyến nghị"): làm bản chỉ báo cáo trước.
**Vì sao phải đếm theo file:** bài đã hủy `D2612221154i21` có ảnh gốc đang được một bài đã đăng và một bản nháp ♻️ dùng. Xóa theo bài là mất ảnh.
**Đổi gì:**
- `code/don.js` (`raKho`, `chuRaKho`): đếm người dùng từng file, chia nhóm, tính hạn giữ theo `giuNgay` ở Cấu hình. Lệnh `/don` và lịch 9h thứ Hai. Không có node xóa.
- Chặn lưu trùng: MD5 của file, cột mới `ma_file` trong `content_inbox`, `code/15-file-co-san.js`. Tin nhận ảnh báo 🔁 và ID thiết kế cũ.
- Bỏ khỏi kho ghi thời điểm vào `an`. Soạn bài: cùng một file gửi hai lần trong bộ chỉ tính một.
- Tải file từ Telegram và lưu R2 tự thử lại tối đa 3 lần. Lúc 20:37 một album thật 4 ảnh + 1 clip gửi cho bot, một ảnh đứt kết nối khi tải (exec 943428) làm cả bộ bị báo "Tải tư liệu chưa đủ". Đăng Facebook và WordPress vẫn không tự thử lại.
- `scripts/n8n-push.js`: tự thêm cột `ma_file`, giữ `giuNgay` đang chạy. Tài liệu mới `docs/DON-KHO.md`; bỏ khuyến nghị lifecycle theo tuổi file.
**Đã kiểm:** 62/62 test offline (7 test mới). n8n 2.50.17 cục bộ với dịch vụ giả lập: gửi lại ảnh, clip, album 2 ảnh + 1 clip (không tải thêm file nào), gửi lại sau `/bo`, soạn bài từ file dùng lại, tải R2 lỗi (không ghi `ma_file`), chạy thử bằng tay hai lần, `/don` với kho nhiều trang, R2 từ chối (báo cáo dừng, không phân loại), lịch thứ Hai có và không có `notifyChatIds`, script đẩy giữ cấu hình.
**Trên n8n thật:** lưu bản nháp `14c9794b` (238 node, chưa Publish, live vẫn `ab8aaebf`; đọc lại code, dây nối, node S3 khớp repo, Cấu hình giữ nguyên), thêm cột `ma_file` vào `content_inbox`. Trước khi lưu, bản live khớp repo từng node. Exec 943511 chạy nhánh lịch rà kho trên R2 và bảng thật, dừng ở `Dọn: báo cáo`, không gửi tin: 60 file 41,4 MB; đang dùng 4 file; chưa có gì hết hạn giữ; 25 file trùng nội dung 22 MB.
**Publish:** 20:57, anh Thái chọn "Bật và gộp ngay" trên thẻ hỏi. Trước đó exec 943552 "Chạy thử bằng tay" trên n8n thật 75 giây, 62 node, chỉ lỗi 2 node gửi Telegram như thường lệ, `ma_file` ghi đúng, không gọi Facebook hay WordPress. Exec 943572 gửi lại đúng 2 ảnh đó: nhận ra trùng cả hai, không lưu thêm. Đọc lại `activeVersionId` = `14c9794b`. Cần quay lại thì chọn bản `ab8aaebf` trong lịch sử phiên bản n8n.

## 22/12/2026 21:50 VN — Claude (claude.ai/code) · dashboard content.opalina.vn giai đoạn 1 đã live
**Vì sao:** anh Thái chọn "Merge và cài cùng em" trên thẻ hỏi lúc 20:56. Anh tự tạo và dán khóa.
**Đã làm:** merge PR #4; tạo Worker, D1, ứng dụng Access rồi mới gắn tên miền; đẩy và Publish workflow đọc `AZl29nIQmdXptwSB`. Bốn khóa ban đầu nằm ở dạng Text trên Cloudflare, đã đổi sang Secret. Workflow của bot không bị sửa.
**Đã kiểm trên trang thật:** chưa đăng nhập thì mọi đường dẫn (cả `/app.js`, `/api/ds`) bị chuyển sang Google; webhook đọc trả 403 khi thiếu hoặc sai khóa và không lưu lượt chạy. Web hiện 11 bài, bằng đúng 20 dòng trong bảng trừ 9 dòng chạy thử. Mở cả 11 bài: mọi ảnh và clip tải được. Xem đủ Tổng quan, Bài viết, một bài đã đăng, Lịch, Kho, Dịp lễ, Bài website.
**Chưa kiểm:** email ngoài danh sách; màn Bài website với dữ liệu thật (chưa có bài web nào).

## 22/12/2026 22:40 VN — Claude (claude.ai/code) · dashboard giai đoạn 2: sửa, hẹn giờ, đăng bài từ web
**Vì sao:** anh Thái chọn "Làm giai đoạn 2" lúc 21:49: dựng trên bản nháp, chạy thử không đăng thật, bot giữ nguyên tới khi anh cho bật.
**Đổi gì:**
- Bot (238 → 262 node): thêm `Dash: nhận lệnh` (Execute Workflow Trigger), các cửa `Dash? …` trước node gửi Telegram, `Dash: kết quả` ghi bảng `content_lenh`. Đường đăng Facebook không đổi. Lệnh Telegram đi đúng dây cũ, chỉ thêm một cửa kiểm.
- `code/dash.js` (so mốc sửa trước khi làm), `code/luat-chu.js` (tách từ `32-kiem-bai.js`, dùng chung cho lời sửa tay), `code/120-dash-ket-qua.js`. Lệnh mới `sl` sửa thẳng lời bài.
- Cổng `n8n/content-dashboard/workflow-lenh.json`, danh sách lệnh `data/lenh-web.json`, Worker `src/lenh.js`, giao diện `public/nut.js`.
- `Gọi bot` phải để chế độ `each`: ở `once` kèm nhánh lỗi, n8n 2.50 làm rỗng mảng vừa đưa đi nên bot chạy mà không có lệnh.
**Đã kiểm:** 67/67 test workflow, 25/25 test Worker. n8n 2.50.18 cục bộ với Telegram, Facebook, R2, model giả: 14 lệnh so web với Telegram ra cùng dòng dữ liệu (kiểu trang trí tự chọn khác nhau vì suy từ mã bài); bấm đăng ba lần liền và web cùng Telegram bấm đăng: đều một bài; bài vừa sửa ở Telegram thì web dừng; gõ "3tr 30%" trên Telegram vẫn vào bài đang mở; sai khóa 403; bot tắt thì báo và không đổi gì. Trang thật bằng Chromium trên máy tính và cỡ điện thoại, kể cả máy đặt múi giờ khác.
**Lúc viết mục này:** chưa kiểm n8n thật, Facebook thật; bản live của bot vẫn `14c9794b`.

## 22/12/2026 22:35 VN — Claude (claude.ai/code) · bật dashboard giai đoạn 2
**Vì sao:** anh Thái chọn "Bật giai đoạn 2" lúc 22:23.
**Đã làm:** đẩy và Publish bot `f89b7f8b` (262 node; trước khi đẩy bản live khớp repo, sau khi đẩy đọc lại khớp từng node, Cấu hình và credential giữ nguyên), tạo bảng `content_lenh` `RVhdKrdfMHdLV1bn`; Publish workflow đọc `0ceda843`; merge PR #7, Worker tự triển khai; tạo và Publish cổng ra lệnh `3kNg0DVbPRs2RBSh` (`2622aa71`).
**Đã kiểm trên trang thật:** gọi cổng thiếu khóa và sai khóa đều 403. Dùng lại một mẫu đã đăng thành nháp `D2612222230c3677`, đổi giá "3tr 30%" (giá gốc 4.290.000đ), đổi sang bìa tạp chí, sửa lời, viết lại bằng AI, rồi hủy: 6 lệnh đều xong (944253, 944264, 944285, 944298, 944309, 944341), lâu nhất 36 giây. Lượt chạy lưu lại không chứa khóa. Lịch 5 phút của bot chạy tốt trên bản mới. Số bài đã đăng không đổi.
**Chưa kiểm:** hẹn giờ và đăng Facebook thật từ web; chưa có tin Telegram nào gửi vào bản mới.

## 23/12/2026 02:00 VN — Claude (claude.ai/code) · dashboard giai đoạn 3: soạn bài mới từ web (chưa bật)
**Vì sao:** anh Thái đặt lịch làm giai đoạn 3 lúc 1:21 ngày 23/12. Dựng và chạy thử trên n8n riêng, bot và trang thật chưa đổi.

**Đổi gì**
- Trang: màn Soạn bài mới (thả ảnh, clip, xếp thứ tự, mô tả, giá, dịp, bài ảnh/bài video/tách hai bài), danh sách bộ đang chờ kể cả bộ gửi từ Telegram. Worker nhận tệp và chuyển thẳng lên R2 bằng khóa ghi riêng.
- n8n: workflow thứ ba "Opalina: Content Dashboard (soạn bài)" (15 node). Hai workflow cũ của dashboard không đổi.
- Bot (262 → 270 node, kể cả ghi chú): nhận lệnh theo số bộ, nhánh gửi menu của bộ web sang Telegram, bộ web chưa gửi sang chat thì không bị chữ gõ, `/dip`, `/bo` đụng tới. Chữ bổ sung cho bộ xếp theo lúc ghi để dòng sau thắng dòng trước.

**Đã thử (n8n thật chạy trong máy; Telegram, Facebook, R2, AI là bản giả):** cùng bộ từ web và từ Telegram ra cùng bài; web soạn bộ Telegram và ngược lại; ảnh trùng hai chiều không lưu lần hai; tách hai bài; clip 90 MB lên kho và đăng; rớt mạng giữa chừng và mất câu trả lời đều chỉ ra một bộ; 14 lệnh của giai đoạn 2 vẫn khớp Telegram. Màn hình thử ở máy tính, điện thoại, nền tối.

**Chưa thử:** R2 thật với khóa ghi, ảnh HEIC từ iPhone, AI viết bài thật từ bộ web.

**Quay lui:** docs/DASHBOARD.md, mục Giai đoạn 3.

## 23/12/2026 08:40 VN — Claude (claude.ai/code) · bật dashboard giai đoạn 3
**Vì sao:** anh Thái nhắn "Tiếp tục thực hiện giai đoạn 3 ngay" và đã dán khóa ghi R2.

**Đã làm:** đẩy và Publish bot `2d5a96f3` (270 node; trước khi đẩy bản live khớp repo, sau khi đẩy đọc lại khớp từng node, Cấu hình và credential giữ nguyên); merge PR #9, Worker tự triển khai; tạo và Publish cổng soạn bài `FhAdHHM8xEd4qTYg` (`72983cee`).

**Đã thử trên trang thật:** một ảnh và một clip 5 MB từ web lên R2, bot soạn xong sau 58 giây (bản nháp `D2612230834i44`, đã hủy), không đăng Facebook. Hỏi lại đúng hai tệp đó thì kho báo đã có. Gọi cổng không có khóa bị chặn 403. Lịch 5 phút của bot chạy bình thường, webhook Telegram vẫn nhận.

**Chưa thử thật:** nút Gửi sang Telegram, HEIC từ iPhone, clip gần 99 MB. Hai tệp thử `inbox/2026/12/w546d…mp4`, `wb433…jpg` còn trên R2.

**Bẫy khi đẩy bằng bản vá:** dựng lại workflow từ bản live phải giữ `credentials` của node cũ; thiếu thì node R2 và Hermes mất khóa mà phép so nội dung không thấy. So thêm credential trước khi Publish.

## 23/12/2026 10:10 VN — Claude · dashboard giai đoạn 4: bài website từ web (chưa bật)
- Bốn lệnh `w`, `wd`, `wp`, `wx` đi chung đường lệnh của giai đoạn 2. Cột `bai` trong `data/lenh-web.json` ghi lệnh nào dùng cho loại bài nào; cổng ra lệnh tự lấy mã gốc của mẫu khi soạn từ bài Facebook. Trang có ô điền thông tin, xem trọn bài, SEO, phân loại, lỗi, và hỏi lại trước khi lưu nháp hay đăng.
- **Sửa lỗi có sẵn của bot:** đã lưu nháp WordPress rồi sửa số li hoặc loại đá thì SKU đổi, bot chỉ tìm theo SKU mới nên sẽ tạo sản phẩm thứ hai. Thêm node `WP: nháp đã có` tìm theo số sản phẩm đã lưu. `Web: thêm bài` chuyển sang ghi theo mã bài, để hai nơi cùng bấm soạn không sinh hai dòng.
- Menu trái kéo được từ 190 đến 380 px, thu gọn còn icon, nhớ theo từng máy; nút Làm mới thành icon. Hộp xác nhận mở từ đầu nội dung thay vì cuối. Giá gốc báo trước trên trang làm tròn đúng như bot.
- Thử trong máy bằng n8n 2.50.18 với WordPress, Telegram, R2 giả: thiếu thông tin, điền đủ, lưu nháp hai lần, đổi số li, đăng, hỏng giữa chừng rồi bấm lại, web và Telegram cùng bấm đăng, bỏ rồi soạn lại, nhánh Telegram như cũ. Chưa thử với WordPress thật.
- Bot 271 node. Khi bật cần đẩy ba workflow: bot, cổng đọc, cổng ra lệnh.

## 23/12/2026 10:15 VN — Claude · bật giai đoạn 4
Theo lựa chọn "Bật và thử một nháp" của anh Thái lúc 10:03.
- Publish bot `2a117161` (271 node), cổng đọc `10a231a3`, cổng ra lệnh `1f36ecc3`; merge PR #11, Worker tự triển khai. Trước khi đẩy, ba bản live khớp repo; sau khi đẩy đọc lại khớp từng node, Cấu hình và credential giữ nguyên.
- Lần này không dùng `csPush`: vá thẳng lên bản live (chỉ đổi node có khác, mọi thứ khác lấy nguyên từ n8n, `WP: nháp đã có` dùng credential của `WP: tìm SKU`). Cách này không thể làm rơi credential như lần đẩy đầu của giai đoạn 3.
- Thử thật từ content.opalina.vn: soạn bài website từ bài Facebook `D2612221601c4426` (78 giây), lưu nháp WordPress số 3180 (15 giây), bấm lại: vẫn 3180, vẫn ảnh 3178 và 3179, không tải ảnh lần nữa. Nháp không hiện với khách. Lượt Telegram trong cùng thời gian chạy bình thường trên bản mới.
- Chưa thử trên web thật: sản phẩm có phân loại, nút Đăng.

## 23/12/2026 10:45 VN — Claude · dashboard giai đoạn 5: Cài đặt và Dọn dẹp (chưa bật)
**Vì sao:** anh Thái chọn "Làm giai đoạn 5" lúc 10:14: viết và thử trong máy, bot chưa đổi, chưa xóa gì.
- Bot 272 node: thêm `Cài đặt: đọc` giữa mọi lối vào và `Cấu hình`. Khóa đã lưu trên web thắng node; bảng mất hay sai thì bot dùng node như cũ. Hai nút hẹn giờ trên Telegram lấy giờ từ cấu hình, trước đây ghi cứng 11:30 và 20:00 nên đổi `postSlots` thì nhãn nút sẽ sai.
- Cổng đọc 6 node (thêm bảng cài đặt). Cổng mới `workflow-quan-ly.json` 16 node: xem, lưu cài đặt, rà kho. Không có node xóa.
- `raKho` trả thêm mã bài của từng tệp. Script đẩy tạo bảng `content_config`, giữ thêm `postSlots`, `occasionLeadDays`.
- **Lỗi bắt được khi thử:** `n8n-push-dashboard.js` cắt nhầm đoạn cấu hình sau khi node Cấu hình có phần luật chèn phía trên. Đã sửa và có test.
- Thử trong máy bằng n8n 2.50.18, Telegram, R2, AI giả: đổi kênh rồi viết lại bài, đổi giờ rồi bấm nút hẹn, đổi model, xóa hẳn bảng, R2 từ chối khóa, hai người cùng lưu (cùng mục và khác mục), tắt cổng, máy tính và điện thoại. 13 trên 14 lệnh Facebook và 22 bước bài website như trước; lệnh còn lại (`r event:tet`) lệch vì phép so của kịch bản thử gọt nhầm khi bot tình cờ chọn trúng kiểu trang trí của dữ liệu mẫu.
- Chưa thử trên n8n thật, R2 thật.

## 23/12/2026 10:50 VN — Claude · bật giai đoạn 5
Theo lựa chọn "Bật giai đoạn 5" của anh Thái lúc 10:35.
- Tạo bảng `content_config` (`R4eTmCYJxSmaulCs`); Publish bot `c1f52532` (272 node), cổng đọc `d1bb0085` (6 node), cổng quản lý mới `qRhQarKbq1RW53Bu` bản `acabacfd` (16 node, không có node xóa); merge PR #13, Worker tự triển khai.
- Vá thẳng lên bản live như giai đoạn 4. Trước khi đẩy, bot và cổng đọc khớp repo; đọc lại sau khi đẩy khớp từng node, Cấu hình và credential giữ nguyên. Gọi hai cổng không khóa hoặc sai khóa: 403.
- Thử trên trang thật: lưu "số ngày trước dịp lễ" 7 → 8, lượt chạy 10:42 của bot đọc ra 8; bấm Về mặc định, trở lại 7. Bảng còn một dòng `occasionLeadDays` với giá trị rỗng, nghĩa là dùng node Cấu hình.
- Màn Dọn dẹp với kho thật: 75 tệp (52,7 MB), 4 đang dùng, 0 hết hạn, 71 trong hạn giữ, sớm nhất 28/12. Đối chiếu riêng với hai bảng: ba bài còn sống nhắc tới 5 tệp, đúng 4 tệp đang dùng và 1 bìa đã thử. 10 tệp thuộc hai bài đã đăng nhưng đã bỏ khỏi kho.
- Sửa nhỏ trên trang: tệp trùng nội dung có khung riêng, trước đó nằm dưới tiêu đề "Trong hai bảng dữ liệu".

## 23/12/2026 11:35 VN — Claude · bot hiểu số bộ, menu mẫu đang chờ (chưa bật)
**Vì sao:** anh Thái báo lúc 11:11: gõ "Bộ #49" kèm mô tả, bot không hiểu, hỏi lặp và bắt dùng `/mota`.
**Nguyên nhân, đọc trên bảng thật:** bot chỉ nhận số bộ sau lệnh `/mota`; bộ #36 lỗi tải từ tối 22/12 vẫn tính là "đang chờ" nên bot thấy hai bộ và hỏi mãi; chữ gửi cho bộ lỗi bị nuốt im lặng; `/bo` bỏ luôn mọi bộ.
- Số bộ gõ kiểu nào cũng nhận (`Bộ #49`, `bộ 49`, `#49`, `/mota #49`, ở đầu hay cuối câu). Không rõ mẫu thì hiện menu nút: bộ ảnh, bài Facebook, bài website đang chờ; bấm là dòng vừa gõ vào đúng chỗ. `/cho` mở menu, quá 8 mẫu thì lật trang.
- Bộ tải lỗi có nút dùng phần đã nhận hoặc bỏ riêng bộ đó, không chặn bộ khác. `/bo` hỏi bỏ bộ nào.
- Đọc đủ hai giá trong một dòng (mặt và dây), in dây riêng kèm giá trọn bộ. Chép tin từ Telegram Desktop thì bỏ dòng tiêu đề.
- **Lỗi bắt được khi chạy trên n8n thử:** (1) bàn phím viết bằng một biểu thức bị n8n bỏ trắng, menu ra không có nút, nên chuyển sang 8 node theo số nút; (2) bộ vừa chọn đã đủ mô tả vẫn nuốt mô tả của bộ khác; (3) lỗi có từ trước: "bạc S925 900k" đọc thành 925.900đ.
- Bot 290 node (trước 272). Code giá dùng chung nên ba cổng dashboard đọc, soạn, quản lý cũng đổi; cổng ra lệnh giữ nguyên.
- Kiểm: 90 bài test bot, 46 bài test dashboard; chạy thật trên n8n 2.50.18 trong máy với Telegram, R2, AI giả: album lỗi, nhiều bộ, menu, lật trang, bấm hai lần cùng lúc, soạn bài, sửa giá, `/bo`.
- Chưa chạy trên n8n thật.

## 23/12/2026 13:30 VN — Claude · bật bản hiểu số bộ
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 11:33.
- Publish bot `a6f4b66d` (290 node), cổng đọc `5e98a06d`, cổng soạn `c394ab56`, cổng quản lý `1e12a9a7`; merge PR #15. Cổng ra lệnh không đổi.
- Vá thẳng lên bản live: chỉ đổi node có khác, đối chiếu mã băm từng node với repo trước khi đẩy, đọc lại sau khi đẩy khớp hết, credential và Cấu hình giữ nguyên.
- Cho đoạn mã mới đọc bảng thật (không ghi, không gửi tin): `/cho` ra đúng 5 mẫu đang chờ, "Bộ #49 …" vào đúng bài đã soạn từ bộ 49.
- Quay lại: Publish bot `c1f52532`, cổng đọc `d1bb0085`, cổng soạn `72983cee`, cổng quản lý `acabacfd`.

## 23/12/2026 14:00 VN — Claude · phân biệt giá combo và giá lẻ (chưa bật)
**Vì sao:** anh Thái báo lúc 13:43: "Mặt dây … 1tr6 30% + dây bạc xi bạch kim 550k 30%" là combo hai món, mức giảm của combo là tổng hai mức giảm, nhưng dòng đầu bài và bìa chỉ in giá mặt dây.
- `code/uu-dai.js`: nhiều món nối bằng `+` (hoặc `và`, `kèm`, hoặc danh sách dưới chữ "combo") là combo. Mỗi món tính giá gốc và mức giảm riêng rồi cộng lại: trọn bộ 2.150.000đ, giá gốc 3.076.000đ, giảm 926.000đ (30%). Hiểu cả giá chốt cho combo, một mức giảm chung, món không giảm. `LUAT_GIA` = 3.
- Một món thì in y như trước. Nhiều mẫu giá lẻ nối bằng dấu phẩy thì không cộng, không in bừa, bot chỉ cách gõ.
- Bài: "COMBO 2 MÓN · GIẢM NGAY 926.000đ", giá trọn bộ, rồi từng món. Đề bài dặn AI viết cho cả bộ. Cảnh báo "AI hiểu giá là…" không còn báo nhầm với giá tổng.
- Bìa: con dấu, giá lớn, giá gốc là của cả bộ; dải giá cao thêm một hàng ghi "COMBO 2 MÓN" và giá, mức giảm từng món. Chữ hàng này viết hoa vì font bìa chỉ đủ dấu ở chữ hoa.
- Sửa giá bài combo: `40%`, `dây 600k`, `combo 2tr`, `bán lẻ`, hoặc gõ lại cả dòng; gõ trần một số tiền thì bot nói rõ đã hiểu là giá cả bộ hay giá món chính. Trang content.opalina.vn có ô "Giá từng món".
- Bài website: phân loại Mặt dây, Dây lấy giá từng món; giá chốt combo vào phân loại Combo.
- Bản nháp soạn trước đó: mở ra (`/xem`) là tính lại chữ và dựng lại bìa cho cả bộ. Bài đã đăng giữ nguyên. Bài một món không phải vẽ lại.
- Sửa kèm: dòng riêng "dây 550k 30%" từng áp luôn 30% cho món chính ở dòng khác.
- Kiểm: 96 bài test bot, 46 bài test dashboard. So với bản đang chạy: 864 câu giá một món cho kết quả y hệt, 12 bìa một món trùng từng điểm ảnh. Chạy thật trên n8n 2.50.18 trong máy với Telegram, R2, AI giả: gửi album kèm mô tả combo, soạn bài, ghép bìa, `2tr`, `bán lẻ`, nút 20%, mở lại bản nháp cũ (ảnh và clip).
- Đổi bot, cổng đọc, cổng quản lý; cổng soạn và cổng ra lệnh giữ nguyên. Chưa chạy trên n8n thật.

## 23/12/2026 14:05 VN — Claude · bật bản hiểu giá combo
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 14:01.
- Publish cổng đọc `55c5ef26`, cổng quản lý `3f3e09c4`, bot `6ce2430f` (290 node); merge PR #16. Cổng soạn và cổng ra lệnh không đổi.
- Vá thẳng lên bản live: 25 node đổi mã (bot 23, mỗi cổng 1), mã băm từng node khớp repo, đọc lại sau khi đẩy khớp hết; đường nối, credential và Cấu hình giữ nguyên.
- Quay lại: Publish bot `a6f4b66d`, cổng đọc `5e98a06d`, cổng quản lý `1e12a9a7`.

## 23/12/2026 14:55 VN — Claude · rà lại mọi cách gõ giá combo (chưa bật)
**Vì sao:** anh Thái hỏi lúc 14:38: các trường hợp combo đã chuẩn chưa. Thử khoảng 110 cách gõ trên đúng mã đang chạy: cách gõ chính đúng hết, nhưng một số cách khác bị đọc sai mà bot không báo.
- **In sai số:** `1.600k` đọc thành 600.000đ (cả giá một món); `combo mặt dây + dây 2tr150, giá gốc 3tr076` cộng thành 5.226.000đ; `dây bạc 550k, giá gốc 790k` cộng thành 1.340.000đ; tên món một dòng, giá dòng dưới thì chỉ còn giá sợi dây; `combo mặt 1tr6 và dây 550k còn 1tr9` ra giảm 71%; `không bán kèm dây` lại giữ sợi dây, bỏ mặt dây.
- **Mất một món:** `dây 550 nghìn`, `dây 550 30%`, `dây (-30%)`; `combo mặt dây + dây 2tr150 30%` mất giá cả bộ.
- **Sửa giá khi đang mở bài combo:** `mặt dây 1tr7 20%`, `dây 600`, `dây 40%`, `trọn bộ 2tr`, `bỏ dây` nay là đổi giá, trước đó bị coi là yêu cầu viết lại. Tên món khác loại với bài đang mở thì vẫn là mẫu mới.
- Chưa chắc thì hỏi: một giá đứng sau sợi dây mà không có chữ combo, hoặc "giảm thêm 10% khi mua cả bộ" thì bot nói đang hiểu thế nào và chỉ dòng cần gõ. AI đọc giúp giá không cộng trùng giá sợi dây.
- Kiểm: 99 bài test bot, 46 bài test dashboard. So 7.488 câu giá một món với bản đang chạy: câu có đơn vị tiền chỉ khác 22 câu, là lỗi giá gốc của sợi dây vừa sửa; còn lại là câu gõ số trần (`890 30%`) trước đây không ra giá. Chạy thật trên n8n 2.50.18 trong máy: gửi album, soạn, ghép bìa, sửa giá cho combo hai món, ba món, một giá, và giá lẻ.
- Bản live lúc 14:10 do anh Thái Publish từ trình soạn: n8n tự lược các tham số trùng mặc định ở 45 node. Đã chạy thử với đúng kiểu lược đó, kết quả như cũ.
- Bài test "Chọn bộ rồi gõ tiếp" hỏng khi máy chạy chậm quá 5 giây do mốc giờ trong bài test, đã sửa mốc.
- Đổi bot, cổng đọc, cổng quản lý; cổng soạn và cổng ra lệnh giữ nguyên. Chưa chạy trên n8n thật.

## 23/12/2026 15:34 VN — Claude · bật bản sửa các cách gõ combo
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 15:32.
- Publish cổng đọc `ea1d6b14`, cổng quản lý `8a57865c`, bot `41c6f898` (290 node); merge PR #17. Cổng soạn và cổng ra lệnh không đổi.
- Vá thẳng lên bản live `e2e653d5`: 25 node đổi mã, mã băm từng node khớp repo, đọc lại sau khi đẩy khớp hết; vị trí node anh Thái đã xếp, đường nối, credential và Cấu hình giữ nguyên.
- Cho mã đang chạy đọc các nháp thật (không ghi, không gửi tin): nháp combo ra 2.150.000đ, nháp một món giữ nguyên số.
- Quay lại: Publish bot `e2e653d5`, cổng đọc `55c5ef26`, cổng quản lý `3f3e09c4`.

## 23/12/2026 16:33 VN — Claude · bìa in "COMBO 1 MÓN", mất giá mặt dây
Bìa nháp `D2612231541c2275` lúc 15:55 in 2.000.000đ, "COMBO 1 MÓN", "DÂY LẺ 600.000đ". Đọc lại lượt chạy thật thì có hai lỗi:
- 15:41 anh Thái gõ `dây 600, trọn bộ 2tr` trên một dòng. Bot coi dòng mới nhất có tên món là combo đầy đủ nên bỏ mặt dây và mức giảm. Giờ dòng nêu một món và giá cả bộ là câu sửa vào combo đang có (`mot` trong `docDongGia`, ghép ở `suaCombo` và `docUuDai`).
- 15:54 anh gõ lại cả câu mô tả đủ hai món. Bot ghi vào bộ lỗi cũ #37 thay vì bài đang mở nên bìa vẫn sai. Giờ câu có giá mà mọi chữ tả món đều có trong ghi chú của bài đang mở là sửa giá bài đó (`cungMau`, `13-ghep-mo-ta.js`).

Sửa cùng loại, tìm ra khi thử chuỗi sửa giá ngẫu nhiên:
- `dây 600 trọn bộ 2tr`, `dây 600 / combo 2tr`, `trọn bộ 2tr, dây 600` từng ra 3.600.000đ hoặc 2.600.000đ.
- Ghi chú ba dòng "mặt 1tr6 30%", "dây 600", "trọn bộ 2tr" từng ra 2.600.000đ.
- Gõ lại giá hai món mà không nhắc phần trăm thì giữ mức giảm, như bài một món. Bớt món thì bot nói rõ món nào không còn.
- `dây 600 nguyên giá`, `dây 600 đến 25/12` nhận cả số trần.
- Mới biết giá một món và giá cả bộ thì in giá trọn bộ, bot nói còn thiếu giá món nào. Không còn combo một món.
- Bài lấy giá mặt dây từ web giữ được giá trọn bộ.

Kiểm: 103 bài test bot, 46 bài test dashboard. Bài test mới so 1.050 bước sửa giá với một phép tính viết riêng, cả khi gõ từng tin lẫn khi đọc cả ghi chú. 7.488 câu giá một món ra y như bản đang chạy. Chạy lại đúng chuỗi thao tác lúc 15:41 và 15:54 trên n8n 2.50.18 trong máy, có bộ lỗi cũ còn chờ: bài và bìa đúng.
- Đổi bot, cổng đọc, cổng quản lý. Chưa chạy trên n8n thật.

## 23/12/2026 16:44 VN — Claude · bật bản sửa combo rơi món
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 16:42.
- Publish cổng đọc `4236a82b`, cổng quản lý `62d869de`, bot `985da241` (290 node); merge PR #19. Cổng soạn và cổng ra lệnh không đổi.
- Vá thẳng lên bản live `41c6f898`: 25 node đổi mã, mã băm từng node khớp repo, đọc lại sau khi đẩy thì mọi phần khác giữ nguyên.
- Cho mã mới đọc 24 bài thật (không ghi, không gửi tin): số in ra không đổi bài nào. Câu `dây 600, trọn bộ 2tr` trên ghi chú của `D2612231541c2275` ra đủ hai món, 2.000.000đ.
- Quay lại: Publish bot `41c6f898`, cổng đọc `ea1d6b14`, cổng quản lý `8a57865c`.

## 23/12/2026 16:30 VN — Claude · 12 mẫu dải giảm giá, có mẫu trong suốt, ảnh chính lớn hơn (chưa bật)
**Vì sao:** anh Thái hỏi lúc 16:14: dải giảm giá chỉ toàn màu đỏ, có mẫu nào khác hợp từng dịp không, có mẫu trong suốt không, ảnh chính trên bìa combo có cần lớn hơn không.
- **12 mẫu dải** (`code/dai-gia.js`): kính mờ trong suốt, trong suốt viền vàng, ruy băng lụa, vé ưu đãi, giấy ngà, nhũ vàng, đen viền vàng, xanh đêm, xanh rêu, đỏ mận, hồng phấn, đỏ son. Không chọn thì bot tự chọn theo dịp và kiểu trang trí (`DAI_DIP`), không còn mặc định đỏ. Mẫu trong suốt tự phủ thêm một lớp mỏng ở chỗ nền sáng để chữ luôn đọc được.
- **Chọn mẫu:** nút 🏷 dưới bản nháp, gõ `dải trong suốt`, `dải xanh rêu`, `dải tự chọn`, `đổi dải giảm giá`, hoặc mục "Dải giảm giá" trên content.opalina.vn (lệnh `dg`). Lưu ở đoạn thứ ba của `image_mode` (docs/DATA.md). Đổi dải không gọi lại model ảnh.
- **Ảnh chính lớn hơn khoảng 40%** trên bìa ghép: thu gọn tiêu đề, dải giá và logo. Không cắt ảnh, không gì che sản phẩm. Khóa ảnh bìa ghép lên `v4_`, thiếu thì đọc `v3_`; nháp cũ bấm 🧩 lại để có bố cục mới.
- Bài chỉ có một món thì in "TRỌN BỘ", không in "COMBO 1 MÓN".
- Nguồn tham khảo: khuyến mãi trang sức cao cấp dùng mảng vàng kim thay ngôi sao đỏ (confect.io, Beaverbrooks); Black Friday sang dùng đen, vàng champagne, ngà; ảnh trang sức nhỏ nên chiếm ít nhất khoảng một phần ba khung (adject.ai).
- Kiểm: 104 bài test bot, 46 bài test dashboard; dựng đủ 83 cặp dịp và trang trí với ảnh thật từ opalina.vn. Chạy trên n8n 2.50.18 trong máy với Telegram và R2 giả: menu 14 nút, đổi dải bằng nút và bằng chữ, đổi trang trí giữ dải, đổi giá, về tự chọn, bài ảnh gốc, lệnh `dg` từ web (đúng và sai mã).
- Đổi bot (292 node), cổng đọc, cổng ra lệnh, cổng quản lý; cổng soạn giữ nguyên. Skill `opalina-event-visual` 2.2.0. Chưa chạy trên n8n thật.

## 23/12/2026 16:49 VN — Claude · bật 12 mẫu dải giảm giá và ảnh chính lớn hơn
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 16:42. Đẩy sau PR #19, dựng lại từ `main` đã gộp: 108 bài test bot, 46 bài test dashboard.
- Publish bot `d1aa80b0` (292 node), cổng đọc `6ba7c3f6`, cổng ra lệnh `4aa1c686`, cổng quản lý `8e66ef6f`; merge PR #18. Cổng soạn không đổi.
- Vá thẳng lên bản live `985da241`: 20 node đổi mã (bot 16, cổng đọc 1, ra lệnh 2, quản lý 1), 3 node đổi nút hoặc điều kiện, thêm 2 node menu dải. Mã băm từng node và đường nối khớp repo, đọc lại sau khi đẩy thì các node khác giữ nguyên.
- Cho mã mới đọc 26 bài thật (không ghi, không gửi tin): danh sách ảnh sẽ đăng không đổi bài nào.
- Quay lại: Publish bot `985da241`, cổng đọc `4236a82b`, cổng ra lệnh `1f36ecc3`, cổng quản lý `62d869de`.

## 23/12/2026 16:45 VN — Claude · ảnh và clip gửi chung: lưu riêng, nhắc phần còn lại (chưa bật)
**Vì sao:** anh Thái hỏi lúc 16:14: tách hai bài rồi thì clip đã lưu chưa, dùng lại thế nào. Kiểm tra bộ #49: clip còn nguyên trên R2 nhưng nháp clip đã hủy lúc 15:39, bot không báo đã lưu và /kho không hiện nháp đã hủy nên không có đường tìm lại.
- Bấm bất kỳ cách nào ở menu tách thì ảnh và từng clip được lưu thành phần riêng (dòng `tulieu` trong `content_inbox`, không thêm bảng hay cột, không chép tệp) và bot báo 💾. Thêm nút **💾 Lưu riêng ảnh, clip · soạn sau**.
- Soạn, đăng, hẹn, hủy xong một phần thì bot gửi thẻ của bộ: phần nào đã đăng, đã hẹn, còn trống, kèm nút mở nháp, soạn tiếp, hai giờ hẹn gợi ý. Phần khác xong hết thì im lặng.
- `/tulieu`, `/tulieu 49`, nút trong `/cho` và `/kho`. Bộ soạn trước đó (như #49) cũng hiện ra.
- Nhiều clip một lượt nay nhận được: mỗi clip một bài (trước đây bot từ chối).
- `raKho` giữ tệp của tư liệu tới khi chủ shop bấm bỏ, rồi mới tính 30 ngày. Không có thao tác xóa.
- Lỗi gặp khi chạy thử và đã sửa: gửi lại đúng ảnh cũ kèm giá mới thì phần soạn sau lấy nhầm giá lần gửi trước, vì hai bộ dùng chung tệp. Nay bài ghi số bộ trong `meta_json.bo`.
- Kiểm (sau khi gộp PR #18, #19): 108 bài test bot, 13 bài test tư liệu, 46 bài test dashboard; chạy cả luồng trên n8n 2.50.18 trong máy với Telegram, R2, Facebook giả: tách, chỉ bài ảnh rồi soạn clip, bấm đúp, đăng ngay, hẹn, đổi giờ, hủy, đăng theo lịch, hai clip, bỏ và lấy lại, `/don`.
- Đổi bot, cổng soạn (chỉ lời nhắn), cổng quản lý; cổng đọc và cổng ra lệnh giữ nguyên. Chưa chạy trên n8n thật.

## 23/12/2026 17:00 VN — Claude · bật phần lưu riêng ảnh, clip và nhắc phần còn lại
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 16:55.
- Publish cổng soạn `9662811a`, cổng quản lý `ba74451b`, bot `717f20d0` (305 node); merge PR #20. Cổng đọc và cổng ra lệnh không đổi.
- Vá thẳng lên bản live `d1aa80b0`: 15 node đổi mã, 4 node đổi tham số, 13 node mới; mã băm từng node và toàn bộ đường nối khớp repo, đọc lại sau khi đẩy khớp hết. Credential và Cấu hình giữ nguyên.
- Cho mã mới đọc dữ liệu thật (không ghi, không gửi tin): `/tulieu` ra 7 bộ, 6 bộ còn phần chưa đăng; bộ #49 đúng là ảnh đã đăng 16:03, clip chưa đăng.
- Quay lại: Publish bot `d1aa80b0`, cổng quản lý `8e66ef6f`, cổng soạn `c394ab56`.

## 23/12/2026 17:40 VN — Claude · lịch đăng lại, xoay vòng bài đã đăng (chưa bật)
**Vì sao:** anh Thái nhờ lúc 17:05: dịp Giáng sinh muốn đăng lại các bài đã đăng theo kịch bản sẵn, ví dụ “Đăng ngày 2 lần 8h sáng 18h chiều”, chọn bài trong danh sách đã đăng, chạy trong sự kiện hoặc trong số ngày, làm được cả trên web và Telegram.
- Bot: gõ câu như trên hoặc `/xoay`, chọn bằng nút trong một tin (sửa tại chỗ), bấm ▶️ mới chạy. Web: màn Đăng lại, có tính thử trước khi bật; màn Lịch đăng hiện lượt dự kiến. Cùng bảng `content_xoay`, cùng `code/xoay.js`.
- Tới lượt thì kiểm lại hạn ưu đãi, dịp, giá và tồn kho trên web; bài không còn đúng thì bỏ qua, báo lý do. Hết dịp hoặc hết ngày thì tự dừng.
- Mỗi lượt đúng một bài: giành lượt trước, tạo dòng sau, mã dòng tính từ lịch và giờ. Máy tắt qua giờ thì bỏ lượt, không đăng dồn.
- Bài đăng lại không bị nhắc phần ảnh, clip còn lại, không làm đầy mục Đã đăng của kho.
- Lỗi gặp khi thử và đã sửa: mẫu giờ bấm bằng nút không ăn; tạm dừng rồi chạy tiếp ngay trước giờ thì bài bị nhảy thứ tự và đếm thừa một lượt.
- Kiểm: 108 bài test bot, 13 bài test tư liệu, 11 bài test lịch đăng lại, 52 bài test dashboard; bấm thử màn mới trên Chromium ở máy tính và điện thoại; chạy cả luồng trên n8n 2.50.18 trong máy với Telegram, R2, Facebook, opalina.vn giả: gõ câu, mọi nút, bật, hết hàng thì bỏ qua, tạm dừng và chạy tiếp từ web ngay trước giờ, bấm bật hai lần cùng lúc, tới giờ đăng đúng một bài.
- Đổi bot (336 node) và cổng quản lý (27 node). Cổng đọc, ra lệnh, soạn giữ nguyên. Chưa chạy trên n8n thật.

## 23/12/2026 17:40 VN — Claude · bật lịch đăng lại
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 17:33.
- Tạo bảng `content_xoay` (`2zarM8uUrO86yYMU`, 17 cột, trống). Publish bot `5a8acce8` (336 node), rồi cổng quản lý `eb257787` (27 node); merge PR #21. Cổng đọc, ra lệnh, soạn không đổi.
- Vá thẳng lên bản live: bot 9 node đổi, 31 node mới; cổng 1 node đổi, 11 node mới. Đọc lại sau khi đẩy: mã từng node, node mới và toàn bộ đường nối khớp mã băm với repo, các node khác giữ nguyên từng chữ. Credential và Cấu hình giữ nguyên.
- Lượt 5 phút đầu tiên của bản mới (exec 952948) chạy xong, không lỗi, không có lịch nào nên không làm gì.
- Cho mã mới đọc bài thật (không ghi, không gửi tin): 2 bài Giáng sinh đăng lại được; 2 bài khác anh đã bỏ khỏi kho nên không tính. Tính thử 8h và 18h đến hết dịp ra 5 lượt, từ 18h 23/12 tới 18h 25/12.
- Chưa tạo lịch thật, chưa đăng lại bài nào lên Facebook.
- Quay lại: tạm dừng các lịch, Publish bot `717f20d0`, cổng quản lý `ba74451b`.

## 23/12/2026 18:30 VN — Claude · bài viết bằng lời người tặng: người yêu, mẹ, đồng nghiệp (chưa bật)
**Vì sao:** anh Thái nhờ lúc 18:21: menu Viết lại chỉ có “Quà tặng” chung. Cần bài ảnh và video viết riêng cho từng đối tượng, đúng ngôn ngữ họ nói với nhau, tuyệt đối không kiểu máy móc.
- **Ba giọng mới** (`code/nguoi-nhan.js`): Tặng người yêu, Tặng mẹ, Tặng đồng nghiệp. Khoảng ba phần tư bài là lời người tặng nói thẳng với người nhận; cuối bài có dòng “Món trong hộp:” và câu chốt 💌 của Opalina. Mỗi giọng có xưng hô, cách nói, điều tránh, 9–10 tình huống xoay vòng, một bài ảnh và một bài video mẫu.
- **Chọn:** nút trong ♻️ Viết lại, ô Phong cách trên content.opalina.vn, hoặc ghi “tặng mẹ”, “viết cho người yêu” trong mô tả hay lời nhắn. Vợ, chồng, bạn trai, mẹ chồng, sếp thì đổi vai theo. Nêu nhiều người thì viết giọng thường. Đổi dịp vẫn giữ người nhận.
- **Bước soát giọng** (mọi giọng): câu sáo, sai xưng hô, lẫn giọng shop thì model sửa một lượt; sửa hỏng thì giữ bài đầu và báo ở bản xem trước. Gạch dài giữa câu đổi thành dấu phẩy.
- Bot 339 node (thêm `Soát giọng`, `Cần sửa giọng?`, `9router: sửa giọng`), cổng ra lệnh, dashboard. Skill `opalina-fb-content` 3.2.0, thêm `references/nguoi-nhan.md`.
- Kiểm: bài test mới `scripts/test-nguoi-nhan.mjs` cùng toàn bộ bài test bot và dashboard. **Chưa thử với model viết thật và n8n thật.**
- Thứ tự bật: Publish cổng ra lệnh, bot, rồi mới merge (dashboard tự triển khai từ `main`). Quay lại: bot `5a8acce8`, cổng ra lệnh `4aa1c686`.

## 23/12/2026 19:51 VN — Claude · bật giọng người nhận
Theo lựa chọn "Thử rồi bật và gộp luôn" của anh Thái lúc 19:42.
- Cho model thật (`cx/gpt-6.3-astra`) viết 17 bài và một lượt sửa, đọc từng bài: người yêu, vợ, chồng, mẹ, mẹ chồng, đồng nghiệp, sếp, ảnh và video, có và không có dịp, một bài giọng Bán hàng để đối chứng. Lời đúng vai, không câu sáo.
- Sửa sau khi đọc: phần cuối và câu ưu đãi phải là lời Opalina (trước đó có “size nhẫn của em”), nay có thêm chỗ soát; bớt lặp chuyện áo sơ mi trắng; ngoặc « » đổi thành “ ”.
- Publish cổng ra lệnh `932ea5e8`, bot `8aae7bf8` (339 node); merge PR #22. Cổng đọc, soạn, quản lý không đổi.
- Vá thẳng lên bản live: bot 7 node đổi, 3 node mới; cổng 2 node đổi. Mã băm từng node khớp repo, đọc lại sau khi lưu thì các node khác giữ nguyên. Credential và Cấu hình giữ nguyên.
- Chạy thử bằng tay trên n8n thật (exec 953969): không node đỏ, ra bản nháp `D2612231950i56` (chat `test`) đúng giọng Tặng người yêu vì ghi chú thử có “cho bạn gái”. Chưa đăng bài nào lên Facebook. Workflow tạm để thử model đã xóa.
- Chưa thử: bấm nút thật trên Telegram và chọn giọng mới trên content.opalina.vn.
- Quay lại: Publish bot `5a8acce8`, cổng ra lệnh `4aa1c686`.

## 23/12/2026 20:30 VN — Claude · dashboard: phân trang danh sách bài
**Vì sao:** anh Thái nhờ lúc 20:17: các menu liệt kê nhiều bài cần chọn 10/20/30 bài mỗi trang (mặc định 20), đi nhanh tới một trang, giống telebot.opalina.vn, để không quá tải Worker.
- Bài viết, Kho mẫu, Bài website, Dọn dẹp: thay nút “Xem thêm” bằng thanh trang; ô “Mỗi trang” ở góc trên, nhớ theo trình duyệt. Đổi bộ lọc, tìm hay đổi số bài thì về trang 1; mở bài rồi đóng vẫn ở trang cũ.
- Bớt lượt gọi Worker: thẻ không đổi thì lượt tự làm mới giữ nguyên ảnh; ảnh gốc trong `inbox/` trình duyệt giữ một ngày (trước là 5 phút).
- Chỉ đổi `dashboard/`. Không đụng workflow n8n, bot, D1, Cloudflare. Danh sách chọn bài trong màn Đăng lại do nhánh thẻ sự kiện làm, dùng lại `phanTrang`.
- Kiểm: bài test dashboard, thêm `dashboard/test/trang.test.js`; bấm thử trên Chromium ở máy tính và điện thoại với 67 bài, 24 bài web, 53 tệp mẫu.
- Quay lại: revert PR này, Worker tự triển khai lại.

## 23/12/2026 20:35 VN — Claude · tự gợi ý lịch đăng lại theo dịp, thẻ sự kiện (chưa bật)
**Vì sao:** anh Thái nhờ lúc 20:17: bot và web tự gom bài của sự kiện đang diễn ra thành lịch nháp, có bài mới thì tự thêm; đã có lịch thì đề xuất; không trùng bài; bài cuối vào cho đủ nhưng không đăng lại; gắn thẻ sự kiện để quản lý.
- Thẻ sự kiện tính từ bài (`code/the-su-kien.js`), bài cũ có ngay; đổi tay được trên web. Lọc theo thẻ ở Bài viết, Kho mẫu, `/kho`, `/the`.
- Làn mới `Gợi ý: …` (`29-xoay-goi-y.js`): từ 2 mẫu thì tạo nháp, bài mới vào nháp; lịch đã bật thì hỏi một lần cho mỗi bài. Không bao giờ tự bật lịch.
- Web: thẻ gợi ý ở Tổng quan và Đăng lại, lưu nháp, thêm hoặc bỏ qua bài mới, nhóm bài theo sự kiện; danh sách chọn bài chia trang.
- `content_xoay` thêm cột `de_xuat`. Không đổi đường đăng Facebook, không thêm node xóa.
- Claude tự chọn, chưa hỏi anh: từ 2 bài mới gợi ý; bài không trang trí mà lên Page trong mùa một dịp lớn thì thuộc dịp đó; thẻ không in lên Facebook.
- Quay lại: Publish bot `8aae7bf8`, cổng đọc và cổng quản lý bản trước, revert PR. Cột `de_xuat` để nguyên, bản cũ không đọc.

## 23/12/2026 20:45 VN — Claude · bật gợi ý lịch đăng lại theo dịp và thẻ sự kiện
Theo lựa chọn "Bật và gộp ngay" của anh Thái lúc 20:38.
- Thêm cột `de_xuat` (string) vào `content_xoay`. Publish bot `c9a812d2` (348 node), cổng đọc `76fea689` (6 node), cổng quản lý `ebe30cb7` (30 node); merge PR #25. Cổng ra lệnh `932ea5e8` và cổng soạn `9662811a` không đổi.
- Trước khi đẩy, cả ba bản live khớp mã băm với `main`. Đọc lại sau khi đẩy: mã, đường nối và tham số khớp repo; credential và Cấu hình giữ nguyên. Ghi chú trên n8n chỉ thêm một câu về node `Gợi ý: tính`.
- Lượt 5 phút đầu tiên của bản mới (exec 954387) chạy xong, không lỗi, không có bài vừa đăng nên không gợi ý.
- Cho mã mới đọc bài thật (không ghi, không gửi tin): ra một lịch nháp Christmas2026 gồm 3 bài (hai bài ảnh, một bài clip), 8h và 18h đến hết dịp là 4 lượt.
- Chưa bật lịch nào, chưa đăng lại bài nào lên Facebook.
- Quay lại: Publish bot `8aae7bf8`, cổng đọc `6ba7c3f6`, cổng quản lý `eb257787`, revert PR #25.

## 23/12/2026 21:50 VN — Claude · số cột lưới, đồng bộ nguồn bên ngoài, model lấy từ 9router
Theo yêu cầu của anh Thái lúc 21:25 (mục 3 và mục 5: làm xong thì gộp, không cần nhắc lại).
- Cài đặt có thêm **Số bài mỗi hàng** (5, 6, 7; mặc định 5 khi menu mở, 6 khi menu đóng) và **Đồng bộ nguồn bên ngoài**: lịch lễ Google, model trên 9router, Hermes, website; chọn chu kỳ hoặc bấm Kiểm tra ngay. Dữ liệu và luật: docs/DASHBOARD.md "Số cột và đồng bộ nguồn bên ngoài".
- Không nguồn nào tự đổi ngày dịp lễ hay model đang dùng. Model ngoài danh sách phải bấm Thử model này và đạt mới chọn được; bot dùng cùng luật.
- Publish bot `ad38f472` (chỉ node `Cấu hình`), cổng đọc `2028cdfd` (`Cấu hình`), cổng quản lý `efb3b44e` (`Cấu hình`, `Xét`), workflow mới `gHZTYEmTLHNa2Vze` (`06deeb88`, 17 node). Đọc lại sau khi đẩy: mã băm khớp repo, credential giữ nguyên.
- Chạy thật lượt đầu (exec 955002) lộ hai lỗi mà dữ liệu giả không có, đã sửa: Google ghi dấu tiếng Việt tách rời (NFD) nên tên "Ngày nghỉ…" không rút gọn được; 9router có hơn 200 model nên danh sách bị cắt giữa chừng và lẫn model ảnh, nhạc. Danh sách chọn đổi thành ô gõ để tìm.
- Quay lại: tắt workflow `gHZTYEmTLHNa2Vze`; Publish bot `c9a812d2`, cổng đọc `76fea689`, cổng quản lý `ebe30cb7`; revert PR #26. Dòng `sync.*`, `thu:*`, `cotLuoi`, `dongBo` trong `content_config` để nguyên, bản cũ không đọc.

## 23/12/2026 21:50 VN — Claude · đăng lại xen kẽ ảnh và clip, lưới gợi ý, hashtag sự kiện
**Vì sao:** anh Thái nhờ lúc 21:25: phân biệt ảnh với clip; lịch đăng lại luân phiên theo nhiều cách, bài cũ nhất đăng lại trước, bài vừa đăng không lên đầu; gợi ý hiện dạng lưới có hình; bài Christmas2026 còn thiếu hashtag sự kiện.
- Cách xoay (`xepVong` trong `xoay.js`): ảnh clip xen kẽ (mặc định), 2 ảnh rồi 2 clip, cũ nhất trước, ngẫu nhiên, tự xếp trên web. Mỗi vòng mỗi bài đúng một lần. Hết vòng bot xếp lại theo lần lên Page gần nhất. Lưu trong `de_xuat.xep`, không đổi cột bảng.
- Hashtag sự kiện (`capThe`): gắn lúc xem trước và lúc đăng, cả bài mới lẫn bài đăng lại, thay hashtag dịp cũ hoặc năm cũ. `Đăng: khóa bài` ghi lại đúng chữ đã gửi lên Facebook. Thay cho quyết định trước đây "thẻ không in lên Facebook".
- Web: nhãn Ảnh, Clip trên mọi thẻ bài, khung hình đầu của clip; lịch gợi ý, bài mới và bài trong lịch là lưới có số thứ tự, chia trang 10/20/30. Telegram: ghi "ảnh", "clip" ở mọi danh sách và nút, thêm nút 🔀 Cách xoay.
- Kiểm: 60 lịch ngẫu nhiên, phần xem trước trùng từng lượt với lúc đăng; chạy trên n8n thử với Telegram và Facebook giả; bấm thử trên Chromium máy tính, điện thoại, nền tối.
- Publish 21:48: bot `35870397` (9 node: Gợi ý: tính, Kho: dựng trang, TG: đọc tin, Xem trước: chuẩn bị, ba node Xoay, Đăng: chọn bài, Đăng: khóa bài), cổng đọc `e21f2ecb` (`Dựng kết quả`), cổng quản lý `86cbaaa5` (`Xoay: xét`), vá lên bản của PR #26. Đọc lại sau khi đẩy: mã băm khớp repo, credential và node Cấu hình giữ nguyên.
- Không sửa bài đã lên Facebook, không bật lịch nào.
- Quay lại: Publish bot `ad38f472`, cổng đọc `2028cdfd`, cổng quản lý `efb3b44e`, revert PR #27. Lịch đã lưu `de_xuat.xep` để nguyên, bản cũ không đọc.

## 23/12/2026 22:10 VN — Claude · bài website gom đủ ảnh gốc, ảnh trang trí và clip
**Vì sao:** anh Thái nhờ lúc 21:25 (mục 4): Facebook bắt đăng ảnh và clip riêng, còn website thì gom được hết vào một sản phẩm; sản phẩm mới lên Woo phải có tồn kho 10.
- Bài website tự gom mọi tư liệu của cùng sản phẩm: ảnh gốc, ảnh trang trí, clip, kể cả từ bài Facebook khác và phần ảnh, clip còn lưu trong `/tulieu` (`tu-lieu-web.js`). Ảnh gốc làm ảnh chính, clip gắn vào ảnh thư viện.
- Telegram: nút 🗂 Ảnh, clip mở bảng ảnh có đánh số, bật tắt từng tệp, đổi ảnh chính, trả về thứ tự gợi ý. Web: ô "Ảnh, clip lên website" ở màn Bài website, kéo thứ tự và bỏ chọn được.
- Sản phẩm đã có trên web: khi có thêm ảnh hay clip mới, bot nhắc và có nút Cập nhật lên opalina.vn. Cập nhật không đổi tồn kho và trạng thái nháp hay công khai.
- Tồn kho mặc định 10 (`ton_mac_dinh` trong `data/web-standard.json`) khi mô tả không ghi số lượng.
- Tệp nào tải lỗi thì các tệp khác vẫn lưu, lần sau chỉ tải lại tệp lỗi.
- Kiểm: bộ test studio, tư liệu và dashboard đạt; chạy trên n8n thử với Telegram, WordPress, R2, Facebook giả; bấm thử giao diện trên máy tính và điện thoại.
- Publish 22:08: bot `5913b501` (18 node đổi, 32 node mới), cổng đọc `08569b43` (thêm `Tư liệu: đọc`), cổng ra lệnh `45b354f0` (`Đọc yêu cầu`, `Xét lệnh`), vá lên bản của PR #26 và #27. Đọc lại sau khi đẩy: mã, tham số, đường nối khớp repo; credential và node Cấu hình giữ nguyên. Cổng quản lý và cổng soạn không đổi.
- Không thêm node xóa, không đăng công khai sản phẩm nào.
- Quay lại: Publish bot `35870397`, cổng đọc `e21f2ecb`, cổng ra lệnh `932ea5e8`, revert PR này. Dữ liệu chọn tệp nằm trong `meta_json`, bản cũ không đọc.

## 23/12/2026 22:20 VN — Claude · bỏ ảnh, clip trùng khỏi phần gợi ý của bài website
**Vì sao:** mở sản phẩm 3180 trên dữ liệu thật thấy phần "Có thể cùng mẫu" có 13 tệp, đa số là cùng hai ảnh và một clip gửi cho bot nhiều lần từ trước khi có chặn lưu trùng.
- `boTrung` (`tu-lieu-web.js`): trùng loại, trùng đúng số byte và khác lần gửi thì chỉ giữ một tệp. Tệp đang chọn hoặc đã bỏ tay được ưu tiên giữ, nên tệp đã bỏ không quay lại qua bản trùng. Không xóa file hay dòng bảng nào.
- Web: phần "Có thể cùng mẫu" gập lại, bấm mới mở. Lưới tệp có tên lớp riêng (`luoi-web`, `o-web`), không còn đè lên lưới ở màn Soạn bài mới.
- Publish 22:15: bot `3092430a` (6 node: Web: chuẩn bị, Web: kế hoạch đăng, Web: dựng sản phẩm, Web: kết quả, Tệp: xử lý, Nhắc web: tính), cổng đọc `51fd5d1b` (`Dựng kết quả`). Mã băm khớp repo.
- Quay lại: Publish bot `5913b501`, cổng đọc `08569b43`, revert PR này.

## 23/12/2026 23:00 VN — Claude · nối bot với danh mục Lắc Tay
**Vì sao:** opalina.vn đã có danh mục Lắc Tay (id 21) nhưng bot chưa biết, nên lắc tay không ngọc trai bị chặn, lắc tay ngọc trai chỉ vào Ngọc Trai. Anh Thái nhờ lúc 22:54: gắn bot lên danh mục "Lắc Tay" ngay.
- `data/web-standard.json`: `loai["lac-tay"].dm` = 21, thêm `dm_ten` (tên từng danh mục). Loại nào còn `dm: 0` thì bot vẫn chặn như trước.
- Một sản phẩm giờ có thể ở nhiều danh mục (`danh_muc.ids`): lắc tay ngọc trai vào Lắc Tay và Ngọc Trai; dây chuyền ngọc trai vào Dây Chuyền & Mặt Dây và Ngọc Trai, giống các mẫu đang bán. Bài soạn trước đó không có `ids` thì lúc lưu tự lấy danh mục của loại cùng danh mục cũ.
- Telegram và dashboard ghi tên đủ các danh mục. Skill `opalina-web-product` 1.4.1.
- Kiểm: test tư liệu web 15/15, studio 156/156, dashboard 74/74; chạy khung bài với 5 mô tả lắc tay trên danh mục thật.
- Publish 22:58: bot `a9d89e7a` (Web: chuẩn bị, Web: kiểm bài, Web: xem trước, Web: dựng sản phẩm), cổng đọc `d6262f39` (Dựng kết quả). Mã băm khớp repo; tham số, credential, đường nối giữ nguyên.
- Chưa thử thật: tạo một lắc tay mới trên web qua danh mục này. Sản phẩm 3180 đăng trước lúc nối, chưa sửa danh mục.
- Quay lại: Publish bot `3092430a`, cổng đọc `51fd5d1b`, revert PR này.

## 23/12/2026 23:35 VN — Claude · bộ bàn giao sang tài khoản Claude khác
**Vì sao:** anh Thái nhờ lúc 22:54 (mục 2): đưa đủ thông tin lên repo để tài khoản Claude khác làm tiếp, không mất gì. Bộ nhớ project, chat và tài liệu riêng của tài khoản cũ không mang sang được.
- Thêm `CLAUDE.md`, `docs/BAN-GIAO.md`, `docs/YEU-CAU-QUYET-DINH.md`, `docs/KINH-NGHIEM.md`, `docs/ke-hoach/` (PR #31), và `scripts/may-thu/` (n8n thử với dịch vụ giả).
- Lệnh test trong README, AGENTS, RUNBOOK thêm `test-tu-lieu-web.mjs`, trước đây bị sót.
- 23:23: sản phẩm 3180 thêm vào danh mục Lắc Tay theo lựa chọn của anh Thái, giữ cả Ngọc Trai. Giá, tồn kho 10, nội dung giữ nguyên. Câu "chưa sửa danh mục" ở mục 23:00 đã cũ.
- Không đổi mã hay workflow. Kiểm: trang danh mục Lắc Tay trên opalina.vn có hiện sản phẩm; tệp mới không có khóa hay dữ liệu khách.

## 24/12/2026 08:20 VN — Claude · khung sửa rộng hơn, clip chạy đầu tiên, chọn danh mục opalina.vn (PR #33)
**Vì sao:** anh Thái nhờ lúc 23:41 ngày 23/12: khung sửa hẹp khó đọc; chọn clip làm mặc định thì không có tác dụng và bot im lặng; muốn chọn danh mục sản phẩm trên bot và web, lấy từ opalina.vn.
- **Khung sửa** (mọi loại bài): mặc định 907px thay cho 680px, kéo mép trái để đổi, bấm đúp về mặc định, nhớ theo trình duyệt.
- **Clip:** WooCommerce chỉ nhận ảnh làm ảnh đại diện. Bot nói rõ khi bấm ⭐ vào clip. Thay vào đó clip được chọn chạy đầu tiên ở trang sản phẩm: nằm trên ảnh chính, tự chạy, tắt tiếng. Clip đứng đầu `media_json` là clip chạy đầu.
- **Danh mục:** `code/danh-muc.js`, `124`, `125`, lệnh `wc`. Bài chưa đăng thì lưu vào bài và giữ khi soạn lại; sản phẩm đang bán chỉ gửi trường `categories`. Bắt buộc còn ít nhất một danh mục.
- **Đồng bộ nguồn `web`** lấy thêm danh mục và danh mục của từng sản phẩm. opalina.vn có 5 danh mục, bot đã có đủ từ trước.
- Kiểm: studio, tư liệu, xoay, người nhận 176/176, dashboard 73/73; n8n thử với `kb5.mjs`; Chromium. Trên thật: đồng bộ ra 5 danh mục, khung mở 907px và kéo được, lệnh `wc` với mã sai bị bot từ chối và sản phẩm 3180 giữ nguyên.
- Publish 08:18 đến 08:20: đồng bộ nguồn `89a28817`, bot `7a1dd358` (402 node), cổng đọc `308d276a`, cổng ra lệnh `12e9199b`. Mã băm khớp repo; tham số, credential, đường nối đọc lại khớp.
- Quay lại: revert PR này, rồi Publish cổng ra lệnh `45b354f0`, cổng đọc `d6262f39`, bot `a9d89e7a`, đồng bộ nguồn `06deeb88`. Các khóa `dm`, `dmCho`, `dmLuc` nằm trong `meta_json`, bản cũ không đọc.

## 24/12/2026 10:40 VN — Claude · rà lại bàn giao, sửa tài liệu cũ
**Vì sao:** anh Thái báo Hermes dùng combo model trên 9router do anh tự quản; dòng "đang chạy `cx/gpt-5.6-terra`" là thiết kế ban đầu chưa sửa. Anh nhờ đọc lại repo và cập nhật chỗ còn thiếu.
- Model Hermes: bỏ tên model cũ, bỏ khỏi mục chờ anh (CONTENT-MODEL, BAN-GIAO, STATUS). Model viết bài xác nhận trên n8n là `cx/gpt-6.3-astra`.
- Lịch đăng lại Giáng sinh chạy từ 08:34 24/12; clip bộ #49 đã đăng 20:02 23/12; không còn bộ ảnh nào đang chờ.
- Sửa chỗ lệch với mã đang chạy: `LUAT_GIA` là 3, chất lượng ảnh `high`, năm workflow dashboard, danh sách credential, mã bản trong DASHBOARD trỏ về một chỗ, n8n thật là 3.6.8 còn máy thử 2.50.18.
- Tạo credential trống "9router Opalina (IP LAN)" trên n8n theo lời anh, chưa workflow nào dùng.
- Kiểm: sáu workflow đang chạy khớp mã bản và mã băm với `main`; chỉ đổi tài liệu, không đổi mã, không đẩy n8n.

## 24/12/2026 11:50 VN — Claude · khóa 9router qua credential, tin báo vào kênh, giãn node, sửa màn Bài website, sửa nội dung opalina.vn
**Vì sao:** anh Thái dán khóa và nhờ 8 việc sáng 24/12 (docs/YEU-CAU-QUYET-DINH.md), trong đó có yêu cầu còn dở ở tài khoản Claude cũ về màn Bài website. Tài khoản cũ chưa để lại mã nào cho yêu cầu đó, phần này viết mới.
- **Khóa 9router** (PR #36): 4 node của bot và 2 node đồng bộ nguồn dùng credential, script đẩy không còn đọc khóa. Thử thật: lấy danh sách model và gọi thử 5 model đạt.
- **Lỗi lưu ảnh và danh mục cùng lúc:** mỗi nút lưu bắt phải lưu phần kia trước, nên đổi cả hai thì không lưu được phần nào. Nay mỗi phần tự lưu, phần chưa lưu vẫn giữ, có nút Lưu cả.
- **Phân loại, SKU** sửa được trên web (lệnh `wk`, `code/phan-loai.js`).
- **Nên xem lại**: có nghĩa, chỗ sửa, nút tới đúng ô; bỏ câu nhắc đã cũ.
- **Soạn lại**: dò từng ô thấy bot hiểu sai "bỏ đá CZ" (thành sản phẩm đá CZ), "thêm size 18" (chỉ còn size 18), "dài 42 cm" (vẫn ra hai combo), "chỉ bán mặt" không gỡ lại được, "không ghi xi", "nhân tạo", "kiểu …" không có tác dụng, "tên là Mặt Dây…" đổi luôn loại hàng, giá gõ vào ô bị tính cho combo. Đã sửa hết, có test. Soạn lại không còn tự đổi tên dáng AI đã đặt.
- **Bông tai** bot soạn ghi đúng chính sách: chỉ đổi trả trong 7 ngày khi lỗi kỹ thuật (`cam_ket_tai`, `faq.baohanh_tai`).
- **Kênh báo:** `Kênh báo: tin`, `TG: kênh báo` chép tin của `Đăng: tin báo`, `Web: tin báo`, `Xoay: tin báo`, `Gợi ý: tin`; tin riêng vẫn gửi như cũ. Thử thật bằng tin nhắc dịp lễ, kênh đã nhận.
- **Giãn node** (`sap-xep.mjs`): trước có 760 cặp đè lên chỗ của nhau, nay 0. Chỉ đổi vị trí, thứ tự nhánh giữ nguyên.
- **Tổng quan**: mục Sắp đăng gồm cả lượt của lịch đăng lại.
- **opalina.vn** (sửa bằng tài khoản quản trị đang đăng nhập, chỉ trường mô tả): 12 mặt dây 1530–1538, 1547, 1548, 1555 đổi "rẻ hơn mua lẻ 10%" thành "đeo được ngay"; 12 bông tai 1525–1529, 1541–1546, 1553 đổi câu đổi trả; 1539, 1540 đổi FAQ sang ngọc trai nuôi cấy. Đọc lại cả 26 sản phẩm: tên, SKU, giá, tồn kho, phân loại không đổi. Câu cũ và câu mới nằm trong `docs/ke-hoach/sua-web-24-12.md` để đổi ngược khi cần.
- **CSKH** `AdVljr01b4n7vC8U`: hai node `AI Fallback … (9router)` dùng credential ở bản nháp `adc01058`, chưa Publish. Đang chạy: `1d385622`.
- Kiểm: 183/183 test bot, 73/73 test dashboard; n8n thử chạy kb1 đến kb6; Chromium bấm đủ các nút lưu, lỗi giữa chừng, màn điện thoại. So bản đang chạy trước và sau khi đẩy: chỉ khác đúng các node đã sửa, credential và cài đặt trên n8n giữ nguyên.
- Publish 11:25 đến 11:35: bot `380c8743` (404 node), cổng đọc `e8e4fee1`, cổng ra lệnh `4a84b680`, đồng bộ nguồn `586f3fd8`.
- Gộp PR #37 lúc 11:42, Worker triển khai đạt. Lệnh `wk` thử trên trang thật bằng SKU sai: bot từ chối, bài giữ nguyên.
- Quay lại: revert PR, rồi Publish cổng ra lệnh `12e9199b`, cổng đọc `308d276a`, bot `7a1dd358`, đồng bộ nguồn `89a28817` (các bản này còn khóa 9router cũ ghi trong node, chỉ chạy được khi khóa cũ chưa bị thu hồi). `meta_json.pl` bản cũ không đọc.

## 24/12/2026 11:55 VN — Claude · bật CSKH dùng credential 9router, gộp phần ghi lý do nguồn báo lỗi
**Vì sao:** anh Thái nhắn "Merge toàn bộ, bật workflow CSKH ngay".
- CSKH `AdVljr01b4n7vC8U`: Publish `adc01058` lúc 11:51. Trước khi bật đã so lại, chỉ hai node `AI Fallback … (9router)` khác bản `1d385622`. Hai lượt chạy đầu của bản mới đều đạt. Hai node dự phòng chỉ chạy khi Hermes lỗi, chưa có lượt nào.
- Đồng bộ nguồn: khi nguồn trả lỗi, màn Cài đặt ghi luôn lý do nguồn đưa ra, đã bỏ email và chuỗi giống khóa (`lyDo` trong `code/dong-bo-xet.js`). Chỉ gộp mã, **chưa đẩy lên n8n**; đang chạy vẫn là `586f3fd8`.
- Kiểm: dashboard 73/73.
- Quay lại CSKH: Publish `1d385622` (bản này còn khóa cũ ghi trong node).

## 24/12/2026 14:25 VN — Claude · workflow đồng bộ link website → bài Facebook, danh sách lệnh / của bot
**Vì sao:** anh Thái nhờ khi vừa đăng sản phẩm lên opalina.vn thì các bài cùng mẫu trên Page tự đổi `https://opalina.vn` thành link sản phẩm, và gõ `/` trong bot thì hiện các lệnh. Trước đó bot chỉ gắn link cho bản nháp, bỏ qua bài đã đăng và bài hẹn giờ.
- **Workflow mới** `utO9kmdXq4IIXo8x` (`n8n/dong-bo-link/`, docs/DONG-BO-LINK.md): bot gọi ngay sau khi đăng web, thêm lượt rà mỗi 5 phút. Sửa đúng link ở dòng website trên bài ảnh, bài clip, bài hẹn giờ; đọc lại bài để kiểm; ghi bảng; báo vào kênh. Dùng token Page trong `fb_pages` và credential của bot, không tạo khóa mới. Bấm chạy tay trong n8n luôn chỉ là xem trước.
- **Bot:** thêm node `Gọi: đồng bộ link bài Facebook` sau `Web: xong hẳn?`. Phần dựng thông tin sản phẩm tách ra `code/sp-web.js` để hai workflow dùng chung. Sáu node khởi động giữ đúng chỗ anh kéo lúc 12:23.
- **Lệnh /:** `data/lenh-bot.json` → `docs/LENH-BOT.md` (khối dán vào BotFather, vì n8n không đặt được danh sách lệnh). `/bo` trống nay luôn hỏi trước, kể cả khi còn một bộ: lệnh trong menu chạm là gửi ngay.
- **Xem trước trên dữ liệu thật** (chỉ đọc): sẽ sửa trên Page `D2612221601c4426` (sản phẩm 3180), `D2612231541c2275` và clip `D2612231748c5914` (3223); bài hẹn giờ 11:30 25/12 `D2612241248c3207` (3233). `D2612241220i65` không còn trên Page nên chỉ đổi trong kho mẫu. Cỏ bốn lá xà cừ trắng `D2612241152i60`, `…V` chưa có bài website nên chưa đổi được.
- Kiểm: 183/183 test bot, 18/18 test mới; n8n thử chạy kb1 đến kb7, kb7 đủ 15 mục (hai workflow gọi nhau thật, Page giả). So bản nháp với bản đang chạy của bot: khác đúng bốn node mã, một node thêm, một dây; credential và Cấu hình giữ nguyên.
- **Chưa Publish** cả hai, chờ lời anh. Bản nháp: đồng bộ link `dcf96cfd`, bot `9e9e9468`. Bật đồng bộ link trước, bot sau.
- Quay lại: bỏ Publish `utO9kmdXq4IIXo8x`; bot Publish lại `45657d5a`. Bài đã đổi link giữ link mới, vẫn đúng.

## 24/12/2026 14:55 VN — Claude · bật đồng bộ link và bot, gộp PR #40
**Vì sao:** anh Thái báo đã đặt lệnh ở BotFather và nhắn "Giúp anh làm việc 1, 3 … Gộp hết các PR đang chờ".
- Publish 14:40: đồng bộ link `dcf96cfd`, rồi bot `9e9e9468` (trước đó `45657d5a`). Trước khi bật đã so lại: hai bản nháp khớp mã trong PR.
- Lượt đầu 14:45:44: `D2612221601c4426`, `D2612231541c2275`, `D2612231748c5914` đã sửa trên Page và workflow đọc lại thấy link mới; bài hẹn giờ `D2612241248c3207` đổi trong bảng; `D2612241220i65` không còn trên Page nên chỉ đổi trong kho mẫu.
- Đối chiếu bảng trước và sau: năm dòng đổi, mỗi bài đúng một dòng chữ, `meta_json` cũ còn nguyên, giờ lên Page của bài đã đăng giữ nguyên, 30 dòng còn lại không đổi.
- Các bài này nay có sản phẩm gắn kèm, nên lịch đăng lại kiểm được tồn kho trên web trước khi đăng.
- Chưa thử thật: lượt bot tự gọi ngay sau khi đăng một mẫu mới.

## 24/12/2026 15:21 VN — Claude · gắn link sản phẩm vào clip trên Page, lệnh /link
**Vì sao:** anh Thái báo link chỉ gắn được cho bài ảnh, clip trên Page thì không. Kiểm lại: clip gửi chung với ảnh vẫn tự đổi link (clip mặt dây vỏ ốc đã đổi lúc 14:45). Clip gửi riêng, clip đăng tay thì không, vì không có gì nối với bài web. Clip lắc tay xà cừ đen 21/12 (mã Facebook `1808301953801662`, bảng không còn giữ mã này sau lỗi ngày 21/12) còn trỏ nhầm sang dây chuyền đính bướm, dấu vết của lỗi nhận mẫu ngày 21/12.
- **`/link`** (nút `lk`): bot hiện các bài trên Page chưa có link hoặc trỏ nhầm mẫu, anh bấm bài rồi bấm sản phẩm, link đổi ngay trên Page. Làm được với clip ngoài bot. Facebook từ chối thì bot đưa link để dán tay.
- **Bot tự hỏi** sau khi đăng mẫu mới lên web, nếu trên Page có bài giống mẫu đó mà chưa có link. Chỉ gợi ý, không tự sửa.
- Workflow đồng bộ link: 32 node, thêm nhánh đọc clip (`Clip: …`), `Trả lời bot`; node `Web vừa đăng` đổi tên thành `Bot gọi`. Bot: ba node `Link: …`. `meta_json.lk.tay` giữ lựa chọn của anh.
- Dòng văn nhắc "opalina.vn" ở giữa câu không còn bị coi là dòng link.
- Kiểm: 209 test bot và đồng bộ link; n8n thử kb1, kb5, kb6, kb7 (21 mục). Xem trước trên n8n thật: 100 clip, 36 sản phẩm, chỉ đọc.
- **Chưa Publish.** Nháp: đồng bộ link `ba744f13`, bot `75b6252c`. Bật đồng bộ link trước. Quay lại: Publish `dcf96cfd` và `9e9e9468`.
- Chưa biết: Facebook có cho sửa clip đăng tay (không qua bot) hay không, phải bấm thử một clip.

## 24/12/2026 15:38 VN — Claude · bật /link, gộp PR #41
**Vì sao:** anh Thái nhắn "Bật và merge nay, không phải hỏi lại sau này".
- Publish 15:38: đồng bộ link `ba744f13` (trước `dcf96cfd`), rồi bot `75b6252c` (trước `9e9e9468`).
- Luật mới trong CLAUDE.md, AGENTS.md: việc anh đã nhờ, làm xong và kiểm đạt thì tự Publish và gộp PR. Đăng Facebook, đăng sản phẩm, xóa dữ liệu, đổi `dryRunPost` vẫn cần lời anh.

## 24/12/2026 16:35 VN — Claude · web có màn Gắn link, Bài website xem danh sách hoặc lưới (PR #42)
**Vì sao:** anh Thái nhờ đưa `/link` lên content.opalina.vn cho khớp với bot, và xem Bài website dạng danh sách hoặc lưới với ảnh lớn hơn.
- **Bài website:** nút Danh sách / Lưới. Danh sách có ảnh 168×210 (trước 44×44), giá, SKU, danh mục, số tệp trên từng dòng; lưới theo số cột trong Cài đặt. Nhớ theo từng trình duyệt.
- **Gắn link** (màn mới, và một khung trong ngăn bài Facebook đã đăng): danh sách clip, bài ảnh trên Page có hình; chọn sản phẩm có hình và gợi ý; xem dòng cũ, dòng mới rồi mới đổi. Worker `/api/link` → cổng quản lý (thêm ba node) → workflow đồng bộ link (thêm việc `dsweb`, `gan` trả kết quả cho web).
- CSP mở thêm ảnh từ `*.fbcdn.net` và `opalina.vn`.
- Kiểm: 82 test dashboard (9 test mới), 209 test bot; n8n thử `kb7` 21 mục, `kb8` 12 mục (cổng thật gọi workflow thật, Page giả); bấm thử trên trình duyệt ở máy tính và điện thoại (`kb-link.cjs`). Hai lỗi tìm ra lúc bấm thử, đã sửa trước khi gộp: mở thẳng `#/link` bị văng về ô đăng nhập, ô sản phẩm bị bẹp trên điện thoại.
- **Chưa Publish trên n8n:** máy anh Thái mất kết nối với phiên làm việc lúc 16:25. Nháp đồng bộ link `fab8dba1` đã lưu; cổng quản lý chưa đẩy. Trong lúc chờ, cổng đang chạy trả `viec_la` và trang tự ẩn màn Gắn link; các màn khác không đổi.
- Quay lui: Revert PR #42.

## 24/12/2026 17:00 VN — Claude · bật màn Gắn link, sửa gợi ý nhầm mẫu
**Vì sao:** làm nốt PR #42 khi máy anh Thái kết nối lại. Xem trên trang thật thì thấy gợi ý sai.
- Publish 16:40: đồng bộ link `fab8dba1` (trước `ba744f13`), rồi cổng quản lý `1bd95317` (trước `86cbaaa5`): thêm ba node link, đổi mã `Xét`, dời node `Xoay: thêm lịch`. Lượt lịch 16:45 không lỗi.
- **Lỗi tìm thấy:** bài lắc tay cỏ bốn lá xà cừ trắng được gợi ý dây chuyền và lắc tay đính bướm. Hai nguyên nhân: "vòng cổ tay" bị hiểu là vòng cổ; chữ "đính" được tính là đặc điểm riêng của mẫu. Lúc 15:45 anh bấm theo ⭐ nên clip `D2612241152i60V` trên Page đang trỏ nhầm sang sản phẩm 3233.
- **Sửa:** luật gợi ý trong `clip.js` (docs/DONG-BO-LINK.md), dùng chung cho `/link` và web. Bài đã gắn mà khác hẳn ghi chú lúc soạn thì hiện "Nghi nhầm mẫu". Publish 16:53 bản `8d1301f8`, chỉ đổi mã node `Clip: soạn tin`.
- So trên 104 bài thật: clip xà cừ trắng chuyển sang Nghi nhầm mẫu; bài ảnh cùng mẫu không còn gợi ý sai; clip xà cừ đen vẫn gợi ý đúng 3180.
- Chưa sửa link trên hai clip trỏ nhầm: chờ anh chọn.
- Kiểm: 210 test bot, 82 test dashboard. Test tải tệp quá nặng hay chập chờn nay tự gửi lại.
- Quay lui: Publish lại `fab8dba1` và `86cbaaa5` (bỏ cổng về bản cũ thì màn Gắn link tự ẩn).

## 24/12/2026 21:09 VN — Claude · link opalina.vn trong hộp Gắn link bấm được (PR #44)
**Vì sao:** anh Thái cần mở trang sản phẩm để đối chiếu với bài trên Page trước khi đổi link.
- Địa chỉ opalina.vn ở dòng **Đang ghi** và **Sẽ ghi** thành link, mở thẻ mới, hộp chọn vẫn còn nguyên. Khung Link sản phẩm trong ngăn bài Facebook cũng vậy. Chỉ nhận đúng tên miền opalina.vn.
- Chọn lại mẫu đang gắn thì hiện "Bài đang gắn mẫu này rồi, chọn mẫu khác để đổi", thay cho "Bài đang trỏ đúng mẫu này" (câu cũ ngược với nhãn Nghi nhầm mẫu).
- Chỉ đổi giao diện, không đụng n8n. Kiểm: 83 test dashboard, bấm thử trên trình duyệt. Quay lui: Revert PR #44.

## 25/12/2026 00:00 VN — Claude · chọn người viết bài website trong Cài đặt (PR #45)
**Vì sao:** anh Thái hỏi model nào viết bài website và chỉnh ở đâu; lúc đó Hermes được ghi cứng trong node, web và bot đều không có mục chọn. Anh đồng ý thêm mục riêng.
- **Cài đặt → Người viết bài website** (khóa `modelWeb`, mặc định Hermes). Có luôn ô thử model khác trên 9router, thử đạt thì chọn sẵn đúng ô đang thử. Đổi ở đây không ảnh hưởng bài Facebook.
- **Bot:** bốn node mới `Web: chọn người viết`, `9router: viết bài web`, `Web: bài 9router`, `Web: dùng bài 9router?`. Model không trả lời, bị cắt, sai khuôn thì Hermes viết thay và phần Xem lại ghi lý do. Hai bên nhận cùng đề bài, cùng ảnh.
- **Biết ai đã viết:** bản xem trước trên Telegram có dòng ✍️ Người viết; bài web trên content.opalina.vn có mục Người viết trong Thông tin. Bài soạn trước hôm nay không có dòng này.
- Lời nhắc "Bỏ câu Hermes viết" đổi thành "Bỏ câu AI viết"; ô "Hermes viết dự phòng" đổi tên thành "Hermes".
- Publish 23:57: bot `90f25411` (trước `75b6252c`), cổng quản lý `a24d4208` (trước `1bd95317`), cổng đọc `3574d625` (trước `e8e4fee1`). Người dùng, kênh báo, `dryRunPost` giữ nguyên. Workflow đồng bộ nguồn không cần đẩy.
- Kiểm: 211 test bot, 83 test dashboard; n8n thử `kb9` 7 mục (Hermes, model tốt, model 503, bị cắt, sai khuôn, model chưa thử); bấm thử màn Cài đặt ở cỡ máy tính và điện thoại. Chưa soạn bài thật bằng model 9router.
- Quay lui: chọn lại Hermes trong Cài đặt là đủ; hoặc Publish lại ba bản trước và Revert PR #45.

## 25/12/2026 14:00 VN — Claude · nhận loại trang sức và danh mục từ ghi chú (PR #46)
**Vì sao:** bài `D2612251303i70` ghi "Dây mặt chuyền hoa bạc S925 ngọc trai biển 8li 2tr1 30%", bấm Soạn bài website thì bot vẫn hỏi loại trang sức. Bot tìm đúng cụm "mặt dây" hoặc "dây chuyền", ghi chú gõ đảo chữ nên không khớp cụm nào. Sửa xong chỗ đó thì bot sẽ hỏi tiếp giá riêng của mặt và dây, vì mẫu chỉ có giá combo.
- **Tên món:** `chuanMon` (`code/uu-dai.js`) sửa chữ đảo, thiếu dấu, sai chính tả trước khi đọc giá, loại, danh mục; workflow đồng bộ link dùng chung. "Bề mặt truyền thống", "hoa tại shop", "đá nhân tạo", "điểm nhấn ngọc trai" giữ nguyên.
- **Loại trang sức:** tên đúng trong ghi chú, rồi cách gọi tắt (khóa `gan` trong `data/web-standard.json`), rồi bài Facebook đã viết cho mẫu đó. Hai cách sau có ghi rõ ở phần Xem lại. Chất liệu bạc cũng lấy được từ bài Facebook. Giá, đá, số đo không lấy từ đó.
- **Danh mục:** có ngọc trai thì món nào cũng vào thêm Ngọc Trai (trước chỉ dây chuyền và lắc tay). Đối chiếu 37 sản phẩm đang bán: 35 mẫu ra đúng danh mục trên web. Hai mẫu còn lại: 3223 anh chọn tay Lắc Tay, 2740 tên thiếu chất liệu và đá nên không so được.
- **Mặt dây chỉ có giá combo:** web bán trọn bộ đúng giá đó, hai chiều dài dây 42 và 45 cm. Câu trong bài và FAQ viết theo trọn bộ (`matdaybo`).
- Giá gõ "Dây mặt chuyền … 2tr1" trước bị hiểu là giá sợi dây, nay là giá mặt dây; bài Facebook cũng đọc đúng theo.
- Publish 13:49: bot `9ec4e67d` (trước `90f25411`), đồng bộ link `e5c871dc` (trước `8d1301f8`), cổng đọc `9688319e` (trước `3574d625`), cổng soạn `dbd2e74d` (trước `9662811a`), cổng quản lý `95484fe1` (trước `a24d4208`). Chỉ đổi mã trong node; credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 214 test bot (3 test mới), 83 test dashboard; n8n thử `kb10` 6 mục với đúng ghi chú của bài, tới lúc WordPress giả nhận hai danh mục 37 và 23; `kb9` 7 mục. So 15 ghi chú thật cũ: chỉ khác một chỗ là mặt dây vỏ ốc có thêm Ngọc Trai.
- Quay lui: Publish lại năm bản trước và Revert PR #46.

## 25/12/2026 20:15 VN — Claude · ghi việc giao: sửa sản phẩm đang bán từ bot và web (chỉ tài liệu)
**Vì sao:** anh Thái nhờ ghi việc này vào bàn giao để Claude ở tài khoản khác làm.
- Mới: `docs/ke-hoach/sua-san-pham-dang-ban.md`. Có kết quả cần đạt, chỗ mã đang chặn, đề xuất, danh sách kiểm, điều phải hỏi anh.
- Đã đọc để viết: 5 mẫu do bot đăng có chữ trên trang thật trùng bản bot giữ; 33 mẫu còn lại bot chưa có dữ liệu.
- Clip `D2612251303i70V` lên Page 20:02 với đúng link sản phẩm 3248.
- Chưa sửa mã, chưa đụng n8n hay WordPress.

## 25/12/2026 19:15 VN — Claude · cập nhật bộ bàn giao (chỉ tài liệu và một script chỉ đọc)
Hai mục bàn giao này đặt trước mục 15:20 để PR #48 gộp vào cuối tệp không bị vướng; mục cuối tệp vẫn là lần bật n8n mới nhất.
**Vì sao:** anh Thái nhờ đưa toàn bộ hiện trạng lên repo, kèm tiến độ và prompt để Claude khác làm tiếp.
- Viết lại `docs/BAN-GIAO.md`, `STATUS.md` theo số liệu đọc lại lúc 19:05: mã bản, bài đã đăng, link, lịch đăng lại, sản phẩm trên web, PR đang mở.
- Mới: `docs/PROMPT-CLAUDE-TIEP-THEO.md` (tin để dán), `scripts/n8n-so-ban.js` (so bản đang chạy với repo, so bản nháp trước khi bật; không ghi gì).
- `docs/KINH-NGHIEM.md`: cách đẩy và bật từng bước, bảng "Sửa tệp nào thì đẩy lại đâu" dò lại từ workflow đã build. Sửa các câu cũ ở AGENTS, README, RUNBOOK, DASHBOARD, DATA, PLAN, YEU-CAU-QUYET-DINH.
- Kết quả so: `main` trùng bản đang chạy ở cả bảy workflow, trừ sáu node của đồng bộ nguồn chưa đẩy. n8n không đổi gì.
- Đã xác nhận trên bài thật: sản phẩm 3248 (tiêu đề, hai danh mục, trọn bộ), bot tự gắn link sau khi đăng, ba lượt đăng lại Giáng sinh.

## 25/12/2026 15:20 VN — Claude · sửa tiêu đề bài website, nội dung viết theo tiêu đề (PR #47)
**Vì sao:** ghi chú là "Mặt dây chuyền hoa" mà bài web tự đổi thành "Mặt Dây Cành Lá". Ghi chú không có dòng "kiểu …" nên bot để AI nhìn ảnh đặt tên. Anh gõ "Sửa tiêu đề lại là …" cũng không có tác dụng vì tiêu đề do code dựng. Anh dặn thêm: sửa tiêu đề thì lời mô tả bên trong cũng phải đúng theo.
- **Tiêu đề:** nút ✏️ Sửa tiêu đề trên bot, ô Tiêu đề trên web, hoặc gõ `tiêu đề: …`, `sửa tiêu đề lại là "…"`, `đổi tên sản phẩm thành …`. Giữ đúng từng chữ. Lưu là soạn lại cả bài: lời mô tả, kiểu dáng, SEO, từ khóa, đường dẫn, chữ mô tả ảnh.
- **Tên dáng:** đọc từ câu tả mẫu ("chuyền hoa", "đính bướm", "hình vỏ ốc"). Có rồi thì AI không được đặt tên khác.
- **Soát lời:** hai lớp. Đề bài cho AI ghi rõ tên đã chốt và kèm phần tả mẫu trong bài Facebook đã đăng. Sau khi AI viết, node `Web: soát lời` tìm câu gọi sai dáng hoặc nhắc tên cũ, `Hermes: sửa câu sai dáng` viết lại đúng những câu đó; vẫn sai thì bỏ câu, dùng câu chuẩn và ghi ở Xem lại.
- Thông tin gõ sau tiêu đề mà khác tiêu đề: số li, lớp xi sửa ngay trong tiêu đề; đổi loại hoặc đá thì bot dựng lại tiêu đề và báo.
- Sản phẩm đang bán: chưa sửa từ bot và web, vẫn chỉ sang WordPress.
- Publish 15:14: bot `03975955` (417 node, trước `9ec4e67d`), cổng đọc `410d37a0` (trước `9688319e`). Năm node mới, dây nối đổi ở đoạn viết bài web. Credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 217 test bot (3 test mới), 83 test dashboard; n8n thử `kb11` 8 mục với đúng dữ liệu của `D2612251303i70W`, `kb9`, `kb10`; `kb-tieu-de.cjs` 12 mục trên trình duyệt. Hermes thật chưa soạn bài nào theo đường mới.
- Quay lui: Publish lại hai bản trước và Revert PR #47.

## 25/12/2026 20:25 VN — Claude · soạn lại: thêm đá viền không đổi đá chủ (PR #48)
**Vì sao:** anh Thái nhờ kiểm từng ô của "Bổ sung thông tin, soạn lại" (24/12 09:10). Dò lại 24 cách điền trên bản `03975955`, còn hai ý hiểu sai.
- Gõ "có đá CZ viền quanh" (đúng câu ví dụ in trong ô Ghi thêm) làm cả sản phẩm thành đá CZ, đổi luôn tên và SKU. Nay chỉ thêm viền đá CZ, đá chủ giữ nguyên. Ghi chú không có đá nào khác thì CZ vẫn là đá chủ.
- Đổi sang "không đá" vẫn giữ số li của viên đá cũ trong tên. Nay bỏ theo, trừ khi số li ghi cùng dòng hoặc sau đó.
- Mã: `wFacts` trong `code/web-chuan.js`, test ở `scripts/test-tu-lieu-web.mjs`. Các cổng của dashboard không đổi.
- Publish 20:21 theo lời anh Thái: bot `18e789ca` (417 node, trước `03975955`). Chỉ bốn node đổi mã: `Web: chuẩn bị`, `Web: soát lời`, `Web: kiểm bài`, `Web: dựng sản phẩm`. Dây nối, credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 217 test bot, 83 test dashboard, `kb10` và `kb11` trên n8n thử. Chưa thử hai câu này với Hermes thật.
- Quay lui: Publish lại `03975955` và Revert PR #48.

## 25/12/2026 21:00 VN — Claude · sửa tiêu đề, nội dung sản phẩm đang bán từ bot và web (PR #52)
**Vì sao:** anh Thái giao ngày 25/12: sửa lời bài của sản phẩm đang bán mà không phải vào WordPress.
- **Bản sửa riêng** cho mẫu do bot đăng (3180, 3223, 3233, 3239, 3248), nằm ở `meta_json.sua`. Bản đang bán, trạng thái và trang khách xem không đổi. Soạn bằng đúng đường soạn cũ.
- **Xem hai bản cạnh nhau**, phần đổi tô vàng, kèm danh sách "mục: cũ → mới". Bấm ✅ thì mới ghi lên opalina.vn, từng lần một. ❌ bỏ bản sửa. ↩️ lấy lại một trong 3 bản cũ gần nhất, có hỏi lại.
- WordPress chỉ nhận tên, mô tả, mô tả ngắn, ba meta SEO. Ghi chú làm đổi giá, li, loại đá, size, SKU thì bot dừng, nói rõ và chỉ sang WordPress.
- Trang đã được sửa tay trong WordPress: báo phần nào khác, dừng, đồng ý rồi mới thay; bản sửa tay được cất lại. Ghi xong đọc lại trang rồi mới tính là được. WordPress lỗi hay mới nhận một phần thì nói rõ, bấm lại được. Có khóa để hai lượt bấm không cùng ghi.
- Chỉ sửa nội dung thì tên, tiêu đề SEO, màu ngọc giữ nguyên. Tiêu đề dài thì tiêu đề SEO cắt gọn mà vẫn đủ "| Opalina"; trước đây tiêu đề dài làm khóa nút đăng, nay hết, kể cả với mẫu mới.
- Mã: `code/ban-sua.js`, `127-web-ban-sua.js`, `128-web-ban-sua-len.js`; lệnh mới `wn`, `wh`, `wr`. Dashboard: `hopBanSua`, `hopCuBan`, `hopSuaLoi`.
- Publish 20:52: bot `90c7ad26` (435 node, trước `18e789ca`), cổng đọc `5d1d1972` (trước `410d37a0`), cổng ra lệnh `11ec1d0b` (trước `4a84b680`). Bot có 18 node mới, 12 node đổi mã; credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 225 test bot (8 test mới), 87 test dashboard (4 test mới); n8n thử `kb12` mới với WordPress giả, `kb1`, `kb5`, `kb6`, `kb7`, `kb10`, `kb11`; trình duyệt `kb-ban-sua` mới, `kb-tieu-de`, `kb-web`. Soạn thử 15 yêu cầu trên dữ liệu thật của 5 mẫu, không ghi gì. **Chưa ghi lên sản phẩm thật nào.**
- Quay lui: lấy lại bản cũ cho sản phẩm đã cập nhật (nếu có), Publish lại ba bản trước và Revert PR #52.

## 25/12/2026 23:05 VN — Claude · 34 lệnh bot, sửa lời bài trên Page, thẻ website ↔ Page, tab Bài opalina.vn (PR #53)
**Vì sao:** anh Thái nhờ lúc 22:04 25/12: thiếu lệnh liệt kê bài đã đăng để sửa, không biết bài nào đã lên website hay Page, và muốn lấy sản phẩm trên opalina.vn chưa đăng Page về bot để soạn.
- **Lệnh bot:** 15 → 34 lệnh, một danh sách ở `data/lenh-bot.json`. `/baifb`, `/baiweb`, `/chuaweb`, `/chuafb`, `/nhap`, `/loi` liệt kê bài kèm nút mở; `/menu` là bảng nút mọi chức năng; lệnh sửa giá, lời, ảnh, danh mục cho bài đang mở.
- **Sửa lời bài đã đăng trên Page** từ bot và web: xem lại rồi bấm xác nhận mới sửa. Giá, kênh mua, hashtag, ảnh giữ nguyên. Nằm trong workflow Đồng bộ link, tách thành nhánh riêng sau `Sửa lời bài?`.
- **Dashboard:** "Bài viết" → "Bài viết FB", "Đăng lại" → "Đăng lại FB" kèm phần giải thích. Hai màn có thẻ đã lên / chưa lên bên kia, lọc được, bấm thẻ mở bài bên kia.
- **Tab Bài opalina.vn** và workflow riêng `n8n/san-pham-web/` (docs/SAN-PHAM-WEB.md): so sản phẩm với bài, clip trên Page và bài trong bot. Chọn workflow riêng để không làm bot phình thêm; tắt nó thì bot và dashboard vẫn chạy.
- Publish 22:59: lấy sản phẩm `5b39996c` (26 node, mới), đồng bộ link `320c0d96` (48 node, trước `e5c871dc`), bot `b4a93944` (455 node, trước `90c7ad26`), cổng đọc `e8483249` (trước `5d1d1972`), cổng soạn `f48cd3ea` (trước `dbd2e74d`), cổng quản lý `640f7ecf` (36 node, trước `95484fe1`). Bot có 20 node mới, 8 node đổi mã; credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 251 test bot, 95 test dashboard; n8n thử `kb13` mới, `kb6`, `kb7`, `kb8`, `kb10`, `kb11`, `kb12`; bấm thử màn mới trên trình duyệt với dữ liệu giả. Chạy thử với dữ liệu thật, chỉ đọc: 8/38 sản phẩm chưa có bài, 24 mẫu có thể đã có bài, khoảng 15 giây.
- Hai lỗi bắt được trước khi bật: nhánh sửa lời làm `/link` nhận về trống (KINH-NGHIEM); so 600 bài với 38 sản phẩm mất 26 giây, nay dưới 1 giây.
- **Chưa thử thật:** sửa lời bài trên Page, lấy một mẫu về bot, gõ lệnh mới trên Telegram, bấm màn mới trên content.opalina.vn.
- Quay lui: Publish lại năm bản trước, tắt workflow lấy sản phẩm, Revert PR #53.

## 25/12/2026 23:52 VN — Claude · thử tính năng mới trên content.opalina.vn thật, sửa bốn lỗi (PR #54)
**Vì sao:** anh Thái đăng nhập trang và nhờ thử lại các tính năng của PR #53 (23:31).
- **Đã dùng thật:** thẻ và bộ lọc hai màn, bấm thẻ mở bài hai chiều, phần giải thích Đăng lại FB, danh sách Bài opalina.vn, tìm kiếm, hai kiểu xem, màn hình điện thoại. Lấy nhẫn 1520 về (10 ảnh, 18 giây), soạn ra nháp trong khoảng 1 phút, đúng tên, giá, link. Gửi bông tai 1525 sang Telegram (bộ #86). Sửa lời trên Page: tới hộp xác nhận rồi bấm Thôi, bài thật không đổi.
- **Hai logo trên ảnh đầu:** năm mẫu nhẫn (1520 đến 1524) có ảnh in sẵn logo, bot đóng thêm một cái nữa. Nay `stampLogo` so hình chữ OPALINA trước, có rồi thì giữ nguyên ảnh. Đo trên 94 ảnh thật: có logo 0,70 đến 0,94, không có cao nhất 0,45, mức chọn 0,60. Logo kiểu chữ cũ của mẫu 2859 không nhận ra.
- **Ô lưới 6 cột** cắt chữ ở mép vì thẻ dài hơn ô; **hình 🛍** hiện đen trắng trên Windows; **tab Bài opalina.vn** giữ trạng thái cũ sau khi bản nháp đã xong.
- Publish 23:48: bot `8ccc080c` (455 node, trước `b4a93944`), hai node đổi: `Bìa: dựng`, `Tệp: ghép bảng ảnh`. Dashboard tự triển khai.
- Kiểm: 252 test bot, 96 test dashboard; n8n thử `kb13 sp` và dựng ảnh với ảnh nhẫn thật; soạn lại mẫu nhẫn trên trang thật, ảnh còn đúng một logo. Bản nháp thử đầu tiên `D2612252334i75` đã hủy.
- Quay lui: Publish lại `b4a93944` và Revert PR #54.

## 25/12/2026 23:55 VN — Claude · sửa thử lời một bài thật trên Page
**Vì sao:** anh Thái chọn "Thử rồi trả lại như cũ" (23:54 25/12). Lời này chỉ cho một lần thử với clip Mặt Dây Hoa Ngọc Trai.
- Trên content.opalina.vn, bài `D2612251303i70V`: thêm một ✨ cuối lời, bấm **Cập nhật lên Page**, khoảng 10 giây xong. Mở bài công khai thấy đúng, dòng giá, kênh mua hàng, hashtag giữ nguyên.
- Sửa về lời cũ bằng cùng nút, so lại trên Page giống từng chữ (947 ký tự). Giờ đăng trong bảng (`updated_ms`) không đổi. Không sửa mã, không đổi bản n8n.
- Chưa thử: bài ảnh, và đường sửa từ bot Telegram.

## 26/12/2026 09:22 VN — Claude · chuyển chiến dịch cũ sang dịp mới, Đăng lại FB trên web khớp bot, tab bài đăng lại (PR #58)
**Vì sao:** anh Thái nhờ lúc 00:39 26/12: so menu Đăng lại FB trên web với bot; phân biệt bài đăng 1 lần và đăng lại n lần; hết Giáng sinh thì đưa cả chiến dịch sang Năm mới để luôn có bài đăng; soát skill Hermes cho các sự kiện.
- **Web lệch bot ở 4 chỗ, đã sửa:** lịch đã kết thúc không sửa được trên web, cổng từ chối sửa, Chạy lại dịp đã hết chỉ báo lỗi mà không chỉ đường, số bài hai màn đếm khác nhau (14 và 9; nay cùng đếm bài gốc).
- **Chuyển chiến dịch** (`code/chien-dich.js`, `code/chuyen-dip.js`, RUNBOOK §B3d): mỗi bài cũ sinh một bài mới, giữ món hàng, giá, ưu đãi, ảnh gốc, clip, link; làm lại bìa và lời. Chọn viết thành nháp hoặc viết xong chạy lịch luôn. Dừng được giữa chừng, đứt thì lịch 5 phút nối tiếp, bài hỏng viết lại một lần. Bài cũ trên Page không đổi.
- **Tự làm khi dịp lớn kết thúc:** Cài đặt, mục "Khi một dịp lớn kết thúc". Mặc định tự viết bản nháp lúc 8h05, tối đa 10 bài, trong 3 ngày đầu, không tự đăng. Mặc định này do Claude chọn, anh chưa chốt.
- **Bài viết FB:** tab 🔁 Đăng lại FB, thẻ "Đăng 1 lần" hoặc "Đăng lại n lần", mục Các lần đăng trên Page trong từng bài.
- **Skill Hermes:** `opalina-fb-content` 3.3.0, `opalina-event-visual` 2.3.0, thêm `references/chuyen-dip.md` (đợt bán, chữ của từng dịp, luật chuyển).
- Bật 09:21: bot `6f5e163b` (467 node, trước `8ccc080c`), cổng đọc `70e419c4` (trước `e8483249`), cổng ra lệnh `ab0df273` (trước `11ec1d0b`), cổng quản lý `22b0538e` (39 node, trước `640f7ecf`), đồng bộ nguồn `38828014` (trước `586f3fd8`, kèm sáu node ghi lý do lỗi của PR #39). Bot có 12 node mới, 23 node đổi mã; credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 265 test bot, 100 test dashboard; n8n thử `kb14` mới 24/24, `kb1`, `kb3`.
- Quay lui: Publish lại năm bản trước và Revert PR #58.

## 26/12/2026 09:45 VN — Claude · chạy thật Christmas2026 sang NewYear2027, sửa ba chỗ (PR #59)
- **Chạy thật từ web** 09:24 đến 09:29, dạng nháp: 8 bài thành 8 bản nháp (lịch `Xmy3sq9e382`). Đọc lại từng dòng: giá, giá gốc, phần trăm, ảnh, clip, link trùng bài cũ; không còn chữ Giáng sinh; 5 bìa 5 kiểu Năm mới; bài cũ vẫn `posted`, giờ không đổi; không lượt nào lỗi, Telegram không có tin. **Chưa bật lịch, chưa đăng bài nào.**
- **Bot mời chuyển lại chiến dịch đã chuyển:** Tết vào tầm 14 ngày thì bot hỏi chuyển Giáng sinh sang Tết dù đã sang Năm mới; web mời sang Siêu sale 1.1. Nay chiến dịch đã sang dịp khác thì thôi mời (`daSangDip`), web lấy gợi ý từ cổng quản lý (`goiY`), cùng hàm với bot. Nút Chuyển chiến dịch cũ vẫn chọn tay được.
- **Đếm nhầm:** `D2612212307x6v` là bài gốc ngày đầu, đuôi ngẫu nhiên bắt đầu bằng `x`, bị dashboard tính là bài đăng lại. Nay so đủ cả đuôi. Phía n8n vẫn so kiểu cũ: bài này đã bỏ khỏi kho nên không ảnh hưởng.
- Thẻ lịch của lượt chuyển hiện tên lịch, không còn "0 bài" và dòng đỏ lúc đang viết.
- Bật 09:36: bot `e110eb19` (trước `6f5e163b`, 5 node: `Xoay: xử lý`, `Xoay: chọn bài`, `Gợi ý: tính`, `Chuyển: chọn lịch`, `Chuyển: tính`), cổng quản lý `a88e5342` (trước `22b0538e`, node `Xoay: xét`).
- Kiểm: 265 test bot, 101 test dashboard, `kb14` 24/24.
- Chưa thử thật: nút chuyển trên Telegram, bot tự viết lúc 8h05, bài của lượt chuyển lên Page.
- Quay lui: Publish lại hai bản trước và Revert PR #59.

## 26/12/2026 12:50 VN — Claude · bài chuyển dịp mỗi bài một cảnh, một góc viết, một kiểu bìa (PR #60)
**Vì sao:** 12:13 anh Thái nhờ xem style của 8 bài Christmas2026 sang NewYear2027 đã đa dạng và chuẩn chưa. Style đúng dịp, giá đúng, nhưng lặp: 2 trong 5 bìa cùng kiểu “Nâng Ly Năm Mới”, cả 8 bài kể ở nhà hàng hoặc quán, 5 bài mặc váy đen, 4 bài nâng ly. Lý do: mỗi bài viết riêng, không biết bài trước đã kể gì, và gợi ý dịp Năm mới chỉ có tiệc.
- **Mỗi bài biết các bài trước** (`code/da-viet.js`, node mới `Soạn: bài gần đây`): đọc bài cùng dịp trong 60 ngày, chọn cảnh, góc viết, kiểu bìa ít dùng nhất, đưa cho model danh sách hình ảnh đã dùng để tránh. Soát lời thấy lặp thì viết lại một lần (`soatKhac`). Đọc bảng lỗi thì viết như cũ. Chỉ áp cho bài chuyển dịp; bài thường không đổi.
- **Bộ cảnh** `data/canh-dip.json`: 155 cảnh cho 19 dịp, Năm mới 11 cảnh đúng cả trước và sau 1/1.
- **Hai kiểu bìa Năm mới**: `kimcuong` “Khởi Đầu Rực Rỡ”, `ngoctrai` “Tinh Khôi Năm Mới”. Năm mới có 6 kiểu, tổng 84.
- Skill `opalina-fb-content` 3.4.0, `opalina-event-visual` 2.4.0.
- **Viết lại 8 bản nháp trên máy thật** 12:31 đến 12:36: 8 cảnh (đi làm lại, gửi quà cho bạn ở xa, bàn trang điểm, tiệc tại nhà, lướt điện thoại, tự thưởng bằng tiền thưởng cuối năm, trước cổng, sáng đi chơi), đủ 5 góc viết; giá, ảnh, clip, link không đổi. Bìa lắc bướm đổi từ “Nâng Ly” sang “Tinh Khôi”: 5 bìa 5 kiểu. Bài lắc bướm lần đầu nhận cảnh xếp vali mà còn câu “để đi làm”, nên thêm câu dặn giữ đúng cảnh, bật lần hai rồi viết lại bài đó. Lịch `Xmy3sq9e382` vẫn là bản nháp, chưa đăng bài nào.
- Bật 12:29: bot `6a1b89ea` (468 node, trước `e110eb19`), cổng đọc `6e22e245` (trước `70e419c4`), cổng quản lý `8273d725` (trước `a88e5342`). Bật 12:38: bot `f2691962`, một node `Soạn: chuẩn bị`. Credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 271 test bot, 101 test dashboard, `kb14` 25/25.
- **Lỗi thấy thêm, chưa sửa, chờ lời anh:** mẫu có nhiều phân loại (mặt dây vỏ ốc 3223) thì bot nhắc “Web đang bán mẫu này 550.000đ… Sửa giá trên web” dù web đúng giá. Bot lấy giá thấp nhất (sợi dây) để so với giá mặt dây (`uu-dai.js`, hai câu nhắc trong `docUuDai`). Chỉ là câu nhắc, không ảnh hưởng bài.
- Quay lui: Publish lại `e110eb19`, `70e419c4`, `a88e5342` và Revert PR #60.

## 26/12/2026 13:50 VN — Claude · màn Style theo dịp, lệnh /style, 130 style tự xoay vòng (PR #61)
**Vì sao:** 13:03 anh Thái nhờ tạo một menu liệt kê đủ style, banner, kiểu bảng giá theo từng sự kiện để chọn bộ nào dùng cho dịp nào; cho tạo thêm nhiều style; chuyển sự kiện hay viết bài mới đều không trùng.
- **Màn Style theo dịp** (`#/style`, RUNBOOK §B2c, DASHBOARD.md): thấy hết bìa của từng dịp, bật tắt style và bố cục, đổi bảng giá đi kèm, xem trên ảnh của một bài, **Gợi ý style mới**, **Tự tạo style**. Bìa do chính bộ vẽ của bot dựng trong trình duyệt (`public/ve.js`), không tốn lượt n8n hay model. Có đường vào từ Dịp lễ, hộp chuyển chiến dịch, nút 🎀 của bài.
- **`/style` trên Telegram:** bật tắt style, bố cục, gửi ảnh mẫu của dịp. Chung một cài đặt với web: hai khóa mới `styleDip`, `styleThem` trong `content_config`. Lệnh thứ 35, cần dán lại vào BotFather.
- **Bot chọn style:** bài mới và bài chuyển dịp lấy style đang bật ít dùng nhất trong 60 ngày rồi đổi bố cục. Trước đây bài mới chỉ xoay kiểu, bố cục luôn là Thiệp; bài chuyển dịp giữ bố cục cũ. Ghi chú nêu tên style hay bố cục thì theo ghi chú.
- **Bộ style 84 lên 130, bảng giá 12 lên 16.** Mỗi dịp từ 5 style và nhiều tiêu đề khác nhau. Bảng giá gắn với style nên hai bìa cùng dịp không còn chung một dải. Bộ chữ bìa đủ dấu tiếng Việt để anh tự gõ tiêu đề.
- Ảnh mẫu `docs/style/<dịp>.jpg`. Skill `opalina-event-visual` 2.5.0, `opalina-fb-content` 3.5.0.
- Bật 13:46: bot `c62a52e1` (476 node, trước `f2691962`), cổng đọc `456473ab` (trước `6e22e245`), cổng quản lý `d4552c82` (trước `8273d725`), đồng bộ nguồn `81fb3cdf` (trước `38828014`). Bot có 8 node mới, 27 node đổi mã; credential, người dùng, kênh báo, `dryRunPost` giữ nguyên.
- Kiểm: 281 test bot, 106 test dashboard, `kb15` mới 12/12, `kb14` 25/25. Trên trang thật: mở màn, vẽ đủ bìa bằng ảnh của một bài thật, lưu thử một cài đặt không đổi kết quả rồi về mặc định. Lượt chạy đầu của bot mới (13:47) đạt. 8 bản nháp NewYear2027 không đổi.
- Chưa thử thật: bấm `/style` trên Telegram, một bài mới soạn theo luật xoay vòng.
- Quay lui: Publish lại bốn bản trước và Revert PR #61. Dòng `styleDip`, `styleThem` để nguyên, bản cũ không đọc.

## 26/12/2026 16:45 VN — Claude · giá đang giảm trên opalina.vn vào bài và bìa, bài ngắn hơn 10%, version skill Hermes (PR #63)
**Vì sao:** 16:02 anh Thái báo mẫu đang giảm giá trên website lấy về bot thì phải gõ lại giảm giá, bìa không có dải; bài dài và giọng máy; lệnh cập nhật skill không cho biết đã đủ bản mới chưa.
- **Nguyên nhân mất giảm giá:** bot có đọc giá gốc và giá bán trên web nhưng không gắn nhãn, mà bìa, dòng đầu bài và đề bài cho AI chỉ xét theo nhãn. Mẫu nhiều phân loại còn lấy nhầm giá thấp nhất (sợi dây 266.000đ thay cho mặt dây 1.175.000đ).
- **Sửa:** web đang giảm thì tự có nhãn SALE theo tên dịp, giá gốc, phần trăm và dải trên bìa. Giá từng phân loại đọc thật từ web (`code/gia-web.js`): mặt dây lấy giá chiếc mặt đúng cỡ li. Nhãn này không ghi vào ghi chú nên web hết giảm thì bài hết giảm. Câu gõ mới `theo giá web`, nút **🌐 Theo giá đang bán trên web**; web có nút Lấy giá trên web, Cập nhật giá web, và ghi rõ giá đang bán ở màn soạn.
- AI bỏ trống hay nhận sang mẫu khác thì bài vẫn gắn đúng mẫu đã lấy từ web (`chac_ids`), không mất link và mức giảm.
- Bản nháp soạn trước đó: mở ra là có dải. Bấm đăng từ tin cũ thì bot chặn và chỉ cách mở. Bài đang hẹn giờ không tự đổi.
- Sửa luôn câu nhắc sai "Sửa giá trên web" với mẫu nhiều phân loại (3223), ghi ở lần 12:38.
- **Bài ngắn hơn khoảng 10%:** ảnh 100–150 từ, clip 45–70 (`DO_DAI`). Điểm nổi bật và lợi ích đứng ngay sau câu mở. Bỏ mục "Thư viện giọng opalina.vn" và mô tả ngắn của trang khỏi đề bài, vì đó là chỗ kéo bài về giọng máy; chỉ gửi thông số và "Vì sao nên chọn".
- **Soát giọng** bắt thêm bài quá dài, câu chép lời trang web, thêm câu sáo; bài do Hermes viết thì Hermes tự sửa (trước đây gọi 9router, mà 9router đang trả 503 nên bước này không chạy được).
- **Version skill:** `opalina-fb-content` 3.6.0, `opalina-event-visual` 2.6.0, `opalina-web-product` 1.4.5. `hermes/install.sh` in version trước, sau, cần có; so từng tệp; kết thúc bằng ĐỦ hoặc THIẾU; thêm `--kiem`. Sổ version `hermes/phien-ban.json`, test chặn khi đổi skill mà quên tăng version.
- Kiểm: 297 test bot, 109 test dashboard; `kb16` mới 15/15, `kb13 sp` 19/19 và các kịch bản cũ trên n8n thử.
- Bật 16:39: bot `a9fd8018` (481 node, trước `c62a52e1`), lấy sản phẩm `32a9039c` (27 node, trước `5b39996c`), cổng đọc `7f1cdacd` (trước `456473ab`), cổng ra lệnh `d5046127` (trước `ab0df273`), cổng quản lý `c184cef3` (trước `d4552c82`). Mã khớp `main` ở cả tám.
- **Thử trên dữ liệu thật** 16:40 đến 16:42, không đăng gì lên Page: bản nháp `D2612261539i86` (bông tai 1525) bấm Tính lại giá, bìa ra dải GIẢM 20%, 720.000đ, giá gốc 900.000đ, tiết kiệm 180.000đ; Viết lại bằng AI, thân bài 149 xuống 122 từ trong 29 giây, bản cũ còn trong Bản trước. Tab Bài opalina.vn đọc đúng giá từng phân loại (3223: 1.600.000đ, gốc 2.290.000đ).
- Chưa thử thật: lấy một mẫu mới từ opalina.vn về soạn bằng bản này; nút 🌐 và câu `theo giá web` trên Telegram; bước Hermes tự sửa giọng khi bài bị soát lỗi.
- Quay lui: Publish lại năm bản trước và Revert PR #63.

## 26/12/2026 18:55 VN — Claude · tab Bài opalina.vn mở là hiện, lần sau chỉ đọc phần mới (PR #65)
**Vì sao:** 18:22 anh Thái báo tab đứng ở "Đang so sản phẩm…", nhờ lưu lại kết quả lần kiểm tra gần nhất và khi vào lại chỉ quét phần mới, không tính lại từ đầu.
- **Nguyên nhân:** không treo. Mỗi lần mở lại trang, workflow đọc hết 500 bài Page (8 giây), 100 clip, cả website rồi mới trả lời, tổng 17 giây. Rời màn hơn 10 phút rồi quay lại cũng đọc từ đầu.
- **Sửa:** bảng n8n mới `content_quet` (`8g0uizYoZmwerjN5`) giữ bài Page, clip, sản phẩm đã đọc và giờ quét. Lần sau chỉ hỏi 50 bài, 50 clip mới nhất và giờ sửa của sản phẩm, rồi đọc lại đúng mẫu vừa sửa. Trạng thái từng mẫu không lưu, luôn tính lại, nên ra đúng như đọc từ đầu (docs/SAN-PHAM-WEB.md).
- **Trên web:** bản lưu hiện ngay, phần mới hỏi ở phía sau cách nhau ít nhất 5 phút, danh sách không biến mất trong lúc quét. Có giờ quét và nút **Đối chiếu lại từ đầu**. Mỗi ngày tự đối chiếu một lần vì quét phần mới không thấy bài cũ bị xóa, bị sửa. Lỗi thì giữ danh sách cũ, ghi rõ bản đó đọc lúc nào.
- `/chuafb` trên Telegram dùng cùng bản lưu, bot không phải đẩy lại.
- **Lỗi chỉ thấy trên n8n thật:** biểu thức lật trang không gọi được `$('tên node')` trên 3.6.8 nên chỉ đọc 100 trong 500 bài mà không báo lỗi. Thấy lúc chạy thử bản nháp, sửa trước khi bật, thêm test chặn và câu báo "đọc chưa hết bài" (KINH-NGHIEM.md, mục Bẫy).
- Bật: lấy sản phẩm `54748f57` (38 node, trước `32a9039c`) lúc 18:45, cổng quản lý `ea5a2e5e` (trước `c184cef3`) lúc 18:46. Mã khớp `main` ở cả tám workflow.
- Kiểm: 304 test bot, 111 test dashboard; `kb13 sp` 25/25; `kb-sp` mới 15/15 trên trình duyệt.
- **Đo trên trang thật** 18:46 đến 18:51: lần đầu 33 giây (ghi 639 dòng); mở lại trang, danh sách hiện sau 1 giây; rời màn rồi quay lại hiện ngay, không hỏi gì; quét phần mới 7 giây khi không có gì đổi, 12 giây khi có mẫu vừa sửa; đối chiếu từ đầu 22 giây. Đúng lúc đó mẫu 1536, 1537, 1538 đang được sửa trong WordPress: mỗi lượt quét chỉ đọc lại đúng mẫu vừa sửa, mẫu 1538 hiện ảnh mới ngay. Quét phần mới so với bản đọc từ đầu ngay trước đó: 38 mẫu giống nhau từng ô.
- Chưa thử thật: gõ `/chuafb` trên Telegram với bản này.
- Quay lui: Publish lại `32a9039c` và `c184cef3`, Revert PR #65. Bảng `content_quet` để nguyên, bản cũ không đọc.
