# Cách làm việc và những gì anh Thái đã chốt

Gom từ các cuộc trao đổi 22 đến 25/12/2026, để phiên hoặc tài khoản khác không phải hỏi lại. Mục "Claude tự chọn" là điều anh chưa có ý kiến: đổi được, và nên nói với anh khi đụng tới.

## Cách làm việc anh muốn
- **Làm giúp, đừng giao việc kỹ thuật.** Anh không muốn dán script vào Console hay đọc hướng dẫn nhiều bước. Việc gì làm được qua trình duyệt anh đã đăng nhập thì làm luôn. Riêng khóa và mật khẩu anh tự dán.
- **Nói ngắn, dùng từ thường.** Kết quả trước, việc anh cần làm sau, kèm link bấm được.
- **Bot không hỏi lại điều đã được trả lời**, không bắt nhớ lệnh. Nhiều thứ đang chờ thì hiện menu nút; lệnh chỉ là gợi ý.
- **Câu ví dụ phải chạy đúng.** Anh hay chép nguyên văn câu mẫu để gõ cho bot, nên thử từng câu trước khi gửi.
- **Mỗi lần đổi skill**, gửi kèm lệnh cập nhật để anh dán vào máy Hermes (RUNBOOK §A bước 3).
- **Việc đã nhờ thì làm tới cùng**: kiểm đạt thì tự bật n8n, gộp PR rồi báo, không hỏi lại (anh dặn 24/12). Việc chưa nhờ, kể cả lỗi tự thấy: báo trước, anh quyết rồi mới sửa.
- **Sửa triệt để**: sửa một chỗ thì kiểm luôn các chỗ liên quan (tiêu đề và nội dung, bot và web), không để nơi đúng nơi sai.
- Anh có lúc tự mở n8n và bấm Publish, nên mã bản có thể khác ghi chép.

