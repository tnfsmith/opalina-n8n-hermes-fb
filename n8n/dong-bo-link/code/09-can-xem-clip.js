// Lượt rà 5 phút và lượt sửa link không cần đọc danh sách clip.
return ['menu', 'mau', 'web', 'xem', 'dsweb'].includes($('Cấu hình').first().json.route) ? [{ json: {} }] : [];
