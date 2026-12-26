// Sản phẩm nào mới, vừa sửa, hay chưa có trong bản lưu thì mới phải đọc.
const kh = $('Quét: kế hoạch').first().json, ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
return [{ json: mauCanDoc(quetBang($('Quét: đọc').all().map(i => i.json)), kh, ran('Web: giờ sửa') ? mangWeb($('Web: giờ sửa').all()) : []) }];
