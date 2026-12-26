// Chuyển một bài cũ sang dịp mới (lệnh cd), chạy qua đúng mã các node Viết lại: chọn giọng, Soạn: chuẩn bị, Soát giọng, Kiểm bài.
// node n8n/content-studio/build.mjs && node --test scripts/test-chuyen-dip.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const doc = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url))), nodes = Object.fromEntries(doc('n8n/content-studio/workflow.json').nodes.map(n => [n.name, n.parameters]));
const OCC = (o => Array.isArray(o) ? o : Object.values(o).find(Array.isArray))(doc('data/occasions.json')), KIT = doc('data/theme-kit.json'), MA = {};
const at = s => Date.parse(s + '+07:00'), cfg = { maxPhotos: 10, allowedUserIds: ['7'], postSlots: ['11:30', '20:00'], occasionLeadDays: 7, linkTrongBai: true, kenh: [{ ma: 'web', bat: true, icon: '🛍', chu: 'Website Opalina', link: 'https://opalina.vn' }] };
const items = rows => ({ all: () => rows.map(json => ({ json })), first: () => ({ json: rows[0] }) });
function goi(name, now, data = {}, input = []) {
  const ctx = { 'Cấu hình': [cfg], ...data }, $ = k => ({ isExecuted: k in ctx, ...items(ctx[k] || []) }), Gio = class extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } };
  MA[name] ||= new Function('$', '$input', '$getWorkflowStaticData', 'Date', nodes[name].jsCode); return MA[name]($, items(input), () => ({}), Gio).map(i => i.json);
}
const anh = { key: 'inbox/2026/12/a.jpg', kind: 'photo', mime: 'image/jpeg', edits: { 'v3_pair.maidao_christmas_ukX': 'edited/2026/12/bia.jpg' } };
const bai = (o = {}) => ({ chat_id: '7', draft_id: 'D2612200900i5', status: 'posted', theme: 'christmas', image_mode: 'pair.maidao', product_ids: '', product_json: '[]', fb_post_id: '1_2', permalink: 'https://www.facebook.com/1_2', notes: 'Nhẫn bạc S925 đính Garnet đỏ 7 li, quà Noel cho người yêu\nsale 30% 3tr đến 25/12', caption: 'Lời cũ', media_json: JSON.stringify([anh]), schedule_ms: 0, created_ms: at('2026-12-20T09:00'), updated_ms: at('2026-12-20T09:05'),
  meta_json: JSON.stringify({ v: 1, goc: 'D2612200900i5', than: 'Lời cũ', the: ['#Noel', '#NhanGarnet'], ud: { ma: 'sale', ten: 'SALE', thu: 3e6, goc: 429e4, giam: 30, pct: 30, tiet_kiem: 129e4, to: 'tien', den: '25/12', luat: 2 }, uk: 'kX', cau: '', giong: 'lover', ls: [], bo: 'B9' }), ...o });
const nut = (dich, r, lich = ':Xmoi12345:2') => ({ 'TG: đọc nút': [{ chat_id: '7', act: 'cd', draft_id: r.draft_id, arg: dich + lich, brief: '' }] });
const soan = (r, dich, now, lich) => goi('Soạn: chuẩn bị', now, { ...nut(dich, r, lich), 'Bài: đọc (viết lại)': [r], 'Soạn: tư liệu của chat': [], 'Catalog: sản phẩm opalina.vn': [] })[0];
const viet = o => ({ choices: [{ message: { content: JSON.stringify({ product_ids: [], hashtags: [], uu_dai: '', ...o }) } }] });
const kiem = (j, now, o) => goi('Kiểm bài', now, { 'Soạn: chuẩn bị': [j] }, [viet(o)])[0];
const LOI = 'Nhẫn Garnet đỏ 7 li, sắc đỏ ấm và sâu như hạt lựu chín. Bạc S925 ôm viên đá gọn trên tay, đeo đi làm hay đi tiệc đều hợp.\n\nBắt đầu năm mới bằng một món đồ mình thật sự thích, đeo mỗi ngày mà vẫn thấy vui.';
const NAY = at('2026-12-26T09:00');

