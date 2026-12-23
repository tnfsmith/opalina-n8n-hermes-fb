// ==== xoay.js: lịch đăng lại, xoay vòng các bài đã đăng (dùng chung cho bot, bộ hẹn giờ và cổng quản lý của web). Cần uu-dai.js, bai.js, gio.js, the-su-kien.js; phần xét dịp cần OCC ====
// Một lịch = một dòng bảng content_xoay: gio ["08:00","18:00"], bai = mã các bài đã đăng theo thứ tự, keo = 'dip' | 'n:<số ngày>' | 'ngay:<yyyy-mm-dd>', tiep = mã bài của lượt tới,
// luot_cuoi = lượt gần nhất đã nhận (ms). trang_thai: nhap · chay · dung (tạm dừng) · xong · huy. Bảng chỉ giữ mã bài, không giữ khóa file R2.
// de_xuat = {bo: bài anh đã bỏ ra hoặc không muốn thêm, bao: bài đã hỏi trên Telegram}, để không gợi ý lại cùng một bài.
// Mỗi lượt sinh một dòng content_posts riêng, mã "D<yymmddHHMM>x<đuôi mã lịch>0": cùng lịch, cùng lượt thì cùng mã, nên chạy lại bao nhiêu lần cũng chỉ một bài.
const XV = { truoc: 10 * 60e3, lo: 90 * 60e3, tre: 2 * 3600e3, ganNhat: 4 * 3600e3, maxBai: 40, maxGio: 6, maxNgay: 60, VN: 7 * 3600e3, NGAY: 86400e3 };
const laDangLai = id => /^D\d{10}x/.test(String(id || ''));
const xvNgay = ms => { const d = new Date(ms + XV.VN), p = v => String(v).padStart(2, '0'); return { d: p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1), ma: String(d.getUTCFullYear()).slice(2) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + p(d.getUTCHours()) + p(d.getUTCMinutes()), dau: Math.floor((ms + XV.VN) / XV.NGAY) * XV.NGAY - XV.VN }; };
const maDangLai = (ma, luot) => 'D' + xvNgay(luot).ma + 'x' + String(ma).slice(-6) + '0'; // số 0 cuối: đuôi W, V có nghĩa khác (bài web, bài clip)

// Bài gốc đã đăng của một chat, kèm các lần đã đăng lại. posts: mọi dòng content_posts của chat.
function dsDaDang(posts) {
  const m = new Map(), theoBo = new Map(); // mau: cùng mẫu gốc, hoặc cùng đúng một bộ ảnh, clip, thì là một bài đăng nhiều lần
  for (const row of posts) if (row.draft_id && row.status === 'posted' && !laDangLai(row.draft_id) && !/W$/i.test(row.draft_id)) {
    const M = docMeta(row), dang = Number(row.updated_ms) || 0, media = rdJson(row.media_json, []), sp = rdJson(row.product_json, []);
    const clip = media.some(x => x.kind === 'video'), bo = media.filter(x => x.kind === (clip ? 'video' : 'photo') && x.key).map(x => x.key).sort().join('|'), nhom = (M.goc || row.draft_id) + (clip ? 'V' : ''), mau = bo && theoBo.get(bo) || nhom; if (bo) theoBo.set(bo, mau);
    m.set(row.draft_id, { id: row.draft_id, row, M, an: !!M.an, dang, cuoi: dang, lan: 0, dip: dipCuaBai(row), the: theBai(row), mau, clip, ten: sp[0]?.name || String(row.notes || '').split('\n').map(s => s.trim()).find(l => l && !/^https?:/.test(l))?.slice(0, 80) || 'Mẫu chưa đặt tên' });
  }
  for (const r of posts) if (laDangLai(r.draft_id) && ['posted', 'posting'].includes(r.status)) { const p = m.get(rdJson(r.meta_json, {}).tu); if (p) { p.lan++; p.cuoi = Math.max(p.cuoi, Number(r.updated_ms) || 0); } }
  return m;
}
// Hạn ưu đãi ghi "dd/mm" không có năm: lấy lần gần nhất tính từ lúc đăng.
function hanUuDai(p) {
  const [d, m] = String(p.M.ud?.den || '').split('/').map(Number); if (!d || !m) return 0;
  const y = new Date(p.dang + XV.VN).getUTCFullYear(), han = n => Date.UTC(n, m - 1, d + 1) - XV.VN - 1; return han(y) < p.dang - 60 * XV.NGAY ? han(y + 1) : han(y);
}
// Bài còn đăng lại được vào lúc t không. '' là được, có chữ là lý do bỏ qua.
function xetBai(p, t) {
  if (!p || p.an) return 'không còn trong kho mẫu';
  const han = hanUuDai(p); if (han && han < t) return 'ưu đãi hết hạn ' + p.M.ud.den;
  if (p.dip && (!dipLuc(p.dip, t) || p.dip === 'double' && theCuaDip(dipLuc('double', t)) !== theTheoDip('double', p.dang))) return (t < p.dang ? 'chưa tới' : 'đã hết') + ' dịp ' + tenDipXv(p.dip);
  if (docMeta({ ...p.row, status: 'review' }).doi) return 'soạn theo cách tính giá cũ, bấm ♻️ Dùng lại để làm bản mới';
  return '';
}

