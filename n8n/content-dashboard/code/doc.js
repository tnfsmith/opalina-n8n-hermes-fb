// Cổng đọc của dashboard content.opalina.vn. CHỈ ĐỌC bảng content_posts, không ghi gì, không đụng workflow của bot.
// Vào: { viec: 'ds' } = danh sách rút gọn; { viec: 'bai', id: 'D…' } = trọn một bài. Ra: { ok, luc, … }.
// Chữ, giá, bìa, tên mẫu dựng bằng đúng các hàm bot đang dùng (uu-dai, bai, bia, kieu do build.mjs chèn), nên web và /kho luôn khớp.
const q = $('Cổng đọc').first().json.body || {}, cfg = $('Cấu hình').first().json; napStyle(cfg);
// Bản nháp của "Chạy thử bằng tay" mang chat_id = test: bot không hiện cho ai, web cũng vậy.
const rows = $('Bài: đọc hết').all().map(i => i.json).filter(r => r.draft_id && r.chat_id !== 'test');
const laBaiWeb = r => /^web_/.test(r.status || '');
const KIEU = { light: 'Ảnh nhấn', event: 'Ảnh dịp lễ', original: 'Ảnh gốc' };
const media = r => rdJson(r.media_json, []).filter(m => m && m.key && ['photo', 'video'].includes(m.kind));
const so = v => Number(v) || 0;

