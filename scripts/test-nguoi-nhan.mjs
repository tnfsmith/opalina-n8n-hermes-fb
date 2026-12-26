// node n8n/content-studio/build.mjs && node --test scripts/test-nguoi-nhan.mjs
// Bài viết bằng lời người tặng (code/nguoi-nhan.js): chọn đúng người nhận, đúng đề bài, soát câu sáo, sửa một lượt, không mất bài.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const doc=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const w=JSON.parse(doc('n8n/content-studio/workflow.json')),nodes=Object.fromEntries(w.nodes.map(n=>[n.name,n.parameters]));
const cfg={maxPhotos:10,allowedUserIds:['7'],postSlots:['11:30','20:00'],occasionLeadDays:7,kenh:[],linkTrongBai:true,modelViet:'m1'};
const items=r=>({all:()=>r.map(json=>({json})),first:()=>({json:r[0]})});
const call=(name,data={},input=[])=>{const ctx={'Cấu hình':[cfg],...data},$=k=>({isExecuted:k in ctx,...items(ctx[k]||[])});return new Function('$','$input','$getWorkflowStaticData',nodes[name].jsCode)($,items(input),()=>({})).map(i=>i.json);};
const L=new Function(doc('n8n/content-studio/code/nguoi-nhan.js')+';return{NGUOI_NHAN,timNguoiNhan,soatGiong,tinhHuong,chonNguoiNhan}')();
const styles=new Function(doc('n8n/content-studio/code/styles.js')+';return styles')();
const chat_id='7',btn='TG: đọc nút',prep='Soạn: chuẩn bị',K=Object.keys(L.NGUOI_NHAN),bo=s=>s.replace(/[“”]/g,'');
const meta=(o={})=>JSON.stringify({v:1,goc:'D1',than:'Câu mở cũ.\n\nThân bài cũ.',the:['#Opalina'],ud:null,uk:'',cau:'',giong:'auto',ls:[],...o});
const nhap=(o={},m={})=>({draft_id:'D1',chat_id,status:'review',fb_post_id:'',theme:'',image_mode:'light',product_ids:'',product_json:'[]',notes:'Lắc tay bạc S925 xi bạch kim đính xà cừ đen - ngọc biển 8li, giá 3tr6',updated_ms:123,media_json:JSON.stringify([{kind:'photo',key:'one'},{kind:'photo',key:'two'}]),meta_json:meta(m),...o});
const viet=(arg,row=nhap(),brief='')=>call(prep,{[btn]:[{chat_id,act:'r',draft_id:'D1',arg,brief}],'Bài: đọc (viết lại)':[row],'Catalog: sản phẩm opalina.vn':[]})[0];
const soan=(chu,media=['photo'],arg='')=>call(prep,{[btn]:[{chat_id,act:'c',draft_id:'6',arg}],'Soạn: tư liệu của chat':media.map((kind,i)=>({id:6+i,chat_id,msg_id:'7:'+(3+i),kind,media_group:'g1',r2_key:'f'+i,created_ms:30-i,used_by:'',text:i?'':chu})),'Catalog: sản phẩm opalina.vn':[]})[0];
const tra=o=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify({pair_ok:false,product_ids:[],hashtags:['#Opalina'],km:{gia:3600000,phan_tram:0},uu_dai:'',...o})}}]});

