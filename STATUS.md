# Trạng thái

Cập nhật: 25/12/2026 20:15 (giờ VN), Claude. Đã đối chiếu n8n, GitHub, bảng dữ liệu và opalina.vn lúc 19:05. Tóm tắt, việc đang mở và việc chờ anh Thái: [docs/BAN-GIAO.md](docs/BAN-GIAO.md).

## Đang giữ việc
<!-- agent | phần | giờ bắt đầu (VN). Xóa khi xong. -->
- Claude (phiên khác, nhánh `claude/project-thread-fn27dx`) | PR #48: soạn lại bài website, đá viền không đổi đá chủ; đã kiểm, **chưa bật**, chờ lời anh Thái | 25/12 16:00

## Việc đã giao, chưa ai nhận
- **Sửa tiêu đề và nội dung sản phẩm đang bán từ bot và web** (anh Thái giao 25/12, cho Claude ở tài khoản khác): [docs/ke-hoach/sua-san-pham-dang-ban.md](docs/ke-hoach/sua-san-pham-dang-ban.md). Ai nhận thì chuyển dòng này lên Đang giữ việc.

## Bản đang chạy
Bản nháp và bản đang chạy trùng nhau ở cả bảy workflow. Mã khớp `main`, trừ đồng bộ nguồn.

| Workflow | Đang chạy | Bật lúc | Bản trước |
|---|---|---|---|
| Bot Content Studio `DCM19IahKqTTl0sT` (417 node, `webReady: true`, `dryRunPost: false`) | **`03975955`** | 15:14 25/12 | `9ec4e67d` |
| Đồng bộ link `utO9kmdXq4IIXo8x` (33 node) | **`e5c871dc`** | 13:49 25/12 | `8d1301f8` |
| Cổng đọc `AZl29nIQmdXptwSB` (7 node) | **`410d37a0`** | 15:14 25/12 | `9688319e` |
| Cổng ra lệnh `3kNg0DVbPRs2RBSh` (11 node) | **`4a84b680`** | 24/12 | `12e9199b` |
| Cổng soạn `FhAdHHM8xEd4qTYg` (15 node) | **`dbd2e74d`** | 13:49 25/12 | `9662811a` |
| Cổng quản lý `qRhQarKbq1RW53Bu` (33 node) | **`95484fe1`** | 13:49 25/12 | `a24d4208` |
| Đồng bộ nguồn `gHZTYEmTLHNa2Vze` (18 node) | **`586f3fd8`** | 24/12 | `89a28817` |

