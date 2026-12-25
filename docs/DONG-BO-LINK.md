# Đồng bộ link website → bài Facebook

Workflow n8n **`utO9kmdXq4IIXo8x`**, tên "▶️ Opalina: Đồng bộ link website → bài Facebook", 48 node (gồm một ghi chú). Mã bản đang chạy: xem `STATUS.md`.

## Làm gì
Bài Facebook thường lên Page trước khi mẫu có trên opalina.vn, nên dòng kênh mua chỉ ghi được trang chủ:

```text
🛍 Website Opalina: https://opalina.vn
```

Khi sản phẩm của mẫu đó công khai trên opalina.vn, workflow sửa bài đã đăng trên Page Opalina PEARL thành:

```text
🛍 Website Opalina: https://opalina.vn/san-pham/lac-tay-dinh-buom-ngoc-trai-bien-8-li-bac-s925/
```

Chỉ link ở dòng đó đổi. Mọi chữ khác giữ nguyên từng ký tự, kể cả phần anh Thái đã sửa tay trên Facebook. Link Shopee, email, trang liên hệ và tên thương hiệu trong lời văn không bị đụng.

## Bài nào được sửa
Một bài website (mã đuôi `W`) và các bài Facebook của cùng một mẫu có chung `meta_json.goc` trong bảng `content_posts` (docs/DATA.md). Nhờ vậy ghép đúng mẫu, không đoán theo tên. Clip và ảnh gửi **chung một lần** thì có chung `goc`. Clip gửi riêng có `goc` khác nên không tự ghép được: xem mục Clip gửi riêng, clip đăng tay.

| Bài Facebook | Ai gắn link | Kết quả |
|---|---|---|
| Bản nháp chờ duyệt (`review`) | Bot Content Studio (`110-web-gan-link-fb.js`), có từ trước | Nháp hiện link sản phẩm |
| Đang hẹn giờ (`scheduled`) | Workflow này | Đổi chữ trong bảng, bài lên Page đã có link đúng |
| Đã lên Page (`posted`), ảnh hoặc clip | Workflow này | Sửa bài trên Page, đọc lại để kiểm, rồi cập nhật bảng |
| Clip gửi riêng, clip đăng tay, bài trỏ nhầm mẫu | Anh chọn bằng `/link`, workflow này sửa | Link đúng sản phẩm anh bấm |
| Đã xóa hoặc ẩn khỏi Page | Workflow này | Chỉ đổi chữ trong bảng, vì kho mẫu và lịch đăng lại chép từ đó |

**Không làm được:**
- Bài **ảnh** đăng tay trên Page. Facebook chỉ cho một app sửa bài do chính app đó đăng. Clip đăng tay thì chưa rõ, phải bấm thử; Facebook từ chối thì bot đưa link để dán tay.
- Sản phẩm tạo hoàn toàn bằng tay trong WordPress thì không tự ghép, nhưng vẫn chọn được bằng `/link`.
- Mẫu chưa có bài website. Đăng web lúc nào thì bài Facebook đổi lúc đó.

## Clip gửi riêng, clip đăng tay (`/link`)
Gõ `/link` (hoặc "gắn link") trong @opalinacontent_bot:
1. Bot đọc 100 clip mới nhất trên Page và các bài ảnh trong bảng, hiện nút cho từng bài: bài chưa có link trước, ⚠️ là bài đang trỏ sang mẫu khác loại hoặc khác màu, ✅ là đã có link (vẫn đổi được).
2. Bấm bài, bot hiện sản phẩm trên opalina.vn. Mẫu giống lời bài nhất có ⭐ và đứng đầu.
3. Bấm sản phẩm, bot sửa link trên Page, đọc lại để kiểm rồi trả lời. Sửa xong có tin trong kênh báo.

Đang có link sản phẩm thì thay link đó; đang ghi trang chủ thì thay trang chủ; không có dòng nào thì thêm `🛍 Xem mẫu này trên web: …` trước hashtag. Link anh tự chọn được ghi `lk.tay = 1`, lượt tự động không đổi lại.

**Trên web:** màn **Gắn link** của content.opalina.vn làm cùng việc, có hình clip và hình sản phẩm (docs/DASHBOARD.md).

**Bot tự hỏi:** vừa đăng hoặc cập nhật một mẫu lên web, nếu trên Page có bài chưa có link đúng mà lời bài giống mẫu đó thì bot hỏi trong chat, tối đa 3 bài, kèm nút "✅ Đúng, gắn link". Bot chỉ gợi ý, không tự sửa, vì đoán theo chữ từng gắn nhầm (clip lắc tay xà cừ đen 21/12 trỏ sang dây chuyền đính bướm).

