// Nút trong menu "đang chờ". cn|<số bộ hoặc mã bài>|<số tin đã giữ>: chọn mẫu, dòng đã gõ vào đúng mẫu đó. cn|ds, cn|bo, cn|web: mở menu, thêm |<số tin>|<trang> khi lật trang. ck|<số bộ>: bộ thiếu tệp, dùng phần đã nhận.
// Trả về act cho "TG: đọc nút" và ghi = các dòng content_inbox cần đổi (chỉ đổi khi trạng thái còn như lúc đọc, nên bấm hai lần không ghép hai lần).
const cfg=$('Cấu hình').first().json, q=cfg.cq||{}, now=Date.now(), uid=String(q.from?.id||''), chat=String(q.message?.chat?.id||uid);
const [nut,id='',tin='',trang='']=String(q.data||'').split('|'), all=$('Chọn mẫu: đọc bộ').all().map(i=>i.json).filter(r=>r.chat_id===chat && r.msg_id), bai=$input.all().map(i=>i.json).filter(r=>r.draft_id && r.chat_id===chat);
const ds=dsBo(all,now), goc={chat_id:chat,user_id:uid,query_id:q.id||'',arg:'',brief:'',ghi:[],phaiGhi:false}, ra=o=>[{json:{...goc,...o}}];
const menu=(dau,them={})=>{const o=menuCho({ds,bai,dau,tuLieu:all.some(r=>r.kind==='tulieu' && r.used_by!=='dropped'),...them})||{reply:[dau,'Chưa có mẫu nào đang chờ. Gửi ảnh hoặc clip kèm vài dòng mô tả để bắt đầu.'].filter(Boolean).join('\n')};return ra({act:'cm',draft_id:'ds',answer:'Các mẫu đang chờ',tin:o});};
const dong=tin ? all.find(r=>r.msg_id===chat+':'+tin && !isFile(r) && r.kind!=='focus') : null;
if (tin && !dong) return menu('Không còn thấy dòng đã gõ. Gõ lại giúp em rồi chọn mẫu.');
if (['ds','bo','web'].includes(id) && !dong) return menu('',{chi:id==='ds'?'':id,trang});
const b=/^\d+$/.test(id) ? timBo(ds,id) : null, bo=String(dong?.media_group||'').match(/^brief:(\d+)$/)?.[1], conDoi=dong && (dong.used_by==='chon' || !dong.used_by && bo && timBo(ds,bo)); // bấm nhầm thì bấm lại mẫu khác, miễn dòng chưa vào bài nào
if (dong && !conDoi) return menu('Dòng này đã dùng cho một bài rồi.');
if (['ds','bo','web'].includes(id)) return menu('',{chi:id==='ds'?'':id,trang,tin,chu:dong.kind==='theme'?'':dong.text||''});
if (/^D/.test(id)) {
  const row=bai.find(r=>r.draft_id===id); if (!row) return menu('Bài này không còn chờ nữa.');
  const text=String(dong?.text||'').slice(0,1000), [act,arg]=nutSua(id,text,now);
  return ra({act:dong?act:/W$/i.test(id)?'wv':'v',draft_id:id,arg:dong?arg:'',brief:text,answer:dong?'Đang sửa bài này…':'Đang mở bài…',phaiGhi:!!dong,ghi:dong?[{msg_id:dong.msg_id,cu:dong.used_by||'',used_by:id,media_group:dong.media_group||''}]:[]});
}
if (!b) { const s=String(all.find(r=>String(r.id)===id)?.used_by||''); return menu('Bộ #'+id+(/^busy:/.test(s)?' đang được soạn.':/^D/.test(s)?' đã soạn thành bài '+s+'.':' không còn chờ nữa.')); }
if (nut==='ck') {
  if (b.tt!=='loi') return ra({act:'ck',draft_id:b.neo,answer:'Bộ này đã sẵn sàng.',tin:menuBo(all,b)});
  if (!b.du.length) return ra({act:'ck',draft_id:b.neo,answer:'Chưa nhận được tệp nào.',tin:menuLoi(b)});
  const neo=b.du[0], hong=new Set(b.hong.map(r=>String(r.id))), doi=(r,used_by,media_group=r.media_group||'')=>({msg_id:r.msg_id,cu:r.used_by||'',used_by,media_group});
  // Chữ từng gắn vào dòng hỏng thì chuyển sang dòng neo mới, không để mất mô tả.
  const ghi=[...b.hong.map(r=>doi(r,'dropped')),doi(neo,'menu'),...all.filter(r=>!isFile(r) && free(r) && hong.has(String(r.media_group||'').replace('brief:',''))).map(r=>doi(r,r.used_by||'','brief:'+neo.id))];
  const sau=all.map(r=>{const g=ghi.find(x=>x.msg_id===r.msg_id);return g?{...r,used_by:g.used_by,media_group:g.media_group}:r;}), b2=timBo(dsBo(sau,now),neo.id);
  return ra({act:'ck',draft_id:String(neo.id),answer:'Dùng '+demBo(b)+' đã nhận',phaiGhi:true,ghi,tin:menuBo(sau,b2,'👌 Dùng '+demBo(b)+' đã nhận, bỏ '+b.hong.length+' tệp lỗi.')});
}
if (!dong) return ra({act:'cn',draft_id:b.neo,answer:'Bộ #'+b.neo,tin:menuBo(all,b,b.coMoTa?'👉 Đang làm bộ #'+b.neo+'.':'')});
const con=all.filter(r=>r!==dong), sach=timBo(dsBo(con,now),b.neo);
return ra({act:'cn',draft_id:b.neo,answer:'Đã ghép vào bộ #'+b.neo,phaiGhi:true,ghi:[{msg_id:dong.msg_id,cu:dong.used_by||'',used_by:'',media_group:'brief:'+b.neo}],tin:menuBo(con,sach,'✅ Đã ghi vào bộ #'+b.neo+'.',{...dong,media_group:'brief:'+b.neo})});
