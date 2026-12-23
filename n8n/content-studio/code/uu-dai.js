// ==== uu-dai.js: đọc giá và ưu đãi chủ shop gõ trong Telegram (dùng chung bài Facebook, ảnh bìa, bài website) ====
// LUẬT GIÁ số 2 (anh Thái chốt lại 14:58 ngày 22/12/2026, thay luật cũ “niêm yết = thu về + 30%, in 23%”; áp dụng cho mọi bài đăng từ bot):
// số tiền gõ kèm mức giảm là GIÁ THU VỀ, khách trả đúng số đó; phần trăm gõ là phần trăm IN RA; giá gốc suy ngược lại cho khớp.
// "3tr 30%" → khách trả 3.000.000đ, in giảm 30%, giá gốc 4.290.000đ, tiết kiệm 1.290.000đ.
// Giá gốc làm tròn LÊN chục nghìn (dưới 1 triệu: lên nghìn) nên mức giảm in ra không bao giờ cao hơn mức giảm thật. Muốn đổi luật: sửa giaNiemYet, tăng LUAT_GIA.
const LUAT_GIA = 2;
const giaNiemYet = (thu, pct) => { const b = thu < 1e6 ? 1000 : 10000; return Math.ceil(thu / (1 - pct / 100) / b - 1e-9) * b; };
const mucGiam = (goc, thu) => goc > thu && thu > 0 ? Math.floor((goc - thu) * 100 / goc + 1e-9) : 0;
const tien = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
const chuPct = n => String(n).replace('.', ',') + '%';
// Con số nào in TO (anh Thái, 14:59 ngày 22/12/2026): tiết kiệm nhiều tiền thì in số tiền, tiết kiệm ít thì in phần trăm; con số còn lại vẫn in nhỏ bên cạnh.
// Mốc nằm ở cfg.nguongGhiTien trong node Cấu hình.
const nguongTien = () => { try { return Number($('Cấu hình').first().json.nguongGhiTien) || 5e5; } catch (e) { return 5e5; } };
// Gõ thẳng số tiền được giảm ("giảm 500k") thì in đúng số tiền đó.
const inTo = u => !(u.tiet_kiem > 0) ? '' : !u.giam || u.bot && !u.pct || u.tiet_kiem >= nguongTien() ? 'tien' : 'pct';