Luật gợi ý ở `code/clip.js`: `doGiong` so từ riêng trong tên sản phẩm, từ hiếm nặng hơn; khác loại (lắc tay, dây chuyền) hoặc khác màu (xà cừ trắng, xà cừ đen) thì không gợi ý. Chỉ so phần tên trước dấu gạch; "đính", "hình" và chất liệu không tính là từ riêng. Loại hàng lấy từ ghi chú lúc soạn nếu có, vì lời bài hay nhắc món khác để phối đồ. Bài của bot đã gắn link mà mẫu khác hẳn ghi chú (`khacHan`) thì báo ⚠️ nghi nhầm mẫu, và bot hỏi lại khi mẫu đúng lên web.

## Sửa lời bài đã đăng (`viec: 'loi'`)
Từ 25/12/2026, theo lời anh Thái "liệt kê các bài đã đăng … để có thể edit sau đó". Chỉ chạy khi anh bấm xác nhận, không có lịch nào tự gọi.
- **Bot:** `/baifb` → bấm bài → ✏️ Sửa lời trên Page → gõ lời mới → bot cho xem lại → ✅ Cập nhật lên Page.
- **Web:** Bài viết FB → mở bài đã đăng → **Sửa lời bài trên Page** → sửa → Cập nhật lên Page → hộp hỏi lại.

Chỉ thay **phần lời** (`meta_json.than`). Dòng giá, ưu đãi, kênh mua hàng, hashtag, ảnh và lượt thích giữ nguyên. Các bước: `Lời: FB đọc` chữ đang hiện trên Page → `Lời: so với Page` → `Lời: FB sửa` → chờ 5 giây → `Lời: FB đọc lại` → `Lời: ghi bài` (lời cũ cất vào `ls`, giữ nguyên `updated_ms`).

Trả về `{ ok, luc, viec, loi, fb, id }`:
| `viec` | Nghĩa |
|---|---|
| `xong` | Đã sửa, đọc lại thấy đúng |
| `du` | Trên Page đã đúng lời này rồi |
| `cho` | Facebook nhận lệnh nhưng đọc lại chưa thấy đổi |
| `khac` | Lời trên Page khác bản trong bảng (anh đã sửa tay trên Facebook). Không đè, đưa link để sửa thẳng |
| `mat` | Bài đã xóa hoặc ẩn |
| `loi` | Facebook từ chối, kèm lý do |

Không sửa được: bài do bot bản cũ soạn (không tách được phần lời), bài đăng tay trên Page.

**Bẫy:** n8n trả cho bên gọi dữ liệu của **node chạy sau cùng**. Node `Sửa lời bài?` tách hẳn nhánh này ra; nối nhánh mới thẳng vào `Bài: đọc` là `/link` và màn Gắn link nhận về trống (đã gặp khi thử 25/12, test đang canh).

## Chạy khi nào
| Node khởi động | Lúc nào | Làm gì |
|---|---|---|
| `Bot gọi` | Ngay sau khi đăng sản phẩm xong (node `Gọi: đồng bộ link bài Facebook` của bot, không chờ), từ Telegram hay từ content.opalina.vn đều qua đây | Sửa các bài của mẫu vừa đăng, rồi hỏi về clip giống mẫu |
| `Bot gọi` với `viec` = `menu`, `mau`, `gan` | Lệnh `/link` và các nút `lk` (node `Link: gọi workflow` của bot, có chờ kết quả) | Trả menu bài, trả menu sản phẩm, hoặc sửa link bài đã chọn. Trả về đúng ba trường `chat_id`, `reply`, `ban_phim` |
| `Bot gọi` với `viec` = `dsweb`, hoặc `gan` kèm `web` = `1` | Màn Gắn link trên web, qua cổng quản lý | `dsweb` trả danh sách bài và sản phẩm kèm hình, không sửa gì. `gan` sửa link bài đã chọn rồi trả kết quả, không nhắn vào chat; tin vẫn vào kênh báo |
| `Lịch: rà lại (5 phút)` | Mỗi 5 phút | Làm bù: nháp WordPress được bấm Đăng tay, bài lên Page sau khi web đã có, lượt trước bị lỗi. Không có việc thì dừng sau khi đọc bảng, không gọi WordPress hay Facebook. Bài web mới đăng chưa tới 3 phút thì nhường cho lượt bot gọi |
| `Xem trước (không sửa)` | Bấm tay | Liệt kê bài sẽ đổi |

