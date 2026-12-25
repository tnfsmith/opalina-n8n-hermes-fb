// Ảnh trùng nội dung với tệp đã có trên kho thì dùng lại tệp đó (cùng luật với 15-file-co-san.js của bot), không lưu thêm.
const goc = $('Ảnh: kiểm').all(), ma = $input.all(), kho = $('Tư liệu: đọc').all().map(i => i.json).filter(r => r.r2_key && r.ma_file && !/^inbox\/test\//.test(r.r2_key)).sort((a, b) => a.id - b.id);
return goc.map((it, i) => { const m = String(ma[i]?.json?.ma_file || ''), cu = m && kho.find(r => r.ma_file === m); return { json: { ...it.json, ma_file: m, co_san: !!cu, r2_key: cu ? cu.r2_key : it.json.r2_key }, binary: it.binary }; });
