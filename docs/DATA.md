# Dữ liệu, lưu trữ, credential

## Data Table (n8n, project Personal `Bhz8ZQLKTvHMuLek`)
| Bảng | id | Dùng bởi | Cột |
|---|---|---|---|
| `content_inbox` | `3aln5lmWCPnI10E3` | Content Studio | chat_id, msg_id (khóa, dạng `chat:message_id`), kind (photo/video/text/link/theme/focus), r2_key, mime, bytes, text, media_group, used_by (xem vòng đời bên dưới), created_ms, **ma_file** (MD5 của file đã nằm trên R2, để không lưu trùng). Bộ tải từ web: msg_id `chat:<mốc giờ ms><2 số>`, media_group `web:<mã lần bấm>` cho cả ảnh lẫn chữ, r2_key `inbox/YYYY/MM/w<md5>.<đuôi>`. Bộ lấy từ sản phẩm opalina.vn: media_group `web:sp<số sản phẩm>-<lần>`, r2_key `inbox/YYYY/MM/sp<số sản phẩm>-<số ảnh>.<đuôi>`, kèm một dòng `kind = link` ghi tên và link sản phẩm (docs/SAN-PHAM-WEB.md) |
| `content_posts` | `QM4qP8onotrKcV9j` | Content Studio | draft_id (khóa, `DyyMMddHHmmi<id>`; thêm `V` cho video tách riêng, thêm `W` cho bài website), chat_id, status (review/scheduled/posting/posted/failed/cancelled; bài web: web_need/web_review/web_posting/web_posted/web_draft/web_failed/web_cancelled), theme, image_mode (light/event/pair/pair_tapchi/pair_lehoi/original/none, thêm đuôi `.<kiểu trang trí>` cho event và pair, ví dụ `pair_lehoi.banhtet`; bài web: web), product_ids, product_json, caption, media_json, notes, schedule_ms, fb_post_id, permalink, error, attempts, created_ms, updated_ms, **meta_json** (thêm 22/12). Status `saved` = bản lưu trong kho (ID có đuôi `k` + 5 số); ID `D…c1234` = bản nháp tạo bằng ♻️ Dùng lại |
| `content_lenh` | `RVhdKrdfMHdLV1bn` | Cổng ra lệnh, cổng soạn bài, Content Studio | ma_lenh (khóa, mỗi lần bấm một mã), draft_id (lệnh của cổng soạn bài: `B<số bộ>`), act, arg, ten, email, trang_thai (cho/xong/loi), ket_qua, bai_moi (mã bài mới nếu lệnh tạo ra), created_ms, updated_ms. Không có khóa R2 nên không cần khai vào `raKho` |
| `content_config` | `R4eTmCYJxSmaulCs` | Cổng quản lý ghi; bot, cổng đọc đọc | khoa (mỗi khóa một dòng), gia_tri (JSON; rỗng = dùng node Cấu hình), ten (người lưu), updated_ms. Không có khóa R2 nên không cần khai vào `raKho` |
| `content_xoay` | `2zarM8uUrO86yYMU` (script đẩy tìm theo tên, chưa có thì tạo) | Content Studio, cổng quản lý | Mỗi dòng một lịch đăng lại: ma (khóa, `X…`), chat_id, ten, trang_thai (nhap/chay/dung/xong/huy), gio (JSON `["08:00","18:00"]`), theme, keo (`dip`, `n:5`, `ngay:2026-12-31`), bai (JSON mã bài gốc theo thứ tự), tiep (mã bài của lượt tới), nhat_ky (JSON 40 lượt gần nhất), nguoi, tu_ms, den_ms, luot_cuoi (lượt gần nhất đã nhận), cho_ms, de_xuat (JSON `{bo, bao, xep}`: bài không muốn thêm, bài đã hỏi trên Telegram, cách xoay `ac`/`aacc`/`cu`/`ngau:<số>`/`tay`; thiếu `xep` là `ac`; thêm `chuyen` khi lịch có lượt chuyển chiến dịch, xem mục dưới), created_ms, updated_ms (mốc sửa, dùng để không ghi đè nhau). Chỉ giữ mã bài, không giữ khóa R2 nên không cần khai vào `raKho` |
| `content_quet` | `8g0uizYoZmwerjN5` (script đẩy tìm theo tên, chưa có thì tạo) | Lấy sản phẩm opalina.vn | Bản lưu lần quét gần nhất, mỗi dòng một thứ đã đọc: khoa (khóa: `b:<mã bài Page>`, `c:<mã clip>`, `s:<mã sản phẩm>`, `moc`), loai (`bai`, `clip`, `sp`, `moc`, `mat` = không còn trên Page hay website), chu (lời bài; hoặc JSON `{ p, v }` của sản phẩm và phân loại; `moc` là JSON `{ het, moi }` giờ quét), link, luc (giờ đăng, giờ sửa sản phẩm), updated_ms. Mọi dòng đều dựng lại được bằng nút Đối chiếu lại từ đầu. Không có khóa R2 nên không cần khai vào `raKho`. Cách dùng: SAN-PHAM-WEB.md |
| `fb_pages` | `q4nyA0Hw0I5zHTXI` | CSKH ghi, Content Studio đọc | page_id, name, access_token (token Page), enabled, note |
| `fb_commenters`, `fb_comment_log`, `meta_keys` | xem repo CSKH | Của workflow CSKH (repo `opalina-fb-cskh`), repo này không đọc, không ghi | Hai bảng Zalo v7.1 cũ cũng nằm chung project |
| `fb_watch_posts` | `GQO3ZP6chLCa0tMB` | Content Studio thêm bài mới; CSKH quét comment | post_id, page_id, source (`content`), note, last_activity, active |

