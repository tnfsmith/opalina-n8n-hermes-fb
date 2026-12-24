// Đồng bộ link website → bài Facebook, cả hai workflow chạy thật trong n8n thử:
// đăng bài web từ dashboard → bot tự gọi → sửa bài ảnh, bài clip trên Page giả và bài hẹn giờ; rồi lịch rà lại, bài bị Facebook từ chối, sản phẩm đăng tay trong WordPress.
import {them,doc,xoa,bam,dash,S,sua} from './thu.mjs';import {seed} from './kb1.mjs';
const G='http://127.0.0.1:9100/_fb',fb=async bai=>(await fetch(G,{method:'POST',body:JSON.stringify({bai})})).json(),doi=ms=>new Promise(r=>setTimeout(r,ms));
const chu='Cánh bướm đậu trên cổ tay.\n\n🛍 Website Opalina: https://opalina.vn\n🛒 Shopee Mall: https://shopee.vn/opalina.vn\n📩 cskh@opalina.vn\n\n#Opalina',tay=chu.replace('Cánh bướm','Đôi cánh bướm nhỏ (sửa tay)');let dung=0,sai=0;
const kiem=(ten,ok,x='')=>{ok?dung++:sai++;console.log((ok?'  ĐẠT ':'  HỎNG ')+ten,ok?'':x);},bang=async()=>Object.fromEntries((await doc('content_posts')).map(r=>[r.draft_id,r])),tin=(s)=>s.tg.filter(t=>/link/i.test(t.text||'')&&/🔗/.test(t.text));
for(const b of ['content_posts','fb_pages'])await xoa(b);await S();const N=Date.now(),ho=o=>({...seed[0],caption:chu,...o});
await them('fb_pages',[{page_id:'585501644649938',name:'x',access_token:'thu',enabled:true,note:''}]);
await them('content_posts',[ho({fb_post_id:'585_11',permalink:'https://www.facebook.com/585_11'}),{...ho({}),draft_id:'DL1V',media_json:seed[1].media_json,fb_post_id:'1234567890123456',permalink:'https://www.facebook.com/1234567890123456'},ho({draft_id:'DL1c3',status:'scheduled',fb_post_id:'',permalink:'',schedule_ms:N+864e5}),ho({draft_id:'DLK',fb_post_id:'585_12',meta_json:JSON.stringify({v:1,goc:'DLK'})})]);
await fb({'585_11':{chu:tay},'1234567890123456':{chu},'585_12':{chu}});
await bam('w|DL1');await S();const k=await dash({act:'wp',id:'DL1W'});console.log('  LENH',k.lenh.trang_thai,JSON.stringify(k.lenh.ket_qua));await doi(6000);
let r=await bang(),p=await fb(),s=await S();const link=r.DL1W.permalink;console.log('  LINK',r.DL1W.status,link);
kiem('bài web đã đăng, có link sản phẩm',r.DL1W.status==='web_posted'&&/\/san-pham\//.test(link));
kiem('bài ảnh trên Page: chỉ link đổi, chữ sửa tay còn nguyên',p['585_11'].chu===tay.replace('https://opalina.vn\n',link+'\n'),p['585_11'].chu);
kiem('bài clip trên Page đổi ở description',p['1234567890123456'].chu===chu.replace('https://opalina.vn\n',link+'\n'),p['1234567890123456'].chu);
kiem('bài mẫu khác không đụng',p['585_12'].chu===chu&&r.DLK.caption===chu);
kiem('bảng: caption cả ba bài có link mới',['DL1','DL1V','DL1c3'].every(m=>r[m].caption.includes(link)),['DL1','DL1V','DL1c3'].map(m=>r[m].caption));
kiem('bảng: giờ lên Page giữ nguyên, bài hẹn giờ có bản mới',r.DL1.updated_ms===seed[0].updated_ms&&r.DL1c3.updated_ms>N&&r.DL1c3.schedule_ms===N+864e5&&r.DL1c3.status==='scheduled');
kiem('bảng: gắn sản phẩm cho bài chưa có',JSON.parse(r.DL1.product_json)[0]?.link===link&&Number(r.DL1.product_ids)>0);
const t=[...k.tg||[],...s.tg].filter(x=>/🔗 Đã gắn link sản phẩm/.test(x.text||''));kiem('một tin vào kênh, đủ ba bài',t.length===1&&String(t[0].chat_id)==='-100999'&&['DL1:','DL1V:','DL1c3, hẹn'].every(m=>t[0].text.includes(m)),JSON.stringify(t.map(x=>[x.chat_id,x.text])));console.log('  TIN',t[0]?.text.replace(/\n/g,' ⏎ '));
const ra=async()=>{await S();await fetch('http://127.0.0.1:5700/webhook/lk',{method:'POST'});await doi(5000);return S();};
s=await ra();kiem('lịch rà lại: hết việc thì không gọi WordPress, Facebook, Telegram',!s.tg.length&&!s.s3.length&&!s.wp.log.length,JSON.stringify([s.tg,s.s3,s.wp.log]));
// Sản phẩm lưu nháp rồi anh bấm Đăng tay trong WordPress
const P=s.wp.products.find(x=>x.permalink===link);await sua(P.id,{status:'draft'});await them('content_posts',[ho({draft_id:'DM1',fb_post_id:'585_21',permalink:'https://www.facebook.com/585_21',meta_json:JSON.stringify({v:1,goc:'DM1'})}),ho({draft_id:'DM1W',status:'web_draft',fb_post_id:'',permalink:'http://x/nhap',product_ids:String(P.id),product_json:r.DL1W.product_json,updated_ms:N-1e6,meta_json:JSON.stringify({v:1,goc:'DM1'})})]);
await fb({'585_21':{chu,cam:'(#200) Bài này không do app đăng'}});s=await ra();kiem('sản phẩm còn nháp: chưa sửa bài',!s.s3.length&&!s.tg.length,JSON.stringify(s.s3));
await sua(P.id,{status:'publish'});s=await ra();r=await bang();let m=JSON.parse(r.DM1.meta_json).lk||{};kiem('Facebook từ chối: báo lý do, hẹn thử lại, chữ trong bảng giữ nguyên',s.tg.length===1&&/không do app đăng/.test(s.tg[0].text)&&m.lan===1&&m.sau>Date.now()&&r.DM1.caption===chu,JSON.stringify([s.tg,m]));
s=await ra();kiem('trong giờ chờ thì không thử lại',!s.s3.length&&!s.tg.length);
await fb({'585_21':{chu}});await (async()=>{const x=(await doc('content_posts')).find(z=>z.draft_id==='DM1');await them('content_posts',[{...Object.fromEntries(Object.entries(x).filter(([c])=>!['id','createdAt','updatedAt'].includes(c))),draft_id:'DM2',meta_json:JSON.stringify({v:1,goc:'DM1',lk:{lan:1,sau:1}})}]);})();
s=await ra();p=await fb();r=await bang();kiem('hết giờ chờ, Facebook cho sửa: đổi link và báo xong',p['585_21'].chu.includes(link)&&r.DM2.caption.includes(link)&&/Đã gắn/.test(s.tg[0]?.text||''),JSON.stringify([p['585_21'],s.tg]));
// Bài đã xóa trên Page: chỉ đổi chữ trong bảng
await them('content_posts',[ho({draft_id:'DM3',fb_post_id:'585_99',meta_json:JSON.stringify({v:1,goc:'DM1'})})]);const s2=s;s=await ra();r=await bang();kiem('bài đã xóa trên Page: đổi chữ trong kho mẫu, báo một dòng',r.DM3.caption.includes(link)&&s.tg.length===1&&/DM3 không còn trên Page/.test(s.tg[0].text),JSON.stringify(s.tg));s.s3.push(...s2.s3);
kiem('không lượt nào gọi Facebook thiếu token',!/THIEU TOKEN/.test(JSON.stringify(s.s3)));
// Clip gửi riêng, không nằm trong bảng: /link → chọn clip → chọn sản phẩm → sửa thật trên Page giả
const nutCua=x=>x.tg.filter(t=>t.reply_markup).flatMap(t=>(typeof t.reply_markup==='string'?JSON.parse(t.reply_markup):t.reply_markup).inline_keyboard.flat().map(b=>[b.text,b.callback_data]));
const den='Lắc tay cỏ bốn lá xà cừ đen, ngọc biển 8 li.\nWebsite: https://opalina.vn/\n\n#Opalina';await fb({'29522475227406752':{chu:den},'1111111111':{chu:'Clip khoá\nWebsite: https://opalina.vn/',cam:'(#200) App không được sửa clip này'}});
s=await bam('lk|');let n=nutCua(s);kiem('/link hiện danh sách clip kèm nút',n.some(x=>x[1]==='lk|29522475227406752')&&n.length<=8&&s.tg.some(t=>/GẮN LINK SẢN PHẨM/.test(t.text||'')),JSON.stringify(s.tg));
s=await bam('lk|29522475227406752');n=nutCua(s);kiem('chọn clip: mẫu giống nhất đứng đầu có ⭐',/^⭐/.test(n[0]?.[0])&&n[0][1]==='lk|29522475227406752|'+P.id,JSON.stringify(n));
s=await bam('lk|29522475227406752|'+P.id);await doi(1500);p=await fb();kiem('gắn link: clip đổi đúng một chỗ, trả lời trong chat và báo kênh',p['29522475227406752'].chu===den.replace('https://opalina.vn/',link)&&s.tg.some(t=>/✅ Đã gắn link vào clip/.test(t.text||'')&&String(t.chat_id)==='7')&&s.tg.some(t=>/ngoài bot/.test(t.text||'')&&String(t.chat_id)==='-100999'),JSON.stringify([p['29522475227406752'],s.tg]));
s=await bam('lk|1111111111|'+P.id);kiem('Facebook không cho sửa: đưa link để dán tay',s.tg.some(t=>/không được sửa clip này/.test(t.text||'')&&t.text.includes(link)),JSON.stringify(s.tg));
s=await bam('lk|29522475227406752|99999');kiem('sản phẩm không có: báo rõ, không im lặng',s.tg.some(t=>/Chưa sửa được clip/.test(t.text||'')),JSON.stringify(s.tg));
// Đăng lại mẫu lên web: hỏi về clip giống mẫu mà chưa có link
await fb({'33333333333':{chu:den}});await S();await dash({act:'wu',id:'DL1W'}).then(async k=>{await doi(5000);s={tg:[...k.tg,...(await S()).tg]};});const h=s.tg.filter(t=>/có phải mẫu vừa lên web/.test(t.text||''));kiem('cập nhật mẫu lên web: hỏi về clip giống mẫu, kèm hai nút, gửi vào chat của anh',h.length>=1&&h.length<=3&&h.every(t=>String(t.chat_id)==='7')&&nutCua({tg:h}).map(x=>x[1]).join().includes('lk|33333333333|'+P.id+',lk|33333333333'),JSON.stringify(s.tg));
console.log('\nKB7:',dung,'đạt,',sai,'hỏng');process.exit(sai?1:0);
