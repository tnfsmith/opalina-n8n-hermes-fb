// Cổng quản lý của content.opalina.vn: màn Cài đặt và màn Dọn dẹp. Node này xét yêu cầu; cai-dat.js do build.mjs chèn, cùng bản với bot.
// Vào: { viec: 'xem' } = cài đặt đang dùng; { viec: 'luu', rev, doi: { khoa: giá trị | null }, ten } = lưu các khóa vừa sửa, null = về mặc định;
//      { viec: 'link-ds' }, { viec: 'link-gan', bai: mã bài trên Page, sp: mã sản phẩm } = màn Gắn link;
//      { viec: 'loi-page', bai: mã bài, chu: lời mới } = sửa lời một bài đã đăng, ngay trên Page;
//      { viec: 'sp-ds', quet: luu | moi | het }, { viec: 'sp-lay', sp: mã sản phẩm, chat } = tab Bài opalina.vn: sản phẩm chưa đăng Page, lấy ảnh về thành bộ để soạn;
//      { viec: 'kho' } = rà kho ảnh. rev = mốc sửa mới nhất của các dòng cài đặt lúc mở màn (dòng do workflow đồng bộ ghi không tính); ai đó đã lưu sau mốc này thì từ chối thay vì ghi đè.
const b = $('Cổng quản lý').first().json.body || {}, goc = { ...MAC_DINH_WEB, ...$('Cấu hình của bot').first().json }, rows = $('Cài đặt: đọc').all().map(i => i.json).filter(r => r.khoa), luc = Date.now();
const rev = rows.filter(r => Object.hasOwn(LUAT_CAI_DAT, r.khoa)).reduce((m, r) => Math.max(m, Number(r.updated_ms) || 0), 0), tra = o => [{ json: { _ghi: false, _kho: false, _xoay: false, tra: { luc, ...o } } }];
// Bảng cài đặt sau khi lưu xong cũng dựng bằng hàm này, nên trang luôn hiện đúng thứ bot sẽ dùng.
const dung = rows => { const d = docCaiDat(rows); return Object.fromEntries(Object.keys(LUAT_CAI_DAT).map(k => [k, { v: d[k] && 'v' in d[k] ? d[k].v : goc[k], goc: goc[k], web: !!d[k] && 'v' in d[k], hong: !!d[k]?.hong, ten: d[k]?.ten || '', luc: d[k]?.luc || 0 }])); };
// Model chọn được: danh sách đã so (MODEL_VIET) và model anh đã thử đạt. moi: có trên 9router nhưng chưa thử. co: 9router còn model này không, null = chưa kiểm lần nào.
const dsModel = rows => {
  const thu = docThu(rows), co = docDongBo(rows).model.du?.ds, san = new Set(MODEL_VIET.map(m => m[0])), con = ma => !ma || !Array.isArray(co) ? null : co.includes(ma);
  const dat = Object.entries(thu).filter(([ma, x]) => x.dat && !san.has(ma)).map(([ma, x]) => ({ ma, ten: ma, mo: 'Đã thử gọi được lúc ' + new Date(x.lucDat + 7 * 3600e3).toISOString().slice(0, 16).replace(/^(\d+)-(\d+)-(\d+)T(.*)$/, '$4 $3/$2') + '. Đọc kỹ vài bài đầu.', co: con(ma) }));
  return { model: [...MODEL_VIET.map(([ma, ten, mo]) => ({ ma, ten, mo, co: con(ma) })), ...dat], moi: (co || []).filter(ma => !san.has(ma) && !thu[ma]?.dat).map(ma => ({ ma, loi: thu[ma]?.loi || '' })) };
};
const xem = (rows, rev) => ({ ok: true, rev, cai: dung(rows), ...dsModel(rows), giuNgay: goc.giuNgay, dongBo: docDongBo(rows) });
if (b.viec === 'xem') return tra(xem(rows, rev));
// Gắn link sản phẩm vào bài trên Page: chuyển nguyên việc cho workflow Đồng bộ link (n8n/dong-bo-link), cổng này không đọc Facebook và không sửa gì.
const link = (viec, o = {}) => [{ json: { _ghi: false, _kho: false, _xoay: false, _link: { viec, chat_id: '', fb_id: '', product_id: '', bai: '', chu: '', web: '1', ...o } } }];
if (b.viec === 'link-ds') return link('dsweb');
if (b.viec === 'link-gan') return /^\d{6,25}(_\d{6,25})?$/.test(b.bai || '') && Number.isSafeInteger(b.sp) && b.sp > 0 ? link('gan', { fb_id: b.bai, product_id: String(b.sp) }) : tra({ ok: false, loi: 'lenh_la' });
if (b.viec === 'loi-page') return /^D[A-Za-z0-9]{1,40}$/.test(b.bai || '') && !/W$/i.test(b.bai) && typeof b.chu === 'string' && b.chu.trim() && b.chu.length <= 2200 ? link('loi', { bai: b.bai, chu: b.chu }) : tra({ ok: false, loi: 'lenh_la' });
// Sản phẩm opalina.vn chưa đăng Page: chuyển nguyên việc cho workflow n8n/san-pham-web, cổng này không đọc Facebook, không tải ảnh.
const sanPham = (viec, o = {}) => [{ json: { _ghi: false, _kho: false, _xoay: false, _sp: { viec, chat_id: '', product_id: '', quet: '', web: '1', ...o } } }];
if (b.viec === 'sp-ds') return sanPham('dsweb', { quet: ['luu', 'moi', 'het'].includes(b.quet) ? b.quet : '' }); // luu = bản lưu lần quét trước, moi = hỏi phần mới, het = đọc lại từ đầu
if (b.viec === 'sp-lay') return Number.isSafeInteger(b.sp) && b.sp > 0 && /^-?\d{1,20}$/.test(b.chat || '') ? sanPham('lay', { product_id: String(b.sp), chat_id: b.chat }) : tra({ ok: false, loi: 'lenh_la' });
if (b.viec === 'kho') return [{ json: { _ghi: false, _kho: true } }];
if (/^xoay/.test(b.viec)) return [{ json: { _ghi: false, _kho: false, _xoay: true } }]; // lịch đăng lại: "Xoay: xét" (quan-ly-xoay.js) lo tiếp
if (b.viec !== 'luu') return tra({ ok: false, loi: 'viec_la' });
const doi = b.doi && typeof b.doi === 'object' && !Array.isArray(b.doi) ? Object.entries(b.doi) : [];
if (!doi.length || !Number.isSafeInteger(b.rev) || doi.some(([k]) => !Object.hasOwn(LUAT_CAI_DAT, k))) return tra({ ok: false, loi: 'lenh_la' });
if (b.rev !== rev) return tra({ ok: false, loi: 'cai_dat_moi' });
for (const [k, v] of doi) { const sai = v === null ? '' : LUAT_CAI_DAT[k](v, rows); if (sai) return tra({ ok: false, loi: 'cai_dat_sai', khoa: k, chu: sai }); }
const gon = (k, v) => k === 'kenh' ? v.map(({ ma, bat, icon, chu, link }) => ({ ma, bat, icon: icon.trim(), chu: chu.trim(), link })) : v; // chỉ giữ các ô bot biết
const moc = Math.max(luc, rev + 1), dong = doi.map(([khoa, v]) => ({ khoa, gia_tri: v === null ? '' : JSON.stringify(gon(khoa, v)), ten: String(b.ten || '').slice(0, 40), updated_ms: moc }));
return [{ json: { _ghi: true, _kho: false, dong, tra: { luc, ...xem([...rows.filter(r => !dong.some(d => d.khoa === r.khoa)), ...dong], moc) } } }];