`media_json` = `[{key, kind, mime, edits: {light: "edited/…", event_christmas: "edited/…"}}]`.

`meta_json` (bài Facebook) = `{v, goc, than, the, ud, uk, cau, giong, canh, tu, an, ls}`:
- `goc`: ID bản nháp đầu tiên của mẫu. Mọi bản nhân ra, bản lưu, bài web (`<goc>W`) dùng chung khóa này, nhờ vậy nút 🌐 và kho luôn khớp.
- `than` thân bài, `the` hashtag, `cau` câu dẫn ưu đãi, `giong` giọng viết (khóa trong `code/styles.js`; `yeu`, `me`, `dongnghiep` là lời người tặng, `code/nguoi-nhan.js`). `caption` luôn được dựng lại từ các phần này (`dungBai` trong `code/bai.js`), không cắt ghép chữ.
- `canh` mã cảnh của bài chuyển dịp (`data/canh-dip.json`), chỉ bài chuyển dịp mới có. Bài sau đọc mục này cùng `giong` và kiểu bìa để chọn thứ ít dùng nhất (`code/da-viet.js`). Lấy lại bản trước thì `canh` vẫn là của bản sau, chỉ lệch số đếm.
- `ud` giá và ưu đãi đã đọc: `ma` nhãn, `thu` giá khách trả, `goc` giá gốc, `giam` phần trăm in ra (0 = không in), `pct` phần trăm chủ shop gõ, `bot` số tiền giảm đã gõ, `tiet_kiem`, `to` con số in to (`tien` hoặc `pct`), `den` hạn, `luat` phiên bản cách tính (`LUAT_GIA` trong `code/uu-dai.js`, hiện là 3 từ khi có combo; "luật giá số 2" trong AGENTS.md là tên luật anh Thái chốt 22/12, vẫn đang áp dụng). Dòng thiếu hoặc khác `luat` là bài tính theo luật cũ: `docMeta` tính lại khi đọc, trừ bài đã đăng. `uk` khóa ưu đãi dùng trong tên ảnh bìa.
- `ls` tối đa 5 bản trước (thân bài, ghi chú, dịp, kiểu bìa); sửa lời bài đã đăng cũng cất lời cũ vào đây. `an` = thời điểm bỏ khỏi kho (mili giây; dòng trước 22/12/2026 tối ghi `true`). `tu` = tạo từ bản nào.
Bài web dùng `{v, goc, fb, fbn}`: `fb` bài Facebook đã mở, `fbn` ghi chú lúc soạn, khác ghi chú hiện tại thì nút đổi thành "Cập nhật bài web".
- `lk` (từ 24/12/2026) = dấu của workflow đồng bộ link: `{url, luc}` đã gắn link sản phẩm, thêm `tay: 1` nếu anh tự chọn bằng `/link` (lượt tự động không đổi lại); `{luc, lan, sau, loi}` lỗi, chờ thử lại; `mat: 1` bài không còn trên Page (docs/DONG-BO-LINK.md).

