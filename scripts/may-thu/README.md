# Máy thử n8n chạy tại chỗ

Chạy đúng workflow trong repo với Telegram, WordPress, R2, Facebook và model đều là giả. Không cần khóa thật, không chạm n8n thật. Ảnh, clip trong `mau/` là hình vẽ bằng mã.

## Cài và chạy
```bash
cp -r scripts/may-thu /tmp/may-thu && cd /tmp/may-thu
npm install                     # Node 24 và n8n 2.50.18, mất vài phút
# máy không tải được bản dựng sẵn: npm install --ignore-scripts, rồi (cd node_modules/sqlite3 && npx prebuild-install -r napi) và (cd node_modules/node && node installArchSpecificPackage.js)
export REPO=/đường/dẫn/opalina-n8n-hermes-fb
node gia.mjs &                  # máy giả, cổng 9100
N8N_USER_FOLDER=$PWD/du N8N_PORT=5700 N8N_LISTEN_ADDRESS=127.0.0.1 \
N8N_EXPRESSION_ENGINE=legacy N8N_DIAGNOSTICS_ENABLED=false \
PATH=$PWD/node_modules/.bin:$PATH n8n start &
# chờ http://127.0.0.1:5700/healthz/readiness trả 200
node chay.mjs                   # tạo bảng, credential giả, nạp và bật workflow; ghi tt.json
sleep 4                         # n8n cần vài giây mới nhận webhook sau khi bật
node kb1.mjs
```
Sửa code trong repo thì build lại, chạy lại `chay.mjs` rồi kịch bản.

**Chạy trong phiên Claude:** mở `gia.mjs` và `n8n start` bằng `setsid … & echo $! > gia.pid` (và `n8n.pid`) để không chết theo lệnh. Tắt thì chỉ tắt đúng hai tiến trình đó. Kịch bản nào cũng in ĐẠT hoặc HỎNG từng mục.

**Thứ tự:** `kb2` đến `kb6` cần `kb1` chạy trước. `kb11` chạy ngay sau `chay.mjs` với `gia.mjs` vừa mở lại, và trước `kb10`: hai kịch bản đăng cùng một tên sản phẩm nên cái sau bị bot báo trùng, đúng luật. `kb-web.cjs`, `kb-tieu-de.cjs` và `kb-ban-sua.cjs` mỗi cái cần `xem-web.mjs` vừa mở lại.

