## Content Studio · Opalina PEARL
Gửi ảnh/video + mô tả cho bot Telegram → ✍️ Soạn bài → Hermes viết bài (skill opalina-fb-content), model ảnh 9router sửa nhẹ ảnh bìa (cx/gpt-image-2.6-flare) → bản nháp có nút → ✅ Đăng ngay / 🕚🕗 Lên lịch / 🖼✨🎨 đổi ảnh / ♻️ viết lại / ❌ hủy.

- Tư liệu: R2 bucket **opalina-media** (credential R2 sp.opalina@gmail.com): `inbox/…` ảnh gốc, `edited/…` ảnh đã sửa.
- Bảng: **content_inbox** (tư liệu), **content_posts** (bản nháp và bài), **fb_pages** (token Page), **fb_watch_posts** (bài mới đăng → luồng CSKH quét comment).
- Dịp lễ: lịch Đẩy sales của telebot-shop (chèn sẵn vào code node, cập nhật bằng scripts/gen-occasions.mjs).
- Nguồn sự thật: repo **opalina-n8n-hermes-fb** (code/*.js + build.mjs). Sửa ở repo rồi build, không sửa tay trong n8n.
- Chạy thử: nút **Chạy thử bằng tay** = giả lập 1 tin có ảnh opalina.vn, chạy tới bản nháp (không đăng).
- Cần anh làm 1 lần: bot Telegram riêng + credential, credential 9router, allowedUserIds/notifyChatIds trong Cấu hình. Xem docs/RUNBOOK.md.
