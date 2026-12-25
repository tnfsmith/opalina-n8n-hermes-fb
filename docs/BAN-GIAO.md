# Bàn giao dự án Opalina

Dành cho Claude (hoặc người) nhận việc mà không thấy cuộc trao đổi cũ. Cập nhật 25/12/2026 20:15 (giờ VN), sau khi đối chiếu lại n8n, GitHub, bảng dữ liệu và opalina.vn.

Tin để dán cho Claude mới: [PROMPT-CLAUDE-TIEP-THEO.md](PROMPT-CLAUDE-TIEP-THEO.md).

## 1. Tóm tắt
- **Việc được giao cho Claude tiếp theo:** sửa tiêu đề và nội dung sản phẩm đang bán ngay từ bot và web. Đặc tả: [sua-san-pham-dang-ban.md](ke-hoach/sua-san-pham-dang-ban.md) (mục 3).
- Mọi việc khác anh Thái đã nhờ ở phần Content Studio đến 25/12 đều **đã làm xong và đang chạy**, trừ một PR đang mở là **#48** (mục 3).
- Mã trên `main` trùng bản đang chạy của cả bảy workflow (so từng node lúc 19:05 25/12), trừ sáu node của workflow đồng bộ nguồn chưa đẩy (mục 3).
- Không có việc nào làm dở giữa chừng trên n8n: bảy bản nháp đều trùng bản đang chạy.
- Hơn hai ngày gần nhất bot chạy 570 lượt không lỗi, đồng bộ link không lỗi. Bot đã đăng 15 lượt lên Page (gồm 3 lượt đăng lại theo lịch; một bài sau đó đã xóa khỏi Page), opalina.vn có 5 sản phẩm do bot đăng (3180, 3223, 3233, 3239, 3248).

## 2. Bản đang chạy
| Tên tắt | Workflow | Đang chạy | Bản trước | Node |
|---|---|---|---|---|
| `bot` | Content Studio `DCM19IahKqTTl0sT` | `03975955` | `9ec4e67d` | 417 |
| `link` | Đồng bộ link `utO9kmdXq4IIXo8x` | `e5c871dc` | `8d1301f8` | 33 |
| `doc` | Cổng đọc `AZl29nIQmdXptwSB` | `410d37a0` | `9688319e` | 7 |
| `lenh` | Cổng ra lệnh `3kNg0DVbPRs2RBSh` | `4a84b680` | `12e9199b` | 11 |
| `soan` | Cổng soạn `FhAdHHM8xEd4qTYg` | `dbd2e74d` | `9662811a` | 15 |
| `quanly` | Cổng quản lý `qRhQarKbq1RW53Bu` | `95484fe1` | `a24d4208` | 33 |
| `dongbo` | Đồng bộ nguồn `gHZTYEmTLHNa2Vze` | `586f3fd8` | `89a28817` | 18 |

Kiểm lại bất cứ lúc nào bằng `scripts/n8n-so-ban.js` (chỉ đọc, cách chạy ở [KINH-NGHIEM.md](KINH-NGHIEM.md)). Worker `opalina-content` đang chạy mã của `main`.

**Workflow CSKH `AdVljr01b4n7vC8U` không thuộc repo này.** Một phiên Claude khác vừa Publish `80426ef1` lúc 18:58 25/12 (106 node, trước `adc01058`): Page tự like, gọi đúng anh hoặc chị, giọng trả lời tự nhiên hơn. Tài liệu: repo `tnfsmith/opalina-fb-cskh`, `STATUS.md` và `docs/TUONG-TAC-PAGE.md`. Hai lượt lỗi ngày 25/12 (13:48, 16:24) đều là Facebook trả lời quá 20 giây ở node `Page: đọc comment mới`, lượt sau chạy lại bình thường.

## 3. Đang mở, chưa bật
### Việc được giao: sửa sản phẩm đang bán từ bot và web
Anh Thái giao ngày 25/12/2026 cho Claude ở tài khoản khác. Chưa bắt đầu. **Đọc [ke-hoach/sua-san-pham-dang-ban.md](ke-hoach/sua-san-pham-dang-ban.md) trước khi làm**: kết quả cần có, chỗ mã đang chặn, đề xuất cách làm, danh sách kiểm, điều phải hỏi anh.

Ba điều dễ sai nhất:
- Soạn bản sửa thì trang đang bán chưa được đổi. Chỉ ghi lên opalina.vn khi anh bấm xác nhận, từng lần một.
- Chỉ gửi tên, mô tả, mô tả ngắn, SEO. Đường dẫn, SKU, giá, tồn kho, phân loại, ảnh, danh mục giữ nguyên.
- Làm trước 5 mẫu do bot đăng. 33 mẫu còn lại bot chưa có dữ liệu, là bước sau.

