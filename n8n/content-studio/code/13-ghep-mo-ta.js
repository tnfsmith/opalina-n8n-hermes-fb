// Chữ gõ vào chat thuộc mẫu nào? Thứ tự: số bộ gõ trong câu → tin hoặc ảnh được bấm trả lời → bài nháp đang mở → bộ vừa chọn → bộ duy nhất đang chờ → menu để bấm chọn.
// Không bao giờ bắt gõ lại: chưa rõ mẫu thì dòng chữ được giữ (used_by "chon"), bấm một nút là vào đúng chỗ (17-chon-mau.js).
// "Bản đang mở" = bài anh vừa bấm nút hoặc vừa được bot hiện ra gần nhất, ghi ở dòng focus của content_inbox (14-nho-ban-dang-mo.js); dòng đó cũng nhớ bộ ảnh vừa chọn.
const m=$('TG: đọc tin').first().json, now=Date.now(), GIO=3600e3;
const all=$('Ghi chú: đọc bộ').all().map(i=>i.json).filter(r=>r.chat_id===m.chat_id && r.msg_id);
const bai=$input.all().map(i=>i.json).filter(r=>r.draft_id && r.chat_id===m.chat_id);
const ds=dsBo(all,now), cho=ds.filter(b=>b.tt!=='loi'), loi=ds.filter(b=>b.tt==='loi'), chu=m.kind==='text' || m.kind==='link';
const tra=o=>[{json:{chat_id:m.chat_id,skip:true,...o}}], fail=reply=>tra({reply}), tin=m.msg_id.split(':').pop();
// Menu các mẫu đang chờ; dòng có nội dung thì giữ lại để bấm là ghép.
const hoi=(dau='',text=m.text)=>{
  const giu=m.kind==='theme' || chu && coNghia(text), o=menuCho({ds,bai,dau,tuLieu:all.some(r=>r.kind==='tulieu' && r.used_by!=='dropped'),chi:m.kind==='theme'?'bo':m.chi||'',tin:giu?tin:'',chu:chu?text:''});
  if (!o) return fail([dau,'Chưa có mẫu nào đang chờ. Gửi ảnh hoặc clip kèm vài dòng mô tả để bắt đầu, hoặc /kho để chọn mẫu cũ.'].filter(Boolean).join('\n'));
  return giu ? [{json:{...m,text,anchor:'',media_group:'',giu:'chon',plain:true,...o}}] : tra(o);
};
if (m.kind==='menu') return hoi();

// Vừa bấm "Sửa lời trên Page": câu gõ tiếp theo là lời mới của bài đó, kể cả khi trong câu có số, giá hay ngày. Gửi ảnh mới sau đó thì thôi.
const F0=all.find(r=>r.kind==='focus'); if (chu && F0?.media_group==='lp' && now-F0.created_ms<GIO && !m.ref && !m.tra && !ds.some(x=>x.luc>Number(F0.created_ms))) return [{json:{...m,act:'revise',nut:'lp',draft_id:String(F0.text),arg:'',brief:m.text}}];

// ===== Tin này nói rõ bộ nào? =====
const daSoan=id=>String(all.find(r=>String(r.id)===String(id))?.used_by||'').match(/^(?:busy:)?(D\w+)$/);
let b=null, text=m.text, ro=''; // ro = số bộ được nói rõ
if (m.so && (m.chac || timBo(ds,m.so) || coNghia(m.con) && bai.some(r=>r.draft_id===daSoan(m.so)?.[1]))) { ro=m.so; text=m.con; }
else if (m.ref) ro=m.ref;
else if (m.tra) { const r=all.find(r=>r.msg_id===m.tra && isFile(r)); if (r) ro=String(r.id); }
if (ro) {
  b=timBo(ds,ro);
  if (!b) {
    const r=all.find(r=>String(r.id)===ro), soan=daSoan(ro), nhap=soan && bai.find(x=>x.draft_id===soan[1] && x.status==='review');
    if (soan && /^busy:/.test(r.used_by)) return fail('⏳ Bộ #'+ro+' đang được soạn, chờ bot gửi bản nháp rồi gõ tiếp nhé.');
    if (nhap && coNghia(text)) { const [act,arg]=nutSua(nhap.draft_id,text,now); return [{json:{...m,text,act:'revise',nut:act,draft_id:nhap.draft_id,arg,brief:text}}]; }
    const coTl=all.some(r=>r.media_group==='tl:'+ro);
    if (r?.used_by==='luu' || !soan && coTl) return tra({reply:'📦 Bộ #'+ro+' đang được cất trong tư liệu. Mở ra để soạn.',ban_phim:banPhim([[['📦 Mở bộ #'+ro,'tl|'+ro]],[['📋 Các mẫu đang chờ','cn|ds']]])});
    if (soan) return tra({reply:'✅ Bộ #'+ro+' đã soạn thành bài '+soan[1]+'.',ban_phim:banPhim([[['👁 Mở bài này','v|'+soan[1]]],...(coTl?[[['📦 Ảnh và clip của bộ này','tl|'+ro]]]:[]),[['📋 Các mẫu đang chờ','cn|ds']]])});
    return hoi(!r || !isFile(r) ? 'Không có bộ #'+ro+' đang chờ.' : r.used_by==='dropped' ? 'Bộ #'+ro+' đã bỏ trước đó.' : laWeb(r) ? 'Bộ #'+ro+' đang soạn trên content.opalina.vn. Bấm “Gửi sang Telegram” ở đó nếu muốn làm tiếp tại đây.' : 'Bộ #'+ro+' không còn chờ nữa.',text);
  }
  if (!text) return [{json:{chat_id:m.chat_id,skip:true,nho:b.neo,...veBo(b.coMoTa?'👉 Đang làm bộ #'+b.neo+'.':'')}}];
}
function veBo(dau,them){ return menuBo(all,b,dau,them); }

