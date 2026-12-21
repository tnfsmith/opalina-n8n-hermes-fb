// Đã giữ chỗ trước khi tải. Chỉ lượt hoàn tất cuối xin quyền gửi menu trên dòng đầu.
const m = $('TG: đọc tin').first().json;
const rows = $input.all().map(i => i.json).filter(r => r.chat_id === m.chat_id &&
  ['photo','video'].includes(r.kind) && (m.media_group ? r.media_group === m.media_group : !r.media_group && (!r.used_by || ['uploading','upload_error','menu'].includes(r.used_by))));
if (!rows.length || rows.some(r => r.used_by === 'uploading')) return [];
const first = rows.reduce((a,b) => a.id < b.id ? a : b);
if (first.used_by && first.used_by !== 'upload_error' && (m.media_group || first.used_by!=='menu')) return [];
const last = rows.reduce((a,b) => a.created_ms > b.created_ms || a.created_ms === b.created_ms && a.id > b.id ? a : b);
if (m.msg_id !== last.msg_id) return [];
const photos = rows.filter(r => r.kind === 'photo').length, videos = rows.length - photos;
const mixed = photos > 0 && videos > 0;
const bad = rows.some(r => r.used_by === 'upload_error');
return [{json:{chat_id:m.chat_id, anchor:m.media_group?first.id:last.id, mixed, bad, state:m.media_group?first.used_by:last.used_by,
  reply:bad ? 'Tải tư liệu chưa đủ. Dùng /bo rồi gửi lại cả bộ (mỗi file ≤ 20 MB).' :
    'Đã nhận ' + [photos && photos+' ảnh', videos && videos+' video'].filter(Boolean).join(' và ') + '. ' +
    (mixed ? 'Anh muốn soạn thế nào? Tách hai bài sẽ tạo hai bản nháp để duyệt riêng.' : 'Gửi thêm mô tả hoặc bấm Soạn bài.') }}];