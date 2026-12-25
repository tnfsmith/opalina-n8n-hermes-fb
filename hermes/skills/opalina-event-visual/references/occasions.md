# Lịch dịp

> Tệp sinh tự động bởi `scripts/gen-fb-skill.mjs`. Không sửa tay. Dịp lớn và ngày đôi lấy từ telebot-shop (`scripts/gen-occasions.mjs`); dịp âm lịch thêm ở `data/occasions-them.json`.

“Bán từ” và “bán đến” là đợt bán của dịp: bài của dịp chỉ lên Page và đăng lại trong khoảng này. Dịp có dấu ★ còn bán tiếp sau ngày chính, nên lời bài phải đúng cả trước lẫn sau ngày đó.

| ngày | theme | dịp | loại | bán từ | bán đến | tiêu đề |
|---|---|---|---|---|---|---|
| 12/12/2026 | double | Siêu sale 12.12 | double | 12/12/2026 | 12/12/2026 | SIÊU SALE 12.12 |
| 25/12/2026 | christmas | Giáng sinh | major | 05/12/2026 | 25/12/2026 | MERRY CHRISTMAS |
| 01/01/2027 | double | Siêu sale 1.1 | double | 01/01/2027 | 01/01/2027 | SIÊU SALE 1.1 |
| 01/01/2027 | newyear | Năm mới 2027 | major | 26/12/2026 | 09/01/2027 ★ | HAPPY NEW YEAR 2027 |
| 02/02/2027 | double | Siêu sale 2.2 | double | 02/02/2027 | 02/02/2027 | SIÊU SALE 2.2 |
| 06/02/2027 | tet | Tết Nguyên Đán 2027 | major | 10/01/2027 | 15/02/2027 ★ | XUÂN SANG LỘC ĐẾN · TẾT 2027 |
| 14/02/2027 | valentine | Valentine 14/2 | major | 07/02/2027 | 14/02/2027 | VALENTINE · TRAO YÊU THƯƠNG |
| 15/02/2027 | thantai | Vía Thần Tài (mùng 10 tháng Giêng) | minor | 13/02/2027 | 15/02/2027 | LỘC ĐẦU NĂM |
| 03/03/2027 | double | Siêu sale 3.3 | double | 03/03/2027 | 03/03/2027 | SIÊU SALE 3.3 |
| 08/03/2027 | women83 | Quốc tế Phụ nữ 8/3 | major | 01/03/2027 | 08/03/2027 | 8/3 · TÔN VINH PHÁI ĐẸP |
| 04/04/2027 | double | Siêu sale 4.4 | double | 04/04/2027 | 04/04/2027 | SIÊU SALE 4.4 |
| 30/04/2027 | reunify | Lễ 30/4 – 1/5 | major | 23/04/2027 | 01/05/2027 ★ | ĐẠI LỄ 30/4 – 1/5 · SĂN DEAL NGHỈ LỄ |
| 05/05/2027 | double | Siêu sale 5.5 | double | 05/05/2027 | 05/05/2027 | SIÊU SALE 5.5 |
| 09/05/2027 | mother | Ngày của Mẹ | major | 02/05/2027 | 09/05/2027 | NGÀY CỦA MẸ · CẢM ƠN MẸ |
| 06/06/2027 | double | Siêu sale 6.6 | double | 06/06/2027 | 06/06/2027 | SIÊU SALE 6.6 |
| 07/07/2027 | double | Siêu sale 7.7 | double | 07/07/2027 | 07/07/2027 | SIÊU SALE 7.7 |
| 08/08/2027 | double | Siêu sale 8.8 | double | 08/08/2027 | 08/08/2027 | SIÊU SALE 8.8 |
| 08/08/2027 | thattich | Thất Tịch (mùng 7 tháng 7 âm) | minor | 04/08/2027 | 08/08/2027 | ĐÊM THẤT TỊCH |
| 16/08/2027 | vulan | Vu Lan báo hiếu (rằm tháng 7 âm) | minor | 09/08/2027 | 16/08/2027 | VU LAN BÁO HIẾU |
| 02/09/2027 | national | Quốc khánh 2/9 | major | 26/08/2027 | 02/09/2027 | MỪNG QUỐC KHÁNH 2/9 |
| 09/09/2027 | double | Siêu sale 9.9 | double | 09/09/2027 | 09/09/2027 | SIÊU SALE 9.9 |
| 15/09/2027 | midautumn | Tết Trung thu | major | 05/09/2027 | 15/09/2027 | TRUNG THU · TRĂNG TRÒN SUM VẦY |
| 10/10/2027 | double | Siêu sale 10.10 | double | 10/10/2027 | 10/10/2027 | SIÊU SALE 10.10 |
| 20/10/2027 | women2010 | Phụ nữ Việt Nam 20/10 | major | 13/10/2027 | 20/10/2027 | 20/10 · GỬI TRAO YÊU THƯƠNG |
| 11/11/2027 | double | Siêu sale 11.11 | double | 11/11/2027 | 11/11/2027 | SIÊU SALE 11.11 |
| 20/11/2027 | teacher | Nhà giáo Việt Nam 20/11 | major | 13/11/2027 | 20/11/2027 | TRI ÂN THẦY CÔ 20/11 |
| 24/11/2027 | culture | Ngày Văn hóa Việt Nam 24/11 | major | 17/11/2027 | 24/11/2027 | NGÀY VĂN HÓA VIỆT NAM 24/11 |
| 26/11/2027 | blackfriday | Black Friday | major | 26/11/2027 | 29/11/2027 ★ | BLACK FRIDAY · GIẢM SÂU NHẤT NĂM |
| 12/12/2027 | double | Siêu sale 12.12 | double | 12/12/2027 | 12/12/2027 | SIÊU SALE 12.12 |
| 25/12/2027 | christmas | Giáng sinh | major | 05/12/2027 | 25/12/2027 | MERRY CHRISTMAS |
| 01/01/2028 | double | Siêu sale 1.1 | double | 01/01/2028 | 01/01/2028 | SIÊU SALE 1.1 |
| 01/01/2028 | newyear | Năm mới 2028 | major | 26/12/2027 | 09/01/2028 ★ | HAPPY NEW YEAR 2028 |
| 26/01/2028 | tet | Tết Nguyên Đán 2028 | major | 10/01/2028 | 04/02/2028 ★ | XUÂN SANG LỘC ĐẾN · TẾT 2028 |
| 02/02/2028 | double | Siêu sale 2.2 | double | 02/02/2028 | 02/02/2028 | SIÊU SALE 2.2 |
| 04/02/2028 | thantai | Vía Thần Tài (mùng 10 tháng Giêng) | minor | 02/02/2028 | 04/02/2028 | LỘC ĐẦU NĂM |
| 14/02/2028 | valentine | Valentine 14/2 | major | 07/02/2028 | 14/02/2028 | VALENTINE · TRAO YÊU THƯƠNG |
| 03/03/2028 | double | Siêu sale 3.3 | double | 03/03/2028 | 03/03/2028 | SIÊU SALE 3.3 |
| 08/03/2028 | women83 | Quốc tế Phụ nữ 8/3 | major | 01/03/2028 | 08/03/2028 | 8/3 · TÔN VINH PHÁI ĐẸP |
| 04/04/2028 | double | Siêu sale 4.4 | double | 04/04/2028 | 04/04/2028 | SIÊU SALE 4.4 |
| 30/04/2028 | reunify | Lễ 30/4 – 1/5 | major | 23/04/2028 | 01/05/2028 ★ | ĐẠI LỄ 30/4 – 1/5 · SĂN DEAL NGHỈ LỄ |
| 05/05/2028 | double | Siêu sale 5.5 | double | 05/05/2028 | 05/05/2028 | SIÊU SALE 5.5 |
| 14/05/2028 | mother | Ngày của Mẹ | major | 07/05/2028 | 14/05/2028 | NGÀY CỦA MẸ · CẢM ƠN MẸ |
| 06/06/2028 | double | Siêu sale 6.6 | double | 06/06/2028 | 06/06/2028 | SIÊU SALE 6.6 |
| 07/07/2028 | double | Siêu sale 7.7 | double | 07/07/2028 | 07/07/2028 | SIÊU SALE 7.7 |
| 08/08/2028 | double | Siêu sale 8.8 | double | 08/08/2028 | 08/08/2028 | SIÊU SALE 8.8 |
| 26/08/2028 | thattich | Thất Tịch (mùng 7 tháng 7 âm) | minor | 22/08/2028 | 26/08/2028 | ĐÊM THẤT TỊCH |
| 02/09/2028 | national | Quốc khánh 2/9 | major | 26/08/2028 | 02/09/2028 | MỪNG QUỐC KHÁNH 2/9 |
| 03/09/2028 | vulan | Vu Lan báo hiếu (rằm tháng 7 âm) | minor | 27/08/2028 | 03/09/2028 | VU LAN BÁO HIẾU |
| 09/09/2028 | double | Siêu sale 9.9 | double | 09/09/2028 | 09/09/2028 | SIÊU SALE 9.9 |
| 03/10/2028 | midautumn | Tết Trung thu | major | 23/09/2028 | 03/10/2028 | TRUNG THU · TRĂNG TRÒN SUM VẦY |
| 10/10/2028 | double | Siêu sale 10.10 | double | 10/10/2028 | 10/10/2028 | SIÊU SALE 10.10 |
| 20/10/2028 | women2010 | Phụ nữ Việt Nam 20/10 | major | 13/10/2028 | 20/10/2028 | 20/10 · GỬI TRAO YÊU THƯƠNG |
| 11/11/2028 | double | Siêu sale 11.11 | double | 11/11/2028 | 11/11/2028 | SIÊU SALE 11.11 |
| 20/11/2028 | teacher | Nhà giáo Việt Nam 20/11 | major | 13/11/2028 | 20/11/2028 | TRI ÂN THẦY CÔ 20/11 |
| 24/11/2028 | blackfriday | Black Friday | major | 24/11/2028 | 27/11/2028 ★ | BLACK FRIDAY · GIẢM SÂU NHẤT NĂM |
| 24/11/2028 | culture | Ngày Văn hóa Việt Nam 24/11 | major | 17/11/2028 | 24/11/2028 | NGÀY VĂN HÓA VIỆT NAM 24/11 |
| 12/12/2028 | double | Siêu sale 12.12 | double | 12/12/2028 | 12/12/2028 | SIÊU SALE 12.12 |
| 25/12/2028 | christmas | Giáng sinh | major | 05/12/2028 | 25/12/2028 | MERRY CHRISTMAS |
