// Dựng tin xem trước + chọn ảnh xem trước (bản sửa đúng chế độ, không có thì ảnh gốc).
return $input.all().map(({json:j})=>{
const meta = $('Ảnh: ghi vào bài').all().find(i=>i.json.draft_id===j.draft_id)?.json || {};
let media = []; try { media = JSON.parse(j.media_json || '[]'); } catch (e) {}
const cover = media.find(m => m.kind === 'photo');
const plan = postPhotos(media, j.image_mode, j.theme, $('Cấu hình').first().json.maxPhotos);
const previewKey = plan.keys[0] || '';
const nP = media.filter(m => m.kind === 'photo').length, nV = media.filter(m => m.kind === 'video').length;
let prods = []; try { prods = JSON.parse(j.product_json || '[]'); } catch (e) {}
const MODE = { light: 'ảnh bìa có điểm nhấn', event: 'ảnh bìa theo dịp ' + (THEME_KIT[j.theme]?.name || j.theme || ''), original: 'ảnh gốc, bìa có logo', none: nV ? 'video' : 'không ảnh' };
if (isPair(j.image_mode)) MODE[j.image_mode] = 'bìa ghép kiểu ' + COVER_STYLE[j.image_mode] + ' · ' + (THEME_KIT[j.theme]?.name || 'không theo dịp');
const alerts = [...(meta._warn || [])];
if (cover && !plan.logo) alerts.push('ẢNH BÌA CHƯA CÓ LOGO. Bấm lại một nút ảnh để dựng lại trước khi đăng.');
if (plan.dropped) alerts.push('Album quá dài: bỏ ' + plan.dropped + ' ảnh cuối để nhường chỗ cho bìa mới.');
const head = '📝 BẢN NHÁP ' + j.draft_id + '\n' +
  (prods.length ? '🏷 ' + prods.map(p => p.name).join(' + ') : '🏷 (chưa nhận ra mẫu)') + '\n' +
  (nV ? '🎬 BÀI VIDEO' : nP ? '🖼 BÀI ẢNH · '+nP+' ảnh gốc · '+MODE[j.image_mode]+(plan.added?'\n📚 Sẽ đăng '+plan.keys.length+' ảnh: 1 bìa mới + '+(plan.keys.length-1)+' ảnh gốc':'') : 'BÀI CHỮ') + (meta._split?' · duyệt riêng từng bài':'') + '\n' +
  (meta._style && meta._style!=='auto' ? 'Giọng: '+({editor:'Tạp chí',stylist:'Phối đồ',gift:'Quà tặng',sell:'Bán hàng',daily:'Đời thường',event:'Theo dịp'})[meta._style]+'\n':'') +
  (alerts.length ? '⚠️ ' + alerts.join('\n⚠️ ') + '\n' : '') +
  '────────\n';
const text = (head + j.caption).slice(0, 4000);
return { json: { chat_id: j.chat_id, draft_id: j.draft_id, preview_key: previewKey, text, web_offer: !prods.length && nP > 0 && meta._revision == null && j.chat_id !== 'test',
  photo_caption: '👆 Ảnh bìa (' + (MODE[j.image_mode] || '') + ') · ' + j.draft_id } };
});
