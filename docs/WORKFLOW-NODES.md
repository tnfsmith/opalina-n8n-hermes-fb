# Node của workflow Content Studio (sinh tự động, đừng sửa tay)

Nguồn: `n8n/content-studio/workflow.json` (89 node). Tên node là khóa: code gọi node theo tên (`$('Cấu hình')`), đổi tên phải sửa mọi chỗ gọi.

| Node | Loại | Tác động | Nối tới |
|---|---|---|---|
| TG: nhận tin (bot Content) | telegramTrigger | đọc/xử lý | Cấu hình |
| Lịch: đăng bài đến giờ (5 phút) | scheduleTrigger | đọc/xử lý | Cấu hình |
| Lịch: nhắc dịp lễ (8h05) | scheduleTrigger | đọc/xử lý | Cấu hình |
| Chạy thử bằng tay | manualTrigger | đọc/xử lý | Cấu hình |
| Cấu hình | code | đọc/xử lý | Việc gì? |
| Việc gì? | switch | đọc/xử lý | TG: đọc tin (nhánh 0), TG: đọc nút (nhánh 1), Đăng: bài đã lên lịch (nhánh 2), Lịch dịp: hôm nay (nhánh 3), Thử: giả lập tư liệu (nhánh 4) |
| TG: đọc tin | code | đọc/xử lý | Tin loại gì? |
| Tin loại gì? | switch | đọc/xử lý | TG: tải file (nhánh 0), Tư liệu: ghi ghi chú (nhánh 1), TG: trả lời (nhánh 2), Bỏ tư liệu: lấy tư liệu (nhánh 3) |
| TG: tải file | telegram | đọc/xử lý | Tư liệu: gắn thông tin |
| Tư liệu: gắn thông tin | code | ghi | Tải được file? |
| Tải được file? | if | đọc/xử lý | Tư liệu: lưu R2 (nhánh 0), Tải lỗi: trả lời (nhánh 1) |
| Tư liệu: lưu R2 | s3 | ghi | Tư liệu: ghi inbox |
| Tư liệu: ghi inbox | dataTable | ghi | Tư liệu: báo đã nhận?, Thử: sang soạn bài |
| Tư liệu: báo đã nhận? | code | ghi | TG: trả lời + nút Soạn bài |
| Thử: sang soạn bài | code | đọc/xử lý | Soạn: tư liệu của chat |
| Tư liệu: ghi ghi chú | dataTable | ghi | Ghi chú: trả lời |
| Ghi chú: trả lời | code | đọc/xử lý | TG: trả lời + nút Soạn bài |
| TG: trả lời | telegram | ghi |  |
| TG: trả lời + nút Soạn bài | telegram | ghi |  |
| Tải lỗi: trả lời | code | đọc/xử lý | TG: trả lời |
| Bỏ tư liệu: lấy tư liệu | dataTable | đọc/xử lý | Bỏ tư liệu: đánh dấu, Bỏ tư liệu: trả lời |
| Bỏ tư liệu: đánh dấu | code | đọc/xử lý | Tư liệu: đánh dấu đã dùng |
| Bỏ tư liệu: trả lời | code | đọc/xử lý | TG: trả lời |
| Tư liệu: đánh dấu đã dùng | dataTable | ghi |  |
| Thử: giả lập tư liệu | code | đọc/xử lý | Thử: tải ảnh mẫu |
| Thử: tải ảnh mẫu | httpRequest | đọc/xử lý | Tư liệu: gắn thông tin |
| TG: đọc nút | code | đọc/xử lý | TG: đáp nút |
| TG: đáp nút | telegram | ghi | Nút gì? |
| Nút gì? | switch | đọc/xử lý | Soạn: tư liệu của chat (nhánh 0), Bài: đọc (viết lại) (nhánh 1), Bài: đọc (đổi ảnh) (nhánh 2), Bài: đọc (đăng) (nhánh 3), Bài: đọc (lịch/hủy) (nhánh 4), Bỏ tư liệu: lấy tư liệu (nhánh 5) |
| Soạn: tư liệu của chat | dataTable | đọc/xử lý | Catalog: sản phẩm opalina.vn |
| Bài: đọc (viết lại) | dataTable | đọc/xử lý | Catalog: sản phẩm opalina.vn |
| Catalog: sản phẩm opalina.vn | httpRequest | đọc/xử lý | Soạn: chuẩn bị |
| Soạn: chuẩn bị | code | đọc/xử lý | Có tư liệu? |
| Có tư liệu? | if | đọc/xử lý | Cần đọc ảnh? (nhánh 0), TG: trả lời (nhánh 1) |
| Cần đọc ảnh? | if | đọc/xử lý | R2: tải ảnh bìa (nhận mẫu) (nhánh 0), Hermes: viết bài (nhánh 1) |
| R2: tải ảnh bìa (nhận mẫu) | s3 | đọc/xử lý | Soạn: gắn ảnh |
| Soạn: gắn ảnh | code | đọc/xử lý | Hermes: viết bài |
| Hermes: viết bài | httpRequest | đọc/xử lý | Kiểm bài |
| Kiểm bài | code | đọc/xử lý | Soạn: tư liệu đã dùng, Ảnh: chuẩn bị |
| Soạn: tư liệu đã dùng | code | đọc/xử lý | Tư liệu: đánh dấu đã dùng |
| Bài: đọc (đổi ảnh) | dataTable | đọc/xử lý | Ảnh: đổi chế độ |
| Ảnh: đổi chế độ | code | đọc/xử lý | Ảnh: chuẩn bị |
| Ảnh: chuẩn bị | code | đọc/xử lý | Sửa ảnh? |
| Sửa ảnh? | if | đọc/xử lý | R2: tải ảnh bìa (nhánh 0), Ảnh: ghi vào bài (nhánh 1) |
| R2: tải ảnh bìa | s3 | đọc/xử lý | Ảnh: data URL |
| Ảnh: data URL | code | đọc/xử lý | Ảnh: gọi model (9router) |
| Ảnh: gọi model (9router) | httpRequest | đọc/xử lý | Model trả ảnh? |
| Model trả ảnh? | if | đọc/xử lý | Ảnh: lấy kết quả (nhánh 0), Ảnh: gọi model dự phòng (nhánh 1) |
| Ảnh: gọi model dự phòng | httpRequest | đọc/xử lý | Ảnh: lấy kết quả |
| Ảnh: lấy kết quả | code | đọc/xử lý | Có ảnh mới? |
| Có ảnh mới? | if | đọc/xử lý | R2: lưu ảnh đã sửa (nhánh 0), Ảnh: ghi vào bài (nhánh 1) |
| R2: lưu ảnh đã sửa | s3 | ghi | Ảnh: ghi vào bài |
| Ảnh: ghi vào bài | code | đọc/xử lý | Bài: lưu bản xem trước |
| Bài: lưu bản xem trước | dataTable | ghi | Xem trước: chuẩn bị |
| Xem trước: chuẩn bị | code | đọc/xử lý | Có ảnh xem trước? |
| Có ảnh xem trước? | if | đọc/xử lý | R2: tải ảnh xem trước (nhánh 0), TG: gửi bài + nút duyệt (nhánh 1) |
| R2: tải ảnh xem trước | s3 | đọc/xử lý | TG: gửi ảnh xem trước |
| TG: gửi ảnh xem trước | telegram | ghi | TG: gửi bài + nút duyệt |
| TG: gửi bài + nút duyệt | telegram | ghi |  |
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