## Đã chốt
| Khi nào | Điều đã chốt | Chi tiết |
|---|---|---|
| 22/12 | Ảnh bìa ghép là ảnh **mới** đăng kèm đủ ảnh gốc. Bìa nào cũng có logo Opalina ở góc, không che sản phẩm | AGENTS.md |
| 22/12 | Bài website viết theo đúng khung, SKU, SEO của opalina.vn. Bài mẫu anh chọn: `/san-pham/bong-tai-nu-4-canh-hoa-mini-moissanite-trang-4-li-bac-s925/` | `data/web-standard.json` |
| 22/12 12:43 | Kênh mua hàng có link và chỉnh được: website, hotline 07 8484 8888, Zalo 0935.23.1818, bot Telegram bán hàng, Shopee | màn Cài đặt |
| 22/12 14:58 | **Luật giá số 2**: "3tr 30%" là khách trả 3.000.000đ, in giảm 30%, giá gốc tính ngược 4.290.000đ. Áp cho mọi bài. Bỏ hẳn cách cũ (cộng thêm 30%, in 23%) | RUNBOOK §B2 |
| 22/12 14:59 | Số tiền giảm nhiều thì in to số tiền, ít thì in to phần trăm | `nguongGhiTien` |
| 22/12 | Trang trí theo dịp phải nhiều kiểu, sang; lời bài thuyết phục mạnh | DIP-LE.md |
| 22/12 20:31 | Dọn rác "Duyệt như khuyến nghị": bản đầu chỉ báo cáo. Nút xóa cần lời riêng | DON-KHO.md, [bản đã duyệt](ke-hoach/don-rac.md) |
| 22/12 20:31 | Dashboard "Duyệt, thêm mật khẩu": Google qua Cloudflare Access và tên, mật khẩu riêng; Telegram chỉ nhận tin đăng xong hoặc đăng lỗi | DASHBOARD.md, [plan đã duyệt](ke-hoach/plan-dashboard.md) |
| 23/12 09:42 | Menu trái thu gọn, kéo rộng được; nút làm mới dạng icon | DASHBOARD.md |
| 23/12 11:11 | "Bộ #49", "bộ 49", "#49" đều phải hiểu; nhiều mẫu chờ thì hiện menu | RUNBOOK §B |
| 23/12 13:43 | **Combo**: các món nối bằng "+", mỗi món có giá và mức giảm riêng, mức giảm combo là tổng. Bài và bìa đều in ưu đãi của combo | RUNBOOK §B2 |
| 23/12 16:14 | Dải giảm giá nhiều mẫu, có mẫu trong suốt; ảnh chính trên bìa ghép lớn hơn | RUNBOOK §B2b |
| 23/12 16:14 | Gửi ảnh kèm clip thì lưu riêng hai phần, đăng một phần thì nhắc phần còn lại | RUNBOOK §B3b |
| 23/12 17:05 | Đăng lại bài đã đăng theo lịch, trong dịp hoặc trong N ngày, tạo từ web và bot | RUNBOOK §B3c |
| 23/12 18:21 | Bài tặng người yêu, mẹ, đồng nghiệp viết bằng lời người thật nói với nhau, "tuyệt đối không kiểu máy móc, AI viết" | CONTENT-MODEL.md |
| 23/12 20:17 | Tự gợi ý lịch theo dịp, mỗi bài có thẻ sự kiện, không trùng; bài cuối cùng của dịp không đăng lại. Phân trang 10/20/30, mặc định 20 | DATA.md, DASHBOARD.md |
| 23/12 21:25 | Nhãn Ảnh và Clip; nhiều cách xoay vòng, bài cũ nhất lên trước; hashtag sự kiện in trên Facebook; lưới 5, 6, 7 cột; đồng bộ nguồn ngoài; bài website gom ảnh gốc, ảnh trang trí, clip; tồn kho mặc định 10 | CHANGELOG 23/12 |
| 23/12 22:54 | Gắn bot với danh mục Lắc Tay trên web; đưa mọi thông tin lên repo và bàn giao sang tài khoản Claude khác | BAN-GIAO.md |
| 23/12 23:41 | Khung chỉnh sửa trên web rộng thêm 1/3 và kéo được; clip làm ảnh chính nếu WordPress cho, không thì bot phải nói rõ; chọn danh mục sản phẩm trên bot và web, đồng bộ từ opalina.vn; cập nhật bộ bàn giao | DASHBOARD.md giai đoạn 4 |
| 24/12 | **Model của Hermes do anh Thái tự quản:** profile `opalina_cskh` dùng combo model trên 9router tự host. Claude không sửa, không nhắc đổi, tài liệu không ghi tên model bên trong | CONTENT-MODEL.md |
| 24/12 | Model viết bài đang dùng là GPT 6.3 Astra (`cx/gpt-6.3-astra`), ghi ở node Cấu hình của bot | CONTENT-MODEL.md |
| 24/12 | Khóa 9router chuyển sang credential n8n, gọi bằng IP LAN (cùng máy Dell T7910), không qua tên miền. Claude tạo sẵn, anh chỉ dán khóa | BAN-GIAO.md |
| 24/12 | Rà thấy chỗ chưa ổn thì **báo trước, anh quyết rồi mới sửa** | |
| 24/12 11:00 | Gian Shopee **đã lên Mall**, giữ chữ "Shopee Mall" ở cuối bài | node Cấu hình, `kenh` |
| 24/12 11:00 | Hai node 9router của workflow CSKH cũng chuyển sang credential, làm như workflow lớn | DATA.md |
| 24/12 11:00 | Workflow Content Studio: node không đè nhau, đọc được tên node | `n8n/content-studio/sap-xep.mjs` |
| 24/12 11:00 | **Mọi tin báo** của workflow và @opalinacontent_bot gửi vào một kênh Telegram riêng | `notifyChatIds`, `code/64-kenh-bao.js` |
| 24/12 11:00 | Sửa nội dung opalina.vn theo đề xuất: bỏ câu combo rẻ hơn 10% (không giảm giá), bông tai chỉ đổi trả khi lỗi kỹ thuật, ngọc trai ghi nuôi cấy | CHANGELOG 24/12 |
| 24/12 11:00 | Màn Bài website: sửa ảnh và danh mục cùng lúc được, sửa được Phân loại và SKU, Nên xem lại phải nói rõ sửa ở đâu, soạn lại phải hiểu thông tin bổ sung | DASHBOARD.md giai đoạn 4 |
| 24/12 11:00 | Mục còn chờ anh thì ghi lại để anh xem sau; làm xong việc gì cũng cập nhật repo | BAN-GIAO.md |
| 24/12 11:51 | "Merge toàn bộ, bật workflow CSKH ngay": Publish bản `adc01058`, gộp nốt nhánh ghi lý do nguồn báo lỗi | CHANGELOG 24/12 |
| 24/12 14:00 | Vừa đăng sản phẩm lên opalina.vn thì **tự sửa bài cùng mẫu đã đăng trên Page Opalina PEARL**: đổi link trang chủ ở dòng "Website Opalina" thành link sản phẩm. Dùng lại token và quyền Page sẵn có | DONG-BO-LINK.md |
| 24/12 14:00 | Gõ `/` trong bot phải hiện danh sách lệnh để thao tác nhanh | LENH-BOT.md |
| 24/12 14:40 | Cho bật đồng bộ link và bản bot mới, sửa link các bài đang trên Page, gộp PR #40. Lệnh `/` anh tự đặt ở BotFather | CHANGELOG 24/12 14:55 |
| 24/12 15:00 | Clip trên Page cũng phải gắn được link sản phẩm từ opalina.vn, không chỉ bài ảnh | DONG-BO-LINK.md, mục `/link` |
| 24/12 15:37 | "Bật và merge nay, không phải hỏi lại sau này": việc anh đã nhờ, làm xong và kiểm đạt thì tự Publish n8n và gộp PR, chỉ báo kết quả. Đăng Facebook, đăng sản phẩm, xóa dữ liệu vẫn hỏi | CLAUDE.md, AGENTS.md |
| 24/12 15:50 | Tính năng của bot Telegram thì web content.opalina.vn cũng phải có: đưa `/link` lên web. Màn Bài website cho xem **danh sách hoặc lưới**, ảnh lớn hơn | DASHBOARD.md, mục Gắn link và Hai cách xem |
| 24/12 21:10 | Địa chỉ opalina.vn trong hộp Gắn link phải bấm mở được để đối chiếu với bài trên Page | DASHBOARD.md, mục Gắn link |
| 24/12 23:43 | Bài website có mục chọn người viết riêng trong Cài đặt; mặc định Hermes, model khác lỗi thì Hermes viết thay; Hermes anh tự quản, không đụng tới | CONTENT-MODEL.md, mục Bài website |
| 25/12 13:25 | Bot phải **tự nhận ra loại trang sức và danh mục** từ thông tin anh gõ, đúng danh mục trên opalina.vn: mặt dây có ngọc trai thì vào Dây Chuyền & Mặt Dây và Ngọc Trai. Đã đủ thông tin thì không hỏi lại | RUNBOOK, mục đăng website |
| 25/12 14:45 | Sửa được **tiêu đề bài website** trên cả bot Telegram và content.opalina.vn. Tiêu đề giữ đúng chữ anh ghi, ví dụ "Mặt dây chuyền hoa" không được đổi thành "Mặt Dây Cành Lá" | RUNBOOK, mục đăng website |
| 25/12 14:50 | Sửa tiêu đề thì **nội dung mô tả bên trong cũng phải sửa theo cho khớp**, và khớp với bài đã đăng trên Page. Không để tiêu đề một đằng, nội dung một nẻo | RUNBOOK, `Web: soát lời` |
| 25/12 18:55 | Cập nhật toàn bộ hiện trạng lên repo, có tiến độ và **prompt cụ thể** để Claude khác nhận việc làm tiếp mà không thiếu thông tin | BAN-GIAO.md, PROMPT-CLAUDE-TIEP-THEO.md |
| 25/12 20:05 | **Sửa được tiêu đề và nội dung sản phẩm đang bán** ngay từ bot và web, thay cho vào WordPress. Mỗi lần ghi lên trang khách xem đều phải bấm xác nhận | PR #52, RUNBOOK mục đăng website |
| 25/12 22:04 | Bot phải có **đủ lệnh `/` cho mọi chức năng**, nhất là liệt kê bài đã đăng lên website và lên Page để mở ra sửa | LENH-BOT.md, RUNBOOK §B |
| 25/12 22:04 | Danh sách bài trên web phải có **thẻ nhận diện** đã lên website / đã lên Page, ở cả hai màn, để hiểu chéo nhau. Đổi tên menu: "Bài viết" → **"Bài viết FB"**, "Đăng lại" → **"Đăng lại FB"**, và mô tả rõ đăng lại kênh nào | DASHBOARD.md, mục Thẻ website ↔ Page |
| 25/12 22:04 | Tab **"Bài opalina.vn"** trong Bài website: mẫu có trên opalina.vn mà chưa đăng Page, chưa có trong Bài viết FB, lấy về bot để soạn bài cho Page Opalina Pearl. Ưu tiên workflow n8n riêng, gọn, dễ bảo trì, không làm phình workflow lớn | SAN-PHAM-WEB.md |
| 26/12 00:39 | Màn Đăng lại FB trên web phải **giống bot Telegram**. Bài viết FB có tab **"Đăng lại FB"** để phân biệt bài đăng 1 lần và bài đăng lại n lần | DASHBOARD.md, mục Bài viết FB: bài đăng 1 lần và bài đăng lại |
| 26/12 00:39 | **Chuyển chiến dịch cũ sang dịp mới** (Christmas2026 → NewYear2027) khi dịp cũ vừa hết và dịp mới đang diễn ra, chọn chạy luôn hoặc bản nháp, để lúc nào cũng có bài đăng. Giữ toàn bộ giá, sale, thông tin, ảnh, clip; chỉ làm mới bìa và lời bài theo dịp mới | RUNBOOK §B3d |
| 26/12 12:13 | Bài chuyển từ Christmas2026 sang NewYear2027 phải dùng style **đa dạng và chuẩn**, các bài trong một đợt không giống nhau | RUNBOOK §B3d |
| 26/12 13:03 | **Một menu liệt kê đủ style, banner, kiểu bảng giá theo từng sự kiện** để anh chọn bộ nào dùng cho dịp nào, dùng luôn khi chuyển từ sự kiện này sang sự kiện khác. **Cho tạo thêm nhiều style**; chuyển sự kiện hay viết bài mới đều phải tránh trùng, đa dạng cho sinh động | RUNBOOK §B2c, DASHBOARD.md mục Style theo dịp |
| 26/12 16:02 | **Mỗi lần đưa lệnh cập nhật skill cho Hermes profile `opalina_cskh` phải có version của từng skill** để anh xác nhận đã cập nhật đủ; ghi luôn vào repo để lần nào cũng làm vậy | RUNBOOK §A mục 3, AGENTS.md, `hermes/phien-ban.json` |
| 26/12 16:02 | Mẫu **đang giảm giá trên opalina.vn** lấy về bot để viết lại và đăng Page thì phải **tự có giảm giá trong bài và dải giảm giá trên bìa**, không bắt anh gõ lại | RUNBOOK §B2, AGENTS.md |
| 26/12 16:02 | Bài Facebook **ngắn hơn khoảng 10%**, đi vào trọng tâm sản phẩm và cái lợi khách nhận được (giảm giá, tính năng nổi bật); bài lấy từ website viết lại phải **tự nhiên như người**, không giọng máy | CONTENT-MODEL.md, skill `opalina-fb-content` 3.6.0 |
| 26/12 18:22 | Danh sách đọc từ website, Page phải **lưu kết quả lần kiểm tra gần nhất**, vào lại chỉ quét phần mới, không tính lại từ đầu. Xong việc thì ghi vào repo: đã tới đâu, đang làm gì, sắp làm gì, để các phiên Claude không làm chồng nhau | SAN-PHAM-WEB.md; `STATUS.md` mục Đang giữ việc, Sắp làm |

