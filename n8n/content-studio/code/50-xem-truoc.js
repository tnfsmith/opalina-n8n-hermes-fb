// Dựng tin xem trước đúng trạng thái đang lưu: ảnh bìa, nội dung, nhãn các nút. Mọi thao tác (soạn, đổi bìa, đổi giá, quay lại, dùng lại, mở lại) đều đi qua đây
// nên bản nháp nào cũng đủ menu. $input = dòng bài web cùng mẫu (có thể trống) để nút 🌐 luôn khớp trạng thái bài web.
const web = $input.first()?.json || {}, cfg = $('Cấu hình').first().json;
const nguon = $('Ảnh: ghi vào bài').isExecuted ? $('Ảnh: ghi vào bài').all().map(i => i.json) : $('Bài: sửa nhanh').isExecuted ? $('Bài: sửa nhanh').all().map(i => i.json) : [];
return $('Xem trước: bài').all().map(({json:j})=>{
if (j._mat) return { json: { kb: 'bao', chat_id: j.chat_id, reply: 'Bản nháp vừa được sửa hoặc đăng ở lượt khác nên lượt này không ghi đè. ' + (j.draft_id ? 'Gửi /xem ' + j.draft_id + ' để mở bản mới nhất.' : 'Gửi /kho để mở lại.') } };
const meta = nguon.find(i=>i.draft_id===j.draft_id) || {}, M = docMeta(j), chuBai = baiCoThe(M, j, cfg);
let media = []; try { media = JSON.parse(j.media_json || '[]'); } catch (e) {}
const cover = media.find(m => m.kind === 'photo');
const plan = postPhotos(media, j.image_mode, j.theme, cfg.maxPhotos, M.uk);
const previewKey = plan.keys[0] || '';
const nP = media.filter(m => m.kind === 'photo').length, nV = media.filter(m => m.kind === 'video').length;
const prods = rdJson(j.product_json, []);
const MODE = { light: 'ảnh bìa có điểm nhấn', event: 'ảnh bìa theo dịp ' + (THEME_KIT[j.theme]?.name || j.theme || ''), original: 'ảnh gốc, bìa có logo', none: nV ? 'video' : 'không ảnh' };
const bo = tach(j.image_mode).bo, kieu = tenKieu(j.image_mode, j.theme);
if (isPair(bo)) MODE[bo] = 'bìa ghép kiểu ' + tenBia(bo) + ' · ' + (THEME_KIT[j.theme]?.name || 'không theo dịp');
const alerts = (meta._warn || []).map(x => nP ? x : x.replace(/ Bấm 🌐.*$/, '')), dangSua = j.status === 'review', gio = j.schedule_ms ? gioChu(Number(j.schedule_ms)) : '';
if (cover && !plan.logo && dangSua) alerts.push('ẢNH BÌA CHƯA CÓ LOGO. Bấm lại một nút ảnh để dựng lại trước khi đăng.');
else if (plan.thieu && dangSua) alerts.push('Bìa chưa có dòng ưu đãi. Bấm lại nút bìa đang dùng để dựng lại.');
if (plan.dropped) alerts.push('Album quá dài: bỏ ' + plan.dropped + ' ảnh cuối để nhường chỗ cho bìa mới.');
const TT = { review: 'BẢN NHÁP', scheduled: 'ĐANG HẸN GIỜ', posted: 'ĐÃ ĐĂNG', saved: 'BẢN LƯU TRONG KHO', failed: 'ĐĂNG LỖI', cancelled: 'ĐÃ HỦY', posting: 'ĐANG ĐĂNG' };
const head = (dangSua ? '📝 BẢN NHÁP ' : j.status === 'scheduled' ? '🗓 ĐANG HẸN GIỜ ' + gio + ' · ' : '📌 ' + (TT[j.status] || j.status) + ' · ') + j.draft_id + '\n' +
  (prods.length ? '🏷 ' + prods.map(p => p.name).join(' + ') : '🏷 Mẫu chưa có trên web') + '\n' +
  (theBai(j) ? '🗂 ' + theBai(j) + '\n' : '') +
  (nV ? '🎬 BÀI VIDEO' : nP ? '🖼 BÀI ẢNH · '+nP+' ảnh gốc · '+MODE[bo]+(kieu?'\n🎀 '+kieu:'')+(plan.added?'\n📚 '+(['review','scheduled'].includes(j.status)?'Sẽ đăng ':'Bộ ')+plan.keys.length+' ảnh: 1 bìa mới + '+(plan.keys.length-1)+' ảnh gốc':'') : 'BÀI CHỮ') + (meta._split?' · duyệt riêng từng bài':'') + '\n' +
  (M.giong && M.giong!=='auto' ? 'Giọng: '+({editor:'Tạp chí',stylist:'Phối đồ',gift:'Quà tặng',yeu:'Tặng người yêu',me:'Tặng mẹ',dongnghiep:'Tặng đồng nghiệp',sell:'Bán hàng',daily:'Đời thường',event:'Theo dịp'})[M.giong]+'\n':'') +
  (j.permalink ? '🔗 ' + j.permalink + '\n' : '') +
  (alerts.length ? '⚠️ ' + alerts.join('\n⚠️ ') + '\n' : '') +
  (dangSua ? '✏️ Gõ thẳng để sửa bài này: 3tr 30% · viết vui hơn · 25/12 20:00\n' : '') +
  '────────\n';
// Nút website theo đúng tình trạng bài web của mẫu này (chung cho mọi kiểu, mọi lần đăng lại)
const goc = M.goc || j.draft_id, wid = goc + 'W', wm = rdJson(web.meta_json, {}), st = web.draft_id === wid ? web.status : '', doi = st && wm.fbn !== undefined && String(j.notes || '') !== wm.fbn;
const soan = 'w|' + j.draft_id + '|' + goc, mo = 'wv|' + wid;
const [web_label, web_cb] = st === 'web_posted' ? ['✅ Đã có trên web', soan] : st === 'web_posting' ? ['⏳ Đang đăng web', soan] : st === 'web_need' ? ['🌐 Web: còn thiếu tin', soan]
  : st && st !== 'web_cancelled' && doi ? ['🌐 Cập nhật bài web', soan] : st === 'web_review' ? ['🌐 Xem bài website', mo] : st === 'web_draft' ? ['🌐 Bài web (đang nháp)', mo] : st === 'web_failed' ? ['🌐 Bài web đang lỗi', mo]
  : prods.length ? ['✅ Đã có trên web', soan] : ['🌐 Soạn bài website', soan];
const ba = j.status === 'failed' ? ['🔁 Thử đăng lại', 'f'] : ['saved', 'posted'].includes(j.status) && !M.an ? ['🗑 Bỏ khỏi kho', 'kx'] : ['💾 Lưu vào kho', 'kl'];
return { json: { chat_id: j.chat_id, draft_id: j.draft_id, goc, nhac: alerts, preview_key: previewKey, text: (head + chuBai).slice(0, 4000),
  kb: dangSua ? (nP ? 'anh' : 'chu') : j.status === 'scheduled' ? 'hen' : j.status === 'posted' && /^\d{6,25}(_\d{6,25})?$/.test(j.fb_post_id || '') ? 'dang' : 'kho', lk_cb: 'lk|' + (j.fb_post_id || ''), web_label, web_cb, prev_label: '↩️ Bản trước' + (M.ls.length ? ' (' + M.ls.length + ')' : ''), km_label: M.uk ? '💸 Đổi ưu đãi' : '💸 Giá, ưu đãi', kho_cb: 'k|' + goc + '|luu:0',
  ba_label: ba[0], ba_cb: ba[1] + '|' + j.draft_id,
  dai_label: '🏷 Dải giảm giá: ' + (M.uk ? tenDai(j.image_mode, j.theme, M.ud) : 'chọn mẫu'),
  tt_label: '🎀 Trang trí: ' + (kieu || 'chọn kiểu'),
  photo_caption: '👆 Ảnh bìa (' + (MODE[bo] || '') + (kieu ? ' · ' + kieu : '') + ') · ' + j.draft_id } };
});
