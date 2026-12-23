# Dọn kho: phân biệt rác và tài nguyên còn dùng

Anh Thái duyệt cách làm ngày 22/12/2026 lúc 20:31 (giờ VN). **Bản hiện tại chỉ báo cáo.** Trong workflow không có node nào xóa file R2 hay xóa dòng bảng. Bước xóa là giai đoạn 2, phải có lời anh Thái riêng.

## Không để sinh rác mới
- **File gửi trùng:** `Tư liệu: dấu vân tay` tính MD5 của file vừa tải, `Tư liệu: file giống` tìm trong cột `ma_file` của `content_inbox`. Trùng thì dòng mới trỏ vào file cũ (`code/15-file-co-san.js`), không tải lên R2 lần nữa, tin nhận ảnh có dòng 🔁 và ID thiết kế cũ.
- So theo nội dung file, không theo ID Telegram: gửi lại đúng file thì nhận ra; ảnh đã sửa, chụp lại hoặc nén khác thì là file mới.
- `ma_file` chỉ ghi khi file đã nằm trên R2. Tải lỗi thì để trống, nên không bao giờ dùng lại một file chưa có thật.
- File gửi trước 22/12/2026 chưa có `ma_file`: gửi lại lần đầu vẫn lưu mới, từ lần sau mới nhận ra.
- Đồ chạy thử (`inbox/test/`) và đồ thật không dùng chung file.
- Ảnh bìa đặt tên theo từng bản nháp, **không** dùng chung giữa hai bài: vẽ lại bìa ở bài này sẽ đè lên bìa bài kia đang dùng. Bìa không chọn được dọn theo hạn.

## Thế nào là "đang dùng"
Đếm theo **từng file**, không theo bài. Một file được giữ nếu còn ít nhất một bài đang dùng nó, dù bài đầu tiên đã hủy. Lý do: ♻️ Dùng lại, 💾 Lưu vào kho và bài web đều trỏ vào cùng file ảnh gốc.

Đang dùng, giữ mãi:
- Ảnh, clip gốc và ảnh bìa đang chọn của bài đang soạn, đang hẹn, đang đăng, đã đăng, đăng lỗi, đã lưu kho, bài web.
- Ảnh trang trí trước khi in dải giá của bìa đang chọn (để đổi giá không phải gọi lại model ảnh).
- Ảnh, clip gửi chung đã lưu riêng (dòng `tulieu`, docs/DATA.md), kể cả khi bản nháp đã hủy. Chủ shop bấm **🗑 Bỏ khỏi tư liệu** thì mới tính hạn 30 ngày (`bo`), và chỉ khi không bài nào dùng tệp đó.
- Bài gốc trong lịch đăng lại (`content_xoay`) là bài đã đăng nên luôn được giữ; bảng lịch chỉ ghi mã bài, không có khóa file (`scripts/test-xoay.mjs` kiểm).
- Trạng thái lạ mà code chưa biết: coi là đang dùng.

## Hạn giữ với thứ không còn dùng
Đổi số ngày ở `giuNgay` trong node **Cấu hình** (script đẩy giữ giá trị trên n8n).

| Nhóm | Hạn | Khóa |
|---|---|---|
| Bìa đã thử, không chọn | 30 ngày từ lần sửa bài cuối | `bo` |
| Bài đã hủy; bài bỏ khỏi kho | 30 ngày từ lúc hủy/bỏ | `bo` |
| Ảnh, clip chưa soạn (kể cả bộ bị báo thiếu), đã `/bo`, hoặc không chọn vào bài | 30 ngày từ lúc gửi | `bo` |
| Đồ chạy thử, file tải lỗi, file không bài nào nhắc tới | 7 ngày | `rac` |
| Dòng chữ đã dùng xong trong `content_inbox` | 60 ngày | `chu` |
| Bản nháp bỏ quên | sau 60 ngày bot **chỉ nhắc**, không tính là rác | `nhap` |

