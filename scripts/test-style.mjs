// Bộ style theo dịp: danh mục, tự chọn cho bài mới và bài chuyển dịp, style tự tạo, lệnh /style. Chạy qua đúng mã trong workflow.
// node n8n/content-studio/build.mjs && node --test scripts/test-style.mjs
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { veLo } from './ve-lo.mjs';
const doc = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url))), src = f => fs.readFileSync(new URL('../n8n/content-studio/code/' + f, import.meta.url), 'utf8');
const W = doc('n8n/content-studio/workflow.json'), nodes = Object.fromEntries(W.nodes.map(n => [n.name, n.parameters])), TK = doc('data/theme-kit.json'), CK = doc('data/cover-kit.json'), FONT = doc('data/cover-font.json'), DIP = Object.keys(TK).filter(t => t !== '_doc'), MA = {};
const cfg = { maxPhotos: 10, allowedUserIds: ['7'], postSlots: ['11:30', '20:00'], occasionLeadDays: 7, linkTrongBai: true, styleDip: {}, styleThem: [], kenh: [{ ma: 'web', bat: true, icon: '🛍', chu: 'Website Opalina', link: 'https://opalina.vn' }] };
const NAY = Date.parse('2026-12-26T15:00+07:00'), items = rows => ({ all: () => rows.map(json => ({ json })), first: () => ({ json: rows[0] }) });
function goi(name, data = {}, input = [], now = NAY) {
  const ctx = { 'Cấu hình': [cfg], ...data }, $ = k => { if (!(k in ctx)) return { isExecuted: false, all: () => { throw new Error('Node chưa chạy: ' + k); }, first: () => { throw new Error('Node chưa chạy: ' + k); } }; return { isExecuted: true, ...items(ctx[k]) }; }, Gio = class extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } };
  MA[name] ||= new Function('$', '$input', '$getWorkflowStaticData', 'Date', nodes[name].jsCode); return MA[name]($, items(input), () => ({}), Gio).map(i => i.json);
}
const K = new Function('THEME_KIT', src('uu-dai.js') + src('dai-gia.js') + src('kieu.js') + ';return { napStyle, kieuCua, kieuDung, boDung, daiGan, daiTay, datKieu, timKieu, dsKieu, trangKieu, tenKieu, DAI_GIA, DAI_DIP, tenDai, daiDung };')(TK);
const { LUAT_CAI_DAT } = new Function(src('cai-dat.js') + ';return { LUAT_CAI_DAT };')();
const RIENG = { ma: 'ztest01', ten: 'Bướm tím than', title: 'Dịu Dàng Như Em', deco: 'buom', dai: 'dem', dark: ['#1b1440', '#3a2a7a'], light: ['#f4f0ff', '#e2d9ff'], accent: '#7a5cc8', dip: ['newyear', 'valentine'] };
const anh = i => ({ chat_id: '7', msg_id: '7:' + i, kind: 'photo', media_group: 'g1', r2_key: 'inbox/2026/12/a' + i + '.jpg', ok: true, created_ms: 10 - i, used_by: '', text: i ? '' : 'Lắc tay bạc S925 đính xà cừ, quà năm mới, giá 3tr6 30%\nghép 2 ảnh làm bìa' }), bo = [0, 1].map(i => ({ id: 6 + i, ...anh(i) }));
const soan = (gan, o = {}, chu) => goi('Soạn: chuẩn bị', { 'Cấu hình': [{ ...cfg, ...o }], 'TG: đọc nút': [{ chat_id: '7', act: 'c', draft_id: '6', arg: '' }], 'Soạn: tư liệu của chat': chu ? bo.map((r, i) => i ? r : { ...r, text: chu }) : bo, 'Catalog: sản phẩm opalina.vn': [], 'Soạn: bài gần đây': gan })[0];
const thanhBai = (j, i) => ({ chat_id: '7', draft_id: 'Dn' + i, status: 'review', theme: j.theme, image_mode: j.image_mode, product_ids: '', notes: '', updated_ms: NAY - 1e6 + i * 1e3, meta_json: JSON.stringify({ v: 1, goc: 'Dn' + i, than: 'Bài số ' + i, the: [], cau: '', giong: 'auto', ls: [] }) });
const loat = (n, o, chu) => { const ds = []; for (let i = 0; i < n; i++) { const j = soan(ds, o, chu); assert.ok(!j.empty, j.reply); ds.push(thanhBai(j, i)); } return ds.map(d => d.image_mode); };

