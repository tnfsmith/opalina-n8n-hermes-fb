# Chuẩn bài sản phẩm opalina.vn

> Tệp sinh tự động bởi `scripts/gen-web-skill.mjs` từ `data/web-standard.json`. Không sửa tay.
> CHUẨN BÀI SẢN PHẨM OPALINA.VN, rút từ 33 sản phẩm đang bán (22/12/2026). Nguồn duy nhất cho workflow và skill opalina-web-product: sửa ở đây rồi chạy build.mjs và scripts/gen-web-skill.mjs. {ten}=tên ngắn, {bai}=tên trong bài. da=loại đá có sẵn lời; đá khác thì Hermes soạn phần ý nghĩa/phong thủy và phải qua kiểm.

## Khung bài (thứ tự thẻ h3)

Đoạn mở `<p>` (từ khóa chính trong 200 ký tự đầu, có liên kết nội bộ) rồi lần lượt:

1. Thông số sản phẩm
2. Ý nghĩa
3. Phong thủy
4. Vì sao nên chọn
5. Sản phẩm này dành cho ai?
6. Trọn bộ sản phẩm
7. Cam kết từ Opalina
8. Hướng dẫn bảo quản
9. Câu hỏi thường gặp về <tên sản phẩm>

## Loại trang sức

| Loại | Mã SKU | Danh mục WP | Nhận ra khi ghi chú có | Trọn bộ |
|---|---|---|---|---|
| Bông Tai (bong-tai) | ER | 22 | bông tai, hoa tai, khuyên tai | 01 Đôi bông tai |
| Nhẫn (nhan) | RG | 24 | nhẫn | 01 Nhẫn nữ |
| Mặt Dây (mat-day) | PP | 37 | mặt dây | 01 Mặt dây |
| Dây Chuyền (day-chuyen) | NK | 37 | dây chuyền, vòng cổ, chuỗi cổ | 01 Dây chuyền |
| Lắc Tay (lac-tay) | BR | 21 | lắc tay, vòng tay, lắc đeo tay, vòng đeo tay, chuỗi tay | 01 Lắc tay |

Dây chuyền, lắc tay ngọc trai vào cả danh mục của loại lẫn Ngọc Trai 23. Nhẫn có phân loại Size 8–17. Mặt dây có 4 phân loại: Mặt dây, Dây (295.000 → 266.000đ), Combo 42cm, Combo 45cm (giá combo = mặt + dây).

## Kiểu dáng đã có lời chuẩn

| Loại | Kiểu | Mã | Nhận ra khi có |
|---|---|---|---|
| bong-tai | Nụ 4 Cánh Hoa Mini | E4 | 4 cánh, bốn cánh, cỏ (?:bốn, 4) lá |
| bong-tai | Nụ | E3 | \bnụ\b, 3 cánh, ba cánh, đinh tán |
| nhan | (cơ bản) | RG | ổ (?:đá )?cổ điển, đá tấm, solitaire |
| mat-day | 4 Cánh Hoa | PC | 4 cánh, bốn cánh, cỏ (?:bốn, 4) lá |
| mat-day | 3 Cánh Hoa | PF | 3 cánh, ba cánh |
| mat-day | (cơ bản) | PP | mặt (?:dây )?(?:đơn, trơn, tròn, cổ điển) |
| day-chuyen | Xuyên Tâm | NK | xuyên tâm |

Kiểu khác: Hermes đặt tên dáng 1–4 từ (ví dụ "Trái Tim", "Giọt Nước"), mã SKU dùng mã loại.

## Loại đá có sẵn lời

### Garnet · mã GAR · thiên nhiên

- Nhận ra: garnet, ngọc hồng lựu, hồng lựu
- Màu: màu đỏ lựu thẫm quyến rũ
- Câu chốt: Garnet — viên đá của đam mê và may mắn hộ mệnh.
- Ý nghĩa: Garnet tượng trưng cho đam mê, sức sống và lòng son sắt; từ xa xưa được xem là bùa hộ mệnh bình an cho người đi xa. Viên đá sinh nhật tháng 1.
- Phong thủy: Sắc đỏ lựu thuộc hành Hỏa. Theo quan niệm phong thủy, Garnet là viên đá của tình yêu nồng nàn, lòng chung thủy và ý chí vươn lên; tương truyền còn là bùa hộ mệnh bình an cho người đi xa, hợp với người mệnh Hỏa và mệnh Thổ.
- Mệnh hợp: Hỏa · Thổ (viên đá của bản lĩnh và tình yêu son sắt, người xưa đeo khi đi xa)

