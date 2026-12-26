// Workflow lấy sản phẩm opalina.vn về soạn bài FB, và cheo.js (một mẫu đã lên website, lên Page chưa).
//   node --test scripts/test-san-pham-web.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHAT, NAY, SP, W, bai, chay, doc, nut, root, wf } from './gia-san-pham.mjs';
const moi = o => ({ rows: [], inbox: [], kho: [], ...o }), ds = async tt => Object.fromEntries((await chay({ viec: 'dsweb', web: '1' }, tt)).sp.map(x => [x.id, x]));

test('Danh sách: mẫu đã có bài, bản nháp, hẹn giờ thì không còn là "chưa đăng"', async () => {
  const x = await ds(moi({ rows: [
    bai('D2612240001i1', 'posted', { product_ids: '3248', permalink: 'https://www.facebook.com/1_1', fb_post_id: '1_1' }), bai('D2612240002i2', 'review', { product_ids: '3233' }), bai('D2612240003i3', 'cancelled', { product_ids: '1520' }), bai('D2612240004i4', 'saved', { product_ids: '1520' }),
    bai('D2612240005i5', 'scheduled'), bai('D2612240005i5W', 'web_posted', { product_ids: '3180', permalink: W + 'co-den/' }), bai('D9', 'posted', { chat_id: 'test', product_ids: '1523' }) ] }));
  assert.deepEqual([3248, 3233, 3180, 2859, 1523, 1520].map(i => x[i].tt), ['co', 'soan', 'hen', 'chua', 'chua', 'chua'], 'cùng mẫu gốc với bài web cũng tính; bài hủy, bản lưu, bản chạy thử thì không');
  assert.equal(x[3248].bai, 'D2612240001i1'); assert.equal(x[3248].fb, 'https://www.facebook.com/1_1'); assert.equal(x[1523].ten, 'Nhẫn Trái Tim Garnet'); assert.deepEqual([x[2859].gia, x[2859].goc, x[2859].nAnh, x[2859].con], [2100000, 3000000, 12, true]);
});
test('Clip gắn nhầm mẫu không làm sản phẩm bị nhầm là đã đăng', async () => {
  const clip = { id: '1808301953801662', description: 'Vẻ huyền bí từ xà cừ đen.\nLắc tay bạc S925 cỏ bốn lá.\n🛍 Website Opalina: ' + W + 'day-buom/\n#Opalina', created_time: '2026-12-22T12:00:00+0000' };
  const row = bai('D2612212307x6v', 'posted', { fb_post_id: clip.id, product_ids: '2859', product_json: JSON.stringify([{ id: 2859, link: W + 'day-buom/' }]), notes: 'lắc tay cỏ bốn lá xà cừ đen bạc S925', caption: clip.description });
  const x = await ds(moi({ rows: [row], clip: [clip], feed: [{ id: '9_9', message: clip.description, created_time: clip.created_time, permalink_url: 'https://www.facebook.com/reel/1' }] })); assert.equal(x[2859].tt, 'chua'); assert.notEqual(x[3233].tt, 'co');
  const y = await ds(moi({ rows: [row] })); assert.equal(y[2859].tt, 'chua', 'clip không nằm trong 100 clip mới nhất thì vẫn nhận ra nhờ ghi chú'); assert.equal((await ds(moi({ rows: [{ ...row, notes: 'dây chuyền đính bướm bạc S925' }] })))[2859].tt, 'co');
  assert.equal((await ds(moi({ rows: [{ ...row, notes: '3tr 30%', caption: 'Quà cho nàng.' }] })))[2859].tt, 'co', 'ghi chú ngắn, không nêu mẫu nào thì vẫn tính theo sản phẩm đã gắn');
});
test('Bài đăng tay trên Page: có link sản phẩm thì tính là đã đăng, chỉ giống chữ thì để riêng cho anh xem', async () => {
  const feed = [{ id: '5_1', message: 'Quà cho nàng\nXem: ' + W + 'nhan/', created_time: '2026-11-02T02:00:00+0000', permalink_url: 'https://www.facebook.com/5/posts/1' }, { id: '5_2', message: 'Bông tai citrine giọt nước, nhẹ như nắng sớm. Bạc S925.', created_time: '2026-10-02T02:00:00+0000', permalink_url: 'https://www.facebook.com/5/posts/2' }, { id: '5_3', message: 'Chúc cả nhà cuối tuần vui vẻ' }, { id: '5_4' }];
  const tt = moi({ feed }), x = await ds(tt); assert.equal(x[1523].tt, 'co'); assert.equal(x[1523].fb, 'https://www.facebook.com/5/posts/1'); assert.equal(x[1520].tt, 'nghi'); assert.equal(x[1520].fb, 'https://www.facebook.com/5/posts/2'); assert.ok(x[1520].fbTen && x[1520].fbLuc); assert.equal(x[3233].tt, 'chua');
  const m = await chay({ viec: 'menu', chat_id: CHAT, trang: 0 }, tt); assert.match(m.reply, /4\/6 sản phẩm chưa có bài nào, thêm 1 mẫu có thể đã có bài/); const nhan = m.ban_phim.rows.map(r => r.row.buttons[0]); assert.equal(nhan.length, 5); assert.match(nhan.at(-1).text, /^⚠️ Bông Tai Citrine.* · 2\.100\.000đ$/); assert.equal(nhan[0].additionalFields.callback_data, 'sp|3248');
  const t = await chay({ viec: 'mau', chat_id: CHAT, product_id: '1520' }, tt); assert.match(t.reply, /⚠️ Trên Page có bài giống mẫu này.*posts\/2/); assert.deepEqual(t.ban_phim.rows.map(r => r.row.buttons[0].additionalFields.callback_data), ['sp|1520|lay', 'sp||0']);
});
test('Bản nháp trong bot chưa gắn sản phẩm mà giống một mẫu: xếp vào "có thể đã có bài", kèm nút mở bài đó', async () => {
  const tt = moi({ rows: [bai('D21', 'review', { notes: 'bông tai citrine giọt nước bạc S925', caption: 'Bông tai citrine giọt nước, nhẹ như nắng sớm.' }), bai('D22', 'cancelled', { notes: 'nhẫn trái tim garnet bạc S925' })] }), x = await ds(tt); assert.deepEqual([x[1520].tt, x[1520].bai, x[1520].fb, x[1523].tt], ['nghi', 'D21', '', 'chua']);
  const t = await chay({ viec: 'mau', chat_id: CHAT, product_id: '1520' }, tt); assert.match(t.reply, /Trong bot có bài chưa đăng giống mẫu này/); assert.equal(t.ban_phim.rows[0].row.buttons[0].additionalFields.callback_data, 'v|D21');
});
test('Menu bot: mỗi trang tối đa 8 hàng nút, lật hết trang là đủ mọi mẫu, nút không quá 64 byte', async () => {
  const nhieu = Array.from({ length: 23 }, (_, i) => ({ ...SP[0], id: 1000 + i, name: 'Mẫu ' + String.fromCharCode(65 + i) + ' – Bạc S925', permalink: W + 'm' + i + '/' })), tt = moi({ sp: nhieu }), thay = new Set();
  for (let t = 0; t < 4; t++) { const m = await chay({ viec: 'menu', chat_id: CHAT, trang: t }, tt), r = m.ban_phim.rows.map(x => x.row.buttons[0]); assert.ok(r.length <= 8); for (const b of r) { assert.ok(Buffer.byteLength(b.additionalFields.callback_data) <= 64); const id = b.additionalFields.callback_data.match(/^sp\|(\d+)$/); if (id) thay.add(id[1]); } }
  assert.equal(thay.size, 23);
});
test('Lấy ảnh: thành một bộ có ảnh, tên và link; bấm lại ra đúng bộ đó; đã dùng thì mở bộ mới mà không lưu thêm tệp', async () => {
  const tt = moi({ inbox: [{ id: 1, chat_id: CHAT, msg_id: CHAT + ':5', kind: 'text', used_by: 'D1', text: 'x', media_group: '' }] }), k = await chay({ viec: 'lay', chat_id: CHAT, product_id: '2859', web: '1' }, tt);
  assert.deepEqual([k.ok, k.bo, k.anh, k.thieu], [true, '2', 10, 0], 'tối đa 10 ảnh'); assert.equal(tt.kho.length, 10); const bo = tt.inbox.filter(r => /^web:sp2859-1$/.test(r.media_group)); assert.equal(bo.length, 11); assert.ok(bo.every(r => r.used_by === '' && r.chat_id === CHAT && Number.isSafeInteger(Number(r.msg_id.split(':')[1]))));
  assert.match(bo[0].r2_key, /^inbox\/\d{4}\/\d\d\/sp2859-28590\.jpg$/); assert.equal(bo[0].mime, 'image/jpeg'); assert.equal(bo.at(-1).kind, 'link'); assert.equal(bo.at(-1).text, SP[3].name + '\n' + W + 'day-buom/');
  const l = await chay({ viec: 'lay', chat_id: CHAT, product_id: '2859' }, tt); assert.deepEqual([l.bo, l.cu], ['2', true]); assert.equal(tt.inbox.length, 12); assert.equal((await ds(tt))[2859].tt, 'lay'); assert.equal((await ds(tt))[2859].bo, '2');
  for (const r of bo) r.used_by = 'busy:D1'; assert.equal((await chay({ viec: 'lay', chat_id: CHAT, product_id: '2859' }, tt)).loi, 'dang_ban');
  for (const r of bo) r.used_by = 'dropped'; const m = await chay({ viec: 'lay', chat_id: CHAT, product_id: '2859' }, tt); assert.equal(m.ok, true); assert.notEqual(m.bo, '2'); assert.equal(tt.kho.length, 10, 'ảnh cũ dùng lại'); assert.equal(tt.inbox.filter(r => r.media_group === 'web:sp2859-2').length, 11); assert.equal((await ds(tt))[2859].bo, m.bo);
});
test('Lấy ảnh hỏng: thiếu vài ảnh thì nói thiếu, không có ảnh nào thì không ghi gì; người lạ, mẫu lạ bị từ chối', async () => {
  const nen = [{ id: 1, chat_id: CHAT, msg_id: CHAT + ':5', kind: 'focus', used_by: 'focus' }], lay = (o, tt) => chay({ viec: 'lay', chat_id: CHAT, product_id: '1523', web: '1', ...o }, tt);
  let tt = moi({ inbox: [...nen], taiLoi: /-0\.jpg/ }), k = await lay({}, tt); assert.deepEqual([k.ok, k.anh, k.thieu], [true, 1, 1]);
  for (const o of [{ taiLoi: /./ }, { khongAnh: /./ }, { khoLoi: true }]) { tt = moi({ inbox: [...nen], ...o }); assert.equal((await lay({}, tt)).loi, 'tai_anh'); assert.equal(tt.inbox.length, 1); }
  tt = moi({ inbox: [...nen] }); assert.equal((await lay({ chat_id: '999' }, tt)).loi, 'chat_la'); assert.equal((await lay({ product_id: '77' }, tt)).loi, 'khong_co'); assert.equal(await lay({ product_id: 'x' }, tt), undefined); assert.equal(await chay({ viec: 'xoa' }, tt), undefined);
  assert.equal((await lay({}, moi({ inbox: [...nen], sp: [{ ...SP[4], images: [] }] }))).loi, 'khong_anh'); assert.equal((await lay({}, moi({ inbox: [...nen], sp: [{ ...SP[4], images: [{ id: 1, src: 'https://xau.example/a.jpg' }] }] }))).loi, 'khong_anh', 'chỉ lấy ảnh nằm trên opalina.vn');
});
test('Facebook hoặc website không trả lời: nói rõ, không im lặng', async () => {
  const a = await chay({ viec: 'dsweb', web: '1' }, moi({ fbLoi: 'token hết hạn' })); assert.equal(a.ok, true); assert.match(a.loi, /token hết hạn/); assert.equal(a.sp.length, 6); assert.match((await chay({ viec: 'menu', chat_id: CHAT }, moi({ fbLoi: 'token hết hạn' }))).reply, /^⚠️ Facebook không trả/);
  assert.equal((await chay({ viec: 'dsweb', web: '1' }, moi({ sp: [{ error: 'x' }] }))).loi, 'web_loi'); assert.match((await chay({ viec: 'menu', chat_id: CHAT }, moi({ sp: [{ error: 'x' }] }))).reply, /Không đọc được/);
});
test('Page có 600 bài, web có 40 mẫu: so xong trong hai giây (bản đầu mất 26 giây trên n8n thật)', async () => {
  const chu = 'mặt dây lắc tay bông tai nhẫn hoa bướm cỏ bốn lá xà cừ đen trắng xanh garnet citrine amethyst moissanite topaz ngọc trai biển 8 li quà cho nàng dịu dàng lấp lánh'.split(' '), cau = (n, k) => Array.from({ length: n }, (_, i) => chu[(i * 7 + k * 13 + i * k) % chu.length]).join(' ');
  const sp = Array.from({ length: 40 }, (_, i) => ({ ...SP[i % SP.length], id: 5000 + i, name: cau(7, i) + ' – Bạc S925', permalink: W + 'thu-' + i + '/' })), feed = Array.from({ length: 600 }, (_, i) => ({ id: '9_' + (100000 + i), message: 'Bài ' + i + ' ' + cau(60, i), created_time: '2026-01-02T02:00:00+0000' }));
  const t = performance.now(), x = await chay({ viec: 'dsweb', web: '1' }, moi({ sp, feed })), lau = performance.now() - t; assert.equal(x.sp.length, 40); assert.ok(lau < 2000, Math.round(lau) + ' ms');
});
test('Bấm Execute trong n8n chỉ là xem trước', async () => {
  const tt = moi(), x = await chay({}, tt, true); assert.equal(x.ds.length, 6); assert.match(x.ds[0], /^3248 \| chưa đăng Page/); assert.equal(tt.inbox.length + tt.kho.length, 0);
});
test('Workflow: không có thao tác xóa, không sửa Facebook hay WordPress, token không nằm trong dữ liệu trả về', () => {
  assert.ok(wf.nodes.filter(n => /httpRequest/.test(n.type)).every(n => n.parameters.method === 'GET')); assert.deepEqual(wf.nodes.filter(n => /dataTable/.test(n.type)).map(n => n.parameters.operation).sort(), ['get', 'get', 'get', 'get', 'upsert', 'upsert']); assert.deepEqual(wf.nodes.filter(n => /\.s3$/.test(n.type)).map(n => n.parameters.operation), ['upload']);
  assert.ok(wf.nodes.filter(n => /\.code$/.test(n.type)).every(n => !/access_token/.test(n.parameters.jsCode))); assert.equal(wf.settings.saveDataSuccessExecution, 'none');
});