- Một file có nhiều bài từng dùng thì hạn tính theo lần dùng muộn nhất.
- File mới sửa trong 24 giờ luôn được bỏ qua.
- Bài đã đăng rồi bỏ khỏi kho: chỉ ảnh hết hạn, **dòng bài giữ mãi** để còn lời bài và link Facebook.
- Bỏ khỏi kho ghi `an` = thời điểm bỏ. Dòng cũ ghi `an: true` thì tính theo `updated_ms`.
- Dòng `focus` (bài đang mở) không bao giờ là rác.

## Báo cáo
- Gõ `/don`: bot trả lời ngay tại chat đó. 9:00 thứ Hai: tự gửi tới `notifyChatIds`, tuần nào không có gì cần xem thì im lặng; danh sách trống thì không gửi ai.
- Làn node: `Dọn: đọc bài` → `Dọn: đọc tư liệu` → `Dọn: các thư mục` → `Dọn: từng thư mục` → `Dọn: đọc file R2` → `Dọn: báo cáo` → `TG: trả lời`. Luật nằm ở `code/don.js` (`raKho`), là hàm thuần nên có test.
- **Dừng, không phân loại** khi: R2 báo lỗi, một bài có `media_json` không đọc được, một dòng `tulieu` hỏng, hoặc bảng bài rỗng trong khi kho có ảnh. Thiếu dữ liệu mà vẫn đếm thì file còn dùng sẽ bị coi là rác.

## Bẫy khi sửa
- Node S3 của n8n luôn liệt kê với dấu phân cách `/`, tức chỉ một cấp thư mục. Vì vậy phải đọc từng thư mục tháng (`code/97-don-thu-muc.js`), từ 12/2026.
- Khi chạy nhiều item một lượt, node S3 giữ lại dấu trang của item trước nên thiếu file. Phải đọc từng thư mục qua `Dọn: từng thư mục` (Split In Batches), đừng bỏ vòng lặp này.
- Thêm nơi mới có trỏ tới file R2 (cột mới, bảng mới, dashboard) thì phải thêm vào `raKho` **trước** khi dùng, nếu không file đó sẽ bị coi là mồ côi. Dashboard không tự liệt kê hay xóa R2 theo luật riêng.
- Tệp tải từ web (giai đoạn 3 của dashboard) vẫn chỉ được trỏ tới từ `content_inbox`, nên `raKho` đã thấy đủ. Tải dở rồi bỏ thì tệp chưa có dòng nào, được xếp vào nhóm không bài nào nhắc tới, giữ 7 ngày. Worker không lưu khóa R2 ở D1.
- **Không đặt lifecycle theo tuổi file** cho `inbox/20…` và `edited/` trên R2: ảnh gốc của bài cũ vẫn được ♻️ dùng lại. R2 không có lịch sử phiên bản, xóa là mất.

## Giai đoạn 2 (chưa làm, chờ lời anh Thái)
1. Nút **🗑 Dọn** dưới báo cáo, chỉ anh Thái bấm được (bot có hai người dùng).
2. Bấm xong đồ vào danh sách chờ 30 ngày, khôi phục được bằng một nút.
3. Hết 30 ngày: đếm lại từ đầu; file nào có người dùng lại thì bỏ khỏi danh sách. Mỗi lượt xóa tối đa 50 file, sai lệch bất kỳ thì dừng.
4. Hai bảng nhật ký Zalo v7.1 cũ (nghiệm thu, lượt hội thoại) không thuộc bot này: hỏi riêng.
- Màn Dọn dẹp trên content.opalina.vn (giai đoạn 5) hiện đúng kết quả của `raKho`, kèm ảnh nhỏ, lý do, hạn giữ và bài liên quan từng tệp (`ds[].bai`). Chỉ báo cáo; workflow của nó không có node xóa và có test giữ điều đó.
