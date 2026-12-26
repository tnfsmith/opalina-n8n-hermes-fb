const b=$('TG: đọc nút').first().json;
const row=$input.first().json||{};
const reply=(route,text)=>[{json:{chat_id:b.chat_id,draft_id:b.draft_id,route,reply:text}}];
if (b.act==='cd') { // chuyển một bài cũ sang dịp mới: bài nguồn ở trạng thái nào cũng được vì chỉ đọc, không sửa
  if (!row.draft_id || row.draft_id!==b.draft_id || row.chat_id!==b.chat_id || /^web_/.test(row.status)) return reply('stop','Không tìm thấy bài này. Gửi /kho để xem các bài đang có.');
  const lechCd=dashLech(row); if (lechCd) return reply('stop',lechCd); const dich=b.arg.split(':')[0];
  if (!Object.hasOwn(THEME_KIT,dich) || !THEME_KIT[dich].kieu || dich==='light') return reply('stop','Chưa có dịp này trong bộ trang trí.');
  return reply('rewrite','Đang đọc bài cũ để viết cho dịp mới.');
}
if (!row.draft_id || row.draft_id!==b.draft_id || row.chat_id!==b.chat_id || row.status!=='review' || row.fb_post_id)
  return reply('stop', row.draft_id && row.chat_id===b.chat_id ? (row.status==='scheduled' ? 'Bài '+row.draft_id+' đang hẹn giờ. Gửi /xem '+row.draft_id+' rồi bấm ✏️ Gỡ lịch để sửa.' : 'Bài '+row.draft_id+' đã đóng nên không sửa trực tiếp. Gửi /xem '+row.draft_id+' rồi bấm ♻️ Dùng lại để có bản nháp mới.') : 'Không tìm thấy bản nháp này. Gửi /kho để xem các bài đang có.');
const lech=dashLech(row); if (lech) return reply('stop',lech);
const hint=`Hoặc trả lời BẢN NHÁP ${row.draft_id} điều muốn đổi, ví dụ: viết vui hơn, viết cho người yêu, quà cho mẹ chồng. Gửi lại tên mẫu và chất liệu nếu muốn thay mô tả.`;
if (!hasBrief([row.notes,b.brief].filter(Boolean).join('\n'))) return reply('stop','Bản này thiếu mô tả sản phẩm. '+hint);
if (!b.arg) return reply('styles','Viết lại '+row.draft_id+' theo phong cách nào?\n'+hint);
if (b.arg==='dates') return reply('dates','Chọn dịp cho bài và bìa. Tự chọn dùng lịch 7 ngày tới; nếu không có dịp phù hợp sẽ viết bài thường.');
const [style,theme]=b.arg.split(':');
if (!Object.hasOwn(styles,style) || (theme && (style!=='event' || (theme!=='auto' && !Object.hasOwn(THEME_KIT,theme))))) return reply('stop','Lựa chọn không hợp lệ. Bấm Viết lại để chọn lại.');
return reply('rewrite','Đang đọc mô tả và tư liệu của bản nháp.');
