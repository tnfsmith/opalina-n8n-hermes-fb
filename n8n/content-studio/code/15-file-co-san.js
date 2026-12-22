// File vừa tải trùng nội dung với file đã có trên R2 thì dùng lại file cũ, không lưu thêm.
// ma_file (dấu vân tay MD5) chỉ được ghi vào content_inbox sau khi file đã nằm trên R2, nên dòng nào có ma_file là chắc chắn có file.
const goc = $('Tư liệu: gắn thông tin').all().filter(i => i.json.ok), bam = $('Tư liệu: dấu vân tay').all(), rows = $input.all().map(i => i.json).filter(r => r.r2_key && r.ma_file);
const laThu = k => /^inbox\/test\//.test(k); // đồ chạy thử và đồ thật không dùng chung file
let ra = goc.map((it, i) => {
  const ma = String(bam[i]?.json?.ma_file || ''), cu = ma ? rows.filter(r => r.ma_file === ma && laThu(r.r2_key) === laThu(it.json.r2_key)).sort((a, b) => a.id - b.id)[0] : null;
  return { json: { ...it.json, ma_file: ma, co_san: !!cu, r2_key: cu ? cu.r2_key : it.json.r2_key, r2_moi: it.json.r2_key }, binary: it.binary, pairedItem: i };
});
// Nhiều file một lượt chỉ có ở "Chạy thử bằng tay": hoặc dùng lại cả bộ, hoặc lưu mới cả bộ, để luồng sau chỉ chạy một lần.
if (ra.length > 1 && !ra.every(r => r.json.co_san)) ra = ra.map(r => ({ ...r, json: { ...r.json, co_san: false, r2_key: r.json.r2_moi } }));
return ra;
