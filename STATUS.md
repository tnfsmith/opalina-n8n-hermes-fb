# Trạng thái

Cập nhật: 25/12/2026 23:57 (giờ VN), Claude. Đã đối chiếu n8n, GitHub, bảng dữ liệu và opalina.vn lúc 19:05 25/12; đối chiếu lại n8n lúc 23:52, sau khi bật PR #54. Tóm tắt, việc đang mở và việc chờ anh Thái: [docs/BAN-GIAO.md](docs/BAN-GIAO.md).

## Đang giữ việc
<!-- agent | phần | giờ bắt đầu (VN). Xóa khi xong. -->
Claude (thread "Chuyển chiến dịch cũ sang sự kiện mới") | PR #58, đã kiểm xong trong máy, chờ trình duyệt của anh Thái để bật: bot → cổng ra lệnh → cổng đọc → cổng quản lý → đồng bộ nguồn, rồi gộp PR. Chưa bật gì trên n8n | 00:50 26/12

## Bản đang chạy
Bản nháp và bản đang chạy trùng nhau ở cả tám workflow. Mã khớp `main`, trừ đồng bộ nguồn.

| Workflow | Đang chạy | Bật lúc | Bản trước |
|---|---|---|---|
| Bot Content Studio `DCM19IahKqTTl0sT` (455 node, `webReady: true`, `dryRunPost: false`) | **`8ccc080c`** | 23:48 25/12 | `b4a93944` |
| Đồng bộ link `utO9kmdXq4IIXo8x` (48 node; thêm nhánh sửa lời bài trên Page) | **`320c0d96`** | 22:59 25/12 | `e5c871dc` |
| Lấy sản phẩm opalina.vn `htTwYK4uISsr7oqN` (26 node, mới) | **`5b39996c`** | 22:59 25/12 | chưa có |
| Cổng đọc `AZl29nIQmdXptwSB` (7 node) | **`e8483249`** | 22:59 25/12 | `5d1d1972` |
| Cổng ra lệnh `3kNg0DVbPRs2RBSh` (11 node) | **`11ec1d0b`** | 20:52 25/12 | `4a84b680` |
| Cổng soạn `FhAdHHM8xEd4qTYg` (15 node) | **`f48cd3ea`** | 22:59 25/12 | `dbd2e74d` |
| Cổng quản lý `qRhQarKbq1RW53Bu` (36 node) | **`640f7ecf`** | 22:59 25/12 | `95484fe1` |
| Đồng bộ nguồn `gHZTYEmTLHNa2Vze` (18 node) | **`586f3fd8`** | 24/12 | `89a28817` |

