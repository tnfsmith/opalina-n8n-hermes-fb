# Chọn model ảnh (21/12/2026)

## Model có trên 9router (`GET /v1/models/image`, nhóm `cx/` = tài khoản Codex Business)
`cx/gpt-image-2.5`, `cx/gpt-image-2.5-flare`, `cx/gpt-image-2.5-sunburst`, `cx/gpt-image-2.6-flare`, `cx/gpt-image-2.6-sunburst`, `cx/gpt-image-2`, `cx/gpt-image-1.5`, `cx/gpt-6-sol-image`.
Gọi: `POST http://192.168.1.201:20128/v1/images/generations?response_format=b64_json`, trường `image` nhận data URL base64 (sửa ảnh), `size`, `quality`, `output_format`.
Lưu ý: `/v1/models` (model chat) **không** liệt kê model ảnh; phải gọi `/v1/models/image`.

## Cách thử
Ảnh thật: bông tai nụ Moissanite xanh lá 4 li (#1525), nền đá, chụp nghiêng. Prompt: giữ nguyên trang sức, chỉ làm sạch nền kem/ngà, bóng mềm, cân sáng. Sau đó thử thêm bản Giáng sinh (cành thông, quả đỏ, đèn bokeh ở mép).

| Model | Giữ sản phẩm | Theo đúng yêu cầu nền | Tông kim loại | Ghi chú |
|---|---|---|---|---|
| **cx/gpt-image-2.6-flare** | ✅ đúng đá, chấu, khóa | ✅ nền sạch, Giáng sinh tinh tế ở mép | ✅ giữ bạc | **Chọn làm mặc định** |
| cx/gpt-image-2.6-sunburst | ✅ | ✅ | ⚠️ ngả vàng ấm | bạc S925 xi bạch kim dễ bị trông như vàng |
| cx/gpt-image-2.5 | ✅ | ✅ | ✅ | tốt, hơi đậm trang trí → **dự phòng** |
| cx/gpt-image-2 | ✅ | ❌ giữ nguyên nền đá | ✅ | không theo yêu cầu đổi nền |
| cx/gpt-6-sol-image | ✅ | ⚠️ giữ một phần nền đá | ✅ | ổn, kém flare |

Thời gian: ~7–12 giây/ảnh trong lượt so sánh; trong workflow ~35 giây (ảnh gốc lớn, đo lúc còn quality medium; nay đang chạy `imageQuality: 'high'`).

## Bài học khi chạy workflow
- Ảnh đã thiết kế sẵn (ảnh đeo trên người + banner chữ) bị model dựng lại thành ảnh trải phẳng vì prompt cũ có "no people". Prompt mới giữ bố cục, góc chụp và người mẫu nếu có (`code/41-anh-chuan-bi.js`). Tốt nhất vẫn là gửi **ảnh chụp sản phẩm thô**, không gửi banner đã có chữ.
- Kích thước ra: theo hướng ảnh gốc (dọc 1024x1536, ngang 1536x1024, còn lại 1024x1024), đọc từ header PNG/JPEG (`code/42-anh-data-url.js`).
- Chỉ sửa **ảnh bìa** (ảnh đầu tiên). Các ảnh sau đăng nguyên gốc. Bản sửa được cache theo chế độ (`light`, `event_<dịp>`) trong `media_json`, bấm đổi qua lại không gọi model lại.
- Không bao giờ để model vẽ chữ/logo: chữ AI hay sai chính tả. Từ 22/12 logo được đóng bằng code (`code/ve-bia.js`) sau khi có ảnh, ở góc ít chi tiết nhất; prompt chỉ dặn model chừa một góc trống.
- Bìa ghép và tiêu đề theo dịp vẽ bằng JS từ chính điểm ảnh gốc (không qua model), khổ 1080×1350, ~0,3–0,7 giây.
