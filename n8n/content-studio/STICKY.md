## Content Studio · Opalina PEARL
Thiếu mô tả: chờ 1–2 dòng trước khi soạn. Reply đúng bộ hoặc `/mota <số bộ> <mô tả>`. Viết lại: chọn giọng, dịp hoặc `/sua <ID nháp> <mô tả>`. Bìa ghép dùng hai ảnh gốc, không vẽ lại sản phẩm.

Album có ảnh và video: 1 menu chọn **Chỉ bài ảnh / Chỉ video / Tách hai bài**. Tách tạo hai bản nháp độc lập, mỗi bài phải duyệt riêng. Chỉ bài ảnh sửa bìa. Không đăng từ bản nháp cũ trộn định dạng. Bài đã đăng không thể mở lại bằng Viết lại.

- Tư liệu: R2 bucket **opalina-media** (credential R2 sp.opalina@gmail.com): `inbox/…` ảnh gốc, `edited/…` ảnh đã sửa.
- Bảng: **content_inbox** (tư liệu), **content_posts** (bản nháp và bài), **fb_pages** (token Page), **fb_watch_posts** (bài mới đăng → luồng CSKH quét comment).
- Dịp lễ: lịch Đẩy sales của telebot-shop (chèn sẵn vào code node, cập nhật bằng scripts/gen-occasions.mjs).
- Nguồn sự thật: repo **opalina-n8n-hermes-fb** (code/*.js + build.mjs). Sửa ở repo rồi build, không sửa tay trong n8n.
- Chạy thử: nút **Chạy thử bằng tay** = giả lập 1 tin có ảnh opalina.vn, chạy tới bản nháp (không đăng).
- Xem docs/RUNBOOK.md trước khi sửa khóa menu, xử lý lỗi hoặc triển khai. Không đổi dryRunPost, quyền hoặc credential khi cập nhật.
