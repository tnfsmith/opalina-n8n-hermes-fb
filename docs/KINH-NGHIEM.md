# Kinh nghiệm khi sửa, thử và đẩy lên n8n

Những chỗ đã vấp trong lúc dựng. Luật chính thức ở AGENTS.md; tệp này ghi cách làm an toàn và bẫy.

## Đẩy bản mới lên n8n đang chạy
Đẩy qua trình duyệt anh Thái đã đăng nhập n8n (tiện ích Claude trên Edge hoặc Chrome). Không có khóa API n8n trong repo.

Hai cách:
- **Cả workflow:** `scripts/n8n-push.js` cho bot, `scripts/n8n-push-dashboard.js` cho các cổng dashboard. Script giữ credential và cài đặt trên n8n.
- **Vá từng node, an toàn hơn khi đổi ít:**
  1. Đọc bản đang chạy, so với mã bản trong `STATUS.md`. Khác thì xem ai đã sửa gì. Anh Thái tự bấm Publish thì n8n chỉ dời vị trí node và bỏ tham số trùng mặc định, vô hại.
  2. Dựng mã mới ngay trong tab n8n từ mã đang chạy cộng các đoạn thay đổi, so SHA-256 từng node với repo.
  3. `PATCH`, đọc lại, so credential và node `Cấu hình`, rồi mới Publish (cần lời anh).
  4. Ghi mã bản mới và mã bản trước vào `STATUS.md`, `CHANGELOG.md`.

Nhiều phiên cùng làm thì báo nhau trước khi bật và làm lần lượt. `workflow*.json` và `WORKFLOW-NODES.md` là tệp sinh ra: gộp `main` xong thì build lại, không gộp tay.

**Sửa tệp nào thì đẩy lại đâu**
| Tệp trong `n8n/content-studio/code` | Đẩy lại |
|---|---|
| `uu-dai.js`, `bai.js`, `kieu.js`, `bia.js`, `dai-gia.js`, `the-su-kien.js` | bot, cổng đọc, cổng quản lý |
| `cai-dat.js` | bot, cổng đọc, cổng quản lý, đồng bộ nguồn |
| `tu-lieu.js`, `tu-lieu-web.js` | bot, cổng đọc |
| `danh-muc.js`, `dm_ten` trong `data/web-standard.json` | bot, cổng đọc, đồng bộ nguồn |
| `inbox.js` | bot, cổng đọc, cổng soạn |
| `xoay.js`, `gio.js`, `don.js`, `97-don-thu-muc.js` | bot, cổng quản lý |
| `phan-loai.js`, `web-chuan.js`, các tệp còn lại | bot |

Tệp trong `data/` (`theme-kit`, `occasions`, `occasions-them`, `lenh-web`, `soan-web`) cũng được chèn vào nhiều workflow. Bảng trên đối chiếu từ các workflow đã build ngày 23/12/2026.

Chắc nhất là build rồi xem `git diff --stat` của các `workflow*.json`: tệp nào đổi thì đẩy workflow đó.

## Chạy thử trong máy trước khi bật
Test đơn vị không bắt được lỗi do chính n8n gây ra (ví dụ bàn phím Telegram bị bỏ trắng), nên thay đổi ở luồng bot phải chạy thử trên n8n trong máy:
- **Bộ có sẵn:** `scripts/may-thu/` có máy giả cho Telegram, Facebook, R2, WordPress, model viết và các kịch bản; làm theo README trong đó. Tối 23/12 đã chạy lại `gia`, `chay`, `thu`, `kb1` từ bản này; `kb2` đến `kb4`, `cong`, `xem`, `chup` chạy trong ngày nhưng chưa chạy lại sau khi đổi đường dẫn.
- Node 24, n8n 2.50.18: `npm i n8n@2.50.18 --ignore-scripts`, rồi vào `node_modules/sqlite3` chạy `npx prebuild-install -r napi`.
- **n8n thật đang là bản 3.6.8** (Docker, Node 26, Postgres; đọc 24/12/2026), máy thử vẫn là 2.50.18 vì npm chưa có bản 3.x. Thử trong máy đạt chưa chắc n8n thật chạy y hệt: bật xong phải thử một nút và xem lại lượt chạy.
- Biến môi trường: `N8N_LISTEN_ADDRESS=127.0.0.1`, `N8N_EXPRESSION_ENGINE=legacy` (isolated-vm không build được trong container). Tránh cổng 5679, n8n tự dùng.
- Credential giả trỏ tới máy giả (Telegram có ô `baseUrl`).
- Bật workflow xong chờ vài giây rồi mới gọi webhook.

Thử giọng văn với model thật mà không đụng dữ liệu: tạo workflow tạm trên n8n thật, gửi đề bài dựng từ mã node của bot, đọc kết quả rồi xóa workflow đó.

