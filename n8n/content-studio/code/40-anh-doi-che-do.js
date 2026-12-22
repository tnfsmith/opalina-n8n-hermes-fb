// Nút 🖼/✨/🎨: đổi chế độ ảnh của bản nháp. OCC và THEME_KIT do build.mjs chèn vào đầu node.
const cfg = $('Cấu hình').first().json;
const b = $('TG: đọc nút').first().json;
const row = $input.first().json || {};
if (!row.draft_id || row.chat_id!==b.chat_id || row.status!=='review' || row.fb_post_id || row.image_mode==='none')
  return [{json:{_stop:true,chat_id:b.chat_id,reply:!row.draft_id || row.chat_id!==b.chat_id ? 'Không tìm thấy bản nháp này. Gửi /kho để xem các bài đang có.' : row.image_mode==='none' ? 'Bài này không có ảnh để đổi bìa.' : 'Bài '+row.draft_id+' '+(row.status==='scheduled'?'đang hẹn giờ. Gửi /xem '+row.draft_id+' rồi bấm ✏️ Gỡ lịch để sửa.':'đã đóng. Gửi /xem '+row.draft_id+' rồi bấm ♻️ Dùng lại để có bản nháp mới.')}}];
const now = Date.now(); const warn = [];
let mode = b.act==='g' ? (['tapchi','lehoi'].includes(b.arg) ? 'pair_'+b.arg : 'pair') : b.act === 'o' ? 'original' : b.act === 'l' ? 'light' : 'event';
let theme = row.theme || '';
if (isPair(mode)) {
  let photos=[]; try { photos=JSON.parse(row.media_json).filter(m=>m.kind==='photo'); } catch {}
  if (photos.length<2 || photos[0].key===photos[1].key) return [{json:{_stop:true,chat_id:b.chat_id,reply:'Bìa ghép cần hai ảnh gốc khác nhau.'}}];
  if (!theme) theme=OCC.find(o=>o.kind==='major' && o.ends_ms>now && o.starts_ms-now<=cfg.occasionLeadDays*86400e3 && THEME_KIT[o.theme])?.theme || 'light';
}
if (mode === 'event' && !(theme && theme !== 'light' && THEME_KIT[theme])) {
  const o = OCC.filter(o => o.kind !== 'manual' && o.ends_ms > now && o.starts_ms - cfg.occasionLeadDays * 86400e3 <= now)
    .sort((a, b) => (a.kind === 'major' ? 0 : 1) - (b.kind === 'major' ? 0 : 1) || a.starts_ms - b.starts_ms)[0];
  if (o && THEME_KIT[o.theme]) theme = o.theme;
  else { mode = 'light'; warn.push('Không có dịp lễ nào trong ' + cfg.occasionLeadDays + ' ngày tới. Dùng ảnh nhấn; muốn theo dịp khác thì gửi /dip <mã> rồi soạn lại.'); }
}
return [{ json: { ...row, _revision:row.updated_ms, image_mode: mode, theme, updated_ms: now, _warn: warn } }];
