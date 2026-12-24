# Bàn giao dự án Opalina

Dành cho Claude (hoặc người) nhận việc ở một tài khoản mới, không thấy được cuộc trao đổi cũ. Viết ngày 23/12/2026, cập nhật 24/12/2026 10:40.

## Trạng thái (24/12/2026, 10:40)
Mã trên `main` là mã đang chạy: đã so mã bản và mã băm từng node của sáu workflow với n8n. Đang làm dở một việc: chuyển khóa 9router sang credential, chờ anh Thái dán khóa (mục Việc kỹ thuật).

| Workflow | Đang chạy | Bản trước |
|---|---|---|
| Bot `DCM19IahKqTTl0sT` | `7a1dd358` | `a9d89e7a` |
| Cổng đọc `AZl29nIQmdXptwSB` | `308d276a` | `d6262f39` |
| Cổng ra lệnh `3kNg0DVbPRs2RBSh` | `12e9199b` | `45b354f0` |
| Cổng soạn `FhAdHHM8xEd4qTYg` | `9662811a` | `c394ab56` |
| Cổng quản lý `qRhQarKbq1RW53Bu` | `86cbaaa5` | `efb3b44e` |
| Đồng bộ nguồn `gHZTYEmTLHNa2Vze` | `89a28817` | `06deeb88` |

