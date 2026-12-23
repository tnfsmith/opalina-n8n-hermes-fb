> **Bản lưu của plan anh Thái duyệt lúc 20:31 ngày 22/12/2026** (chọn thêm mật khẩu riêng), chép từ tài liệu riêng trong tài khoản Claude cũ. Cả năm giai đoạn đã chạy, màn Dọn dẹp chỉ báo cáo. Đây là bản kế hoạch ban đầu; cách chạy thật xem [DASHBOARD.md](../DASHBOARD.md).

# Plan dashboard content.opalina.vn

Dec 22, 2026

Dashboard là bảng điều khiển thứ hai cho cùng một hệ thống đang chạy: bot Telegram giữ nguyên, n8n vẫn làm mọi việc soạn và đăng, trang web chỉ xem và ra lệnh. Anh đã duyệt ngày 22/12/2026, chọn thêm mật khẩu riêng. Giai đoạn 1 đã chạy từ tối 22/12/2026, giai đoạn 2 đã bật lúc 22:30 cùng ngày, giai đoạn 3 đã bật lúc 08:33, giai đoạn 4 lúc 10:08 và giai đoạn 5 lúc 10:40 ngày 23/12/2026. Màn Dọn dẹp mới chỉ báo cáo, chưa có nút xóa.

## Khuyến nghị và 3 điều đã chốt

Nên làm theo 5 giai đoạn, mỗi giai đoạn dùng được ngay. Giai đoạn 1 chỉ xem, không đụng workflow đang chạy, nên bắt đầu được mà bot không bị ảnh hưởng.

| Điều cần chốt | Khuyến nghị | Cách khác |
| --- | --- | --- |
| Đăng nhập | Google qua Cloudflare Access, trang web tự kiểm lại chữ ký đăng nhập ở từng lệnh. Không thêm mật khẩu thứ hai | Thêm tên đăng nhập và mật khẩu riêng sau Access, đúng như telebot-shop. Anh đã chọn cách này |
| Tin báo khi bấm trên web | Telegram chỉ nhận tin đăng xong, đăng lỗi. Các bước sửa chỉ hiện trên web | Mọi thao tác trên web đều gửi cả sang Telegram |
| Bắt đầu | Duyệt giai đoạn 1 trước, xem thật rồi mới mở quyền bấm nút | Duyệt cả 5 giai đoạn một lần |

## Các màn hình

Giao diện dùng lại màu, chữ, thanh bên và chế độ sáng tối của trang quản trị telebot-shop. Mọi nút của bot đều có chỗ trên web, kèm lệnh tương ứng để đối chiếu.

*Image: Màn hình Bài viết trên máy tính, hình minh họa với số liệu mẫu*

| Màn hình | Làm được gì | Tương ứng trên bot |
| --- | --- | --- |
| Tổng quan | Việc chờ anh: nháp chờ duyệt, bài sắp đăng, bài lỗi, dịp lễ sắp tới, tình trạng n8n | Tin nhắc 8h05, tin báo lỗi |
| Soạn bài mới | Kéo thả ảnh và clip, ghi mô tả, giá, dịp; chọn bài ảnh, bài video hoặc tách hai bài | Gửi album, `/mota`, `/dip`, `/bo`, Soạn bài |
| Bài viết | Xem đúng bài và bìa sẽ đăng; sửa lời, viết lại theo giọng, đổi giá, đổi bìa, đổi trang trí, quay về bản trước, đăng, hủy | Mọi nút dưới bản nháp, `/sua`, `/xem`, gõ thẳng `3tr 30%` |
| Lịch đăng | Xem theo tuần và tháng, hẹn giờ, đổi giờ, gỡ lịch | 11:30, 20:00, Chọn giờ, `/lich` |
| Kho mẫu | Tìm, lọc theo mẫu và dịp, dùng lại, lưu kho, bỏ khỏi kho | `/kho`, Dùng lại, Lưu vào kho |
| Bài website | Điền thông tin còn thiếu, đọc trọn bài, xem SEO, phân loại, lỗi; lưu nháp WordPress hoặc đăng lên opalina.vn | `/web` và các nút Bài website |
| Dịp lễ | 20 dịp với 82 kiểu trang trí, lịch các dịp sắp tới, soạn bài theo dịp | `/dip`, nút Trang trí |
| Dọn dẹp | Xem thứ bot coi là rác và lý do, duyệt rồi mới xóa | Theo bản phác thảo dọn rác |
| Cài đặt | Kênh mua hàng, giờ đăng, mức in số tiền, model viết | Node Cấu hình trên n8n |
| Hướng dẫn | Cách dùng từng màn hình, xử lý khi lỗi | `/help` |

