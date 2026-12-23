## Content Studio · Opalina PEARL
Thiếu mô tả: chờ 1–2 dòng trước khi soạn. Gõ `Bộ #49 …`, `#49 …` hay mô tả trơn đều được; nhiều mẫu cùng chờ thì bot hiện menu để bấm (`/cho`). Viết lại: chọn giọng, dịp hoặc `/sua <ID nháp> <mô tả>`. Bìa ghép (🧩 thiệp, 📰 tạp chí, 🎉 lễ hội) là ảnh bìa mới vẽ từ 2–5 ảnh gốc theo dịp, đăng kèm đủ ảnh gốc. Bìa nào cũng có logo Opalina ở góc trống.

🌐 Post Website: mẫu chưa có trên opalina.vn → nút Soạn bài website hoặc `/web <ID>`. Bài dựng theo `data/web-standard.json`, tạo nháp WooCommerce trước, đủ mới công khai. Cần credential WordPress API "WordPress opalina.vn" (RUNBOOK §H); chưa có thì các node WP: … bị tắt và `webReady: false`.

💸 Giá và ưu đãi: `3tr 30%` = khách trả 3tr, in giảm 30%, giá gốc 4tr29. Gõ thẳng vào chat khi đang mở bài, không cần bấm trả lời. Tiết kiệm từ `nguongGhiTien` (500k) thì in to số tiền, ít hơn in to phần trăm. 🎀 Trang trí: nút hoặc gõ tên kiểu (`trang trí bánh chưng`). 📂 Kho mẫu: `/kho`, `/lich`, `/xem <ID>`; ♻️ Dùng lại tạo bản nháp mới. Kênh mua hàng và model viết: sửa ở node **Cấu hình** (`kenh`, `linkTrongBai`, `modelViet`, `nguongGhiTien`), lần đẩy sau được giữ.

Album có ảnh và video: 1 menu chọn **Chỉ bài ảnh / Chỉ video / Tách hai bài**. Tách tạo hai bản nháp độc lập, mỗi bài phải duyệt riêng. Chỉ bài ảnh sửa bìa. Không đăng từ bản nháp cũ trộn định dạng. Bài đã đăng muốn đăng lại thì bấm ♻️ Dùng lại.

- Tư liệu: R2 bucket **opalina-media** (credential R2 sp.opalina@gmail.com): `inbox/…` ảnh gốc, `edited/…` ảnh đã sửa.
- 📦 Ảnh và clip gửi chung: mỗi phần lưu một dòng `tulieu` trong content_inbox, nhắc phần còn lại sau khi đăng, hẹn, hủy. `/tulieu` để mở. Luật: docs/DATA.md.
- 🔁 Lịch đăng lại: `/xoay`, bảng `content_xoay`. Làn 5 phút xếp bài trước 10 phút, làn đăng bài hẹn đăng. Tắt cả tính năng: tắt node **Xoay: lịch đang chạy**. Tắt riêng phần gợi ý theo dịp: tắt node **Gợi ý: tính**. Luật: docs/DATA.md.
- 🧹 Rà kho: `/don` hoặc 9h thứ Hai. **Chỉ báo cáo, không xóa.** File gửi trùng thì dùng lại file cũ (cột `ma_file`). Số ngày giữ: `giuNgay` ở **Cấu hình**. Luật: docs/DON-KHO.md.
- Bảng: **content_inbox** (tư liệu), **content_posts** (bản nháp và bài), **fb_pages** (token Page), **fb_watch_posts** (bài mới đăng → luồng CSKH quét comment).
- Dịp lễ: lịch Đẩy sales của telebot-shop (chèn sẵn vào code node, cập nhật bằng scripts/gen-occasions.mjs).
- Nguồn sự thật: repo **opalina-n8n-hermes-fb** (code/*.js + build.mjs). Sửa ở repo rồi build, không sửa tay trong n8n.
- Chạy thử: nút **Chạy thử bằng tay** = giả lập 1 tin có ảnh opalina.vn, chạy tới bản nháp (không đăng).
- Xem docs/RUNBOOK.md trước khi sửa khóa menu, xử lý lỗi hoặc triển khai. Không đổi dryRunPost, quyền hoặc credential khi cập nhật.
