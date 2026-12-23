// ==== kieu.js: kiểu trang trí theo dịp (dùng chung cho nút 🎀, chữ gõ, bìa ghép, ảnh model) ====
// image_mode = "<bố cục>" hoặc "<bố cục>.<ma>". bố cục: pair | pair_tapchi | pair_lehoi | event | light | original | none. ma = kiểu trong THEME_KIT[dịp].kieu.
// Phần thứ ba ".<dai>" là mẫu dải ưu đãi anh tự chọn (dai-gia.js).
// Không có ".<ma>" = kiểu đầu tiên của dịp, nên bìa của bản nháp cũ vẫn đúng. THEME_KIT do build.mjs chèn.
const tach = mode => { const [bo, ma = ''] = String(mode || '').split('.'); return { bo, ma, dai: maDai(mode) }; };
// Kiểu chỉ thuộc một dịp: gõ "trang trí bánh chưng" thì bìa chuyển hẳn sang dịp đó. Kiểu khác (hoa hồng, hộp quà…) dùng được ở mọi dịp.
const KIEU_RIENG = { maidao: 'tet', banhtet: 'tet', dangian: 'tet', lixi: 'tet', quat: 'tet', trang: 'midautumn', ongsao: 'midautumn', banhtrungthu: 'midautumn', thongoc: 'midautumn', thong: 'christmas', chau: 'christmas', nganha: 'thattich' };
const kieuCua = theme => (THEME_KIT[theme] || THEME_KIT.light).kieu || THEME_KIT.light.kieu;
const timMa = (ma, theme = '') => kieuCua(theme).find(k => k.ma === ma) || Object.values(THEME_KIT).flatMap(t => t.kieu || []).find(k => k.ma === ma) || null;
// Sáu kiểu cho menu 🎀: kiểu của dịp trước, thiếu thì thêm kiểu chung.
const dsKieu = theme => [...kieuCua(theme), ...THEME_KIT.light.kieu, ...(THEME_KIT.thanks?.kieu || [])].filter((k, i, a) => a.findIndex(x => x.ma === k.ma) === i).slice(0, 6);
const tenKieu = (mode, theme) => { const { bo, ma } = tach(mode); return !/^(pair|event)/.test(bo) ? '' : (ma ? timMa(ma, theme) : kieuCua(theme)[0])?.ten || ''; };
// Mỗi bản nháp mới một kiểu khác nhau trong dịp (suy từ mã bản nháp, mở lại vẫn ra đúng kiểu đó).
const kieuTuChon = (id, theme) => { const a = kieuCua(theme); return a[[...String(id || '')].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 99991, 7) % a.length].ma; };
// Ghép bố cục với kiểu: kiểu đang có không hợp dịp mới thì tự chọn kiểu khác. ma = 'auto' để chọn theo mã bản nháp.
function datKieu(bo, theme, id, ma = 'auto') {
  const { dai } = tach(bo); bo = tach(bo).bo; if (!/^(pair|event)/.test(bo)) return bo === 'none' ? bo : ganDai(bo, dai);
  const hop = ma === '' || ma !== 'auto' && timMa(ma, theme) && (!KIEU_RIENG[ma] || KIEU_RIENG[ma] === theme || kieuCua(theme).some(k => k.ma === ma));
  const m = hop ? ma : kieuTuChon(id, theme); return ganDai(bo + (m ? '.' + m : ''), dai);
}
const XA_GIAO = /(?<![\p{L}])(?:trang trí|họa tiết|hoạ tiết|phong cách|chủ đề|thiết kế|kiểu|bìa|ảnh|nền|phông|style|đổi|chuyển|sửa|làm|dùng|thêm|chọn|lấy|sang|thành|qua|lại|theo|với|bằng|có|và|cho|của|một|cái|mẫu|bài|này|đi|nhé|nha|em|anh|giúp|mình|ạ|ơi|muốn|thử|xem|đẹp|hơn|nhiều|tí|chút|dịp|ngày|mùa|năm|mới|không khí|bộ|dải|tết|nguyên đán|noel|giáng sinh|trung thu|valentine|lễ|hoa)(?![\p{L}])|[-–.,;:!?“”"()/+&]/giu;
// Tìm kiểu trong câu gõ. Trong câu dài chỉ nhận khi đứng sau chữ trang trí/họa tiết/nền/bìa/phong cách, để "nhẫn hoa hồng" không thành trang trí hoa hồng.
// Trả { ma, theme, chi } ; chi = cả câu chỉ nói về trang trí.
function timKieu(text, theme = '') {
  const t = ' ' + String(text || '').toLowerCase().normalize('NFC').replace(/hoạ/g, 'họa').replace(/\s+/g, ' ') + ' ';
  let hay = null; const xet = (k, th) => { for (const w of k.tu || []) { const i = t.indexOf(w); if (i < 0 || /[\p{L}]/u.test(t[i - 1]) || /[\p{L}]/u.test(t[i + w.length] || ' ')) continue; if (!hay || w.length > hay.w.length) hay = { ma: k.ma, w, i, th }; } };
  for (const k of kieuCua(theme)) xet(k, theme); for (const k of THEME_KIT.light.kieu) xet(k, theme); for (const [th, v] of Object.entries(THEME_KIT)) for (const k of v.kieu || []) xet(k, th);
  if (!hay) return null;
  const chi = !Object.values(THEME_KIT).flatMap(v => v.kieu || []).flatMap(k => k.tu || []).sort((a, b) => b.length - a.length).reduce((s, w) => s.split(w).join(' '), t).replace(XA_GIAO, ' ').trim();
  // Tên kiểu cũng là tên món đồ (ngọc trai, trái tim, hoa hồng…): phải có chữ trang trí, nền, bìa, kiểu… đi kèm mới tính.
  if (/^(?:ngoctrai|hong|traitim|hoa|sen|sao|la|nganha)$/.test(hay.ma) && !/(?<![\p{L}])(?:trang trí|họa tiết|nền|phông|bìa|phong cách|style|chủ đề|kiểu)(?![\p{L}])/u.test(t)) return null;
  if (!chi && !(KIEU_RIENG[hay.ma] ? /(?:trang trí|họa tiết|nền|phông|bìa|phong cách|style|chủ đề|kiểu)[^.\n]{0,40}$/ : /(?:trang trí|họa tiết|nền|phông|bìa|phong cách|style|chủ đề)[^.\n]{0,40}$/).test(t.slice(0, hay.i))) return null;
  const rieng = KIEU_RIENG[hay.ma], cua = kieuCua(theme).some(k => k.ma === hay.ma); return { ma: hay.ma, theme: cua || !rieng ? theme : rieng, chi };
}
// ==== hết kieu.js ====
