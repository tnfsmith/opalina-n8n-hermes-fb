---
name: opalina-event-visual
description: Chỉnh ảnh bìa trang sức Opalina, giữ đúng sản phẩm.
version: 1.1.0
license: UNLICENSED
author: Lê Quốc Thái (Opalina), Hermes Agent
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [opalina, image, event, jewelry, 9router, codex]
    related_skills: [opalina-fb-content]
---

# Opalina · Ảnh sản phẩm theo dịp

Luồng tự động (n8n Content Studio) **không cần** skill này: n8n gọi thẳng model ảnh với cùng bộ prompt để ít tốn token và chạy ổn định. Skill này dành cho lúc anh nhờ Hermes làm ảnh trực tiếp (chat Telegram/Zalo với Hermes) hoặc khi cần sửa bộ prompt.

## When to Use · Khi dùng
Dùng cho bìa bài ảnh, album hoặc ảnh theo dịp. Không biến ảnh đeo thành ảnh trải phẳng. Bài video độc lập không sửa ảnh và không gắn bìa ảnh làm khung hình video.

## Nguyên tắc số 1: không đổi sản phẩm
Ảnh bán hàng phải đúng mẫu thật: cùng hình dáng, đá, màu, tông kim loại (bạc/bạch kim không được thành vàng), kích thước, số chi tiết. Giữ bố cục và góc chụp gốc; ảnh đeo trên người thì giữ người. Không thêm chữ, logo, tay, người. Trang trí chỉ ở **mép ảnh**, sản phẩm nét.

Bản prompt n8n đang dùng: `n8n/content-studio/code/41-anh-chuan-bi.js` (sửa ở đó và ở đây cho giống nhau).

## Gọi model
`POST http://192.168.1.201:20128/v1/images/generations?response_format=b64_json` (header Authorization của 9router)
```json
{"model":"cx/gpt-image-2.6-flare","prompt":"<PROMPT>","image":"data:image/jpeg;base64,<ẢNH GỐC>","size":"1024x1024 | 1024x1536 (ảnh dọc) | 1536x1024 (ảnh ngang)","quality":"high","output_format":"jpeg","response_format":"b64_json"}
```
Lỗi hoặc không có ảnh → thử `cx/gpt-image-2.5`. Vẫn lỗi → dùng ảnh gốc, báo lại.

## Điểm nhấn thị giác
1. Xác định vùng trống ở mép đối diện điểm nặng của ảnh. Giữ nguyên da, vải, bóng phản chiếu trên sản phẩm, dây, khóa, hạt và mọi chi tiết. Nếu không có vùng trống, chỉ cân ánh sáng nền.
2. Vẽ một cung ánh xà cừ đứt nét, lệch trục, kết bằng hai chấm sáng thuôn nhỏ kiểu cọ. Lấy màu từ ảnh, không vẽ thành hạt ngọc giả. Dịp lễ chỉ dùng một chi tiết gợi mùa cùng nét cọ, không phủ khung, chữ, nhũ hoặc hoa lên sản phẩm.
3. Chỉ chỉnh bìa. Giữ góc thứ hai nguyên gốc để khách đối chiếu. Kiểm thumbnail và ảnh phóng to trước duyệt.

## Prompt
```
Lightly retouch this jewelry photo for the Opalina Facebook Page. Keep the jewelry EXACTLY identical: same shape, stones, colors, silver/platinum metal tone, size, number of pieces, chain and every detail; do not redesign, re-color, duplicate, crop off or hide any part of it. Keep the original composition, camera angle and framing; if a person is wearing the jewelry, keep the person and pose unchanged. Background and styling: <SCENE>. Balance exposure and white balance, keep the natural sparkle, jewelry in sharp focus. Art direction: one asymmetric editorial accent confined to empty outer background. Use a fine, broken mother-of-pearl light arc with two tiny tapered brush glints at one end, like a hand-drawn flourish. Echo a color already present; use grazing side-light and soft negative space for depth. For a holiday, weave the accent into a single seasonal motif, not a second frame. Never overlay the skin, face, jewelry, clasp, thread or reflections on the product. No added gems, beads, false sparkle on stones, borders or confetti. If no clear space exists, leave it untouched. Do not add text, letters, logos, watermarks, hands or people.
```
`<SCENE>` lấy theo khóa dịp trong `references/theme-kit.json` (cùng file với repo `data/theme-kit.json`). Mặc định (không theo dịp) dùng khóa `light`.

## Dịp nào đang tới?
Lịch dịp lấy từ telebot-shop (`src/campaigns.js`, menu Đẩy sales › Lịch lễ & sự kiện sắp tới), bản chép ở `references/occasions.md`. Trong 7 ngày trước ngày bắt đầu một dịp "major"/"double" thì dùng dịp đó.

## Kiểm ảnh trước khi giao
- So với ảnh gốc: đếm đá, nhìn tông kim loại, dây/khóa. Sai → làm lại 1 lần với `quality: high`, vẫn sai thì dùng ảnh gốc.
- Không có chữ/logo lạ trong ảnh.