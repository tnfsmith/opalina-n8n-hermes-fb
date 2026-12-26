# Danh sách lệnh hiện ra khi gõ / trong bot

Tệp này do `scripts/gen-lenh-bot.mjs` tạo từ `data/lenh-bot.json`. Muốn đổi thì sửa tệp json rồi chạy lại script.

Telegram giữ danh sách lệnh ở phía Telegram, không nằm trong workflow. n8n không có thao tác đặt danh sách này, nên phải dán ở BotFather. Chỉ dán lại khi danh sách đổi.

## Cách đặt

1. Mở **@BotFather**, gửi `/setcommands`.
2. Chọn **@opalinacontent_bot**.
3. Dán nguyên khối dưới đây thành một tin rồi gửi. BotFather trả lời "Success! Command list updated."
4. Mở lại khung chat với bot, gõ `/`. Chưa thấy thì đóng hẳn Telegram rồi mở lại.

```text
menu - Bảng nút mở mọi chức năng
cho - Mẫu đang chờ: chưa soạn, chưa duyệt, chưa đăng
chuafb - Sản phẩm opalina.vn chưa đăng Page, lấy về soạn bài
baifb - Bài đã đăng trên Page: mở để sửa lời, đổi link, dùng lại
baiweb - Sản phẩm đã đăng lên opalina.vn: mở để sửa
chuaweb - Bài trên Page chưa có trên website
nhap - Bản nháp Facebook và website chưa đăng
lich - Bài đang hẹn giờ
loi - Bài đăng lỗi hoặc quá giờ hẹn
kho - Kho mẫu: bài đã lưu, đã đăng, dùng lại
gia - Đổi giá, ưu đãi của bài đang mở
vietlai - Viết lại bài đang mở theo giọng khác
trangtri - Đổi kiểu trang trí ảnh của bài đang mở
dai - Đổi dải giảm giá trên bìa
style - Style bìa, bố cục, bảng giá dùng cho từng dịp lễ
hengio - Hẹn ngày giờ đăng cho bài đang mở
luu - Lưu bản nháp vào kho mẫu
bantruoc - Quay về bản trước của một bài nháp
web - Soạn bài website cho một mẫu
tieude - Sửa tiêu đề bài website
noidung - Sửa nội dung bài website
anhweb - Chọn ảnh, clip cho bài website
danhmuc - Đổi danh mục bài website
link - Gắn link sản phẩm vào clip, bài đã đăng trên Page
xoay - Lịch đăng lại bài cũ theo vòng
the - Bài theo sự kiện: Noel, Tết, ngày đôi
tulieu - Bộ ảnh, clip: phần nào đã đăng, phần nào chưa
mota - Ghi mô tả, giá cho một bộ ảnh đang chờ
sua - Sửa thông tin một bài nháp
xem - Mở lại một bài kèm đủ nút
dip - Bài tiếp theo trang trí theo dịp sắp tới
bo - Bỏ bộ ảnh chưa dùng (hỏi lại trước khi bỏ)
don - Rà kho: ảnh nào còn dùng, cái nào dọn được
caidat - Xem cài đặt bot đang dùng
help - Hướng dẫn đầy đủ
```

Danh sách mới thay hẳn danh sách cũ. Chạm vào một lệnh là Telegram gửi ngay, không chờ gõ thêm, nên lệnh nào trong đây cũng chạy được khi đứng một mình và không lệnh nào xóa ngay thứ gì. Vẫn gõ tay kèm chữ phía sau được như trước, ví dụ `/kho lắc tay`, `/baifb lắc tay`, `/web 49`, `/bo 49`.

## Lệnh chạy cho bài nào

- **Danh sách** (`/baifb`, `/baiweb`, `/chuaweb`, `/chuafb`, `/nhap`, `/lich`, `/loi`, `/kho`): mỗi bài một nút, bấm là mở bài đó kèm đủ việc làm được. Bài đã lên Page có nút **✏️ Sửa lời trên Page**, **🔗** đổi link, **♻️** dùng lại, **🌐** soạn bài website.
- **Việc cho một bài** (`/gia`, `/vietlai`, `/trangtri`, `/dai`, `/hengio`, `/tieude`, `/noidung`, `/anhweb`, `/danhmuc`): đang mở bài nào thì làm cho bài đó, chưa mở thì bot hiện danh sách để chọn. `/luu`, `/bantruoc` luôn hỏi bài nào.

## Việc cố ý không có lệnh

Chạm vào lệnh là gửi ngay, nên các việc này chỉ có nút trong bài, để không bấm nhầm: đăng ngay lên Page, đăng hoặc cập nhật lên opalina.vn, hủy bài, gỡ lịch, bật lịch đăng lại. Đổi kiểu ảnh (ảnh gốc, bìa ghép…) nằm trong bản nháp vì phải nhìn ảnh mới chọn được.
