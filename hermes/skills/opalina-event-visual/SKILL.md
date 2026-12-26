---
name: opalina-event-visual
description: Ảnh bìa trang sức Opalina theo dịp lễ Việt Nam, nhiều kiểu trang trí sang trọng, có logo, dải giá đúng số, giữ đúng sản phẩm.
version: 2.6.0
license: UNLICENSED
author: Lê Quốc Thái (Opalina), Hermes Agent
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [opalina, image, event, cover, logo, jewelry, 9router, codex]
    related_skills: [opalina-fb-content]
---

# Opalina · Ảnh sản phẩm theo dịp

**Phiên bản skill: 2.6.0.** Ai hỏi đang dùng bản nào thì trả lời đúng số này.

Luồng tự động (n8n Content Studio) **không cần** skill này: n8n gọi thẳng model ảnh với cùng bộ prompt để ít tốn token và chạy ổn định. Skill này dành cho lúc anh nhờ Hermes làm ảnh trực tiếp (chat Telegram/Zalo với Hermes) hoặc khi cần sửa bộ prompt.

## When to Use · Khi dùng
Dùng cho bìa bài ảnh, album hoặc ảnh theo dịp. Không biến ảnh đeo thành ảnh trải phẳng. Bài video độc lập không sửa ảnh và không gắn bìa ảnh làm khung hình video.

## Nguyên tắc số 1: không đổi sản phẩm
Ảnh bán hàng phải đúng mẫu thật: cùng hình dáng, đá, màu, tông kim loại (bạc/bạch kim không được thành vàng), kích thước, số chi tiết. Giữ bố cục và góc chụp gốc; ảnh đeo trên người thì giữ người. Model ảnh không được thêm chữ, logo, tay, người. Trang trí chỉ ở **mép ảnh**, sản phẩm nét.

## Nguyên tắc số 2: bìa nào cũng có logo Opalina
Logo do n8n đóng lên **sau** khi có ảnh (không nhờ model vẽ chữ hay logo). Logo nằm ở góc trống nhất, nhỏ (khoảng 18–24% bề ngang), bản sáng trên nền tối và bản tối trên nền sáng. Bốn góc đều có chi tiết thì nối một dải nền nhỏ bên dưới ảnh để đặt logo, không bao giờ đè lên sản phẩm. Dựng bìa hỏng thì bản xem trước ghi rõ "ẢNH BÌA CHƯA CÓ LOGO" để chủ shop không duyệt nhầm. Tệp logo: `data/logo.json` (sinh từ logo PNG trên opalina.vn).

Bản prompt n8n đang dùng: `n8n/content-studio/code/41-anh-chuan-bi.js` (sửa ở đó và ở đây cho giống nhau).

## Bìa ghép = ảnh mới + đủ ảnh gốc
Khi chủ shop gửi nhiều ảnh và nhờ "ghép làm bìa" (nút 🧩 Bìa ghép, 📰 Ghép tạp chí, 🎉 Ghép lễ hội, hoặc lời nhắn có chữ ghép/collage/bìa ghép), hiểu là:
- Tạo **một ảnh bìa mới** ghép 2–5 ảnh của cùng mẫu, rồi đăng **bìa mới đứng đầu + toàn bộ ảnh gốc** phía sau (Facebook tối đa 10 ảnh). Không thay ảnh gốc thứ nhất, không bỏ ảnh nào. Bản xem trước ghi "Sẽ đăng N ảnh: 1 bìa mới + M ảnh gốc".
- Bìa ghép vẽ bằng JS trong n8n (`code/ve-bia.js`), dùng chính điểm ảnh của ảnh gốc: giữ nguyên tỷ lệ từng ảnh, không cắt sản phẩm, không chồng ảnh, không gửi cho model vẽ lại trang sức. Khổ 1080×1350 (4:5, đẹp nhất trên bảng tin).
- Ba bố cục, bố cục nào cũng theo dịp đang tới (20 dịp trong `data/cover-kit.json`):
  - **Thiệp sang trọng** (`pair`): nền màu dịp, khung chỉ kim mảnh, tiêu đề chữ thư pháp, dòng "TRANG SỨC BẠC S925 · NGỌC TRAI · ĐÁ QUÝ".
  - **Tạp chí** (`pair_tapchi`): nền chia hai mảng, ảnh lớn bên trái, tiêu đề đặt dưới như bìa tạp chí.
  - **Lễ hội** (`pair_lehoi`): nhiều trang trí hơn, ảnh có viền trắng như ảnh in, vẫn chừa khoảng thở quanh sản phẩm.
