// ==== xoay.js: lịch đăng lại, xoay vòng các bài đã đăng (dùng chung cho bot, bộ hẹn giờ và cổng quản lý của web). Cần uu-dai.js, bai.js, gio.js, the-su-kien.js; phần xét dịp cần OCC ====
// Một lịch = một dòng bảng content_xoay: gio ["08:00","18:00"], bai = mã các bài đã đăng theo thứ tự, keo = 'dip' | 'n:<số ngày>' | 'ngay:<yyyy-mm-dd>', tiep = mã bài của lượt tới,
// luot_cuoi = lượt gần nhất đã nhận (ms). trang_thai: nhap · chay · dung (tạm dừng) · xong · huy. Bảng chỉ giữ mã bài, không giữ khóa file R2.
// de_xuat = {bo: bài anh đã bỏ ra hoặc không muốn thêm, bao: bài đã hỏi trên Telegram, xep: cách xoay, chuyen: lượt chuyển từ chiến dịch cũ (chien-dich.js)}, để không gợi ý lại cùng một bài.
// Lịch cũng nhận bản nháp viết lại từ chiến dịch cũ (meta.cd = mã lịch): tới lượt thì chính bản nháp đó được hẹn và lên Page lần đầu, từ vòng sau đăng lại như bài thường.
// Cách xoay (xep): 'ac' ảnh, clip xen kẽ (mặc định) · 'aacc' 2 ảnh rồi 2 clip · 'cu' cũ nhất trước · 'ngau:<số>' ngẫu nhiên · 'tay' đúng thứ tự anh tự xếp. Trừ 'tay', bot tự xếp lại sau mỗi vòng.
// Mỗi lượt sinh một dòng content_posts riêng, mã "D<yymmddHHMM>x<đuôi mã lịch>0": cùng lịch, cùng lượt thì cùng mã, nên chạy lại bao nhiêu lần cũng chỉ một bài.
const XV = { truoc: 10 * 60e3, lo: 90 * 60e3, tre: 2 * 3600e3, ganNhat: 4 * 3600e3, maxBai: 40, maxGio: 6, maxNgay: 60, VN: 7 * 3600e3, NGAY: 86400e3 };
const laDangLai = id => /^D\d{10}x/.test(String(id || ''));
// Bài do lịch hẹn: bản đăng lại, hoặc bản nháp đang tới lượt lên Page lần đầu (meta.xoay.luot trùng giờ hẹn; anh gỡ lịch hay tự đổi giờ thì không còn là của lịch).
const laCuaLich = r => laDangLai(r.draft_id) || r.status === 'scheduled' && Number(r.schedule_ms) > 0 && Number(rdJson(r.meta_json, {}).xoay?.luot) === Number(r.schedule_ms);
const baiGoc = r => laDangLai(r.draft_id) ? rdJson(r.meta_json, {}).tu : r.draft_id;
const xvNgay = ms => { const d = new Date(ms + XV.VN), p = v => String(v).padStart(2, '0'); return { d: p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1), ma: String(d.getUTCFullYear()).slice(2) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + p(d.getUTCHours()) + p(d.getUTCMinutes()), dau: Math.floor((ms + XV.VN) / XV.NGAY) * XV.NGAY - XV.VN }; };
const maDangLai = (ma, luot) => 'D' + xvNgay(luot).ma + 'x' + String(ma).slice(-6) + '0'; // số 0 cuối: đuôi W, V có nghĩa khác (bài web, bài clip)

