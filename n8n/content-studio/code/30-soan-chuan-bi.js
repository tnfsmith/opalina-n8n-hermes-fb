// Gom tư liệu (hoặc bài cũ khi "Viết lại"), khớp sản phẩm opalina.vn, chọn dịp, dựng lời nhắc Hermes (gọn, ít token).
// OCC (lịch dịp từ telebot-shop) và THEME_KIT được build.mjs chèn vào đầu node này.
const cfg = $('Cấu hình').first().json;
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const now = Date.now();
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const vnd = n => Number(n || 0).toLocaleString('vi-VN') + 'đ';

// 1. Danh mục opalina.vn (Woo Store API, công khai)
// HTTP node tách mảng JSON thành nhiều item (mỗi sản phẩm 1 item); vẫn đỡ trường hợp trả về 1 item chứa mảng.
const list = $('Catalog: sản phẩm opalina.vn').all().flatMap(i => Array.isArray(i.json) ? i.json : Array.isArray(i.json && i.json.data) ? i.json.data : [i.json]);
const products = list.filter(p => p && p.id && p.name).map(p => {
  const pr = p.prices || {}, rng = pr.price_range || null;
  const price = Number(rng && rng.min_amount || pr.price || 0), regular = Number(pr.regular_price || 0);
  return { id: p.id, name: strip(p.name), link: p.permalink, price, regular: regular > price ? regular : 0, range: !!rng,
           in_stock: p.is_in_stock !== false, cat: (p.categories || []).map(c => c.name).join(', '),
           specs: strip(p.short_description).slice(0, 180), image: (p.images && p.images[0] && p.images[0].src) || '' };
});

// 2. Tư liệu
let chat_id, draft_id, media = [], notes = [], theme = '', old = null, rows = [];
if (ran('Bài: đọc (viết lại)')) {
  old = $('Bài: đọc (viết lại)').first().json || {};
  chat_id = old.chat_id; draft_id = old.draft_id;
  try { media = JSON.parse(old.media_json || '[]'); } catch (e) { media = []; }
  notes = String(old.notes || '').split('\n').filter(Boolean);
  theme = old.theme || '';
} else {
  chat_id = ran('TG: đọc nút') ? $('TG: đọc nút').first().json.chat_id : 'test';
  rows = $('Soạn: tư liệu của chat').all().map(i => i.json).filter(r => r && r.chat_id === chat_id && !r.used_by)
    .sort((a, b) => (a.created_ms || 0) - (b.created_ms || 0));
  for (const r of rows) {
    if (r.kind === 'photo' || r.kind === 'video') { media.push({ key: r.r2_key, kind: r.kind, mime: r.mime }); if (r.text) notes.push(r.text); }
    else if (r.kind === 'theme') theme = r.text;
    else if (r.text) notes.push(r.text);
  }
  const d = new Date(now + 7 * 3600e3);
  draft_id = 'D' + String(d.getUTCFullYear()).slice(2) + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0') +
    String(d.getUTCHours()).padStart(2, '0') + String(d.getUTCMinutes()).padStart(2, '0') + Math.random().toString(36).slice(2, 5);
}
if (chat_id === 'test' && cfg.testTheme && !theme) theme = cfg.testTheme;
notes = [...new Set(notes)].slice(0, 12);
media = media.slice(0, cfg.maxPhotos + 1);
const photos = media.filter(m => m.kind === 'photo'), videos = media.filter(m => m.kind === 'video');
if (!media.length && !notes.length) {
  return [{ json: { empty: true, chat_id, reply: '📭 Chưa có tư liệu nào. Gửi ảnh/video sản phẩm và vài dòng mô tả trước, rồi bấm ✍️ Soạn bài.' } }];
}

