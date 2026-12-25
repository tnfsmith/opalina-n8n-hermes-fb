# Bàn giao dự án Opalina

Dành cho Claude (hoặc người) nhận việc ở một tài khoản mới, không thấy được cuộc trao đổi cũ. Viết ngày 23/12/2026, cập nhật 25/12/2026 15:20.

## Trạng thái (25/12/2026, 15:20)
Mã trên `main` là mã đang chạy, trừ một chỗ: node xét kết quả của đồng bộ nguồn trên `main` ghi thêm lý do khi nguồn báo lỗi, bản đang chạy `586f3fd8` chưa có (mục Đang chờ anh Thái).

| Workflow | Đang chạy | Bản trước |
|---|---|---|
| Bot `DCM19IahKqTTl0sT` | `03975955` | `9ec4e67d` |
| Đồng bộ link `utO9kmdXq4IIXo8x` | `e5c871dc` | `8d1301f8` |
| Cổng đọc `AZl29nIQmdXptwSB` | `410d37a0` | `9688319e` |
| Cổng ra lệnh `3kNg0DVbPRs2RBSh` | `4a84b680` | `12e9199b` |
| Cổng soạn `FhAdHHM8xEd4qTYg` | `dbd2e74d` | `9662811a` |
| Cổng quản lý `qRhQarKbq1RW53Bu` | `95484fe1` | `a24d4208` |
| Đồng bộ nguồn `gHZTYEmTLHNa2Vze` | `586f3fd8` | `89a28817` |

