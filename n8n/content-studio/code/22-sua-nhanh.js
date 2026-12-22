// Sửa nhanh bản nháp, không gọi model viết: 💸 giá và ưu đãi (km), ↩️ bản trước (z), ♻️ dùng lại (kn), ✏️ gỡ lịch (u), 👁 mở bài (v).
// Kết quả đi tiếp vào "Ảnh: chuẩn bị" (dựng bìa nếu cần) hoặc thẳng tới xem trước. Mỗi lần sửa đều giữ bản cũ trong meta.ls.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, row = $('Sửa: đọc bài').first().json || {}, now = Date.now();
const out = o => [{ json: o }], bao = reply => out({ _route: 'bao', chat_id: b.chat_id, reply });
if (!row.draft_id || row.chat_id !== b.chat_id || /^web_/.test(row.status)) return bao('Không tìm thấy bài ' + (b.draft_id || '') + '. Gửi /kho để xem các bài đang có.');
const M = docMeta(row), xem = (...w) => out({ ...row, _route: 'xem', _warn: w });
if (b.act === 'v') return xem();

// Sản phẩm trên web: lấy giá mới nhất; mẫu vừa được đăng web từ bot thì gắn luôn link.
const web = $('Sửa: đọc bài web').isExecuted ? $('Sửa: đọc bài web').first().json || {} : {}, W = web.status === 'web_posted' && web.product_ids ? rdJson(web.product_json, {}) : null;
const live = ($('Sửa: giá web').isExecuted ? $('Sửa: giá web').all() : []).flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.prices).map(p => { const r = p.prices.price_range, price = Number(r?.min_amount || p.prices.price || 0), regular = Number(p.prices.regular_price || 0); return { id: p.id, price, regular: regular > price ? regular : 0, range: !!r && r.min_amount !== r.max_amount, link: p.permalink, con: p.is_in_stock !== false }; });
let sp = rdJson(row.product_json, []); if (!sp.length && W) sp = [{ id: Number(web.product_ids), name: W.name, price: W.sale || W.regular, regular: W.sale ? W.regular : 0, range: false, link: web.permalink }];
const het = []; sp = sp.map(p => { const l = live.find(x => x.id === p.id); if (!l) return p; if (!l.con) het.push('Mẫu ' + p.name + ' đang HẾT HÀNG trên web.'); return { ...p, price: l.price || p.price, regular: l.regular, range: l.range, link: l.link || p.link }; });
const cung = { product_json: JSON.stringify(sp), product_ids: sp.map(p => p.id).join(',') };
// Tính lại ưu đãi + ghép lại bài từ thân bài đang có
function dung(base, notes, meta, warn = []) {
  const { nhac, ...ud } = docUuDai(notes, sp[0] || null), m = { ...meta, ud: ud.ma || ud.thu || ud.an ? ud : null, uk: khoaUuDai(ud), cau: ud.ma && ud.ma === meta.ud?.ma ? meta.cau : '' };
  let theme = base.theme || ''; if (ud.dip && isPair(base.image_mode) && THEME_KIT[ud.dip] && (!theme || theme === 'light' || theme === meta.ud?.dip)) theme = ud.dip;
  const r = { ...base, theme, notes }; return { ...r, caption: dungBai(m, r, cfg), meta_json: JSON.stringify(m), _warn: [...warn, ...het, ...nhac] };
}
const sua = { _route: 'anh', _revision: row.updated_ms, updated_ms: now };

if (b.act === 'kn') { // bản nháp mới từ bất kỳ bản nào (đã đăng, đã lưu, đang hẹn, đã hủy); bản cũ giữ nguyên
  const d = new Date(now + 7 * 3600e3), p = (v, n = 2) => String(v).padStart(n, '0'), id = 'D' + p(d.getUTCFullYear() % 100) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + p(d.getUTCHours()) + p(d.getUTCMinutes()) + 'c' + p(d.getUTCSeconds()) + p(Math.floor(now % 1000 / 10));
  const [dd, mm] = (M.ud?.den || '').split('/').map(Number), han = dd ? Date.UTC(d.getUTCFullYear(), mm - 1, dd + 1) - 7 * 3600e3 : 0, cu = han && han < now && now - han < 200 * 86400e3 ? ['Ưu đãi cũ đã hết hạn ' + M.ud.den + '. Bấm 💸 để đổi trước khi đăng.'] : [];
  const moi = { ...row, ...cung, draft_id: id, status: 'review', schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0, created_ms: now, updated_ms: now };
  return out({ ...dung(moi, row.notes, { ...M, tu: row.draft_id, an: false, ls: [] }, ['Bản nháp mới tạo từ ' + row.draft_id + ', bản đó vẫn giữ nguyên. Nên đổi câu mở (♻️), bìa hoặc ưu đãi để không trùng bài cũ.', ...cu]), _route: 'anh', _revision: null });
}
if (b.act === 'u') return row.status === 'scheduled' ? out({ ...row, ...sua, _cu: 'scheduled', status: 'review', schedule_ms: 0, _warn: ['Đã gỡ lịch. Sửa xong nhớ hẹn giờ lại.'] }) : xem();
if (row.status !== 'review' || row.fb_post_id) return xem(row.status === 'scheduled' ? 'Bài đang hẹn giờ. Bấm ✏️ Gỡ lịch để sửa rồi đổi.' : 'Bài này đã đóng nên không sửa trực tiếp. Bấm ♻️ Dùng lại để có bản nháp mới rồi đổi.');

