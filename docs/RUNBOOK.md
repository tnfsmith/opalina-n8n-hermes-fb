# Sổ tay vận hành Content Studio

## A. Cài đặt lần đầu (anh Thái, ~20 phút)
1. **Bot Telegram riêng** (không dùng AIElsa_bot: bot chỉ có một webhook, gắn trigger n8n vào bot đang dùng nơi khác sẽ cướp tin của nơi đó).
   - Telegram → @BotFather → `/newbot` → tên "Opalina Content", username ví dụ `OpalinaContentBot`.
   - n8n → Credentials → New → Telegram API → dán token → tên **Telegram Opalina Content Bot**.
   - Mở workflow `DCM19IahKqTTl0sT`, mở từng node có biểu tượng Telegram (trigger `TG: nhận tin (bot Content)`, `TG: tải file`, `TG: đáp nút`, `TG: trả lời`, `TG: trả lời + nút Soạn bài`, `TG: gửi ảnh xem trước`, `TG: gửi bài + nút duyệt`, `TG: báo đăng lỗi`) và chọn credential này. (Hoặc nhờ agent gắn hàng loạt bằng REST.)
2. **Người được dùng bot:** nhắn `/start` cho bot sau khi Publish → bot trả lời "ID Telegram của bạn: 123…". Thêm ID vào `allowedUserIds` trong node **Cấu hình**; `notifyChatIds` là kênh hoặc chat nhận mọi tin báo (kết quả đăng Facebook và website, lịch đăng lại, gợi ý lịch, nhắc dịp lễ 8h05, báo cáo thứ Hai). Từ 24/12/2026 là kênh "Opalina Content FB-Website"; bot phải là quản trị viên của kênh. Kiểm kênh: mở workflow, bấm Execute workflow ở node `Lịch: nhắc dịp lễ (8h05)`. Đổi kênh thì sửa thẳng trong node rồi Publish, không ghi ID vào repo.
3. **Skill Hermes:** trên máy Hermes (192.168.1.7): `git clone` repo này, `bash hermes/install.sh opalina_cskh`, khởi động lại Hermes. Skill nằm ở `~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-fb-content/`, `.../opalina/opalina-event-visual/` và `.../opalina/opalina-web-product/` (mỗi thư mục có `SKILL.md` + `references/`). Không cài cũng chạy được (lời nhắc n8n đã đủ luật), cài thì bài đều giọng hơn.
   Cài lần đầu hoặc cập nhật đều dùng đúng khối này (đăng nhập bằng user đang chạy Hermes; repo để riêng tư nên lần đầu git hỏi đăng nhập GitHub):
   ```bash
   cd ~
   [ -d opalina-n8n-hermes-fb ] || git clone https://github.com/tnfsmith/opalina-n8n-hermes-fb.git
   cd ~/opalina-n8n-hermes-fb && git checkout main && git pull && bash hermes/install.sh opalina_cskh
   hermes -p opalina_cskh gateway restart
   hermes -p opalina_cskh skills list | grep opalina
   bash hermes/install.sh opalina_cskh --kiem
   ```
   **Version phải thấy** ở cột DANG CAI: `opalina-fb-content` **3.6.0**, `opalina-event-visual` **2.6.0**, `opalina-web-product` **1.4.5**, dòng cuối ghi **ĐỦ 3/3 skill**. Lệnh cài so cả số version lẫn từng tệp với repo; ghi **THIẾU** là chưa xong, chạy lại khối trên. Hỏi thẳng Hermes "skill opalina-fb-content đang bản mấy?" cũng phải ra đúng số này.
   Mỗi version đổi gì: `hermes/phien-ban.json`. Lệnh khởi động lại làm trợ lý CSKH ngắt vài giây, nên chạy lúc vắng khách. Skill cũ bị thay hẳn; muốn quay lại thì `git checkout <commit cũ>` rồi chạy lại `install.sh`.
4. **Publish** workflow. Kiểm: nhắn `/start` → bot trả lời hướng dẫn.
5. R2: không đặt lifecycle xóa theo tuổi file (ảnh cũ vẫn được ♻️ dùng lại). Xem mục B5.

## B. Dùng hằng ngày
1. Gửi một album cho một mẫu: tối đa 10 ảnh và 1 video; mỗi file ≤ 20 MB. Để mô tả chung trong caption album. Gửi cùng một lượt, không tách tin nếu muốn một menu. Dùng `/dip` trước nếu cần.
2. Bot chờ 4 giây sau khi lưu từng file và đọc lại trạng thái cả bộ. Thiếu mô tả: giữ bộ và hỏi 1–2 dòng, chưa hiện nút soạn. Trả lời tin “Bộ #…” bằng tên mẫu, đặc điểm, khách muốn hướng tới, dịp hoặc link sản phẩm. Ví dụ: “Lắc tay bạc S925 xi bạch kim, xà cừ đen và ngọc biển 8 li. Quà Noel cho người thích sơ mi trắng, ghép 2 ảnh.” Chờ nhiều bộ thì gõ số bộ kiểu nào cũng được (`Bộ #23 …`, `#23 …`, `bộ 23 …`), hoặc cứ gõ mô tả trơn: bot hiện menu các mẫu đang chờ, bấm một nút là dòng vừa gõ vào đúng mẫu. Không bắt buộc lệnh nào. Album ảnh hoặc clip đơn đủ mô tả có **Soạn bài**. Nếu có cả hai, bot hỏi một lần:
   - **Chỉ bài ảnh**: giữ ảnh đúng thứ tự Telegram, bìa theo chế độ chọn; không đăng clip.
   - **Chỉ video**: giữ clip, không gắn ảnh; không hiện nút chỉnh ảnh.
   - **Tách hai bài · duyệt riêng**: một nháp album, một nháp video (ID thêm `V`), hai caption khác nhau. Không có lựa chọn đăng chung hai định dạng trong một bài. Chọn một định dạng cũng đóng bộ tư liệu, phần không chọn không lẫn vào bài sau.
