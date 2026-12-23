// ==== tu-lieu-web.js: gom ảnh gốc, ảnh đã trang trí và clip của cùng một mẫu cho bài website (dùng chung cho bot và cổng đọc của web). Cần uu-dai, bai, kieu, bia, inbox, tu-lieu và OCC ====
// Facebook bắt ảnh và clip đăng riêng nên tư liệu của một mẫu nằm rải ở nhiều bài; WordPress cho để chung, nên ở đây gom lại.
// Dòng bài web giữ đúng thứ tự tệp sẽ lên web trong media_json: [{ key, kind, mime, vai, nhan }], vai = goc | trang | clip. Ảnh đầu tiên trong các ảnh là ảnh chính (ảnh đại diện, WooCommerce chỉ nhận ảnh). Clip nằm sau ảnh; riêng clip đứng đầu danh sách là clip mở đầu: chạy trước ở trang sản phẩm, đặt trên ảnh chính. Đăng đúng danh sách đã duyệt, không tự thêm lúc đăng.
// meta_json: tl = { bo: [mã đã bỏ tay], them: [mã đã thêm tay] } · wpm = { mã: số tệp trong thư viện WordPress } để không tải lên hai lần · len = [mã đang có trên sản phẩm] · cu = [mã ảnh của lần đăng trước khi có wpm].
const WT = { goc: 10, trang: 4, clip: 3, anh: 14, bang: 20 }; // bang: số ô trên bảng chọn của Telegram
const maTep = key => { let h = 0x811c9dc5; for (let i = 0; i < String(key).length; i++) h = Math.imul(h ^ String(key).charCodeAt(i), 0x01000193) >>> 0; return h.toString(36).padStart(7, '0'); };
const metaWeb = r => rdJson(r?.meta_json, {}) || {}, gocWeb = r => metaWeb(r).goc || String(r?.draft_id || '').replace(/W$/i, '');
const tepWeb = r => rdJson(r?.media_json, []).filter(m => m && m.key && ['photo', 'video'].includes(m.kind));
const clipMo = ds => ds[0]?.kind === 'video' && ds.some(m => m.kind === 'photo') ? ds[0] : null;
const vaiTep = m => m.vai || (m.kind === 'video' ? 'clip' : 'goc');
const demTep = ds => { const n = v => ds.filter(m => vaiTep(m) === v).length; return [n('goc') && n('goc') + ' ảnh gốc', n('trang') && n('trang') + ' ảnh trang trí', n('clip') && n('clip') + ' clip'].filter(Boolean).join(', '); };
// Các cặp [khách trả, giá gốc] đang bán trên bài web, lấy từ sản phẩm đã dựng hoặc từ dữ kiện đọc trong ghi chú.
const giaTuBai = P => !P?.regular ? [] : [[P.sale || P.regular, P.sale ? P.regular : 0], ...(P.variations || []).map(v => [Number(v.sale_price || v.regular_price), v.sale_price ? Number(v.regular_price) : 0])];
const giaTuGhiChu = f => !f?.gia ? [] : [[f.gia_ban || f.gia, f.gia_ban ? f.gia : 0], ...[f.gia_day, f.gia_combo].filter(Boolean).map(g => [g.ban || g.goc, g.ban ? g.goc : 0])];
const NGAY_WT = 86400e3, conDip = (theme, now) => { const ds = OCC.filter(o => o.theme === theme && o.kind !== 'manual'); return !ds.length || ds.some(o => o.ends_ms >= now && o.starts_ms - 45 * NGAY_WT <= now); };
const hanQua = (den, moc, now) => { const [d, m] = String(den || '').split('/').map(Number); if (!d || !m) return false; const y = new Date(moc + 7 * 3600e3).getUTCFullYear(); let t = Date.UTC(y, m - 1, d + 1) - 7 * 3600e3; if (t < moc - 180 * NGAY_WT) t = Date.UTC(y + 1, m - 1, d + 1) - 7 * 3600e3; return t <= now; };

