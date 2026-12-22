// node n8n/content-studio/build.mjs && node --test scripts/test-studio.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w = JSON.parse(fs.readFileSync(new URL('../n8n/content-studio/workflow.json',import.meta.url)));
const nodes = Object.fromEntries(w.nodes.map(n => [n.name,n.parameters]));
const cfg = {maxPhotos:10, allowedUserIds:['7'], postSlots:['11:30','20:00'], occasionLeadDays:7};
const items = rows => ({all:()=>rows.map(json=>({json})),first:()=>({json:rows[0]})});
function call(name, data={}, input=[]) {
  const ctx = {'Cấu hình':[cfg],...data};
  const $ = k => ({isExecuted:k in ctx,...items(ctx[k]||[])});
  const fn = new Function('$','$input','$getWorkflowStaticData',nodes[name].jsCode);
  return fn($,items(input),()=>({})).map(i=>i.json);
}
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
 for(const x of saved){assert.equal(x.status,'review');assert.equal(x.product_ids,'');assert.doesNotMatch(x.caption,/3tr6|buom|2\.990\.000/);assert.match(x.caption.split('🛍')[0],/\p{Extended_Pictographic}/u);}
 const preview=call('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':saved},saved);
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
 assert.equal(compose('split',[...rows,{...rows[2],msg_id:'7:99',id:99}]).empty,true);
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
 assert.equal(nodes['TG: duyệt video hoặc chữ'].inlineKeyboard.rows.length,2);
 assert.match(JSON.stringify(nodes['TG: duyệt video hoặc chữ']),/\$json\.draft_id/);
 assert.equal(nodes['TG: chọn cách tách'].inlineKeyboard.rows.flatMap(r=>r.row.buttons).length,4);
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
const note=(m,all)=>call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[m]},all)[0];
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
 assert.equal(note(m,[...waiting,other]).skip,true);assert.equal(note({...m,anchor:'22'},[...waiting,other]).anchor,22);
 assert.equal(compose('photo',[...waiting,{...rec,id:20,media_group:'brief:22'}]).empty,true);
 assert.equal(note(message('🎄'),waiting).skip,true);assert.equal(note({...m,anchor:'99'},waiting).skip,true);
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
test('Bìa ghép là ảnh MỚI đăng kèm đủ ảnh gốc, đúng ở xem trước lẫn lúc đăng, không ghép video',()=>{
 const [mode]=call('Ảnh: đổi chế độ',button('','g'),[draft]);assert.equal(mode.image_mode,'pair');
 const [plan]=call('Ảnh: chuẩn bị',{},[mode]);assert.equal(plan._pair,true);assert.equal(plan._keys.length,2);
 const m=JSON.parse(draft.media_json);m[0].edits={v3_pair_light:'pair.jpg'};
 const pair={...mode,theme:'light',media_json:JSON.stringify(m)};
 assert.equal(call('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':[pair]},[pair])[0].preview_key,'pair.jpg');
 assert.deepEqual(call('Đăng: danh sách media',{'Đăng: chọn bài':[pair]}).map(x=>x.key),['pair.jpg','one','two']);
 const text=call('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':[pair]},[pair])[0].text;assert.match(text,/đăng 3 ảnh: 1 bìa mới \+ 2 ảnh gốc/);assert.doesNotMatch(text,/CHƯA CÓ LOGO/);
 assert.equal(call('Ảnh: đổi chế độ',button('','g'),[{...draft,media_json:'[{"kind":"photo","key":"one"}]'}])[0]._stop,true);
});

