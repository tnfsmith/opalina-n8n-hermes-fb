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
