## Lấy sản phẩm opalina.vn về soạn bài FB

**Làm gì:** tìm sản phẩm đang bán trên opalina.vn mà chưa có bài trên Page Opalina PEARL và chưa có trong "Bài viết FB". Chọn một mẫu thì lấy ảnh và link sản phẩm về thành một bộ đang chờ của bot, từ đó soạn bài như bộ ảnh gửi từ Telegram.

**Ai gọi**
- **Bot:** lệnh `/chuafb` và các nút `🛍`.
- **content.opalina.vn:** Bài website → tab "Bài opalina.vn", đi qua cổng quản lý.
- **Bấm Execute trong n8n:** chỉ là xem trước. Mở node `Xét` để xem danh sách; không tải ảnh, không ghi bảng.

**Lần đầu đọc hết, lần sau chỉ đọc phần mới:** kết quả quét nằm ở bảng `content_quet` (bài Page, clip, sản phẩm, giờ quét). Các node `Quét: …` quyết định lần này hỏi gì: không hỏi ai, chỉ hỏi phần mới, hay đọc lại từ đầu.

**Không làm:** không đăng bài, không sửa Page, không sửa sản phẩm trên web, không xóa gì. Chỉ thêm ảnh vào kho R2, thêm dòng vào `content_inbox`, ghi kết quả quét vào `content_quet`.

**Tắt workflow này:** `/chuafb` và tab "Bài opalina.vn" báo đang tắt, mọi phần khác của bot và trang web vẫn chạy.

**Dùng lại, không tạo khóa mới:** bảng `content_posts`, `content_inbox`, `content_quet`, token Page trong `fb_pages`, credential R2 của bot.

Mã nguồn: repo `opalina-n8n-hermes-fb`, thư mục `n8n/san-pham-web`, tài liệu `docs/SAN-PHAM-WEB.md`. Sửa ở repo rồi đẩy lên.
