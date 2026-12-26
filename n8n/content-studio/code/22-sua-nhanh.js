// Sửa nhanh bản nháp, không gọi model viết (gõ trả lời hay gõ thẳng đều vào đây): 💸 giá và ưu đãi (km), ↩️ bản trước (z), ♻️ dùng lại (kn), ✏️ gỡ lịch (u), 👁 mở bài (v).
// Kết quả đi tiếp vào "Ảnh: chuẩn bị" (dựng bìa nếu cần) hoặc thẳng tới xem trước. Mỗi lần sửa đều giữ bản cũ trong meta.ls.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, row = $('Sửa: đọc bài').first().json || {}, now = Date.now();
const out = o => [{ json: o }], bao = reply => out({ _route: 'bao', chat_id: b.chat_id, reply });
if (!row.draft_id || row.chat_id !== b.chat_id || /^web_/.test(row.status)) return bao('Không tìm thấy bài ' + (b.draft_id || '') + '. Gửi /kho để xem các bài đang có.');
const lech = dashLech(row); if (lech) return bao(lech);
const M = docMeta(row), xem = (...w) => out({ ...row, _route: 'xem', _warn: w });
// Bài soạn trước khi đổi luật giá (22/12/2026): mở ra là ghép lại chữ và dựng lại bìa theo luật mới, không để số cũ lọt lên Facebook.
// Bìa thiếu dải (vừa được gắn giá web, hoặc lần dựng trước hỏng): mở ra là dựng lại.
const thieuBia = row.status === 'review' && !!M.uk && postPhotos(rdJson(row.media_json, []), row.image_mode, row.theme, cfg.maxPhotos, M.uk).thieu, dungLai = (...w) => out({ ...row, _route: 'anh', _revision: row.updated_ms, updated_ms: now, _warn: w });
if (b.act === 'v' && M.doi !== 'web') return M.doi && row.status === 'review' ? out({ ...row, caption: baiHien(M, row, cfg), meta_json: luuMeta(M), _route: 'anh', _revision: row.updated_ms, updated_ms: now, _warn: [(M.ud?.mon ? 'Bài này soạn trước khi bot biết đọc combo, đã tính lại: ' : 'Bài này soạn theo cách tính giá cũ, đã tính lại: ') + giaChu(M.ud) + '.'] }) : thieuBia ? dungLai() : xem();

// Sản phẩm trên web: lấy giá mới nhất; mẫu vừa được đăng web từ bot thì gắn luôn link.
const web = $('Sửa: đọc bài web').isExecuted ? $('Sửa: đọc bài web').first().json || {} : {}, W = web.status === 'web_posted' && web.product_ids ? rdJson(web.product_json, {}) : null;
const chay = n => { try { return $(n).isExecuted ? $(n).all() : []; } catch (e) { return []; } }, pl = phanLoaiWeb(chay('Sửa: giá phân loại'));
const live = mangWeb(chay('Sửa: giá web')).filter(p => p && p.id && p.prices).map(p => ({ id: p.id, ...giaWeb(p, pl, row.notes), link: p.permalink, con: p.is_in_stock !== false }));
let sp = rdJson(row.product_json, []); if (!sp.length && W) sp = [{ id: Number(web.product_ids), name: W.name, price: W.sale || W.regular, regular: W.sale ? W.regular : 0, range: false, link: web.permalink }];
const het = []; sp = sp.map(p => { const l = live.find(x => x.id === p.id); if (!l) return p; if (!l.con) het.push('Mẫu ' + p.name + ' đang HẾT HÀNG trên web.'); return { ...p, ...(l.thieu && p.price ? { regular: p.range ? 0 : p.regular } : { price: l.price || p.price, regular: l.regular, range: l.range, ghi: l.ghi }), link: l.link || p.link }; });
const cung = { product_json: JSON.stringify(sp), product_ids: sp.map(p => p.id).join(',') };
// Tính lại ưu đãi + ghép lại bài từ thân bài đang có
function dung(base, notes, meta, warn = []) {
  const { nhac, ...ud } = docUuDai(notes, sp[0] || null), m = { ...meta, ud: ud.ma || ud.thu || ud.an ? ud : null, uk: khoaUuDai(ud), cau: ud.ma && ud.ma === meta.ud?.ma ? meta.cau : '' };
  let theme = base.theme || ''; if (ud.dip && isPair(base.image_mode) && THEME_KIT[ud.dip] && (!theme || theme === 'light' || theme === meta.ud?.dip)) theme = ud.dip;
  const r = { ...base, theme, notes, image_mode: theme === (base.theme || '') ? base.image_mode : datKieu(ganDai(boDai(base.image_mode), daiTay(base.image_mode, base.theme)), theme, base.draft_id, tach(base.image_mode).ma || 'auto') }; return { ...r, caption: dungBai(m, r, cfg), meta_json: luuMeta(m), _warn: [...warn, ...het, ...nhac] };
}
const sua = { _route: 'anh', _revision: row.updated_ms, updated_ms: now };
// Bản nháp soạn trước 26/12/2026 có giá giảm của web mà bìa chưa có dải: đọc lại web rồi ghép lại chữ và bìa. Giá "từ …" mà web chưa trả lời thì để nguyên, lần mở sau làm tiếp.
if (b.act === 'v') {
  const l = live.find(x => x.id === sp[0]?.id); if (M.ud.tu && (!l || l.thieu)) return xem();
  const r = dung({ ...row, ...cung }, row.notes, M), u = docMeta(r).ud; return out({ ...r, ...sua, _warn: ['Đã lấy giá đang bán trên opalina.vn vào bài và bìa: ' + giaChu(u) + '.', ...r._warn] });
}

