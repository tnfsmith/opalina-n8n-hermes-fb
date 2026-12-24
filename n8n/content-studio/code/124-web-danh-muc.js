// 📂 Danh mục của bài website. Nút: wc|<bài>| mở bảng · t:<mã> chọn hoặc bỏ một danh mục · len đưa lựa chọn lên sản phẩm đang bán.
// Trên web: wc kèm arg = các mã cách nhau dấu phẩy. Bài chưa đăng thì chỉ lưu; sản phẩm đang bán thì cập nhật luôn trên opalina.vn (trang đã hỏi lại trước khi gửi).
// Lệnh wk (chỉ có trên web, phan-loai.js): lưu bảng phân loại, SKU, giá, tồn kho đã sửa tay. Chỉ cho bài chưa lên web; sản phẩm đang bán thì sửa trong WordPress.
// Ra: di = 'len' (gọi WordPress) | 'moi' (gửi bảng) | 'sua' (sửa tin cũ) | 'chu' (chỉ trả lời); ghi = cột cần lưu; dm = danh mục sẽ đưa lên web.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, row = $('Danh mục: đọc bài').first().json || {}, id = String(b.draft_id).replace(/W$/i, '') + 'W', dash = !!cfg.dash, phang = n => $(n).all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]);
const ra = o => [{ json: { chat_id: b.chat_id, draft_id: id, ghi: null, rev: row.updated_ms || 0, status: row.status || '', di: 'chu', loi: '', reply: '', ...o } }], loi = s => ra({ loi: s, reply: '⚠️ ' + s });
if (!row.draft_id || row.chat_id !== b.chat_id || !/^web_/.test(row.status)) return loi('Mẫu này chưa có bài website. Mở bản nháp Facebook rồi bấm 🌐 Soạn bài website.');
const lech = dashLech(row); if (lech) return loi(lech);
if (row.status === 'web_cancelled') return loi('Bài web ' + id + ' đã bỏ. Mở bản nháp Facebook rồi bấm nút 🌐 để soạn lại.');
if (row.status === 'web_posting') return loi('Bài web ' + id + ' đang được đăng, chờ một chút nhé.');
const P = rdJson(row.product_json, {}) || {}; if (!P.name) return loi('Bài web ' + id + ' còn thiếu thông tin. Soạn xong rồi ' + (b.act === 'wk' ? 'sửa phân loại.' : 'chọn danh mục.'));
if (b.act === 'wk') {
  if (!dash) return loi('Sửa phân loại, SKU ở trang content.opalina.vn.');
  if (row.status === 'web_posted') return loi('Sản phẩm đang bán thì sửa phân loại, SKU, giá trong WordPress để không ảnh hưởng đơn đang có.');
  const { pl, loi: sai } = docPl(b.brief); if (sai) return loi(sai);
  return ra({ ghi: { product_json: JSON.stringify(datPl(P, pl)), meta_json: JSON.stringify({ ...metaWeb(row), pl }) }, reply: 'Đã lưu ' + (pl.v.length ? pl.v.length + ' phân loại' : 'giá') + ', SKU ' + pl.sku + ', tồn kho ' + pl.ton + '.' + (row.status === 'web_draft' ? ' Bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.' : '') });
}

const song = docDmWeb(phang('Danh mục: trên opalina.vn')), ds = song.length ? song : dmDuPhong(), theo = new Map(ds.map(d => [d.id, d])), M = metaWeb(row), dang = row.status === 'web_posted';
const sp = dang ? phang('Danh mục: của sản phẩm').find(p => p?.id && String(p.id) === String(row.product_ids)) : null;
if (dang && !sp) return loi('Chưa đọc được sản phẩm này trên opalina.vn nên chưa đổi danh mục được. Thử lại sau ít phút.');
if (dang && !cfg.webReady && !cfg.dryRunPost) return loi('Chưa nối WordPress nên chưa đổi danh mục được.');
const tren = dang ? dmCuaSp(sp).map(d => d.id) : null, ten = i => theo.get(i)?.ten, cung = (a, c) => [...a].sort().join() === [...c].sort().join();
let chon = (dang ? Array.isArray(M.dmCho) ? M.dmCho : tren : dmCuaBai(P)).filter(i => theo.has(i)); // danh mục đã bị xóa trên web thì tự rơi ra
const [viec, h = ''] = String(b.arg || '').split(':'), so = Number(h), len = dm => cfg.dryRunPost ? ra({ reply: '📂 Chạy thử, chưa đổi gì trên web.' }) : ra({ di: 'len', dm: dm.map(i => ({ id: i, ten: ten(i) })), wp: Number(row.product_ids), permalink: row.permalink, ten: P.name });
const luu = dm => { const d = dm.map(i => ({ id: i, ten: ten(i) })); return { product_json: JSON.stringify(datDm(P, d)), meta_json: JSON.stringify({ ...M, dm: d }) }; };