// Bài gốc đã đăng của một chat, kèm các lần đã đăng lại. posts: mọi dòng content_posts của chat.
// Bản nháp viết cho dịp mới (meta.cd) cũng nằm trong danh sách, với moi = true và tt = trạng thái: chưa lên Page lần nào nên cuoi = 0, tới lượt trước các bài cũ.
function dsDaDang(posts) {
  const m = new Map(), theoBo = new Map(), goc = posts.filter(row => row.draft_id && !laDangLai(row.draft_id) && !/W$/i.test(row.draft_id)); // mau: cùng mẫu gốc, hoặc cùng đúng một bộ ảnh, clip, thì là một bài đăng nhiều lần
  for (const row of [...goc.filter(r => r.status === 'posted'), ...goc.filter(r => ['review', 'scheduled', 'posting', 'failed', 'cancelled'].includes(r.status) && rdJson(r.meta_json, {}).cd)]) {
    const moi = row.status !== 'posted', M = docMeta(moi ? { ...row, status: 'posted' } : row), cuaLich = moi && laCuaLich(row), dang = Number(moi ? row.created_ms : row.updated_ms) || 0, media = rdJson(row.media_json, []), sp = rdJson(row.product_json, []);
    const clip = media.some(x => x.kind === 'video'), bo = media.filter(x => x.kind === (clip ? 'video' : 'photo') && x.key).map(x => x.key).sort().join('|'), nhom = (M.goc || row.draft_id) + (clip ? 'V' : ''), mau = bo && theoBo.get(bo) || nhom; if (bo) theoBo.set(bo, mau);
    m.set(row.draft_id, { id: row.draft_id, row, M, an: !!M.an || row.status === 'cancelled', dang, cuoi: !moi ? dang : cuaLich ? Number(row.schedule_ms) : 0, lan: 0, hen: row.status === 'scheduled' ? Number(row.schedule_ms) || 0 : 0, ...(M.cd ? { cd: M.cd } : {}), ...(moi ? { moi, tt: row.status, cuaLich } : {}), dip: dipCuaBai(row), the: theBai(row), mau, clip, loai: clip ? 'clip' : bo ? 'ảnh' : 'chữ', ten: sp[0]?.name || String(row.notes || '').split('\n').map(s => s.trim()).find(l => l && !/^https?:/.test(l))?.slice(0, 80) || 'Mẫu chưa đặt tên' });
  }
  for (const r of posts) if (laDangLai(r.draft_id) && ['posted', 'posting'].includes(r.status)) { const p = m.get(rdJson(r.meta_json, {}).tu); if (p) { p.lan++; p.cuoi = Math.max(p.cuoi, Number(r.updated_ms) || 0); } } else if (laDangLai(r.draft_id) && r.status === 'scheduled') { const p = m.get(rdJson(r.meta_json, {}).tu); if (p) p.hen = Math.max(p.hen, Number(r.schedule_ms) || 0); } // hen: lượt đã hẹn, chưa lên Page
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
  if (p.moi && p.tt === 'failed') return 'lần trước đăng lỗi, mở bài để xem'; if (p.moi && p.tt === 'scheduled' && !p.cuaLich) return 'đã hẹn đăng riêng lúc ' + gioChu(p.hen);
  const han = hanUuDai(p); if (han && han < t) return 'ưu đãi hết hạn ' + p.M.ud.den;
  if (p.dip && (!dipLuc(p.dip, t) || p.dip === 'double' && theCuaDip(dipLuc('double', t)) !== theTheoDip('double', p.dang))) return (t < p.dang ? 'chưa tới' : 'đã hết') + ' dịp ' + tenDipXv(p.dip);
  if (docMeta({ ...p.row, status: 'review' }).doi === true) return 'soạn theo cách tính giá cũ, bấm ♻️ Dùng lại để làm bản mới';
  return '';
}

