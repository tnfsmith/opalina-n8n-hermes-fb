// Lịch và nút bấm dùng cùng kiểm tra. Không đoán cách đăng bản nháp trộn từ phiên bản cũ.
const manual = $('Bài: đọc (đăng)').isExecuted;
const b = manual ? $('TG: đọc nút').first().json : null;
const due = $input.all().map(i=>i.json).filter(r=>r.status==='scheduled' && r.schedule_ms>0 && r.schedule_ms<=Date.now()).sort((a,b)=>a.schedule_ms-b.schedule_ms);
const row = manual ? $input.first().json : due[0];
if (!row) return [];
const stop = reply => [{json:{_skip:true, chat_id:b?.chat_id || row.chat_id, reply}}];
if (!row.draft_id || (manual && row.chat_id!==b.chat_id)) return stop('Không tìm thấy bản nháp của chat này.');
if (row.fb_post_id || !(b?.act==='f' ? row.status==='failed' : ['review','scheduled'].includes(row.status)))
  return stop('Không đăng lại bài '+row.draft_id+' ('+({posted:'đã đăng',posting:'đang đăng',cancelled:'đã hủy',saved:'bản lưu trong kho',failed:'lần trước lỗi, dùng nút Thử đăng lại'}[row.status]||row.status)+'). Muốn đăng thêm lần nữa: /xem '+row.draft_id+' rồi bấm ♻️ Dùng lại.');
let media;
try { media=JSON.parse(row.media_json); } catch {}
if (!Array.isArray(media) || media.some(m=>!m?.key || !['photo','video'].includes(m.kind)) ||
    (media.some(m=>m.kind==='video') && media.length!==1) || media.length>$('Cấu hình').first().json.maxPhotos)
  return stop('Bản nháp '+row.draft_id+' có tư liệu lỗi hoặc lẫn ảnh và video. Hủy và gửi lại để chọn định dạng.');
if (media.length && row.status==='review' && !hasBrief(row.notes)) return stop('Bài thiếu mô tả. Gửi /sua '+row.draft_id+' và 1–2 dòng thông tin sản phẩm.');
return [{json:{...row,_skip:false}}];
