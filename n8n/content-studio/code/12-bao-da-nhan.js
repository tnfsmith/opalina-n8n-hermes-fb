// Đã giữ chỗ trước khi tải. Chỉ lượt hoàn tất cuối xin quyền gửi menu trên dòng đầu.
const m = $('TG: đọc tin').first().json;
const all = $input.all().map(i=>i.json);
const rows = all.filter(r => r.chat_id === m.chat_id &&
  ['photo','video'].includes(r.kind) && (m.media_group ? r.media_group === m.media_group : !r.media_group && (!r.used_by || ['uploading','upload_error','menu'].includes(r.used_by))));
if (!rows.length || rows.some(r => r.used_by === 'uploading')) return [];
const first = rows.reduce((a,b) => a.id < b.id ? a : b);
if (first.used_by && first.used_by !== 'upload_error' && (m.media_group || first.used_by!=='menu')) return [];
const last = rows.reduce((a,b) => a.created_ms > b.created_ms || a.created_ms === b.created_ms && a.id > b.id ? a : b);
if (m.msg_id !== last.msg_id) return [];
const key=m.media_group?first:last;
const result={chat_id:m.chat_id,anchor:key.id,state:key.used_by};
if (rows.some(r=>r.used_by==='upload_error')) return [{json:{...result,bad:true,reply:'Tải tư liệu chưa đủ. Dùng /bo rồi gửi lại cả bộ (mỗi file ≤ 20 MB).'}}];
return [{json:{...result,bad:false,...menuFor(selectInbox(all,m.chat_id,String(key.id)),key.id)}}];