test('Reply hoặc /sua giữ đúng ID, từ chối người lạ và nháp đã đóng',()=>{
 const msg=(text,more={})=>call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{text,chat:{id:7},message_id:81,from:{id:7},...more}}]})[0];
 const typed=msg('/sua D2612220818i11 Lắc tay xà cừ tặng mẹ');assert.equal(typed.act,'revise');assert.equal(typed.draft_id,'D2612220818i11');
 assert.equal(msg('Lắc tay ngọc biển',{reply_to_message:{from:{is_bot:true},text:'Đã nhận. Bộ #6 · Anh gửi thêm 1–2 dòng'}}).anchor,'6');
 assert.equal(msg('Nhẫn Garnet',{reply_to_message:{from:{is_bot:true},text:'📝 BẢN NHÁP D2612220818i11'}}).act,'revise');
 assert.equal(msg('/sua D123 Lắc tay',{from:{id:9}}).act,'reply');assert.equal(msg('/mota 6 Nhẫn Garnet').anchor,'6');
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
  const [result]=call('Kiểm bài',{[prep]:[j],'Soạn: gắn ảnh':[{seen}]},[model]);assert.equal(result.image_mode,expected);
 }
 const j=compose('photo');j.rewrite=true;
 assert.equal(call('Kiểm bài',{[prep]:[j]},[{}])[0]._reject,true);
});
test('Mô tả trước, ghi chú trong lúc tải, điều hướng và cache theo dịp',()=>{
 const start={...message('Bông tai Topaz tặng mẹ'),media_group:'',id:4,used_by:''};
 assert.equal(compose('split',[...bare,start]).empty,false);
 const pending=note(start,bare.map((r,i)=>i?r:{...r,used_by:'uploading'}));assert.equal(pending.silent,true);
 assert.equal(notify([...bare,{...pending,id:90,used_by:''}]).filter(i=>i.needsBrief).length,0);
 const row={...draft,theme:'christmas',image_mode:'pair'};
 assert.equal(call('Ảnh: chuẩn bị',{},[row])[0]._cacheKey,'v3_pair_christmas');
 assert.equal(call('Ảnh: chuẩn bị',{},[{...row,theme:'valentine'}])[0]._cacheKey,'v3_pair_valentine');
 assert.equal(w.connections['Thiếu mô tả?'].main[0][0].node,'TG: xin mô tả');
 assert.equal(w.connections['Viết lại: bước nào?'].main[0][0].node,'TG: chọn giọng');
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
  const j=compose('photo',rows.map((r,i)=>i?r:{...r,text:r.text+'. '+say}));assert.equal(j.image_mode==='event'?'light':j.image_mode,mode,say);
 }
 assert.equal(call('Ảnh: đổi chế độ',button('tapchi','g'),[draft])[0].image_mode,'pair_tapchi');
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
 const bad=save({_ok:false,_why:'ảnh lỗi'},{});assert.match(call('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':[bad]},[bad])[0].text,/CHƯA CÓ LOGO/);
});
const KIT=JSON.parse(fs.readFileSync(new URL('../data/cover-kit.json',import.meta.url))),FONT=JSON.parse(fs.readFileSync(new URL('../data/cover-font.json',import.meta.url))),LOGO=JSON.parse(fs.readFileSync(new URL('../data/logo.json',import.meta.url)));
const art=new Function('Buffer',fs.readFileSync(new URL('../n8n/content-studio/code/ve-bia.js',import.meta.url),'utf8')+';return {buildCover,stampLogo,loadLogo,writePng,readBmp,arrange}')(Buffer);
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
const web=new Function(fs.readFileSync(new URL('../n8n/content-studio/code/web-chuan.js',import.meta.url),'utf8')+';return {wFacts,wBuild,wCheck,wMoney}')();
const other=[{id:1,name:'Sản phẩm khác',sku:'OPL-X-1',slug:'khac',permalink:'https://opalina.vn/san-pham/khac/',description:'<p>a</p>'}];
const make=(note,ai={},cat=other)=>{const f=web.wFacts([].concat(note),WEB),warn=[],P=web.wBuild(f,ai,WEB,cat,warn);return {f,P,warn,...web.wCheck(P,f,WEB,cat,3)};};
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
test('Web: trùng mẫu bị khóa; đá lạ không có phần riêng bị khóa; lắc tay chưa có danh mục bị khóa',()=>{
 const n='Bông tai nữ 4 cánh hoa mini moissanite trắng 4 li bạc S925 giá 800k',a=make(n).P;
 assert.match(make(n,{},[{id:9,name:a.name,sku:'OPL-Z-9',slug:a.slug,permalink:'https://opalina.vn/z/'}]).loi.join(),/đã có trên web/);
 assert.ok(make('nhẫn ruby thiên nhiên 6 li bạc S925 giá 2tr').loi.length);
 assert.equal(make('lắc tay bạc S925 ngọc trai biển 8 li giá 3tr6').P.danh_muc.id,23);
 assert.match(make('lắc tay bạc S925 moissanite trắng 4 li giá 2tr').loi.join(),/danh mục/);
});
test('Web: nhẫn có size, mặt dây có mặt/dây/combo với giá cộng đúng',()=>{
 assert.equal(make('nhẫn trái tim garnet thiên nhiên 7 li bạc S925 giá 1178k').P.variations.length,WEB.size_nhan[1]-WEB.size_nhan[0]+1);
 const v=make('mặt dây chuyền hoa hồng moissanite trắng 6,5 li bạc S925 giá gốc 1250k giá bán 990k').P.variations;
 assert.deepEqual(v.map(x=>Number(x.sale_price)),[990000,266000,1256000,1256000]);assert.deepEqual(v.map(x=>Number(x.regular_price)),[1250000,295000,1545000,1545000]);
});
const pick='Web: chọn bài đăng',wrow=(o={},p={})=>{const P=make('mặt dây chuyền hoa hồng moissanite trắng 6,5 li bạc S925 giá gốc 1250k giá bán 990k').P;return {draft_id:'D9W',chat_id,status:'web_review',updated_ms:1,media_json:JSON.stringify([{key:'a.jpg'},{key:'b.jpg'}]),product_json:JSON.stringify({...P,loi:[],nhac:[],...p}),...o};};
const press=(act,r,c={})=>call(pick,{...button('',act),'Cấu hình':[{...cfg,webReady:true,...c}]},[r])[0];
test('Web: chỉ đăng khi chủ shop bấm, đủ điều kiện, đã nối WordPress; bấm hai lần không đăng hai lần',()=>{
 assert.equal(press('wp',wrow())._route,'post');assert.equal(press('wx',wrow())._route,'drop');
 assert.match(press('wp',wrow({},{loi:['chưa có giá']})).reply,/chưa có giá/);assert.match(press('wp',wrow(),{webReady:false}).reply,/Chưa nối WordPress/);
 assert.match(press('wp',wrow({status:'web_posting',updated_ms:Date.now()})).reply,/Đang đăng/);assert.match(press('wp',wrow({status:'web_posted',permalink:'L'})).reply,/Đã đăng rồi: L/);
 assert.equal(press('wp',wrow({chat_id:'8'}))._route,'stop');
});
test('Web: trùng SKU thì dừng, nháp dở của chính bot thì làm tiếp, WordPress từ chối thì báo, dryRun không ghi',()=>{
 const plan=(rows,c={})=>call('Web: kế hoạch đăng',{[pick]:[wrow()],'Cấu hình':[{...cfg,...c}]},rows),mine={id:5,status:'draft',meta_data:[{key:'_opalina_studio',value:'D9W'}]};
 assert.deepEqual(plan([{}]).map(x=>[x._route,x.key]),[['anh','a.jpg'],['anh','b.jpg']]);
 assert.match(plan([{id:5,name:'khác',meta_data:[]}])[0]._loi,/đã có trên web/);
 assert.deepEqual([plan([{...mine,images:[{id:1},{id:2}]}])[0]].map(x=>[x._route,x.own,x.images]),[['san_pham',5,[1,2]]]);
 assert.equal(plan([{...mine,images:[]}])[0].own,5);assert.equal(plan([{...mine,status:'publish'}])[0]._route,'xong');
 assert.match(plan([{code:'rest_forbidden',message:'Không có quyền',data:{status:401}}])[0]._loi,/WordPress từ chối/);assert.equal(plan([{}],{dryRunPost:true})[0].dry,true);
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
 const k={status:'web_posted',permalink:'https://opalina.vn/san-pham/x/',product_ids:'5'},fb={draft_id:'D9',status:'review',fb_post_id:'',product_ids:'',caption:'Chào\n\n🛍 opalina.vn\n☎ Hotline'};
 const go=o=>call('Web: gắn link bài FB',{'Web: kết quả':[k],[pick]:[wrow()]},[{...fb,...o}])[0];
 assert.match(go({}).caption,/Chào\n\nGiá 990\.000đ \(mặt dây\)\n\n🛍 Xem mẫu: https:\/\/opalina\.vn\/san-pham\/x\/\n☎/);assert.equal(go({status:'posted'})._fb,false);assert.equal(go({status:'scheduled'})._fb,false);
});
test('Skill Hermes chép đúng prompt ảnh đang chạy, có đủ 3 skill trong bộ cài',()=>{
 const sk=fs.readFileSync(new URL('../hermes/skills/opalina-event-visual/SKILL.md',import.meta.url),'utf8'),blocks=sk.split(/^```.*\n/m).filter((_,i)=>i%2).map(b=>b.trim());
 const head=blocks.find(b=>b.startsWith('Retouch')),light=blocks.find(b=>b.startsWith('Art direction: one')),event=blocks.find(b=>b.startsWith('Art direction: a finished'));
 for(const [mode,art] of [['light',light],['event',event]]){const [p]=call('Ảnh: chuẩn bị',{},[{draft_id:'D1',chat_id,image_mode:mode,theme:'christmas',media_json:JSON.stringify([{key:'a',kind:'photo'}])}]);
  const scene=p._prompt.match(/Background and styling: (.*?)\. Balance/)[1];assert.equal(p._prompt,head.replace('<SCENE>',scene).replace('<ART DIRECTION> ',art+' '),mode);}
 const inst=fs.readFileSync(new URL('../hermes/install.sh',import.meta.url),'utf8');for(const s of fs.readdirSync(new URL('../hermes/skills/',import.meta.url)))assert.match(inst,new RegExp('for s in .*'+s));
});
test('Logo đọc được trên mọi nền bìa: tương phản tối thiểu 4,5:1',()=>{
 const lin=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4,L=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const logo=art.loadLogo(LOGO),avg=v=>{const s=[0,0,0];let n=0;for(let p=0;p<v.rgba.length;p+=4)if(v.rgba[p+3]>200){n++;for(let k=0;k<3;k++)s[k]+=v.rgba[p+k];}return s.map(x=>x/n);};
 const low=[];for(const [t,v] of Object.entries(KIT)){if(t==='_doc')continue;for(const [tone,bg] of [['sang',v.dark[0]],['toi',v.light[1]]]){const [a,b]=[L(avg(logo[tone])),L(hex(bg))].sort((x,y)=>y-x),r=(a+.05)/(b+.05);if(r<4.5)low.push(t+' '+tone+' '+r.toFixed(1));}}
 assert.deepEqual(low,[]);
});