if (b.act === 'z') {
  if (!M.ls.length) return xem('Chưa có bản nào trước đó. Bot giữ 5 bản gần nhất sau mỗi lần viết lại hoặc đổi ưu đãi.');
  // Xoay vòng: bản đang xem được cất lại, bấm tiếp sẽ lùi tiếp rồi quay về, không mất bản nào.
  const ls = [...M.ls], c = ls.pop(), m = { ...M, than: c.than, the: c.the, ud: c.ud, uk: c.uk, cau: c.cau, giong: c.giong, ls: [chupBan(M, row), ...ls] };
  const r = { ...row, notes: c.n ?? row.notes, theme: c.th ?? row.theme, image_mode: c.im || row.image_mode, product_ids: c.pi ?? row.product_ids, product_json: c.pj || row.product_json };
  return out({ ...r, caption: dungBai(m, r, cfg), meta_json: JSON.stringify(m), ...sua, _warn: ['Đã lấy lại bản ' + (c.t ? 'lúc ' + gioChu(c.t) : 'trước') + '. Bấm ↩️ lần nữa để xem bản khác.'] });
}

// 💸 Giá và ưu đãi
const ud = docUuDai(row.notes, sp[0] || null), nay = M.ud || ud;
if (!b.arg && !b.brief) {
  const gia = giaChu(nay), ten = tenUuDai(nay, row.theme);
  return out({ _route: 'menu', chat_id: b.chat_id, draft_id: row.draft_id, reply: '💸 GIÁ VÀ ƯU ĐÃI · BẢN NHÁP ' + row.draft_id + '\nĐang ghi: ' + ([ten, nay?.an ? 'ẩn giá' : gia, nay?.den && 'đến ' + nay.den].filter(Boolean).join(' · ') || 'chưa có giá') +
    '\n\nGõ trả lời tin này một dòng, ví dụ:\n• sale 30% 3tr\n• flash sale 20% 2tr5 đến 31/12\n• giá gốc 3tr9 còn 3tr\n• nhãn “Quà cuối năm” 15% 1tr8\nSố tiền là giá thu về, khách trả đúng số đó. Giá niêm yết tự cộng thêm phần trăm.\n\nHoặc bấm nhanh, giữ giá đang có:' });
}
let dong = String(b.brief || '').trim();
if (!dong) {
  const giu = nay?.thu && !nay.tuWeb ? nay : null, k = b.arg, nhan = chuNhan(k);
  if (/^p\d{1,2}$/.test(k)) { if (!nay?.thu) return bao('Chưa có giá để tính. Trả lời BẢN NHÁP ' + row.draft_id + ' một dòng, ví dụ: sale ' + k.slice(1) + '% 3tr'); dong = [chuNhan(nay.ma && nay.ma !== 'hot' ? nay.ma : 'sale'), k.slice(1) + '%', giu ? tien(giu.thu) : '', nay.den ? 'đến ' + nay.den : ''].filter(Boolean).join(' '); }
  else if (k === 'tat') dong = 'bỏ sale' + (giu ? ', giá ' + tien(giu.thu) : '');
  else if (k === 'an') dong = dongUuDai({ ...(nay || {}), ma: nay?.ma || '', den: nay?.den || '', an: true, tuWeb: false });
  else if (nhan) dong = dongUuDai({ ...(nay || { thu: 0, goc: 0, den: '' }), an: false, ma: k }) || nhan;
  else return bao('Lựa chọn không còn dùng được. Gửi /xem ' + row.draft_id + ' để mở lại menu.');
}
return out({ ...dung({ ...row, ...cung }, thayUuDai(row.notes, dong), { ...M, ls: themBan(M, row) }), ...sua });