### Amethyst · mã AME · thiên nhiên

- Nhận ra: amethyst, thạch anh tím, ametit
- Màu: màu tím hoàng gia sâu thẳm
- Câu chốt: Amethyst — biểu tượng của bình an và sự quý phái.
- Ý nghĩa: Amethyst là biểu tượng của bình an, trí tuệ và sự quý phái; sắc tím hoàng gia từ lâu gắn liền với giới vương giả châu Âu. Viên đá sinh nhật tháng 2.
- Phong thủy: Sắc tím hoàng gia thuộc hành Hỏa – Thủy. Theo quan niệm phong thủy, Amethyst mang năng lượng bình an và trí tuệ, được cho là giúp thanh lọc muộn phiền, cho tinh thần tĩnh tại và sáng suốt trong quyết định; hợp với người mệnh Hỏa, Thủy và Mộc.
- Mệnh hợp: Hỏa · Thủy · Mộc (viên đá của sự tĩnh tại, giữ đầu óc sáng suốt giữa bộn bề)

### Citrine · mã CIT · thiên nhiên

- Nhận ra: citrine, thạch anh vàng, xitrin
- Màu: màu vàng mật ong ấm áp
- Câu chốt: Citrine — viên đá của thịnh vượng và năng lượng tích cực.
- Ý nghĩa: Citrine được mệnh danh là “viên đá của thịnh vượng” — tượng trưng cho tài lộc, năng lượng tích cực và sự tự tin; sắc vàng mật ong ấm áp như gói trọn ánh nắng. Viên đá sinh nhật tháng 11.
- Phong thủy: Sắc vàng mật ong thuộc hành Kim – Thổ. Theo quan niệm phong thủy, Citrine được xem là “viên đá của thương nhân” — thu hút tài lộc, kích hoạt vận may tiền bạc và lan tỏa năng lượng dương tích cực; đặc biệt hợp với người mệnh Kim và mệnh Thổ.
- Mệnh hợp: Kim · Thổ (“viên đá của thương nhân”, thu hút tài lộc và năng lượng dương tích cực)

### Topaz · mã TPZ · thiên nhiên

- Nhận ra: topaz, hoàng ngọc
- Màu: màu trong suốt tinh khiết
- Câu chốt: Topaz — biểu tượng của may mắn và sự chân thành.
- Ý nghĩa: Topaz tượng trưng cho may mắn, sự chân thành và minh triết; độ trong tinh khiết tôn nét thanh lịch vượt thời gian. Viên đá sinh nhật tháng 11.
- Phong thủy: Sắc trong suốt tinh khiết mang năng lượng linh hoạt. Theo quan niệm phong thủy, Topaz tượng trưng cho sự minh mẫn, chân thành, thu hút quý nhân phù trợ và may mắn trong công việc; phù hợp với nhiều bản mệnh.
- Mệnh hợp: linh hoạt, hợp nhiều mệnh (tượng trưng cho may mắn, sự chân thành và minh triết)

### Moissanite Trắng · mã MSW · nhân tạo

- Nhận ra: moissanite(?! (?:màu )?xanh)
- Màu: màu trắng tinh khiết
- Câu chốt: Moissanite — vẻ đẹp vĩnh cửu theo cách hiện đại.
- Ý nghĩa: Moissanite — “viên đá từ những vì sao”, lần đầu được tìm thấy trong mảnh thiên thạch bởi tiến sĩ Henri Moissan; ngày nay được nuôi cấy hoàn hảo trong phòng lab, là biểu tượng vĩnh cửu theo cách hiện đại và bền vững. Sắc trắng thuần khiết hợp mọi phong cách.
- Phong thủy: Sắc trắng thuần khiết thuộc hành Kim. Là “viên đá đến từ những vì sao”, Moissanite mang nguồn năng lượng của khởi đầu mới mẻ và sự bền vững; lửa đá rực rỡ tựa như thắp sáng những điều tốt lành, hợp với người mệnh Kim và mệnh Thủy.
- Mệnh hợp: Kim · Thủy (viên đá đến từ thiên thạch, độ cứng 9.25/10 thang Mohs, lửa đá bắt sáng rực rỡ)

