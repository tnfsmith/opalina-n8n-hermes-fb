// Kiểm bài AI viết (guardrails) rồi dựng dòng content_posts. AI lỗi/không trả JSON thì dùng bài mẫu từ dữ liệu sản phẩm.
// Giá, ưu đãi, kênh mua hàng do code ghép (uu-dai.js, bai.js), AI chỉ viết thân bài và một câu ưu đãi.
const cfg = $('Cấu hình').first().json;
const j = $('Soạn: chuẩn bị').first().json;
const res = $input.first().json || {};
let out = null, src = 'ai', warn = [];
try {
  const c = String(res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content || '');
  const m = c.match(/\{[\s\S]*\}/);
  if (m) out = JSON.parse(m[0]);
} catch (e) { out = null; }
if (!out || typeof out.caption!=='string' || !out.caption.trim()) { src = 'mẫu'; warn.push('AI không trả bài (' + (res.choices?.[0]?.finish_reason === 'length' ? 'bài bị cắt giữa chừng vì hết token' : '') + String(res.error && (res.error.message || res.error) || res.message || (res.choices ? '' : 'không rõ')).slice(0, 120) + '), dùng bài mẫu.'); out = { product_ids: j.sure_id ? [j.sure_id] : [], caption: '', hashtags: [], confidence: 0, note: '' }; }

if ($('Soạn: gắn ảnh').isExecuted && $('Soạn: gắn ảnh').first().json.seen < j.vision_keys.length) warn.push('Không đọc đủ ảnh. Kiểm tra mô tả và thông số.');
const autoPair=j.allowPair && j.media.length===2 && j.media.every(m=>m.kind==='photo') && j.media[0].key!==j.media[1].key &&
  $('Soạn: gắn ảnh').isExecuted && $('Soạn: gắn ảnh').first().json.seen===2 && out.pair_ok===true;
// Sản phẩm: chỉ nhận id có trong danh mục
const ids = (Array.isArray(out.product_ids) && Number(out.confidence)>=0.8 ? out.product_ids : []).map(Number).filter(id => j.catalog_by_id[id]).slice(0, 3);
if (!ids.length && j.sure_id && src === 'mẫu') ids.push(j.sure_id);
const prods = ids.map(id => j.catalog_by_id[id]);
const main = prods[0] || null;
if (!main) warn.push('Mẫu này chưa khớp sản phẩm nào trên opalina.vn nên link web dẫn về trang chủ. Bấm 🌐 để đăng mẫu lên web, bài sẽ tự gắn đúng link.');
if (main && !main.in_stock) warn.push('Mẫu ' + main.name + ' đang HẾT HÀNG trên web.');

// Ưu đãi: đọc bằng luật cố định, AI đọc lại để đối chiếu. Chỉ dùng số AI đọc khi luật không bắt được, và luôn báo để kiểm.
let ghiChu = j.notes, ud = docUuDai(ghiChu, main);
const km = out.km && typeof out.km === 'object' ? out.km : {}, kmGia = Math.round(Number(km.gia) || 0), kmPct = Number(km.phan_tram) || 0, coSo = /\d|mươi|triệu|trăm|chục|củ|chai/i.test(ghiChu), laGia = kmGia >= 20000 && kmGia <= 5e8, laPct = kmPct >= 1 && kmPct <= 90;
if (src === 'ai' && !ud.an && !ud.nhac.some(x => /nhiều giá/.test(x)) && coSo && !docDongGia(ghiChu)?.huy) {
  const thieuGia = laGia && (!ud.thu || ud.tuWeb), thieuPct = laPct && !ud.tiet_kiem && !ud.pct;
  if (thieuGia || thieuPct) {
    const them = docUuDai([dongUuDai({ ...ud, tuWeb: false, thu: 0, goc: 0, bot: 0 }), [thieuPct || ud.pct ? 'giảm ' + (thieuPct ? kmPct : ud.pct) + '%' : '', 'giá ' + tien(thieuGia ? kmGia : ud.thu)].filter(Boolean).join(' ')].filter(Boolean), main);
    if (them.thu) { const dong = dongUuDai({ ...them, ma: ud.ma || them.ma, tuWeb: false }); ghiChu += '\n' + dong; ud = docUuDai(ghiChu, main); warn.push('AI đọc giúp giá/ưu đãi thành “' + dong + '”. Sai thì gõ lại, ví dụ: 3tr 30%'); }
  } else if (laGia && ud.thu && !ud.tuWeb && ![ud.thu, ud.goc].includes(kmGia)) warn.push('AI hiểu giá là ' + tien(kmGia) + ', bot đang in ' + tien(ud.thu) + '. Xem lại dòng giá.');
}
warn.push(...ud.nhac);

