// ==== cai-dat.js: phần cấu hình chỉnh được trên content.opalina.vn (bảng content_config), dùng chung cho bot, cổng đọc và cổng quản lý ====
// Mỗi khóa một dòng, gia_tri là JSON. Dòng thiếu, trống hoặc sai luật thì dùng giá trị trong node Cấu hình, nên bảng hỏng cũng không làm bot dừng.
// Đã lưu trên web thì web thắng node Cấu hình. Bấm "Về mặc định" (gia_tri rỗng) là node Cấu hình có hiệu lực lại.
const MODEL_VIET = [
  ['cx/gpt-6.3-astra', 'GPT 6.3 Astra', 'Tự nhiên nhất, câu mở có hoàn cảnh, ấm, không bịa. Đang khuyên dùng.'],
  ['cc/claude-opus-5-5', 'Claude Opus 5.5', 'Giọng giàu nhất, thỉnh thoảng thêm chi tiết tự nghĩ. Đọc kỹ trước khi đăng.'],
  ['cx/gpt-6.2-sol', 'GPT 6.2 Sol', 'Rõ ràng, cụ thể, hơi hiền.'], ['cx/gpt-6.1-sol', 'GPT 6.1 Sol', 'Đúng ý nhưng khô.'], ['cx/gpt-6.1-terra', 'GPT 6.1 Terra', 'Đúng ý nhưng khô.'],
  ['cx/gpt-5.6-terra', 'GPT 5.6 Terra', 'Bản trước đây: đủ ý, phẳng, hay dùng câu mẫu.'], ['', 'Hermes', 'Không gọi 9router, Hermes viết trực tiếp.'],
];
// Dùng chung cho modelViet (bài Facebook) và modelWeb (bài sản phẩm trên website): model đã so, hoặc model khác trên 9router đã thử đạt. '' = Hermes viết.
const luatModel = (v, rows) => MODEL_VIET.some(m => m[0] === v) || typeof v === 'string' && Object.hasOwn(docThu(rows), v) && docThu(rows)[v].dat === true ? '' : 'Model này chưa được thử với bot.';
// Mục chỉ trang web dùng, không có trong node Cấu hình. cotLuoi: số bài mỗi hàng khi menu trái mở và đóng. dongBo: bao nhiêu giờ kiểm tra từng nguồn bên ngoài một lần, 0 = chỉ khi bấm.
const NGUON_NGOAI = ['dip', 'model', 'hermes', 'web'], CHU_KY = [0, 6, 12, 24, 168, 720], MAC_DINH_WEB = { cotLuoi: { mo: 5, dong: 6 }, dongBo: { dip: 168, model: 24, hermes: 24, web: 24 } };
// Bảng còn hai loại dòng do workflow "đồng bộ nguồn" ghi, không phải cài đặt: 'sync.<nguồn>' = kết quả kiểm tra gần nhất, 'thu:<model>' = kết quả thử một model của 9router.
// Model ngoài MODEL_VIET chỉ dùng được khi đã có lần thử đạt (dat = true); lần thử sau lỗi không xóa dấu này, vì model lỗi lúc soạn thì Hermes viết thay.
const docJson = s => { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
const docDongBo = rows => Object.fromEntries(NGUON_NGOAI.map(k => [k, docJson((rows || []).find(r => r?.khoa === 'sync.' + k)?.gia_tri) || { luc: 0, thuLuc: 0, loi: '', du: null }]));
const docThu = rows => Object.fromEntries((rows || []).filter(r => /^thu:./.test(r?.khoa || '')).map(r => [r.khoa.slice(4), docJson(r.gia_tri)]).filter(x => x[1]));
const du = (v, khoa) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...khoa].sort().join();
const laMaStyle = v => typeof v === 'string' && /^[a-z0-9]{2,20}$/.test(v);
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
  modelViet: luatModel, modelWeb: luatModel,
  occasionLeadDays: v => nguyen(v, 0, 60) ? '' : 'Số ngày từ 0 đến 60.',
  chuyenDip: v => ['hoi', 'nhap', 'chay'].includes(v) ? '' : 'Chọn một trong ba cách chuyển chiến dịch.',
  styleDip: v => { // bộ style của từng dịp: kieu.js → STYLE_DIP
    if (!v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).length > 40) return 'Bộ style chưa đúng dạng.';
    for (const [t, x] of Object.entries(v)) {
      if (!/^[a-z0-9]{2,20}$/.test(t) || !x || typeof x !== 'object' || Array.isArray(x) || Object.keys(x).some(k => !['tat', 'dai', 'bo'].includes(k))) return 'Bộ style chưa đúng dạng.';
      if (x.tat !== undefined && (!Array.isArray(x.tat) || !x.tat.length || x.tat.length > 60 || !x.tat.every(laMaStyle) || new Set(x.tat).size < x.tat.length)) return 'Danh sách style đang tắt chưa đúng dạng.';
      if (x.dai !== undefined && (!x.dai || typeof x.dai !== 'object' || Array.isArray(x.dai) || !Object.entries(x.dai).every(([m, d]) => laMaStyle(m) && /^[a-z]{2,10}$/.test(d)))) return 'Bảng giá của style chưa đúng dạng.';
      if (x.bo !== undefined && (!Array.isArray(x.bo) || !x.bo.length || !x.bo.every(b => ['pair', 'pair_tapchi', 'pair_lehoi'].includes(b)) || new Set(x.bo).size < x.bo.length)) return 'Mỗi dịp cần bật ít nhất một bố cục.';
    }
    return '';
  },
  styleThem: v => { // style anh tự tạo. Chữ tiêu đề chỉ nhận chữ, số và dấu câu có trong bộ chữ viết tay của bìa
    if (!Array.isArray(v) || v.length > 40) return 'Tối đa 40 style tự tạo.'; const co = new Set();
    for (const s of v) {
      if (!s || typeof s !== 'object' || !/^z[a-z0-9]{3,11}$/.test(s.ma || '') || co.has(s.ma)) return 'Style tự tạo bị trùng mã.'; co.add(s.ma);
      if (typeof s.ten !== 'string' || !s.ten.trim() || s.ten.length > 30 || !motDong(s.ten)) return 'Tên style từ 1 đến 30 ký tự.'; const ten = 'Style “' + s.ten + '”';
      if (typeof s.title !== 'string' || !/^[\p{Script=Latin}\d .,!?&\/-]{2,32}$/u.test(s.title) || s.title !== s.title.normalize('NFC') || !s.title.trim()) return ten + ': tiêu đề trên bìa từ 2 đến 32 ký tự, chỉ gồm chữ, số và dấu . , ! ? & / -';
      if (!laMaStyle(s.deco) || !(s.dai === '' || /^[a-z]{2,10}$/.test(s.dai || ''))) return ten + ' thiếu họa tiết hoặc bảng giá.';
      if (![...[s.dark, s.light].flatMap(x => Array.isArray(x) && x.length === 2 ? x : ['']), s.accent].every(x => typeof x === 'string' && /^#[0-9a-f]{6}$/.test(x))) return ten + ' thiếu màu.';
      if (!Array.isArray(s.dip) || !s.dip.length || s.dip.length > 30 || !s.dip.every(t => /^[a-z0-9]{2,20}$/.test(t)) || new Set(s.dip).size < s.dip.length) return ten + ': chọn ít nhất một dịp.';
      if (Object.keys(s).some(k => !['ma', 'ten', 'title', 'deco', 'dai', 'dark', 'light', 'accent', 'dip'].includes(k))) return ten + ' chưa đúng dạng.';
    }
    return '';
  },
  cotLuoi: v => du(v, ['mo', 'dong']) && nguyen(v.mo, 5, 7) && nguyen(v.dong, 5, 7) ? '' : 'Mỗi hàng 5, 6 hoặc 7 bài.',
  dongBo: v => du(v, NGUON_NGOAI) && NGUON_NGOAI.every(k => CHU_KY.includes(v[k])) ? '' : 'Chọn bao lâu kiểm tra một lần cho từng nguồn.',
};
// Dòng dùng được của từng khóa. Lỡ có hai dòng cùng khóa thì lấy dòng mới hơn.
function docCaiDat(rows) {
  const o = {};
  for (const r of rows || []) {
    if (!r || !Object.hasOwn(LUAT_CAI_DAT, r.khoa || '') || o[r.khoa]?.luc > Number(r.updated_ms)) continue;
    let v; try { v = JSON.parse(r.gia_tri); } catch (e) {}
    o[r.khoa] = { luc: Number(r.updated_ms) || 0, ten: String(r.ten || ''), ...(v !== undefined && !LUAT_CAI_DAT[r.khoa](v, rows) ? { v } : r.gia_tri ? { hong: true } : {}) };
  }
  return o;
}
const gopCaiDat = (cfg, rows) => ({ ...cfg, ...Object.fromEntries(Object.entries(docCaiDat(rows)).filter(([, x]) => 'v' in x).map(([k, x]) => [k, x.v])) });
// ==== hết cai-dat.js ====