Việc mới nhất (bật 15:14 ngày 25/12, PR #47): sửa tiêu đề bài website trên bot và web, lời bài viết lại theo tiêu đề. Tiêu đề là một dòng `tiêu đề: …` trong ghi chú của bài web (`wTieuDe`, `wKieuGhi`, `wLacDang` ở `code/web-chuan.js`; nhóm dáng ở `data/web-standard.json`, khóa `dang`). Node `Web: soát lời` tìm câu AI gọi sai dáng, `Hermes: sửa câu sai dáng` viết lại đúng những câu đó.

Trước đó (bật 13:49 ngày 25/12, PR #46): bot đọc được loại trang sức khi ghi chú gõ đảo chữ, sai dấu, gọi tắt; ghi chú không nêu thì xem bài Facebook của mẫu đó; món nào có ngọc trai cũng vào thêm danh mục Ngọc Trai; mặt dây chỉ có giá combo thì web bán trọn bộ. Mã ở `chuanMon` (`code/uu-dai.js`) và `wFacts` (`code/web-chuan.js`), từ gọi tắt ở `data/web-standard.json`, khóa `gan`.

Ngày 24/12 (bật 11:25 đến 11:35 ngày 24/12, CHANGELOG mục 24/12 11:50, PR #37): khóa 9router nằm trong credential; mọi tin báo của bot vào kênh Telegram riêng; workflow bot giãn ra, không node nào đè nhau; màn Bài website lưu được ảnh, danh mục, phân loại cùng lúc, sửa được phân loại và SKU, khung Nên xem lại nói rõ sửa ở đâu, soạn lại hiểu đúng thông tin bổ sung và báo đã đổi gì.

Sáng 24/12 (PR #33): khung chỉnh sửa trên content.opalina.vn rộng thêm 1/3 và kéo được; clip có thể chạy đầu tiên ở trang sản phẩm (WordPress không nhận clip làm ảnh đại diện, bot nói rõ điều này); chọn danh mục sản phẩm trên bot (📂) và trên web, danh sách đồng bộ từ opalina.vn. Chi tiết: docs/DASHBOARD.md giai đoạn 4, docs/DATA.md, docs/RUNBOOK.md.

Trước đó: bot đã dùng danh mục Lắc Tay (số 21) trên opalina.vn. Lắc tay cỏ bốn lá xà cừ đen (sản phẩm 3180) anh Thái đã đăng công khai, đang nằm ở cả Lắc Tay và Ngọc Trai. Skill Hermes anh đã cài và khởi động lại gateway tối 23/12; `opalina-web-product` 1.4.2 ra sau đó, cài lại lúc nào tiện.

## Dự án có gì
| Phần | Ở đâu |
|---|---|
| Bot Telegram soạn và đăng bài lên Page Opalina PEARL, đăng sản phẩm lên opalina.vn | n8n `DCM19IahKqTTl0sT`, mã ở `n8n/content-studio/` |
| Dashboard https://content.opalina.vn | Worker `opalina-content`, mã ở `dashboard/`, tự triển khai từ `main` |
| Workflow gắn link sản phẩm vào bài đã đăng trên Page | n8n `utO9kmdXq4IIXo8x`, mã ở `n8n/dong-bo-link/`, tài liệu docs/DONG-BO-LINK.md |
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

**Claude mới làm ngay sau đó:** lưu vào bộ nhớ của project rằng repo này là nguồn sự thật và bốn tệp cần đọc đầu tiên; so `activeVersionId` của bảy workflow với `STATUS.md`; chạy bộ test trong README. Chỉ nên để **một** tài khoản đẩy lên n8n tại một thời điểm.

Không chuyển được sang tài khoản mới: lịch sử chat và thread, bộ nhớ project, ảnh minh họa trong Library. Phần nội dung cần dùng đã chép vào `docs/`; ảnh mẫu dựng lại được bằng mã trong repo.

## Chưa thử thật
Những phần dưới đã qua test và n8n thử với dịch vụ giả, nhưng chưa ai xác nhận trên thật. Lần dùng đầu nên xem kỹ.
- Bài website viết theo tiêu đề người dùng đặt, bằng Hermes thật: chưa soạn bài nào. Lần đầu nên đọc trọn bài.
- Mặt dây bán trọn bộ (chỉ có phân loại Combo): chưa đăng sản phẩm thật nào. Mẫu đầu tiên là `D2612251303i70`.
- Người viết bài website bằng model 9router: chưa soạn bài thật nào (mặc định vẫn là Hermes).
- Màn Gắn link trên web: đổi link một bài thật. Hai clip đang trỏ nhầm mẫu, chờ anh chọn: xà cừ trắng 24/12 (`D2612241152i60V`, mẫu đúng là sản phẩm 3239) và xà cừ đen 21/12 (`1808301953801662`, mẫu đúng là sản phẩm 3180).
- `/link` trên Telegram thật, nhất là clip đăng tay (chưa biết Facebook có cho sửa không).
- Bot tự gọi đồng bộ link ngay sau khi đăng một mẫu mới lên web (docs/DONG-BO-LINK.md). Lượt rà 5 phút đã sửa bài thật đạt lúc 14:45 24/12.
- Bấm nút trên Telegram thật cho các tính năng ngày 23/12: menu chọn mẫu, `/tulieu`, `/xoay`, 🏷 dải giá, ba giọng người nhận, bảng 🗂 Ảnh, clip.
- Hẹn giờ và đăng Facebook từ web. Bài đầu tiên đăng từ web thì mở Page xem lại.
- Một lượt đăng lại theo lịch lên Page; tin bot tự gợi ý lịch.
- Trên web: nút Gửi sang Telegram, ảnh HEIC từ iPhone, clip gần 99 MB.
- Tạo một lắc tay mới trên web qua danh mục Lắc Tay (đã thử trên n8n thử).
- Nút 📂 Danh mục trên Telegram; đổi danh mục một sản phẩm đang bán (đã thử trên n8n thử; trên thật mới thử bằng mã sai, bot từ chối đúng).
- Clip chạy đầu tiên trên trang sản phẩm thật: xem trên điện thoại có tự chạy không, vài máy bắt khách bấm ▶.
- Sửa phân loại, SKU trên web rồi lưu nháp WordPress; nút Lưu cả nhiều phần; soạn lại bằng ô Bổ sung thông tin với model thật.
- Sản phẩm website có nhiều size; nút Cập nhật lên opalina.vn với sản phẩm đang bán.
- Đổi kênh, giờ đăng hoặc model ở màn Cài đặt rồi soạn bài thật (mới thử một mục, số ngày trước dịp lễ).

## Đang chờ anh Thái
- **Dán lại danh sách lệnh** vào BotFather: docs/LENH-BOT.md, 15 lệnh, thêm `/link`.
- **Clip lắc tay xà cừ đen 21/12** (mã Facebook `1808301953801662`) đang trỏ nhầm sang dây chuyền đính bướm: gõ `/link` để đổi sang sản phẩm 3180.
- **Clip cỏ bốn lá xà cừ trắng** (`D2612241152i60V`): đổi link sang sản phẩm 3239, mẫu này đã có trên opalina.vn.
- **Bài web của `D2612251303i70`:** đang mang tên Cành Lá. Lưu tiêu đề đúng ở ô Tiêu đề (hoặc bấm ♻️ Viết lại), xem giá trọn bộ 2.100.000đ rồi đăng.
- **Sửa tiêu đề của sản phẩm đang bán ngay từ bot và web:** chưa làm, hiện sửa trong WordPress. Cần lời anh vì sẽ thay lời bài khách đang đọc.
- **Lịch đăng lại Giáng sinh** đã bật lúc 08:34 ngày 24/12. Xem ba lượt lên Page: 18:00 24/12, 08:00 và 18:00 25/12.
- **Tư liệu chưa đăng:** các bộ cũ hơn bộ #49 còn phần chưa đăng, xem bằng `/tulieu`. Clip bộ #49 đã đăng 20:02 ngày 23/12.
- **Dọn rác:** xem `/don` hoặc https://content.opalina.vn/#/don-dep. Danh sách đúng thì mới làm nút xóa.
- **Publish đồng bộ nguồn** `gHZTYEmTLHNa2Vze`: mã trên `main` đã có phần ghi lý do khi 9router hoặc nguồn khác báo lỗi, n8n chưa đẩy. Đẩy bằng `scripts/n8n-push-dashboard.js` với `workflow-dong-bo.json`.
- **Thu hồi khóa 9router cũ:** CSKH đã chạy bằng credential từ 11:51 24/12. Hai node dự phòng ở đó chỉ chạy khi Hermes lỗi nên chưa thử thật.
- **Model viết bài Facebook** `cx/gpt-6.3-astra` đang bị 9router trả 503 (từ 11:26 24/12), bot tạm dùng Hermes. Xem hạn mức trong 9router hoặc đổi model ở màn Cài đặt.
- **Model dự phòng của CSKH** `ag/gemini-3.8-flash`: nhóm `ag/*` từng báo thiếu projectId và tên này không có trong danh sách model hiện tại (có `ag/gemini-3.8-flash-tiered`). Nên đổi sang `cskh-chat` hoặc `cx/gpt-6-luna`, hai model vừa thử đạt.
- **Giá mặt dây 1547:** 5 li 335.000đ rẻ hơn 4 li 345.000đ. **Mặt dây 1535** có một phân loại trống (số 2310, giá 0, khách không mua được).
- **Mặt Dây Vỏ Ốc** (bài web `D2612231203i49W`): đang chọn danh mục Lắc Tay, chưa chọn Ngọc Trai. Tên gọi vỏ ốc trong khi AI thấy dáng vỏ sò.
- **Repo để public hay private:** đang public, khuyến nghị private (repo có IP mạng trong nhà, email, mã workflow).
- **Workflow báo lỗi n8n** gửi vào kênh Telegram: mới đề xuất, chưa làm. Cả bảy workflow đều chưa có error workflow.
- **Dữ liệu chạy thử** còn lại: khoảng 9 dòng chat `test` trong `content_posts`, các ảnh thử trên R2, workflow lưu trữ `EX3xnNtK1ksEWNZJ`. Chưa có lời cho xóa.
- **Hai bảng Zalo v7.1 cũ:** khuyến nghị xuất bảng "acceptance ledger" ra tệp rồi xóa, giữ bảng "turn ledger". Chưa hỏi riêng.
- **Tùy chọn:** hiện các bộ tư liệu trên dashboard; đăng nhập lại Antigravity trong 9router nếu muốn dùng model `ag/*`; tắt link trong bài nếu Facebook báo giới hạn bài có link.

## Việc kỹ thuật nên làm tiếp
1. Đọc lại workflow CSKH: repo `opalina-fb-cskh` dừng ở bản 18/12 (70 node), n8n đang có 95 node. Cần xuất lại và cập nhật tài liệu bên đó.
2. Workflow báo lỗi chung gửi về Telegram, báo cáo tuần, gợi ý bài mỗi sáng: `docs/PLAN.md`, giai đoạn 2.
3. Reels, Instagram, Zalo OA: `docs/PLAN.md`, giai đoạn 3.
4. Chạy lại `gen-occasions` mỗi đầu năm (RUNBOOK §E).
