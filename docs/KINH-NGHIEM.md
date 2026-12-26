# Kinh nghiệm khi sửa, thử và đẩy lên n8n

Những chỗ đã vấp trong lúc dựng. Luật chính thức ở AGENTS.md; tệp này ghi cách làm an toàn và bẫy.

## Đẩy bản mới lên n8n đang chạy
Đẩy qua trình duyệt anh Thái đã đăng nhập n8n: trình duyệt trong app Claude trên máy anh, hoặc tiện ích Claude trên Edge, Chrome. Không có khóa API n8n trong repo. Trình duyệt chưa đăng nhập n8n thì nhờ anh đăng nhập, không hỏi mật khẩu.

Cách đã dùng cho mọi lần đẩy từ 24/12 (chạy JavaScript trong tab `https://n8n.ainextbrain.com/home/workflows`, đừng mở trang sửa workflow vì hơn 450 node rất nặng):

1. **Xem trước khi đụng.** Nạp script so bản rồi chạy. Kết quả phải khớp `STATUS.md`; khác thì có người vừa sửa, dừng lại hỏi.
   ```js
   const R = 'https://raw.githubusercontent.com/tnfsmith/opalina-n8n-hermes-fb/<sha đã push>/';
   const lay = async f => (await fetch(R + f)).text();
   (0, eval)(await lay('scripts/n8n-so-ban.js'));
   await soBan();                 // tám workflow, so với nhánh main
   ```
   Đọc kết quả: node `Cấu hình` của bot và đồng bộ link luôn báo khác, vì ID người dùng và kênh báo chỉ ghi trên n8n. Còn lại phải trống.
2. **Đẩy bản nháp** từ commit đã push (repo public nên đọc thẳng được; repo private thì chọn tệp bằng ô của script):
   ```js
   // Bot
   window.__wfText = await lay('n8n/content-studio/workflow.json');
   (0, eval)(await lay('scripts/n8n-push.js')); await csPush('DCM19IahKqTTl0sT'); document.getElementById('csUpload')?.remove();
   // Cổng dashboard: workflow.json (đọc), workflow-lenh.json, workflow-soan.json, workflow-quan-ly.json, workflow-dong-bo.json
   window.__cdText = await lay('n8n/content-dashboard/workflow.json');
   (0, eval)(await lay('scripts/n8n-push-dashboard.js')); await cdPush(); document.getElementById('cdUpload')?.remove();
   // Hai workflow con: đồng bộ link, lấy sản phẩm opalina.vn (n8n/san-pham-web/workflow.json)
   window.__lkText = await lay('n8n/dong-bo-link/workflow.json');
   (0, eval)(await lay('scripts/n8n-push-link.js')); await dblPush(); document.getElementById('dblUpload')?.remove();
   ```
   Ba script chỉ ghi bản nháp, tự giữ credential và các mục phải giữ trong `Cấu hình`. Bản đang chạy không đổi.
3. **So bản nháp:** `await soNhap('bot')`. Chỉ được đổi đúng những node định đổi; `giu` phải toàn "giống"; `doiCredential`, `thieuCredential` phải trống (trừ node mới).
4. **Bật.** Không bật khi đang có lượt chạy dở hoặc sát giờ đăng bài (08:00, 11:30, 18:00, 20:00). Workflow con bật trước workflow gọi nó: đồng bộ link, lấy sản phẩm → bot → các cổng.
   ```js
   const H = { credentials: 'include', headers: { 'browser-id': localStorage['n8n-browserId'], 'content-type': 'application/json' } }, id = 'DCM19IahKqTTl0sT';
   const w = (await (await fetch('/rest/workflows/' + id, H)).json()).data;
   await (await fetch('/rest/workflows/' + id + '/activate', { ...H, method: 'POST', body: JSON.stringify({ versionId: w.versionId, name: 'Tên ngắn của lần đổi' }) })).json();
   ```
   Quay lui cũng là lệnh này với `versionId` đầy đủ của bản cũ, lấy ở `/rest/workflow-history/workflow/<id>?take=10&skip=0`.
5. **Kiểm sau khi bật:** `await soBan()` lại, xem vài lượt chạy mới nhất không lỗi, gộp PR, chờ Worker triển khai xong, rồi ghi mã bản mới và mã bản trước vào `STATUS.md`, `CHANGELOG.md`.

Đổi ít thì có thể vá từng node: dựng mã mới từ mã đang chạy cộng đoạn thay đổi, so SHA-256 từng node với repo, `PATCH`, rồi làm tiếp từ bước 3. Anh Thái tự bấm Publish trên giao diện thì n8n chỉ dời vị trí node và bỏ tham số trùng mặc định, vô hại.