// ===== quet.js: bản lưu lần quét gần nhất (anh Thái, 26/12/2026: vào lại chỉ quét phần mới, không tính lại từ đầu) =====
const lui = (tt, ms, phan = ['moi']) => { const r = tt.quet.find(r => r.khoa === 'moc'), m = JSON.parse(r.chu); for (const k of phan) m[k] -= ms; r.chu = JSON.stringify(m); tt.hoi.length = 0; }, PHUT = 6e4, gio = n => new Date(NAY - n * 36e5).toISOString().slice(0, 19) + '+0000';
const dsQ = (tt, quet) => chay({ viec: 'dsweb', web: '1', ...(quet ? { quet } : {}) }, tt), trang = n => Array.from({ length: n }, (_, i) => ({ id: '9_' + (100000 + i), message: 'Bài cũ số ' + i + ', nhẫn bạc cho nàng.', created_time: gio(10 + i), permalink_url: 'https://www.facebook.com/9/posts/' + i }));
const bo = ({ sp }) => JSON.stringify(sp), tuDau = async tt => dsQ({ ...tt, quet: [], hoi: [] });
test('Quét lần đầu đọc hết rồi lưu; vào lại ngay thì không hỏi Facebook, không hỏi website; sau đó chỉ hỏi phần mới', async () => {
  const tt = moi({ feed: trang(300), clip: [{ id: '77', description: 'Clip nhẫn', created_time: gio(5) }] }), a = await dsQ(tt); assert.equal(a.quet, 'het'); assert.ok(a.hetLuc && a.quetLuc === a.hetLuc); assert.deepEqual(tt.hoi, ['clip 100', 'bài 100', 'bài 100', 'bài 100', 'giờ sửa', 'sản phẩm 1520,1523,2859,3180,3233,3248']); assert.equal(tt.quet.length, 300 + 1 + 6 + 1);
  tt.hoi.length = 0; const b = await dsQ(tt); assert.equal(b.quet, 'khong'); assert.deepEqual(tt.hoi, []); assert.equal(bo(b), bo(a)); lui(tt, 3 * 36e5); const l = await dsQ(tt, 'luu'); assert.equal(l.quet, 'khong', 'mở trang thì dùng bản lưu dù cũ'); assert.deepEqual(tt.hoi, []); assert.ok(l.quetLuc < NAY - 2 * 36e5, 'nói đúng giờ quét, không phải giờ mở trang');
  const c = await dsQ(tt); assert.equal(c.quet, 'moi'); assert.deepEqual(tt.hoi, ['clip 50', 'bài 50', 'giờ sửa'], 'không có gì mới thì không đọc sản phẩm nào'); assert.equal(bo(c), bo(a)); assert.equal(c.hetLuc, a.hetLuc); tt.hoi.length = 0; await dsQ(tt); assert.deepEqual(tt.hoi, []); await dsQ(tt, 'moi'); assert.equal(tt.hoi.length, 3, 'bấm làm mới thì hỏi ngay, không đợi 2 phút');
});
test('Phần mới ra đúng như đọc lại từ đầu: bài mới, bài sửa, bài xóa, clip, mẫu mới, mẫu đổi giá, mẫu ẩn, mẫu nhiều phân loại', async () => {
  const kg = (id, a, b) => ({ prices: { price: a, regular_price: a, price_range: { min_amount: a, max_amount: b }, currency_minor_unit: 0 } }), pl = [{ id: 1, parent: 2859, variation: 'Loại: Mặt dây', prices: { price: '1175000', regular_price: '2349000', currency_minor_unit: 0 } }, { id: 2, parent: 2859, variation: 'Loại: Dây rời', prices: { price: '266000', regular_price: '292000', currency_minor_unit: 0 } }];
  const tt = moi({ feed: trang(120), sp: SP.slice(1).map(p => p.id === 2859 ? { ...p, ...kg(2859, '266000', '1441000') } : p), pl, clip: [{ id: '77', description: 'Xem: ' + W + 'nhan/', created_time: gio(20) }] }), x0 = Object.fromEntries((await dsQ(tt)).sp.map(p => [p.id, p])); assert.deepEqual([x0[1523].tt, x0[2859].gia, x0[2859].giam, x0[3248]], ['co', 1175000, 50, undefined]);
  const buoc = [
    ['bài mới có link', () => { tt.feed = [{ id: '9_1', message: 'Xem: ' + W + 'lac-buom/', created_time: gio(1), permalink_url: 'https://www.facebook.com/9/posts/m1' }, ...tt.feed]; }, x => x[3233].tt === 'co', []],
    ['gần 40 bài mới', () => { tt.feed = [...Array.from({ length: 38 }, (_, i) => ({ id: '8_' + i, message: i === 37 ? 'Xem: ' + W + 'co-den/' : 'Tin ' + i, created_time: gio(0.9 - i / 1000), permalink_url: 'https://www.facebook.com/8/posts/' + i })).sort((a, b) => a.created_time < b.created_time ? 1 : -1), ...tt.feed]; }, x => x[3180].tt === 'co', []],
    ['anh sửa bài đăng tay, thêm link', () => { tt.feed[3] = { ...tt.feed[3], message: 'Xem: ' + W + 'bong/' }; }, x => x[1520].tt === 'co', []],
    ['bài bị xóa trên Page', () => { tt.feed = tt.feed.filter((_, i) => i !== 3); }, x => x[1520].tt !== 'co', []],
    ['clip bị xóa', () => { tt.clip = [{ id: '78', description: 'Clip khác', created_time: gio(30) }]; }, x => x[1523].tt !== 'co', []],
    ['mẫu mới lên web', () => { tt.sp = [SP[0], ...tt.sp]; }, x => x[3248].tt === 'chua', [3248]],
    ['mẫu đổi giá', () => { tt.sp = tt.sp.map(p => p.id === 1520 ? { ...p, prices: { ...p.prices, price: '500000', regular_price: '1000000' } } : p); tt.sua = { 1520: '2026-12-26T09:00:00' }; }, x => x[1520].gia === 500000 && x[1520].giam === 50, [1520]],
    ['mẫu gỡ khỏi web', () => { tt.sp = tt.sp.filter(p => p.id !== 3180); }, x => !x[3180], []],
    ['mẫu nhiều phân loại đổi mức giảm', () => { tt.pl = pl.map(v => v.id === 1 ? { ...v, prices: { ...v.prices, price: '1879200' } } : v); tt.sua = { ...tt.sua, 2859: '2026-12-26T10:00:00' }; }, x => x[2859].gia === 1879200 && x[2859].giam === 20, [2859]],
    ['mẫu bị ẩn', () => { tt.sp = tt.sp.map(p => p.id === 1520 ? { ...p, an: true } : p); tt.sua = { ...tt.sua, 1520: '2026-12-26T11:00:00' }; }, x => !x[1520], [1520]],
  ];
  for (const [ten, lam, dung, doc] of buoc) {
    lui(tt, 10 * PHUT); lam(); const m = await dsQ(tt); assert.equal(m.quet, 'moi', ten); assert.ok(dung(Object.fromEntries(m.sp.map(p => [p.id, p]))), ten); assert.deepEqual(tt.hoi.filter(h => /^sản phẩm/.test(h)), doc.length ? ['sản phẩm ' + doc] : [], ten + ': chỉ đọc đúng mẫu vừa đổi'); assert.equal(bo(m), bo(await tuDau(tt)), ten + ': khác khi đọc lại từ đầu');
  }
  assert.ok(tt.quet.some(r => r.loai === 'mat')); assert.equal(new Set(tt.quet.map(r => r.khoa)).size, tt.quet.length, 'không có dòng trùng'); lui(tt, 10 * PHUT); await dsQ(tt); assert.deepEqual(tt.hoi.filter(h => /sản phẩm/.test(h)), [], 'mẫu ẩn không bị đọc lại mỗi lần');
});
test('Bài nháp, hẹn giờ, đăng trong bot luôn đúng ngay, kể cả khi dùng bản lưu', async () => {
  const tt = moi(); await dsQ(tt); tt.rows = [bai('D1', 'review', { product_ids: '3233' })]; tt.hoi.length = 0; const x = await dsQ(tt, 'luu'); assert.equal(x.sp.find(p => p.id === 3233).tt, 'soan'); assert.deepEqual(tt.hoi, []);
});
test('Đọc hỏng giữa chừng: vẫn hiện bản lưu, nói rõ giờ, không xóa nhầm bài hay mẫu nào, lần sau đọc lại', async () => {
  const tt = moi({ feed: trang(60) }), a = await dsQ(tt), n = tt.quet.filter(r => r.loai === 'mat').length; assert.equal(n, 0);
  lui(tt, 10 * PHUT); tt.fbLoi = 'token hết hạn'; const b = await dsQ(tt); assert.match(b.loi, /token hết hạn\. Danh sách này dùng bản đọc lúc \d\d:\d\d \d\d\/\d\d/); assert.equal(bo(b), bo(a)); assert.ok(b.quetLuc < NAY - 9 * PHUT, 'chưa quét được thì giờ quét giữ nguyên'); tt.fbLoi = ''; tt.hoi.length = 0; assert.equal((await dsQ(tt)).quet, 'moi', 'lần sau hỏi lại ngay');
  lui(tt, 10 * PHUT); const sp = tt.sp; tt.suaLoi = true; tt.sp = [{ error: { message: 'hết giờ' } }]; const c = await dsQ(tt); assert.match(c.loi, /opalina\.vn không trả lời: hết giờ/); assert.equal(bo(c), bo(a)); tt.sp = [...SP.slice(0, 2), { error: { message: 'đứt giữa trang' } }]; assert.equal(bo(await dsQ(tt, 'moi')), bo(a), 'đọc được nửa danh sách thì không coi phần còn lại là đã gỡ');
  tt.sp = sp; const d = await dsQ(tt, 'moi'); assert.equal(d.loi, ''); assert.equal(bo(d), bo(a), 'cổng giờ sửa bị tắt thì đọc cả danh sách như trước'); assert.ok(tt.hoi.includes('sản phẩm hết')); assert.equal(tt.quet.filter(r => r.loai === 'mat').length, 0);
  tt.quetHong = true; assert.equal(bo(await dsQ(tt)), bo(a), 'bảng lưu hỏng thì chạy như chưa có bản lưu');
});
test('Facebook còn bài mà bước lật trang dừng sớm (n8n 3.6.8 từng bỏ qua biểu thức): báo ngay, không ghi là đã đọc đủ', async () => {
  const tt = moi({ feed: trang(260) }); tt.lat = 1; const a = await dsQ(tt); assert.match(a.loi, /đọc chưa hết bài, mới có 1 trang/); assert.equal(a.hetLuc, 0); tt.lat = 0; const b = await dsQ(tt); assert.deepEqual([b.quet, b.loi], ['het', '']); assert.ok(b.hetLuc > 0); assert.equal(tt.quet.filter(r => r.loai === 'bai').length, 260);
  const p = JSON.parse(doc('n8n/san-pham-web/workflow.json')).nodes.flatMap(n => { const x = n.parameters.options?.pagination?.pagination; return x ? [x.completeExpression, ...x.parameters.parameters.map(q => q.value)] : []; }); assert.ok(p.length > 5); for (const x of p) assert.doesNotMatch(x, /\$\(|\$json|\$node/, 'biểu thức lật trang chỉ dùng $response, $request, $pageCount');
});
test('Lâu ngày không mở: quá 7 ngày thì đọc lại từ đầu; phần mới không nối tới bài đã lưu thì lần sau đọc lại từ đầu', async () => {
  const tt = moi({ feed: trang(60) }); await dsQ(tt); lui(tt, 8 * 864e5, ['het', 'moi']); assert.equal((await dsQ(tt, 'luu')).quet, 'khong', 'vẫn hiện bản lưu trước'); assert.equal((await dsQ(tt)).quet, 'het');
  lui(tt, 10 * PHUT); tt.feed = [...Array.from({ length: 200 }, (_, i) => ({ id: '7_' + i, message: 'Bài dồn ' + i, created_time: gio(1 + i / 100), permalink_url: 'https://www.facebook.com/7/posts/' + i })), ...tt.feed]; assert.equal((await dsQ(tt)).quet, 'moi'); lui(tt, 10 * PHUT); assert.equal((await dsQ(tt)).quet, 'het'); assert.equal(tt.quet.filter(r => r.loai === 'bai').length, 260);
});
test('Bot: lật trang và mở một mẫu dùng bản lưu; lấy ảnh thì đọc đúng mẫu đó, kể cả khi chưa quét lần nào', async () => {
  const tt = moi({ inbox: [{ id: 1, chat_id: CHAT, msg_id: CHAT + ':5', kind: 'text', used_by: 'D1', text: 'x', media_group: '' }] }); await chay({ viec: 'menu', chat_id: CHAT, trang: 0 }, tt); tt.hoi.length = 0; await chay({ viec: 'menu', chat_id: CHAT, trang: 1 }, tt); await chay({ viec: 'mau', chat_id: CHAT, product_id: '1523', xem_page: '1' }, tt); assert.deepEqual(tt.hoi, []);
  assert.equal((await chay({ viec: 'lay', chat_id: CHAT, product_id: '1523' }, tt)).ok, true); assert.deepEqual(tt.hoi, ['sản phẩm 1523']); const m = moi(), t = await chay({ viec: 'mau', chat_id: CHAT, product_id: '1523' }, m); assert.match(t.reply, /Garnet/); assert.ok(!m.hoi.some(h => /bài|clip/.test(h))); assert.equal((await dsQ(m)).quet, 'het', 'mở một mẫu chưa phải là đã quét');
});
// ===== cheo.js =====
const { lapCheo } = new Function(doc('n8n/content-studio/code/cheo.js') + ';return { lapCheo };')();
test('Chéo hai màn: bài Facebook biết đã lên website chưa, bài website biết đã lên Page chưa', () => {
  const rows = [bai('D1', 'posted', { permalink: 'https://www.facebook.com/1_1' }), bai('D1W', 'web_posted', { product_ids: '3180', permalink: W + 'co-den/' }), bai('D1V', 'review'), bai('D2', 'review'), bai('D2W', 'web_need'), bai('D3', 'posted'), bai('D3W', 'web_cancelled'), bai('D4', 'posted', { product_ids: '1523', product_json: JSON.stringify([{ id: 1523, link: W + 'nhan/' }]) }), bai('D5', 'posted', { product_ids: '3180,1523' }), bai('D6', 'saved'), bai('D6W', 'web_draft'), bai('D7', 'posted', { meta: { lk: { url: W + 'bong/' } } }), bai('D8W', 'web_review'), bai('D9W', 'web_review'), bai('D9', 'scheduled'), bai('DA', 'cancelled'), bai('DAW', 'web_posted', { product_ids: '9' })], c = lapCheo(rows), r = id => rows.find(x => x.draft_id === id), w = id => c.web(r(id)), f = id => c.fb(r(id));
  assert.deepEqual(['D1', 'D1V', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D9'].map(i => w(i).tt), ['co', 'co', 'soan', 'chua', 'co', 'co', 'nhap', 'co', 'soan']); assert.deepEqual(w('D1'), { tt: 'co', id: 'D1W', link: W + 'co-den/' }); assert.deepEqual(w('D4'), { tt: 'co', id: '', link: W + 'nhan/' });
  assert.deepEqual(['D1W', 'D2W', 'D3W', 'D6W', 'D8W', 'D9W', 'DAW'].map(i => f(i).tt), ['co', 'soan', 'co', 'chua', 'chua', 'hen', 'chua']); assert.equal(f('D1W').n, 2, 'D1 và D5 cùng sản phẩm'); assert.ok(['D1', 'D5'].includes(f('D1W').id));
  assert.deepEqual(lapCheo([]).web(bai('DX', 'posted')), { tt: 'chua', id: '', link: '' }); assert.equal(lapCheo([{ draft_id: 'D0', status: 'review' }, { draft_id: 'D0W', status: 'web_posted', product_json: '{', meta_json: 'x' }]).web({ draft_id: 'D0', status: 'review' }).tt, 'co');
  const la = lapCheo([bai('D1', 'review'), bai('D1W', 'web_posted', { chat_id: '8' })]); assert.equal(la.web(bai('D1', 'review')).tt, 'chua', 'chat khác nhau thì không ghép');
});