Web có thêm hai điểm mà Telegram không làm được: clip tới 100 MB thay vì 20 MB, và sửa trực tiếp từng câu trong bài.

## Hệ thống chạy thế nào

*Diagram: Web và Telegram cùng ra lệnh cho một n8n, dùng chung một kho (Sơ đồ hệ thống · phần tô màu là phần mới)*

Trình duyệt của anh · content.opalina.vn\
Cloudflare Access · chỉ email được phép đi qua\
Worker (phần mới) · giao diện, kiểm quyền\
Bot Telegram · giữ nguyên như hiện tại\
n8n · soạn và đăng\
Một kho chung · bảng dữ liệu n8n: bài, lịch · R2: ảnh và clip\
Nơi đăng · Facebook Opalina PEARL · opalina.vn (WooCommerce)\
lệnh\
tải ảnh lên, xem ảnh

Worker không giữ bản sao dữ liệu bài viết. Sửa ở đâu thì bên kia thấy ngay khi mở lại, và không có hai kho để lệch nhau.

- **Đọc:** Worker hỏi một workflow n8n mới, chỉ có quyền đọc.
- **Ra lệnh:** Worker gửi đúng loại lệnh mà nút Telegram đang gửi. n8n chạy cùng các bước, cùng luật giá, cùng bước kiểm bài.
- **Chờ kết quả:** soạn bài và vẽ bìa mất vài chục giây tới vài phút, nên web nhận lệnh ngay, hiện trạng thái đang làm rồi tự cập nhật.
- **Khi n8n tắt:** web báo mất kết nối và khóa các nút. Bot Telegram lúc đó cũng dừng, như hiện nay.

## Chạy song song với bot Telegram

Bot đang có hai người được dùng, và mỗi người chỉ thấy bài của mình. Web hiện bài của cả hai, có bộ lọc theo người. Bài tạo từ web thuộc về tài khoản Telegram ứng với email đang đăng nhập.

Bốn tình huống dễ va nhau và cách xử lý:

| Tình huống | Cách xử lý |
| --- | --- |
| Bấm đăng cùng lúc ở web và Telegram | n8n khóa bài trước khi gọi Facebook. Lệnh tới sau nhận tin “bài đang đăng” và không đăng thêm |
| Web đang mở bản cũ, Telegram vừa sửa | Mỗi lệnh kèm mốc sửa của bản đang xem. Lệch mốc thì web tải bản mới, không ghi đè |
| Bấm hai lần hoặc mạng chập chờn | Mỗi lần bấm có một mã riêng. n8n thấy mã đã nhận thì trả kết quả cũ |
| Web mở bài A trong khi Telegram đang sửa bài B | Lệnh từ web không đổi “bài đang mở” của bot. Chữ gõ `3tr 30%` trên Telegram vẫn vào đúng bài B |

Nút đăng Facebook và đăng website trên web luôn hỏi lại một lần, kèm bìa và nội dung sẽ đăng.

## Bảo mật

Cloudflare Access đứng trước toàn bộ content.opalina.vn, không có đường công khai nào. telebot-shop chỉ đặt Access trước trang quản trị vì bot, SePay và website phải gọi vào; dashboard này không có máy nào cần gọi vào.