**Đã lên website, lên Page chưa** không lưu ở cột nào, mà tính lúc đọc bằng `lapCheo` (`code/cheo.js`): hai bài là cùng mẫu khi chung `goc`, chung số sản phẩm (`product_ids`) hoặc chung link sản phẩm.

Dòng cũ không có `meta_json` vẫn dùng được: `docMeta` tự tách từ `caption` và `notes`.

## R2 (tài khoản Cloudflare sp.opalina@gmail.com)
Bucket `opalina-media` (tạo 21/12/2026 bằng credential n8n "R2 sp.opalina@gmail.com"):
- `inbox/YYYY/MM/<chat>-<message_id>.<ext>` ảnh/video gốc từ Telegram (`inbox/test/…` khi chạy thử).
- `edited/YYYY/MM/<draft_id>-<chế độ>.jpg` ảnh bìa đã sửa.
Bucket private; n8n đọc/ghi qua S3 API. Facebook nhận file bằng upload multipart (không cần link công khai). Nhiều dòng, nhiều bài có thể trỏ cùng một file: không xóa theo bài, không đặt lifecycle theo tuổi cho `inbox/20…` và `edited/`. Luật giữ và dọn: [DON-KHO.md](DON-KHO.md).

## Credential n8n (chỉ ghi tên, không ghi khóa)
| Tên | Loại | Trạng thái | Dùng ở |
|---|---|---|---|
| R2 sp.opalina@gmail.com | S3 | ✅ list/tạo bucket/put/get/delete đều chạy | mọi node `R2: …`, `Tư liệu: lưu R2` |
| Cloudflare sp.opalina@gmail.com | Cloudflare API | ✅ token active nhưng `/accounts` rỗng (token không có quyền Account Read). Workflow **không cần** credential này; chỉ cần nếu sau này tự động đặt lifecycle/CORS bucket | chưa dùng |
| Hermes Opalina CSKH (profile opalina_cskh) | Header Auth | ✅ | `Hermes: viết bài` |
| **9router Opalina (IP LAN)** (`Ki4MqjBHeBaCB9M4`) | OpenAI: API Key do anh Thái dán, Base URL `http://192.168.1.201:20128/v1` | node chỉ trỏ tới credential, khóa không ghi trong node | bot: `9router: viết bài`, `9router: viết bài web`, `9router: sửa giọng`, `Ảnh: gọi model (9router)`, `Ảnh: gọi model dự phòng`; đồng bộ nguồn: `9router: danh sách model`, `9router: gọi thử model`; CSKH (`AdVljr01b4n7vC8U`): `AI Fallback Chat (9router)`, `AI Fallback CSKH (9router)` |
| **Telegram Opalina Content Bot** | Telegram API | đã gắn trong n8n | trigger và các node gửi/nhận Telegram |
| Facebook: token Page | trong `fb_pages` | ✅ user token có `pages_manage_posts` (kiểm 21/12) | `FB: …` |
| WordPress opalina.vn | WordPress API | ✅ đã gắn, `webReady: true` | mọi node `WP: …` của bot, `WP: xem sản phẩm` của workflow đồng bộ link |
| Opalina Dashboard (đọc) | Header Auth | ✅ | node cổng của năm workflow dashboard |