test('Giáng sinh sang Năm mới: bản nháp mới, bài cũ không đổi, giữ giá, ưu đãi, ảnh, người nhận; bỏ hạn và thẻ cũ', () => {
  const r = bai(), truoc = structuredClone(r); assert.equal(goi('Viết lại: chọn giọng', NAY, nut('newyear', r), [r])[0].route, 'rewrite'); const j = soan(r, 'newyear', NAY); assert.ok(!j.empty, j.reply);
  assert.notEqual(j.draft_id, r.draft_id); assert.match(j.draft_id, /^D\d{10}c\d{4}$/); assert.deepEqual(j.media.map(m => m.key), [anh.key]);
  const gui = JSON.stringify(j.messages); assert.match(gui, /[Nn]ăm mới/); assert.doesNotMatch(j.notes, /noel|giáng sinh|25\/12/i);
  const b = kiem(j, NAY, { caption: LOI, hashtags: ['#Noel', '#QuaGiangSinh', '#NhanGarnet'] }), M = JSON.parse(b.meta_json);
  assert.deepEqual([b.status, b.theme, b.draft_id, M.tu, M.cd, M.goc], ['review', 'newyear', j.draft_id, r.draft_id, 'Xmoi12345', 'D2612200900i5']); assert.deepEqual([M.ud.thu, M.ud.goc, M.ud.giam, M.ud.den || ''], [3e6, 429e4, 30, '']);
  assert.ok(M.the.includes('#NhanGarnet')); assert.ok(!M.the.some(t => /noel|giangsinh/i.test(t))); assert.match(b.caption, /3\.000\.000đ/); assert.doesNotMatch(b.caption, /noel|giáng sinh|25\/12/i); assert.ok(!b.fb_post_id && !b.permalink); assert.deepEqual(r, truoc);
});
test('Bìa ghép và ảnh dịp lễ của bài cũ không theo sang bài mới; ảnh gốc in dải giá thì dùng tiếp', () => {
  const cu = { ...anh, edits: { 'v4_pair.thong_christmas_usale-1': 'edited/a.jpg', 'v3_event_christmas': 'edited/b.jpg', 'v3_original_usale-1': 'edited/c.jpg' } }, r = bai({ media_json: JSON.stringify([cu]) });
  assert.deepEqual(soan(r, 'newyear', NAY).media[0].edits, { 'v3_original_usale-1': 'edited/c.jpg' }); assert.deepEqual(JSON.parse(r.media_json)[0].edits, cu.edits, 'bài cũ còn đủ bìa');
});
test('AI vẫn nhắc dịp cũ: nhờ sửa đúng câu đó; còn sót thì bỏ câu; bỏ không nổi thì không lưu bài', () => {
  const j = soan(bai(), 'newyear', NAY), sua = goi('Soát giọng', NAY, { 'Soạn: chuẩn bị': [{ ...j, model: 'm' }] }, [viet({ caption: LOI + '\n\nQuà Noel cho nàng đây.' })])[0]; assert.equal(sua.sua, true); assert.ok(sua.loi.some(x => /noel/i.test(x) && /Năm mới/.test(x)));
  assert.equal(goi('Soát giọng', NAY, { 'Soạn: chuẩn bị': [{ ...j, model: 'm' }] }, [viet({ caption: LOI })])[0].loi.filter(x => /còn nhắc/.test(x)).length, 0);
  const b = kiem(j, NAY, { caption: LOI + '\n\nQuà Noel cho nàng đây.' }); assert.ok(!b._reject); assert.doesNotMatch(b.caption, /noel/i); assert.match(b.caption, /Garnet/);
  const hong = kiem(j, NAY, { caption: 'Giáng sinh này tặng nàng nhẫn Garnet nhé.' }); assert.equal(hong._reject, true); assert.match(hong.reply, /Năm mới/); assert.match(hong.reply, /Bài cũ không đổi/);
});
test('Clip giữ nguyên clip, combo giữ giá từng món, món hình bông tuyết vẫn được gọi tên', () => {
  const clip = soan(bai({ image_mode: 'none', media_json: JSON.stringify([{ key: 'inbox/2026/12/c.mp4', kind: 'video', mime: 'video/mp4' }]) }), 'newyear', NAY); assert.deepEqual(clip.media.map(m => [m.key, m.kind]), [['inbox/2026/12/c.mp4', 'video']]);
  const c = soan(bai({ notes: 'Mặt dây garnet 1tr6 30% + dây bạc 550k 30% đến 25/12, quà giáng sinh ấm áp' }), 'newyear', NAY), M = JSON.parse(kiem(c, NAY, { caption: LOI }).meta_json); assert.deepEqual(M.ud.mon.map(m => m.thu), [1600000, 550000]);
  const t = soan(bai({ notes: 'Mặt dây chuyền hình bông tuyết bạc S925\n3tr 30%' }), 'newyear', NAY), b = kiem(t, NAY, { caption: 'Mặt dây bông tuyết bạc S925 lấp lánh trên cổ áo len, đeo hằng ngày cũng xinh.\n\nNăm mới mở hộp ra là muốn đeo liền.' }); assert.match(b.caption, /bông tuyết/);
});
test('Dịp chưa tới, dịp lạ, bài người khác, bài website: từ chối, nói rõ lý do', () => {
  const r = bai(); for (const [d, o] of [['valentine', {}], ['tet', {}]]) { const j = soan(bai(o), d, at('2026-12-01T09:00')); assert.equal(j.empty, true); assert.match(j.reply, /chưa tới hoặc đã qua/); }
  for (const [d, x] of [['la', r], ['light', r], ['newyear', bai({ chat_id: '8' })], ['newyear', bai({ status: 'web_posted' })]]) assert.equal(goi('Viết lại: chọn giọng', NAY, nut(d, r), [x])[0].route, 'stop', d);
});
test('Lời nhờ viết nói rõ đợt bán; dịp còn bán sau ngày chính thì cấm hẹn kịp ngày đó; bài mẫu không dính dịp nào', () => {
  const gui = (d, now, o) => soan(bai(o), d, now).messages.map(m => m.content), [he, nm] = gui('newyear', NAY); assert.match(nm, /từ 26\/12 đến hết 09\/01/); assert.match(nm, /kéo dài qua ngày chính 01\/01/); assert.match(nm, /kịp trước ngày 01\/01/); assert.doesNotMatch(he, /tối 24|noel|giáng sinh/i);
  const vl = gui('valentine', at('2027-02-08T09:00'), { theme: 'tet' })[1]; assert.match(vl, /từ 07\/02 đến hết 14\/02/); assert.doesNotMatch(vl, /kéo dài qua ngày chính/);
});
test('Skill Hermes khớp mã đang chạy: chạy node scripts/gen-fb-skill.mjs sau khi sửa', async () => {
  const { TEP } = await import('./gen-fb-skill.mjs'); for (const [f, lam] of Object.entries(TEP)) assert.equal(fs.readFileSync(new URL('../hermes/skills/' + f, import.meta.url), 'utf8'), lam(), f);
});
test('Mọi dịp trong lịch: chuyển từ dịp lớn liền trước đều ra đúng dịp mới, giữ giá, có bộ trang trí riêng, không sót chữ dịp cũ', () => {
  const lon = OCC.filter(o => o.kind !== 'manual' && o.ends_ms > at('2026-12-01T00:00')).sort((a, b) => a.starts_ms - b.starts_ms).slice(0, 60), da = new Set(), CU = { christmas: 'quà Giáng sinh', newyear: 'quà năm mới dương lịch', tet: 'quà Tết Nguyên đán', valentine: 'quà Valentine', women83: 'quà 8/3', reunify: 'mừng 30/4', mother: 'quà Ngày của Mẹ', national: 'mừng Quốc khánh 2/9', midautumn: 'quà Trung thu', women2010: 'quà 20/10', teacher: 'quà 20/11 tặng cô giáo', blackfriday: 'sale Black Friday', double: 'sale ngày đôi' };
  for (const o of lon) {
    const cu = [...lon].reverse().find(x => x.theme !== o.theme && x.starts_ms < o.starts_ms && CU[x.theme]); if (!cu || da.has(cu.theme + o.theme)) continue; da.add(cu.theme + o.theme); const nhan = cu.theme + ' → ' + o.theme, now = o.starts_ms + 9 * 3600e3;
    assert.ok(KIT[o.theme]?.name && KIT[o.theme]?.kieu, 'thiếu bộ trang trí ' + o.theme);
    const j = soan(bai({ theme: cu.theme, updated_ms: cu.starts_ms + 3600e3, notes: 'Bông tai ngọc trai trắng 8 li, ' + CU[cu.theme] + '\n3tr 30%', meta_json: JSON.stringify({ v: 1, ls: [], the: [], giong: 'event' }) }), o.theme, now); assert.ok(!j.empty, nhan + ': ' + j.reply);
    const b = kiem(j, now, { caption: 'Đôi bông tai ngọc trai trắng 8 li, ánh sáng mịn như sương buổi sớm. Đeo lên là gương mặt sáng hẳn, hợp cả áo dài lẫn sơ mi.\n\nMón nhỏ mà nhìn là thấy mình được chăm chút.' }), M = JSON.parse(b.meta_json);
    assert.deepEqual([b.theme, M.ud.thu, M.ud.goc], [o.theme, 3e6, 429e4], nhan); assert.ok(JSON.stringify(j.messages).includes(KIT[o.theme].name) || JSON.stringify(j.messages).toLowerCase().includes(String(o.name || o.ten || KIT[o.theme].name).toLowerCase()), nhan + ': lời nhờ viết không nhắc dịp mới');
  }
  assert.ok(da.size >= 15, 'mới thử ' + da.size + ' cặp');
});