**Bấm Execute trong n8n luôn chỉ là xem trước**, dù bấm từ node nào (`$execution.mode === 'test'`). Mở node `So link`: `viec` là `xem` thì bài sẽ được sửa, `truoc` và `sau` là dòng trước và sau. Không sửa bài, không ghi bảng, không gửi tin.

## Các bước
1. `Tìm bài cần gắn link`: ghép bài web với bài Facebook cùng mẫu còn in link trang chủ, tối đa 20 bài một lượt.
2. `WP: xem sản phẩm`: hỏi WooCommerce. Chỉ đi tiếp khi sản phẩm đang `publish`. Bản nháp thì chờ.
3. Bài đã đăng: `Page: lấy token` → `FB: đọc bài` (chữ đang hiện trên Page) → `So link` → `FB: sửa bài` → chờ 5 giây → `FB: đọc lại` → `Kiểm bài đã sửa`. Bài ảnh sửa trường `message`, bài clip (mã không có dấu gạch dưới) sửa `description`.
4. `Bài: ghi link`: cập nhật `content_posts`, chỉ khi dòng chưa bị ai đổi trong lúc đó (điều kiện `status` và `updated_ms`). Bài đã đăng giữ nguyên `updated_ms`, vì đó là giờ bài lên Page và lịch đăng lại dựa vào nó.
5. `TG: kênh báo`: một tin cho mỗi sản phẩm vào kênh báo của bot.

## Khi lỗi
- Facebook hay WordPress báo lỗi: thử lại sau 15 phút, 2 giờ, 12 giờ. Báo lần đầu và lần cuối; lần cuối kèm link bài để sửa tay.
- Bài trên Page không còn dòng website, hoặc đang dẫn tới sản phẩm khác: không đụng, báo một lần.
- Từ hai bài trở lên mà Facebook đều nói "does not exist": coi là token mất quyền, thử lại, không kết luận là bài đã xóa.
- Muốn thử lại ngay một bài đã hết lượt: bấm Cập nhật lên opalina.vn ở bài web của mẫu đó, bot sẽ gọi lại workflow.

Dấu vết nằm ở `meta_json.lk` của bài: `{url, luc}` là đã gắn, thêm `tay: 1` là anh tự chọn; `{luc, lan, sau, loi}` là đang chờ thử lại; thêm `mat: 1` là bài không còn trên Page.

## Dùng lại những gì
| Thứ | Lấy từ |
|---|---|
| Token Page | Bảng `fb_pages`, workflow CSKH `AdVljr01b4n7vC8U` cập nhật. Workflow này chỉ đọc |
| Bài, mẫu, link | Bảng `content_posts` của bot `DCM19IahKqTTl0sT` |
| Credential | "WordPress opalina.vn" và "Telegram Opalina Content Bot", đúng cái bot đang dùng |
| Mã Page, bản Graph API, kênh báo | Script đẩy chép từ node `Cấu hình` của bot |
| Thông tin sản phẩm in vào bài | `n8n/content-studio/code/sp-web.js`, dùng chung với bot |

Không tạo khóa mới, không ghi khóa ở đâu. Workflow CSKH không bị sửa.

## Sửa và đẩy
Mã ở `n8n/dong-bo-link/code/`, dựng bằng `build.mjs`. `link.js` giữ hai luật chính: `doiLink`, `ganLink` (đổi link trong chữ) và `timBai` (chọn bài). `clip.js` giữ danh sách bài, gợi ý sản phẩm và các menu; mỗi menu tối đa 8 hàng nút, khớp `TG: chọn mẫu 1…8` của bot.

```bash
node n8n/dong-bo-link/build.mjs && node scripts/gen-node-doc.mjs
node --test scripts/test-dong-bo-link.mjs
```

Đẩy bằng `scripts/n8n-push-link.js`, gọi `await dblPush()`: chỉ lưu bản nháp. Bấm xem trước, đúng rồi mới Publish. Workflow này phải Publish **trước** bot và cổng quản lý của dashboard, vì n8n chỉ gọi được workflow đang bật. Đổi tên workflow thì đổi cả trong `scripts/n8n-push.js` và `scripts/n8n-push-dashboard.js`.

Thử cả luồng với Page giả: `scripts/may-thu/kb7.mjs` (từ bot), `kb8.mjs` (từ web), `kb13.mjs page` (sửa lời bài).

## Tắt
Bỏ Publish workflow này. Bot vẫn đăng web bình thường, node gọi báo lỗi thì bot bỏ qua. Bài đã đổi link giữ nguyên link mới.
