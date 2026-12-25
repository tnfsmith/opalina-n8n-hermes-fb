// Ảnh nào đã nằm trên kho mới được ghi vào bộ. Không có ảnh nào thì không ghi gì.
const xet = $('Xét').first().json, ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }, ds = ran('Ảnh: có sẵn chưa?') ? $('Ảnh: có sẵn chưa?').all().map(i => i.json) : [], len = ran('R2: lưu ảnh') ? $('R2: lưu ảnh').all().map(i => i.json) : [];
let k = 0; const dong = ds.filter(d => d.co_san || !(len[k++] || { error: 1 }).error).map(({ co_san, ...d }) => d);
return dong.length ? [...dong, xet.chu].map(json => ({ json })) : [{ json: { trong: true } }];