## Tệp
- `gia.mjs`: máy giả. `/_fb` đặt và đọc bài trên Page giả (bài có `cam` thì từ chối sửa). Danh sách bài trên Page trả mỗi trang 2 bài để thử lật trang. Sản phẩm có `anhThu` thì kèm ảnh, tải ở `/site/`. `/_s` trả những gì đã nhận, `/_hong` cho tệp có tên chứa chuỗi đó tải lỗi, `/_sua` sửa sản phẩm giả.
- `chay.mjs`: thay địa chỉ thật bằng máy giả, đổi trigger Telegram thành webhook, hai lịch 5 phút và 8h05 thành `/webhook/tick`, `/webhook/nhac`; lệnh dashboard đi qua một workflow nhỏ gọi bot như trên n8n thật.
- `thu.mjs`: `bam(nút, số tin, thêm)` giả bấm nút Telegram (`thêm` là phần nội dung tin chứa nút, ví dụ `{ text }`), `dash({act,id,…})` giả lệnh từ dashboard, `doc`, `them`, `xoa` cho bảng.
- `kb6` (ngay sau `kb1`): sửa phân loại, soạn lại, lưu nháp, đăng Facebook, tin báo vào kênh.
- `kb1` tạo bài Facebook mẫu, soạn bài web, mở bảng ảnh. `kb2` bật tắt ảnh, đổi ảnh chính, clip tải lỗi rồi lưu lại. `kb3` lưu, đăng, cập nhật từ dashboard. `kb4` đăng bài Facebook. `kb5` (ngay sau `kb1`) chọn danh mục, clip chạy đầu, đăng rồi đổi danh mục sản phẩm đang bán. Chạy theo thứ tự.
- `kb7`: đồng bộ link website → bài Facebook, tự chạy kb1 trước. `chay.mjs` nạp luôn workflow đó và nối bot gọi nó; lịch 5 phút đổi thành webhook `/webhook/lk`.
- `kb9`: người viết bài website: Hermes, model 9router, và model hỏng thì Hermes viết thay.
- `kb11`: nút Sửa tiêu đề, gõ tiêu đề trên Telegram, AI viết sai dáng thì phải viết lại câu (đúng dữ liệu của D2612251303i70W). `go(chữ)` trong `thu.mjs` giả một tin gõ thẳng.
- `kb-tieu-de.cjs`: ô Tiêu đề ở màn Bài website, chạy trên `xem-web.mjs` vừa mở lại.
- `kb-ban-sua.cjs`: bản sửa của sản phẩm đang bán trên web, màn máy tính và điện thoại: soạn, xem hai bản, sửa tay xen vào, WordPress lỗi, cập nhật, lấy lại bản cũ.
- `kb10`: nhận loại trang sức và danh mục từ ghi chú gõ đảo chữ (đúng dữ liệu của D2612251303i70), ra tới sản phẩm WordPress giả.
- `kb12`: bản sửa của sản phẩm đang bán: soạn, sửa tay xen vào, cập nhật, WordPress lỗi (`/_put`), bấm hai nơi cùng lúc, lấy lại bản cũ. Chạy ngay sau `chay.mjs` với `gia.mjs` vừa mở lại.
- `kb13` (ngay sau `chay.mjs`, `gia.mjs` vừa mở lại): mọi lệnh trong `data/lenh-bot.json` gõ một mình, sửa lời bài trên Page, lấy sản phẩm opalina.vn (lượt đầu đọc hết, lượt sau chỉ hỏi phần mới, bản lưu ở `content_quet`), cổng quản lý. Chạy từng phần: `node kb13.mjs lenh`, `page`, `sp`, mỗi phần khoảng một phút.
- `xem-sp.mjs` cùng `kb-sp.cjs`: tab Bài opalina.vn trên trình duyệt với Page và website chậm như thật: lần đầu, quay lại, tải lại trang, bài mới, Facebook lỗi, màn điện thoại. Khoảng nửa phút.
- `kb14` (ngay sau `chay.mjs`, khoảng một phút): chuyển chiến dịch Giáng sinh sang Năm mới từ web và lúc 8h05, bật lịch, tới giờ đăng. Dịp lấy theo ngày thật nên chỉ chạy được từ 26/12 đến 09/01/2027.
- `kb15` (ngay sau `chay.mjs`, nửa phút): `/style` bật tắt style, web lưu style tự tạo và bảng giá, soạn hai bài liền ra hai bìa khác nhau; bìa lưu ở `bia15-1.jpg`, `bia15-2.jpg`.
- `kb16` (ngay sau `chay.mjs`, nửa phút): mẫu đang giảm trên opalina.vn đưa về soạn thì bài và bìa có giá giảm, mẫu nhiều phân loại lấy đúng giá, nháp cũ thiếu dải bị chặn đăng rồi dựng lại, gõ giá tay rồi quay về giá web, web lỗi, bài dài thì phải viết lại. `/_web` của `gia.mjs` đổi giá sản phẩm giả, `/_ai` với `{kieu:'dai'}` cho AI viết bài quá dài.
- `kb8`: màn Gắn link trên web: cổng quản lý thật gọi workflow đồng bộ link. Chạy ngay sau `chay.mjs`, hoặc sau khi khởi động lại `gia.mjs`.
- `xem-link.mjs`, `kb-link.cjs`: mở màn Bài website (danh sách, lưới) và Gắn link rồi bấm thử (cách chạy ghi ở đầu tệp).
- `xem-web.mjs`, `kb-web.cjs`: mở màn Bài website với bot giả rồi bấm thử các nút lưu, sửa phân loại, soạn lại (cách chạy ghi ở đầu tệp).
- `cong.mjs`: thử cổng đọc của dashboard trên cùng dữ liệu.
- `xem.mjs`, `chup.cjs`: xem và chụp dashboard. Chép `xem.mjs` vào thư mục test của `dashboard/` (cạnh `may.js`, `mau.js`), chạy với `MAU=/tmp/may-thu/mau`, mở http://127.0.0.1:8099. `chup.cjs` cần Playwright.

## Bẫy
- Không dùng cổng 5679, n8n giữ cổng đó cho bộ chạy tác vụ.
- `N8N_EXPRESSION_ENGINE=legacy` là bắt buộc khi máy không build được `isolated-vm`.
- `tt.json` chứa cookie của n8n thử, `du/` là dữ liệu của nó. Không đưa hai thứ này vào Git.
- Email và mật khẩu trong `chay.mjs` chỉ dùng cho n8n thử trên máy này.
