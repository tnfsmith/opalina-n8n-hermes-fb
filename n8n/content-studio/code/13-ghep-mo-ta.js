// Tin riêng phải gắn với đúng bộ, không tạo bản nháp chữ ngoài ý muốn.
const m=$('TG: đọc tin').first().json;
const all=$input.all().map(i=>i.json).filter(r=>r.chat_id===m.chat_id && r.msg_id);
const fail=reply=>[{json:{chat_id:m.chat_id,skip:true,reply}}];
const media=all.filter(r=>isFile(r) && (free(r)||r.used_by==='uploading'));
const groups=new Map();
for (const r of media) {
  const prev=groups.get(r.media_group);
  if (!prev || r.id<prev.id) groups.set(r.media_group,r);
}
if (!m.anchor && groups.size>1) return fail('Có nhiều bộ đang chờ. Trả lời đúng tin “Bộ #…” hoặc dùng /mota <số bộ> <mô tả>. Các bộ: '+[...groups.values()].map(r=>'#'+r.id).join(', '));
const key=m.anchor?media.find(r=>String(r.id)===m.anchor):[...groups.values()][0];
if (m.anchor && !key) return fail('Bộ này đã đóng hoặc không thuộc chat này. Dùng nút trên bản nháp để viết lại.');
if (!key) {
  if (m.kind!=='theme' && !hasBrief(m.text)) return fail(chiUuDai(m.text) ? 'Giá hoặc ưu đãi này cho mẫu nào? Trả lời thẳng vào tin bản nháp cần đổi, hoặc gửi ảnh mẫu trước. Tìm mẫu cũ: /kho' : 'Anh gửi tên mẫu và một đặc điểm, hoặc link sản phẩm trên opalina.vn.');
  return [{json:{...m,mixed:false,plain:m.kind==='theme',reply:m.reply}}];
}
const own=media.filter(r=>r.media_group===key.media_group);
const anchor=own.find(r=>r.used_by==='menu')?.id || key.id;
const bound={...m,anchor,media_group:'brief:'+anchor};
const valid=own.some(r=>hasBrief(r.text)) || all.some(r=>free(r) && r.media_group===bound.media_group && r.kind!=='theme' && hasBrief(r.text));
if (!valid && m.kind!=='theme' && !hasBrief(m.text)) return fail(briefQuestion(anchor));
const pending=own.some(r=>r.used_by==='uploading') || !own.some(r=>r.used_by==='menu');
const menu=menuFor([...own,bound],anchor);
if (valid) menu.needsBrief=false;
return [{json:{...bound,...menu,silent:pending,plain:valid || m.kind==='theme',reply:m.kind==='theme'?m.reply+(valid?'':'\n'+briefQuestion(anchor)):
  valid?'Đã bổ sung cho bộ #'+anchor+'. Dùng nút trên menu của bộ này.':menu.reply}}];
