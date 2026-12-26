// Giá đang giảm trên opalina.vn đi thẳng vào bài và bìa Facebook, không phải gõ lại (anh Thái, 16:02 ngày 26/12/2026). Số liệu là giá thật trên web ngày hôm đó.
//   node n8n/content-studio/build.mjs && node n8n/san-pham-web/build.mjs && node --test scripts/test-gia-web.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const doc = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), src = f => doc('n8n/content-studio/code/' + f), wf = JSON.parse(doc('n8n/content-studio/workflow.json')), node = t => wf.nodes.find(n => n.name === t);
const cfg = { maxPhotos: 10, nguongGhiTien: 5e5, allowedUserIds: ['7'], linkTrongBai: true, kenh: [{ ma: 'web', bat: true, icon: '🛍', chu: 'Website', link: 'https://opalina.vn' }, { ma: 'zalo', bat: true, icon: '💬', chu: 'Zalo', link: 'https://zalo.me/0' }] };
const items = r => ({ all: () => r.map(json => ({ json })), first: () => ({ json: r[0] }) });
const goi = (ten, ctx = {}, vao = []) => { const c = { 'Cấu hình': [cfg], ...ctx }, $ = k => ({ isExecuted: k in c, ...items(c[k] || [{}]) }); return new Function('$', '$input', node(ten).parameters.jsCode)($, items(vao)).map(i => i.json); };
const L = new Function('THEME_KIT', 'cfg', ['uu-dai', 'bai', 'gio', 'dai-gia', 'kieu', 'bia', 'gia-web'].map(f => src(f + '.js')).join('') + ';return { docUuDai, dongUuDai, khoaUuDai, gopUuDai, thayUuDai, chiUuDai, docDongGia, dungBai, docMeta, baiHien, luuMeta, giaSo, giaWeb, phanLoaiWeb, coverKey };')(JSON.parse(doc('data/theme-kit.json')), cfg);
const gia = (price, regular, min, max) => ({ price: String(price), regular_price: String(regular), sale_price: String(price), price_range: min ? { min_amount: String(min), max_amount: String(max) } : null, currency_minor_unit: 0 });
const sp = (id, name, ...g) => ({ id, name, permalink: 'https://opalina.vn/san-pham/m' + id + '/', prices: gia(...g), is_in_stock: true, categories: [], images: [] }), pl = (parent, ten, p, g, con = true) => ({ id: parent * 10 + p % 9, parent, variation: ten && 'Phân loại: ' + ten, prices: gia(p, g), is_in_stock: con });
const WEB = [sp(1525, 'Bông Tai Nụ 4 Cánh Hoa Mini Moissanite Xanh Lá 4 Li &#8211; Bạc S925 Xi Bạch Kim', 720000, 900000), sp(1524, 'Nhẫn Moissanite Trắng 7 Li (Kèm GRA) – Bạc S925 Xi Bạch Kim', 1124000, 1873000), sp(1538, 'Mặt Dây 4 Cánh Hoa Moissanite Xanh Lá 6 Li – Bạc S925', 266000, 295000, 266000, 1441000),
  sp(1548, 'Mặt Dây Moissanite Trắng 5 Li – Bạc S925 Xi Bạch Kim', 266000, 295000, 266000, 581000), sp(1546, 'Bông Tai Nụ Moissanite Trắng 4 Li – Bạc S925 Xi Bạch Kim', 308000, 385000, 308000, 552000), sp(1535, 'Mặt Dây 3 Cánh Hoa Moissanite Trắng 4 Li – Bạc S925', 266000, 295000, 266000, 1050000), sp(9, 'Lắc Tay Thử Bạc S925', 500000, 500000)];