// ===== Sửa bản đang mở =====
const F=all.find(r=>r.kind==='focus'), choMoi=Math.max(0,...ds.map(x=>x.luc)), boNho=F && /^\d+$/.test(F.text) ? timBo(ds,F.text) : null;
const moNhat=bai.filter(r=>r.status==='review' && !r.fb_post_id).sort((a,b)=>b.updated_ms-a.updated_ms)[0];
// Chưa có dòng focus (bài soạn trước khi có tính năng này, hoặc bộ vừa chọn đã xong): lấy bản nháp mới sửa nhất trong 24 giờ.
const mo=boNho ? null : F && !/^\d+$/.test(F.text) ? {id:String(F.text||''),t:Number(F.created_ms)||0,viec:String(F.media_group||'')} : moNhat && now-moNhat.updated_ms<24*GIO ? {id:moNhat.draft_id,t:moNhat.updated_ms,viec:''} : null;
// Lệnh /gia, /trangtri, /tieude…: làm trên bài đang mở, chưa mở bài nào hợp với việc đó thì hiện danh sách để bấm chọn (140-danh-sach.js).
if (m.kind==='lenhbai') {
  const web=/^(?:wt|nd|wm|wc)$/.test(m.lenh), id=mo?.id && now-mo.t<24*GIO ? web ? mo.id.replace(/W$/i,'')+'W' : mo.id : '', r=id && bai.find(x=>x.draft_id===id), hop=r && (web ? r.status==='web_posted' || ['web_review','web_draft','web_failed'].includes(r.status) : r.status==='review' && !r.fb_post_id);
  if (!hop) return [{json:{...m,act:'revise',nut:'ds',draft_id:m.lenh,arg:'0',brief:''}}];
  if (m.con) return [{json:{...m,act:'revise',nut:'w',draft_id:id,arg:'',brief:m.lenh==='wt' ? laTieuDe(m.con) : m.con}}];
  return [{json:{...m,act:'revise',nut:m.lenh==='nd' ? 'wt' : m.lenh,draft_id:id,arg:m.lenh==='nd' ? 'nd' : '',brief:''}}];
}
if (!b && mo?.id && chu && !(choMoi>mo.t)) {
  const web=/W$/i.test(mo.id), gan=now-mo.t<3*GIO, row=bai.find(r=>r.draft_id===mo.id), moTa=hasBrief(text);
  const pct=mo.viec.match(/^km:p(\d{1,2})$/)?.[1], hoiTd=web && mo.viec==='wt' && now-mo.t<GIO, brief=hoiTd ? laTieuDe(text) : themPct(text,pct), gia=docDongGia(brief);
  let [act,arg]=nutSua(mo.id,brief,now); if (act==='km' && !chiUuDai(brief) && !cungMon(row?.notes,brief)) [act,arg]=['r','auto']; // "nhẫn 1tr 30%" khi đang mở bài mặt dây: mẫu khác
  const doi=/(?<![\p{L}])(?:viết|đổi|sửa|thêm|bớt|bỏ|xóa|xoá|gọn|ngắn|dài|vui|buồn|giọng|câu|chữ|nhắc|nhấn|nói|bìa|ảnh|trang trí|rực rỡ|lung linh|sang trọng|tinh tế|nhẹ nhàng|dịp|quà|tặng|hashtag|emoji|icon|lại|hơn|phong cách|nội dung|người yêu|bạn gái|bạn trai|vợ|chồng|mẹ|đồng nghiệp|tiêu đề|mở bài|kết bài|lễ hội|tạp chí)(?![\p{L}])/iu.test(text);
  // Bài website: bot vừa hỏi thông tin thì nhận mọi câu; vừa cho xem thì chỉ nhận câu có giá, thông số hoặc nói rõ muốn sửa.
  if (web) act=gan && !docNgayGio(text,now) && (mo.viec==='web' || hoiTd || gia || moTa || doi || /thiên nhiên|nhân tạo|nuôi cấy|\d\s*(?:li|ly|mm)(?![\p{L}])|(?<![\p{L}])(?:bạc|xi|màu|đá|viên)(?![\p{L}])/iu.test(text)) ? 'w' : '';
  else if (act==='r') {
    // Vừa mở menu 💸 mà câu trả lời có kèm tên mẫu: chỉ lấy phần giá, không thay mô tả của bài.
    if (/^km/.test(mo.viec) && gan && moTa && gia && (gia.thu || gia.pct)) act='km';
    // Gõ lại nguyên câu mô tả của chính bài đang mở kèm giá: là sửa giá bài đó, không phải mô tả cho một bộ ảnh cũ còn chờ.
    else if (gan && gia && (gia.thu || gia.pct) && cungMau(row?.notes,text)) act='km';
    // Mô tả sản phẩm là cho mẫu mới, trừ khi vừa bấm Viết lại. Câu khác phải nói rõ muốn đổi gì.
    else if (!gan || (moTa ? !/^r/.test(mo.viec) : !(/^r/.test(mo.viec) || gia || doi))) act='';
  }
  if (act) {
    if (!web && !row) return hoi('Không tìm thấy bài '+mo.id+' vừa mở.');
    return [{json:{...m,act:'revise',nut:act,draft_id:mo.id,arg,brief}}];
  }
  if (!moTa && !ds.length) return fail(web ? 'Đang mở BÀI WEB '+mo.id+'. Gõ thẳng thông tin cần sửa, ví dụ: giá 1.250.000. Muốn sửa bài Facebook thì bấm ⬅️ Về bài Facebook.' : 'Bài đang mở là BẢN NHÁP '+mo.id+'. Gõ thẳng điều muốn đổi, ví dụ: 3tr 30% · viết vui hơn · trang trí hoa mai · 25/12 20:00\nMuốn làm mẫu khác thì gửi ảnh kèm vài dòng mô tả, /cho để xem mẫu đang chờ, /kho để chọn mẫu cũ.');
}

