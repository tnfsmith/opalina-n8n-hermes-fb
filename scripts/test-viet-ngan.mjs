// Bài Facebook ngắn hơn khoảng 10%, nói điểm nổi bật và lợi ích trước, không chép giọng của trang web (anh Thái, 16:02 ngày 26/12/2026).
//   node n8n/content-studio/build.mjs && node --test scripts/test-viet-ngan.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const doc = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), wf = JSON.parse(doc('n8n/content-studio/workflow.json')), node = t => wf.nodes.find(n => n.name === t);
const items = r => ({ all: () => r.map(json => ({ json })), first: () => ({ json: r[0] }) }), cfg = { maxPhotos: 10, nguongGhiTien: 5e5, allowedUserIds: ['7'], modelViet: 'cx/thu', kenh: [] };
const goi = (ten, ctx = {}, vao = []) => { const c = { 'Cấu hình': [cfg], ...ctx }, $ = k => ({ isExecuted: k in c, ...items(c[k] || [{}]) }); return new Function('$', '$input', node(ten).parameters.jsCode)($, items(vao)).map(i => i.json); };
const L = new Function(doc('n8n/content-studio/code/nguoi-nhan.js') + ';return { NGUOI_NHAN, DO_DAI, demTu, soatDai, soatChep, soatGiong };')();
const MO_TA = `<p>Bông Tai 4 Cánh Moissanite Xanh là đôi bông tai nụ 4 cánh hoa bạc S925 được Opalina chế tác tinh xảo. Điểm sáng tinh tế cho mọi phong cách, từ công sở đến dạ tiệc.</p>
<h3>Thông số sản phẩm</h3>
<ul>
<li><strong>Chất liệu:</strong> Bạc S925 cao cấp, xi bạch kim</li>
<li><strong>Kiểu dáng:</strong> Nụ 4 cánh hoa mini, đinh tán</li>
</ul>
<h3>Vì sao nên chọn Bông Tai 4 Cánh Moissanite Xanh?</h3>
<ul>
<li>Độ cứng 9.25/10, chỉ xếp sau kim cương tự nhiên.</li>
<li>Đi kèm sẵn bộ kiểm định GRA (thẻ cứng kèm thư).</li>
</ul>
<h3>Cam kết từ Opalina</h3>
<ul><li>Làm sạch và đánh bóng miễn phí trọn đời cho mọi đơn hàng.</li></ul>`;
const SP = { id: 1525, name: 'Bông Tai Nụ 4 Cánh Hoa Mini Moissanite Xanh Lá 4 Li', permalink: 'https://opalina.vn/san-pham/m1525/', prices: { price: '720000', regular_price: '900000', currency_minor_unit: 0 }, is_in_stock: true, short_description: '<p>Tối giản, thanh lịch, điểm sáng tinh tế cho mọi phong cách từ công sở đến dạ tiệc.</p>', description: MO_TA, categories: [], images: [] };
const chat_id = '7', dong = (id, kind, o = {}) => ({ id, chat_id, msg_id: '7:' + id, kind, media_group: 'web:sp1525-1', r2_key: kind === 'link' ? '' : 'inbox/' + id, mime: kind === 'video' ? 'video/mp4' : '', used_by: '', created_ms: Date.now() - 6e4, text: '', ...o });
const soan = (kieu = 'photo', brief = '') => goi('Soạn: chuẩn bị', { 'TG: đọc nút': [{ chat_id, act: 'c', draft_id: '6', arg: '', brief }], 'Soạn: tư liệu của chat': [dong(6, kieu), dong(7, 'link', { text: SP.name + '\n' + SP.permalink })], 'Catalog: sản phẩm opalina.vn': [SP] })[0];
const tra = o => ({ choices: [{ message: { content: JSON.stringify({ product_ids: [1525], uu_dai: '', km: {}, hashtags: ['#Opalina'], ...o }) } }] }), soat = (j, o) => goi('Soát giọng', { 'Soạn: chuẩn bị': [j] }, [tra(o)])[0];

