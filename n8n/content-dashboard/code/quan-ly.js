// Cổng quản lý của content.opalina.vn: màn Cài đặt và màn Dọn dẹp. Node này xét yêu cầu; cai-dat.js do build.mjs chèn, cùng bản với bot.
// Vào: { viec: 'xem' } = cài đặt đang dùng; { viec: 'luu', rev, doi: { khoa: giá trị | null }, ten } = lưu các khóa vừa sửa, null = về mặc định;
//      { viec: 'kho' } = rà kho ảnh. rev = mốc sửa mới nhất của cả bảng lúc mở màn; ai đó đã lưu sau mốc này thì từ chối thay vì ghi đè.
const b = $('Cổng quản lý').first().json.body || {}, goc = $('Cấu hình của bot').first().json, rows = $('Cài đặt: đọc').all().map(i => i.json).filter(r => r.khoa), luc = Date.now();
const rev = rows.reduce((m, r) => Math.max(m, Number(r.updated_ms) || 0), 0), tra = o => [{ json: { _ghi: false, _kho: false, _xoay: false, tra: { luc, ...o } } }];
// Bảng cài đặt sau khi lưu xong cũng dựng bằng hàm này, nên trang luôn hiện đúng thứ bot sẽ dùng.
const dung = rows => { const d = docCaiDat(rows); return Object.fromEntries(Object.keys(LUAT_CAI_DAT).map(k => [k, { v: d[k] && 'v' in d[k] ? d[k].v : goc[k], goc: goc[k], web: !!d[k] && 'v' in d[k], hong: !!d[k]?.hong, ten: d[k]?.ten || '', luc: d[k]?.luc || 0 }])); };
const xem = (rows, rev) => ({ ok: true, rev, cai: dung(rows), model: MODEL_VIET.map(([ma, ten, mo]) => ({ ma, ten, mo })), giuNgay: goc.giuNgay });
if (b.viec === 'xem') return tra(xem(rows, rev));
if (b.viec === 'kho') return [{ json: { _ghi: false, _kho: true } }];
if (/^xoay/.test(b.viec)) return [{ json: { _ghi: false, _kho: false, _xoay: true } }]; // lịch đăng lại: "Xoay: xét" (quan-ly-xoay.js) lo tiếp
if (b.viec !== 'luu') return tra({ ok: false, loi: 'viec_la' });
const doi = b.doi && typeof b.doi === 'object' && !Array.isArray(b.doi) ? Object.entries(b.doi) : [];
if (!doi.length || !Number.isSafeInteger(b.rev) || doi.some(([k]) => !Object.hasOwn(LUAT_CAI_DAT, k))) return tra({ ok: false, loi: 'lenh_la' });
if (b.rev !== rev) return tra({ ok: false, loi: 'cai_dat_moi' });
for (const [k, v] of doi) { const sai = v === null ? '' : LUAT_CAI_DAT[k](v); if (sai) return tra({ ok: false, loi: 'cai_dat_sai', khoa: k, chu: sai }); }
const gon = (k, v) => k === 'kenh' ? v.map(({ ma, bat, icon, chu, link }) => ({ ma, bat, icon: icon.trim(), chu: chu.trim(), link })) : v; // chỉ giữ các ô bot biết
const moc = Math.max(luc, rev + 1), dong = doi.map(([khoa, v]) => ({ khoa, gia_tri: v === null ? '' : JSON.stringify(gon(khoa, v)), ten: String(b.ten || '').slice(0, 40), updated_ms: moc }));
return [{ json: { _ghi: true, _kho: false, dong, tra: { luc, ...xem([...rows.filter(r => !dong.some(d => d.khoa === r.khoa)), ...dong], moc) } } }];