3. Đối chiếu số lượng trước khi bấm. Mỗi nháp duyệt, hẹn giờ hoặc hủy riêng. Không bấm **Đăng ngay** trên nháp video nếu chỉ muốn đăng ảnh. Hai bài cùng giờ sẽ lần lượt đi theo các lượt lịch, không cùng một lượt.
   - **Đăng ngay** · **11:30** · **20:00** (giờ VN gần nhất còn tới).
   - Bài ảnh: **Ảnh gốc** · **Ảnh nhấn** · **Ảnh dịp lễ** · **🧩 Bìa ghép** · **📰 Ghép tạp chí** · **🎉 Ghép lễ hội** (cần ít nhất 2 ảnh). Ảnh dịp lễ và bìa ghép là **ảnh bìa mới thêm vào đầu**, mọi ảnh gốc vẫn đăng sau đó; bản nháp ghi "Sẽ đăng N ảnh: 1 bìa mới + M ảnh gốc". Bìa nào cũng có logo; nếu thấy "ẢNH BÌA CHƯA CÓ LOGO" thì bấm lại hoặc chọn Ảnh gốc. Kiểm màu, số hạt, khóa dây, người đeo; nếu lệch chọn gốc.
   - **📅 Chọn giờ**: bấm giờ có sẵn hoặc trả lời bản nháp `25/12 20:00`, `20h30 mai`, `9h sáng 1/1`. Bài đang hẹn giờ phải **✏️ Gỡ lịch để sửa** rồi mới đổi được.
   - **Viết lại** / đổi ảnh chỉ dành cho `review`. Muốn đăng lại bài đã đăng: ♻️ Dùng lại (mục B3). Nháp cũ lẫn ảnh và video: hủy rồi gửi lại album.
4. Đăng xong bot gửi link bài. Comment dưới bài được luồng CSKH trả lời (bài tự vào `fb_watch_posts`).
- Theo dịp: gửi `/dip christmas` (mã: tet, thantai, valentine, women83, reunify, mother, thattich, vulan, national, midautumn, women2010, teacher, culture, double, blackfriday, thanksgiving, thanks, christmas, newyear) **trước** khi gửi ảnh. `/dip tat` để bỏ. `/dip` không mã = dịp gần nhất.
- Gõ `/` để hiện danh sách lệnh. Danh sách đặt ở BotFather, cách dán: [LENH-BOT.md](LENH-BOT.md). `/menu` mở bảng nút của mọi chức năng, dùng được cả khi chưa dán.
- Xem bài đã đăng để sửa: `/baifb` (trên Page), `/baiweb` (trên opalina.vn), `/chuaweb` (Page có mà web chưa có), `/chuafb` (web có mà Page chưa có), `/loi` (đăng lỗi, quá giờ). Gõ thêm chữ để tìm, ví dụ `/baifb lắc tay`. Mỗi bài một nút, bấm là mở kèm đủ việc làm được.
- Lệnh cho một bài (`/gia`, `/vietlai`, `/trangtri`, `/dai`, `/hengio`…): đang mở bài nào thì làm bài đó; chưa mở thì bot hiện danh sách để chọn.
- `/bo` luôn hỏi trước khi bỏ, kể cả khi chỉ còn một bộ; `/bo #23` hoặc nút Bỏ chỉ bỏ đúng bộ đó. Ghi chú gửi trước chỉ ghép với bộ kế tiếp trong 30 phút.
- Chữ gõ vào chat thuộc mẫu nào, theo thứ tự: số bộ trong câu → tin hoặc ảnh được bấm trả lời → bản nháp đang mở → bộ vừa chọn → bộ duy nhất đang chờ (hoặc duy nhất còn thiếu mô tả) → menu để bấm. Bộ vừa chọn đã đủ mô tả mà còn bộ khác chưa có thì một mô tả mới cũng ra menu, không đoán.
- `/cho` (hoặc gõ “danh sách chờ”, `/mota` trống, `/xem` trống) mở menu: bộ ảnh, bài Facebook chờ duyệt, bài website còn dở. Quá 8 mẫu có nút Xem tiếp.
- **Viết lại** mở menu: Tự chọn theo mẫu, Tạp chí, ❤️ Tặng người yêu, 🌷 Tặng mẹ, ☕ Tặng đồng nghiệp, 🎁 Quà tặng chung, Gợi ý phối đồ, Bán hàng, Đời thường (bỏ lễ), Chọn dịp cho bài và bìa. **Theo lịch 7 ngày** chỉ chọn dịp lớn; không có thì dùng bài thường. Không tự áp lễ cho mọi mẫu. Có thể yêu cầu trong mô tả như “quà Noel”, “không ghép”, “giữ nguyên ảnh gốc”.
- Thay toàn bộ mô tả: Reply **tin bản nháp của bot** hoặc gửi `/sua <ID nháp> <mô tả mới>`. Áp dụng ngay cho nháp `review` đó, không sửa bài khác. Nếu thiếu thông tin, bot yêu cầu bổ sung. Nháp cũ chưa có mô tả phải bổ sung trước khi đăng. Nếu viết lại lỗi, giữ bản cũ. Không có mẫu catalog hợp lệ thì không thêm giá hoặc link sản phẩm.
- Nếu có hai góc bổ trợ nhau, Hermes có thể đề xuất bìa ghép. Bìa ghép dùng tối đa 5 ảnh đầu, ảnh đầu làm chính, theo dịp đang chọn (không có dịp thì "Dấu Ấn Tinh Tế"). Không thay ảnh nếu bài chỉ có clip. Lời nhắn có chữ "ghép", "collage", "bìa ghép" cũng bật bìa ghép.