test('Danh mục: mọi style có đủ tên, từ khóa, bối cảnh, tiêu đề, màu; không trùng tên trong một dịp; mỗi dịp lớn từ 5 style, 4 tiêu đề, 4 bảng giá khác nhau', () => {
  let tong = 0; for (const th of DIP) {
    const ds = TK[th].kieu || []; if (!ds.length) continue; tong += ds.length; assert.ok(ds.length >= 5, th); assert.equal(new Set(ds.map(k => k.ten.toLowerCase())).size, ds.length, th); assert.equal(new Set(ds.map(k => k.ma)).size, ds.length, th);
    for (const k of ds) { assert.ok(k.ten && k.scene && k.tu?.length, th + k.ma); assert.match(k.ma, /^[a-z]{2,20}$/); const c = CK[th].kieu?.[k.ma]; assert.ok(c?.title || CK[th].title, th + '.' + k.ma); for (const ch of (c?.title || CK[th].title).normalize('NFC').replace(/ /g, '')) assert.ok(FONT.script[ch], 'thiếu nét chữ ' + ch); }
    assert.ok(new Set(ds.map(k => CK[th].kieu?.[k.ma]?.title || CK[th].title)).size >= (th === 'blackfriday' ? 1 : 4), th + ' ít tiêu đề'); assert.ok(new Set(ds.map(k => K.daiDung('pair.' + k.ma, th, { ma: 'sale' }).ma)).size >= 4, th + ' ít bảng giá');
  }
  assert.ok(tong >= 130, String(tong)); assert.equal(K.DAI_GIA.length, 16);
});
test('Ảnh mẫu trong docs/style khớp danh mục: chạy node scripts/gen-style-anh.mjs sau khi sửa', async () => {
  const { DIP_ANH, maAnh } = await import('./gen-style-anh.mjs'), ma = doc('docs/style/ma.json'); for (const t of DIP_ANH) { assert.equal(ma[t], maAnh(t), t); assert.ok(fs.statSync(new URL('../docs/style/' + t + '.jpg', import.meta.url)).size > 5e4, t); }
});
test('Mọi dịp × mọi style vẽ được, có dải giá, không đè lên ảnh sản phẩm; style tự tạo cũng vậy', async () => {
  const phang = (w, h, [r, g, b]) => { const d = new Uint8Array(w * h * 3); for (let p = 0; p < d.length; p += 3) { d[p] = r; d[p + 1] = g; d[p + 2] = b; } return { w, h, d }; }, mau = [1, 250, 3]; let i = 0;
  const uu = { ma: 'sale', ten: 'SALE', nhan: 'SALE', thu: 3e6, goc: 429e4, giam: 30, tiet_kiem: 129e4, to: 'tien', den: '' }, viec = DIP.flatMap(th => (TK[th].kieu || [{ ma: '' }]).map(k => ({ th, ma: k.ma, bo: ['', 'tapchi', 'lehoi'][i++ % 3], dai: K.daiDung('pair.' + k.ma, th, null).ma })));
  for (const b of ['', 'tapchi', 'lehoi']) viec.push({ th: 'newyear', ma: RIENG.ma, bo: b, dai: RIENG.dai, them: RIENG });
  const ra = await veLo(viec, { anh: [phang(600, 800, mau), phang(800, 600, mau)], uu, mau }); assert.equal(ra.filter(Boolean).length, viec.length);
  ra.forEach((r, n) => { const t = viec[n].th + '.' + viec[n].ma + '.' + viec[n].bo; assert.deepEqual([r.w, r.h], [1080, 1350], t); assert.ok(r.sp > .17 * 1080 * 1350, t + ' ảnh nhỏ ' + r.sp); });
});
test('Soạn liền nhiều bài cùng dịp: không trùng style tới khi dùng hết, quay lại thì khác bố cục, hai bài liền nhau luôn khác nhau', () => {
  const m = loat(12), st = m.map(x => x.split('.')[1]), n = TK.newyear.kieu.length; assert.ok(m.every(x => /^pair/.test(x)), m.join()); assert.equal(new Set(st.slice(0, n)).size, n, st.join()); assert.equal(new Set(m.map(x => x.split('.').slice(0, 2).join('.'))).size, 12, m.join());
  st.forEach((s, i) => assert.ok(!i || s !== st[i - 1], m.join())); assert.equal(new Set(m.slice(0, 3).map(x => x.split('.')[0])).size, 3, m.join());
});
test('Bot tự ghép bìa khi AI thấy hai ảnh hợp nhau: cũng xoay đủ ba bố cục, không trùng cặp style và bố cục', () => {
  const ds = [], viet = { choices: [{ message: { content: JSON.stringify({ caption: 'Lắc tay bạc S925 đính xà cừ, đeo hằng ngày hay đi tiệc đều hợp, món quà năm mới dễ thương.', hashtags: [], product_ids: [], uu_dai: '', pair_ok: true }) } }] };
  for (let i = 0; i < 10; i++) { const j = soan(ds, {}, 'Lắc tay bạc S925 đính xà cừ, quà năm mới, giá 3tr6 30%'); assert.match(j.image_mode, /^event\./); const [b] = goi('Kiểm bài', { 'Soạn: chuẩn bị': [j], 'Soạn: gắn ảnh': [{ seen: 2 }] }, [viet]); ds.push(thanhBai(b, i)); }
  const m = ds.map(d => d.image_mode); assert.ok(m.every(x => /^pair/.test(x)), m.join()); assert.equal(new Set(m).size, 10, m.join()); assert.equal(new Set(m.map(x => x.split('.')[0])).size, 3);
});
test('Style và bố cục anh tắt thì không tự chọn nữa; ghi chú nêu tên vẫn được; tắt hết thì coi như dùng tất cả', () => {
  const ma = TK.newyear.kieu.map(k => k.ma), o = { styleDip: { newyear: { tat: ma.slice(2), bo: ['pair_tapchi'] } } }, m = loat(5, o); assert.ok(m.every(x => x.startsWith('pair_tapchi.') && ma.slice(0, 2).includes(x.split('.')[1])), m.join()); assert.equal(new Set(m.map(x => x.split('.')[1])).size, 2);
  const tuGoi = TK.newyear.kieu[4]; assert.equal(soan([], o, 'Lắc tay bạc S925 quà năm mới, giá 3tr6\nghép 2 ảnh làm bìa\ntrang trí ' + tuGoi.tu[0]).image_mode.split('.')[1], tuGoi.ma);
  assert.match(soan([], o, 'Lắc tay bạc S925 quà năm mới, giá 3tr6\nghép 2 ảnh làm bìa lễ hội').image_mode, /^pair_lehoi\./); assert.ok(new Set(loat(6, { styleDip: { newyear: { tat: ma } } }).map(x => x.split('.')[1])).size === 6);
});
test('Chuyển dịp: lấy style ít dùng nhất đang bật, đổi bố cục, dải giá chọn tay đi theo, dải theo style thì đổi theo style mới', () => {
  const cu = (i, image_mode) => ({ ...thanhBai({ theme: 'christmas', image_mode }, i), status: 'posted', fb_post_id: '1_' + i, notes: 'Lắc tay bạc S925 ngọc trai\n3tr6 30%', product_json: '[]', media_json: JSON.stringify([0, 1].map(n => ({ key: 'inbox/a' + i + n + '.jpg', kind: 'photo', mime: 'image/jpeg' }))) });
  const chuyen = (r, gan, o = {}) => goi('Soạn: chuẩn bị', { 'Cấu hình': [{ ...cfg, ...o }], 'TG: đọc nút': [{ chat_id: '7', act: 'cd', draft_id: r.draft_id, arg: 'newyear:Xabc12345:' + gan.length, brief: '' }], 'Bài: đọc (viết lại)': [r], 'Soạn: tư liệu của chat': [], 'Soạn: bài gần đây': [r, ...gan], 'Catalog: sản phẩm opalina.vn': [] })[0];
  const o = { styleDip: { newyear: { tat: ['ly'], dai: { kimcuong: 'tem' } }, christmas: { dai: { tuyet: 'reu' } } }, styleThem: [RIENG] }, ds = []; for (let i = 0; i < 8; i++) { const j = chuyen(cu(20 + i, 'pair.tuyet.reu'), ds, o); assert.ok(!j.empty, j.reply); ds.push(thanhBai(j, i)); }
  const m = ds.map(d => d.image_mode), st = m.map(x => x.split('.')[1]); assert.equal(new Set(st).size, 8, m.join()); assert.ok(!st.includes('ly') && st.includes(RIENG.ma), m.join()); assert.ok(m.every(x => !/\.reu$/.test(x)), 'dải gắn với style cũ không theo sang'); assert.ok(m.some(x => /kimcuong\.tem$/.test(x))); assert.ok(m.some(x => x.endsWith('.' + RIENG.ma + '.dem'))); assert.equal(new Set(m.map(x => x.split('.')[0])).size, 3);
  assert.match(chuyen(cu(40, 'pair.tuyet.hong'), [], o).image_mode, /\.hong$/, 'dải anh chọn tay thì giữ');
});
test('Style tự tạo: gọi bằng tên, hiện trong menu 🎀, sang bước vẽ kèm đủ màu và họa tiết; xóa style thì bài cũ vẫn mở được', () => {
  const o = { styleThem: [RIENG] }, r = { chat_id: '7', draft_id: 'D1', status: 'review', theme: 'newyear', image_mode: 'pair.' + RIENG.ma + '.dem', product_ids: '', product_json: '[]', notes: 'Lắc tay bạc S925\n3tr6 30%', caption: 'x', updated_ms: 5, media_json: JSON.stringify([0, 1].map(n => ({ key: 'inbox/b' + n + '.jpg', kind: 'photo', mime: 'image/jpeg' }))), meta_json: JSON.stringify({ v: 1, goc: 'D1', than: 'Lời', the: [], ud: { ma: 'sale', ten: 'SALE', thu: 3e6, goc: 429e4, giam: 30, pct: 30, to: 'tien', luat: 3 }, uk: 'k', cau: '', giong: 'auto', ls: [] }) };
  const doi = (b, h = o, bai = r) => goi('Ảnh: đổi chế độ', { 'Cấu hình': [{ ...cfg, ...h }], 'TG: đọc nút': [{ chat_id: '7', draft_id: 'D1', act: 'tt', arg: '', ...b }] }, [bai])[0];
  const m = doi({}); assert.equal(m.o.length, 6); assert.equal(m.tiep, 1); const tat = []; for (let i = 0; i < Number(/\/(\d+)\)/.exec(m.them)[1]); i++) tat.push(...doi({ arg: 'trang' + i }).o.map(x => x[1])); assert.ok(tat.includes('tt|D1|' + RIENG.ma)); assert.ok(tat.every(x => Buffer.byteLength(x) <= 64)); for (const k of TK.newyear.kieu) assert.ok(tat.includes('tt|D1|' + k.ma), k.ma);
  assert.equal(doi({ arg: 'ly' }).image_mode, 'pair.ly', 'dải gắn với style tự tạo không theo sang style khác'); assert.equal(doi({ arg: RIENG.ma }, o, { ...r, image_mode: 'pair.ly' }).image_mode, 'pair.' + RIENG.ma + '.dem'); assert.equal(doi({ act: 'dg', arg: 'auto' }, o, { ...r, image_mode: 'pair.' + RIENG.ma + '.hong' }).image_mode, 'pair.' + RIENG.ma + '.dem');
  const [v] = goi('Ảnh: chuẩn bị', { 'Cấu hình': [{ ...cfg, ...o }] }, [r]); assert.deepEqual([v._ma, v._them.deco, v._them.title, v._dai.ma], [RIENG.ma, 'buom', RIENG.title, 'dem']); const [x] = goi('Ảnh: chuẩn bị', {}, [r]); assert.equal(x._them, null);
  K.napStyle(o); assert.equal(K.timKieu('trang trí bướm tím than', 'newyear').ma, RIENG.ma); assert.equal(K.timKieu('bìa bướm tím than', 'tet').theme, 'newyear'); assert.equal(K.timKieu('lắc tay bướm tím than bạc S925', 'newyear'), null); assert.equal(K.tenKieu(r.image_mode, 'newyear'), RIENG.ten); K.napStyle({}); assert.equal(K.tenKieu(r.image_mode, 'newyear'), ''); assert.ok(K.kieuCua('newyear').every(k => k.ma !== RIENG.ma));
});
test('Cài đặt style: nhận bộ đúng, từ chối dữ liệu lạ; hai bên bot và web dùng chung luật', () => {
  const D = LUAT_CAI_DAT.styleDip, T = LUAT_CAI_DAT.styleThem; assert.equal(D({}), ''); assert.equal(D({ newyear: { tat: ['ly'], dai: { hoa: 'tem' }, bo: ['pair'] } }), ''); for (const x of [null, [], { newyear: { la: 1 } }, { newyear: { tat: [] } }, { newyear: { tat: ['A b'] } }, { newyear: { bo: ['xyz'] } }, { newyear: { bo: [] } }, { newyear: { dai: { hoa: '<b>' } } }]) assert.ok(D(x), JSON.stringify(x));
  assert.equal(T([]), ''); assert.equal(T([RIENG]), ''); for (const x of [{ ma: 'ly' }, { ten: '' }, { ten: 'a\nb' }, { title: '<script>' }, { title: 'Tết 🎉' }, { accent: 'red' }, { dark: ['#000000'] }, { dip: [] }, { deco: '' }, { la: 1 }]) assert.ok(T([{ ...RIENG, ...x }]), JSON.stringify(x)); assert.ok(T([RIENG, RIENG]), 'trùng mã');
});
const nutStyle = (draft_id, arg, o = {}, rows = []) => goi('Style: xử lý', { 'Cấu hình': [{ ...cfg, cq: { message: { message_id: 9 } }, ...o }], 'TG: đọc nút': [{ chat_id: '7', act: 'st', draft_id, arg }], 'Cài đặt: đọc': rows })[0], phim = r => r.tin.ban_phim.rows.map(x => x.row.buttons[0]).map(b => [b.text, b.additionalFields.callback_data]);
test('/style trên Telegram: dịp sắp tới đứng đầu, bật tắt lưu đúng dòng chung với web, không tắt được cái cuối, không quá 8 nút và 64 byte', () => {
  const ds = nutStyle('', 'm:0'); assert.equal(ds.ghi, null); assert.match(phim(ds)[0][0], /Năm mới · 8\/8 style · đang chạy/); assert.match(phim(ds)[1][0], /ngày đôi · 8\/8 style · còn \d ngày/); let t = 0; const co = new Set(); for (;;) { const p = phim(nutStyle('', 'm:' + t)); p.slice(0, -1).forEach(x => co.add(x[1].split('|')[1])); const sau = Number(p.at(-1)[1].split(':')[1]); if (!sau) break; t = sau; } assert.equal(co.size, DIP.length - 1);
  for (const th of co) for (let i = 0; i < 4; i++) { const p = phim(nutStyle(th, 'v:' + i)); assert.ok(p.length <= 8, th); assert.ok(p.every(x => Buffer.byteLength(x[1]) <= 64 && x[0].length <= 64), JSON.stringify(p)); }
  const r = nutStyle('newyear', 't:ly:0'); assert.deepEqual(JSON.parse(r.ghi.gia_tri), { newyear: { tat: ['ly'] } }); assert.equal(r.rev, 0); assert.equal(r.sua, '9'); assert.ok(phim(r).some(x => /^⬜.*/.test(x[0]) && x[1] === 'st|newyear|t:ly:0')); assert.equal(LUAT_CAI_DAT.styleDip(JSON.parse(r.ghi.gia_tri)), '');
  const o = { styleDip: { newyear: { tat: ['ly'], dai: { hoa: 'tem' } } } }, dong = [{ khoa: 'kenh', gia_tri: '[]', updated_ms: NAY + 9 }, { khoa: 'styleDip', gia_tri: JSON.stringify(o.styleDip), updated_ms: NAY + 5 }], b = nutStyle('newyear', 't:ly:0', o, dong); assert.deepEqual(JSON.parse(b.ghi.gia_tri), { newyear: { dai: { hoa: 'tem' } } }); assert.equal(b.rev, NAY + 5); assert.equal(b.ghi.updated_ms, NAY + 6);
  const bo = nutStyle('newyear', 't:b.pair:1', o, dong); assert.deepEqual(JSON.parse(bo.ghi.gia_tri).newyear.bo, ['pair_tapchi', 'pair_lehoi']); const cuoi = nutStyle('newyear', 't:b.pair:1', { styleDip: { newyear: { bo: ['pair'] } } }); assert.equal(cuoi.ghi, null); assert.match(cuoi.tin.reply, /ít nhất một bố cục/);
  const mot = nutStyle('newyear', 't:ly:0', { styleDip: { newyear: { tat: TK.newyear.kieu.map(k => k.ma).filter(m => m !== 'ly') } } }); assert.equal(mot.ghi, null); assert.match(mot.tin.reply, /ít nhất một style/); assert.equal(nutStyle('newyear', 't:*:0', { styleDip: { newyear: { tat: ['ly'] } } }).ghi.gia_tri, ''); assert.match(nutStyle('newyear', 't:khongco:0').tin.reply, /không còn/);
  const a = nutStyle('newyear', 'a'); assert.match(a.anh, /^https:\/\/raw\.githubusercontent\.com\/tnfsmith\/opalina-n8n-hermes-fb\/main\/docs\/style\/newyear\.jpg\?v=[0-9a-f]{8}$/); assert.equal(a.sua, ''); assert.equal(a.ghi, null);
});
test('/style: nối dây đúng, web lưu trước thì báo mở lại, gõ chữ thường cũng hiểu', () => {
  const C = W.connections; assert.equal(C['Nút gì?'].main[nodes['Nút gì?'].rules.values.findIndex(v => v.outputKey === 'style')][0].node, 'Style: xử lý'); assert.equal(nodes['Style: lưu'].operation, 'update'); assert.deepEqual(nodes['Style: lưu'].filters.conditions.map(c => c.keyName), ['khoa', 'updated_ms']);
  const tin = vao => goi('Style: tin', { 'Style: xử lý': [nutStyle('newyear', 't:ly:0')] }, [vao])[0]; assert.match(tin({ khoa: 'styleDip' }).reply, /^🎆|^\S+ NĂM MỚI/); assert.match(tin({}).reply, /vừa được đổi ở nơi khác/); assert.equal(tin({}).ban_phim.rows[0].row.buttons[0].additionalFields.callback_data, 'st|newyear|v:0');
});
