# Node của workflow Content Studio (sinh tự động, đừng sửa tay)

Nguồn: `n8n/content-studio/workflow.json` (137 node). Tên node là khóa: code gọi node theo tên (`$('Cấu hình')`), đổi tên phải sửa mọi chỗ gọi.

| Node | Loại | Tác động | Nối tới |
|---|---|---|---|
| TG: nhận tin (bot Content) | telegramTrigger | đọc/xử lý | Cấu hình |
| Lịch: đăng bài đến giờ (5 phút) | scheduleTrigger | đọc/xử lý | Cấu hình |
| Lịch: nhắc dịp lễ (8h05) | scheduleTrigger | đọc/xử lý | Cấu hình |
| Chạy thử bằng tay | manualTrigger | đọc/xử lý | Cấu hình |
| Cấu hình | code | đọc/xử lý | Việc gì? |
| Việc gì? | switch | đọc/xử lý | TG: đọc tin (nhánh 0), TG: đọc nút (nhánh 1), Đăng: bài đã lên lịch (nhánh 2), Lịch dịp: hôm nay (nhánh 3), Thử: giả lập tư liệu (nhánh 4) |
| TG: đọc tin | code | đọc/xử lý | Tin loại gì? |
| Tin loại gì? | switch | đọc/xử lý | Tư liệu: tin mới? (nhánh 0), Ghi chú: tin mới? (nhánh 1), TG: trả lời (nhánh 2), Bỏ tư liệu: lấy tư liệu (nhánh 3), TG: đọc nút (nhánh 4) |
| Tư liệu: tin mới? | dataTable | ghi | Tư liệu: giữ chỗ |
| Tư liệu: giữ chỗ | dataTable | ghi | Đúng dung lượng? |
| Đúng dung lượng? | if | đọc/xử lý | TG: tải file (nhánh 0), Tư liệu: chốt file (nhánh 1) |
| TG: tải file | telegram | đọc/xử lý | Tư liệu: gắn thông tin |
| Tư liệu: gắn thông tin | code | ghi | Tải được file? |
| Tải được file? | if | đọc/xử lý | Tư liệu: lưu R2 (nhánh 0), Lỗi file Telegram? (nhánh 1) |
| Tư liệu: lưu R2 | s3 | ghi | Tư liệu thử? |
| Tư liệu thử? | if | đọc/xử lý | Tư liệu: ghi inbox (nhánh 0), Tư liệu: chốt file (nhánh 1) |
| Tư liệu: ghi inbox | dataTable | ghi | Thử: sang soạn bài |
| Tư liệu: chốt file | dataTable | ghi | Tư liệu: đợi album |
| Lỗi file Telegram? | if | đọc/xử lý | Tư liệu: chốt file |
| Tư liệu: đợi album | wait | ghi | Tư liệu: đọc album |
| Tư liệu: đọc album | dataTable | đọc/xử lý | Tư liệu: báo đã nhận? |
| Tư liệu: báo đã nhận? | code | ghi | Tư liệu: khóa menu |
| Tư liệu: khóa menu | dataTable | ghi | Tư liệu: nội dung menu |
| Tư liệu: nội dung menu | code | ghi | Đủ file? |
| Đủ file? | if | đọc/xử lý | Thiếu mô tả? (nhánh 0), TG: trả lời (nhánh 1) |
| Thử: sang soạn bài | code | đọc/xử lý | Soạn: tư liệu của chat |
| Tư liệu: ghi ghi chú | dataTable | ghi | Ghi chú: trả lời |
| Ghi chú: tin mới? | dataTable | đọc/xử lý | Ghi chú: đọc bộ |
| Ghi chú: đọc bộ | dataTable | đọc/xử lý | Ghi chú: ghép đúng bộ |
| Ghi chú: ghép đúng bộ | code | đọc/xử lý | Ghi chú hợp lệ? |
| Ghi chú hợp lệ? | if | đọc/xử lý | Tư liệu: ghi ghi chú (nhánh 0), TG: trả lời (nhánh 1) |
| Ghi chú: trả lời | code | đọc/xử lý | Ghi chú: chỉ báo? |
| Ghi chú: chỉ báo? | if | đọc/xử lý | TG: trả lời (nhánh 0), Tư liệu hỗn hợp? (nhánh 1) |
| TG: trả lời | telegram | ghi |  |
| TG: trả lời + nút Soạn bài | telegram | ghi |  |
| TG: chọn cách tách | telegram | đọc/xử lý |  |
| Tư liệu hỗn hợp? | if | đọc/xử lý | TG: chọn cách tách (nhánh 0), TG: trả lời + nút Soạn bài (nhánh 1) |
| Thiếu mô tả? | if | đọc/xử lý | TG: xin mô tả (nhánh 0), Tư liệu hỗn hợp? (nhánh 1) |
| TG: xin mô tả | telegram | đọc/xử lý |  |
| Bỏ tư liệu: lấy tư liệu | dataTable | đọc/xử lý | Bỏ tư liệu: đánh dấu |
| Bỏ tư liệu: đánh dấu | code | đọc/xử lý | Có dòng để bỏ? |
| Có dòng để bỏ? | if | đọc/xử lý | Bỏ tư liệu: xác nhận (nhánh 0), Bỏ tư liệu: trả lời (nhánh 1) |
| Bỏ tư liệu: xác nhận | dataTable | đọc/xử lý | Bỏ tư liệu: trả lời |
| Bỏ tư liệu: trả lời | code | đọc/xử lý | TG: trả lời |
| Tư liệu: đánh dấu đã dùng | dataTable | ghi |  |
| Thử: giả lập tư liệu | code | đọc/xử lý | Thử: tải ảnh mẫu |
| Thử: tải ảnh mẫu | httpRequest | đọc/xử lý | Tư liệu: gắn thông tin |
| TG: đọc nút | code | đọc/xử lý | Cần đáp nút? |
| TG: đáp nút | telegram | ghi | Nút gì? |
| Cần đáp nút? | if | đọc/xử lý | TG: đáp nút (nhánh 0), Nút gì? (nhánh 1) |
| Nút gì? | switch | đọc/xử lý | Soạn: tư liệu của chat (nhánh 0), Bài: đọc (viết lại) (nhánh 1), Bài: đọc (đổi ảnh) (nhánh 2), Bài: đọc (đăng) (nhánh 3), Bài: đọc (lịch/hủy) (nhánh 4), Bỏ tư liệu: lấy tư liệu (nhánh 5) |
| Soạn: tư liệu của chat | dataTable | đọc/xử lý | Thư viện: bài Opalina |
| Bài: đọc (viết lại) | dataTable | đọc/xử lý | Viết lại: chọn giọng |
| Catalog: sản phẩm opalina.vn | httpRequest | đọc/xử lý | Soạn: chuẩn bị |
| Viết lại: chọn giọng | code | đọc/xử lý | Viết lại: bước nào? |
| Viết lại: bước nào? | switch | đọc/xử lý | TG: chọn giọng (nhánh 0), TG: chọn dịp (nhánh 1), Thư viện: bài Opalina (nhánh 2), TG: trả lời (nhánh 3) |
| TG: chọn giọng | telegram | đọc/xử lý |  |
| TG: chọn dịp | telegram | đọc/xử lý |  |
| Thư viện: bài Opalina | httpRequest | đọc/xử lý | Catalog: sản phẩm opalina.vn |
| Soạn: chuẩn bị | code | đọc/xử lý | Có tư liệu? |
| Có tư liệu? | if | đọc/xử lý | Soạn mới? (nhánh 0), Cần chọn lại? (nhánh 1) |
| Cần chọn lại? | if | đọc/xử lý | TG: chọn cách tách (nhánh 0), TG: trả lời (nhánh 1) |
| Soạn mới? | if | đọc/xử lý | Soạn: khóa bộ tư liệu (nhánh 0), Cần đọc ảnh? (nhánh 1) |
| Soạn: khóa bộ tư liệu | dataTable | đọc/xử lý | Soạn: dữ liệu đã khóa |
| Soạn: dữ liệu đã khóa | code | đọc/xử lý | Cần đọc ảnh? |
| Cần đọc ảnh? | if | đọc/xử lý | Soạn: hai góc ảnh (nhánh 0), Hermes: viết bài (nhánh 1) |
| Soạn: hai góc ảnh | code | đọc/xử lý | R2: tải ảnh bìa (nhận mẫu) |
| R2: tải ảnh bìa (nhận mẫu) | s3 | đọc/xử lý | Soạn: gắn ảnh |
| Soạn: gắn ảnh | code | đọc/xử lý | Hermes: viết bài |
| Hermes: viết bài | httpRequest | đọc/xử lý | Kiểm bài |
| Kiểm bài | code | đọc/xử lý | Giữ bản cũ? |
| Soạn: tư liệu đã dùng | code | đọc/xử lý | Tư liệu: đánh dấu đã dùng |
| Bài: đọc (đổi ảnh) | dataTable | đọc/xử lý | Ảnh: đổi chế độ |
| Ảnh: đổi chế độ | code | đọc/xử lý | Đổi được ảnh? |
| Ảnh: chuẩn bị | code | đọc/xử lý | Sửa ảnh? |
| Giữ bản cũ? | if | đọc/xử lý | TG: trả lời (nhánh 0), Ảnh: chuẩn bị (nhánh 1) |
| Đổi được ảnh? | if | đọc/xử lý | Ảnh: chuẩn bị (nhánh 0), TG: trả lời (nhánh 1) |
| Sửa ảnh? | if | đọc/xử lý | Ghép hai góc? (nhánh 0), Ảnh: ghi vào bài (nhánh 1) |
| R2: tải ảnh bìa | s3 | đọc/xử lý | Ảnh: data URL |
| Ghép hai góc? | if | đọc/xử lý | Bìa: hai tệp (nhánh 0), R2: tải ảnh bìa (nhánh 1) |
| Bìa: hai tệp | code | đọc/xử lý | R2: hai ảnh gốc |
| R2: hai ảnh gốc | s3 | đọc/xử lý | Bìa: chuẩn hóa |
| Bìa: chuẩn hóa | editImage | đọc/xử lý | Bìa: bố cục |
| Bìa: bố cục | code | đọc/xử lý | Bìa: đủ hai ảnh? |
| Bìa: đủ hai ảnh? | if | đọc/xử lý | Bìa: vừa khung 1 (nhánh 0), Bìa: kiểm JPEG (nhánh 1) |
| Bìa: vừa khung 1 | editImage | đọc/xử lý | Bìa: đặt ảnh 1 |
| Bìa: đặt ảnh 1 | editImage | đọc/xử lý | Bìa: vừa khung 2 |
| Bìa: vừa khung 2 | editImage | đọc/xử lý | Bìa: đặt ảnh 2 |
| Bìa: đặt ảnh 2 | editImage | đọc/xử lý | Bìa: kiểm JPEG |
| Bìa: kiểm JPEG | code | đọc/xử lý | Có ảnh mới? |
| Ảnh: data URL | code | đọc/xử lý | Ảnh: gọi model (9router) |
| Ảnh: gọi model (9router) | httpRequest | đọc/xử lý | Model trả ảnh? |
| Model trả ảnh? | if | đọc/xử lý | Ảnh: lấy kết quả (nhánh 0), Ảnh: gọi model dự phòng (nhánh 1) |
| Ảnh: gọi model dự phòng | httpRequest | đọc/xử lý | Ảnh: lấy kết quả |
| Ảnh: lấy kết quả | code | đọc/xử lý | Có ảnh mới? |
| Có ảnh mới? | if | đọc/xử lý | R2: lưu ảnh đã sửa (nhánh 0), Ảnh: ghi vào bài (nhánh 1) |
| R2: lưu ảnh đã sửa | s3 | ghi | Ảnh: ghi vào bài |
| Ảnh: ghi vào bài | code | đọc/xử lý | Bản mới? |
| Bản mới? | if | đọc/xử lý | Bài: lưu bản xem trước (nhánh 0), Bài: cập nhật nếu chưa đăng (nhánh 1) |
| Bài: lưu bản xem trước | dataTable | ghi | Soạn: tư liệu đã dùng, Xem trước: chuẩn bị |
| Bài: cập nhật nếu chưa đăng | dataTable | ghi | Xem trước: chuẩn bị |
| Xem trước: chuẩn bị | code | đọc/xử lý | Có ảnh xem trước? |
| Có ảnh xem trước? | if | đọc/xử lý | R2: tải ảnh xem trước (nhánh 0), TG: duyệt video hoặc chữ (nhánh 1) |
| R2: tải ảnh xem trước | s3 | đọc/xử lý | TG: gửi ảnh xem trước |
| TG: gửi ảnh xem trước | telegram | ghi | TG: gửi bài + nút duyệt |
| TG: gửi bài + nút duyệt | telegram | ghi |  |
| TG: duyệt video hoặc chữ | telegram | đọc/xử lý |  |
| Bài: đọc (lịch/hủy) | dataTable | đọc/xử lý | Bài: đặt lịch / hủy |
| Bài: đặt lịch / hủy | code | ghi | Đổi được? |
| Đổi được? | if | đọc/xử lý | Bài: ghi lịch / hủy (nhánh 0), Lịch/hủy: trả lời (nhánh 1) |
| Bài: ghi lịch / hủy | dataTable | ghi | Lịch/hủy: trả lời |
| Lịch/hủy: trả lời | code | đọc/xử lý | TG: trả lời |
| Đăng: bài đã lên lịch | dataTable | đọc/xử lý | Đăng: chọn bài |
| Bài: đọc (đăng) | dataTable | đọc/xử lý | Đăng: chọn bài |
| Đăng: chọn bài | code | đọc/xử lý | Đăng được? |
| Đăng được? | if | đọc/xử lý | Đăng: khóa bài (nhánh 0), Đăng: trả lời không đăng (nhánh 1) |
| Đăng: trả lời không đăng | code | đọc/xử lý | TG: trả lời |
| Đăng: khóa bài | dataTable | ghi | Page: lấy token |
| Page: lấy token | dataTable | đọc/xử lý | Đăng: danh sách media |
| Đăng: danh sách media | code | đọc/xử lý | Đăng loại gì? |
| Đăng loại gì? | switch | đọc/xử lý | R2: tải ảnh đăng (nhánh 0), R2: tải video đăng (nhánh 1), FB: gom ảnh (nhánh 2), Đăng: kết quả (nhánh 3) |
| R2: tải ảnh đăng | s3 | đọc/xử lý | FB: tải ảnh lên (ẩn) |
| R2: tải video đăng | s3 | đọc/xử lý | FB: đăng video |
| FB: tải ảnh lên (ẩn) | httpRequest | **ĐĂNG Facebook** | FB: gom ảnh |
| FB: gom ảnh | code | ghi | Ảnh lên đủ? |
| Ảnh lên đủ? | if | đọc/xử lý | FB: đăng bài (nhánh 0), Đăng: kết quả (nhánh 1) |
| FB: đăng bài | httpRequest | **ĐĂNG Facebook** | Đăng: kết quả |
| FB: đăng video | httpRequest | **ĐĂNG Facebook** | Đăng: kết quả |
| Đăng: kết quả | code | đọc/xử lý | Bài: ghi kết quả đăng |
| Bài: ghi kết quả đăng | dataTable | ghi | Theo dõi comment? |
| Theo dõi comment? | if | đọc/xử lý | Bài theo dõi: thêm bài mới đăng (nhánh 0), Đăng: tin báo (nhánh 1) |
| Bài theo dõi: thêm bài mới đăng | dataTable | ghi | Đăng: tin báo |
| Đăng: tin báo | code | đọc/xử lý | Đăng lỗi? |
| Đăng lỗi? | if | đọc/xử lý | TG: báo đăng lỗi (nhánh 0), TG: trả lời (nhánh 1) |
| TG: báo đăng lỗi | telegram | ghi |  |
| Lịch dịp: hôm nay | code | đọc/xử lý | TG: trả lời |
