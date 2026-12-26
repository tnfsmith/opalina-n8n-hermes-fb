# Chuyển bài của dịp vừa hết sang dịp mới

> Tệp sinh tự động bởi `scripts/gen-fb-skill.mjs`. Không sửa tay. Nguồn: `code/chuyen-dip.js`, `data/occasions.json`.

## Dịp nào nối sang dịp nào

| Dịp vừa hết | Hết ngày | Dịp lớn kế tiếp | Bán từ | Bán đến |
|---|---|---|---|---|
| Giáng sinh | 25/12/2026 | Năm mới 2027 | 26/12/2026 | 09/01/2027 |
| Năm mới 2027 | 09/01/2027 | Tết Nguyên Đán 2027 | 10/01/2027 | 15/02/2027 |
| Tết Nguyên Đán 2027 | 15/02/2027 | Quốc tế Phụ nữ 8/3 | 01/03/2027 | 08/03/2027 |
| Valentine 14/2 | 14/02/2027 | Quốc tế Phụ nữ 8/3 | 01/03/2027 | 08/03/2027 |
| Quốc tế Phụ nữ 8/3 | 08/03/2027 | Lễ 30/4 – 1/5 | 23/04/2027 | 01/05/2027 |
| Lễ 30/4 – 1/5 | 01/05/2027 | Ngày của Mẹ | 02/05/2027 | 09/05/2027 |
| Ngày của Mẹ | 09/05/2027 | Quốc khánh 2/9 | 26/08/2027 | 02/09/2027 |
| Quốc khánh 2/9 | 02/09/2027 | Tết Trung thu | 05/09/2027 | 15/09/2027 |
| Tết Trung thu | 15/09/2027 | Phụ nữ Việt Nam 20/10 | 13/10/2027 | 20/10/2027 |
| Phụ nữ Việt Nam 20/10 | 20/10/2027 | Nhà giáo Việt Nam 20/11 | 13/11/2027 | 20/11/2027 |
| Nhà giáo Việt Nam 20/11 | 20/11/2027 | Ngày Văn hóa Việt Nam 24/11 | 17/11/2027 | 24/11/2027 |
| Ngày Văn hóa Việt Nam 24/11 | 24/11/2027 | Black Friday | 26/11/2027 | 29/11/2027 |
| Black Friday | 29/11/2027 | Giáng sinh | 05/12/2027 | 25/12/2027 |
| Giáng sinh | 25/12/2027 | Năm mới 2028 | 26/12/2027 | 09/01/2028 |
| Năm mới 2028 | 09/01/2028 | Tết Nguyên Đán 2028 | 10/01/2028 | 04/02/2028 |

## Ghi chú cũ đổi thành ghi chú mới (tính bằng code đang chạy)

| Từ | Sang | Ghi chú của bài cũ | Ghi chú cho bài mới |
|---|---|---|---|
| Giáng sinh | Năm mới | Nhẫn bạc S925 đính Garnet đỏ 7 li, quà Noel cho bạn gái ⏎ 3tr 30% đến 25/12 | Nhẫn bạc S925 đính Garnet đỏ 7 li, quà cho bạn gái ⏎ 3tr 30% |
| Giáng sinh | Năm mới | Mặt dây garnet 1tr6 30% + dây bạc 550k 30% đến 25/12, quà giáng sinh ấm áp | Mặt dây garnet 1tr6 30% + dây bạc 550k 30% |
| Năm mới | Tết Nguyên Đán | Dây chuyền ngọc trai quà năm mới, 2tr5 20% đến 09/01 | Dây chuyền ngọc trai quà năm mới, 2tr5 20% |
| Tết Nguyên Đán | Valentine 14/2 | Lắc tay bạc lì xì đầu xuân, trang trí hoa mai, tết này giảm 30% 1tr2 | Lắc tay bạc, giảm 30% 1tr2 |

## Dấu vết của từng dịp, phải bỏ khi viết cho dịp khác

Chữ mà dịp mới cũng dùng thì được giữ: Năm mới sang Tết vẫn nói “năm mới”, “giao thừa”, “pháo hoa”. Hình ảnh trùng với chính món hàng cũng được giữ: mặt dây hình bông tuyết thì vẫn gọi là bông tuyết.

### Giáng sinh · `christmas`

- Tên gọi: giáng sinh · noel · nô en · christmas · x mas · giang sinh
- Hình ảnh: (cây / nhành / cành / lá) thông · quả châu · ông già tuyết · santa · tuần lộc · người tuyết · bông tuyết · tuyết rơi · đêm thánh

### Năm mới · `newyear`

- Tên gọi: tết dương (lịch) · tết tây · new year · năm mới
- Hình ảnh: countdown · đếm ngược · nâng ly · giao thừa · pháo hoa

### Tết Nguyên Đán · `tet`

- Tên gọi: tết nguyên đán · nguyên đán · tết (âm (lịch) / ta / cổ truyền) · tết · năm mới · (đầu / khai / du) xuân · xuân (mới / sang / về) · tất niên · lì xì
- Hình ảnh: bánh (chưng / tét) · hoa mai · hoa đào · cành (mai / đào / quất) · mai vàng · ngũ quả · câu đối · đèn lồng · giao thừa · pháo hoa

### Vía Thần Tài · `thantai`

- Tên gọi: (vía / ngày) thần tài
- Hình ảnh: tài lộc

### Valentine 14/2 · `valentine`

- Tên gọi: valentine (’s) (day) · (lễ / ngày) tình nhân
- Hình ảnh: chocolate · socola · sô cô la · cupid

### Quốc tế Phụ nữ 8/3 · `women83`

- Tên gọi: (ngày) quốc tế phụ nữ
- Hình ảnh: mimosa

### Lễ 30/4 – 1/5 · `reunify`

- Tên gọi: giải phóng miền nam · (ngày) thống nhất (đất nước) · quốc tế lao động · đại lễ

### Ngày của Mẹ · `mother`

- Tên gọi: ngày của mẹ · mother’s day

### Thất Tịch · `thattich`

- Tên gọi: thất tịch
- Hình ảnh: ngưu lang · chức nữ · ô thước · chè đậu đỏ

### Vu Lan báo hiếu · `vulan`

- Tên gọi: vu lan (báo hiếu) · báo hiếu
- Hình ảnh: (bông / hoa) hồng cài áo

### Quốc khánh 2/9 · `national`

- Tên gọi: quốc khánh · tết độc lập
- Hình ảnh: cờ đỏ sao vàng

### Tết Trung thu · `midautumn`

- Tên gọi: (tết) trung thu · tết trông trăng
- Hình ảnh: đèn lồng · lồng đèn · ông sao · bánh (trung thu / nướng / dẻo) · thỏ ngọc · cung trăng · phá cỗ · chú cuội · chị hằng · trăng rằm

### Phụ nữ Việt Nam 20/10 · `women2010`

- Tên gọi: (ngày) phụ nữ việt nam

### Nhà giáo Việt Nam 20/11 · `teacher`

- Tên gọi: (ngày) nhà giáo (việt nam) · (tri ân) (các) thầy cô (giáo) · (thầy / cô) giáo
- Hình ảnh: bục giảng · viên phấn · bảng đen

### Ngày Văn hóa Việt Nam 24/11 · `culture`

- Tên gọi: ngày văn hóa (việt nam)

### Black Friday · `blackfriday`

- Tên gọi: black friday · thứ sáu đen

### Siêu sale ngày đôi · `double`

- Tên gọi: (siêu) (sale) ngày đôi · double day

### Mùa Tạ ơn · `thanksgiving`

- Tên gọi: (lễ / mùa) tạ ơn · thanksgiving