// ===== Mô tả cho bộ ảnh =====
if (!b) {
  const thieu=cho.filter(x=>!x.coMoTa), laMoi=chu && hasBrief(text) && boNho?.coMoTa && thieu.some(x=>x!==boNho); // bộ vừa chọn đã có mô tả mà còn bộ khác chưa có: thêm một mô tả nữa thì hỏi, không đoán
  if (laMoi) return hoi();
  if (boNho && !(cho.some(x=>x!==boNho && x.luc>Number(F.created_ms)))) b=boNho; // vừa chọn bộ này và chưa gửi bộ mới nào sau đó
  else if (cho.length===1) b=cho[0];
  else if (cho.length>1 && chu && hasBrief(text) && thieu.length===1) b=thieu[0]; // chỉ còn một bộ thiếu mô tả
  else if (!cho.length && loi.length===1 && chu) b=loi[0];
  else if (cho.length>1 || loi.length && chu) return hoi();
}
if (!b) {
  if (m.kind!=='theme' && !hasBrief(text)) return bai.some(r=>r.status==='review' || TT_WEB[r.status]) ? hoi(chiUuDai(text)?'Chưa có bài nào đang mở để đổi giá.':'') : fail(chiUuDai(text) ? 'Chưa có bài nào đang mở để đổi giá. Gửi /kho, bấm 👁 Xem bài hoặc ♻️ Dùng lại ở mẫu cần đổi, rồi gõ lại dòng giá.' : 'Anh gửi tên mẫu và một đặc điểm, hoặc link sản phẩm trên opalina.vn.');
  return [{json:{...m,text,mixed:false,plain:m.kind==='theme',reply:m.reply+(m.kind!=='theme' && mo?.id && !/W$/i.test(mo.id) ? '\nNếu là sửa mô tả của BẢN NHÁP '+mo.id+' thì bấm trả lời tin bản nháp đó.' : '')}}];
}
if (chu && !coNghia(text)) return b.tt==='loi' || b.coMoTa ? tra({nho:b.neo,...veBo('')}) : fail(briefQuestion(b.neo));
const bound={...m,text,anchor:Number(b.neo),media_group:'brief:'+b.neo};
if (m.kind==='theme') return [{json:{...bound,...veBo('',bound),silent:b.tt==='tai',plain:true,ban_phim:undefined,menu:false,reply:m.reply+(b.coMoTa?'':'\n'+briefQuestion(b.neo))}}];
// Đang tải thì chưa trả lời: menu của bộ sẽ tự tới ngay sau đó, đã gồm dòng vừa gõ.
return [{json:{...bound,nho:b.neo,...veBo('✅ Đã ghi vào bộ #'+b.neo+(hasBrief(text)||b.coMoTa?'':', còn thiếu tên mẫu hoặc chất liệu'),bound),silent:b.tt==='tai',plain:b.tt==='loi'}}];
