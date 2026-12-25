// node n8n/content-studio/build.mjs && node --test scripts/test-studio.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gianNode, deNhau, O_RONG, O_CAO } from '../n8n/content-studio/sap-xep.mjs';
const w = JSON.parse(fs.readFileSync(new URL('../n8n/content-studio/workflow.json',import.meta.url)));
const nodes = Object.fromEntries(w.nodes.map(n => [n.name,n.parameters]));
const KENH=[{ma:'web',bat:true,icon:'🛍',chu:'Website Opalina',link:'https://opalina.vn'},{ma:'zalo',bat:true,icon:'💬',chu:'Zalo',link:'https://zalo.me/0935231818'},{ma:'tat',bat:false,icon:'x',chu:'Kênh tắt',link:'https://tat.vn'}];
const cfg = {maxPhotos:10, allowedUserIds:['7'], postSlots:['11:30','20:00'], occasionLeadDays:7, kenh:KENH, linkTrongBai:true};
const items = rows => ({all:()=>rows.map(json=>({json})),first:()=>({json:rows[0]})});
function call(name, data={}, input=[]) {
  const ctx = {'Cấu hình':[cfg],...data};
  const $ = k => ({isExecuted:k in ctx,...items(ctx[k]||[])});
  const fn = new Function('$','$input','$getWorkflowStaticData',nodes[name].jsCode);
  return fn($,items(input),()=>({})).map(i=>i.json);
}
const see=(rows,src=rows,web={})=>call('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':src,'Xem trước: bài':rows},[web]);
const chat_id='7', btn='TG: đọc nút', ack='Tư liệu: báo đã nhận?', prep='Soạn: chuẩn bị';
const rows=['photo','photo','video'].map((kind,i)=>({id:6+i,chat_id,msg_id:'7:'+(3+i),kind,media_group:'12345678901234567',r2_key:'file'+i,ok:true,created_ms:30-i,used_by:'',text:i?'':'Lắc tay bạc S925 xi bạch kim đính xà cừ đen - ngọc biển 8li, giá 3tr6'}));
const legacy={chat_id,draft_id:'D1',status:'posted',fb_post_id:'123',media_json:JSON.stringify(rows.map(r=>({key:r.r2_key,kind:r.kind})))};
const button=(arg,act='c')=>({[btn]:[{chat_id,act,draft_id:'6',arg}]});
const catalog=[{id:2859,name:'Dây Chuyền Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Sắc Hồng',permalink:'https://opalina.vn/san-pham/buom/',prices:{price:'2990000'}}];
function compose(arg,group=rows) {
 return call(prep,{...button(arg),'Soạn: tư liệu của chat':[...group].reverse(),'Catalog: sản phẩm opalina.vn':catalog})[0];
}
function notify(group) {
 return group.flatMap(r=>call(ack,{'Tư liệu: gắn thông tin':[r],'TG: đọc tin':[r],'Tư liệu: ghi inbox':[r]},group));
}
test('Ba lượt cùng album: một menu, không gửi khi file chưa sẵn sàng',()=>{
 const a=notify(rows);assert.equal(a.length,1);assert.match(a[0].reply,/2 ảnh.*1 video/);assert.equal(a[0].mixed,true);
 assert.equal(notify(rows.map((r,i)=>i===2?{...r,used_by:'uploading'}:r)).length,0);
});
test('Không được tự chọn video khi người dùng chưa chọn cách tách',()=>{
 assert.equal(compose('').empty,true);
 const [d]=call('Đăng: chọn bài',{'Bài: đọc (đăng)':[legacy],...button('','p')},[{...legacy,status:'review',fb_post_id:''}]);assert.equal(d._skip,true);
});
test('Không mở lại bài đã đăng bằng nút viết lại hoặc đổi ảnh',()=>{
 assert.equal(call(prep,{...button('','r'),'Bài: đọc (viết lại)':[legacy]})[0].empty,true);
 assert.equal(call('Ảnh: đổi chế độ',button('','e'),[legacy])[0]._stop,true);
});
test('Không gắn dây chuyền cho lắc tay chỉ vì cùng 8 li',()=>{
 const j=compose('photo');assert.equal(j.sure_id,null);assert.equal(j.catalog_by_id[2859],undefined);
});
test('Chỉ ảnh / chỉ video: chọn đúng file, đúng thứ tự, giữ ghi chú',()=>{
 for(const mode of ['photo','video']) {
  const j=compose(mode,[...rows,{...rows[1],id:19,msg_id:'7:10',media_group:'other'}]);
  assert.deepEqual(j.media.map(x=>x.key),mode==='photo'?['file0','file1']:['file2']);assert.match(j.notes,/xà cừ/);assert.equal(j.used_keys.length,3);
 }
});

test('Tách hai nháp, duyệt riêng: ảnh có bìa đã sửa + ảnh gốc, video không lẫn ảnh',()=>{
 const j=compose('split');assert.equal(j.split_video.kind,'video');
 const copy={caption:'Lắc tay xà cừ đen, ngọc biển 8 li.\nNhắn Opalina. Giá 3tr6',video_caption:'Nhìn kỹ cánh cỏ nhé.\nGửi số đo cổ tay.',product_ids:[2859],hashtags:[]};
 const [checked]=call('Kiểm bài',{[prep]:[j]},[{choices:[{message:{content:JSON.stringify(copy)}}]}]);
 const [image]=call('Ảnh: chuẩn bị',{},[checked]);assert.match(image._prompt,/EXACTLY identical/);assert.match(image._prompt,/brand mark/);assert.equal(image._ai,true);
 const saved=call('Ảnh: ghi vào bài',{'Ảnh: chuẩn bị':[image],'Bìa: kiểm JPEG':[{_ok:true,_key:'edited/cover.jpg',_cacheKey:image._cacheKey}],'R2: lưu ảnh đã sửa':[{}]});
 assert.equal(saved.length,2);assert.notEqual(saved[0].draft_id,saved[1].draft_id);assert.notEqual(saved[0].caption,saved[1].caption);
 for(const x of saved){assert.equal(x.status,'review');assert.equal(x.product_ids,'');assert.doesNotMatch(x.caption,/3tr6|buom|2\.990\.000/);assert.match(x.caption,/\n\nGiá 3\.600\.000đ\n\n🛍 Website Opalina: https:\/\/opalina\.vn\n💬 Zalo: https:\/\/zalo\.me/);assert.doesNotMatch(x.caption,/tat\.vn/);assert.match(x.caption.split('🛍')[0],/\p{Extended_Pictographic}/u);}
 const preview=see(saved);
 assert.deepEqual(preview.map(p=>p.preview_key),['edited/cover.jpg','']);assert.match(preview[1].text,/BÀI VIDEO/);
 const route=x=>call('Đăng: danh sách media',{'Đăng: chọn bài':[x]});
 assert.deepEqual(route(saved[0]).map(x=>x.key),saved[0].image_mode==='light'?['edited/cover.jpg','file1']:['edited/cover.jpg','file0','file1']);assert.deepEqual(route(saved[1]),[{kind:'video',key:'file2'}]);
 const upload=ids=>call('FB: gom ảnh',{'Đăng: chọn bài':[saved[0]],'Đăng: danh sách media':route(saved[0])},ids.map(id=>({id})))[0];
 assert.deepEqual(upload(['a','b']).body.attached_media,[{media_fbid:'a'},{media_fbid:'b'}]);assert.equal(upload(['a'])._ok,false);assert.equal(upload(['a','a'])._ok,false);
 assert.equal(call('Soạn: tư liệu đã dùng',{'Kiểm bài':[checked]},saved).length,3);
});
test('Không dùng nút cũ, khác chat, file quá nhiều, album đang bận hoặc lỗi',()=>{
 for (const state of ['dropped','busy:D1','uploading','upload_error','D1'])assert.equal(compose('split',[{...rows[0],used_by:state},...rows.slice(1)]).empty,true);
 assert.equal(compose('split',rows.map(r=>({...r,chat_id:'9'}))).empty,true);
 const nhieu=compose('split',[...rows,{...rows[2],msg_id:'7:99',id:99,r2_key:'file9'}]);assert.equal(nhieu.split_video.key,'file2');assert.deepEqual(nhieu.luu_rieng.map(r=>r.msg_id),['7:tl6a','7:tl6v1','7:tl6v2']); // hai clip: soạn clip 1, clip 2 lưu riêng
 assert.equal(compose('split',[...rows,{...rows[2],msg_id:'7:99',id:99}]).split_video.key,'file2'); // cùng một clip gửi hai lần: chỉ dùng một
 assert.equal(notify([{...rows[0],used_by:'menu'},...rows.slice(1)]).length,0);
 assert.equal(notify([{...rows[0],used_by:'upload_error'},...rows.slice(1)])[0].bad,true);
 assert.equal(notify(rows.map(r=>({...r,created_ms:1}))).length,1);
});
test('Ảnh thuần, video thuần và chữ không buộc tách; giữ thứ tự khi ảnh về chậm',()=>{
 assert.equal(compose('',rows.slice(0,2)).media.length,2);
 assert.equal(compose('',[{...rows[0],kind:'video'}]).image_mode,'none');
 assert.deepEqual(compose('',[{...rows[0],kind:'text'}]).media,[]);
 assert.deepEqual(compose('photo',rows.map((r,i)=>({...r,media_group:'',created_ms:i}))).media.map(x=>x.key),['file0','file1']);
});
test('Đăng, lịch, đổi ảnh, viết lại đều bị chặn khi trạng thái đã đóng',()=>{
 for(const status of ['posting','posted','cancelled']){
  const r={...legacy,status,fb_post_id:'',media_json:'[]'};
  assert.equal(call('Đăng: chọn bài',{'Bài: đọc (đăng)':[r],...button('','p')},[r])[0]._skip,true);
  assert.equal(call('Bài: đặt lịch / hủy',button('1','s'),[r])[0]._skip,true);
  assert.equal(call('Ảnh: đổi chế độ',button('','e'),[r])[0]._stop,true);
  assert.equal(call(prep,{'Bài: đọc (viết lại)':[r],...button('','r')})[0].empty,true);
 }
 for(const k of ['Đăng: khóa bài','Bài: cập nhật nếu chưa đăng','Bài: ghi lịch / hủy']){
  assert.equal(nodes[k].operation,'update');assert.equal(nodes[k].matchType,'allConditions');
  assert.deepEqual(nodes[k].filters.conditions.map(c=>c.keyName),['draft_id','chat_id','status','updated_ms']);
 }
 assert.equal(nodes['Tư liệu: khóa menu'].operation,'update');assert.equal(nodes['Soạn: khóa bộ tư liệu'].operation,'update');
 assert.equal(nodes['TG: duyệt video hoặc chữ'].inlineKeyboard.rows.length,3);
 assert.match(JSON.stringify(nodes['TG: duyệt video hoặc chữ']),/\$json\.draft_id/);
 assert.equal(nodes['TG: chọn cách tách'].inlineKeyboard.rows.flatMap(r=>r.row.buttons).length,5);
});
test('Lịch và nút dùng cùng kiểm tra; không cho mở khóa lại bài lỗi bằng nút đăng cũ',()=>{
 const r={...legacy,fb_post_id:'',status:'scheduled',media_json:'[{"kind":"photo","key":"a"}]',schedule_ms:1};
 assert.equal(call('Đăng: chọn bài',{},[r])[0]._skip,false);
 const failed={...r,status:'failed'};
 for(const act of ['p','f'])assert.equal(call('Đăng: chọn bài',{'Bài: đọc (đăng)':[failed],...button('',act)},[failed])[0]._skip,act==='p');
});
test('Mọi node có đường tới từ trigger, không tham chiếu tên cũ',()=>{
 const seen=new Set();function visit(k){ if(seen.has(k))return;seen.add(k);for(const c of w.connections[k]?.main.flat()||[]) visit(c.node); }
 for(const n of w.nodes) {
  if(n.type.endsWith('Trigger')||n.type.endsWith('stickyNote'))visit(n.name);
  for(const [,ref] of JSON.stringify(n.parameters).matchAll(/\$\('([^']+)'\)/g))assert.ok(nodes[ref],ref);
  if(n.type.endsWith('.code'))new (Object.getPrototypeOf(async function(){}).constructor)(n.parameters.jsCode);
 }
 assert.deepEqual(Object.keys(nodes).filter(k=>!seen.has(k)),[]);
});

const bare=rows.map(r=>({...r,text:''}));
const message=(text,more={})=>({chat_id,kind:'text',msg_id:'7:99',text,...more});
const note=(m,all,bai=[])=>call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[m],'Ghi chú: đọc bộ':all},bai)[0];
const draft={...legacy, fb_post_id:'',status:'review',image_mode:'light',notes:rows[0].text,updated_ms:123,media_json:JSON.stringify([{kind:'photo',key:'one'},{kind:'photo',key:'two'}])};
test('Ảnh, video, album không mô tả: một câu hỏi, không soạn dù bấm nút cũ',()=>{
 for(const group of [bare,[bare[0]],[{...bare[0],kind:'video'}]]){
  const a=notify(group);assert.equal(a.length,1);assert.equal(a[0].needsBrief,true);assert.match(a[0].reply,/1–2 dòng/);
  const j=compose(group.length===3?'split':'',group);assert.equal(j.empty,true);assert.equal(j.messages,undefined);
 }
 for(const text of ['🎁', 'ok', 'viết bài', 'Noel', 'gửi bài nhé', 'https://example.com/abc'])assert.ok(notify([{...bare[0],text}])[0].needsBrief);
 assert.ok(!notify([{...bare[0],text:'https://opalina.vn/san-pham/lac-tay/'}])[0].needsBrief);
});
test('Mô tả sau album: tìm đúng bộ, không tạo nháp chữ, không nuốt album khác',()=>{
 const waiting=bare.map((r,i)=>({...r,used_by:i?'':'menu'}));const m=message(rows[0].text);
 const rec=note(m,waiting);assert.equal(rec.anchor,6);assert.equal(rec.mixed,true);assert.equal(rec.media_group,'brief:6');
 const filled=[...waiting,{...rec,id:20,used_by:''}];assert.match(compose('split',filled).notes,/xà cừ/);
 const other={...waiting[0],id:22,media_group:'second',msg_id:'7:66'};
 const hoi=note(m,[...waiting,other]);assert.equal(hoi.giu,'chon');assert.equal(hoi.ban_phim.rows.length,2);assert.equal(note({...m,so:'22',con:m.text,chac:true},[...waiting,other]).anchor,22);
 assert.equal(compose('photo',[...waiting,{...rec,id:20,media_group:'brief:22'}]).empty,true);
 assert.equal(note(message('🎄'),waiting).skip,true);assert.equal(note({...m,so:'99',con:m.text,chac:true},waiting).giu,'chon');
});
test('Viết lại chỉ mở lựa chọn, đọc hai ảnh và văn mẫu; không làm mất ID hoặc nguồn gốc',()=>{
 const pick=(arg,r=draft)=>call('Viết lại: chọn giọng',{[btn]:[{chat_id,draft_id:'D1',act:'r',arg}]},[r])[0];
 assert.equal(pick('').route,'styles');assert.equal(pick('gift').route,'rewrite');assert.equal(pick('gift',legacy).route,'stop');
 assert.equal(pick('gift',{...draft,notes:''}).route,'stop');
 const rewrite=(arg,r=draft)=>call(prep,{...button(arg,'r'),'Bài: đọc (viết lại)':[r],'Catalog: sản phẩm opalina.vn':catalog,'Thư viện: bài Opalina':[{title:{rendered:'Nét riêng từ thư viện'},excerpt:{rendered:'Cách phối cùng áo lụa.'}}]})[0];
 const j=rewrite('gift');assert.equal(j.draft_id,'D1');assert.equal(j.revision,123);assert.deepEqual(j.vision_keys,['one','two']);assert.match(j.messages[1].content,/Nét riêng từ thư viện/);assert.match(j.messages[1].content,/người nhận/);
 assert.equal(rewrite('daily',{...draft,theme:'christmas',image_mode:'event'}).theme,'light');
 assert.equal(rewrite('event',{...draft,theme:'christmas'}).theme,'christmas');
});
const kieuCo=new Set(Object.values(JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json',import.meta.url)))).flatMap(k=>(k?.kieu||[]).map(x=>x.ma))); // kiểu trang trí của mọi dịp: bài kiểm tra chạy đúng vào ngày nào cũng được
test('Bìa ghép là ảnh MỚI đăng kèm đủ ảnh gốc, đúng ở xem trước lẫn lúc đăng, không ghép video',()=>{
 const [mode]=call('Ảnh: đổi chế độ',button('','g'),[draft]);assert.match(mode.image_mode,/^pair\.[a-z]+$/);assert.ok(kieuCo.has(mode.image_mode.slice(5)),mode.image_mode);mode.image_mode='pair';
 const [plan]=call('Ảnh: chuẩn bị',{},[mode]);assert.equal(plan._pair,true);assert.equal(plan._keys.length,2);
 const m=JSON.parse(draft.media_json);m[0].edits={v3_pair_light:'pair.jpg'};
 const pair={...mode,theme:'light',media_json:JSON.stringify(m)};
 assert.equal(see([pair])[0].preview_key,'pair.jpg');
 assert.deepEqual(call('Đăng: danh sách media',{'Đăng: chọn bài':[pair]}).map(x=>x.key),['pair.jpg','one','two']);
 const text=see([pair])[0].text;assert.match(text,/đăng 3 ảnh: 1 bìa mới \+ 2 ảnh gốc/);assert.doesNotMatch(text,/CHƯA CÓ LOGO/);
 assert.equal(call('Ảnh: đổi chế độ',button('','g'),[{...draft,media_json:'[{"kind":"photo","key":"one"}]'}])[0]._stop,true);
});

test('Reply hoặc /sua giữ đúng ID, từ chối người lạ và nháp đã đóng',()=>{
 const msg=(text,more={})=>call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{text,chat:{id:7},message_id:81,from:{id:7},...more}}]})[0];
 const typed=msg('/sua D2612220818i11 Lắc tay xà cừ tặng mẹ');assert.equal(typed.act,'revise');assert.equal(typed.draft_id,'D2612220818i11');
 assert.equal(msg('Lắc tay ngọc biển',{reply_to_message:{from:{is_bot:true},text:'Đã nhận. Bộ #6 · Anh gửi thêm 1–2 dòng'}}).ref,'6');
 assert.equal(msg('Nhẫn Garnet',{reply_to_message:{from:{is_bot:true},text:'📝 BẢN NHÁP D2612220818i11'}}).act,'revise');
 assert.equal(msg('/sua D123 Lắc tay',{from:{id:9}}).act,'reply');assert.deepEqual((x=>[x.so,x.con,x.chac])(msg('/mota 6 Nhẫn Garnet')),['6','Nhẫn Garnet',true]);
 const row={...draft,notes:'',draft_id:typed.draft_id};
 assert.equal(call('Đăng: chọn bài',{'Bài: đọc (đăng)':[row],...button('','p')},[row])[0]._skip,true);
 assert.equal(call('Bài: đặt lịch / hủy',button('1','s'),[row])[0]._skip,true);
 assert.equal(call('Bài: đặt lịch / hủy',button('','x'),[row])[0].status,'cancelled');
 assert.equal(call('Viết lại: chọn giọng',{[btn]:[{...typed,act:'r',arg:'auto'}]},[row])[0].route,'rewrite');
});
test('Đề xuất bìa cần 2 ảnh đọc được, không vượt lệnh không ghép',()=>{
 const model={choices:[{message:{content:JSON.stringify({caption:'Mẫu lắc tay xà cừ.',pair_ok:true})}}]};
 for(const [suffix,seen,expected] of [['',2,'pair'],['',1,'light'],['. Không ghép',2,'light'],['. Giữ nguyên ảnh gốc',2,'original']]){
  const j=compose('photo',rows.map((r,i)=>i?r:{...r,text:r.text+suffix}));
  const [result]=call('Kiểm bài',{[prep]:[j],'Soạn: gắn ảnh':[{seen}]},[model]);assert.equal(result.image_mode.split('.')[0],expected);
 }
 const j=compose('photo');j.rewrite=true;
 assert.equal(call('Kiểm bài',{[prep]:[j]},[{}])[0]._reject,true);
});
test('Mô tả trước, ghi chú trong lúc tải, điều hướng và cache theo dịp',()=>{
 const start={...message('Bông tai Topaz tặng mẹ'),media_group:'',id:4,used_by:''};
 assert.equal(compose('split',[...bare,start]).empty,false);
 const pending=note(start,bare.map((r,i)=>i?r:{...r,used_by:'uploading',created_ms:Date.now()}));assert.equal(pending.silent,true);
 assert.equal(notify([...bare,{...pending,id:90,used_by:''}]).filter(i=>i.needsBrief).length,0);
 const row={...draft,theme:'christmas',image_mode:'pair'};
 assert.equal(call('Ảnh: chuẩn bị',{},[row])[0]._cacheKey,'v4_pair_christmas');
 assert.equal(call('Ảnh: chuẩn bị',{},[{...row,theme:'valentine'}])[0]._cacheKey,'v4_pair_valentine');
 assert.equal(w.connections['Thiếu mô tả?'].main[0][0].node,'Dash? TG: xin mô tả');
 assert.equal(w.connections['Viết lại: bước nào?'].main[0][0].node,'Dash? TG: chọn giọng');
 assert.equal(nodes['Bài: cập nhật nếu chưa đăng'].columns.value.notes,'={{ $json.notes }}');
});
test('Ghi chú cũ không áp lên bộ mới, nháp video tách chỉ tham chiếu ảnh khi viết lại',()=>{
 const oldText={...message('Bông tai cũ'),media_group:'',id:2,created_ms:1};
 assert.equal(compose('photo',[oldText,...bare.map(r=>({...r,created_ms:3600000}))]).empty,true);
 const split=compose('split');assert.deepEqual(split.split_video.referencePhotos,['file0','file1']);
 const video={...draft,media_json:JSON.stringify([split.split_video]),image_mode:'none'};
 const [j]=call(prep,{...button('gift','r'),'Bài: đọc (viết lại)':[video]});assert.deepEqual(j.vision_keys,['file0','file1']);assert.equal(j.image_mode,'none');
 assert.deepEqual(call('Đăng: danh sách media',{'Đăng: chọn bài':[video]}),[{kind:'video',key:'file2'}]);
});

test('Câu nhờ ghép/gộp ảnh làm bìa được hiểu là bìa mới, đọc được kiểu bìa',()=>{
 for(const [say,mode] of [['kết hợp mấy ảnh này làm bìa','pair'],['gộp 2 ảnh lại làm cover Noel','pair'],['làm ảnh bìa kiểu tạp chí','pair_tapchi'],['ghép ảnh bìa rực rỡ','pair_lehoi'],['Không ghép','light'],['phối cùng áo trơn','light']]){
  const j=compose('photo',rows.map((r,i)=>i?r:{...r,text:r.text+'. '+say}));const bo=j.image_mode.split('.')[0];assert.equal(bo==='event'?'light':bo,mode,say);
 }
 assert.match(call('Ảnh: đổi chế độ',button('tapchi','g'),[draft])[0].image_mode,/^pair_tapchi\.[a-z]+$/);
 assert.equal(nodes['TG: gửi bài + nút duyệt'].inlineKeyboard.rows[2].row.buttons.length,3);
});
test('Thứ tự ảnh đăng: bìa dịp lễ kèm đủ ảnh gốc, ảnh nhấn/gốc chỉ thay ảnh đầu, bài lên lịch cũ không đổi, tối đa 10',()=>{
 const post=(image_mode,edits,n=2,theme='christmas')=>call('Đăng: danh sách media',{'Đăng: chọn bài':[{...draft,image_mode,theme,media_json:JSON.stringify(Array.from({length:n},(_,i)=>({kind:'photo',key:'k'+i,...(i?{}:{edits})})))}]}).map(x=>x.key);
 assert.deepEqual(post('event',{v3_event_christmas:'c'}),['c','k0','k1']);
 assert.deepEqual(post('light',{v3_light:'c'}),['c','k1']);
 assert.deepEqual(post('original',{v3_original:'c'}),['c','k1']);
 assert.deepEqual(post('pair',{pair_christmas:'old'}),['old','k1']);
 assert.deepEqual(post('pair_lehoi',{v3_pair_christmas:'khác kiểu'}),['k0','k1']);
 const long=post('pair',{v3_pair_christmas:'c'},10);assert.equal(long.length,10);assert.deepEqual(long.slice(0,2),['c','k0']);
});
test('Model ảnh hỏng: dùng ảnh gốc có logo và báo rõ; dựng bìa hỏng: cảnh báo thiếu logo',()=>{
 const [plan]=call('Ảnh: chuẩn bị',{},[{...draft,image_mode:'event',theme:'christmas'}]);assert.equal(plan._ai,true);assert.match(plan._prompt,/EXACTLY identical/);
 const save=(r,extra)=>call('Ảnh: ghi vào bài',{'Ảnh: chuẩn bị':[structuredClone(plan)],'Bìa: kiểm JPEG':[r],...extra})[0];
 const plain=save({_ok:true,_plain:true,_why:'hết quota',_key:'goc.jpg',_cacheKey:'v3_original'},{'R2: lưu ảnh đã sửa':[{}]});
 assert.equal(plain.image_mode,'original');assert.match(plain._warn.join(),/hết quota/);
 assert.deepEqual(call('Đăng: danh sách media',{'Đăng: chọn bài':[plain]}).map(x=>x.key),['goc.jpg','two']);
 const bad=save({_ok:false,_why:'ảnh lỗi'},{});assert.match(see([bad])[0].text,/CHƯA CÓ LOGO/);
});
const KIT=JSON.parse(fs.readFileSync(new URL('../data/cover-kit.json',import.meta.url))),FONT=JSON.parse(fs.readFileSync(new URL('../data/cover-font.json',import.meta.url))),LOGO=JSON.parse(fs.readFileSync(new URL('../data/logo.json',import.meta.url)));
const art=new Function('Buffer',fs.readFileSync(new URL('../n8n/content-studio/code/dai-gia.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../n8n/content-studio/code/ve-bia.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../n8n/content-studio/code/hoa-tiet.js',import.meta.url),'utf8')+';return {HOA_TIET,buildCover,stampLogo,loadLogo,writePng,readBmp,arrange}')(Buffer);
const flat=(w,h,c)=>{const d=new Uint8Array(w*h*3);for(let i=0;i<d.length;i++)d[i]=c[i%3];return{w,h,d};};
test('Bộ vẽ bìa: tiêu đề đủ chữ, mọi dịp × kiểu × số ảnh đều dựng được, ảnh không bị cắt hay che',()=>{
 delete KIT._doc;const logo=art.loadLogo(LOGO);
 for(const [k,v] of Object.entries(KIT))for(const ch of v.title)assert.ok(ch===' '||FONT.script[ch],k+' thiếu chữ '+ch);
 const color=[1,250,3],size={2:[[600,800],[600,800]],5:[[800,600],[600,800],[700,700],[500,900],[600,600]]};
 let i=0;for(const theme of Object.keys(KIT)){const style=['','tapchi','lehoi'][i++%3],set=size[i%2?2:5];
  const c=art.buildCover(set.map(s=>flat(...s,color)),theme,style,KIT,FONT,logo);assert.deepEqual([c.w,c.h],[1080,1350]);
  let n=0;for(let p=0;p<c.d.length;p+=3)if(c.d[p]===1&&c.d[p+1]===250&&c.d[p+2]===3)n++;
  assert.ok(n>0.2*1080*1350,theme+style+' ảnh sản phẩm quá nhỏ '+n);
 }
 for(let n=2;n<=5;n++){const r=size[5].slice(0,n).map(([w,h])=>w/h),b=art.arrange(r,900,900,20);for(const [k,o] of b.o.entries()){assert.ok(Math.abs(o.w/o.h-r[k])<1e-6);assert.ok(o.x>=-1e-6&&o.y>=-1e-6&&o.x+o.w<=900.001&&o.y+o.h<=900.001);}}
});
test('Logo ảnh đơn: tránh góc có chi tiết, góc nào cũng kín thì nối dải bên dưới, không đè ảnh',()=>{
 const logo=art.loadLogo(LOGO),busy=(im,x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if((x>>2)+(y>>2)&1)im.d.fill(20,(y*im.w+x)*3,(y*im.w+x)*3+3);return im;};
 assert.equal(art.stampLogo(busy(flat(800,1000,[230,225,220]),400,600,800,1000),logo).spot,'bl');
 const all=busy(flat(800,1000,[230,225,220]),0,0,800,1000),r=art.stampLogo(all,logo);assert.equal(r.spot,'dải dưới');assert.ok(r.im.h>1000);
 assert.deepEqual(Buffer.from(r.im.d.subarray(0,800*990*3)),Buffer.from(all.d.subarray(0,800*990*3)));
});