- Đồng bộ nguồn: `main` có thêm phần ghi lý do khi nguồn báo lỗi (PR #39) và luật kiểm `modelWeb`, sáu node chưa đẩy. Không gấp.
- Worker `opalina-content`: tự triển khai từ `main`.
- Mã bản cũ hơn và cách quay lui từng lần: `CHANGELOG.md`.
- CSKH `AdVljr01b4n7vC8U` thuộc repo `opalina-fb-cskh`: `80426ef1`, một phiên khác bật 18:58 25/12, bản trước `adc01058`.

## Từng phần
| Phần | Trạng thái | Còn lại | Ai |
|---|---|---|---|
| Bot soạn, duyệt, hẹn giờ, đăng Facebook | ✅ Đăng thật 15 lượt từ 21/12 đến 25/12, gồm 3 lượt đăng lại theo lịch. Gần nhất: clip `D2612251303i70V`, 20:02 25/12 | Hai bản nháp chờ duyệt: `D2612241220i65V`, `D2612221404c4284` | Anh Thái |
| Giá, combo, ưu đãi; gõ thẳng vào bài đang mở; kênh mua; kho mẫu | ✅ Luật giá số 2 (RUNBOOK §B2–B4) | Nháp combo soạn trước 14:05 23/12: gõ `/xem` kèm mã bài để tính lại | Anh Thái |
| Bìa ghép, logo, dải ưu đãi | ✅ 3 bố cục × 20 dịp × 82 kiểu trang trí, 12 mẫu dải giá, vẽ bằng mã, không đè sản phẩm | | |
| Bot hiểu số bộ, menu mẫu đang chờ; ảnh và clip lưu riêng, `/tulieu` | ✅ PR #15, #20 | Các bộ cũ hơn bộ #49 còn phần chưa đăng, xem bằng `/tulieu` | Anh Thái |
| Bài viết bằng lời người tặng; soát giọng | ✅ PR #22 | Bấm ♻️ Viết lại trên một nháp thật, chọn người nhận | Anh Thái |
| Đăng lại theo lịch `/xoay`; gợi ý theo dịp; thẻ, hashtag sự kiện | ✅ PR #21, #25, #27. Lịch Giáng sinh lên Page đủ ba lượt: 18:02 24/12, 08:02 và 18:02 25/12; hết hạn cuối ngày 25/12 | Dịp sau: bot tự gom lịch nháp, anh bấm bật | Anh Thái |
| Đăng sản phẩm lên opalina.vn | ✅ Năm sản phẩm đã đăng: 3180, 3223, 3233, 3239, 3248 | Chưa thử: mẫu nhẫn nhiều size; Cập nhật lên opalina.vn với sản phẩm đang bán | Anh Thái |
| **Sửa tiêu đề bài website** trên bot (✏️) và web; lời bài, SEO, đường dẫn viết lại theo tiêu đề; soát câu gọi sai dáng | ✅ PR #47. Đã xác nhận trên sản phẩm 3248: gõ trên Telegram, Hermes thật viết lại | Chưa thử thật ô Tiêu đề trên web. Sản phẩm đang bán vẫn sửa trong WordPress; đã giao làm trên bot và web, xem mục Việc đã giao | Claude |
| Nhận loại trang sức, danh mục từ ghi chú gõ đảo chữ, sai dấu, gọi tắt; mặt dây chỉ có giá combo thì bán trọn bộ | ✅ PR #46. Đã xác nhận trên sản phẩm 3248: đủ hai danh mục, 2.100.000đ, hai chiều dài dây | | |
| Bổ sung thông tin, soạn lại | ⚠️ Chạy được, còn hai chỗ hiểu sai: "có đá CZ viền quanh" đổi luôn đá chủ, "không đá" giữ số li cũ | PR #48 đã sửa, chưa bật | Anh Thái |
| Ảnh, clip, danh mục, phân loại, SKU của bài website | ✅ PR #28, #33, #37. Đã dùng thật từ web | Chưa thử: đổi danh mục sản phẩm đang bán; clip chạy đầu trên điện thoại | Anh Thái |
| Đồng bộ link website → bài Facebook (docs/DONG-BO-LINK.md) | ✅ PR #40. Bot tự gọi ngay sau khi đăng 3248, bài ảnh và clip đều nhận link | | |
| `/link` và màn **Gắn link** | ✅ PR #41, #42, #44. Anh đã chọn lại link cho clip xà cừ trắng (3239) và `D2612220910i17` (3180) | Clip xà cừ đen 21/12 (`D2612212307x6v`) còn trỏ 2859, mẫu đúng 3180; thử một clip đăng tay | Anh Thái |
| Danh sách lệnh `/` (docs/LENH-BOT.md) | ✅ Anh đặt 14 lệnh ở BotFather 24/12 | Dán lại khối mới, 15 lệnh, thêm `/link` | Anh Thái |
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
25/12: 217 test bot, 83 test dashboard đạt trên `main`; n8n thử `kb9`, `kb10`, `kb11` và trình duyệt `kb-tieu-de`, `kb-web` đạt.

## Ghi chú cho mọi agent
- Nhiều phiên Claude cùng làm. Trước khi đẩy n8n: xem mục Đang giữ việc, PR đang mở, chạy `scripts/n8n-so-ban.js`.
- File trên R2: **nhiều dòng cùng trỏ vào một file**. Không xóa file hay dòng theo bài. Thêm chỗ lưu khóa R2 thì khai vào `raKho` trong cùng commit (docs/DON-KHO.md).
- Luật giá đổi ngày 22/12: bỏ hẳn cách "cộng thêm 30%, in 23%". Bài soạn trước đó được `docMeta` tính lại khi mở, không sửa tay trong Data Table.
- `content_inbox` có dòng `kind = focus` (bài đang mở), đừng xóa. `image_mode` có đuôi kiểu trang trí, so bằng `tach(mode).bo` hoặc `isPair`, không so bằng `===`.
- Còn 9 dòng chạy thử (chat `test`) trong `content_posts` và workflow lưu trữ `EX3xnNtK1ksEWNZJ` (đã xóa khóa). Chưa có lời cho xóa.