// Gõ hoặc bấm giá trên bài trong kho (đã lưu, đã đăng, đã hủy): tự tạo bản nháp mới từ bài đó rồi áp giá, không bắt bấm thêm nút.
const khoGia = b.act === 'km' && (b.brief || b.arg) && (['saved', 'posted', 'cancelled', 'failed'].includes(row.status) || row.fb_post_id);
if (b.act === 'kn' || khoGia) { // bản nháp mới từ bất kỳ bản nào (đã đăng, đã lưu, đang hẹn, đã hủy); bản cũ giữ nguyên
  const d = new Date(now + 7 * 3600e3), p = (v, n = 2) => String(v).padStart(n, '0'), id = 'D' + p(d.getUTCFullYear() % 100) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + p(d.getUTCHours()) + p(d.getUTCMinutes()) + 'c' + p(d.getUTCSeconds()) + p(Math.floor(now % 1000 / 10));
  const [dd, mm] = (M.ud?.den || '').split('/').map(Number), han = dd ? Date.UTC(d.getUTCFullYear(), mm - 1, dd + 1) - 7 * 3600e3 : 0, cu = han && han < now && now - han < 200 * 86400e3 ? ['Ưu đãi cũ đã hết hạn ' + M.ud.den + '. Bấm 💸 để đổi trước khi đăng.'] : [];
  const moi = { ...row, ...cung, draft_id: id, status: 'review', schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0, created_ms: now, updated_ms: now };
  const gia = khoGia ? dongMoi() : ''; if (gia === null) return bao('Lựa chọn không còn dùng được. Bấm ♻️ Dùng lại ở bài ' + row.draft_id + ' rồi chọn giá.');
  return out({ ...dung(moi, gia ? thayUuDai(row.notes, gia) : row.notes, { ...M, tu: row.draft_id, cd: undefined, xoay: undefined, an: false, nhan: '', ls: [] }, ['Bản nháp mới tạo từ ' + row.draft_id + ', bản đó vẫn giữ nguyên. Nên đổi câu mở (♻️), bìa hoặc ưu đãi để không trùng bài cũ.', ...(gia ? [] : cu)]), _route: 'anh', _revision: null });
}
if (b.act === 'u') return row.status === 'scheduled' ? out({ ...row, ...sua, _cu: 'scheduled', status: 'review', schedule_ms: 0, _warn: ['Đã gỡ lịch. Sửa xong nhớ hẹn giờ lại.'] }) : xem();
if (row.status !== 'review' || row.fb_post_id) return xem(row.status === 'scheduled' ? 'Bài đang hẹn giờ. Bấm ✏️ Gỡ lịch để sửa rồi đổi.' : 'Bài này đã đóng nên không sửa trực tiếp. Bấm ♻️ Dùng lại để có bản nháp mới rồi đổi.');