// ===== Đăng sản phẩm lên website =====
const WEB=JSON.parse(fs.readFileSync(new URL('../data/web-standard.json',import.meta.url)));
const web=new Function(fs.readFileSync(new URL('../n8n/content-studio/code/uu-dai.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../n8n/content-studio/code/web-chuan.js',import.meta.url),'utf8')+';return {wFacts,wBuild,wCheck,wMoney}')();
const other=[{id:1,name:'Sản phẩm khác',sku:'OPL-X-1',slug:'khac',permalink:'https://opalina.vn/san-pham/khac/',description:'<p>a</p>'}];
const make=(note,ai={},cat=other)=>{const f=web.wFacts([].concat(note),WEB),warn=[],P=web.wBuild(f,ai,WEB,cat,warn);return {f,P,warn,...web.wCheck(P,f,WEB,cat,3)};};
test('Ảnh đã in sẵn logo Opalina thì không đóng thêm logo thứ hai',()=>{
 const V=new Function('Buffer',src('dai-gia.js')+src('ve-bia.js')+';return {stampLogo,loadLogo,drawLogo,doLogo,CO_LOGO}')(Buffer),logo=V.loadLogo(LOGO),nen=(w,h,c)=>{const im=flat(w,h,c);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x-w/2)**2+(y-h/2)**2<(w/5)**2)im.d.fill((x*7+y*13)%200,(y*w+x)*3,(y*w+x)*3+3);return im;};
 for(const [w,h,mau] of [[1000,1000,[250,250,250]],[900,1200,[30,40,44]],[1400,1000,[214,196,160]]]){const tron=nen(w,h,mau),r=V.stampLogo(tron,logo);assert.notEqual(r.spot,'có sẵn','ảnh trơn '+w+'x'+h);const lai=V.stampLogo(r.im,logo);assert.equal(lai.spot,'có sẵn');assert.equal(lai.im,r.im);}
 // Thẻ sản phẩm trên opalina.vn: logo nhỏ giữa phía trên, hoặc nhỏ ở góc dưới bên phải.
 for(const [x,y,ti] of [[.42,.11,.16],[.81,.9,.14],[.82,.09,.13]]){const im=nen(2000,2000,[252,252,252]);V.drawLogo(im,logo,2000*x,2000*y,2000*ti,'toi');assert.equal(V.stampLogo(im,logo).spot,'có sẵn','logo rộng '+ti);}
});
test('Web: đọc giá và dữ kiện kiểu người Việt gõ',()=>{
 for(const [s,n] of [['giá 890k',890000],['giá 3tr6',3600000],['giá 1tr250',1250000],['giá 1.178.000',1178000]])assert.equal(web.wFacts(['nhẫn garnet '+s],WEB).gia,n,s);
 const f=web.wFacts(['nhẫn garnet thiên nhiên 7 li bạc S925 xi bạch kim','giá gốc 1.473.000 giá bán 1.178.000'],WEB);
 assert.deepEqual([f.loai,f.da,f.nguon,f.li,f.gia,f.gia_ban],['nhan','GAR','tunhien','7',1473000,1178000]);assert.deepEqual(f.thieu,[]);
 assert.notEqual(web.wFacts(['Dây chuyền ngọc trai biển 8 li bạc s925 xi hồng ngọc trai giá 2990k'],WEB).da_ten,'Ruby');
});
test('Web: thiếu dữ kiện thì hỏi, không tự bịa; vàng thì từ chối',()=>{
 const f=web.wFacts(['nhẫn garnet đỏ bạc S925'],WEB);assert.match(f.thieu.join('|'),/thiên nhiên hay nhân tạo/);assert.match(f.thieu.join('|'),/li/);assert.match(f.thieu.join('|'),/giá/);
 assert.ok(web.wFacts(['nhẫn vàng 18k đính garnet thiên nhiên 7 li giá 5tr'],WEB).khong_ho_tro);
});
test('Web: dựng lại đúng tên, SKU, đường dẫn, SEO của sản phẩm mẫu',()=>{
 const {P,loi}=make('Bông tai nữ 4 cánh hoa mini moissanite trắng 4 li bạc S925 giá gốc 1.000.000 giá bán 800.000');
 assert.equal(P.slug,'bong-tai-nu-4-canh-hoa-mini-moissanite-trang-4-li-bac-s925');assert.equal(P.sku,'OPL-E4-MSW-4');assert.equal(P.danh_muc.id,22);
 assert.ok(P.seo.title.length<=60&&P.seo.desc.length<=160);assert.match(P.seo.title,/\| Opalina$/);for(const k of WEB.khung)assert.ok(P.html.includes('<h3>'+k),'thiếu mục '+k);assert.deepEqual(loi,[]);
});
test('Web: câu AI bịa giá, khuyến mãi, kim cương hoặc thẻ HTML không lọt vào bài',()=>{
 const {P}=make('nhẫn trái tim garnet thiên nhiên 7 li bạc S925 xi bạch kim giá 1178k',{ly_do:['Giảm giá 50% hôm nay','Đẹp như kim cương thật','Chỉ 500.000đ cho hôm nay','<script>alert(1)</script>','Viền tim gọn gàng, tôn viên đá ở giữa']});
 assert.doesNotMatch(P.html,/50%|500\.000|<script|như kim cương thật/);assert.match(P.html,/Viền tim gọn gàng/);
});
test('Web: trùng mẫu bị khóa; đá lạ không có phần riêng bị khóa; lắc tay vào danh mục Lắc Tay; loại chưa có danh mục bị khóa',()=>{
 const n='Bông tai nữ 4 cánh hoa mini moissanite trắng 4 li bạc S925 giá 800k',a=make(n).P;
 assert.match(make(n,{},[{id:9,name:a.name,sku:'OPL-Z-9',slug:a.slug,permalink:'https://opalina.vn/z/'}]).loi.join(),/đã có trên web/);
 assert.ok(make('nhẫn ruby thiên nhiên 6 li bạc S925 giá 2tr').loi.length);
 const lt=make('lắc tay bạc S925 ngọc trai biển 8 li giá 3tr6').P;assert.deepEqual(lt.danh_muc.ids,[21,23]);assert.equal(lt.danh_muc.ten,'Lắc Tay, Ngọc Trai');
 const la=make('lắc tay bạc S925 đính moissanite trắng 4 li giá 1tr2');assert.deepEqual(la.P.danh_muc.ids,[21]);assert.doesNotMatch(la.loi.join(),/danh mục/);assert.match(la.P.html,/href="\/lac-tay\/">lắc tay bạc S925<\/a>/);
 assert.deepEqual(make('dây chuyền bạc S925 ngọc trai biển 8 li giá 3tr6').P.danh_muc.ids,[37,23]);
 const thieu=structuredClone(WEB);thieu.loai['lac-tay'].dm=0;const f=web.wFacts(['lắc tay bạc S925 moissanite trắng 4 li giá 2tr'],thieu);assert.match(web.wCheck(web.wBuild(f,{},thieu,other,[]),f,thieu,other,3).loi.join(),/chưa có danh mục Lắc Tay/);
});
test('Web: nhẫn có size, mặt dây có mặt/dây/combo với giá cộng đúng',()=>{
 assert.equal(make('nhẫn trái tim garnet thiên nhiên 7 li bạc S925 giá 1178k').P.variations.length,WEB.size_nhan[1]-WEB.size_nhan[0]+1);
 const v=make('mặt dây chuyền hoa hồng moissanite trắng 6,5 li bạc S925 giá gốc 1250k giá bán 990k').P.variations;
 assert.deepEqual(v.map(x=>Number(x.sale_price)),[990000,266000,1256000,1256000]);assert.deepEqual(v.map(x=>Number(x.regular_price)),[1250000,295000,1545000,1545000]);
});
const pick='Web: chọn bài đăng',wrow=(o={},p={})=>{const P=make('mặt dây chuyền hoa hồng moissanite trắng 6,5 li bạc S925 giá gốc 1250k giá bán 990k').P;return {draft_id:'D9W',chat_id,status:'web_review',updated_ms:1,media_json:JSON.stringify([{key:'a.jpg',kind:'photo'},{key:'b.jpg',kind:'photo'}]),product_json:JSON.stringify({...P,loi:[],nhac:[],...p}),...o};};
const press=(act,r,c={})=>call(pick,{...button('',act),'Cấu hình':[{...cfg,webReady:true,...c}]},[r])[0];
test('Web: chỉ đăng khi chủ shop bấm, đủ điều kiện, đã nối WordPress; bấm hai lần không đăng hai lần',()=>{
 assert.equal(press('wp',wrow())._route,'post');assert.equal(press('wx',wrow())._route,'drop');
 assert.match(press('wp',wrow({},{loi:['chưa có giá']})).reply,/chưa có giá/);assert.match(press('wp',wrow(),{webReady:false}).reply,/Chưa nối WordPress/);
 assert.match(press('wp',wrow({status:'web_posting',updated_ms:Date.now()})).reply,/Đang đăng/);assert.match(press('wp',wrow({status:'web_posted',permalink:'L'})).reply,/Đã đăng rồi: L/);
 assert.equal(press('wp',wrow({chat_id:'8'}))._route,'stop');
});
test('Web: trùng SKU thì dừng, nháp dở của chính bot thì làm tiếp, WordPress từ chối thì báo, dryRun không ghi',()=>{
 const plan=(rows,c={},cu=[{}])=>call('Web: kế hoạch đăng',{[pick]:[wrow()],'Cấu hình':[{...cfg,...c}],'WP: tìm SKU':rows},cu),mine={id:5,status:'draft',meta_data:[{key:'_opalina_studio',value:'D9W'}]};
 assert.deepEqual(plan([{}]).map(x=>[x._route,x.key]),[['anh','a.jpg'],['anh','b.jpg']]);
 assert.match(plan([{id:5,name:'khác',meta_data:[]}])[0]._loi,/đã có trên web/);
 assert.deepEqual([plan([{...mine,images:[{id:1},{id:2}]}])[0]].map(x=>[x._route,x.own,x.images]),[['san_pham',5,[1,2]]]);
 assert.equal(plan([{...mine,images:[]}])[0].own,5);assert.equal(plan([{...mine,status:'publish'}])[0]._route,'xong');
 assert.match(plan([{code:'rest_forbidden',message:'Không có quyền',data:{status:401}}])[0]._loi,/WordPress từ chối/);assert.equal(plan([{}],{dryRunPost:true})[0].dry,true);
 // Đổi số li làm SKU đổi: SKU mới chưa có ai dùng, nhưng bản nháp cũ của chính bài này vẫn được cập nhật, không tạo sản phẩm thứ hai.
 assert.deepEqual([plan([{}],{},[{...mine,sku:'CU',images:[{id:1},{id:2}]}])[0]].map(x=>[x._route,x.own]),[['san_pham',5]]);
 assert.match(plan([{id:8,name:'khác',meta_data:[]}],{},[{...mine,images:[]}])[0]._loi,/đã có trên web/,'SKU mới trùng mẫu khác thì vẫn dừng');
 assert.match(plan([{}],{},[{code:'x',message:'hỏng',data:{status:500}}])[0]._loi,/WordPress từ chối/);
});
test('Web: sản phẩm luôn tạo ở nháp, đủ SEO, chữ ảnh; phân loại thiếu thì không công khai; làm tiếp không trùng',()=>{
 const row=wrow(),P=JSON.parse(row.product_json),plan=[{_route:'anh',own:0,key:'a.jpg'},{_route:'anh',own:0,key:'b.jpg'}];
 const {body}=call('Web: dựng sản phẩm',{[pick]:[row],'Web: kế hoạch đăng':plan},[{id:1},{id:2}])[0];
 assert.equal(body.status,'draft');assert.equal(body.type,'variable');assert.ok(body.images.every(i=>i.alt));assert.deepEqual(body.meta_data.map(m=>m.key),['rank_math_title','rank_math_description','rank_math_focus_keyword','_opalina_studio']);
 assert.equal(call('Web: dựng sản phẩm',{[pick]:[row],'Web: kế hoạch đăng':plan},[{id:1},{message:'quá lớn'}])[0]._ok,false);
 const base={[pick]:[row],'Web: phân loại':[{id:5,permalink:'L'}]},V=P.variations;
 const merged=call('Web: ghép phân loại',base,[{id:50,sku:V[0].sku},{id:51,sku:'THUA'}])[0].body;
 assert.deepEqual([merged.create.length,merged.update.map(x=>x.id),merged.delete],[V.length-1,[50],[51]]);
 const ok=V.map((v,i)=>({id:i+1,...v}));assert.equal(call('Web: kiểm phân loại',base,[{create:ok}])[0]._ok,true);assert.equal(call('Web: kiểm phân loại',base,[{create:ok.slice(1)}])[0]._ok,false);
});
test('Web: đăng xong thì gắn giá và link vào bài Facebook đang chờ duyệt, bài đã đăng thì không đụng',()=>{
 const k={status:'web_posted',permalink:'https://opalina.vn/san-pham/x/',product_ids:'5'},fb={draft_id:'D9',chat_id,status:'review',fb_post_id:'',product_ids:'',caption:'Chào\n\n🛍 opalina.vn\n☎ Hotline'};
 const go=o=>call('Web: gắn link bài FB',{'Web: kết quả':[k],[pick]:[wrow()]},[{...fb,...o}])[0];
 assert.match(go({}).caption,/Chào\n\nGiá 990\.000đ \(mặt dây, giá gốc 1\.250\.000đ, giảm 20%, tiết kiệm 260\.000đ\)\n\n🛍 Xem mẫu này trên web: https:\/\/opalina\.vn\/san-pham\/x\/\n💬/);assert.equal(go({status:'posted'})._fb,false);assert.equal(go({status:'scheduled'})._fb,false);
});
test('Skill Hermes chép đúng prompt ảnh đang chạy, có đủ 3 skill trong bộ cài',()=>{
 const sk=fs.readFileSync(new URL('../hermes/skills/opalina-event-visual/SKILL.md',import.meta.url),'utf8'),blocks=sk.split(/^```.*\n/m).filter((_,i)=>i%2).map(b=>b.trim());
 const head=blocks.find(b=>b.startsWith('Retouch')),light=blocks.find(b=>b.startsWith('Art direction: one')),event=blocks.find(b=>b.startsWith('Art direction: a finished'));
 for(const [mode,art] of [['light',light],['event',event]]){const [p]=call('Ảnh: chuẩn bị',{},[{draft_id:'D1',chat_id,image_mode:mode,theme:'christmas',media_json:JSON.stringify([{key:'a',kind:'photo'}])}]);
  const scene=p._prompt.match(/Background and styling: (.*?)\. Balance/)[1];assert.equal(p._prompt,head.replace('<SCENE>',scene).replace('<ART DIRECTION> ',art+' '),mode);}
 const inst=fs.readFileSync(new URL('../hermes/install.sh',import.meta.url),'utf8');for(const s of fs.readdirSync(new URL('../hermes/skills/',import.meta.url)))assert.match(inst,new RegExp('for s in .*'+s));
});
test('Skill viết content chép đúng đề bài và bộ trang trí đang chạy',async()=>{
 const {noiDung}=await import('./gen-fb-skill.mjs'),rd=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
 assert.equal(rd('hermes/skills/opalina-fb-content/references/de-bai-n8n.md'),noiDung(),'chạy node scripts/gen-fb-skill.mjs');assert.equal(rd('hermes/skills/opalina-event-visual/references/theme-kit.json'),rd('data/theme-kit.json'));
});
test('Logo đọc được trên mọi nền bìa: tương phản tối thiểu 4,5:1',()=>{
 const lin=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4,L=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const logo=art.loadLogo(LOGO),avg=v=>{const s=[0,0,0];let n=0;for(let p=0;p<v.rgba.length;p+=4)if(v.rgba[p+3]>200){n++;for(let k=0;k<3;k++)s[k]+=v.rgba[p+k];}return s.map(x=>x/n);};
 const low=[];for(const [t,v] of Object.entries(KIT)){if(t==='_doc')continue;for(const [tone,bg] of [['sang',v.dark[0]],['toi',v.light[1]]]){const [a,b]=[L(avg(logo[tone])),L(hex(bg))].sort((x,y)=>y-x),r=(a+.05)/(b+.05);if(r<4.5)low.push(t+' '+tone+' '+r.toFixed(1));}}
 assert.deepEqual(low,[]);
});

// ===== Giá, ưu đãi, kênh mua hàng, kho mẫu =====
const src=f=>fs.readFileSync(new URL('../n8n/content-studio/code/'+f,import.meta.url),'utf8');
const L=new Function('THEME_KIT','cfg',src('uu-dai.js')+src('bai.js')+src('gio.js')+src('dai-gia.js')+src('kieu.js')+src('sua-bai.js')+';return {cungMon,docUuDai,dongUuDai,chiUuDai,khoaUuDai,thayUuDai,gopUuDai,capNhatUd,dungBai,docMeta,docNgayGio,gioChu,tenUuDai,NHAN_UU_DAI,tach,dsKieu,timKieu,datKieu,kieuTuChon,tenKieu,nutSua,themPct}')(KIT,cfg);
const ALL=async(name,data={},input=[],helpers={})=>{const ctx={'Cấu hình':[cfg],...data};const $=k=>({isExecuted:k in ctx,...items(ctx[k]||[])});const F=Object.getPrototypeOf(async function(){}).constructor;return (await new F('$','$input',nodes[name].jsCode).call({helpers},$,{all:()=>input,first:()=>input[0]})).map(i=>i.json);};
test('Luật giá anh Thái chốt 22/12: giá gõ là giá khách trả, phần trăm gõ là phần trăm in ra, giá gốc suy ngược',()=>{
 for(const [s,ten,thu,goc,giam] of [
  ['sale 30% 3tr','SALE',3000000,4290000,30],['giá 3tr, giảm 30%','SALE',3000000,4290000,30],['Sales 30%, 3.000.000đ','SALE',3000000,4290000,30],['giá 3tr đang sale 30%','SALE',3000000,4290000,30],
  ['3tr 30%','SALE',3000000,4290000,30],['30% 3tr6','SALE',3600000,5150000,30],['3tr6 30%','SALE',3600000,5150000,30],['3tr6 -30%','SALE',3600000,5150000,30],['3tr giảm 30','SALE',3000000,4290000,30],['3tr6-30%','SALE',3600000,5150000,30],['3tr6 - 30%','SALE',3600000,5150000,30],['3tr - 30%','SALE',3000000,4290000,30],['3tr30%','SALE',3000000,4290000,30],['3tr (30%)','SALE',3000000,4290000,30],['3,6tr 30%','SALE',3600000,5150000,30],['3 triệu 600 nghìn 30%','SALE',3600000,5150000,30],['3600k off 30%','SALE',3600000,5150000,30],['3600000 30%','SALE',3600000,5150000,30],['890 30%','SALE',890000,1272000,30],['30% 3600','SALE',3600000,5150000,30],['3TR 30 %','SALE',3000000,4290000,30],['thu về 3tr giảm 30%','SALE',3000000,4290000,30],['giá thu về 3tr6, off 30%','SALE',3600000,5150000,30],['3tr 25/12 30%','SALE',3000000,4290000,30],['3 củ 30%','SALE',3000000,4290000,30],['350k 30%','SALE',350000,500000,30],['tiết kiệm 900k giá 3tr','SALE',3000000,3900000,23],['3tr 25/12','',3000000,0,0],
 
  ['siêu khuyến mãi 50% 990k','SIÊU KHUYẾN MÃI',990000,1980000,50],['ngày đôi 1-1 sale 20% 2tr5','NGÀY ĐÔI 1.1',2500000,3130000,20],['tri ân khách hàng 10% 5tr','TRI ÂN KHÁCH HÀNG',5000000,5560000,10],['tạ ơn 30% 3tr','MÙA TẠ ƠN',3000000,4290000,30],
  ['flash sale 25% 1tr250 đến hết 25/12','FLASH SALE',1250000,1670000,25],['giá gốc 3tr9 còn 3tr','SALE',3000000,3900000,23],['giá 3tr giảm 500k','SALE',3000000,3500000,14],['nhãn “Quà cuối năm” 20% 2tr','QUÀ CUỐI NĂM',2000000,2500000,20],
  ['hot 3tr','HOT',3000000,0,0],['giá 3tr6','',3600000,0,0],['bạc 92,5% giá 3tr','',3000000,0,0],['quà tri ân thầy cô, nhẫn bạc','',0,0,0],['nhẫn vàng 18k giá 5tr','',5000000,0,0],
 ]){const u=L.docUuDai([s]);assert.deepEqual([u.ten,u.thu,u.goc,u.giam],[ten,thu,goc,giam],s);
  const v=L.docUuDai([L.dongUuDai(u)]);assert.deepEqual([v.ten,v.thu,v.goc,v.den],[u.ten,u.thu,u.goc,u.den],'đọc lại '+s);}
 assert.equal(L.docUuDai(['sale 30% 3tr','bỏ sale']).giam,0);assert.equal(L.docUuDai(['sale 30% 3tr','bỏ sale']).thu,3000000);
 assert.equal(L.docUuDai(['sale 30% 3tr','ẩn giá']).thu,0);assert.equal(L.docUuDai(['sale 30% 3tr','giá 2tr']).goc,2860000);
 assert.match(L.docUuDai(['sale 30%']).nhac.join(),/chưa có giá/);assert.match(L.docUuDai(['giá 3tr và 4tr']).nhac.join(),/nhiều giá/);assert.match(L.docUuDai(['nhẫn giá 3tr'],{price:2000000}).nhac.join(),/Web đang bán/);
 const w=web.wFacts(['nhẫn garnet thiên nhiên 7 li bạc S925 sale 30% 3tr'],WEB);assert.deepEqual([w.gia,w.gia_ban],[4290000,3000000]);
 // Giá gốc làm tròn lên: mức giảm in ra không bao giờ cao hơn mức giảm thật, sai lệch dưới 1 điểm
 for(let thu=1e6;thu<9e6;thu+=370000)for(const p of [5,7,12,15,20,25,30,33,40,50]){const u=L.docUuDai([thu+' '+p+'%']),that=(u.goc-u.thu)*100/u.goc;assert.deepEqual([u.thu,u.giam],[thu,p]);assert.ok(that>=p&&that<p+1,thu+' '+p);}
 // Tiết kiệm nhiều thì in to số tiền, ít thì in to phần trăm
 assert.deepEqual(['3tr 30%','350k 30%','2tr 20%','1tr9 20%','giảm 300k giá 2tr'].map(s=>L.docUuDai([s]).to),['tien','pct','tien','pct','tien']);
 // Gõ ba con số không khớp nhau thì không in phần trăm
 const ba=L.docUuDai(['giá gốc 4tr2 còn 3tr giảm 30%']);assert.equal(L.docUuDai([L.gopUuDai(L.docUuDai(['nhãn “Quà cuối năm” 15% 1tr8']),'giá gốc 4tr2 còn 3tr giảm 30%')]).giam,0);assert.deepEqual([ba.giam,ba.tiet_kiem],[0,1200000]);assert.match(ba.nhac.join(),/không phải 30%/);
 // Bài soạn theo luật cũ được tính lại khi mở
 const cu={ma:'sale',ten:'SALE',icon:'🔥',thu:3000000,goc:3900000,giam:23,pct:30,bot:0,tiet_kiem:900000,den:''},moi=L.capNhatUd(cu);assert.deepEqual([moi.goc,moi.giam,moi.tiet_kiem,moi.to],[4290000,30,1290000,'tien']);
});
const bai=(o={})=>({draft_id:'D1i1',chat_id,status:'review',theme:'christmas',image_mode:'pair',product_ids:'',product_json:'[]',notes:'Lắc tay bạc S925 xà cừ đen\nsale 30% 3tr',schedule_ms:0,fb_post_id:'',permalink:'',updated_ms:5,created_ms:1,media_json:JSON.stringify([{kind:'photo',key:'one',edits:{}},{kind:'photo',key:'two'}]),...o});
const coMeta=(o={},m={})=>{const r=bai(o),{nhac,...ud}=L.docUuDai(r.notes),M={v:1,goc:'D1i1',than:'Câu mở.\n\nThân bài.',the:['#Opalina'],ud,uk:L.khoaUuDai(ud),cau:'Dịp đẹp để tặng.',giong:'auto',ls:[],...m};return {...r,meta_json:JSON.stringify(M),caption:L.dungBai(M,r,cfg)};};
const nhanh=(act,row,o={},x={})=>call('Bài: sửa nhanh',{[btn]:[{chat_id,act,draft_id:row.draft_id,arg:'',brief:'',...o}],'Sửa: đọc bài':[row],...x})[0];
test('Bài Facebook: ưu đãi in đầu bài bằng hai giá, đúng 30% anh gõ, số tiền lớn in to; kênh mua hàng lấy từ Cấu hình',()=>{
 const c=coMeta().caption;assert.match(c,/^🔥 SALE GIÁNG SINH · GIẢM NGAY 1\.290\.000đ\n💰 Chỉ còn 3\.000\.000đ \(giá gốc 4\.290\.000đ, giảm 30%\)\n\nDịp đẹp để tặng\.\n\nCâu mở\./);assert.doesNotMatch(c,/23%|3\.900/);
 assert.match(coMeta({notes:'Nhẫn bạc\n350k 30%'}).caption,/^🔥 SALE GIÁNG SINH · GIẢM 30%\n💰 Chỉ còn 350\.000đ \(giá gốc 500\.000đ, tiết kiệm 150\.000đ\)/);
 assert.match(c,/🛍 Website Opalina: https:\/\/opalina\.vn\n💬 Zalo: https:\/\/zalo\.me\/0935231818\n\n#Opalina$/);assert.doesNotMatch(c,/tat\.vn/);
 const r=bai({product_json:JSON.stringify([{id:1,name:'A',link:'https://opalina.vn/san-pham/a/'}])});assert.match(L.dungBai(L.docMeta(coMeta()),r,cfg),/🛍 Xem mẫu này trên web: https:\/\/opalina\.vn\/san-pham\/a\//);
 assert.doesNotMatch(L.dungBai(L.docMeta(coMeta()),r,{...cfg,linkTrongBai:false}),/https?:/);
 const that=new Function('$',nodes['Cấu hình'].jsCode)(()=>({isExecuted:false}))[0].json;
 for(const l of ['https://opalina.vn','https://shopee.vn/opalina.vn','https://t.me/opalinasell_bot?start=rF8C9QF2K','https://zalo.me/0935231818'])assert.ok(that.kenh.some(k=>k.bat&&k.link===l),l);
 assert.match(src('00-cau-hinh.js'),/kenh:\s*\[[^\]]*\]/,'script đẩy giữ được danh sách kênh khi không có dấu ] trong dòng kênh');
});
test('Nút website luôn có ở bản nháp ảnh sau mọi thao tác và khớp trạng thái bài web; bài hẹn giờ, bài trong kho có bộ nút riêng',()=>{
 const r=coMeta(),W=(status,o={})=>({draft_id:'D1i1W',chat_id,status,meta_json:JSON.stringify({v:1,goc:'D1i1',fb:'D1i1',fbn:r.notes}),...o}),nhan=w=>{const p=see([r],[r],w)[0];return [p.web_label,p.web_cb];};
 for(const src of [[r],[{...r,_revision:5}],[]])assert.equal(see([r],src)[0].web_label,'🌐 Soạn bài website');
 assert.deepEqual(nhan({}),['🌐 Soạn bài website','w|D1i1|D1i1']);assert.deepEqual(nhan(W('web_review')),['🌐 Xem bài website','wv|D1i1W']);assert.match(nhan(W('web_need'))[0],/thiếu tin/);assert.match(nhan(W('web_posted'))[0],/Đã có trên web/);
 assert.deepEqual(nhan(W('web_review',{meta_json:JSON.stringify({fbn:'cũ'})})),['🌐 Cập nhật bài web','w|D1i1|D1i1']);
 assert.equal(see([r])[0].kb,'anh');assert.equal(see([{...r,status:'scheduled',schedule_ms:Date.UTC(2026,11,25,13)}])[0].kb,'hen');assert.match(see([{...r,status:'scheduled',schedule_ms:Date.UTC(2026,11,25,13)}])[0].text,/ĐANG HẸN GIỜ 20:00 25\/12/);assert.equal(see([{...r,status:'posted'}])[0].kb,'kho');
 for(const n of ['TG: gửi bài + nút duyệt','TG: bài đang hẹn giờ','TG: bài trong kho'])assert.match(JSON.stringify(nodes[n].inlineKeyboard),/web_label/,n);
 const mat=call('Xem trước: bài',{...button('','o')},[{}])[0];assert.equal(mat._mat,true);assert.equal(see([mat])[0].kb,'bao');
});
test('Mọi nút trong workflow đều có đường xử lý và lời đáp, dữ liệu nút không quá 64 byte',()=>{
 const acts=new Set();for(const n of w.nodes)for(const m of JSON.stringify(n.parameters).matchAll(/['"`]([a-z][a-z0-9]{0,2})\|/g))acts.add(m[1]);
 const sw=JSON.stringify(nodes['Nút gì?'].rules);for(const a of acts){assert.ok(sw.includes('\\"'+a+'\\"'),'thiếu đường cho nút '+a);const [x]=call(btn,{'Cấu hình':[{...cfg,route:'btn',cq:{id:'1',data:a+'|D1|x',from:{id:7},message:{chat:{id:7}}}}]});assert.notEqual(x.answer,'OK','thiếu lời đáp '+a);}
 assert.ok(['km','z','kn','v','u','k','kl','kx','wv','sd'].every(a=>acts.has(a)));assert.ok(acts.has('tt'));
 const goc='D2612221154i12345',big=call('Kho: dựng trang',{[btn]:[{chat_id,draft_id:goc,arg:'nhap:9:lắc tay bạc s925 xà cừ đen ngọc trai biển'}]},[])[0];for(const [k,v] of Object.entries(big))if(k.startsWith('c_'))assert.ok(Buffer.byteLength(v)<=64,v);
 const p=see([{...coMeta(),draft_id:goc,meta_json:JSON.stringify({v:1,goc,ls:[]})}])[0];for(const v of [p.web_cb,p.kho_cb])assert.ok(Buffer.byteLength(v)<=64);
});
test('Đổi ưu đãi từ menu hoặc bằng một dòng trả lời: không viết lại bài, giữ thân bài, bìa có khóa riêng, giữ bản cũ',()=>{
 const r=coMeta(),a=nhanh('km',r,{brief:'flash sale 20% 2tr đến 31/12'}),A=L.docMeta(a);
 assert.equal(a._route,'anh');assert.equal(a._revision,5);assert.match(a.caption,/^⚡ FLASH SALE · GIẢM NGAY 500\.000đ\n💰 Chỉ còn 2\.000\.000đ .* · đến hết 31\/12\n\nCâu mở\./);assert.equal(A.uk,'flash-2500-2000t20-3112');assert.equal(A.ls.length,1);assert.equal(a.notes,'Lắc tay bạc S925 xà cừ đen\nflash sale 2.000.000đ giảm 20% đến 31/12');
 assert.equal(L.docMeta(nhanh('km',r,{arg:'p20'})).ud.goc,3750000);assert.equal(L.docMeta(nhanh('km',r,{arg:'sieu'})).ud.ten,'SIÊU KHUYẾN MÃI');assert.equal(L.docMeta(nhanh('km',r,{arg:'sieu'})).ud.thu,3000000);
 const t=nhanh('km',r,{arg:'tat'});assert.match(t.caption,/\n\nGiá 3\.000\.000đ\n\n/);assert.equal(L.docMeta(t).uk,'');assert.doesNotMatch(nhanh('km',r,{arg:'an'}).caption,/\d{3}đ/);
 assert.match(nhanh('km',coMeta({notes:'Lắc tay bạc'}),{arg:'p20'}).reply,/Đã nhớ giảm 20%[\s\S]*gõ giá thu về/);assert.match(nhanh('km',r).reply,/BẢN NHÁP D1i1/);
 assert.equal(nhanh('km',coMeta({theme:'light'}),{arg:'doi'}).theme,'double');assert.equal(nhanh('km',coMeta({theme:'christmas'}),{arg:'doi'}).theme,'christmas');
 assert.equal(nhanh('km',{...r,status:'scheduled'},{arg:'p20'})._route,'xem');
 // Đổi giá trên bài trong kho: tự tạo bản nháp mới có giá mới, bản cũ giữ nguyên
 for(const status of ['posted','saved','cancelled']){const k=nhanh('km',{...r,status,fb_post_id:status==='posted'?'9':''},{brief:'2tr 20%'});assert.equal(k._revision,null);assert.notEqual(k.draft_id,r.draft_id);assert.deepEqual([k.status,k.fb_post_id,L.docMeta(k).ud.thu,L.docMeta(k).ud.goc],['review','',2000000,2500000]);}
 // bản nháp cũ chưa có meta_json vẫn đổi được
 const cu=bai({notes:'Lắc tay bạc S925',caption:'🖤 Câu cũ.\n\nThân cũ.\n\n🛍 opalina.vn\n☎ Hotline 07 · Zalo 09\n#Opalina #LacTay'}),n=nhanh('km',cu,{brief:'sale 30% 3tr'});assert.match(n.caption,/^🔥 SALE GIÁNG SINH · GIẢM NGAY 1\.290\.000đ\n.*\n\n🖤 Câu cũ\.\n\nThân cũ\.\n\n🛍 Website/);assert.match(n.caption,/#Opalina #LacTay$/);
});
test('Bản trước, dùng lại, gỡ lịch: không mất bản nào, bản gốc không đổi',()=>{
 const r=coMeta(),a={...nhanh('km',r,{brief:'hot 2tr'}),updated_ms:9},z=nhanh('z',a);assert.equal(z.caption,r.caption);assert.equal(z.notes,r.notes);assert.equal(L.docMeta(z).ls.length,1);
 const zz=nhanh('z',{...z,updated_ms:10});assert.equal(zz.caption,a.caption);assert.equal(nhanh('z',r)._route,'xem');
 let q=r;for(let i=1;i<9;i++)q=nhanh('km',q,{brief:'giá '+i+'tr'});assert.equal(L.docMeta(q).ls.length,5);
 for(const status of ['posted','saved','scheduled','cancelled','review']){const k=nhanh('kn',{...r,status,fb_post_id:'9',permalink:'x',schedule_ms:7});assert.match(k.draft_id,/^D\d{10}c\d{4}$/);assert.deepEqual([k.status,k.fb_post_id,k.permalink,k.schedule_ms,k._revision,L.docMeta(k).goc],['review','','',0,null,'D1i1']);}
 const u=nhanh('u',{...r,status:'scheduled',schedule_ms:7});assert.deepEqual([u.status,u._cu,u.schedule_ms,u._revision],['review','scheduled',0,5]);
 // giá web mới nhất khi dùng lại, và mẫu vừa lên web thì có link
 const s=nhanh('kn',{...coMeta({notes:'Nhẫn garnet'}),status:'posted',product_ids:'5',product_json:JSON.stringify([{id:5,name:'N',price:1000000,link:'https://opalina.vn/n'}])},{},{'Sửa: giá web':[{id:5,permalink:'https://opalina.vn/n',is_in_stock:false,prices:{price:'1200000',regular_price:'1500000'}}]});assert.match(s.caption,/Giá 1\.200\.000đ \(giá gốc 1\.500\.000đ/);assert.match(s._warn.join(),/HẾT HÀNG/);
 assert.match(nhanh('kn',r,{},{'Sửa: đọc bài web':[{status:'web_posted',product_ids:'8',permalink:'https://opalina.vn/x',product_json:JSON.stringify({name:'X',regular:3900000,sale:3000000})}]}).caption,/Xem mẫu này trên web: https:\/\/opalina\.vn\/x/);
});
test('Kho mẫu: lưu hai lần không trùng, tìm theo tên, lật trang vòng, bỏ khỏi kho không xóa bài',()=>{
 const luu=(row,act='kl')=>call('Kho: chụp bản lưu',{[btn]:[{chat_id,act,draft_id:row.draft_id}]},[row])[0],r=coMeta({},{ls:[{than:'cũ'}]}),a=luu(r);
 assert.equal(a.draft_id,luu({...r,updated_ms:99}).draft_id);assert.notEqual(a.draft_id,luu(nhanh('km',r,{arg:'p20'})).draft_id);assert.deepEqual([a.status,L.docMeta(a).tu,L.docMeta(a).ls.length],['saved','D1i1',0]);assert.match(a.draft_id,/^D1i1k\d{5}$/);
 assert.equal(luu(r,'kx')._ok,false);const x=luu({...r,status:'posted'},'kx');assert.ok(L.docMeta(x).an>1e12);assert.equal(x.status,'posted');
 const mau=i=>({...a,draft_id:'D'+i+'k1',updated_ms:i,notes:i===3?'Nhẫn garnet đỏ':'Lắc tay bạc',meta_json:JSON.stringify({...L.docMeta(a),goc:i===2?'D1i1':'Dkhac',an:i===6})}),trang=(arg,goc='')=>call('Kho: dựng trang',{[btn]:[{chat_id,draft_id:goc,arg}]},[1,2,3,4,5,6].map(mau));
 const t=trang('luu:0','D1i1');assert.deepEqual(t.map(x=>x.draft_id||x.loai),['D2k1','D5k1','D4k1','D3k1','nav']);assert.match(t[4].text,/5 bản, trang 1\/2/);assert.equal(t[4].c_sau,'k|D1i1|luu:1');assert.equal(t[4].c_truoc,'k|D1i1|luu:1');
 assert.deepEqual(trang('luu:1').map(x=>x.draft_id||x.loai),['D1k1','nav']);assert.deepEqual(trang('luu:0:nhan garnet').map(x=>x.draft_id||x.loai),['D3k1','nav']);assert.match(trang('dang:0')[0].text,/Chưa có bài nào/);
});
test('Trả lời bản nháp: hiểu đúng đổi giá, hẹn giờ hay sửa lời; lệnh kho, lịch, mở lại bài',()=>{
 const doc=(text,quote)=>{const [m]=call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:9,text,...(quote?{reply_to_message:{from:{is_bot:true},text:quote}}:{})}}]});const [b]=call(btn,{'Cấu hình':[{...cfg,route:'msg'}],'TG: đọc tin':[m]});return b?[b.act,b.draft_id,b.arg]:[m.act];};
 const q='📝 BẢN NHÁP D2612221154i21\n…';assert.deepEqual(doc('sale 30% 3tr',q),['km','D2612221154i21','']);assert.deepEqual(doc('bỏ sale',q),['km','D2612221154i21','']);assert.deepEqual(doc('25/12 20:00',q),['s','D2612221154i21','']);assert.deepEqual(doc('viết vui hơn, nhắc quà cho mẹ',q),['r','D2612221154i21','auto']);assert.deepEqual(doc('giá 3tr','🌐 BÀI WEB D2612221154i21W'),['w','D2612221154i21W','']);
 assert.deepEqual(doc('/kho lắc tay'),['k','','luu:0:lắc tay']);assert.deepEqual(doc('/lich'),['k','','hen:0']);assert.deepEqual(doc('/xem D1i1'),['v','D1i1','']);assert.deepEqual(doc('/xem D1i1W'),['wv','D1i1W','']);assert.deepEqual(doc('sale 30% 3tr'),['note']);assert.deepEqual(doc('sale 30% 3tr','👆 Ảnh bìa (ảnh nhấn) · D1i1'),['km','D1i1','']);assert.deepEqual(doc('/khoo'),['reply']);assert.deepEqual(doc('viết vui','📂 Bộ #5'),['note']);
 const now=Date.UTC(2026,11,22,6),g=s=>{const t=L.docNgayGio(s,now);return t?new Date(t+7*3600e3).toISOString().slice(0,16):null;};assert.equal(g('25/12 20:00'),'2026-12-25T20:00');assert.equal(g('9h sáng 1/1'),'2027-01-01T09:00');assert.equal(g('20h30 mai'),'2026-12-23T20:30');assert.equal(g('30/2 9h'),null);assert.equal(g('lắc tay 8 li 20h'),null);
 const lich=(o,row={})=>call('Bài: đặt lịch / hủy',{[btn]:[{chat_id,draft_id:'D1i1',arg:'',...o}]},[{...coMeta(),...row}])[0],mai=new Date(Date.now()+7*3600e3+2*86400e3).toISOString().slice(0,10).replace(/-/g,'');
 const c=lich({act:'sd'});assert.equal(c.o.length,6);assert.ok(c.o.every(x=>/^s\|D1i1\|20\d{10}$/.test(x[1])));assert.equal(lich({act:'s',arg:mai+'2000'}).status,'scheduled');assert.match(lich({act:'s',arg:'202001012000'}).reply,/đã qua/);assert.match(lich({act:'s',brief:'lúc nào đó'}).reply,/Chưa hiểu/);assert.equal(lich({act:'x'}).c1,'kn|D1i1');
});
test('Viết lại: lời nhắn ngắn giữ mô tả, giá, kiểu bìa cũ; mô tả mới thay mô tả cũ nhưng không làm mất giá',()=>{
 const viet=(brief,row=coMeta())=>call(prep,{[btn]:[{chat_id,act:'r',draft_id:'D1i1',arg:'auto',brief}],'Bài: đọc (viết lại)':[row],'Catalog: sản phẩm opalina.vn':catalog})[0];
 const a=viet('viết vui hơn');assert.equal(a.notes,'Lắc tay bạc S925 xà cừ đen\nsale 30% 3tr\nviết vui hơn');assert.equal(a.image_mode,'pair');assert.equal(a.theme,'christmas');assert.match(a.messages[1].content,/VỪA YÊU CẦU, làm đúng: viết vui hơn/);assert.match(a.messages[1].content,/ƯU ĐÃI ĐÃ XÁC NHẬN: SALE GIÁNG SINH, có giảm giá/);
 const b=viet('Nhẫn garnet đỏ 7 li');assert.equal(L.docUuDai(b.notes).goc,4290000);assert.doesNotMatch(b.notes,/xà cừ/);assert.equal(viet('sale ngày đôi 1-1, viết gọn').theme,'double');
 const kq=o=>call('Kiểm bài',{[prep]:[a]},[{choices:[{message:{content:JSON.stringify({caption:'Câu mới. 🖤\n\nGiảm ngay 30% hôm nay.\n\nNhắn mình nhé.',uu_dai:'Mua quà lúc này vừa đẹp.',hashtags:[],...o})}}]}])[0],k=kq({}),K=L.docMeta(k);
 assert.doesNotMatch(k.caption,/Giảm ngay 30%/);assert.match(k.caption,/GIẢM NGAY 1\.290\.000đ[\s\S]*Mua quà lúc này vừa đẹp\.\n\nCâu mới/);assert.deepEqual([K.goc,K.ls.length,K.ls[0].than],['D1i1',1,'Câu mở.\n\nThân bài.']);
 // Luật không đọc được thì lấy số AI đọc và báo để kiểm
 const chu=viet('đổi lời',coMeta({notes:'Lắc tay bạc S925, ba triệu, bớt ba mươi phần trăm'})),x=call('Kiểm bài',{[prep]:[chu]},[{choices:[{message:{content:JSON.stringify({caption:'A 🖤',km:{nhan:'',phan_tram:30,gia:3000000}})}}]}])[0];assert.match(x.caption,/GIẢM NGAY 1\.290\.000đ/);assert.match(x._warn.join(),/AI đọc giúp/);
});
test('Bìa có ưu đãi: dải giá nằm ngoài ảnh, đủ chữ, đổi giá không gọi lại model ảnh, hỏng một bản thì không ghi hai lần',async()=>{
 const art2=new Function('Buffer',src('dai-gia.js')+src('ve-bia.js')+src('hoa-tiet.js')+';return {buildCover,addDeal,loadLogo}')(Buffer),logo=art2.loadLogo(LOGO),color=[1,250,3],u=L.docUuDai(['sale 30% 3tr đến 31/12']),deal={...u,nhan:'SALE GIÁNG SINH'};
 for(const x of L.NHAN_UU_DAI)for(const ch of x[1]+' 0123456789.,%-·đến hết tiết kiệm')assert.ok(ch===' '||FONT.sans[ch],'thiếu chữ '+ch);
 for(const style of ['','tapchi','lehoi'])for(const d of [deal,{...L.docUuDai(['hot']),nhan:'HOT'},{...L.docUuDai(['hot 2tr']),nhan:'HOT'}]){const set=[[600,800],[800,600],[700,700]].map(s=>flat(...s,color)),dem=c=>{let n=0;for(let p=0;p<c.d.length;p+=3)if(c.d[p]===1&&c.d[p+1]===250&&c.d[p+2]===3)n++;return n;};const c=art2.buildCover(set,'christmas',style,KIT,FONT,logo,d);assert.deepEqual([c.w,c.h],[1080,1350]);assert.ok(dem(c)>0.2*1080*1350);
  let y0=0;for(let p=0;p<c.d.length;p+=3)if(c.d[p]===1&&c.d[p+1]===250&&c.d[p+2]===3)y0=Math.floor(p/3/1080);assert.ok(y0<(style==='tapchi'?1084:1054),style+' ảnh chạm dải giá');}
 const im=flat(1000,1200,[9,8,7]),b=art2.addDeal(im,deal,deal.nhan,FONT);assert.ok(b.h>1300);assert.deepEqual(Buffer.from(b.d.subarray(0,1000*1200*3)),Buffer.from(im.d));
 const r=coMeta({image_mode:'event'}),[p]=call('Ảnh: chuẩn bị',{},[r]);assert.deepEqual([p._ai,p._noi,p._cacheKey],[true,false,'v3_event_christmas_usale-4290-3000t30']);
 const m=JSON.parse(r.media_json);m[0].edits={v3_event_christmas:'nen.jpg'};const [p2]=call('Ảnh: chuẩn bị',{},[{...r,media_json:JSON.stringify(m)}]);assert.deepEqual([p2._ai,p2._noi,p2._keys],[false,true,['nen.jpg']]);
 const jpg=Buffer.alloc(6000);jpg[0]=255;jpg[1]=216;const kiem=n=>ALL('Bìa: kiểm JPEG',{'Ảnh: chuẩn bị':[p],'Bìa: dựng':[{ok:true,base:true},{ok:true,base:false}]},Array.from({length:2},(_,i)=>({json:{},...(i<n?{binary:{data:{}}}:{})})),{getBinaryDataBuffer:async()=>jpg});
 const hai=await kiem(2);assert.deepEqual(hai.map(x=>x._cacheKey),['v3_event_christmas','v3_event_christmas_usale-4290-3000t30']);assert.deepEqual((await kiem(1)).map(x=>x._ok),[false]);
 const [g]=call('Ảnh: ghi vào bài',{'Ảnh: chuẩn bị':[p],'Bìa: kiểm JPEG':hai,'R2: lưu ảnh đã sửa':[{},{}]});assert.equal(Object.keys(JSON.parse(g.media_json)[0].edits).length,2);assert.equal(see([g])[0].preview_key,hai[1]._key);
 assert.equal(call('Đăng: danh sách media',{'Đăng: chọn bài':[g]})[0].key,hai[1]._key);
});
test('Bài web và bài Facebook dùng chung thông tin: đổi giá ở Facebook thì bài web soạn lại theo giá mới',()=>{
 const fb=coMeta({notes:'Nhẫn garnet thiên nhiên 7 li bạc S925 giá 2tr\nsale 30% 3tr'}),old={draft_id:'D1i1W',chat_id,status:'web_review',notes:'Nhẫn garnet thiên nhiên 7 li bạc S925 giá 2tr\nxi bạch kim',updated_ms:1,meta_json:JSON.stringify({v:1,goc:'D1i1',fb:'D1i1',fbn:'Nhẫn garnet thiên nhiên 7 li bạc S925 giá 2tr'})};
 const [f]=call('Web: tìm bài FB',{[btn]:[{chat_id,draft_id:'D1i1W',arg:''}]},[old]);assert.deepEqual([f.goc,f.fb_id],['D1i1','D1i1']);assert.deepEqual(call('Web: tìm bài FB',{[btn]:[{chat_id,draft_id:'D9c1',arg:'D1i1'}]},[{}])[0].fb_id,'D9c1');
 const [x]=call('Web: chuẩn bị',{[btn]:[{chat_id,act:'w',draft_id:'D1i1',arg:'D1i1'}],'Web: tìm bài FB':[f],'Web: đọc bài FB':[fb],'Web: đọc bài web':[old],'Web: sản phẩm hiện có':other});
 assert.equal(x.draft_id,'D1i1W');assert.match(x.notes,/xi bạch kim\nsale 30% 3tr$/);assert.deepEqual([x._facts.gia,x._facts.gia_ban],[4290000,3000000]);assert.equal(JSON.parse(x.meta_json).fbn,fb.notes);
 assert.equal(call('Web: mở bài đã soạn',button('','wv'),[{...old,product_json:'{}'}])[0]._route,'xem');assert.equal(call('Web: mở bài đã soạn',button('','wv'),[{}])[0]._route,'bao');
});