1. **Access:** đăng nhập Google, chỉ email anh chọn, phiên 24 giờ như telebot-shop. Danh sách email nằm trên Cloudflare, không ghi vào GitHub.
2. **Worker kiểm lại:** mỗi yêu cầu phải có chữ ký đăng nhập hợp lệ của Access, đúng ứng dụng, còn hạn. Hiện telebot-shop chưa có bước này trong mã. Qua bước này vẫn cần tên và mật khẩu riêng.
3. **Đóng lối vòng:** tắt địa chỉ workers.dev và địa chỉ xem trước.
4. **Khóa giữa Worker và n8n:** một khóa riêng, chỉ mở được hai cổng của dashboard.
5. **Khóa R2:** chỉ mở đúng bucket `opalina-media`.
6. **Không đưa lên Worker:** token Facebook, mật khẩu WordPress, token Telegram, khóa 9router, khóa quản trị n8n. Các khóa này ở nguyên trong n8n.
7. **Nhật ký:** ghi email, lệnh, bài và giờ cho mọi lần bấm.

Không cần thêm quy tắc tường lửa. Theo tài liệu telebot-shop, zone opalina.vn đã dùng 3 trong 5 quy tắc của gói miễn phí, nên giữ 2 chỗ còn lại.

## Dọn dẹp

Màn hình Dọn dẹp dùng đúng quy tắc trong [bản phác thảo dọn rác](don-rac.md), anh đã duyệt ngày 22/12/2026. Bản đầu chỉ báo cáo, chưa có nút xóa. n8n là nơi duy nhất tính rác và xóa; web và Telegram chỉ hiện danh sách và nhận lệnh duyệt.

- **Rác** là file không còn bài nào dùng, đếm trên mọi bài, vì bản dùng lại và bản lưu kho dùng chung ảnh.
- **Giữ lâu dài:** bài đã đăng, đang hẹn, đang soạn, bản lưu kho, bài lỗi, bài website, kèm ảnh gốc và bìa đang chọn.
- **Hết hạn mới đề xuất dọn:** bài đã hủy, bìa không chọn, ảnh gửi mà chưa dùng sau 30 ngày; chữ đã dùng sau 60 ngày; dữ liệu thử và file mồ côi sau 7 ngày.
- **Thùng rác 30 ngày:** duyệt xong file vẫn còn nguyên, bấm một lần là lấy lại. Hết 30 ngày bot đếm lại rồi mới xóa.
- **Không tạo trùng:** web tính mã nội dung của file trước khi tải lên, trùng với file đã tải từ web hoặc clip đã có thì dùng lại. Ảnh gửi qua Telegram bị nén nên không so được với ảnh gốc tải từ web.

Trên web, mỗi mục hiện ảnh nhỏ, lý do và ngày hết hạn, nên dễ xem hơn danh sách chữ trên Telegram. Nếu anh sửa bản phác thảo, mục này đổi theo.

## Các giai đoạn

Mỗi giai đoạn chỉ bắt đầu khi giai đoạn trước đạt. Mỗi lần đổi workflow đang chạy vẫn cần anh cho phép Publish, như hiện nay.

| Giai đoạn | Có gì | Đạt khi | Nếu hỏng |
| --- | --- | --- | --- |
| 1. Chỉ xem | Trang web, Access, Tổng quan, Bài viết, Lịch đăng, Kho mẫu, Bài website, Dịp lễ | Email lạ không vào được; số bài và bìa trên web khớp với `/kho`, `/lich` | Gỡ trang web. Bot không bị đụng tới |
| 2. Điều khiển bài | Mọi nút sửa bài, đổi giá, đổi bìa, hẹn giờ, đăng Facebook | Cùng một lệnh từ web và Telegram ra cùng kết quả; bấm đăng hai lần chỉ có một bài | Quay về bản workflow trước trên n8n |
| 3. Soạn bài mới | Tải ảnh và clip lên từ web, chia bài ảnh và video | Bộ ảnh tải từ web soạn được trên Telegram và ngược lại | Tắt nút Soạn bài mới, phần khác vẫn chạy |
| 4. Bài website | Soạn, xem trọn bài, lưu nháp, đăng opalina.vn | Một sản phẩm thử nằm ở nháp WordPress đủ ảnh, phân loại, SEO; bấm lại không tạo trùng | Tắt nút đăng web trên dashboard, dùng bot |
| 5. Cài đặt và Dọn dẹp | Sửa kênh, giờ đăng, model; duyệt danh sách rác | Đổi kênh trên web thì bài soạn sau dùng đúng; không xóa gì khi chưa duyệt | Bot tự dùng lại cấu hình trong node |