PR #48 sửa cùng đường soạn lại, nên hỏi anh xử lý PR đó trước.

### PR #48: soạn lại bài website, đá viền không đổi đá chủ
Một phiên Claude khác làm theo lời anh Thái, nhánh `claude/project-thread-fn27dx`, commit `997a5de`. Hai lỗi được sửa trong `wFacts` (`code/web-chuan.js`):
- Gõ "có đá CZ viền quanh" ở Bổ sung thông tin thì cả sản phẩm bị đổi thành đá CZ, đổi luôn tên và SKU.
- Đổi sang "không đá" mà tên vẫn giữ số li của viên đá cũ.

**Hai lỗi này còn trên bản đang chạy** (đã chạy lại mã đang bật để kiểm). Trong lúc chờ: ghi đá chủ cùng dòng với đá viền, ví dụ `ngọc trai biển 8 li, viền đá CZ`, thì bot hiểu đúng.

Đã kiểm: 217/217 test bot trên nhánh đó, build ra đúng tệp trong PR, chỉ bốn node của bot khác bản đang chạy (`Web: chuẩn bị`, `Web: soát lời`, `Web: kiểm bài`, `Web: dựng sản phẩm`). Các cổng không đổi. Chưa chạy trên n8n thử.

Cách bật (cần lời anh Thái hoặc phiên đang giữ PR đó xác nhận):
1. Gộp `main` vào nhánh, build, chạy test. Nên chạy thêm `kb10`, `kb11` trên n8n thử.
2. Đẩy bot từ commit của nhánh, `await soNhap('bot')` phải ra đúng bốn node trên, rồi bật.
3. Gộp PR, ghi mã bản mới vào `STATUS.md`, `CHANGELOG.md`, mục 2 ở trên.
4. Quay lui: Publish lại `03975955` và Revert PR.

