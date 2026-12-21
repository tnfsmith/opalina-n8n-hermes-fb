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
 const [image]=call('Ảnh: chuẩn bị',{},[checked]);assert.match(image._prompt,/EXACTLY identical/);assert.match(image._prompt,/brush glints/);
 const saved=call('Ảnh: ghi vào bài',{'Ảnh: chuẩn bị':[image],'Ảnh: lấy kết quả':[{_ok:true,_key:'edited/cover.jpg'}],'R2: lưu ảnh đã sửa':[{}]});
 assert.equal(saved.length,2);assert.notEqual(saved[0].draft_id,saved[1].draft_id);assert.notEqual(saved[0].caption,saved[1].caption);
 for(const x of saved){assert.equal(x.status,'review');assert.equal(x.product_ids,'');assert.doesNotMatch(x.caption,/3tr6|buom|2\.990\.000/);assert.match(x.caption.split('🛍')[0],/\p{Extended_Pictographic}/u);}
 const preview=call('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':saved},saved);
 assert.deepEqual(preview.map(p=>p.preview_key),['edited/cover.jpg','']);assert.match(preview[1].text,/BÀI VIDEO/);
 const route=x=>call('Đăng: danh sách media',{'Đăng: chọn bài':[x]});
 assert.deepEqual(route(saved[0]).map(x=>x.key),['edited/cover.jpg','file1']);assert.deepEqual(route(saved[1]),[{kind:'video',key:'file2'}]);
 const upload=ids=>call('FB: gom ảnh',{'Đăng: chọn bài':[saved[0]]},ids.map(id=>({id})))[0];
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