Từ giai đoạn 2, mỗi bản mới chạy thử với chế độ không đăng thật trước, rồi mới xin anh Publish.

## Việc cần anh

Trước giai đoạn 1 cần năm việc. Việc nào cần đăng nhập thì em làm trên trình duyệt của anh khi anh cho phép, riêng khóa thì anh tự tạo và dán, không gửi vào chat.

- [ ] Chọn các email Google được vào dashboard, và email nào ứng với người dùng Telegram nào
- [ ] Tạo ứng dụng Access cho content.opalina.vn, **trước khi** gắn tên miền vào Worker
- [ ] Nối Worker mới với repo opalina-n8n-hermes-fb trên Cloudflare, tài khoản đang giữ opalina.vn
- [ ] Tạo khóa R2 loại Object Read only (giai đoạn 3 mới cần quyền ghi), giới hạn ở bucket `opalina-media`
- [ ] Tạo khóa nối Worker với n8n và dán vào hai nơi: n8n, Worker

## Chi phí và rủi ro

Dự kiến không phát sinh phí Cloudflare: Access miễn phí tới 50 người, tệp giao diện không tính lượt, và gói Workers miễn phí có 100.000 lượt mỗi ngày. Tài liệu telebot-shop ghi cả tài khoản dùng khoảng 9.900 lượt trong ngày 10/12.

| Rủi ro | Cách giảm |
| --- | --- |
| n8n đặt tại chỗ anh: mất điện hoặc mất mạng thì web và bot cùng dừng | Web hiện rõ tình trạng. Bài hẹn giờ chỉ đăng khi n8n chạy lại, như hiện nay |
| Địa chỉ n8n mở ra Internet | Hai cổng mới chỉ nhận đúng khóa, từ chối lệnh lạ; cổng đọc không ghi được gì |
| Kho ảnh nằm ở tài khoản Cloudflare khác với opalina.vn | Worker dùng khóa R2 riêng, không cần dời kho |
| Clip trên 100 MB | Chưa hỗ trợ trong plan này; nén clip trước khi tải |
| Sửa workflow làm lệch bot | Chạy lại bộ 55 bài kiểm tra hiện có, thêm bài kiểm tra so web với Telegram |

Plan này chưa gồm Reels, Instagram, Zalo OA và báo cáo tương tác. Các phần đó để sau khi năm giai đoạn chạy ổn.

## Phụ lục kỹ thuật

Phần này dành cho agent sẽ làm.

### Worker

- Mã đặt ở `dashboard/` trong repo opalina-n8n-hermes-fb, Worker tên `opalina-content`, `workers_dev: false`, `preview_urls: false`, Custom Domain content.opalina.vn. Không sửa telebot-shop; chép bộ màu, CSS và các hàm giao diện từ `src/manager-ui.js`.
- Đường: `/` và tệp giao diện; `GET /api/bai`, `/api/bai/<id>`, `/api/lenh/<id>`, `/api/trang-thai`; `POST /api/lenh`; `POST /api/tep`; `GET /api/anh/<key>` chỉ cho key bắt đầu bằng `inbox/` hoặc `edited/`.
- Kiểm JWT từ header `Cf-Access-Jwt-Assertion`: chữ ký, `iss`, `aud`, `exp`, `nbf`. Lệnh ghi cần thêm header riêng và cùng nguồn (`Sec-Fetch-Site: same-origin`). CSP chỉ cho `self`.
- R2 qua S3 API (thư viện aws4fetch), vì binding không với tới bucket ở tài khoản khác. File đi thẳng từ Worker sang R2, không qua n8n.
- D1 chỉ giữ tài khoản và phiên đăng nhập, không giữ nội dung bài. Cài đặt, nhật ký và trạng thái lệnh nằm trong Data Table của n8n.

