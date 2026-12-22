// ==== uu-dai.js: đọc giá và ưu đãi chủ shop gõ trong Telegram (dùng chung bài Facebook, ảnh bìa, bài website) ====
// LUẬT GIÁ (anh Thái chốt 22/12/2026, áp dụng cho mọi bài đăng từ bot): số tiền gõ kèm mức giảm là GIÁ THU VỀ, khách trả đúng số đó.
// Giá niêm yết = giá thu về cộng thêm phần trăm đã gõ. "sale 30% 3tr" → khách trả 3.000.000đ, niêm yết 3.900.000đ.
// Con số giảm in ra luôn tính lại từ hai giá (3,9tr còn 3tr là 23%), không in lại số 30%. Muốn đổi luật thì chỉ sửa hai hàm này.
const giaNiemYet = (thu, pct) => Math.round(thu * (100 + pct) / 100 / 1000) * 1000;
const mucGiam = (goc, thu) => goc > thu && thu > 0 ? Math.floor((goc - thu) * 100 / goc + 1e-9) : 0;
const tien = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';

// Số tiền trong câu: [{v, nhan}] theo thứ tự xuất hiện. nhan: goc | ban | gia | bot (số tiền được giảm) | day (giá sợi dây) | bo (không phải giá bán)
function wMoney(text) {
  const out = [], t = text.toLowerCase().normalize('NFC');
  const re = /(\d+(?:[.,]\d{1,2})?)\s*(?:triệu|trieu|tr)\s*(rưỡi|\d{1,3}(?!\d))?(?![\p{L}])|(\d{1,3}(?:[., ]\d{3})+)(?!\d)\s*(?:đ|₫|vnđ|vnd|đồng)?|(?<!\d)(\d{2,5})\s*k(?![\p{L}\d])|(?<![\d.])([1-9]\d{5,7})(?!\d)/gu;
  for (const m of t.matchAll(re)) {
    let v = 0;
    if (m[1]) { v = Number(m[1].replace(',', '.')) * 1e6; if (m[2] === 'rưỡi') v += 5e5; else if (m[2]) v += Number(m[2]) * 10 ** (6 - m[2].length); }
    else if (m[3]) v = Number(m[3].replace(/\D/g, '')); else if (m[4]) v = Number(m[4]) * 1000; else v = Number(m[5]);
    v = Math.round(v); if (v < 20000 || v > 5e8) continue;
    const before = t.slice(Math.max(0, m.index - 22), m.index).split(/[,;.\n]|\d/).pop();
    out.push({ v, nhan: /đơn(?: hàng)? (?:từ|trên)|ship|phí|cọc|voucher/.test(before) ? 'bo' : /gốc|niêm yết|cũ|goc|niem yet/.test(before) ? 'goc' : /dây(?! chuyền)|sợi/.test(before) ? 'day'
      : /(?:giảm|giam|bớt|trừ|off|tiết kiệm)\s*(?:ngay|thêm|trực tiếp|tới|đến)?\s*$/.test(before) ? 'bot' : /bán|sale|giảm|còn|khuyến mãi|thu về|thu ve|\bkm\b/.test(before) ? 'ban' : 'gia' });
  }
  return out;
}
// Nhãn khuyến mãi: [mã, chữ in trên bìa và bài, cách nhận ra, dịp đi kèm, biểu tượng]. Dòng trên thắng dòng dưới.
const NHAN_UU_DAI = [
  ['doi', 'NGÀY ĐÔI', /ngày đôi|ngay doi|double day/, 'double', '🎉'],
  ['bf', 'BLACK FRIDAY', /black ?friday/, 'blackfriday', '🖤'],
  ['flash', 'FLASH SALE', /flash ?sale|giờ vàng|gio vang/, '', '⚡'],
  ['sieu', 'SIÊU KHUYẾN MÃI', /siêu (?:khuyến m[ãạ]i|sale|ưu đãi|giảm giá|km)|sieu (?:khuyen mai|sale)|(?:super|mega|big) ?sale/, '', '🔥'],
  ['trianco', 'TRI ÂN THẦY CÔ', /(?:khuyến mãi|ưu đãi|sale|giảm)[^.\n]*tri ân thầy cô|tri ân thầy cô[^.\n]*(?:khuyến mãi|ưu đãi|sale|giảm|%)/, 'teacher', '💐'],
  ['trian', 'TRI ÂN KHÁCH HÀNG', /tri ân(?! (?:thầy|cô|cha|mẹ|ba|bố))|tri an khach/, 'thanks', '💝'],
  ['taon', 'MÙA TẠ ƠN', /tạ ơn(?! (?:thầy|cô|cha|mẹ|ba|bố|trời|em|anh|vợ|chồng))|thanksgiving/, 'thanksgiving', '🧡'],
  ['khai', 'MỪNG KHAI TRƯƠNG', /khai trương/, '', '🎊'],
  ['sn', 'MỪNG SINH NHẬT OPALINA', /sinh nhật (?:opalina|shop|thương hiệu|cửa hàng)/, '', '🎂'],
  ['hot', 'HOT', /(?<![\p{L}])hot(?![\p{L}])|bán chạy|best ?seller/u, '', '🔥'],
  ['sale', 'SALE', /(?<![\p{L}])sales?(?![\p{L}])|(?<![\p{L}])off(?![\p{L}])|xả hàng|giảm (?:giá|sốc|sâu|còn|\d)|đang giảm|giam gia/u, '', '🔥'],
  ['uudai', 'ƯU ĐÃI ĐẶC BIỆT', /ưu đãi|khuyến m[ãạ]i|khuyen mai|uu dai|(?<![\p{L}])(?:deal|km)(?![\p{L}])/u, '', '🎁'],
];
const nhanUuDai = ma => NHAN_UU_DAI.find(x => x[0] === String(ma || '').replace(/:.*/, ''));
const AN_GIA = /(?:không|ko|bỏ|ẩn|đừng|khỏi)\s*(?:ghi |in |để |hiện |nêu |báo )*giá(?!\s*(?:gốc|niêm|cũ|trị|sốc))/; // “ẩn giá”: khách nhắn hỏi giá
const HUY_UU_DAI = /(?:không|ko|bỏ|hết|ngừng|dừng|tắt|xóa|xoá)\s*(?:có |còn |theo |phần )?(?:sales?|giảm giá|giảm|khuyến m[ãạ]i|ưu đãi|\bkm\b)/;
// Đọc một dòng ghi chú. Trả null nếu dòng không nói gì về giá hay ưu đãi.
function docDongGia(raw) {
  const t = String(raw || '').replace(/https?:\/\/\S+/g, ' ').toLowerCase().normalize('NFC');
  const o = { huy: HUY_UU_DAI.test(t), ma: '', pct: 0, bot: 0, goc: 0, thu: 0, den: '', roi: false, yeu: false, an: AN_GIA.test(t) };
  const custom = t.match(/nhãn\s*[:“"]\s*([^”"\n,.;]{2,28})/u);
  if (!o.huy) {
    if (custom) o.ma = 'rieng:' + custom[1].trim();
    // Ngày đôi viết kiểu 1-1, 9.9, 12/12: chỉ nhận khi câu đang nói chuyện khuyến mãi, không nhầm ngày đầu năm hay cỡ đá.
    const dd = t.match(/(?<![\d./,-])(\d{1,2})\s*[-./]\s*\1(?![\d./,-]|\s*(?:li|ly|mm|cm|tr|k|%))/), sale = NHAN_UU_DAI.some(x => !['hot', 'trian', 'taon'].includes(x[0]) && x[2].test(t));
    if (!o.ma) { const n = NHAN_UU_DAI.find(x => x[2].test(t)); o.ma = n ? n[0] : ''; o.yeu = o.ma === 'sale' && !/(?<![\p{L}])(?:sales?|off)(?![\p{L}])|xả hàng/u.test(t); }
    if (dd && +dd[1] >= 1 && +dd[1] <= 12 && (o.ma === 'doi' || ['sale', 'uudai', 'sieu', 'flash'].includes(o.ma) && sale && !/tết dương|năm mới/.test(t))) o.ma = 'doi:' + (+dd[1]) + '.' + (+dd[1]);
    for (const m of t.matchAll(/(?<![\d.,])(\d{1,2}(?:[.,]\d)?)\s*(?:%|phần trăm)/g)) {
      const v = Number(m[1].replace(',', '.')), near = t.slice(Math.max(0, m.index - 24), m.index) + ' ' + t.slice(m.index + m[0].length, m.index + m[0].length + 14);
      if (/bạc|silver|tinh khiết|nguyên chất|hàm lượng/.test(t.slice(Math.max(0, m.index - 12), m.index)) || v < 1 || v > 90) continue;
      if (o.ma || /sale|giảm|giam|off|km|khuyến|ưu đãi|deal|chiết khấu|-\s*$/.test(near)) { o.pct = v; if (!o.ma) { o.ma = 'sale'; o.yeu = true; } break; }
    }
  }
  const all = wMoney(t), pick = k => { const v = [...new Set(all.filter(x => x.nhan === k).map(x => x.v))]; if (v.length > 1) o.roi = true; return v[0] || 0; };
  let goc = pick('goc'), ban = pick('ban'), gia = pick('gia'), bot = pick('bot');
  // "giảm 3tr" đứng một mình với phần trăm là giá thu về, không phải số tiền được giảm
  if (bot && o.pct && !goc && !ban && !gia) { gia = bot; bot = 0; }
  if (!goc && gia && ban && gia !== ban) { goc = Math.max(gia, ban); ban = Math.min(gia, ban); gia = 0; }
  if (goc && gia && !ban) { ban = gia; gia = 0; }
  if (goc && ban) { o.goc = goc; o.thu = ban; if (ban >= goc) o.roi = true; }
  else o.thu = ban || gia || goc; // một giá duy nhất luôn là giá thu về
  o.bot = bot; if (o.goc) o.pct = o.bot = 0;
  const den = t.match(/(?:đến|tới|hết|den|het)\s*(?:hết\s*)?(?:ngày\s*)?(\d{1,2})\s*[./-]\s*(\d{1,2})(?![\d%])/);
  if (den && +den[1] >= 1 && +den[1] <= 31 && +den[2] >= 1 && +den[2] <= 12) o.den = String(+den[1]).padStart(2, '0') + '/' + String(+den[2]).padStart(2, '0');
  if ((o.goc || o.bot) && !o.ma && !o.huy) { o.ma = 'sale'; o.yeu = true; }
  return o.huy || o.ma || o.thu || o.roi || o.an ? o : null;
}
// Đọc mọi ghi chú, dòng sau thắng dòng trước. sp = sản phẩm khớp trên web {price, regular} (có thể thiếu).
// Trả { ma, ten, icon, dip, thu, goc, giam, tiet_kiem, den, pct, bot, tuWeb, nhac[] }; giam = 0 nghĩa là không in con số giảm.
function docUuDai(notes, sp = null) {
  const lines = (Array.isArray(notes) ? notes : String(notes || '').split('\n')).map(docDongGia).filter(Boolean).reverse(), nhac = [];
  const cut = lines.findIndex(x => x.huy), live = cut < 0 ? lines : lines.slice(0, cut); // "bỏ sale" xóa mọi ưu đãi gõ trước đó, giá vẫn giữ
  const price = lines.find(x => x.thu || x.roi || x.an) || null, num = live.find(x => x.pct || x.bot || x.goc) || null, nhan = live.find(x => x.ma && !x.yeu) || live.find(x => x.ma) || null;
  const r = { ma: '', ten: '', icon: '', dip: '', thu: 0, goc: 0, giam: 0, tiet_kiem: 0, den: '', pct: 0, bot: 0, tuWeb: false, tu: false, an: false, nhac };
  if (nhan) { ganNhan(r, nhan); r.den = live.find(x => x.den)?.den || ''; }
  if (price?.an) { r.an = true; return r; }
  if (price?.roi || num?.roi) { nhac.push('Ghi chú có nhiều giá khác nhau nên chưa in giá. Trả lời tin này một dòng rõ ràng, ví dụ: sale 30% 3tr'); return r; }
  r.thu = price?.thu || 0;
  if (!r.thu && sp?.price) { r.thu = Number(sp.price); r.tuWeb = true; r.tu = !!sp.range; if (sp.ghi) r.ghi = sp.ghi; if (Number(sp.regular) > r.thu) r.goc = Number(sp.regular); }
  if (num) {
    r.pct = num.pct; r.bot = num.bot;
    if (num.goc) r.goc = num.goc; else if (r.thu) r.goc = num.pct ? giaNiemYet(r.thu, num.pct) : r.thu + num.bot;
    else nhac.push('Có mức giảm nhưng chưa có giá nên chưa in con số nào. Trả lời kèm giá thu về, ví dụ: sale ' + (num.pct || 30) + '% 3tr');
  }
  if (r.goc > r.thu && r.thu) { r.giam = mucGiam(r.goc, r.thu); r.tiet_kiem = r.goc - r.thu; if (r.giam > 50) nhac.push('Mức giảm ' + r.giam + '% vượt trần 50% của khuyến mãi thông thường. Kiểm lại trước khi đăng.'); } else r.goc = 0;
  if (!r.tuWeb && sp?.price && r.thu && Number(sp.price) !== r.thu) nhac.push('Web đang bán mẫu này ' + tien(sp.price) + ', bài ghi ' + tien(r.thu) + '. Sửa giá trên web cho khớp vì khách sẽ bấm vào link.');
  return r;
}
function ganNhan(r, d) {
  const n = nhanUuDai(d.ma), them = d.ma.includes(':') ? d.ma.slice(d.ma.indexOf(':') + 1) : '';
  r.ma = d.ma; r.ten = d.ma.startsWith('rieng:') ? them.toUpperCase() : n ? n[1] + (them ? ' ' + them : '') : ''; r.icon = n?.[4] || '🎁'; r.dip = n?.[3] || '';
}
// Khóa ngắn cho tệp ảnh bìa: đổi ưu đãi là có bìa riêng, quay lại ưu đãi cũ thì dùng lại bìa cũ.
const khoaUuDai = u => u && u.ma ? [u.ma.replace(/:.*/, '') + (u.ma.includes(':') ? [...u.ma].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 46656, 7).toString(36) : ''), u.giam ? Math.round(u.goc / 1000) + '-' + Math.round(u.thu / 1000) : u.thu ? String(Math.round(u.thu / 1000)) : '', u.den.replace('/', '')].filter(Boolean).join('-') : '';
// Cách gõ của một nhãn, đọc lại ra đúng mã đó.
const chuNhan = ma => !ma ? '' : ma.startsWith('rieng:') ? 'nhãn “' + ma.slice(6) + '”' : ma.startsWith('doi:') ? 'ngày đôi ' + ma.slice(4).replace('.', '-') : ({ doi: 'ngày đôi', bf: 'black friday', flash: 'flash sale', sieu: 'siêu khuyến mãi', trianco: 'sale tri ân thầy cô', trian: 'tri ân khách hàng', taon: 'mùa tạ ơn', khai: 'khai trương', sn: 'sinh nhật Opalina', hot: 'hot', sale: 'sale', uudai: 'ưu đãi' })[ma] || '';
// Dòng ghi chú gọn, đọc lại ra đúng ưu đãi cũ. Dùng khi thay mô tả mà không nhắc lại giá.
function dongUuDai(u) {
  if (!u || u.tuWeb && !u.ma) return ''; if (u.an) return [chuNhan(u.ma), 'ẩn giá', u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
  const nhan = chuNhan(u.ma);
  const gia = u.tuWeb ? (u.pct ? 'giảm ' + u.pct + '%' : u.bot ? 'giảm ' + tien(u.bot) : '') : u.goc ? 'giá gốc ' + tien(u.goc) + ' còn ' + tien(u.thu) : u.thu ? 'giá ' + tien(u.thu) : '';
  return [nhan, gia, u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
}
// Dòng chỉ nói về giá/ưu đãi (không kèm mô tả sản phẩm): đổi ưu đãi, không viết lại bài.
function chiUuDai(text) {
  const t = String(text || '').toLowerCase().normalize('NFC'); if (!docDongGia(t)) return false;
  const left = NHAN_UU_DAI.reduce((s, x) => s.replace(new RegExp(x[2].source, x[2].flags.replace('g', '') + 'g'), ' '), t.replace(/nhãn\s*[:“"][^\n,.;]*/u, ' '))
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*(?:triệu|trieu|tr)\s*(?:rưỡi|\d{1,3})?|\d{1,3}(?:[., ]\d{3})+\s*(?:đ|₫|vnđ|vnd|đồng)?|\d+\s*(?:k|%|phần trăm|đ|đồng)?|(?<![\p{L}])(?:giá|gia|gốc|niêm yết|bán|còn|chỉ|thu về|thu|về|giảm|sales?|tới|đến|hết|ngày|từ|bớt|trừ|khuyến mãi|ưu đãi|cho|mẫu|này|bài|là|lên|thành|đổi|sửa|bỏ|không|ẩn|đừng|ghi|in|có|theo|tháng|hôm nay|nhé|nha|mã|sốc|sâu|đang|và|kèm|với|khách|hàng|đi|em|cái|ngay|trả|phần|dịp|lễ|noel|giáng sinh|tết|opalina|shop)(?![\p{L}])|[-–.,;:/%!+“”"()]/gu, ' ');
  return left.replace(/\s+/g, '').length <= 3;
}
// Thay ưu đãi trong ghi chú: bỏ các dòng chỉ nói về giá/ưu đãi cũ rồi thêm dòng mới ở cuối (dòng cuối luôn thắng).
const thayUuDai = (notes, line) => [...String(notes || '').split('\n').map(s => s.trim()).filter(l => l && !chiUuDai(l)), ...String(line || '').split('\n').map(s => s.trim())].filter(Boolean).join('\n');
