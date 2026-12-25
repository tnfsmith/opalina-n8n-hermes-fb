// ==== web-chuan.js: chuẩn bài sản phẩm opalina.vn (dùng chung cho node Web:… và skill). Dữ liệu: data/web-standard.json ====
// Khung, thứ tự mục và câu cố định do code dựng; AI chỉ góp vài câu riêng của mẫu và phải qua lọc.
const wFold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const wEsc = s => String(s || '').replace(/&(?!amp;|#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wPlain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&#0?38;|&amp;/g, '&').replace(/&#8211;|&ndash;/g, '–').replace(/&#?\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const wCap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const wLow = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const wVnd = n => Number(n || 0).toLocaleString('vi-VN') + 'đ';
const wTitle = s => String(s || '').trim().split(/\s+/).map(w => wCap(w.toLowerCase())).join(' ');
const wFill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const wNum = s => String(s).replace('.', ',');
// So chữ có dấu trước; chỉ khi chủ shop gõ không dấu mới so không dấu. Ranh giới từ tính cả chữ Việt.
function wFind(text, pattern) {
  const bare = !/[\u00c0-\u1ef9]/.test(text), t = bare ? wFold(text) : text.toLowerCase().normalize('NFC');
  const src = (bare ? wFold(pattern) : pattern).replace(/\\b/g, '').split('|').join('|');
  const m = new RegExp('(?<![\\p{L}\\d])(?:' + src + ')(?![\\p{L}])', 'u').exec(t);
  return m ? m.index : -1;
}
// Tên dáng chủ shop gõ: bỏ loại trang sức ở đầu, dừng trước tên đá, chất liệu, số li. "Mặt Dây Vỏ Sò Ngọc Trai 8 li" → "Vỏ Sò".
function wTenKieu(chu, S) {
  let t = chuanMon(chu).replace(/["“”<>{}]/g, ' ').replace(/\s+/g, ' ').trim();
  const dau = new RegExp('^(?:' + Object.values(S.loai).map(x => x.tim).join('|') + ')\\s*', 'iu'); t = t.replace(dau, '');
  const dung = [...Object.entries(S.da).filter(([k]) => k !== 'BAC').map(([, v]) => v.tim), ...S.da_khac.map(x => x[2]), 'đá', 'đính', 'bạc', 's925', '–', '-'].map(p => /^[–-]$/.test(p) ? t.indexOf(' ' + p) : wFind(t, p)).filter(i => i >= 0), so = t.search(/\d+\s*(?:li|ly|mm)/i);
  const cat = Math.min(...dung, so < 0 ? Infinity : so); if (cat < Infinity) t = t.slice(0, cat);
  t = t.replace(/[.,:;–-]+\s*$/, '').trim(); return t.length > 1 && t.length <= 32 && t.split(' ').length <= 5 ? wTitle(t) : '';
}
// Dữ kiện chỉ lấy từ chữ của chủ shop. Ghi chú sau thắng ghi chú trước. Thiếu thì hỏi, không đoán.
// bai: lời bài Facebook của mẫu này. Chỉ dùng để biết loại trang sức và chất liệu bạc khi ghi chú không nêu; giá, đá, số đo thì không lấy từ đó.
function wFacts(notes, S, bai = '') {
  const list = (Array.isArray(notes) ? notes : String(notes || '').split('\n')).map(s => chuanMon(String(s).replace(/https?:\/\/\S+/g, ' ')).trim()).filter(Boolean).reverse(), all = [...list].reverse().join('\n');
  const last = f => { for (const n of list) { const v = f(n); if (v !== undefined && v !== null && v !== '') return v; } return null; };
  const f = { text: all, thieu: [], canh_bao: [] };
  // "tên là …", "kiểu …" đứng đầu dòng: tên dáng chủ shop tự đặt. Dòng "tên là" không dùng để đoán loại hay đá (tên có thể nhắc tới món khác).
  const dongTen = n => (n.match(/^\s*tên(?:\s+(?:sản phẩm|kiểu|mẫu|mới))?\s*(?:là|:)\s*(.+)$/iu) || [])[1] || '', dongKieu = n => dongTen(n) || (n.match(/^\s*kiểu(?:\s+dáng)?\s*:?\s+([^,.;]+)/iu) || [])[1] || '';
  const clean = n => (dongTen(n) ? '' : n).replace(/\bnhan (?=tin|opalina|shop|cho|qua)/gi, ' ').replace(/(?:phối|đi|mix)\s+(?:cùng|với|kèm)[^,.;\n]*/gi, ' ');
  // Loại trang sức, chắc trước đoán sau: tên đúng trong ghi chú → cách gọi tắt trong ghi chú ("lắc", "vòng", "mặt hoa", "dây cổ") → bài Facebook đã viết cho chính mẫu này. Hỏi lại chỉ khi cả ba đều không có.
  const loaiO = (n, o) => Object.entries(S.loai).map(([k, v]) => [k, v[o] ? wFind(clean(n), v[o]) : -1]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0];
  f.loai = last(n => loaiO(n, 'tim'));
  if (!f.loai && (f.loai = last(n => loaiO(n, 'gan')))) f.canh_bao.push('ghi chú gọi tắt, đang hiểu mẫu này là ' + S.loai[f.loai].ten);
  if (!f.loai && (f.loai = wLoaiBai(bai, S, loaiO))) f.canh_bao.push('ghi chú không nêu loại trang sức, lấy theo bài Facebook: ' + S.loai[f.loai].ten);
  // "bỏ đá CZ", "không có xà cừ": gỡ loại đá đó ở dòng này và mọi dòng cũ hơn, không hiểu ngược thành có đá đó.
  const boDa = new Set(), BO = '(?:bỏ|không có|không còn|không kèm|không đính|gỡ|xóa|xoá)(?: hết| phần)?(?: viền)?(?: đá)? (?:';
  const stones = raw => { const goc = dongTen(raw) ? '' : raw; for (const [k, tim] of [...Object.entries(S.da).filter(([k]) => k !== 'BAC').map(([k, v]) => [k, v.tim]), ...S.da_khac.map(([k, , tim]) => [k, tim])]) if (wFind(goc, BO + tim.replace(/(^|\|)đá /g, '$1') + ')') >= 0) boDa.add(k);
    const n = goc.replace(/(xi|sắc|mạ|vàng|màu|xi mau|sac|ma|mau)\s+(hồng|hong)(?=\s|[,.;]|$)/giu, ' '); return [...Object.entries(S.da).map(([k, v]) => ({ k, at: wFind(n, v.tim) })), ...S.da_khac.map(([k, ten, tim]) => ({ k, ten, at: wFind(n, tim) }))].filter(x => x.at >= 0 && !boDa.has(x.k)); };
  const found = last(n => { const x = stones(n); return x.length ? x : null; }) || [];
  const rank = x => ['CZ', 'DIA'].includes(x.k) ? 3 : x.k === 'XCU' ? 2 : x.k === 'BAC' ? 4 : 1;
  found.sort((a, b) => rank(a) - rank(b) || a.at - b.at);
  let main = found[0] || null;
  if (main?.k === 'PRL' && found.some(x => x.k === 'NNG')) main = found.find(x => x.k === 'NNG');
  f.co_ngoc = found.some(x => ['PRL', 'NNG'].includes(x.k)); // có ngọc trai, dù là ngọc chính hay đính kèm: vào thêm danh mục Ngọc Trai
  if (main?.k === 'PRL' && wFind(all, 'biển|nước mặn|akoya|south sea|tahiti') < 0) { main = null; f.thieu.push('ngọc trai biển hay ngọc trai nước ngọt'); f.hoi_ngoc = true; }
  f.da = main?.k || null; f.da_ten = main ? main.ten || S.da[main.k].ten : '';
  f.phu = found.filter(x => x !== main && !['BAC', 'PRL', 'NNG'].includes(x.k) && !(x.k === 'DIA')).map(x => x.k === 'XCU' ? 'Xà Cừ' + (wFind(all, 'xà cừ (?:màu )?đen') >= 0 ? ' Đen' : wFind(all, 'xà cừ (?:màu )?trắng') >= 0 ? ' Trắng' : '') : x.ten || S.da[x.k].ten);
  if (f.da === 'XCU') f.da_ten += wFind(all, 'xà cừ (?:màu )?đen') >= 0 ? ' Đen' : wFind(all, 'xà cừ (?:màu )?trắng') >= 0 ? ' Trắng' : '';
  f.vien_cz = f.da !== 'CZ' && f.phu.includes('Đá CZ'); f.phu = f.phu.filter(x => x !== 'Đá CZ');
  const kb = S.da[f.da], known = kb?.loai;
  f.nguon = known === 'lab' || known === 'ngoctrai' || known === 'huuco' || known === 'khong' ? known : f.da ? last(n => wFind(n, 'nhân tạo|lab|tổng hợp|hydro|nuôi cấy') >= 0 ? 'lab' : wFind(n, 'thiên nhiên|tự nhiên') >= 0 ? 'tunhien' : null) : null;
  f.li = last(n => { const m = n.toLowerCase().match(/(\d{1,2}(?:[.,]\d)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]\d)?))?\s*(?:li|ly|mm)(?![\p{L}])/u); return m ? wNum(m[1]) + (m[2] ? '–' + wNum(m[2]) : '') : null; }) || '';
  f.kim_loai = last(n => /\b(?:9|10|14|18|24)\s*k\b(?!\w)/i.test(n) && wFind(n, 'vàng') >= 0 || wFind(n, 'vàng tây|vàng ta|vàng thật') >= 0 ? 'vang' : wFind(n, 'bạc|silver') >= 0 || /s?925/i.test(n) ? 'bac' : null);
  if (!f.kim_loai && wFind(chuanMon(bai), 'bạc') >= 0) { f.kim_loai = 'bac'; f.canh_bao.push('ghi chú không nêu chất liệu, lấy theo bài Facebook: bạc S925'); }
  f.xi = last(n => wFind(n, 'không xi|không mạ|không ghi xi|chưa xi') >= 0 ? '-' : wFind(n, 'sắc hồng|vàng hồng|rose gold|xi hồng|mạ hồng') >= 0 ? 'Sắc Hồng' : wFind(n, 'bạch kim|platin|platinum') >= 0 ? 'Xi Bạch Kim' : wFind(n, '(?:xi|mạ) vàng') >= 0 ? 'Xi Vàng' : null) || ''; if (f.xi === '-') f.xi = '';
  const khopKieu = n => S.kieu.findIndex(k => k.loai === f.loai && wFind(n, k.tim) >= 0), oKieu = list.findIndex(n => khopKieu(n) >= 0), oTay = list.findIndex(n => dongKieu(n));
  f.kieu = oKieu < 0 ? null : khopKieu(list[oKieu]); f.kieu_tay = '';
  // Kiểu ghi tay mới hơn kiểu bot tự nhận ra thì theo kiểu ghi tay.
  if (oTay >= 0 && (oKieu < 0 || oTay < oKieu)) { f.kieu_tay = wTenKieu(dongKieu(list[oTay]), S); if (f.kieu_tay) f.kieu = null; }
  if (f.kieu !== null && S.kieu[f.kieu].sku === 'NK' && !['PRL', 'NNG'].includes(f.da)) f.kieu = null;
  // Giá đọc theo luật chung ở uu-dai.js: số gõ kèm mức giảm là giá thu về, giá gốc (regular_price) suy ngược ra để mức giảm đúng bằng số đã gõ.
  const u = docUuDai([...list].reverse()), nhieu = u.nhac.some(x => /nhiều giá/.test(x));
  // Combo: bài web bán từng món nên lấy giá của đúng món đó; sợi dây và giá combo vào các phân loại Dây, Combo.
  const mon = u.mon || [], soi = mon.find(m => m.loai === 'day') || u.kem, loaiMau = { nhan: 'nhan', 'bong-tai': 'tai', 'mat-day': 'mat', 'day-chuyen': 'co', 'lac-tay': 'tay' }[f.loai], chinh = mon.find(m => m.loai === loaiMau) || mon[0] || u;
  f.gia = chinh.goc > chinh.thu ? chinh.goc : chinh.thu; f.gia_ban = chinh.goc > chinh.thu ? chinh.thu : 0;
  if (nhieu) f.thieu.push('một giá bán rõ ràng (đang có nhiều con số khác nhau)'); else if (!f.gia) f.thieu.push('giá bán');
  if (mon.filter(m => m.loai !== 'day').length > 1) f.canh_bao.push('ghi chú là combo ' + mon.map(m => m.ten.toLowerCase()).join(' + ') + '; bài web này chỉ đăng ' + chinh.ten.toLowerCase() + ' với giá riêng của món đó');
  if (u.giam > 50) f.canh_bao.push('mức giảm ' + u.giam + '% vượt trần 50% của khuyến mãi thông thường');
  const day = last(n => { const m = wMoney(chuanGia(n)).filter(x => x.nhan === 'day'); return m.length ? m[m.length - 1].v : null; });
  f.gia_day = soi?.goc > soi?.thu ? { goc: soi.goc, ban: soi.thu } : soi ? { goc: soi.thu, ban: 0 } : day ? { goc: day, ban: 0 } : { goc: S.day_le.goc, ban: S.day_le.ban };
  f.gia_combo = u.tong && mon.length === 2 && soi ? { goc: u.goc || u.thu, ban: u.goc > u.thu ? u.thu : 0 } : null; // giá chốt riêng cho combo
  f.sku = last(n => (n.match(/\bOPL-[A-Z0-9]+(?:-[A-Z0-9]+){1,4}\b/i) || [])[0])?.toUpperCase() || '';
  f.ton = last(n => { const m = n.toLowerCase().match(/(?:tồn(?: kho)?|số lượng|\bsl)\s*:?\s*(\d{1,4})(?!\s*(?:tr|k|[.,]?\d))/u) || n.toLowerCase().match(/còn\s+(\d{1,3})\s*(?:cái|chiếc|đôi|sợi|món)/u); return m ? Number(m[1]) : null; });
  // Chiều dài: "42 cm", "42, 45 cm" (hai cỡ), "40-45 cm" (một dây chỉnh được). Mặt dây thì đây là các cỡ dây của combo.
  f.dai = (last(n => (n.match(/(\d{2}(?:\s*(?:[-–,/]|và|hoặc)\s*\d{2})*)\s*cm(?![\p{L}])/iu) || [])[1]) || '').replace(/\s*(?:,|\/|và|hoặc)\s*/gi, ', ').replace(/\s*[-–]\s*/g, '-');
  f.dai_day = f.dai ? f.dai.split(', ') : ['42', '45'];
  // Size: dòng "size 10-12" đặt lại cả dãy; "thêm size 18", "bỏ size 8" chỉ thêm bớt trên dãy đang có.
  let sz = null; const day_size = () => Array.from({ length: S.size_nhan[1] - S.size_nhan[0] + 1 }, (_, i) => S.size_nhan[0] + i);
  for (const n of [...list].reverse()) for (const m of n.toLowerCase().matchAll(/(?:(thêm|có thêm|cộng thêm|bỏ|hết|không có|không còn|trừ)\s+)?(?<![\p{L}])(?:size|ni)\s*(\d{1,2})(?:\s*(?:-|–|đến|tới)\s*(\d{1,2}))?((?:\s*(?:,|và)\s*(?:size\s*)?\d{1,2}(?!\d))*)/gu)) {
    const x = Number(m[2]), y = Number(m[3] || 0), ds = [...(y > x ? Array.from({ length: y - x + 1 }, (_, i) => x + i) : [x]), ...(m[4].match(/\d+/g) || []).map(Number)];
    sz = !m[1] ? ds : /thêm/.test(m[1]) ? [...new Set([...(sz || day_size()), ...ds])].sort((p, q) => p - q) : (sz || day_size()).filter(v => !ds.includes(v));
  }
  f.size = sz && sz.length && sz.every(x => x >= 3 && x <= 30) ? sz : null;
  f.freesize = wFind(all, 'free ?size|freesize|chỉnh size|hở chỉnh') >= 0; f.chi_mat = last(n => wFind(n, 'chỉ bán mặt|không bán dây|không kèm dây|không bán kèm dây') >= 0 ? 'mat' : wFind(n, '(?:bán|có|kèm|thêm)(?: cả| thêm| kèm| luôn)*(?: sợi)? dây(?! chuyền)|cả mặt và dây|mặt và dây') >= 0 ? 'ca' : null) === 'mat';
  // Chỉ có giá combo của mặt và dây: web bán trọn bộ đúng giá đó, giống bài Facebook, không bắt anh tách giá (25/12/2026).
  f.tron_bo = !!(f.loai === 'mat-day' && !f.chi_mat && f.gia && u.combo && !mon.length);
  if (f.tron_bo) f.canh_bao.push('đang hiểu ' + wVnd(f.gia_ban || f.gia) + ' là giá trọn bộ mặt kèm dây nên web chỉ bán trọn bộ. Muốn bán riêng mặt, riêng dây thì gõ đủ hai giá, ví dụ: mặt dây 1tr6 30% + dây 550k 30%');
  if (!f.loai) f.thieu.unshift('loại trang sức (nhẫn, bông tai, mặt dây, dây chuyền, lắc tay)');
  if (!f.kim_loai) f.thieu.push('chất liệu (ví dụ bạc S925 xi bạch kim)');
  if (!f.da && !f.hoi_ngoc) f.thieu.push('loại đá, hoặc ghi “không đá”');
  if (f.da && !f.nguon) f.thieu.push('đá ' + f.da_ten + ' là thiên nhiên hay nhân tạo');
  if (f.da && !f.li && !['khong', 'huuco', 'ngoctrai'].includes(f.nguon) && f.da !== 'CZ') f.thieu.push('kích thước đá (mấy li)');
  if (f.kim_loai === 'vang') f.khong_ho_tro = 'Chuẩn bài hiện chỉ có cho trang sức bạc S925. Mẫu vàng cần anh đăng tay hoặc bổ sung chuẩn trước.';
  return f;
}
// Loại trang sức mà bài Facebook đang nói tới: món được nêu sớm nhất trong lời bài (bỏ câu phối đồ), không có thì xem hashtag (#MatDayChuyen).
function wLoaiBai(bai, S, loaiO) {
  const than = chuanMon(String(bai || '').replace(/https?:\/\/\S+/g, ' ')), dong = than.replace(/#\S+/g, ' ').split('\n').map(s => s.trim()).filter(Boolean);
  for (const n of dong) { const k = loaiO(n, 'tim'); if (k) return k; }
  const the = (than.match(/#[\p{L}\d_]+/gu) || []).map(h => wFold(h.replace(/(\p{Ll}|\d)(?=\p{Lu})/gu, '$1 ').replace(/[#_]/g, ' ')));
  for (const h of the) for (const [k, v] of Object.entries(S.loai)) if (new RegExp('(?:^|\\s)(?:' + wFold(v.tim) + ')(?:\\s|$)').test(h.trim())) return k;
  return null;
}
// ---- Lọc câu AI viết ----
const W_BAN = /chữa|trị bệnh|khỏi bệnh|đảm bảo|cam kết 100|chắc chắn (?:giàu|phát)|rẻ nhất|số 1|tốt nhất|đẹp nhất|độc quyền|duy nhất|kim cương|khuyến mãi|giảm giá|freeship|bảo hành|hotline|zalo|không chỉ .* mà còn|nâng tầm/i;
function wClean(raw, f, S, { min = 8, max = 400, name = '' } = {}, warn = []) {
  let t = wPlain(String(raw ?? '')).replace(/\p{Extended_Pictographic}|[\u200d\ufe0f*_#`]/gu, '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  const drop = why => { warn.push('Bỏ câu AI viết' + (name ? ' ở ' + name : '') + ': ' + why + '.'); return ''; };
  if (t.length < min) return ''; if (t.length > max) return drop('quá dài');
  if (/https?:|www\.|\.vn\b/i.test(t)) return drop('có đường dẫn');
  const ok = new Set([...(f.text.match(/\d+/g) || []), '925']); const bad = (t.match(/\d+/g) || []).find(n => !ok.has(n)); if (bad) return drop('có số ' + bad + ' chủ shop không nêu');
  if (W_BAN.test(t)) return drop('có lời hứa hoặc so sánh không được dùng');
  const names = [...Object.entries(S.da).filter(([k]) => k !== 'BAC'), ...S.da_khac.map(([k, ten, tim]) => [k, { ten, tim }])];
  const alien = names.find(([k, v]) => k !== f.da && !(k === 'CZ' && f.vien_cz) && !(['PRL', 'NNG'].includes(k) && ['PRL', 'NNG'].includes(f.da)) && !f.phu.some(p => p.startsWith(v.ten)) && wFind(t, v.tim) >= 0);
  if (alien) return drop('nhắc tới ' + alien[1].ten + ' không có trong thông tin');
  return t;
}
// Ghép dữ kiện + câu AI viết (đã lọc) thành bài hoàn chỉnh theo khung web.
function wBuild(f, ai, S, catalog = [], warn = []) {
  const L = S.loai[f.loai], K = f.kieu === null ? null : S.kieu[f.kieu], C = K || L.chung; ai = ai && typeof ai === 'object' ? ai : {};
  const cl = (k, o) => wClean(ai[k], f, S, { name: k, ...o }, warn);
  let D = S.da[f.da];
  if (!D) { // đá chưa có sẵn lời: lấy từ AI, thiếu là chặn đăng
    const a = ai.da && typeof ai.da === 'object' ? ai.da : {}, c = (k, o) => wClean(a[k], f, S, { name: 'đá.' + k, ...o }, warn);
    let pt = c('phong_thuy', { min: 60, max: 500 }); if (pt && !/theo quan niệm/i.test(pt)) pt = 'Theo quan niệm phong thủy, ' + wLow(pt);
    D = { ten: f.da_ten, loai: f.nguon, mau: c('mau', { max: 60 }), tagline: c('tagline', { max: 120 }), y_nghia: c('y_nghia', { min: 60, max: 500 }), phong_thuy: pt, nang_luong: c('nang_luong', { min: 3, max: 40 }), menh: String(a.menh || '').split(/[^\p{L}]+/u).filter(x => ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'].includes(x)).join(' · '), menh_ly_do: wLow(c('menh_ly_do', { max: 160 })).replace(/\.$/, ''),
      ly_do: [f.nguon === 'tunhien' ? `Đá ${f.da_ten} thiên nhiên — mỗi viên mang vân sắc riêng của tự nhiên.` : `Đá ${f.da_ten} nhân tạo (lab-created), minh bạch về chất liệu.`, 'Kiểm định đá quý thực hiện theo yêu cầu riêng của Quý khách.'], danh_cho: (Array.isArray(a.danh_cho) ? a.danh_cho : []).map(x => wClean(x, f, S, { max: 110, name: 'đá.danh_cho' }, warn)).filter(Boolean).slice(0, 4), tags: f.nguon === 'tunhien' ? [39, 40, 83, 84] : [39, 83, 84], hashtags: ['#' + wTitle(wFold(f.da_ten)).replace(/\s/g, ''), ...(f.nguon === 'tunhien' ? ['#DaQuyThienNhien'] : [])] };
  }
  const lab = f.nguon === 'lab', gem = ['tunhien', 'lab'].includes(f.nguon), pearl = f.nguon === 'ngoctrai', msn = /^MS/.test(f.da), none = f.da === 'BAC';
  // Tên
  const kieu = K ? K.kieu : f.kieu_tay ? f.kieu_tay : (() => { const bad = new RegExp('^(?:' + Object.values(S.loai).map(x => x.tim).join('|') + '|bạc|đá)', 'i'); let k = cl('kieu', { min: 2, max: 32 }).replace(/["“”.,:;]/g, '').trim(); if (k && (k.split(/\s+/).length > 5 || bad.test(k) || (f.da_ten && wFold(k).includes(wFold(f.da_ten))))) { warn.push('Bỏ tên kiểu AI đề xuất: “' + k + '”.'); k = ''; } return wTitle(k); })();
  const viaPhoto = !K && !f.kieu_tay && kieu && wFind(f.text, kieu.toLowerCase()) < 0;
  if (viaPhoto) warn.push('Tên kiểu “' + kieu + '” do AI nhìn ảnh đặt. Kiểm giúp trước khi đăng.');
  const phu = f.phu.join(' '), stone = none ? '' : D.ten === S.da[f.da]?.ten ? f.da_ten : D.ten, stoneShort = none ? '' : D.ngan || stone, hong = f.xi && f.xi !== 'Xi Bạch Kim' ? ' ' + f.xi : '';
  const stoneFull = [stone, f.nguon === 'tunhien' ? 'Thiên Nhiên' : lab && !msn && f.da !== 'CZ' ? 'Nhân Tạo' : ''].filter(Boolean).join(' '), li = f.li ? f.li + ' Li' : '';
  const J = a => a.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const dau = J([L.ten, kieu, phu, stoneFull, li, msn && f.loai === 'nhan' ? '(Kèm GRA)' : '']);
  const cz = f.vien_cz ? ' Viền Đá CZ' : '', name = `${dau} – Bạc S925${f.xi ? ' ' + f.xi : ''}${cz}`, faqName = `${dau} – Bạc S925${cz}`;
  const ten = J([K ? K.ngan_ten : L.ten, K ? '' : kieu, phu, stoneShort]) + hong;
  const slug = wFold(`${dau} bạc s925${hong}`).replace(/\(kem gra\)/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // SKU
  const used = new Set(catalog.map(p => String(p.sku || '').toUpperCase()).filter(Boolean)), code = { XCU: 'MOP', BAC: 'SIL', NNG: 'PFW', PRL: 'PRL' }[f.da] || f.da, pre = `OPL-${K ? K.sku : L.sku}-${code}`;
  let sku = f.sku; if (!sku) { const seq = pearl || !f.li; if (seq) { let n = 1; while (used.has(`${pre}-${n}`)) n++; sku = `${pre}-${n}`; } else { const b = `${pre}-${f.li.replace(/[^\d]+/g, '')}`; sku = b; for (let n = 2; used.has(sku); n++) sku = `${b}-V${n}`; } }
  // Cụm từ dùng lại
  const bac = 'bạc S925' + (f.xi ? ' ' + f.xi.toLowerCase() : ''), mau = wLow(cl('mau', { max: 60 })) || D.mau || '';
  const vien = none ? '' : pearl ? `${stone.toLowerCase()}${li ? ' ' + li.toLowerCase() : ''} ${mau}` : `${stone}${f.nguon === 'tunhien' ? ' thiên nhiên' : msn ? ' cao cấp' : lab && f.da !== 'CZ' ? ' nhân tạo' : ''}${li ? ' ' + li.toLowerCase() : ''} ${/^màu |^ánh /.test(mau) || !mau ? mau : 'màu ' + mau}`.trim();
  const danh = K ? K.danh : J([L.danh, kieu.toLowerCase()]), dinh = `${none ? '' : ' đính ' + J([phu && phu.toLowerCase() + ' và', vien])}`;
  const sent = s => s && !/[.!?…]$/.test(s) ? s + '.' : s, ngan = (K ? K.ngan : cl('ngan', { max: 170 }).replace(/\.$/, '') || C.ngan), mo = K ? K.mo : sent(wCap(cl('mo', { max: 220 }))) || C.mo;
  const dang = K ? K.dang : cl('dang', { max: 120 }).replace(/\.$/, '') || C.dang, pt = K ? K.pt : sent(wCap(cl('pt', { max: 260 }))) || C.pt;
  const tam = K?.codien && wFind(f.text, 'đá tấm') >= 0;
  const short = f.loai === 'nhan' ? `Nhẫn ${kieu ? kieu.toLowerCase() + ' ' : ''}${bac}${K?.codien ? ', ổ đá cổ điển ôm trọn viên chủ ' + vien + (tam ? ', dải đá tấm lấp lánh dọc thân' : '') : dinh}. ${sent(wCap(ngan))} ${D.tagline}` : `${K?.ngan_dau ? K.ngan_dau + (hong ? hong.toLowerCase() : '') : wCap(danh.replace(/^(?:đôi|chiếc) /, '')) + ' ' + bac}${K?.vien_chu && !none ? ', viên chủ ' + J([phu && phu.toLowerCase() + ' và', vien]) : dinh}${f.vien_cz ? ' giữa viền đá CZ lấp lánh' : ''}${ngan ? ' — ' + sent(ngan) : '.'} ${D.tagline}`;
  const intro = `${ten} là ${danh} ${K?.ngan_dau ? 'bạc S925' + hong.toLowerCase() : bac} được Opalina chế tác tinh xảo${none ? '' : ', tôn ' + (pearl ? 'viên ' : 'viên chủ ') + vien}. ${mo} ${ten} là món quà ý nghĩa dành tặng người thân yêu.`;
  const nguon = f.nguon === 'tunhien' ? 'Đá thiên nhiên' : lab ? 'Đá nhân tạo (Lab-created)' : pearl ? (f.da === 'NNG' ? 'Ngọc trai nuôi cấy nước ngọt' : 'Ngọc trai nuôi cấy nước mặn (biển)') : f.da === 'XCU' ? 'Xà cừ (vỏ trai)' : '';
  const giac = msn || (gem && wFind(f.text, 'round|giác tròn|cắt tròn') >= 0) || (K && gem && f.da !== 'CZ') ? 'Round Cut' : '';
  const spec = [['Chất liệu', `Bạc S925 cao cấp${f.xi ? ', ' + f.xi.toLowerCase() : ''}`], none ? null : [pearl ? 'Ngọc chủ' : f.da === 'XCU' ? 'Chất liệu đính' : 'Đá chủ', wCap(vien.replace(li.toLowerCase(), li ? `${li.toLowerCase()} (${f.li} mm),` : '').replace(/\s+/g, ' ').replace(/,$/, ''))], nguon ? [pearl ? 'Nguồn gốc' : gem ? 'Nguồn gốc đá' : 'Nguồn gốc', nguon] : null, phu ? ['Đính kèm', f.phu.join(', ')] : null, f.vien_cz ? ['Đá viền', 'Đá CZ (Cubic Zirconia)'] : null, giac ? ['Giác cắt', giac + (tam ? ' · dải đá tấm dọc thân' : '')] : null, f.dai && !(f.loai === 'mat-day' && f.chi_mat) ? [f.loai === 'mat-day' ? 'Chiều dài dây' : 'Chiều dài', f.dai + ' cm'] : null, ['Kiểu dáng', wCap(dang)]].filter(Boolean);
  const reasons = [...D.ly_do.filter(x => giac || !/Round Cut/.test(x)), ...(Array.isArray(ai.ly_do) ? ai.ly_do : []).slice(0, 6).map(x => sent(wCap(wClean(x, f, S, { min: 15, max: 140, name: 'ly_do' }, warn)))).filter(Boolean).slice(0, 2), S.bac];
  if (f.nguon === 'lab' && S.da[f.da]?.loai === 'tunhien') reasons[0] = `Đá ${stone} nhân tạo (lab-created), minh bạch về chất liệu.`;
  const gia = f.gia_ban || f.gia, forWho = [...D.danh_cho, ...L.danh_cho, S.gia.find(([m]) => gia < m)[1]];
  // Phân loại
  const price = (g, b) => ({ regular_price: String(g), ...(b ? { sale_price: String(b) } : {}) }), v = [];
  if (f.loai === 'nhan' && !f.freesize) for (const s of f.size || Array.from({ length: S.size_nhan[1] - S.size_nhan[0] + 1 }, (_, i) => S.size_nhan[0] + i)) v.push({ ten: 'Size ' + s, sku: `${sku}-S${s}`, ...price(f.gia, f.gia_ban) });
  if (f.loai === 'mat-day' && !f.chi_mat) { const d = f.gia_day, g = f.tron_bo ? f.gia : f.gia_combo?.goc || f.gia + d.goc, b = f.tron_bo ? f.gia_ban : f.gia_combo ? f.gia_combo.ban : f.gia_ban || d.ban ? (f.gia_ban || f.gia) + (d.ban || d.goc) : 0; if (!f.tron_bo) v.push({ ten: 'Mặt dây', sku: sku + '-M', ...price(f.gia, f.gia_ban) }, { ten: 'Dây', sku: sku + '-D', ...price(d.goc, d.ban) }); v.push(...f.dai_day.map(c => ({ ten: `Combo (Mặt + Dây ${c}cm)`, sku: sku + (c === '45' ? '-C' : '-C' + c.replace(/\D/g, '')), ...price(g, b) }))); }
  // HTML theo đúng thứ tự mục của web
  const p = s => `<p>${s}</p>`, ul = a => '<ul>\n' + a.map(x => `<li>${x}</li>`).join('\n') + '\n</ul>', h3 = s => `<h3>${s}</h3>`, e = wEsc;
  const mon = `${K ? K.bo : L.bo + (kieu ? ' ' + kieu.toLowerCase() : '')} bạc S925${hong.toLowerCase()}${f.vien_cz ? ' viền đá CZ' : ''}${none ? '' : ' đính ' + J([phu && phu + ' và', stone, li.toLowerCase()])}`;
  const kiem = msn ? 'Bộ kiểm định GRA thẻ cứng kèm thư, cung cấp khi Quý khách có yêu cầu.' : pearl || gem && f.da !== 'CZ' ? `Kiểm định ${pearl ? 'ngọc trai' : 'đá quý'}: Opalina thực hiện theo yêu cầu riêng của Quý khách, vui lòng báo trước khi đặt hàng.` : '';
  const box = [...S.hop, ...(kiem ? [kiem] : [])], val = { da: pearl ? stone.replace('Ngọc Trai', 'Ngọc trai').replace('Biển', 'biển').replace('Nước Ngọt', 'nước ngọt') : none ? 'trang sức bạc' : stoneShort, nguon: wLow(nguon), menh: D.menh, menh_ly_do: D.menh_ly_do }; val.Da = wCap(val.da);
  const q = k => S.faq[k] && [wFill(S.faq[k][0], val), wFill(S.faq[k][1], val)];
  const faq = [q('bac'), none || f.da === 'XCU' ? null : q(msn ? 'nguon_moissanite' : pearl ? 'nguon_ngoctrai' : lab ? 'nguon_lab' : 'nguon_tunhien'), msn ? q('kd_moissanite') : pearl ? q('kd_ngoctrai') : f.nguon === 'tunhien' ? q('kd_tunhien') : null, q(gem && f.da !== 'CZ' ? 'menh_da' : 'menh'),
    f.loai === 'nhan' ? (f.freesize ? null : q('nhan')) : f.loai === 'bong-tai' ? q(K?.nu ? 'tai_nu' : 'tai') : f.loai === 'mat-day' ? (f.tron_bo ? q('matdaybo') : v.length ? q('matday') : null) : f.loai === 'day-chuyen' ? q('daychuyen') : q('lactay'), q(f.loai === 'bong-tai' ? 'baohanh_tai' : 'baohanh'), q('giaohang'), q('giongAnh')].filter(Boolean);
  // Danh mục: loại trang sức (nhẫn, bông tai, dây và mặt dây, lắc tay), có ngọc trai thì thêm Ngọc Trai, món nào cũng vậy (anh Thái, 25/12/2026). Ngọc trai là ngọc chính thì link trong bài trỏ về Ngọc Trai.
  const ngoc = pearl, dm = [...new Set([L.dm, (ngoc || f.co_ngoc) && S.dm_ngoc_trai.id])].filter(Boolean);
  const cat = { ...(ngoc ? S.dm_ngoc_trai : { id: L.dm, slug: L.slug, link: L.link }), ids: dm, ten: dm.map(id => S.dm_ten[id]).join(', ') };
  const hash = [...S.hashtags[0], ...D.hashtags, ...L.hashtags, ...S.hashtags[1]].slice(0, 12);
  const html = [p(e(intro)), h3('Thông số sản phẩm'), ul(spec.map(([k, x]) => `<strong>${k}:</strong> ${e(x)}`)), h3('Ý nghĩa'), p(e(D.y_nghia)), '<div class="opl-fengshui">', h3('Phong thủy'), p(e(`${pt} ${D.phong_thuy} Sở hữu ${L.nay}, bạn mang theo bên mình không chỉ một tác phẩm tinh xảo mà còn là nguồn năng lượng ${D.nang_luong} đồng hành mỗi ngày.`)), '</div>',
    h3(`Vì sao nên chọn ${e(ten)}?`), ul(reasons.map(e)), h3('Sản phẩm này dành cho ai?'), p('Nếu Quý khách thuộc một trong những nhóm dưới đây, đây là thiết kế phù hợp:'), ul(forWho.map(e)), h3('Trọn bộ sản phẩm'),
    ...(f.tron_bo ? [p('Giá đã gồm cả mặt dây và sợi dây, đeo được ngay. Quý khách chọn chiều dài dây ở ô <strong>PHÂN LOẠI</strong> ngay phía trên nút Mua hàng:'), ul([e(mon) + '.', '01 Sợi dây chuyền bạc S925.', ...box])] : f.loai === 'mat-day' && v.length ? [p('Tùy <strong>PHÂN LOẠI</strong> Quý khách chọn ở ô ngay phía trên nút Mua hàng:'), ul([`<strong>Mặt dây</strong> — ${e(mon)}. KHÔNG kèm sợi dây.`, '<strong>Dây</strong> — 01 Sợi dây chuyền bạc S925. KHÔNG kèm mặt.', '<strong>Combo (Mặt + Dây)</strong> — có đủ cả mặt và sợi dây, đeo được ngay.']), p('Phân loại nào cũng được tặng kèm:'), ul(box)] : [ul([e(mon) + '.', ...box])]),
    h3('Cam kết từ Opalina'), ul(f.loai === 'bong-tai' ? S.cam_ket_tai : S.cam_ket), h3('Hướng dẫn bảo quản' + (pearl ? ' ngọc trai' : '')), ul(pearl ? S.bao_quan_ngoc : S.bao_quan), h3('Câu hỏi thường gặp về ' + e(faqName)), ...faq.map(([a, b]) => `<h4>${a}</h4>\n${b}`),
    p(`Khám phá thêm bộ sưu tập <a href="/${cat.slug}/">${cat.link}</a>${/Opalina/.test(cat.link) ? '' : ' của Opalina'} để chọn cho mình món trang sức ưng ý nhất.`), `<p><em>${hash.join(' ')}</em></p>`].join('\n');
  // SEO
  const fit = (list, max) => list.find(x => x.length <= max) || list[list.length - 1].slice(0, max).replace(/\s+\S*$/, '');
  const seoTitle = fit([J([ten, li, 'Bạc S925 | Opalina']), J([ten, 'Bạc S925 | Opalina']), ten + ' | Opalina'], 60);
  const bv = 'Bảo hành 12 tháng, freeship toàn quốc', bd = none ? '' : `, đính ${vien}`, kd = pearl || f.nguon === 'tunhien' ? ', kiểm định theo yêu cầu' : msn ? ', kiểm định GRA theo yêu cầu' : '';
  const seoDesc = fit([`${ten} ${bac}${bd}. ${bv}${kd}. Mua tại Opalina.`, `${ten} ${bac}${bd}. ${bv}. Mua tại Opalina.`, `${ten} bạc S925${bd}. ${bv}.`, `${ten} bạc S925. ${bv}. Mua tại Opalina.`], 160);
  const A = S.thuoc_tinh, attributes = [[A.chat_lieu, 'Bạc S925' + (f.xi ? ' ' + f.xi.toLowerCase() : '')], none ? 0 : [A.da_chu, stone], f.li ? [A.kich_thuoc, f.li + ' li'] : 0, nguon ? [A.nguon_goc, nguon] : 0, giac ? [A.giac_cat, giac] : 0].filter(Boolean).map(([id, o], position) => ({ id, position, visible: true, variation: false, options: [o] }));
  if (v.length) attributes.push({ name: 'Phân loại', position: attributes.length, visible: true, variation: true, options: v.map(x => x.ten) });
  const seen = new Set(catalog.flatMap(x => (x.tags || []).map(t => t.id))), tags = [...new Set([...D.tags, ...L.tags])].filter(id => !seen.size || seen.has(id));
  const same = catalog.filter(x => wFind(wPlain(x.name), L.tim) === 0), other = catalog.filter(x => !same.includes(x) && x.sku), near = x => stone && wFold(x.name).includes(wFold(stone)) ? 0 : 1, by = a => [...a].sort((x, y) => near(x) - near(y)).slice(0, 3).map(x => x.id);
  // Những gì bot đang hiểu, để ô Bổ sung thông tin hiện giá trị hiện tại và để so khi soạn lại.
  const hieu = { loai: L.ten, da: none ? 'Không đá' : [stone, phu, f.vien_cz ? 'viền đá CZ' : ''].filter(Boolean).join(', '), nguon: { tunhien: 'Thiên nhiên', lab: 'Nhân tạo', ngoctrai: 'Nuôi cấy', huuco: 'Tự nhiên' }[f.nguon] || '', li: f.li, xi: 'Bạc S925' + (f.xi ? ' ' + f.xi.toLowerCase() : ', không ghi xi'), gia: f.gia_ban || f.gia, pct: f.gia_ban ? Math.floor((f.gia - f.gia_ban) * 100 / f.gia + 1e-9) : 0, day: v.some(x => x.ten === 'Dây') ? f.gia_day.ban || f.gia_day.goc : 0, kieu, size: f.loai === 'nhan' ? f.freesize ? 'free size' : v.map(x => x.ten.replace('Size ', '')).join(', ') : '', dai: f.dai || (f.loai === 'mat-day' && v.length ? f.dai_day.join(', ') : ''), ton: f.ton ?? S.ton_mac_dinh, sku, ban: f.loai === 'mat-day' ? f.tron_bo ? 'trọn bộ mặt và dây' : v.length ? 'mặt, dây và combo' : 'chỉ mặt dây' : '' };
  return { name, ten, slug, sku, hieu, loai: f.loai, danh_muc: cat, tags, attributes, variations: v, regular: f.gia, sale: f.gia_ban, stock: f.ton ?? S.ton_mac_dinh, ton_go: f.ton != null, short: p(e(short)), html, seo: { title: seoTitle, desc: seoDesc, keyword: J([ten, 'bạc S925']).toLowerCase() }, alt: `${ten} ${bac} Opalina`, upsell: by(same), cross: by(other), giong: same.filter(x => stone && wFold(x.name).includes(wFold(stone)) && (!li || wFold(x.name).includes(wFold(li)))).slice(0, 3).map(x => ({ id: x.id, name: wPlain(x.name), link: x.permalink })) };
}
// So bài trước và sau khi soạn lại: trả các câu "mục: cũ → mới" để báo lại đúng những gì đã đổi.
function wKhac(cu, moi) {
  if (!cu?.name || !moi?.name) return [];
  const A = cu.hieu || {}, B = moi.hieu || {}, coA = Object.keys(A).length > 0, ra = [], them = (ten, a, b) => { if (String(a ?? '') !== String(b ?? '')) ra.push(ten + ': ' + (a || 'chưa có') + ' → ' + (b || 'bỏ')); };
  them('Tên', cu.name, moi.name); them('SKU', cu.sku, moi.sku);
  const gia = P => P.sale ? wVnd(P.sale) + ' (gốc ' + wVnd(P.regular) + ')' : wVnd(P.regular); them('Giá', gia(cu), gia(moi));
  const pl = P => (P.variations || []).map(v => v.ten.replace(/^Size /, '') + (/^Size/.test(v.ten) ? '' : ' ' + wVnd(v.sale_price || v.regular_price))).join(', '); them('Phân loại', pl(cu), pl(moi));
  them('Tồn kho', cu.stock, moi.stock); if (coA) for (const [k, t] of [['da', 'Đá'], ['nguon', 'Nguồn gốc'], ['li', 'Cỡ đá'], ['xi', 'Chất liệu'], ['dai', 'Chiều dài']]) them(t, A[k], B[k]);
  return ra;
}
// ---- Kiểm bài: lỗi chặn đăng (loi) và điều cần nhìn lại (nhac) ----
function wCheck(P, f, S, catalog = [], photos = 1) {
  const loi = [], nhac = [...(f.canh_bao || [])], text = wPlain(P.html), heads = [...P.html.matchAll(/<h3>(.*?)<\/h3>/g)].map(m => wPlain(m[1]));
  let at = -1; for (const k of S.khung) { const i = heads.findIndex((h, n) => n > at && h.startsWith(k)); if (i < 0) { loi.push('thiếu hoặc sai thứ tự mục “' + k + '”'); break; } at = i; }
  for (const [k, v] of [['Ý nghĩa', /<h3>Ý nghĩa<\/h3>\n<p>(.*?)<\/p>/], ['Phong thủy', /<h3>Phong thủy<\/h3>\n<p>(.*?)<\/p>/]]) if ((P.html.match(v)?.[1] || '').length < 60) loi.push('mục ' + k + ' còn trống');
  if (!/Theo quan niệm|theo quan niệm|Là “viên đá/.test(text)) loi.push('phong thủy thiếu câu “theo quan niệm phong thủy”');
  if (/hợp với người mệnh <strong>\s*<\/strong>/.test(P.html)) loi.push('chưa có mệnh hợp với đá');
  if (/undefined|\bnull\b|NaN|\{\w+\}/.test(P.html + P.short + P.name + P.seo.title + P.seo.desc)) loi.push('bài còn chỗ trống chưa điền');
  if (P.seo.title.length > 60) loi.push('tiêu đề SEO dài ' + P.seo.title.length + ' ký tự'); if (!/Opalina/.test(P.seo.title)) loi.push('tiêu đề SEO thiếu Opalina');
  if (P.seo.desc.length > 160) loi.push('mô tả SEO dài ' + P.seo.desc.length + ' ký tự'); else if (P.seo.desc.length < 110) nhac.push('mô tả SEO hơi ngắn (' + P.seo.desc.length + ' ký tự)');
  if (!wFold(text.slice(0, 200)).includes(wFold(P.ten))) loi.push('đoạn mở thiếu từ khóa chính'); if (!/<a href="\/[a-z-]+\/">/.test(P.html)) loi.push('thiếu liên kết nội bộ');
  if (P.name.length > 110) nhac.push('tên sản phẩm dài ' + P.name.length + ' ký tự');
  if (!(P.regular > 0)) loi.push('chưa có giá'); if (!photos) loi.push('chưa có ảnh'); else if (photos < 2) nhac.push('chỉ có 1 ảnh, nên có 3–5 ảnh');
  if (!P.danh_muc.id) loi.push('web chưa có danh mục ' + S.loai[f.loai].ten + ', cần tạo trong WordPress trước');
  if (f.da === 'BAC' && f.kieu === null && wFold(P.ten) === wFold(S.loai[f.loai].ten)) loi.push('chưa có tên kiểu, ghi thêm dáng (ví dụ tròn trơn, xoắn, chữ V)');
  if (!/^OPL-[A-Z0-9]+-[A-Z0-9]+(-[A-Z0-9]+)*$/.test(P.sku)) loi.push('SKU sai mẫu');
  const dup = catalog.find(x => String(x.sku || '').toUpperCase() === P.sku || x.slug === P.slug || wFold(wPlain(x.name)) === wFold(P.name)); if (dup) loi.push('mẫu đã có trên web: ' + (dup.permalink || wPlain(dup.name)));
  else if (P.giong.length) nhac.push('gần giống mẫu đang bán: ' + P.giong.map(x => x.name).join('; '));
  if (f.da === 'MSW' && wFind(f.text, 'trắng') < 0) nhac.push('không thấy ghi màu, đang hiểu là Moissanite Trắng');
  return { loi, nhac };
}