test('Độ dài mới ngắn hơn khoảng 10%, đề bài và bài mẫu đều nằm trong khoảng đó', () => {
  const CU = { anh: [110, 170], video: [50, 80], anhTang: [100, 160], videoTang: [45, 80] }; for (const [k, [a, b]] of Object.entries(L.DO_DAI)) for (const [moi, cu] of [[a, CU[k][0]], [b, CU[k][1]]]) assert.ok(moi / cu >= .85 && moi / cu <= .93, k + ' ' + moi + '/' + cu);
  const sys = soan().messages[0].content; assert.match(sys, /Bài ảnh 100–150 từ, video 45–70 từ, chia 4–5 đoạn ngắn/); assert.doesNotMatch(sys, /110–170|50–80|undefined/);
  const mau = [...sys.matchAll(/^“([\s\S]*?)”$/gm)].map(m => m[1]); assert.equal(mau.length, 2); for (const m of mau) { assert.ok(L.demTu(m) >= 95 && L.demTu(m) <= 125, L.demTu(m)); assert.deepEqual(L.soatGiong(m, 'sell'), []); }
  for (const p of Object.values(L.NGUOI_NHAN)) p.mau.forEach((m, i) => { const [a, b] = L.DO_DAI[i ? 'videoTang' : 'anhTang']; assert.ok(L.demTu(m) >= a && L.demTu(m) <= b, p.ten + ' ' + L.demTu(m)); });
});
test('Mẫu lấy từ web: AI chỉ nhận thông số và điểm nổi bật, không nhận lời văn của trang', () => {
  const j = soan(), u = j.messages[1].content; assert.match(u, /Chất liệu: Bạc S925 cao cấp, xi bạch kim; Kiểu dáng: Nụ 4 cánh hoa mini, đinh tán/); assert.match(u, /điểm nổi bật ghi trên web: Độ cứng 9\.25\/10, chỉ xếp sau kim cương tự nhiên; Đi kèm sẵn bộ kiểm định GRA/);
  assert.doesNotMatch(u, /mọi phong cách|dạ tiệc|chế tác tinh xảo|THƯ VIỆN GIỌNG/); assert.match(j.messages[0].content, /kể lại bằng lời nói thường ngày, không chép câu/); assert.match(j.messages[0].content, /ngay đoạn kế nói điểm nổi bật nhất của món này và khách được gì/);
  const { description, ...khong } = SP; assert.match(goi('Soạn: chuẩn bị', { 'TG: đọc nút': [{ chat_id, act: 'c', draft_id: '6', arg: '' }], 'Soạn: tư liệu của chat': [dong(6, 'photo'), dong(7, 'link', { text: SP.permalink })], 'Catalog: sản phẩm opalina.vn': [khong] })[0].messages[1].content, /Tối giản, thanh lịch/, 'mẫu chưa có bảng thông số thì vẫn dùng mô tả ngắn');
});
test('Bài viết dài quá, chép lời trang web hay ra giọng máy thì nhờ sửa một lượt', () => {
  const j = soan(), cau = 'Sáng nay nàng cài đôi bông nhỏ này rồi đi làm. ', dai = n => Array.from({ length: Math.ceil(n / 11) }, () => cau).join('').trim();
  assert.equal(soat(j, { caption: dai(140) }).sua, false); const d = soat(j, { caption: dai(200) }); assert.equal(d.sua, true); assert.match(d.messages.at(-1).content, /bài dài 2\d\d từ, tối đa 150 từ/);
  const v = soan('video'); assert.equal(v.video, true); assert.match(soat(v, { caption: dai(100) }).loi.join(), /tối đa 70 từ/); assert.equal(soan('photo', 'viết dài hơn một chút').dai_tuy, true); assert.equal(soan('photo', 'đổi sang dây dài hơn, 42cm').dai_tuy, false);
  assert.match(soat(j, { caption: 'Đôi này là điểm sáng tinh tế cho mọi phong cách từ công sở đến dạ tiệc.' }).loi.join('|'), /câu sáo[\s\S]*chép lời trang web/);
  assert.deepEqual(L.soatChep(SP.name + ' đang có ở Opalina.', SP.name + ' đang có hàng.', SP.name), [], 'nhắc đúng tên mẫu thì không tính là chép'); assert.deepEqual(soat(j, { caption: 'Đeo lâu có xỉn thì mang lại, Opalina làm sạch và đánh bóng miễn phí trọn đời cho mọi đơn hàng.' }).loi, [], 'cam kết có thật được nói nguyên văn');
  for (const c of ['Lựa chọn hoàn hảo cho nàng.', 'Hơn cả một món trang sức.', 'Đôi bông tô điểm gương mặt.']) assert.equal(L.soatGiong(c, 'sell').length, 1, c);
});