// Tên mẫu gọn để đoán hai bài có cùng mẫu: bỏ giá, ưu đãi, dịp, dấu câu.
const tuMau = notes => { const dong = String(notes || '').split('\n').map(s => s.trim()).filter(Boolean), d = dong.find(hasBrief) || '';
  return new Set(d.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/https?:\S+/g, ' ').replace(/\d+(?:[.,]\d+)*\s*(?:%|k\b|tr\w*|d\b|vnd)/g, ' ').replace(/\b(?:sale|hot|flash|giam|gia|goc|ban|con|chi|uu dai|khuyen mai|combo|noel|giang sinh|tet|qua|tang|cho|va|voi|nang|nu|nam|dep|mau|em|anh|bac|s925|xi|bach|kim)\b/g, ' ').split(/[^a-z0-9]+/).filter(w => w.length > 1 || /\d/.test(w))); };
const giongTen = (a, b) => { if (a.size < 3 || b.size < 3) return false; const chung = [...a].filter(x => b.has(x)).length; return chung >= 3 && chung / (a.size + b.size - chung) >= .6; };
const LOAI_WT = [/bong tai|hoa tai|khuyen/, /mat day|mat da/, /day chuyen|vong co|kieng/, /lac|vong tay/, /nhan/];
const loaiMau = notes => { const t = String(notes || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); return LOAI_WT.findIndex(r => r.test(t)); };

