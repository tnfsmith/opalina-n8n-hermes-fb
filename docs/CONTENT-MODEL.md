# Chọn model viết bài (22/12/2026, thêm bài website 25/12/2026)

## Bài Facebook đang dùng
`modelViet: 'cx/gpt-6.3-astra'` trong node **Cấu hình**, gọi thẳng 9router. Model này lỗi hoặc trả sai JSON thì bot tự chuyển sang Hermes (profile `opalina_cskh`). Để `modelViet: ''` thì quay về chỉ dùng Hermes như trước.

Hermes dùng **combo model LLM trên 9router** anh Thái tự host. Combo do anh Thái tự chỉnh trên máy Hermes và 9router; repo, n8n và dashboard không quyết định và không ghi tên model bên trong. n8n chỉ gọi Hermes bằng tên `opalina_cskh`.

## Bài website (từ 25/12/2026)
Bài sản phẩm cho opalina.vn có mục riêng: **Người viết bài website** trong Cài đặt của content.opalina.vn, khóa `modelWeb`. Mặc định `''` = Hermes, như trước nay. Soạn từ bot Telegram hay từ trang web đều theo mục này.

```
Web: gắn ảnh → Web: chọn người viết ┬ modelWeb trống → Hermes: viết bài web ─────────────┐
                                    └ có model → 9router: viết bài web → Web: bài 9router ┴→ Web: kiểm bài
                                                 (không dùng được → Hermes: viết bài web)
```
- Hai bên nhận **cùng đề bài và cùng hai ảnh**. Khung bài, giá, SKU, SEO, luật lọc câu do code giữ, nên đổi người viết không đổi khung.
- Bài 9router bị bỏ khi: không trả lời, báo lỗi, bị cắt giữa chừng, trả sai JSON, thiếu khóa đã hỏi (`code/101b-web-bai-9router.js`). Lúc đó Hermes viết thay và phần Xem lại ghi rõ lý do; không chặn đăng.
- Ai viết thì ghi vào `product_json.nguoi_viet`: hiện ở bản xem trước trên Telegram (✍️ Người viết) và mục Thông tin của bài trên web. Rỗng nghĩa là không ai trả lời được, bài dùng câu chuẩn.
- Chưa so các model bằng bài website. Nhận xét trong bảng dưới là từ bài Facebook.

## Cách so
Cùng một đề bài, một mẫu thật (lắc tay bạc, xà cừ đen và ngọc trai) gửi tới các model có trên 9router của Opalina bằng workflow tạm, so bằng cách đọc. Đề bài: [`so-model/de-bai.json`](so-model/de-bai.json). Một lượt mỗi model, nên đây là đánh giá cảm quan, không phải điểm số.