// Danh mục opalina.vn từ lần đồng bộ gần nhất (dòng sync.web của content_config, workflow đồng bộ ghi).
const dongDm = (() => { const v = rdJson($('Cài đặt: đọc').all().map(i => i.json).find(r => r?.khoa === 'sync.web')?.gia_tri, {}) || {}; return { luc: Number(v.luc) || 0, dm: v.du?.dm || [], sp: v.du?.sp || {} }; })(), dmCo = dongDm.dm.length ? dongDm.dm : dmDuPhong();
// Danh mục của một bài: sản phẩm đang bán thì theo website, trừ khi bot vừa đổi sau lần đồng bộ đó. Còn lại theo bài đã soạn.
function dmBaiWeb(r, P, W) {
  const web = r.status === 'web_posted' && dongDm.luc > so(W.dmLuc) ? dongDm.sp[r.product_ids] : null, ids = web || dmCuaBai(P), ten = i => dmCo.find(d => d.id === i)?.ten || (P.danh_muc?.ids?.length === 1 && P.danh_muc.ten) || DM_BOT[i] || '';
  return { ids, ten: ids.map(ten).filter(Boolean).join(', ') || P.danh_muc?.ten || P.danh_muc?.link || '' };
}
function gonWeb(r) {
  const P = rdJson(r.product_json, {}) || {}, W = rdJson(r.meta_json, {}) || {}, m = media(r), dong = String(r.notes || '').split('\n').find(l => l && !/^https?:/.test(l));
  return { id: r.draft_id, chat: String(r.chat_id), tt: r.status, web: true, ten: P.name || r.caption || (dong || 'Bài web chưa đặt tên').slice(0, 80), gia: P.regular ? tienBai(P.sale || P.regular) + (P.sale ? ' (giá gốc ' + tienBai(P.regular) + ', giảm ' + chuPct(mucGiam(P.regular, P.sale)) + ')' : '') : '',
    sku: P.sku || '', danhMuc: P.name ? dmBaiWeb(r, P, W).ten : '', soLoi: (P.loi || []).length, soNhac: (P.nhac || []).length, anh: m.find(x => x.kind === 'photo')?.key || '', nAnh: m.filter(x => x.kind === 'photo').length, nClip: m.filter(x => x.kind === 'video').length, tep: demTep(m), chuaLen: r.status === 'web_posted' && lenDu(r) === false, coSua: bsDangBan(r) && !!W.sua, hen: 0, tao: so(r.created_ms), sua: so(r.updated_ms),
    link: /^https:\/\//.test(r.permalink || '') ? r.permalink : '', loi: String(r.error || ''), an: false, the: '', goc: W.goc || r.draft_id.replace(/W$/i, ''), fb: W.fb || '', trich: '' };
}
// Sản phẩm đang bán có bản sửa chờ: đủ để trang web cho xem cạnh bản đang bán. Có người sửa tay trong WordPress thì "đang bán" là lời đang có thật trên trang.
function xemBanSua(P, W) {
  const S = W.sua, X = S?.P; if (!X) return null; const cu = S.tay?.that || P;
  return { ma: S.ma, luc: so(S.luc), ten: X.name, ngan: X.short || '', html: bsTo(X.html, cu.html), seo: X.seo || {}, khac: bsKhacChu(cu, X), loi: X.loi || [], nhac: X.nhac || [], nguoiViet: String(X.nguoi_viet || '').slice(0, 80), kieu: X.hieu?.kieu?.ten || '', tieuDe: !!X.tieu_de, dodang: !!S.dodang, tay: S.tay ? { dau: S.tay.dau, muc: S.tay.muc } : null, dangBan: { ten: cu.name, ngan: cu.short || '', html: cu.html || '', seo: cu.seo || {} } };
}
function gonBai(r) {
  const M = docMeta(r), m = media(r), sp = rdJson(r.product_json, [])[0], ph = postPhotos(m, r.image_mode, r.theme, cfg.maxPhotos, M.uk), bo = tach(r.image_mode).bo, dip = r.theme && r.theme !== 'light' ? THEME_KIT[r.theme]?.name || r.theme : '';
  const ten = sp?.name || String(r.notes || '').split('\n').find(l => l && !/^https?:/.test(l))?.slice(0, 80) || 'Mẫu chưa đặt tên';
  const nAnh = m.filter(x => x.kind === 'photo').length, tu = rdJson(r.meta_json, {})?.tu, noi = !/^D[A-Za-z0-9]{2,40}$/.test(tu || '') ? {} : /^D\d{10}x/.test(r.draft_id) ? { tu } : { cu: tu }; // tu: bài gốc của một lượt đăng lại; cu: bài của dịp cũ mà bài này viết lại từ đó
  return { id: r.draft_id, chat: String(r.chat_id), tt: r.status, web: false, ten, theme: dip ? r.theme : '', dip, bia: nAnh ? (isPair(r.image_mode) ? 'Bìa ' + tenBia(r.image_mode) : KIEU[bo] || '') : '', kieu: nAnh ? tenKieu(r.image_mode, r.theme) : '',
    uuDai: tenUuDai(M.ud, r.theme), gia: giaChu(M.ud), anh: ph.keys[0] || '', clip: m.find(x => x.kind === 'video')?.key || '', nAnh, nClip: m.length - nAnh, hen: r.status === 'scheduled' ? so(r.schedule_ms) : 0, tao: so(r.created_ms), sua: so(r.updated_ms),
    link: /^https:\/\//.test(r.permalink || '') ? r.permalink : '', spLink: sp?.link || '', loi: String(r.error || ''), an: !!M.an, goc: M.goc || r.draft_id, the: theBai(r), trich: String(M.than || '').replace(/\s+/g, ' ').slice(0, 160), ...noi };
}
// Các thẻ chọn được cho một bài: dịp quanh ngày bài lên và dịp trong 12 tháng tới.
const dsThe = (t, nay) => [...new Map(OCC.filter(o => o.kind !== 'manual' && o.ends_ms > Math.min(t, nay) - 60 * NGAY_MS && o.starts_ms < nay + 365 * NGAY_MS).map(o => [theCuaDip(o), { ma: theCuaDip(o), ten: tenThe(theCuaDip(o)) }])).values()];
// Chéo giữa hai màn: bài Facebook có lenWeb (mẫu này đã lên opalina.vn chưa), bài website có lenFb (đã lên Page chưa). Cùng hàm với danh sách của bot (cheo.js).
const cheo = lapCheo(rows), gon = r => laBaiWeb(r) ? { ...gonWeb(r), lenFb: cheo.fb(r) } : { ...gonBai(r), lenWeb: cheo.web(r) }, luc = Date.now();

if (q.viec === 'ds') return [{ json: { ok: true, luc, bai: rows.map(gon).sort((a, b) => b.sua - a.sua) } }];

if (q.viec === 'bai') {
  const r = rows.find(x => x.draft_id === String(q.id || ''));
  if (!r) return [{ json: { ok: false, luc, loi: 'khong_thay' } }];
  const g = gon(r), m = media(r).map(({ key, kind }) => ({ key, kind })), ghiChu = String(r.notes || '');
  if (laBaiWeb(r)) {
    const P = rdJson(r.product_json, {}) || {}, W = rdJson(r.meta_json, {}) || {}, dong = rows.filter(x => String(x.chat_id) === String(r.chat_id));
    // Mọi ảnh, clip dùng được cho sản phẩm này: cùng một hàm với bot (tu-lieu-web.js) nên hai nơi luôn khớp.
    const bangChon = bangTep(r, ungVienWeb({ web: webCuaRow(r), posts: dong, inbox: $('Tư liệu: đọc').all().map(i => i.json), now: luc, gia: giaTuBai(P) })).map(x => ({ h: x.h, key: x.key, kind: x.kind, vai: x.vai, nhan: x.nhan, phu: x.phu || '', bai: x.bai || '', on: x.on, thu: x.thu, mo: x.mo, moi: x.moi, tat: x.tat || '', nghi: !!x.nghi, inGia: !!x.inGia, mov: x.kind === 'video' && /quicktime/.test(x.mime || '') }));
    // Điều cần nhìn lại tính theo lựa chọn hiện tại: ảnh đã chọn lại thì bỏ câu "không dùng nữa", ảnh đang chọn mà in giá khác giá bán thì nhắc.
    const tepLech = bangChon.filter(x => x.on && x.vai === 'trang' && /^in (?:giá|ưu đãi)/.test(x.tat)), nhac = [...tepLech.map(x => 'ảnh đang chọn “' + x.nhan + '” ' + x.tat), ...(P.nhac || []).filter(t => !/^không dùng nữa /.test(t) || bangChon.some(x => x.vai === 'trang' && x.tat && !x.on))];
    const giaPl = v => v.sale_price ? { ban: so(v.sale_price), goc: so(v.regular_price) } : { ban: so(v.regular_price), goc: 0 };
    return [{ json: { ok: true, luc, bai: { ...g, soNhac: nhac.length, media: m, ghiChu, thieu: W.thieu || [], wp: /^[1-9]\d*$/.test(r.product_ids || '') ? String(r.product_ids) : '', bangChon, dm: P.name ? { co: dmCo.map(({ id, ten, so }) => ({ id, ten, so })), chon: dmBaiWeb(r, P, W).ids, cho: r.status === 'web_posted' && Array.isArray(W.dmCho) ? W.dmCho : null, luc: dongDm.luc, toiDa: DM_TOI_DA } : null, toiDa: { anh: WT.anh, clip: WT.clip }, suaDuoc: bsDangBan(r), banSua: bsDangBan(r) ? xemBanSua(P, W) : null, cuBan: bsDangBan(r) ? (W.cuBan || []).map(x => { const T = x.that || x.P; return { ma: x.ma, luc: so(x.luc), ten: T.name, ngan: T.short || '', html: T.html || '', seo: T.seo || {}, khac: bsKhacChu(P, T) }; }) : [], sanPham: P.name ? { slug: P.slug || '', seo: P.seo || {}, tonKho: P.stock ?? 10, tonMacDinh: !(P.ton_go ?? P.stock != null), hieu: P.hieu || null, goiY: P.goi_y?.kieu || '', tieuDe: !!P.tieu_de, nguoiViet: String(P.nguoi_viet || '').slice(0, 80), ban: so(P.sale || P.regular), goc: P.sale ? so(P.regular) : 0, plTay: !!P.pl_tay, phanLoai: (P.variations || []).map(v => ({ ten: v.ten, sku: v.sku, ...giaPl(v), gia: tienBai(v.sale_price || v.regular_price), giaGoc: v.sale_price ? tienBai(v.regular_price) : '' })), loi: P.loi || [], nhac, ngan: P.short || '', html: P.html || '' } : null } } }];
  }
  const M = docMeta(r), ph = postPhotos(media(r), r.image_mode, r.theme, cfg.maxPhotos, M.uk), mo = ['review', 'scheduled'].includes(r.status), nhac = [];
  if (mo && g.nAnh && !ph.logo) nhac.push('Ảnh bìa chưa có logo.'); else if (mo && ph.thieu && M.doi !== 'web') nhac.push('Bìa chưa có dòng ưu đãi.');
  if (M.doi === 'web') nhac.push('Mẫu này đang giảm giá trên opalina.vn mà bìa chưa có dải giảm giá. Bấm Tính lại giá, bot đọc giá trên web rồi dựng lại bìa.');
  else if (M.doi) nhac.push((M.ud?.mon ? 'Bài soạn trước khi bot biết đọc combo.' : 'Bài soạn theo cách tính giá cũ.') + ' Chữ bên dưới đã tính lại; bấm Tính lại giá (hoặc mở bài trên bot) để dựng lại bìa.');
  if (ph.dropped) nhac.push('Album quá dài, sẽ bỏ ' + ph.dropped + ' ảnh cuối.');
  return [{ json: { ok: true, luc, bai: { ...g, media: m, ghiChu, chu: baiCoThe(M, r, cfg), dang: ph.keys, coBia: ph.added, giong: M.giong || 'auto', nhac,
    // Phần cho các nút sửa: thân bài đang có, giá đang ghi, bố cục và các kiểu trang trí chọn được
    than: String(M.than || ''), boCuc: tach(r.image_mode).bo, kieuMa: tach(r.image_mode).ma, kieuChon: g.nAnh ? dsKieu(r.theme || 'light').map(k => ({ ma: k.ma, ten: k.ten })) : [], daiMa: daiTay(r.image_mode, r.theme) || 'auto', daiChon: g.nAnh && M.uk ? [{ ma: 'auto', ten: 'Theo style bìa' }, ...DAI_GIA.map(d => ({ ma: d.ma, ten: d.ten }))] : [], doi: !!M.doi || r.status === 'review' && !!ph.thieu, gioDang: cfg.postSlots || [],
    ud: M.ud ? { ma: String(M.ud.ma || '').replace(/:.*/, ''), thu: so(M.ud.thu), pct: so(M.ud.pct), den: M.ud.den || '', an: !!M.ud.an, tuWeb: !!M.ud.tuWeb, maWeb: !!M.ud.maWeb, chu: M.ud.tuWeb ? giaChu(M.ud) : '', combo: comboChu(M.ud), mon: monChu(M.ud) } : null,
    theTay: laThe(M.nhan) || M.nhan === 'khong' ? M.nhan : '', theChon: dsThe(so(r.schedule_ms) || so(r.updated_ms) || luc, luc), // thẻ sự kiện: anh tự đặt hay tự tính, và các thẻ chọn được
    truoc: M.ls.map(x => ({ luc: so(x.t), chu: String(x.than || '') })).reverse() } } }];
}
return [{ json: { ok: false, luc, loi: 'viec_la' } }];