## ID khác
- Workflow đồng bộ link website → bài Facebook: `utO9kmdXq4IIXo8x`. Đọc `content_posts`, `fb_pages`; ghi `content_posts` (caption, product_ids, product_json, meta_json, updated_ms).
- Page Opalina PEARL `585501644649938`, Graph API `v27.0`.
- Hermes `http://192.168.1.7:8642/p/opalina_cskh/v1/chat/completions`, model `opalina_cskh`.
- 9router `http://192.168.1.201:20128`.
- Danh mục sản phẩm: `https://opalina.vn/wp-json/wc/store/v1/products?per_page=100` (Woo Store API công khai: tên, giá VND, link, ảnh, mô tả ngắn).
- Lịch dịp: telebot-shop `src/campaigns.js` (`holidays()`, `THEMES`) → `data/occasions.json`.

## Ảnh và clip gửi chung (dòng `tulieu` trong `content_inbox`)
Một lần gửi có từ hai phần trở lên thì mỗi phần có một dòng riêng. Phần = mọi ảnh của bộ (`a`), hoặc từng clip (`v1`, `v2`…).
- `msg_id = <chat>:tl<số bộ><mã phần>`, `kind = tulieu`, `media_group = tl:<số bộ>`, `text` = JSON `{neo, ma, tep:[{key,kind,mime}], chu, dip, luc}`. Dòng chỉ trỏ tới tệp có sẵn, không chép tệp.
- `used_by`: `tulieu` (đang giữ), `busy:<mã nháp>` (đang soạn, quá 15 phút coi như lượt hỏng), `dropped` (chủ shop bỏ, lấy lại được).
- Phần nào đã đăng, đã hẹn, đang có nháp **không ghi ở đây**, luôn suy từ `content_posts`. Bài biết mình thuộc bộ nào nhờ `meta_json.bo`; bài cũ chưa có `bo` thì so tệp và phải có sau lúc gửi bộ.
- Dòng ảnh, clip, chữ của bộ bấm **💾 Lưu riêng · soạn sau** có `used_by = luu`: rời danh sách chờ, soạn tiếp từ dòng `tulieu`.
- Bộ soạn trước 23/12/2026 không có dòng `tulieu`: bot nhận ra từ dòng ảnh, clip và ghi thêm khi mở bộ hoặc khi nhắc. Mã: `code/tu-lieu.js`, `code/18-tu-lieu.js`, `code/19-nhac-phan-con-lai.js`.

## Bài đăng lại theo lịch (dòng `D<yymmddHHMM>x…0` trong `content_posts`)
Luật ở `n8n/content-studio/code/xoay.js`, dùng chung cho bot, bộ hẹn giờ và cổng quản lý. Mỗi lượt sinh một dòng riêng, chép nguyên bài gốc; `meta_json.tu` = bài gốc, `meta_json.xoay` = lịch và số lượt. Nhận ra bằng `laDangLai(id)`.
- Làn 5 phút tạo dòng `scheduled` trước giờ đăng khoảng 10 phút, rồi làn đăng bài đến giờ đăng như mọi bài hẹn. Lỗi ở làn này không chặn bài hẹn thường.
- Chống trùng: mã dòng tính từ lịch và lượt nên chạy lại vẫn một dòng; `Xoay: giành lượt` phải ghi được `luot_cuoi` (khớp `updated_ms`) rồi mới tạo dòng. Đứt giữa chừng thì mất một lượt, không đăng hai lần.
- Trễ quá 90 phút thì bỏ lượt; dòng đã tạo mà trễ quá 2 giờ thì không đăng và được gỡ.
- Đổi `xoay.js` thì đẩy lại cả bot và cổng quản lý.

## Chuyển chiến dịch cũ sang dịp mới
Luật ở `code/chien-dich.js` (chọn bài, từng bước, tin báo) và `code/chuyen-dip.js` (chữ của từng dịp, đổi ghi chú một bài).
- Tiến độ nằm trong `content_xoay.de_xuat.chuyen` của lịch dịp đích: `tu` thẻ nguồn, `cho` bài chờ viết, `dang` `{id, luc}` bài đang viết, `loi` `{mã bài: [số lần, lý do]}`, `bia` nháp có bìa hỏng (nằm ngoài lịch), `che` `nhap`/`chay`/rỗng, `tong`, `so`, `luc`, `xong`, `web` (mở từ web thì bot không nhắn Telegram).
- Bot viết từng bài bằng cách tự gọi mình: `Chuyển: viết một bài` gọi `Dash: nhận lệnh` với lệnh `cd` (`arg` = `dịp:mã lịch:số thứ tự`). Viết xong, nhánh `Dash: kết quả` chọn bài kế. Đứt thì tick 5 phút nhặt lại.
- Bài mới là dòng `D<yymmddHHMM>c<4 số>` như ♻️ Dùng lại. `meta_json.tu` = bài cũ, `meta_json.cd` = mã lịch, `meta_json.goc` giữ nguyên nên bài cũ và bài mới vẫn là một mẫu. Bài đã có bản cho thẻ đích thì không viết lần nữa.
- Khóa R2 của bìa ghép và ảnh dịp lễ không chép sang bài mới; ảnh gốc, clip và ảnh gốc in dải giá thì dùng chung. Không có chỗ mới lưu khóa R2.

