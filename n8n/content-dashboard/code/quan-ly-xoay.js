// Màn Đăng lại của content.opalina.vn. Luật lịch, dịp, ưu đãi và cách chọn bài nằm ở xoay.js, cùng bản với bot; trang web không tự tính.
// Vào: { viec: 'xoay' } = mọi lịch và các bài đăng lại được; { viec: 'xoay-thu', lich } = tính thử, không ghi;
//      { viec: 'xoay-luu', lam: 'bat' | 'nhap' (lưu nháp) | 'doi' | 'dung' | 'chay' | 'huy' | 'them' | 'khong' (bài mới của dịp, bai), ma, rev, lich, ten } = ghi;
//      { viec: 'xoay-luu', lam: 'chuyen', ma, chat, tu, theme, bai, che: 'nhap' | 'chay', ten } = chuyển chiến dịch cũ sang dịp mới (chien-dich.js), ghi lịch rồi gọi bot viết; lam: 'thoi' = dừng viết tiếp;
//      { viec: 'xoay-the', id, rev, the } = đặt thẻ sự kiện cho một bài, the = '' là để tự tính. rev = mốc sửa của lịch lúc mở; bot vừa đổi thì từ chối thay vì ghi đè.
const b = $('Cổng quản lý').first().json.body || {}, now = Date.now(), posts = $('Xoay: đọc bài').all().map(i => i.json).filter(r => r.draft_id && r.chat_id !== 'test');
const tra = (o, ghi = null) => [{ json: { _luu: !!ghi, _moi: false, _goi: null, go: [], ...ghi, tra: { luc: now, ...o } } }], baiChat = new Map(), cua = chat => { if (!baiChat.has(chat)) { const p = posts.filter(r => String(r.chat_id) === chat); baiChat.set(chat, { posts: p, map: dsDaDang(p) }); } return baiChat.get(chat); };
const rows = $('Xoay: đọc lịch').all().map(i => i.json).filter(r => r.ma && r.chat_id !== 'test').map(docLich).map(x => gomNhap(x, cua(x.chat).map, now)); // lịch nháp luôn hiện đủ bài mới của dịp
const gonSap = sap => ({ sap: sap.slice(0, 120).map(s => ({ t: s.t, id: s.id })), tongLuot: sap.filter(s => s.id).length });
function gon(x, ds) {
  const { posts, map } = cua(x.chat), r = x.tt === 'chay' ? { x, sap: duKien(x, map, now) } : ['nhap', 'dung'].includes(x.tt) ? chayTiep(x, map, now) : { sap: [] }, sap = r.sap || [], cu = ['xong', 'huy'].includes(x.tt) && !x.hong, sang = cu ? dipTiep(map, ds, x, now) : null, c = x.chuyen;
  return { ma: x.ma, chat: x.chat, ten: x.ten, tt: x.tt, gio: x.gio, theme: x.theme, keo: x.keo, keoChu: x.hong ? '' : chuKeo(x), the: x.hong ? '' : theLich(x), cho: ['chay', 'dung'].includes(x.tt) && !x.hong && conLuot(r.x || x, now) ? baiCho(x, map, now) : [], xep: x.xep, bai: vongToi(x), tu: x.tu, den: x.den, nguoi: x.nguoi, rev: x.rev, hong: x.hong, loi: r.loi || (cu ? chayTiep({ ...x, log: [] }, map, now).loi : ''), sang: sang ? { theme: sang.theme, the: sang.the, ten: sang.ten } : null,
    chuyen: c && (c.che || c.tong) ? { tu: c.tu, tong: c.tong, so: c.so, dangViet: dangChuyen(x), chay: c.che === 'chay', dang: c.dang?.id || '', luc: c.luc, bia: c.bia, loi: Object.entries(c.loi).map(([id, [lan, ly]]) => ({ id, ten: map.get(id)?.ten || id, lan, ly })) } : null, ...gonSap(sap), nhac: nhacLich(r.x || x, map, sap),
    log: x.log.slice(-20).reverse().map(l => { const p = l.id && posts.find(p => p.draft_id === l.id); return { t: l.t, id: l.b || '', dong: p ? l.id : '', tt: l.k === 'lo' ? 'lo' : l.k === 'bo' ? 'bo' : (p?.status === 'review' ? 'lo' : p?.status) || 'mat', link: /^https:\/\//.test(p?.permalink || '') ? p.permalink : '', ly: (l.bo || []).slice(0, 3).map(b => ({ id: b.id, ly: b.ly })) }; }) };
}
const vongDau = (bai, map) => xepLai(lichTrong('', now, { bai }), map, now).bai; // thứ tự của cách xoay mặc định, để lịch mới hiện đúng ngay
const xem = ds => { const chats = [...new Set(posts.map(r => String(r.chat_id)))]; return { ok: true, lich: ds.filter(x => x.tt === 'nhap' ? nhapHien(x, ds, now) : !daBoNhap(x)).sort((a, c) => c.rev - a.rev).slice(0, 40).map(x => gon(x, ds)), gioDang: $('Cấu hình').first().json.postSlots || [],
  nguon: chats.map(chat => { const { map } = cua(chat), dip = dipDangCo(map, now); return { chat, dip: dip.map(d => ({ ...d, co: ds.some(x => x.chat === chat && !nhapThua(x, ds) && theLich(x) === d.the), bai: vongDau(baiMacDinh(map, d.theme, now), map) })), thuong: vongDau(baiMacDinh(map, '', now), map), goiY: (g => g && { tu: g.tu, theme: g.theme })(goiYChuyen(map, ds, chat, now)), chuyen: dipDich(now).map(d => ({ theme: d.theme, the: d.the, ten: d.ten, dang: d.dang, den: d.den, nguon: nguonChuyen(map, d.the, now).map(({ the, ten, da, bai }) => ({ the, ten, da, bai })) })).filter(d => d.nguon.length), bai: [...map.values()].filter(p => !p.an).sort((a, c) => c.dang - a.dang).map(p => ({ id: p.id, ten: p.ten, dip: p.dip, the: p.the, dang: p.dang, cuoi: p.cuoi, lan: p.lan, clip: p.clip, loai: p.loai, ly: xetBai(p, now), ...(p.moi ? { moi: p.tt, cd: p.cd } : {}) })) }; }).filter(n => n.bai.length) }; };
if (b.viec === 'xoay') return tra(xem(rows));

if (b.viec === 'xoay-the') {
  const r = posts.find(p => p.draft_id === b.id), the = String(b.the || ''); if (!r || /^web_/.test(r.status)) return tra({ ok: false, loi: 'khong_thay' }); if (Number(r.updated_ms) !== b.rev) return tra({ ok: false, loi: 'ban_moi' });
  if (the && the !== 'khong' && !laThe(the) || laDangLai(r.draft_id)) return tra({ ok: false, loi: 'lenh_la' }); const { nhan, ...M } = rdJson(r.meta_json, {}) || {}, meta_json = JSON.stringify(the ? { ...M, nhan: the } : M);
  return [{ json: { _luu: false, _moi: false, go: [], _the: { draft_id: r.draft_id, rev: r.updated_ms, meta_json }, tra: { ok: true, luc: now, the: theBai({ ...r, meta_json }) } } }];
}
const L = b.lich && typeof b.lich === 'object' && !Array.isArray(b.lich) ? b.lich : null, cu = rows.find(x => x.ma === b.ma), sai = (loi, chu = '') => tra({ ok: false, loi, chu });
if (!['xoay-thu', 'xoay-luu'].includes(b.viec)) return sai('viec_la');
// Chuyển chiến dịch: mở lượt chuyển trong lịch của dịp mới rồi gọi bot viết từng bài. Bấm lại khi mạng đứt thì không mở thêm lượt nào.
if (b.viec === 'xoay-luu' && b.lam === 'chuyen') {
  const chat = String(b.chat || ''), { map } = cua(chat), nguoi = String(b.ten || '').slice(0, 40), bai = Array.isArray(b.bai) ? b.bai.map(String).slice(0, XV.maxBai) : []; if (!/^X[a-z0-9]{6,12}$/.test(String(b.ma || '')) || !map.size || !laThe(b.tu) || !laDip(String(b.theme || '')) || !['nhap', 'chay'].includes(b.che) || !bai.length) return sai('lenh_la');
  const dang = rows.find(x => x.chat === chat && x.theme === b.theme && dangChuyen(x)); if (dang && dang.chuyen.tu === b.tu && dang.nguoi === nguoi && now - dang.chuyen.luc < 10 * 60e3) return tra(xem(rows));
  const r = moChuyen({ chat, tu: b.tu, theme: b.theme, ids: bai, che: b.che, nguoi, ma: b.ma, web: true }, map, rows, now); if (r.loi) return sai('lich_sai', r.loi); if (!r.x.rev && cu) return sai('lich_moi');
  const y = { ...r.x, rev: dongLich(r.x, now).updated_ms }; return tra(xem([...rows.filter(x => x.ma !== y.ma), y]), { _moi: !r.x.rev, ghi: dongLich(r.x, now), rev: r.x.rev, _goi: { ma: '', act: 'chuyen', id: y.ma, arg: '', chu: '', rev: 0, chat } });
}
// Trang bản cũ không gửi cách xoay: giữ cách đang có, lịch mới thì đúng thứ tự trang gửi.
// Các ô của lịch do trang gửi lên: chỉ nhận đúng dạng, dịp phải có trong lịch dịp, bài phải là bài đã đăng của đúng tài khoản đó.
function docO() {
  if (!L || !Array.isArray(L.gio) || !Array.isArray(L.bai) || L.gio.some(g => typeof g !== 'string') || L.bai.some(i => typeof i !== 'string')) return { loi: 'lenh_la' };
  const theme = String(L.theme || ''), o = { gio: xepGio(L.gio), bai: L.bai, keo: String(L.keo || ''), theme, xep: L.xep === undefined ? cu?.xep || 'tay' : L.xep }, chat = String(cu?.chat || L.chat || ''), { map } = cua(chat); if (L.gio.length !== o.gio.length) return { loi: 'lich_sai', chu: 'Có hai giờ đăng trùng nhau.' };
  if (theme && !laDip(theme) || !map.size || !laXep(o.xep)) return { loi: 'lenh_la' }; const chu = kiemLich(o); if (chu) return { loi: 'lich_sai', chu };
  if (o.bai.some(i => !map.has(i))) return { loi: 'lich_sai', chu: 'Có bài không còn trong danh sách đã đăng. Tải lại trang rồi chọn lại.' };
  return { o: { ...o, ten: String(L.ten || '').replace(/\s+/g, ' ').trim().slice(0, 40) || tenLich(theme) }, chat, map };
}
const ai = String(b.ten || '').slice(0, 40), boRa = (x, d) => ({ ...x, dx: { ...x.dx, bo: [...new Set([...x.dx.bo, ...(Array.isArray(L.bo) ? L.bo.map(String).filter(i => d.map.has(i)) : [])])].filter(i => !x.bai.includes(i)) } }); // bài của dịp mà người soạn thấy nhưng không chọn: không gợi ý lại
const moiTu = (d, ma) => boRa({ ma, chat: d.chat, tt: 'nhap', tiep: '', tu: 0, den: 0, luot: 0, log: [], nguoi: ai, cho: 0, tao: now, rev: 0, dx: docDx(), chuyen: null, hong: false, ...d.o }, d);
if (b.viec === 'xoay-thu') { const d = docO(); if (d.loi) return sai(d.loi, d.chu); const r = cu?.tt === 'chay' ? doiLich(cu, d.o, d.map, now) : batLich(moiTu(d, 'X0'), d.map, now); return r.loi ? sai('lich_sai', r.loi) : tra({ ok: true, den: r.x.den, xep: r.x.xep, bai: vongToi(r.x), ...gonSap(r.sap), nhac: nhacLich(r.x, d.map, r.sap) }); }

const luu = (x, moi = false) => { const y = moi ? x : traLuot(x, cua(x.chat).posts, now); return tra(xem([...rows.filter(x => x.ma !== y.ma), { ...y, rev: dongLich(y, now).updated_ms }]), { _moi: moi, ghi: dongLich(y, now), rev: y.rev, go: moi ? [] : baiCanGo(y, cua(y.chat).posts) }); };
if (!/^X[a-z0-9]{6,12}$/.test(String(b.ma || ''))) return sai('lenh_la');
if (b.lam === 'bat') {
  if (cu && cu.tt !== 'nhap') return cu.tt === 'chay' && cu.nguoi === ai ? tra(xem(rows)) : sai('lich_moi'); // bấm lại sau khi mạng đứt: lịch đã bật rồi, không tạo thêm
  if (cu && (cu.hong || cu.rev !== b.rev)) return sai('lich_moi');
  const d = docO(); if (d.loi) return sai(d.loi, d.chu); const r = batLich(cu ? boRa({ ...doiLich(cu, d.o, d.map, now).x, nguoi: ai }, d) : moiTu(d, b.ma), d.map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x, !cu);
}
if (b.lam === 'nhap' && (!cu || cu.tt === 'nhap')) { // lưu nháp, chưa đăng gì
  if (cu && (cu.hong || cu.rev !== b.rev)) return sai('lich_moi'); const d = docO(); return d.loi ? sai(d.loi, d.chu) : cu ? luu(boRa(doiLich(cu, d.o, d.map, now).x, d)) : luu(moiTu(d, b.ma), true);
}
if (!cu || cu.hong) return sai('khong_thay'); if (cu.rev !== b.rev) return sai('lich_moi');
if (b.lam === 'thoi') return dangChuyen(cu) ? luu(thoiChuyen(cu, now)) : tra(xem(rows)); // dừng viết tiếp, bài đã viết giữ nguyên
if (b.lam === 'huy' && cu.tt === 'nhap') return luu({ ...cu, tt: 'huy' }); // bỏ gợi ý
if (b.lam === 'them' || b.lam === 'khong') { // bài mới của dịp: thêm vào lịch đã có, hoặc thôi không hỏi nữa
  const { map } = cua(cu.chat), cho = baiCho(cu, map, now), ids = Array.isArray(b.bai) ? cho.filter(i => b.bai.includes(i)) : []; if (!['chay', 'dung'].includes(cu.tt) || !ids.length) return sai('lich_moi');
  if (b.lam === 'khong') return luu({ ...cu, dx: { ...cu.dx, bo: [...cu.dx.bo, ...ids] } }); const r = doiLich(cu, themVao(cu, ids, map), map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x);
}
if (b.lam === 'dung' || b.lam === 'huy') return ['chay', 'dung'].includes(cu.tt) ? luu({ ...cu, tt: b.lam }) : sai('lich_moi');
if (b.lam === 'chay') { if (cu.tt === 'chay') return tra(xem(rows)); const r = chayTiep(cu.tt === 'dung' ? cu : { ...cu, log: [] }, cua(cu.chat).map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x); }
if (b.lam === 'doi' && ['chay', 'dung', 'xong', 'huy'].includes(cu.tt)) { const d = docO(); if (d.loi) return sai(d.loi, d.chu); const r = doiLich(cu, d.o, d.map, now); return r.loi ? sai('lich_sai', r.loi) : luu(r.x); }
return sai('lenh_la');