### B2. Giá và khuyến mãi
**Gõ thẳng vào chat, không cần bấm trả lời.** Bot áp dòng vừa gõ cho bài anh mở gần nhất (vừa bấm nút hoặc vừa được bot hiện ra). Cũng ghi được trong mô tả gửi kèm ảnh, hoặc bấm **💸 Giá, ưu đãi**.
| Gõ | Bài và bìa in ra |
|---|---|
| `3tr 30%`, `30% 3tr`, `sale 30% 3tr`, `giá 3tr giảm 30%` | khách trả 3.000.000đ, giá gốc 4.290.000đ, giảm 30%, tiết kiệm 1.290.000đ |
| `1tr6 30% + dây 550k 30%`, `nhẫn 1tr 30% + bông tai 800k 20%` | **combo**: mỗi món giảm riêng, bài và bìa in tổng: trọn bộ 2.150.000đ, giá gốc 3.076.000đ, giảm 926.000đ, rồi tới từng món |
| `1.600k`, `1t6`, `1 triệu 6`, `550 nghìn`, `mặt dây 1600 30% + dây 550 30%`, `2tr3 -> 1tr6` | gõ tắt kiểu nào cũng ra cùng con số; số trần chỉ được hiểu là nghìn khi đứng cạnh tên món và đi với % hoặc với một món khác đã có giá |
| `combo mặt dây + dây bạc 2tr150 30%`, `set nhẫn và bông tai 1tr8` | một giá cho cả bộ |
| Bài website của mặt dây chỉ có giá combo | bán trọn bộ đúng giá đó, khách chọn dây 42 hay 45 cm; bot không hỏi tách giá. Muốn bán riêng: gõ `mặt dây 1tr6 30% + dây 550k 30%` |
| `mặt dây + dây bạc 2tr150 30%` (một giá, không có chữ combo) | bot nói đang hiểu là giá sợi dây và chỉ cách gõ `combo 2tr150 30%` |
| Đang mở bài combo: `dây 600`, `mặt dây 1tr7 20%`, `dây 40%`, `trọn bộ 2tr`, `bỏ dây` | đổi đúng món đó, đổi giá cả bộ, hoặc chỉ còn bán mặt dây |
| Đang mở bài combo: `dây 600, trọn bộ 2tr`, `trọn bộ 2tr (dây 600)`, `mặt 1tr7, combo 2tr` | sửa giá món đó rồi đặt giá cả bộ, giữ đủ các món và mức giảm: 2.000.000đ, giá gốc cộng từ từng món |
| Đang mở bài combo có giảm giá: `mặt dây 1tr7 + dây 600` | đổi giá hai món, giữ mức giảm đang có, bot nói rõ. Muốn hết giảm: `bỏ sale`, hoặc ghi `nguyên giá` sau món đó |
| Gõ lại cả câu mô tả của bài đang mở kèm giá | sửa giá bài đó. Có một chữ tả món chưa có trong bài thì là mẫu khác |
| `dây 600, trọn bộ 2tr` khi bài chưa có giá mặt dây | in giá trọn bộ 2.000.000đ, bot nói còn thiếu giá món nào |
| `… + dây 550k 30%, combo 2tr` | combo có giá chốt riêng: trọn bộ 2.000.000đ, từng món ghi "mua lẻ" |
| `combo nhẫn và bông tai 1tr8 30%` | combo một giá, không in giá từng món |
| Bài đang là combo: `40%` · `dây 600k` · `combo 2tr` · `bán lẻ` | mọi món giảm 40% · chỉ đổi giá dây · đổi giá trọn bộ · chỉ bán món chính |
| `nhẫn 1tr, bông tai 800k` (dấu phẩy, không ghi combo) | hai giá lẻ khác nhau: chưa in giá, bot chỉ cách gõ |
| `3tr6` (bài đang có 30%) | đổi giá, giữ 30% |
| `40%` (bài đang có 3tr) | đổi mức giảm, giữ 3tr |
| `giá gốc 3tr9 còn 3tr` | dùng đúng hai giá |
| `flash sale 20% 2tr5 đến 31/12` | FLASH SALE, 2.500.000đ, giá gốc 3.130.000đ, giảm 20%, đến hết 31/12 |
| `sale ngày đôi 1-1 …`, `black friday …`, `tri ân khách hàng …`, `tạ ơn …` | nhãn và bìa theo đúng tên |
| `hot 3tr` | nhãn HOT, chỉ in giá, không gạch giá |
| `nhãn “Quà cuối năm” 15% 1tr8` | nhãn tự đặt |
| `bỏ sale`, `ẩn giá` | gỡ ưu đãi; không in giá |
| không gõ giá, mẫu đang giảm trên opalina.vn | bài và bìa **tự có** giá đang bán, giá gốc, phần trăm, dải giảm giá như trên web |
| `theo giá web`, hoặc nút **🌐 Theo giá đang bán trên web** | bỏ giá đã gõ, lấy lại đúng giá trên opalina.vn |

**Luật (anh Thái chốt 14:58 ngày 22/12/2026, thay luật cũ cộng thêm 30%):** số tiền gõ là giá khách trả; phần trăm gõ là phần trăm in ra; giá gốc tính ngược, làm tròn lên chục nghìn. Con số in to (14:59): tiết kiệm từ 500.000đ trở lên thì in số tiền, ít hơn thì in phần trăm. Đổi mốc ở `nguongGhiTien` trong node **Cấu hình**.
Gõ cả ba số mà không khớp nhau (`giá gốc 4tr2 còn 3tr giảm 30%`) thì bài chỉ in số tiền và bot báo phần trăm đúng. Giá gốc nên là giá Opalina đã bán thật.
Bài đã đăng hoặc nằm trong kho mà gõ giá mới: bot tự tạo bản nháp mới, bản cũ giữ nguyên. Đổi giá không viết lại thân bài và không gọi lại model ảnh. Bài soạn theo luật cũ được tính lại khi mở.

**Giá đang giảm trên opalina.vn (anh Thái 26/12/2026).** Ghi chú không có giá mà bài gắn đúng sản phẩm trên web thì bot lấy giá đang bán, giá gốc và tự gắn nhãn SALE theo tên dịp.
- Mặt dây lấy giá chiếc mặt (đúng cỡ li trong ghi chú hoặc tên mẫu), không lấy giá sợi dây. Mẫu khác có nhiều phân loại thì in “từ …” theo phân loại rẻ nhất còn hàng, kèm giá gốc của chính nó.
- Anh gõ giá, phần trăm hay nhãn thì theo anh. Gõ đúng bằng giá web thì vẫn giữ mức giảm của web.
- Nhãn của web không ghi vào ghi chú: web hết giảm thì mở bài ra (`/xem`) hoặc viết lại là bài hết giảm theo. Bài đang hẹn giờ không tự đổi; bài đăng lại theo lịch đọc giá web ngay lúc đăng.
- Bản nháp soạn trước 26/12/2026 thiếu dải: bấm mở là bot dựng lại bìa. Bấm đăng ngay từ tin cũ thì bot chặn và chỉ cách mở.
- Website không trả lời kịp giá từng phân loại thì bot không đoán mức giảm, chỉ in “từ …”. Mở lại bài sau là có.

### B2b. Trang trí theo dịp (🎀)
Bấm **🏷 Dải giảm giá** dưới bản nháp để chọn 1 trong 16 mẫu dải, hoặc gõ: `dải trong suốt`, `dải kính mờ`, `dải xanh rêu`, `dải nhũ vàng`, `dải tự chọn`. Không chọn thì bot lấy bảng giá đi kèm style bìa. Đổi dải không gọi model ảnh, nền và ảnh giữ nguyên. Bìa ghép dựng trước ngày 23/12/2026 vẫn dùng được; bấm lại 🧩 là ra bố cục ảnh chính lớn. Danh sách: [dai-giam-gia.md](../hermes/skills/opalina-event-visual/references/dai-giam-gia.md).

Bấm **🎀 Trang trí** dưới bản nháp để chọn kiểu của dịp (5 đến 9 kiểu, bấm ➡️ xem trang sau), hoặc gõ thẳng: `trang trí bánh chưng bánh tét`, `kiểu dân gian ngày Tết`, `trang trí hoa mai`, `nền dải ngọc trai`. Danh sách đủ: [kieu-trang-tri.md](../hermes/skills/opalina-event-visual/references/kieu-trang-tri.md). Bản nháp mới tự xoay kiểu. Đổi sang kiểu của dịp khác thì bìa và nhãn ưu đãi theo dịp đó, bot nhắc bấm ♻️ nếu lời bài còn viết cho dịp cũ. Vì sao mỗi dịp trang trí và viết như vậy: [DIP-LE.md](DIP-LE.md).

