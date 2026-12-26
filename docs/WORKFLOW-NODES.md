# Node của workflow Content Studio (sinh tự động, đừng sửa tay)

Nguồn: `n8n/content-studio/workflow.json` (481 node). Tên node là khóa: code gọi node theo tên (`$('Cấu hình')`), đổi tên phải sửa mọi chỗ gọi.

| Node | Loại | Tác động | Nối tới |
|---|---|---|---|
| TG: nhận tin (bot Content) | telegramTrigger | đọc/xử lý | Cài đặt: đọc |
| Lịch: đăng bài đến giờ (5 phút) | scheduleTrigger | đọc/xử lý | Cài đặt: đọc |
| Lịch: nhắc dịp lễ (8h05) | scheduleTrigger | đọc/xử lý | Cài đặt: đọc |
| Chạy thử bằng tay | manualTrigger | đọc/xử lý | Cài đặt: đọc |
| Lịch: rà kho (9h thứ Hai) | scheduleTrigger | đọc/xử lý | Cài đặt: đọc |
| Cài đặt: đọc | dataTable | đọc/xử lý | Cấu hình |
| Cấu hình | code | đọc/xử lý | Việc gì? |
| Dash: nhận lệnh | executeWorkflowTrigger | đọc/xử lý | Cài đặt: đọc |
| Việc gì? | switch | đọc/xử lý | TG: đọc tin (nhánh 0), Nút chọn mẫu? (nhánh 1), Đăng: bài đã lên lịch (nhánh 2), Xoay: lịch đang chạy (nhánh 2), Gợi ý: bài vừa đăng (nhánh 2), Chuyển: việc gì? (nhánh 2), Lịch dịp: hôm nay (nhánh 3), Gợi ý: đọc lịch (nhánh 3), Thử: giả lập tư liệu (nhánh 4), Dọn: đọc bài (nhánh 5), Chuyển: việc gì? (nhánh 6) |
| TG: đọc tin | code | đọc/xử lý | Tin loại gì? |
| Tin loại gì? | switch | đọc/xử lý | Tư liệu: tin mới? (nhánh 0), Ghi chú: tin mới? (nhánh 1), Dash? TG: trả lời (nhánh 2), Bỏ tư liệu: lấy tư liệu (nhánh 3), TG: đọc nút (nhánh 4), Dọn: đọc bài (nhánh 5) |
| Tư liệu: tin mới? | dataTable | ghi | Tư liệu: giữ chỗ |
| Tư liệu: giữ chỗ | dataTable | ghi | Đúng dung lượng? |
| Đúng dung lượng? | if | đọc/xử lý | TG: tải file (nhánh 0), Tư liệu: chốt file (nhánh 1) |
| TG: tải file | telegram | đọc/xử lý | Tư liệu: gắn thông tin |
| Tư liệu: gắn thông tin | code | đọc/xử lý | Tải được file? |
| Tải được file? | if | đọc/xử lý | Tư liệu: dấu vân tay (nhánh 0), Lỗi file Telegram? (nhánh 1) |
| Tư liệu: dấu vân tay | crypto | ghi | Tư liệu: file giống |
| Tư liệu: file giống | dataTable | ghi | Tư liệu: có sẵn chưa? |
| Tư liệu: có sẵn chưa? | code | đọc/xử lý | Đã có file? |
| Đã có file? | if | đọc/xử lý | Tư liệu thử? (nhánh 0), Tư liệu: lưu R2 (nhánh 1) |
| Tư liệu: lưu R2 | s3 | ghi | Tư liệu thử? |
| Tư liệu thử? | if | đọc/xử lý | Tư liệu: ghi inbox (nhánh 0), Tư liệu: chốt file (nhánh 1) |
| Tư liệu: ghi inbox | dataTable | ghi | Thử: sang soạn bài |
| Tư liệu: chốt file | dataTable | ghi | Tư liệu: đợi album |
| Lỗi file Telegram? | if | đọc/xử lý | Tư liệu: chốt file |
| Tư liệu: đợi album | wait | ghi | Tư liệu: đọc album |
| Tư liệu: đọc album | dataTable | đọc/xử lý | Tư liệu: báo đã nhận? |
| Tư liệu: báo đã nhận? | code | đọc/xử lý | Tư liệu: khóa menu |
| Tư liệu: khóa menu | dataTable | ghi | Tư liệu: nội dung menu |
| Tư liệu: nội dung menu | code | đọc/xử lý | Đủ file? |
| Đủ file? | if | đọc/xử lý | Thiếu mô tả? (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Thử: sang soạn bài | code | đọc/xử lý | Soạn: tư liệu của chat |
| Tư liệu: ghi ghi chú | dataTable | ghi | Ghi chú: trả lời |
| Ghi chú: tin mới? | dataTable | đọc/xử lý | Ghi chú: đọc bộ |
| Ghi chú: đọc bộ | dataTable | đọc/xử lý | Ghi chú: đọc bản nháp |
| Ghi chú: đọc bản nháp | dataTable | đọc/xử lý | Ghi chú: ghép đúng bộ |
| Ghi chú: ghép đúng bộ | code | đọc/xử lý | Ghi chú: sửa bài đang mở?, Nhớ: bài đang mở? |
| Ghi chú: sửa bài đang mở? | if | đọc/xử lý | TG: đọc nút (nhánh 0), Ghi chú hợp lệ? (nhánh 1) |
| Ghi chú hợp lệ? | if | đọc/xử lý | Tư liệu: ghi ghi chú (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Ghi chú: trả lời | code | đọc/xử lý | Ghi chú: chỉ báo? |
| Ghi chú: chỉ báo? | if | đọc/xử lý | Trả lời: loại nào? (nhánh 0), Thiếu mô tả? (nhánh 1) |
| TG: trả lời | telegram | ghi |  |
| Trả lời: loại nào? | switch | đọc/xử lý | Dash? Chọn mẫu: mấy nút? (nhánh 0), Thiếu mô tả? (nhánh 1), Dash? TG: trả lời (nhánh 2) |
| Chọn mẫu: mấy nút? | switch | đọc/xử lý | TG: chọn mẫu 1 (nhánh 0), TG: chọn mẫu 2 (nhánh 1), TG: chọn mẫu 3 (nhánh 2), TG: chọn mẫu 4 (nhánh 3), TG: chọn mẫu 5 (nhánh 4), TG: chọn mẫu 6 (nhánh 5), TG: chọn mẫu 7 (nhánh 6), TG: chọn mẫu 8 (nhánh 7) |
| TG: chọn mẫu 1 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 2 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 3 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 4 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 5 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 6 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 7 | telegram | đọc/xử lý |  |
| TG: chọn mẫu 8 | telegram | đọc/xử lý |  |
| TG: trả lời + nút Soạn bài | telegram | ghi | Dash: kết quả |
| TG: chọn cách tách | telegram | đọc/xử lý | Dash: kết quả |
| Tư liệu hỗn hợp? | if | đọc/xử lý | Dash? TG: chọn cách tách (nhánh 0), Dash? TG: trả lời + nút Soạn bài (nhánh 1) |
| Thiếu mô tả? | if | đọc/xử lý | Dash? TG: xin mô tả (nhánh 0), Tư liệu hỗn hợp? (nhánh 1) |
| TG: xin mô tả | telegram | đọc/xử lý | Dash: kết quả |
| Bỏ tư liệu: lấy tư liệu | dataTable | đọc/xử lý | Bỏ tư liệu: đánh dấu |
| Bỏ tư liệu: đánh dấu | code | đọc/xử lý | Có dòng để bỏ? |
| Có dòng để bỏ? | if | đọc/xử lý | Bỏ tư liệu: xác nhận (nhánh 0), Bỏ tư liệu: trả lời (nhánh 1) |
| Bỏ tư liệu: xác nhận | dataTable | đọc/xử lý | Bỏ tư liệu: trả lời |
| Bỏ tư liệu: trả lời | code | đọc/xử lý | Trả lời: loại nào? |
| Tư liệu: đánh dấu đã dùng | dataTable | ghi |  |
| Thử: giả lập tư liệu | code | đọc/xử lý | Thử: tải ảnh mẫu |
| Thử: tải ảnh mẫu | httpRequest | đọc/xử lý | Tư liệu: gắn thông tin |
| TG: đọc nút | code | đọc/xử lý | Cần đáp nút?, Nhớ: bài đang mở? |
| Nút chọn mẫu? | if | đọc/xử lý | Chọn mẫu: đọc bộ (nhánh 0), TG: đọc nút (nhánh 1) |
| Chọn mẫu: đọc bộ | dataTable | đọc/xử lý | Chọn mẫu: đọc bài |
| Chọn mẫu: đọc bài | dataTable | đọc/xử lý | Chọn mẫu: xử lý |
| Chọn mẫu: xử lý | code | đọc/xử lý | Chọn mẫu: dòng cần ghi |
| Chọn mẫu: dòng cần ghi | code | đọc/xử lý | Chọn mẫu: ghi |
| Chọn mẫu: ghi | dataTable | đọc/xử lý | TG: đọc nút |
| TG: đáp nút | telegram | ghi | Nút gì? |
| Cần đáp nút? | if | đọc/xử lý | TG: đáp nút (nhánh 0), Nút gì? (nhánh 1) |
| Nút gì? | switch | đọc/xử lý | Soạn: tư liệu của chat (nhánh 0), Bài: đọc (viết lại) (nhánh 1), Bài: đọc (đổi ảnh) (nhánh 2), Bài: đọc (đăng) (nhánh 3), Bài: đọc (lịch/hủy) (nhánh 4), Bỏ tư liệu: lấy tư liệu (nhánh 5), Web: đọc bài web (nhánh 6), Web: đọc bài (đăng) (nhánh 7), Sửa: đọc bài (nhánh 8), Kho: đọc bài (nhánh 9), Kho: đọc bản cần lưu (nhánh 10), Web: đọc để xem (nhánh 11), Bộ: đọc tư liệu (nhánh 12), Chọn mẫu: tin (nhánh 13), Tư liệu: đọc dòng của chat (nhánh 14), Xoay: đọc lịch (nhánh 15), Tệp: đọc bài (nhánh 16), Danh mục: đọc bài (nhánh 17), Link: đọc nút (nhánh 18), Tiêu đề: đọc bài (nhánh 19), Bản sửa: đọc bài (nhánh 20), Danh sách: đọc bài (nhánh 21), SP: đọc nút (nhánh 22), Lời: đọc bài (nhánh 23), Bảng: xem cài đặt? (nhánh 24), Style: xử lý (nhánh 25) |
| Chọn mẫu: tin | code | đọc/xử lý | Trả lời: loại nào? |
| Bộ: đọc tư liệu | dataTable | đọc/xử lý | Bộ: dựng menu |
| Bộ: dựng menu | code | đọc/xử lý | Bộ: gửi được? |
| Bộ: gửi được? | if | đọc/xử lý | Bộ: khóa menu (nhánh 0), Dash? TG: trả lời (nhánh 1) |
| Bộ: khóa menu | dataTable | đọc/xử lý | Bộ: giành được? |
| Bộ: giành được? | if | đọc/xử lý | Bộ: nội dung menu (nhánh 0), Dash: kết quả (nhánh 1) |
| Bộ: nội dung menu | code | đọc/xử lý | Thiếu mô tả? |
| Tư liệu: đọc dòng của chat | dataTable | đọc/xử lý | Tư liệu: đọc bài của chat |
| Tư liệu: đọc bài của chat | dataTable | đọc/xử lý | Tư liệu: xử lý |
| Tư liệu: xử lý | code | đọc/xử lý | Tư liệu: cần lưu? |
| Tư liệu: cần lưu? | if | ghi | Tư liệu: các phần (nhánh 0), Tư liệu: dòng cần cất (nhánh 1) |
| Tư liệu: các phần | code | đọc/xử lý | Tư liệu: lưu từng phần |
| Tư liệu: lưu từng phần | dataTable | ghi | Tư liệu: dòng cần cất |
| Tư liệu: dòng cần cất | code | đọc/xử lý | Tư liệu: cất bộ |
| Tư liệu: cất bộ | dataTable | ghi | Tư liệu: tiếp theo |
| Tư liệu: tiếp theo | code | đọc/xử lý | Tư liệu: soạn luôn? |
| Tư liệu: soạn luôn? | if | ghi | Soạn: tư liệu của chat (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Nhắc: việc gì? | code | đọc/xử lý | Tư liệu: đọc dòng của chat |
| Soạn: tư liệu của chat | dataTable | đọc/xử lý | Soạn: bài gần đây |
| Bài: đọc (viết lại) | dataTable | đọc/xử lý | Viết lại: chọn giọng |
| Catalog: sản phẩm opalina.vn | httpRequest | đọc/xử lý | Catalog: giá phân loại |
| Catalog: giá phân loại | httpRequest | đọc/xử lý | Soạn: chuẩn bị |
| Viết lại: chọn giọng | code | đọc/xử lý | Viết lại: bước nào? |
| Viết lại: bước nào? | switch | đọc/xử lý | Dash? TG: chọn giọng (nhánh 0), Dash? TG: chọn dịp (nhánh 1), Soạn: bài gần đây (nhánh 2), Dash? TG: trả lời (nhánh 3) |
| TG: chọn giọng | telegram | đọc/xử lý |  |
| TG: chọn dịp | telegram | đọc/xử lý |  |
| Soạn: bài gần đây | dataTable | đọc/xử lý | Catalog: sản phẩm opalina.vn |
| Soạn: chuẩn bị | code | đọc/xử lý | Có tư liệu? |
| Có tư liệu? | if | đọc/xử lý | Soạn mới? (nhánh 0), Cần chọn lại? (nhánh 1) |
| Cần chọn lại? | if | đọc/xử lý | Dash? TG: chọn cách tách (nhánh 0), Dash? TG: trả lời (nhánh 1) |
| Soạn mới? | if | đọc/xử lý | Soạn: khóa bộ tư liệu (nhánh 0), Cần đọc ảnh? (nhánh 1) |
| Soạn: khóa bộ tư liệu | dataTable | đọc/xử lý | Soạn: dữ liệu đã khóa, Soạn: phần cần lưu riêng |
| Soạn: dữ liệu đã khóa | code | đọc/xử lý | Cần đọc ảnh? |
| Soạn: phần cần lưu riêng | code | đọc/xử lý | Soạn: lưu riêng từng phần |
| Soạn: lưu riêng từng phần | dataTable | đọc/xử lý |  |
| Cần đọc ảnh? | if | đọc/xử lý | Soạn: hai góc ảnh (nhánh 0), Viết bằng model riêng? (nhánh 1) |
| Soạn: hai góc ảnh | code | đọc/xử lý | R2: tải ảnh bìa (nhận mẫu) |
| R2: tải ảnh bìa (nhận mẫu) | s3 | đọc/xử lý | Soạn: gắn ảnh |
| Soạn: gắn ảnh | code | đọc/xử lý | Viết bằng model riêng? |
| Viết bằng model riêng? | if | đọc/xử lý | 9router: viết bài (nhánh 0), Hermes: viết bài (nhánh 1) |
| 9router: viết bài | httpRequest | đọc/xử lý | 9router trả bài? |
| 9router trả bài? | if | đọc/xử lý | Soát giọng (nhánh 0), Hermes: viết bài (nhánh 1) |
| Hermes: viết bài | httpRequest | đọc/xử lý | Soát giọng |
| Soát giọng | code | đọc/xử lý | Cần sửa giọng? |
| Cần sửa giọng? | if | đọc/xử lý | Hermes sửa giọng? (nhánh 0), Kiểm bài (nhánh 1) |
| 9router: sửa giọng | httpRequest | đọc/xử lý | Kiểm bài |
| Hermes sửa giọng? | if | đọc/xử lý | Hermes: sửa giọng (nhánh 0), 9router: sửa giọng (nhánh 1) |
| Hermes: sửa giọng | httpRequest | đọc/xử lý | Kiểm bài |
| Kiểm bài | code | đọc/xử lý | Giữ bản cũ? |
| Soạn: tư liệu đã dùng | code | đọc/xử lý | Tư liệu: đánh dấu đã dùng |
| Bài: đọc (đổi ảnh) | dataTable | đọc/xử lý | Ảnh: đổi chế độ |
| Ảnh: đổi chế độ | code | đọc/xử lý | Ảnh: đi đâu? |
| Ảnh: chuẩn bị | code | đọc/xử lý | Sửa ảnh? |
| Giữ bản cũ? | if | đọc/xử lý | Dash? TG: trả lời (nhánh 0), Ảnh: chuẩn bị (nhánh 1) |
| Ảnh: đi đâu? | switch | đọc/xử lý | Ảnh: chuẩn bị (nhánh 0), Dash? TG: menu trang trí (nhánh 1), Dash? TG: trả lời (nhánh 2), Dash? TG: menu dải giá (nhánh 3) |
| TG: menu trang trí | telegram | đọc/xử lý |  |
| TG: menu dải giá | telegram | đọc/xử lý |  |
| Sửa ảnh? | if | đọc/xử lý | Cần model ảnh? (nhánh 0), Ảnh: ghi vào bài (nhánh 1) |
| R2: tải ảnh bìa | s3 | đọc/xử lý | Ảnh: data URL |
| Cần model ảnh? | if | đọc/xử lý | R2: tải ảnh bìa (nhánh 0), Bìa: các tệp (nhánh 1) |
| Bìa: các tệp | code | đọc/xử lý | R2: ảnh gốc làm bìa |
| R2: ảnh gốc làm bìa | s3 | đọc/xử lý | Bìa: chuẩn hóa |
| Bìa: chuẩn hóa | editImage | đọc/xử lý | Bìa: dựng |
| Bìa: dựng | code | đọc/xử lý | Bìa: xuất JPEG |
| Bìa: xuất JPEG | editImage | đọc/xử lý | Bìa: kiểm JPEG |
| Bìa: kiểm JPEG | code | đọc/xử lý | Có ảnh mới? |
| Ảnh: data URL | code | đọc/xử lý | Đọc được ảnh gốc? |
| Ảnh: gọi model (9router) | httpRequest | đọc/xử lý | Model trả ảnh? |
| Đọc được ảnh gốc? | if | đọc/xử lý | Ảnh: gọi model (9router) (nhánh 0), Ảnh: lấy kết quả (nhánh 1) |
| Model trả ảnh? | if | đọc/xử lý | Ảnh: lấy kết quả (nhánh 0), Ảnh: gọi model dự phòng (nhánh 1) |
| Ảnh: gọi model dự phòng | httpRequest | đọc/xử lý | Ảnh: lấy kết quả |
| Ảnh: lấy kết quả | code | đọc/xử lý | Bìa: chuẩn hóa |
| Có ảnh mới? | if | đọc/xử lý | R2: lưu ảnh đã sửa (nhánh 0), Ảnh: ghi vào bài (nhánh 1) |
| R2: lưu ảnh đã sửa | s3 | ghi | Ảnh: ghi vào bài |
| Ảnh: ghi vào bài | code | đọc/xử lý | Bản mới? |
| Bản mới? | if | đọc/xử lý | Bài: lưu bản xem trước (nhánh 0), Bài: cập nhật nếu chưa đăng (nhánh 1) |
| Bài: lưu bản xem trước | dataTable | ghi | Soạn: tư liệu đã dùng, Xem trước: bài, Nhắc: việc gì? |
| Bài: cập nhật nếu chưa đăng | dataTable | ghi | Xem trước: bài |
| Xem trước: bài | code | đọc/xử lý | Xem trước: bài web |
| Xem trước: bài web | dataTable | đọc/xử lý | Xem trước: chuẩn bị |
| Xem trước: chuẩn bị | code | đọc/xử lý | Có ảnh xem trước?, Nhớ: bài đang mở? |
| Có ảnh xem trước? | if | đọc/xử lý | R2: tải ảnh xem trước (nhánh 0), Xem trước: bộ nút nào? (nhánh 1) |
| R2: tải ảnh xem trước | s3 | đọc/xử lý | Dash? TG: gửi ảnh xem trước |
| TG: gửi ảnh xem trước | telegram | ghi | Xem trước: tin kèm nút |
| Xem trước: tin kèm nút | code | đọc/xử lý | Xem trước: bộ nút nào? |
| Xem trước: bộ nút nào? | switch | đọc/xử lý | Dash? TG: gửi bài + nút duyệt (nhánh 0), Dash? TG: duyệt video hoặc chữ (nhánh 1), Dash? TG: bài đang hẹn giờ (nhánh 2), Dash? TG: bài trong kho (nhánh 3), Dash? TG: trả lời (nhánh 4), Dash? TG: bài trên Page (nhánh 5) |
| TG: gửi bài + nút duyệt | telegram | ghi |  |
| TG: duyệt video hoặc chữ | telegram | đọc/xử lý |  |
| TG: bài đang hẹn giờ | telegram | đọc/xử lý |  |
| TG: bài trong kho | telegram | đọc/xử lý |  |
| TG: bài trên Page | telegram | đọc/xử lý |  |
| Sửa: đọc bài | dataTable | đọc/xử lý | Sửa: tìm mã |
| Sửa: tìm mã | code | đọc/xử lý | Sửa: cần giá web? |
| Sửa: cần giá web? | if | đọc/xử lý | Sửa: đọc bài web (nhánh 0), Bài: sửa nhanh (nhánh 1) |
| Sửa: đọc bài web | dataTable | đọc/xử lý | Sửa: có mã sản phẩm? |
| Sửa: có mã sản phẩm? | if | đọc/xử lý | Sửa: giá web (nhánh 0), Bài: sửa nhanh (nhánh 1) |
| Sửa: giá web | httpRequest | đọc/xử lý | Sửa: nhiều phân loại? |
| Sửa: nhiều phân loại? | if | đọc/xử lý | Sửa: giá phân loại (nhánh 0), Bài: sửa nhanh (nhánh 1) |
| Sửa: giá phân loại | httpRequest | đọc/xử lý | Bài: sửa nhanh |
| Bài: sửa nhanh | code | đọc/xử lý | Sửa: đi đâu? |
| Sửa: đi đâu? | switch | đọc/xử lý | Ảnh: chuẩn bị (nhánh 0), Xem trước: bài (nhánh 1), Dash? TG: menu ưu đãi (nhánh 2), Dash? TG: trả lời (nhánh 3) |
| TG: menu ưu đãi | telegram | đọc/xử lý |  |
| Kho: đọc bài | dataTable | đọc/xử lý | Kho: dựng trang |
| Kho: dựng trang | code | đọc/xử lý | Kho: loại tin? |
| Kho: loại tin? | switch | đọc/xử lý | R2: ảnh trong kho (nhánh 0), Dash? TG: chữ trong kho (nhánh 1), Dash? TG: menu kho (nhánh 2) |
| R2: ảnh trong kho | s3 | đọc/xử lý | Kho: gắn ảnh |
| Kho: gắn ảnh | code | đọc/xử lý | Kho: tải được ảnh? |
| TG: ảnh trong kho | telegram | đọc/xử lý |  |
| Kho: tải được ảnh? | if | đọc/xử lý | Dash? TG: ảnh trong kho (nhánh 0), Dash? TG: chữ trong kho (nhánh 1) |
| TG: chữ trong kho | telegram | đọc/xử lý |  |
| TG: menu kho | telegram | đọc/xử lý |  |
| Kho: đọc bản cần lưu | dataTable | đọc/xử lý | Kho: chụp bản lưu |
| Kho: chụp bản lưu | code | đọc/xử lý | Kho: lưu được? |
| Kho: lưu được? | if | đọc/xử lý | Kho: ghi (nhánh 0), Kho: tin báo (nhánh 1) |
| Kho: ghi | dataTable | đọc/xử lý | Kho: tin báo |
| Kho: tin báo | code | đọc/xử lý | Dash? TG: trả lời + hai nút |
| TG: trả lời + hai nút | telegram | ghi | Dash: kết quả |
| Web: đọc bài web | dataTable | đọc/xử lý | Web: tìm bài FB |
| Web: tìm bài FB | code | đọc/xử lý | Web: đọc bài FB |
| Web: đọc bài FB | dataTable | đọc/xử lý | Web: đọc mọi bài |
| Web: đọc mọi bài | dataTable | đọc/xử lý | Web: đọc tư liệu |
| Web: đọc tư liệu | dataTable | đọc/xử lý | Web: sản phẩm hiện có |
| Web: sản phẩm hiện có | httpRequest | đọc/xử lý | Web: đang bán? |
| Web: đang bán? | if | đọc/xử lý | Web: trang đang bán (nhánh 0), Web: chuẩn bị (nhánh 1) |
| Web: trang đang bán | httpRequest | đọc/xử lý | Web: chuẩn bị |
| Web: chuẩn bị | code | đọc/xử lý | Web: đủ thông tin? |
| Web: đủ thông tin? | switch | đọc/xử lý | Web: hai ảnh (nhánh 0), Web: bài mới? (nhánh 1), Trả lời: loại nào? (nhánh 2) |
| Web: hai ảnh | code | đọc/xử lý | R2: ảnh nhận mẫu (web) |
| R2: ảnh nhận mẫu (web) | s3 | đọc/xử lý | Web: gắn ảnh |
| Web: gắn ảnh | code | đọc/xử lý | Web: chọn người viết |
| Web: chọn người viết | if | đọc/xử lý | 9router: viết bài web (nhánh 0), Hermes: viết bài web (nhánh 1) |
| 9router: viết bài web | httpRequest | đọc/xử lý | Web: bài 9router |
| Web: bài 9router | code | đọc/xử lý | Web: dùng bài 9router? |
| Web: dùng bài 9router? | if | đọc/xử lý | Web: soát lời (nhánh 0), Hermes: viết bài web (nhánh 1) |
| Hermes: viết bài web | httpRequest | đọc/xử lý | Web: soát lời |
| Web: soát lời | code | đọc/xử lý | Web: câu sai dáng? |
| Web: câu sai dáng? | if | đọc/xử lý | Hermes: sửa câu sai dáng (nhánh 0), Web: kiểm bài (nhánh 1) |
| Hermes: sửa câu sai dáng | httpRequest | đọc/xử lý | Web: kiểm bài |
| Web: kiểm bài | code | đọc/xử lý | Web: bài mới? |
| Web: bài mới? | if | đọc/xử lý | Web: thêm bài (nhánh 0), Web: cập nhật bài (nhánh 1) |
| Web: thêm bài | dataTable | đọc/xử lý | Web: còn thiếu? |
| Web: cập nhật bài | dataTable | đọc/xử lý | Web: còn thiếu? |
| Web: còn thiếu? | if | đọc/xử lý | Dash? TG: hỏi thông tin web (nhánh 0), Nhớ: bài đang mở? (nhánh 0), Web: xem trước (nhánh 1) |
| TG: hỏi thông tin web | telegram | đọc/xử lý |  |
| Web: xem trước | code | đọc/xử lý | Dash? TG: gửi tệp bài web, Nhớ: bài đang mở? |
| TG: gửi tệp bài web | telegram | ghi | Web: là bản sửa? |
| TG: duyệt bài web | telegram | đọc/xử lý |  |
| Web: là bản sửa? | if | đọc/xử lý | Dash? TG: duyệt bản sửa (nhánh 0), Dash? TG: duyệt bài web (nhánh 1) |
| TG: duyệt bản sửa | telegram | đọc/xử lý |  |
| Web: đọc để xem | dataTable | đọc/xử lý | Web: mở bài đã soạn |
| Web: mở bài đã soạn | code | đọc/xử lý | Web: mở được? |
| Web: mở được? | if | đọc/xử lý | Web: xem trước (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Tiêu đề: đọc bài | dataTable | đọc/xử lý | Tiêu đề: hỏi |
| Tiêu đề: hỏi | code | đọc/xử lý | Trả lời: loại nào?, Nhớ: bài đang mở? |
| Web: đọc bài (đăng) | dataTable | đọc/xử lý | Web: chọn bài đăng |
| Web: chọn bài đăng | code | đọc/xử lý | Web: làm gì? |
| Web: làm gì? | switch | đọc/xử lý | Web: khóa bài (nhánh 0), Web: bỏ bài (nhánh 1), Dash? TG: trả lời (nhánh 2) |
| Web: bỏ bài | dataTable | đọc/xử lý | Web: báo đã bỏ |
| Web: báo đã bỏ | code | đọc/xử lý | Dash? TG: trả lời |
| Web: khóa bài | dataTable | đọc/xử lý | WP: tệp đã có |
| WP: tệp đã có | httpRequest | đọc/xử lý | WP: tìm SKU |
| WP: tìm SKU | httpRequest | đọc/xử lý | WP: nháp đã có |
| WP: nháp đã có | httpRequest | đọc/xử lý | Web: kế hoạch đăng |
| Web: kế hoạch đăng | code | đọc/xử lý | Web: bước nào? |
| Web: bước nào? | switch | đọc/xử lý | R2: ảnh lên web (nhánh 0), Web: dựng sản phẩm (nhánh 1), Web: kết quả (nhánh 2), Web: kết quả (nhánh 3) |
| R2: ảnh lên web | s3 | đọc/xử lý | WP: tải ảnh |
| WP: tải ảnh | httpRequest | đọc/xử lý | Web: dựng sản phẩm |
| Web: dựng sản phẩm | code | đọc/xử lý | Web: ảnh đủ? |
| Web: ảnh đủ? | if | đọc/xử lý | WP: lưu sản phẩm (nháp) (nhánh 0), Web: kết quả (nhánh 1) |
| WP: lưu sản phẩm (nháp) | httpRequest | đọc/xử lý | Web: phân loại |
| Web: phân loại | code | đọc/xử lý | Web: có phân loại? |
| Web: có phân loại? | switch | đọc/xử lý | WP: phân loại đang có (nhánh 0), Web: kiểm phân loại (nhánh 1), Web: kết quả (nhánh 2) |
| WP: phân loại đang có | httpRequest | đọc/xử lý | Web: ghép phân loại |
| Web: ghép phân loại | code | đọc/xử lý | WP: lưu phân loại |
| WP: lưu phân loại | httpRequest | đọc/xử lý | Web: kiểm phân loại |
| Web: kiểm phân loại | code | đọc/xử lý | Web: công khai? |
| Web: công khai? | if | đọc/xử lý | WP: đăng công khai (nhánh 0), Web: kết quả (nhánh 1) |
| WP: đăng công khai | httpRequest | đọc/xử lý | Web: kết quả |
| Web: kết quả | code | đọc/xử lý | Web: ghi kết quả |
| Web: ghi kết quả | dataTable | đọc/xử lý | Web: bài FB cùng mẫu |
| Web: bài FB cùng mẫu | dataTable | đọc/xử lý | Web: gắn link bài FB |
| Web: gắn link bài FB | code | đọc/xử lý | Web: bài FB cần link? |
| Web: bài FB cần link? | if | đọc/xử lý | Bài: gắn link sản phẩm (nhánh 0), Web: tin báo (nhánh 1) |
| Bài: gắn link sản phẩm | dataTable | ghi | Web: tin báo |
| Web: tin báo | code | đọc/xử lý | Web: xong hẳn?, Nhớ: bài đang mở?, Kênh báo: tin |
| Web: xong hẳn? | if | đọc/xử lý | Dash? TG: trả lời + hai nút (nhánh 0), Gọi: đồng bộ link bài Facebook (nhánh 0), Dash? TG: bài web còn bước (nhánh 1) |
| TG: bài web còn bước | telegram | đọc/xử lý | Dash: kết quả |
| Gọi: đồng bộ link bài Facebook | executeWorkflow | đọc/xử lý |  |
| Tệp: đọc bài | dataTable | đọc/xử lý | Tệp: đọc tư liệu |
| Tệp: đọc tư liệu | dataTable | đọc/xử lý | Tệp: xử lý |
| Tệp: xử lý | code | đọc/xử lý | Tệp: cần ghi? |
| Tệp: cần ghi? | if | đọc/xử lý | Tệp: ghi (nhánh 0), Tệp: kết quả (nhánh 1) |
| Tệp: ghi | dataTable | đọc/xử lý | Tệp: kết quả |
| Tệp: kết quả | code | đọc/xử lý | Tệp: đi đâu? |
| Tệp: đi đâu? | switch | đọc/xử lý | Web: đọc bài (đăng) (nhánh 0), Tệp: ảnh cần xem (nhánh 1), Tệp: bảng nút (nhánh 2), Trả lời: loại nào? (nhánh 3) |
| Tệp: ảnh cần xem | code | đọc/xử lý | R2: ảnh cho bảng |
| R2: ảnh cho bảng | s3 | đọc/xử lý | Tệp: thu nhỏ |
| Tệp: thu nhỏ | editImage | đọc/xử lý | Tệp: ghép bảng ảnh |
| Tệp: ghép bảng ảnh | code | đọc/xử lý | Tệp: xuất JPEG |
| Tệp: xuất JPEG | editImage | đọc/xử lý | Dash? TG: bảng ảnh |
| TG: bảng ảnh | telegram | đọc/xử lý | Tệp: bảng nút |
| Tệp: bảng nút | code | đọc/xử lý | Dash? Tệp: mấy hàng? |
| Tệp: mấy hàng? | switch | đọc/xử lý | TG: bảng tệp 1 (nhánh 0), TG: bảng tệp 2 (nhánh 1), TG: bảng tệp 3 (nhánh 2), TG: bảng tệp 4 (nhánh 3), TG: sửa bảng tệp 1 (nhánh 4), TG: sửa bảng tệp 2 (nhánh 5), TG: sửa bảng tệp 3 (nhánh 6), TG: sửa bảng tệp 4 (nhánh 7) |
| TG: bảng tệp 1 | telegram | đọc/xử lý |  |
| TG: sửa bảng tệp 1 | telegram | đọc/xử lý |  |
| TG: bảng tệp 2 | telegram | đọc/xử lý |  |
| TG: sửa bảng tệp 2 | telegram | đọc/xử lý |  |
| TG: bảng tệp 3 | telegram | đọc/xử lý |  |
| TG: sửa bảng tệp 3 | telegram | đọc/xử lý |  |
| TG: bảng tệp 4 | telegram | đọc/xử lý |  |
| TG: sửa bảng tệp 4 | telegram | đọc/xử lý |  |
| Bài: đọc (lịch/hủy) | dataTable | đọc/xử lý | Bài: đặt lịch / hủy |
| Bài: đặt lịch / hủy | code | đọc/xử lý | Đổi được? |
| Đổi được? | if | đọc/xử lý | Bài: ghi lịch / hủy (nhánh 0), Lịch: chọn giờ? (nhánh 1) |
| Bài: ghi lịch / hủy | dataTable | ghi | Lịch/hủy: trả lời |
| Lịch/hủy: trả lời | code | đọc/xử lý | Dash? TG: trả lời + hai nút, Nhắc: việc gì? |
| Lịch: chọn giờ? | if | đọc/xử lý | Dash? TG: chọn ngày giờ (nhánh 0), Dash? TG: trả lời (nhánh 1) |
| TG: chọn ngày giờ | telegram | đọc/xử lý |  |
| Đăng: bài đã lên lịch | dataTable | đọc/xử lý | Đăng: chọn bài |
| Bài: đọc (đăng) | dataTable | đọc/xử lý | Đăng: chọn bài |
| Đăng: chọn bài | code | đọc/xử lý | Đăng được? |
| Đăng được? | if | đọc/xử lý | Đăng: khóa bài (nhánh 0), Đăng: trả lời không đăng (nhánh 1) |
| Đăng: trả lời không đăng | code | đọc/xử lý | Dash? TG: trả lời |
| Đăng: khóa bài | dataTable | ghi | Page: lấy token |
| Page: lấy token | dataTable | đọc/xử lý | Đăng: danh sách media |
| Đăng: danh sách media | code | đọc/xử lý | Đăng loại gì? |
| Đăng loại gì? | switch | đọc/xử lý | R2: tải ảnh đăng (nhánh 0), R2: tải video đăng (nhánh 1), FB: gom ảnh (nhánh 2), Đăng: kết quả (nhánh 3) |
| R2: tải ảnh đăng | s3 | đọc/xử lý | FB: tải ảnh lên (ẩn) |
| R2: tải video đăng | s3 | đọc/xử lý | FB: đăng video |
| FB: tải ảnh lên (ẩn) | httpRequest | **ĐĂNG Facebook** | FB: gom ảnh |
| FB: gom ảnh | code | đọc/xử lý | Ảnh lên đủ? |
| Ảnh lên đủ? | if | đọc/xử lý | FB: đăng bài (nhánh 0), Đăng: kết quả (nhánh 1) |
| FB: đăng bài | httpRequest | **ĐĂNG Facebook** | Đăng: kết quả |
| FB: đăng video | httpRequest | **ĐĂNG Facebook** | Đăng: kết quả |
| Đăng: kết quả | code | đọc/xử lý | Bài: ghi kết quả đăng |
| Bài: ghi kết quả đăng | dataTable | ghi | Theo dõi comment? |
| Theo dõi comment? | if | đọc/xử lý | Bài theo dõi: thêm bài mới đăng (nhánh 0), Đăng: tin báo (nhánh 1) |
| Bài theo dõi: thêm bài mới đăng | dataTable | ghi | Đăng: tin báo |
| Đăng: tin báo | code | đọc/xử lý | Đăng lỗi?, Nhắc: việc gì?, Nhắc web: việc gì?, Dash: kết quả, Kênh báo: tin |
| Đăng lỗi? | if | đọc/xử lý | Dash? TG: báo đăng lỗi (nhánh 0), Dash? TG: trả lời (nhánh 1) |
| TG: báo đăng lỗi | telegram | ghi |  |
| Lịch dịp: hôm nay | code | đọc/xử lý | Dash? TG: trả lời |
| Dọn: đọc bài | dataTable | đọc/xử lý | Dọn: đọc tư liệu |
| Dọn: đọc tư liệu | dataTable | đọc/xử lý | Dọn: các thư mục |
| Dọn: các thư mục | code | đọc/xử lý | Dọn: từng thư mục |
| Dọn: từng thư mục | splitInBatches | đọc/xử lý | Dọn: báo cáo (nhánh 0), Dọn: đọc file R2 (nhánh 1) |
| Dọn: đọc file R2 | s3 | đọc/xử lý | Dọn: từng thư mục |
| Dọn: báo cáo | code | đọc/xử lý | Dash? TG: trả lời |
| Xoay: đọc lịch | dataTable | đọc/xử lý | Xoay: đọc bài |
| Xoay: đọc bài | dataTable | đọc/xử lý | Xoay: xử lý |
| Xoay: xử lý | code | đọc/xử lý | Xoay: cần lưu? |
| Xoay: cần lưu? | switch | đọc/xử lý | Xoay: thêm lịch (nhánh 0), Xoay: lưu lịch (nhánh 1), Xoay: tin (nhánh 2) |
| Xoay: thêm lịch | dataTable | đọc/xử lý | Xoay: tin |
| Xoay: lưu lịch | dataTable | đọc/xử lý | Xoay: tin, Xoay: bài cần gỡ, Chuyển: việc gì? |
| Xoay: tin | code | đọc/xử lý | Xoay: sửa tại chỗ? |
| Xoay: bài cần gỡ | code | đọc/xử lý | Xoay: gỡ bài hẹn |
| Xoay: gỡ bài hẹn | dataTable | đọc/xử lý |  |
| Xoay: sửa tại chỗ? | if | đọc/xử lý | Dash? Xoay: mấy nút? (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Xoay: mấy nút? | switch | đọc/xử lý | TG: sửa menu 1 (nhánh 0), TG: sửa menu 2 (nhánh 1), TG: sửa menu 3 (nhánh 2), TG: sửa menu 4 (nhánh 3), TG: sửa menu 5 (nhánh 4), TG: sửa menu 6 (nhánh 5), TG: sửa menu 7 (nhánh 6), TG: sửa menu 8 (nhánh 7) |
| TG: sửa menu 1 | telegram | đọc/xử lý |  |
| TG: sửa menu 2 | telegram | đọc/xử lý |  |
| TG: sửa menu 3 | telegram | đọc/xử lý |  |
| TG: sửa menu 4 | telegram | đọc/xử lý |  |
| TG: sửa menu 5 | telegram | đọc/xử lý |  |
| TG: sửa menu 6 | telegram | đọc/xử lý |  |
| TG: sửa menu 7 | telegram | đọc/xử lý |  |
| TG: sửa menu 8 | telegram | đọc/xử lý |  |
| Xoay: lịch đang chạy | dataTable | đọc/xử lý | Xoay: tới lượt? |
| Xoay: tới lượt? | code | đọc/xử lý | Xoay: đọc bài của lịch |
| Xoay: đọc bài của lịch | dataTable | đọc/xử lý | Xoay: giá web |
| Xoay: giá web | httpRequest | đọc/xử lý | Xoay: giá phân loại |
| Xoay: giá phân loại | httpRequest | đọc/xử lý | Xoay: chọn bài |
| Xoay: chọn bài | code | đọc/xử lý | Xoay: giành lượt |
| Xoay: giành lượt | dataTable | đọc/xử lý | Xoay: bài hẹn mới, Xoay: bản nháp tới lượt, Xoay: bài lỡ giờ, Xoay: tin báo |
| Xoay: bài hẹn mới | code | đọc/xử lý | Xoay: thêm bài hẹn |
| Xoay: thêm bài hẹn | dataTable | đọc/xử lý |  |
| Xoay: bản nháp tới lượt | code | đọc/xử lý | Xoay: hẹn bản nháp |
| Xoay: hẹn bản nháp | dataTable | đọc/xử lý |  |
| Xoay: bài lỡ giờ | code | đọc/xử lý | Xoay: gỡ bài lỡ giờ |
| Xoay: gỡ bài lỡ giờ | dataTable | đọc/xử lý |  |
| Xoay: tin báo | code | đọc/xử lý | Dash? TG: trả lời, Kênh báo: tin |
| Gợi ý: bài vừa đăng | dataTable | đọc/xử lý | Gợi ý: có bài mới? |
| Gợi ý: có bài mới? | code | đọc/xử lý | Gợi ý: đọc lịch |
| Gợi ý: đọc lịch | dataTable | đọc/xử lý | Gợi ý: đọc bài |
| Gợi ý: đọc bài | dataTable | đọc/xử lý | Gợi ý: tính |
| Gợi ý: tính | code | đọc/xử lý | Gợi ý: lưu cách nào? |
| Gợi ý: lưu cách nào? | switch | đọc/xử lý | Gợi ý: thêm lịch nháp (nhánh 0), Gợi ý: lưu lịch (nhánh 1) |
| Gợi ý: thêm lịch nháp | dataTable | đọc/xử lý | Gợi ý: tin |
| Gợi ý: lưu lịch | dataTable | đọc/xử lý | Gợi ý: tin |
| Gợi ý: tin | code | đọc/xử lý | Trả lời: loại nào?, Kênh báo: tin |
| Chuyển: việc gì? | code | đọc/xử lý | Chuyển: đọc lịch |
| Chuyển: đọc lịch | dataTable | đọc/xử lý | Chuyển: chọn lịch |
| Chuyển: chọn lịch | code | đọc/xử lý | Chuyển: đọc bài |
| Chuyển: đọc bài | dataTable | đọc/xử lý | Chuyển: tính |
| Chuyển: tính | code | đọc/xử lý | Chuyển: lưu bước |
| Chuyển: lưu bước | dataTable | đọc/xử lý | Chuyển: bài kế, Chuyển: tin |
| Chuyển: bài kế | code | đọc/xử lý | Chuyển: viết một bài |
| Chuyển: viết một bài | executeWorkflow | đọc/xử lý |  |
| Chuyển: tin | code | đọc/xử lý | TG: chuyển xong |
| Link: đọc nút | code | đọc/xử lý | Link: gọi workflow |
| Link: gọi workflow | executeWorkflow | đọc/xử lý | Link: tin |
| Link: tin | code | đọc/xử lý | Trả lời: loại nào? |
| Danh sách: đọc bài | dataTable | đọc/xử lý | Danh sách: dựng |
| Danh sách: dựng | code | đọc/xử lý | Trả lời: loại nào? |
| TG: bảng chức năng | telegram | đọc/xử lý |  |
| Bảng: xem cài đặt? | if | đọc/xử lý | Bảng: cài đặt (nhánh 0), Dash? TG: bảng chức năng (nhánh 1) |
| Bảng: cài đặt | code | đọc/xử lý | Trả lời: loại nào? |
| Style: xử lý | code | đọc/xử lý | Style: cần lưu? |
| Style: cần lưu? | switch | đọc/xử lý | Style: thêm dòng (nhánh 0), Style: lưu (nhánh 1), Style: gửi ảnh? (nhánh 2) |
| Style: thêm dòng | dataTable | đọc/xử lý | Style: tin |
| Style: lưu | dataTable | đọc/xử lý | Style: tin |
| Style: gửi ảnh? | if | đọc/xử lý | Dash? TG: ảnh style (nhánh 0), Style: tin (nhánh 1) |
| TG: ảnh style | telegram | đọc/xử lý | Style: tin |
| Style: tin | code | đọc/xử lý | Xoay: sửa tại chỗ? |
| SP: đọc nút | code | đọc/xử lý | SP: gọi workflow, SP: báo chờ? |
| SP: gọi workflow | executeWorkflow | đọc/xử lý | SP: tin |
| SP: báo chờ? | if | đọc/xử lý | Dash? TG: báo đang so sản phẩm |
| TG: báo đang so sản phẩm | telegram | ghi |  |
| SP: tin | code | đọc/xử lý | SP: có bộ ảnh? |
| SP: có bộ ảnh? | if | đọc/xử lý | Bộ: đọc tư liệu (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Lời: đọc bài | dataTable | đọc/xử lý | Lời: xét |
| Lời: xét | code | đọc/xử lý | Lời: đã xác nhận? |
| Lời: đã xác nhận? | if | đọc/xử lý | Lời: gọi workflow (nhánh 0), Trả lời: loại nào? (nhánh 1) |
| Lời: gọi workflow | executeWorkflow | đọc/xử lý | Lời: tin |
| Lời: tin | code | đọc/xử lý | Trả lời: loại nào? |
| Danh mục: đọc bài | dataTable | đọc/xử lý | Danh mục: trên opalina.vn |
| Danh mục: trên opalina.vn | httpRequest | đọc/xử lý | Danh mục: của sản phẩm |
| Danh mục: của sản phẩm | httpRequest | đọc/xử lý | Danh mục: xử lý |
| Danh mục: xử lý | code | đọc/xử lý | Danh mục: lên web? |
| Danh mục: lên web? | if | đọc/xử lý | WP: đổi danh mục (nhánh 0), Danh mục: cần ghi? (nhánh 1) |
| WP: đổi danh mục | httpRequest | đọc/xử lý | Danh mục: đã lên web |
| Danh mục: đã lên web | code | đọc/xử lý | Danh mục: cần ghi? |
| Danh mục: cần ghi? | if | đọc/xử lý | Danh mục: ghi (nhánh 0), Danh mục: kết quả (nhánh 1) |
| Danh mục: ghi | dataTable | đọc/xử lý | Danh mục: kết quả |
| Danh mục: kết quả | code | đọc/xử lý | Dash? Danh mục: đi đâu? |
| Danh mục: đi đâu? | switch | đọc/xử lý | TG: danh mục 1 (nhánh 0), TG: danh mục 2 (nhánh 1), TG: danh mục 3 (nhánh 2), TG: danh mục 4 (nhánh 3), TG: danh mục 5 (nhánh 4), TG: sửa danh mục 1 (nhánh 5), TG: sửa danh mục 2 (nhánh 6), TG: sửa danh mục 3 (nhánh 7), TG: sửa danh mục 4 (nhánh 8), TG: sửa danh mục 5 (nhánh 9), Dash? TG: trả lời (nhánh 10) |
| TG: danh mục 1 | telegram | đọc/xử lý |  |
| TG: sửa danh mục 1 | telegram | đọc/xử lý |  |
| TG: danh mục 2 | telegram | đọc/xử lý |  |
| TG: sửa danh mục 2 | telegram | đọc/xử lý |  |
| TG: danh mục 3 | telegram | đọc/xử lý |  |
| TG: sửa danh mục 3 | telegram | đọc/xử lý |  |
| TG: danh mục 4 | telegram | đọc/xử lý |  |
| TG: sửa danh mục 4 | telegram | đọc/xử lý |  |
| TG: danh mục 5 | telegram | đọc/xử lý |  |
| TG: sửa danh mục 5 | telegram | đọc/xử lý |  |
| Bản sửa: đọc bài | dataTable | đọc/xử lý | Bản sửa: trang đang bán |
| Bản sửa: trang đang bán | httpRequest | đọc/xử lý | Bản sửa: xử lý |
| Bản sửa: xử lý | code | đọc/xử lý | Bản sửa: cần ghi? |
| Bản sửa: cần ghi? | if | đọc/xử lý | Bản sửa: ghi (nhánh 0), Bản sửa: đã khóa (nhánh 1) |
| Bản sửa: ghi | dataTable | đọc/xử lý | Bản sửa: đã khóa |
| Bản sửa: đã khóa | code | đọc/xử lý | Bản sửa: lên web? |
| Bản sửa: lên web? | if | đọc/xử lý | WP: cập nhật lời bài (nhánh 0), Bản sửa: kết quả (nhánh 1) |
| WP: cập nhật lời bài | httpRequest | đọc/xử lý | WP: đọc lại lời bài |
| WP: đọc lại lời bài | httpRequest | đọc/xử lý | Bản sửa: đã lên web |
| Bản sửa: đã lên web | code | đọc/xử lý | Bản sửa: lưu kết quả |
| Bản sửa: lưu kết quả | dataTable | đọc/xử lý | Bản sửa: kết quả |
| Bản sửa: kết quả | code | đọc/xử lý | Trả lời: loại nào?, Bản sửa: báo kênh |
| Bản sửa: báo kênh | code | đọc/xử lý | Kênh báo: tin |
| Nhắc web: việc gì? | code | đọc/xử lý | Nhắc web: đọc bài |
| Nhắc web: đọc bài | dataTable | đọc/xử lý | Nhắc web: đọc tư liệu |
| Nhắc web: đọc tư liệu | dataTable | đọc/xử lý | Nhắc web: tính |
| Nhắc web: tính | code | đọc/xử lý | Trả lời: loại nào? |
| Nhớ: bài đang mở? | code | đọc/xử lý | Nhớ: ghi |
| Nhớ: ghi | dataTable | đọc/xử lý |  |
| Dash: kết quả | code | đọc/xử lý | Dash: ghi kết quả, Chuyển: việc gì? |
| Dash: ghi kết quả | dataTable | đọc/xử lý |  |
| Dash? TG: trả lời | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: trả lời (nhánh 1) |
| Dash? Chọn mẫu: mấy nút? | if | đọc/xử lý | Dash: kết quả (nhánh 0), Chọn mẫu: mấy nút? (nhánh 1) |
| Dash? TG: trả lời + nút Soạn bài | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: trả lời + nút Soạn bài (nhánh 1) |
| Dash? TG: chọn cách tách | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: chọn cách tách (nhánh 1) |
| Dash? TG: xin mô tả | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: xin mô tả (nhánh 1) |
| Dash? TG: chọn giọng | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: chọn giọng (nhánh 1) |
| Dash? TG: chọn dịp | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: chọn dịp (nhánh 1) |
| Dash? TG: menu trang trí | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: menu trang trí (nhánh 1) |
| Dash? TG: menu dải giá | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: menu dải giá (nhánh 1) |
| Dash? TG: gửi ảnh xem trước | if | đọc/xử lý | Xem trước: tin kèm nút (nhánh 0), TG: gửi ảnh xem trước (nhánh 1) |
| Dash? TG: gửi bài + nút duyệt | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: gửi bài + nút duyệt (nhánh 1) |
| Dash? TG: duyệt video hoặc chữ | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: duyệt video hoặc chữ (nhánh 1) |
| Dash? TG: bài đang hẹn giờ | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: bài đang hẹn giờ (nhánh 1) |
| Dash? TG: bài trong kho | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: bài trong kho (nhánh 1) |
| Dash? TG: bài trên Page | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: bài trên Page (nhánh 1) |
| Dash? TG: menu ưu đãi | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: menu ưu đãi (nhánh 1) |
| Dash? TG: ảnh trong kho | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: ảnh trong kho (nhánh 1) |
| Dash? TG: chữ trong kho | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: chữ trong kho (nhánh 1) |
| Dash? TG: menu kho | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: menu kho (nhánh 1) |
| Dash? TG: trả lời + hai nút | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: trả lời + hai nút (nhánh 1) |
| Dash? TG: hỏi thông tin web | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: hỏi thông tin web (nhánh 1) |
| Dash? TG: gửi tệp bài web | if | đọc/xử lý | Web: là bản sửa? (nhánh 0), TG: gửi tệp bài web (nhánh 1) |
| Dash? TG: duyệt bài web | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: duyệt bài web (nhánh 1) |
| Dash? TG: duyệt bản sửa | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: duyệt bản sửa (nhánh 1) |
| Dash? TG: bài web còn bước | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: bài web còn bước (nhánh 1) |
| Dash? TG: bảng ảnh | if | đọc/xử lý | Tệp: bảng nút (nhánh 0), TG: bảng ảnh (nhánh 1) |
| Dash? Tệp: mấy hàng? | if | đọc/xử lý | Dash: kết quả (nhánh 0), Tệp: mấy hàng? (nhánh 1) |
| Dash? TG: chọn ngày giờ | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: chọn ngày giờ (nhánh 1) |
| Dash? TG: báo đăng lỗi | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: báo đăng lỗi (nhánh 1) |
| Dash? Xoay: mấy nút? | if | đọc/xử lý | Dash: kết quả (nhánh 0), Xoay: mấy nút? (nhánh 1) |
| Dash? TG: bảng chức năng | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: bảng chức năng (nhánh 1) |
| Dash? TG: ảnh style | if | đọc/xử lý | Style: tin (nhánh 0), TG: ảnh style (nhánh 1) |
| Dash? TG: báo đang so sản phẩm | if | đọc/xử lý | Dash: kết quả (nhánh 0), TG: báo đang so sản phẩm (nhánh 1) |
| Dash? Danh mục: đi đâu? | if | đọc/xử lý | Dash: kết quả (nhánh 0), Danh mục: đi đâu? (nhánh 1) |
| TG: chuyển xong | telegram | đọc/xử lý |  |
| Kênh báo: tin | code | đọc/xử lý | TG: kênh báo |
| TG: kênh báo | telegram | ghi |  |

# Node của workflow Đồng bộ link website → bài Facebook

Nguồn: `n8n/dong-bo-link/workflow.json` (48 node). Cách chạy: docs/DONG-BO-LINK.md.

| Node | Loại | Tác động | Nối tới |
|---|---|---|---|
| Bot gọi | executeWorkflowTrigger | đọc/xử lý | Cấu hình |
| Lịch: rà lại (5 phút) | scheduleTrigger | đọc/xử lý | Cấu hình |
| Xem trước (không sửa) | manualTrigger | đọc/xử lý | Cấu hình |
| Cấu hình | code | đọc/xử lý | Bài: đọc |
| Bài: đọc | dataTable | đọc/xử lý | Sửa lời bài? |
| Tìm bài cần gắn link | code | đọc/xử lý | WP: xem sản phẩm |
| WP: xem sản phẩm | httpRequest | đọc/xử lý | Kiểm sản phẩm |
| Kiểm sản phẩm | code | đọc/xử lý | Bài đang ở đâu? |
| Bài đang ở đâu? | switch | đọc/xử lý | Page: lấy token (nhánh 0), Gom kết quả (nhánh 1), Gom kết quả (nhánh 2) |
| Page: lấy token | dataTable | đọc/xử lý | Bài trên Page |
| Bài trên Page | code | đọc/xử lý | FB: đọc bài |
| FB: đọc bài | httpRequest | đọc/xử lý | So link |
| So link | code | đọc/xử lý | Cần sửa trên Page? |
| Cần sửa trên Page? | if | đọc/xử lý | FB: sửa bài (nhánh 0), Gom kết quả (nhánh 1) |
| FB: sửa bài | httpRequest | **SỬA bài Facebook** | Chờ Facebook lưu |
| Chờ Facebook lưu | wait | đọc/xử lý | Bài vừa sửa |
| Bài vừa sửa | code | đọc/xử lý | FB: đọc lại |
| FB: đọc lại | httpRequest | đọc/xử lý | Kiểm bài đã sửa |
| Kiểm bài đã sửa | code | đọc/xử lý | Gom kết quả |
| Gom kết quả | merge | đọc/xử lý | Ghi gì? |
| Ghi gì? | code | đọc/xử lý | Bài: ghi link |
| Bài: ghi link | dataTable | ghi | Tin báo, Trả lời bot |
| Tin báo | code | đọc/xử lý | TG: kênh báo |
| TG: kênh báo | telegram | ghi |  |
| Trả lời bot | code | đọc/xử lý |  |
| Clip: cần xem? | code | đọc/xử lý | Clip: lấy token |
| Clip: lấy token | dataTable | đọc/xử lý | FB: clip trên Page |
| FB: clip trên Page | httpRequest | đọc/xử lý | Web: sản phẩm |
| Web: sản phẩm | httpRequest | đọc/xử lý | Clip: soạn tin |
| Clip: soạn tin | code | đọc/xử lý | Hỏi trong chat? |
| Hỏi trong chat? | if | đọc/xử lý | TG: hỏi clip (nhánh 0), Trả lời bot (nhánh 1) |
| TG: hỏi clip | telegram | đọc/xử lý |  |
| Sửa lời bài? | if | đọc/xử lý | Lời: tìm bài (nhánh 0), Tìm bài cần gắn link (nhánh 1), Clip: cần xem? (nhánh 1) |
| Lời: tìm bài | code | đọc/xử lý | Lời: có bài? |
| Lời: có bài? | if | đọc/xử lý | Lời: lấy token (nhánh 0), Lời: trả lời (nhánh 1) |
| Lời: lấy token | dataTable | đọc/xử lý | Lời: FB đọc |
| Lời: FB đọc | httpRequest | đọc/xử lý | Lời: so với Page |
| Lời: so với Page | code | đọc/xử lý | Lời: cần sửa? |
| Lời: cần sửa? | if | đọc/xử lý | Lời: FB sửa (nhánh 0), Lời: ghi gì? (nhánh 1) |
| Lời: FB sửa | httpRequest | **SỬA bài Facebook** | Lời: chờ Facebook lưu |
| Lời: chờ Facebook lưu | wait | đọc/xử lý | Lời: FB đọc lại |
| Lời: FB đọc lại | httpRequest | đọc/xử lý | Lời: kiểm bài đã sửa |
| Lời: kiểm bài đã sửa | code | đọc/xử lý | Lời: ghi gì? |
| Lời: ghi gì? | code | đọc/xử lý | Lời: có gì để ghi? |
| Lời: có gì để ghi? | if | đọc/xử lý | Lời: ghi bài (nhánh 0), Lời: trả lời (nhánh 1) |
| Lời: ghi bài | dataTable | ghi | Lời: trả lời |
| Lời: trả lời | code | đọc/xử lý |  |

# Node của workflow Lấy sản phẩm opalina.vn về soạn bài FB

Nguồn: `n8n/san-pham-web/workflow.json` (38 node). Cách chạy: docs/SAN-PHAM-WEB.md.

| Node | Loại | Tác động | Nối tới |
|---|---|---|---|
| Bot gọi | executeWorkflowTrigger | đọc/xử lý | Cấu hình |
| Xem trước (không ghi) | manualTrigger | đọc/xử lý | Cấu hình |
| Cấu hình | code | đọc/xử lý | Bài: đọc |
| Bài: đọc | dataTable | đọc/xử lý | Tư liệu: đọc |
| Tư liệu: đọc | dataTable | đọc/xử lý | Quét: đọc |
| Quét: đọc | dataTable | đọc/xử lý | Quét: kế hoạch |
| Quét: kế hoạch | code | đọc/xử lý | Hỏi Facebook? |
| Hỏi Facebook? | if | đọc/xử lý | Page: lấy token (nhánh 0), Hỏi website? (nhánh 1) |
| Page: lấy token | dataTable | đọc/xử lý | FB: clip trên Page |
| FB: clip trên Page | httpRequest | đọc/xử lý | FB: bài trên Page |
| FB: bài trên Page | httpRequest | đọc/xử lý | Hỏi website? |
| Hỏi website? | if | đọc/xử lý | Biết sẵn mẫu cần đọc? (nhánh 0), Xét (nhánh 1) |
| Biết sẵn mẫu cần đọc? | if | đọc/xử lý | Web: mẫu cần đọc (nhánh 0), Web: giờ sửa (nhánh 1) |
| Web: giờ sửa | httpRequest | đọc/xử lý | Web: mẫu cần đọc |
| Web: mẫu cần đọc | code | đọc/xử lý | Có mẫu cần đọc? |
| Có mẫu cần đọc? | if | đọc/xử lý | Web: sản phẩm (nhánh 0), Xét (nhánh 1) |
| Web: sản phẩm | httpRequest | đọc/xử lý | Có mẫu nhiều phân loại? |
| Có mẫu nhiều phân loại? | if | đọc/xử lý | Web: giá phân loại (nhánh 0), Xét (nhánh 1) |
| Web: giá phân loại | httpRequest | đọc/xử lý | Xét |
| Xét | code | đọc/xử lý | Cần tải ảnh? |
| Cần tải ảnh? | if | đọc/xử lý | Ảnh: danh sách (nhánh 0), Có gì mới để lưu? (nhánh 1) |
| Ảnh: danh sách | code | đọc/xử lý | Ảnh: tải |
| Ảnh: tải | httpRequest | đọc/xử lý | Ảnh: kiểm |
| Ảnh: kiểm | code | đọc/xử lý | Có ảnh nào không? |
| Có ảnh nào không? | if | đọc/xử lý | Ảnh: dấu vân tay (nhánh 0), Trả lời (nhánh 1) |
| Ảnh: dấu vân tay | crypto | đọc/xử lý | Ảnh: có sẵn chưa? |
| Ảnh: có sẵn chưa? | code | đọc/xử lý | Ảnh: đã có trên kho? |
| Ảnh: đã có trên kho? | if | đọc/xử lý | Gom ảnh (nhánh 0), R2: lưu ảnh (nhánh 1) |
| R2: lưu ảnh | s3 | ghi | Gom ảnh |
| Gom ảnh | merge | đọc/xử lý | Tư liệu: dựng dòng |
| Tư liệu: dựng dòng | code | đọc/xử lý | Có dòng để ghi? |
| Có dòng để ghi? | if | đọc/xử lý | Tư liệu: ghi (nhánh 0), Trả lời (nhánh 1) |
| Tư liệu: ghi | dataTable | ghi | Trả lời |
| Trả lời | code | đọc/xử lý |  |
| Có gì mới để lưu? | if | đọc/xử lý | Quét: dòng (nhánh 0), Trả lời (nhánh 1) |
| Quét: dòng | code | đọc/xử lý | Quét: ghi |
| Quét: ghi | dataTable | đọc/xử lý | Trả lời |