// ---- Dòng bảng ↔ lịch ----
const docDx = v => { const d = rdJson(v, {}) || {}, ds = a => Array.isArray(a) ? a.map(String) : []; return { bo: ds(d.bo), bao: ds(d.bao) }; };
function docLich(r) {
  const gio = rdJson(r.gio, null), bai = rdJson(r.bai, null), log = rdJson(r.nhat_ky, []);
  return { ma: String(r.ma || ''), chat: String(r.chat_id || ''), ten: String(r.ten || ''), tt: String(r.trang_thai || ''), gio: Array.isArray(gio) ? gio : [], theme: String(r.theme || ''), keo: String(r.keo || ''), bai: Array.isArray(bai) ? bai.map(String) : [], tiep: String(r.tiep || ''), tu: Number(r.tu_ms) || 0, den: Number(r.den_ms) || 0,
    luot: Number(r.luot_cuoi) || 0, log: Array.isArray(log) ? log : [], nguoi: String(r.nguoi || ''), cho: Number(r.cho_ms) || 0, tao: Number(r.created_ms) || 0, rev: Number(r.updated_ms) || 0, dx: docDx(r.de_xuat), hong: !Array.isArray(gio) || !Array.isArray(bai) };
}
const dongLich = (x, moc) => ({ ma: x.ma, chat_id: x.chat, ten: x.ten, trang_thai: x.tt, gio: JSON.stringify(x.gio), theme: x.theme, keo: x.keo, bai: JSON.stringify(x.bai), tiep: x.tiep, nhat_ky: JSON.stringify(x.log.slice(-40)), nguoi: x.nguoi, tu_ms: x.tu, den_ms: x.den, luot_cuoi: x.luot, cho_ms: x.cho, de_xuat: JSON.stringify({ bo: (x.dx?.bo || []).slice(-80), bao: (x.dx?.bao || []).slice(-80) }), created_ms: x.tao, updated_ms: Math.max(moc, x.rev + 1) });
const maLich = now => 'X' + now.toString(36);
const xepGio = gio => [...new Set(gio)].sort();
// Kiểm một lịch trước khi lưu. '' là đúng.
function kiemLich(x) {
  if (!Array.isArray(x.gio) || !x.gio.length || x.gio.length > XV.maxGio || x.gio.some(g => !/^([01]\d|2[0-3]):[0-5]\d$/.test(g)) || new Set(x.gio).size !== x.gio.length) return 'Chọn từ 1 đến ' + XV.maxGio + ' giờ đăng khác nhau mỗi ngày.';
  const ph = xepGio(x.gio).map(g => g.slice(0, 2) * 60 + +g.slice(3)); if (ph.some((v, i) => i && v - ph[i - 1] < 30)) return 'Hai giờ đăng cần cách nhau ít nhất 30 phút.';
  if (!Array.isArray(x.bai) || !x.bai.length) return 'Chưa chọn bài nào để đăng lại.';
  if (x.bai.length > XV.maxBai || new Set(x.bai).size !== x.bai.length || x.bai.some(b => !/^D[A-Za-z0-9]{2,40}$/.test(b) || laDangLai(b))) return 'Chọn tối đa ' + XV.maxBai + ' bài khác nhau.';
  const n = /^n:(\d{1,2})$/.exec(x.keo), d = /^ngay:(20\d\d)-(\d\d)-(\d\d)$/.exec(x.keo);
  if (!(x.keo === 'dip' || n && n[1] >= 1 && n[1] <= XV.maxNgay || d && Number.isFinite(Date.parse(d[0].slice(5))))) return 'Chọn đăng tới hết dịp, hoặc từ 1 đến ' + XV.maxNgay + ' ngày.';
  return '';
}
// Các lượt trong khoảng (sau, het].
function cacLuot(gio, sau, het, toiDa = 400) {
  const o = [], ds = xepGio(gio).map(g => (g.slice(0, 2) * 60 + +g.slice(3)) * 60e3); if (!ds.length) return o;
  for (let ngay = xvNgay(sau).dau; ngay <= het && o.length < toiDa; ngay += XV.NGAY) for (const g of ds) { const t = ngay + g; if (t > sau && t <= het && o.length < toiDa) o.push(t); }
  return o;
}
function denLuc(x, now) {
  if (x.keo === 'dip') return dipLuc(x.theme, now)?.ends_ms || 0;
  const n = /^n:(\d+)$/.exec(x.keo), dau = cacLuot(x.gio, now, now + 2 * XV.NGAY, 1)[0]; if (n) return dau ? dau + n[1] * XV.NGAY - 60e3 : 0;
  const d = /^ngay:(.+)$/.exec(x.keo); return d ? Math.min(Date.parse(d[1] + 'T23:59:00+07:00') || 0, now + XV.maxNgay * XV.NGAY) : 0;
}
// Chọn bài cho lượt t: đi theo thứ tự từ bài kế tiếp, bỏ qua bài không còn dùng được. them(p): kiểm thêm (giá, tồn kho trên web).
function chonLuot(x, map, t, cuoi = new Map(), them = () => '') {
  const n = x.bai.length, dau = Math.max(0, x.bai.indexOf(x.tiep)), bo = [];
  for (let j = 0; j < n; j++) {
    const i = (dau + j) % n, id = x.bai[i], p = map.get(id), ly = xetBai(p, t) || (Math.abs(t - (cuoi.get(id) ?? p.cuoi)) < XV.ganNhat ? 'vừa đăng xong' : '') || them(p);
    if (!ly) return { id, p, bo, tiep: x.bai[(i + 1) % n] }; bo.push({ id, ly });
  }
  return { id: '', p: null, bo, tiep: x.tiep };
}
// Dự kiến các lượt sau mốc `sau`, đúng cách bộ hẹn giờ sẽ chọn (trừ phần giá và tồn kho, tới lượt mới biết).
function duKien(x, map, sau) {
  const cuoi = new Map(); let y = x;
  return cacLuot(x.gio, Math.max(sau, x.luot), x.den).map(t => { const c = chonLuot(y, map, t, cuoi); if (c.id) { cuoi.set(c.id, t); y = { ...y, tiep: c.tiep }; } return { t, id: c.id, bo: c.bo }; });
}
// Điều nên biết trước khi bật: bài nào sẽ bị bỏ qua, bài lặp lại quá dày, lượt trống.
function nhacLich(x, map, sap) {
  const w = [], ten = id => '“' + String(map.get(id)?.ten || id).slice(0, 40) + '”', co = sap.filter(s => s.id), ly = new Map();
  for (const s of sap) for (const b of s.bo) if (b.ly !== 'vừa đăng xong' && !ly.has(b.id)) ly.set(b.id, { ly: b.ly, t: s.t });
  const nhom = new Map(); for (const [id, b] of ly) { const k = ': ' + b.ly + (co.some(s => s.id === id) ? ', sẽ tự bỏ qua từ ' + gioChu(b.t) : ', sẽ không đăng'); nhom.set(k, [...(nhom.get(k) || []), id]); }
  for (const [k, ids] of nhom) w.push((ids.length > 1 ? ids.length + ' bài (' + ids.slice(0, 2).map(ten).join(', ') + (ids.length > 2 ? '…' : '') + ')' : ten(ids[0])) + k);
  const truoc = new Map(); let gan = Infinity; for (const s of co) { if (truoc.has(s.id)) gan = Math.min(gan, s.t - truoc.get(s.id)); truoc.set(s.id, s.t); }
  if (gan < XV.NGAY) w.push('Có bài lặp lại sau ' + Math.round(gan / 3600e3) + ' giờ. Nên chọn thêm bài hoặc bớt giờ đăng.'); else if (gan < 2 * XV.NGAY && co.length > 2) w.push('Mỗi bài lặp lại sau khoảng 1 ngày. Chọn thêm bài thì đỡ trùng hơn.');
  const trongN = sap.length - co.length; if (co.length && trongN) w.push(trongN + ' lượt chưa có bài nào dùng được, tới giờ đó bot sẽ bỏ qua.');
  return w;
}
// Bật hoặc chạy lại: tính ngày kết thúc, kiểm còn lượt nào đăng được. Trả { x, loi, sap }.
function batLich(x, map, now) {
  const loi = kiemLich(x); if (loi) return { loi };
  const den = denLuc(x, now); if (den <= now) return { loi: x.keo === 'dip' ? (x.theme ? 'Dịp ' + tenDipXv(x.theme) + ' chưa tới hoặc đã qua.' : 'Lịch này không theo dịp nào.') + ' Chọn số ngày thay cho “hết dịp”.' : 'Ngày kết thúc đã qua. Chọn lại thời gian.' };
  const y = { ...x, gio: xepGio(x.gio), den, tu: now, luot: now, cho: 0, tt: 'chay' }, sap = duKien(y, map, now);
  if (!sap.length) return { loi: 'Không còn giờ đăng nào trước ' + gioChu(den) + '. Thêm giờ hoặc kéo dài thời gian.' };
  if (!sap.some(s => s.id)) return { loi: 'Các bài đã chọn đều không đăng lại được: ' + [...new Set(sap[0].bo.map(b => b.ly))].slice(0, 3).join('; ') + '.' };
  return { x: y, sap, loi: '' };
}
// Chạy tiếp lịch đang tạm dừng: giữ ngày kết thúc đã đặt, trừ khi đã qua hoặc vừa đổi thời gian.
function chayTiep(x, map, now) {
  const r = batLich(x, map, now); if (x.tt !== 'dung' || x.den <= now || kiemLich(x)) return r;
  const y = { ...x, gio: xepGio(x.gio), luot: now, cho: 0, tt: 'chay' }, sap = duKien(y, map, now); return sap.some(s => s.id) ? { x: y, sap, loi: '' } : r.loi ? r : { loi: 'Không còn lượt nào đăng được trước ' + gioChu(x.den) + '. Chọn lại thời gian hoặc bài.' };
}
// Đổi một mục. Lịch đang chạy thì áp dụng ngay và phải còn lượt đăng được, không thì giữ lịch cũ và nói lý do.
function doiLich(x, moi, map, now) {
  const y = { ...x, ...moi, ...('keo' in moi && moi.keo !== x.keo ? { den: 0 } : {}), dx: 'bai' in moi ? ghiBo(x, moi.bai) : x.dx || docDx() }; if (!y.bai.includes(y.tiep)) y.tiep = '';
  if (x.tt !== 'chay') return { x: y, loi: '' };
  const r = y.den > now ? chayTiep({ ...y, tt: 'dung' }, map, now) : batLich(y, map, now); return r.loi ? r : { x: { ...r.x, tu: x.tu, cho: y.cho, luot: Math.max(x.luot, now) }, sap: r.sap, loi: '' };
}
// Bài đã hẹn sẵn cho lượt sắp tới (tạo trước 10 phút) nhưng lịch vừa dừng, đổi giờ hoặc bỏ bài đó: phải gỡ.
function baiCanGo(x, posts) {
  const gio = t => { const m = xvNgay(t).ma; return m.slice(6, 8) + ':' + m.slice(8); };
  return posts.filter(r => laDangLai(r.draft_id) && r.status === 'scheduled').filter(r => { const M = rdJson(r.meta_json, {}); return M.xoay?.ma === x.ma && (x.tt !== 'chay' || !x.bai.includes(M.tu) || !x.gio.includes(gio(Number(r.schedule_ms)))); }).map(r => r.draft_id);
}
// Bài hẹn sẵn bị gỡ thì trả lượt đó lại cho lịch: thứ tự không nhảy cóc, và nếu giờ đó vẫn còn trong lịch thì bộ hẹn giờ chọn bài khác thay vào.
function traLuot(x, posts, now) {
  const go = new Set(baiCanGo(x, posts)), r = posts.find(p => go.has(p.draft_id) && Number(p.schedule_ms) > now); if (!r) return x;
  const tu = rdJson(r.meta_json, {}).tu; return { ...x, tiep: x.bai.includes(tu) ? tu : x.tiep, luot: Math.min(x.luot, now) };
}
// Mặc định khi mở lịch mới: dịp đang có nhiều bài đã đăng nhất; mỗi mẫu lấy bản đăng mới nhất; bài lâu chưa đăng lên trước.
function dipDangCo(map, now) {
  return OCC.filter(o => o.kind !== 'manual' && dipLuc(o.theme, now) === o).map(o => ({ theme: o.theme, the: theCuaDip(o), so: baiMacDinh(map, o.theme, now).length, ten: tenThe(theCuaDip(o)), den: o.ends_ms, tu: o.starts_ms })).filter(d => d.so).sort((a, b) => b.so - a.so || a.den - b.den);
}
// Bài của một dịp: mọi bài mang thẻ của dịp đó còn đăng lại được. Không theo dịp thì lấy bài không trang trí theo dịp nào.
function baiMacDinh(map, theme, now) {
  const the = theme && theCuaDip(dipLuc(theme, now)), moi = new Map(); if (theme && !the) return [];
  for (const p of [...map.values()].sort((a, b) => a.dang - b.dang)) if (!xetBai(p, now) && (theme ? p.the === the : !p.dip)) moi.set(p.mau, p);
  return [...moi.values()].sort((a, b) => a.cuoi - b.cuoi).slice(0, XV.maxBai).map(p => p.id);
}

