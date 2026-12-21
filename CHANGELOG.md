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