// ===== Đợt 22/12 chiều: gõ thẳng vào bài đang mở, luật giá mới, kiểu trang trí theo dịp =====
const NOW=Date.now(),focus=(id,viec='',cu=60e3)=>({id:900,chat_id,msg_id:'7:focus',kind:'focus',text:id,media_group:viec,used_by:'focus',created_ms:NOW-cu});
// Đi đúng đường của tin gõ thẳng: đọc tin → ghép ghi chú → đọc nút. Trả {act,id,arg,brief} hoặc {reply}.
const go=(text,{f,bai:ds=[],inbox=[]}={})=>{const [m]=call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:77,text}}]});if(m.act!=='note')return {act:m.act,reply:m.reply};
 const [n]=call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[m],'Ghi chú: đọc bộ':[...inbox,...(f?[f]:[])]},ds);if(n.act!=='revise')return {reply:n.reply||'',skip:n.skip,anchor:n.anchor};
 const [b]=call(btn,{'Cấu hình':[{...cfg,route:'msg'}],'TG: đọc tin':[m],'Ghi chú: ghép đúng bộ':[n]});return {act:b.act,id:b.draft_id,arg:b.arg,brief:b.brief};};
test('Ảnh anh Thái gửi 22/12: gõ thẳng “3tr 30%”, “30% 3tr6”, “3tr6 30%, quà giáng sinh rực rỡ” sau ♻️ Dùng lại hoặc menu 💸 là vào đúng bài đang mở',()=>{
 const r=coMeta({draft_id:'D2612221448c1234',notes:'Bông tai bạc S925 đính ngọc trai biển',updated_ms:NOW-50e3});r.meta_json=JSON.stringify({...L.docMeta(r),ud:null,uk:''});
 for(const viec of ['xem','km','km:p30','v'])for(const t of ['3tr 30%','30% 3tr6','3tr6 30%, quà giáng sinh rực rỡ','giảm 30% giá 3tr6','3tr6 -30%']){
  const b=go(t,{f:focus(r.draft_id,viec),bai:[r]});assert.equal(b.id,r.draft_id,viec+' '+t);assert.ok(['km','r'].includes(b.act),viec+' '+t+' '+JSON.stringify(b));assert.ok(!b.reply);
  if(b.act==='km'){const k=nhanh('km',r,{brief:b.brief}),u=L.docMeta(k).ud,thu=/6/.test(t)?3600000:3000000;assert.equal(k._route,'anh');assert.deepEqual([u.thu,u.giam],[thu,30]);assert.match(k.caption,thu===3000000?/GIẢM NGAY 1\.290\.000đ[\s\S]*giá gốc 4\.290\.000đ, giảm 30%/:/GIẢM NGAY 1\.550\.000đ[\s\S]*giá gốc 5\.150\.000đ, giảm 30%/);}}
 // chỉ giá và mức giảm thì không gọi model viết lại
 for(const t of ['3tr 30%','30% 3tr6'])assert.equal(go(t,{f:focus(r.draft_id,'km'),bai:[r]}).act,'km');
 // câu có thêm yêu cầu nội dung: viết lại, giá vẫn vào bài
 const c=go('3tr6 30%, quà giáng sinh rực rỡ',{f:focus(r.draft_id,'xem'),bai:[r]});assert.equal(c.act,'r');
 const j=call(prep,{[btn]:[{chat_id,act:'r',draft_id:r.draft_id,arg:'auto',brief:c.brief}],'Bài: đọc (viết lại)':[r],'Catalog: sản phẩm opalina.vn':[]})[0],u=L.docUuDai(j.notes);assert.deepEqual([u.thu,u.goc,u.giam],[3600000,5150000,30]);assert.equal(j.theme,'christmas');assert.match(j.image_mode,/^pair_lehoi/);
});
test('Bấm 30% khi bài chưa có giá rồi chỉ gõ “3tr”: nhớ 30%, không hỏi lại; bấm trả lời hay gõ thẳng đều như nhau',()=>{
 const r=coMeta({notes:'Lắc tay bạc',updated_ms:NOW-1e3});r.meta_json=JSON.stringify({...L.docMeta(r),ud:null});const hoi=nhanh('km',r,{arg:'p30'});assert.match(hoi.reply,/Đã nhớ giảm 30%/);
 const a=go('3tr',{f:focus('D1i1','km:p30'),bai:[r]});assert.deepEqual([a.act,a.brief],['km','30% 3tr']);
 const [m]=call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:9,text:'3tr',reply_to_message:{from:{is_bot:true},text:hoi.reply}}}]});assert.deepEqual([m.nut,m.draft_id,m.brief],['km','D1i1','30% 3tr']);
 const u=L.docMeta(nhanh('km',r,{brief:a.brief})).ud;assert.deepEqual([u.thu,u.goc,u.giam],[3000000,4290000,30]);
 // từ đó chỉ gõ một con số thì giữ con số kia
 const k=nhanh('km',r,{brief:'3tr 30%'});assert.deepEqual((u=>[u.thu,u.goc,u.giam])(L.docMeta(nhanh('km',k,{brief:'3tr6'})).ud),[3600000,5150000,30]);assert.deepEqual((u=>[u.thu,u.goc,u.giam])(L.docMeta(nhanh('km',k,{brief:'40%'})).ud),[3000000,5000000,40]);
});
test('Gõ thẳng: bộ ảnh mới hơn thì là mô tả bộ ảnh, mô tả mẫu khác không đè bài đang mở, bài web nhận đúng, câu lạc đề không làm mất bài',()=>{
 const r=coMeta({updated_ms:NOW-9e5}),moi=bare.map((x,i)=>({...x,used_by:i?'':'menu',created_ms:NOW-1e3}));
 assert.equal(go('Lắc tay bạc S925 xà cừ đen giá 3tr6',{f:focus('D1i1','xem',9e5),bai:[r],inbox:moi}).anchor,6);
 assert.equal(go('3tr 30%',{f:focus('D1i1','xem',1e3),bai:[r],inbox:moi.map(x=>({...x,created_ms:NOW-9e6}))}).act,'km');
 assert.ok(!go('Nhẫn bạc S925 đính garnet thiên nhiên 7 li giá 1tr2',{f:focus('D1i1','xem'),bai:[r]}).act);
 assert.equal(go('Lắc tay bạc S925 xà cừ đen 3tr 30%',{f:focus('D1i1','km'),bai:[r]}).act,'km');
 assert.equal(go('viết vui hơn, nhắc quà cho mẹ',{f:focus('D1i1','xem'),bai:[r]}).act,'r');assert.deepEqual((b=>[b.act,b.arg])(go('trang trí bánh chưng bánh tét',{f:focus('D1i1','xem'),bai:[r]})),['tt','banhtet']);assert.equal(go('25/12 20:00',{f:focus('D1i1','xem'),bai:[r]}).act,'s');
 assert.match(go('ok em',{f:focus('D1i1','xem'),bai:[r]}).reply,/BẢN NHÁP D1i1/);assert.match(go('3tr 30%',{}).reply,/Chưa có bài nào đang mở/);assert.match(go('3tr 30%',{f:focus('D9','xem'),bai:[r]}).reply,/Không tìm thấy bài D9/);
 assert.deepEqual((b=>[b.act,b.id])(go('thiên nhiên, 7 li, giá 1tr2',{f:focus('D1i1W','web'),bai:[r]})),['w','D1i1W']);
 // chưa có dòng focus (bài soạn trước bản cập nhật): lấy bản nháp mới nhất trong ngày
 assert.equal(go('3tr 30%',{bai:[{...r,updated_ms:NOW-3e6},{...r,draft_id:'D0',updated_ms:NOW-7e6}]}).id,'D1i1');assert.match(go('3tr 30%',{bai:[{...r,updated_ms:NOW-40*3600e3}]}).reply,/Chưa có bài nào/);
 const nho=(n,j)=>call('Nhớ: bài đang mở?',{[n]:[j]})[0];assert.deepEqual((x=>[x.msg_id,x.text,x.used_by])(nho('Xem trước: chuẩn bị',{chat_id,draft_id:'D1i1',kb:'anh'})),['7:focus','D1i1','focus']);assert.equal(nho(btn,{chat_id,act:'km',draft_id:'D1i1',arg:'p30'}).media_group,'km:p30');assert.equal(nho(btn,{chat_id,act:'k',draft_id:'D1i1',arg:''}),undefined);
});
test('Bài soạn theo luật giá cũ: mở ra, đổi ảnh, đăng đều ra số mới, không còn 23% hay 3.900.000đ',()=>{
 const r=coMeta(),M=JSON.parse(r.meta_json);M.ud={ma:'sale',ten:'SALE',icon:'🔥',dip:'',thu:3000000,goc:3900000,giam:23,tiet_kiem:900000,den:'',pct:30,bot:0};M.uk='sale-3900-3000';
 const cu={...r,meta_json:JSON.stringify(M),caption:r.caption.replace('GIẢM NGAY 1.290.000đ','GIẢM 23%').replace(/\(.*?\)/,'(giá niêm yết 3.900.000đ, tiết kiệm 900.000đ)')};
 const v=nhanh('v',cu);assert.equal(v._route,'anh');assert.equal(L.docMeta(v).uk,'sale-4290-3000t30');
 for(const t of [v.caption,see([cu])[0].text])assert.doesNotMatch(t,/23%|3\.900\.000/);assert.match(see([cu])[0].text,/4\.290\.000đ/);
 const dang=(r,act='p')=>call('Đăng: chọn bài',{'Bài: đọc (đăng)':[r],[btn]:[{chat_id,act,draft_id:'D1i1'}]},[r])[0];assert.match(dang(cu).reply,/cách tính giá cũ[\s\S]*\/xem D1i1/);assert.equal(dang(coMeta())._skip,false);
 const hen=call('Đăng: chọn bài',{},[{...cu,status:'scheduled',schedule_ms:1}])[0];assert.match(hen.caption,/GIẢM NGAY 1\.290\.000đ/);
});
test('Kiểu trang trí theo dịp: mỗi dịp lễ lớn có từ 3 kiểu, bản nháp mới tự xoay kiểu, đọc đúng tên kiểu, không nhầm tên mẫu',()=>{
 const TK=JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json',import.meta.url)));
 const L2=new Function('THEME_KIT','cfg',src('uu-dai.js')+src('bai.js')+src('gio.js')+src('dai-gia.js')+src('kieu.js')+src('sua-bai.js')+';return {timKieu,dsKieu,kieuTuChon,datKieu,tenKieu,nutSua}')(TK,cfg);
 for(const [th,v] of Object.entries(TK)){if(th==='_doc')continue;const ds=L2.dsKieu(th);assert.equal(ds.length,6,th);assert.equal(new Set(ds.map(k=>k.ma)).size,6);for(const k of ds){assert.ok(art.HOA_TIET[k.ma]||/^(thong|trang|sen|hoa|la|nen|phaohoa|sao|hoahong|bangiao)/.test(k.ma)||k.ma,th+k.ma);assert.ok(Buffer.byteLength('tt|D2612221154c12345|'+k.ma)<=64);assert.ok(Buffer.byteLength(k.ten)<=60);}
  if(v.kieu)for(const k of v.kieu)assert.ok(k.ten&&k.scene&&k.tu?.length,th+' '+k.ma+' thiếu dữ liệu');}
 for(const th of ['tet','thantai','christmas','midautumn','valentine','women83','women2010','teacher','newyear','mother','vulan','national','reunify','thattich','double','blackfriday','thanksgiving','culture'])assert.ok(TK[th].kieu.length>=3,th);
 const tet=new Set(Array.from({length:40},(_,i)=>L2.kieuTuChon('D26122211'+i+'i1','tet')));assert.ok(tet.size>=5,'xoay '+[...tet]);
 for(const [t,ma,th] of [['trang trí bánh chưng bánh tét','banhtet','tet'],['kiểu dân gian ngày Tết','dangian','tet'],['đổi nền hoa mai hoa đào','maidao','tet'],['trang trí không khí Tết hoa mai','maidao','tet'],['nền dải ngọc trai','ngoctrai','light'],['trang trí bông tuyết','tuyet','light'],['trang trí lồng đèn ông sao','ongsao','midautumn']]){const k=L2.timKieu(t,'light');assert.deepEqual([k?.ma,k?.theme,!k?.chi===false],[ma,th,true],t);assert.equal(L2.nutSua('D1',t,NOW)[0],'tt',t);}
 for(const t of ['ngọc trai','trái tim','hoa hồng','nhẫn hoa hồng bạc S925','dây chuyền hoa mai đính đá','mặt trái tim ngọc trai'])assert.equal(L2.timKieu(t,'light'),null,t);
 const tt=arg=>call('Ảnh: đổi chế độ',{[btn]:[{chat_id,act:'tt',draft_id:'D1i1',arg}]},[bai()])[0];const menu=tt('');assert.equal(menu.o.length,6);const ch=tt('banhtet');assert.deepEqual([ch.theme,ch.image_mode],['tet','pair.banhtet']);
 const sale=call('Ảnh: đổi chế độ',{[btn]:[{chat_id,act:'tt',draft_id:'D1i1',arg:'banhtet'}]},[coMeta()])[0];assert.match(sale.caption,/^🔥 SALE TẾT · GIẢM NGAY/);assert.match(sale._warn.join(),/viết cho dịp Giáng sinh/);
});
test('Bìa: mọi dịp × mọi kiểu trang trí vẽ được, có dải giá, không đè lên ảnh sản phẩm; mọi chữ trên bìa có trong bộ chữ',()=>{
 const TK=JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json',import.meta.url))),logo=art.loadLogo(LOGO),color=[1,250,3],L3=new Function('THEME_KIT','cfg',src('uu-dai.js')+src('bai.js')+src('gio.js')+src('dai-gia.js')+src('kieu.js')+';return {dsKieu}')(TK,cfg);
 const u=L.docUuDai(['3tr 30%']);let i=0;const xong=new Set();
 for(const th of Object.keys(KIT).filter(t=>t!=='_doc'))for(const k of L3.dsKieu(th)){if(xong.has(k.ma)&&!(TK[th].kieu||[]).includes(k))continue;xong.add(k.ma);const style=['','tapchi','lehoi'][i++%3];
  const c=art.buildCover([flat(600,800,color),flat(800,600,color)],th,style,KIT,FONT,logo,u,k.ma);assert.deepEqual([c.w,c.h],[1080,1350],th+k.ma);let n=0;for(let p=0;p<c.d.length;p+=3)if(c.d[p]===1&&c.d[p+1]===250&&c.d[p+2]===3)n++;assert.ok(n>.17*1080*1350,th+'.'+k.ma+' ảnh nhỏ '+n);}
 for(const m of Object.keys(art.HOA_TIET))assert.ok(xong.has(m),'họa tiết không dịp nào dùng: '+m);
});
test('Tin Telegram gửi dạng HTML có thoát ký tự: tên bot có dấu gạch dưới, dấu <, &, * không làm hỏng tin; bài Facebook giữ nguyên chữ',()=>{
 for(const n of w.nodes.filter(n=>n.type==='n8n-nodes-base.telegram')){const p=n.parameters;if(['file','callback'].includes(p.resource)||p.operation&&!['sendMessage','editMessageText'].includes(p.operation)){assert.ok(!p.additionalFields?.parse_mode,n.name);continue;}assert.equal(p.additionalFields?.parse_mode,'HTML',n.name);assert.match(p.text,/replace\(\/&\/g, '&amp;'\)\.replace\(\/<\/g/,n.name);}
 const kenh=[{ma:'tele',bat:true,icon:'🤖',chu:'Đặt hàng Telegram',link:'https://t.me/opalinasell_bot?start=x'}];assert.match(L.dungBai(L.docMeta(coMeta()),bai(),{...cfg,kenh}),/https:\/\/t\.me\/opalinasell_bot\?start=x/);
});

// ===== Rà kho (/don) và chặn gửi trùng =====
const NG=86400e3, GIU={bo:30,rac:7,chu:60,nhap:60}, NAY=Date.UTC(2027,1,1,3), cach=n=>NAY-n*NG;
const gocA=['inbox/2026/12/7-56.jpg','inbox/2026/12/7-57.jpg'], bia=(id,k)=>'edited/2026/12/'+id+'-'+k+'.jpg';
const baiKho=(draft_id,status,ngay,them={})=>({draft_id,chat_id:'7',status,theme:'christmas',image_mode:'pair_lehoi',product_json:'[]',notes:'',caption:'x',created_ms:cach(ngay),updated_ms:cach(ngay),
  media_json:JSON.stringify(gocA.map((key,i)=>({key,kind:'photo',mime:'image/jpeg',...(i?{}:{edits:{v3_pair_lehoi_christmas:bia('D1','lehoi'),v3_pair_light:bia('D1','light')}})}))),meta_json:JSON.stringify({v:1,goc:'D1',than:'x',the:[],ud:null,uk:'',cau:'',giong:'auto',ls:[]}),...them});
const tep=(Key,ngay=50,Size=1000,ETag='"'+Key+'"')=>({Key,Size:String(Size),LastModified:new Date(cach(ngay)).toISOString(),ETag});
const KHO=[...gocA,bia('D1','lehoi'),bia('D1','light')].map(k=>tep(k));
const donKho=(posts,inbox=[],files=KHO)=>{const f=new Function('$','$input',nodes['Dọn: báo cáo'].jsCode.replace(/const cfg = \$\('Cấu hình'\)[\s\S]*$/,'')+'\nreturn {raKho,chuRaKho};')();const o=f.raKho({posts,inbox,files,now:NAY,giu:GIU});return {...o,chu:f.chuRaKho(o,NAY)}};
test('Rà kho: bài đã hủy dùng chung ảnh với bài đã đăng thì ảnh vẫn được giữ',()=>{
 const o=donKho([baiKho('D1','cancelled',45),baiKho('D2','posted',44),baiKho('D3','review',44)]);
 assert.equal(o.giu.n,3);assert.deepEqual(o.ds.map(x=>[x.key,x.nhom]),[[bia('D1','light'),'thu']]);assert.deepEqual(o.baiHet,['D1']);assert.equal(o.thieu.length,0);
 const het=donKho([baiKho('D1','cancelled',45)]);assert.equal(het.giu.n,0);assert.equal(het.het.n,4);assert.equal(het.het.nhom.huy.n,4);
});
test('Rà kho: mọi trạng thái còn sống và trạng thái lạ đều giữ; chưa đủ 30 ngày thì chưa dọn',()=>{
 for(const st of ['review','scheduled','posting','posted','failed','saved','web_need','web_review','web_posting','web_posted','web_draft','web_failed','kieu_moi'])assert.equal(donKho([baiKho('D1',st,400)]).giu.n,3,st);
 assert.equal(donKho([baiKho('D1','cancelled',29)]).het.n,0);assert.equal(donKho([baiKho('D1','cancelled',31)]).het.n,4);assert.equal(donKho([baiKho('D1','web_cancelled',31)]).het.n,4);
 // hạn tính theo lần dùng muộn nhất; file vừa ghi trong 24 giờ thì bỏ qua
 assert.equal(donKho([baiKho('D1','cancelled',90),baiKho('D2','cancelled',5)]).het.n,0);assert.equal(donKho([baiKho('D1','cancelled',90)],[],gocA.map(k=>tep(k,0.5))).het.n,0);
});
test('Rà kho: bài đã đăng bỏ khỏi kho chỉ dọn ảnh, giữ dòng; tính từ lúc bấm bỏ',()=>{
 const m=an=>({meta_json:JSON.stringify({v:1,goc:'D1',than:'x',the:[],ud:null,uk:'',cau:'',ls:[],an})});
 const o=donKho([baiKho('D1','posted',200,m(cach(40)))]);assert.equal(o.het.nhom.an.n,4);assert.deepEqual(o.baiHet,[]);
 assert.equal(donKho([baiKho('D1','posted',200,m(cach(10)))]).het.n,0);assert.equal(donKho([baiKho('D1','posted',200,m(false))]).giu.n,3);
 assert.deepEqual(donKho([baiKho('D1','saved',200,m(cach(40)))]).baiHet,['D1']);assert.equal(donKho([baiKho('D1','review',2,m(true))]).giu.n,3);
});
test('Rà kho: tư liệu, chữ cũ, chạy thử, file mồ côi, nháp bỏ quên, thiếu file',()=>{
 const tin=(id,kind,used_by,ngay,r2_key='',chat='7')=>({id,msg_id:chat+':'+id,chat_id:chat,kind,used_by,r2_key,created_ms:cach(ngay)}), k=n=>'inbox/2026/12/7-'+n+'.jpg';
 const o=donKho([baiKho('D2','posted',70),baiKho('D9','review',61),baiKho('Dt','review',9,{chat_id:'test',media_json:JSON.stringify([{key:'inbox/test/1.jpg',kind:'photo'}])})],
  [tin(1,'photo','D2',70,k(1)),tin(2,'photo','',3,k(2)),tin(3,'video','dropped',31,k(3)),tin(4,'text','D2',61),tin(5,'text','D2',59),tin(6,'focus','focus',99),tin(7,'photo','Dt',9,'inbox/test/1.jpg','test'),tin(8,'photo','upload_error',8,k(8)),tin(9,'photo','error_menu',8,k(9))],
  [...KHO.slice(0,3),tep(k(1),70),tep(k(2),3),tep(k(3),31),tep(k(8),8),tep(k(9),8),tep('inbox/test/1.jpg',9),tep('edited/2026/12/Dx.jpg',9),tep('edited/2026/12/Dy.jpg',6),tep('khac/x.jpg',90)]);
 assert.deepEqual(Object.fromEntries(o.ds.map(x=>[x.key.split('/').pop(),x.nhom+(x.den<=NAY?'!':'')])),{'7-1.jpg':'khongchon!','7-2.jpg':'chuasoan','7-3.jpg':'bo!','7-8.jpg':'loi!','7-9.jpg':'chuasoan','1.jpg':'test!','Dx.jpg':'mocoi!','Dy.jpg':'mocoi'});
 assert.equal(o.tinHet,1);assert.deepEqual(o.quen,['D9']);assert.deepEqual(o.baiHet,['Dt']);assert.equal(o.thieu.length,0);assert.equal(o.tong.n,11);
 const t=donKho([baiKho('D2','posted',5)],[],KHO.slice(1));assert.deepEqual(t.thieu,['D2']);assert.match(t.chu,/thiếu file trong kho: D2/);
 const tr=donKho([baiKho('D2','posted',5)],[],[...KHO,tep(k(5),2,777,'"a"'),tep(k(6),2,777,'"a"'),tep(k(7),2,778,'"a"')]);assert.deepEqual(tr.trung,{n:1,b:777});
});
test('Rớt mạng thoáng qua: tải file Telegram và lưu R2 tự thử lại trước khi báo lỗi',()=>{
 for(const k of ['TG: tải file','Tư liệu: lưu R2','R2: lưu ảnh đã sửa']){const n=w.nodes.find(n=>n.name===k);assert.deepEqual([n.retryOnFail,n.maxTries,n.onError],[true,3,'continueRegularOutput'],k);}
 // Đăng Facebook và tạo sản phẩm web thì không bao giờ tự thử lại (tránh đăng trùng)
 for(const n of w.nodes)if(/^(FB|WP): /.test(n.name))assert.ok(!n.retryOnFail,n.name);
});
test('Rà kho: nghi ngờ thì dừng, và báo cáo luôn nói rõ chưa xóa gì',()=>{
 assert.match(donKho([baiKho('D1','posted',5),baiKho('D2','cancelled',99,{media_json:'{hỏng'})]).chu,/DỪNG GIỮA CHỪNG\nBài D2 .*chưa xóa gì/s);
 assert.match(donKho([]).loi,/rỗng/);
 const bc=(list,them={},posts=[{...baiKho('D1','cancelled',45),updated_ms:Date.now()-45*NG}])=>call('Dọn: báo cáo',{'Cấu hình':[{...cfg,giuNgay:GIU,notifyChatIds:['7','8']}],'Dọn: đọc bài':posts,'Dọn: đọc tư liệu':[{}],...them},list);
 assert.match(bc([{Key:'inbox/2026/12/a.jpg',Size:'1'},{error:'AccessDenied'}])[0].reply,/Không đọc được danh sách file trên R2 \(AccessDenied\)/);
 assert.deepEqual(bc(KHO).map(x=>x.chat_id),['7','8']);const [d,...x]=bc(KHO,{'TG: đọc tin':[{chat_id:'5'}]});assert.equal(d.chat_id,'5');assert.equal(x.length,0);assert.match(d.reply,/Bot chưa xóa gì/);assert.ok(d.reply.length<4000);
 assert.equal(bc(KHO.slice(0,3),{},[{...baiKho('D1','posted',0),updated_ms:Date.now()}]).length,0); // tuần không có gì: im lặng
 // Bản này không được có node nào xóa file hay xóa dòng
 assert.deepEqual(w.nodes.filter(n=>/delete|remove/i.test(String(n.parameters.operation||''))).map(n=>n.name),[]);
 assert.equal(call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:1,text:'/don'}}]})[0].act,'don');
});
test('Gửi lại ảnh cũ: dùng file đã có, đồ thử và đồ thật không lẫn nhau',()=>{
 const co=(goc,bam,co)=>{const it=goc.map(j=>({json:j,binary:{data:1}}));const f=new Function('$','$input',nodes['Tư liệu: có sẵn chưa?'].jsCode);return f(k=>({all:()=>k==='Tư liệu: gắn thông tin'?it:bam.map(json=>({json}))}),{all:()=>co.map(json=>({json}))})};
 const g=(k,ok=true)=>({ok,r2_key:k}), [a]=co([g('inbox/2027/01/7-9.jpg')],[{ma_file:'aa'}],[{id:5,ma_file:'aa',r2_key:'inbox/2026/12/7-5.jpg'},{id:2,ma_file:'aa',r2_key:'inbox/2026/12/7-2.jpg'},{}]);
 assert.deepEqual([a.json.co_san,a.json.r2_key,a.json.ma_file,!!a.binary],[true,'inbox/2026/12/7-2.jpg','aa',true]);
 assert.equal(co([g('inbox/2027/01/7-9.jpg')],[{ma_file:'aa'}],[{id:1,ma_file:'aa',r2_key:'inbox/test/1.jpg'}])[0].json.co_san,false);
 assert.deepEqual([co([g('inbox/2027/01/7-9.jpg')],[{error:'x'}],[{id:1,ma_file:'',r2_key:'inbox/2026/12/1.jpg'}])[0].json].map(j=>[j.co_san,j.r2_key,j.ma_file]),[[false,'inbox/2027/01/7-9.jpg','']]);
 const hai=co([g('inbox/test/8.jpg'),g('inbox/test/9.jpg')],[{ma_file:'aa'},{ma_file:'bb'}],[{id:1,ma_file:'aa',r2_key:'inbox/test/1.jpg'}]);assert.deepEqual(hai.map(x=>[x.json.co_san,x.json.r2_key]),[[false,'inbox/test/8.jpg'],[false,'inbox/test/9.jpg']]);
 const cu=rows.map((r,i)=>({...r,id:i+1,msg_id:'7:9'+i,media_group:'cu',used_by:'D2612221154i21'})),m=group=>call(ack,{'TG: đọc tin':[rows[0]]},group)[0].reply;
 assert.match(m([...cu,...rows]),/Bộ này đã gửi trước đây, bot dùng lại file cũ.*\/xem D2612221154i21/);assert.match(m([cu[0],...rows]),/1 file trong bộ/);assert.match(m([...cu,...cu.map((r,i)=>({...r,id:r.id+cu.length,msg_id:'7:8'+i,used_by:'dropped'})),...rows.map(r=>({...r,id:r.id+50}))]),/\/xem D2612221154i21/,'gửi rồi bỏ một lần vẫn chỉ đúng thiết kế cũ');assert.doesNotMatch(m(rows),/🔁/);
});
// ===== Lệnh từ dashboard content.opalina.vn =====
const LENH=JSON.parse(fs.readFileSync(new URL('../data/lenh-web.json',import.meta.url)));delete LENH._doc;
const ra=n=>(w.connections[n]?.main||[]).map(o=>(o||[]).map(c=>c.node)), dashCfg=(act,o={})=>({'Cấu hình':[{...cfg,route:'btn',dash:{ma:'m1',act,id:'D1a',arg:'',chu:'',rev:5,chat:'7',...o}}]});
test('Web: mỗi lệnh trong danh sách đều có đường chạy trong bot; lệnh lạ dừng ngay',()=>{
 const mach=nodes['Nút gì?'].rules.values.map(r=>r.conditions.conditions[0].leftValue).join('\n');
 for(const [act,L] of Object.entries(LENH)){const arg=act==='s'?'202612252000':act==='r'?'gift':act==='tt'?'maidao':act==='cd'?'newyear':act==='dg'?'kinh':act==='wc'?'21,23':act==='wn'?'mfk2ab1c.9xz':act==='wh'?'mfk2ab1c':act==='wr'?'mfk2ab1c.ok':'';const id=L.bai==='web'?'D1aW':'D1a',[r]=call(btn,dashCfg(act,{id,arg,chu:L.chu?'chữ kèm':''}));assert.deepEqual([r.act,r.draft_id,r.arg,r.chat_id,r.user_id],[act,id,arg,'7','web'],act);assert.ok(mach.includes('"'+act+'"'),act+' chưa có trong Nút gì?');}
 for(const [act,o] of [['wp',{}],['wd',{}],['wx',{}],['p',{id:'D1aW'}],['x',{id:'D1aW'}],['w',{arg:'../x'}],['wp',{id:'D1aW',arg:'D2'}],['c',{}],['x0',{}],['constructor',{}],['p',{arg:'1'}],['x',{chu:'a'}],['tt',{arg:'a|b'}],['s',{}],['x',{id:'../1'}],['x',{chat:''}],['wn',{id:'D1aW'}],['wn',{arg:'mfk2ab1c'}],['wh',{id:'D1aW'}],['wr',{id:'D1aW'}],['wr',{id:'D1aW',arg:'mfk2ab1c'}],['wn',{id:'D1aW',arg:'mfk2ab1c|x'}],['wt',{id:'D1aW'}]])assert.equal(call(btn,dashCfg(act,o)).length,0,act+JSON.stringify(o));
});
test('Web: không lệnh nào nhắn Telegram, trừ tin bài đã đăng hay đăng lỗi',()=>{
 const di=new Set(['Nút gì?']),q=['Nút gì?'];while(q.length)for(const k of ra(q.pop()).flat())if(!di.has(k)){di.add(k);q.push(k);}
 const gui=w.nodes.filter(n=>di.has(n.name)&&/\.telegram$/.test(n.type)&&!['TG: đáp nút','TG: kênh báo','TG: chuyển xong'].includes(n.name)&&!/^TG: (chọn mẫu|sửa menu|bảng tệp|sửa bảng tệp|danh mục|sửa danh mục) /.test(n.name)).map(n=>n.name).concat('Chọn mẫu: mấy nút?','Xoay: mấy nút?','Tệp: mấy hàng?','Danh mục: đi đâu?');assert.ok(gui.length>8);
 for(const [ten,cua] of [['TG: chọn mẫu ','Chọn mẫu: mấy nút?'],['TG: sửa menu ','Xoay: mấy nút?'],['TG: bảng tệp ','Tệp: mấy hàng?'],['TG: sửa bảng tệp ','Tệp: mấy hàng?'],['TG: danh mục ','Danh mục: đi đâu?'],['TG: sửa danh mục ','Danh mục: đi đâu?']])for(const n of w.nodes.filter(n=>n.name.startsWith(ten)))assert.deepEqual(Object.keys(w.connections).filter(k=>ra(k).flat().includes(n.name)),[cua],n.name);
 for(const g of gui){const cha=Object.keys(w.connections).filter(k=>ra(k).flat().includes(g));assert.deepEqual(cha.filter(c=>di.has(c)&&!c.startsWith('Dash? ')&&!gui.includes(c)),[],g+' chưa có cửa Dash?');for(const c of cha.filter(c=>c.startsWith('Dash? '))){assert.deepEqual(ra(c)[1],[g],c);assert.ok(ra(c)[0].length&&ra(c)[0].every(k=>k==='Dash: kết quả'||!gui.includes(k)),c);}}
 // Lượt chuyển chiến dịch mở từ web thì node Chuyển: tính không soạn tin (test-xoay.mjs), nên chỉ được nhận tin từ Chuyển: tin.
 assert.deepEqual(Object.keys(w.connections).filter(k=>ra(k).flat().includes('TG: chuyển xong')),['Chuyển: tin']);
 for(const n of w.nodes.filter(n=>n.name.startsWith('Dash? ')))assert.match(JSON.stringify(n.parameters),/Đăng: kết quả/,n.name);
 // Kênh báo chung cố ý không có cửa: chỉ nhận từ năm node tin báo, không nhận câu trả lời của từng nút
 assert.deepEqual(Object.keys(w.connections).filter(k=>ra(k).flat().includes('Kênh báo: tin')).sort(),['Bản sửa: báo kênh','Gợi ý: tin','Web: tin báo','Xoay: tin báo','Đăng: tin báo'].sort());
});
test('Web: bài đã đổi so với bản đang xem thì mọi lệnh đều dừng; lệnh Telegram không bị ảnh hưởng',()=>{
 const r={draft_id:'D1a',chat_id:'7',status:'review',updated_ms:9,media_json:'[]',meta_json:'{}',notes:'nhẫn garnet đỏ 7 li',caption:'x',image_mode:'original',product_json:'[]'},b=(act,arg='')=>({[btn]:[{chat_id:'7',act,draft_id:'D1a',arg,brief:''}]});
 for(const [n,act] of [['Bài: đặt lịch / hủy','x'],['Bài: sửa nhanh','km']]){const d={...b(act,'an'),'Sửa: đọc bài':[r]};assert.match(call(n,{...d,...dashCfg(act)},[r])[0].reply,/vừa được sửa ở nơi khác/,n);assert.doesNotMatch(String(call(n,d,[r])[0].reply||''),/nơi khác/);assert.doesNotMatch(String(call(n,{...d,...dashCfg(act,{rev:9})},[r])[0].reply||''),/nơi khác/);}
 const code=w.nodes.filter(n=>/dashLech\(/.test(n.parameters.jsCode||'')).map(n=>n.name);assert.ok(code.length>=6,code.join());
});
test('Web: sửa lời trực tiếp giữ giá, hashtag, bản cũ và nhắc câu không nên có',()=>{
 const meta={v:1,goc:'D1a',than:'Lời cũ.',the:['#Opalina'],ud:null,uk:'',cau:'',giong:'auto',ls:[]},r={draft_id:'D1a',chat_id:'7',status:'review',updated_ms:5,media_json:'[]',meta_json:JSON.stringify(meta),notes:'nhẫn garnet đỏ 7 li',caption:'Lời cũ.',image_mode:'original',product_json:'[]',theme:''};
 const sua=chu=>call('Bài: sửa nhanh',{...dashCfg('sl'),[btn]:[{chat_id:'7',act:'sl',draft_id:'D1a',arg:'',brief:chu}],'Sửa: đọc bài':[r]},[r])[0];
 const a=sua('Lời mới.\n\n\n\nCam kết 100% đẹp.');assert.match(a.caption,/^[^]*Lời mới\.\n\nCam kết/);assert.match(a.caption,/#Opalina/);assert.equal(JSON.parse(a.meta_json).ls[0].than,'Lời cũ.');assert.match(a._warn.join(),/Xem lại câu/);
 assert.match(sua('Lời cũ.').reply,/không có gì thay đổi/);assert.match(sua('').reply,/đang trống/);
});
test('Web: cổng ra lệnh có khóa, không lưu lượt chạy, đưa lệnh cho bot từng dòng một',()=>{
 const c=JSON.parse(fs.readFileSync(new URL('../n8n/content-dashboard/workflow-lenh.json',import.meta.url))),n=Object.fromEntries(c.nodes.map(x=>[x.name,x]));
 assert.equal(n['Cổng lệnh'].parameters.authentication,'headerAuth');assert.deepEqual([c.settings.saveDataSuccessExecution,c.settings.saveDataErrorExecution],['none','none']);
 const g=n['Gọi bot'].parameters;assert.equal(g.mode,'each','ở chế độ once, bot chạy mà không nhận được lệnh');assert.equal(g.options.waitForSubWorkflow,false);assert.ok(!Object.keys(g.workflowInputs.value).some(k=>/email|key|khoa/.test(k)));
 assert.ok(c.nodes.filter(x=>x.type.endsWith('dataTable')&&x.parameters.operation!=='get').every(x=>x.parameters.dataTableId.cachedResultName==='content_lenh'),'cổng chỉ ghi bảng content_lenh');
 assert.ok(!c.nodes.some(x=>/telegram|facebook|s3/i.test(x.type)));
});
test('Bài website từ web: báo đúng kết quả, đăng thì vẫn nhắn Telegram, lưu nháp thì không',()=>{
 const web=(act,d,o={})=>call('Dash: kết quả',{...dashCfg(act,{id:'D1aW',...o}),...d},[{}])[0],kq=(status,error='')=>({'Web: kết quả':[{status,error,reply:'BOT'}],'Web: tin báo':[{reply:'BOT\n\n🔗 Bài Facebook D1a đã gắn link'}]});
 let r=web('wp',kq('web_posted'));assert.equal(r.trang_thai,'xong');assert.match(r.ket_qua,/^Sản phẩm đã lên opalina\.vn\.\n🔗 Bài Facebook D1a/);
 r=web('wd',kq('web_draft'));assert.equal(r.trang_thai,'xong');assert.match(r.ket_qua,/khách chưa thấy/);
 r=web('wp',kq('web_failed','SKU OPL-A-B đã có trên web: L'));assert.equal(r.trang_thai,'loi');assert.match(r.ket_qua,/mã SKU mới/);
 r=web('w',{'Web: chuẩn bị':[{_route:'need',draft_id:'D1aW',meta_json:'{"thieu":["giá bán","loại đá"]}'}]},{id:'D1a'});assert.deepEqual([r.trang_thai,r.bai_moi],['xong','D1aW']);assert.match(r.ket_qua,/thiếu 2 thông tin/);
 r=web('w',{'Web: chuẩn bị':[{_route:'go',draft_id:'D1aW',meta_json:'{}'}],'Web: kiểm bài':[{product_json:'{"loi":[]}'}]});assert.deepEqual([r.trang_thai,r.bai_moi],['xong','']);
 const dung=call('Dash: kết quả',{...dashCfg('w',{id:'D1a'}),'Web: chuẩn bị':[{_route:'stop'}]},[{reply:'Mẫu này đã đăng trên web: L'}])[0];assert.equal(dung.trang_thai,'loi');
 r=web('wx',{'Web: chọn bài đăng':[{_route:'drop',product_ids:'5'}],'Web: bỏ bài':[{draft_id:'D1aW'}]});assert.equal(r.trang_thai,'xong');assert.match(r.ket_qua,/WordPress vẫn còn/);
 // Sản phẩm đang bán: soạn ra bản sửa, cập nhật, bỏ, lấy lại bản cũ
 const S={P:{loi:[]}},go={'Web: chuẩn bị':[{_route:'go',_ban:{},draft_id:'D1aW',meta_json:'{}'}],'Web: kiểm bài':[{_bao:'Khác bản đang bán:\n• Tiêu đề: A → B',product_json:'{"loi":["cũ"]}'}]};
 r=web('w',{...go,'Web: cập nhật bài':[{draft_id:'D1aW',meta_json:JSON.stringify({sua:S})}]});assert.equal(r.trang_thai,'xong');assert.match(r.ket_qua,/^Đã soạn bản sửa, trang đang bán chưa đổi gì.*\n.*Khác bản đang bán:\n• Tiêu đề: A → B/s);assert.doesNotMatch(r.ket_qua,/điểm chưa đạt/);
 r=web('w',{...go,'Web: cập nhật bài':[{draft_id:'D1aW',meta_json:JSON.stringify({sua:{P:{loi:['x']}}})}]});assert.match(r.ket_qua,/Còn 1 điểm chưa đạt/);r=web('w',{...go,'Web: cập nhật bài':[{}]});assert.equal(r.trang_thai,'loi');assert.match(r.ket_qua,/chưa lưu bản sửa/);
 for(const [act,j,tt,re] of [['wn',{loi:'',dash:'Đã cập nhật tiêu đề trên opalina.vn.',reply:'✅ BOT'},'xong',/^Đã cập nhật tiêu đề/],['wn',{loi:'Trang đang bán đã được sửa tay',reply:'⚠️ BOT'},'loi',/^Trang đang bán đã được sửa tay/],['wh',{loi:'',dash:'Đã bỏ bản sửa.',reply:'BOT'},'xong',/^Đã bỏ/],['wr',{loi:'',dash:'Đã lấy lại bản cũ.',reply:'BOT'},'xong',/^Đã lấy lại/]]){r=web(act,{'Bản sửa: kết quả':[j]});assert.equal(r.trang_thai,tt,act);assert.match(r.ket_qua,re);}
 for(const n of ['TG: trả lời + hai nút','TG: bài web còn bước']){assert.deepEqual(ra(n)[0],['Dash: kết quả']);const dk=nodes['Dash? '+n].conditions.conditions[0].leftValue.replace(/^=\{\{|\}\}$/g,''),qua=(act,xong)=>new Function('$','return '+dk)(k=>({isExecuted:k==='Cấu hình'||xong&&k==='Web: kết quả',first:()=>({json:act?{dash:{act}}:{}})}));
  assert.deepEqual([qua('wp',true),qua('wd',true),qua('x',false),qua('',true)],[false,true,true,false],n+': true là không nhắn Telegram');}
});
test('Bài website: đã đổi so với bản đang xem thì dừng; còn thiếu gì thì ghi vào bài để trang hiện',()=>{
 assert.match(call(pick,{[btn]:[{chat_id,act:'wp',draft_id:'D9W'}],...dashCfg('wp',{id:'D9W',rev:1})},[wrow({updated_ms:2})])[0].reply,/vừa được sửa ở nơi khác/);
 const fb={draft_id:'D1a',chat_id:'7',status:'review',updated_ms:5,media_json:'[{"key":"a","kind":"photo"}]',notes:'nhẫn garnet đỏ',product_json:'[]',meta_json:'{}'},soan=(rev)=>call('Web: chuẩn bị',{...dashCfg('w',{rev}),[btn]:[{chat_id:'7',act:'w',draft_id:'D1a',brief:''}],'Web: đọc bài FB':[fb],'Web: đọc bài web':[{}],'Web: tìm bài FB':[{goc:'D1a'}],'Web: sản phẩm hiện có':[{id:1,name:'A'}]})[0];
 assert.match(soan(4).reply,/nơi khác/);const r=soan(5);assert.equal(r._route,'need');assert.ok(JSON.parse(r.meta_json).thieu.includes('giá bán'));
});
// ===== Bộ tư liệu tải từ web =====
const SOAN=JSON.parse(fs.readFileSync(new URL('../data/soan-web.json',import.meta.url))).lenh;
const boWeb=(o={},neo='')=>[['photo','a1'],['photo','a2'],['text','','nhẫn garnet đỏ 7 li, bạc S925'],['text','','sale 30% 3000k'],['theme','','tet']].map(([kind,k,text=''],i)=>({id:50+i,chat_id:'7',msg_id:'7:'+(177000000000000+i),kind,r2_key:k,mime:k?'image/jpeg':'',text,media_group:'web:u1',used_by:i?'':neo,created_ms:Date.now()-60e3,...o}));
const boTg=[{id:20,chat_id:'7',msg_id:'7:300',kind:'photo',r2_key:'t1',mime:'image/jpeg',text:'lắc tay ngọc trai',media_group:'g9',used_by:'menu',created_ms:Date.now()-120e3}];
const soanTu=(rows,id,arg='',cau=cfg)=>call(prep,{'Cấu hình':[cau],[btn]:[{chat_id:'7',act:'c',draft_id:String(id),arg,brief:''}],'Soạn: tư liệu của chat':[...rows].reverse(),'Catalog: sản phẩm opalina.vn':catalog})[0];
test('Bộ từ web: lệnh chỉ nhận số bộ và người được dùng bot, có đường chạy trong bot',()=>{
 const mach=nodes['Nút gì?'].rules.values.map(r=>r.conditions.conditions[0].leftValue).join('\n');
 for(const act of Object.keys(SOAN)){const [r]=call(btn,dashCfg(act,{id:'50'}));assert.deepEqual([r.act,r.draft_id,r.chat_id],[act,'50','7']);assert.ok(mach.includes('"'+act+'"'),act);assert.equal(call(btn,dashCfg(act,{id:'50',chat:'9'})).length,0,'chat ngoài danh sách');assert.equal(call(btn,dashCfg(act,{id:'D1a'})).length,0);}
 assert.equal(call(btn,dashCfg('c',{id:'50',arg:'x'})).length,0);
});
test('Bộ từ web soạn ra đúng như bộ gửi qua Telegram: thứ tự ảnh, giá, dịp',()=>{
 const a=soanTu(boWeb(),50),tg=boWeb({media_group:'99'}).map((r,i)=>({...r,msg_id:'7:'+(400+i),...(i<2?{}:{media_group:'brief:50'})})),b=soanTu(tg,50);
 assert.equal(a.empty,false);assert.deepEqual(a.media.map(m=>m.key),['a1','a2']);assert.equal(a.theme,'tet');assert.equal(a.notes,'nhẫn garnet đỏ 7 li, bạc S925\nsale 30% 3000k');
 for(const k of ['notes','theme','media','image_mode'])assert.deepEqual(a[k],b[k],k);assert.equal(a.used_keys.length,5);
});
test('Bộ web và bộ Telegram cùng chờ: không lẫn chữ, dịp, ảnh của nhau',()=>{
 const le={id:19,chat_id:'7',msg_id:'7:299',kind:'theme',r2_key:'',text:'christmas',media_group:'',used_by:'',created_ms:Date.now()-125e3},ca=[...boWeb(),...boTg,le];
 const w=soanTu(ca,50);assert.equal(w.theme,'tet');assert.equal(w.media.length,2);assert.ok(!w.used_keys.includes('7:299'),'/dip gõ trên Telegram không bị bộ web lấy mất');
 // bộ web tới trước nhưng chưa gửi sang Telegram: /dip và ảnh trên Telegram vẫn đi với nhau
 const som=boWeb().map(r=>({...r,id:r.id-45})),t=soanTu([...som,...boTg,le],20);assert.equal(t.theme,'christmas');assert.deepEqual(t.media.map(m=>m.key),['t1']);
});
test('Chữ gõ trên Telegram không lọt vào bộ web chưa gửi sang chat; gửi rồi thì ghép như thường và dòng sau thắng',()=>{
 const go=(text,inbox,posts=[])=>call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[{chat_id:'7',msg_id:'7:350',user_id:'7',kind:'text',act:'note',text,media_group:'',anchor:'',reply:'Đã ghi.'}],'Ghi chú: đọc bộ':inbox},posts)[0];
 assert.equal(go('nhẫn ruby đỏ 7 li bạc S925',boWeb()).media_group,'');assert.equal(go('lắc tay ngọc biển 8 li',[...boWeb(),...boTg]).media_group,'brief:20');
 const k=go('giá 2tr5',boWeb({},'menu'));assert.equal(k.media_group,'brief:50');assert.match(k.reply,/Đã ghi vào bộ #50[^]*2\.500\.000đ/);
 const d=soanTu([...boWeb({},'menu'),{id:60,chat_id:'7',msg_id:'7:350',kind:'text',r2_key:'',text:'2500k',media_group:'brief:50',used_by:'',created_ms:Date.now()}],50);assert.match(d.notes,/3000k\n2500k$/);
 const cho=boWeb({created_ms:Date.now()}),mo={id:9,chat_id:'7',msg_id:'7:focus',kind:'focus',text:'D1a',media_group:'xem',used_by:'focus',created_ms:Date.now()-5e3};
 assert.equal(go('3tr 30%',[...cho,mo],[{...draft,draft_id:'D1a',chat_id:'7',status:'review',fb_post_id:'',updated_ms:1}]).draft_id,'D1a','bộ đang tải trên web không cướp bài đang mở trên Telegram');
});
test('/bo không bỏ bộ web chưa gửi sang Telegram; nút Bỏ của bộ web bỏ cả chữ của bộ',()=>{
 const bo=(b,all)=>call('Bỏ tư liệu: đánh dấu',b,all).map(r=>r.msg_id);
 assert.equal(bo({'TG: đọc tin':[{chat_id:'7'}]},[...boWeb(),...boTg]).length,0,'một bộ cũng hỏi, vì /bo nằm trong menu lệnh');assert.equal(bo({'TG: đọc tin':[{chat_id:'7'}]},[...boWeb({},'menu'),...boTg]).length,0,'hai bộ thì hỏi bỏ bộ nào');assert.equal(bo({[btn]:[{chat_id:'7',act:'x0',draft_id:'het'}]},[...boWeb({},'menu'),...boTg]).length,6);assert.deepEqual(bo({'TG: đọc tin':[{chat_id:'7',so:'20'}]},[...boWeb({},'menu'),...boTg]),['7:300']);
 assert.equal(bo({[btn]:[{chat_id:'7',act:'x0',draft_id:'50'}]},[...boWeb(),...boTg]).length,5);
});
test('Gửi bộ web sang Telegram: đúng menu của bot, và báo về web đúng kết quả',()=>{
 const menu=(rows,id='50')=>call('Bộ: dựng menu',{[btn]:[{chat_id:'7',act:'mb',draft_id:id}]},rows)[0];
 const a=menu(boWeb());assert.equal(a.anchor,50);assert.equal(a.state,'');assert.equal(a.needsBrief,false);assert.match(a.reply,/Đã nhận 2 ảnh.*Bộ #50.*Bấm Soạn bài[^]*nhẫn garnet/);assert.equal(menu(boWeb().slice(0,2)).needsBrief,true);
 assert.equal(menu(boTg,'20').dong,true);assert.equal(menu(boWeb({used_by:'D1a'})).dong,true);
 const ket=(d,vao={})=>call('Dash: kết quả',{...dashCfg('mb',{id:'50'}),...d},[vao])[0];
 assert.deepEqual([ket({'Bộ: khóa menu':[{id:50}],'Bộ: nội dung menu':[a]}).trang_thai,ket({'Bộ: khóa menu':[{id:50}],'Bộ: nội dung menu':[a]},{error:'x'}).trang_thai,ket({'Bộ: khóa menu':[{}]}).trang_thai],['xong','loi','loi']);
 assert.equal(ket({'Bỏ tư liệu: trả lời':[{reply:'Đã bỏ 5 tư liệu.'}],'Bỏ tư liệu: xác nhận':[{msg_id:'7:1'}]},{reply:'Đã bỏ 5 tư liệu.'}).trang_thai,'xong');
 for(const n of ['TG: xin mô tả','TG: chọn cách tách','TG: trả lời + nút Soạn bài'])assert.deepEqual(ra(n)[0],['Dash: kết quả'],n);
});

// ===== Cài đặt lưu trên content.opalina.vn (bảng content_config) =====
const cauHinh=(rows,ctx={'Lịch: rà kho (9h thứ Hai)':[{}]})=>call('Cấu hình',{...ctx,...(rows?{'Cài đặt: đọc':rows}:{})})[0], dongCd=(khoa,v,updated_ms=5)=>({khoa,gia_tri:typeof v==='string'&&v.startsWith('!')?v.slice(1):JSON.stringify(v),updated_ms});
test('Cài đặt trên web thắng node Cấu hình; bảng trống, mất hoặc hỏng thì bot vẫn chạy bằng node Cấu hình',()=>{
 const {now:_,...goc}=cauHinh([{}]);for(const r of [null,[],[{error:'Data table not found'}],[dongCd('kenh','![{'),dongCd('postSlots',['25:00','1']),dongCd('nguongGhiTien',''),dongCd('modelViet','ag/la'),dongCd('modelWeb','ag/la'),{khoa:'linkTrongBai',gia_tri:'',updated_ms:9}],[dongCd('dryRunPost',true),dongCd('allowedUserIds',['9']),dongCd('route','x'),dongCd('__proto__',{a:1})]]){const {now,...c}=cauHinh(r);assert.deepEqual(c,goc,JSON.stringify(r));}
 const kenh=[{ma:'zalo',bat:true,icon:'💬',chu:'Zalo mới',link:'https://zalo.me/1'}],c=cauHinh([dongCd('kenh',kenh),dongCd('linkTrongBai',false),dongCd('modelViet',''),dongCd('postSlots',['09:00','21:30']),dongCd('occasionLeadDays',14,9),dongCd('occasionLeadDays',3,8)]);
 assert.deepEqual([c.kenh,c.linkTrongBai,c.modelViet,c.postSlots,c.occasionLeadDays,c.nguongGhiTien,c.route,c.dryRunPost],[kenh,false,'',['09:00','21:30'],14,goc.nguongGhiTien,'don',goc.dryRunPost]);
 // Người viết bài website tách riêng bài Facebook: đổi bên này không đụng bên kia; model lạ thì về mặc định Hermes.
 assert.equal(goc.modelWeb,'');const d=cauHinh([dongCd('modelWeb','cc/claude-opus-5-5')]);assert.deepEqual([d.modelWeb,d.modelViet],['cc/claude-opus-5-5',goc.modelViet]);const t=dongCd('modelWeb','cx/moi');assert.equal(cauHinh([t]).modelWeb,'');assert.equal(cauHinh([t,dongCd('thu:cx/moi',{dat:true})]).modelWeb,'cx/moi');
});
test('Mọi lối vào của bot đều đi qua bảng cài đặt rồi mới tới Cấu hình; hai nút hẹn giờ lấy giờ đang cài',()=>{
 const vao=w.nodes.filter(n=>/trigger$/i.test(n.type)).map(n=>n.name);assert.equal(vao.length,6);for(const t of vao)assert.deepEqual(w.connections[t].main,[[{node:'Cài đặt: đọc',type:'main',index:0}]],t);
 assert.deepEqual(w.connections['Cài đặt: đọc'].main[0].map(c=>c.node),['Cấu hình']);const n=w.nodes.find(n=>n.name==='Cài đặt: đọc');assert.deepEqual([n.onError,n.alwaysOutputData,n.executeOnce,n.parameters.operation],['continueRegularOutput',true,true,'get']);
 assert.doesNotMatch(JSON.stringify(w.nodes.filter(n=>/telegram$/.test(n.type))),/11:30|20:00/);assert.match(JSON.stringify(nodes['TG: gửi bài + nút duyệt']),/postSlots\[0\].*postSlots\[1\]/);
});
test('Script đẩy giữ đúng giá trị đang chạy trong node Cấu hình, không đụng phần luật chèn phía trên',()=>{
 const js=nodes['Cấu hình'].jsCode,dau=js.indexOf('const CFG'),cuoi=js.indexOf('\n};',dau),day=fs.readFileSync(new URL('n8n-push.js',import.meta.url),'utf8'),luat=[...day.matchAll(/thay\('(\w+)', (\/.*?\/)\)/g)].map(m=>[m[1],new RegExp(m[2].slice(1,-1))]);assert.equal(luat.length,9);
 for(const [k,re] of [...luat,['allowedUserIds',/allowedUserIds:\s*\[[^\]]*\]/],['notifyChatIds',/notifyChatIds:\s*\[[^\]]*\]/],['dryRunPost',/dryRunPost: (true|false)/],['webReady',/webReady: (true|false)/]]){const i=js.search(re);assert.ok(i>dau&&i<cuoi,k);}
 const cat=fs.readFileSync(new URL('n8n-push-dashboard.js',import.meta.url),'utf8').match(/dau = (js\.indexOf.*?), bot = (new Function\(.*?'\))\(\)/);assert.equal(new Function('js','const dau='+cat[1]+';return '+cat[2]+'()')(js).bucket,'opalina-media');
});

// ===== 23/12/2026: bot không hiểu "Bộ #49: …", bộ tải lỗi chen vào danh sách chờ, bắt dùng /mota =====
const VO='Mặt dây hình vỏ ốc bạc S925 ngọc trai biển 8li 1tr6 30% + dây bạc xi bạch kim 550k 30%', HN=Date.now(), anhChup=(id,nhom,o={})=>({id,chat_id:'7',msg_id:'7:'+(id+164),kind:'photo',r2_key:'f'+id,mime:'image/jpeg',text:'',media_group:nhom,used_by:'',created_ms:HN-9e5,ma_file:'',...o});
// Đúng các dòng trong bảng lúc 10:11 ngày 23/12: bộ 36–40 hỏng từ tối hôm trước, bộ 49–53 vừa gửi.
const boHong=[anhChup(36,'g1',{used_by:'error_menu'}),anhChup(37,'g1'),anhChup(38,'g1',{kind:'video'}),anhChup(39,'g1'),anhChup(40,'g1',{used_by:'upload_error'})].map(r=>({...r,created_ms:HN-14*3600e3}));
const bo49=[anhChup(49,'g2',{used_by:'menu'}),anhChup(50,'g2'),anhChup(51,'g2',{kind:'video'}),anhChup(52,'g2'),anhChup(53,'g2')], bo60=[anhChup(60,'g3',{used_by:'menu',created_ms:HN-6e5}),anhChup(61,'g3',{created_ms:HN-6e5})];
const nhapFB={...draft,draft_id:'D2612221404c4284',chat_id:'7',notes:'Lắc tay bạc S925 xà cừ đen',updated_ms:HN-20*3600e3,meta_json:'',product_json:'[]'}, nhapWeb={...nhapFB,draft_id:'D2612221154i21W',status:'web_draft',product_json:'{"name":"Lắc Tay Cỏ Bốn Lá"}'};
const doc=(text,more={})=>call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:233,text,...more}}]})[0];
const goTin=(text,inbox,posts=[],more={})=>{const m=doc(text,more);if(m.act!=='note')return m;return call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[m],'Ghi chú: đọc bộ':inbox},posts)[0];};
const nutCua=x=>(x.ban_phim?.rows||[]).flatMap(r=>r.row.buttons.map(b=>b.additionalFields.callback_data)), nhanCua=x=>(x.ban_phim?.rows||[]).flatMap(r=>r.row.buttons.map(b=>b.text));
const bam=(data,inbox,posts=[],ghiDuoc=true)=>{const cq={id:'q1',data,from:{id:7},message:{chat:{id:7}}},[x]=call('Chọn mẫu: xử lý',{'Cấu hình':[{...cfg,route:'btn',cq}],'Chọn mẫu: đọc bộ':inbox},posts);const [b]=call(btn,{'Cấu hình':[{...cfg,route:'btn',cq}],'Chọn mẫu: xử lý':[x]},[ghiDuoc?{id:1}:{}]);return {...x,nut:b};};
const sauGhi=(inbox,x)=>inbox.map(r=>{const g=x.ghi.find(g=>g.msg_id===r.msg_id&&g.cu===(r.used_by||''));return g?{...r,used_by:g.used_by,media_group:g.media_group}:r;});
test('Đúng ba tin 10:11, 10:13, 10:14 ngày 23/12: bộ lỗi không chen ngang, số bộ gõ kiểu nào cũng hiểu',()=>{
 const kho=[...boHong,...bo49];
 for(const t of [VO,'Bộ #49: '+VO,'Bộ #49 '+VO,'bộ #49 '+VO,'BỘ 49 '+VO,'bo 49: '+VO,'#49 '+VO,'# 49 - '+VO,'bộ số 49, '+VO,'mô tả bộ #49: '+VO,'thông tin cho bộ 49 '+VO,'/mota #49 '+VO,'/mota 49 '+VO,'/mota bộ #49 '+VO,'/mota '+VO,'/sua #49 '+VO,'mẫu 49 '+VO,'Bộ 50 '+VO,'Bộ #49\n'+VO,VO+' cho bộ #49','Bộ #49: '.normalize('NFD')+VO]){
  const r=goTin(t,kho);assert.equal(r.media_group,'brief:49',t);assert.equal(r.text,VO,t);assert.equal(r.skip,undefined);assert.equal(r.silent,false);assert.equal(r.needsBrief,false);assert.equal(r.mixed,true);
  assert.match(r.reply,/Đã ghi vào bộ #49[^]*Combo 2 món 2\.150\.000đ \(giá gốc 3\.076\.000đ, giảm 30%[^]*Mặt dây hình vỏ ốc: 1\.600\.000đ[^]*Dây bạc xi bạch kim: 550\.000đ \(giá gốc 786\.000đ, giảm 30%\)[^]*Bộ #49/,t);assert.doesNotMatch(r.reply,/\/mota/);
 }
 const j=compose('split',[...kho.map(r=>({...r,chat_id})),{id:70,chat_id,msg_id:'7:233',kind:'text',text:VO,media_group:'brief:49',used_by:'',created_ms:HN}]);assert.equal(j.empty,true); // nút của bộ khác (số 6) không lấy nhầm
});
test('Câu có con số không phải số bộ thì không bị hiểu nhầm',()=>{
 for(const t of ['3tr 30%','25/12 20:00','20h30 mai','40%','bộ 3 món trang sức bạc S925','Bộ 2 nhẫn đôi bạc S925 giá 2tr','lắc tay 8 li ngọc biển','mặt dây 1tr6','nhẫn size 12','bộ 3tr nhẫn bạc','8 li ngọc trai biển']){const m=doc(t);assert.ok(!m.chac,t);const r=goTin(t,bo49);assert.ok(!/Không có bộ/.test(r.reply||''),t+' '+r.reply);if(r.text)assert.equal(r.text,t);}
 assert.equal(goTin('/mota 8 li ngọc trai biển bạc S925',bo49).text,'8 li ngọc trai biển bạc S925');
});
test('Nhiều bộ cùng chờ: hiện menu, giữ dòng đã gõ, bấm một lần là vào đúng bộ hoặc đúng bài',()=>{
 const kho=[...boHong,...bo49,...bo60],bai=[nhapFB,nhapWeb],r=goTin(VO,kho,bai);
 assert.equal(r.giu,'chon');assert.equal(r.plain,true);assert.doesNotMatch(r.reply,/\/mota|Trả lời đúng tin/);assert.deepEqual(nutCua(r),['cn|60|233','cn|49|233','cn|37|233','cn|D2612221404c4284|233','cn|D2612221154i21W|233']);
 assert.match(nhanCua(r).join('\n'),/Bộ #60 · 2 ảnh · chưa có mô tả[^]*Bộ #49 · 3 ảnh, 1 clip|Bộ #49 · 4 ảnh/);assert.match(nhanCua(r)[2],/thiếu 2 tệp/);assert.match(nhanCua(r)[4],/Website · Lắc Tay Cỏ Bốn Lá · nháp WordPress/);for(const d of nutCua(r))assert.ok(Buffer.byteLength(d)<=64);
 const dong={id:80,chat_id:'7',msg_id:'7:233',kind:'text',text:VO,media_group:'',used_by:'chon',created_ms:HN},co=[...kho,dong];
 const a=bam('cn|49|233',co,bai);assert.deepEqual(a.ghi,[{msg_id:'7:233',cu:'chon',used_by:'',media_group:'brief:49'}]);assert.deepEqual([a.nut.act,a.nut.draft_id,a.nut.query_id],['cn','49','q1']);assert.equal(a.tin.menu,true);assert.equal(a.tin.needsBrief,false);assert.equal(a.tin.mixed,true);assert.match(a.tin.reply,/Đã ghi vào bộ #49[^]*1\.600\.000đ/);
 // bấm nhầm: bấm lại bộ khác thì dòng chuyển theo; đã vào bài thì thôi
 const sau=sauGhi(co,a),b=bam('cn|60|233',sau,bai);assert.equal(b.ghi[0].media_group,'brief:60');assert.equal(b.tin.needsBrief,false);assert.match(bam('cn|60|233',co.map(x=>x===dong?{...x,used_by:'D1'}:x),bai).tin.reply,/đã dùng cho một bài rồi/);
 // bấm hai lần liền: lần sau không ghi được dòng nào thì không chạy
 assert.equal(bam('cn|D2612221404c4284|233',co,bai,false).nut.act,'cm');
 const d=bam('cn|D2612221404c4284|233',co.map(x=>x===dong?{...x,text:'3tr 30%'}:x),bai);assert.deepEqual([d.nut.act,d.nut.draft_id,d.nut.brief],['km','D2612221404c4284','3tr 30%']);assert.equal(d.ghi[0].used_by,'D2612221404c4284');assert.equal(bam('cn|D2612221154i21W|233',co,bai).nut.act,'w');
 // một bộ đã có mô tả, một bộ chưa: mô tả vào bộ còn thiếu, không hỏi
 assert.equal(goTin(VO,[...bo49,{...bo60[0],text:'Nhẫn bạc S925 garnet'},bo60[1]]).media_group,'brief:49');
 // “ok”, biểu tượng cảm xúc: vẫn hiện menu nhưng không giữ làm mô tả
 const ok=goTin('ok em',kho,bai);assert.equal(ok.skip,true);assert.equal(nutCua(ok)[0],'cn|60');assert.equal(nutCua(ok)[3],'v|D2612221404c4284');
 // người lạ bấm nút
 const la=call('Chọn mẫu: xử lý',{'Cấu hình':[{...cfg,cq:{id:'1',data:'cn|49',from:{id:9},message:{chat:{id:7}}}}],'Chọn mẫu: đọc bộ':kho},[])[0];assert.equal(call(btn,{'Cấu hình':[cfg],'Chọn mẫu: xử lý':[la]},[{}])[0].act,'deny');
});
test('Chọn bộ rồi gõ tiếp: mọi dòng sau đó vào đúng bộ, tới khi có bộ mới',()=>{
 const kho=[...bo49,...bo60],nhoDong=(ctx)=>call('Nhớ: bài đang mở?',{'Cấu hình':[cfg],...ctx})[0];
 for(const t of ['#49','bộ 49','Bộ #49','/mota 49','/xem #49']){const r=goTin(t,kho);assert.equal(r.skip,true,t);assert.equal(r.nho,'49',t);assert.equal(r.menu,true);assert.equal(r.needsBrief,true);assert.match(r.reply,/Bộ #49 .*còn thiếu tên mẫu/);}
 const f=nhoDong({'Ghi chú: ghép đúng bộ':[goTin('#49',kho)]});assert.deepEqual([f.text,f.media_group,f.used_by,f.msg_id],['49','bo','focus','7:focus']);assert.equal(nhoDong({[btn]:[{act:'cn',chat_id:'7',draft_id:'60'}]}).text,'60');assert.equal(nhoDong({[btn]:[{act:'cm',chat_id:'7',draft_id:'ds'}]}),undefined);
 const F={...f,id:90};assert.equal(goTin(VO,[...kho,F]).media_group,'brief:49');const gia=goTin('1tr6 30%',[...kho,F]);assert.equal(gia.media_group,'brief:49');assert.equal(gia.needsBrief,true);assert.match(gia.reply,/còn thiếu tên mẫu[^]*1\.600\.000đ/);
 assert.equal(goTin(VO,[...kho,F,anhChup(95,'g5',{used_by:'menu',created_ms:f.created_ms+5e3})]).giu,'chon');
});
test('Bộ vừa chọn đã đủ mô tả mà còn bộ khác chưa có: thêm một mô tả nữa thì hỏi, dòng giá vẫn vào bộ đang chọn',()=>{
 const kho=[{...bo49[0],text:VO},...bo49.slice(1),...bo60,{id:90,chat_id:'7',msg_id:'7:focus',kind:'focus',text:'49',media_group:'bo',used_by:'focus',created_ms:HN}];
 const r=goTin('Bông tai xà cừ trắng bạc S925 1tr2',kho);assert.equal(r.giu,'chon');assert.deepEqual(nutCua(r),['cn|60|233','cn|49|233']);assert.equal(goTin('1tr5 30%',kho).media_group,'brief:49');
});
test('Nhiều hơn 8 mẫu chờ: lật trang, không mẫu nào bị giấu, giữ nguyên dòng đã gõ',()=>{
 const kho=Array.from({length:17},(_,i)=>anhChup(200+i,'m'+i,{used_by:'menu',created_ms:HN-1000*(20-i)})),dong={id:300,chat_id:'7',msg_id:'7:233',kind:'text',text:VO,media_group:'',used_by:'chon',created_ms:HN},r=goTin(VO,kho),thay=[];let x=r;
 for(let i=0;i<3;i++){const n=nutCua(x);assert.ok(n.length<=8);thay.push(...n.slice(0,-1));x=bam(n.at(-1),[...kho,dong]).tin;assert.match(x.reply,/vỏ ốc/);}
 assert.equal(new Set(thay).size,17);assert.ok(thay.every(d=>/^cn\|\d+\|233$/.test(d)));assert.deepEqual(nutCua(x),nutCua(r));
 const web=Array.from({length:10},(_,i)=>({...nhapFB,draft_id:'D26122214040'+i,updated_ms:HN-i})),t=goTin('/web',bo49,web),y=bam(nutCua(t).at(-1),bo49,web).tin;assert.equal(nutCua(t).at(-1),'cn|web||1');assert.ok(nutCua(y).slice(0,-1).every(d=>/^w\|/.test(d)));
 const nut=w.nodes.filter(n=>/^TG: chọn mẫu \d$/.test(n.name));assert.deepEqual(nut.map(n=>n.parameters.inlineKeyboard.rows.length),[1,2,3,4,5,6,7,8]);
});
test('Bấm trả lời tin của bot hoặc chính ảnh đã gửi đều vào đúng bộ; bộ đã soạn thì sửa bài của bộ đó',()=>{
 const kho=[...bo49,...bo60],bot={from:{is_bot:true}};
 assert.equal(goTin(VO,kho,[],{reply_to_message:{...bot,text:'Đã nhận 2 ảnh. Bộ #60 · Anh gửi thêm'}}).media_group,'brief:60');assert.equal(goTin(VO,kho,[],{reply_to_message:{message_id:215,from:{id:7}}}).media_group,'brief:49');
 assert.equal(goTin('bộ #49 '+VO,kho,[],{reply_to_message:{...bot,text:'Bộ #60 · Anh gửi thêm'}}).media_group,'brief:49','số gõ trong câu thắng');
 const xong=[...bo49.map(r=>({...r,used_by:nhapFB.draft_id})),...bo60],s=goTin('bộ #49 3tr 30%',xong,[nhapFB]);assert.deepEqual([s.act,s.nut,s.draft_id,s.brief],['revise','km',nhapFB.draft_id,'3tr 30%']);
 const m=goTin('#49',xong,[nhapFB]);assert.match(m.reply,/đã soạn thành bài D2612221404c4284/);assert.equal(nutCua(m)[0],'v|D2612221404c4284');assert.match(goTin('#49',bo49.map((r,i)=>({...r,used_by:i?'':'busy:D1a'}))).reply,/đang được soạn/);
 const la=goTin('Bộ #99: '+VO,kho,[nhapFB]);assert.match(la.reply,/Không có bộ #99/);assert.equal(la.giu,'chon');assert.equal(la.text,VO);assert.match(goTin('#36',boHong.map(r=>({...r,used_by:'dropped'})),[nhapFB]).reply,/đã bỏ trước đó/);
});
test('Bộ tải thiếu tệp: báo rõ, có nút dùng phần đã nhận hoặc bỏ riêng bộ đó, không im lặng nuốt mô tả',()=>{
 const r=goTin(VO,boHong);assert.equal(r.silent,false);assert.equal(r.plain,true);assert.deepEqual(nutCua(r),['ck|37','x0|37']);assert.match(r.reply,/Đã ghi vào bộ #37[^]*thiếu 2 tệp/);assert.equal(r.media_group,'brief:37');
 assert.deepEqual(nutCua(goTin('Thử lại',boHong)),['ck|37','x0|37']);
 const chu={id:48,chat_id:'7',msg_id:'7:212',kind:'text',text:VO,media_group:'brief:36',used_by:'',created_ms:HN},co=[...boHong,chu],x=bam('ck|37',co);assert.equal(x.nut.act,'ck');assert.equal(x.tin.menu,true);assert.equal(x.tin.needsBrief,false);assert.equal(x.tin.mixed,true);
 const sau=sauGhi(co,x);assert.deepEqual(sau.map(r=>r.used_by),['dropped','menu','','','dropped','']);assert.equal(sau[5].media_group,'brief:37');
 const j=call(prep,{[btn]:[{chat_id:'7',act:'c',draft_id:'37',arg:'photo'}],'Soạn: tư liệu của chat':sau,'Catalog: sản phẩm opalina.vn':catalog})[0];assert.equal(j.empty,false);assert.deepEqual(j.media.map(m=>m.key),['f37','f39']);assert.match(j.notes,/vỏ ốc/);
 // tệp đầu có trên kho (có ma_file) thì vẫn dùng được
 assert.deepEqual(nutCua(goTin('#36',boHong.map(r=>r.id===36?{...r,ma_file:'abc'}:r))),['ck|36','x0|36']);
 const bo=(b,all)=>call('Bỏ tư liệu: đánh dấu',b,all).map(r=>r.msg_id);assert.equal(bo({[btn]:[{chat_id:'7',act:'x0',draft_id:'37'}]},[...co,...bo49]).length,6);assert.equal(bo({'TG: đọc tin':[doc('/bo #49')]},[...co,...bo49]).length,5);
 const hoi=call('Bỏ tư liệu: trả lời',{'TG: đọc tin':[doc('/bo')],'Bỏ tư liệu: lấy tư liệu':[...co,...bo49]},[{}])[0];assert.deepEqual(nutCua(hoi),['x0|49','x0|37','x0|het']);
 const loi=call(ack,{'TG: đọc tin':[{chat_id:'7',msg_id:'7:204',media_group:'g1'}]},boHong.map((r,i)=>i?r:{...r,used_by:''}))[0];assert.equal(loi.bad,true);assert.equal(nutCua(loi).length,2);assert.doesNotMatch(loi.reply,/\/bo/);
 // chữ và dịp gửi trước cho bộ mới không bị bộ hỏng chặn
 const dip={id:41,chat_id:'7',msg_id:'7:210',kind:'theme',text:'tet',media_group:'',used_by:'',created_ms:HN-10e5};assert.equal(call(prep,{[btn]:[{chat_id:'7',act:'c',draft_id:'49',arg:'photo'}],'Soạn: tư liệu của chat':[...boHong,dip,{...bo49[0],text:VO},...bo49.slice(1)],'Catalog: sản phẩm opalina.vn':catalog})[0].theme,'tet');
 // dòng "đang tải" kẹt lại sau 10 phút được coi là lỗi, không treo cả chat
 assert.equal(goTin(VO,[...bo49,anhChup(60,'g3',{used_by:'uploading',created_ms:HN-20*60e3})]).media_group,'brief:49');
});
test('Gõ lệnh thiếu thông tin hoặc hỏi danh sách: ra menu, không giảng cú pháp',()=>{
 const kho=[...bo49,...bo60];for(const t of ['/mota','/sua','/xem','/cho','/danhsach','danh sách','danh sách chờ','các bài đang chờ','bài nào đang chờ?','xem các mẫu đang chờ','đang chờ']){const r=goTin(t,kho,[nhapFB,nhapWeb]);assert.equal(r.skip,true,t);assert.deepEqual(nutCua(r),['cn|60','cn|49','v|D2612221404c4284','wv|D2612221154i21W'],t);assert.match(r.reply,/2 bộ ảnh, 1 bài Facebook, 1 bài website/);}
 assert.match(goTin('/cho',[]).reply,/Chưa có mẫu nào đang chờ/);assert.equal(nutCua(goTin('/web',kho,[nhapFB]))[0],'w|D2612221404c4284|D2612221404c4284');
 assert.deepEqual((x=>[x.act,x.nut,x.draft_id])(doc('D2612221404c4284')),['revise','v','D2612221404c4284']);assert.deepEqual((x=>[x.nut,x.draft_id,x.brief])(doc('D2612221404c4284 3tr 30%')),['km','D2612221404c4284','3tr 30%']);
 for(const t of ['nhẫn cho người đang chờ ngày cưới','lắc tay bạc S925 còn chờ duyệt giá 2tr'])assert.notEqual(doc(t).kind,'menu',t);
 const ds=bam('cn|ds',kho,[nhapFB]);assert.equal(ds.nut.act,'cm');assert.equal(nutCua(ds.tin).length,3);
});
test('Dòng tiêu đề do Telegram Desktop thêm khi chép tin không lọt vào mô tả',()=>{
 assert.equal(doc('[22-Dec-26 20:37] Le Quoc Thai: [ 5 media ]\n\n'+VO).text,VO);assert.equal(doc('[22/12/2026 20:37] Le Quoc Thai: '+VO).text,VO);assert.equal(doc('Nhẫn [mẫu mới] bạc S925').text,'Nhẫn [mẫu mới] bạc S925');
});
test('Tuổi bạc S925 đứng ngay trước giá không dính vào giá',()=>{
 for(const [t,v] of [['Nhẫn garnet bạc S925 900k',900000],['Nhẫn bạc 925 900k 30%',900000],['Nhẫn bạc S925 900.000đ',900000],['Nhẫn bạc 925 900.000đ',900000],['Nhẫn bạc S925 1.290.000',1290000],['Lắc bạc S925 1tr2',1200000],['nhẫn size 12 850k',850000],['giá 1 290 000đ',1290000],['giá 890 000',890000],['1.250.000',1250000],['nhẫn 925,900k',900000]])assert.equal(L.docUuDai([t]).thu,v,t);
});
const NGAN=u=>[u.thu,u.goc,u.giam,u.tiet_kiem,(u.mon||[]).map(m=>[m.ten,m.thu,m.goc,m.giam])];
test('Combo: mỗi món giữ giá và mức giảm riêng, con số lớn là tổng của các món; đọc lại dòng bot ghi ra vẫn đúng như vậy',()=>{
 const vo=['Mặt dây hình vỏ ốc',1600000,2290000,30],day=['Dây bạc xi bạch kim',550000,786000,30];
 assert.deepEqual(NGAN(L.docUuDai([VO])),[2150000,3076000,30,926000,[vo,day]]);
 for(const [t,...v] of [
  ['Nhẫn bạc S925 1tr 30% + bông tai ngọc trai 800k 20%',1800000,2430000,25,630000,[['Nhẫn',1000000,1430000,30],['Bông tai ngọc trai',800000,1000000,20]]],
  ['sale 30% nhẫn 1tr + bông tai 800k',1800000,2573000,30,773000,[['Nhẫn',1000000,1430000,30],['Bông tai',800000,1143000,30]]],
  ['nhẫn 1tr + bông tai 800k + lắc tay 1tr2 đều giảm 25%',3000000,4007000,25,1007000,[['Nhẫn',1000000,1340000,25],['Bông tai',800000,1067000,25],['Lắc tay',1200000,1600000,25]]],
  ['1tr6 30% + dây 550k',2150000,2840000,24,690000,[['Mặt dây',1600000,2290000,30],['Dây',550000,0,0]]],
  ['dây 550k 20%, mặt 1tr6 30%',2150000,2978000,27,828000,[['Mặt dây',1600000,2290000,30],['Dây',550000,688000,20]]],
  ['mặt giá gốc 2tr3 còn 1tr6 + dây giá gốc 786k còn 550k',2150000,3086000,30,936000,[['Mặt dây',1600000,2300000,30],['Dây',550000,786000,30]]],
  ['mặt 1tr6 30% + dây 550k 30%, trọn bộ còn 2tr',2000000,3076000,34,1076000,[['Mặt dây',1600000,2290000,30],['Dây',550000,786000,30]]],
  ['mặt 1tr6 + dây 550k',2150000,0,0,0,[['Mặt dây',1600000,0,0],['Dây',550000,0,0]]],
  ['Combo:\n- Nhẫn 1tr 30%\n- Bông tai 800k 30%',1800000,2573000,30,773000,[['Nhẫn',1000000,1430000,30],['Bông tai',800000,1143000,30]]],
  ['Nhẫn 1tr 30%\n+ bông tai 800k 30%',1800000,2573000,30,773000,[['Nhẫn',1000000,1430000,30],['Bông tai',800000,1143000,30]]],
  ['mặt 1tr6 20%\ndây 550k 30%',2150000,2786000,22,636000,[['Mặt dây',1600000,2000000,20],['Dây',550000,786000,30]]],
  ['combo nhẫn và bông tai 1tr8 30%',1800000,2580000,30,780000,[]],
 ]){const u=L.docUuDai([t]);assert.deepEqual(NGAN(u),v,t);assert.ok(u.combo,t);assert.equal(u.soMon,v[4].length||2,t);assert.deepEqual(NGAN(L.docUuDai([L.dongUuDai(u)])),v,'đọc lại '+t);assert.ok(L.chiUuDai(L.dongUuDai(u)),'dòng giá '+t);assert.equal(L.khoaUuDai(L.docUuDai([L.dongUuDai(u)])),L.khoaUuDai(u),t);}
});
test('Giá lẻ: một món thì không bao giờ thành combo; nhiều mẫu lẻ mỗi mẫu một giá thì không cộng, không in bừa, chỉ cách gõ',()=>{
 for(const [t,thu,goc] of [['3tr 30%',3000000,4290000],['Mặt dây hình vỏ ốc bạc S925 ngọc trai biển 8li 1tr6 30%',1600000,2290000],['Dây bạc 45cm 550k 30%',550000,786000],['Mặt dây moissanite kèm dây 2tr',2000000,0],['mặt dây 1tr6 30% tặng kèm dây 550k',1600000,2290000],['Lắc tay bạc S925, xà cừ đen và ngọc biển 8 li, 3tr 30%',3000000,4290000],['Nhẫn garnet 3tr 30%, freeship đơn từ 2tr',3000000,4290000]]){const u=L.docUuDai([t]);assert.deepEqual([u.thu,u.goc,!!u.combo,u.mon],[thu,goc,false,undefined],t);}
 for(const t of [['nhẫn 1tr, bông tai 800k'],['Nhẫn 1tr 30%','Bông tai 800k 30%'],['giá lẻ: nhẫn 1tr 20%, bông tai 800k 10%']]){const u=L.docUuDai(t);assert.equal(u.thu,0,t[0]);assert.match(u.nhac.join(),/nhiều giá[^]*dấu \+/,t[0]);}
});
test('Sửa giá bài combo: đổi đúng món, đổi cả bộ, bỏ combo về bán lẻ',()=>{
 const sua=t=>NGAN(L.docUuDai([VO,...[].concat(t)])).slice(0,4);
 for(const [t,...v] of [['1tr5',2050000,2936000,30,886000],['2tr',2000000,3076000,34,1076000],['combo 2tr 30%',2000000,2860000,30,860000],['40%',2150000,3587000,40,1437000],['dây 600k',2200000,3148000,30,948000],['mặt 1tr7 20%',2250000,2916000,22,666000],['giảm 500k',2150000,2650000,18,500000],['bỏ sale',2150000,0,0,0],['bán lẻ',1600000,2290000,30,690000],['giá lẻ 1tr7 20%',1700000,2130000,20,430000],['bán lẻ dây',550000,786000,30,236000],['nhẫn 1tr 30% + dây 550k 30%',1550000,2216000,30,666000]]){
  assert.deepEqual(sua(t),v,t);const g=L.gopUuDai(L.docUuDai([VO]),t);assert.deepEqual(sua(g),v,'ghép '+t+' → '+g);assert.ok(L.chiUuDai(g),g);}
 assert.equal(L.docUuDai([VO,'ẩn giá']).thu,0);assert.equal(L.docUuDai([VO,'bán lẻ','1tr5']).combo,undefined);
});
test('Combo: mọi cách gõ giá thường gặp ra cùng một kết quả, không cách nào âm thầm in sai số',()=>{
 const dung=[2150000,3076000,30,926000];
 for(const t of ['Mặt dây vỏ ốc 1.600k 30% + dây 550k 30%','Mặt dây vỏ ốc 1600 30% + dây 550 30%','mặt 1tr6 sale 30% kèm dây 550 sale 30%','Mặt dây 1t6 30% + dây 550k 30%','Mặt dây 1 triệu 6 30% + dây 550 nghìn 30%','Mặt dây 1tr6 30% + dây 550 ngàn 30%','Giá mặt: 1tr6 (-30%)\nGiá dây: 550k (-30%)','Mặt dây hình vỏ ốc bạc S925 ngọc trai biển 8li\n1tr6 30%\nDây bạc xi bạch kim\n550k 30%','Mặt dây 1tr6 30%, dây chuyền bạc 550k 30%','Mặt dây 1tr6 30% + dây 550k 30% → 2tr150','Mặt dây 1tr6 30% + dây 550k 30% (có bán lẻ)','Combo 2tr150 (mặt dây 1tr6 30% + dây 550k 30%)','2 món: mặt dây 1tr6 30%, dây 550k 30%','Dây 550k 30% + mặt dây 1tr6 30%','30% mặt dây 1tr6 + 30% dây 550k','Mặt dây 1tr6 30% + dây 550k 30%, tặng hộp quà trị giá 100k','Mặt dây 1tr6 30% + dây 550k 30%, phí ship 30k']){const u=L.docUuDai([t]);assert.deepEqual(NGAN(u).slice(0,4),dung,t);assert.equal(u.soMon,2,t);assert.deepEqual(u.nhac,[],t);}
 // một giá cho cả bộ
 for(const [t,thu,goc,so] of [['Combo mặt dây vỏ ốc + dây bạc 2tr150 30%',2150000,3080000,2],['Combo mặt dây + dây 2tr150, giá gốc 3tr076',2150000,3076000,2],['trọn bộ mặt dây và dây 2tr150 30%',2150000,3080000,2],['Set nhẫn và bông tai 1tr8 30%',1800000,2580000,2],['Combo mặt 1tr6 và dây 550k còn 1tr9',1900000,2150000,2],['Mặt dây 2tr3 -> 1tr6 + dây 790k -> 550k',2150000,3090000,2]]){const u=L.docUuDai([t]);assert.deepEqual([u.thu,u.goc,!!u.combo,u.soMon,u.kem],[thu,goc,true,so,undefined],t);const v=L.docUuDai([L.dongUuDai(u)]);assert.deepEqual([v.thu,v.goc,v.combo],[thu,goc,true],'đọc lại '+t);}
 assert.deepEqual(NGAN(L.docUuDai(['Combo mặt dây vỏ ốc + dây bạc 2tr150 30%','2tr'])).slice(0,2),[2000000,2860000]);assert.equal(L.docUuDai(['Combo mặt dây vỏ ốc + dây bạc 2tr150 30%','2tr']).combo,true);
 // chưa chắc thì hỏi, không in bừa
 for(const [t,re] of [['Mặt dây vỏ ốc + dây bạc 2tr150 30%',/giá riêng của dây bạc[^]*combo 2\.150\.000đ 30%/],['Mặt dây vỏ ốc + dây bạc 2tr150, giá gốc 3tr076',/Gõ lại/],['Mặt dây 1tr6 30% + dây 550k 30%, mua cả bộ giảm thêm 10%',/Chưa tính phần giảm thêm/]])assert.match(L.docUuDai([t]).nhac.join(),re,t);
 assert.equal(L.docUuDai(['Mặt dây vỏ ốc + dây bạc 550k 30%','combo 2tr150 30%']).thu,2150000); // giá sợi dây cũ không cộng thêm vào giá combo
 // giá lẻ: số trần, giá gốc của sợi dây; mã hàng và tuổi bạc không phải giá
 for(const [t,thu,goc] of [['Nhẫn garnet 1.600k 30%',1600000,2290000],['Nhẫn garnet 890 30%',890000,1272000],['Dây bạc 550k, giá gốc 790k',550000,790000],['30%, freeship đơn từ 2tr nhẫn 900k',900000,1286000],['30%, freeship đơn từ 2tr  900k',900000,1286000],['nhẫn 2859 30%',0,0],['nhẫn bạc 925 30%',0,0],['nhẫn #2850 30%',0,0]]){const u=L.docUuDai([t]);assert.deepEqual([u.thu,u.goc,!!u.combo],[thu,goc,false],t);}
});
test('Ghi chú chỉ có một giá đứng sau sợi dây: AI đọc ra đúng con số đó thì in là giá cả bộ, không cộng trùng',()=>{
 const mot='Mặt dây vỏ ốc bạc S925 + dây bạc 2tr150 30%',j=call(prep,{[btn]:[{chat_id,act:'r',draft_id:'D1i1',arg:'auto',brief:''}],'Bài: đọc (viết lại)':[coMeta({notes:mot})],'Catalog: sản phẩm opalina.vn':[]})[0];
 const kiem=gia=>L.docMeta(call('Kiểm bài',{[prep]:[j]},[{choices:[{message:{content:JSON.stringify({caption:'A 🐚',km:{nhan:'',phan_tram:30,gia}})}}]}])[0]).ud;
 for(const g of [2150000,3080000]){const u=kiem(g);assert.deepEqual([u.thu,u.goc,u.combo],[2150000,3080000,true],String(g));}
});
test('Bài combo đang mở: gõ tên món kèm giá là đổi giá món đó, không bị coi là mô tả mới; bỏ dây thì còn mặt dây',()=>{
 for(const [t,...v] of [['mặt dây 1tr7 20%',2250000,2916000,22],['dây 600',2200000,3148000,30],['mặt 1500',2050000,2936000,30],['dây chuyền 600k',2200000,3148000,30],['dây 40%',2150000,3207000,32],['trọn bộ 2tr',2000000,3076000,34],['cả bộ 1tr7',1700000,3076000,44],['bỏ dây',1600000,2290000,30],['không bán kèm dây',1600000,2290000,30],['chỉ bán dây',550000,786000,30]]){
  assert.deepEqual(NGAN(L.docUuDai([VO,t])).slice(0,3),v,t);assert.deepEqual(NGAN(L.docUuDai([L.gopUuDai(L.docUuDai([VO]),t)])).slice(0,3),v,'ghép '+t);assert.equal(L.nutSua('D1i1',t,Date.now())[0],'km',t);}
 for(const t of ['Nhẫn garnet đỏ 7 li','mặt dây hình vỏ ốc ngọc trai 1tr6','lắc tay cho mẹ'])assert.equal(L.chiUuDai(t,true),false,t);
 assert.equal(L.cungMon(VO,'mặt dây 1tr7'),true);assert.equal(L.cungMon(VO,'dây 600'),true);assert.equal(L.cungMon(VO,'nhẫn 1tr 30%'),false);
 assert.equal(L.chiUuDai('mặt dây 1tr6'),false); // chưa mở bài nào thì vẫn là mô tả của một bộ
 const nhap={...nhapFB,notes:VO,updated_ms:Date.now()-6e4};for(const t of ['mặt dây 1tr7 20%','dây 600','trọn bộ 2tr']){const r=goTin(t,[],[nhap]);assert.deepEqual([r.act,r.nut,r.draft_id,r.brief],['revise','km',nhap.draft_id,t],t);}
 assert.notEqual(goTin('nhẫn 1tr 30%',[],[nhap]).nut,'km'); // khác loại trang sức: không đổi giá bài đang mở
});
test('Combo đang mở: một dòng nêu giá một món và giá cả bộ thì sửa vào combo, không rơi món nào (bìa “COMBO 1 MÓN”, 15:41 ngày 23/12/2026)',()=>{
 const bo=v=>[2000000,v,...(v===3148000?[36,1148000]:[34,1076000])],mon=[['Mặt dây hình vỏ ốc',1600000,2290000,30],['Dây bạc xi bạch kim',600000,858000,30]];
 for(const t of ['dây 600, trọn bộ 2tr','dây 600k; combo 2tr','dây 600 trọn bộ 2tr','dây 600\ntrọn bộ 2tr','trọn bộ 2tr\ndây 600','trọn bộ 2tr, dây 600','trọn bộ 2tr (dây 600)','`dây 600`, `trọn bộ 2tr`','dây 600 / cả bộ 2tr','dây 600. Trọn bộ 2tr','giữ mặt, dây 600, trọn bộ 2tr','dây 600, set 2tr','dây 600 = 2tr']){
  const g=L.gopUuDai(L.docUuDai([VO]),t,null,VO),u=L.docUuDai(L.thayUuDai(VO,g));assert.deepEqual(NGAN(u),[...bo(3148000),mon],t+' → '+g);assert.equal(u.soMon,2,t);assert.deepEqual(u.nhac,[],t);assert.equal(L.chiUuDai(t,true),true,t);}
 // đúng lượt thật: chữ trong bài và dữ liệu vẽ bìa đều đủ hai món; bấm "bán lẻ" sau đó vẫn về giá mặt dây
 const r=coMeta({notes:VO,theme:'light'}),k=nhanh('km',r,{brief:'dây 600, trọn bộ 2tr'}),ud=L.docMeta(k).ud;assert.match(k.caption,/COMBO 2 MÓN[^]*2\.000\.000đ \(giá gốc 3\.148\.000đ[^]*Mặt dây hình vỏ ốc: mua lẻ 1\.600\.000đ[^]*Dây bạc xi bạch kim: mua lẻ 600\.000đ/);assert.equal(ud.mon.length,2);
 assert.deepEqual(NGAN(L.docMeta(nhanh('km',k,{brief:'bán lẻ'})).ud).slice(0,3),[1600000,2290000,30]);
 // bản nháp đã lỡ lưu dòng "combo dây 600.000đ nguyên giá, trọn bộ 2.000.000đ" đọc lại là đủ món
 assert.deepEqual(L.docUuDai(VO+'\nsale combo dây 600.000đ nguyên giá, trọn bộ 2.000.000đ').mon.map(m=>[m.thu,m.giam]),[[1600000,30],[600000,0]]);
 // bài mới có giá một món, giá món kia lấy từ web, combo ba món
 const N='Mặt dây hình vỏ ốc bạc S925';for(const [ds,sp,...v] of [[[N+' 1tr6 30%','dây 600, trọn bộ 2tr'],null,2000000,2890000],[[N+' 1tr6 30%\ndây 600\ntrọn bộ 2tr'],null,2000000,2890000],[[N,'dây 600, trọn bộ 2tr'],{price:1600000},2000000,2200000],[['Nhẫn garnet 1tr 30%','bông tai 800k, trọn bộ 1tr7'],null,1700000,2230000],[['Nhẫn bạc 1tr 30% + bông tai 800k 20% + lắc tay 1tr2 10%','bông tai 700, trọn bộ 2tr5'],null,2500000,3645000]]){
  let n=ds[0];for(const t of ds.slice(1))n=L.thayUuDai(n,L.gopUuDai(L.docUuDai(n,sp),t,sp,n));const u=L.docUuDai(n,sp);assert.deepEqual([u.thu,u.goc],v,ds.join(' → ')+' → '+n);assert.equal(u.soMon,ds[0].split('+').length>2?3:2);}
 // chỉ biết giá một món: in giá trọn bộ, nói rõ còn thiếu gì, không in "COMBO 1 MÓN"
 for(const t of [N+'\ndây 600, trọn bộ 2tr',N+'\ndây 600\ntrọn bộ 2tr',N+' + dây bạc 600k, trọn bộ 2tr']){const u=L.docUuDai([t]);assert.deepEqual([u.thu,u.goc,u.combo,u.mon],[2000000,0,true,undefined],t);assert.match(u.nhac.join(),/Mới có giá dây[^]*600\.000đ và giá trọn bộ 2\.000\.000đ/,t);}
 const thieu=nhanh('km',coMeta({notes:N,theme:'light'},{ud:null}),{brief:'dây 600, trọn bộ 2tr'});assert.match(thieu._warn.join(),/Mới có giá dây/);
});
test('Combo đang mở: gõ lại giá các món mà không nhắc mức giảm thì giữ mức giảm; bớt món thì bot nói rõ; “nguyên giá”, “bỏ sale” thì hết giảm',()=>{
 const r=coMeta({notes:VO,theme:'light'}),sua=t=>nhanh('km',r,{brief:t}),so=t=>NGAN(L.docMeta(sua(t)).ud).slice(0,3);
 assert.deepEqual(so('mặt dây 1tr7 + dây 600'),[2300000,3288000,30]);assert.match(sua('mặt dây 1tr7 + dây 600')._warn.join(),/Giữ mức giảm đang có[^]*bỏ sale/);
 assert.deepEqual(so('mặt dây 1tr7 nguyên giá + dây 600 nguyên giá'),[2300000,0,0]);assert.deepEqual(so('dây 600 nguyên giá'),[2200000,2890000,23]);assert.deepEqual(so('mặt dây 1tr7 20% + dây 600'),[2300000,2730000,15]);
 const ba=coMeta({notes:'Nhẫn bạc 1tr 30% + bông tai 800k 20% + lắc tay 1tr2 10%',theme:'light'});assert.match(nhanh('km',ba,{brief:'nhẫn 1tr1 + bông tai 700k'})._warn.join(),/Combo giờ còn 2 món, không có lắc tay/);
 const mot=nhanh('km',coMeta({notes:'Mặt dây hình vỏ ốc bạc S925 2tr',theme:'light'}),{brief:'dây 600'});assert.equal(L.docMeta(mot).ud.thu,2600000);assert.match(mot._warn.join(),/2\.000\.000đ là giá mặt dây hình vỏ ốc[^]*dây 600\.000đ, trọn bộ 2\.000\.000đ/);
});
test('Combo: chuỗi sửa giá bất kỳ, gõ từng tin hay đọc cả ghi chú đều ra đúng số của phép tính độc lập',()=>{
 let sd=20261223;const rnd=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff,pick=a=>a[Math.floor(rnd()*a.length)],cham=v=>String(v).replace(/\B(?=(\d{3})+$)/g,'.')+'đ',chu=v=>pick([cham(v),v/1000+'k',v>=1e6?Math.floor(v/1e6)+'tr'+(v%1e6/1e5||''):v/1000+' nghìn']);
 const M=()=>pick([12,15,16,17,18])*1e5,D=()=>pick([40,50,55,60,65])*1e4,T=()=>pick([19,20,21,22])*1e5,P=()=>pick([10,20,30,40]);
 const lam=[s=>{const v=s.d[0]=D();s.t=null;return 'dây '+pick([chu(v),v/1000]);},s=>{s.d=[D(),P()];s.t=null;return 'dây '+chu(s.d[0])+' '+s.d[1]+'%';},s=>{s.m[0]=M();s.t=null;return 'mặt dây '+chu(s.m[0]);},s=>{s.t=[T(),0];return pick(['trọn bộ ','combo ','cả bộ '])+chu(s.t[0]);},
  s=>{s.d[0]=D();s.t=[T(),0];return 'dây '+pick([chu(s.d[0]),s.d[0]/1000])+pick([', ','; ',' ','\n',' / '])+pick(['trọn bộ ','combo '])+chu(s.t[0]);},s=>{s.d[0]=D();s.t=[T(),0];return pick(['trọn bộ ','combo '])+chu(s.t[0])+pick([', ','\n'])+'dây '+chu(s.d[0]);},s=>{s.m[0]=M();s.t=[T(),0];return 'mặt '+chu(s.m[0])+', trọn bộ '+chu(s.t[0]);},
  s=>{s.m[0]=M();s.d[0]=D();s.t=null;return 'mặt dây '+chu(s.m[0])+pick([' + ',' và ',', '])+'dây '+chu(s.d[0]);},s=>{s.m=[M(),P()];s.d=[D(),P()];s.t=null;return 'mặt dây '+chu(s.m[0])+' '+s.m[1]+'% + dây '+chu(s.d[0])+' '+s.d[1]+'%';},s=>{const p=P();for(const x of [s.m,s.d,s.t])if(x)x[1]=p;return p+'%';},s=>{for(const x of [s.m,s.d,s.t])if(x)x[1]=0;return 'bỏ sale';}];
 const goc=([v,p])=>{if(!p)return v;const b=v<1e6?1000:10000;return Math.ceil(v/(1-p/100)/b-1e-9)*b;};
 const dung=s=>{let {m,d,t}=s;if(t&&t[0]===m[0]+d[0]){if(t[1]){m=[m[0],t[1]];d=[d[0],t[1]];}t=null;}const thu=t?t[0]:m[0]+d[0],g=t?.[1]?goc(t):goc(m)+goc(d);return [thu,g>thu?g:0,...m,...d];},ra=u=>[u.thu,u.goc,...(u.mon||[]).flatMap(x=>[x.thu,x.pct])];
 for(let i=0;i<350;i++){const s={m:[1600000,30],d:[550000,30],t:null},cau=[VO];let n=VO;for(let k=0;k<3;k++){const c=pick(lam)(s);cau.push(c);n=L.thayUuDai(n,L.gopUuDai(L.docUuDai(n),c,null,n));assert.deepEqual(ra(L.docUuDai(n)),dung(s),'từng tin: '+cau.slice(1).join(' → '));if(!cau.slice(1).some(x=>/\n/.test(x)))assert.deepEqual(ra(L.docUuDai(cau)),dung(s),'đọc cả: '+cau.slice(1).join(' → '));}}
});
test('Gõ lại cả câu mô tả kèm giá của chính bài đang mở là sửa giá bài đó, không ghi vào bộ ảnh cũ còn chờ (15:54 ngày 23/12/2026)',()=>{
 const nhap={...nhapFB,notes:VO+'\nsale combo dây 600.000đ nguyên giá, trọn bộ 2.000.000đ',updated_ms:HN-6e4};
 for(const inbox of [boHong,[]])for(const t of [VO,VO.replace('1tr6','1tr7'),'flash sale mặt dây hình vỏ ốc 1tr5 + dây 500 đến 25/12']){const r=goTin(t,inbox,[nhap]);assert.deepEqual([r.act,r.nut,r.draft_id,r.brief],['revise','km',nhap.draft_id,t],t);}
 for(const t of ['Mặt dây hình bướm bạc S925 ngọc trai biển 8li 1tr6 30%','Mặt dây hình vỏ ốc bạc S925 ngọc trai biển 9li 1tr6','Mặt dây bạc S925 ngọc trai 1tr6 30%','Mặt dây hình vỏ ốc bạc S925 ngọc trai biển 8li'])assert.notEqual(goTin(t,boHong,[nhap]).nut,'km',t); // khác một chữ, quá chung chung hoặc không có giá: không đổi giá bài đang mở
 assert.notEqual(goTin(VO,[anhChup(60,'g9',{used_by:'menu',created_ms:HN-1e3})],[nhap]).nut,'km'); // vừa gửi bộ ảnh mới hơn thì mô tả là của bộ đó
});
test('Bài và bìa combo in tổng của cả bộ kèm từng món; đổi giá món nào thì bìa cũng vẽ lại',()=>{
 const r=coMeta({notes:VO,theme:'light'});assert.match(r.caption,/^🔥 SALE · COMBO 2 MÓN · GIẢM NGAY 926\.000đ\n💰 Trọn bộ chỉ còn 2\.150\.000đ \(giá gốc 3\.076\.000đ, giảm 30%\)\n▫️ Mặt dây hình vỏ ốc: 1\.600\.000đ \(giá gốc 2\.290\.000đ, giảm 30%\)\n▫️ Dây bạc xi bạch kim: 550\.000đ \(giá gốc 786\.000đ, giảm 30%\)\n/);
 const k=nhanh('km',r,{brief:'1tr5'});assert.match(k.caption,/Trọn bộ chỉ còn 2\.050\.000đ[^]*Mặt dây hình vỏ ốc: 1\.500\.000đ/);assert.match(k._warn.join(),/Hiểu 1\.500\.000đ là giá riêng mặt dây[^]*combo 1\.500\.000đ/);
 const tb=nhanh('km',r,{brief:'2tr'});assert.match(tb.caption,/Trọn bộ chỉ còn 2\.000\.000đ[^]*mua lẻ 1\.600\.000đ/);assert.match(tb._warn.join(),/là giá trọn bộ/);
 assert.match(nhanh('km',r,{arg:'p20'}).caption,/2\.150\.000đ \(giá gốc 2\.688\.000đ, giảm 20%\)/);assert.match(nhanh('km',r,{arg:'tat'}).caption,/Giá combo 2 món: 2\.150\.000đ\n▫️ Mặt dây/);assert.match(nhanh('km',r,{arg:'flash'}).caption,/^⚡ FLASH SALE · COMBO 2 MÓN · GIẢM NGAY 926/);
 const le=nhanh('km',r,{brief:'bán lẻ'});assert.match(le.caption,/^🔥 SALE · GIẢM NGAY 690\.000đ\n💰 Chỉ còn 1\.600\.000đ/);assert.doesNotMatch(nhanh('km',le,{brief:'1tr5'}).caption,/combo/i);
 assert.match(nhanh('km',r).reply,/combo 2 món 2\.150\.000đ[^]*▫️ Mặt dây[^]*bán lẻ/);
 const khoa=['1tr6 30% + dây 550k 30%','1tr5 30% + dây 650k 30%','2tr150 30%'].map(t=>L.khoaUuDai(L.docUuDai([t])));assert.equal(new Set(khoa).size,3,khoa.join());for(const x of khoa)assert.match(x,/^[a-z0-9-]+$/);
});
test('Bản nháp soạn trước khi có combo: mở ra là tính lại chữ và bìa cho cả bộ; bài một món giữ nguyên, không bắt vẽ lại',()=>{
 const cu={ma:'sale',ten:'SALE',icon:'🔥',dip:'',thu:1600000,goc:2290000,giam:30,pct:30,bot:0,tiet_kiem:690000,den:'',to:'tien',luat:2},r=coMeta({notes:VO,theme:'light'},{ud:cu,uk:'sale-2290-1600t30'}),M=L.docMeta(r);
 assert.deepEqual([M.ud.thu,M.ud.goc,M.doi,M.ud.ten],[2150000,3076000,true,'SALE']);assert.notEqual(M.uk,'sale-2290-1600t30');const v=nhanh('v',r);assert.equal(v._route,'anh');assert.match(v.caption,/COMBO 2 MÓN/);assert.match(v._warn.join(),/đọc combo/);
 assert.equal(L.docMeta({...r,status:'posted'}).ud.thu,1600000);
 const mot=L.docMeta(coMeta({},{ud:{...cu,thu:3000000,goc:4290000,tiet_kiem:1290000},uk:'sale-4290-3000t30'}));assert.deepEqual([mot.ud.thu,mot.doi,mot.uk],[3000000,undefined,'sale-4290-3000t30']);
});
test('Bìa combo: dải giá cao thêm một hàng cho từng món, ảnh sản phẩm vẫn không bị che; một món thì dải giá như cũ',()=>{
 const a=new Function('Buffer',src('dai-gia.js')+src('ve-bia.js')+src('hoa-tiet.js')+';return {buildCover,addDeal,loadLogo,dealBar,canvas}')(Buffer),logo=a.loadLogo(LOGO),color=[1,250,3],anh=flat(600,800,color),dem=c=>{let n=0;for(let p=0;p<c.d.length;p+=3)if(c.d[p]===1&&c.d[p+1]===250&&c.d[p+2]===3)n++;return n;};
 const mot=L.docUuDai(['3tr 30%']),hai=L.docUuDai([VO]),nam=L.docUuDai(['nhẫn 1tr 10% + bông tai 1tr 10% + lắc tay 1tr 10% + dây chuyền 1tr 10% + charm 1tr 10%']);
 const cao=u=>a.addDeal(anh,{...u,nhan:'SALE'},'SALE',FONT).h-800;assert.ok(cao(hai)>cao(mot)*1.4&&cao(hai)<cao(mot)*1.5);assert.equal(cao(nam),cao(hai));
 for(const u of [hai,nam])assert.equal(dem({d:a.addDeal(anh,{...u,nhan:'SALE'},'SALE',FONT).d.subarray(0,600*800*3)}),600*800);
 for(const st of ['','tapchi','lehoi']){const c=a.buildCover([anh,anh],'light',st,KIT,FONT,logo,{...hai,nhan:'SALE'});assert.ok(c&&dem(c)>60000,st);}
 const ten=['Mặt dây','Dây','Dây chuyền','Nhẫn','Bông tai','Hoa tai','Khuyên tai','Lắc tay','Lắc chân','Vòng tay','Vòng cổ','Chuỗi','Kiềng','Charm','Cài áo','Trâm','Hộp quà','Món thứ nhất','COMBO 2 MÓN','LẺ +-%'].join('').toUpperCase();assert.equal([...ten].filter(c=>c!==' '&&!FONT.sans[c]).join(''),'','font bìa phải có đủ chữ để in tên món');
});
test('Soạn bài combo: AI được dặn viết cho cả bộ, bot không báo nhầm khi AI đọc ra giá tổng hoặc giá từng món',()=>{
 const j=call(prep,{[btn]:[{chat_id,act:'r',draft_id:'D1i1',arg:'auto',brief:''}],'Bài: đọc (viết lại)':[coMeta({notes:VO})],'Catalog: sản phẩm opalina.vn':[]})[0];assert.match(j.messages[1].content,/BÁN THEO COMBO 2 món: mặt dây hình vỏ ốc \+ dây bạc xi bạch kim\. Viết cho cả bộ/);
 const kiem=gia=>call('Kiểm bài',{[prep]:[j]},[{choices:[{message:{content:JSON.stringify({caption:'A 🐚',km:{nhan:'',phan_tram:30,gia}})}}]}])[0];for(const g of [2150000,3076000,1600000,550000])assert.doesNotMatch(kiem(g)._warn.join(),/AI hiểu giá/,String(g));assert.match(kiem(1900000)._warn.join(),/đang in combo 2 món 2\.150\.000đ/);assert.match(kiem(2150000).caption,/COMBO 2 MÓN · GIẢM NGAY 926\.000đ/);
 const w=web.wFacts(['Mặt dây moissanite 8 li bạc S925 xi bạch kim 1tr6 30% + dây bạc xi bạch kim 550k 30%'],WEB);assert.deepEqual([w.gia,w.gia_ban,w.gia_day,w.gia_combo],[2290000,1600000,{goc:786000,ban:550000},null]);
 const c=web.wFacts(['Mặt dây moissanite 8 li bạc S925 xi bạch kim 1tr6 30% + dây 550k 30%, combo 2tr'],WEB);assert.deepEqual([c.gia_ban,c.gia_combo],[1600000,{goc:3076000,ban:2000000}]);
 // 25/12/2026: chỉ có giá combo thì bán trọn bộ đúng giá đó, không hỏi tách giá.
 const bo=web.wFacts(['Combo mặt dây và dây bạc S925 2tr 30%'],WEB);assert.equal(bo.tron_bo,true);assert.doesNotMatch(bo.thieu.join(),/giá/);assert.match(bo.canh_bao.join(),/2\.000\.000đ là giá trọn bộ/);
 const n=web.wFacts(['Nhẫn garnet 7 li bạc S925 1tr 30% + bông tai garnet 800k 30%'],WEB);assert.equal(n.gia_ban,1000000);assert.match(n.canh_bao.join(),/chỉ đăng nhẫn/);
});

// ===== Mẫu dải ưu đãi (dai-gia.js) =====
const DG=new Function('THEME_KIT','cfg',src('uu-dai.js')+src('bai.js')+src('gio.js')+src('dai-gia.js')+src('kieu.js')+src('bia.js')+src('sua-bai.js')+';return {DAI_GIA,DAI_DIP,daiDung,timDai,ganDai,maDai,nutSua,coverKey,postPhotos,datKieu,tach,docUuDai}')(JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json',import.meta.url))),cfg);
test('Dải ưu đãi: 12 mẫu, mỗi dịp một mẫu hợp, phần lớn không phải màu đỏ; dịp trang nhã không dùng mẫu săn sale',()=>{
 const ma=DG.DAI_GIA.map(d=>d.ma),TK=JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json',import.meta.url))),CK=JSON.parse(fs.readFileSync(new URL('../data/cover-kit.json',import.meta.url)));
 assert.equal(new Set(ma).size,12);assert.ok(['kinh','khung'].every(m=>ma.includes(m)));
 for(const [th,o] of Object.entries(DG.DAI_DIP)){assert.ok(TK[th]||CK[th],th);assert.ok(o[''],th);for(const [k,m] of Object.entries(o)){assert.ok(ma.includes(m),th+k);assert.ok(!k||(TK[th]?.kieu||[]).some(x=>x.ma===k),th+' không có kiểu '+k);}}
 for(const th of Object.keys(TK))if(th!=='_doc')assert.ok(DG.DAI_DIP[th],'thiếu mẫu dải cho dịp '+th);
 for(const th of ['vulan','teacher','mother'])for(const m of Object.values(DG.DAI_DIP[th]))assert.ok(!['ve','son','ruybang'].includes(m),th);
 const ra=Object.entries(TK).filter(([t])=>t!=='_doc').flatMap(([t,v])=>(v.kieu||[{ma:''}]).map(k=>DG.daiDung('pair.'+k.ma,t,{ma:'sale'}).ma));assert.ok(new Set(ra).size>=10,String(new Set(ra).size));assert.ok(ra.filter(m=>m==='son').length<ra.length/8);
 assert.equal(DG.daiDung('pair.tuyet','christmas',{ma:'sale'}).ma,'kinh');assert.equal(DG.daiDung('pair.tuyet','christmas',{ma:'bf'}).ma,'den');assert.equal(DG.daiDung('pair.tuyet.nga','christmas',{ma:'bf'}).ma,'nga');assert.equal(DG.daiDung('light','christmas',null).ma,'kinh');
});
test('Dải ưu đãi: hiểu chữ gõ, không nhầm với kiểu trang trí, giá hay lời nhờ viết lại',()=>{
 for(const [t,m] of [['dải trong suốt','khung'],['đổi dải giảm giá sang kính mờ','kinh'],['dải giảm giá màu xanh rêu nhé','reu'],['Cho dải giá màu đen','den'],['dải nhũ vàng','vang'],['dải đỏ viền vàng','son'],['dải trong suốt viền vàng','khung'],['band giảm giá transparent','khung'],['dải tự chọn','auto'],['đổi dải giảm giá','menu'],['dải hồng phấn','hong'],['dải ưu đãi kiểu ruy băng','ruybang']])assert.equal(DG.timDai(t),m,t);
 for(const t of ['nền dải ngọc trai','trang trí dải lụa','dải ngân hà','3tr 30%','dải trong suốt 3tr 30%','viết vui hơn','kể về dải ngọc trai trắng của mẹ','giảm giá 30%','dây chuyền trắng'])assert.equal(DG.timDai(t),'',t);
 assert.deepEqual(DG.nutSua('D1','dải trong suốt',Date.now()),['dg','khung']);assert.deepEqual(DG.nutSua('D1','đổi dải giảm giá',Date.now()),['dg','']);assert.equal(DG.nutSua('D1','3tr 30%',Date.now())[0],'km');assert.equal(DG.nutSua('D1','trang trí dải ngọc trai',Date.now())[0],'tt');assert.equal(DG.nutSua('D1W','dải trong suốt',Date.now())[0],'w');
});
test('Dải ưu đãi: chế độ ảnh và khóa bìa. Đổi dải không vẽ lại ảnh nền; bìa bản cũ vẫn dùng được; đổi trang trí, đổi dịp giữ mẫu dải đã chọn',()=>{
 assert.deepEqual(DG.tach('pair.tuyet.kinh'),{bo:'pair',ma:'tuyet',dai:'kinh'});assert.deepEqual(DG.tach('pair.tuyet.xyz').dai,'');assert.equal(DG.ganDai('pair','kinh'),'pair..kinh');assert.equal(DG.ganDai('pair.tuyet.kinh',''),'pair.tuyet');
 assert.equal(DG.coverKey('event.tuyet.kinh','christmas'),'v3_event.tuyet_christmas');assert.equal(DG.coverKey('pair.tuyet.kinh','christmas','sale-1'),'v4_pair.tuyet.kinh_christmas_usale-1');
 const anh=edits=>[{kind:'photo',key:'a',edits},{kind:'photo',key:'b'}];
 assert.deepEqual(DG.postPhotos(anh({'v3_pair.tuyet_christmas_uX':'cu.jpg'}),'pair.tuyet','christmas',10,'X').keys,['cu.jpg','a','b']);
 assert.deepEqual(DG.postPhotos(anh({'v3_pair.tuyet_christmas_uX':'cu.jpg','v4_pair.tuyet_christmas_uX':'moi.jpg'}),'pair.tuyet','christmas',10,'X').keys,['moi.jpg','a','b']);
 assert.equal(DG.postPhotos(anh({'v4_pair.tuyet_christmas':'nen.jpg'}),'pair.tuyet.kinh','christmas',10,'X').thieu,true);
 assert.equal(DG.datKieu('pair.tuyet.kinh','christmas','D1','chau'),'pair.chau.kinh');assert.equal(DG.datKieu('light..kinh','','D1'),'light..kinh');assert.equal(DG.datKieu('none','','D1'),'none');
 const doi=(o,b)=>call('Ảnh: đổi chế độ',{[btn]:[{chat_id,draft_id:'D1i1',arg:'',...b}]},[coMeta(o)])[0];
 const menu=doi({image_mode:'pair.tuyet.nga'},{act:'dg'});assert.equal(menu._menu,'dai');assert.equal(menu.o.length,12);assert.deepEqual(menu.o.filter(x=>x[0].startsWith('✅')).map(x=>x[1]),['dg|D1i1|nga']);assert.ok(menu.o.every(x=>Buffer.byteLength(x[1])<=64));assert.match(menu.reply,/Giấy ngà/);
 const m2=doi({image_mode:'pair.tuyet'},{act:'dg'});assert.match(m2.reply,/Kính mờ trong suốt \(tự chọn\)/);assert.match(m2.tu,/^✅/);
 assert.equal(doi({image_mode:'pair.tuyet'},{act:'dg',arg:'reu'}).image_mode,'pair.tuyet.reu');assert.equal(doi({image_mode:'pair.tuyet.reu'},{act:'dg',arg:'auto'}).image_mode,'pair.tuyet');assert.equal(doi({image_mode:'original'},{act:'dg',arg:'reu'}).image_mode,'original..reu');
 assert.match(doi({},{act:'dg',arg:'la'}).reply,/không còn dùng/);assert.equal(doi({image_mode:'pair.tuyet.reu'},{act:'tt',arg:'chau'}).image_mode,'pair.chau.reu');assert.equal(doi({image_mode:'pair.tuyet.reu'},{act:'g',arg:'lehoi'}).image_mode,'pair_lehoi.tuyet.reu');
 assert.match(call('Ảnh: đổi chế độ',{[btn]:[{chat_id,act:'dg',draft_id:'D1i1',arg:'reu'}]},[bai({notes:'Lắc tay bạc',meta_json:''})])[0]._warn.join(),/chưa có giá/);
 const m=JSON.parse(coMeta().media_json);m[0].edits={'v3_event.tuyet_christmas':'nen.jpg'};const [p]=call('Ảnh: chuẩn bị',{},[coMeta({image_mode:'event.tuyet.reu',media_json:JSON.stringify(m)})]);assert.deepEqual([p._noi,p._ai,p._dai.ma],[true,false,'reu']);
});
test('Dải ưu đãi: mẫu nào cũng đủ tương phản, không đè ảnh sản phẩm, ảnh đơn giữ nguyên từng điểm; ảnh chính combo lớn hơn bản cũ',()=>{
 const V=new Function('Buffer',src('dai-gia.js')+src('ve-bia.js')+src('hoa-tiet.js')+';return {buildCover,addDeal,loadLogo,nenDai,canvas,hex,tuongPhan,decorate,backdrop,rng,DAI_GIA,CAO_COMBO}')(Buffer),logo=V.loadLogo(LOGO),color=[1,250,3],anh=flat(600,900,color),dem=(c,m=color)=>{let n=0;for(let p=0;p<c.d.length;p+=3)if(c.d[p]===m[0]&&c.d[p+1]===m[1]&&c.d[p+2]===m[2])n++;return n;};
 const hai={...DG.docUuDai(['mặt dây 1tr6 30% + dây 550k 30%']),nhan:'SALE GIÁNG SINH'};assert.equal(hai.mon.length,2);
 for(const D of V.DAI_GIA){const acc=V.hex('#6f97b8');
  if(Array.isArray(D.nen))for(const n of D.nen)for(const k of ['chu','nhan']){const mau=D[k]?V.hex(D[k]):k==='chu'?[255,252,244]:V.hex('#fff0c2');assert.ok(V.tuongPhan(V.hex(n),mau)>=4.5||D.ma==='vang'&&V.tuongPhan(V.hex(n),mau)>=4,D.ma+' '+k+' '+n+' '+V.tuongPhan(V.hex(n),mau).toFixed(2));}
  else for(const nen of [[10,26,51],[250,248,240],[128,128,128],null]){const c=V.canvas(600,200);for(let y=0;y<200;y++)for(let x=0;x<600;x++){const p=(y*600+x)*3,q=nen||((x>>5)+(y>>5)&1?[245,245,245]:[20,40,70]);c.d[p]=q[0];c.d[p+1]=q[1];c.d[p+2]=q[2];}const S=V.nenDai(c,20,20,560,160,D,acc,false,110);let xau=99;for(let y=48;y<152;y++)for(let x=50;x<550;x++){const p=(y*600+x)*3;xau=Math.min(xau,V.tuongPhan([c.d[p],c.d[p+1],c.d[p+2]],S.chu));}assert.ok(xau>=4.2,D.ma+' trên nền '+nen+': '+xau.toFixed(2));}
  const im=flat(600,900,[9,8,7]),b=V.addDeal(im,hai,hai.nhan,FONT,D,acc);assert.ok(b.h>900);assert.deepEqual(Buffer.from(b.d.subarray(0,600*900*3)),Buffer.from(im.d),D.ma);
  const c=V.buildCover([anh,flat(600,900,[250,1,3]),flat(600,900,[250,1,3]),flat(600,900,[250,1,3])],'christmas','',KIT,FONT,logo,hai,'tuyet',D);assert.deepEqual([c.w,c.h],[1080,1350]);assert.ok(dem(c)>.26*1080*1350,D.ma+' ảnh chính '+(dem(c)/1080/1350).toFixed(3)); // bản cũ: 0,21
 }
});
test('Dải ưu đãi: nút trên bot, menu 12 mẫu, lệnh từ web và ghi chú khi soạn mới',()=>{
 const text=JSON.stringify(nodes['TG: gửi bài + nút duyệt']);assert.match(text,/dg\|/);const menu=nodes['TG: menu dải giá'].inlineKeyboard.rows.flatMap(r=>r.row.buttons);assert.equal(menu.length,DG.DAI_GIA.length+2);
 assert.equal(w.connections['Ảnh: đi đâu?'].main[3][0].node,'Dash? TG: menu dải giá');
 const v=see([coMeta({image_mode:'pair.tuyet'})])[0];assert.equal(v.dai_label,'🏷 Dải giảm giá: Kính mờ trong suốt (tự chọn)');assert.match(see([coMeta({image_mode:'pair.tuyet.ve'})])[0].dai_label,/Vé ưu đãi$/);
 const LENH=JSON.parse(fs.readFileSync(new URL('../data/lenh-web.json',import.meta.url)));for(const d of [...DG.DAI_GIA.map(x=>x.ma),'auto'])assert.match(d,new RegExp(LENH.dg.arg));
 const soan=chu=>compose('photo',rows.map((r,i)=>i?r:{...r,text:chu}));assert.match(soan('Lắc tay bạc S925 đính xà cừ, giá 3tr6 giảm 30%\ndải trong suốt').image_mode,/\.khung$/);assert.doesNotMatch(soan('Lắc tay bạc S925 đính xà cừ, giá 3tr6').image_mode,/khung|kinh/);
});
test('Khóa 9router nằm trong credential, không ghi trong node; node nào gọi 9router cũng đi IP LAN',()=>{
 let dem=0;for(const f of ['content-studio/workflow.json','content-dashboard/workflow.json','content-dashboard/workflow-lenh.json','content-dashboard/workflow-soan.json','content-dashboard/workflow-quan-ly.json','content-dashboard/workflow-dong-bo.json']){
  for(const n of JSON.parse(fs.readFileSync(new URL('../n8n/'+f,import.meta.url))).nodes){assert.ok(!(n.parameters.headerParameters?.parameters||[]).some(p=>/authorization/i.test(p.name)),f+' '+n.name);
   if(!/:20128\//.test(n.parameters.url||''))continue;dem++;assert.ok(n.parameters.url.startsWith('http://192.168.1.201:20128/v1/'),n.name);assert.deepEqual([n.parameters.authentication,n.parameters.nodeCredentialType,n.credentials],['predefinedCredentialType','openAiApi',{openAiApi:{id:'Ki4MqjBHeBaCB9M4',name:'9router Opalina (IP LAN)'}}],n.name);}}
 assert.equal(dem,7);
});

test('Bố cục workflow: không node nào đè nhau, giãn chỉ đổi vị trí và giữ nguyên thứ tự chạy của các nhánh',()=>{
 assert.deepEqual(deNhau(w.nodes),[]);const ghi=w.nodes.find(n=>/stickyNote/.test(n.type)),[gx,gy]=ghi.position;assert.ok(w.nodes.every(n=>n===ghi||n.position[0]>=gx+ghi.parameters.width||n.position[0]+O_RONG<=gx||n.position[1]>=gy+ghi.parameters.height||n.position[1]+O_CAO<=gy),'ghi chú không đè node nào');
 // Bản dựng chen chúc: hai hàng sát nhau, một node cùng chỗ khác cột
 const n=(name,x,y)=>({name,type:'n8n-nodes-base.code',parameters:{jsCode:name},position:[x,y]}), ds=[n('a',0,0),n('b',240,-40),n('c',240,40),n('d',150,-70),n('e',240,40.5)], cao=l=>[...l].sort((p,q)=>p.position[1]-q.position[1]||p.position[0]-q.position[0]).map(x=>x.name).join();
 const truoc=cao(ds), ruot=JSON.stringify(ds.map(({position,...x})=>x));assert.ok(deNhau(ds).length>3);gianNode(ds);assert.deepEqual(deNhau(ds),[]);assert.equal(cao(ds),truoc);assert.equal(JSON.stringify(ds.map(({position,...x})=>x)),ruot);assert.ok(ds.every(x=>x.position.every(v=>Number.isInteger(v)&&v%16===0)));assert.ok(O_RONG>=240);
 const nut=w.nodes.find(n=>n.name==='Nút gì?'), duoi=w.nodes.filter(n=>n!==nut&&Math.abs(n.position[0]-nut.position[0])<O_RONG&&n.position[1]>nut.position[1]);assert.ok(duoi.every(n=>n.position[1]-nut.position[1]>=96+32*(nut.parameters.rules.values.length-2)+96),'node nhiều ngả cao hơn node thường, tên bên dưới không bị che');
});