// Số tiền trong câu: [{v, nhan}] theo thứ tự xuất hiện. nhan: goc | ban | gia | bot (số tiền được giảm) | day (giá sợi dây) | bo (không phải giá bán)
// "mặt dây … 1tr6 + dây bạc xi bạch kim 550k": món đứng riêng bắt đầu bằng chữ dây. "Mặt dây 1tr6", "mặt kèm dây 2tr" thì vẫn là giá của mặt.
const DAU_DAY = /^[^\p{L}\d]*(?:(?:kèm|cộng|thêm|riêng|giá|và|với|phần|còn|có|bán|sale)\s+)*(?:dây|sợi)(?!\s+(?:chuyền|cổ|đeo))/u;
function wMoney(text) {
  const out = [], t = text.toLowerCase().normalize('NFC');
  // "3tr 30%", "3tr 8 li", "3tr 25/12": số đứng sau không phải phần lẻ của triệu. "bạc S925 900k", "bạc 925 900.000đ": 925 là tuổi bạc, không phải phần đầu của giá
  const re = /(\d+(?:[.,]\d{1,2})?)\s*(?:triệu|trieu|tr|củ)\s*(rưỡi|\d{1,3}(?!\d|[.,]\d|\s*(?:%|phần trăm|phan tram|li|ly|mm|cm|ct|mẫu|chiếc|cái|ngày|h\d|[-:/]\s*\d(?!\d*\s*%))))?(?![\p{L}])|(?<![\p{L}\d]|\d[.,])(\d{1,3}(?:(?<cach>[., ])\d{3})(?:\k<cach>\d{3})*)(?!\d|[.,]\d|\s*k(?![\p{L}\d]))\s*(?:đ|₫|vnđ|vnd|đồng)?|(?<!\d)(\d{2,5})\s*k(?![\p{L}\d])|(?<![\d.])([1-9]\d{5,7})(?!\d)/gu;
  let cuoi = 0; // hết con số tiền trước đó: món đang được nói tới nằm từ đây tới con số này
  for (const m of t.matchAll(re)) {
    const doan = t.slice(cuoi, m.index).split(/[+;\n]|,(?!\d)/).pop(); cuoi = m.index + m[0].length;
    let v = 0;
    if (m[1]) { v = Number(m[1].replace(',', '.')) * 1e6; if (m[2] === 'rưỡi') v += 5e5; else if (m[2]) v += Number(m[2]) * 10 ** (6 - m[2].length); }
    else if (m[3]) v = Number(m[3].replace(/\D/g, '')); else if (m[5]) v = Number(m[5]) * 1000; else v = Number(m[6]);
    v = Math.round(v); if (v < 20000 || v > 5e8) continue;
    const before = t.slice(Math.max(0, m.index - 22), m.index).split(/[,;.\n]|\d/).pop();
    out.push({ v, nhan: /đơn(?: hàng)? (?:từ|trên)|ship|phí|cọc|voucher/.test(before) ? 'bo' : /gốc|niêm yết|cũ|goc|niem yet/.test(before) ? 'goc' : DAU_DAY.test(doan) || out.some(x => x.nhan === 'gia' || x.nhan === 'ban') && /(?<!mặt )dây(?! chuyền)|sợi/.test(before) ? 'day'
      : /(?:giảm|giam|bớt|trừ|off|tiết kiệm)\s*(?:được|ngay|thêm|trực tiếp|tới|đến)?\s*$/.test(before) ? 'bot' : /bán|sale|giảm|còn|khuyến mãi|thu về|thu ve|\bkm\b/.test(before) ? 'ban' : 'gia', tu: m.index, den: cuoi, doan });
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
  // Cả tin chỉ có một số trần và phần trăm ("890 30%", "30% 3600"): số trần tính bằng nghìn đồng.
  const t = String(raw || '').replace(/https?:\/\/\S+/g, ' ').toLowerCase().normalize('NFC').replace(/^\s*(\d{3,5})(?=\s*[-–]?\s+\d{1,2}\s*%\s*$)/, '$1k').replace(/^(\s*\d{1,2}\s*%\s+)(\d{3,5})\s*$/, '$1$2k');
  const o = { huy: HUY_UU_DAI.test(t), ma: '', pct: 0, bot: 0, goc: 0, thu: 0, den: '', roi: false, yeu: false, an: AN_GIA.test(t), kem: null };
  // Dây bán kèm có giá riêng và mức giảm riêng: "+ dây bạc xi bạch kim 550k 30%".
  const cac = wMoney(t), day = cac.find(x => x.nhan === 'day'), pctDay = day && t.slice(day.den).match(/^\s*[-–(]?\s*(?:(?:đang\s+)?(?:giảm|sale|off)\s*)?(\d{1,2}(?:[.,]\d)?)\s*(?:%|phần trăm|phan tram)/);
  if (day) { const ten = day.doan.replace(/^[^\p{L}\d]*(?:(?:kèm|cộng|thêm|riêng|giá|và|với|phần|còn|có|bán|sale)\s+)*/u, '').replace(/(?:\s*(?:giá|còn|chỉ|bán|sale|giảm|là|:))+\s*$/u, '').trim(), p = pctDay ? Number(pctDay[1].replace(',', '.')) : 0; o.kem = { ten: /^(?:dây|sợi)/.test(ten) ? ten.slice(0, 40).trim() : 'dây kèm theo', thu: day.v, pct: p >= 1 && p <= 90 ? p : 0 }; }
  const oDay = pctDay && cac.length > 1 && (t.match(/\d\s*(?:%|phần trăm|phan tram)/g) || []).length > 1 ? [day.den, day.den + pctDay[0].length] : null; // phần trăm này là của dây, không phải của món chính
  const custom = t.match(/nhãn\s*[:“"]\s*([^”"\n,.;]{2,28})/u);
  if (!o.huy) {
    if (custom) o.ma = 'rieng:' + custom[1].trim();
    // Ngày đôi viết kiểu 1-1, 9.9, 12/12: chỉ nhận khi câu đang nói chuyện khuyến mãi, không nhầm ngày đầu năm hay cỡ đá.
    const dd = t.match(/(?<![\d./,-])(\d{1,2})\s*[-./]\s*\1(?![\d./,-]|\s*(?:li|ly|mm|cm|tr|k|%))/), sale = NHAN_UU_DAI.some(x => !['hot', 'trian', 'taon'].includes(x[0]) && x[2].test(t));
    if (!o.ma) { const n = NHAN_UU_DAI.find(x => x[2].test(t)); o.ma = n ? n[0] : ''; o.yeu = o.ma === 'sale' && !/(?<![\p{L}])(?:sales?|off)(?![\p{L}])|xả hàng/u.test(t); }
    if (dd && +dd[1] >= 1 && +dd[1] <= 12 && (o.ma === 'doi' || ['sale', 'uudai', 'sieu', 'flash'].includes(o.ma) && sale && !/tết dương|năm mới/.test(t))) o.ma = 'doi:' + (+dd[1]) + '.' + (+dd[1]);
    // Phần trăm được nhận khi câu có chữ khuyến mãi, HOẶC có giá đi cùng ("3tr 30%", "30% 3tr6"), HOẶC cả tin chỉ có mỗi phần trăm ("30%").
    const coGia = wMoney(t).length > 0, chiPct = !t.replace(/\d{1,2}(?:[.,]\d)?\s*(?:%|phần trăm|phan tram)/g, ' ').replace(/(?<![\p{L}])(?:còn|lên|xuống|thành|đổi|sửa|thôi|nhé|nha|đi|ạ|em|cho|là|mức)(?![\p{L}])|[-–+.,!:]/gu, ' ').trim();
    for (const m of t.matchAll(/(?<![\d.,])(\d{1,2}(?:[.,]\d)?)\s*(?:%|phần trăm|phan tram)/g)) {
      if (oDay && m.index >= oDay[0] && m.index < oDay[1]) continue;
      const v = Number(m[1].replace(',', '.')), truoc = t.slice(Math.max(0, m.index - 24), m.index), near = truoc + ' ' + t.slice(m.index + m[0].length, m.index + m[0].length + 14);
      if (/(?:bạc|silver|tinh khiết|nguyên chất|hàm lượng|độ bóng|độ tròn|cọc|trả trước|trả góp|phí|vat|thuế|hoa hồng|cotton)[^\d,;]*$/.test(truoc.slice(-14)) || v < 1 || v > 90) continue;
      if (o.ma || coGia || chiPct || /sale|giảm|giam|off|km|khuyến|ưu đãi|deal|chiết khấu|-\s*$/.test(near)) { o.pct = v; break; }
    }
    // Quên gõ dấu %: "3tr giảm 30", "sale 30 3tr6"
    const quen = !o.pct && coGia && t.match(/(?:giảm|giam|sales?|off|km)\s*(\d{1,2})(?!\d)(?=\s*(?:$|[,;]|giá|còn|thu)|\s+\d)(?!\s*[./-]\s*\d)/); if (quen && +quen[1] >= 5 && +quen[1] <= 90) o.pct = +quen[1];
    if (o.pct && !o.ma) { o.ma = 'sale'; o.yeu = true; }
  }
  const all = wMoney(t), pick = k => { const v = [...new Set(all.filter(x => x.nhan === k).map(x => x.v))]; if (v.length > 1) o.roi = true; return v[0] || 0; };
  let goc = pick('goc'), ban = pick('ban'), gia = pick('gia'), bot = pick('bot');
  // "giảm 3tr" đứng một mình với phần trăm là giá thu về, không phải số tiền được giảm
  if (bot && o.pct && !goc && !ban && !gia) { gia = bot; bot = 0; }
  if (!goc && gia && ban && gia !== ban) { goc = Math.max(gia, ban); ban = Math.min(gia, ban); gia = 0; }
  if (goc && gia && !ban) { ban = gia; gia = 0; }
  if (goc && ban) { o.goc = goc; o.thu = ban; if (ban >= goc) o.roi = true; }
  else o.thu = ban || gia || goc; // một giá duy nhất luôn là giá thu về
  o.chiGoc = !!goc && !ban && !gia; // chỉ nhắc giá gốc: ghép với giá bán đã gõ trước đó, chưa có thì hiểu là giá bán
  o.bot = bot; if (o.goc) { o.go = o.pct; o.pct = o.bot = 0; } // go: phần trăm gõ kèm hai giá, chỉ để đối chiếu
  const den = t.match(/(?:đến|tới|hết|den|het)\s*(?:hết\s*)?(?:ngày\s*)?(\d{1,2})\s*[./-]\s*(\d{1,2})(?![\d%])/);
  if (den && +den[1] >= 1 && +den[1] <= 31 && +den[2] >= 1 && +den[2] <= 12) o.den = String(+den[1]).padStart(2, '0') + '/' + String(+den[2]).padStart(2, '0');
  if ((o.goc || o.bot) && !o.ma && !o.huy) { o.ma = 'sale'; o.yeu = true; }
  return o.huy || o.ma || o.thu || o.roi || o.an || o.kem ? o : null;
}
// Đọc mọi ghi chú, dòng sau thắng dòng trước. sp = sản phẩm khớp trên web {price, regular} (có thể thiếu).
// Trả { ma, ten, icon, dip, thu, goc, giam, tiet_kiem, to, den, pct, bot, tuWeb, nhac[] }; giam = 0 nghĩa là không in phần trăm, to = con số in to (tien | pct).
function docUuDai(notes, sp = null) {
  const lines = (Array.isArray(notes) ? notes : String(notes || '').split('\n')).map(docDongGia).filter(Boolean).reverse(), nhac = [];
  const cut = lines.findIndex(x => x.huy), live = cut < 0 ? lines : lines.slice(0, cut); // "bỏ sale" xóa mọi ưu đãi gõ trước đó, giá vẫn giữ
  // Dòng chỉ có giá gốc đi với giá bán đang có thì thành giá gốc của giá đó ("giá gốc 4tr2" sau "3tr 30%").
  for (const x of lines) if (x.chiGoc) { const g = lines.find(y => y !== x && y.thu && !y.chiGoc); if (g && g.thu < x.thu) { x.goc = x.thu; x.thu = 0; x.pct = x.bot = 0; if (!x.ma) { x.ma = 'sale'; x.yeu = true; } } }
  const price = lines.find(x => x.thu || x.roi || x.an) || null, num = live.find(x => x.pct || x.bot || x.goc) || null, nhan = live.find(x => x.ma && !x.yeu) || live.find(x => x.ma) || null;
  const r = { ma: '', ten: '', icon: '', dip: '', thu: 0, goc: 0, giam: 0, tiet_kiem: 0, den: '', pct: 0, bot: 0, tuWeb: false, tu: false, an: false, to: '', luat: LUAT_GIA, nhac };
  if (nhan) { ganNhan(r, nhan); r.den = live.find(x => x.den)?.den || ''; }
  const coKem = lines.find(x => x.kem)?.kem;
  if (price?.an) { r.an = true; return r; }
  if (price?.roi || num?.roi) { nhac.push('Ghi chú có nhiều giá khác nhau nên chưa in giá. Gõ lại một dòng rõ ràng, ví dụ: 3tr 30%'); return r; }
  r.thu = price?.thu || 0;
  if (coKem) {
    const p = live.some(x => x.kem === coKem) ? coKem.pct : 0;
    // Cả ghi chú chỉ bán sợi dây, không có món nào khác: giá dây chính là giá của mẫu.
    if (!r.thu && !sp?.price && !/mặt|nhẫn|bông|hoa tai|khuyên|lắc|vòng|charm|chuỗi/.test((Array.isArray(notes) ? notes.join(' ') : String(notes || '')).toLowerCase().normalize('NFC'))) r.thu = coKem.thu;
    else r.kem = { ten: coKem.ten[0].toUpperCase() + coKem.ten.slice(1), thu: coKem.thu, pct: p, goc: p ? giaNiemYet(coKem.thu, p) : 0 };
  }
  if (!r.thu && sp?.price) { r.thu = Number(sp.price); r.tuWeb = true; r.tu = !!sp.range; if (sp.ghi) r.ghi = sp.ghi; if (Number(sp.regular) > r.thu) r.goc = Number(sp.regular); }
  if (num) {
    r.pct = num.pct; r.bot = num.bot;
    if (num.goc) r.goc = num.goc; else if (r.thu) r.goc = num.pct ? giaNiemYet(r.thu, num.pct) : r.thu + num.bot;
    else nhac.push('Có mức giảm nhưng chưa có giá nên chưa in con số nào. Gõ thêm giá thu về, ví dụ: 3tr');
  }
  if (r.goc > r.thu && r.thu) {
    r.tiet_kiem = r.goc - r.thu; r.giam = r.pct || mucGiam(r.goc, r.thu);
    // Gõ đủ ba số mà không khớp nhau: chỉ in tiền, không in phần trăm sai.
    if (num?.go && Math.abs((r.goc - r.thu) * 100 / r.goc - num.go) >= 1) { nhac.push(tien(r.goc) + ' còn ' + tien(r.thu) + ' là giảm ' + r.giam + '%, không phải ' + chuPct(num.go) + ', nên bài chỉ in số tiền tiết kiệm. Muốn in đúng ' + chuPct(num.go) + ' thì gõ: ' + tien(r.thu) + ' ' + chuPct(num.go)); r.giam = 0; r.lech = num.go; }
    r.to = inTo(r);
    if (r.giam > 50) nhac.push('Mức giảm ' + r.giam + '% vượt trần 50% của khuyến mãi thông thường. Kiểm lại trước khi đăng.');
  } else r.goc = 0;
  if (!r.tuWeb && sp?.price && r.thu && Number(sp.price) !== r.thu) nhac.push('Web đang bán mẫu này ' + tien(sp.price) + ', bài ghi ' + tien(r.thu) + '. Sửa giá trên web cho khớp vì khách sẽ bấm vào link.');
  return r;
}
function ganNhan(r, d) {
  const n = nhanUuDai(d.ma), them = d.ma.includes(':') ? d.ma.slice(d.ma.indexOf(':') + 1) : '';
  r.ma = d.ma; r.ten = d.ma.startsWith('rieng:') ? them.toUpperCase() : n ? n[1] + (them ? ' ' + them : '') : ''; r.icon = n?.[4] || '🎁'; r.dip = n?.[3] || '';
}
// Khóa ngắn cho tệp ảnh bìa: đổi ưu đãi là có bìa riêng, quay lại ưu đãi cũ thì dùng lại bìa cũ.
const khoaUuDai = u => u && u.ma ? [u.ma.replace(/:.*/, '') + (u.ma.includes(':') ? [...u.ma].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 46656, 7).toString(36) : ''), u.tiet_kiem > 0 ? Math.round(u.goc / 1000) + '-' + Math.round(u.thu / 1000) + (inTo(u) === 'tien' ? 't' : 'p') + (u.giam || '') : u.thu ? String(Math.round(u.thu / 1000)) : '', u.den.replace('/', '')].filter(Boolean).join('-') : '';
// Cách gõ của một nhãn, đọc lại ra đúng mã đó.
const chuNhan = ma => !ma ? '' : ma.startsWith('rieng:') ? 'nhãn “' + ma.slice(6) + '”' : ma.startsWith('doi:') ? 'ngày đôi ' + ma.slice(4).replace('.', '-') : ({ doi: 'ngày đôi', bf: 'black friday', flash: 'flash sale', sieu: 'siêu khuyến mãi', trianco: 'sale tri ân thầy cô', trian: 'tri ân khách hàng', taon: 'mùa tạ ơn', khai: 'khai trương', sn: 'sinh nhật Opalina', hot: 'hot', sale: 'sale', uudai: 'ưu đãi' })[ma] || '';
// Dòng ghi chú gọn, đọc lại ra đúng ưu đãi cũ. Dùng khi thay mô tả mà không nhắc lại giá.
function dongUuDai(u) {
  if (!u || u.tuWeb && !u.ma && !u.kem) return ''; if (u.an) return [chuNhan(u.ma), 'ẩn giá', u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
  const nhan = chuNhan(u.ma);
  const gia = u.tuWeb || !u.thu ? (u.pct ? 'giảm ' + chuPct(u.pct) : u.bot ? 'giảm ' + tien(u.bot) : '') : u.pct ? tien(u.thu) + ' giảm ' + chuPct(u.pct) : u.goc ? 'giá gốc ' + tien(u.goc) + ' còn ' + tien(u.thu) + (u.lech ? ' giảm ' + chuPct(u.lech) : '') : 'giá ' + tien(u.thu);
  return [nhan, gia, u.kem ? '+ ' + u.kem.ten.toLowerCase() + ' ' + tien(u.kem.thu) + (u.kem.pct ? ' ' + chuPct(u.kem.pct) : '') : '', u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
}
// Ghép dòng vừa gõ vào ưu đãi đang có: chỉ gõ "3tr" thì giữ phần trăm cũ, chỉ gõ "40%" thì giữ giá cũ, chỉ gõ "flash sale" thì giữ cả hai.
function gopUuDai(cu, dong, sp = null) {
  const moi = String(dong || '').split('\n').map(s => s.trim()).filter(Boolean), u = docUuDai([dongUuDai(cu), ...moi].filter(Boolean), sp), ra = dongUuDai(u) || moi.join(' ');
  return moi.some(l => docDongGia(l)?.huy) && !u.ma ? 'bỏ sale' + (ra && ra !== moi.join(' ') ? ', ' + ra : '') : ra; // giữ chữ "bỏ sale" để xóa cả ưu đãi nằm trong dòng mô tả cũ
}
// Ưu đãi lưu theo luật cũ (bản nháp trước 22/12/2026 15:00) được tính lại khi mở ra.
function capNhatUd(u) {
  if (!u || u.luat === LUAT_GIA) return u; const r = { ...u, luat: LUAT_GIA };
  if (r.thu && r.pct) { r.goc = giaNiemYet(r.thu, r.pct); r.giam = r.pct; } else if (r.goc > r.thu && r.thu) r.giam = mucGiam(r.goc, r.thu);
  r.tiet_kiem = r.goc > r.thu && r.thu ? r.goc - r.thu : 0; r.to = inTo(r); return r;
}
// Dòng chỉ nói về giá/ưu đãi (không kèm mô tả sản phẩm): đổi ưu đãi, không viết lại bài.
function chiUuDai(text) {
  let t = String(text || '').toLowerCase().normalize('NFC'); const d = docDongGia(t); if (!d) return false;
  if (d.kem && d.thu) t = t.replace(d.kem.ten, ' '); // "1tr6 30% + dây bạc xi bạch kim 550k": vẫn là dòng giá
  const left = NHAN_UU_DAI.reduce((s, x) => s.replace(new RegExp(x[2].source, x[2].flags.replace('g', '') + 'g'), ' '), t.replace(/nhãn\s*[:“"][^\n,.;]*/u, ' ').replace(/\d{1,2}(?:[.,]\d)?\s*(?:%|phần trăm|phan tram)/g, ' '))
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*(?:triệu|trieu|tr|củ)\s*(?:rưỡi|\d{1,3})?|\d{1,3}(?:[., ]\d{3})+\s*(?:đ|₫|vnđ|vnd|đồng)?|\d+\s*(?:k|%|phần trăm|phan tram|đ|đồng)?|(?<![\p{L}])(?:giá|gia|gốc|niêm yết|bán|còn|chỉ|thu về|thu|về|giảm|sales?|tới|đến|hết|ngày|từ|bớt|trừ|khuyến mãi|ưu đãi|tiết kiệm|được|cho|mẫu|này|bài|là|lên|thành|đổi|sửa|bỏ|không|ẩn|đừng|ghi|in|có|theo|tháng|hôm nay|nhé|nha|mã|sốc|sâu|đang|và|kèm|với|khách|hàng|đi|em|cái|ngay|trả|phần|dịp|lễ|noel|giáng sinh|tết|opalina|shop|mức|muốn|lấy|tiền|tính|xuống|thêm|ghi|anh|mình|ạ|ok|á|thôi|nữa|vậy|giúp)(?![\p{L}])|[-–.,;:/%!+“”"()]/gu, ' ');
  return left.replace(/\s+/g, '').length <= 3;
}
// Thay ưu đãi trong ghi chú: bỏ các dòng chỉ nói về giá/ưu đãi cũ rồi thêm dòng mới ở cuối (dòng cuối luôn thắng).
const thayUuDai = (notes, line) => [...String(notes || '').split('\n').map(s => s.trim()).filter(l => l && !chiUuDai(l)), ...String(line || '').split('\n').map(s => s.trim())].filter(Boolean).join('\n');