// 3. Khớp sản phẩm: link opalina.vn trước, rồi điểm theo từ trong tên.
const text = notes.join(' \n ');
const links = [...text.matchAll(/https?:\/\/[^\s]+/gi)].map(x => x[0].replace(/[),.]+$/, ''));
// Điểm khớp: link opalina.vn đúng +100; mỗi từ trong tên mẫu có trong tư liệu cộng theo độ hiếm (IDF) của từ đó trong danh mục,
// nên "garnet", "bướm", "7li" nặng hơn "nhẫn", "ngọc trai". Chắc chắn khi ≥ 3 điểm và hơn mẫu thứ hai ≥ 1 điểm.
const norm = t => fold(t).replace(/&#?\w+;/g, ' ').replace(/(\d+(?:[.,]\d+)?)\s*(li|ly|mm)\b/g, '$1li');
const STOP = new Set(['bac', 's925', 'xi', 'bach', 'kim', 'thien', 'nhien', 'cao', 'cap', 'nu', 'thoi', 'trang', 'kem']);
const tok = t => norm(t).replace(/bong tai/g, 'bongtai').replace(/mat day/g, 'matday').replace(/day chuyen/g, 'daychuyen').replace(/vong tay/g, 'vongtay')
  .split(/[^a-z0-9]+/).filter(w => (w.length >= 3 || /\d/.test(w)) && !STOP.has(w));
const df = {}; for (const p of products) for (const w of new Set(tok(p.name))) df[w] = (df[w] || 0) + 1;
const idf = w => Math.log((products.length + 1) / ((df[w] || 0) + 0.5));
const words = new Set(tok(text));
const scored = products.map(p => {
  let s = 0;
  for (const l of links) if (p.link && fold(l).replace(/\/+$/, '') === fold(p.link).replace(/\/+$/, '')) s += 100;
  for (const w of new Set(tok(p.name))) if (words.has(w)) s += idf(w);
  return { p, s };
}).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
if (old && old.product_ids) { const ids = String(old.product_ids).split(',').map(Number); for (const x of products.filter(p => ids.includes(p.id))) scored.unshift({ p: x, s: 1000 }); }
const sure = scored.length && scored[0].s >= 3 && (!scored[1] || scored[0].s - scored[1].s >= 1);
const shortlist = (scored.length ? scored.slice(0, 6).map(x => x.p) : products).slice(0, 40);
const needVision = !sure && photos.length > 0;

// 4. Dịp lễ (danh sách từ telebot-shop)
const active = OCC.filter(o => o.kind !== 'manual' && o.ends_ms > now && o.starts_ms - cfg.occasionLeadDays * 86400e3 <= now)
  .sort((a, b) => (a.kind === 'major' ? 0 : 1) - (b.kind === 'major' ? 0 : 1) || a.starts_ms - b.starts_ms);
let occ = null;
if (theme && theme !== 'light' && theme !== 'auto') occ = OCC.filter(o => o.theme === theme && o.ends_ms > now).sort((a, b) => a.starts_ms - b.starts_ms)[0] || { theme, title: (THEME_KIT[theme] || {}).name || theme, pitch: '' };
else if (theme === 'auto') occ = active[0] || null;
const image_mode = !photos.length ? 'none' : (occ && THEME_KIT[occ.theme] ? 'event' : (old && old.image_mode) || 'light');

// 5. Lời nhắc Hermes (ngắn gọn)
const pLine = p => '- id ' + p.id + ' | ' + p.name + ' | giá ' + (p.price ? (p.range ? 'từ ' : '') + vnd(p.price) : '?') + (p.regular ? ' (gốc ' + vnd(p.regular) + ')' : '') + (p.in_stock ? '' : ' | HẾT HÀNG') + ' | ' + p.link + (p.specs && scored.length ? ' | ' + p.specs : '');
const sys = [
  'Bạn là biên tập viên fanpage Facebook "Opalina Pearl" (trang sức bạc S925, ngọc trai, đá quý, Moissanite; website opalina.vn). Nếu có skill opalina-fb-content thì làm theo skill đó.',
  'Viết 1 bài đăng tiếng Việt cho Page từ tư liệu. Luật:',
  '1) 50–110 từ. Dòng đầu cuốn hút, rồi 2–4 dòng ngắn: chất liệu, đá, kích thước, cách phối, dịp tặng. Chỉ dùng thông số có trong dữ liệu; thiếu thì không bịa.',
  '2) Giá: chỉ dùng đúng giá trong danh sách sản phẩm; sản phẩm có "từ" thì ghi "giá từ". Không có giá thì không nêu giá.',
  '3) Kết bằng 1 câu kêu gọi nhắn tin Page hoặc xem mẫu trên opalina.vn. Tối đa 4 emoji. Không viết link, số điện thoại, số tài khoản (hệ thống tự thêm).',
  '4) Cấm: hứa chữa bệnh, cam kết phong thủy chắc chắn, "rẻ nhất", "số 1", so sánh thương hiệu khác, thông tin không có trong dữ liệu.',
  '5) Chọn đúng sản phẩm trong danh sách khớp với tư liệu/ảnh. Không chắc thì product_ids rỗng và ghi lý do vào note.',
  'Chỉ trả về JSON một dòng: {"product_ids":[<id>],"caption":"<bài viết, xuống dòng bằng \\n>","hashtags":["#Opalina","#..."],"confidence":<0-1>,"note":"<ngắn>"}'
].join('\n');
const user = [
  'Tư liệu từ chủ shop: ' + (notes.length ? notes.join(' | ') : '(không có chữ, chỉ có ảnh)'),
  'Số ảnh: ' + photos.length + ', số video: ' + videos.length + '.',
  occ ? 'Dịp: ' + (occ.title || occ.label || occ.theme) + (occ.pitch ? ' — ' + occ.pitch : '') + '. Giọng: ' + ((THEME_KIT[occ.theme] || {}).mood || '') + '.' : 'Không theo dịp lễ.',
  (sure ? 'Sản phẩm (đã khớp chắc):' : scored.length ? 'Sản phẩm có thể khớp:' : 'Danh mục opalina.vn (chọn mẫu khớp ảnh):'),
  ...shortlist.map(pLine),
  old && old.caption ? 'Bài trước (viết bản KHÁC hẳn câu mở đầu và cách diễn đạt): ' + String(old.caption).slice(0, 600) : ''
].filter(Boolean).join('\n');

return [{ json: {
  empty: false, chat_id, draft_id, rewrite: !!old, notes: notes.join('\n'), media, theme: occ ? occ.theme : (theme === 'light' ? 'light' : ''),
  occasion: occ ? { theme: occ.theme, title: occ.title || occ.label || '', pitch: occ.pitch || '' } : null,
  image_mode, needVision, cover_key: photos[0] ? photos[0].key : '', used_keys: rows.map(r => r.msg_id),
  products_short: shortlist.slice(0, 6), sure_id: sure ? scored[0].p.id : null,
  catalog_by_id: Object.fromEntries(products.map(p => [p.id, { id: p.id, name: p.name, link: p.link, price: p.price, regular: p.regular, range: p.range, in_stock: p.in_stock }])),
  messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
} }];
