## Đồng bộ link website → bài Facebook

**Làm gì:** sản phẩm vừa công khai trên opalina.vn thì các bài cùng mẫu trên Page Opalina PEARL đổi dòng `🛍 Website Opalina: https://opalina.vn` thành link sản phẩm. Bài đang hẹn giờ cũng được đổi trước khi lên Page.

**Chạy khi nào**
- **Web vừa đăng:** bot Content Studio gọi ngay sau khi đăng web xong.
- **Lịch 5 phút:** bắt các trường hợp còn lại, như bấm Đăng tay trong WordPress.
- **Bấm Execute trong n8n:** luôn chỉ là xem trước. Mở node `So link` để xem bài nào sẽ đổi; không sửa bài, không ghi bảng, không gửi tin.

**Giới hạn:** Facebook chỉ cho sửa bài do chính app này đăng. Bài đăng tay trên Page thì phải sửa tay.

**Dùng lại, không tạo khóa mới:** bảng `content_posts`, token Page trong `fb_pages`, credential WordPress và bot Telegram.

Mã nguồn: repo `opalina-n8n-hermes-fb`, thư mục `n8n/dong-bo-link`, tài liệu `docs/DONG-BO-LINK.md`. Sửa ở repo rồi đẩy lên.
