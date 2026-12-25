# Việc giao: sửa tiêu đề và nội dung sản phẩm đang bán, ngay từ bot và web

**Trạng thái: bước 1 đã xong và đang chạy (5 mẫu do bot đăng), PR #@PR. Chưa thử trên sản phẩm thật, chờ anh chọn mẫu.** Bước 2 (33 mẫu còn lại) chưa làm, chờ lời anh. Mô tả cách làm thật: AGENTS.md, DATA.md mục Bài website, `code/ban-sua.js`.

Lời anh, 25/12/2026: "Ghi nhận việc này vào trong bàn giao để Claude tài khoản khác thực hiện", cho câu hỏi "Anh có muốn sửa được tiêu đề và nội dung của sản phẩm đang bán ngay từ bot và web không? Hiện phải sửa trong WordPress."

Phần "Đề xuất" là cách làm em gợi ý sau khi đọc mã, đổi được. Phần "Luật" là điều anh đã chốt, không đổi.

## 1. Kết quả cần có
Mở một sản phẩm đã lên opalina.vn, trên Telegram hoặc content.opalina.vn:
1. Sửa tiêu đề, hoặc ghi điều cần sửa trong nội dung.
2. Bot soạn bản sửa. Khách **chưa thấy gì**, trang đang bán giữ nguyên.
3. Xem bản đang bán cạnh bản sửa: tiêu đề, mô tả ngắn, nội dung, SEO.
4. Bấm Cập nhật lên opalina.vn thì trang mới đổi. Hoặc viết lại, hoặc bỏ bản sửa.
5. Lỡ tay thì lấy lại được bản cũ.

## 2. Luật (anh đã chốt)
- Tiêu đề anh gõ giữ đúng từng chữ. Tên dáng trong mô tả thì AI không được đặt tên khác.
- Sửa tiêu đề thì nội dung bên trong phải khớp theo, và khớp với bài đã đăng trên Page. Không để tiêu đề một đằng, nội dung một nẻo.
- Bot có gì thì web có đó.
- Ghi đè trang khách đang xem: **mỗi lần đều do anh bấm nút xác nhận**. Bot không tự cập nhật, soạn xong cũng không tự đẩy.
- Việc này anh đã giao, nên làm xong và kiểm đạt thì tự bật n8n, gộp PR rồi báo. Riêng **thử trên một sản phẩm thật thì phải hỏi anh**: dùng mẫu nào, và anh bấm hay Claude bấm.

## 3. Đang bị chặn ở đâu
Bài web của sản phẩm đang bán có `status = web_posted`. Các chỗ đang dừng lại và chỉ sang WordPress:

| Tệp | Đang làm gì |
|---|---|
| `n8n/content-studio/code/100-web-chuan-bi.js` dòng 11 | Lệnh soạn lại (`w`) dừng khi `web_posted` |
| `code/126-web-tieu-de.js` dòng 6 | Nút ✏️ Sửa tiêu đề dừng |
| `code/99b-web-mo-bai.js` dòng 5 | 🌐 Xem bài website chỉ đưa link, có hai nút Ảnh và Danh mục |
| `code/104-web-chon-bai.js` dòng 13 | Nút đăng dừng ở "Đã đăng rồi" |
| `code/105-web-ke-hoach.js` | Sản phẩm `publish` thì coi là xong, không ghi gì |
| `dashboard/public/web.js`, `hopTieuDe` (dòng 87) | Ô Tiêu đề chỉ hiện link WordPress. Khung Bổ sung thông tin, soạn lại cũng không mở |
| `n8n/content-dashboard/code/lenh.js` dòng 14 | Bảng `xongWeb`: lệnh nào xong thì bài ở trạng thái nào |

Hai đường đã ghi được lên sản phẩm đang bán, chép theo cách làm của chúng:
- **Danh mục (`wc`)**: đọc sản phẩm từ WordPress, hỏi lại, `PUT wc/v3/products/<id>` đúng một trường, đọc câu trả lời để kiểm, rồi mới ghi bảng. `124-web-danh-muc.js`, `125-web-danh-muc-len.js`, node `WP: đổi danh mục`.
- **Ảnh, clip (`wu`)**: `104` → `105` → `106` với `_act = 'wu'`, chỉ gửi `images` và video.

