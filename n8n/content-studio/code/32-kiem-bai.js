// Kiểm bài Hermes viết (guardrails) rồi dựng dòng content_posts. Hermes lỗi/không trả JSON thì dùng bài mẫu từ dữ liệu sản phẩm.
const cfg = $('Cấu hình').first().json;
const j = $('Soạn: chuẩn bị').first().json;
const res = $input.first().json || {};
const vnd = n => Number(n || 0).toLocaleString('vi-VN') + 'đ';
let out = null, src = 'hermes', warn = [];
try {
  const c = String(res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content || '');
  const m = c.match(/\{[\s\S]*\}/);
  if (m) out = JSON.parse(m[0]);
} catch (e) { out = null; }
if (!out || !out.caption) { src = 'mẫu'; warn.push('Hermes không trả bài (' + String(res.error && (res.error.message || res.error) || res.message || 'không rõ').slice(0, 120) + '), dùng bài mẫu.'); out = { product_ids: j.sure_id ? [j.sure_id] : [], caption: '', hashtags: [], confidence: 0, note: '' }; }

// Sản phẩm: chỉ nhận id có trong danh mục
const ids = (Array.isArray(out.product_ids) ? out.product_ids : []).map(Number).filter(id => j.catalog_by_id[id]).slice(0, 3);
if (!ids.length && j.sure_id) ids.push(j.sure_id);
const prods = ids.map(id => j.catalog_by_id[id]);
const main = prods[0] || null;
if (!main) warn.push('Chưa nhận ra mẫu trên opalina.vn: bài không có giá và link sản phẩm. Gửi thêm tên mẫu/link rồi bấm Viết lại nếu cần.');
if (main && !main.in_stock) warn.push('Mẫu ' + main.name + ' đang HẾT HÀNG trên web.');

let cap = String(out.caption || '').replace(/\r/g, '').trim();
if (!cap) {
  const o = j.occasion;
  cap = (o && o.title ? '✨ ' + o.title + '\n' : '') +
    (main ? main.name + '\n' + (main.price ? (main.range ? 'Giá từ ' : 'Giá ') + vnd(main.price) + '\n' : '') : 'Mẫu mới từ Opalina ✨\n') +
    (o && o.pitch ? o.pitch + '\n' : '') + 'Nhắn tin cho Page để được tư vấn và giữ mẫu nhé!';
}
// Guardrails
cap = cap.replace(/https?:\/\/[^\s)]+/gi, u => /^https?:\/\/(www\.)?opalina\.vn\b/i.test(u) ? u : '');                 // chỉ link opalina.vn
cap = cap.replace(/(\+?84|0)[\s.\-]?\d{2,3}[\s.\-]?\d{3}[\s.\-]?\d{3,4}/g, '');                                       // số điện thoại (footer tự thêm)
cap = cap.replace(/\b(stk|số tài khoản|tài khoản ngân hàng|vietcombank|techcombank|mbbank)\b[^\n]*/gi, '');                  // thông tin chuyển khoản
const BAN = [/chữa (khỏi|bệnh|lành)/i, /trị (bệnh|dứt)/i, /cam kết (100|tuyệt đối)/i, /rẻ nhất/i, /số\s?1\b/i, /tốt nhất (thị trường|việt nam)/i, /đảm bảo (giàu|phát tài|may mắn)/i];
const lines = cap.split('\n').filter(l => { const bad = BAN.some(r => r.test(l)); if (bad) warn.push('Đã bỏ câu vi phạm: "' + l.slice(0, 60) + '"'); return !bad; });
cap = lines.join('\n');
// Giá: mọi số tiền trong bài phải là giá thật của mẫu; sai thì thay bằng giá đúng, không có mẫu thì bỏ
const allowed = new Set(prods.flatMap(p => [p.price, p.regular]).filter(Boolean));
cap = cap.replace(/(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?\s?(?:k|tr|triệu))\s?(đ|₫|vnđ|vnd|đồng)?/gi, (s, num, unit) => {
  if (!/(đ|₫|vnd|đồng|k|tr|triệu)/i.test(s)) return s;
  let v = /tr|triệu/i.test(num) ? parseFloat(num.replace(',', '.')) * 1e6 : /k/i.test(num) ? parseFloat(num) * 1e3 : Number(num.replace(/[.,]/g, ''));
  if (allowed.has(Math.round(v))) return vnd(Math.round(v));
  if (main && main.price) { warn.push('Sửa giá ' + s.trim() + ' → ' + vnd(main.price)); return vnd(main.price); }
  warn.push('Bỏ giá không kiểm được: ' + s.trim()); return '';
});
cap = cap.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
const unaccent = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
let tags = (Array.isArray(out.hashtags) ? out.hashtags : []).map(t => '#' + unaccent(t).replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, '')).filter(t => t.length > 2);
if (!tags.some(t => /^#opalina$/i.test(t))) tags.unshift('#Opalina');
tags = [...new Set(tags)].slice(0, 5);
const footer = (main ? '\n\n🛍 Xem mẫu: ' + main.link : '\n\n🛍 opalina.vn') + '\n☎ Hotline ' + cfg.hotline + ' · Zalo ' + cfg.zalo;
const caption = (cap + footer + '\n' + tags.join(' ')).slice(0, 2200);

return [{ json: {
  draft_id: j.draft_id, chat_id: j.chat_id, status: 'review', theme: j.theme || '', image_mode: j.image_mode,
  product_ids: ids.join(','), product_json: JSON.stringify(prods.map(p => ({ id: p.id, name: p.name, price: p.price, link: p.link }))),
  caption, media_json: JSON.stringify(j.media), notes: j.notes, schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0,
  created_ms: Date.now(), updated_ms: Date.now(),
  _warn: warn, _src: src, _conf: Number(out.confidence || 0), _note: String(out.note || '').slice(0, 200),
  _occasion: j.occasion, _used: j.used_keys,
} }];