// ---- Gợi ý theo dịp ----
// Thẻ của lịch: dịp đang tới lúc lịch được tạo. Mỗi thẻ chỉ cần một lịch.
const theLich = x => x.theme ? theCuaDip(dipLuc(x.theme, x.tu || x.tao)) || theTheoDip(x.theme, x.tu || x.tao) : '';
// Sửa danh sách bài: bài vừa bỏ ra thì nhớ để không gợi ý lại, bài vừa thêm vào thì quên đi.
const ghiBo = (x, bai) => ({ bo: [...new Set([...(x.dx?.bo || []), ...x.bai])].filter(id => !bai.includes(id)), bao: x.dx?.bao || [] });
// Bài của dịp chưa nằm trong lịch và chưa bị anh bỏ ra.
const baiCho = (x, map, now) => !x.theme || theLich(x) !== theCuaDip(dipLuc(x.theme, now)) ? [] : baiMacDinh(map, x.theme, now).filter(id => !x.bai.includes(id) && !(x.dx?.bo || []).includes(id));
// Thêm bài mà không trùng: mẫu đã có bản cũ trong lịch thì bản mới thế đúng chỗ, còn lại xếp cuối vòng.
function themVao(x, ids, map) {
  const bai = [...x.bai]; let tiep = x.tiep;
  for (const id of ids) { const i = bai.findIndex(b => map.get(b) && map.get(b).mau === map.get(id)?.mau); if (bai.includes(id)) continue; if (i >= 0) { if (tiep === bai[i]) tiep = id; bai[i] = id; } else if (bai.length < XV.maxBai) bai.push(id); }
  return { bai, tiep };
}
// Lịch nháp luôn gom đủ bài mới của dịp, cho tới khi anh bật.
function gomNhap(x, map, now) { if (x.tt !== 'nhap' || x.hong) return x; const ids = baiCho(x, map, now); return ids.length ? { ...x, ...themVao(x, ids, map) } : x; }
// Nháp đã thôi việc: dịp đó đang có lịch chạy, hoặc đã có lịch bật sau khi nháp ra đời. Không hiện và không gợi ý nữa.
const nhapThua = (x, ds) => x.tt === 'nhap' && !!x.theme && ds.some(y => y.chat === x.chat && y.tt !== 'nhap' && theLich(y) === theLich(x) && (['chay', 'dung'].includes(y.tt) || y.tu >= x.tao));
const nhapHien = (x, ds, now) => x.tt === 'nhap' && !x.hong && x.bai.length > 0 && !nhapThua(x, ds) && (!x.theme || theLich(x) === theCuaDip(dipLuc(x.theme, now)));
const daBoNhap = x => x.tt === 'huy' && !x.tu; // nháp bị bỏ, chưa từng bật
const conLuot = (x, now) => cacLuot(x.gio, Math.max(now, x.luot), x.den, 1).length > 0;
const tenLich = theme => theme ? tenDipXv(theme) : 'Đăng lại bài cũ', lichTrong = (chat, now, o) => ({ ma: maLich(now), chat, ten: tenLich(o.theme), tt: 'nhap', gio: ['08:00', '18:00'], theme: '', keo: o.theme ? 'dip' : 'n:7', bai: [], tiep: '', tu: 0, den: 0, luot: 0, log: [], nguoi: '', cho: now, tao: now, rev: 0, dx: docDx(), hong: false, ...o });
const chuKeo = x => x.keo === 'dip' ? 'đến hết dịp ' + tenDipXv(x.theme) : /^n:/.test(x.keo) ? 'trong ' + x.keo.slice(2) + ' ngày' : 'đến hết ' + x.keo.slice(5).split('-').reverse().slice(0, 2).join('/');