## 4. Đã kiểm ngày 25/12 (chỉ đọc)
- opalina.vn có 38 sản phẩm. **5 mẫu do bot đăng** (3180, 3223, 3233, 3239, 3248) có dòng bài web trong `content_posts`. Chữ trong mô tả và mô tả ngắn trên trang thật **trùng hết** với bản bot giữ trong `product_json`, tức chưa ai sửa tay.
- **33 mẫu còn lại** không có dòng nào trong bảng, bot không có ghi chú, ảnh gốc hay bài Facebook của chúng. 31 mẫu theo khung bài chuẩn; 2859 và 2740 viết kiểu khác.
- `product_json` có đủ `name`, `short`, `html`, `seo`, `alt`, nên so và lấy lại bản cũ được. Mỗi bài khoảng 7.000 ký tự HTML.
- Thuộc tính sản phẩm (chất liệu, đá, li, nguồn gốc, phân loại) không chứa tên dáng, nên đổi tiêu đề không cần đụng tới.
- Danh sách sản phẩm đọc công khai được: `https://opalina.vn/wp-json/wc/store/v1/products?per_page=100`.

## 5. Đề xuất cách làm

### Bước 1: 5 mẫu do bot đăng
**Giữ bản sửa riêng.** Không đổi `status` khỏi `web_posted`: đồng bộ link, ảnh, danh mục và cổng đọc đều dựa vào nó. Bản sửa nằm ở `meta_json.sua`, ví dụ `{ P, notes, luc, nen }`; `nen` là dấu của trang thật lúc bắt đầu sửa. Bản đang bán vẫn là `product_json` và `notes`.

**Soạn:** dùng lại nguyên đường soạn hiện có (`Web: chuẩn bị` → `Web: soát lời` → `Web: kiểm bài`), chỉ khác chỗ lưu. Không viết đường soạn thứ hai.

**Đọc trang thật trước.** Lấy sản phẩm từ `wc/v3/products/<id>` lúc bắt đầu sửa và ngay trước khi ghi. Trang thật khác bản bot giữ, tức anh đã sửa tay trong WordPress, thì nói rõ chỗ khác và hỏi trước khi thay. Khác `nen` lúc ghi thì dừng.

**Chỉ gửi đúng các trường này:** `name`, `description`, `short_description`, và ba meta `rank_math_title`, `rank_math_description`, `rank_math_focus_keyword`.

**Không gửi:** `slug`, `sku`, giá, tồn kho, `status`, `type`, `attributes`, phân loại, danh mục, ảnh. Đặc biệt:
- **Đường dẫn giữ nguyên** dù tiêu đề đổi. Bài trên Page, Google và link khách đã lưu đều trỏ vào đó.
- **SKU giữ nguyên**, vì đơn hàng và tồn kho gắn với nó.
- Ghi chú sửa mà làm đổi giá, li, loại đá, size hay SKU thì không lặng lẽ bỏ qua: báo phần đó phải sửa trong WordPress, và không để nội dung ghi khác với phân loại đang bán.

**Ghi xong đọc lại** sản phẩm, so từng trường. Khớp rồi mới chuyển bản sửa thành `product_json`, `notes`; bản trước cất vào `meta_json` (ví dụ `cuBan`, giữ 3 bản) để có nút **↩️ Lấy lại bản cũ**. Lấy lại cũng là một lần ghi đè, phải hỏi lại.

**Lệnh mới**, mã chưa ai dùng: `wn` cập nhật lời bài lên opalina.vn, `wh` bỏ bản sửa, `wr` lấy lại bản cũ. Khai ở `data/lenh-web.json` với `"bai": "web"`, `LABEL` trong `20-tg-doc-nut.js`, `Nút gì?` và `Dash? …` trong `build.mjs`, `VIEC` trong `dashboard/public/nut.js`, `xongWeb` trong `lenh.js`.

**Trên Telegram:** bài đã lên web có thêm ✏️ Sửa tiêu đề và 📝 Sửa nội dung. Bản sửa gửi kèm tệp HTML đọc trọn bài và danh sách "mục: cũ → mới" (`wKhac` đã có), nút ✅ Cập nhật lên opalina.vn, ♻️ Viết lại, ❌ Bỏ bản sửa.

**Trên web:** mở ô Tiêu đề và khung Bổ sung thông tin, soạn lại cho sản phẩm đang bán; có bản sửa thì hiện hai cột Đang bán và Bản sửa, nút cập nhật hỏi lại bằng `hoiLai`. Cổng đọc (`doc.js`) trả thêm bản sửa.

**Tin báo:** cập nhật xong thì báo vào kênh, kèm link sản phẩm.