### Moissanite Xanh Lá · mã MSG · nhân tạo

- Nhận ra: moissanite (?:màu )?xanh, xanh (?:lá )?moissanite
- Màu: màu xanh rêu độc đáo
- Câu chốt: Moissanite xanh — lấp lánh dành cho người yêu sự khác biệt.
- Ý nghĩa: Moissanite — “viên đá từ những vì sao”, lần đầu được tìm thấy trong mảnh thiên thạch bởi tiến sĩ Henri Moissan; ngày nay được nuôi cấy hoàn hảo trong phòng lab. Sắc xanh rêu hiếm gặp dành cho người yêu sự khác biệt.
- Phong thủy: Sắc xanh lá thuộc hành Mộc. Theo quan niệm phong thủy, sắc xanh tượng trưng cho sự sinh sôi, phát triển và thăng tiến; nguồn năng lượng tươi mới nâng đỡ sự nghiệp và tài lộc dài lâu, hợp với người mệnh Mộc và mệnh Hỏa.
- Mệnh hợp: Mộc · Hỏa (sắc xanh rêu hiếm gặp trên trang sức bạc, lửa đá rực rỡ, kèm kiểm định GRA)

### Ngọc Trai Biển · mã PRL · nuôi cấy

- Nhận ra: ngọc trai, ngọc biển, akoya, south sea, tahiti
- Màu: ánh ngọc sâu thẳm
- Câu chốt: Ngọc trai — nữ hoàng của các loại ngọc.
- Ý nghĩa: Ngọc trai — “nữ hoàng của các loại ngọc” — viên ngọc duy nhất sinh ra từ một sinh thể sống, biểu tượng của thuần khiết, trí tuệ và vẻ đẹp nữ tính vượt thời gian. Viên đá sinh nhật tháng 6.
- Phong thủy: Ngọc trai biển thuộc hành Kim – Thủy. Được tôn là “nữ hoàng của các loại ngọc”, ngọc trai tượng trưng cho sự viên mãn, phúc hậu và quý phái; theo quan niệm phong thủy còn giúp cân bằng cảm xúc, che chở bình an và tôn lên khí chất dịu dàng, sang trọng của người phụ nữ, hợp với người mệnh Kim và mệnh Thủy.
- Mệnh hợp: Kim · Thủy (viên ngọc duy nhất sinh ra từ một sinh thể sống, biểu tượng của khí chất nữ tính)

### Ngọc Trai Nước Ngọt · mã NNG · nuôi cấy

- Nhận ra: ngọc trai nước ngọt, ngọc nước ngọt, freshwater
- Màu: ánh ngọc dịu mềm
- Câu chốt: Ngọc trai — nữ hoàng của các loại ngọc.
- Ý nghĩa: Ngọc trai — “nữ hoàng của các loại ngọc” — viên ngọc duy nhất sinh ra từ một sinh thể sống, biểu tượng của thuần khiết, trí tuệ và vẻ đẹp nữ tính vượt thời gian. Viên đá sinh nhật tháng 6.
- Phong thủy: Ngọc trai thuộc hành Kim – Thủy. Được tôn là “nữ hoàng của các loại ngọc”, ngọc trai tượng trưng cho sự viên mãn, phúc hậu và quý phái; theo quan niệm phong thủy còn giúp cân bằng cảm xúc, che chở bình an và tôn lên khí chất dịu dàng, sang trọng của người phụ nữ, hợp với người mệnh Kim và mệnh Thủy.
- Mệnh hợp: Kim · Thủy (viên ngọc duy nhất sinh ra từ một sinh thể sống, biểu tượng của khí chất nữ tính)