Nhiều phiên Claude hay cùng làm một lúc (tối 25/12 có ba phiên). Trước khi đẩy: xem PR đang mở, mục Đang giữ việc trong `STATUS.md`, chạy `soBan()`. Đẩy lần lượt, không đẩy đè. `workflow*.json` và `WORKFLOW-NODES.md` là tệp sinh ra: gộp `main` xong thì build lại, không gộp tay.

**Sửa tệp nào thì đẩy lại đâu** (dò từ các workflow đã build ngày 25/12/2026)
| Tệp trong `n8n/content-studio/code` | Đẩy lại |
|---|---|
| `uu-dai.js` | bot, cổng đọc, cổng quản lý; đoạn giữa hai dấu `ten-mon` (`chuanMon`, `SUA_TEN`) thêm đồng bộ link |
| `bai.js`, `kieu.js`, `bia.js`, `dai-gia.js`, `the-su-kien.js` | bot, cổng đọc, cổng quản lý |
| `gia-web.js` | bot, lấy sản phẩm |
| `cai-dat.js` | bot, cổng đọc, cổng quản lý, đồng bộ nguồn |
| `danh-muc.js`, `dm_ten` trong `data/web-standard.json` | bot, cổng đọc, đồng bộ nguồn |
| `tu-lieu.js`, `tu-lieu-web.js` | bot, cổng đọc |
| `inbox.js` | bot, cổng đọc, cổng soạn |
| `xoay.js`, `chien-dich.js`, `gio.js`, `don.js`, `97-don-thu-muc.js` | bot, cổng quản lý |
| `ban-sua.js` | bot, cổng đọc |
| `da-viet.js`, `chuyen-dip.js`, `data/canh-dip.json` | bot |
| `style-dip.js` | bot |
| `ve-bia.js`, `hoa-tiet.js`, `cover-kit.json`, `cover-font.json`, `tieu-de-style.json` | bot; chạy thêm `gen-style-anh.mjs`, `gen-ve-web.mjs` rồi gộp PR để web và ảnh mẫu theo kịp |
| `sp-web.js` | bot, đồng bộ link |
| `cheo.js` | bot, cổng đọc, lấy sản phẩm |
| `web-chuan.js`, `phan-loai.js`, `sua-bai.js`, các tệp còn lại, phần khác của `data/web-standard.json` | bot |
| `n8n/dong-bo-link/code/link.js`, `clip.js` | đồng bộ link, lấy sản phẩm |
| `n8n/dong-bo-link/code/*` còn lại | đồng bộ link |
| `n8n/san-pham-web/code/*` | lấy sản phẩm. Đổi cách trả lời `dsweb` hay thêm đầu vào thì đẩy cả cổng quản lý |
| `n8n/content-dashboard/code/*` | cổng cùng tên |
| `dashboard/*` | không đẩy n8n; gộp PR là Worker tự triển khai |

Tệp khác trong `data/` (`theme-kit`, `occasions`, `occasions-them`, `lenh-web`, `soan-web`) cũng được chèn vào nhiều workflow. Chắc nhất là build rồi xem `git diff --stat` của các `workflow*.json`: tệp nào đổi thì đẩy workflow đó.

## Chạy thử trong máy trước khi bật
Test đơn vị không bắt được lỗi do chính n8n gây ra (ví dụ bàn phím Telegram bị bỏ trắng), nên thay đổi ở luồng bot phải chạy thử trên n8n trong máy:
- **Bộ có sẵn:** `scripts/may-thu/` có máy giả cho Telegram, Facebook, R2, WordPress, model viết và các kịch bản; làm theo README trong đó. Ngày 25/12 đã chạy `kb1`, `kb5` đến `kb7`, `kb9` đến `kb12`, `kb-tieu-de`, `kb-web`, `kb-ban-sua`; `kb2` đến `kb4`, `cong`, `xem`, `chup` chưa chạy lại từ 23/12.
- Node 24, n8n 2.50.18: `npm i n8n@2.50.18 --ignore-scripts`, rồi vào `node_modules/sqlite3` chạy `npx prebuild-install -r napi`.
- **n8n thật đang là bản 3.6.8** (Docker, Node 26, Postgres; đọc 24/12/2026), máy thử vẫn là 2.50.18 vì npm chưa có bản 3.x. Thử trong máy đạt chưa chắc n8n thật chạy y hệt: bật xong phải thử một nút và xem lại lượt chạy.
- Biến môi trường: `N8N_LISTEN_ADDRESS=127.0.0.1`, `N8N_EXPRESSION_ENGINE=legacy` (isolated-vm không build được trong container). Tránh cổng 5679, n8n tự dùng.
- Credential giả trỏ tới máy giả (Telegram có ô `baseUrl`).
- Bật workflow xong chờ vài giây rồi mới gọi webhook.
- `kb14` chạy cả chuỗi chuyển chiến dịch: cổng quản lý thật gọi bot, bot tự gọi mình viết từng bài, bật lịch, tới giờ đăng, 8h05 tự viết. `/webhook/tick` là lịch 5 phút, `/webhook/nhac` là 8h05. Kịch bản lấy dịp theo ngày thật, chạy được khi Giáng sinh vừa hết (tới 09/01/2027).
- Bài kiểm tra có dịp lễ phải dùng đồng hồ giả. Sáng 26/12 sáu bài hỏng trên `main` chỉ vì Giáng sinh đã qua.