// ---- Cách xoay ----
const CACH_XOAY = { ac: 'Ảnh, clip xen kẽ', aacc: '2 ảnh rồi 2 clip', cu: 'Cũ nhất trước', ngau: 'Ngẫu nhiên', tay: 'Tự xếp' };
const kieuXoay = xep => String(xep || '').split(':')[0], laXep = xep => /^(?:ac|aacc|cu|tay|ngau:\d{1,6})$/.test(String(xep || '')), tuXep = x => kieuXoay(x.xep) !== 'tay';
const loaiBai = p => p?.loai || '', loaiDau = p => p ? p.loai + ' · ' : '', baiLoai = p => ('bài ' + loaiBai(p)).trim(), demLoai = (ids, map) => ['ảnh', 'clip', 'chữ'].map(l => [ids.filter(id => loaiBai(map.get(id)) === l).length, l]).filter(([n]) => n).map(([n, l]) => n + ' ' + l).join(', ');
const xvBam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); return (h ^ h >>> 13) >>> 0; };
// Xếp một vòng: mỗi bài đúng một lần, nên các lần đăng lại của một bài cách nhau đều. Bài lâu chưa lên Page nhất đứng trước; xen kẽ hay ngẫu nhiên chỉ được kéo một bài lên sớm hơn chỗ đó
// tối đa w chỗ (nửa vòng khi xen kẽ, một phần ba khi ngẫu nhiên), và đầu vòng luôn là bài cũ nhất (ngẫu nhiên: một trong các bài cũ), nên bài vừa đăng không nhảy lên đầu. lan(id) = lần gần nhất bài lên Page. Cùng dữ liệu thì luôn ra cùng thứ tự: phần xem trước đúng như lúc đăng.
function xepVong(ids, xep, map, t, lan, muoi = '') {
  const k = kieuXoay(xep), dung = ids.filter(id => !xetBai(map.get(id), t)), con = dung.map((id, i) => ({ id, i, c: loaiBai(map.get(id)) === 'clip', l: lan(id) })).sort((a, b) => a.l - b.l || a.i - b.i).map((o, h) => ({ ...o, h })), w = Math.floor(con.length / (k === 'ngau' ? 3 : 2)), ra = []; let clip = false, lien = 0;
  for (let i = 0; con.length; i++) {
    const duoc = con.filter(o => o.h <= i + w); let o = con[0];
    if (k === 'ngau') o = con.find(o => o.h <= i - w) || duoc.map(o => [xvBam(xep + '|' + muoi + '|' + o.id), o]).sort((a, b) => a[0] - b[0])[0][1];
    else if (k === 'ac' || k === 'aacc') { const muon = lien >= (k === 'ac' ? 1 : 2) ? !clip : clip; if (i) o = duoc.find(o => o.c === muon) || con[0]; lien = o.c === clip ? lien + 1 : 1; clip = o.c; }
    ra.push(o.id); con.splice(con.indexOf(o), 1);
  }
  return [...ra, ...ids.filter(id => !dung.includes(id))];
}
// Xếp lại từ đầu vòng: lúc tạo, bật, đổi bài hoặc đổi cách xoay. Bài đã đăng lại trong vòng đang chạy có ngày mới hơn nên tự về cuối, không bài nào mất lượt.
const xepLai = (x, map, now) => { if (!tuXep(x)) return x; const bai = xepVong(x.bai, x.xep, map, now, id => Math.max(map.get(id)?.cuoi || 0, map.get(id)?.hen || 0)); return { ...x, bai, tiep: bai[0] || '' }; };
// Thứ tự để hiện: bài của lượt tới đứng đầu.
const vongToi = x => { const i = x.bai.indexOf(x.tiep); return tuXep(x) && i > 0 ? [...x.bai.slice(i), ...x.bai.slice(0, i)] : x.bai; };

