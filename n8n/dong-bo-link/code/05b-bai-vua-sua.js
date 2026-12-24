// Danh sách bài vừa gửi lệnh sửa, để đọc lại từng bài.
return $('So link').all().map(i => i.json).filter(b => b.viec === 'sua').map(({ fb_id, truong }) => ({ json: { fb_id, truong } }));