Câu "làm xong thì merge các PR này, không cần nhắc lại" (21:25 ngày 23/12) chỉ áp cho năm mục anh nhờ lúc đó.

## Claude tự chọn, anh chưa có ý kiến
- Mốc in to số tiền là 500.000đ.
- Mặt dây chỉ có giá combo thì bài website bán trọn bộ đúng giá đó (dây 42 và 45 cm), không hỏi tách giá mặt và dây.
- Nhiều giá nối bằng dấu phẩy, không có chữ "combo", thì không cộng và không in giá.
- Lịch đăng lại: gợi ý khi dịp có từ 2 bài; tin gợi ý chỉ gửi 7h đến 22h; tối đa 6 lượt một ngày, 40 bài, 60 ngày; bỏ qua bài hết ưu đãi, hết dịp, hết hàng hoặc web đã đổi giá.
- Bài không trang trí đăng trong một dịp lớn thì tính vào dịp đó.
- Chuyển chiến dịch: viết thành **bài mới**, bài cũ trên Page giữ nguyên; mặc định lúc 8h05 bot tự viết sẵn bản nháp (tối đa 10 bài, trong 3 ngày sau khi dịp cũ hết), không tự đăng; bài bìa hỏng nằm ngoài lịch; hạn ưu đãi đã qua thì bỏ hạn, giữ giá; bài viết cho Năm mới phải đúng cả trước và sau 1/1.
- Bài chuyển dịp: bộ cảnh từng dịp (`data/canh-dip.json`, 155 cảnh), hai kiểu bìa Năm mới “Khởi Đầu Rực Rỡ” và “Tinh Khôi Năm Mới”, viết lại cả 8 bản nháp NewYear2027 trưa 26/12 (bản trước vẫn lấy lại được trong từng bài).
- Giá đang giảm trên web: nhãn tự gắn là SALE theo tên dịp của bài; mặt dây lấy giá chiếc mặt, bông tai nhiều phân loại in “từ …” theo phân loại rẻ nhất; anh gõ giá khác thì theo anh; nháp cũ thiếu dải thì bìa được vẽ lại khi mở ra, bài đã hẹn giờ thì không tự đổi.
- Độ dài bài: ảnh 100–150 từ, clip 45–70 từ (trước 110–170 và 50–80); bài vượt mức thì máy tự cắt lại một lượt.
- Style theo dịp: 46 style và 4 bảng giá thêm ngày 26/12 (tên, tiêu đề, màu); mặc định bật tất cả; bài mới lấy style ít dùng nhất trong 60 ngày và đổi luôn bố cục, kể cả bài không chọn gì; chuyển dịp cũng đổi bố cục (trước đó giữ bố cục bài cũ); bảng giá đi theo style, trừ khi anh chọn tay; 8 bản nháp NewYear2027 không dựng lại theo bộ mới; tối đa 40 style tự tạo.
- Ba giọng người nhận và 12 mẫu dải giá: anh đã cho bật nhưng chưa nhận xét về giọng hay mẫu.
- Số cột mặc định: 5 khi menu mở, 6 khi menu đóng.
- Đồng bộ link: đổi cả bài đang hẹn giờ; giữ chữ "Website Opalina:", chỉ thay link; lỗi thì thử lại sau 15 phút, 2 giờ, 12 giờ; bài đã xóa khỏi Page thì chỉ đổi trong kho mẫu.
- `/bo` luôn hỏi trước khi bỏ, vì lệnh nằm trong menu `/`, chạm là gửi ngay.
- Màn Gắn link: mặc định chỉ hiện 3 tháng gần đây; số trên menu chỉ đếm bài nghi nhầm mẫu và bài có gợi ý. Màn Bài website mặc định xem dạng danh sách, ảnh 168×210.
- "Bài từ website" hiểu là sản phẩm đang bán, không phải bài blog (opalina.vn có 5 bài blog).
- Sửa bài đã đăng trên Page: chỉ sửa phần lời, luôn cho xem lại rồi mới bấm cập nhật; bài đã sửa tay trên Facebook thì không đè. Giá, kênh mua, hashtag, ảnh giữ nguyên.
- Mẫu chỉ giống lời với một bài (không có link) thì xếp riêng nhóm "Có thể đã có bài", không tự coi là đã đăng.
- Đăng ngay, hủy bài, gỡ lịch cố ý không có lệnh `/`, vì chạm vào lệnh là gửi liền.
- Clip gửi riêng hoặc đăng tay: bot chỉ gợi ý mẫu, anh bấm mới sửa link; đăng mẫu mới xong bot hỏi tối đa 3 bài giống mẫu.
- Tab Bài opalina.vn: hỏi phần mới cách nhau ít nhất 5 phút, tự đối chiếu lại từ đầu mỗi ngày một lần, đọc 50 bài và 50 clip mới nhất mỗi lượt; bản lưu nằm trên n8n, không lưu trong trình duyệt.