### Xà Cừ · mã XCU · huuco

- Nhận ra: xà cừ, mother of pearl
- Màu: ánh xà cừ óng nhẹ
- Câu chốt: Xà cừ — ánh sáng của đại dương trong từng lớp mỏng.
- Ý nghĩa: Xà cừ là lớp óng ánh bên trong vỏ trai biển, được yêu thích từ lâu trong nghề chạm khảm Việt; mỗi miếng có vân sáng riêng, đổi sắc nhẹ theo góc nhìn. Chất liệu này gợi sự dịu dàng, bền bỉ và che chở.
- Phong thủy: Xà cừ sinh ra từ biển nên thường được xếp vào hành Thủy. Theo quan niệm phong thủy, xà cừ gợi sự che chở, êm đềm và hài hòa; được cho là hợp với người mệnh Thủy và mệnh Mộc.
- Mệnh hợp: Thủy · Mộc (chất liệu sinh ra từ biển, gợi sự che chở và êm đềm)

### Đá CZ · mã CZ · nhân tạo

- Nhận ra: đá cz, cubic zirconia, zirconia, \bcz\b
- Màu: màu trắng trong
- Câu chốt: Đá CZ — lấp lánh nhẹ nhàng cho mỗi ngày.
- Ý nghĩa: Đá CZ (Cubic Zirconia) là đá nhân tạo trong suốt, được cắt giác tỉ mỉ để bắt sáng; gợi sự tươi sáng, rõ ràng và tinh thần lạc quan.
- Phong thủy: Sắc trắng trong thuộc hành Kim. Theo quan niệm phong thủy, sắc trắng gợi sự khởi đầu trong sáng và rõ ràng; được cho là hợp với người mệnh Kim và mệnh Thủy.
- Mệnh hợp: Kim · Thủy (sắc trắng trong gợi sự rõ ràng và khởi đầu mới)

###  · mã BAC · khong

- Nhận ra: không đá, không đính đá, bạc trơn, trơn không đá
- Màu: 
- Câu chốt: Bạc S925 — nét sáng giản đơn, dễ phối mỗi ngày.
- Ý nghĩa: Bạc từ lâu gắn với sự trong sáng, chân thành và bền lòng; món trang sức bạc trơn giữ vẻ đẹp của đường nét, đeo càng lâu càng thân quen.
- Phong thủy: Sắc trắng bạc thuộc hành Kim. Theo quan niệm phong thủy, bạc gợi sự thanh sạch, vững vàng và bình an; được cho là hợp với người mệnh Kim và mệnh Thủy.
- Mệnh hợp: Kim · Thủy (sắc trắng bạc thuộc hành Kim, gợi sự thanh sạch và bình an)

## Đá chưa có lời chuẩn

Bot hỏi Hermes viết: màu, câu chốt, ý nghĩa, phong thủy (có "thuộc hành …", "Theo quan niệm phong thủy", kết bằng "hợp với người mệnh …"), năng lượng, mệnh, 4 dòng "Người …". Thiếu thì khóa nút đăng.

Ruby (RUB), Sapphire (SAP), Peridot (PER), Aquamarine (AQU), Opal (OPA), Emerald (EME), Thạch Anh Hồng (RQZ), Thạch Anh (QTZ), Ngọc Bích (JAD), Tourmaline (TOU), Turquoise (TUR), Đá Mặt Trăng (MST), Lapis Lazuli (LAP), Tanzanite (TAN), Spinel (SPI), Mã Não (AGA), Kim Cương (DIA)

## SKU, tên, đường dẫn, SEO

- SKU: `OPL-<mã kiểu hoặc loại>-<mã đá>-<li>` (ví dụ OPL-E4-MSW-4). Ngọc trai, đá không rõ li: số thứ tự 1, 2, 3… Trùng mã thì thêm -V2, -V3. Phân loại: -S8…-S17 (size), -M, -D, -C42, -C (mặt/dây/combo).
- Tên: `<Loại> <Kiểu> <Đá> <li> Li – Bạc S925[ Xi …]`, viết hoa chữ đầu mỗi từ, dưới 110 ký tự.
- Đường dẫn: tên bỏ dấu, chữ thường, nối gạch ngang, bỏ phần xi.
- Tiêu đề SEO ≤ 60 ký tự, kết thúc `| Opalina`. Mô tả SEO 110–160 ký tự. Từ khóa chính = tên ngắn + "bạc s925". Lưu vào Rank Math (rank_math_title, rank_math_description, rank_math_focus_keyword).
- Chữ mô tả ảnh (alt): `<tên ngắn> bạc S925 Opalina`, ảnh sau thêm "- ảnh chi tiết".