## Thẻ sự kiện và lịch nháp theo dịp
Luật ở `n8n/content-studio/code/the-su-kien.js`, dùng chung cho bot, cổng đọc và cổng quản lý; đổi tệp này thì đẩy lại cả ba.
- Thẻ **tính ra từ bài**, không có cột riêng: `meta_json.nhan` (anh đặt tay; `khong` = không thuộc sự kiện nào) → dịp trang trí hoặc dịp nhắc trong lời bài → dịp lớn đang diễn ra lúc bài lên. Dịp có tên thì `Tên` + năm, dịp gọi bằng ngày thì `ngày-tháng-năm`; năm là năm dịp kết thúc.
- `data/occasions.json` giữ cả dịp đã qua (từ 12/2026) để thẻ của bài cũ không đổi. Mọi nơi dùng lịch dịp phải tự lọc `ends_ms`.
- Không sửa `updated_ms` của bài đã đăng khi đổi thẻ: đó là giờ bài lên Page.
- Một mẫu là một bài: cùng `meta_json.goc` hoặc cùng đúng bộ ảnh, clip thì chỉ lấy bản mới nhất, bản mới thế chỗ bản cũ trong lịch.
- Hashtag sự kiện (`hashThe`, `capThe`, `baiCoThe`) chỉ gắn lúc hiện và lúc đăng (`60-dang-chon-bai.js`, tính theo giờ lên Page); `caption` của nháp không mang hashtag này. `Đăng: khóa bài` ghi lại `caption` đúng như bài gửi lên Facebook.
- Cách xoay (`xepVong` trong `xoay.js`): `bai` là thứ tự của vòng đang chạy, hết vòng thì bot xếp lại theo lần lên Page gần nhất. Hàm không dùng số ngẫu nhiên thật nên phần xem trước trùng với lúc đăng.
- Lịch nháp luôn được gộp thêm bài mới khi đọc (`gomNhap`), nên bot và web thấy như nhau dù làn gợi ý chưa chạy. Làn `Gợi ý: …` chỉ đọc hết bài khi 5 phút vừa rồi có bài mới, và 8h05 mỗi sáng.

## Bài đang mở (dòng `focus` trong `content_inbox`)
Mỗi chat một dòng: `msg_id = <chat>:focus`, `kind = used_by = focus`, `text` = ID bài đang mở, `media_group` = việc vừa làm (`xem`, `km`, `km:p30`, `r`, `tt`, `web`, `webxem`…), `created_ms` = lúc mở. Khi chủ shop vừa chọn một bộ ảnh chưa soạn thì `text` = số bộ, `media_group = bo`. Ghi bởi `Nhớ: bài đang mở?` → `Nhớ: ghi` mỗi khi bot hiện một bài hoặc chủ shop bấm nút trên bài. Đọc ở `Ghi chú: ghép đúng bộ` để chữ gõ thẳng vào đúng bài. Bộ ảnh gửi sau lúc mở bài được ưu tiên hơn. `used_by = focus` nên các bước gom ảnh, `/bo`, soạn bài không đụng tới dòng này.

