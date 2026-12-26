# Lấy sản phẩm opalina.vn về soạn bài Facebook

Workflow n8n riêng, tên "▶️ Opalina: Lấy sản phẩm opalina.vn về soạn bài FB", mã `htTwYK4uISsr7oqN`, 38 node (gồm một ghi chú). Mã bản đang chạy: xem `STATUS.md`. Nguồn: `n8n/san-pham-web/`.

## Làm gì
Tìm sản phẩm đang bán trên opalina.vn mà **chưa có bài trên Page Opalina PEARL và chưa có trong "Bài viết FB"**. Chọn một mẫu thì lấy ảnh, tên, link sản phẩm về thành một bộ đang chờ của bot, rồi soạn như bộ ảnh gửi từ Telegram.

Không đăng bài, không sửa Page, không sửa sản phẩm trên web, không xóa gì.

"Bài từ website" ở đây là **sản phẩm** (WooCommerce), không phải bài blog.

## Dùng ở đâu
| Chỗ | Cách dùng |
|---|---|
| Bot Telegram | `/chuafb`, hoặc `/menu` → 🛍 Sản phẩm chưa đăng Page. Bấm mẫu → xem giá, link → ✍️ Lấy ảnh về và soạn bài → menu soạn bài quen thuộc |
| content.opalina.vn | Bài website → tab **🛍 Bài opalina.vn**. **Soạn ngay ở đây** mở màn Soạn bài mới với ảnh đã lấy; **Đưa vào bot Telegram** gửi menu soạn sang chat |
| n8n | Bấm Execute: chỉ xem trước, luôn hỏi phần mới. Mở node `Xét` để đọc danh sách. Không tải ảnh, không ghi bảng nào |

## Vì sao là workflow riêng
- Bot đã hơn 450 node. Phần này đọc Facebook, đọc website, tải ảnh; hỏng thì chỉ hỏng ở đây.
- Tắt workflow này thì `/chuafb` và tab báo đang tắt, mọi phần khác vẫn chạy.
- Bot chỉ có vài node đứng trước và sau node gọi (`SP: …`). Cổng quản lý của web gọi cùng workflow.

## Một sản phẩm được xếp thế nào
| `tt` | Nghĩa | Hiện ở |
|---|---|---|
| `chua` | Chưa có bài nào | Chưa đăng Page |
| `lay` | Đã lấy ảnh về, chưa soạn | Chưa đăng Page, dấu 📥 |
| `nghi` | Không bài nào gắn đúng sản phẩm, nhưng có bài lời giống: bài đăng tay trên Page, hoặc bản nháp chưa gắn sản phẩm | Có thể đã có bài, dấu ⚠️. Chỉ gợi ý, anh Thái xem rồi quyết |
| `soan`, `hen` | Đang có bản nháp, đang hẹn giờ | Đang soạn, đang hẹn |
| `co` | Đã có trên Page | Đã đăng Page |

Căn cứ, theo thứ tự (`code/sp.js`):
1. Bài trong `content_posts`: `product_ids`, link sản phẩm trong lời bài, bài web cùng `goc` (`lapCheo` trong `n8n/content-studio/code/cheo.js`, dùng chung với thẻ "đã lên website" ở bot và dashboard).
2. Bài và clip trên Page có ghi link `opalina.vn/san-pham/…` (đọc 500 bài và 100 clip mới nhất). Clip bị màn Gắn link báo nghi nhầm mẫu thì **không** tính cho sản phẩm nó đang trỏ tới.
3. So lời bài bằng `doGiong` của `clip.js`: chỉ ra `nghi`, không bao giờ tự kết luận là đã đăng.

Bài trong bảng mà ghi chú lúc soạn nói rõ là mẫu khác với sản phẩm đang gắn thì không được tính.

Facebook hay website không trả lời thì danh sách vẫn hiện từ bản lưu, kèm dòng báo bản đó đọc lúc nào.

## Lưu kết quả quét, lần sau chỉ đọc phần mới
Đọc hết 500 bài Page và cả website mất 17 giây (đo 26/12/2026). Nên kết quả quét nằm ở bảng `content_quet` (docs/DATA.md), các node `Quét: …` quyết định mỗi lần phải hỏi gì (`keHoach` trong `code/quet.js`):

| Kiểu | Hỏi gì | Khi nào |
|---|---|---|
| `khong` | Không hỏi ai, dùng bản lưu | Vừa quét chưa tới 2 phút; mở thẻ một mẫu khi bản lưu chưa tới 30 phút; web hỏi `quet=luu` |
| `moi` | 50 clip và 50 bài Page mới nhất, giờ sửa của mọi sản phẩm rồi chỉ đọc lại mẫu có giờ sửa khác | `/chuafb`, web hỏi `quet=moi` |
| `het` | 100 clip, 500 bài, mọi sản phẩm | Chưa có bản lưu; lần đọc hết gần nhất đã quá 7 ngày; web hỏi `quet=het` |

- **Trạng thái từng mẫu không lưu**, lần nào cũng tính lại từ bản lưu cộng `content_posts`, `content_inbox` (dưới 1 giây). Vì vậy quét phần mới và đọc lại từ đầu ra cùng một danh sách, test và `kb13` đều so hai cách.
- Bài Page, sản phẩm biến mất thì dòng chuyển `loai = mat`, không xóa dòng nào.
- Lỗi giữa chừng thì không đổi giờ quét, lần sau hỏi lại đúng phần đó. Facebook báo lỗi thì không kết luận bài nào đã bị xóa.
- Có hơn 50 bài mới kể từ lần quét trước thì lần sau tự đọc lại từ đầu.
- **Quét phần mới không thấy được:** bài **cũ** trên Page bị xóa hay sửa lời. Bắt bằng `het`: web tự làm mỗi ngày một lần khi mở tab, sau khi gắn link cho bài cũ, hoặc bấm **Đối chiếu lại từ đầu**.
- `lay` (lấy ảnh) luôn đọc thẳng đúng mẫu đó trên website, không dùng ảnh trong bản lưu.