if (dash) {
  const dm = [...new Set(String(b.arg).split(',').map(Number))], la = dm.filter(i => !theo.has(i));
  if (la.length) return loi('Danh mục vừa chọn không còn trên opalina.vn. Vào Cài đặt, bấm Kiểm tra ngay ở nguồn Sản phẩm opalina.vn rồi chọn lại.');
  if (dm.length > DM_TOI_DA) return loi('Tối đa ' + DM_TOI_DA + ' danh mục cho một sản phẩm.');
  return dang ? len(dm) : ra({ ghi: luu(dm), reply: 'Đã lưu danh mục: ' + dm.map(ten).join(', ') + '.' + (row.status === 'web_draft' ? ' Bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.' : '') });
}
let dau = '', ghi = null;
if (viec === 'len' && dang) { if (!cung(chon, tren) && chon.length) return len(chon); dau = '👌 Trên web đã đúng danh mục này, không cần cập nhật.'; }
if (viec === 't' && theo.has(so)) {
  const moi = chon.includes(so) ? chon.filter(i => i !== so) : [...chon, so];
  if (!moi.length) dau = '⚠️ Sản phẩm cần ít nhất một danh mục. Chọn danh mục khác trước rồi bỏ ' + ten(so) + '.';
  else if (moi.length > DM_TOI_DA) dau = '⚠️ Tối đa ' + DM_TOI_DA + ' danh mục cho một sản phẩm.';
  else { dau = (moi.length > chon.length ? 'Đã chọn ' : 'Đã bỏ ') + ten(so) + '.'; chon = moi; const { dmCho, ...con } = M; ghi = dang ? { product_json: row.product_json, meta_json: JSON.stringify(cung(moi, tren) ? con : { ...con, dmCho: moi }) } : luu(moi); }
}
const hien = ds.slice(0, 10), nut = hien.map(d => [(chon.includes(d.id) ? '✅ ' : '⬜ ') + d.ten.slice(0, 30), 'wc|' + id + '|t:' + d.id]); if (nut.length % 2) nut.push(['⠀', 'wc|' + id + '|x']); // n8n cần số nút cố định mỗi hàng
const phu = [dang ? ['🔄 Cập nhật lên opalina.vn', 'wc|' + id + '|len'] : ['🌐 Xem bài website', 'wv|' + id], ['🗂 Ảnh, clip', 'wm|' + id]], tinCu = viec ? String(cfg.cq?.message?.message_id || '') : '';
const chu = [dau, '📂 DANH MỤC TRÊN OPALINA.VN', '🏷 ' + P.name, 'Đang chọn: ' + (chon.map(ten).join(', ') || 'chưa có'), '', 'Bấm để chọn hoặc bỏ. Một sản phẩm nằm được ở nhiều danh mục.', ds.length > hien.length ? 'Còn ' + (ds.length - hien.length) + ' danh mục nữa, xem đủ trên content.opalina.vn.' : '',
  !song.length ? '⚠️ Chưa đọc được danh mục từ website, đây là danh sách bot đang nhớ.' : '', dang ? cung(chon, tren) ? 'Sản phẩm này đang bán, danh mục trên web đúng như đang chọn.' : '⚠️ Lựa chọn này chưa lên web. Bấm 🔄 để cập nhật.' : row.status === 'web_draft' ? 'Bản nháp trong WordPress đổi theo khi bấm Lưu nháp WP hoặc Đăng lên web.' : ''].filter((s, i) => s || i === 4).join('\n').slice(0, 3900);
return ra({ ghi, di: tinCu ? 'sua' : 'moi', sua: tinCu, reply: chu, nut, phu });