// ===== Cả đợt không kể đi kể lại một chuyện (code/da-viet.js, data/canh-dip.json) =====
const CANH = (o => (delete o._doc, o))(doc('data/canh-dip.json')), GOC = ['event', 'gift', 'stylist', 'sell', 'editor'];
const GD = 'Soạn: bài gần đây', VL = 'Bài: đọc (viết lại)';
const moiViet = (i, than, o = {}) => bai({ draft_id: 'D26122609' + String(10 + i) + 'c0000', status: 'review', theme: 'newyear', fb_post_id: '', permalink: '', image_mode: o.im || 'none', product_ids: o.pi || '', updated_ms: NAY - (20 - i) * 60e3,
  meta_json: JSON.stringify({ v: 1, goc: o.goc || 'Dgoc' + i, tu: 'D26122200' + i, cd: 'Xmoi12345', than, the: ['#Opalina'], ud: null, uk: '', cau: o.cau || '', giong: o.giong || 'event', ...(o.canh ? { canh: o.canh } : {}), ls: [] }) });
const soanGan = (r, dich, gan, now = NAY, lenh = nut(dich, r)) => goi('Soạn: chuẩn bị', now, { ...lenh, [VL]: [r], 'Soạn: tư liệu của chat': [], 'Catalog: sản phẩm opalina.vn': [], [GD]: gan })[0];
const lai = (r, gan, arg = 'auto') => soanGan(r, '', gan, NAY, { 'TG: đọc nút': [{ chat_id: '7', act: 'r', draft_id: r.draft_id, arg, brief: '' }] });
const nguon = (i, o = {}) => bai({ draft_id: 'D26122010' + String(10 + i) + 'i' + i, notes: 'Lắc tay bạc S925 ngọc trai biển 8 li\n3tr6 30%', meta_json: JSON.stringify({ v: 1, goc: 'D26122010' + String(10 + i) + 'i' + i, than: 'Bài Giáng sinh ' + i, the: ['#Opalina'], ud: null, uk: '', cau: '', giong: 'auto', ls: [] }), ...o });

