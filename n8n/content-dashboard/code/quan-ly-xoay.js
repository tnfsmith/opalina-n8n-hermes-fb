// Màn Đăng lại của content.opalina.vn. Luật lịch, dịp, ưu đãi và cách chọn bài nằm ở xoay.js, cùng bản với bot; trang web không tự tính.
// Vào: { viec: 'xoay' } = mọi lịch và các bài đăng lại được; { viec: 'xoay-thu', lich } = tính thử, không ghi;
//      { viec: 'xoay-luu', lam: 'bat' | 'doi' | 'dung' | 'chay' | 'huy', ma, rev, lich, ten } = ghi. rev = mốc sửa của lịch lúc mở; bot vừa đổi thì từ chối thay vì ghi đè.
const b = $('Cổng quản lý').first().json.body || {}, now = Date.now(), rows = $('Xoay: đọc lịch').all().map(i => i.json).filter(r => r.ma && r.chat_id !== 'test').map(docLich), posts = $('Xoay: đọc bài').all().map(i => i.json).filter(r => r.draft_id && r.chat_id !== 'test');
const tra = (o, ghi = null) => [{ json: { _luu: !!ghi, _moi: false, go: [], ...ghi, tra: { luc: now, ...o } } }], baiChat = new Map(), cua = chat => { if (!baiChat.has(chat)) { const p = posts.filter(r => String(r.chat_id) === chat); baiChat.set(chat, { posts: p, map: dsDaDang(p) }); } return baiChat.get(chat); };
const gonSap = sap => ({ sap: sap.slice(0, 120).map(s => ({ t: s.t, id: s.id })), tongLuot: sap.filter(s => s.id).length });
function gon(x) {
  const { posts, map } = cua(x.chat), r = x.tt === 'chay' ? { x, sap: duKien(x, map, now) } : ['nhap', 'dung'].includes(x.tt) ? chayTiep(x, map, now) : { sap: [] }, sap = r.sap || [];
  return { ma: x.ma, chat: x.chat, ten: x.ten, tt: x.tt, gio: x.gio, theme: x.theme, keo: x.keo, keoChu: x.hong ? '' : chuKeo(x), bai: x.bai, tu: x.tu, den: x.den, nguoi: x.nguoi, rev: x.rev, hong: x.hong, loi: r.loi || '', ...gonSap(sap), nhac: nhacLich(r.x || x, map, sap),
    log: x.log.slice(-20).reverse().map(l => { const p = l.id && posts.find(p => p.draft_id === l.id); return { t: l.t, id: l.b || '', dong: p ? l.id : '', tt: l.k === 'lo' ? 'lo' : l.k === 'bo' ? 'bo' : p?.status || 'mat', link: /^https:\/\//.test(p?.permalink || '') ? p.permalink : '', ly: (l.bo || []).slice(0, 3).map(b => ({ id: b.id, ly: b.ly })) }; }) };
}
const xem = ds => { const chats = [...new Set(posts.map(r => String(r.chat_id)))]; return { ok: true, lich: ds.filter(x => x.tt !== 'nhap').sort((a, c) => c.rev - a.rev).slice(0, 40).map(gon), gioDang: $('Cấu hình').first().json.postSlots || [],
  nguon: chats.map(chat => { const { map } = cua(chat), dip = dipDangCo(map, now); return { chat, dip: dip.map(d => ({ ...d, bai: baiMacDinh(map, d.theme, now) })), thuong: baiMacDinh(map, '', now), bai: [...map.values()].filter(p => !p.an).sort((a, c) => c.dang - a.dang).map(p => ({ id: p.id, ten: p.ten, dip: p.dip, dang: p.dang, cuoi: p.cuoi, lan: p.lan, clip: p.clip, ly: xetBai(p, now) })) }; }).filter(n => n.bai.length) }; };
if (b.viec === 'xoay') return tra(xem(rows));

const L = b.lich && typeof b.lich === 'object' && !Array.isArray(b.lich) ? b.lich : null, cu = rows.find(x => x.ma === b.ma), sai = (loi, chu = '') => tra({ ok: false, loi, chu });
if (!['xoay-thu', 'xoay-luu'].includes(b.viec)) return sai('viec_la');
// Các ô của lịch do trang gửi lên: chỉ nhận đúng dạng, dịp phải có trong lịch dịp, bài phải là bài đã đăng của đúng tài khoản đó.
function docO() {
  if (!L || !Array.isArray(L.gio) || !Array.isArray(L.bai) || L.gio.some(g => typeof g !== 'string') || L.bai.some(i => typeof i !== 'string')) return { loi: 'lenh_la' };
  const theme = String(L.theme || ''), o = { gio: xepGio(L.gio), bai: L.bai, keo: String(L.keo || ''), theme }, chat = String(cu?.chat || L.chat || ''), { map } = cua(chat); if (L.gio.length !== o.gio.length) return { loi: 'lich_sai', chu: 'Có hai giờ đăng trùng nhau.' };
  if (theme && !laDip(theme) || !map.size) return { loi: 'lenh_la' }; const chu = kiemLich(o); if (chu) return { loi: 'lich_sai', chu };
  if (o.bai.some(i => !map.has(i))) return { loi: 'lich_sai', chu: 'Có bài không còn trong danh sách đã đăng. Tải lại trang rồi chọn lại.' };
  return { o: { ...o, ten: String(L.ten || '').replace(/\s+/g, ' ').trim().slice(0, 40) || tenLich(theme) }, chat, map };
}
const moiTu = (d, ma) => ({ ma, chat: d.chat, tt: 'nhap', tiep: '', tu: 0, den: 0, luot: 0, log: [], nguoi: String(b.ten || '').slice(0, 40), cho: 0, tao: now, rev: 0, hong: false, ...d.o });
if (b.viec === 'xoay-thu') { const d = docO(); if (d.loi) return sai(d.loi, d.chu); const r = cu?.tt === 'chay' ? doiLich(cu, d.o, d.map, now) : batLich(moiTu(d, 'X0'), d.map, now); return r.loi ? sai('lich_sai', r.loi) : tra({ ok: true, den: r.x.den, ...gonSap(r.sap), nhac: nhacLich(r.x, d.map, r.sap) }); }

const luu = (x, moi = false) => { const y = moi ? x : traLuot(x, cua(x.chat).posts, now); return tra(xem([...rows.filter(x => x.ma !== y.ma), { ...y, rev: dongLich(y, now).updated_ms }]), { _moi: moi, ghi: dongLich(y, now), rev: y.rev, go: moi ? [] : baiCanGo(y, cua(y.chat).posts) }); };
if (!/^X[a-z0-9]{6,12}$/.test(String(b.ma || ''))) return sai('lenh_la');
if (b.lam === 'bat') {
  if (cu) return cu.tt === 'chay' && cu.nguoi === String(b.ten || '').slice(0, 40) ? tra(xem(rows)) : sai('lich_moi'); // bấm lại sau khi mạng đứt: lịch đã bật rồi, không tạo thêm
  const d = docO(); if (d.loi) return sai(d.loi, d.chu); const r = batLich(moiTu(d, b.ma), d.map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x, true);
}
if (!cu || cu.hong) return sai('khong_thay'); if (cu.rev !== b.rev) return sai('lich_moi');
if (b.lam === 'dung' || b.lam === 'huy') return ['chay', 'dung'].includes(cu.tt) ? luu({ ...cu, tt: b.lam }) : sai('lich_moi');
if (b.lam === 'chay') { if (cu.tt === 'chay') return tra(xem(rows)); const r = chayTiep(cu.tt === 'dung' ? cu : { ...cu, log: [] }, cua(cu.chat).map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x); }
if (b.lam === 'doi') { const d = docO(); if (d.loi) return sai(d.loi, d.chu); const r = doiLich(cu, d.o, d.map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x); }
return sai('lenh_la');