### B2c. Style theo dịp (`/style`, màn Style theo dịp trên web)
Một **style** gồm họa tiết, màu nền, tiêu đề in trên bìa và bảng giá (dải giảm giá) đi kèm. Có 130 style cho 20 nhóm dịp, 3 bố cục (Thiệp, Tạp chí, Lễ hội), 16 bảng giá.
- **Trên web:** https://content.opalina.vn/#/style. Chọn dịp ở cột trái là thấy hết bìa của dịp đó, vẽ bằng đúng bộ vẽ của bot. **Xem trên ảnh** đổi ảnh mẫu thành ảnh của một bài đã soạn. Bỏ dấu tích là tắt style hoặc bố cục, bấm 🏷 đổi bảng giá đi kèm. Bấm **Lưu** một lần cho mọi thay đổi.
- **Trên Telegram:** `/style`, chọn dịp, bấm từng dòng để bật ✅ hoặc tắt ⬜, lưu ngay. **🖼 Xem ảnh các style** gửi một tấm có đủ bìa của dịp. Đổi bảng giá và tạo style thì làm trên web. Hai nơi cùng một cài đặt.
- **Bot chọn thế nào:** bài mới và bài chuyển sang dịp khác lấy style đang bật **ít dùng nhất trong 60 ngày**, đổi luôn bố cục, nên dùng hết các style rồi mới quay lại. Hai bài liền nhau không trùng. Ghi chú nêu tên style hoặc bố cục thì theo ghi chú, kể cả style đang tắt.
- **Thêm style:** **Gợi ý style mới** cho 8 mẫu chưa có trong dịp (họa tiết, màu, tiêu đề, bảng giá đều khác), chọn mẫu thích rồi thêm. **Tự tạo style** hoặc **Làm bản khác** để tự chọn từng phần. Một style tự tạo dùng được cho nhiều dịp, tối đa 40 style.
- Tắt hoặc xóa style không đổi bìa đã dựng. Mỗi dịp luôn còn ít nhất một style và một bố cục.

### B3. Kho mẫu, đăng lại, quay về bản trước
- Mọi thay đổi trên bản nháp được lưu ngay. **↩️ Bản trước** xoay vòng 5 bản gần nhất.
- **💾 Lưu vào kho** chụp nguyên bản đang xem (bìa, giá, lời văn). Sửa tiếp bản nháp không ảnh hưởng bản đã lưu. Một mẫu lưu được nhiều kiểu.
- **/kho** hoặc **📂 Kho mẫu**: xem Đã lưu, Đã đăng, Đang hẹn, Đang soạn; `/kho lắc tay` để tìm. **♻️ Dùng lại** tạo bản nháp mới từ mẫu đó, giá lấy lại theo web nếu ghi chú không ghi giá; bản cũ giữ nguyên.
- **/lich** xem bài đang hẹn. **/xem <ID>** mở lại bất cứ bài nào kèm đủ nút.

### B3b. Ảnh và clip gửi chung một lần (`/tulieu`)
- Gửi ảnh kèm clip rồi chọn **🖼 Chỉ bài ảnh**, **🎬 Chỉ video**, **✂️ Tách hai bài** hay **💾 Lưu riêng · soạn sau** thì ảnh và clip đều được lưu thành hai phần riêng, và bot báo 💾 Đã lưu riêng.
- Đăng hoặc hẹn xong một phần, bot nhắc phần còn lại kèm nút mở nháp, soạn bài, hoặc hai giờ hẹn gợi ý từ ngày hôm sau. Các phần khác đã đăng hoặc đã hẹn thì bot im lặng. Hủy nháp không làm mất ảnh, clip.
- Gõ `/tulieu` (hoặc “tư liệu”, “clip chưa đăng”) để xem mọi bộ, `/tulieu 49` để mở bộ #49. Có nút trong `/cho` và `/kho`.
- Bài soạn từ tư liệu lấy mô tả, giá, dịp của bài mới sửa nhất cùng bộ. Hai bài ghi giá khác nhau thì bot nói trước.
- Nhiều clip một lượt: mỗi clip một bài, soạn clip 1 trước, các clip sau nằm trong tư liệu.
- **🗑 Bỏ khỏi tư liệu** chỉ cất bộ khỏi danh sách, không xóa tệp; bấm **↩️ Lấy lại** để dùng tiếp.

### B3c. Lịch đăng lại, xoay vòng bài đã đăng (`/xoay`)
- **Bot tự gợi ý theo dịp.** Dịp đang bán có từ 2 bài đã đăng mà chưa có lịch thì bot gom thành **lịch nháp** và nhắn “💡 GỢI Ý LỊCH ĐĂNG LẠI”. Bài mới của dịp tự vào nháp. Đã có lịch thì bot chỉ hỏi **➕ Thêm vào lịch / Không thêm**, mỗi bài một lần. Bài đăng sau lượt cuối vẫn vào nhóm nhưng không đăng lại. Bấm **🗑 Bỏ gợi ý** thì dịp đó thôi gợi ý. Không lịch nào tự bật.
- Bot nhắn trong khoảng 5 phút sau khi bài lên Page, từ 7h đến 22h; bài đăng đêm thì gợi ý lúc 8h05 sáng.
- **Thẻ sự kiện**: bài nào cũng tự có một thẻ (`Christmas2026`, `NewYear2027`, `Tet2027`, `2-2-2027`, `20-10-2027`…). `/the` xem các nhóm, `/the Tet2027` hoặc `#Tet2027` lọc kho. Đổi thẻ: trên web, mở bài, mục Thông tin.
- **Hashtag sự kiện**: bài lên Facebook tự có hashtag theo thẻ, ngay sau `#Opalina`: `#Christmas2026`, `#Tet2027`. Facebook không nhận dấu gạch ngang và hashtag toàn số, nên `2-2-2027` thành `#Sale2_2_2027`, `20-10-2027` thành `#Ngay20_10_2027`. Bài đăng lại lấy hashtag theo ngày đăng lại. Đặt thẻ “Không thuộc sự kiện” thì không có. Bài đã lên Facebook từ trước không bị sửa.
- **Cách xoay vòng** (nút 🔀, hoặc gõ “ảnh clip xen kẽ”, “2 ảnh 2 clip”, “cũ nhất trước”, “ngẫu nhiên” kèm giờ đăng): mỗi vòng mỗi bài đăng đúng một lần, bài lâu chưa đăng lên trước, bài vừa đăng không bị đăng lại sớm. Trên web bấm mũi tên ở Thứ tự xoay vòng là chuyển sang **Tự xếp**.
- Gõ “đăng ngày 2 lần 8h sáng 18h chiều”, “xoay vòng bài Noel 8h 20h trong 5 ngày”, hoặc `/xoay`. Có nút **🔁 Lịch đăng lại** trong `/kho`; trên web là màn **Đăng lại FB**. Hai nơi cùng một danh sách lịch.
- Bot tự chọn dịp đang có nhiều bài đã đăng nhất và tích sẵn bài của dịp đó (mẫu đăng nhiều lần chỉ lấy bản mới nhất). Đổi giờ, thời gian, dịp, từng bài bằng nút rồi bấm **▶️ BẬT LỊCH**. Chưa bấm thì chưa đăng gì.
- Thời gian: đến hết dịp, trong 1 đến 60 ngày, hoặc đến một ngày. Mỗi ngày tối đa 6 giờ, cách nhau từ 30 phút; tối đa 40 bài.
- Bài đăng lại giữ nguyên bìa, giá, lời văn. Tới lượt, bot kiểm lại và bỏ qua bài đã hết ưu đãi, hết dịp, hết hàng trên web, đã bỏ khỏi kho, hoặc bìa in giá mà web đã đổi giá; lấy bài kế tiếp và nhắn lý do một lần.
- **⏸ Tạm dừng**, **⏹ Dừng hẳn**, đổi giờ, bỏ bài có hiệu lực ngay, kể cả khi bài đã được xếp sẵn cho lượt sắp tới. Bài đã lên Facebook giữ nguyên.
- n8n tắt qua giờ đăng: lượt đó bỏ, bot nhắn “lỡ lượt”, không đăng dồn.
- Tắt khẩn cấp cả tính năng: trên n8n, tắt (Deactivate) node `Xoay: lịch đang chạy` rồi Publish. Bài hẹn thường vẫn chạy.

