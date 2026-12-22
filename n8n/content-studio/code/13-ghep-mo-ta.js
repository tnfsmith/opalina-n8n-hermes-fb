// Chữ gõ thẳng vào chat (không bấm trả lời tin nào). Hai khả năng: mô tả cho bộ ảnh đang chờ, hoặc sửa bản nháp đang mở.
// "Bản đang mở" = bài anh vừa bấm nút hoặc vừa được bot hiện ra gần nhất, ghi ở dòng focus của content_inbox (14-nho-ban-dang-mo.js).
const m=$('TG: đọc tin').first().json, now=Date.now(), GIO=3600e3;
const all=$('Ghi chú: đọc bộ').all().map(i=>i.json).filter(r=>r.chat_id===m.chat_id && r.msg_id);
const bai=$input.all().map(i=>i.json).filter(r=>r.draft_id && r.chat_id===m.chat_id);
const fail=reply=>[{json:{chat_id:m.chat_id,skip:true,reply}}];
const an=anTrenTele(all), media=all.filter(r=>isFile(r) && !an(r) && (free(r)||r.used_by==='uploading'));
const groups=new Map();
for (const r of media) {
  const prev=groups.get(r.media_group);
  if (!prev || r.id<prev.id) groups.set(r.media_group,r);
}
// ===== Sửa bản đang mở =====
const F=all.find(r=>r.kind==='focus'), choMoi=Math.max(0,...media.map(r=>Number(r.created_ms)||0));
const moNhat=bai.filter(r=>r.status==='review' && !r.fb_post_id && !/^web_/.test(r.status)).sort((a,b)=>b.updated_ms-a.updated_ms)[0];
// Chưa có dòng focus (bài soạn trước khi có tính năng này): lấy bản nháp mới sửa nhất trong 24 giờ.
const mo=F ? {id:String(F.text||''),t:Number(F.created_ms)||0,viec:String(F.media_group||'')} : moNhat && now-moNhat.updated_ms<24*GIO ? {id:moNhat.draft_id,t:moNhat.updated_ms,viec:''} : null;
if (mo?.id && !m.anchor && ['text','link'].includes(m.kind) && !(choMoi>mo.t)) {
  const text=String(m.text||'').trim(), web=/W$/i.test(mo.id), gan=now-mo.t<3*GIO, row=bai.find(r=>r.draft_id===mo.id), moTa=hasBrief(text);
  const pct=mo.viec.match(/^km:p(\d{1,2})$/)?.[1], brief=themPct(text,pct), gia=docDongGia(brief);
  let [act,arg]=nutSua(mo.id,brief,now);
  const doi=/(?<![\p{L}])(?:viết|đổi|sửa|thêm|bớt|bỏ|xóa|xoá|gọn|ngắn|dài|vui|buồn|giọng|câu|chữ|nhắc|nhấn|nói|bìa|ảnh|trang trí|rực rỡ|lung linh|sang trọng|tinh tế|nhẹ nhàng|dịp|quà|tặng|hashtag|emoji|icon|lại|hơn|phong cách|nội dung|tiêu đề|mở bài|kết bài|lễ hội|tạp chí)(?![\p{L}])/iu.test(text);
  // Bài website: bot vừa hỏi thông tin thì nhận mọi câu; vừa cho xem thì chỉ nhận câu có giá, thông số hoặc nói rõ muốn sửa.
  if (web) act=gan && !docNgayGio(text,now) && (mo.viec==='web' || gia || moTa || doi || /thiên nhiên|nhân tạo|nuôi cấy|\d\s*(?:li|ly|mm)(?![\p{L}])|(?<![\p{L}])(?:bạc|xi|màu|đá|viên)(?![\p{L}])/iu.test(text)) ? 'w' : '';
  else if (act==='r') {
    // Vừa mở menu 💸 mà câu trả lời có kèm tên mẫu: chỉ lấy phần giá, không thay mô tả của bài.
    if (/^km/.test(mo.viec) && gan && moTa && gia && (gia.thu || gia.pct)) act='km';
    // Mô tả sản phẩm là cho mẫu mới, trừ khi vừa bấm Viết lại. Câu khác phải nói rõ muốn đổi gì.
    else if (!gan || (moTa ? !/^r/.test(mo.viec) : !(/^r/.test(mo.viec) || gia || doi))) act='';
  }
  if (act) {
    if (!web && !row) return fail('Không tìm thấy bài '+mo.id+' anh vừa mở. Gửi /kho để chọn lại.');
    return [{json:{...m,act:'revise',nut:act,draft_id:mo.id,arg,brief}}];
  }
  if (!moTa && !groups.size) return fail(web ? 'Đang mở BÀI WEB '+mo.id+'. Gõ thẳng thông tin cần sửa, ví dụ: giá 1.250.000. Muốn sửa bài Facebook thì bấm ⬅️ Về bài Facebook.' : 'Bài đang mở là BẢN NHÁP '+mo.id+'. Gõ thẳng điều muốn đổi, ví dụ: 3tr 30% · viết vui hơn · trang trí hoa mai · 25/12 20:00\nMuốn làm mẫu khác thì gửi ảnh kèm vài dòng mô tả, hoặc /kho để chọn mẫu cũ.');
}
// ===== Mô tả cho bộ ảnh: gắn với đúng bộ, không tạo bản nháp chữ ngoài ý muốn =====
if (!m.anchor && groups.size>1) return fail('Có nhiều bộ đang chờ. Trả lời đúng tin “Bộ #…” hoặc dùng /mota <số bộ> <mô tả>. Các bộ: '+[...groups.values()].map(r=>'#'+r.id).join(', '));
const key=m.anchor?media.find(r=>String(r.id)===m.anchor):[...groups.values()][0];
if (m.anchor && !key) return fail('Bộ này đã đóng hoặc không thuộc chat này. Dùng nút trên bản nháp để viết lại.');
if (!key) {
  if (m.kind!=='theme' && !hasBrief(m.text)) return fail(chiUuDai(m.text) ? 'Chưa có bài nào đang mở để đổi giá. Gửi /kho, bấm 👁 Xem bài hoặc ♻️ Dùng lại ở mẫu cần đổi, rồi gõ lại dòng giá.' : 'Anh gửi tên mẫu và một đặc điểm, hoặc link sản phẩm trên opalina.vn.');
  return [{json:{...m,mixed:false,plain:m.kind==='theme',reply:m.reply+(m.kind!=='theme' && mo?.id && !/W$/i.test(mo.id) ? '\nNếu là sửa mô tả của BẢN NHÁP '+mo.id+' thì bấm trả lời tin bản nháp đó.' : '')}}];
}
const own=media.filter(r=>r.media_group===key.media_group);
const anchor=own.find(r=>r.used_by==='menu')?.id || key.id;
const bound={...m,anchor,media_group:'brief:'+anchor};
const valid=own.some(r=>hasBrief(r.text)) || all.some(r=>free(r) && (r.media_group===bound.media_group || laWeb(r) && r.media_group===key.media_group) && r.kind!=='theme' && hasBrief(r.text));
if (!valid && m.kind!=='theme' && !hasBrief(m.text)) return fail(briefQuestion(anchor));
const pending=own.some(r=>r.used_by==='uploading') || !own.some(r=>r.used_by==='menu');
const menu=menuFor([...own,bound],anchor);
if (valid) menu.needsBrief=false;
return [{json:{...bound,...menu,silent:pending,plain:valid || m.kind==='theme',reply:m.kind==='theme'?m.reply+(valid?'':'\n'+briefQuestion(anchor)):
  valid?'Đã bổ sung cho bộ #'+anchor+'. Dùng nút trên menu của bộ này.':menu.reply}}];