const TT_TRANG = { posted: 'đã đăng Facebook', posting: 'đang đăng Facebook', scheduled: 'đang hẹn giờ', saved: 'trong kho mẫu', review: 'bản nháp' };
// Mọi tệp có thể đưa lên web của một mẫu, theo thứ tự nên đăng. web = { draft_id, chat_id, goc, fb, wp, notes }; posts, inbox: các dòng của đúng chat đó; gia: các cặp giá đang bán.
// tat = lý do không tự chọn ('' là tự chọn). nghi = chỉ đoán là cùng mẫu theo tên, luôn để người dùng quyết.
function ungVienWeb({ web, posts, inbox, now, gia = [] }) {
  const bai = [...new Map(posts.filter(r => r?.draft_id && r.chat_id === web.chat_id && !/W$/i.test(r.draft_id) && !/^web_/.test(r.status)).map(r => [r.draft_id, r])).values()].map(row => ({ row, M: docMeta(row), media: rdJson(row.media_json, []).filter(m => m && m.key && ['photo', 'video'].includes(m.kind)) })).filter(x => x.media.length);
  const dich = bai.find(x => x.row.draft_id === web.fb), ghi = dich?.row.notes || web.notes, combo = !!dich?.M.ud?.combo, bo = dsTuLieu((inbox || []).filter(r => r.chat_id === web.chat_id && r.msg_id)).filter(b => !b.bo);
  const cung = new Set(bai.filter(x => x.row.draft_id === web.fb || x.M.goc === web.goc || web.wp && String(x.row.product_ids || '') === web.wp)), khoa = new Set(), so = new Set(), boCung = new Set();
  const nho = x => { for (const m of x.media) khoa.add(m.key); if (x.M.bo) so.add(String(x.M.bo)); }; cung.forEach(nho);
  // Bộ ảnh và clip gửi chung một lần, rồi các bài soạn từ bộ đó hoặc dùng chung tệp. Bài combo có thêm món khác nên chỉ gợi ý.
  for (const b of bo) if (so.has(b.neo) || b.phan.some(p => p.tep.some(t => khoa.has(t.key)))) { boCung.add(b); so.add(b.neo); }
  const khoaBo = new Set([...khoa, ...[...boCung].flatMap(b => b.phan.flatMap(p => p.tep.map(t => t.key)))]), lech = new Set();
  for (const x of bai) if (!cung.has(x) && (x.M.bo && so.has(String(x.M.bo)) || x.media.some(m => khoaBo.has(m.key)))) (!!x.M.ud?.combo === combo ? cung : lech).add(x);
  const ten = tuMau(ghi), loai = loaiMau(ghi), giong = n => loaiMau(n) === loai && giongTen(ten, tuMau(n)), nghi = new Set([...lech, ...bai.filter(x => !cung.has(x) && giong(x.row.notes))]), boNghi = bo.filter(b => !boCung.has(b) && giong(b.chu.join('\n')));

  const ds = new Map(), them = (o, n) => { if (o.key && !ds.has(o.key)) ds.set(o.key, { h: maTep(o.key), mime: '', bai: '', luc: 0, tat: '', inGia: false, ...o, nghi: !!n, ...(n && !o.tat ? { tat: 'có thể cùng mẫu, anh xem rồi chọn' } : {}) }); };
  const hang = ['posted', 'posting', 'scheduled', 'saved', 'review'], bac = x => hang.indexOf(x.row.status) < 0 ? 9 : hang.indexOf(x.row.status), xep = s => [...s].sort((a, b) => (b === dich) - (a === dich) || (bac(a) === 9) - (bac(b) === 9) || Number(a.row.created_ms) - Number(b.row.created_ms));
  const goc = (s, n) => { for (const x of xep(s)) for (const m of x.media) if (m.kind === 'photo') them({ key: m.key, kind: 'photo', mime: m.mime || '', vai: 'goc', nhan: 'Ảnh gốc', bai: x.row.draft_id, luc: Number(x.row.created_ms) || 0, tat: x.row.status === 'cancelled' ? 'của bài đã hủy' : '' }, n); };
  const tuBo = (s, kind, n) => { for (const b of s) for (const p of b.phan) if (p.used_by !== 'dropped' && p.kind === kind) for (const t of p.tep) them({ key: t.key, kind, mime: t.mime || '', vai: kind === 'video' ? 'clip' : 'goc', nhan: kind === 'video' ? 'Clip' : 'Ảnh gốc', phu: 'chưa đăng Facebook', luc: b.luc }, n); };
  const trang = (s, n) => {
    for (const x of [...s].filter(x => bac(x) < 9).sort((a, b) => bac(a) - bac(b) || Number(b.row.updated_ms) - Number(a.row.updated_ms))) {
      const { row, M, media } = x, c = postPhotos(media, row.image_mode, row.theme, 99, M.uk), nen = M.uk ? postPhotos(media, row.image_mode, row.theme, 99) : c; if (!c.cover) continue;
      // Còn giữ ảnh trang trí trước khi in dải giá thì dùng ảnh đó: đổi giá sau này ảnh trên web không bị sai.
      const sach = nen.cover && nen.logo, key = sach ? nen.cover : c.cover, inGia = !!M.uk && !(sach ? true : c.thieu), u = M.ud || {}, bc = tach(row.image_mode).bo, dip = row.theme && row.theme !== 'light' ? tenDipWeb(row.theme) : '';
      const tat = bc === 'original' ? 'chỉ là ảnh gốc có thêm logo' : !c.logo ? 'bìa kiểu cũ, chưa có logo' : row.theme && row.theme !== 'light' && !conDip(row.theme, now) ? 'dịp ' + dip + ' đã qua' : inGia && hanQua(u.den, Number(row.created_ms) || now, now) ? 'in ưu đãi đã hết hạn ' + u.den : inGia && u.thu && gia.length && !gia.some(([ban, g]) => ban === u.thu && (u.tiet_kiem > 0 ? g === u.goc : true)) ? 'in giá ' + tienBai(u.thu) + ', khác giá trên web' : '';
      them({ key, kind: 'photo', mime: 'image/jpeg', vai: 'trang', nhan: bc === 'original' ? 'Ảnh có logo' : 'Trang trí ' + (dip || 'nhẹ'), phu: TT_TRANG[row.status] || '', bai: row.draft_id, luc: Number(row.updated_ms) || 0, tat, inGia, dip: row.theme || '' }, n);
    }
  };
  const clip = (s, n) => { for (const x of xep(s)) for (const m of x.media) if (m.kind === 'video') them({ key: m.key, kind: 'video', mime: m.mime || '', vai: 'clip', nhan: 'Clip', phu: x.row.status === 'cancelled' ? '' : TT_TRANG[x.row.status] || '', bai: x.row.draft_id, luc: Number(x.row.updated_ms) || 0, tat: x.row.status === 'cancelled' ? 'của bài đã hủy' : '' }, n); };
  const song = s => [...s].filter(x => x.row.status !== 'cancelled'), huy = s => [...s].filter(x => x.row.status === 'cancelled');
  for (const [s, b, n] of [[cung, boCung, false], [nghi, boNghi, true]]) { goc(song(s), n); tuBo(b, 'photo', n); goc(huy(s), n); trang(s, n); clip(song(s), n); tuBo(b, 'video', n); clip(huy(s), n); }
  return boTrung([...ds.values()], inbox, web.biet);
}
// Cùng một ảnh hay clip gửi cho bot nhiều lần thì mỗi lần là một tệp riêng trên R2. Trùng loại và trùng đúng số byte, khác lần gửi, thì chỉ giữ một tệp:
// tệp anh đã chọn hoặc đã bỏ tay (biet) trước, rồi tới tệp tự chọn được, rồi tệp đầu tiên. Hai tệp trong cùng một lần gửi luôn là hai tệp khác nhau.
function boTrung(ds, inbox, biet = []) {
  const B = new Set(biet), tin = new Map((inbox || []).filter(r => r.r2_key && Number(r.bytes) > 0).map(r => [r.r2_key, r])), nhom = new Map();
  for (const x of ds) { const r = x.vai !== 'trang' && tin.get(x.key); if (r) { const k = x.kind + '|' + Number(r.bytes); nhom.set(k, [...(nhom.get(k) || []), x]); } }
  const bo = new Set(), lan = x => String(tin.get(x.key).media_group || x.key);
  for (const l of nhom.values()) { const co = l.filter(x => B.has(x.h)), giu = co.length ? co : [l.find(x => !x.tat && !x.nghi) || l[0]], cungLan = new Set(giu.map(lan)); for (const x of l) if (!giu.includes(x) && !cungLan.has(lan(x))) bo.add(x); }
  return ds.filter(x => !bo.has(x));
}
const bietTep = row => { const tl = metaWeb(row).tl || {}; return [...tepWeb(row).map(m => maTep(m.key)), ...(tl.them || []), ...(tl.bo || [])]; };
const tenDipWeb = theme => (TEN_DIP[theme] || (OCC.find(o => o.theme === theme)?.label || theme).replace(/\s+\d{4}$/, '')).toLowerCase().replace(/^./u, c => c.toUpperCase());