// ---- Dòng bảng ↔ lịch ----
const docDx = v => { const d = rdJson(v, {}) || {}, ds = a => Array.isArray(a) ? a.map(String) : []; return { bo: ds(d.bo), bao: ds(d.bao) }; };
const docChuyen = v => { const c = v && typeof v === 'object' && !Array.isArray(v) && v.tu ? v : null, ds = a => Array.isArray(a) ? a.map(String) : []; return c && { tu: String(c.tu), cho: ds(c.cho), dang: c.dang?.id ? { id: String(c.dang.id), luc: Number(c.dang.luc) || 0 } : null, loi: c.loi && typeof c.loi === 'object' && !Array.isArray(c.loi) ? c.loi : {}, bia: ds(c.bia), che: ['nhap', 'chay'].includes(c.che) ? c.che : '', tong: Number(c.tong) || 0, luc: Number(c.luc) || 0, xong: Number(c.xong) || 0, so: Number(c.so) || 0, web: !!c.web }; };
function docLich(r) {
  const gio = rdJson(r.gio, null), bai = rdJson(r.bai, null), log = rdJson(r.nhat_ky, []), { xep, chuyen } = rdJson(r.de_xuat, {}) || {};
  return { ma: String(r.ma || ''), chat: String(r.chat_id || ''), ten: String(r.ten || ''), tt: String(r.trang_thai || ''), gio: Array.isArray(gio) ? gio : [], theme: String(r.theme || ''), keo: String(r.keo || ''), bai: Array.isArray(bai) ? bai.map(String) : [], tiep: String(r.tiep || ''), tu: Number(r.tu_ms) || 0, den: Number(r.den_ms) || 0,
    luot: Number(r.luot_cuoi) || 0, log: Array.isArray(log) ? log : [], nguoi: String(r.nguoi || ''), cho: Number(r.cho_ms) || 0, tao: Number(r.created_ms) || 0, rev: Number(r.updated_ms) || 0, dx: docDx(r.de_xuat), chuyen: docChuyen(chuyen), xep: laXep(xep) ? xep : 'ac', hong: !Array.isArray(gio) || !Array.isArray(bai) };
}
const dongLich = (x, moc) => ({ ma: x.ma, chat_id: x.chat, ten: x.ten, trang_thai: x.tt, gio: JSON.stringify(x.gio), theme: x.theme, keo: x.keo, bai: JSON.stringify(x.bai), tiep: x.tiep, nhat_ky: JSON.stringify(x.log.slice(-40)), nguoi: x.nguoi, tu_ms: x.tu, den_ms: x.den, luot_cuoi: x.luot, cho_ms: x.cho, de_xuat: JSON.stringify({ bo: (x.dx?.bo || []).slice(-80), bao: (x.dx?.bao || []).slice(-80), xep: laXep(x.xep) ? x.xep : 'ac', ...(x.chuyen ? { chuyen: x.chuyen } : {}) }), created_ms: x.tao, updated_ms: Math.max(moc, x.rev + 1) });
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
// Đi hết vòng thì xếp vòng mới theo cách xoay của lịch (trừ 'tay'). Trả cả bai và tiep để nơi gọi lưu lại.
function chonLuot(x, map, t, cuoi = new Map(), them = () => '') {
  const n = x.bai.length, bo = [], daXet = new Set(), lan = id => Math.max(map.get(id)?.cuoi || 0, map.get(id)?.hen || 0, cuoi.get(id) || 0), vong = bai => tuXep(x) ? xepVong(bai, x.xep, map, t, lan, String(t)) : bai; let bai = x.bai;
  for (let i = Math.max(0, bai.indexOf(x.tiep)), j = 0; daXet.size < n && j < 2 * n; j++, i++) {
    if (i >= n) { bai = vong(bai); i = 0; }
    const id = bai[i], p = map.get(id); if (daXet.has(id)) continue; daXet.add(id);
    const ly = xetBai(p, t) || (Math.abs(t - (cuoi.get(id) ?? p.cuoi)) < XV.ganNhat ? 'vừa đăng xong' : '') || them(p); if (ly) { bo.push({ id, ly }); continue; }
    if (i + 1 < n) return { id, p, bo, bai, tiep: bai[i + 1] }; cuoi = new Map(cuoi).set(id, t); bai = vong(bai); return { id, p, bo, bai, tiep: bai[0] };
  }
  return { id: '', p: null, bo, bai: x.bai, tiep: x.tiep };
}
// Dự kiến các lượt sau mốc `sau`, đúng cách bộ hẹn giờ sẽ chọn (trừ phần giá và tồn kho, tới lượt mới biết). vua: bài vừa nhận ở mốc đó.
function duKien(x, map, sau, vua) {
  const cuoi = new Map(vua); let y = x;
  return cacLuot(x.gio, Math.max(sau, x.luot), x.den).map(t => { const c = chonLuot(y, map, t, cuoi); if (c.id) { cuoi.set(c.id, t); y = { ...y, bai: c.bai, tiep: c.tiep }; } return { t, id: c.id, bo: c.bo }; });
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
  const y = xepLai({ ...x, gio: xepGio(x.gio), den, tu: now, luot: now, cho: 0, tt: 'chay' }, map, now), sap = duKien(y, map, now);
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
  if (moi.bai && tuXep({ xep: moi.xep || x.xep }) && moi.bai.length === x.bai.length && moi.bai.every(id => x.bai.includes(id))) moi = { ...moi, bai: x.bai }; // bot tự xếp nên thứ tự trang gửi lên không tính là đổi
  const xep = 'xep' in moi && moi.xep !== x.xep, doiBai = 'bai' in moi && moi.bai !== x.bai; let y = { ...x, ...moi, ...('keo' in moi && moi.keo !== x.keo ? { den: 0 } : {}), dx: 'bai' in moi ? ghiBo(x, moi.bai) : x.dx || docDx() }; if (!y.bai.includes(y.tiep) || xep && !tuXep(y)) y.tiep = ''; if (xep || doiBai) y = xepLai(y, map, now);
  if (x.tt !== 'chay') return { x: y, loi: '' };
  const r = y.den > now ? chayTiep({ ...y, tt: 'dung' }, map, now) : batLich(y, map, now); return r.loi ? r : { x: { ...r.x, tu: x.tu, cho: y.cho, luot: Math.max(x.luot, now) }, sap: r.sap, loi: '' };
}
// Bài đã hẹn sẵn cho lượt sắp tới (tạo trước 10 phút) nhưng lịch vừa dừng, đổi giờ hoặc bỏ bài đó: phải gỡ.
function baiCanGo(x, posts) {
  const gio = t => { const m = xvNgay(t).ma; return m.slice(6, 8) + ':' + m.slice(8); };
  return posts.filter(r => r.status === 'scheduled' && laCuaLich(r)).filter(r => { const M = rdJson(r.meta_json, {}); return M.xoay?.ma === x.ma && (x.tt !== 'chay' || !x.bai.includes(baiGoc(r)) || !x.gio.includes(gio(Number(r.schedule_ms)))); }).map(r => r.draft_id);
}
// Bài hẹn sẵn bị gỡ thì trả lượt đó lại cho lịch: thứ tự không nhảy cóc, và nếu giờ đó vẫn còn trong lịch thì bộ hẹn giờ chọn bài khác thay vào.
function traLuot(x, posts, now) {
  const go = new Set(baiCanGo(x, posts)), r = posts.find(p => go.has(p.draft_id) && Number(p.schedule_ms) > now); if (!r) return x;
  const tu = baiGoc(r); return { ...x, tiep: x.bai.includes(tu) ? tu : x.tiep, luot: Math.min(x.luot, now) };
}
// Mặc định khi mở lịch mới: dịp đang có nhiều bài đã đăng nhất; mỗi mẫu lấy bản đăng mới nhất; bài lâu chưa đăng lên trước.
function dipDangCo(map, now) {
  return OCC.filter(o => o.kind !== 'manual' && dipLuc(o.theme, now) === o).map(o => ({ theme: o.theme, the: theCuaDip(o), so: baiMacDinh(map, o.theme, now).length, ten: tenThe(theCuaDip(o)), den: o.ends_ms, tu: o.starts_ms })).filter(d => d.so).sort((a, b) => b.so - a.so || a.den - b.den);
}
// Bài của một dịp: mọi bài mang thẻ của dịp đó còn đăng lại được. Không theo dịp thì lấy bài không trang trí theo dịp nào.
function baiMacDinh(map, theme, now) {
  const the = theme && theCuaDip(dipLuc(theme, now)), moi = new Map(); if (theme && !the) return [];
  for (const p of [...map.values()].sort((a, b) => a.dang - b.dang)) if (!p.moi && !xetBai(p, now) && (theme ? p.the === the : !p.dip)) moi.set(p.mau, p);
  return [...moi.values()].sort((a, b) => a.cuoi - b.cuoi).slice(0, XV.maxBai).map(p => p.id);
}