Ngày 22/12/2026 chưa có trang nào trả lời ở content.opalina.vn. Trước khi gắn tên miền vẫn cần xem bản ghi DNS trên Cloudflare: Cloudflare không cho tạo Custom Domain trên tên đã có bản ghi CNAME.

### n8n

- Workflow mới “Opalina: Content Dashboard (đọc)”: Webhook + Header Auth, chỉ có thao tác đọc bảng, trả danh sách rút gọn, không lưu lượt chạy thành công.
- Workflow chính thêm một Webhook + Header Auth, trả lời ngay, rồi đi vào `Cấu hình` với `nguon: 'web'`. Thân lệnh: `{ma_lenh, act, draft_id, arg, brief, rev, email}`; `act` giữ đúng mã nút đang có (`p`, `f`, `s`, `u`, `x`, `o`, `l`, `e`, `g`, `tt`, `r`, `km`, `z`, `kn`, `kl`, `kx`, `w`, `wp`, `wd`, `wx`…).
- Node `TG: đọc nút` hiện nhận quyền theo Telegram ID, cần nhánh riêng cho `nguon: 'web'`. `chat_id` lấy từ chính dòng bài, vì mọi truy vấn đang lọc theo `chat_id`.
- `Nhớ: bài đang mở?` phải bỏ qua khi `nguon` là web, nếu không chữ gõ trên Telegram sẽ vào nhầm bài.
- 23 node gửi tin Telegram cần rẽ nhánh: từ web thì ghi kết quả vào bảng `content_lenh`, trừ tin đăng xong và đăng lỗi. Chèn tự động trong `build.mjs`.
- Bảng mới `content_lenh` (ma\_lenh, email, act, draft\_id, trang\_thai, ket\_qua, created\_ms, updated\_ms), giữ 30 ngày. `ma_lenh` chống bấm trùng.
- Bảng mới `content_config` (khoa, gia\_tri) cho `kenh`, `linkTrongBai`, `postSlots`, `nguongGhiTien`, `modelViet`, `occasionLeadDays`. Thiếu dòng thì dùng giá trị trong node. `allowedUserIds` và `dryRunPost` chỉ đổi trên n8n.
- Tư liệu tải từ web ghi vào `content_inbox` với `media_group` riêng. Phần sau dấu `:` của `msg_id` phải là số, vì `selectInbox` sắp xếp theo số đó.
- Sửa lời trực tiếp là lệnh mới: ghi vào `than` trong `meta_json`, giữ bản trước trong `ls`, dựng lại bằng `dungBai`, qua cùng bước kiểm bài.

### Nguồn

Mở ngày 22/12/2026:

- Cloudflare: [kiểm chữ ký Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/), [giới hạn Workers](https://developers.cloudflare.com/workers/platform/limits/), [tệp tĩnh](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/index.md), [khóa R2](https://developers.cloudflare.com/r2/api/tokens/), [aws4fetch](https://developers.cloudflare.com/r2/examples/aws/aws4fetch/), [gói Zero Trust](https://www.cloudflare.com/plans/sase-zero-trust.md)
- n8n: [node Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook)
- Repo: `docs/BAO-MAT.md`, `ops/cloudflare/edge.json`, `src/auth.js` của telebot-shop; `docs/DATA.md`, `docs/RUNBOOK.md`, `build.mjs` của opalina-n8n-hermes-fb