test('Đọc đúng người nhận trong lời chủ shop, không nhầm “người yêu ngọc trai”, “mẹ bầu”, không tự chọn khi nêu nhiều người',()=>{
 for(const [t,k] of [['viết cho người yêu','yeu'],['quà tặng mẹ','me'],['nhắc quà cho mẹ','me'],['tặng vợ nhân dịp cưới','yeu'],['tặng bạn gái dịp Giáng sinh','yeu'],['quà sinh nhật cho vợ','yeu'],['giọng người yêu nói với nhau','yeu'],['quà cho mẹ chồng','me'],['tặng chị đồng nghiệp','dongnghiep'],['tặng sếp nữ','dongnghiep'],['tặng cho người yêu\nviết cho mẹ','me'],
  ['Quà Noel cho nàng thích sơ mi trắng',''],['nhẫn cho người yêu ngọc trai',''],['Bông tai dành cho người yêu cái đẹp',''],['vòng cho mẹ bầu',''],['tặng mẹ, vợ, đồng nghiệp',''],['quà cho mẹ và bạn gái',''],['không nhắc mẹ',''],['đừng viết cho mẹ',''],['quà 20/10 cho cô giáo',''],['Lắc tay bạc S925, 3tr 30%','']]) assert.equal(L.timNguoiNhan(t),k,t);
});
test('Bấm nút người nhận: đề bài đổi sang lời người tặng, bỏ giọng shop và văn mẫu web, giữ nguyên phần sự thật và giá',()=>{
 for(const k of K){
  const j=viet(k),[s,u]=j.messages.map(m=>m.content),p=L.NGUOI_NHAN[k];assert.equal(j.style,k);assert.equal(j.empty,false);
  assert.match(s,new RegExp('LỜI NGƯỜI TẶNG NÓI VỚI '+p.nhan));assert.ok(p.mau.every(m=>s.includes(m)));assert.doesNotMatch(s,/Gọi người đọc là "nàng"|Cô ấy sẽ nhìn xuống bàn tay|undefined/);
  for(const x of ['CAM KẾT CÓ THẬT','KHÔNG viết giá','Chỉ trả một JSON']) assert.ok(s.includes(x),x);
  assert.match(u,new RegExp('NGƯỜI NHẬN ĐÃ CHỐT: '+p.nhan));assert.doesNotMatch(u,/THƯ VIỆN GIỌNG|undefined/);
 }
 const g=viet('sell').messages[0].content;assert.match(g,/Gọi người đọc là "nàng"/);assert.doesNotMatch(g,/LỜI NGƯỜI TẶNG/);
});
test('Bài mới có ghi “tặng mẹ” thì viết giọng đó luôn, dùng cho cả ảnh, video và tách hai bài',()=>{
 const m='Lắc tay bạc S925 xà cừ trắng, tặng mẹ';
 assert.equal(soan(m).style,'me');const v=soan(m,['video']);assert.equal(v.style,'me');assert.match(v.messages[0].content,/Bài này viết cho video/);
 const hai=soan(m,['photo','video'],'split');assert.equal(hai.style,'me');assert.match(hai.messages[0].content,/Soạn HAI bài/);
 assert.equal(soan('Lắc tay bạc S925 xà cừ trắng').style,'auto');
});
test('Giữ giọng người nhận khi đổi dịp hoặc gõ điều nhỏ; bấm giọng khác hoặc nhắc người khác thì đổi theo',()=>{
 const cu=nhap({},{giong:'yeu'});
 assert.equal(viet('event:christmas',cu).style,'yeu');assert.equal(viet('event:christmas',cu).theme,'christmas');
 assert.equal(viet('auto',cu,'viết ngắn hơn').style,'yeu');assert.equal(viet('auto',cu,'viết cho mẹ').style,'me');
 assert.equal(viet('auto',cu).style,'auto');assert.equal(viet('sell',cu).style,'sell');
 assert.equal(viet('me',nhap({notes:'Lắc tay bạc S925 cho người yêu'})).style,'me');
});
test('Viết lại nhiều lần thì tình huống gợi ý đổi, không quay lại ngay chuyện vừa kể',()=>{
 for(const k of K){const a=L.tinhHuong(k,'D1',0),b=L.tinhHuong(k,'D1',1);assert.equal(new Set([...a,...b]).size,6,k);assert.ok(L.NGUOI_NHAN[k].tinh_huong.length>=9);}
 assert.notDeepEqual(viet('me').messages[1].content,viet('me',nhap({},{ls:[{than:'x'}]})).messages[1].content);
});
test('Bài mẫu tự qua được phần soát; câu sáo, sai xưng hô, lẫn giọng shop đều bị chỉ ra',()=>{
 for(const k of K) for(const m of L.NGUOI_NHAN[k].mau) assert.deepEqual(L.soatGiong(bo(m),k),[],k);
 const cuoi='\n\n🎁 Món trong hộp: nhẫn bạc S925.\n\n💌 Nhắn Opalina size tay để lên đơn.';
 for(const [k,t,re] of [['yeu','Em là cả thế giới của anh.'+cuoi,/câu sáo/],['yeu','Nàng sẽ thích chiếc nhẫn này, anh à.'+cuoi,/giọng người bán/],['yeu','Chiếc nhẫn nhỏ xinh.'+cuoi,/xưng hô/],['me','Con cảm ơn công ơn sinh thành của mẹ.'+cuoi,/câu sáo/],['me','Món này rất đẹp.'+cuoi,/xưng hô/],['dongnghiep','Kính tặng chị vì những cống hiến.'+cuoi,/câu sáo/],['yeu','Em đeo thử đi.',/Món trong hộp/],['yeu','Em nè, nhẫn S925 garnet 7 li đó.'+cuoi,/thông số/],['yeu','Em đeo thử coi.\n\n💍 Món trong hộp: nhẫn bạc S925.\n\n💌 Bạn gửi Opalina size nhẫn của em nha.',/phần cuối/],['sell','Món quà ý nghĩa thay lời muốn nói.',/câu sáo/]]) assert.match(L.soatGiong(t,k).join('|'),re,t);
 assert.deepEqual(L.soatGiong('Có hôm chỉ đổi đôi bông tai, đồng nghiệp đã hỏi: Mới cắt tóc hả?','sell'),[]);
});
test('Còn câu sáo thì model sửa đúng một lượt; sửa hỏng thì giữ bài đầu và báo; số liệu luôn theo lượt đầu',()=>{
 const j=viet('yeu'),dat=bo(L.NGUOI_NHAN.yeu.mau[0]),do_='Em là cả thế giới của anh.\n\n🎁 Món trong hộp: lắc tay bạc S925.\n\n💌 Nhắn Opalina số đo cổ tay.';
 const [ok]=call('Soát giọng',{[prep]:[j]},[tra({caption:dat})]);assert.equal(ok.sua,false);assert.deepEqual(ok.loi,[]);
 const goc=tra({caption:do_}),[s]=call('Soát giọng',{[prep]:[j]},[goc]);assert.equal(s.sua,true);assert.equal(s.messages.length,4);assert.match(s.messages[3].content,/cả thế giới/);
 const kiem=(vao,soat=s,jj=j)=>call('Kiểm bài',{[prep]:[jj],'Soát giọng':[soat]},[vao])[0],than=r=>JSON.parse(r.meta_json).than;
 const r=kiem(tra({caption:dat,km:{gia:9900000,phan_tram:50}}));assert.match(than(r),/Quay lưng lại đây/);assert.equal(JSON.parse(r.meta_json).giong,'yeu');assert.match(r.caption,/3\.600\.000đ/);assert.doesNotMatch(r._warn.join(),/câu sáo|9\.900/);
 for(const hong of [{},{error:'x'},{choices:[{message:{content:'không phải JSON'}}]},{...tra({caption:dat}),choices:[{finish_reason:'length',message:tra({caption:dat}).choices[0].message}]}]){const h=kiem(hong);assert.match(than(h),/cả thế giới/);assert.match(h._warn.join(),/câu sáo/);assert.equal(h._src,'ai');}
 assert.equal(kiem(ok,ok).draft_id,'D1');assert.match(than(kiem(ok,ok)),/Quay lưng/); // bài đạt: node trước Kiểm bài là "Cần sửa giọng?", đưa nguyên kết quả soát
 const [khong]=call('Soát giọng',{[prep]:[{...j,model:''}]},[goc]);assert.deepEqual([khong.sua,khong.hermes,s.hermes],[true,true,false]);assert.equal(call('Soát giọng',{[prep]:[j],'Hermes: viết bài':[goc]},[goc])[0].hermes,true); // bài do Hermes viết thì Hermes sửa
 const [loi]=call('Soát giọng',{[prep]:[j]},[{error:'hết hạn'}]);assert.equal(loi.sua,false);assert.equal(kiem(loi,loi)._reject,true);
});
test('Câu ưu đãi đầu bài là lời Opalina: lẫn “em thích nha” thì nhờ sửa, sửa không xong thì bỏ câu đó',()=>{
 const j=viet('yeu',nhap({notes:'Lắc tay bạc S925 xà cừ đen, 3tr 30%'})),dat=bo(L.NGUOI_NHAN.yeu.mau[0]),goc=tra({caption:dat,uu_dai:'Đang giảm, lấy chiếc em thích nha.'}),[s]=call('Soát giọng',{[prep]:[j]},[goc]);assert.ok(s.sua);assert.match(s.loi[0],/^uu_dai/);
 const cau=v=>JSON.parse(call('Kiểm bài',{[prep]:[j],'Soát giọng':[s]},[v])[0].meta_json).cau;
 assert.equal(cau(tra({caption:dat,uu_dai:'Dịp này bạn lấy trọn bộ là vừa khéo.'})),'Dịp này bạn lấy trọn bộ là vừa khéo.');assert.equal(cau({}),'');
});
test('Tách hai bài: soát cả lời video, lượt sửa thiếu bài video thì không dùng',()=>{
 const j=soan('Lắc tay bạc S925 xà cừ trắng, tặng mẹ',['photo','video'],'split'),[a,v]=L.NGUOI_NHAN.me.mau.map(bo),goc=tra({caption:a,video_caption:'Món quà ý nghĩa.'}),[s]=call('Soát giọng',{[prep]:[j]},[goc]);
 assert.ok(s.sua);assert.ok(s.loi.every(x=>/^video_caption/.test(x)));
 const [r]=call('Kiểm bài',{[prep]:[j],'Soát giọng':[s]},[tra({caption:a,video_caption:v})]);assert.match(r._videoText,/Tay mẹ đang dính bột/);assert.match(r.caption,/Cái khăn con mua/);
 const [t]=call('Kiểm bài',{[prep]:[j],'Soát giọng':[s]},[tra({caption:'Khác.'})]);assert.match(t.caption,/Cái khăn con mua/);
});
test('Gạch dài giữa câu thành dấu phẩy, giữ gạch đầu dòng đối thoại và khoảng số',()=>{
 const j=viet('me'),[r]=call('Kiểm bài',{[prep]:[j]},[tra({caption:'– Mẹ đưa tay con coi.\n– Chi vậy con?\n\nCái này nhẹ lắm — mẹ đeo đi chợ được.\n\n🎁 Món trong hộp: lắc tay dài 16 – 18 cm.\n\n💌 Nhắn Opalina nha.'})]),t=JSON.parse(r.meta_json).than;
 assert.match(t,/^– Mẹ đưa tay/);assert.match(t,/\n– Chi vậy/);assert.match(t,/nhẹ lắm, mẹ đeo/);assert.match(t,/16 – 18 cm/);
});
test('Mỗi giọng có nút Telegram, nhãn xem trước, lệnh web và tên trên dashboard; skill chép đúng',async()=>{
 const nut=JSON.stringify(nodes['TG: chọn giọng']),re=new RegExp(JSON.parse(doc('data/lenh-web.json')).r.arg),G=new Function('return '+doc('dashboard/public/app.js').match(/const GIONG = (\{[^}]+\})/)[1])(),xem=doc('n8n/content-studio/code/50-xem-truoc.js');
 for(const k of Object.keys(styles)){assert.ok(G[k],k);if(k!=='event'){assert.match(k,re);assert.ok(nut.includes('|'+k+"'"),k);}if(k!=='auto')assert.match(xem,new RegExp('\\b'+k+":'"));}
 for(const k of K){assert.ok(styles[k]);const [p]=call('Viết lại: chọn giọng',{[btn]:[{chat_id,draft_id:'D1',act:'r',arg:k}]},[nhap()]);assert.equal(p.route,'rewrite');}
 const {TEP}=await import('./gen-fb-skill.mjs');assert.equal(doc('hermes/skills/opalina-fb-content/references/nguoi-nhan.md'),TEP['opalina-fb-content/references/nguoi-nhan.md'](),'chạy node scripts/gen-fb-skill.mjs');
});
