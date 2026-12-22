---
name: opalina-event-visual
description: Ảnh bìa trang sức Opalina (bìa ghép, theo dịp, điểm nhấn) có logo, giữ đúng sản phẩm.
version: 1.4.0
license: UNLICENSED
author: Lê Quốc Thái (Opalina), Hermes Agent
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [opalina, image, event, cover, logo, jewelry, 9router, codex]
    related_skills: [opalina-fb-content]
---

# Opalina · Ảnh sản phẩm theo dịp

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
- Ba kiểu, kiểu nào cũng theo dịp đang tới (18 dịp trong `data/cover-kit.json`, có cả Tri Ân Khách Hàng và Mùa Tạ Ơn, ngày thường dùng `light` với tiêu đề "Dấu Ấn Tinh Tế"):
  - **Thiệp sang trọng** (`pair`): nền màu dịp, khung chỉ kim mảnh, tiêu đề chữ thư pháp, dòng "TRANG SỨC BẠC S925 · NGỌC TRAI · ĐÁ QUÝ", họa tiết dịp ở góc.
  - **Tạp chí** (`pair_tapchi`): nền chia hai mảng, ảnh lớn bên trái, tiêu đề đặt dưới như bìa tạp chí.
  - **Lễ hội** (`pair_lehoi`): nhiều trang trí hơn (dây đèn, hoa, pháo giấy theo dịp), ảnh có viền trắng như ảnh in, vẫn chừa khoảng thở quanh sản phẩm.
- Ảnh trùng góc, khác mẫu, hoặc chỉ có một ảnh thì giữ bìa đơn. Lỗi dựng thì dùng ảnh gốc và báo rõ.

## Dải giá và nhãn ưu đãi trên bìa
Ghi chú có giá kèm ưu đãi hoặc có nhãn (sale, hot, flash sale, siêu khuyến mãi, ngày đôi 1.1, black friday, tri ân khách hàng, tạ ơn, khai trương, nhãn tự đặt) thì n8n **tự vẽ** dải giá lên bìa bằng JS (`dealBar`, `addDeal` trong `code/ve-bia.js`): con dấu "-23%", nhãn, giá bán, giá niêm yết gạch ngang, số tiền tiết kiệm, hạn.
- Bìa ghép: chừa sẵn một dải phía dưới, ảnh không chạm vào. Bìa đơn: nối thêm dải bên dưới ảnh. **Không bao giờ in lên ảnh sản phẩm.**
- Không nhờ model ảnh vẽ chữ, giá hay nhãn giảm giá: model hay viết sai số.
- Số trên bìa và số trong bài lấy từ cùng một nguồn nên luôn khớp. Luật giá xem skill `opalina-fb-content`: `sale 30% 3tr` in 3.000.000đ, niêm yết 3.900.000đ, -23%.
- Đổi giá hoặc nhãn không gọi lại model ảnh: dùng lại ảnh đã trang trí rồi vẽ dải mới.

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
Art direction: a finished holiday campaign cover, clearly festive at first glance, not a plain snapshot. Build the season in three depths: a soft out-of-focus foreground motif entering from one or two corners, the untouched product sharp in the middle, a luminous decorated background with large creamy bokeh. Use one rich color story taken from the holiday, real materials (velvet, silk, pine, petals, paper, candlelight), directional warm light and believable contact shadows. Decorate the surroundings generously but arrange everything around the product with clear breathing room.
```
`<SCENE>` lấy theo khóa dịp trong `references/theme-kit.json` (cùng file với repo `data/theme-kit.json`). Mặc định (không theo dịp) dùng khóa `light`.

## Dịp nào đang tới?
Lịch dịp lấy từ telebot-shop (`src/campaigns.js`, menu Đẩy sales › Lịch lễ & sự kiện sắp tới), bản chép ở `references/occasions.md`. Trong 7 ngày trước ngày bắt đầu một dịp "major"/"double" thì dùng dịp đó.

## Kiểm ảnh trước khi giao
- So với ảnh gốc: đếm đá, nhìn tông kim loại, dây/khóa. Sai → làm lại 1 lần với `quality: high`, vẫn sai thì dùng ảnh gốc.
- Không có chữ/logo lạ do model vẽ. Có đúng một logo Opalina ở góc, không đè sản phẩm.