// Sửa thẳng lời bài trên web: chỉ thay thân bài; giá, kênh mua hàng, hashtag vẫn do bot ghép. Bản cũ nằm trong ls nên ↩️ là quay về được.
if (b.act === 'sl') {
  const than = b.brief.replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!than || than === M.than) return bao(than ? 'Lời bài không có gì thay đổi.' : 'Lời bài đang trống nên chưa lưu.');
  const m = { ...M, than, ls: themBan(M, row) }; return out({ ...row, caption: dungBai(m, row, cfg), meta_json: luuMeta(m), ...sua, _warn: soiChu(than, M.ud) });
}
if (b.act === 'z') {
  if (!M.ls.length) return xem('Chưa có bản nào trước đó. Bot giữ 5 bản gần nhất sau mỗi lần viết lại hoặc đổi ưu đãi.');
  // Xoay vòng: bản đang xem được cất lại, bấm tiếp sẽ lùi tiếp rồi quay về, không mất bản nào.
  const ls = [...M.ls], c = ls.pop(), cud = capNhatUd(c.ud, c.n ?? row.notes), m = { ...M, than: c.than, the: c.the, ud: cud, uk: khoaUuDai(cud), cau: c.cau, giong: c.giong, ls: [chupBan(M, row), ...ls] };
  const r = { ...row, notes: c.n ?? row.notes, theme: c.th ?? row.theme, image_mode: c.im || row.image_mode, product_ids: c.pi ?? row.product_ids, product_json: c.pj || row.product_json };
  return out({ ...r, caption: dungBai(m, r, cfg), meta_json: luuMeta(m), ...sua, _warn: ['Đã lấy lại bản ' + (c.t ? 'lúc ' + gioChu(c.t) : 'trước') + '. Bấm ↩️ lần nữa để xem bản khác.'] });
}

// 💸 Giá và ưu đãi
if (!b.arg && !b.brief) {
  const nay = hienCo(), gia = giaChu(nay), ten = tenUuDai(nay, row.theme);
  return out({ _route: 'menu', chat_id: b.chat_id, draft_id: row.draft_id, reply: '💸 GIÁ VÀ ƯU ĐÃI · BẢN NHÁP ' + row.draft_id + '\nĐang ghi: ' + ([ten, nay?.an ? 'ẩn giá' : gia, nay?.den && 'đến ' + nay.den].filter(Boolean).join(' · ') || 'chưa có giá') + (nay?.tuWeb ? '\n🌐 Đang lấy theo giá trên opalina.vn' : '') + monChu(nay).map(x => '\n▫️ ' + x).join('') +
    '\n\nGõ thẳng vào chat, không cần bấm trả lời:\n• 3tr 30%\n• sale 20% 2tr5 đến 31/12\n• giá gốc 3tr9 còn 3tr\n• nhãn “Quà cuối năm” 15% 1tr8\n• combo: 1tr6 30% + dây 550k 30%\nSố tiền là giá thu về, khách trả đúng số đó. Ví dụ 3tr 30%: khách trả ' + tien(3e6) + ', giá gốc ' + tien(giaNiemYet(3e6, 30)) + ', giảm 30%.' + (nay?.mon ? '\nBài này là combo: gõ 40% thì mọi món giảm 40%, gõ “dây 600k” thì chỉ đổi giá dây, gõ “combo 2tr” thì đổi giá trọn bộ, gõ “bán lẻ” thì chỉ bán ' + nay.mon[0].ten.toLowerCase() + '.' : ' Nối các món bằng dấu + thì bot cộng thành combo.') + '\n\nHoặc bấm nhanh' + (nay?.thu ? ', giữ giá đang có:' : ' mức giảm rồi gõ giá:') });
}
const dong = dongMoi();
if (dong === null) return bao('Lựa chọn không còn dùng được. Gửi /xem ' + row.draft_id + ' để mở lại menu.');
if (dong === '') return bao('👌 Đã nhớ giảm ' + b.arg.slice(1) + '% cho BẢN NHÁP ' + row.draft_id + '.\nGiờ chỉ cần gõ giá thu về, ví dụ: 3tr');
return out({ ...dung({ ...row, ...cung }, thayUuDai(row.notes, dong), { ...M, ls: themBan(M, row) }, hieuCombo(dong)), ...sua });