// ---- Gợi ý theo dịp ----
// Thẻ của lịch: dịp đang tới lúc lịch được tạo. Mỗi thẻ chỉ cần một lịch.
const theLich = x => x.theme ? theCuaDip(dipLuc(x.theme, x.tu || x.tao)) || theTheoDip(x.theme, x.tu || x.tao) : '';
// Sửa danh sách bài: bài vừa bỏ ra thì nhớ để không gợi ý lại, bài vừa thêm vào thì quên đi.
const ghiBo = (x, bai) => ({ bo: [...new Set([...(x.dx?.bo || []), ...x.bai])].filter(id => !bai.includes(id)), bao: x.dx?.bao || [] });
// Bài của dịp chưa nằm trong lịch và chưa bị anh bỏ ra: bản nháp viết riêng cho lịch này (trừ bài bìa chưa trang trí được), rồi bài đã đăng của dịp.
function baiCho(x, map, now) {
  if (!x.theme || theLich(x) !== theCuaDip(dipLuc(x.theme, now))) return [];
  const moi = [...map.values()].filter(p => p.moi && p.cd === x.ma && p.tt === 'review' && !/^original/.test(p.row.image_mode || '') && !xetBai(p, now)).map(p => p.id), mau = new Set(moi.map(id => map.get(id).mau));
  return [...moi, ...baiMacDinh(map, x.theme, now).filter(id => !mau.has(map.get(id).mau))].filter(id => !x.bai.includes(id) && !(x.dx?.bo || []).includes(id));
}
// Thêm bài mà không trùng: mẫu đã có bản cũ trong lịch thì bản mới thế đúng chỗ, còn lại xếp cuối vòng (ngay trước bài của lượt tới).
function themVao(x, ids, map) {
  const bai = [...x.bai]; let tiep = x.tiep;
  for (const id of ids) { const i = bai.findIndex(b => map.get(b) && map.get(b).mau === map.get(id)?.mau); if (bai.includes(id)) continue; if (i >= 0) { if (tiep === bai[i]) tiep = id; bai[i] = id; } else if (bai.length < XV.maxBai) bai.splice(bai.indexOf(tiep) > 0 ? bai.indexOf(tiep) : bai.length, 0, id); }
  return { bai, tiep };
}
// Lịch nháp luôn gom đủ bài mới của dịp, cho tới khi anh bật.
function gomNhap(x, map, now) { if (x.tt !== 'nhap' || x.hong) return x; const ids = baiCho(x, map, now); return ids.length ? xepLai({ ...x, ...themVao(x, ids, map) }, map, now) : x; }
// Nháp đã thôi việc: dịp đó đang có lịch chạy, hoặc đã có lịch bật sau khi nháp ra đời. Không hiện và không gợi ý nữa.
const nhapThua = (x, ds) => x.tt === 'nhap' && !!x.theme && ds.some(y => y.chat === x.chat && y.tt !== 'nhap' && theLich(y) === theLich(x) && (['chay', 'dung'].includes(y.tt) || y.tu >= x.tao));
const nhapHien = (x, ds, now) => x.tt === 'nhap' && !x.hong && (x.bai.length > 0 || !!x.chuyen && !x.chuyen.xong) && !nhapThua(x, ds) && (!x.theme || theLich(x) === theCuaDip(dipLuc(x.theme, now)));
const daBoNhap = x => x.tt === 'huy' && !x.tu; // nháp bị bỏ, chưa từng bật
const conLuot = (x, now) => cacLuot(x.gio, Math.max(now, x.luot), x.den, 1).length > 0;
const tenLich = theme => theme ? tenDipXv(theme) : 'Đăng lại bài cũ', lichTrong = (chat, now, o) => ({ ma: maLich(now), chat, ten: tenLich(o.theme), tt: 'nhap', gio: ['08:00', '18:00'], theme: '', keo: o.theme ? 'dip' : 'n:7', bai: [], tiep: '', tu: 0, den: 0, luot: 0, log: [], nguoi: '', cho: now, tao: now, rev: 0, dx: docDx(), chuyen: null, xep: 'ac', hong: false, ...o });
const chuKeo = x => x.keo === 'dip' ? 'đến hết dịp ' + tenDipXv(x.theme) : /^n:/.test(x.keo) ? 'trong ' + x.keo.slice(2) + ' ngày' : 'đến hết ' + x.keo.slice(5).split('-').reverse().slice(0, 2).join('/');

