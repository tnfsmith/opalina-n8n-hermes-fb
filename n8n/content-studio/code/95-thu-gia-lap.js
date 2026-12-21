// "Chạy thử bằng tay": giả lập 1 tin Telegram có ảnh (tải từ opalina.vn) + mô tả, rồi chạy tiếp tới bản nháp.
// Không cần bot Telegram; các node gửi Telegram sẽ báo lỗi (bỏ qua) vì chat "test" không tồn tại.
const cfg = $('Cấu hình').first().json;
return cfg.testImageUrls.map((url, i) => ({ json: { chat_id: 'test', user_id: 'test', msg_id: 'test:' + Date.now() + '-' + i, media_group: 'test',
  text: i === 0 ? cfg.testNote : '', act: 'media', kind: 'photo', mime: url.endsWith('.png') ? 'image/png' : 'image/jpeg', bytes: 0, url,
  r2_key: 'inbox/test/' + Date.now() + '-' + i + (url.endsWith('.png') ? '.png' : '.jpg') } }));
