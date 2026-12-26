// ==== quet.js: bản lưu của lần quét gần nhất (bảng content_quet) và cách ghép phần mới vào. Cần link.js (docJson), gia-web.js (mangWeb) ====
// Mỗi dòng một thứ đã đọc: khoa "b:<mã bài>" loai bai · "c:<mã clip>" loai clip · "s:<mã sản phẩm>" loai sp · "moc" = giờ quét. loai mat = không còn trên Page hay website; giữ dòng, không xóa.
// chu: lời bài, hoặc JSON { p, v } của sản phẩm và các phân loại. luc: giờ bài lên Page, hoặc giờ sản phẩm được sửa lần cuối.
// Trạng thái từng mẫu KHÔNG lưu ở đây: lần nào cũng tính lại từ bản lưu cộng bảng bài của bot, nên quét phần mới hay đọc lại từ đầu đều ra cùng một danh sách.
const QUET = { nghi: 2 * 60e3, the: 30 * 60e3, het: 7 * 864e5, moiTrang: 50, bai: 500, clip: 100 };
const msFb = s => Date.parse(String(s || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) || 0, msWp = s => Date.parse(String(s || '') + 'Z') || 0;
const quetBang = rows => { const m = new Map(); for (const r of rows) { if (!r?.khoa) continue; const cu = m.get(r.khoa); if (!cu || Number(r.updated_ms) >= Number(cu.updated_ms)) m.set(r.khoa, r); } return m; };
const quetLoai = (bang, loai) => [...bang.values()].filter(r => r.loai === loai);
// quet: khong = dùng bản lưu, không hỏi ai · moi = chỉ hỏi phần mới · het = đọc lại từ đầu. fb: có hỏi Facebook không. web: khong, nhe (hỏi mẫu nào vừa sửa), mot (đọc đúng một mẫu).
// goi.quet: luu = có bản lưu là dùng ngay, dù cũ (vừa mở trang) · moi = bấm làm mới · het = đọc lại từ đầu · trống = vừa quét chưa tới 2 phút thì thôi.
function keHoach(bang, { route, goi = {}, now }) {
  const moc = docJson(bang.get('moc')?.chu, {}), tuoi = now - (Number(moc.moi) || 0), khong = { quet: 'khong', fb: false, web: 'khong' }, ra = o => ({ moc: { het: Number(moc.het) || 0, moi: Number(moc.moi) || 0 }, trang: o.quet === 'het' ? 100 : QUET.moiTrang, ...o });
  if (route === 'lay') return ra({ ...khong, web: 'mot' }); // lấy ảnh: đọc đúng mẫu đó, ảnh phải là ảnh đang có trên web
  const co = moc.het > 0 && quetLoai(bang, 'sp').length > 0;
  if (route === 'mau') return ra(co && tuoi < QUET.the ? khong : { quet: 'moi', fb: goi.xem_page === '1', web: 'nhe' });
  if (goi.quet === 'het' || !co || goi.quet !== 'luu' && now - moc.het > QUET.het) return ra({ quet: 'het', fb: true, web: 'nhe' });
  return ra(goi.quet === 'luu' || goi.quet !== 'moi' && tuoi < QUET.nghi ? khong : { quet: 'moi', fb: true, web: 'nhe' });
}
// Website: cổng wp/v2 trả mã và giờ sửa của mọi sản phẩm, rất nhẹ. So với bản lưu ra những mẫu phải đọc lại. Sửa giá, tồn kho, bắt đầu hay hết giảm giá đều làm giờ sửa đổi.
function mauCanDoc(bang, kh, ds) {
  if (kh.web === 'mot') return { hong: false, ids: [kh.sp], sua: {} };
  const sua = ds.some(loiCua) ? {} : Object.fromEntries(ds.filter(p => p?.id && p.modified_gmt).map(p => [p.id, msWp(p.modified_gmt)])), ids = Object.keys(sua).map(Number);
  return { hong: !ids.length, ids: kh.quet === 'het' ? ids : ids.filter(id => { const r = bang.get('s:' + id); return r?.loai !== 'sp' || Number(r.luc) !== sua[id]; }), sua }; // hong: không hỏi được thì đọc cả danh sách như trước
}
const gonSp = p => ({ id: p.id, name: p.name, permalink: p.permalink, images: (p.images || []).map(a => ({ id: a.id, src: a.src, thumbnail: a.thumbnail })), prices: gonGia(p.prices), is_in_stock: p.is_in_stock !== false }), gonGia = g => ({ price: g?.price, regular_price: g?.regular_price, price_range: g?.price_range ? { min_amount: g.price_range.min_amount, max_amount: g.price_range.max_amount } : null, currency_minor_unit: g?.currency_minor_unit });
const loiCua = x => x?.error ? String(x.error.message || x.error) : x?.code && x?.message ? String(x.message) : '';
// Ghép phần vừa đọc vào bản lưu. Trả { products, pl, posts, videos } như thể vừa đọc hết, ghi = các dòng phải ghi lại, loi = câu cho anh đọc.
function ghepQuet({ bang, kh, now, clip = null, trang = null, can = null, sp = null, pl = null }) {
  const moi = new Map(), dat = (khoa, loai, chu, link, luc) => { const c = bang.get(khoa); if (!c || c.loai !== loai || String(c.chu || '') !== chu || String(c.link || '') !== link || Number(c.luc) !== luc) moi.set(khoa, { khoa, loai, chu, link, luc, updated_ms: now }); }, mat = r => moi.set(r.khoa, { khoa: r.khoa, loai: 'mat', chu: '', link: r.link || '', luc: Number(r.luc) || 0, updated_ms: now });
  let loiFb = '', loiWeb = '', ho = false; // ho: lâu quá không quét, phần mới đọc chưa nối tới bài đã lưu
  if (kh.fb) {
    loiFb = [clip, ...(trang || [])].map(loiCua).find(Boolean) || (kh.quet === 'het' && (trang || []).length < QUET.bai / kh.trang && trang?.at(-1)?.paging?.next ? 'đọc chưa hết bài, mới có ' + trang.length + ' trang' : ''); /* lật trang dừng sớm thì phải thấy ngay, đừng coi là đã đọc đủ */ const P = (trang || []).flatMap(t => Array.isArray(t?.data) ? t.data : []), K = Array.isArray(clip?.data) ? clip.data.filter(v => v.published !== false) : [];
    for (const x of P) if (x?.id) dat('b:' + x.id, 'bai', String(x.message || ''), /^https:\/\//.test(x.permalink_url || '') ? x.permalink_url : 'https://www.facebook.com/' + x.id, msFb(x.created_time));
    for (const x of K) if (x?.id) dat('c:' + x.id, 'clip', String(x.description || ''), '', msFb(x.created_time));
    // Trong khoảng vừa đọc mà không còn thấy thì bài đã bị xóa hay ẩn. Facebook báo lỗi hoặc trả lộn thứ tự thì không kết luận gì.
    for (const [dau, loai, ds] of [['b:', 'bai', P], ['c:', 'clip', K]]) { const t = ds.map(x => msFb(x.created_time)), co = new Set(ds.map(x => dau + x.id)); if (loiFb || !t.length || t.some((v, i) => i && v > t[i - 1])) continue; const cu = quetLoai(bang, loai); if (kh.quet === 'moi' && ds.length >= QUET.moiTrang && cu.length && t.at(-1) > Math.max(...cu.map(r => Number(r.luc)))) ho = true; for (const r of cu) if (Number(r.luc) > t.at(-1) && !co.has(r.khoa)) mat(r); }
  }
  if (kh.web === 'nhe') {
    const doc = (sp || []).filter(p => p?.id && p.permalink && p.name), v = mangWeb(pl).filter(x => x?.id && x.parent), hongPl = (pl || []).some(i => loiCua(i?.json ?? i)), thay = new Set(doc.map(p => p.id));
    for (const p of doc) { const con = v.filter(x => Number(x.parent) === Number(p.id)).map(x => ({ id: x.id, parent: x.parent, variation: x.variation, prices: gonGia(x.prices), is_in_stock: x.is_in_stock !== false })); dat('s:' + p.id, 'sp', JSON.stringify({ p: gonSp(p), v: con }), p.permalink, p.prices?.price_range && !con.length && hongPl ? 0 : can.sua[p.id] || 0); } // chưa đọc được phân loại thì lần sau đọc lại
    const canDoc = can.hong || can.ids.length > 0; loiWeb = canDoc ? (sp || []).map(loiCua).find(Boolean) || (can.hong && !doc.length ? 'không trả danh sách sản phẩm' : '') : '';
    // Mẫu có trong danh sách sửa mà cửa hàng không trả về là mẫu đang ẩn: nhớ giờ sửa để lần sau khỏi hỏi lại.
    if (!loiWeb && !can.hong) for (const id of can.ids) if (!thay.has(id)) dat('s:' + id, 'sp', '', '', can.sua[id]);
    const con = can.hong ? thay : new Set(Object.keys(can.sua).map(Number)); if (!loiWeb && con.size) for (const r of quetLoai(bang, 'sp')) if (!con.has(Number(r.khoa.slice(2)))) mat(r);
  }
  const sau = new Map(bang); for (const [k, r] of moi) sau.set(k, r);
  const moc = { ...kh.moc }; if (kh.fb && kh.web === 'nhe' && !loiFb && !loiWeb) { moc.moi = now; if (kh.quet === 'het') moc.het = now; else if (ho) moc.het = Math.min(moc.het, now - QUET.het - 1); /* lần sau đọc lại từ đầu */ moi.set('moc', { khoa: 'moc', loai: 'moc', chu: JSON.stringify(moc), link: '', luc: now, updated_ms: now }); }
  const san = quetLoai(sau, 'sp').map(r => docJson(r.chu, null)).filter(x => x?.p?.id), theoLuc = (loai, n) => quetLoai(sau, loai).sort((a, b) => Number(b.luc) - Number(a.luc)).slice(0, n), iso = r => new Date(Number(r.luc) || 0).toISOString();
  return { products: san.map(x => x.p), pl: phanLoaiWeb(san.flatMap(x => x.v || [])), posts: theoLuc('bai', QUET.bai).map(r => ({ id: r.khoa.slice(2), message: r.chu, created_time: iso(r), permalink_url: r.link })), videos: theoLuc('clip', QUET.clip).map(r => ({ id: r.khoa.slice(2), description: r.chu, created_time: iso(r), published: true })), ghi: [...moi.values()], moc, loiFb, loiWeb };
}
// ==== hết quet.js ====
