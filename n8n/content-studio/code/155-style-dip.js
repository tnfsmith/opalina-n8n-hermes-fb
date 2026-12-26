// 🎨 /style: chọn style nào được dùng cho dịp nào. Nút: st|<dịp>|<việc>. Việc: m:<trang> danh sách dịp · v:<trang> style của dịp · t:<mã>:<trang> bật, tắt style (b.<bố cục> là bố cục, * là dùng lại tất cả) · a gửi ảnh mẫu.
// Ra: ghi = dòng content_config cần lưu, rev = mốc sửa phải còn đúng (0 = chưa có dòng). Web đọc cùng dòng này (khóa styleDip), nên đổi bên nào bên kia thấy ngay.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, now = Date.now(), chat_id = b.chat_id, [viec, so1 = '', so2 = ''] = String(b.arg || 'm:0').split(':');
const ds = dsDipStyle(now), dip = ds.find(d => d.theme === b.draft_id), tinCu = String(cfg.cq?.message?.message_id || ''), LINK = 'https://content.opalina.vn/#/style';
const trang = (a, moi, t) => { const n = Math.max(1, Math.ceil(a.length / moi)), i = Math.min(Math.max(0, Number(t) || 0), n - 1); return { a: a.slice(i * moi, i * moi + moi), i, n }; };
const ra = (reply, hang, o = {}) => [{ json: { chat_id, dip: dip?.theme || '', ghi: null, rev: 0, anh: '', sua: cfg.cq && viec !== 'a' ? tinCu : '', ...o, tin: { reply, ban_phim: banPhim(hang) } } }];
if (!dip) {
  const T = trang(ds, 7, so1);
  return ra('🎨 STYLE THEO DỊP\nChọn dịp để bật, tắt style bìa, bố cục và bảng giá dùng cho dịp đó. Bài mới và bài chuyển sang dịp nào thì lấy style ít dùng nhất đang bật của dịp đó.\nXem ảnh thật và tạo style mới: ' + LINK,
    [...T.a.map(d => [[[d.icon, d.ten, '·', [kieuDung(d.theme).length + '/' + kieuCua(d.theme).length + ' style', conChu(d)].filter(Boolean).join(' · ')].join(' '), 'st|' + d.theme + '|v:0']]), [[T.i + 1 < T.n ? '➡️ Dịp khác (' + (T.i + 2) + '/' + T.n + ')' : '⏮ Về đầu', 'st||m:' + (T.i + 1) % T.n]]]);
}
const th = dip.theme; let dau = '', o = {}, dang = kieuDung(th).map(k => k.ma), bo = boDung(th);
if (viec === 't') {
  const ma = so1.replace(/^b\./, 'b:'), k = doiStyle(cfg.styleDip, th, ma);
  if (k.loi) dau = '⚠️ ' + k.loi;
  else {
    const dong = $('Cài đặt: đọc').all().map(i => i.json).filter(r => r.khoa === 'styleDip').sort((x, y) => Number(y.updated_ms) - Number(x.updated_ms))[0], rev = Number(dong?.updated_ms) || 0;
    napStyle({ ...cfg, styleDip: k.v }); dang = kieuDung(th).map(x => x.ma); bo = boDung(th);
    o = { rev, ghi: { khoa: 'styleDip', gia_tri: Object.keys(k.v).length ? JSON.stringify(k.v) : '', ten: 'Telegram', updated_ms: Math.max(now, rev + 1) } };
  }
}
const muc = [...kieuCua(th).map(k => ({ ma: k.ma, bat: dang.includes(k.ma), chu: k.ten + (k.them ? ' (tự tạo)' : '') + ' · ' + daiDung('pair.' + k.ma + '.' + daiGan(th, k.ma), th, null).ten })), ...BO_GHEP.map(x => ({ ma: 'b.' + x, bat: bo.includes(x), chu: 'Bố cục ' + TEN_BO[x].toLowerCase() }))];
const T = trang([...muc, ...(muc.some(m => !m.bat) ? [{ ma: '*', chu: 'Dùng lại tất cả' }] : [])], 5, viec === 't' ? so2 : viec === 'v' ? so1 : 0);
return ra([dau, dip.icon + ' ' + dip.ten.toUpperCase() + (conChu(dip) ? ' (' + conChu(dip) + ')' : ''), 'Đang bật ' + dang.length + '/' + kieuCua(th).length + ' style, ' + bo.length + '/3 bố cục. Bấm một dòng để bật ✅ hoặc tắt ⬜. Chữ sau dấu · là bảng giá đi kèm style.', 'Bìa đã dựng giữ nguyên. Đổi bảng giá, tạo style mới: ' + LINK + '/' + th].filter(Boolean).join('\n'),
  [...T.a.map(m => [[(m.ma === '*' ? '♻️ ' : m.bat ? '✅ ' : '⬜ ') + m.chu, 'st|' + th + '|t:' + m.ma + ':' + T.i]]), [[T.i + 1 < T.n ? '➡️ Trang ' + (T.i + 2) + '/' + T.n : '⏮ Về đầu', 'st|' + th + '|v:' + (T.i + 1) % T.n]], [['🖼 Xem ảnh các style', 'st|' + th + '|a']], [['↩️ Chọn dịp khác', 'st||m:0']]],
  viec === 'a' ? { anh: STYLE_ANH[th] || '' } : o);