Thử giọng văn với model thật mà không đụng dữ liệu: tạo workflow tạm trên n8n thật, gửi đề bài dựng từ mã node của bot, đọc kết quả rồi xóa workflow đó.

Thử sửa giá: so chuỗi sửa ngẫu nhiên với một phép tính độc lập. Danh sách câu cố định từng bỏ sót lỗi "COMBO 1 MÓN".

## Bẫy
**n8n**
- Node Telegram bỏ trắng, không báo lỗi, khi cả bàn phím viết bằng một biểu thức. Vì vậy có tám node `TG: chọn mẫu 1…8`.
- Tắt (Deactivate) một node thì dữ liệu vẫn đi xuyên qua. Muốn dừng tin gợi ý lịch thì tắt `Gợi ý: tính`, không tắt node đọc bảng.
- Bảng so bản cũ và bản mới của workflow có thể in ra khóa còn ghi trong node cũ: luôn che `Bearer …`, `sk-…` trước khi in.
- Workflow con trả cho bên gọi dữ liệu của **node chạy sau cùng**, kể cả khi node đó ra 0 dòng. Thêm nhánh chạy song song là bên gọi có thể nhận về trống mà không báo lỗi (`/link` hỏng kiểu này lúc thử 25/12, test đơn vị không thấy). Việc mới phải tách bằng một node If ngay sau chỗ rẽ.
- Trang sửa workflow có hơn 450 node rất nặng, lệnh JavaScript dài trên trang đó hay quá giờ. Đọc và đẩy ở trang danh sách workflow.
- Tệp `workflow.json` 5 MB: đẩy nhánh lên GitHub rồi `fetch` từ raw.githubusercontent.com ngay trong tab n8n (chỉ được khi repo public; repo private thì chọn tệp bằng ô của script).
- Màn nào phải hỏi Facebook hay opalina.vn thì đừng hỏi lại từ đầu mỗi lần mở trang. Lưu thứ đã đọc vào bảng, lần sau chỉ hỏi phần mới, còn trạng thái thì luôn tính lại (mẫu: `n8n/san-pham-web/code/quet.js`). Page trả 500 bài mất 8 giây, website mất 3 đến 4 giây mỗi lượt hỏi dù nhỏ; tính lại chỉ mất 0,7 giây. Trang đứng lâu chưa chắc là treo: xem giờ từng node trong lượt chạy trước khi sửa.
- Biểu thức lật trang (Pagination) của node HTTP không gọi được `$('tên node')` trên n8n 3.6.8: ra rỗng, dừng ở trang đầu, không báo lỗi. Máy thử 2.50.18 lại chạy đúng. Trong đó chỉ dùng `$response`, `$request`, `$pageCount`. Chỉ thấy khi bấm chạy thử bản nháp trên n8n thật và đếm số dòng từng node, nên bước đó không được bỏ.
- `POST /rest/workflows/<id>/run` chạy bản nháp **đã lưu**, bỏ qua `workflowData` gửi kèm.
- n8n vẽ node Switch cao thêm 32 cho mỗi ngả từ ngả thứ ba (đo trên 3.6.8).
- 9router trả 503 cho một model trong khi model khác vẫn đạt: lỗi ở hạn mức hoặc tài khoản của model đó, không phải khóa. Khóa sai thì trả 401.
- Đổi khóa 9router: chỉ dán khóa mới vào credential "9router Opalina (IP LAN)" rồi Save, không phải đẩy lại workflow nào. Bản cũ trong lịch sử n8n (trước khi chuyển sang credential) còn khóa cũ ghi trong node.

**Dữ liệu**
- Không đổi `updated_ms` của bài đã đăng: đó là giờ bài lên Page.
- `data/occasions.json` phải giữ các dịp đã qua, từ 12/2026.
- Ảnh gửi lại dùng chung một tệp R2, nên trùng tệp chưa chắc cùng bộ. Bài biết bộ của mình nhờ `meta_json.bo`.
- Trước khi bật phần soạn bài web, chạy thử mã mới với đúng ghi chú của 5 sản phẩm đang bán (đọc bảng, chạy mã node trong tab n8n, không ghi). Mẫu đăng sớm như 3180 không có `product_json.hieu` nên tên dáng do AI đặt từng bị rơi khi soạn lại; dữ liệu giả không lộ ra.
- Tiêu đề do anh đặt nằm ở dòng `tiêu đề: …` trong `notes` của bài web. Sửa ghi chú thì dựng lại cả mảng dòng, đừng cắt chèn: từng làm rơi dòng này.
- Dòng `sync.*`, `thu:*` trong `content_config` là kết quả, không phải cài đặt.
- Google trả chữ Việt dấu tách rời (NFD): chuẩn hóa trước khi so.