const PL = [pl(1538, 'Combo (Mặt + Dây 42cm)', 1441000, 2644000), pl(1538, 'Dây', 266000, 295000), pl(1538, 'Mặt dây', 1175000, 2349000), pl(1548, 'Combo (Mặt 4 li + Dây)', 579000, 999000), pl(1548, 'Mặt dây 4 li', 313000, 625000), pl(1548, 'Dây', 266000, 295000), pl(1548, 'Mặt dây 5 li', 315000, 630000), pl(1546, '1 chiếc 4 li', 308000, 385000), pl(1546, '1 đôi 4 li', 489000, 611000), pl(1535, 'Mặt dây', 784000, 1568000), pl(1535, 'Dây', 266000, 295000), pl(1535, '', 0, 0)];
const cua = id => WEB.find(p => p.id === id), g = (id, chu = '', ds = PL) => L.giaWeb(cua(id), L.phanLoaiWeb(ds), chu);

test('Giá trên web: mẫu mặt dây lấy giá chiếc mặt, đúng cỡ; bông tai lấy phân loại rẻ nhất kèm giá gốc của chính nó', () => {
  assert.deepEqual(g(1525), { price: 720000, regular: 900000, range: false }); assert.deepEqual(g(9), { price: 500000, regular: 0, range: false });
  assert.deepEqual(g(1538), { price: 1175000, regular: 2349000, range: false, ghi: 'mặt dây' }); assert.deepEqual(g(1535), { price: 784000, regular: 1568000, range: false, ghi: 'mặt dây' });
  assert.equal(g(1548).ghi, 'mặt dây 5 li'); assert.equal(g(1548, 'mặt dây moissanite 4 li bạc').price, 313000); assert.equal(g(1548, 'có cỡ 4 li và 5 li').price, 315000, 'nêu cả hai cỡ thì theo tên mẫu');
  assert.deepEqual(g(1546), { price: 308000, regular: 385000, range: true });
  assert.deepEqual(g(1538, '', [{ error: 'timeout' }]), { price: 266000, regular: 0, range: true, thieu: true }, 'không đọc được phân loại thì không nói giảm bao nhiêu');
  assert.equal(L.giaWeb(cua(1546), L.phanLoaiWeb([pl(1546, '1 chiếc 4 li', 308000, 385000, false), pl(1546, '1 đôi 4 li', 489000, 611000)])).price, 489000, 'phân loại hết hàng thì không báo giá đó');
  assert.deepEqual(L.giaWeb({ id: 1, name: 'X', prices: { price: '72000000', regular_price: '90000000', currency_minor_unit: 2 } }), { price: 720000, regular: 900000, range: false });
});
test('Web đang giảm: bài có giá gốc, mức giảm, nhãn SALE và bìa có khóa ưu đãi mà không gõ giá', () => {
  const u = L.docUuDai(['Bông tai nụ 4 cánh hoa', 'https://opalina.vn/san-pham/m1525/'], g(1525)); assert.deepEqual([u.ma, u.maWeb, u.thu, u.goc, u.giam, u.tiet_kiem, u.to], ['sale', true, 720000, 900000, 20, 180000, 'pct']); assert.equal(L.khoaUuDai(u), 'sale-900-720p20');
  assert.match(L.dungBai({ ud: u, than: 'Thân.', cau: 'Câu.', the: ['#Opalina'] }, { theme: 'newyear', product_json: '[]' }, cfg), /^🔥 SALE NĂM MỚI · GIẢM 20%\n💰 Chỉ còn 720\.000đ \(giá gốc 900\.000đ, tiết kiệm 180\.000đ\)\n\nCâu\.\n\nThân\./);
  const m = L.docUuDai(['Mặt dây'], g(1538)); assert.deepEqual([m.giam, m.to, L.giaSo(m)], [50, 'tien', '1.175.000đ (mặt dây, giá gốc 2.349.000đ, giảm 50%, tiết kiệm 1.174.000đ)'], 'in đúng 50% như nhãn trên website');
  assert.equal(L.docUuDai([], { price: 625000, regular: 781000 }).giam, 20); assert.equal(L.khoaUuDai(L.docUuDai([], g(9))), '', 'web không giảm thì không có nhãn');
  const t = L.docUuDai([], g(1546)); assert.match(L.giaSo(t), /^từ 308\.000đ \(giá gốc 385\.000đ/); assert.match(L.khoaUuDai(t), /-tu$/);
});
test('Nhãn của web không bị chép vào ghi chú: web hết giảm thì bài hết giảm; anh gõ gì thì theo đúng cái đó', () => {
  const W = g(1525), u = L.docUuDai(['Bông tai'], W); assert.equal(L.dongUuDai(u), '');
  const sau = (dong, cu = u, nay = W) => { const d = L.gopUuDai(cu, dong, W, 'Bông tai'); return [d, L.docUuDai(L.thayUuDai('Bông tai', d), nay)]; };
  let [d, x] = sau('flash sale'); assert.deepEqual([d, x.ma, x.goc, x.giam, !!x.maWeb], ['flash sale', 'flash', 900000, 20, false]);
  [d, x] = sau('30%'); assert.deepEqual([x.ma, x.thu, x.giam, x.goc], ['sale', 720000, 30, 1029000], 'gõ 30% thì in 30%');
  [d, x] = sau('650k'); assert.deepEqual([x.ma, x.thu, x.goc], ['', 650000, 0], 'giá khác web thì không mượn giá gốc của web'); assert.match(x.nhac.join(), /Web đang bán mẫu này 720\.000đ/);
  [d, x] = sau('720k'); assert.deepEqual([d, x.ma, x.thu, x.goc, x.giam], ['giá 720.000đ', 'sale', 720000, 900000, 20], 'gõ đúng giá web thì vẫn còn mức giảm của web'); assert.equal(L.docUuDai(['Bông tai', d], { price: 900000, regular: 0 }).thu, 720000);
  [d, x] = sau('bỏ sale'); assert.deepEqual([d, x.ma, x.thu, x.goc], ['bỏ sale', '', 720000, 0]); [d, x] = sau('sale đến 31/12', x); assert.deepEqual([x.ma, x.goc, x.den], ['sale', 900000, '31/12'], 'gõ sale lại thì mức giảm của web quay về');
  [d, x] = sau('ẩn giá'); assert.deepEqual([d, x.ma, x.an, x.thu], ['ẩn giá', '', true, 0]);
  [d, x] = sau('+ dây bạc 550k'); assert.deepEqual([x.ma, x.maWeb, x.thu, x.goc, x.mon.length], ['sale', true, 1270000, 1450000, 2]); assert.doesNotMatch(d, /sale/);
  assert.equal(L.docUuDai(['Bông tai'], { price: 900000, regular: 0 }).ma, '');
});
test('“theo giá web”: bỏ giá đã gõ, kể cả giá nằm trong câu mô tả, rồi lấy lại giá đang bán', () => {
  const W = g(1525), mo = 'Bông tai nụ moissanite 850k 10%'; for (const s of ['theo giá web', 'Lấy giá trên web nhé', 'giá web', 'giá trên website', 'theo giá đang bán trên opalina.vn']) { assert.ok(L.chiUuDai(s), s); const u = L.docUuDai([mo, s], W); assert.deepEqual([u.thu, u.goc, u.giam, u.theoWeb], [720000, 900000, 20, true], s); }
  const u = L.docUuDai([mo, 'theo giá web'], W), d = L.gopUuDai(u, 'flash sale đến 31/12', W, mo), x = L.docUuDai(L.thayUuDai(mo + '\ntheo giá web', d), W); assert.deepEqual([x.ma, x.thu, x.goc, x.den], ['flash', 720000, 900000, '31/12'], d);
  assert.equal(L.docUuDai([mo, 'theo giá web', '3tr 30%'], W).thu, 3e6); assert.match(L.docUuDai([mo, 'theo giá web']).nhac.join(), /chưa khớp sản phẩm nào/); assert.equal(L.docUuDai([mo, 'theo giá web']).thu, 0);
  for (const s of ['giá web 720k', 'trên web giá 720.000đ', 'xem trên web nhé', 'website opalina.vn']) assert.ok(!L.docDongGia(s)?.web, s);
});

const chat_id = '7', anh = JSON.stringify([{ key: 'inbox/a.jpg', kind: 'photo' }, { key: 'inbox/b.jpg', kind: 'photo' }]), CAT = { 'Catalog: sản phẩm opalina.vn': WEB, 'Catalog: giá phân loại': PL };
const soan = (id, chu = '', o = {}) => { const p = cua(id), bo = [{ id: 6, chat_id, msg_id: '7:1', kind: 'photo', media_group: 'web:sp' + id + '-1', r2_key: 'inbox/a.jpg', mime: 'image/jpeg', used_by: '', created_ms: Date.now() - 6e4, text: '' }, { id: 7, chat_id, msg_id: '7:2', kind: 'link', media_group: 'web:sp' + id + '-1', r2_key: '', used_by: '', created_ms: Date.now() - 6e4, text: p.name.replace('&#8211;', '–') + '\n' + p.permalink }, ...(chu ? [{ id: 8, chat_id, msg_id: '7:3', kind: 'text', media_group: 'web:sp' + id + '-1', r2_key: '', used_by: '', created_ms: Date.now() - 6e4, text: chu }] : [])];
  return goi('Soạn: chuẩn bị', { 'TG: đọc nút': [{ chat_id, act: 'c', draft_id: '6', arg: '' }], 'Soạn: tư liệu của chat': bo, ...CAT, ...o })[0]; };
const ai = o => ({ choices: [{ message: { content: JSON.stringify({ product_ids: [], caption: 'Câu mở.\n\nThân bài.\n\n💌 Nhắn Opalina.', uu_dai: 'Dịp đẹp để tặng.', km: { nhan: '', phan_tram: 0, gia: 0 }, hashtags: ['#Opalina'], confidence: 0.9, ...o }) } }] });
const kiem = (j, o) => goi('Kiểm bài', { 'Soạn: chuẩn bị': [j] }, [ai(o)])[0];
test('Đi trọn đường: lấy sản phẩm 1525 từ web, không gõ giá → bài có SALE, bìa có dải giảm giá', () => {
  const j = soan(1525); assert.equal(j.empty, false, j.reply); assert.match(j.messages[1].content, /ƯU ĐÃI ĐÃ XÁC NHẬN: SALE[^\n]*có giảm giá/); assert.deepEqual([j.catalog_by_id[1525].price, j.catalog_by_id[1525].regular], [720000, 900000]);
  const r = kiem(j, { product_ids: [1525], km: { nhan: '', phan_tram: 20, gia: 720000 } }), M = L.docMeta(r); assert.match(r.caption, /^🔥 SALE.* · GIẢM 20%\n💰 Chỉ còn 720\.000đ \(giá gốc 900\.000đ, tiết kiệm 180\.000đ\)\n\nDịp đẹp để tặng\./); assert.doesNotMatch(r.notes, /720|sale/i, 'AI chép lại giá web thì không ghi cứng vào ghi chú'); assert.equal(M.uk, 'sale-900-720p20');
  const [a] = goi('Ảnh: chuẩn bị', {}, [r]); assert.equal(a._edit, true); assert.deepEqual([a._ud.thu, a._ud.goc, a._ud.giam], [720000, 900000, 20]); assert.ok(a._dai, 'có mẫu dải giảm giá'); assert.match(a._cacheKey, /_usale-900-720p20$/);
  const m = kiem(soan(1538), { product_ids: [1538] }); assert.match(m.caption, /GIẢM NGAY 1\.174\.000đ\n💰 Chỉ còn 1\.175\.000đ \(mặt dây, giá gốc 2\.349\.000đ, giảm 50%\)/); assert.equal(JSON.parse(m.product_json)[0].ghi, 'mặt dây');
  assert.match(kiem(soan(1525, '650k 10%'), { product_ids: [1525] }).caption, /Chỉ còn 650\.000đ/, 'anh gõ giá thì theo giá anh gõ'); assert.match(soan(9).messages[1].content, /\nKhông có ưu đãi\./);
  assert.match(kiem(soan(1538, '', { 'Catalog: giá phân loại': [{ error: 'x' }] }), { product_ids: [1538] }).caption, /\n\nGiá từ 266\.000đ\n\n/, 'web không trả phân loại: chỉ ghi giá từ, không bịa mức giảm');
});
test('Chưa chắc là mẫu nào: AI chọn được mẫu đang giảm thì vẫn có nhãn và câu ưu đãi', () => {
  const bo = [{ id: 6, chat_id, msg_id: '7:1', kind: 'photo', media_group: 'g', r2_key: 'inbox/a.jpg', mime: 'image/jpeg', used_by: '', created_ms: Date.now() - 6e4, text: 'bông tai moissanite' }], j = goi('Soạn: chuẩn bị', { 'TG: đọc nút': [{ chat_id, act: 'c', draft_id: '6', arg: '' }], 'Soạn: tư liệu của chat': bo, ...CAT })[0];
  assert.equal(j.sure_id, null); assert.match(j.messages[1].content, /ĐANG GIẢM GIÁ/); assert.match(j.messages[1].content, /Chủ shop không ghi ưu đãi\. Mẫu bạn chọn/); assert.match(kiem(j, { product_ids: [1525] }).caption, /^🔥 SALE.*\n💰 Chỉ còn 720\.000đ.*\n\nDịp đẹp để tặng\./);
});

// Bản nháp thật D2612261539i86: soạn lúc 15:39, chữ có giảm 20% ở cuối bài mà bìa không có dải.
const CU = (o = {}, ud = {}) => { const { row = {}, spc } = o, s = { id: 1525, name: 'Bông tai nụ', price: 720000, regular: 900000, range: false, link: 'https://opalina.vn/san-pham/m1525/', ...spc }, M = { v: 1, goc: 'D1', than: 'Thân bài.', the: ['#Opalina'], ud: { ma: '', ten: '', icon: '', dip: '', thu: s.price, goc: s.regular, giam: 20, tiet_kiem: s.regular - s.price, den: '', pct: 0, bot: 0, tuWeb: true, tu: s.range, an: false, to: 'pct', luat: 3, ...ud }, uk: '', cau: '', giong: 'auto', ls: [] };
  return { draft_id: 'D2612261539i86', chat_id, status: 'review', theme: 'newyear', image_mode: 'pair.lavang', product_ids: String(s.id), product_json: JSON.stringify([s]), notes: 'Bông tai nụ 4 cánh\nhttps://opalina.vn/san-pham/m1525/', caption: 'Thân bài.\n\nGiá 720.000đ (giá gốc 900.000đ, giảm 20%, tiết kiệm 180.000đ)', media_json: anh, fb_post_id: '', updated_ms: 5, meta_json: JSON.stringify(M), ...row }; };
const nhanh = (row, act = 'v', o = {}, x = {}) => goi('Bài: sửa nhanh', { 'TG: đọc nút': [{ chat_id, act, draft_id: row.draft_id, arg: '', brief: '', ...o }], 'Sửa: đọc bài': [row], 'Sửa: giá web': WEB, 'Sửa: giá phân loại': PL, ...x })[0], can = (row, act = 'v', o = {}) => goi('Sửa: tìm mã', { 'TG: đọc nút': [{ chat_id, act, draft_id: row.draft_id, arg: '', brief: '', ...o }] }, [row])[0].can;
test('Bản nháp soạn trước khi sửa lỗi: mở ra là chữ và bìa có giảm giá; bài đã hẹn, đã đăng thì để nguyên', () => {
  const r = CU(), M = L.docMeta(r); assert.deepEqual([M.doi, M.uk], ['web', 'sale-900-720p20']); assert.equal(can(r), true); assert.match(L.baiHien(M, r, cfg), /^🔥 SALE NĂM MỚI · GIẢM 20%/);
  const x = nhanh(r); assert.equal(x._route, 'anh'); assert.match(x.caption, /^🔥 SALE NĂM MỚI · GIẢM 20%\n💰 Chỉ còn 720\.000đ/); assert.match(x._warn.join(), /opalina\.vn vào bài và bìa/); assert.equal(L.docMeta(x).doi, undefined); assert.equal(goi('Ảnh: chuẩn bị', {}, [x])[0]._ud.nhan, 'SALE NĂM MỚI');
  assert.match(nhanh(r, 'v', {}, { 'Sửa: giá web': [{ error: 'x' }], 'Sửa: giá phân loại': [{}] }).caption, /^🔥 SALE/, 'web không trả lời thì dùng số đã lưu');
  for (const status of ['scheduled', 'posted', 'saved']) { const y = L.docMeta({ ...r, status }); assert.deepEqual([y.doi, y.uk], [undefined, ''], status); }
  assert.equal(L.docMeta(CU({ row: { notes: 'Bông tai\nbỏ sale' } })).doi, undefined); assert.equal(L.docMeta(CU({}, { an: true })).doi, undefined);
  const dang = o => goi('Đăng: chọn bài', { 'Bài: đọc (đăng)': [r], 'TG: đọc nút': [{ chat_id, act: 'p', draft_id: r.draft_id }] }, [{ ...r, ...o }])[0]; assert.match(dang({}).reply, /chưa có dải giảm giá.*\/xem/);
});
test('Bản nháp mặt dây ghi “từ 266.000đ” (giá sợi dây): mở ra đọc lại web thành giá chiếc mặt; web im thì chờ, không in sai', () => {
  const r = CU({ spc: { id: 1538, price: 266000, regular: 295000, range: true } }, { giam: 9 }); assert.deepEqual([L.docMeta(r).doi, L.docMeta(r).uk], ['web', '']); const x = nhanh(r); assert.match(x.caption, /Chỉ còn 1\.175\.000đ \(mặt dây, giá gốc 2\.349\.000đ/); assert.equal(JSON.parse(x.product_json)[0].range, false);
  assert.equal(nhanh(r, 'v', {}, { 'Sửa: giá phân loại': [{ error: 'x' }] })._route, 'xem'); assert.doesNotMatch(nhanh(r, 'km', { arg: 'sale' }, { 'Sửa: giá phân loại': [{ error: 'x' }] }).caption, /giảm \d|gốc/i);
});
test('Nút 🌐 Theo giá web bỏ giá đã gõ; bìa thiếu dải thì mở bài là dựng lại', () => {
  const g1 = nhanh(CU(), 'km', { brief: '650k 10%' }); assert.match(g1.caption, /650\.000đ/); assert.match(JSON.stringify(node('TG: menu ưu đãi').parameters), /\$json\.draft_id \+ '\|web'/); assert.ok(new RegExp(JSON.parse(doc('data/lenh-web.json')).km.arg).test('web'));
  const w = nhanh({ ...g1, updated_ms: 9 }, 'km', { arg: 'web' }); assert.match(w.caption, /Chỉ còn 720\.000đ/); assert.match(w.notes, /\ntheo giá web$/); assert.equal(nhanh({ ...g1, updated_ms: 9 }, 'v')._route, 'anh', 'chưa có bìa mang giá này');
  const m = JSON.parse(w.media_json); m[0].edits = { [L.coverKey(w.image_mode, w.theme, L.docMeta(w).uk)]: 'edited/x.jpg' }; assert.equal(nhanh({ ...w, updated_ms: 9, media_json: JSON.stringify(m) }, 'v')._route, 'xem');
});
test('Mẫu lấy từ web hay có link rõ ràng: AI bỏ trống mã sản phẩm thì bài vẫn gắn đúng mẫu và còn mức giảm; câu “giống mẫu …” thì không ép', () => {
  const j = soan(1525); assert.deepEqual(j.chac_ids, [1525]);
  for (const o of [{}, { product_ids: [1525], confidence: 0.3 }, { product_ids: [999] }]) { const r = kiem(j, o); assert.equal(r.product_ids, '1525'); assert.match(r.caption, /GIẢM 20%[\s\S]*https:\/\/opalina\.vn\/san-pham\/m1525\//); }
  const cu = { ...kiem(j, {}), status: 'review', updated_ms: 5, chat_id, media_json: anh }, v = goi('Soạn: chuẩn bị', { 'TG: đọc nút': [{ chat_id, act: 'r', draft_id: cu.draft_id, arg: 'gift' }], 'Bài: đọc (viết lại)': [cu], ...CAT })[0]; assert.deepEqual(v.chac_ids, [1525]); assert.match(kiem(v, {}).caption, /GIẢM 20%/, 'viết lại mà AI bỏ trống thì không mất giảm giá');
  assert.deepEqual(soan(1525, 'giống mẫu https://opalina.vn/san-pham/m1525/ nhưng đá trắng').chac_ids, []);
});
