// Dựng tin xem trước + chọn ảnh xem trước (bản sửa đúng chế độ, không có thì ảnh gốc).
return $input.all().map(({json:j})=>{
const meta = $('Ảnh: ghi vào bài').all().find(i=>i.json.draft_id===j.draft_id)?.json || {};
let media = []; try { media = JSON.parse(j.media_json || '[]'); } catch (e) {}
const cover = media.find(m => m.kind === 'photo');
const ck = j._cacheKey || (['event','pair'].includes(j.image_mode) ? j.image_mode+'_' + (j.theme || 'light') : j.image_mode);
const previewKey = cover ? ((['pair','light','event'].includes(j.image_mode)) && cover.edits && cover.edits[ck] || cover.key) : '';
const nP = media.filter(m => m.kind === 'photo').length, nV = media.filter(m => m.kind === 'video').length;
let prods = []; try { prods = JSON.parse(j.product_json || '[]'); } catch (e) {}
const MODE = { pair:'bìa ghép hai góc · '+(THEME_KIT[j.theme]?.name || 'điểm nhấn nhẹ'), light: 'ảnh bìa có điểm nhấn', event: 'ảnh bìa theo dịp ' + (THEME_KIT[j.theme]?.name || j.theme || ''), original: 'ảnh gốc', none: nV ? 'video' : 'không ảnh' };
const head = '📝 BẢN NHÁP ' + j.draft_id + '\n' +
  (prods.length ? '🏷 ' + prods.map(p => p.name).join(' + ') : '🏷 (chưa nhận ra mẫu)') + '\n' +
  (nV ? '🎬 BÀI VIDEO' : nP ? '🖼 BÀI ẢNH · '+nP+' ảnh · '+MODE[j.image_mode] : 'BÀI CHỮ') + (meta._split?' · duyệt riêng từng bài':'') + '\n' +
  (meta._style && meta._style!=='auto' ? 'Giọng: '+({editor:'Tạp chí',stylist:'Phối đồ',gift:'Quà tặng',sell:'Bán hàng',daily:'Đời thường',event:'Theo dịp'})[meta._style]+'\n':'') +
  ((meta._warn || []).length ? '⚠️ ' + meta._warn.join('\n⚠️ ') + '\n' : '') +
  '────────\n';
const text = (head + j.caption).slice(0, 4000);
return { json: { chat_id: j.chat_id, draft_id: j.draft_id, preview_key: previewKey, text,
  photo_caption: '👆 Ảnh bìa (' + (MODE[j.image_mode] || '') + ') · ' + j.draft_id } };
});