// Danh sách nên đăng: thứ anh đã thêm tay luôn có, thứ đã bỏ tay thì không bao giờ tự quay lại. cu = các tệp đang chọn, giữ nguyên thứ tự.
function chonTep(uv, tl = {}, cu = []) {
  const bo = new Set(tl.bo || []), tay = new Set(tl.them || []), vt = new Map(cu.map((m, i) => [m.key, i])), dem = { goc: 0, trang: 0, clip: 0 }, ra = [];
  const co = cu.filter(m => tay.has(maTep(m.key)) && !uv.some(x => x.key === m.key)).map(m => ({ ...m, h: maTep(m.key), vai: vaiTep(m) })); // anh giữ tay, dù bài nguồn không còn
  for (const x of [...co, ...uv.filter(x => tay.has(x.h)), ...uv.filter(x => !tay.has(x.h) && !x.tat && !x.nghi)]) { if (bo.has(x.h) || !tay.has(x.h) && dem[x.vai] >= WT[x.vai] || (x.vai === 'clip' ? dem.clip >= WT.clip : dem.goc + dem.trang >= WT.anh)) continue; dem[x.vai]++; ra.push(x); }
  const stt = x => vt.has(x.key) ? vt.get(x.key) : 1e3 + (x.vai === 'goc' ? 0 : 100) + uv.indexOf(x);
  const mo = clipMo(cu)?.key, hang = x => x.key === mo ? -1 : x.kind === 'video' ? 1 : 0;
  return ra.sort((a, b) => hang(a) - hang(b) || stt(a) - stt(b)).map(gonTep);
}
const gonTep = x => ({ key: x.key, kind: x.kind, mime: x.mime || '', vai: vaiTep(x), nhan: x.nhan || (vaiTep(x) === 'clip' ? 'Clip' : 'Ảnh gốc') });
// Bảng để chọn: mọi tệp có thể dùng, đang chọn hay không, mục nào mới. Tệp đang chọn mà bài nguồn không còn thì vẫn hiện.
function bangTep(row, uv) {
  const cu = tepWeb(row), M = metaWeb(row), tl = M.tl || {}, goiY = new Set(chonTep(uv, tl, cu).map(m => m.key)), co = new Set(uv.map(x => x.key));
  const ds = [...uv, ...cu.filter(m => !co.has(m.key)).map(m => ({ ...m, h: maTep(m.key), vai: vaiTep(m), nhan: m.nhan || (m.kind === 'video' ? 'Clip' : 'Ảnh gốc'), tat: 'bài nguồn đã đổi hoặc bỏ tệp này', roi: true }))];
  const hang = { goc: 0, trang: 1, clip: 2 };
  return ds.map((x, i) => { const thu = cu.findIndex(m => m.key === x.key); return { ...x, i, on: thu >= 0, thu, chinh: thu >= 0 && x.key === cu.find(m => m.kind === 'photo')?.key, mo: thu === 0 && x.kind === 'video', moi: thu < 0 && goiY.has(x.key) }; })
    .sort((a, b) => (a.nghi && !a.on) - (b.nghi && !b.on) || hang[a.vai] - hang[b.vai] || a.i - b.i);
}
// Ghi lại lựa chọn. chon = mã các tệp theo đúng thứ tự muốn đăng; hoi = các mã đang được quyết (không có trong đó thì không coi là đã bỏ).
function luuTep(row, bang, chon, hoi) {
  const M = metaWeb(row), tl = M.tl || {}, C = new Set(chon), xet = new Set(hoi || bang.filter(x => x.on || x.moi).map(x => x.h)), theo = new Map(bang.map(x => [x.h, x])), tep = chon.map(h => theo.get(h)).filter(Boolean);
  const mo = clipMo(tep), moi = [...(mo ? [mo] : []), ...tep.filter(x => x.kind === 'photo'), ...tep.filter(x => x.kind === 'video' && x !== mo)].map(gonTep), dem = v => moi.filter(m => m.vai === v).length;
  if (tep.length !== C.size) return { loi: 'Danh sách ảnh, clip vừa đổi. Mở lại bài rồi chọn.' };
  if (!moi.some(m => m.kind === 'photo')) return { loi: 'Bài web cần ít nhất một ảnh.' };
  if (dem('goc') + dem('trang') > WT.anh) return { loi: 'Tối đa ' + WT.anh + ' ảnh cho một sản phẩm. Bỏ bớt rồi lưu lại.' };
  if (dem('clip') > WT.clip) return { loi: 'Tối đa ' + WT.clip + ' clip cho một sản phẩm.' };
  const bo = [...new Set([...(tl.bo || []), ...xet])].filter(h => !C.has(h)).slice(-60), them = [...new Set([...(tl.them || []), ...tep.filter(x => x.tat || x.nghi).map(x => x.h)])].filter(h => C.has(h));
  return { media_json: JSON.stringify(moi), meta_json: JSON.stringify({ ...M, tl: { bo, them }, ...cuTruoc(row, M) }) };
}
// Sản phẩm tạo trước khi bot nhớ số tệp WordPress: ghi lại ảnh của lần đó đúng một lần, để lần sau nhận ra ảnh cũ thay vì tải lên thêm.
const cuTruoc = (row, M) => !M.wpm && !M.cu && /^[1-9]\d*$/.test(row?.product_ids || '') ? { cu: tepWeb(row).filter(m => m.kind === 'photo').slice(0, 10).map(m => maTep(m.key)) } : {};
// Sản phẩm trên web đã khớp với lựa chọn đang lưu chưa. null = chưa biết (đăng từ trước khi có phần này).
const lenDu = row => { const M = metaWeb(row); return Array.isArray(M.len) ? M.len.join() === tepWeb(row).map(m => maTep(m.key)).join() : null; };
const webCuaRow = row => ({ draft_id: row.draft_id, chat_id: row.chat_id, goc: gocWeb(row), fb: metaWeb(row).fb || '', wp: /^[1-9]\d*$/.test(row.product_ids || '') ? String(row.product_ids) : '', notes: row.notes, biet: bietTep(row) });
// ==== hết tu-lieu-web.js ====