### B3d. Chuyển chiến dịch cũ sang dịp mới (Christmas2026 → NewYear2027)
Dịp cũ hết, dịp mới bắt đầu bán: bot viết lại từng bài cũ thành **bài mới** cho dịp mới, rồi gom vào lịch của dịp mới. Bài cũ trên Page và trong kho không đổi.
- **Mở ở đâu:** web, màn Đăng lại FB, nút **🔄 Chuyển chiến dịch cũ**, hoặc nút **Chuyển sang …** trên lịch đã kết thúc. Telegram: `/xoay` rồi **🔄 Chuyển chiến dịch cũ sang dịp mới**. Chọn chiến dịch nguồn, bỏ bớt bài nếu muốn, chọn một trong hai:
  - **Viết thành bản nháp:** xem từng bài rồi bấm Bật lịch. Chưa bài nào lên Facebook.
  - **Viết xong thì chạy lịch luôn:** viết đủ bài thì lịch tự chạy, tới giờ là đăng.
- **Giữ nguyên:** mẫu, giá, giá gốc, phần trăm, giá từng món của combo, người nhận, ảnh gốc, clip, mẫu dải giá đã chọn tay. **Làm mới:** lời bài, hashtag, kiểu trang trí và tiêu đề bìa. Hạn ưu đãi cũ đã qua thì bỏ hạn, giữ giá.
- **Bài nào cũng khác bài nào:** trước khi viết, bot đọc các bài cùng dịp trong 60 ngày rồi chọn cho bài mới một **cảnh**, một **góc viết** (theo dịp, quà tặng, phối đồ, bán hàng, tạp chí) và một **style bìa** ít dùng nhất trong số đang bật cho dịp đó (§B2c), đổi luôn bố cục. Bài có clip không có bìa nên không chiếm suất kiểu bìa. Đề bài nêu câu mở, câu ưu đãi của các bài trước và những hình ảnh đã dùng từ hai bài (nhà hàng, váy đen, nâng ly…) để tránh; viết xong bot soát lại, còn trùng thì nhờ sửa một lần. Bấm **Viết lại** trên bản nháp đã chuyển dịp thì sang cảnh khác, bìa giữ nguyên.
  - Danh sách cảnh: `data/canh-dip.json` (19 dịp, mỗi dịp từ 8 cảnh). Thêm cảnh thì thêm một dòng `[mã, góc, cảnh]`, build rồi đẩy lại bot. Luật chọn và danh sách hình ảnh hay lặp: `code/da-viet.js`.
- Mỗi bài khoảng 2 phút. **⏹ Dừng viết tiếp** thì các bài đã viết vẫn còn. n8n khởi động lại giữa chừng thì lịch 5 phút viết tiếp; một bài viết quá 20 phút coi như hỏng và được thử lại một lần.
- AI còn nhắc dịp cũ thì bot nhờ sửa, vẫn còn thì bỏ câu đó, bỏ không nổi thì không lưu bài và nêu lý do. Bìa không dựng được thì bài dùng ảnh gốc và **nằm ngoài lịch** tới khi bìa được làm lại.
- Bản nháp tới lượt thì lên Page lần đầu (tin “🆕 Đã đăng bài mới”), các vòng sau là đăng lại như thường.
- **Tự động lúc 8h05:** trong 3 ngày sau khi một dịp lớn hết mà dịp lớn kế tiếp đang bán, bot tự viết sẵn tối đa 10 **bản nháp**, mỗi cặp dịp một lần, không tự đăng. Đổi ở web, Cài đặt, mục **Khi một dịp lớn kết thúc** (`chuyenDip`): `nhap` viết sẵn bản nháp (mặc định), `hoi` chỉ nhắn hỏi, `chay` viết xong chạy lịch luôn.
- Chiến dịch đã chuyển sang một dịp, hoặc anh đã bấm Thôi, thì bot và web không mời chuyển nó sang dịp khác nữa. Muốn chuyển thêm thì bấm nút Chuyển chiến dịch cũ và tự chọn.
- Mở từ web thì xem tiến độ trên web, Telegram không nhắn. Mở từ Telegram hoặc bot tự làm thì có một tin khi xong.
- Trang sản phẩm trên opalina.vn không đổi: phần này chỉ viết bài Facebook.
- Sản phẩm đang bán, giá trên web: bot vẫn kiểm trước mỗi lượt đăng như B3c.