**Trên web** (`hoiSpWeb`, `moSpWeb` trong `dashboard/public/san-pham.js`): vào màn Bài website thì lấy bản lưu và hiện ngay. Mở đúng tab thì hỏi phần mới ở phía sau, cách nhau ít nhất 5 phút; danh sách đang xem giữ nguyên tới khi có kết quả. Rời màn rồi quay lại không hỏi gì. Trình duyệt không lưu gì, máy nào mở cũng thấy cùng bản lưu.

## Lúc lấy một mẫu
1. `Ảnh: danh sách` → `Ảnh: tải` (tối đa `maxPhotos` ảnh, chép từ node Cấu hình của bot) → `Ảnh: kiểm`: đọc mấy byte đầu để chắc là ảnh thật, dưới 10 MB.
2. `Ảnh: dấu vân tay` (MD5) → ảnh đã có trên R2 thì dùng lại, không lưu trùng. Ảnh mới lưu `inbox/YYYY/MM/sp<số sản phẩm>-<số ảnh>.<đuôi>`.
3. Ghi `content_inbox`: mỗi ảnh một dòng `photo` và một dòng `link` (tên, link sản phẩm). `media_group` = `web:sp<số sản phẩm>-<lần>`, `msg_id` = `<chat>:<9e12 + sản phẩm × 100000 + lần × 100 + thứ tự>`. Bấm hai lần liền nhau ra cùng `msg_id` nên vẫn một bộ.
4. Trả `{ ok, bo, anh, thieu }`. Bộ đó đi tiếp đúng đường của bộ ảnh thường: soạn, bản nháp, duyệt, đăng.

Giá không ghi vào bộ: lúc soạn, bot tự đọc giá đang bán, giá gốc trên opalina.vn (`code/gia-web.js`, RUNBOOK §B2). Thẻ sản phẩm và danh sách ghi “giá gốc …, đang giảm …%”, tính cùng một cách (`spGia`, node `Web: giá phân loại`).

Khóa R2 chỉ nằm ở `content_inbox.r2_key`, `raKho` đã đếm chỗ này nên `/don` không cần khai thêm.

## Gọi workflow này
Đầu vào `{ viec, chat_id, product_id, trang, xem_page, web, quet }`. `quet` = `luu`, `moi`, `het`, bỏ trống thì tự chọn theo bảng trên. Bốn việc:
| `viec` | Trả về |
|---|---|
| `menu` | `{ chat_id, reply, ban_phim }`, mỗi trang 7 mẫu |
| `mau` | Thẻ một sản phẩm, cùng dạng trên. Không đọc Facebook cho nhanh, trừ khi `xem_page` = `1` (mẫu ⚠️, cần link bài giống nó) |
| `lay` | `{ ok: true, bo, ten, anh, thieu }` hoặc `{ ok: false, loi }`: `khong_co`, `khong_anh`, `dang_ban`, `tai_anh`, `web_loi`, `chat_la` |
| `dsweb` | `{ ok, loi, sp: [...], quet, quetLuc, hetLuc }` (vừa quét kiểu nào, giờ quét, giờ đọc lại từ đầu), không có token hay mã chat của người khác |

`web: '1'` là lệnh từ dashboard: chỉ nhận chat đã từng dùng bot.

## Sửa, thử, đẩy
```bash
node n8n/san-pham-web/build.mjs && node scripts/gen-node-doc.mjs
node --test scripts/test-san-pham-web.mjs
```
- Thử thật trong máy: `scripts/may-thu/kb13.mjs sp`. Thử trang bằng trình duyệt: `xem-sp.mjs` rồi `kb-sp.cjs` cùng thư mục.
- Đẩy bằng `scripts/n8n-push-link.js` (`await dblPush()`), cùng script với Đồng bộ link. Script tự tìm bảng `content_quet`, chưa có thì tạo. Bật **trước** bot và cổng quản lý.
- Đổi tên workflow thì đổi cả trong `n8n-push.js` và `n8n-push-dashboard.js`, vì hai script đó tìm theo tên.
- `cheo.js` nằm trong bot, cổng đọc và workflow này. `link.js`, `clip.js` nằm trong Đồng bộ link và workflow này.

## Khi lỗi
| Hiện tượng | Kiểm |
|---|---|
| `/chuafb` báo "Kiểm tra workflow…", tab báo đang tắt | Workflow này có đang Publish không |
| "Facebook không trả danh sách bài" | Token Page trong `fb_pages` (workflow CSKH cập nhật). Danh sách vẫn dùng được, chỉ thiếu phần so với bài đăng tay |
| "Không tải được ảnh nào" | Mở link sản phẩm xem ảnh có hiện không; sau đó xem node `Ảnh: tải`, `R2: lưu ảnh` |
| Mẫu đã đăng mà vẫn nằm trong Chưa đăng Page | Bài trên Page không có link sản phẩm và lời không giống tên mẫu. Gắn link cho bài đó ở màn Gắn link thì mẫu tự chuyển nhóm |
| Vừa xóa hay sửa tay một bài cũ trên Page mà trạng thái chưa đổi | Bấm **Đối chiếu lại từ đầu** ở tab Bài opalina.vn |
| Nghi bản lưu sai | Bấm **Đối chiếu lại từ đầu**: mọi dòng được đọc và ghi lại. Không cần xóa bảng |
