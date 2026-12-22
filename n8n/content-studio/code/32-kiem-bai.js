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
if (!out || typeof out.caption!=='string' || !out.caption.trim()) { src = 'mẫu'; warn.push('Hermes không trả bài (' + String(res.error && (res.error.message || res.error) || res.message || 'không rõ').slice(0, 120) + '), dùng bài mẫu.'); out = { product_ids: j.sure_id ? [j.sure_id] : [], caption: '', hashtags: [], confidence: 0, note: '' }; }

if ($('Soạn: gắn ảnh').isExecuted && $('Soạn: gắn ảnh').first().json.seen < j.vision_keys.length) warn.push('Không đọc đủ ảnh. Kiểm tra mô tả và thông số.');
const autoPair=j.allowPair && j.media.length===2 && j.media.every(m=>m.kind==='photo') && j.media[0].key!==j.media[1].key &&
  $('Soạn: gắn ảnh').isExecuted && $('Soạn: gắn ảnh').first().json.seen===2 && out.pair_ok===true;
// Sản phẩm: chỉ nhận id có trong danh mục
const ids = (Array.isArray(out.product_ids) && Number(out.confidence)>=0.8 ? out.product_ids : []).map(Number).filter(id => j.catalog_by_id[id]).slice(0, 3);
if (!ids.length && j.sure_id && src === 'mẫu') ids.push(j.sure_id);
const prods = ids.map(id => j.catalog_by_id[id]);
const main = prods[0] || null;
if (!main) warn.push('Chưa nhận ra mẫu trên opalina.vn: bài không có giá và link sản phẩm. Kiểm tra mô tả trước khi duyệt.');
if (main && !main.in_stock) warn.push('Mẫu ' + main.name + ' đang HẾT HÀNG trên web.');

// Giá và đường dẫn chỉ dựng một lần bên ngoài nội dung AI.
const BAN = [/chữa (khỏi|bệnh|lành)/i, /trị (bệnh|dứt)/i, /cam kết (100|tuyệt đối)/i, /rẻ nhất/i, /số\s?1\b/i, /tốt nhất (thị trường|việt nam)/i, /đảm bảo (giàu|phát tài|may mắn)/i, /\b(stk|số tài khoản|tài khoản ngân hàng|vietcombank|techcombank|mbbank)\b/i];
const money = /(?:giá\s*(?:từ\s*)?[:：]?\s*)?(?:\d{1,3}(?:[., ]\d{3}){1,3}(?:\s*(?:đồng|vnđ|vnd|đ|₫))?|\d+(?:[.,]\d+)?\s*(?:triệu|tr\d{0,3}|k|đồng|vnđ|vnd|đ|₫)(?![\p{L}\d])|\d{6,})/giu;
function copy(raw,video) {
  let cap = String(raw || '').replace(/https?:\/\/\S+|#[\p{L}\d_]+|(?:\+?84|0)[ .-]?\d{2,3}[ .-]?\d{3}[ .-]?\d{3,4}/giu,'')
    .replace(money,'').split(/\r?\n/).filter(l=>{
      if (!BAN.some(r=>r.test(l))) return true;
      warn.push('Đã bỏ câu vi phạm.'); return false;
    }).map(l=>l.trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
  if (!cap) {
    const label = main?.name || 'Thiết kế của Opalina';
    cap = video ? '🎬 Chi tiết nào khiến bạn muốn dừng khung hình?\n\n'+label+'. Hãy nhìn đường nét ở cự ly gần rồi thử hình dung món này cùng bộ đồ bạn thích nhất.' :
      '✨ Nếu chỉ chọn một món cho bộ đồ hôm nay, bạn sẽ chọn gì?\n\n'+label+'. Thử phối cùng áo trơn màu, để những chi tiết nhỏ có khoảng riêng để nổi bật.';
    cap += '\n\n💌 Nhắn Opalina màu áo bạn thường mặc để cùng chọn cách phối nhé.';
    warn.push('Đang dùng bài dự phòng, kiểm tra trước khi đăng.');
  }
  const count = (cap.match(/\p{Extended_Pictographic}/gu)||[]).length;
  if (!count) cap = (video?'🎬 ':/xà cừ đen/i.test(cap)?'🖤 ':/ngọc trai|ngọc biển/i.test(cap)?'🐚 ':'✨ ') + cap;
  if (count < 2 && !cap.includes('💌')) cap = cap.replace(/(^|\n)([^\n]+)$/, '$1💌 $2');
  return cap;
}
const unaccent = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
let tags = (Array.isArray(out.hashtags) ? out.hashtags : []).map(t => '#' + unaccent(t).replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, '')).filter(t => t.length > 2);
if (!tags.some(t => /^#opalina$/i.test(t))) tags.unshift('#Opalina');
tags = [...new Set(tags)].slice(0,5);
for (const tag of ['#OpalinaPearl','#TrangSuc']) if (tags.length<3 && !tags.includes(tag)) tags.push(tag);
const footer = (main ? '\n\n🛍 Xem mẫu: ' + main.link : '\n\n🛍 opalina.vn') + '\n☎ Hotline ' + cfg.hotline + ' · Zalo ' + cfg.zalo;
const price = main?.price ? '\n\nGiá ' + (main.range ? 'từ ' : '') + vnd(main.price) : '';
const suffix = price + footer + '\n' + tags.join(' ');
const format = (value,video) => copy(value,video).slice(0,2200-suffix.length) + suffix;
const caption = format(out.caption,j.media[0]?.kind==='video');
if (j.rewrite && (src==='mẫu' || !String(out.caption).trim())) return [{json:{_reject:true,chat_id:j.chat_id,reply:'Chưa viết lại được. Bản cũ vẫn giữ nguyên, anh thử lại sau nhé.'}}];
const videoText = j.split_video ? format(out.video_caption === out.caption ? '' : out.video_caption,true) : '';

return [{ json: {
  draft_id: j.draft_id, chat_id: j.chat_id, status: 'review', theme: j.theme || '', image_mode: autoPair && !/^pair/.test(j.image_mode) ? 'pair' : j.image_mode,
  product_ids: ids.join(','), product_json: JSON.stringify(prods.map(p => ({ id: p.id, name: p.name, price: p.price, link: p.link }))),
  caption, media_json: JSON.stringify(j.media), notes: j.notes, schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0,
  created_ms: Date.now(), updated_ms: Date.now(),
  _style:j.style, _videoText: videoText, _split: j.split_video, _revision:j.revision, _warn: warn, _src: src, _conf: Number(out.confidence || 0), _note: String(out.note || '').slice(0, 200),
  _occasion: j.occasion, _used: j.used_keys,
} }];