// Nói rõ bot đã hiểu dòng giá thế nào khi có hơn một cách hiểu, kèm cách gõ cho ý còn lại.
function hieuCombo(dong) {
  const nay = hienCo(), g = b.brief ? docDongGia(b.brief) : null; if (!g) return [];
  const { u } = docGop(nay, b.brief, sp[0] || null, row.notes), thieu = u.nhac.filter(x => /^(?:Mới có giá|Ghi chú có nhiều giá)/.test(x)), ten = m => m.ten.toLowerCase(), cung = (x, y) => x.loai && x.loai === y.loai || ten(x) === ten(y);
  if (!nay?.mon) return u.mon && g.kem && nay?.thu && !nay.tuWeb && !g.thu ? ['Hiểu ' + tien(nay.thu) + ' là giá ' + ten(u.mon[0]) + ', cộng thêm ' + ten(u.mon[1]) + ' ' + tien(u.mon[1].thu) + '. Nếu ' + tien(nay.thu) + ' đã là giá trọn bộ thì gõ: dây ' + tien(g.kem.thu) + ', trọn bộ ' + tien(nay.thu)] : (nay?.combo || nay?.bo) && nay.thu && u.thu && !u.combo && !u.bo && !g.le && g.loai ? ['Giờ bài chỉ in giá ' + (g.ten || 'món này').toLowerCase() + ' ' + tien(u.thu) + ', không còn giá trọn bộ ' + tien(nay.thu) + '. Nếu vẫn bán cả bộ thì gõ đủ các món, ví dụ: mặt dây 1tr6 + dây 600k, trọn bộ ' + tien(nay.thu)] : thieu;
  if (g.mon && u.mon) {
    const roi = nay.mon.filter(x => !u.mon.some(y => cung(x, y))), giu = !g.huy && !g.nguyen && ![...g.mon, g.tong || {}].some(x => x.pct || x.bot || x.goc) && u.tiet_kiem > 0 && !g.tong;
    return [...(roi.length ? ['Combo giờ còn ' + u.mon.length + ' món, không có ' + roi.map(ten).join(', ') + '. Muốn giữ thì gõ lại đủ các món.'] : []), ...(giu ? ['Giữ mức giảm đang có vì dòng vừa gõ không nhắc tới. Muốn bán nguyên giá thì gõ: bỏ sale'] : [])];
  }
  if (!g.thu || g.mot || g.loai || g.combo || g.caBo || g.le) return thieu;
  const chinh = ten(nay.mon[0]), so = tien(g.thu); return [ganTong(nay.mon, g.thu) ? 'Hiểu ' + so + ' là giá trọn bộ combo. Nếu là giá riêng ' + chinh + ' thì gõ lại cả hai món, ví dụ: ' + so + ' + ' + ten(nay.mon[1]) + ' ' + tien(nay.mon[1].thu) : 'Hiểu ' + so + ' là giá riêng ' + chinh + '. Nếu là giá trọn bộ thì gõ: combo ' + so];
}
function hienCo() { return M.ud || docUuDai(row.notes, sp[0] || null); }
// Dòng ưu đãi mới sau khi ghép chữ vừa gõ hoặc nút vừa bấm với giá đang có. '' = mới có mức giảm, chưa có giá; null = nút lạ.
function dongMoi() {
  const nay = hienCo(), tho = b.arg === 'web' ? 'theo giá web' : String(b.brief || '').trim(); if (tho) return gopUuDai(nay, tho, sp[0] || null, row.notes);
  const giu = nay?.thu && !nay.tuWeb ? nay : null, k = b.arg, nhan = chuNhan(k);
  if (nay?.mon && (k === 'tat' || /^p\d/.test(k))) return gopUuDai(nay, k === 'tat' ? 'bỏ sale' : (nay.ma === 'hot' ? 'sale ' : 'giảm ') + k.slice(1) + '%', sp[0] || null);
  if (/^p\d{1,2}$/.test(k)) return !nay?.thu ? '' : [chuNhan(nay.ma && nay.ma !== 'hot' ? nay.ma : 'sale'), k.slice(1) + '%', giu ? tien(giu.thu) : '', nay.den ? 'đến ' + nay.den : ''].filter(Boolean).join(' ');
  if (k === 'tat') return 'bỏ sale' + (giu ? ', giá ' + tien(giu.thu) : '');
  if (k === 'an') return dongUuDai({ ...(nay || {}), ma: nay?.ma || '', den: nay?.den || '', an: true, tuWeb: false });
  return nhan ? dongUuDai({ ...(nay || { thu: 0, goc: 0, den: '' }), an: false, ma: k, maWeb: false }) || nhan : null;
}
