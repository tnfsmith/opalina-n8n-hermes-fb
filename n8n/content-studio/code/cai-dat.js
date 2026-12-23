// ==== cai-dat.js: phần cấu hình chỉnh được trên content.opalina.vn (bảng content_config), dùng chung cho bot, cổng đọc và cổng quản lý ====
// Mỗi khóa một dòng, gia_tri là JSON. Dòng thiếu, trống hoặc sai luật thì dùng giá trị trong node Cấu hình, nên bảng hỏng cũng không làm bot dừng.
// Đã lưu trên web thì web thắng node Cấu hình. Bấm "Về mặc định" (gia_tri rỗng) là node Cấu hình có hiệu lực lại.
const MODEL_VIET = [
  ['cx/gpt-6.3-astra', 'GPT 6.3 Astra', 'Tự nhiên nhất, câu mở có hoàn cảnh, ấm, không bịa. Đang khuyên dùng.'],
  ['cc/claude-opus-5-5', 'Claude Opus 5.5', 'Giọng giàu nhất, thỉnh thoảng thêm chi tiết tự nghĩ. Đọc kỹ trước khi đăng.'],
  ['cx/gpt-6.2-sol', 'GPT 6.2 Sol', 'Rõ ràng, cụ thể, hơi hiền.'], ['cx/gpt-6.1-sol', 'GPT 6.1 Sol', 'Đúng ý nhưng khô.'], ['cx/gpt-6.1-terra', 'GPT 6.1 Terra', 'Đúng ý nhưng khô.'],
  ['cx/gpt-5.6-terra', 'GPT 5.6 Terra', 'Bản trước đây: đủ ý, phẳng, hay dùng câu mẫu.'], ['', 'Hermes', 'Không gọi 9router, Hermes viết trực tiếp.'],
];
const nguyen = (v, tu, den) => Number.isSafeInteger(v) && v >= tu && v <= den, motDong = v => !/[\u0000-\u001f\u2028\u2029]/.test(v);
// Mỗi luật nhận giá trị đã đọc từ JSON, trả '' nếu dùng được, hoặc câu nói rõ sai ở đâu.
const LUAT_CAI_DAT = {
  kenh: v => {
    if (!Array.isArray(v) || !v.length || v.length > 8) return 'Cần từ 1 đến 8 kênh mua hàng.';
    const co = new Set();
    for (const [i, k] of v.entries()) {
      const ten = 'Kênh thứ ' + (i + 1); if (!k || typeof k !== 'object') return ten + ' chưa đúng dạng.';
      if (!/^[a-z0-9]{1,12}$/.test(k.ma || '') || co.has(k.ma)) return ten + ' bị trùng mã.'; co.add(k.ma);
      if (typeof k.bat !== 'boolean' || typeof k.icon !== 'string' || k.icon.length > 8 || !motDong(k.icon)) return ten + ' chưa đúng dạng.';
      if (typeof k.chu !== 'string' || !k.chu.trim() || k.chu.length > 80 || !motDong(k.chu)) return ten + ': ghi chữ hiện trong bài, từ 1 đến 80 ký tự, một dòng.';
      if (typeof k.link !== 'string' || k.link.length > 300 || !/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+([/?#][^\s<>"]*)?$/i.test(k.link)) return ten + ': link phải bắt đầu bằng https:// và không có khoảng trắng.';
    }
    return v.some(k => k.bat) ? '' : 'Cần bật ít nhất một kênh, để cuối bài có chỗ mua hàng.';
  },
  linkTrongBai: v => typeof v === 'boolean' ? '' : 'Chọn có hoặc không in link.',
  postSlots: v => !Array.isArray(v) || v.length < 2 || v.length > 6 ? 'Cần từ 2 đến 6 giờ đăng.' : !v.every(s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)) ? 'Có giờ đăng chưa đúng dạng, ví dụ 20:00.' : new Set(v).size < v.length ? 'Có hai giờ đăng trùng nhau.' : '',
  nguongGhiTien: v => nguyen(v, 5e4, 1e8) ? '' : 'Mức tiền từ 50.000đ đến 100.000.000đ.',
  modelViet: v => MODEL_VIET.some(m => m[0] === v) ? '' : 'Model này chưa được thử với bot.',
  occasionLeadDays: v => nguyen(v, 0, 60) ? '' : 'Số ngày từ 0 đến 60.',
};
// Dòng dùng được của từng khóa. Lỡ có hai dòng cùng khóa thì lấy dòng mới hơn.
function docCaiDat(rows) {
  const o = {};
  for (const r of rows || []) {
    if (!r || !Object.hasOwn(LUAT_CAI_DAT, r.khoa || '') || o[r.khoa]?.luc > Number(r.updated_ms)) continue;
    let v; try { v = JSON.parse(r.gia_tri); } catch (e) {}
    o[r.khoa] = { luc: Number(r.updated_ms) || 0, ten: String(r.ten || ''), ...(v !== undefined && !LUAT_CAI_DAT[r.khoa](v) ? { v } : r.gia_tri ? { hong: true } : {}) };
  }
  return o;
}
const gopCaiDat = (cfg, rows) => ({ ...cfg, ...Object.fromEntries(Object.entries(docCaiDat(rows)).filter(([, x]) => 'v' in x).map(([k, x]) => [k, x.v])) });
// ==== hết cai-dat.js ====