Thử sửa giá: so chuỗi sửa ngẫu nhiên với một phép tính độc lập. Danh sách câu cố định từng bỏ sót lỗi "COMBO 1 MÓN".

## Bẫy
**n8n**
- Node Telegram bỏ trắng, không báo lỗi, khi cả bàn phím viết bằng một biểu thức. Vì vậy có tám node `TG: chọn mẫu 1…8`.
- Tắt (Deactivate) một node thì dữ liệu vẫn đi xuyên qua. Muốn dừng tin gợi ý lịch thì tắt `Gợi ý: tính`, không tắt node đọc bảng.
- Bảng so bản cũ và bản mới của workflow có thể in ra khóa còn ghi trong node cũ: luôn che `Bearer …`, `sk-…` trước khi in.
- Trang sửa workflow có 404 node rất nặng, lệnh JavaScript dài trên trang đó hay quá giờ. Đọc và đẩy ở trang danh sách workflow.
- Tệp `workflow.json` 5 MB: đẩy nhánh lên GitHub rồi `fetch` từ raw.githubusercontent.com ngay trong tab n8n (chỉ được khi repo public; repo private thì chọn tệp bằng ô của script).
- n8n vẽ node Switch cao thêm 32 cho mỗi ngả từ ngả thứ ba (đo trên 3.6.8).
- 9router trả 503 cho một model trong khi model khác vẫn đạt: lỗi ở hạn mức hoặc tài khoản của model đó, không phải khóa. Khóa sai thì trả 401.
- Đổi khóa 9router: chỉ dán khóa mới vào credential "9router Opalina (IP LAN)" rồi Save, không phải đẩy lại workflow nào. Bản cũ trong lịch sử n8n (trước khi chuyển sang credential) còn khóa cũ ghi trong node.

**Dữ liệu**
- Không đổi `updated_ms` của bài đã đăng: đó là giờ bài lên Page.
- `data/occasions.json` phải giữ các dịp đã qua, từ 12/2026.
- Ảnh gửi lại dùng chung một tệp R2, nên trùng tệp chưa chắc cùng bộ. Bài biết bộ của mình nhờ `meta_json.bo`.
- Dòng `sync.*`, `thu:*` trong `content_config` là kết quả, không phải cài đặt.
- Google trả chữ Việt dấu tách rời (NFD): chuẩn hóa trước khi so.

**Facebook và n8n (đồng bộ link)**
- Bài ảnh đăng qua `/feed` có mã `<page>_<bài>`, sửa chữ ở `message`. Clip đăng qua `/videos` có mã không gạch dưới, sửa ở `description`. Bài ảnh do app khác hoặc người đăng tay thì API không sửa được.
- Bài đã xóa thì Facebook trả lỗi `(#10) Object does not exist … missing permission`, dễ tưởng là thiếu quyền.
- Nút Execute trên n8n tự chọn một node khởi động, có thể là node lịch. Workflow nào sửa dữ liệu thật thì nên chặn bằng `$execution.mode === 'test'`.
- Node Execute Workflow chỉ gọi được workflow đã Publish.
- n8n cũng không cho Publish một workflow nếu workflow nó gọi chưa Publish. Bật workflow con trước.
- n8n không có thao tác đặt danh sách lệnh `/` cho bot Telegram (`setMyCommands`), phải làm ở BotFather.

**Bìa và dashboard**
- Font chữ thường trên bìa thiếu một số dấu tiếng Việt và bỏ qua không báo. Chữ mới trên bìa thì viết HOA. Chữ số vẽ trên canvas dùng font `COVER.sans`.
- Các tệp trong `dashboard/public` dùng chung một không gian tên: trùng tên hàm ở ngoài cùng là hỏng cả trang (`trang.test.js` kiểm). Tên lớp CSS cũng dùng chung.
- `app.js` nạp sau cùng, nên mã chạy ngay lúc nạp ở tệp khác không dùng được hằng của `app.js` (`NGAY`, `PHUT`, `el`). Hàm `ve` của mỗi màn phải trả **mảng**; trả một phần tử đơn là trang văng về ô đăng nhập khi mở thẳng địa chỉ màn đó.
- Lưới nằm trong khung có chiều cao cố định cần `grid-auto-rows: max-content`, không thì các ô bị bẹp trên điện thoại.
- Test "Tệp sai nội dung… không có gì lên kho" thỉnh thoảng báo `fetch failed` (khoảng 2/25 lượt, có từ trước): trang thử cắt kết nối khi tệp quá nặng. Chạy lại là đạt.

**Cloudflare**
- Bucket `opalina-media` nằm ở tài khoản Cloudflare khác với tài khoản giữ zone opalina.vn. Trình duyệt anh thường đăng nhập tài khoản giữ zone, nên không xem được R2 từ đó.
- Gộp vào `main` là Worker `opalina-content` tự triển khai lại.
