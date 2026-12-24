// 🗂 Ảnh, clip của bài website (tu-lieu-web.js). Nút: wm|<bài>| mở bảng · t:<mã> chọn hoặc bỏ một tệp · c vào chế độ chọn ảnh chính · d:<mã> đặt ảnh chính, bấm vào clip thì cho clip đó chạy đầu tiên (bấm lần nữa thì thôi) · moi thêm mọi tệp mới · lai chọn lại như gợi ý.
// wu|<bài> cập nhật ảnh, clip của sản phẩm đã lên opalina.vn. Trên web: wm và wu kèm chu = danh sách mã theo đúng thứ tự muốn đăng.
// Ra: ghi = cột cần lưu (null là không đổi), rev/status = mốc phải còn đúng, di = 'len' (đăng tiếp) | 'moi' (gửi bảng ảnh) | 'sua' (sửa tin cũ) | 'chu' (chỉ trả lời).
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, now = Date.now(), id = String(b.draft_id).replace(/W$/i, '') + 'W', dash = !!cfg.dash;
const posts = $('Tệp: đọc bài').all().map(i => i.json).filter(r => r.draft_id && r.chat_id === b.chat_id), row = posts.find(r => r.draft_id === id);
const ra = o => [{ json: { chat_id: b.chat_id, draft_id: id, ghi: null, rev: 0, status: '', di: 'chu', loi: '', reply: '', ...o } }], loi = s => ra({ loi: s, reply: '⚠️ ' + s });
if (!row || !/^web_/.test(row.status)) return loi('Mẫu này chưa có bài website. Mở bản nháp Facebook rồi bấm 🌐 Soạn bài website.');
const lech = dashLech(row); if (lech) return loi(lech);
if (row.status === 'web_cancelled') return loi('Bài web ' + id + ' đã bỏ. Mở bản nháp Facebook rồi bấm nút 🌐 để soạn lại.');
const ket = row.status === 'web_posting' && now - row.updated_ms > 15 * 60e3 && /^https:/.test(row.permalink || '') && /^[1-9]\d*$/.test(row.product_ids || ''); // lượt cập nhật trước hỏng giữa chừng, sản phẩm vẫn đang bán
if (row.status === 'web_posting' && !(ket && b.act === 'wu')) return loi('Bài web ' + id + ' đang được đăng, chờ một chút nhé.');

const P = rdJson(row.product_json, {}) || {}, uv = ungVienWeb({ web: webCuaRow(row), posts, inbox: $input.all().map(i => i.json), now, gia: giaTuBai(P) });
const xem = r => bangTep(r, uv), bang = xem(row), chon = bang.filter(x => x.on).sort((a, c) => a.thu - c.thu).map(x => x.h), [viec, h = ''] = String(b.arg || '').split(':'), mot = bang.find(x => x.h === h);
let kq = null, dau = '', che = viec === 'c' ? 'chinh' : '';
if (dash) { const ds = String(b.brief || '').split(',').map(s => s.trim()).filter(Boolean); if (ds.length) kq = luuTep(row, bang, ds); else if (b.act === 'wm') return loi('Chưa chọn ảnh, clip nào.'); }
else if (b.act === 'wm') {
  if (viec === 't' && mot) { kq = luuTep(row, bang, mot.on ? chon.filter(x => x !== h) : [...chon, h], [h]); dau = (mot.on ? 'Đã bỏ ' : 'Đã thêm ') + mot.nhan.toLowerCase() + '.'; }
  else if (viec === 'd' && mot?.kind === 'photo') { const mo = bang.find(x => x.mo)?.h; kq = luuTep(row, bang, [...(mo ? [mo] : []), h, ...chon.filter(x => x !== h && x !== mo)], [h]); dau = '⭐ Đã đổi ảnh chính.'; }
  else if (viec === 'd' && mot) { // WooCommerce chỉ nhận ảnh làm ảnh đại diện, nên clip được đặt lên trên ảnh chính ở trang sản phẩm
    kq = luuTep(row, bang, mot.mo ? [...chon.filter(x => x !== h), h] : [h, ...chon.filter(x => x !== h)], [h]);
    dau = mot.mo ? '⭐ Trang sản phẩm mở bằng ảnh chính như trước, clip nằm sau.' : '▶️ Clip này sẽ chạy đầu tiên ở trang sản phẩm (tự chạy, tắt tiếng).\nWordPress không nhận clip làm ảnh đại diện, nên ảnh ⭐ vẫn hiện ở danh sách sản phẩm và khi chia sẻ link. Bấm lại số của clip để thôi.';
  }
  else if (viec === 'moi') { const them = bang.filter(x => x.moi).map(x => x.h); if (them.length) { kq = luuTep(row, bang, [...chon, ...them], them); dau = '✅ Đã thêm ' + them.length + ' mục mới.'; } }
  else if (viec === 'lai') { const g = chonTep(uv, {}, []); kq = g.some(m => m.kind === 'photo') ? { media_json: JSON.stringify(g), meta_json: JSON.stringify({ ...metaWeb(row), tl: { bo: [], them: [] }, ...cuTruoc(row, metaWeb(row)) }) } : { loi: 'Chưa có ảnh nào phù hợp để gợi ý.' }; dau = '🪄 Đã chọn lại theo gợi ý.'; }
}
if (kq?.loi && (dash || b.act === 'wu')) return loi(kq.loi);
const doi = kq && !kq.loi && (kq.media_json !== row.media_json || kq.meta_json !== row.meta_json) ? kq : null, sau = doi ? { ...row, ...doi } : row, B = doi ? xem(sau) : bang, dang = row.status === 'web_posted';
const goc = { ghi: doi, rev: row.updated_ms, status: row.status };
if (b.act === 'wu') return dang || ket ? ra({ ...goc, ...(ket ? { ghi: { media_json: sau.media_json, meta_json: sau.meta_json, status: 'web_posted' } } : {}), di: 'len' }) : loi('Bài web ' + id + ' chưa lên opalina.vn. Bấm Đăng lên web thì ảnh và clip đi cùng luôn.');
const tep = tepWeb(sau), tom = demTep(tep), chuaLen = dang && lenDu(sau) === false;
if (dash) return ra({ ...goc, reply: 'Đã lưu ảnh, clip cho bài website: ' + tom + '.' + (dang ? ' Bấm Cập nhật lên opalina.vn để khách thấy.' : '') });

