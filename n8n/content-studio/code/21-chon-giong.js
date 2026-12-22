const b=$('TG: đọc nút').first().json;
const row=$input.first().json||{};
const reply=(route,text)=>[{json:{chat_id:b.chat_id,draft_id:b.draft_id,route,reply:text}}];
if (!row.draft_id || row.draft_id!==b.draft_id || row.chat_id!==b.chat_id || row.status!=='review' || row.fb_post_id)
  return reply('stop','Chỉ viết lại bản nháp đang chờ duyệt.');
const hint=`Trả lời tin này bằng 1–2 dòng mô tả mới hoặc gửi: /sua ${row.draft_id} tên mẫu, điểm nổi bật, người nhận và dịp.`;
if (!hasBrief(b.brief || row.notes)) return reply('stop','Bản này thiếu mô tả sản phẩm. '+hint);
if (!b.arg) return reply('styles','Viết lại '+row.draft_id+' theo phong cách nào?\n'+hint);
if (b.arg==='dates') return reply('dates','Chọn dịp cho bài và bìa. Tự chọn dùng lịch 7 ngày tới; nếu không có dịp phù hợp sẽ viết bài thường.');
const [style,theme]=b.arg.split(':');
if (!Object.hasOwn(styles,style) || (theme && (style!=='event' || (theme!=='auto' && !Object.hasOwn(THEME_KIT,theme))))) return reply('stop','Lựa chọn không hợp lệ. Bấm Viết lại để chọn lại.');
return reply('rewrite','Đang đọc mô tả và tư liệu của bản nháp.');
