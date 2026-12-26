// Lượt chuyển chiến dịch nào cần đi tiếp? ma = '' là xét mọi lịch (mỗi 5 phút). xong = bài cũ vừa viết xong hoặc hỏng, ly = lý do hỏng.
const cfg = $('Cấu hình').first().json, d = cfg.dash, chay = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
if (cfg.route === 'post_due') return [{ json: { ma: '', xong: '', ly: '' } }];
if (cfg.route === 'chuyen') return /^X[a-z0-9]{6,12}$/.test(d.id || '') ? [{ json: { ma: d.id, xong: '', ly: '' } }] : [];
if (d) {
  const m = d.act === 'cd' && $runIndex === 0 && /^[a-z0-9]{2,20}:(X[a-z0-9]{6,12}):\d{1,2}$/.exec(d.arg || ''), k = $input.first().json; if (!m) return [];
  return [{ json: { ma: m[1], xong: d.id, ly: k.trang_thai === 'loi' ? String(k.ket_qua || 'chưa viết được') : '' } }];
}
// Vừa bấm bắt đầu trên Telegram, và lịch đã lưu được.
const ma = chay('Xoay: xử lý') ? $('Xoay: xử lý').first().json.goi : ''; return ma && $input.first().json.ma === ma ? [{ json: { ma, xong: '', ly: '' } }] : [];