## Khóa và trạng thái album
- `msg_id` chặn gửi lại cùng update; `media_group` giữ nguyên chuỗi Telegram, không ép số. Dòng `uploading` được ghi trước khi tải. Sau tải, `used_by` thành chuỗi rỗng hoặc `upload_error`. Không gửi trong khi còn dòng đang tải. Lượt cuối theo `created_ms` rồi `id` cập nhật có điều kiện dòng đầu thành `menu` hoặc `error_menu`.
- Dòng chữ chưa biết của mẫu nào: `used_by = chon`, giữ tới khi chủ shop bấm một mẫu trong menu (`cn|<số bộ hoặc mã bài>|<số tin>`); khi đó `used_by` về rỗng và `media_group = brief:<số bộ>`, hoặc `used_by` = mã bài. Cập nhật kèm điều kiện `used_by` cũ nên bấm hai lần chỉ ghép một lần. Dòng `chon` không vào bài nào nếu chưa được chọn.
- Callback `c|<id dòng neo>|photo`, `video` hoặc `split` (đối số thứ ba); `x0|<id>` bỏ bộ. Khi soạn, dòng neo thành `busy:<draft_id>`, chỉ đóng toàn bộ bằng ID nháp gốc sau khi lưu đủ. `dropped` = bỏ. Không tạo bảng/cột mới. Mỗi bài chỉ có ảnh, một video hoặc chữ.
- `content_posts`: tách thành hai dòng khác ID, khác caption và lịch. Khóa đăng bằng `update` có điều kiện `draft_id + chat_id + status + updated_ms`, không dùng upsert. Nút sửa chỉ cập nhật dữ liệu bản `review`, không ghi đè `fb_post_id` hoặc `status`. Chưa có cam kết exactly-once cho lỗi mạng sau khi Facebook nhận bài; luôn kiểm Page trước lần thử lại.

## Mô tả, thư viện và bìa ghép
- Không đổi schema. Chữ bổ sung ghi `media_group = brief:<id dòng neo>` cùng `chat_id`; không coi tên dịp là mô tả. `/sua` và Reply nháp là thao tác thay ghi chú của nháp đang chờ duyệt, không ghi thành bài chữ. `notes` lưu sau khi viết thành công và còn đúng `updated_ms`.
- `r|<draft_id>|<kiểu>` gọi các giọng trong `code/styles.js`; `dates` mở menu, `event:<mã>` chọn dịp. `g|<draft_id>` ghép bìa. Dữ liệu giọng tham khảo từ mô tả Woo và trích đoạn `https://opalina.vn/wp-json/wp/v2/posts`, giới hạn hai mẫu và hai đoạn, không dùng làm nguồn giá/thông số. Không huấn luyện model. Hai ảnh gốc đầu gửi vision với tổng dung lượng tối đa 6 MiB, nếu thiếu sẽ cảnh báo. `referencePhotos` trong đối tượng video của bộ hỗn hợp chỉ dành cho vision, không phải media đăng.
- `pair_<theme>` hoặc `pair_light` trong `edits` của ảnh đầu. Edit Image v2 chuẩn hóa hướng từng ảnh thành PNG, ghép hai lớp riêng lên nền SVG bằng Composite, xuất JPEG, không chuyển ảnh qua model vẽ lại. Không nhúng file ảnh dạng data URL trong SVG (có thể chỉ render nền). Xem trước và đăng đọc cùng khóa R2. Nếu lỗi quay về bản gốc. Với ảnh tỉ lệ cực đoan nên chọn bìa đơn.

