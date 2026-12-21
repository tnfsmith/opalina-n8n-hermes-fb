// Sau khi lưu tư liệu thử: chạy tiếp bước soạn bài (chỉ với chat "test").
const rows = $('Tư liệu: gắn thông tin').all().map(i => i.json);
return rows.some(r => r.chat_id === 'test' && r.ok) ? [{ json: { chat_id: 'test' } }] : [];
