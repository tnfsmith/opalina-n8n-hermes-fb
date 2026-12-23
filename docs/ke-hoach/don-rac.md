> **Bản lưu của bản phác thảo anh Thái duyệt lúc 20:31 ngày 22/12/2026** ("Duyệt như khuyến nghị"), chép từ tài liệu riêng trong tài khoản Claude cũ. Đã làm: báo cáo `/don`, chặn lưu trùng. Chưa làm: nút Dọn và bước xóa, cần lời anh riêng. Hai bảng Zalo v7.1 chưa đụng tới, hỏi riêng. Luật đang chạy xem [DON-KHO.md](../DON-KHO.md).

# Dọn rác bảng dữ liệu và kho ảnh R2 của bot Opalina

Dec 22, 2026

Bot sẽ tự rà soát mỗi tuần và gửi danh sách rác lên Telegram. Anh bấm duyệt thì bot mới dọn, và mọi thứ bị dọn đều nằm chờ 30 ngày để lấy lại được. Ảnh hay clip nào còn dù chỉ một bài đang dùng thì không bao giờ vào danh sách.

## Đang có gì

Kho R2 có 53 file, đo được khoảng 29 MB. Chỉ 4 file đang được bài nào đó dùng thật.

| Nhóm file trên R2 | Số file | Dung lượng | Đề xuất |
| --- | --- | --- | --- |
| Ảnh gốc và bìa của bài đang soạn, bài đã đăng còn trong kho | 4 | 0,9 MB | Giữ mãi |
| Bìa đã thử nhưng không chọn | 1 | 0,3 MB | Dọn sau 30 ngày |
| Ảnh, clip của 2 bài đã đăng mà anh đã bỏ khỏi kho | 10 | 5,6 MB | Anh quyết ở mục cuối |
| Ảnh, clip chỉ còn bài đã hủy dùng | 13 | 11,4 MB | Dọn sau 30 ngày |
| Clip gửi kèm nhưng bài chỉ lấy ảnh | 2 | 9,5 MB | Dọn sau 30 ngày |
| Ảnh do Claude chạy thử | 23 | trên 1 MB | Dọn sau 7 ngày |

Hai bảng của bot còn nhỏ: `content_posts` có 19 dòng (4 bài đã đăng hoặc đang soạn, 7 bài đã hủy, 8 dòng chạy thử), `content_inbox` có 35 dòng (15 dòng chạy thử).

Dung lượng chưa phải vấn đề gấp. R2 miễn phí 10 GB mỗi tháng, tất cả bảng n8n cộng lại mới 8,6 MB trên mức mặc định 200 MB. Dọn sớm chủ yếu để kho mẫu gọn và Dashboard sau này không lẫn rác.

Bảng trên lấy từ bảng dữ liệu và nhật ký chạy của bot. Lúc 20:50 ngày 22/12 bot đếm trực tiếp trên R2 ra 60 file, 41,4 MB: thêm 4 file của album gửi lúc 20:37 và 3 ảnh thử cũ không bài nào nhắc tới.

## Thế nào là rác, thế nào là còn dùng

Một file chỉ là rác khi không còn bài nào dùng nó. Bài đã hủy và dòng chạy thử không được tính là đang dùng.

| Loại | Gồm những gì | Bot xử lý |
| --- | --- | --- |
| Giữ mãi | Bài đã đăng, bài đã lưu kho, bài hẹn giờ, bài đang soạn, bài đăng lỗi chưa hủy, bài website; ảnh gốc và bìa đang chọn của các bài đó | Không bao giờ đưa vào danh sách |
| Giữ mãi | Bảng của bot CSKH, bảng bài theo dõi comment, bảng token Page | Không đụng tới |
| Giữ có hạn | Bài đã hủy, bản lưu anh đã bỏ khỏi kho, cùng ảnh riêng của chúng | Đề xuất dọn sau 30 ngày không ai sửa hay dùng lại |
| Giữ có hạn | Bìa đã thử nhưng không chọn | Đề xuất dọn sau 30 ngày, cần lại thì bot dựng lại |
| Giữ có hạn | Ảnh, clip gửi lên mà chưa soạn, đã bỏ bằng /bo, hoặc không chọn | Đề xuất dọn sau 30 ngày |
| Giữ có hạn | Tin chữ mô tả đã dùng xong | Đề xuất dọn sau 60 ngày |
| Hỏi anh | Bản nháp bỏ quên quá 60 ngày | Chỉ nhắc, anh tự chọn giữ hay hủy |
| Rác | Dòng và ảnh chạy thử, file tải lỗi, file không bài nào nhắc tới | Đề xuất dọn sau 7 ngày |

## Bot dọn như thế nào

Bot chỉ đề xuất, anh bấm mới dọn, và dọn xong vẫn lấy lại được trong 30 ngày.

