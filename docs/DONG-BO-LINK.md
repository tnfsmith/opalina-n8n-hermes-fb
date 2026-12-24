# Đồng bộ link website → bài Facebook

Workflow n8n **`utO9kmdXq4IIXo8x`**, tên "▶️ Opalina: Đồng bộ link website → bài Facebook", 24 node và một ghi chú. Mã bản đang chạy: xem `STATUS.md`.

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
Một bài website (mã đuôi `W`) và các bài Facebook của cùng một mẫu có chung `meta_json.goc` trong bảng `content_posts` (docs/DATA.md). Nhờ vậy ghép đúng mẫu, không đoán theo tên.

| Bài Facebook | Ai gắn link | Kết quả |
|---|---|---|
| Bản nháp chờ duyệt (`review`) | Bot Content Studio (`110-web-gan-link-fb.js`), có từ trước | Nháp hiện link sản phẩm |
| Đang hẹn giờ (`scheduled`) | Workflow này | Đổi chữ trong bảng, bài lên Page đã có link đúng |
| Đã lên Page (`posted`), ảnh hoặc clip | Workflow này | Sửa bài trên Page, đọc lại để kiểm, rồi cập nhật bảng |
| Đã xóa hoặc ẩn khỏi Page | Workflow này | Chỉ đổi chữ trong bảng, vì kho mẫu và lịch đăng lại chép từ đó |

**Không làm được:**
- Bài đăng tay trên Page. Facebook chỉ cho một app sửa bài do chính app đó đăng.
- Sản phẩm tạo hoàn toàn bằng tay trong WordPress, không qua bài web của bot. Workflow không biết sản phẩm đó thuộc mẫu nào.
- Mẫu chưa có bài website. Đăng web lúc nào thì bài Facebook đổi lúc đó.

## Chạy khi nào
| Node khởi động | Lúc nào | Làm gì |
|---|---|---|
| `Web vừa đăng` | Bot gọi ngay sau khi đăng sản phẩm xong (node `Gọi: đồng bộ link bài Facebook`, sau `Web: xong hẳn?`), từ Telegram hay từ content.opalina.vn đều qua đây | Chỉ sửa các bài của mẫu vừa đăng |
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

Dấu vết nằm ở `meta_json.lk` của bài: `{url, luc}` là đã gắn; `{luc, lan, sau, loi}` là đang chờ thử lại; thêm `mat: 1` là bài không còn trên Page.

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
Mã ở `n8n/dong-bo-link/code/`, dựng bằng `build.mjs`. `link.js` giữ hai luật chính: `doiLink` (đổi link trong chữ) và `timBai` (chọn bài).

```bash
node n8n/dong-bo-link/build.mjs && node scripts/gen-node-doc.mjs
node --test scripts/test-dong-bo-link.mjs
```

Đẩy bằng `scripts/n8n-push-link.js`, gọi `await dblPush()`: chỉ lưu bản nháp. Bấm xem trước, đúng rồi mới Publish (cần lời anh Thái). Workflow này phải Publish **trước** bot, vì bot chỉ gọi được workflow đang bật. Đổi tên workflow thì đổi cả trong `scripts/n8n-push.js`.

Thử cả luồng với Page giả: `scripts/may-thu/kb7.mjs`.

## Tắt
Bỏ Publish workflow này. Bot vẫn đăng web bình thường, node gọi báo lỗi thì bot bỏ qua. Bài đã đổi link giữ nguyên link mới.
