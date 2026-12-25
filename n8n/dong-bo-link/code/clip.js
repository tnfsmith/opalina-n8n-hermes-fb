// ==== clip.js: danh sách bài trên Page chưa trỏ tới sản phẩm (nhất là clip), và gợi ý sản phẩm cho từng bài ====
// Bài đi cùng bộ ảnh với bài web thì link.js tự gắn. Clip gửi riêng, clip đăng tay thì không có gì chắc chắn để ghép, nên ở đây chỉ xếp gợi ý, anh bấm chọn mới sửa.
const LOAI = [['nhan', /(?<!\p{L})nhẫn(?!\p{L})/iu, /#nhan(?:bac|nu|$)/i], ['tai', /(?:bông|hoa|khuyên|lên) tai(?!\p{L})|bông nụ/iu, /#(?:bongtai|hoatai)/i], ['mat', /mặt dây/iu, /#matday/i], ['co', /(?<!mặt\s)dây chuyền|vòng cổ(?!\s*tay)/iu, /#daychuyen/i], ['tay', /lắc tay|vòng tay|chiếc lắc/iu, /#(?:lactay|vongtay)/i]];
const CHUNG = new Set('bạc s925 xi bạch kim li ngọc trai biển nữ thiên nhiên thời trang thiết kế sắc viền đá và mini thanh lịch dễ phối đồ tôn vẻ đẹp cá tính nhẫn bông tai nụ mặt dây chuyền lắc tay đính hình'.split(' ')), MAU = new Set('đen trắng hồng vàng xanh đỏ tím cam nâu'.split(' '));
const giaiMa = s => String(s || '').replace(/&#0?38;|&amp;/g, '&').replace(/&#8211;/g, '–').replace(/&#8217;/g, '’'), tu = s => String(s || '').toLowerCase().normalize('NFC').match(/[\p{L}\d]+/gu) || [], cat = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return [...s].length > n ? [...s].slice(0, n - 1).join('').trim() + '…' : s; };
const loaiCua = s => { const t = chuanMon(s), than = t.replace(/#\S+/g, ' '), a = LOAI.filter(l => l[1].test(than)); return new Set((a.length ? a : LOAI.filter(l => l[2].test(t))).map(l => l[0])); };
const tenGon = p => giaiMa(p.name).split(/ – | - /)[0].trim();
// Page có 600 bài, web có gần 40 mẫu: tách từ một lần cho mỗi lời, mỗi tên rồi nhớ lại, không thì một lượt so mất gần nửa phút trên n8n thật.
const nho = f => { const m = new Map(); return k => { let v = m.get(k); if (v === undefined) { if (m.size > 4000) m.clear(); v = f(k); m.set(k, v); } return v; }; };
const loaiNho = nho(loaiCua), chuNho = nho(loi => { const co = tu(loi.replace(/https?:\/\/\S+/g, ' ')); return { co: new Set(co), cap: new Set(co.slice(1).map((w, i) => co[i] + ' ' + w)) }; }), tenNho = nho(name => { const ten = tu(giaiMa(name)); return { ten, co: new Set(ten), rieng: [...new Set(tu(tenGon({ name })).filter(w => !CHUNG.has(w) && !/^\d+$/.test(w)))], loai: loaiCua(giaiMa(name)) }; });
const nangNho = new WeakMap(), nangCua = ds => { let f = nangNho.get(ds); if (!f) { const cs = ds.map(x => tenNho(String(x.name)).co); f = nho(w => Math.log((ds.length + 1) / (cs.filter(c => c.has(w)).length + 0.5))); nangNho.set(ds, f); } return f; };
// Điểm giống 0…1 giữa lời bài và tên sản phẩm, từ hiếm nặng hơn. moTa: ghi chú lúc soạn; có nêu loại hàng thì tin ghi chú, vì lời bài hay nhắc món khác để phối đồ. rieng: từ riêng trong phần tên trước dấu gạch, không tính chất liệu và màu bạc. nguoc: cùng món nhưng khác màu (xà cừ trắng và xà cừ đen).
function doGiong(loi, p, ds, moTa = '') {
  const chu = chuNho(String(loi || '')), { ten, rieng, loai: lp } = tenNho(String(p.name)), nang = nangCua(ds), cap = (a, b) => chu.cap.has(a + ' ' + b);
  const nguoc = ten.some((w, i) => i && MAU.has(w) && !cap(ten[i - 1], w) && [...MAU].some(m => m !== w && cap(ten[i - 1], m))), tong = rieng.reduce((s, w) => s + nang(w), 0), lm = loaiNho(String(moTa || '')), lt = lm.size ? lm : loaiNho(String(loi || ''));
  return { diem: tong ? rieng.filter(w => chu.co.has(w)).reduce((s, w) => s + nang(w), 0) / tong : 0, rieng: rieng.length > 0, nguoc, loai: !lt.size || [...lp].some(x => lt.has(x)) };
}
// Ghi chú nêu rõ mẫu có trên web mà sản phẩm đang gắn không trùng từ riêng nào: nhiều khả năng gắn nhầm (lắc tay cỏ bốn lá xà cừ trắng trỏ sang lắc tay đính bướm).
const khacHan = (moTa, g, p, ds) => Boolean(moTa && g.rieng && doGiong(moTa, p, ds).diem === 0 && ds.some(x => x.id !== p.id && doGiong(moTa, x, ds).diem >= 0.25));
const dungLa = g => g.loai && !g.nguoc && g.diem >= 0.45;
// Tên để anh nhận ra bài: ghi chú lúc soạn, không có thì câu đầu của lời bài (bỏ các dòng giá, dòng SALE).
// Chất liệu mẫu nào cũng giống nhau nên bỏ khỏi tên, để chỗ cho phần khác nhau (xà cừ trắng, xà cừ đen).
const tenBai = (chu, notes) => cat([...String(notes || '').split('\n').map(s => s.replace(/https?:\/\/\S+/g, '').trim()).filter(s => tu(s).length >= 3), ...String(chu || '').split('\n').map(s => s.trim()).filter(s => tu(s).length >= 3 && !/SALE|GIẢM|giá gốc|chỉ còn|trọn bộ|\d{3}đ|https?:|hotline|zalo|OPALINA PEARL/i.test(s)), String(chu || '').trim().split('\n')[0]].find(Boolean)?.replace(/\s*(?:bạc\s*)?s?925\s*|\s*xi bạch kim\s*/giu, ' ') || 'Bài không có chữ', 44);
// tt: chua = chưa có link sản phẩm, lech = đang trỏ sang mẫu khác loại, khác màu hoặc khác hẳn ghi chú, co = đã có link.
function dsBai({ videos, rows, products, site }) {
  const theo = new Map(rows.filter(r => r.fb_post_id && !/W$/i.test(r.draft_id)).map(r => [r.fb_post_id, r])), link = new Map(products.map(p => [gonLink(p.permalink), p]));
  const mot = (fb_id, chu, luc, clip, r, anh = '') => { const L = linkDangIn(chu, site), moTa = r?.notes || '', loi = String(chu || '') + '\n' + moTa, p = link.get(gonLink(L.link)), g = p && doGiong(loi, p, products, moTa); return { fb_id, clip, luc, chu: String(chu || ''), loi, moTa, ten: tenBai(chu, r?.notes), dong: L.dong, link: L.link, anh, sp: p?.id || 0, tt: !L.link ? 'chua' : p && (!g.loai || g.nguoc || khacHan(moTa, g, p, products)) ? 'lech' : 'co' }; };
  const ds = videos.filter(v => v?.id && v.published !== false).map(v => mot(String(v.id), v.description, Date.parse(String(v.created_time || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) || 0, true, theo.get(String(v.id)), anhFb(v))), da = new Set(ds.map(b => b.fb_id));
  for (const r of rows) if (r.status === 'posted' && /_/.test(r.fb_post_id || '') && !da.has(r.fb_post_id) && !docJson(r.meta_json, {})?.lk?.mat) ds.push(mot(r.fb_post_id, r.caption, Number(r.updated_ms), false, r));
  const uu = { lech: 0, chua: 1, co: 2 }; return ds.sort((a, b) => (uu[a.tt] === 2) - (uu[b.tt] === 2) || b.luc - a.luc);
}
const nut = (chu, du_lieu) => ({ row: { buttons: [{ text: chu, additionalFields: { callback_data: du_lieu } }] } });
const ngay = ms => { const d = new Date(ms + 7 * 3600e3), p = v => String(v).padStart(2, '0'); return ms ? p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + (d.getUTCFullYear() < new Date(Date.now() + 7 * 3600e3).getUTCFullYear() ? '/' + d.getUTCFullYear() : '') : '?'; }, xemBai = b => 'https://www.facebook.com/' + b.fb_id;
// Mỗi tin tối đa 8 hàng nút, khớp với "TG: chọn mẫu 1…8" của bot.
function menuBai(ds, trang = 0, now = Date.now()) {
  if (!ds.length) return { reply: 'Chưa đọc được bài nào trên Page. Thử lại sau vài phút.' };
  const moi = 7, so = Math.ceil(ds.length / moi), tr = Math.min(Math.max(0, trang | 0), so - 1), gan = b => b.luc > now - 90 * 864e5, chua = ds.filter(b => b.tt === 'chua' && gan(b)).length, cuHon = ds.filter(b => b.tt === 'chua' && !gan(b)).length, lech = ds.filter(b => b.tt === 'lech').length;
  return { reply: '🔗 GẮN LINK SẢN PHẨM VÀO BÀI TRÊN PAGE\n' + (chua || lech ? '3 tháng qua: ' + [chua && chua + ' bài chưa có link sản phẩm', lech && lech + ' bài có vẻ trỏ nhầm mẫu (⚠️)'].filter(Boolean).join(', ') : 'Bài 3 tháng qua đều đã có link sản phẩm') + (cuHon ? '. Clip cũ hơn nằm ở các trang sau' : '') + '. Bài có ✅ là đã có link, vẫn đổi được.\n👇 Bấm bài cần gắn, rồi bấm sản phẩm.',
    ban_phim: { rows: [...ds.slice(tr * moi, (tr + 1) * moi).map(b => nut((b.tt === 'co' ? '✅ ' : b.tt === 'lech' ? '⚠️ ' : '') + (b.clip ? '🎬 ' : '🖼 ') + ngay(b.luc) + ' · ' + b.ten, 'lk|' + b.fb_id)), ...(so > 1 ? [nut(tr + 1 < so ? '▶️ Xem tiếp (' + (tr + 2) + '/' + so + ')' : '⏮ Về đầu danh sách', 'lk||' + (tr + 1) % so)] : [])] } };
}
function menuMau(b, products, trang = 0) {
  if (!b) return { reply: 'Không thấy bài này trên Page, có thể đã xóa. Gõ /link để mở lại danh sách.' };
  const xep = products.map(p => ({ p, g: doGiong(b.loi, p, products, b.moTa) })).sort((x, y) => dungLa(y.g) - dungLa(x.g) || (y.g.loai && !y.g.nguoc) - (x.g.loai && !x.g.nguoc) || y.g.diem - x.g.diem || y.p.id - x.p.id), moi = 6, so = Math.max(1, Math.ceil(xep.length / moi)), tr = Math.min(Math.max(0, trang | 0), so - 1);
  if (!xep.length) return { reply: 'Không đọc được danh sách sản phẩm trên opalina.vn. Thử lại sau vài phút.' };
  return { reply: (b.clip ? '🎬 CLIP ' : '🖼 BÀI ') + ngay(b.luc) + '\n' + cat(b.chu.replace(/#\S+/g, ''), 220) + '\n' + xemBai(b) + '\n\nĐang ghi: ' + (b.link || 'trang chủ, chưa có link sản phẩm') + '\n👇 Bấm đúng sản phẩm, bot sửa link trên Page ngay.' + (tr === 0 && xep.some(x => dungLa(x.g)) ? ' ⭐ là mẫu giống lời bài nhất.' : ''),
    ban_phim: { rows: [...xep.slice(tr * moi, (tr + 1) * moi).map(({ p, g }) => nut((p.id === b.sp ? '✅ ' : dungLa(g) ? '⭐ ' : '') + cat(tenGon(p), 52), 'lk|' + b.fb_id + '|' + p.id)), ...(so > 1 ? [nut(tr + 1 < so ? '▶️ Mẫu khác (' + (tr + 2) + '/' + so + ')' : '⏮ Về đầu danh sách mẫu', 'lk|' + b.fb_id + '|p' + (tr + 1) % so)] : []), nut('⬅️ Chọn bài khác', 'lk||0')] } };
}
// Vừa đăng một mẫu lên web: bài nào trên Page chưa có link mà lời bài giống mẫu này thì hỏi, tối đa 3 bài.
const hoiClip = (ds, p, products) => ds.filter(b => b.tt !== 'co' && gonLink(b.link) !== gonLink(p.permalink)).map(b => ({ b, g: doGiong(b.loi, p, products, b.moTa) })).filter(x => dungLa(x.g)).sort((x, y) => y.g.diem - x.g.diem).slice(0, 3).map(({ b }) => ({ reply: '🔗 Bài này trên Page có phải mẫu vừa lên web không?\n' + (b.clip ? '🎬 Clip ' : '🖼 Bài ảnh ') + ngay(b.luc) + ' · ' + b.ten + '\n' + xemBai(b) + '\n\nMẫu: ' + tenGon(p) + '\n' + p.permalink, dung: 'lk|' + b.fb_id + '|' + p.id, khac: 'lk|' + b.fb_id }));
// Dữ liệu cho màn Gắn link của content.opalina.vn: cùng danh sách, cùng gợi ý với bot. anh = khung hình clip do Facebook trả; key = ảnh hay clip trong kho của bài do bot đăng.
const anhFb = v => { const ds = (v?.format || []).filter(f => /^https:/.test(f?.picture || '')).sort((a, b) => a.width - b.width); return (ds.find(f => Math.min(f.width, f.height) >= 300) || ds.at(-1))?.picture || (/^https:/.test(v?.picture || '') ? v.picture : ''); };
const choWeb = (ds, products, rows) => {
  const theo = new Map(rows.filter(r => r.fb_post_id && !/W$/i.test(r.draft_id)).map(r => [r.fb_post_id, r]));
  return { bai: ds.map(b => { const r = theo.get(b.fb_id), m = docJson(r?.media_json, []) || [], tep = m.find(x => x?.kind === 'photo') || m[0];
    return { id: b.fb_id, clip: b.clip, luc: b.luc, ten: b.ten, chu: cat(b.chu.replace(/#\S+/g, ''), 420), dong: b.dong, link: b.link, sp: b.sp, tt: b.tt, anh: b.anh || '', key: tep?.key || '', kieu: tep?.kind || '', bai: r?.draft_id || '', goiY: b.tt === 'co' ? [] : products.map(p => ({ id: p.id, g: doGiong(b.loi, p, products, b.moTa) })).filter(x => dungLa(x.g)).sort((x, y) => y.g.diem - x.g.diem).slice(0, 3).map(x => x.id) }; }),
    sp: products.map(p => ({ id: p.id, ten: tenGon(p), day: giaiMa(p.name), link: p.permalink, anh: p.images?.[0]?.thumbnail || p.images?.[0]?.src || '', gia: Math.round(Number(p.prices?.price) / 10 ** (Number(p.prices?.currency_minor_unit) || 0)) || 0 })).sort((a, b) => b.id - a.id) };
};
// ==== hết clip.js ====