**Facebook và n8n (đồng bộ link)**
- Bài ảnh đăng qua `/feed` có mã `<page>_<bài>`, sửa chữ ở `message`. Clip đăng qua `/videos` có mã không gạch dưới, sửa ở `description`. Bài ảnh do app khác hoặc người đăng tay thì API không sửa được.
- Bài đã xóa thì Facebook trả lỗi `(#10) Object does not exist … missing permission`, dễ tưởng là thiếu quyền.
- Nút Execute trên n8n tự chọn một node khởi động, có thể là node lịch. Workflow nào sửa dữ liệu thật thì nên chặn bằng `$execution.mode === 'test'`.
- Node Execute Workflow chỉ gọi được workflow đã Publish.
- n8n cũng không cho Publish một workflow nếu workflow nó gọi chưa Publish. Bật workflow con trước.
- Cài đặt chung của workflow (múi giờ, thứ tự chạy) không được lưu theo bản (lịch sử n8n chỉ giữ `engineType`), nên coi như đẩy là đổi ngay dù chưa Publish. So trước khi đẩy.
- Node cần chạy sau node nào thì phải nối dây từ node đó. `Nhớ: bài đang mở?` từng chạy trước `Tiêu đề: hỏi` nên nhớ thiếu.
- n8n không có thao tác đặt danh sách lệnh `/` cho bot Telegram (`setMyCommands`), phải làm ở BotFather.

**Bìa và dashboard**
- Font chữ thường trên bìa thiếu một số dấu tiếng Việt và bỏ qua không báo. Chữ mới trên bìa thì viết HOA. Chữ số vẽ trên canvas dùng font `COVER.sans`.
- Các tệp trong `dashboard/public` dùng chung một không gian tên: trùng tên hàm ở ngoài cùng là hỏng cả trang (`trang.test.js` kiểm). Tên lớp CSS cũng dùng chung.
- `app.js` nạp sau cùng, nên mã chạy ngay lúc nạp ở tệp khác không dùng được hằng của `app.js` (`NGAY`, `PHUT`, `el`). Hàm `ve` của mỗi màn phải trả **mảng**; trả một phần tử đơn là trang văng về ô đăng nhập khi mở thẳng địa chỉ màn đó.
- Lưới nằm trong khung có chiều cao cố định cần `grid-auto-rows: max-content`, không thì các ô bị bẹp trên điện thoại.

**Cloudflare**
- Bucket `opalina-media` nằm ở tài khoản Cloudflare khác với tài khoản giữ zone opalina.vn. Trình duyệt anh thường đăng nhập tài khoản giữ zone, nên không xem được R2 từ đó.
- Gộp vào `main` là Worker `opalina-content` tự triển khai lại (check "Workers Builds: opalina-content" trên commit gộp). Check báo xong rồi trang vẫn có thể trả tệp cũ thêm khoảng một phút.
- content.opalina.vn đăng nhập hai lớp (Google rồi tên, mật khẩu riêng). Trình duyệt chưa đăng nhập thì nhờ anh, không hỏi mật khẩu.

**GitHub từ phiên Claude**
- `gh pr create` không chạy được (chặn GraphQL). Mở PR: `gh api repos/tnfsmith/opalina-n8n-hermes-fb/pulls -f title=… -f head=… -f base=main -F body=@tệp`. Gộp: `gh api -X PUT …/pulls/<số>/merge -f merge_method=merge -f sha=<sha đầu nhánh>`.
- Bản clone có thể chỉ kéo `main`; xem nhánh khác bằng `git ls-remote --heads origin`, lấy PR bằng `git fetch origin pull/<số>/head`.
- **Ảnh giả không thay được ảnh thật.** n8n thử đạt hết mà lên trang thật vẫn ra hai logo, vì ảnh giả không có logo in sẵn. Việc nào dùng ảnh từ opalina.vn thì tải vài ảnh thật về, đặt tạm vào `mau/g1.jpg` của máy thử. Năm mẫu nhẫn 1520 đến 1524 và 2859 có ảnh in sẵn logo, bảng size, thông số.
- **Trang content.opalina.vn mở từ trước** vẫn chạy mã cũ sau khi triển khai. Nhờ anh bấm F5 rồi mới xem tính năng mới.
- **`soBan('main')` ngay sau khi gộp PR** có thể so với bản `main` cũ vì GitHub giữ bộ nhớ đệm khoảng 5 phút. Dùng mã commit thay cho `main`.