test('Bộ cảnh: mọi dịp có bộ trang trí riêng đều có từ 8 cảnh, đủ 5 góc viết, không nhắc dịp khác, không nêu ngày', () => {
  const con = new Function('THEME_KIT', 'cfg', ['uu-dai.js', 'chuyen-dip.js'].map(f => fs.readFileSync(new URL('../n8n/content-studio/code/' + f, import.meta.url), 'utf8')).join('\n') + ';return { conDipCu, TU_DIP }')(KIT, cfg);
  for (const [t, v] of Object.entries(KIT)) if (v?.kieu?.length && t !== 'light') assert.ok(CANH[t]?.length >= 8, t);
  for (const [t, ds] of Object.entries(CANH)) {
    assert.ok(KIT[t]?.kieu, t); assert.equal(new Set(ds.map(x => x[0])).size, ds.length, t); assert.deepEqual([...new Set(ds.map(x => x[1]))].sort(), [...GOC].sort(), t); assert.ok(new Set(ds.slice(0, 4).map(x => x[1])).size >= 3, t + ': bốn cảnh đầu phải khác góc');
    for (const [ma, , ta] of ds) { assert.match(ma, /^[a-z0-9]+$/); assert.doesNotMatch(ta, /\d{1,2}\s?[/.]\s?\d{1,2}|\d+\s*(?:li|%)/, ta); assert.deepEqual(con.conDipCu(ta, Object.keys(con.TU_DIP).filter(k => k !== t), t), [], t + '.' + ma); }
  }
});
test('Chuyển cả đợt: mỗi bài một cảnh, một kiểu bìa, đủ 5 góc viết; clip không chiếm suất kiểu bìa', () => {
  const da = [], ra = []; for (let i = 0; i < 9; i++) { const clip = i % 3 === 2, r = nguon(i, clip ? { image_mode: 'none', media_json: JSON.stringify([{ key: 'inbox/2026/12/c' + i + '.mp4', kind: 'video', mime: 'video/mp4' }]) } : {}), j = soanGan(r, 'newyear', [r, ...da]); assert.ok(!j.empty, j.reply);
    const b = kiem(j, NAY, { caption: LOI + ' ' + i }), M = JSON.parse(b.meta_json); assert.equal(M.canh, j.canh); assert.equal(M.giong, j.style); assert.ok(j.messages[1].content.includes(CANH.newyear.find(x => x[0] === j.canh)[2])); ra.push([j.canh, j.style, clip ? '' : j.image_mode.split('.')[1]]); da.push({ ...b, draft_id: 'Dm' + i }); }
  assert.equal(new Set(ra.map(x => x[0])).size, 9); assert.equal(new Set(ra.map(x => x[1])).size, 5); const bia = ra.map(x => x[2]).filter(Boolean); assert.equal(bia.length, 6); assert.equal(new Set(bia).size, 6, bia.join());
});
test('Lời nhờ viết nói rõ các bài cùng dịp đã kể gì; hình ảnh lặp bị cấm, trừ khi ghi chú món hàng có nhắc; bài cùng mẫu được trích', () => {
  const gan = [moiViet(1, 'Nàng nâng ly đón năm mới. 🥂\n\nỞ nhà hàng, nàng mặc váy đen.', { cau: 'Tranh thủ ưu đãi để tự thưởng.' }), moiViet(2, 'Đi tiệc năm mới, nàng mặc lại chiếc váy đen.\n\nCả bàn nâng ly ở nhà hàng.', { cau: 'Đang có ưu đãi, nàng tự thưởng nhé.' }), moiViet(3, 'Ba nhánh cỏ, đủ mười hai tháng.', { goc: 'D2612201010i0' }), { ...moiViet(4, 'Bài của dịp khác.'), theme: 'christmas' }, { ...moiViet(5, 'Bài người khác.'), chat_id: '8' }];
  const gui = r => soanGan(r, 'newyear', [r, ...gan]).messages[1].content, de = gui(nguon(0)); assert.match(de, /CÁC BÀI CÙNG DỊP ĐÃ VIẾT/); assert.match(de, /“Nàng nâng ly đón năm mới\.”/); assert.match(de, /ưu đãi: “Tranh thủ ưu đãi để tự thưởng\.”/); assert.doesNotMatch(de, /Bài của dịp khác|Bài người khác/);
  const cam = de.match(/HÌNH ẢNH ĐÃ DÙNG NHIỀU[^\n]*/)[0]; for (const h of ['nhà hàng', 'nâng ly', 'váy đen', 'tự thưởng', 'mười hai tháng']) assert.ok(cam.includes(h), h); assert.match(de, /BÀI CÙNG MẪU NÀY: “Ba nhánh cỏ/);
  assert.doesNotMatch(gui(nguon(0, { notes: 'Lắc tay bạc S925 hợp váy đen\n3tr6 30%' })).match(/HÌNH ẢNH ĐÃ DÙNG NHIỀU[^\n]*/)[0], /váy đen/); assert.doesNotMatch(de, /Bìa đang trang trí kiểu/);
});
test('Soát lại: bài còn trùng cảnh, câu mở, câu ưu đãi thì nhờ sửa một lần; câu chốt nhờ khách chụp hình không bị tính', () => {
  const gan = [moiViet(1, 'Nàng nâng ly đón năm mới ở nhà hàng.', { cau: 'Tranh thủ ưu đãi nhé.' }), moiViet(2, 'Cả bàn nâng ly ở nhà hàng, chụp ảnh chung.'), moiViet(3, 'Tối nay chụp ảnh nhé.')], j = { ...soanGan(nguon(0), 'newyear', [nguon(0), ...gan]), model: 'm' }, soat = o => goi('Soát giọng', NAY, { 'Soạn: chuẩn bị': [j] }, [viet(o)])[0];
  const x = soat({ caption: 'Nàng nâng ly cùng hội bạn.\n\nLắc tay bạc S925.', uu_dai: 'Tranh thủ hôm nay.' }); assert.equal(x.sua, true); for (const re of [/nâng ly/, /câu mở bắt đầu/, /uu_dai bắt đầu/]) assert.ok(x.loi.some(l => re.test(l)), String(re));
  assert.deepEqual(soat({ caption: 'Bàn làm việc vẫn vậy, chỉ cổ tay là khác.\n\nLắc tay bạc S925 ngọc trai biển 8 li.\n\n💌 Chụp ảnh cổ tay gửi Opalina, mình lên đơn.', uu_dai: 'Giá này chỉ có trong đợt đầu năm.' }).loi, []);
});
test('Viết lại một bản nháp đã chuyển dịp: sang cảnh khác, bìa giữ nguyên; chủ shop chọn góc nào thì theo góc đó; bài thường không đổi cách viết', () => {
  const r = moiViet(7, 'Sáng đi làm lại.', { canh: 'vanphong', giong: 'stylist', im: 'pair.ly' }); r.media_json = JSON.stringify([{ ...anh, edits: {} }]); r.notes = 'Lắc tay bạc S925 ngọc trai\n3tr6 30%';
  const a = lai(r, [r]); assert.ok(!a.empty, a.reply); assert.notEqual(a.canh, 'vanphong'); assert.ok(a.canh); assert.equal(a.image_mode, 'pair.ly'); assert.equal(a.draft_id, r.draft_id); assert.equal(a.cd, null);
  const s = lai(r, [r], 'sell'); assert.equal(s.style, 'sell'); assert.equal(CANH.newyear.find(x => x[0] === s.canh)[1], 'sell'); const d = lai(r, [r], 'daily'); assert.equal(d.canh, ''); assert.equal(d.style, 'daily');
  const t = nguon(1, { status: 'review', fb_post_id: '' }), k = lai(t, [t, r]); assert.equal(k.canh, ''); assert.equal(k.khac, null); assert.doesNotMatch(k.messages[1].content, /CẢNH CỦA BÀI NÀY|CÁC BÀI CÙNG DỊP/);
});
test('Đọc bảng bài bị lỗi: vẫn chuyển được, kiểu bìa xếp theo thứ tự như trước', () => {
  const r = nguon(1); for (const gan of [[{ error: 'x' }], []]) { const j = soanGan(r, 'newyear', gan); assert.ok(!j.empty); assert.equal(j.khac, null); assert.equal(j.canh, ''); assert.equal(j.style, 'event'); assert.equal(j.image_mode, 'pair.' + KIT.newyear.kieu[2].ma); }
});
