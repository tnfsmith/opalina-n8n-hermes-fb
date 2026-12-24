// Bài Facebook nào cần đổi link. Không có bài nào thì dừng ở đây, không gọi WordPress hay Facebook.
return timBai($input.all().map(i => i.json).filter(r => r.draft_id && r.chat_id !== 'test'), $('Cấu hình').first().json).map(json => ({ json }));
