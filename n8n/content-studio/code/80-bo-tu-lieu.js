// /bo bỏ tư liệu chưa dùng, /bo 49 hoặc nút 🗑 chỉ bỏ bộ đã chọn. Còn bộ ảnh nào mà gõ /bo trống thì hỏi bằng menu (81): lệnh nằm trong menu /, chạm nhầm một cái không được mất ảnh.
const b = $('TG: đọc nút').isExecuted ? $('TG: đọc nút').first().json : $('TG: đọc tin').first().json;
const all = $input.all().map(i=>i.json).filter(r=>r.chat_id===b.chat_id && r.msg_id);
const an = anTrenTele(all); // /bo không bỏ bộ đang tải trên web mà chưa gửi sang Telegram
const ds = dsBo(all, Date.now()), so = b.draft_id && b.draft_id !== 'het' ? String(b.draft_id) : b.so || '';
let rows;
if (so) {
  const bo = timBo(ds, so); rows = selectInbox(all, b.chat_id, so);
  if (!rows.length && bo) rows = all.filter(r => bo.rows.includes(r) || !isFile(r) && free(r) && bo.ids.includes(String(r.media_group || '').replace('brief:', ''))); // bộ thiếu tệp
} else rows = b.draft_id !== 'het' && ds.length ? [] : all.filter(r=>!an(r)).filter(r=>r.kind!=='focus' && (!r.used_by || ['menu','upload_error','error_menu','chon'].includes(r.used_by) || ds.some(x=>x.tt==='loi' && x.rows.includes(r))));
return rows.map(r=>({json:{msg_id:r.msg_id,used_by:'dropped',state:r.used_by}}));