### Bước 2: 33 mẫu còn lại
Không làm chung lần đầu. Đường soạn hiện bắt phải có bài Facebook của mẫu (`fb.draft_id`), mà các mẫu này không có, nên phải thêm bước lấy sản phẩm từ WordPress về thành một dòng bài web. Xong bước 1 thì báo anh, kèm đề xuất cho bước này. Với 2859 và 2740, soạn lại sẽ thay cả bố cục đang có, phải nói trước.

## 6. Thứ tự và đẩy
1. PR #48 sửa `web-chuan.js`, cùng đường soạn lại, đã bật và gộp tối 25/12. Lấy `main` mới nhất rồi mới làm.
2. Phải đẩy: bot, cổng đọc, cổng ra lệnh. Đồng bộ link, cổng soạn, quản lý, đồng bộ nguồn dự kiến không đổi. Xem `git diff --stat` các `workflow*.json` cho chắc.
3. Bật bot trước, rồi cổng đọc, cổng ra lệnh, gộp PR sau cùng để nút trên web chỉ hiện khi bot đã hiểu lệnh. Cách bật: [KINH-NGHIEM.md](../KINH-NGHIEM.md).

## 7. Kiểm trước khi bật
Test (`scripts/test-tu-lieu-web.mjs`, `dashboard/test/`) và kịch bản mới `scripts/may-thu/kb12.mjs` với WordPress giả:
- [x] Soạn bản sửa: WordPress giả không nhận lệnh ghi nào, `status` vẫn `web_posted`, `product_json` cũ còn nguyên.
- [x] Cập nhật: yêu cầu gửi đi chỉ có các trường ở mục 5; giá, SKU, tồn kho, đường dẫn, ảnh, danh mục, phân loại không đổi.
- [x] Tiêu đề giữ đúng từng chữ; nội dung, SEO không còn tên cũ; câu AI gọi sai dáng bị viết lại.
- [x] Trang thật đã bị sửa tay: bot báo và không ghi đè khi chưa được đồng ý.
- [x] WordPress lỗi giữa chừng: báo lỗi, bản sửa còn, trang đang bán không đổi, bấm lại được.
- [x] Bấm hai lần, hoặc bấm cả web và Telegram: chỉ ghi một lần.
- [x] Bỏ bản sửa, lấy lại bản cũ.
- [x] Ghi chú đổi giá, li, đá, size: có báo, không ghi sai lệch với phân loại.
- [x] Mẫu có phân loại (3223, 3248) và mẫu một giá (3180, 3233, 3239).
- [x] Ảnh, danh mục, gắn link, đăng mẫu mới vẫn chạy như cũ: `kb5`, `kb7`, `kb10`, `kb11`.
- [x] Trình duyệt: màn máy tính và điện thoại.

Thử thật lần đầu: xin lời anh, chọn một mẫu, xem trang công khai sau khi đổi. Trang có thể còn bản cũ vài phút nếu web dùng bộ nhớ đệm; chưa kiểm việc này.

## 8. Cần hỏi anh
Không chặn việc bắt đầu, nhưng hỏi trước khi bật:
1. Thử thật bằng mẫu nào trong 5 mẫu.
2. Có cần gõ sửa thẳng từng đoạn nội dung không, hay ghi yêu cầu rồi bot viết lại như bài chưa đăng là đủ. Em đề xuất làm cách thứ hai trước.
3. Có làm tiếp 33 mẫu còn lại không.

## 8b. Khác với đề xuất ban đầu
- `meta_json.sua` = `{ma, luc, P, notes, tay?, dodang?}`: không cần `nen`, vì trang thật được so thẳng với bản bot giữ, lúc soạn và ngay trước khi ghi.
- `wn` chỉ chạy khi mã bản sửa trên nút còn đúng, nên nút cũ không đẩy nhầm bản mới chưa đọc.
- WordPress trả lỗi thì bot vẫn đọc lại trang rồi mới kết luận. Ghi được một phần thì đánh dấu `dodang`, bấm lại là làm tiếp.
- Dữ liệu thật của 5 mẫu lộ ra ba chỗ, đã sửa: 3180 không có `hieu` nên bị rơi tên dáng; màu ngọc quay về câu chuẩn; tiêu đề dài làm tiêu đề SEO mất chữ Opalina và khóa nút cập nhật.

## 9. Quay lui
Publish lại bản bot, cổng đọc, cổng ra lệnh trước đó và Revert PR. Bản sửa đang chờ nằm trong `meta_json.sua`, bản bot cũ không đọc tới nên không ảnh hưởng. Sản phẩm đã cập nhật thì lấy lại bản cũ trước khi quay lui, vì bản bot cũ không có nút đó.