## Bài website (dòng `…W` trong `content_posts`)
- `product_json` = bài đã dựng (name, slug, sku, danh_muc, tags, attributes, variations, html, short, seo, loi, nhac); `caption` = tên sản phẩm; `notes` = ghi chú chủ shop (dòng sau thắng dòng trước; tiêu đề do người dùng đặt là một dòng `tiêu đề: …`, đọc bằng `wTieuDe`); `product_ids` = id sản phẩm WooCommerce sau khi tạo (lần sau bot tìm lại bằng số này); `meta_json.thieu` = các thông tin còn thiếu khi `web_need`; `permalink` = link sản phẩm.
- Khóa đăng: update có điều kiện `draft_id + chat_id + status + updated_ms` sang `web_posting`; kẹt quá 15 phút thì cho bấm lại. Sản phẩm do bot tạo mang meta `_opalina_studio = <draft_id>` để làm tiếp mà không tạo trùng.
- `media_json` = đúng danh sách tệp sẽ lên web, theo thứ tự: `[{key, kind, mime, vai, nhan}]`, `vai` = `goc` (ảnh gốc), `trang` (ảnh đã trang trí của bài Facebook), `clip`. Ảnh đầu tiên trong các ảnh là ảnh chính (ảnh đại diện trên web), clip nằm sau ảnh. Riêng khi clip đứng ngay đầu danh sách thì đó là **clip mở đầu**: chạy trước ở trang sản phẩm (`clipMo`). Chỉ trỏ tới tệp có sẵn trên R2, không chép tệp; `raKho` đếm như mọi bài khác nên ảnh trang trí đang dùng trên web không bị coi là rác.
- `meta_json.tl` = `{bo, them}`: mã tệp anh đã bỏ tay hoặc thêm tay, để soạn lại không đưa thứ đã bỏ trở lại. `meta_json.wpm` = mã tệp → số tệp trong thư viện WordPress (không tải lên hai lần). `meta_json.len` = các mã đang có trên sản phẩm; khác `media_json` nghĩa là lựa chọn chưa lên web. `meta_json.cu` = mã ảnh của sản phẩm tạo trước 23/12/2026, dùng một lần để nhận ra ảnh cũ. Mã tệp = `maTep(key)` trong `code/tu-lieu-web.js`.
- Clip nằm trong meta `woodmart_wc_video_gallery` của sản phẩm (giao diện WoodMart): mảng theo số ảnh trong thư viện, mỗi clip nằm trên một ảnh, từ ảnh thứ hai. Clip mở đầu nằm trên ảnh chính với `autoplay: 1`, `audio_status: mute`. WooCommerce từ chối clip làm ảnh đại diện (`wp_attachment_is_image`), nên ảnh chính luôn là ảnh.
- Danh mục (`code/danh-muc.js`): `product_json.danh_muc` = `{ids, ten, id, slug, link}`; `ids` là thứ sẽ đăng, `slug` và `link` chỉ dùng cho câu dẫn trong bài. `meta_json.dm` = `[{id, ten}]` anh chọn tay, soạn lại vẫn giữ. `meta_json.dmCho` = các mã đã chọn trên Telegram cho sản phẩm đang bán mà chưa bấm cập nhật. `meta_json.dmLuc` = lúc bot đổi danh mục trên web gần nhất.
- Bản sửa của sản phẩm đang bán (`code/ban-sua.js`): `status` vẫn `web_posted`, `product_json` và `notes` vẫn là bản đang bán. `meta_json.sua` = `{ma, luc, P, notes, tay?, dodang?}`, `P` chỉ gồm phần lời (`BS_LOI`); `tay` = `{dau, muc, that}` khi trang thật có phần sửa tay; `dodang` = lần ghi trước WordPress mới nhận một phần. `meta_json.cuBan` = tối đa 3 bản đã bị thay, mới trước. `meta_json.khoaLoi` = khóa 5 phút khi đang ghi lên web. Bản bot trước 25/12/2026 21:00 không đọc các khóa này.
- Phân loại sửa tay (`code/phan-loai.js`): `meta_json.pl` = `{sku, ton, v: [{t, s, b, g}]}` hoặc `{sku, ton, v: [], b, g}` khi một giá. Soạn lại phần lời thì giữ nguyên bảng này; giá, size, chiều dài, loại hay SKU trong ghi chú đổi thì bot tính lại cả bảng, giữ SKU và tồn kho đã gõ, và nhắc. `product_json.hieu` = những gì bot đang hiểu về sản phẩm, để ô điền hiện giá trị hiện tại và để so khi soạn lại; `product_json.goi_y.kieu` = tên dáng AI gợi ý. Bài soạn trước 24/12 11:35 chưa có ba khóa này, soạn lại một lần là có.
- Dòng `styleDip` của `content_config`: `{<dịp>: {tat: [mã style đang tắt], dai: {mã style: mã bảng giá}, bo: [bố cục đang bật]}}`. Ghi **mã đang tắt**, nên style thêm sau này tự được dùng. Thiếu khóa nào thì khóa đó theo mặc định. Web và `/style` cùng ghi dòng này; Telegram chỉ ghi khi `updated_ms` chưa đổi.
- Dòng `styleThem`: `[{ma, ten, title, deco, dai, dark: [2 màu], light: [2 màu], accent, dip: [các dịp]}]`, tối đa 40. `ma` bắt đầu bằng `z` để không trùng style dựng sẵn. Luật kiểm ở `LUAT_CAI_DAT` (`code/cai-dat.js`).
- `image_mode` = `<bố cục>.<mã style>.<mã bảng giá>`. Phần thứ ba chỉ có khi bảng giá do anh chọn tay, do cài đặt gắn với style, hoặc của style tự tạo. Đổi style thì bảng giá gắn với style đổi theo, bảng giá chọn tay giữ nguyên (`daiTay`, `code/kieu.js`).
- Danh sách danh mục thật nằm ở dòng `sync.web` của `content_config`: `du` = `{so, dm: [{id, ten, slug, so}], sp: {số sản phẩm: [mã danh mục]}, la, mat}`. `la` = danh mục web có mà bot chưa tự xếp, `mat` = danh mục bot hay dùng mà web không còn.
- WordPress: credential loại WordPress API (Basic Auth bằng mật khẩu ứng dụng), gọi `wc/v3/products`, `wc/v3/products/<id>/variations/batch`, `wp/v2/media`. SEO ghi meta Rank Math `rank_math_title`, `rank_math_description`, `rank_math_focus_keyword`. Thương hiệu id 41.

