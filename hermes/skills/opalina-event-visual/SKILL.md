---
name: opalina-event-visual
description: Thiết kế/trang trí ảnh sản phẩm trang sức Opalina theo dịp lễ (lịch "Đẩy sales" của telebot-shop) bằng model ảnh Codex trên 9router (cx/gpt-image-2.6-flare), giữ nguyên sản phẩm. Dùng khi được yêu cầu làm ảnh Tết, Valentine, 8/3, 20/10, Trung thu, Giáng sinh, ngày đôi… cho một mẫu Opalina, hoặc sửa nhẹ ảnh sản phẩm để đăng Page.
version: 1.0.0
author: Opalina (Lê Quốc Thái)
metadata:
  hermes:
    tags: [opalina, image, event, jewelry, 9router, codex]
    related_skills: [opalina-fb-content]
---

# Opalina · Ảnh sản phẩm theo dịp

Luồng tự động (n8n Content Studio) **không cần** skill này: n8n gọi thẳng model ảnh với cùng bộ prompt để ít tốn token và chạy ổn định. Skill này dành cho lúc anh nhờ Hermes làm ảnh trực tiếp (chat Telegram/Zalo với Hermes) hoặc khi cần sửa bộ prompt.

## Nguyên tắc số 1: không đổi sản phẩm
Ảnh bán hàng phải đúng mẫu thật: cùng hình dáng, đá, màu, tông kim loại (bạc/bạch kim không được thành vàng), kích thước, số chi tiết. Giữ bố cục và góc chụp gốc; ảnh đeo trên người thì giữ người. Không thêm chữ, logo, tay, người. Trang trí chỉ ở **mép ảnh**, sản phẩm nét.

Bản prompt n8n đang dùng: `n8n/content-studio/code/41-anh-chuan-bi.js` (sửa ở đó và ở đây cho giống nhau).

## Gọi model
`POST http://192.168.1.201:20128/v1/images/generations?response_format=b64_json` (header Authorization của 9router)
```json
{"model":"cx/gpt-image-2.6-flare","prompt":"<PROMPT>","image":"data:image/jpeg;base64,<ẢNH GỐC>","size":"1024x1024 | 1024x1536 (ảnh dọc) | 1536x1024 (ảnh ngang)","quality":"medium","output_format":"jpeg","response_format":"b64_json"}
```
Lỗi hoặc không có ảnh → thử `cx/gpt-image-2.5`. Vẫn lỗi → dùng ảnh gốc, báo lại. Mỗi lần ~10–15 giây.

## Prompt
```
Lightly retouch this jewelry photo for the Opalina Facebook Page. Keep the jewelry EXACTLY identical: same shape, stones, colors, silver/platinum metal tone, size, number of pieces, chain and every detail; do not redesign, re-color, duplicate, crop off or hide any part of it. Keep the original composition, camera angle and framing; if a person is wearing the jewelry, keep the person and pose unchanged. Background and styling: <SCENE>. Balance exposure and white balance, keep the natural sparkle, jewelry in sharp focus. Do not add text, letters, logos, watermarks, hands or people.
```
`<SCENE>` lấy theo khóa dịp trong `references/theme-kit.json` (cùng file với repo `data/theme-kit.json`). Mặc định (không theo dịp) dùng khóa `light`.

## Dịp nào đang tới?
Lịch dịp lấy từ telebot-shop (`src/campaigns.js`, menu Đẩy sales › Lịch lễ & sự kiện sắp tới), bản chép ở `references/occasions.md`. Trong 7 ngày trước ngày bắt đầu một dịp "major"/"double" thì dùng dịp đó.

## Kiểm ảnh trước khi giao
- So với ảnh gốc: đếm đá, nhìn tông kim loại, dây/khóa. Sai → làm lại 1 lần với `quality: high`, vẫn sai thì dùng ảnh gốc.
- Không có chữ/logo lạ trong ảnh.
