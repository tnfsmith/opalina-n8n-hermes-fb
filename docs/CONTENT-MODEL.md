# Chọn model viết bài Facebook (22/12/2026)

## Đang dùng
`modelViet: 'cx/gpt-6.3-astra'` trong node **Cấu hình**, gọi thẳng 9router. Model này lỗi hoặc trả sai JSON thì bot tự chuyển sang Hermes (`opalina_cskh`, đang chạy `cx/gpt-5.6-terra`). Để `modelViet: ''` thì quay về chỉ dùng Hermes như trước.

## Cách so
Cùng một đề bài, một mẫu thật (lắc tay bạc, xà cừ đen và ngọc trai) gửi tới các model có trên 9router của Opalina bằng workflow tạm, so bằng cách đọc. Đề bài: [`so-model/de-bai.json`](so-model/de-bai.json). Một lượt mỗi model, nên đây là đánh giá cảm quan, không phải điểm số.

| Model | Nhận xét |
|---|---|
| **cx/gpt-6.3-astra** | Tự nhiên nhất, câu mở có hoàn cảnh, ấm, không bịa → **chọn** |
| cc/claude-opus-5-5 | Giọng giàu nhất, nhưng có một chi tiết tự nghĩ ra ("cỡ hạt đậu xanh"). Hợp khi có người đọc kỹ trước khi đăng |
| cx/gpt-6.2-sol | Rõ ràng, cụ thể, hơi hiền |
| cx/gpt-6.1-sol, cx/gpt-6.1-terra | Đúng ý nhưng khô |
| cx/gpt-5.6-terra | Bản trước đây: đủ ý, phẳng, hay dùng câu mẫu |
| ag/* | Không thử được: 9router báo tài khoản Antigravity thiếu projectId (lỗi 422), cần đăng nhập lại tài khoản đó trong 9router |

Bảng xếp hạng công khai cùng thời điểm (tiếng Anh, không đo tiếng Việt, chỉ để tham khảo): Arena Creative Writing 8/12/2026 có Claude Fable 5.2 và Gemini 4 Argon đứng đầu; bộ chấm truyện ngắn lechmazur/writing có GPT-6.3 Astra đứng đầu.

## Đổi model
Mở node Cấu hình trên n8n, sửa `modelViet`, lưu và Publish. Lần đẩy code sau giữ nguyên giá trị này. Muốn so lại: gửi `so-model/de-bai.json` tới model mới, đọc hai dòng đầu của bài trước.

## Giọng bài phụ thuộc đề bài nhiều hơn model
Phần nâng chất chính là đề bài mới (`code/30-soan-chuan-bi.js`): một ý duy nhất, thử 5 câu mở, đọc nhẩm thành tiếng, danh sách câu hỏng thường gặp, hai bài đạt để học nhịp. Sửa đề bài xong chạy `node scripts/gen-fb-skill.mjs` để skill Hermes khớp.