## Ảnh bìa (khóa `edits` trong `media_json`)
- Bài có ưu đãi: thêm đuôi `_u<mã>-<giá gốc>-<giá khách trả><t|p><phần trăm>-<hạn>` (đơn vị nghìn; `t` = in to số tiền, `p` = in to phần trăm), ví dụ `v3_pair.chau_christmas_usale-4290-3000t30`. Đổi giá chỉ vẽ dải mới lên ảnh đã trang trí.
- Kiểu trang trí nằm trong tên chế độ: `v3_pair.banhtet_tet`, `v3_event.thong_christmas`. Không có đuôi = kiểu đầu tiên của dịp, nên bìa của bản nháp cũ vẫn dùng được.
- Mẫu dải ưu đãi (`code/dai-gia.js`) là phần thứ ba của `image_mode`: `pair.tuyet.kinh`; bố cục không có kiểu trang trí thì để trống ở giữa: `original..kinh`. Không có phần này = tự chọn theo dịp. Phần này chỉ vào khóa khi bài có ưu đãi (`v4_pair.tuyet.kinh_christmas_usale-…`), nên đổi dải không vẽ lại ảnh nền.
- Bìa ghép từ 23/12/2026 dùng tiền tố `v4_` (ảnh chính lớn hơn). `postPhotos` tìm `v4_` trước, không có thì dùng bìa `v3_` cũ; lần dựng sau ghi `v4_`.
- Khóa của các loại còn lại có tiền tố `v3_`: `v3_light`, `v3_event_<dịp>`, `v3_pair_<dịp>`, `v3_pair_tapchi_<dịp>`, `v3_pair_lehoi_<dịp>`, `v3_original` (ảnh gốc + logo khi model ảnh lỗi). Khóa cũ không tiền tố vẫn đọc được (bản không logo).
- Tệp: `data/cover-kit.json` (20 dịp: tiêu đề, màu, tiêu đề riêng theo kiểu), `data/cover-font.json` (nét chữ Great Vibes, Playfair Display, Be Vietnam Pro, OFL 1.1, sinh bằng `scripts/gen-cover-font.py`), `data/logo.json` (logo RLE, sinh bằng `scripts/gen-logo.mjs`), `data/theme-kit.json` (mỗi dịp: giọng, `mua` phong tục và thói quen mua, `tranh` điều kiêng, `kieu` các kiểu trang trí kèm bối cảnh cho model ảnh). Hình vẽ của từng kiểu: `code/hoa-tiet.js`.
