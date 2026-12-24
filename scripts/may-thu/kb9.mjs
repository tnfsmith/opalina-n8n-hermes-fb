// Người viết bài website: mặc định Hermes; chọn model trong Cài đặt thì gọi 9router; model hỏng thì Hermes viết thay. Chạy sau chay.mjs.
import {them,doc,xoa,bam} from './thu.mjs';
const ai=async kieu=>(await fetch('http://127.0.0.1:9100/_ai',{method:'POST',body:JSON.stringify({kieu})})).json(),N=Date.now();let sai=0;
const kiem=(ten,ok,x='')=>{if(!ok)sai++;console.log((ok?'  ĐẠT ':'  HỎNG ')+ten,ok?'':x);},cai=async v=>{await xoa('content_config');await them('content_config',[{khoa:'thu:cx/thu',gia_tri:'{"dat":true}',ten:'',updated_ms:1},...(v===undefined?[]:[{khoa:'modelWeb',gia_tri:JSON.stringify(v),ten:'thai',updated_ms:N}])]);};
await xoa('content_posts');
const lan=async(id,model,kieu)=>{await cai(model);await ai(kieu||'tot');await them('content_posts',[{draft_id:id,chat_id:'7',status:'posted',theme:'',image_mode:'light',product_ids:'',product_json:'[]',caption:'x',media_json:'[{"key":"inbox/2026/12/g1.jpg","kind":"photo","mime":"image/jpeg"},{"key":"inbox/2026/12/g2.jpg","kind":"photo","mime":"image/jpeg"}]',notes:'Lắc tay bạc S925 xi bạch kim đính xà cừ '+id+' - ngọc trai biển 8li 3tr6 30%',schedule_ms:0,fb_post_id:'',permalink:'',error:'',attempts:0,meta_json:JSON.stringify({v:1,goc:id}),created_ms:N,updated_ms:N}]);
 await bam('w|'+id);const goi=await ai(),r=(await doc('content_posts')).find(x=>x.draft_id===id+'W');return{goi:goi.map(g=>g.ai+':'+g.model+':'+g.anh).join(' > '),P:r&&JSON.parse(r.product_json),tt:r?.status};};
const nhac=P=>(P?.nhac||[]).filter(t=>/viết được|trả lời/.test(t)).join(' | ');
let x=await lan('DV1');kiem('chưa chọn gì: Hermes viết, có hai ảnh',x.goi==='hermes:opalina_cskh:2'&&x.P?.nguoi_viet==='Hermes'&&!nhac(x.P),JSON.stringify([x.goi,x.P?.nguoi_viet,nhac(x.P)]));
x=await lan('DV2','cx/thu');kiem('chọn model: 9router viết, Hermes không bị gọi',x.goi==='9router:cx/thu:2'&&x.P?.nguoi_viet==='cx/thu'&&x.tt==='web_review'&&!nhac(x.P),JSON.stringify([x.goi,x.P?.nguoi_viet,nhac(x.P)]));
for(const [k,re] of [['503',/unavailable|503/],['cat',/bị cắt/],['sai',/không đúng khuôn/]]){x=await lan('DV3'+k,'cx/thu',k);kiem('9router '+k+': Hermes viết thay, có lời nhắc',x.goi==='9router:cx/thu:2 > hermes:opalina_cskh:2'&&x.P?.nguoi_viet==='Hermes'&&re.test(nhac(x.P))&&/Hermes viết thay/.test(nhac(x.P)),JSON.stringify([x.goi,x.P?.nguoi_viet,nhac(x.P)]));}
x=await lan('DV4','cx/chua-thu');kiem('model chưa thử: bỏ qua, về Hermes',x.goi==='hermes:opalina_cskh:2',x.goi);
x=await lan('DV5','');kiem('chọn Hermes: Hermes viết',x.goi==='hermes:opalina_cskh:2',x.goi);
await cai();await ai('tot');console.log('\nKB9 hỏng:',sai);process.exit(sai?1:0);