- Đồng bộ nguồn: `main` có thêm phần ghi lý do khi nguồn báo lỗi (PR #39) và luật kiểm `modelWeb`, sáu node chưa đẩy. Không gấp.
- Worker `opalina-content`: tự triển khai từ `main`.
- Mã bản cũ hơn và cách quay lui từng lần: `CHANGELOG.md`.
- CSKH `AdVljr01b4n7vC8U` thuộc repo `opalina-fb-cskh`: `80426ef1`, một phiên khác bật 18:58 25/12, bản trước `adc01058`.

## Từng phần
| Phần | Trạng thái | Còn lại | Ai |
|---|---|---|---|
| Bot soạn, duyệt, hẹn giờ, đăng Facebook | ✅ Đăng thật 15 lượt từ 21/12 đến 25/12, gồm 3 lượt đăng lại theo lịch. Gần nhất: clip `D2612251303i70V`, 20:02 25/12 | Ba bản nháp chờ duyệt: `D2612252350i89`, `D2612241220i65V`, `D2612221404c4284` | Anh Thái |
| Giá, combo, ưu đãi; gõ thẳng vào bài đang mở; kênh mua; kho mẫu | ✅ Luật giá số 2 (RUNBOOK §B2–B4) | Nháp combo soạn trước 14:05 23/12: gõ `/xem` kèm mã bài để tính lại | Anh Thái |
| Bìa ghép, logo, dải ưu đãi | ✅ 3 bố cục × 20 dịp × 82 kiểu trang trí, 12 mẫu dải giá, vẽ bằng mã, không đè sản phẩm. Ảnh đã in sẵn logo thì không đóng thêm (PR #54) | | |
| Bot hiểu số bộ, menu mẫu đang chờ; ảnh và clip lưu riêng, `/tulieu` | ✅ PR #15, #20 | Các bộ cũ hơn bộ #49 còn phần chưa đăng, xem bằng `/tulieu` | Anh Thái |
| Bài viết bằng lời người tặng; soát giọng | ✅ PR #22 | Bấm ♻️ Viết lại trên một nháp thật, chọn người nhận | Anh Thái |
| Đăng lại theo lịch `/xoay`; gợi ý theo dịp; thẻ, hashtag sự kiện | ✅ PR #21, #25, #27. Lịch Giáng sinh lên Page đủ ba lượt: 18:02 24/12, 08:02 và 18:02 25/12; hết hạn cuối ngày 25/12 | Dịp sau: bot tự gom lịch nháp, anh bấm bật | Anh Thái |
| Đăng sản phẩm lên opalina.vn | ✅ Năm sản phẩm đã đăng: 3180, 3223, 3233, 3239, 3248 | Chưa thử: mẫu nhẫn nhiều size; Cập nhật lên opalina.vn với sản phẩm đang bán | Anh Thái |
| **Sửa tiêu đề bài website** trên bot (✏️) và web; lời bài, SEO, đường dẫn viết lại theo tiêu đề; soát câu gọi sai dáng | ✅ PR #47. Đã xác nhận trên sản phẩm 3248: gõ trên Telegram, Hermes thật viết lại | Chưa thử thật ô Tiêu đề trên web | Anh Thái |
| **Sửa tiêu đề, nội dung sản phẩm đang bán** trên bot và web: bản sửa riêng, xem hai bản cạnh nhau, bấm mới lên web, lấy lại bản cũ | ✅ PR #52, 5 mẫu do bot đăng. Soạn thử bằng dữ liệu thật của cả 5 mẫu, chỉ đọc | Chưa ghi lên sản phẩm thật nào: anh chọn mẫu để thử. 33 mẫu còn lại vẫn sửa trong WordPress, làm tiếp hay không chờ lời anh | Anh Thái |
| Nhận loại trang sức, danh mục từ ghi chú gõ đảo chữ, sai dấu, gọi tắt; mặt dây chỉ có giá combo thì bán trọn bộ | ✅ PR #46. Đã xác nhận trên sản phẩm 3248: đủ hai danh mục, 2.100.000đ, hai chiều dài dây | | |
| Bổ sung thông tin, soạn lại | ✅ PR #37, #48. Đã dò từng ô; "có đá CZ viền quanh" chỉ thêm viền, "không đá" bỏ luôn số li cũ | Chưa thử hai câu này với Hermes thật | Anh Thái |
| Ảnh, clip, danh mục, phân loại, SKU của bài website | ✅ PR #28, #33, #37. Đã dùng thật từ web | Chưa thử: đổi danh mục sản phẩm đang bán; clip chạy đầu trên điện thoại | Anh Thái |
| Đồng bộ link website → bài Facebook (docs/DONG-BO-LINK.md) | ✅ PR #40. Bot tự gọi ngay sau khi đăng 3248, bài ảnh và clip đều nhận link | | |
| `/link` và màn **Gắn link** | ✅ PR #41, #42, #44. Anh đã chọn lại link cho clip xà cừ trắng (3239), `D2612220910i17` (3180). Clip xà cừ đen 21/12 trên Page (`1808301953801662`) nay đúng 3180 | Thử một clip đăng tay. Dòng cũ `D2612212307x6v` trong bảng vẫn gắn nhầm 2859, đã ẩn khỏi kho, bài đó không còn trong danh sách clip của Page | Anh Thái |
| Danh sách lệnh `/` (docs/LENH-BOT.md) | ✅ PR #53, 34 lệnh: liệt kê bài trên Page, trên web, chưa đăng, bản nháp, bài lỗi; lệnh sửa giá, lời, ảnh, danh mục; `/menu` là bảng nút | Dán lại khối 34 lệnh vào BotFather để gõ `/` là hiện đủ. Chưa dán vẫn gõ tay được | Anh Thái |
| **Sửa lời bài đã đăng ngay trên Page** (bot ✏️, web "Sửa lời trên Page") | ✅ PR #53. Hỏi, cho xem lại, bấm xác nhận mới sửa; giữ giá, kênh mua, hashtag, ảnh. Đã sửa thật từ web 23:55 25/12: clip `D2612251303i70V` thêm một ✨, xem trên Page thấy đúng, rồi trả về lời cũ, giống từng chữ | Chưa thử với bài ảnh, chưa thử từ Telegram | Anh Thái |
| **Thẻ website ↔ Page** ở Bài viết FB và Bài website; lọc theo thẻ; bấm thẻ mở bài bên kia | ✅ PR #53. Đã bấm trên trang thật: thẻ, bộ lọc, mở bài hai chiều | | Anh Thái |
| **Bài opalina.vn** (docs/SAN-PHAM-WEB.md): sản phẩm chưa có bài trên Page, đưa về bot để soạn | ✅ PR #53, #54, workflow riêng. Đã dùng thật từ web: nhẫn 1520 lấy 10 ảnh trong 18 giây, ra nháp `D2612252350i89` trong khoảng 1 phút; bông tai 1525 gửi sang Telegram, bộ #86 | Duyệt nháp nhẫn; soạn tiếp bộ #86 trên Telegram | Anh Thái |
| Dashboard giai đoạn 1 đến 5 (docs/DASHBOARD.md) | ✅ Xem, sửa, hẹn giờ, soạn bài, bài website, cài đặt, dọn dẹp chỉ báo cáo. Hẹn giờ từ web đã lên Page 13:02 24/12 | Chưa thử: Đăng ngay từ web, Gửi sang Telegram, ảnh HEIC, clip gần 99 MB | Anh Thái |
| Xem danh sách hoặc lưới; số cột; khung sửa kéo được | ✅ PR #26, #33, #42 | | |
| Người viết bài Facebook (`modelViet`) | ⚠️ `cx/gpt-6.3-astra` bị 9router trả **503** từ 11:26 24/12, cùng `cx/gpt-6.2-astra`, `cx/gpt-6.1-sol`. Hermes viết thay nên vẫn ra bài. Thử đạt: `cx/gpt-6-luna`, `cx/gpt-5.6-luna`, `cc/claude-sonnet-5-6`, `cc/claude-opus-5-6`, `cskh-chat`, `Hermes-models` | Xem hạn mức trong 9router hoặc đổi model ở màn Cài đặt | Anh Thái |
| Người viết bài website (`modelWeb`) | ✅ PR #45, đang để Hermes | Chưa chạy bài web nào bằng model 9router | Anh Thái |
| Skill Hermes | ✅ Anh cài tối 23/12. Repo có `opalina-fb-content` 3.2.0, `opalina-event-visual` 2.2.0, `opalina-web-product` **1.4.4** (máy Hermes đang 1.4.0). Bot chạy đúng dù chưa cài bản mới | Chạy lại lệnh ở RUNBOOK §A mục 3 khi tiện | Anh Thái |
| Kênh báo, người dùng bot | ✅ `notifyChatIds` là kênh "Opalina Content FB-Website", ID chỉ ghi trên n8n | | |
| Khóa 9router | ✅ Credential "9router Opalina (IP LAN)" dùng chung cho bot, đồng bộ nguồn, CSKH | Thu hồi khóa cũ khi thấy ổn; sau đó không quay lui về bản trước 24/12 được nếu chưa gắn credential | Anh Thái |
| Đồng bộ nguồn (lịch Google, 9router, Hermes, opalina.vn) | ✅ Bốn nguồn đều trả lời | Đẩy sáu node ghi lý do lỗi | Claude |
| Dọn kho R2 | ✅ Chỉ báo cáo (`/don`, 9h thứ Hai), chặn lưu trùng (docs/DON-KHO.md) | Xem danh sách, đúng thì mới làm nút xóa. **Chưa được xóa gì** | Anh Thái |
| Model ảnh | ✅ `cx/gpt-image-2.6-flare`, dự phòng `cx/gpt-image-2.5` | | |
| Lịch dịp | ✅ 109 dịp từ telebot (12/2026 → 12/2030), 12 dịp âm lịch tự thêm; workflow nhúng 2 năm | Chạy lại `gen-occasions` đầu mỗi năm | Claude |
| Nội dung opalina.vn | ✅ 38 sản phẩm; đã sửa câu combo, đổi trả bông tai, ngọc trai nuôi cấy ngày 24/12 | Giá mặt dây 1547; phân loại trống 2310 của 1535; danh mục của 3223 | Anh Thái |
| Workflow báo lỗi chung | Chưa làm, mới đề xuất | Cần lời anh | Anh Thái |

## Kiểm lần cuối
25/12: 252 test bot, 96 test dashboard đạt; n8n thử `kb6`, `kb7`, `kb8`, `kb10`, `kb11`, `kb12`, `kb13` đạt.

## Ghi chú cho mọi agent
- Nhiều phiên Claude cùng làm. Trước khi đẩy n8n: xem mục Đang giữ việc, PR đang mở, chạy `scripts/n8n-so-ban.js`.
- File trên R2: **nhiều dòng cùng trỏ vào một file**. Không xóa file hay dòng theo bài. Thêm chỗ lưu khóa R2 thì khai vào `raKho` trong cùng commit (docs/DON-KHO.md).
- Luật giá đổi ngày 22/12: bỏ hẳn cách "cộng thêm 30%, in 23%". Bài soạn trước đó được `docMeta` tính lại khi mở, không sửa tay trong Data Table.
- `content_inbox` có dòng `kind = focus` (bài đang mở), đừng xóa. `image_mode` có đuôi kiểu trang trí, so bằng `tach(mode).bo` hoặc `isPair`, không so bằng `===`.
- Còn 9 dòng chạy thử (chat `test`) trong `content_posts` và workflow lưu trữ `EX3xnNtK1ksEWNZJ` (đã xóa khóa). Chưa có lời cho xóa.