Việc mới nhất (PR #33, bật sáng 24/12): khung chỉnh sửa trên content.opalina.vn rộng thêm 1/3 và kéo được; clip có thể chạy đầu tiên ở trang sản phẩm (WordPress không nhận clip làm ảnh đại diện, bot nói rõ điều này); chọn danh mục sản phẩm trên bot (📂) và trên web, danh sách đồng bộ từ opalina.vn. Chi tiết: docs/DASHBOARD.md giai đoạn 4, docs/DATA.md, docs/RUNBOOK.md.

Trước đó: bot đã dùng danh mục Lắc Tay (số 21) trên opalina.vn. Lắc tay cỏ bốn lá xà cừ đen (sản phẩm 3180) anh Thái đã đăng công khai, đang nằm ở cả Lắc Tay và Ngọc Trai. Skill Hermes anh đã cài và khởi động lại gateway tối 23/12; `opalina-web-product` 1.4.1 ra sau đó, chỉ đổi bảng danh mục, cài lại lúc nào tiện.

## Dự án có gì
| Phần | Ở đâu |
|---|---|
| Bot Telegram soạn và đăng bài lên Page Opalina PEARL, đăng sản phẩm lên opalina.vn | n8n `DCM19IahKqTTl0sT`, mã ở `n8n/content-studio/` |
| Dashboard https://content.opalina.vn | Worker `opalina-content`, mã ở `dashboard/`, tự triển khai từ `main` |
| Năm workflow n8n phục vụ dashboard: đọc, ra lệnh, soạn bài, quản lý, đồng bộ nguồn | mã ở `n8n/content-dashboard/` |
| Ba skill Hermes, profile `opalina_cskh` (model bên trong do anh Thái tự quản) | `hermes/skills/`, cài bằng `hermes/install.sh` |
| Dữ liệu bài | Data Table trong n8n, ảnh và clip trong R2 `opalina-media` (docs/DATA.md) |

Liên quan nhưng không thuộc repo này: `tnfsmith/telebot-shop` (shop và bot bán hàng, có tài liệu riêng trong `docs/` của nó, là mẫu giao diện và nguồn lịch dịp) và `tnfsmith/opalina-fb-cskh` (bot trả lời bình luận, workflow `AdVljr01b4n7vC8U`).

Mã bản đang chạy, bản trước đó và cách quay lui: `STATUS.md`, mục cuối của `CHANGELOG.md`, và "Quay lui" trong `docs/DASHBOARD.md`.

## Chuyển sang tài khoản Claude mới
Bot, dashboard và n8n không phụ thuộc tài khoản Claude, nên vẫn chạy trong lúc chuyển. Khóa và mật khẩu nằm trong n8n, Cloudflare, WordPress và máy Hermes, không phải nhập lại. Không có việc hẹn giờ nào của Claude đang chờ ở tài khoản cũ.

**Anh Thái làm:**
1. Đăng nhập Claude bằng tài khoản mới, mở https://claude.ai/connect-github và nối GitHub `tnfsmith`. Nếu được hỏi cài Claude GitHub App thì chọn hai repo `opalina-n8n-hermes-fb` và `telebot-shop`.
2. Tạo một project, thêm hai repo đó.
3. Trong cài đặt môi trường của project, phần Network access, thêm bốn tên miền: `opalina.vn`, `n8n.ainextbrain.com`, `content.opalina.vn`, `calendar.google.com`. Giữ dấu chọn Allow package managers.
4. Trên Edge hoặc Chrome, mở tiện ích Claude và đăng nhập **tài khoản mới**. Trong trình duyệt đó đăng nhập sẵn n8n và content.opalina.vn. Cloudflare và wp-admin của opalina.vn chỉ cần khi có việc liên quan.
5. Dán tin đầu tiên dưới đây.

**Tin đầu tiên để dán:**
> Đọc CLAUDE.md và docs/BAN-GIAO.md trong repo tnfsmith/opalina-n8n-hermes-fb, rồi các tệp mà hai tệp đó chỉ tới. Đối chiếu mã bản trong STATUS.md với n8n đang chạy, chỉ xem, chưa sửa gì. Sau đó báo ngắn cho anh: đang ở đâu, việc nào đang chờ anh, việc nào nên làm tiếp.

**Claude mới làm ngay sau đó:** lưu vào bộ nhớ của project rằng repo này là nguồn sự thật và bốn tệp cần đọc đầu tiên; so `activeVersionId` của sáu workflow với `STATUS.md`; chạy bộ test trong README. Chỉ nên để **một** tài khoản đẩy lên n8n tại một thời điểm.

Không chuyển được sang tài khoản mới: lịch sử chat và thread, bộ nhớ project, ảnh minh họa trong Library. Phần nội dung cần dùng đã chép vào `docs/`; ảnh mẫu dựng lại được bằng mã trong repo.

## Chưa thử thật
Những phần dưới đã qua test và n8n thử với dịch vụ giả, nhưng chưa ai xác nhận trên thật. Lần dùng đầu nên xem kỹ.
- Bấm nút trên Telegram thật cho các tính năng ngày 23/12: menu chọn mẫu, `/tulieu`, `/xoay`, 🏷 dải giá, ba giọng người nhận, bảng 🗂 Ảnh, clip.
- Hẹn giờ và đăng Facebook từ web. Bài đầu tiên đăng từ web thì mở Page xem lại.
- Một lượt đăng lại theo lịch lên Page; tin bot tự gợi ý lịch.
- Trên web: nút Gửi sang Telegram, ảnh HEIC từ iPhone, clip gần 99 MB.
- Tạo một lắc tay mới trên web qua danh mục Lắc Tay (đã thử trên n8n thử).
- Nút 📂 Danh mục trên Telegram; đổi danh mục một sản phẩm đang bán (đã thử trên n8n thử; trên thật mới thử bằng mã sai, bot từ chối đúng).
- Clip chạy đầu tiên trên trang sản phẩm thật: xem trên điện thoại có tự chạy không, vài máy bắt khách bấm ▶.
- Sản phẩm website có nhiều size; nút Cập nhật lên opalina.vn với sản phẩm đang bán.
- Đổi kênh, giờ đăng hoặc model ở màn Cài đặt rồi soạn bài thật (mới thử một mục, số ngày trước dịp lễ).

## Đang chờ anh Thái
- **Lịch đăng lại Giáng sinh** đã bật lúc 08:34 ngày 24/12. Xem ba lượt lên Page: 18:00 24/12, 08:00 và 18:00 25/12.
- **Tư liệu chưa đăng:** các bộ cũ hơn bộ #49 còn phần chưa đăng, xem bằng `/tulieu`. Clip bộ #49 đã đăng 20:02 ngày 23/12.
- **Dọn rác:** xem `/don` hoặc https://content.opalina.vn/#/don-dep. Danh sách đúng thì mới làm nút xóa.
- **Báo cáo thứ Hai và nhắc dịp lễ** chưa gửi cho ai vì `notifyChatIds` trống. Cần anh chọn chat nhận.
- **Dữ liệu chạy thử** còn lại: khoảng 9 dòng chat `test` trong `content_posts`, các ảnh thử trên R2, workflow lưu trữ `EX3xnNtK1ksEWNZJ`. Chưa có lời cho xóa.
- **Hai bảng Zalo v7.1 cũ:** khuyến nghị xuất bảng "acceptance ledger" ra tệp rồi xóa, giữ bảng "turn ledger". Chưa hỏi riêng.
- **Nội dung website tự mâu thuẫn:** FAQ bông tai ghi đổi trả 7 ngày nhưng chính sách loại trừ bông tai (bài bot soạn vẫn ghi 7 ngày); combo ghi "rẻ hơn 10%" nhưng giá là cộng thẳng; một FAQ ghi ngọc trai tự nhiên trong khi là nuôi cấy.
- **Tùy chọn:** hiện các bộ tư liệu trên dashboard; đăng nhập lại Antigravity trong 9router nếu muốn dùng model `ag/*`; tắt link trong bài nếu Facebook báo giới hạn bài có link.

## Việc kỹ thuật nên làm tiếp
1. Khóa 9router sang credential (anh đồng ý 24/12). Credential "9router Opalina (IP LAN)" đã tạo sẵn, loại OpenAI, Base URL `http://192.168.1.201:20128/v1`, ô API Key để trống chờ anh dán. Dán xong: đẩy bot và đồng bộ nguồn từ nhánh `claude/khoa-9router-credential`, xin lời anh rồi Publish và gộp. Workflow CSKH còn hai node ghi khóa thẳng (`AI Fallback Chat (9router)`, `AI Fallback CSKH (9router)`), chỉ sửa khi anh nhờ.
2. Workflow báo lỗi chung gửi về Telegram, báo cáo tuần, gợi ý bài mỗi sáng: `docs/PLAN.md`, giai đoạn 2.
3. Reels, Instagram, Zalo OA: `docs/PLAN.md`, giai đoạn 3.
4. Chạy lại `gen-occasions` mỗi đầu năm (RUNBOOK §E).