- Ảnh trùng góc, khác mẫu, hoặc chỉ có một ảnh thì giữ bìa đơn. Lỗi dựng thì dùng ảnh gốc và báo rõ.

## Kiểu trang trí theo dịp (🎀)
Mỗi dịp có 5 đến 9 kiểu, tổng cộng 130 lựa chọn, danh sách đầy đủ ở `references/kieu-trang-tri.md`. Ví dụ Tết Nguyên Đán: Hoa mai, hoa đào · Bánh chưng, bánh tét · Dân gian ngày Tết · Lì xì, đồng tiền lộc · Cành quất trĩu quả · Sơn mài vàng son.
- Bố cục và kiểu là hai lựa chọn riêng, ghép được với nhau. `image_mode` lưu dạng `<bố cục>.<mã kiểu>`, ví dụ `pair_lehoi.banhtet`. Không có đuôi thì dùng kiểu đầu tiên của dịp.
- Bản nháp mới lấy kiểu **ít dùng nhất trong 60 ngày** của dịp, đổi luôn bố cục, dùng hết các kiểu rồi mới quay lại. Chủ shop chọn kiểu nào được dùng cho dịp nào ở màn Style theo dịp (https://content.opalina.vn/#/style) hoặc lệnh `/style`, và tạo thêm kiểu mới ở đó; kiểu đang tắt thì không tự lấy, trừ khi chủ shop gọi tên. Chủ shop đổi bằng nút **🎀 Trang trí** hoặc gõ tên kiểu: "trang trí bánh chưng bánh tét", "kiểu dân gian ngày Tết", "nền dải ngọc trai". Kiểu riêng của một dịp thì bìa chuyển hẳn sang dịp đó.
- Câu tả sản phẩm không phải lệnh trang trí: "nhẫn hoa hồng", "mặt trái tim" không đổi bìa.
- Hình vẽ bằng JS (`code/hoa-tiet.js`, `code/ve-bia.js`), chỉ nằm ở mép và góc, không che ảnh, chữ, dải giá, logo. Cùng mã kiểu có câu bối cảnh tiếng Anh cho model ảnh ở bìa đơn.
- Đúng phong tục: mai vàng và bánh tét của miền Nam, đào hồng và bánh chưng của miền Bắc; không dùng nền trắng đen hay cúc trắng cho Tết; Vu Lan dùng sen và hoa hồng, tông trầm; không in cờ, không đùa về lịch sử ở 30/4 và 2/9. Chi tiết từng dịp: skill `opalina-fb-content`, `references/dip-le.md`.
- **Thêm kiểu mới:** thêm dòng vào `kieu` của dịp trong `data/theme-kit.json` (`ma`, `ten`, `tu`, `scene`), vẽ hàm cùng mã trong `code/hoa-tiet.js`, tiêu đề ở `data/cover-kit.json`, chữ mới thì chạy `scripts/gen-cover-font.py`, rồi build và chạy test (test vẽ thử mọi dịp × mọi kiểu).

## Bìa khi chuyển bài sang dịp mới
Bài của dịp vừa hết được viết lại cho dịp kế tiếp (luật chữ: skill `opalina-fb-content`, mục Chuyển bài của dịp vừa hết sang dịp mới). Phần bìa:
- **Dựng lại từ ảnh gốc,** không bao giờ sửa trên bìa cũ: bìa cũ đã có cây thông, quả châu, tiêu đề và logo của dịp trước.
- Bìa ghép vẫn là bìa ghép, bìa đơn vẫn là bìa đơn; đổi kiểu trang trí, bố cục (thiệp, tạp chí, lễ hội), tiêu đề, bảng màu sang dịp mới. Nhiều bài chuyển cùng lúc thì mỗi bìa lấy kiểu **ít dùng nhất** trong các bài cùng dịp, hết các kiểu của dịp rồi mới lặp lại. Bài clip không có bìa nên không tính. Năm mới có 8 kiểu, xem `references/kieu-trang-tri.md`.
- Dải giá in **đúng con số cũ**: giá khách trả, giá gốc, phần trăm. Mẫu dải đã chọn tay thì giữ, chưa chọn thì theo kiểu trang trí mới. Hạn cũ đã qua thì không in.
- Clip giữ nguyên, không có bìa. Dựng bìa hỏng thì bài dùng ảnh gốc và nằm ngoài lịch cho tới khi bìa được làm lại.
- Bìa phải đọc đúng suốt đợt bán: Năm mới còn bán tới 9/1 nên không in số đếm ngược hay ngày 31/12.

## Dải giá và nhãn ưu đãi trên bìa
Ghi chú có giá kèm ưu đãi hoặc có nhãn (sale, hot, flash sale, siêu khuyến mãi, ngày đôi 1.1, black friday, tri ân khách hàng, tạ ơn, khai trương, nhãn tự đặt) thì n8n **tự vẽ** dải giá lên bìa bằng JS (`dealBar`, `addDeal` trong `code/ve-bia.js`): con dấu mang con số lớn, nhãn, giá khách trả, giá gốc gạch ngang, con số còn lại, hạn.
- **Mẫu đang giảm trên opalina.vn (chốt 26/12/2026):** ghi chú không có giá thì bìa vẫn **phải có dải giảm giá**, lấy giá đang bán, giá gốc và phần trăm từ web, nhãn SALE theo tên dịp. Mẫu nhiều phân loại lấy giá phân loại rẻ nhất thì giá in có chữ “TỪ”. Anh Thái gõ `bỏ sale` thì mới bỏ dải.
- **Luật giá** (chủ shop chốt 22/12/2026): số tiền gõ là giá khách trả, phần trăm gõ là phần trăm in ra, giá gốc tính ngược. `3tr 30%` in 3.000.000đ, giá gốc 4.290.000đ, giảm 30%. **Không bao giờ in phần trăm khác con số chủ shop đã gõ.**
- **Con dấu:** tiết kiệm từ 500.000đ trở lên thì in số tiền ("GIẢM 1,29 TRIỆU"), ít hơn thì in phần trăm ("GIẢM 30%"). Con số kia nằm trong nhãn nhỏ bên phải.
- **Mẫu dải:** 16 mẫu, trong đó hai mẫu nhìn xuyên xuống nền bìa (Kính mờ trong suốt, Trong suốt viền vàng). Mỗi dịp và mỗi kiểu trang trí tự có một mẫu hợp màu; Vu Lan, 20/11, Ngày của Mẹ dùng mẫu nhã. Chủ shop đổi bằng nút **🏷 Dải giảm giá** hoặc gõ: "dải trong suốt", "dải xanh rêu", "dải tự chọn". Danh sách: [dai-giam-gia.md](references/dai-giam-gia.md).
- **Combo:** con dấu, giá lớn, giá gốc và phần trăm là của cả bộ; dải cao thêm một hàng ghi "COMBO 2 MÓN" và giá, mức giảm từng món. Một món thì dải như thường.
- Bìa ghép: chừa sẵn một dải phía dưới, ảnh không chạm vào. Bìa đơn: nối thêm dải bên dưới ảnh. **Không bao giờ in lên ảnh sản phẩm.**
- Không nhờ model ảnh vẽ chữ, giá hay nhãn giảm giá: model hay viết sai số.
- Số trên bìa và số trong bài lấy từ cùng một nguồn (`code/uu-dai.js`) nên luôn khớp. Bản nháp soạn theo luật cũ được tính lại và dựng lại bìa khi mở ra.
- Đổi giá, nhãn hoặc kiểu trang trí bìa ghép không gọi lại model ảnh.

## Gọi model cho bìa đơn
`POST http://192.168.1.201:20128/v1/images/generations?response_format=b64_json` (header Authorization của 9router)
```json
{"model":"cx/gpt-image-2.6-flare","prompt":"<PROMPT>","image":"data:image/jpeg;base64,<ẢNH GỐC>","size":"1024x1024 | 1024x1536 (ảnh dọc) | 1536x1024 (ảnh ngang)","quality":"high","output_format":"jpeg","response_format":"b64_json"}
```
Lỗi hoặc không có ảnh → thử `cx/gpt-image-2.5`. Vẫn lỗi → dùng ảnh gốc (vẫn đóng logo), báo lý do trong bản xem trước.

## Điểm nhấn thị giác
1. Xác định vùng trống ở mép đối diện điểm nặng của ảnh. Giữ nguyên da, vải, bóng phản chiếu trên sản phẩm, dây, khóa, hạt và mọi chi tiết. Nếu không có vùng trống, chỉ cân ánh sáng nền.
2. Vẽ một cung ánh xà cừ đứt nét, lệch trục, kết bằng hai chấm sáng thuôn nhỏ kiểu cọ. Lấy màu từ ảnh, không vẽ thành hạt ngọc giả. Dịp lễ chỉ dùng một chi tiết gợi mùa cùng nét cọ, không phủ khung, chữ, nhũ hoặc hoa lên sản phẩm.
3. Chỉ chỉnh bìa. Ảnh nhấn thay ảnh gốc thứ nhất; ảnh dịp lễ và bìa ghép là ảnh thêm, mọi ảnh gốc vẫn đăng sau đó. Kiểm thumbnail và ảnh phóng to trước duyệt.

## Prompt
Giống hệt `code/41-anh-chuan-bi.js`. Phần đầu và cuối chung, giữa đổi theo chế độ:
```
Retouch this jewelry photo for the Opalina Facebook Page. Keep the jewelry EXACTLY identical: same shape, stones, colors, silver/platinum metal tone, size, number of pieces, chain and every detail; do not redesign, re-color, duplicate, crop off or hide any part of it. Keep the original composition, camera angle and framing; if a person is wearing the jewelry, keep the person and pose unchanged. Background and styling: <SCENE>. Balance exposure and white balance, keep the natural sparkle, jewelry in sharp focus. <ART DIRECTION> Never overlay the skin, face, jewelry, clasp, thread or reflections on the product. No added gems, beads, extra jewelry or false sparkle on stones. Keep one outer corner calm and uncluttered for a small brand mark that will be added later. Do not add text, letters, logos, watermarks, hands or people.
```
`<ART DIRECTION>` cho ✨ Ảnh nhấn (`light`):
```
Art direction: one asymmetric editorial accent confined to empty outer background. Use a fine, broken mother-of-pearl light arc with two tiny tapered brush glints at one end, like a hand-drawn flourish. Echo a color already present; use grazing side-light and soft negative space for depth. If no clear space exists, leave it untouched.
```
`<ART DIRECTION>` cho 🎨 Ảnh dịp lễ (`event`):
```
Art direction: a finished holiday campaign cover, clearly festive at first glance, not a plain snapshot. Build the scene in three depths: a soft out-of-focus foreground motif entering from one or two corners, the untouched product sharp in the middle, a luminous decorated background with large creamy bokeh. Use one rich color story taken from the setting, real materials (velvet, silk, pine, petals, paper, candlelight), directional warm light and believable contact shadows. Decorate the surroundings generously but arrange everything around the product with clear breathing room.
```
Không theo dịp lễ mà chọn 🎨 với một kiểu trang trí: thay "holiday campaign cover, clearly festive at first glance" bằng "luxury brand campaign cover".
`<SCENE>` lấy từ kiểu trang trí đang chọn (`kieu[].scene`), không có thì `scene` của dịp, trong `references/theme-kit.json` (cùng file với repo `data/theme-kit.json`). Mặc định (không theo dịp) dùng khóa `light`.

## Dịp nào đang tới?
Lịch dịp lấy từ telebot-shop (`src/campaigns.js`, menu Đẩy sales › Lịch lễ & sự kiện sắp tới), bản chép ở `references/occasions.md`. Dịp âm lịch thêm ở `data/occasions-them.json` (Vía Thần Tài, Thất Tịch, Vu Lan). Trong 7 ngày trước ngày bắt đầu một dịp thì dùng dịp đó, dịp lớn (major) được ưu tiên. Cột bán từ, bán đến là đợt bán của dịp; hết đợt thì bài của dịp không đăng lại nữa mà chuyển sang dịp kế tiếp.

## Kiểm ảnh trước khi giao
- So với ảnh gốc: đếm đá, nhìn tông kim loại, dây/khóa. Sai → làm lại 1 lần với `quality: high`, vẫn sai thì dùng ảnh gốc.
- Con số trên dải giá đúng với điều chủ shop gõ; họa tiết đúng dịp, không che chữ, giá, logo.
- Không có chữ/logo lạ do model vẽ. Có đúng một logo Opalina ở góc, không đè sản phẩm.