### Đồng bộ nguồn: sáu node chưa đẩy
`main` có thêm phần ghi lý do khi 9router hoặc nguồn khác báo lỗi (PR #39), cộng luật kiểm `modelWeb` trong `cai-dat.js`. Không gấp, bản đang chạy vẫn đủ dùng. Muốn đẩy: `workflow-dong-bo.json` với `scripts/n8n-push-dashboard.js`.

## 4. Tiến độ
| Ngày | Đã xong | PR |
|---|---|---|
| 21–22/12 | Bot soạn, duyệt, đăng Facebook; logo và bìa ghép; luật giá số 2; 82 kiểu trang trí; kho mẫu; đăng sản phẩm lên opalina.vn; `/don` chỉ báo cáo; dashboard giai đoạn 1, 2 | #1–#8 |
| 23/12 | Dashboard giai đoạn 3, 4, 5; hiểu số bộ, giá combo; 12 mẫu dải giá; ảnh và clip lưu riêng; đăng lại theo lịch; giọng người tặng; gợi ý lịch theo dịp, thẻ sự kiện; đồng bộ nguồn; bài web gom đủ ảnh, clip; danh mục Lắc Tay | #9–#32 |
| 24/12 | Khung sửa rộng, chọn danh mục; khóa 9router vào credential; mọi tin báo vào kênh Telegram; giãn node; lưu nhiều phần cùng lúc, sửa phân loại, SKU; đồng bộ link sang bài Facebook; lệnh `/`, `/link`; màn Gắn link; xem danh sách hoặc lưới; người viết bài website | #33–#45 |
| 25/12 | Nhận loại trang sức và danh mục từ ghi chú gõ đảo chữ (#46). Sửa tiêu đề bài website, lời bài viết theo tiêu đề (#47) | #46, #47 |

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
| Năm workflow phục vụ dashboard: đọc, ra lệnh, soạn bài, quản lý, đồng bộ nguồn | `n8n/content-dashboard/`, [DASHBOARD.md](DASHBOARD.md) |
| Ba skill Hermes, profile `opalina_cskh` (model bên trong do anh Thái tự quản) | `hermes/skills/`, cài bằng `hermes/install.sh` |
| Dữ liệu bài | Data Table trong n8n, ảnh và clip trong R2 `opalina-media`, [DATA.md](DATA.md) |

Muốn sửa phần nào thì bắt đầu từ đây:
| Việc | Tệp |
|---|---|
| Đọc giá, ưu đãi, combo | `code/uu-dai.js` |
| Bài website: loại, đá, li, tiêu đề, SKU, SEO, khung bài | `code/web-chuan.js` (`wFacts` đọc ghi chú, `wTieuDe` tiêu đề, `wSoatDang` câu sai dáng), `data/web-standard.json` |
| Đề bài gửi AI viết bài web, soát lời, kiểm bài | `code/100-web-chuan-bi.js`, `101c-web-soat-loi.js`, `102-web-kiem-bai.js` |
| Đề bài gửi AI viết bài Facebook | `code/30-soan-chuan-bi.js`, `32-kiem-bai.js`, `34-soat-giong.js` |
| Nút, chữ gõ thẳng trên Telegram | `code/20-tg-doc-nut.js`, `sua-bai.js`, `13-ghep-mo-ta.js` |
| Node, dây nối | `n8n/content-studio/build.mjs`; danh sách node ở [WORKFLOW-NODES.md](WORKFLOW-NODES.md) |
| Màn Bài website, nút, khung bên phải trên web | `dashboard/public/web.js`, `nut.js`, `app.js` |
| Gợi ý link cho clip | `n8n/dong-bo-link/code/clip.js` |

Liên quan nhưng không thuộc repo này: `tnfsmith/telebot-shop` (shop, bot bán hàng, nguồn lịch dịp) và `tnfsmith/opalina-fb-cskh` (bot trả lời bình luận). Không sửa hai chỗ này khi anh chưa nhờ.

## 6. Làm một việc từ đầu tới cuối
1. `git pull`. Đọc `STATUS.md` mục Đang giữ việc, xem PR đang mở, chạy `soBan()`.
2. Thêm dòng vào Đang giữ việc, đẩy lên, để phiên khác biết.
3. Tái hiện lỗi bằng đúng dữ liệu thật (đọc dòng bài trong `content_posts`), viết test hỏng trước rồi sửa.
4. Build, chạy test, chạy kịch bản liên quan trên n8n thử (`scripts/may-thu/`), màn web thì bấm thử bằng trình duyệt.
5. Đẩy bản nháp từ commit đã push, `soNhap()`, bật, `soBan()`, gộp PR.
6. Cập nhật `STATUS.md`, `CHANGELOG.md`, mục 2 ở trên. Anh chốt điều mới thì thêm vào YEU-CAU-QUYET-DINH.
7. Báo anh Thái ngắn: đã chạy gì, anh cần làm gì.

Lệnh build, test, cách đẩy và các bẫy: [KINH-NGHIEM.md](KINH-NGHIEM.md). Kết quả test hiện tại trên `main`: 217 test bot, 83 test dashboard, đều đạt.

**Quyền:** việc anh đã nhờ, kiểm đạt thì tự bật n8n và gộp PR rồi báo. Đăng Facebook, đăng sản phẩm, xóa dữ liệu, đổi `dryRunPost`: mỗi việc phải có lời anh. Đầy đủ ở `AGENTS.md`.

## 7. Chưa thử thật
Đã qua test và n8n thử với dịch vụ giả, chưa ai xác nhận trên thật. Lần dùng đầu nên xem kỹ.
- Bấm **Đăng ngay** bài Facebook từ web (hẹn giờ từ web thì đã đạt).
- Nút **Cập nhật lên opalina.vn** và đổi danh mục với sản phẩm đang bán.
- Sản phẩm website có nhiều size (nhẫn).
- Bài website do model 9router viết (đang để Hermes viết).
- Clip chạy đầu tiên trên trang sản phẩm, xem bằng điện thoại.
- `/link` với clip đăng tay trên Page: chưa biết Facebook có cho sửa không.
- Trên Telegram: 🏷 dải giá, ba giọng người nhận, bảng 🗂 Ảnh, clip, nút 📂 Danh mục.
- Trên web: ô Tiêu đề (tiêu đề của 3248 gõ trên Telegram), nút Gửi sang Telegram, ảnh HEIC từ iPhone, clip gần 99 MB.
- Đổi kênh, giờ đăng, model ở màn Cài đặt rồi soạn bài thật.

## 8. Đang chờ anh Thái
**Cần anh quyết**
- **PR #48:** có gộp và bật bot không (mục 3).
- **Nút xóa ở Dọn dẹp:** xem `/don` hoặc https://content.opalina.vn/#/don-dep, danh sách đúng thì mới làm.
- **Repo public hay private:** đang public, khuyến nghị private (có IP mạng trong nhà, email, mã workflow). Chuyển private thì cách đẩy bằng raw.githubusercontent.com không dùng được nữa, phải chọn tệp bằng ô của script.
- **Workflow báo lỗi n8n** gửi vào kênh Telegram: mới đề xuất. Chưa workflow nào có.
- **Dữ liệu chạy thử:** 9 dòng chat `test` trong `content_posts`, ảnh thử trên R2, workflow lưu trữ `EX3xnNtK1ksEWNZJ`, hai bảng Zalo v7.1 cũ (khuyến nghị xuất bảng "acceptance ledger" rồi xóa, giữ "turn ledger"), khoảng 24 nhánh `claude/*` đã gộp trên GitHub. Chưa có lời cho xóa.

**Anh tự làm**
- **Dán lại danh sách lệnh** vào BotFather: [LENH-BOT.md](LENH-BOT.md), 15 lệnh, thêm `/link`. Chưa rõ anh đã dán chưa.
- **Clip lắc tay xà cừ đen 21/12** (`D2612212307x6v`, clip Facebook `1808301953801662`) vẫn trỏ sang sản phẩm 2859 (dây chuyền đính bướm). Mẫu đúng là 3180: gõ `/link` hoặc vào màn Gắn link.
- **Hai bản nháp Facebook** chờ duyệt: `D2612241220i65V` (3233), `D2612221404c4284` (3180).
- **Mặt dây 1547:** 5 li 335.000đ rẻ hơn 4 li 345.000đ. **Mặt dây 1535:** một phân loại trống (số 2310, giá 0).
- **Mặt Dây Vỏ Ốc 3223** đang ở danh mục Lắc Tay do anh chọn tay, chưa có Ngọc Trai.
- **Model `cx/gpt-6.3-astra`** (viết bài Facebook) bị 9router trả 503 từ 24/12, cùng `cx/gpt-6.2-astra`, `cx/gpt-6.1-sol`. Bot đang dùng Hermes thay. Xem hạn mức trong 9router, hoặc đổi model ở màn Cài đặt.
- **Thu hồi khóa 9router cũ** khi thấy ổn. Sau đó không quay lui về bản trước 24/12 được nếu chưa gắn credential.
- **Model dự phòng của CSKH** `ag/gemini-3.8-flash`: nhóm `ag/*` từng báo thiếu projectId. Nên đổi sang `cskh-chat` hoặc `cx/gpt-6-luna`.
- **Skill Hermes** `opalina-web-product` 1.4.4: chạy lại lệnh ở RUNBOOK §A mục 3 khi tiện. Bot chạy đúng dù chưa cài.

## 9. Việc kỹ thuật nên làm tiếp
1. PR #48, khi có lời.
2. **Sửa sản phẩm đang bán từ bot và web**, đã được giao: [ke-hoach/sua-san-pham-dang-ban.md](ke-hoach/sua-san-pham-dang-ban.md).
3. Workflow báo lỗi chung, báo cáo tuần, gợi ý bài mỗi sáng: `docs/PLAN.md`, giai đoạn 2.
4. Reels, Instagram, Zalo OA: `docs/PLAN.md`, giai đoạn 3.
5. Repo `opalina-fb-cskh`: tệp JSON workflow vẫn là bản 70 node ngày 18/12, n8n đang 106 node. Cần xuất lại.
6. Chạy lại `gen-occasions` mỗi đầu năm (RUNBOOK §E).

## 10. Chuyển sang tài khoản Claude khác
Bot, dashboard và n8n không phụ thuộc tài khoản Claude, vẫn chạy trong lúc chuyển. Khóa và mật khẩu nằm trong n8n, Cloudflare, WordPress và máy Hermes, không phải nhập lại. Trong cùng tài khoản và cùng project thì bỏ qua bước 1 đến 4.

1. Đăng nhập Claude bằng tài khoản mới, nối GitHub `tnfsmith` ở https://claude.ai/connect-github. Nếu được hỏi cài Claude GitHub App thì chọn repo `opalina-n8n-hermes-fb` (thêm `telebot-shop`, `opalina-fb-cskh` nếu có việc liên quan).
2. Tạo một project, thêm repo đó.
3. Cài đặt môi trường của project, phần Network access: thêm `opalina.vn`, `n8n.ainextbrain.com`, `content.opalina.vn`, `calendar.google.com`. Giữ dấu chọn Allow package managers.
4. Đăng nhập sẵn n8n và content.opalina.vn trong trình duyệt mà Claude dùng (trình duyệt trong app Claude, hoặc Edge, Chrome có tiện ích Claude).
5. Dán tin ở [PROMPT-CLAUDE-TIEP-THEO.md](PROMPT-CLAUDE-TIEP-THEO.md).

Không chuyển được: lịch sử chat, bộ nhớ project, ảnh minh họa. Phần cần dùng đã chép vào `docs/`.
