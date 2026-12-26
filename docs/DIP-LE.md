# Dịp lễ: phong tục, thói quen mua, kiểu trang trí

Tài liệu này ghi **vì sao** mỗi dịp trang trí và viết như đang làm, kèm nguồn, để agent sau sửa có căn cứ. Dữ liệu đang chạy nằm ở `data/theme-kit.json`; bản đọc nhanh cho Hermes: [dip-le.md](../hermes/skills/opalina-fb-content/references/dip-le.md) và [kieu-trang-tri.md](../hermes/skills/opalina-event-visual/references/kieu-trang-tri.md).

Nghiên cứu ngày 22/12/2026. Số bài ghi trong ngoặc là mã nằm trong đường dẫn bài trên trang đó. Mức tin cậy: **A** khảo sát hoặc báo có số liệu và phương pháp; **B** bài báo, trang văn hóa nêu phong tục được nhiều nơi xác nhận; **C** blog ngành, trang bán hàng, chỉ dùng làm gợi ý.

## Khách mua trang sức vì gì
| Điều biết được | Dùng thế nào | Nguồn | Mức |
|---|---|---|---|
| Lý do mua nhiều nhất là làm đẹp cho chính mình (39%), nhẫn được mua nhiều nhất, 32% mua online, giá là điều cân nhắc đầu | Ngày thường viết cho người tự mua, nói rõ đeo với gì, bao nhiêu ngày trong tuần | [Cốc Cốc 2025](https://qc.coccoc.com) | A |
| Khoảng 40–50% quà trang sức dịp lễ do chính phụ nữ mua | 20/10, 8/3 không chỉ viết cho nam mua tặng | [Quân đội nhân dân 10/2026](https://www.qdnd.vn) (bài 1060999) | B |
| 85% người mua sắm quanh Tết, 66% dịp năm mới, 44% ngày 12.12; 82,8% thích nhắn tin với người bán | Câu chốt luôn mời nhắn tin | [Việt Nam News](https://vietnamnews.vn) (bài 1800588) | A |
| Nam 20–40 mua quà bạc, cần hộp đẹp, hay mua sát ngày | Valentine, Noel nhắc hộp có sẵn và cách hỏi size | [Hunter Agency](https://hunteragency.vn) | C |
| Người 24–30 tuổi mua món đeo được dịp Vía Thần Tài thay vì vàng miếng để cất | Bài Thần Tài nói về món đeo mỗi ngày, không nói tích trữ | [VnExpress](https://vnexpress.net) (bài 5044072) | B |

## Con số nào in to
Rule of 100: món rẻ thì phần trăm nhìn lớn hơn, món đắt thì số tiền nhìn lớn hơn ([Jonah Berger](https://jonahberger.com), mức B). Đúng với yêu cầu của anh Thái 14:59 ngày 22/12. Mốc 500.000đ tiết kiệm là lựa chọn của Claude, đổi ở `nguongGhiTien`.

## Phong tục đã dùng
| Dịp | Căn cứ | Nguồn | Mức |
|---|---|---|---|
| Tết Nguyên Đán | Miền Bắc hoa đào, bánh chưng; miền Nam hoa mai, bánh tét; quất, câu đối, lì xì | [VOH](https://voh.com.vn) (bài 646662) | B |
| Kiêng ngày Tết | Màu trắng đen, đồng hồ, dao kéo, chữ xui như "hết"; không gọi "Chinese New Year" | [QHub](https://qhub.com.vn), [Maison Luxury](https://maisonluxury.vn), [Feedforce](https://feedforce.vn) | C |
| Vía Thần Tài | Mùng 10 tháng Giêng: 15/02/2027, 04/02/2028 | [Skygems](https://skygems.vn), đối chiếu lịch âm tính bằng code | B |
| Vu Lan | Hoa hồng đỏ cho người còn mẹ, hoa trắng cho người mất mẹ. Bìa dùng tông trầm, không giục săn sale | [VOV](https://vov.vn) (bài 1326326) | B |
| Trung thu | Đèn ông sao, thỏ ngọc, chú Cuội, bánh nướng, phá cỗ | [VinWonders](https://vinwonders.com) (trang trí trung thu) | B |
| 8/3 | Hoa hồng, tulip, hướng dương, cẩm chướng | [Quản Trị Mạng](https://quantrimang.com) (bài 179520) | C |
| 20/10 | Hoa hồng, sen; tháng mười là mùa cúc họa mi | [FPT Shop](https://fptshop.com.vn) (bài 157683) | C |
| Mùa Tạ ơn | Không phải lễ truyền thống Việt Nam, chỉ dùng cho khách nước ngoài, công ty, người trẻ | nhận định của Claude | C |

Ngày âm lịch 2027–2030 trong `data/occasions-them.json` tính bằng thuật toán lịch âm Việt Nam, khớp với ngày Tết và Trung thu trong lịch của telebot-shop. Trước mỗi dịp âm lịch nên nhìn lại lịch giấy một lần.

## Vì sao không làm vài thứ dù nơi khác hay làm
- Không đếm ngược, không "chỉ còn 3 sản phẩm": bot không biết tồn kho và giờ đăng thật; nói sai là quảng cáo gian dối.
- Không in cờ lên bìa 30/4 và 2/9: dùng sao vàng, trống đồng, sen.
- Không hứa may mắn, tài lộc, cầu duyên: viết "mở đầu năm mới" thay vì "đeo là phát tài".
- Không vẽ hoạ tiết lên ảnh sản phẩm: khách nhận hàng khác ảnh là mất tin.
- Giá gốc phải là giá đã bán thật. Khách dịp Black Friday nghi giảm giá ảo, và ghi giá gốc không có thật là quảng cáo sai.

## Thêm một dịp hoặc một kiểu
1. Tìm ít nhất hai nguồn về phong tục, ghi vào bảng trên kèm mức tin cậy.
2. `data/theme-kit.json`: thêm dịp (`name, mood, mua, tranh, scene, kieu`) hoặc thêm dòng trong `kieu`.
3. `code/hoa-tiet.js`: hàm vẽ cùng mã. Chỉ vẽ ở mép và góc, chừa tiêu đề, ảnh, dải giá, logo.
4. `data/cover-kit.json`: tiêu đề. Chữ chưa có nét: chạy `scripts/gen-cover-font.py`.
5. Dịp mới có ngày: `data/occasions-them.json`.
6. Build, chạy `node scripts/gen-fb-skill.mjs`, `node scripts/gen-style-anh.mjs`, `node scripts/gen-ve-web.mjs`, chạy test, rồi **nhìn bằng mắt** ảnh trong `docs/style/`.

Style chỉ cần phối lại họa tiết, màu, tiêu đề có sẵn thì không cần sửa mã: tạo ngay ở màn Style theo dịp trên web (RUNBOOK §B2c).
