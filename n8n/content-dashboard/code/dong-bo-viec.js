// Workflow đồng bộ nguồn: việc nào cần làm lượt này. cai-dat.js do build.mjs chèn.
// Vào từ web: { viec: 'nguon', nguon } = kiểm tra ngay một nguồn; { viec: 'thu', model } = gọi thử một model của 9router. Vào từ lịch mỗi giờ: các nguồn đã tới hạn theo mục Đồng bộ trong Cài đặt.
const rows = $('Cài đặt: đọc').all().map(i => i.json).filter(r => r.khoa), nay = Date.now(), ds = docDongBo(rows), viec = v => [{ json: v }];
if ($('Cổng đồng bộ').isExecuted) {
  const b = $('Cổng đồng bộ').first().json.body || {};
  if (b.viec === 'nguon' && NGUON_NGOAI.includes(b.nguon)) return viec({ nguon: b.nguon });
  if (b.viec === 'thu' && typeof b.model === 'string' && ds.model.du?.ds?.includes(b.model)) return viec({ nguon: 'thu', model: b.model });
  return viec({ nguon: 'sai' });
}
const ky = docCaiDat(rows).dongBo?.v || MAC_DINH_WEB.dongBo, GIO = 3600e3;
// Lỗi thì lượt sau (một giờ) thử lại, không đợi hết chu kỳ. Bớt 10 phút để lịch chạy lệch vài phút không bị dời sang giờ sau.
return NGUON_NGOAI.filter(k => ky[k] && nay >= (ds[k].thuLuc || 0) + (ds[k].loi ? 1 : ky[k]) * GIO - 6e5).map(nguon => ({ json: { nguon } }));