// ---- Đọc câu gõ tay: "Đăng ngày 2 lần 8h sáng 18h chiều", "xoay vòng bài Noel 8h, 20h đến hết dịp", "/xoay 8h 18h 5 ngày" ----
// Trả null khi câu không phải là lịch đăng lại, để câu mô tả hay câu hẹn một bài vẫn đi đường cũ.
const SO_CHU = { một: 1, hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10 }, SO_RE = '(\\d{1,2}|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)';
function docXoay(text) {
  let t = String(text || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(); const lenh = /^\/(?:xoay|danglai)(?:@\w+)?(?= |$)/.test(t); if (lenh) t = t.replace(/^\S+/, '').trim(); else if (t.startsWith('/') || t.length > 160) return null;
  const so = v => SO_CHU[v] || Number(v), o = { gio: [], keo: '', theme: '', lan: 0, xep: '' }, an = re => { const m = t.match(re); if (m) t = t.replace(m[0], ' '); return m; };
  const y = /đăng lại|đăng xoay|xoay vòng|xoay tua|luân phiên|lặp lại|^(?:chạy |kéo dài )?(?:trong )?(?:\d{1,2}|một|hai|ba|bốn|năm|sáu|bảy) (?:ngày|tuần)$/.test(t);
  const lan = an(new RegExp('(?:(?:mỗi|hằng|hàng|một|1) )?(?:ngày )?(?:đăng )?(?<!\\d)' + SO_RE + ' ?lần(?: (?:/|mỗi|một|1|trong) ?ngày| ?/ ?ngày)?')); if (lan) o.lan = so(lan[1]);
  const moi = /(?:mỗi|hằng|hàng) ngày/.test(t);
  if (an(/(?:2|hai) ?ảnh(?: rồi| và| đến|,|>|-)* ?(?:2|hai) ?(?:clip|video)|ảnh ?[>,-]+ ?ảnh ?[>,-]+ ?(?:clip|video) ?[>,-]+ ?(?:clip|video)/)) o.xep = 'aacc';
  else if (an(/ảnh ?[>-]+ ?(?:clip|video)(?: ?[>-]+ ?ảnh)?(?: ?[>-]+ ?(?:clip|video))?|(?:(?:ảnh|hình)(?: và|,)? ?(?:clip|video) ?)?(?:xen kẽ|xen nhau)(?: (?:ảnh|hình)(?: và|,)? ?(?:clip|video))?/)) o.xep = 'ac';
  else if (an(/(?:bài )?(?:cũ nhất|lâu chưa đăng(?: nhất)?)(?: (?:lên |đăng )?trước)?/)) o.xep = 'cu'; else if (an(/ngẫu nhiên|random|trộn(?: bài)?/)) o.xep = 'ngau:' + Math.floor(Date.now() / 1000) % 1e6;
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
