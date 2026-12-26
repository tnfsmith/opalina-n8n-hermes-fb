// Kiểm bài AI viết (guardrails) rồi dựng dòng content_posts. AI lỗi/không trả JSON thì dùng bài mẫu từ dữ liệu sản phẩm.
// Giá, ưu đãi, kênh mua hàng do code ghép (uu-dai.js, bai.js), AI chỉ viết thân bài và một câu ưu đãi.
const cfg = $('Cấu hình').first().json;
const j = $('Soạn: chuẩn bị').first().json;
// Lượt sửa giọng (34-soat-giong.js) trả bài đủ thì dùng, không thì quay về bài AI viết lúc đầu.
const soat = $('Soát giọng').isExecuted ? $('Soát giọng').first().json : null, nhan = $input.first().json || {};
const docBai = r => { try { return JSON.parse(String(r?.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) { return null; } };
const duBai = o => !!o && typeof o.caption === 'string' && !!o.caption.trim() && (!j.split_video || typeof o.video_caption === 'string' && !!o.video_caption.trim());
const dung = soat?.sua && nhan.choices?.[0]?.finish_reason !== 'length' && duBai(docBai(nhan)), res = !soat ? nhan : dung ? nhan : soat.goc;
// Giá và sản phẩm luôn lấy từ lượt đọc tư liệu đầu tiên; lượt sửa chỉ được đổi lời văn.
let out = docBai(res), src = 'ai', warn = []; const dau = dung ? docBai(soat.goc) : null; if (dau) out = { ...dau, ...Object.fromEntries(['caption', 'video_caption', 'uu_dai'].filter(k => typeof out[k] === 'string').map(k => [k, out[k]])) };
if (!out || typeof out.caption!=='string' || !out.caption.trim()) { src = 'mẫu'; warn.push('AI không trả bài (' + (res.choices?.[0]?.finish_reason === 'length' ? 'bài bị cắt giữa chừng vì hết token' : '') + String(res.error && (res.error.message || res.error) || res.message || (res.choices ? '' : 'không rõ')).slice(0, 120) + '), dùng bài mẫu.'); out = { product_ids: j.sure_id ? [j.sure_id] : [], caption: '', hashtags: [], confidence: 0, note: '' }; }

if ($('Soạn: gắn ảnh').isExecuted && $('Soạn: gắn ảnh').first().json.seen < j.vision_keys.length) warn.push('Không đọc đủ ảnh. Kiểm tra mô tả và thông số.');
const autoPair=j.allowPair && j.media.length===2 && j.media.every(m=>m.kind==='photo') && j.media[0].key!==j.media[1].key &&
  $('Soạn: gắn ảnh').isExecuted && $('Soạn: gắn ảnh').first().json.seen===2 && out.pair_ok===true;
// Sản phẩm: chỉ nhận id có trong danh mục
const idAi = (Array.isArray(out.product_ids) && Number(out.confidence)>=0.8 ? out.product_ids : []).map(Number).filter(id => j.catalog_by_id[id]).slice(0, 3);
// AI bỏ trống hoặc nhận sang mẫu khác thì theo mẫu đã rõ từ link hay bài cũ, không để mất tên, link, giá và mức giảm trên web.
const chac = j.chac_ids || [], ids = chac.length && !chac.some(id => idAi.includes(id)) ? [...chac] : idAi;
if (!ids.length && j.sure_id && src === 'mẫu') ids.push(j.sure_id);
const prods = ids.map(id => j.catalog_by_id[id]);
const main = prods[0] || null;
if (!main) warn.push('Mẫu này chưa khớp sản phẩm nào trên opalina.vn nên link web dẫn về trang chủ. Bấm 🌐 để đăng mẫu lên web, bài sẽ tự gắn đúng link.');
if (main && !main.in_stock) warn.push('Mẫu ' + main.name + ' đang HẾT HÀNG trên web.');

// Ưu đãi: đọc bằng luật cố định, AI đọc lại để đối chiếu. Chỉ dùng số AI đọc khi luật không bắt được, và luôn báo để kiểm.
let ghiChu = j.notes, ud = docUuDai(ghiChu, main);
const km = out.km && typeof out.km === 'object' ? out.km : {}, kmGia = Math.round(Number(km.gia) || 0), kmPct = Number(km.phan_tram) || 0, coSo = /\d|mươi|triệu|trăm|chục|củ|chai/i.test(ghiChu), laGia = kmGia >= 20000 && kmGia <= 5e8, laPct = kmPct >= 1 && kmPct <= 90;
if (src === 'ai' && !ud.an && !ud.nhac.some(x => /nhiều giá/.test(x)) && coSo && !docDongGia(ghiChu)?.huy) {
  const thieuGia = laGia && (!ud.thu || ud.tuWeb) && ![main?.price, main?.regular].includes(kmGia), // AI chép lại đúng giá trên web thì không phải giá chủ shop gõ
     thieuPct = laPct && !ud.tiet_kiem && !ud.pct;
  if (thieuGia || thieuPct) {
    // "mặt dây + dây bạc 2tr150": AI cũng chỉ thấy đúng con số đó thì đó là giá cả bộ, không cộng hai lần.
    const caBo = thieuGia && ud.kem && [ud.kem.thu, ud.kem.goc].includes(kmGia);
    const them = docUuDai(caBo ? ['combo ' + tien(ud.kem.thu) + (ud.kem.pct ? ' giảm ' + chuPct(ud.kem.pct) : '')] : ud.mon ? [dongUuDai(ud), 'giảm ' + kmPct + '%'] : [dongUuDai({ ...ud, tuWeb: false, thu: 0, goc: 0, bot: 0 }), [thieuPct || ud.pct ? 'giảm ' + (thieuPct ? kmPct : ud.pct) + '%' : '', 'giá ' + tien(thieuGia ? kmGia : ud.thu)].filter(Boolean).join(' ')].filter(Boolean), main);
    if (them.thu) { const dong = dongUuDai({ ...them, ma: !ud.maWeb && ud.ma || them.ma, maWeb: false, tuWeb: false }); ghiChu += '\n' + dong; ud = docUuDai(ghiChu, main); warn.push('AI đọc giúp giá/ưu đãi thành “' + dong + '”. Sai thì gõ lại, ví dụ: 3tr 30%'); }
  } else if (laGia && ud.thu && !ud.tuWeb && ![ud, ...(ud.mon || [])].some(x => [x.thu, x.goc].includes(kmGia))) warn.push('AI hiểu giá là ' + tien(kmGia) + ', bot đang in ' + (comboChu(ud) && comboChu(ud) + ' ') + tien(ud.thu) + '. Xem lại dòng giá.');
}
warn.push(...ud.nhac);

const BAN = chuCam(ud);
const money = chuTien();
const sach = raw => String(raw || '').replace(/([^\s\d])[ \t]+[—–][ \t]+(?=\S)/g, '$1, ').replace(/«\s*/g, '“').replace(/\s*»/g, '”').replace(/https?:\/\/\S+|#[\p{L}\d_]+|(?:\+?84|0)[ .-]?\d{2,3}[ .-]?\d{3}[ .-]?\d{3,4}/giu,'').replace(money,'');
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
  const con = soatGiong(cap, j.style); if (con.length && src === 'ai') warn.push('Đọc lại trước khi đăng, bài còn ' + con.slice(0, 2).join('; ') + '. Bấm ♻️ để viết bản khác.');
  const count = (cap.match(/\p{Extended_Pictographic}/gu)||[]).length;
  if (!count) cap = (video?'🎬 ':/xà cừ đen/i.test(cap)?'🖤 ':/ngọc trai|ngọc biển/i.test(cap)?'🐚 ':'✨ ') + cap;
  if (count < 2 && !cap.includes('💌')) cap = cap.replace(/(^|\n)([^\n]+)$/, '$1💌 $2');
  return cap;
}
const unaccent = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
let tags = (Array.isArray(out.hashtags) ? out.hashtags : []).map(t => '#' + unaccent(t).replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, '')).filter(t => t.length > 2);
if (!tags.some(t => /^#opalina$/i.test(t))) tags.unshift('#Opalina');
if (j.cd) tags = tags.filter(t => !theDipCu(t, j.cd.cu, j.cd.moi));
tags = [...new Set(tags)].slice(0,5);
for (const tag of ['#OpalinaPearl','#TrangSuc']) if (tags.length<3 && !tags.includes(tag)) tags.push(tag);
// Bài chuyển dịp: bỏ câu còn nhắc dịp cũ; bỏ xong mà bài cụt thì không lưu, để lượt sau viết lại.
const loiCd = !j.cd ? '' : src === 'mẫu' ? warn[0] : (() => { const r = boCauDipCu(out.caption, j.cd.cu, j.cd.moi, j.cd.duoc); if (!r) return 'Bài viết ra vẫn còn nhắc ' + (j.cd.tenCu || 'dịp cũ') + ' (' + conDipCu(out.caption, j.cd.cu, j.cd.moi, j.cd.duoc).slice(0, 3).join(', ') + ').'; out.caption = r.chu; if (r.bo.length) warn.push('Đã bỏ câu còn nhắc dịp cũ: “' + r.bo[0].slice(0, 80) + '”.'); return ''; })();
if (j.rewrite && (src==='mẫu' || !String(out.caption).trim() || loiCd)) return [{json:{_reject:true,chat_id:j.chat_id,reply:j.cd ? 'Chưa viết được bài cho dịp ' + j.cd.tenMoi + '. ' + loiCd.replace(', dùng bài mẫu.', '.') + ' Bài cũ không đổi gì.' : 'Chưa viết lại được. Bản cũ vẫn giữ nguyên, anh thử lại sau nhé.'}}];
if (j.cd) warn.push('Bản nháp mới, viết lại từ ' + j.cd.tu + ' cho dịp ' + j.cd.tenMoi + '. Bài cũ vẫn giữ nguyên.', ...j.cd.nhac);
let cau = ud.ma ? sach(out.uu_dai).replace(/\s+/g,' ').trim() : ''; if (cau.length > 160 || j.cd && conDipCu(cau, j.cd.cu, j.cd.moi, j.cd.duoc).length || Object.hasOwn(NGUOI_NHAN, j.style) && lanGiongTang(cau) || BAN.some(r=>r.test(cau))) cau = '';

const image_mode = autoPair && !/^pair/.test(j.image_mode) ? datKieu(ganDai(BO_GHEP.includes(j.bo_goi) ? j.bo_goi : 'pair', daiTay(j.image_mode, j.theme)), j.theme || 'light', j.draft_id, tach(j.image_mode).ma || j.kieu || 'auto') : j.image_mode;
const row = { draft_id: j.draft_id, chat_id: j.chat_id, status: 'review', theme: j.theme || '', image_mode,
  product_ids: ids.join(','), product_json: JSON.stringify(prods.map(p => ({ id: p.id, name: p.name, price: p.price, regular: p.regular || 0, range: !!p.range, ...(p.ghi ? { ghi: p.ghi } : {}), link: p.link }))), notes: ghiChu };
const { nhac, ...udGon } = ud, cu = j.old_meta;
const meta = { v: 1, goc: cu?.goc || j.goc || j.cd?.tu || j.draft_id, than: copy(out.caption, j.media[0]?.kind==='video'), the: tags, ud: ud.ma || ud.thu || ud.an ? udGon : null, uk: khoaUuDai(ud), cau, giong: j.style || 'auto', ...(j.canh ? { canh: j.canh } : {}), ls: cu && !j.cd ? themBan(cu, j.old_row) : [], ...(j.cd ? { tu: j.cd.tu, ...(j.cd.lich ? { cd: j.cd.lich } : {}) } : { ...(cu?.tu ? { tu: cu.tu } : {}), ...(cu?.cd ? { cd: cu.cd } : {}) }), ...(cu?.bo || j.bo ? { bo: cu?.bo || j.bo } : {}) };
let videoText = '', videoMeta = '';
if (j.split_video) { const m = { ...meta, than: copy(out.video_caption === out.caption ? '' : out.video_caption, true) }; videoText = dungBai(m, row, cfg); videoMeta = JSON.stringify(m); }

return [{ json: {
  ...row, caption: dungBai(meta, row, cfg), media_json: JSON.stringify(j.media), meta_json: JSON.stringify(meta), schedule_ms: 0, fb_post_id: '', permalink: '', error: '', attempts: 0,
  created_ms: Date.now(), updated_ms: Date.now(),
  _style:j.style, _videoText: videoText, _videoMeta: videoMeta, _split: j.split_video, _revision:j.revision, _warn: warn, _src: src, _conf: Number(out.confidence || 0), _note: String(out.note || '').slice(0, 200),
  _occasion: j.occasion, _used: j.used_keys,
} }];
