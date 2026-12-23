// WordPress trả lời sau khi đổi danh mục của sản phẩm đang bán. Chỉ tin danh mục có trong câu trả lời, không tin thứ đã gửi.
const j = $('Danh mục: xử lý').first().json, p = $input.first().json || {}, row = $('Danh mục: đọc bài').first().json, co = dmCuaSp(p), thieu = j.dm.filter(d => !co.some(c => c.id === d.id)).map(d => d.ten);
const xong = o => [{ json: { ...j, di: 'chu', ...o } }];
if (!p.id || !Array.isArray(p.categories)) { const l = 'Chưa đổi được danh mục: ' + String(p.message || p.error?.message || p.error || 'WordPress không trả lời').slice(0, 200) + '. Sản phẩm trên web giữ nguyên.'; return xong({ loi: l, reply: '❌ ' + l }); }
const { dmCho, ...M } = metaWeb(row), P = datDm(rdJson(row.product_json, {}), co), ghi = { product_json: JSON.stringify(P), meta_json: JSON.stringify({ ...M, dm: co, dmLuc: Date.now() }) };
if (!co.length || thieu.length) { const l = 'WordPress không nhận danh mục ' + thieu.join(', ') + '. Trên web hiện là: ' + (P.danh_muc.ten || 'chưa có danh mục') + '.'; return xong({ ...(co.length ? { ghi } : {}), loi: l, reply: '⚠️ ' + l }); }
return xong({ ghi, reply: '📂 Đã cập nhật danh mục trên opalina.vn: ' + P.danh_muc.ten + '\n' + j.ten + '\n' + j.permalink, dash: 'Đã cập nhật danh mục trên opalina.vn: ' + P.danh_muc.ten + '.' });
