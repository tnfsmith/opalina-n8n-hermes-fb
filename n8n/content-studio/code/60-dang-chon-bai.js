// Lịch và nút bấm dùng cùng kiểm tra. Không đoán cách đăng bản nháp trộn từ phiên bản cũ.
// Bài do lịch đăng lại hẹn (kể cả bản nháp của dịp mới) trễ quá 2 giờ (máy đã tắt qua giờ đăng) thì thôi, làn Xoay sẽ gỡ: ưu đãi hay dịp có thể đã hết. Bài anh tự hẹn vẫn đăng như cũ.
const manual = $('Bài: đọc (đăng)').isExecuted;
const b = manual ? $('TG: đọc nút').first().json : null;
const due = $input.all().map(i=>i.json).filter(r=>r.status==='scheduled' && r.schedule_ms>0 && r.schedule_ms<=Date.now() && !(laCuaLich(r) && r.schedule_ms<Date.now()-XV.tre)).sort((a,b)=>a.schedule_ms-b.schedule_ms);
const row = manual ? $input.first().json : due[0];
if (!row) return [];
const stop = reply => [{json:{_skip:true, chat_id:b?.chat_id || row.chat_id, reply}}];
if (!row.draft_id || (manual && row.chat_id!==b.chat_id)) return stop('Không tìm thấy bản nháp của chat này.');
if (row.fb_post_id || !(b?.act==='f' ? row.status==='failed' : ['review','scheduled'].includes(row.status)))
  return stop('Không đăng lại bài '+row.draft_id+' ('+({posted:'đã đăng',posting:'đang đăng',cancelled:'đã hủy',saved:'bản lưu trong kho',failed:'lần trước lỗi, dùng nút Thử đăng lại'}[row.status]||row.status)+'). Muốn đăng thêm lần nữa: /xem '+row.draft_id+' rồi bấm ♻️ Dùng lại.');
const lech = manual && dashLech(row); if (lech) return stop(lech);
let media;
try { media=JSON.parse(row.media_json); } catch {}
if (!Array.isArray(media) || media.some(m=>!m?.key || !['photo','video'].includes(m.kind)) ||
    (media.some(m=>m.kind==='video') && media.length!==1) || media.length>$('Cấu hình').first().json.maxPhotos)
  return stop('Bản nháp '+row.draft_id+' có tư liệu lỗi hoặc lẫn ảnh và video. Hủy và gửi lại để chọn định dạng.');
if (media.length && row.status==='review' && !hasBrief(row.notes)) return stop('Bài thiếu mô tả. Gửi /sua '+row.draft_id+' và 1–2 dòng thông tin sản phẩm.');
// Nút ✅ trên tin cũ của bài soạn theo luật giá cũ: bìa còn in số cũ, phải mở lại để dựng bìa mới rồi mới đăng.
const Mm = manual ? docMeta(row) : null;
if (Mm?.doi && !(Mm.doi==='web' && Mm.ud?.tu) && media.some(m=>m.kind==='photo')) return stop('Bài '+row.draft_id+(Mm.doi==='web' ? ' chưa có dải giảm giá của website trên bìa' : ' soạn theo cách tính giá cũ')+' nên chưa đăng. Gửi /xem '+row.draft_id+' để bot tính lại giá và dựng lại bìa, xem xong rồi bấm đăng.');
// Bài còn giữ con số theo luật giá cũ thì ghép lại chữ, rồi gắn hashtag sự kiện theo đúng giờ lên Page (the-su-kien.js → baiCoThe). "Đăng: khóa bài" lưu lại chữ này nên web và kho hiện đúng chữ trên Facebook.
return [{json:{...row,caption:baiCoThe(docMeta(row),row,$('Cấu hình').first().json,Date.now()),_skip:false}}];
