## Đồng bộ link website → bài Facebook

**Làm gì:** sản phẩm vừa công khai trên opalina.vn thì các bài cùng mẫu trên Page Opalina PEARL đổi dòng `🛍 Website Opalina: https://opalina.vn` thành link sản phẩm. Bài đang hẹn giờ cũng được đổi trước khi lên Page.

**Chạy khi nào**
- **Bot gọi:** ngay sau khi đăng web xong, và khi gõ `/link` trong bot để chọn sản phẩm cho clip gửi riêng, clip đăng tay, bài trỏ nhầm mẫu.
- **Sửa lời bài đã đăng:** nút ✏️ trong bot, khung Sửa lời bài trên Page trên web. Chỉ chạy khi anh bấm xác nhận, chỉ thay phần lời.
- **Lịch 5 phút:** bắt các trường hợp còn lại, như bấm Đăng tay trong WordPress.
- **Bấm Execute trong n8n:** luôn chỉ là xem trước. Mở node `So link` để xem bài nào sẽ đổi; không sửa bài, không ghi bảng, không gửi tin.

**Giới hạn:** Facebook chỉ cho sửa bài ảnh do chính app này đăng. Facebook từ chối thì bot đưa link để dán tay.

**Dùng lại, không tạo khóa mới:** bảng `content_posts`, token Page trong `fb_pages`, credential WordPress và bot Telegram.

Mã nguồn: repo `opalina-n8n-hermes-fb`, thư mục `n8n/dong-bo-link`, tài liệu `docs/DONG-BO-LINK.md`. Sửa ở repo rồi đẩy lên.
