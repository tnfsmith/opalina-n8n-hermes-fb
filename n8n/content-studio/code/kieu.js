// ==== kieu.js: kiểu trang trí theo dịp (dùng chung cho nút 🎀, chữ gõ, bìa ghép, ảnh model) ====
// image_mode = "<bố cục>" hoặc "<bố cục>.<ma>". bố cục: pair | pair_tapchi | pair_lehoi | event | light | original | none. ma = kiểu trong THEME_KIT[dịp].kieu.
// Phần thứ ba ".<dai>" là mẫu dải ưu đãi anh tự chọn (dai-gia.js).
// Không có ".<ma>" = kiểu đầu tiên của dịp, nên bìa của bản nháp cũ vẫn đúng. THEME_KIT do build.mjs chèn.
const tach = mode => { const [bo, ma = ''] = String(mode || '').split('.'); return { bo, ma, dai: maDai(mode) }; };
// Kiểu chỉ thuộc một dịp: gõ "trang trí bánh chưng" thì bìa chuyển hẳn sang dịp đó. Kiểu khác (hoa hồng, hộp quà…) dùng được ở mọi dịp.
const KIEU_RIENG = { maidao: 'tet', banhtet: 'tet', dangian: 'tet', lixi: 'tet', quat: 'tet', denlong: 'tet', trang: 'midautumn', ongsao: 'midautumn', banhtrungthu: 'midautumn', thongoc: 'midautumn', thong: 'christmas', chau: 'christmas', nganha: 'thattich' };
// Bộ style theo dịp, chọn ở màn Style theo dịp trên web hoặc /style trên bot (cai-dat.js): STYLE_DIP = { dịp: { tat: [mã đang tắt], dai: { mã: mẫu dải }, bo: [bố cục được dùng] } },
// STYLE_THEM = style anh tự tạo, dùng được ở các dịp ghi trong dip. Node nào chọn, gọi tên hay vẽ style thì gọi napStyle(cfg) ở đầu, thiếu thì chỉ thấy style dựng sẵn.
let STYLE_DIP = {}, STYLE_THEM = [];
const napStyle = cfg => { STYLE_DIP = cfg?.styleDip || {}; STYLE_THEM = Array.isArray(cfg?.styleThem) ? cfg.styleThem : []; };
// Style tự tạo nằm sau style dựng sẵn, nên "kiểu đầu tiên của dịp" không đổi khi anh thêm style. Bối cảnh cho model ảnh lấy theo họa tiết.
const kieuThem = theme => STYLE_THEM.filter(s => s.dip?.includes(theme)).map(s => ({ ma: s.ma, ten: s.ten, tu: [s.ten.toLowerCase()], them: true, scene: Object.values(THEME_KIT).flatMap(t => t.kieu || []).find(k => k.ma === s.deco)?.scene }));
const kieuCua = theme => { const san = (THEME_KIT[theme] || THEME_KIT.light).kieu || THEME_KIT.light.kieu, them = kieuThem(theme || 'light'); return them.length ? [...san, ...them] : san; };
// Các style được phép tự chọn cho bài mới: mọi style của dịp trừ các mã anh đã tắt (nên style thêm sau này tự được dùng). Tắt hết thì coi như dùng tất cả.
const kieuDung = theme => { const tat = kieuCua(theme), d = STYLE_DIP[theme || 'light']?.tat, a = Array.isArray(d) ? tat.filter(k => !d.includes(k.ma)) : tat; return a.length ? a : tat; };
// Dịp duy nhất hợp với một style (style tự tạo: dịp đầu tiên anh chọn cho nó). '' = dùng được ở mọi dịp.
const kieuRieng = ma => KIEU_RIENG[ma] || STYLE_THEM.find(s => s.ma === ma)?.dip?.[0] || '';
const timMa = (ma, theme = '') => kieuCua(theme).find(k => k.ma === ma) || Object.values(THEME_KIT).flatMap(t => t.kieu || []).find(k => k.ma === ma) || STYLE_THEM.filter(s => s.ma === ma).map(s => ({ ma, ten: s.ten, tu: [], them: true }))[0] || null;
// Mẫu dải giá anh đã gắn với một style (ở dịp này, hoặc lúc tạo style). '' = theo bảng DAI_DIP. daiTay: phần dải trong image_mode chỉ tính là anh chọn tay khi khác mẫu gắn sẵn.
const daiGan = (theme, ma) => { const m = ma || kieuCua(theme)[0].ma, d = STYLE_DIP[theme || 'light']?.dai?.[m] || STYLE_THEM.find(s => s.ma === m)?.dai || ''; return DAI_GIA.some(x => x.ma === d) ? d : ''; };
const daiTay = (mode, theme) => { const { ma, dai } = tach(mode); return dai && dai !== daiGan(theme, ma) ? dai : ''; };
// Bố cục bìa ghép được phép tự chọn: thiệp, tạp chí, lễ hội. Chưa chọn thì cả ba.
const BO_GHEP = ['pair', 'pair_tapchi', 'pair_lehoi'];
const boDung = theme => { const d = STYLE_DIP[theme || 'light']?.bo, a = BO_GHEP.filter(b => d?.includes?.(b)); return a.length ? a : BO_GHEP; };
// Menu 🎀: style đang dùng của dịp trước, rồi style đang tắt, rồi kiểu chung. Trên Telegram mỗi trang đúng sáu nút (trangKieu).
const dsKieu = theme => [...kieuDung(theme), ...kieuCua(theme), ...THEME_KIT.light.kieu, ...kieuThem('light'), ...(THEME_KIT.thanks?.kieu || [])].filter((k, i, a) => a.findIndex(x => x.ma === k.ma) === i);
const trangKieu = (theme, t = 0) => { const a = dsKieu(theme), n = Math.max(1, Math.floor(a.length / 6)), i = (t % n + n) % n; return { t: i, n, ds: a.slice(i * 6, i * 6 + 6) }; };
const tenKieu = (mode, theme) => { const { bo, ma } = tach(mode); return !/^(pair|event)/.test(bo) ? '' : (ma ? timMa(ma, theme) : kieuCua(theme)[0])?.ten || ''; };
// Mỗi bản nháp mới một kiểu khác nhau trong dịp (suy từ mã bản nháp, mở lại vẫn ra đúng kiểu đó).
const kieuTuChon = (id, theme) => { const a = kieuDung(theme); return a[[...String(id || '')].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 99991, 7) % a.length].ma; };
// Ghép bố cục với kiểu: kiểu đang có không hợp dịp mới thì tự chọn kiểu khác. ma = 'auto' để chọn theo mã bản nháp. Không có dải chọn tay thì ghi luôn mẫu dải gắn với style.
function datKieu(bo, theme, id, ma = 'auto') {
  const { dai } = tach(bo); bo = tach(bo).bo; if (!/^(pair|event)/.test(bo)) return bo === 'none' ? bo : ganDai(bo, dai);
  const hop = ma === '' || ma !== 'auto' && timMa(ma, theme) && (!kieuRieng(ma) || kieuRieng(ma) === theme || kieuCua(theme).some(k => k.ma === ma));
  const m = hop ? ma : kieuTuChon(id, theme); return ganDai(bo + (m ? '.' + m : ''), dai || daiGan(theme, m));
}
const XA_GIAO = /(?<![\p{L}])(?:trang trí|họa tiết|hoạ tiết|phong cách|chủ đề|thiết kế|kiểu|bìa|ảnh|nền|phông|style|đổi|chuyển|sửa|làm|dùng|thêm|chọn|lấy|sang|thành|qua|lại|theo|với|bằng|có|và|cho|của|một|cái|mẫu|bài|này|đi|nhé|nha|em|anh|giúp|mình|ạ|ơi|muốn|thử|xem|đẹp|hơn|nhiều|tí|chút|dịp|ngày|mùa|năm|mới|không khí|bộ|dải|tết|nguyên đán|noel|giáng sinh|trung thu|valentine|lễ|hoa)(?![\p{L}])|[-–.,;:!?“”"()/+&]/giu;
// Tìm kiểu trong câu gõ. Trong câu dài chỉ nhận khi đứng sau chữ trang trí/họa tiết/nền/bìa/phong cách, để "nhẫn hoa hồng" không thành trang trí hoa hồng.
// Trả { ma, theme, chi } ; chi = cả câu chỉ nói về trang trí.
function timKieu(text, theme = '') {
  const t = ' ' + String(text || '').toLowerCase().normalize('NFC').replace(/hoạ/g, 'họa').replace(/\s+/g, ' ') + ' ';
  let hay = null; const xet = (k, th) => { for (const w of k.tu || []) { const i = t.indexOf(w); if (i < 0 || /[\p{L}]/u.test(t[i - 1]) || /[\p{L}]/u.test(t[i + w.length] || ' ')) continue; if (!hay || w.length > hay.w.length) hay = { ma: k.ma, w, i, th }; } };
  for (const k of kieuCua(theme)) xet(k, theme); for (const k of THEME_KIT.light.kieu) xet(k, theme); for (const [th, v] of Object.entries(THEME_KIT)) for (const k of v.kieu || []) xet(k, th); for (const s of STYLE_THEM) xet({ ma: s.ma, tu: [s.ten.toLowerCase()] }, s.dip?.includes(theme || 'light') ? theme : s.dip?.[0]);
  if (!hay) return null;
  const chi = ![...Object.values(THEME_KIT).flatMap(v => v.kieu || []).flatMap(k => k.tu || []), ...STYLE_THEM.map(s => s.ten.toLowerCase())].sort((a, b) => b.length - a.length).reduce((s, w) => s.split(w).join(' '), t).replace(XA_GIAO, ' ').trim();
  // Tên kiểu cũng là tên món đồ (ngọc trai, trái tim, hoa hồng…): phải có chữ trang trí, nền, bìa, kiểu… đi kèm mới tính.
  if (/^(?:ngoctrai|hong|traitim|hoa|sen|sao|la|nganha|nen|buom|z[a-z0-9]+)$/.test(hay.ma) && !/(?<![\p{L}])(?:trang trí|họa tiết|nền|phông|bìa|phong cách|style|chủ đề|kiểu)(?![\p{L}])/u.test(t)) return null;
  if (!chi && !(kieuRieng(hay.ma) ? /(?:trang trí|họa tiết|nền|phông|bìa|phong cách|style|chủ đề|kiểu)[^.\n]{0,40}$/ : /(?:trang trí|họa tiết|nền|phông|bìa|phong cách|style|chủ đề)[^.\n]{0,40}$/).test(t.slice(0, hay.i))) return null;
  const rieng = kieuRieng(hay.ma), cua = kieuCua(theme).some(k => k.ma === hay.ma); return { ma: hay.ma, theme: cua || !rieng ? theme : rieng, chi };
}
// ==== hết kieu.js ====
