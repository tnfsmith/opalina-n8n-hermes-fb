// ==== web-chuan.js: chuẩn bài sản phẩm opalina.vn (dùng chung cho node Web:… và skill). Dữ liệu: data/web-standard.json ====
// Khung, thứ tự mục và câu cố định do code dựng; Hermes chỉ góp vài câu riêng của mẫu và phải qua lọc.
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
// Dữ kiện chỉ lấy từ chữ của chủ shop. Ghi chú sau thắng ghi chú trước. Thiếu thì hỏi, không đoán.
function wFacts(notes, S) {
  const list = (Array.isArray(notes) ? notes : String(notes || '').split('\n')).map(s => String(s).replace(/https?:\/\/\S+/g, ' ').trim()).filter(Boolean).reverse(), all = [...list].reverse().join('\n');
  const last = f => { for (const n of list) { const v = f(n); if (v !== undefined && v !== null && v !== '') return v; } return null; };
  const f = { text: all, thieu: [], canh_bao: [] };
  const clean = n => n.replace(/\bnhan (?=tin|opalina|shop|cho|qua)/gi, ' ').replace(/(?:phối|đi|mix)\s+(?:cùng|với|kèm)[^,.;\n]*/gi, ' ');
  f.loai = last(n => Object.entries(S.loai).map(([k, v]) => [k, wFind(clean(n), v.tim)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0]);
  const stones = raw => { const n = raw.replace(/(xi|sắc|mạ|vàng|màu|xi mau|sac|ma|mau)\s+(hồng|hong)(?=\s|[,.;]|$)/giu, ' '); return [...Object.entries(S.da).map(([k, v]) => ({ k, at: wFind(n, v.tim) })), ...S.da_khac.map(([k, ten, tim]) => ({ k, ten, at: wFind(n, tim) }))].filter(x => x.at >= 0); };
  const found = last(n => { const x = stones(n); return x.length ? x : null; }) || [];
  const rank = x => ['CZ', 'DIA'].includes(x.k) ? 3 : x.k === 'XCU' ? 2 : x.k === 'BAC' ? 4 : 1;
  found.sort((a, b) => rank(a) - rank(b) || a.at - b.at);
  let main = found[0] || null;
  if (main?.k === 'PRL' && found.some(x => x.k === 'NNG')) main = found.find(x => x.k === 'NNG');
  if (main?.k === 'PRL' && wFind(all, 'biển|nước mặn|akoya|south sea|tahiti') < 0) { main = null; f.thieu.push('ngọc trai biển hay ngọc trai nước ngọt'); f.hoi_ngoc = true; }
  f.da = main?.k || null; f.da_ten = main ? main.ten || S.da[main.k].ten : '';
  f.phu = found.filter(x => x !== main && !['BAC', 'PRL', 'NNG'].includes(x.k) && !(x.k === 'DIA')).map(x => x.k === 'XCU' ? 'Xà Cừ' + (wFind(all, 'xà cừ (?:màu )?đen') >= 0 ? ' Đen' : wFind(all, 'xà cừ (?:màu )?trắng') >= 0 ? ' Trắng' : '') : x.ten || S.da[x.k].ten);
  if (f.da === 'XCU') f.da_ten += wFind(all, 'xà cừ (?:màu )?đen') >= 0 ? ' Đen' : wFind(all, 'xà cừ (?:màu )?trắng') >= 0 ? ' Trắng' : '';
  f.vien_cz = f.da !== 'CZ' && f.phu.includes('Đá CZ'); f.phu = f.phu.filter(x => x !== 'Đá CZ');
  const kb = S.da[f.da], known = kb?.loai;
  f.nguon = known === 'lab' || known === 'ngoctrai' || known === 'huuco' || known === 'khong' ? known : f.da ? last(n => wFind(n, 'nhân tạo|lab|tổng hợp|hydro|nuôi cấy') >= 0 ? 'lab' : wFind(n, 'thiên nhiên|tự nhiên') >= 0 ? 'tunhien' : null) : null;
  f.li = last(n => { const m = n.toLowerCase().match(/(\d{1,2}(?:[.,]\d)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]\d)?))?\s*(?:li|ly|mm)(?![\p{L}])/u); return m ? wNum(m[1]) + (m[2] ? '–' + wNum(m[2]) : '') : null; }) || '';
  f.kim_loai = last(n => /\b(?:9|10|14|18|24)\s*k\b(?!\w)/i.test(n) && wFind(n, 'vàng') >= 0 || wFind(n, 'vàng tây|vàng ta|vàng thật') >= 0 ? 'vang' : wFind(n, 'bạc|silver') >= 0 || /s?925/i.test(n) ? 'bac' : null);
  f.xi = last(n => wFind(n, 'sắc hồng|vàng hồng|rose gold|xi hồng|mạ hồng') >= 0 ? 'Sắc Hồng' : wFind(n, 'bạch kim|platin|platinum') >= 0 ? 'Xi Bạch Kim' : wFind(n, '(?:xi|mạ) vàng') >= 0 ? 'Xi Vàng' : null) || '';
  f.kieu = last(n => { const i = S.kieu.findIndex(k => k.loai === f.loai && wFind(n, k.tim) >= 0); return i < 0 ? null : i; });
  if (f.kieu !== null && S.kieu[f.kieu].sku === 'NK' && !['PRL', 'NNG'].includes(f.da)) f.kieu = null;
  // Giá đọc theo luật chung ở uu-dai.js: số gõ kèm mức giảm là giá thu về, giá gốc (regular_price) suy ngược ra để mức giảm đúng bằng số đã gõ.
  const u = docUuDai([...list].reverse()), nhieu = u.nhac.some(x => /nhiều giá/.test(x));
  // Combo: bài web bán từng món nên lấy giá của đúng món đó; sợi dây và giá combo vào các phân loại Dây, Combo.
  const mon = u.mon || [], soi = mon.find(m => m.loai === 'day') || u.kem, loaiMau = { nhan: 'nhan', 'bong-tai': 'tai', 'mat-day': 'mat', 'day-chuyen': 'co', 'lac-tay': 'tay' }[f.loai], chinh = mon.find(m => m.loai === loaiMau) || mon[0] || u;
  f.gia = chinh.goc > chinh.thu ? chinh.goc : chinh.thu; f.gia_ban = chinh.goc > chinh.thu ? chinh.thu : 0;
  if (nhieu) f.thieu.push('một giá bán rõ ràng (đang có nhiều con số khác nhau)'); else if (!f.gia) f.thieu.push('giá bán');
  else if (u.combo && !mon.length && f.loai === 'mat-day') f.thieu.push('giá riêng của mặt dây và của sợi dây (đang chỉ có giá combo), ví dụ: 1tr6 30% + dây 550k 30%');
  if (mon.filter(m => m.loai !== 'day').length > 1) f.canh_bao.push('ghi chú là combo ' + mon.map(m => m.ten.toLowerCase()).join(' + ') + '; bài web này chỉ đăng ' + chinh.ten.toLowerCase() + ' với giá riêng của món đó');
  if (u.giam > 50) f.canh_bao.push('mức giảm ' + u.giam + '% vượt trần 50% của khuyến mãi thông thường');
  const day = last(n => { const m = wMoney(chuanGia(n)).filter(x => x.nhan === 'day'); return m.length ? m[m.length - 1].v : null; });
  f.gia_day = soi?.goc > soi?.thu ? { goc: soi.goc, ban: soi.thu } : soi ? { goc: soi.thu, ban: 0 } : day ? { goc: day, ban: 0 } : { goc: S.day_le.goc, ban: S.day_le.ban };
  f.gia_combo = u.tong && mon.length === 2 && soi ? { goc: u.goc || u.thu, ban: u.goc > u.thu ? u.thu : 0 } : null; // giá chốt riêng cho combo
  f.sku = last(n => (n.match(/\bOPL-[A-Z0-9]+(?:-[A-Z0-9]+){1,4}\b/i) || [])[0])?.toUpperCase() || '';
  f.ton = last(n => { const m = n.toLowerCase().match(/(?:tồn(?: kho)?|số lượng|\bsl)\s*:?\s*(\d{1,4})(?!\s*(?:tr|k|[.,]?\d))/u) || n.toLowerCase().match(/còn\s+(\d{1,3})\s*(?:cái|chiếc|đôi|sợi|món)/u); return m ? Number(m[1]) : null; });
  f.dai = last(n => (n.match(/(\d{2}(?:\s*[-–]\s*\d{2})?)\s*cm\b/i) || [])[1]) || '';
  const sz = last(n => { const m = n.toLowerCase().match(/(?:size|ni)\s*(\d{1,2})(?:\s*(?:-|–|đến|tới)\s*(\d{1,2}))?((?:\s*,\s*\d{1,2})*)/u); if (!m) return null; const a = Number(m[1]), b = Number(m[2] || 0); return b > a ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a, ...(m[3].match(/\d+/g) || []).map(Number)]; });
  f.size = sz && sz.every(x => x >= 3 && x <= 30) ? sz : null;
  f.freesize = wFind(all, 'free ?size|freesize|chỉnh size|hở chỉnh') >= 0; f.chi_mat = wFind(all, 'chỉ bán mặt|không bán dây') >= 0;
  if (!f.loai) f.thieu.unshift('loại trang sức (nhẫn, bông tai, mặt dây, dây chuyền, lắc tay)');
  if (!f.kim_loai) f.thieu.push('chất liệu (ví dụ bạc S925 xi bạch kim)');
  if (!f.da && !f.hoi_ngoc) f.thieu.push('loại đá, hoặc ghi “không đá”');
  if (f.da && !f.nguon) f.thieu.push('đá ' + f.da_ten + ' là thiên nhiên hay nhân tạo');
  if (f.da && !f.li && !['khong', 'huuco', 'ngoctrai'].includes(f.nguon) && f.da !== 'CZ') f.thieu.push('kích thước đá (mấy li)');
  if (f.kim_loai === 'vang') f.khong_ho_tro = 'Chuẩn bài hiện chỉ có cho trang sức bạc S925. Mẫu vàng cần anh đăng tay hoặc bổ sung chuẩn trước.';
  return f;
}
// ---- Lọc câu Hermes ----
const W_BAN = /chữa|trị bệnh|khỏi bệnh|đảm bảo|cam kết 100|chắc chắn (?:giàu|phát)|rẻ nhất|số 1|tốt nhất|đẹp nhất|độc quyền|duy nhất|kim cương|khuyến mãi|giảm giá|freeship|bảo hành|hotline|zalo|không chỉ .* mà còn|nâng tầm/i;
function wClean(raw, f, S, { min = 8, max = 400, name = '' } = {}, warn = []) {
  let t = wPlain(String(raw ?? '')).replace(/\p{Extended_Pictographic}|[\u200d\ufe0f*_#`]/gu, '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  const drop = why => { warn.push('Bỏ câu Hermes viết' + (name ? ' ở ' + name : '') + ': ' + why + '.'); return ''; };
  if (t.length < min) return ''; if (t.length > max) return drop('quá dài');
  if (/https?:|www\.|\.vn\b/i.test(t)) return drop('có đường dẫn');
  const ok = new Set([...(f.text.match(/\d+/g) || []), '925']); const bad = (t.match(/\d+/g) || []).find(n => !ok.has(n)); if (bad) return drop('có số ' + bad + ' chủ shop không nêu');
  if (W_BAN.test(t)) return drop('có lời hứa hoặc so sánh không được dùng');
  const names = [...Object.entries(S.da).filter(([k]) => k !== 'BAC'), ...S.da_khac.map(([k, ten, tim]) => [k, { ten, tim }])];
  const alien = names.find(([k, v]) => k !== f.da && !(k === 'CZ' && f.vien_cz) && !(['PRL', 'NNG'].includes(k) && ['PRL', 'NNG'].includes(f.da)) && !f.phu.some(p => p.startsWith(v.ten)) && wFind(t, v.tim) >= 0);
  if (alien) return drop('nhắc tới ' + alien[1].ten + ' không có trong thông tin');
  return t;
}
// Ghép dữ kiện + câu Hermes (đã lọc) thành bài hoàn chỉnh theo khung web.
function wBuild(f, ai, S, catalog = [], warn = []) {
  const L = S.loai[f.loai], K = f.kieu === null ? null : S.kieu[f.kieu], C = K || L.chung; ai = ai && typeof ai === 'object' ? ai : {};
  const cl = (k, o) => wClean(ai[k], f, S, { name: k, ...o }, warn);
  let D = S.da[f.da];
  if (!D) { // đá chưa có sẵn lời: lấy từ Hermes, thiếu là chặn đăng
    const a = ai.da && typeof ai.da === 'object' ? ai.da : {}, c = (k, o) => wClean(a[k], f, S, { name: 'đá.' + k, ...o }, warn);
    let pt = c('phong_thuy', { min: 60, max: 500 }); if (pt && !/theo quan niệm/i.test(pt)) pt = 'Theo quan niệm phong thủy, ' + wLow(pt);
    D = { ten: f.da_ten, loai: f.nguon, mau: c('mau', { max: 60 }), tagline: c('tagline', { max: 120 }), y_nghia: c('y_nghia', { min: 60, max: 500 }), phong_thuy: pt, nang_luong: c('nang_luong', { min: 3, max: 40 }), menh: String(a.menh || '').split(/[^\p{L}]+/u).filter(x => ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'].includes(x)).join(' · '), menh_ly_do: wLow(c('menh_ly_do', { max: 160 })).replace(/\.$/, ''),
      ly_do: [f.nguon === 'tunhien' ? `Đá ${f.da_ten} thiên nhiên — mỗi viên mang vân sắc riêng của tự nhiên.` : `Đá ${f.da_ten} nhân tạo (lab-created), minh bạch về chất liệu.`, 'Kiểm định đá quý thực hiện theo yêu cầu riêng của Quý khách.'], danh_cho: (Array.isArray(a.danh_cho) ? a.danh_cho : []).map(x => wClean(x, f, S, { max: 110, name: 'đá.danh_cho' }, warn)).filter(Boolean).slice(0, 4), tags: f.nguon === 'tunhien' ? [39, 40, 83, 84] : [39, 83, 84], hashtags: ['#' + wTitle(wFold(f.da_ten)).replace(/\s/g, ''), ...(f.nguon === 'tunhien' ? ['#DaQuyThienNhien'] : [])] };
  }
  const lab = f.nguon === 'lab', gem = ['tunhien', 'lab'].includes(f.nguon), pearl = f.nguon === 'ngoctrai', msn = /^MS/.test(f.da), none = f.da === 'BAC';
  // Tên
  const kieu = K ? K.kieu : (() => { const bad = new RegExp('^(?:' + Object.values(S.loai).map(x => x.tim).join('|') + '|bạc|đá)', 'i'); let k = cl('kieu', { min: 2, max: 32 }).replace(/["“”.,:;]/g, '').trim(); if (k && (k.split(/\s+/).length > 5 || bad.test(k) || (f.da_ten && wFold(k).includes(wFold(f.da_ten))))) { warn.push('Bỏ tên kiểu Hermes đề xuất: “' + k + '”.'); k = ''; } return wTitle(k); })();
  const viaPhoto = !K && kieu && wFind(f.text, kieu.toLowerCase()) < 0;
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
  const spec = [['Chất liệu', `Bạc S925 cao cấp${f.xi ? ', ' + f.xi.toLowerCase() : ''}`], none ? null : [pearl ? 'Ngọc chủ' : f.da === 'XCU' ? 'Chất liệu đính' : 'Đá chủ', wCap(vien.replace(li.toLowerCase(), li ? `${li.toLowerCase()} (${f.li} mm),` : '').replace(/\s+/g, ' ').replace(/,$/, ''))], nguon ? [pearl ? 'Nguồn gốc' : gem ? 'Nguồn gốc đá' : 'Nguồn gốc', nguon] : null, phu ? ['Đính kèm', f.phu.join(', ')] : null, f.vien_cz ? ['Đá viền', 'Đá CZ (Cubic Zirconia)'] : null, giac ? ['Giác cắt', giac + (tam ? ' · dải đá tấm dọc thân' : '')] : null, f.dai ? ['Chiều dài', f.dai.replace(/\s/g, '') + ' cm'] : null, ['Kiểu dáng', wCap(dang)]].filter(Boolean);
  const reasons = [...D.ly_do.filter(x => giac || !/Round Cut/.test(x)), ...(Array.isArray(ai.ly_do) ? ai.ly_do : []).slice(0, 6).map(x => sent(wCap(wClean(x, f, S, { min: 15, max: 140, name: 'ly_do' }, warn)))).filter(Boolean).slice(0, 2), S.bac];
  if (f.nguon === 'lab' && S.da[f.da]?.loai === 'tunhien') reasons[0] = `Đá ${stone} nhân tạo (lab-created), minh bạch về chất liệu.`;
  const gia = f.gia_ban || f.gia, forWho = [...D.danh_cho, ...L.danh_cho, S.gia.find(([m]) => gia < m)[1]];
  // Phân loại
  const price = (g, b) => ({ regular_price: String(g), ...(b ? { sale_price: String(b) } : {}) }), v = [];
  if (f.loai === 'nhan' && !f.freesize) for (const s of f.size || Array.from({ length: S.size_nhan[1] - S.size_nhan[0] + 1 }, (_, i) => S.size_nhan[0] + i)) v.push({ ten: 'Size ' + s, sku: `${sku}-S${s}`, ...price(f.gia, f.gia_ban) });
  if (f.loai === 'mat-day' && !f.chi_mat) { const d = f.gia_day, g = f.gia_combo?.goc || f.gia + d.goc, b = f.gia_combo ? f.gia_combo.ban : f.gia_ban || d.ban ? (f.gia_ban || f.gia) + (d.ban || d.goc) : 0; v.push({ ten: 'Mặt dây', sku: sku + '-M', ...price(f.gia, f.gia_ban) }, { ten: 'Dây', sku: sku + '-D', ...price(d.goc, d.ban) }, { ten: 'Combo (Mặt + Dây 42cm)', sku: sku + '-C42', ...price(g, b) }, { ten: 'Combo (Mặt + Dây 45cm)', sku: sku + '-C', ...price(g, b) }); }
  // HTML theo đúng thứ tự mục của web
  const p = s => `<p>${s}</p>`, ul = a => '<ul>\n' + a.map(x => `<li>${x}</li>`).join('\n') + '\n</ul>', h3 = s => `<h3>${s}</h3>`, e = wEsc;
  const mon = `${K ? K.bo : L.bo + (kieu ? ' ' + kieu.toLowerCase() : '')} bạc S925${hong.toLowerCase()}${f.vien_cz ? ' viền đá CZ' : ''}${none ? '' : ' đính ' + J([phu && phu + ' và', stone, li.toLowerCase()])}`;
  const kiem = msn ? 'Bộ kiểm định GRA thẻ cứng kèm thư, cung cấp khi Quý khách có yêu cầu.' : pearl || gem && f.da !== 'CZ' ? `Kiểm định ${pearl ? 'ngọc trai' : 'đá quý'}: Opalina thực hiện theo yêu cầu riêng của Quý khách, vui lòng báo trước khi đặt hàng.` : '';
  const box = [...S.hop, ...(kiem ? [kiem] : [])], val = { da: pearl ? stone.replace('Ngọc Trai', 'Ngọc trai').replace('Biển', 'biển').replace('Nước Ngọt', 'nước ngọt') : none ? 'trang sức bạc' : stoneShort, nguon: wLow(nguon), menh: D.menh, menh_ly_do: D.menh_ly_do }; val.Da = wCap(val.da);
  const q = k => S.faq[k] && [wFill(S.faq[k][0], val), wFill(S.faq[k][1], val)];
  const faq = [q('bac'), none || f.da === 'XCU' ? null : q(msn ? 'nguon_moissanite' : pearl ? 'nguon_ngoctrai' : lab ? 'nguon_lab' : 'nguon_tunhien'), msn ? q('kd_moissanite') : pearl ? q('kd_ngoctrai') : f.nguon === 'tunhien' ? q('kd_tunhien') : null, q(gem && f.da !== 'CZ' ? 'menh_da' : 'menh'),
    f.loai === 'nhan' ? (f.freesize ? null : q('nhan')) : f.loai === 'bong-tai' ? q(K?.nu ? 'tai_nu' : 'tai') : f.loai === 'mat-day' ? (v.length ? q('matday') : null) : f.loai === 'day-chuyen' ? q('daychuyen') : q('lactay'), q('baohanh'), q('giaohang'), q('giongAnh')].filter(Boolean);
  // Dây chuyền, lắc tay ngọc trai nằm ở cả danh mục của loại lẫn Ngọc Trai, giống các mẫu đang bán; link trong bài trỏ về Ngọc Trai.
  const ngoc = pearl && ['day-chuyen', 'lac-tay'].includes(f.loai), dm = [...new Set([L.dm, ngoc && S.dm_ngoc_trai.id])].filter(Boolean);
  const cat = { ...(ngoc ? S.dm_ngoc_trai : { id: L.dm, slug: L.slug, link: L.link }), ids: dm, ten: dm.map(id => S.dm_ten[id]).join(', ') };
  const hash = [...S.hashtags[0], ...D.hashtags, ...L.hashtags, ...S.hashtags[1]].slice(0, 12);
  const html = [p(e(intro)), h3('Thông số sản phẩm'), ul(spec.map(([k, x]) => `<strong>${k}:</strong> ${e(x)}`)), h3('Ý nghĩa'), p(e(D.y_nghia)), '<div class="opl-fengshui">', h3('Phong thủy'), p(e(`${pt} ${D.phong_thuy} Sở hữu ${L.nay}, bạn mang theo bên mình không chỉ một tác phẩm tinh xảo mà còn là nguồn năng lượng ${D.nang_luong} đồng hành mỗi ngày.`)), '</div>',
    h3(`Vì sao nên chọn ${e(ten)}?`), ul(reasons.map(e)), h3('Sản phẩm này dành cho ai?'), p('Nếu Quý khách thuộc một trong những nhóm dưới đây, đây là thiết kế phù hợp:'), ul(forWho.map(e)), h3('Trọn bộ sản phẩm'),
    ...(f.loai === 'mat-day' && v.length ? [p('Tùy <strong>PHÂN LOẠI</strong> Quý khách chọn ở ô ngay phía trên nút Mua hàng:'), ul([`<strong>Mặt dây</strong> — ${e(mon)}. KHÔNG kèm sợi dây.`, '<strong>Dây</strong> — 01 Sợi dây chuyền bạc S925. KHÔNG kèm mặt.', '<strong>Combo (Mặt + Dây)</strong> — có đủ cả mặt và sợi dây, đeo được ngay.']), p('Phân loại nào cũng được tặng kèm:'), ul(box)] : [ul([e(mon) + '.', ...box])]),
    h3('Cam kết từ Opalina'), ul(S.cam_ket), h3('Hướng dẫn bảo quản' + (pearl ? ' ngọc trai' : '')), ul(pearl ? S.bao_quan_ngoc : S.bao_quan), h3('Câu hỏi thường gặp về ' + e(faqName)), ...faq.map(([a, b]) => `<h4>${a}</h4>\n${b}`),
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
  return { name, ten, slug, sku, loai: f.loai, danh_muc: cat, tags, attributes, variations: v, regular: f.gia, sale: f.gia_ban, stock: f.ton ?? S.ton_mac_dinh, ton_go: f.ton != null, short: p(e(short)), html, seo: { title: seoTitle, desc: seoDesc, keyword: J([ten, 'bạc S925']).toLowerCase() }, alt: `${ten} ${bac} Opalina`, upsell: by(same), cross: by(other), giong: same.filter(x => stone && wFold(x.name).includes(wFold(stone)) && (!li || wFold(x.name).includes(wFold(li)))).slice(0, 3).map(x => ({ id: x.id, name: wPlain(x.name), link: x.permalink })) };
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
