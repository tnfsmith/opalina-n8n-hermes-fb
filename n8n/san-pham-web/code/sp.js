// ==== sp.js: sản phẩm opalina.vn nào chưa đăng lên Page, và bộ ảnh lấy từ sản phẩm. Cần cheo.js, link.js, clip.js, gia-web.js ====
// tt: chua = chưa có bài nào · nghi = chưa có bài nào gắn đúng sản phẩm, nhưng trên Page hoặc trong bot có bài giống mẫu này · lay = đã lấy về bot, chưa soạn · soan = có bản nháp · hen = đang hẹn giờ · co = đã đăng.
// Giá đang bán, giá gốc, mức giảm đọc bằng gia-web.js như lúc bot soạn bài. ghi: giá này là của phân loại nào ("mặt dây").
const spGia = (p, pl) => { const g = giaWeb(p, pl); return { gia: g.price, goc: g.regular, giam: g.regular ? Math.round((g.regular - g.price) * 100 / g.regular) : 0, tu: g.range, ghi: g.ghi || '' }; };
const spTien = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ', spGiaChu = x => x.gia ? (x.tu ? 'từ ' : '') + spTien(x.gia) + (x.ghi || x.goc ? ' (' + [x.ghi, x.goc && 'giá gốc ' + spTien(x.goc) + ', đang giảm ' + x.giam + '%'].filter(Boolean).join(', ') + ')' : '') : 'chưa có giá';
const spAnh = p => (p.images || []).filter(a => /^https:\/\/(?:www\.)?opalina\.vn\/.+\.(?:jpe?g|png|webp)$/i.test(a?.src || '') && Number(a.id) > 0);
// Bộ đã lấy của một sản phẩm: media_group "web:sp<số sản phẩm>-<lần>". Tiền tố web: để dùng chung luật với bộ tải từ content.opalina.vn.
const spNhom = (id, lan) => 'web:sp' + id + '-' + lan, spLan = r => (String(r.media_group || '').match(/^web:sp(\d+)-(\d+)$/) || []).slice(1).map(Number);
function spBo(inbox, chat) { // số sản phẩm → bộ đang chờ soạn trong chat
  const m = new Map(); for (const r of inbox) { const [id] = spLan(r); if (!id || chat && String(r.chat_id) !== String(chat) || !['photo', 'video'].includes(r.kind) || r.used_by && r.used_by !== 'menu') continue; const cu = m.get(id); if (!cu || r.used_by === 'menu' && !cu.menu || !cu.menu && r.id < cu.id) m.set(id, { id: r.id, menu: r.used_by === 'menu', chat: String(r.chat_id) }); }
  return m;
}
const chuanChu = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 160);
function dsSanPham({ products, pl, rows, inbox = [], videos = [], posts = [], site, chat = '' }) {
  const cheo = lapCheo(rows), bai = dsBai({ videos, rows, products, site }), lech = bai.filter(b => b.tt === 'lech'), lechFb = new Set(lech.map(b => b.fb_id)), lechChu = new Set(lech.map(b => chuanChu(b.chu))), lechBai = new Set(rows.filter(r => lechFb.has(r.fb_post_id)).map(r => r.draft_id)); // bài gắn nhầm mẫu không được tính cho sản phẩm nó đang trỏ tới
  // Bài trong bảng mà ghi chú nói rõ là mẫu khác (lắc tay xà cừ đen lại gắn dây chuyền đính bướm) cũng không tính.
  const theoId = new Map(products.map(p => [String(p.id), p])); for (const r of rows) { const p = !/W$/i.test(r.draft_id || '') && r.notes && theoId.get(cheoSp(r)[0]); if (!p || cheoSp(r).length > 1) continue; const g = doGiong(r.caption + '\n' + r.notes, p, products, r.notes); if (!g.loai || g.nguoc || khacHan(r.notes, g, p, products)) lechBai.add(r.draft_id); }
  const theoLink = new Map(products.map(p => [gonLink(p.permalink), p.id])), cuaBot = new Map(rows.filter(r => r.fb_post_id && !/W$/i.test(r.draft_id)).map(r => [r.fb_post_id, r])), ro = new Map(), chuaRo = [], da = new Set();
  const page = [...posts.filter(x => x?.id && x.message).map(x => ({ id: String(x.id), chu: String(x.message), luc: Date.parse(String(x.created_time || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) || 0, fb: /^https:\/\//.test(x.permalink_url || '') ? x.permalink_url : 'https://www.facebook.com/' + x.id })), ...bai.map(b => ({ id: b.fb_id, chu: b.chu, luc: b.luc, fb: xemBai(b) }))];
  for (const b of page) {
    const k = chuanChu(b.chu); if (!k || da.has(k)) continue; da.add(k);
    const r = cuaBot.get(b.id), la = lechFb.has(b.id) || lechChu.has(k), ids = la ? [] : [...new Set((b.chu.match(/https?:\/\/(?:www\.)?opalina\.vn\/san-pham\/[\w\-./%]+/gi) || []).map(u => theoLink.get(gonLink(u))).filter(Boolean))];
    if (ids.length) { for (const id of ids) if (!ro.has(id) || ro.get(id).luc < b.luc) ro.set(id, b); } else if (!r || la || !cheoSp(r).length) chuaRo.push({ ...b, moTa: r?.notes || '' });
  }
  // Bản nháp, bài hẹn giờ trong bot chưa gắn sản phẩm web nào cũng so chữ như bài đăng tay.
  for (const r of rows) if (r.chat_id !== 'test' && !/W$/i.test(r.draft_id || '') && ['review', 'scheduled', 'posting', 'failed'].includes(r.status) && !r.fb_post_id && !cheoSp(r).length) chuaRo.push({ id: r.draft_id, chu: String(r.caption || ''), moTa: r.notes || '', luc: Number(r.updated_ms) || 0, fb: '', bai: r.draft_id });
  // Bài không có link: chỉ nghi cho mẫu giống nhất, để anh tự xem, không tự kết luận.
  const nghi = new Map();
  for (const b of chuaRo) { const g = products.map(p => ({ p, g: doGiong(b.chu + '\n' + b.moTa, p, products, b.moTa) })).filter(x => dungLa(x.g)), cao = Math.max(0, ...g.map(x => x.g.diem)); for (const x of g) if (x.g.diem === cao && (!nghi.has(x.p.id) || nghi.get(x.p.id).diem < cao)) nghi.set(x.p.id, { ...b, diem: cao }); }
  const bo = spBo(inbox, chat);
  return products.map(p => {
    const c = cheo.sp(p.id, lechBai), tren = ro.get(p.id), n = nghi.get(p.id), b = bo.get(p.id), tt = c.tt === 'co' || tren ? 'co' : c.tt !== 'chua' ? c.tt : b ? 'lay' : n ? 'nghi' : 'chua', xem = tt === 'nghi' ? n : tt === 'co' && c.tt !== 'co' ? tren : null;
    return { id: p.id, ten: tenGon(p), day: giaiMa(p.name), link: p.permalink, anh: p.images?.[0]?.thumbnail || p.images?.[0]?.src || '', nAnh: spAnh(p).length, ...spGia(p, pl), con: p.is_in_stock !== false, tt, bai: ['co', 'hen', 'soan'].includes(c.tt) ? c.id : xem?.bai || '', fb: xem?.fb || c.link || '', fbTen: xem ? tenBai(xem.chu, xem.moTa) : '', fbLuc: xem?.luc || 0, bo: tt === 'lay' ? String(b.id) : '', chat: tt === 'lay' ? b.chat : '' };
  }).sort((a, b) => b.id - a.id);
}
const SP_TT = { chua: 'chưa đăng Page', nghi: 'có thể đã có bài', lay: 'đã lấy về bot, chưa soạn', soan: 'đang có bản nháp', hen: 'đang hẹn giờ', co: 'đã có trên Page' };
// Bot: danh sách sản phẩm chưa đăng, mỗi trang 7 mẫu. Mẫu có thể đã có bài đứng sau, có dấu ⚠️.
function menuSp(ds, trang = 0) {
  const chua = ds.filter(x => ['chua', 'lay'].includes(x.tt)), nghi = ds.filter(x => x.tt === 'nghi'), het = [...chua, ...nghi], moi = 7, so = Math.max(1, Math.ceil(het.length / moi)), tr = Math.min(Math.max(0, trang | 0), so - 1);
  if (!het.length) return { reply: '✅ Mọi sản phẩm trên opalina.vn đều đã có bài trên Page hoặc bản nháp trong bot.' };
  return { reply: '🛍 SẢN PHẨM OPALINA.VN CHƯA ĐĂNG LÊN PAGE\n' + chua.length + '/' + ds.length + ' sản phẩm chưa có bài nào' + (nghi.length ? ', thêm ' + nghi.length + ' mẫu có thể đã có bài (⚠️)' : '') + '.\n👇 Bấm mẫu muốn làm: bot cho xem giá, link, rồi lấy ảnh về để soạn bài.',
    ban_phim: { rows: [...het.slice(tr * moi, (tr + 1) * moi).map(x => nut((x.tt === 'nghi' ? '⚠️ ' : x.tt === 'lay' ? '📥 ' : '') + cat(x.ten, 40) + ' · ' + (x.gia ? spTien(x.gia) : 'chưa có giá'), 'sp|' + x.id + (x.tt === 'nghi' ? '|n' : ''))), ...(so > 1 ? [nut(tr + 1 < so ? '▶️ Xem tiếp (' + (tr + 2) + '/' + so + ')' : '⏮ Về đầu danh sách', 'sp||' + (tr + 1) % so)] : [])] } };
}
function theSp(x) {
  if (!x) return { reply: 'Không thấy sản phẩm này trên opalina.vn, có thể đã ẩn. Gõ /chuafb để mở lại danh sách.' };
  const co = ['co', 'hen', 'soan'].includes(x.tt), ghi = { nghi: x.bai ? '⚠️ Trong bot có bài chưa đăng giống mẫu này, bấm mở xem thử.' : '⚠️ Trên Page có bài giống mẫu này, anh xem thử: ' + x.fb, co: '✅ Đã đăng Page' + (x.fb ? ': ' + x.fb : ''), hen: '🗓 Mẫu này đang có bài hẹn giờ.', soan: '📝 Mẫu này đang có bản nháp trong bot.', lay: '📥 Đã lấy ảnh về bot, chưa soạn.' }[x.tt] || '🆕 Chưa có bài nào trên Page.';
  return { reply: '🛍 ' + x.day + '\n💰 ' + spGiaChu(x) + (x.con ? '' : ' · ĐANG HẾT HÀNG') + '\n🖼 ' + x.nAnh + ' ảnh trên web\n🔗 ' + x.link + '\n' + ghi, ban_phim: { rows: [...(x.bai ? [nut('👁 Mở bài đang có', 'v|' + x.bai)] : []), ...(x.nAnh ? [nut(co ? '♻️ Vẫn lấy ảnh, soạn bài mới' : '✍️ Lấy ảnh về và soạn bài', 'sp|' + x.id + '|lay')] : []), nut('⬅️ Danh sách chưa đăng', 'sp||0')] } };
}
// Một lần lấy = ảnh của sản phẩm (tối đa maxPhotos) và một dòng tên kèm link. Bấm hai lần liền nhau ra cùng số tin (msg_id) nên vẫn chỉ có một bộ.
function boMoi(p, { inbox, chat, toiDa, now }) {
  const cua = inbox.filter(r => String(r.chat_id) === String(chat) && spLan(r)[0] === p.id), dang = spBo(cua, chat).get(p.id); if (dang) return { bo: String(dang.id) };
  if (cua.some(r => /^busy:/.test(r.used_by || ''))) return { loi: 'dang_ban' };
  const anh = spAnh(p).slice(0, toiDa), lan = Math.max(0, ...cua.map(r => spLan(r)[1])) + 1, d = new Date(now + 7 * 3600e3), thang = d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); if (!anh.length) return { loi: 'khong_anh' };
  const dong = i => ({ chat_id: String(chat), msg_id: chat + ':' + (9e12 + p.id * 1e5 + lan % 900 * 100 + i), media_group: spNhom(p.id, lan), used_by: '', created_ms: now });
  return { anh: anh.map((a, i) => ({ ...dong(i), kind: 'photo', text: '', url: a.src, r2_key: 'inbox/' + thang + '/sp' + p.id + '-' + a.id + '.' + a.src.split('.').pop().toLowerCase().replace('jpeg', 'jpg') })), chu: { ...dong(90), kind: 'link', text: giaiMa(p.name) + '\n' + p.permalink, r2_key: '', mime: '', bytes: 0, ma_file: '' } };
}
// ==== hết sp.js ====
