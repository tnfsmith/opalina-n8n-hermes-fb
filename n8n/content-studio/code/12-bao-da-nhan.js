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
// Ảnh/clip đã gửi trước đây: file được dùng lại (15-file-co-san.js), báo thêm một dòng để anh biết thiết kế cũ nằm ở bài nào.
const menu=menuFor(selectInbox(all,m.chat_id,String(key.id)),key.id), daSoan=x=>/^D\d/.test(x.used_by||''), cu=rows.map(r=>all.filter(x=>x.id<first.id && x.r2_key && x.r2_key===r.r2_key).sort((a,b)=>daSoan(b)-daSoan(a)||b.id-a.id)[0]).filter(Boolean), bai=cu.find(daSoan)?.used_by; // ưu tiên lần gửi đã soạn thành bài
if (cu.length) menu.reply+='\n\n🔁 '+(cu.length===rows.length?'Bộ này đã gửi trước đây':cu.length+' file trong bộ đã gửi trước đây')+', bot dùng lại file cũ, không lưu thêm.'+(bai?' Thiết kế cũ: /xem '+bai:'');
return [{json:{...result,bad:false,...menu}}];
