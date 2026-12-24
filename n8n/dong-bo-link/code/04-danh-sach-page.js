// Token vừa đọc xong, trả lại danh sách bài trên Page. Token không đi theo dữ liệu.
return $('Kiểm sản phẩm').all().map(i => i.json).filter(b => b.viec === 'page').map(json => ({ json }));