// Bảng chọn trên Telegram: số trên nút trùng với số trên bảng ảnh.
const hien = B.slice(0, WT.bang), soMoi = B.filter(x => x.moi).length, dong = x => (x.on ? '✅' : x.moi ? '🆕' : '⬜') + ' ' + (hien.indexOf(x) + 1) + '. ' + (x.chinh ? '⭐ ' : x.mo ? '▶️ ' : '') + x.nhan + (x.phu ? ', ' + x.phu : '') + (x.tat ? ' · ' + x.tat : x.on && x.inGia ? ' · có in giá' : '') + (x.mo ? ' · chạy đầu tiên' : '') + (x.on && x.vai === 'clip' && /quicktime/.test(x.mime) ? ' · tệp .mov, vài máy có thể không xem được' : '');
const chu = [kq?.loi ? '⚠️ ' + kq.loi : dau, '🗂 ẢNH, CLIP CHO BÀI WEBSITE', '🏷 ' + (P.name || id), 'Sẽ lên web: ' + tom, '', ...hien.map(dong), B.length > hien.length ? '… còn ' + (B.length - hien.length) + ' mục, xem đủ trên content.opalina.vn' : '', '',
  che ? '⭐ Bấm số của ảnh muốn làm ảnh chính (ảnh đại diện).' + (hien.some(x => x.kind !== 'photo') ? '\n▶️ là clip: WordPress không cho clip làm ảnh đại diện. Bấm vào clip thì clip chạy đầu tiên ở trang sản phẩm, còn ảnh ⭐ vẫn là ảnh đại diện.' : '') : 'Bấm số để chọn hoặc bỏ. ⭐ là ảnh chính.' + (soMoi ? ' 🆕 là tệp mới, chưa đưa vào bài.' : ''), chuaLen ? '⚠️ Lựa chọn này chưa lên web. Bấm 🔄 để cập nhật.' : dang ? 'Sản phẩm này đang bán trên web.' : ''].filter((s, i, a) => s || i > 1 && a[i - 1]).join('\n').slice(0, 3900);
const nutTep = hien.map((x, i) => [(che ? (x.chinh ? '⭐ ' : x.kind === 'photo' ? '' : x.mo ? '✅▶️ ' : '▶️ ') : x.on ? '✅ ' : x.moi ? '🆕 ' : '⬜ ') + (i + 1), 'wm|' + id + '|' + (che ? 'd:' : 't:') + x.h]);
while (nutTep.length % 5) nutTep.push(['⠀', 'wm|' + id + '|' + (che ? 'c' : 'x')]); // n8n cần số nút cố định mỗi hàng, ô trống bấm vào chỉ hiện lại bảng
const phu = [che ? ['↩️ Xong ảnh chính', 'wm|' + id + '|x'] : ['⭐ Đổi ảnh chính', 'wm|' + id + '|c'], soMoi ? ['➕ Thêm ' + soMoi + ' mục mới', 'wm|' + id + '|moi'] : ['🪄 Chọn lại như gợi ý', 'wm|' + id + '|lai'], dang ? ['🔄 Cập nhật lên opalina.vn', 'wu|' + id] : row.status === 'web_need' ? ['🌐 Soạn bài website', 'w|' + id] : ['🌐 Xem bài website', 'wv|' + id], ['🖼 Gửi lại bảng ảnh', 'wm|' + id]];
const tinCu = viec ? String(cfg.cq?.message?.message_id || '') : '';
return ra({ ...goc, di: tinCu ? 'sua' : 'moi', sua: tinCu, reply: chu, nut: nutTep, phu, anh: hien.map((x, i) => ({ so: i + 1, key: x.key, kind: x.kind, vai: x.vai })) });