### B4. Kênh mua hàng ở cuối bài
Mở node **Cấu hình** trên n8n, mục `kenh`. Mỗi dòng một kênh: `bat: false` để tắt, chép dòng để thêm, đổi thứ tự dòng để đổi thứ tự in. Lưu rồi Publish. Bài soạn hoặc sửa sau đó dùng danh sách mới; lần đẩy code sau vẫn giữ danh sách trên n8n.
`linkTrongBai: false` in tên kênh không kèm link. Dùng khi Facebook báo giới hạn số bài có link: từ 12/2025, mở rộng 9/2026, một số Page chưa đăng ký gói trả phí của Meta chỉ được 2 bài có link ngoài mỗi tháng ([Social Media Today](https://socialmediatoday.com/news/facebook-pages-get-charged-for-link-posts/830743)). Nhiều link trong một bài vẫn tính là một bài; link do Page viết ở bình luận cũng bị tính ([Blotato](https://www.blotato.com/blog/meta-one-link-limits)). Page chưa thấy thông báo này thì cứ để `true`.

### B4b. Link sản phẩm trong bài đã đăng
Đăng một mẫu lên opalina.vn xong, các bài Facebook cùng mẫu đang ghi `Website Opalina: https://opalina.vn` tự đổi sang link sản phẩm, kể cả bài đã lên Page và bài đang hẹn giờ. Kết quả báo vào kênh Telegram.

**Clip gửi riêng, clip đăng tay, bài trỏ nhầm mẫu:** gõ `/link`, bấm bài, bấm sản phẩm. Vừa đăng mẫu mới lên web mà trên Page có clip giống mẫu đó thì bot tự hỏi, bấm ✅ là xong. Facebook không cho sửa bài nào thì bot đưa link để dán tay.

Xem bài nào sẽ đổi mà chưa sửa: mở workflow "Đồng bộ link website → bài Facebook" trên n8n, bấm Execute, xem node `So link`. Chi tiết: [DONG-BO-LINK.md](DONG-BO-LINK.md).

### B4c. Sửa lời bài đã đăng trên Page
`/baifb` → bấm bài → **✏️ Sửa lời trên Page** → gõ lời mới → xem lại → **✅ Cập nhật lên Page**. Trên web: Bài viết FB → mở bài → **Sửa lời bài trên Page**. Dòng giá, kênh mua, hashtag, ảnh giữ nguyên. Bài anh đã sửa tay trên Facebook thì bot không đè, chỉ đưa link.

### B4d. Lấy sản phẩm từ opalina.vn về soạn bài Page
`/chuafb`, hoặc trên web: Bài website → **🛍 Bài opalina.vn**. Bấm mẫu, bot lấy ảnh, tên, link về thành một bộ rồi soạn như thường. Mẫu ⚠️ là có bài giống mẫu đó, xem thử trước khi soạn. Chi tiết: [SAN-PHAM-WEB.md](SAN-PHAM-WEB.md).

### B5. Rà kho ảnh (/don)
Gõ `/don`: bot đếm kho ảnh và hai bảng, chia ra **đang dùng**, **trong hạn giữ**, **hết hạn giữ**, file trùng, nháp bỏ quên và bài thiếu file. Bản này chỉ báo cáo, không xóa gì. 9:00 thứ Hai bot tự gửi báo cáo cho `notifyChatIds` nếu có thứ cần xem.
Gửi lại đúng ảnh hoặc clip cũ: bot dùng file đã có và chỉ ID thiết kế cũ, bấm `/xem <ID>` để mở lại thay vì soạn từ đầu.
Tin "RÀ KHO DỪNG GIỮA CHỪNG": không đọc được R2 (kiểm credential "R2 sp.opalina@gmail.com") hoặc một bài có `media_json` hỏng (ID ghi trong tin). Luật đầy đủ: [DON-KHO.md](DON-KHO.md).

## C. Chạy thử (không đăng)
n8n → workflow → nút Execute → chọn **From Chạy thử bằng tay**. Giả lập tin có ảnh `testImageUrls` + `testNote` (+ `testTheme`), chạy tới bản nháp, lưu `content_posts` với `chat_id = test`. Các node Telegram gửi sẽ báo lỗi vì chat "test" không có thật: bình thường. Xem kết quả ở node `Xem trước: chuẩn bị`.
Thử đăng không lên Facebook: đặt `dryRunPost: true` trong Cấu hình.

## D. Sự cố
| Hiện tượng | Kiểm | Xử lý |
|---|---|---|
| Bot im lặng | Executions có lượt mới không? Workflow đã Publish? Credential Telegram đúng bot? | Nếu không có lượt: `https://api.telegram.org/bot<TOKEN>/getWebhookInfo` (anh tự gõ, không dán token vào chat); Publish lại |
| "Bot này chỉ dành cho quản trị" | ID chưa có trong `allowedUserIds` | Thêm ID |
| "Tải tư liệu chưa đủ" | Một file trong album rớt mạng khi tải từ Telegram hoặc khi lưu R2. Bot đã tự thử 3 lần | Bấm **Dùng … đã nhận** để làm tiếp với phần đã tải được, hoặc **Bỏ bộ #…** rồi gửi lại cả bộ. Bộ lỗi không chặn các bộ khác. File đã lưu rồi thì bot dùng lại, không lưu thêm |
| "Không tải được file" | File > 20MB (giới hạn Bot API) | Nén video hoặc gửi ảnh |
| Bài không có giá/link, cảnh báo "Chưa nhận ra mẫu" | Mẫu chưa có trên opalina.vn, hoặc mô tả quá chung | Trả lời tin nháp bằng mô tả kèm đúng link sản phẩm opalina.vn |
| "Đang dùng bài dự phòng" | Cả `9router: viết bài` và `Hermes: viết bài` đều lỗi? Xem execution | Bài mẫu vẫn đăng được; sửa Hermes rồi ♻️ |
| "Không sửa được ảnh" | Node `Ảnh: gọi model…` lỗi quota/429 | Bản nháp dùng ảnh gốc; thử ✨ sau; đổi `imageModel`/`imageFallback` trong Cấu hình |
| "Đăng … lỗi" | `error` trong `content_posts`; token Page (`fb_pages`), quyền `pages_manage_posts` | **Mở Page xem bài đã lên chưa** rồi mới 🔁 Thử lại (tránh trùng). Token hỏng: chạy "Danh sách Page: làm mới" ở workflow CSKH |
| Bài kẹt `posting` | Lượt đăng bị ngắt giữa chừng | Xem Page; chưa có bài thì sửa status thành `failed` trong `content_posts` rồi 🔁 |
| Lịch không đăng | Workflow phải đang Publish (trigger 5 phút chỉ chạy khi active) | Publish |
| Gõ giá mà bot nói "Chưa có bài nào đang mở" | Chat chưa mở bài nào từ lúc cập nhật và không có nháp trong 24 giờ | `/kho`, bấm 👁 Xem bài hoặc ♻️ Dùng lại, rồi gõ lại |
| Bot áp chữ vừa gõ vào nhầm bài | Bài đang mở là bài bot hiện ra gần nhất | Bấm ↩️ Bản trước ở bài bị đổi; `/xem <ID>` bài cần sửa rồi gõ lại, hoặc bấm trả lời đúng tin bản nháp |
| Đăng web rồi mà bài trên Page vẫn ghi trang chủ | Workflow `utO9kmdXq4IIXo8x` có đang Publish? Kênh báo có tin 🔗 không? Bài có phải do bot đăng? | Chờ lượt rà 5 phút. Vẫn chưa đổi thì gõ `/link` và chọn đúng sản phẩm cho bài đó |
| `/chuafb` hoặc tab Bài opalina.vn báo kiểm tra workflow | Workflow "Lấy sản phẩm opalina.vn về soạn bài FB" có đang Publish? | Publish lại; bot và phần khác của web không phụ thuộc workflow này |
| Gõ `/` không hiện danh sách | Đã dán lệnh ở BotFather chưa | [LENH-BOT.md](LENH-BOT.md), dán xong đóng hẳn Telegram rồi mở lại |
| Execution đỏ ở `Nhớ: ghi` | Ghi dòng "bài đang mở" lỗi | Không ảnh hưởng bài; bấm trả lời tin bản nháp vẫn sửa được |

## E. Cập nhật lịch dịp (mỗi năm hoặc khi telebot đổi)
```bash
node scripts/gen-occasions.mjs ../telebot-shop > data/occasions.json
node n8n/content-studio/build.mjs && node scripts/gen-node-doc.mjs
# đẩy lên n8n bằng scripts/n8n-push.js, commit
```
build.mjs chỉ chèn 2 năm tới vào workflow. Đầu mỗi năm chạy lại.

## F. Đổi model ảnh / giọng bài
- Model viết bài: `modelViet` cho bài Facebook, `modelWeb` cho bài website (xem `docs/CONTENT-MODEL.md`).
- Model ảnh: `imageModel`, `imageFallback`, `imageQuality` trong `code/00-cau-hinh.js`. Thử model mới như `docs/IMAGE-MODEL.md`.
- Bối cảnh trang trí: `data/theme-kit.json` (chỉ mô tả bối cảnh quanh sản phẩm).
- Giọng/luật bài: lời nhắc trong `code/30-soan-chuan-bi.js` + guardrails `code/32-kiem-bai.js`; sửa xong chạy `node scripts/gen-fb-skill.mjs` để skill `opalina-fb-content` khớp.

## G. Kiểm thử và xử lý album
- `node n8n/content-studio/build.mjs && node scripts/gen-node-doc.mjs && node --test scripts/test-*.mjs`. Kiểm tra case 2 ảnh + 1 clip, callback cũ, ảnh thiếu, giá/link và trạng thái đã đóng. Không gọi Facebook trong test.
- Không dùng `$getWorkflowStaticData` làm khóa album. `content_inbox` giữ chỗ trước khi tải. Kiểm `chat_id`, `media_group`, `msg_id`, `used_by`. Video chậm: đợi hết `uploading`; bấm khi chưa đủ thì gửi lại đúng album. Kẹt `uploading` quá 10 phút tính là lỗi tải. Nếu lỗi tải, bấm nút trên tin báo lỗi. Không gộp hai album khác ID.
- Nếu `busy:D…` treo: kiểm tra execution đã dừng và `content_posts` theo cả `D…` và `D…V`. Nếu đã có nháp thì không chạy lại. Nếu không có nháp và không còn execution, quản trị mới trả dòng neo về `menu` và dùng nút cũ. Tương tự với `uploading` bị ngắt: xác minh rồi đánh `dropped` cho cả bộ lỗi trước khi gửi lại.
- Cập nhật workflow đã Publish bằng Public API: `PUT /api/v1/workflows/DCM19IahKqTTl0sT?publishIfActive=false` để lưu **draft**. Không bỏ tham số: server tự republish theo mặc định. Đọc lại `versionId`, `activeVersionId`, kiểm cấu hình đang chạy, credential, lịch, webhook và `dryRunPost`. Chỉ Publish theo AGENTS.md.

## H. Đăng sản phẩm lên website
**Cài một lần (anh Thái, ~5 phút):**
1. opalina.vn/wp-admin → Người dùng → Hồ sơ (tài khoản có quyền Quản lý cửa hàng) → **Mật khẩu ứng dụng** → tên "n8n Content Studio" → Thêm. Chép mật khẩu (chỉ hiện một lần), không dán vào chat hay repo.
2. n8n → Credentials → New → **WordPress API** → URL `https://opalina.vn`, Username = tên đăng nhập WP, Password = mật khẩu ứng dụng → tên **WordPress opalina.vn** → Save.
3. Đẩy workflow bằng `scripts/n8n-push.js` (`csPush('DCM19IahKqTTl0sT')`). Kết quả có dòng `website: Đã nối WordPress…`: script đã gắn credential vào 6 node `WP: …` và bật `webReady: true`. Nếu ghi `CHƯA nối`, các node `WP: …` bị tắt để vẫn Publish được; bot vẫn soạn và xem trước bài web nhưng chưa đăng. Script giữ nguyên `dryRunPost`, `allowedUserIds`, `notifyChatIds` đang chạy.
4. Thử lần đầu: giữ `dryRunPost: false`, bấm **📥 Lưu nháp WP** với một mẫu, mở link wp-admin trong tin trả lời để xem. Khách chưa thấy bản nháp. Ổn thì bấm ✅ Đăng lên web, không thì xóa nháp trong wp-admin. `dryRunPost: true` chỉ giả lập, **không ghi gì lên WordPress**, và đánh dấu bài web thử là đã đăng, nên muốn đăng thật mẫu đó phải soạn từ bản nháp mới.

**Dùng:**
- Nút 🌐 luôn có dưới bản nháp ảnh và bài trong kho, nhãn đổi theo tình trạng bài web (Soạn, còn thiếu tin, Xem, Cập nhật, Đã có trên web). Đổi giá ở bài Facebook xong, bấm **Cập nhật bài web** để bài web theo giá mới. Hoặc gửi `/web <ID nháp> <loại, đá thiên nhiên hay nhân tạo, mấy li, bạc S925 xi gì, giá (và mức giảm nếu có)>`.
- ✏️ **Sửa tiêu đề**: bấm nút dưới bài web rồi gõ tên mới, hoặc gõ thẳng `tiêu đề: Mặt Dây Hoa Ngọc Trai Biển 8 Li – Bạc S925`. Trên web: ô Tiêu đề. Bot giữ đúng từng chữ, viết lại lời mô tả, kiểu dáng, SEO, đường dẫn cho khớp; giá, ảnh, danh mục, SKU giữ nguyên. Gõ sau đó `ngọc 7 li` thì số li trong tiêu đề đổi theo; đổi loại hay đổi đá thì bot dựng lại tiêu đề và báo. Trả lại cho bot tự đặt: `tiêu đề: tự đặt`. Sản phẩm đang bán: xem dòng dưới.
- 📝 **Sửa tiêu đề, nội dung sản phẩm đang bán** (mẫu do bot đăng): mở bài website của mẫu, bấm ✏️ Sửa tiêu đề hoặc 📝 Sửa nội dung rồi gõ điều cần sửa. Trên web: ô Tiêu đề và mục Sửa nội dung. Bot soạn **bản sửa riêng, khách chưa thấy gì**, rồi gửi tệp đặt bản đang bán cạnh bản sửa, phần đổi tô vàng.
  - **✅ Cập nhật lên opalina.vn**: lúc này trang khách xem mới đổi. Mỗi lần đều phải bấm. ❌ bỏ bản sửa thì trang giữ nguyên.
  - Chỉ tiêu đề, mô tả, mô tả ngắn và SEO đổi. Giá, SKU, tồn kho, phân loại, ảnh, danh mục, đường dẫn giữ nguyên; điều anh gõ mà làm đổi các phần đó thì bot nói rõ và chỉ sang WordPress.
  - Chỉ sửa nội dung thì tiêu đề giữ đúng từng chữ. Muốn đổi tên thì ghi `tiêu đề: …`.
  - Trang đã được sửa tay trong WordPress thì bot báo phần nào, nút đổi thành ⚠️ Vẫn cập nhật, thay phần sửa tay. Bản sửa tay cũng được cất lại.
  - **↩️ Lấy lại bản cũ**: giữ 3 bản gần nhất, chọn bản, xem chỗ khác rồi bấm xác nhận.
  - 33 mẫu không do bot đăng thì vẫn sửa trong WordPress.
- Tên dáng ghi trong mô tả (`Mặt dây chuyền hoa`, `đính bướm`, `hình vỏ ốc`) được giữ nguyên, AI không đặt tên khác theo ảnh. Câu nào AI gọi sai dáng thì bot nhờ viết lại, vẫn sai thì bỏ câu và ghi ở Xem lại. Ghi chú không có tên dáng thì AI theo bài Facebook của mẫu, rồi mới tới ảnh.
- Loại trang sức và danh mục bot tự nhận từ ghi chú, kể cả gõ đảo chữ (`dây mặt chuyền`), sai dấu (`dây truyền`, `bong tai`) hay gọi tắt (`lắc`, `vòng`, `mặt hoa`, `dây cổ`). Ghi chú không nêu thì lấy theo bài Facebook của mẫu đó và ghi rõ ở phần Xem lại. Danh mục theo loại; có ngọc trai thì thêm Ngọc Trai. Thêm cách gọi mới: khóa `gan` trong `data/web-standard.json`.
- Thiếu dữ kiện thì bot hỏi; trả lời ngay tin "BÀI WEB …W" bằng một dòng. Giá viết kiểu 890k, 1tr250, 3tr6, 1.178.000 đều hiểu, theo luật ở mục B2.
- Bot gửi tệp HTML đọc trọn bài + tin tóm tắt (tên, SKU, giá, phân loại, SEO, lỗi, nhắc). Có ⛔ thì nút đăng bị khóa tới khi sửa.
- 🗂 **Ảnh, clip**: bot tự gom ảnh gốc, ảnh đã trang trí và clip của cùng một mẫu, kể cả khi chúng nằm ở nhiều bài Facebook hoặc clip gửi chung chưa đăng. Bấm nút là thấy bảng ảnh đánh số và nút cùng số: ✅ đang chọn, ⬜ đã bỏ, 🆕 mới có, ⭐ ảnh chính. Không tự chọn ảnh trang trí in giá khác giá web, ưu đãi đã hết hạn, dịp đã qua; mẫu chỉ giống tên thì để anh tự thêm. Tối đa 14 ảnh, 3 clip.
- ⭐ vào **clip**: WordPress không nhận clip làm ảnh đại diện, bot nói rõ điều này. Bấm số của clip thì clip đó chạy đầu tiên ở trang sản phẩm (tự chạy, tắt tiếng), ảnh ⭐ vẫn hiện ở danh sách và khi chia sẻ link. Bấm lại để thôi. Vài điện thoại chặn tự chạy, khách bấm ▶ để xem.
- 📂 **Danh mục**: danh mục đọc thẳng từ opalina.vn, bấm để chọn hoặc bỏ, một sản phẩm nằm được ở nhiều danh mục, không để trống. Bài chưa đăng thì danh mục đi theo khi đăng; sản phẩm đang bán thì bấm 🔄 Cập nhật lên opalina.vn mới đổi trên web, và chỉ đổi danh mục.
- Sản phẩm đã lên web: chọn ở 🗂 rồi bấm **🔄 Cập nhật lên opalina.vn**. Chỉ ảnh và clip đổi; giá, chữ, tồn kho và ảnh, video anh thêm tay trong WordPress giữ nguyên. Tệp bỏ ra vẫn còn trong thư viện WordPress. Đăng Facebook một ảnh trang trí hay clip mới mà bài web chưa có thì bot nhắc một tin kèm nút.
- Tồn kho: không ghi gì thì mặc định **10** (`ton_mac_dinh` trong `data/web-standard.json`), ghi `tồn kho 3` thì theo số đó. Sản phẩm đã có số tồn trong WordPress thì giữ số đó khi anh không ghi số mới.
- ✅ Đăng lên web: ảnh và clip đã chọn lên thư viện → sản phẩm nháp → phân loại → công khai. Ảnh gốc lỗi thì dừng; ảnh trang trí hay clip lỗi thì vẫn đăng, tin báo ghi rõ phần thiếu. 📥 Lưu nháp WP dừng ở nháp. ♻️ Viết lại soạn lại. ❌ Bỏ bài web.
- Đăng xong: bản nháp Facebook cùng mẫu còn chờ duyệt được bot gắn link sản phẩm; bài đang hẹn giờ hoặc đã lên Page do workflow đồng bộ link đổi (mục B4b).

**Sự cố:**
| Tin báo | Xử lý |
|---|---|
| WordPress từ chối … | Mật khẩu ứng dụng sai/hết, tài khoản thiếu quyền, hoặc plugin bảo mật chặn REST API. Sửa credential rồi bấm lại |
| SKU … đã có trên web | Mẫu đã có: bấm Bỏ bài web. Mẫu khác: trả lời tin bản nháp kèm mã mới, ví dụ `OPL-RG-GAR-7-V2` |
| Tạo phân loại chưa đủ / Tải ảnh lên web lỗi | Sản phẩm đang là nháp, khách chưa thấy. Bấm Đăng lên web lại: bot tìm đúng nháp của mình (meta `_opalina_studio`) và làm tiếp, không tạo trùng |
| … clip chưa lên được | Thường do clip nặng hơn giới hạn tải lên của WordPress. Tăng `upload_max_filesize` ở hosting hoặc gửi clip nhẹ hơn, rồi bấm cập nhật lại; tệp đã lên không bị tải lại |
| web chưa có danh mục … | Loại hàng đó đang để `dm: 0` trong `data/web-standard.json`. Chọn tay ở 📂 Danh mục là đăng được ngay. Muốn bot tự xếp: tạo danh mục trong WooCommerce trước, rồi thêm id vào `loai.<loại>.dm` và `dm_ten`, build, đẩy bot và cổng đọc. Lắc Tay đã nối (id 21) từ 23/12/2026 |
| khung bài trên web đã đổi | Cập nhật `data/web-standard.json`, chạy build + `scripts/gen-web-skill.mjs`, cài lại skill |
