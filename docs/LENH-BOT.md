# Danh sách lệnh hiện ra khi gõ / trong bot

Tệp này do `scripts/gen-lenh-bot.mjs` tạo từ `data/lenh-bot.json`. Muốn đổi thì sửa tệp json rồi chạy lại script.

Telegram giữ danh sách lệnh ở phía Telegram, không nằm trong workflow. n8n không có thao tác đặt danh sách này, nên phải dán ở BotFather. Chỉ dán lại khi danh sách đổi.

## Cách đặt

1. Mở **@BotFather**, gửi `/setcommands`.
2. Chọn **@opalinacontent_bot**.
3. Dán nguyên khối dưới đây thành một tin rồi gửi. BotFather trả lời "Success! Command list updated."
4. Mở lại khung chat với bot, gõ `/`. Chưa thấy thì đóng hẳn Telegram rồi mở lại.

```text
cho - Mẫu đang chờ: chưa soạn, chưa duyệt, chưa đăng
kho - Kho mẫu: bài đã lưu, đã đăng, dùng lại
lich - Bài đang hẹn giờ
xoay - Lịch đăng lại bài cũ theo vòng
tulieu - Bộ ảnh, clip: phần nào đã đăng, phần nào chưa
the - Bài theo sự kiện: Noel, Tết, ngày đôi
web - Soạn bài website cho một mẫu
link - Gắn link sản phẩm vào clip, bài đã đăng trên Page
mota - Ghi mô tả, giá cho một bộ ảnh đang chờ
sua - Sửa thông tin một bài nháp
xem - Mở lại một bài kèm đủ nút
dip - Bài tiếp theo trang trí theo dịp sắp tới
bo - Bỏ bộ ảnh chưa dùng (hỏi lại trước khi bỏ)
don - Rà kho: ảnh nào còn dùng, cái nào dọn được
help - Hướng dẫn đầy đủ
```

Danh sách mới thay hẳn danh sách cũ. Chạm vào một lệnh là Telegram gửi ngay, không chờ gõ thêm, nên lệnh nào trong đây cũng chạy được khi đứng một mình và không lệnh nào xóa ngay thứ gì. Vẫn gõ tay kèm chữ phía sau được như trước, ví dụ `/kho lắc tay`, `/web 49`, `/bo 49`.