## Khối cố định

**Trọn bộ:** 01 Hộp trang sức cao cấp Opalina, thích hợp làm quà tặng. 01 Giỏ xách thời trang Opalina. 01 Thẻ bảo hành và thiệp cảm ơn.

**Cam kết:** Sản phẩm y hình, do Opalina tự chụp trên mẫu thật. Bảo hành lỗi chế tác 12 tháng; làm sạch – đánh bóng miễn phí trọn đời. Đổi trả trong 7 ngày và miễn phí vận chuyển toàn quốc theo chính sách Opalina.

**Bảo quản:** Tránh tiếp xúc nước hoa, mỹ phẩm, hóa chất và nhiệt độ cao. Tháo trang sức khi tắm, bơi, chơi thể thao hoặc làm việc nặng. Lau bằng khăn mềm sau khi dùng; cất riêng trong hộp để giữ độ sáng bóng.

**Bảo quản ngọc trai:** Ngọc trai kỵ hóa chất: tránh nước hoa, mỹ phẩm, keo xịt tóc; đeo trang sức sau khi trang điểm. Tránh nhiệt độ cao, ánh nắng gắt và va đập mạnh làm tổn thương lớp xà cừ. Lau nhẹ bằng khăn mềm ẩm sau khi đeo, để khô tự nhiên rồi cất riêng trong hộp lót vải mềm. Nên mang đến Opalina định kỳ để kiểm tra và thắt lại chuỗi (miễn phí 06 tháng đầu).

**Dành cho ai theo giá:** ≤ 500.000đ: Người muốn thử một món trang sức bạc đá quý ở mức chi phí vừa phải; ≤ 1.200.000đ: Người tìm quà tặng tầm 500K – 1,2 triệu: sinh nhật, kỷ niệm, 8/3, 20/10; cao hơn: Người tìm món quà cho dấu mốc quan trọng: cầu hôn, kỷ niệm cưới, mừng thăng chức

## FAQ dùng chung (câu hỏi)

- bac: Bạc S925 có bị đen không? Có gây dị ứng da không?
- nguon_tunhien: Đá {da} này là đá thiên nhiên hay đá nhân tạo?
- nguon_moissanite: Moissanite là gì? Có phải kim cương không?
- nguon_lab: Đá {da} này là đá thiên nhiên hay đá nhân tạo?
- nguon_ngoctrai: {da} này là ngọc tự nhiên hay nuôi cấy?
- kd_tunhien: Sản phẩm có giấy kiểm định không?
- kd_moissanite: Sản phẩm có giấy kiểm định không?
- kd_ngoctrai: Sản phẩm có giấy kiểm định không?
- menh: {Da} hợp mệnh gì?
- menh_da: Đá {da} hợp mệnh gì?
- tai_nu: Bông tai có nặng tai không? Chốt có chắc không?
- tai: Bông tai có nặng tai không? Chốt có chắc không?
- nhan: Làm sao chọn đúng size nhẫn?
- matday: Sản phẩm có kèm sợi dây chuyền không?
- matdaybo: Sản phẩm có kèm sợi dây chuyền không?
- daychuyen: Sản phẩm đã có sẵn dây chuyền chưa hay chỉ có phần mặt?
- lactay: Làm sao chọn đúng size lắc tay?
- baohanh: Chính sách bảo hành và đổi trả như thế nào?
- baohanh_tai: Chính sách bảo hành và đổi trả như thế nào?
- giaohang: Giao hàng bao lâu? Có hộp quà để tặng luôn không?
- giongAnh: Sản phẩm thật có giống ảnh không?