const BAN = [/chữa (khỏi|bệnh|lành)/i, /trị (bệnh|dứt)/i, /cam kết (100|tuyệt đối)/i, /rẻ nhất/i, /số\s?1\b/i, /tốt nhất (thị trường|việt nam)/i, /đảm bảo (giàu|phát tài|may mắn)/i, /\b(stk|số tài khoản|tài khoản ngân hàng|vietcombank|techcombank|mbbank)\b/i, /(?<![\d.,])\d{1,2}\s*%/, ...(ud.tiet_kiem > 0 || ud.ma && ud.ma !== 'hot' ? [] : [/giảm giá|khuyến mãi|flash sale|đang sale/i])];
const money = /(?:giá\s*(?:từ\s*)?[:：]?\s*)?(?:\d{1,3}(?:[., ]\d{3}){1,3}(?:\s*(?:đồng|vnđ|vnd|đ|₫))?|\d+(?:[.,]\d+)?\s*(?:triệu|tr\d{0,3}|k|đồng|vnđ|vnd|đ|₫)(?![\p{L}\d])|\d{6,})/giu;
const sach = raw => String(raw || '').replace(/https?:\/\/\S+|#[\p{L}\d_]+|(?:\+?84|0)[ .-]?\d{2,3}[ .-]?\d{3}[ .-]?\d{3,4}/giu,'').replace(money,'');
function copy(raw,video) {
  let cap = sach(raw).split(/\r?\n/).filter(l=>{
      if (!BAN.some(r=>r.test(l))) return true;
      warn.push('Đã bỏ một câu AI viết sai luật: “' + l.trim().slice(0,80) + '”.'); return false;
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
if (j.rewrite && (src==='mẫu' || !String(out.caption).trim())) return [{json:{_reject:true,chat_id:j.chat_id,reply:'Chưa viết lại được. Bản cũ vẫn giữ nguyên, anh thử lại sau nhé.'}}];
let cau = ud.ma ? sach(out.uu_dai).replace(/\s+/g,' ').trim() : ''; if (cau.length > 160 || BAN.some(r=>r.test(cau))) cau = '';

const image_mode = autoPair && !/^pair/.test(j.image_mode) ? datKieu('pair', j.theme || 'light', j.draft_id, tach(j.image_mode).ma || j.kieu || 'auto') : j.image_mode;
const row = { draft_id: j.draft_id, chat_id: j.chat_id, status: 'review', theme: j.theme || '', image_mode,
  product_ids: ids.join(','), product_json: JSON.stringify(prods.map(p => ({ id: p.id, name: p.name, price: p.price, regular: p.regular || 0, range: !!p.range, link: p.link }))), notes: ghiChu };
const { nhac, ...udGon } = ud, cu = j.old_meta;
const meta = { v: 1, goc: cu?.goc || j.draft_id, than: copy(out.caption, j.media[0]?.kind==='video'), the: tags, ud: ud.ma || ud.thu || ud.an ? udGon : null, uk: khoaUuDai(ud), cau, giong: j.style || 'auto', ls: cu ? themBan(cu, j.old_row) : [], ...(cu?.tu ? { tu: cu.tu } : {}) };
let videoText = '', videoMeta = '';
if (j.split_video) { const m = { ...meta, than: copy(out.video_caption === out.caption ? '' : out.video_caption, true) }; videoText = dungBai(m, row, cfg); videoMeta = JSON.stringify(m); }

return [{ json: {
  ...row, caption: dungBai(meta, row, cfg), media_json: JSON.stringify(j.media), meta_json: JSON.stringify(meta), schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0,
  created_ms: Date.now(), updated_ms: Date.now(),
  _style:j.style, _videoText: videoText, _videoMeta: videoMeta, _split: j.split_video, _revision:j.revision, _warn: warn, _src: src, _conf: Number(out.confidence || 0), _note: String(out.note || '').slice(0, 200),
  _occasion: j.occasion, _used: j.used_keys,
} }];
