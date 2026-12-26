# Bàn giao dự án Opalina

Dành cho Claude (hoặc người) nhận việc mà không thấy cuộc trao đổi cũ. Cập nhật 26/12/2026 18:55 (giờ VN). Đối chiếu n8n lúc 18:46 26/12, sau khi bật PR #65; GitHub, bảng dữ liệu và opalina.vn lúc 19:05 25/12.

Tin để dán cho Claude mới: [PROMPT-CLAUDE-TIEP-THEO.md](PROMPT-CLAUDE-TIEP-THEO.md).

## 1. Tóm tắt
- Mọi việc anh Thái đã nhờ ở phần Content Studio đến 26/12 đều **đã làm xong và đang chạy**. Mới nhất: tab Bài opalina.vn lưu kết quả lần quét gần nhất, mở là hiện, chỉ đọc phần mới (PR #65, bật 18:46 26/12). Trước đó: giá đang giảm trên opalina.vn tự vào bài và bìa, bài ngắn hơn 10%, version skill Hermes (PR #63, bật 16:39 26/12). Trước đó trong ngày: màn Style theo dịp và lệnh `/style`, 130 style tự xoay vòng (PR #61, bật 13:46); chuyển chiến dịch cũ sang dịp mới, Đăng lại FB trên web khớp bot, phân biệt bài đăng 1 lần và đăng lại (PR #58 bật 09:21, PR #59 bật 09:36 26/12); bài chuyển dịp mỗi bài một cảnh, một góc viết, một kiểu bìa (PR #60, bật 12:29 và 12:38 26/12). Trước đó: 34 lệnh `/`, sửa lời bài ngay trên Page, thẻ website ↔ Page, tab Bài opalina.vn (PR #53, bật 22:59 25/12; sửa sau khi thử trên trang thật ở PR #54, bật 23:48). Sửa lời bài trên Page đã thử thật với một clip. Sửa sản phẩm đang bán (PR #52) **chưa thử trên sản phẩm thật** (mục 7).
- Mã trên `main` trùng bản đang chạy của cả tám workflow (so từng node lúc 18:46 26/12).
- Không có việc nào làm dở giữa chừng trên n8n: tám bản nháp đều trùng bản đang chạy.
- Hơn hai ngày gần nhất bot chạy 570 lượt không lỗi, đồng bộ link không lỗi. Bot đã đăng 15 lượt lên Page (gồm 3 lượt đăng lại theo lịch; một bài sau đó đã xóa khỏi Page), opalina.vn có 5 sản phẩm do bot đăng (3180, 3223, 3233, 3239, 3248).

## 2. Bản đang chạy
| Tên tắt | Workflow | Đang chạy | Bản trước | Node |
|---|---|---|---|---|
| `bot` | Content Studio `DCM19IahKqTTl0sT` | `a9fd8018` | `c62a52e1`, `f2691962` | 481 |
| `link` | Đồng bộ link `utO9kmdXq4IIXo8x` | `320c0d96` | `e5c871dc` | 48 |
| `sanpham` | Lấy sản phẩm opalina.vn `htTwYK4uISsr7oqN` | `54748f57` | `32a9039c`, `5b39996c` | 38 |
| `doc` | Cổng đọc `AZl29nIQmdXptwSB` | `7f1cdacd` | `456473ab` | 7 |
| `lenh` | Cổng ra lệnh `3kNg0DVbPRs2RBSh` | `d5046127` | `ab0df273` | 11 |
| `soan` | Cổng soạn `FhAdHHM8xEd4qTYg` | `f48cd3ea` | `dbd2e74d` | 15 |
| `quanly` | Cổng quản lý `qRhQarKbq1RW53Bu` | `ea5a2e5e` | `c184cef3`, `d4552c82` | 39 |
| `dongbo` | Đồng bộ nguồn `gHZTYEmTLHNa2Vze` | `81fb3cdf` | `38828014` | 18 |

Kiểm lại bất cứ lúc nào bằng `scripts/n8n-so-ban.js` (chỉ đọc, cách chạy ở [KINH-NGHIEM.md](KINH-NGHIEM.md)). Worker `opalina-content` đang chạy mã của `main`.

**Workflow CSKH `AdVljr01b4n7vC8U` không thuộc repo này.** Một phiên Claude khác vừa Publish `80426ef1` lúc 18:58 25/12 (106 node, trước `adc01058`): Page tự like, gọi đúng anh hoặc chị, giọng trả lời tự nhiên hơn. Tài liệu: repo `tnfsmith/opalina-fb-cskh`, `STATUS.md` và `docs/TUONG-TAC-PAGE.md`. Hai lượt lỗi ngày 25/12 (13:48, 16:24) đều là Facebook trả lời quá 20 giây ở node `Page: đọc comment mới`, lượt sau chạy lại bình thường.

## 3. Đang mở, chưa bật
### Sửa sản phẩm đang bán: đã bật, chờ thử thật
Bước 1 (5 mẫu do bot đăng) đã chạy, PR #52. Cách dùng: RUNBOOK mục đăng website. Cách làm và điều khác với đề xuất: [ke-hoach/sua-san-pham-dang-ban.md](ke-hoach/sua-san-pham-dang-ban.md).
- Lần ghi đầu lên một sản phẩm thật phải có lời anh: mẫu nào, ai bấm. Ghi xong xem trang công khai, rồi thử luôn ↩️ Lấy lại bản cũ nếu anh đồng ý.
- Bước 2 (33 mẫu còn lại) chưa làm, chờ lời anh: phải thêm bước lấy sản phẩm từ WordPress về thành bài web, vì bot chưa có ghi chú, ảnh gốc hay bài Facebook của chúng. Mẫu 2859 và 2740 viết khác khung, soạn lại sẽ thay cả bố cục.

## 4. Tiến độ
| Ngày | Đã xong | PR |
|---|---|---|
| 21–22/12 | Bot soạn, duyệt, đăng Facebook; logo và bìa ghép; luật giá số 2; 82 kiểu trang trí; kho mẫu; đăng sản phẩm lên opalina.vn; `/don` chỉ báo cáo; dashboard giai đoạn 1, 2 | #1–#8 |
| 23/12 | Dashboard giai đoạn 3, 4, 5; hiểu số bộ, giá combo; 12 mẫu dải giá; ảnh và clip lưu riêng; đăng lại theo lịch; giọng người tặng; gợi ý lịch theo dịp, thẻ sự kiện; đồng bộ nguồn; bài web gom đủ ảnh, clip; danh mục Lắc Tay | #9–#32 |
| 24/12 | Khung sửa rộng, chọn danh mục; khóa 9router vào credential; mọi tin báo vào kênh Telegram; giãn node; lưu nhiều phần cùng lúc, sửa phân loại, SKU; đồng bộ link sang bài Facebook; lệnh `/`, `/link`; màn Gắn link; xem danh sách hoặc lưới; người viết bài website | #33–#45 |
| 25/12 | Nhận loại trang sức và danh mục từ ghi chú gõ đảo chữ (#46). Sửa tiêu đề bài website, lời bài viết theo tiêu đề (#47). Thêm đá viền không đổi đá chủ (#48). Sửa tiêu đề, nội dung sản phẩm đang bán từ bot và web (#52). 34 lệnh `/`, sửa lời bài trên Page, thẻ website ↔ Page, tab Bài opalina.vn (#53), sửa sau khi thử trên trang thật (#54) | #46–#48, #52–#54 |
| 26/12 | Chuyển chiến dịch cũ sang dịp mới trên web và `/xoay`; Đăng lại FB trên web khớp bot; thẻ và tab bài đăng 1 lần, đăng lại n lần; skill Hermes có luật chuyển dịp; bộ cảnh riêng cho 19 dịp, 2 kiểu bìa Năm mới mới. Màn Style theo dịp và `/style`: 130 style, 16 bảng giá, thêm style mới, bài mới và bài chuyển dịp không trùng bìa. Giá đang giảm trên opalina.vn vào bài và bìa, bài ngắn hơn 10%, version skill Hermes. Tab Bài opalina.vn mở là hiện, chỉ đọc phần mới | #58–#61, #63, #65 |

Chi tiết từng lần: `CHANGELOG.md`. Anh đã chốt gì: [YEU-CAU-QUYET-DINH.md](YEU-CAU-QUYET-DINH.md).

**Đã xác nhận trên bài thật ngày 24 và 25/12:**
- Sản phẩm 3248 "Mặt Dây Hoa Ngọc Trai Biển 8 Li – Bạc S925" (`D2612251303i70W`, đăng 15:25 25/12): tiêu đề anh gõ trên Telegram được giữ nguyên từng chữ, Hermes viết lại cả bài, không còn chữ "cành lá", đủ hai danh mục, bán trọn bộ 2.100.000đ với hai chiều dài dây.
- Bot tự gọi đồng bộ link sau khi đăng mẫu mới: bài ảnh và clip hẹn giờ của 3248 nhận link ngay lúc 15:25. Clip lên Page 20:02 với đúng link sản phẩm.
- Lịch đăng lại Giáng sinh: đủ ba lượt, 18:02 24/12, 08:02 và 18:02 25/12. Lịch hết hạn cuối ngày 25/12.
- Hẹn giờ từ web: clip `D2612241152i60V` hẹn 13:00 24/12, lên Page 13:02.
- Anh tự chọn link cho clip xà cừ trắng (nay đúng 3239) và bài `D2612220910i17` (nay đúng 3180).
- Lưu nháp WordPress, chọn ảnh, sửa danh mục, sửa phân loại từ web đều đã dùng thật. Cả năm sản phẩm đều bấm đăng từ web.

## 5. Dự án có gì
| Phần | Ở đâu |
|---|---|
| Bot Telegram soạn và đăng bài lên Page Opalina PEARL, đăng sản phẩm lên opalina.vn | n8n `DCM19IahKqTTl0sT`, mã ở `n8n/content-studio/` |
| Dashboard https://content.opalina.vn | Worker `opalina-content`, mã ở `dashboard/`, tự triển khai từ `main` |
| Workflow gắn link sản phẩm vào bài đã đăng trên Page | n8n `utO9kmdXq4IIXo8x`, mã ở `n8n/dong-bo-link/`, [DONG-BO-LINK.md](DONG-BO-LINK.md) |
| Workflow lấy sản phẩm opalina.vn chưa có bài trên Page về bot | n8n `htTwYK4uISsr7oqN`, mã ở `n8n/san-pham-web/`, [SAN-PHAM-WEB.md](SAN-PHAM-WEB.md) |
| Năm workflow phục vụ dashboard: đọc, ra lệnh, soạn bài, quản lý, đồng bộ nguồn | `n8n/content-dashboard/`, [DASHBOARD.md](DASHBOARD.md) |
| Ba skill Hermes, profile `opalina_cskh` (model bên trong do anh Thái tự quản) | `hermes/skills/`, cài bằng `hermes/install.sh` |
| Dữ liệu bài | Data Table trong n8n, ảnh và clip trong R2 `opalina-media`, [DATA.md](DATA.md) |

Muốn sửa phần nào thì bắt đầu từ đây:
| Việc | Tệp |
|---|---|
| Đọc giá, ưu đãi, combo | `code/uu-dai.js` |
| Bài website: loại, đá, li, tiêu đề, SKU, SEO, khung bài | `code/web-chuan.js` (`wFacts` đọc ghi chú, `wTieuDe` tiêu đề, `wSoatDang` câu sai dáng), `data/web-standard.json` |
| Đề bài gửi AI viết bài web, soát lời, kiểm bài | `code/100-web-chuan-bi.js`, `101c-web-soat-loi.js`, `102-web-kiem-bai.js` |
| Bản sửa của sản phẩm đang bán | `code/ban-sua.js` (hàm chung), `127-web-ban-sua.js` (kiểm, khóa), `128-web-ban-sua-len.js` (đọc lại, ghi nhận) |
| Đề bài gửi AI viết bài Facebook | `code/30-soan-chuan-bi.js`, `32-kiem-bai.js`, `34-soat-giong.js` |
| Nút, chữ gõ thẳng trên Telegram | `code/20-tg-doc-nut.js`, `sua-bai.js`, `13-ghep-mo-ta.js` |
| Node, dây nối | `n8n/content-studio/build.mjs`; danh sách node ở [WORKFLOW-NODES.md](WORKFLOW-NODES.md) |
| Màn Bài website, nút, khung bên phải trên web | `dashboard/public/web.js`, `nut.js`, `app.js` |
| Gợi ý link cho clip | `n8n/dong-bo-link/code/clip.js` |
| Sửa lời bài đã đăng trên Page | `n8n/dong-bo-link/` nhánh sau `Sửa lời bài?` |
| Sản phẩm nào chưa có bài trên Page | `n8n/san-pham-web/code/sp.js`; bản lưu và quét phần mới: `quet.js`; web: `hoiSpWeb`, `moSpWeb` trong `public/san-pham.js` |
| Chuyển chiến dịch sang dịp mới | `code/chien-dich.js` (cả lượt), `code/chuyen-dip.js` (chữ của từng dịp, một bài), node `Chuyển: …`; web: `hopChuyen`, `hopTienDo` trong `public/xoay.js` |
| Chữ, kiểu trang trí của từng dịp | `data/theme-kit.json`, `data/cover-kit.json`, rồi chạy `gen-fb-skill.mjs`, `gen-style-anh.mjs`, `gen-ve-web.mjs` trong `scripts/` |
| Style theo dịp: chọn, xoay vòng, bật tắt | `code/kieu.js` (chọn style, bảng giá), `code/da-viet.js` (ít dùng nhất), `code/style-dip.js` và `155-style-dip.js` (`/style`); web: `public/style.js` |
| Lệnh `/` của bot | `data/lenh-bot.json`, rồi chạy `scripts/gen-lenh-bot.mjs` |

Liên quan nhưng không thuộc repo này: `tnfsmith/telebot-shop` (shop, bot bán hàng, nguồn lịch dịp) và `tnfsmith/opalina-fb-cskh` (bot trả lời bình luận). Không sửa hai chỗ này khi anh chưa nhờ.

## 6. Làm một việc từ đầu tới cuối
1. `git pull`. Đọc `STATUS.md` mục Đang giữ việc, xem PR đang mở, chạy `soBan()`.
2. Thêm dòng vào Đang giữ việc, đẩy lên, để phiên khác biết.
3. Tái hiện lỗi bằng đúng dữ liệu thật (đọc dòng bài trong `content_posts`), viết test hỏng trước rồi sửa.
4. Build, chạy test, chạy kịch bản liên quan trên n8n thử (`scripts/may-thu/`), màn web thì bấm thử bằng trình duyệt.
5. Đẩy bản nháp từ commit đã push, `soNhap()`, bật, `soBan()`, gộp PR.
6. Cập nhật `STATUS.md`, `CHANGELOG.md`, mục 2 ở trên. Anh chốt điều mới thì thêm vào YEU-CAU-QUYET-DINH.
7. Báo anh Thái ngắn: đã chạy gì, anh cần làm gì.

Lệnh build, test, cách đẩy và các bẫy: [KINH-NGHIEM.md](KINH-NGHIEM.md). Kết quả test hiện tại trên `main`: 304 test bot, 111 test dashboard, đều đạt.

**Quyền:** việc anh đã nhờ, kiểm đạt thì tự bật n8n và gộp PR rồi báo. Đăng Facebook, đăng sản phẩm, xóa dữ liệu, đổi `dryRunPost`: mỗi việc phải có lời anh. Đầy đủ ở `AGENTS.md`.

## 7. Chưa thử thật
Đã qua test và n8n thử với dịch vụ giả, chưa ai xác nhận trên thật. Lần dùng đầu nên xem kỹ.
- **Lấy một mẫu đang giảm giá mới từ opalina.vn về soạn** bằng bản PR #63 (nháp có sẵn thì đã đạt: bìa có dải, viết lại ngắn hơn); nút 🌐 Theo giá đang bán trên web và câu `theo giá web` trên Telegram; node `Hermes: sửa giọng` khi bài bị soát lỗi.
- **Lịch Năm mới viết từ chiến dịch Giáng sinh**: bản nháp đã viết thật, chưa bật lịch nên chưa có bài nào của lượt chuyển lên Page; nút chuyển trên Telegram chưa bấm thật; bot tự viết lúc 8h05 chưa có dịp chạy (lần tới: Tết, sáng 10/01/2027).
- Bấm **Đăng ngay** bài Facebook từ web (hẹn giờ từ web thì đã đạt).
- **Sửa lời bài đã đăng trên Page** với bài ảnh, và từ bot Telegram. Với clip, từ web thì đã đạt 25/12. Facebook có thể không cho sửa vài loại bài; khi đó bot báo đúng lời Facebook và bài giữ nguyên.
- 19 lệnh `/` mới và nút của mục sản phẩm opalina.vn, bấm trên Telegram thật (`/chuafb` nay dùng bản lưu lần quét gần nhất). Trên web thì đã dùng thật 23:35 đến 23:52 25/12.
- **Bản sửa của sản phẩm đang bán**: cập nhật tiêu đề, nội dung lên opalina.vn và lấy lại bản cũ.
- Nút **Cập nhật lên opalina.vn** (ảnh, clip) và đổi danh mục với sản phẩm đang bán.
- Sản phẩm website có nhiều size (nhẫn).
- Bài website do model 9router viết (đang để Hermes viết).
- Clip chạy đầu tiên trên trang sản phẩm, xem bằng điện thoại.
- `/link` với clip đăng tay trên Page: chưa biết Facebook có cho sửa không.
- Trên Telegram: 🏷 dải giá, ba giọng người nhận, bảng 🗂 Ảnh, clip, nút 📂 Danh mục.
- Trên web: ô Tiêu đề (tiêu đề của 3248 gõ trên Telegram), nút Gửi sang Telegram, ảnh HEIC từ iPhone, clip gần 99 MB.
- Đổi kênh, giờ đăng, model ở màn Cài đặt rồi soạn bài thật.

## 8. Đang chờ anh Thái
**Cần anh quyết**
- **Thử sửa sản phẩm đang bán** trên một mẫu thật: mẫu nào trong 3180, 3223, 3233, 3239, 3248, và anh bấm hay Claude bấm. Sau đó: có làm tiếp 33 mẫu còn lại không.
- **Nút xóa ở Dọn dẹp:** xem `/don` hoặc https://content.opalina.vn/#/don-dep, danh sách đúng thì mới làm.
- **Repo public hay private:** đang public, khuyến nghị private (có IP mạng trong nhà, email, mã workflow). Chuyển private thì cách đẩy bằng raw.githubusercontent.com không dùng được nữa, phải chọn tệp bằng ô của script.
- **Workflow báo lỗi n8n** gửi vào kênh Telegram: mới đề xuất. Chưa workflow nào có.
- **Dữ liệu chạy thử:** 9 dòng chat `test` trong `content_posts`, ảnh thử trên R2, workflow lưu trữ `EX3xnNtK1ksEWNZJ`, hai bảng Zalo v7.1 cũ (khuyến nghị xuất bảng "acceptance ledger" rồi xóa, giữ "turn ledger"), khoảng 24 nhánh `claude/*` đã gộp trên GitHub. Chưa có lời cho xóa.

**Anh tự làm**
- **Bật lịch Năm mới** (web, Đăng lại FB): các bản nháp viết từ bài Giáng sinh đang chờ anh xem.
- **Xem bộ style từng dịp** ở https://content.opalina.vn/#/style, tắt cái không thích, thêm cái mới.
- **Dán lại danh sách lệnh** vào BotFather: [LENH-BOT.md](LENH-BOT.md), 35 lệnh. Trong lúc chưa dán, gõ `/menu` là có bảng nút.
- **Ba bản nháp Facebook** chờ duyệt: `D2612252350i89` (nhẫn 1520, soạn lúc thử tab Bài opalina.vn), `D2612241220i65V` (3233), `D2612221404c4284` (3180).
- **Mặt dây 1547:** 5 li 335.000đ rẻ hơn 4 li 345.000đ. **Mặt dây 1535:** một phân loại trống (số 2310, giá 0).
- **Mặt Dây Vỏ Ốc 3223** đang ở danh mục Lắc Tay do anh chọn tay, chưa có Ngọc Trai.
- **Model `cx/gpt-6.3-astra`** (viết bài Facebook) bị 9router trả 503 từ 24/12, cùng `cx/gpt-6.2-astra`, `cx/gpt-6.1-sol`. Bot đang dùng Hermes thay. Xem hạn mức trong 9router, hoặc đổi model ở màn Cài đặt.
- **Thu hồi khóa 9router cũ** khi thấy ổn. Sau đó không quay lui về bản trước 24/12 được nếu chưa gắn credential.
- **Model dự phòng của CSKH** `ag/gemini-3.8-flash`: nhóm `ag/*` từng báo thiếu projectId. Nên đổi sang `cskh-chat` hoặc `cx/gpt-6-luna`.
- **Skill Hermes:** cần `opalina-fb-content` 3.6.0, `opalina-event-visual` 2.6.0, `opalina-web-product` 1.4.5 (máy anh cài trưa 26/12 là 3.3.0, 2.3.0, 1.4.4). Chạy khối lệnh ở RUNBOOK §A mục 3, thấy **ĐỦ 3/3 skill** là xong. Bot chạy đúng dù chưa cài. Mọi lần đưa lệnh cập nhật skill đều phải kèm version cần có.

## 9. Việc kỹ thuật nên làm tiếp
Bảng việc sắp làm, đụng tới tệp nào, chờ gì mới được bắt đầu: `STATUS.md` mục **Sắp làm**. Ghi thêm cho từng việc:
1. Sửa sản phẩm đang bán, bước 2 cho 33 mẫu còn lại, khi anh đồng ý: [ke-hoach/sua-san-pham-dang-ban.md](ke-hoach/sua-san-pham-dang-ban.md).
2. Workflow báo lỗi chung, báo cáo tuần, gợi ý bài mỗi sáng: `docs/PLAN.md`, giai đoạn 2.
3. Reels, Instagram, Zalo OA: `docs/PLAN.md`, giai đoạn 3.
4. Repo `opalina-fb-cskh`: tệp JSON workflow vẫn là bản 70 node ngày 18/12, n8n đang 106 node. Cần xuất lại.
5. Chạy lại `gen-occasions` mỗi đầu năm (RUNBOOK §E).

## 10. Chuyển sang tài khoản Claude khác
Bot, dashboard và n8n không phụ thuộc tài khoản Claude, vẫn chạy trong lúc chuyển. Khóa và mật khẩu nằm trong n8n, Cloudflare, WordPress và máy Hermes, không phải nhập lại. Trong cùng tài khoản và cùng project thì bỏ qua bước 1 đến 4.

1. Đăng nhập Claude bằng tài khoản mới, nối GitHub `tnfsmith` ở https://claude.ai/connect-github. Nếu được hỏi cài Claude GitHub App thì chọn repo `opalina-n8n-hermes-fb` (thêm `telebot-shop`, `opalina-fb-cskh` nếu có việc liên quan).
2. Tạo một project, thêm repo đó.
3. Cài đặt môi trường của project, phần Network access: thêm `opalina.vn`, `n8n.ainextbrain.com`, `content.opalina.vn`, `calendar.google.com`. Giữ dấu chọn Allow package managers.
4. Đăng nhập sẵn n8n và content.opalina.vn trong trình duyệt mà Claude dùng (trình duyệt trong app Claude, hoặc Edge, Chrome có tiện ích Claude).
5. Dán tin ở [PROMPT-CLAUDE-TIEP-THEO.md](PROMPT-CLAUDE-TIEP-THEO.md).

Không chuyển được: lịch sử chat, bộ nhớ project, ảnh minh họa. Phần cần dùng đã chép vào `docs/`.