// ---- Đọc câu gõ tay: "Đăng ngày 2 lần 8h sáng 18h chiều", "xoay vòng bài Noel 8h, 20h đến hết dịp", "/xoay 8h 18h 5 ngày" ----
// Trả null khi câu không phải là lịch đăng lại, để câu mô tả hay câu hẹn một bài vẫn đi đường cũ.
const SO_CHU = { một: 1, hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10 }, SO_RE = '(\\d{1,2}|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)';
function docXoay(text) {
  let t = String(text || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(); const lenh = /^\/(?:xoay|danglai)(?:@\w+)?(?= |$)/.test(t); if (lenh) t = t.replace(/^\S+/, '').trim(); else if (t.startsWith('/') || t.length > 160) return null;
  const so = v => SO_CHU[v] || Number(v), o = { gio: [], keo: '', theme: '', lan: 0 }, an = re => { const m = t.match(re); if (m) t = t.replace(m[0], ' '); return m; };
  const y = /đăng lại|đăng xoay|xoay vòng|xoay tua|luân phiên|lặp lại|^(?:chạy |kéo dài )?(?:trong )?(?:\d{1,2}|một|hai|ba|bốn|năm|sáu|bảy) (?:ngày|tuần)$/.test(t);
  const lan = an(new RegExp('(?:(?:mỗi|hằng|hàng|một|1) )?(?:ngày )?(?:đăng )?(?<!\\d)' + SO_RE + ' ?lần(?: (?:/|mỗi|một|1|trong) ?ngày| ?/ ?ngày)?')); if (lan) o.lan = so(lan[1]);
  const moi = /(?:mỗi|hằng|hàng) ngày/.test(t);
  const tuan = an(new RegExp('(?:trong|suốt|kéo dài|chạy)? ?' + SO_RE + ' tuần(?: lễ)?')); if (tuan) o.keo = 'n:' + so(tuan[1]) * 7;
  const ngay = an(new RegExp('(?:trong|suốt|kéo dài|chạy)? ?(?<![\\d/])' + SO_RE + ' ngày')); if (ngay) o.keo = 'n:' + so(ngay[1]);
  const han = an(/(?:đến|tới) ?(?:hết )?(?:ngày )?(\d{1,2})\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(20\d\d))?/);
  if (han) { const n = new Date(Date.now() + XV.VN), p = v => String(v).padStart(2, '0'); let Y = Number(han[3]) || n.getUTCFullYear(); if (!han[3] && Date.UTC(Y, han[2] - 1, +han[1] + 1) < +n) Y++; if (+han[2] < 1 || +han[2] > 12 || +han[1] < 1 || +han[1] > new Date(Date.UTC(Y, +han[2], 0)).getUTCDate()) return null; o.keo = 'ngay:' + Y + '-' + p(han[2]) + '-' + p(han[1]); }
  for (const [k, re] of Object.entries(CHU_DIP)) { const m = t.match(re); if (m) { o.theme ||= k; t = t.replace(m[0], ' '); } }
  if (an(/(?:đến|tới|trong|suốt|cả)? ?(?:hết |cùng |cả )*(?:dịp|sự kiện|mùa)(?: này| lễ)?/) && !o.keo) o.keo = 'dip';
  t = t.replace(/(?<![\d/:.h])(\d{1,2})(?= ?(?:,|và|&|\+|-) ?\d{1,2} ?(?:h|giờ|g)(?![\p{L}]))/gu, '$1h');
  t = t.replace(/(?<![\d/.-])(\d{1,2}) ?(?::|h|giờ|g) ?([0-5]\d)?(?![\d\p{L}])(?: ?(sáng|trưa|chiều|tối|đêm|khuya))?/gu, (_, h, m, b) => { h = +h; if (h < 12 && (/chiều|tối/.test(b || '') || b === 'trưa' && h < 4 || /đêm|khuya/.test(b || '') && h > 5)) h += 12; else if (h === 24 || h === 12 && /đêm|khuya/.test(b || '')) h = 0; o.gio.push(h > 23 ? 'x' : String(h).padStart(2, '0') + ':' + (m || '00')); return ' '; });
  if (o.gio.includes('x')) return lenh ? { ...o, gio: [], sai: true } : null; o.gio = xepGio(o.gio);
  const du = t.replace(/đăng xoay|xoay vòng|xoay tua|luân phiên|lặp lại|đã đăng|danh sách|sản phẩm|facebook|tất cả|toàn bộ|tự động|buổi|hằng|hàng|đăng|lại|xoay|lịch|bài|viết|mẫu|post|page|fanpage|các|những|mỗi|ngày|lần|lúc|vào|giờ|sáng|trưa|chiều|tối|đêm|trong|suốt|kéo dài|chạy|cho|đến|tới|hết|dịp|sự kiện|cũ|theo|tạo|cài|đặt|lên|bật|giúp|em|anh|chị|mình|nhé|nha|với|và|của|cùng|này|lễ|quà|ạ|[,.;:!&+/-]/gu, ' ').replace(/\s+/g, '');
  if (!lenh && (du.length > 2 || /\d/.test(du) || !(y || o.lan && o.gio.length || moi && o.gio.length || o.gio.length > 1))) return null;
  return o;
}
// ==== hết xoay.js ====