| Model | Nhận xét |
|---|---|
| **cx/gpt-6.3-astra** | Tự nhiên nhất, câu mở có hoàn cảnh, ấm, không bịa → **chọn** |
| cc/claude-opus-5-5 | Giọng giàu nhất, nhưng có một chi tiết tự nghĩ ra ("cỡ hạt đậu xanh"). Hợp khi có người đọc kỹ trước khi đăng |
| cx/gpt-6.2-sol | Rõ ràng, cụ thể, hơi hiền |
| cx/gpt-6.1-sol, cx/gpt-6.1-terra | Đúng ý nhưng khô |
| cx/gpt-5.6-terra | Model của thiết kế ban đầu: đủ ý, phẳng, hay dùng câu mẫu. Từ 23/12/2026 không còn trong danh sách 9router |
| ag/* | Không thử được: 9router báo tài khoản Antigravity thiếu projectId (lỗi 422), cần đăng nhập lại tài khoản đó trong 9router |

Bảng xếp hạng công khai cùng thời điểm (tiếng Anh, không đo tiếng Việt, chỉ để tham khảo): Arena Creative Writing 8/12/2026 có Claude Fable 5.2 và Gemini 4 Argon đứng đầu; bộ chấm truyện ngắn lechmazur/writing có GPT-6.3 Astra đứng đầu.

## Đổi model
Đổi ở màn Cài đặt trên content.opalina.vn là nhanh nhất, không cần Publish. Hoặc mở node Cấu hình trên n8n, sửa `modelViet`, lưu và Publish; lần đẩy code sau giữ nguyên giá trị này. Đã lưu trên web thì web thắng node Cấu hình. Muốn so lại: gửi `so-model/de-bai.json` tới model mới, đọc hai dòng đầu của bài trước.

## Số token
| Lượt gọi | Giới hạn đầu ra | Vì sao |
|---|---|---|
| `9router: viết bài` | 16.000 | Model suy nghĩ trước khi viết, phần suy nghĩ cũng tính vào giới hạn. 5 câu mở + bài + JSON chỉ khoảng 1.500, phần còn lại là chỗ để đọc kỹ tư liệu |
| `Hermes: viết bài` | 8.192 (trước đây 4.096) | Đủ cho bài ảnh + bài video tách riêng |
| `9router: viết bài web` | 16.000 | Như bài Facebook |
| `Hermes: viết bài web` | 8.192 | |

Bài bị cắt giữa chừng (`finish_reason: length`) không được dùng: bot tự gọi lại bằng Hermes, vẫn lỗi thì báo trong bản xem trước.

## Giọng bài phụ thuộc đề bài nhiều hơn model
Đề bài hiện tại (`code/30-soan-chuan-bi.js`, viết lại chiều 22/12) có 13 luật chia ba phần: đọc kỹ tư liệu, viết theo mạch thuyết phục (câu mở, cảnh đang đeo, chi tiết kèm lợi ích, gỡ băn khoăn bằng cam kết có thật, lý do chọn hôm nay, câu chốt đặt mua), và sự thật. Mỗi dịp gửi kèm phong tục, thói quen mua và điều kiêng từ `data/theme-kit.json` ([DIP-LE.md](DIP-LE.md)). Hai bài đạt để model học nhịp. Sửa đề bài xong chạy `node scripts/gen-fb-skill.mjs` để skill Hermes khớp, rồi tăng version skill (AGENTS.md).

**Ngắn hơn khoảng 10%, lợi ích trước (anh Thái 26/12/2026).** Số từ nằm ở `DO_DAI` (`code/nguoi-nhan.js`): bài ảnh 100–150 (trước 110–170), clip 45–70 (trước 50–80); lời người tặng 90–145 và 40–72. Ngay sau câu mở là điểm nổi bật nhất của món hàng và khách được gì nhờ nó. Ưu đãi in ở đầu bài.

**Mẫu lấy từ opalina.vn không còn giọng máy.** Trước đây đề bài kèm mô tả ngắn của trang và mục “Thư viện giọng opalina.vn”, là văn bán hàng viết sẵn (“điểm sáng tinh tế cho mọi phong cách từ công sở đến dạ tiệc”), nên AI viết theo giọng đó. Nay chỉ gửi hai danh sách của trang: thông số và “Vì sao nên chọn” (`mucWebSp`).

Đổi model: màn Cài đặt trên content.opalina.vn, hoặc `modelViet` trong node Cấu hình (web đã lưu thì web thắng). Danh sách chọn trên web gồm `MODEL_VIET` trong `code/cai-dat.js` (đã so bằng cách đọc bài) và model lấy tự động từ 9router, thử đạt mới lưu được (docs/DASHBOARD.md, mục Số cột và đồng bộ nguồn). So bài xong thì thêm vào `MODEL_VIET` kèm nhận xét.

## Bài viết bằng lời người tặng (23/12/2026)
Ba giọng `yeu`, `me`, `dongnghiep` nằm ở `code/nguoi-nhan.js`: xưng hô, cách họ nói với nhau, điều tránh, 9–10 tình huống xoay vòng, một bài ảnh và một bài video đạt. Khi có người nhận, đề bài thay phần “BƯỚC 2” và hai bài đạt; phần sự thật, giá, JSON giữ nguyên. Khoảng ba phần tư bài là lời người tặng, cuối bài Opalina mới nói với người mua.

- **Chọn người nhận:** nút trong ♻️ Viết lại; ô Phong cách trên web; hoặc ghi trong mô tả, lời nhắn (“tặng mẹ”, “viết cho người yêu”). Nêu nhiều người một lúc thì viết giọng thường. Đổi dịp hoặc gõ điều nhỏ thì giữ người nhận đang có.
- **Soát giọng** (`code/34-soat-giong.js`, mọi giọng): tìm câu sáo, sai xưng hô, lẫn giọng shop, bài dài quá mức, câu chép từ 8 từ liền của trang web. Có lỗi thì chính bên vừa viết sửa đúng một lượt (9router hoặc Hermes, thêm một lần gọi); không đạt nữa thì vẫn ra bài và ghi cảnh báo ở bản xem trước. Lượt sửa chỉ đổi lời văn, giá và sản phẩm lấy theo lượt đầu. Chủ shop dặn viết dài hơn thì không cắt.
- **Thêm người nhận mới** (bạn thân, cô giáo…): thêm khóa vào `NGUOI_NHAN` và mẫu nhận ra trong `timNguoiNhan`, một dòng `styles.js`, nút trong `build.mjs`, nhãn ở `50-xem-truoc.js`, `lenh-web.json`, `GIONG` trong `dashboard/public/app.js`. `scripts/test-nguoi-nhan.mjs` báo chỗ còn thiếu.