1. **Rà soát.** 9 giờ sáng thứ Hai hằng tuần, hoặc khi anh gõ `/don`, bot đọc hai bảng và danh sách file trên R2.
2. **Đếm người dùng của từng file.** Bot tính cả bản ♻️ Dùng lại, bản 💾 lưu kho và bài website. Còn một bài dùng là giữ.
3. **Báo cáo.** Bot gửi số lượng, dung lượng và lý do từng nhóm, kèm nút 🧹 Dọn, 👁 Xem từng món, ⏭ Để sau. Tuần nào không có rác thì bot im lặng.
4. **Nằm chờ 30 ngày.** Anh bấm Dọn thì file mới được đánh dấu, chưa mất gì. Bấm ↩️ Lấy lại là về như cũ. Trong thời gian này có bài dùng lại file thì bot tự gỡ dấu.
5. **Xóa hẳn.** Hết 30 ngày, bot đếm lại lần nữa. Vẫn không ai dùng thì bot mới xóa, rồi nhắn kết quả. Đồ chạy thử không cần chờ, anh bấm là xóa luôn.

Như vậy một bài đã hủy có ít nhất 60 ngày trước khi mất ảnh: 30 ngày không ai sửa hay dùng lại và 30 ngày nằm chờ.

Phần này không cần bảng mới. Bot ghi dấu chờ xóa và mã nhận dạng ảnh vào `content_inbox` đang có.

## Chống xóa nhầm

R2 không giữ bản cũ của file đã xóa, nên mọi lớp bảo vệ phải nằm trước bước xóa.

- **Đếm theo file, không theo bài.** Ví dụ có thật: hai ảnh của bài đã hủy D2612221154i21 đang được bài đã đăng D2612221601c4426 và bản nháp D2612221404c4284 dùng. Xóa theo bài đã hủy là hai bài kia mất ảnh.
- **Nghi ngờ thì dừng.** Đọc bảng lỗi, thiếu dòng hoặc có một bài không đọc được thì bot không xóa gì và báo anh.
- **Không đụng đồ mới.** File hay bài vừa sửa trong 24 giờ thì bỏ qua.
- **Có mức trần.** Mỗi lượt xóa hẳn tối đa 50 file. Nhiều hơn thì bot dừng và hỏi.
- **Đúng phạm vi.** Bot chỉ xóa trong kho `opalina-media` và hai bảng `content_inbox`, `content_posts`.
- **Không dùng luật tự xóa theo tuổi của Cloudflare cho ảnh thật.** Tài liệu cũ từng đề xuất tự xóa sau 365 ngày. Luật đó không biết bài nào còn dùng ảnh, nên bỏ.

## Chống trùng ảnh và clip

Gửi trùng là nguồn phình lớn nhất. Cùng 2 ảnh và 1 clip đã được gửi 5 lần, thành 15 file; 12 file thừa chiếm 20 MB trong 29 MB. Riêng clip mới so được dung lượng, khớp đến từng byte.

- **Ảnh:** bot tải về, so dấu vân tay nội dung, trùng thì dùng lại file cũ. Ảnh đã chỉnh sửa hoặc nén lại được tính là ảnh mới.
- **Clip:** Telegram đổi mã mỗi lần gửi. Bot tải về, so dấu vân tay nội dung, trùng thì không lưu thêm.
- **Bìa:** mỗi bài giữ bìa riêng, không dùng chung, vì vẽ lại bìa ở bài này sẽ đè lên bìa bài kia. Bìa không chọn được dọn sau 30 ngày.
- **Bản trùng đang có:** không gộp, để dọn dần theo vòng bình thường. Gộp thì phải sửa bài đã đăng, lợi ít mà rủi ro.

Anh vẫn gửi ảnh và soạn bài như cũ. Khi trùng, bot chỉ báo thêm một dòng cho biết ảnh đã có trong bài nào.

## Việc cần anh duyệt

Anh đồng ý cả cột khuyến nghị thì chỉ cần duyệt một lần. Muốn đổi dòng nào thì sửa hoặc ghi chú ngay ở dòng đó.

| Việc | Khuyến nghị | Vì sao |
| --- | --- | --- |
| Ai quyết định dọn | Bot báo, anh bấm | Xóa trên R2 không lấy lại được |
| Thời hạn | 30 ngày không ai sửa hay dùng lại, rồi 30 ngày nằm chờ | Đủ cho một đợt lễ, dung lượng còn dư nhiều |
| Bài đã đăng mà anh đã bỏ khỏi kho | Dọn ảnh theo thời hạn trên, giữ chữ và link Facebook | Anh đã bấm bỏ khỏi kho; bài trên Facebook không bị ảnh hưởng |
| Ai được bấm Dọn | Chỉ anh | Bot đang cho 2 người dùng |
| Hai bảng cũ của Zalo v7.1 | Xuất bảng “acceptance ledger” ra file rồi xóa; giữ bảng “turn ledger” | Hai bảng chiếm 8,3 MB trong 8,6 MB và không có dòng mới từ 22/10. Bảng đầu chỉ còn workflow thử đã lưu trữ nhắc tới, bảng sau còn hai workflow Zalo đang tắt trỏ vào |

Duyệt xong, bản đầu tiên chỉ báo cáo và không có nút xóa, để anh đối chiếu với kho thật. Danh sách đúng rồi mới mở nút Dọn.

## Nguồn

- Bảng dữ liệu và 394 lượt chạy của bot trên n8n, đọc tối 22/12/2026, không sửa gì.
- Giới hạn bảng dữ liệu: [n8n Data tables](https://docs.n8n.io/build/work-with-data/data-tables.md)
- Mức miễn phí của R2: [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/index.md)
- R2 không giữ bản cũ của file: [R2 S3 API compatibility](https://developers.cloudflare.com/r2/api/s3/api/)
