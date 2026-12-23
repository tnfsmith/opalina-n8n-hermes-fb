// Ảnh và clip gửi chung: lưu riêng từng phần, nhắc phần còn lại. node n8n/content-studio/build.mjs && node --test scripts/test-tu-lieu.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=JSON.parse(fs.readFileSync(new URL('../n8n/content-studio/workflow.json',import.meta.url))), nodes=Object.fromEntries(w.nodes.map(n=>[n.name,n.parameters]));
const cfg={maxPhotos:10,allowedUserIds:['7'],postSlots:['11:30','20:00'],occasionLeadDays:7,kenh:[],linkTrongBai:true}, chat_id='7', GIO=3600e3, NAY=Date.now();
const items=rows=>({all:()=>rows.map(json=>({json})),first:()=>({json:rows[0]})});
function call(name,data={},input=[]) { const ctx={'Cấu hình':[cfg],...data}, $=k=>({isExecuted:k in ctx,...items(ctx[k]||[])}); return new Function('$','$input',nodes[name].jsCode)($,items(input)).map(i=>i.json); }
const MOTA='Mặt dây hình vỏ ốc bạc S925 ngọc trai biển 8li 1tr6 30% + dây bạc xi bạch kim 550k 30%', luc=NAY-5*GIO;
const anh=(id,them={})=>({id,chat_id,msg_id:'7:'+(164+id),kind:'photo',r2_key:'inbox/a'+id+'.jpg',mime:'image/jpeg',text:'',media_group:'alb',used_by:id===49?'menu':'',created_ms:luc,...them}), clip=(id,them={})=>anh(id,{kind:'video',r2_key:'inbox/c'+id+'.mp4',mime:'video/mp4',...them});
const chu={id:54,chat_id,msg_id:'7:300',kind:'text',text:MOTA,media_group:'brief:49',used_by:'',created_ms:luc+9e4};
const BO=[anh(49),anh(50),clip(51),anh(52),anh(53),chu], dung=(rows,d)=>rows.map(r=>({...r,used_by:d}));
const nut=(act,draft_id='49',arg='')=>({'TG: đọc nút':[{chat_id,user_id:'7',act,draft_id,arg}]});
const xuLy=(b,inbox,posts=[])=>call('Tư liệu: xử lý',{...b,'Tư liệu: đọc dòng của chat':inbox},posts)[0];
const nhac=(viec,draft_id,inbox,posts,moi=true)=>xuLy({'Nhắc: việc gì?':[{chat_id,draft_id,viec,moi}]},inbox,posts);
const soan=(b,inbox,them={})=>call('Soạn: chuẩn bị',{...b,'Soạn: tư liệu của chat':inbox,'Catalog: sản phẩm opalina.vn':[{id:1,name:'Nhẫn thử',permalink:'https://opalina.vn/san-pham/x/',prices:{price:'1'}}],...them})[0];
const bai=(draft_id,status,media,them={})=>({draft_id,chat_id,status,theme:'christmas',image_mode:'light',notes:MOTA,caption:'x',product_json:'[]',media_json:JSON.stringify(media),created_ms:luc+GIO,updated_ms:luc+2*GIO,schedule_ms:0,fb_post_id:status==='posted'?'1':'',meta_json:'',...them});
const A=[49,50,52,53].map(i=>({kind:'photo',key:'inbox/a'+i+'.jpg'})), V=[{kind:'video',key:'inbox/c51.mp4',referencePhotos:['inbox/a49.jpg']}];
const ghi=(inbox,o)=>{const m=new Map(inbox.map(r=>[r.msg_id,r]));let id=900;for(const r of o.luu||o)m.set(r.msg_id,{id:m.get(r.msg_id)?.id||id++,...r});for(const d of o.doi||[]){const r=m.get(d.msg_id);if(r&&(r.used_by||'')===d.cu)m.set(d.msg_id,{...r,used_by:d.used_by});}return [...m.values()];};
const chuNut=o=>(o.tin||o).ban_phim.rows.map(r=>r.row.buttons[0].text), maNut=o=>(o.tin||o).ban_phim.rows.map(r=>r.row.buttons[0].additionalFields.callback_data);
const daLuu=()=>ghi(dung(BO,'D2612231203i49'),soan(nut('c','49','split'),BO).luu_rieng);

test('Bấm soạn: ảnh và clip được lưu thành hai dòng riêng, chỉ trỏ tới tệp có sẵn, dù chọn cách nào',()=>{
 for(const cach of ['split','photo','video']) {
  const j=soan(nut('c','49',cach),BO);assert.equal(j.empty,false);assert.deepEqual(j.luu_rieng.map(r=>[r.msg_id,r.kind,r.used_by,r.media_group]),[['7:tl49a','tulieu','tulieu','tl:49'],['7:tl49v1','tulieu','tulieu','tl:49']]);
  const [a,v]=j.luu_rieng.map(r=>JSON.parse(r.text));assert.deepEqual(a.tep.map(t=>t.key),A.map(t=>t.key));assert.deepEqual(v.tep.map(t=>t.key),['inbox/c51.mp4']);assert.deepEqual(v.chu,[MOTA]);
  assert.deepEqual(j.used_keys.sort(),BO.map(r=>r.msg_id).sort());
 }
 assert.deepEqual(soan(nut('c','49',''),BO.filter(r=>r.kind!=='video')).luu_rieng,[]); // chỉ có ảnh: bài nháp đã giữ đủ
 // cùng số bộ thì cùng khóa: bấm lại không sinh thêm dòng
 assert.equal(ghi(daLuu(),soan(nut('c','49','split'),BO).luu_rieng).length,daLuu().length);
});
test('Đăng xong bài ảnh: nhắc clip kèm nút mở nháp và hẹn giờ; clip đã hẹn hoặc đã đăng thì im lặng',()=>{
 const posts=[bai('D2612231203i49','posted',A),bai('D2612231203i49V','review',V)], o=nhac('dang','D2612231203i49',daLuu(),posts);
 assert.match(o.tin.reply,/Đã đăng bài ảnh\. Bộ #49 còn bài clip chưa đăng/);assert.match(o.tin.reply,/🖼 4 ảnh: ✅ đã đăng/);assert.match(o.tin.reply,/🎬 1 clip: 📝 có bản nháp/);
 assert.equal(maNut(o)[0],'v|D2612231203i49V');assert.match(maNut(o)[1],/^s\|D2612231203i49V\|20\d{6}1130$/);assert.match(maNut(o)[2],/^s\|D2612231203i49V\|20\d{6}2000$/);assert.equal(maNut(o).at(-1),'tl|49');
 for(const n of maNut(o))assert.ok(Buffer.byteLength(n)<=64);
 for(const st of ['scheduled','posted','posting'])assert.equal(nhac('dang','D2612231203i49',daLuu(),[posts[0],{...posts[1],status:st,schedule_ms:NAY+GIO}]),undefined,st);
 // giờ gợi ý né bài đã hẹn sẵn
 const t=maNut(o)[1].split('|')[2], ms=Date.UTC(+t.slice(0,4),t.slice(4,6)-1,+t.slice(6,8),11,30)-7*GIO;
 assert.notEqual(maNut(nhac('dang','D2612231203i49',daLuu(),[...posts,bai('Dkhac','scheduled',[],{schedule_ms:ms})]))[1],maNut(o)[1]);
});
test('Hẹn bài ảnh: giờ gợi ý cho clip nằm sau bài đã hẹn; đổi giờ bài đã hẹn thì không nhắc lại',()=>{
 const lich=NAY+3*24*GIO, o=nhac('hen','D2612231203i49',daLuu(),[bai('D2612231203i49','scheduled',A,{schedule_ms:lich}),bai('D2612231203i49V','review',V)]);
 const t=maNut(o)[1].split('|')[2];assert.ok(Date.UTC(+t.slice(0,4),t.slice(4,6)-1,+t.slice(6,8))>lich);
 const viec=(them,ghiDuoc=true)=>call('Nhắc: việc gì?',{'Lịch/hủy: trả lời':[{}],'Bài: ghi lịch / hủy':[ghiDuoc?{draft_id:'D1'}:{}],'Bài: đặt lịch / hủy':[{chat_id,draft_id:'D1',status:'scheduled',previous:'review',...them}]})[0]?.viec;
 assert.equal(viec({}),'hen');assert.equal(viec({previous:'scheduled'}),undefined);assert.equal(viec({status:'cancelled'}),'huy');assert.equal(viec({},false),undefined);
});
test('Bộ soạn từ trước (như #49): hủy clip rồi vẫn tìm lại được, và được lưu riêng luôn',()=>{
 const cu=dung(BO,'D2612231203i49'), posts=[bai('D2612231541c2275','posted',A),bai('D2612231203i49','cancelled',A),bai('D2612231203i49V','cancelled',V)];
 const ds=xuLy(nut('tl','ds'),cu,posts);assert.match(ds.tin.reply,/1 bộ, 1 bộ còn phần chưa đăng/);assert.match(chuNut(ds)[0],/#49 🖼✅ 🎬⚪ Mặt dây/);assert.equal(maNut(ds)[0],'tl|49');
 const o=xuLy(nut('tl','49'),cu,posts);assert.deepEqual(o.luu.map(r=>r.msg_id),['7:tl49a','7:tl49v1']);assert.equal(maNut(o)[0],'kn|D2612231203i49V');assert.match(o.tin.reply,/1 clip: ⚪ chưa đăng, bản nháp trước đã hủy/);
 assert.doesNotMatch(o.tin.reply,/Giá đang khác/);
 const huy=nhac('huy','D2612231203i49V',cu,posts);assert.match(huy.tin.reply,/Chỉ hủy bản nháp\. Ảnh và clip của bộ #49 vẫn được giữ riêng/);assert.equal(huy.luu.length,2);
});
test('Chỉ soạn bài ảnh: báo clip đã lưu, bấm Soạn bài clip thì lấy mô tả, giá, dịp của bài ảnh mới nhất',()=>{
 const inbox=daLuu(), anhMoi=bai('D2612231203i49','posted',A,{notes:MOTA+'\ncombo 2tr',meta_json:JSON.stringify({v:1,goc:'Dgoc',than:'x',the:[],ud:null,ls:[]})}), o=nhac('soan','D2612231203i49',inbox,[{...anhMoi,status:'review',fb_post_id:''}]);
 assert.match(o.tin.reply,/Đã lưu riêng 4 ảnh, 1 clip của bộ #49/);assert.ok(maNut(o).includes('tc|49|v1'));
 const x=xuLy(nut('tc','49','v1'),inbox,[anhMoi]);assert.deepEqual(x.soan.khoa,['7:tl49v1']);assert.equal(x.soan.goc,'Dgoc');assert.equal(x.tin,null);
 const j=soan({...nut('tc','49','v1'),'Tư liệu: xử lý':[x]},inbox);assert.equal(j.empty,false);assert.deepEqual(j.media.map(m=>m.key),['inbox/c51.mp4']);assert.deepEqual(j.vision_keys,['inbox/a49.jpg','inbox/a50.jpg']);assert.match(j.notes,/combo 2tr/);assert.equal(j.theme,'christmas');assert.equal(j.split_video,null);assert.equal(j.anchor_state,'tulieu');assert.deepEqual(j.used_keys,['7:tl49v1']);assert.notEqual(j.draft_id,'D2612231203i49');
 const [k]=call('Kiểm bài',{'Soạn: chuẩn bị':[j]},[{choices:[{message:{content:JSON.stringify({caption:'Vỏ ốc nhỏ.\n💌 Nhắn Opalina.',hashtags:[]})}}]}]);assert.equal(JSON.parse(k.meta_json).goc,'Dgoc');
 // soạn xong thì mở khóa dòng tư liệu, không đánh dấu là đã dùng hết
 assert.deepEqual(call('Soạn: tư liệu đã dùng',{'Kiểm bài':[k]},[{}]),[{msg_id:'7:tl49v1',used_by:'tulieu'}]);
});
test('Bấm hai lần, hai người cùng bấm: chỉ một lượt soạn; lượt hỏng quá 15 phút thì soạn lại được',()=>{
 const gio=t=>{const d=new Date(t+7*GIO),p=v=>String(v).padStart(2,'0');return 'busy:D'+String(d.getUTCFullYear()).slice(2)+p(d.getUTCMonth()+1)+p(d.getUTCDate())+p(d.getUTCHours())+p(d.getUTCMinutes())+'i9';};
 const khoa=t=>daLuu().map(r=>r.msg_id==='7:tl49v1'?{...r,used_by:gio(t)}:r), x=xuLy(nut('tc','49','v1'),daLuu(),[]);
 assert.equal(soan({...nut('tc','49','v1'),'Tư liệu: xử lý':[x]},khoa(NAY)).empty,true);
 const o=xuLy(nut('tc','49','v1'),khoa(NAY),[]);assert.equal(o.soan,null);assert.match(o.tin.reply,/đang được soạn/);
 assert.ok(xuLy(nut('tc','49','v1'),khoa(NAY-20*60e3),[]).soan);
 const da=xuLy(nut('tc','49','v1'),daLuu(),[bai('D9','review',V)]);assert.equal(da.soan,null);assert.match(da.tin.reply,/đã có bài rồi/); // bấm nút trên tin cũ
});
test('Gửi lại đúng ảnh, clip cũ kèm giá mới: hai bộ dùng chung tệp nhưng không lẫn bài và giá của nhau',()=>{
 // bộ 80 gửi sau, trùng tệp với bộ 49 (ma_file), rồi bộ 49 lại có thêm bài mới soạn sau lúc gửi bộ 80
 const moi=[anh(80,{media_group:'alb2',text:'Dây chuyền ngọc trai 5tr',created_ms:luc+2*GIO,r2_key:'inbox/a49.jpg',used_by:'menu'}),clip(81,{media_group:'alb2',created_ms:luc+2*GIO,r2_key:'inbox/c51.mp4'})], j=soan(nut('c','80','photo'),moi);assert.equal(j.bo,'80');
 const inbox=ghi([...daLuu(),...dung(moi,'D80')],j.luu_rieng), meta=bo=>JSON.stringify({v:1,goc:'D',than:'x',the:[],ud:null,ls:[],bo});
 const posts=[bai('D49b','review',V,{created_ms:luc+3*GIO,updated_ms:luc+4*GIO,meta_json:meta('49')}),bai('D80','review',[A[0]],{notes:'Dây chuyền ngọc trai 5tr',created_ms:luc+2.5*GIO,meta_json:meta('80')})];
 const x=xuLy(nut('tc','80','v1'),inbox,posts);assert.ok(x.soan);assert.deepEqual(x.soan.notes,['Dây chuyền ngọc trai 5tr']);
 assert.match(nhac('dang','D49b',inbox,posts).tin.reply,/Bộ #49/);assert.match(nhac('dang','D80',inbox,posts).tin.reply,/Bộ #80/);
 // bài cũ chưa ghi số bộ: soạn trước lúc gửi bộ 80 thì không tính cho bộ 80
 assert.match(xuLy(nut('tl','80'),inbox,[bai('Dcu','posted',V,{created_ms:luc+GIO})]).tin.reply,/1 clip: ⚪ chưa soạn bài/);
 // số bộ đi theo bài khi viết lại, tách video
 const [k]=call('Kiểm bài',{'Soạn: chuẩn bị':[soan(nut('c','80','split'),moi)]},[{choices:[{message:{content:JSON.stringify({caption:'Vỏ ốc nhỏ.\n💌 Nhắn Opalina.',video_caption:'Xem clip.',hashtags:[]})}}]}]);assert.equal(JSON.parse(k.meta_json).bo,'80');assert.equal(JSON.parse(k._videoMeta).bo,'80');
});
test('Lưu riêng để soạn sau: bộ rời danh sách chờ, soạn cả hai bài từ tư liệu vẫn duyệt riêng',()=>{
 const o=xuLy(nut('lu','49'),BO,[]), sau=ghi(BO,o);assert.match(o.tin.reply,/Đã lưu riêng 4 ảnh, 1 clip/);assert.equal(maNut(o)[0],'tc|49|split');
 assert.ok(sau.filter(r=>r.kind!=='tulieu').every(r=>r.used_by==='luu'));assert.equal(soan(nut('c','49','split'),sau).empty,true);
 const x=xuLy(nut('tc','49','split'),sau,[]), j=soan({...nut('tc','49','split'),'Tư liệu: xử lý':[x]},sau);assert.equal(j.media.length,4);assert.equal(j.split_video.key,'inbox/c51.mp4');assert.deepEqual(j.used_keys,['7:tl49a','7:tl49v1']);assert.equal(j.nhieu_phan,true);
 // gõ số bộ đã cất: chỉ đúng chỗ, không báo "không còn chờ"
 const m={chat_id,kind:'text',msg_id:'7:999',text:'#49 giá 2tr',so:'49',con:'giá 2tr',chac:true};const g=call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[m],'Ghi chú: đọc bộ':sau},[])[0];assert.match(g.reply,/cất trong tư liệu/);assert.equal(maNut(g)[0],'tl|49');
 // chữ gõ tiếp không chui vào bộ đã cất
 assert.equal(call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[{chat_id,kind:'text',msg_id:'7:1000',text:'Nhẫn bạc S925 garnet 1tr'}],'Ghi chú: đọc bộ':sau},[])[0].media_group,undefined);
});
test('Nhiều clip một lượt: mỗi clip một phần, soạn clip đầu, nhắc các clip sau',()=>{
 const hai=[anh(49),clip(51),clip(52),{...chu}], j=soan(nut('c','49','video'),hai);assert.deepEqual(j.media.map(m=>m.key),['inbox/c51.mp4']);assert.deepEqual(j.luu_rieng.map(r=>r.msg_id),['7:tl49a','7:tl49v1','7:tl49v2']);
 const o=nhac('dang','D1',ghi(dung(hai,'D1'),j.luu_rieng),[bai('D1','posted',V)]);assert.match(o.tin.reply,/Đã đăng clip 1\. Bộ #49 còn bài ảnh và clip 2/);assert.deepEqual(maNut(o).slice(0,2),['tc|49|a','tc|49|v2']);
 const chiClip=[clip(49,{used_by:'menu'}),clip(51),{...chu}], k=soan(nut('c','49',''),chiClip);assert.equal(k.empty,false);assert.equal(k.media.length,1);assert.equal(k.luu_rieng.length,2);
});
test('Bỏ khỏi tư liệu rồi lấy lại; giá hai bài lệch thì nói trước',()=>{
 const inbox=daLuu(), o=xuLy(nut('tx','49'),inbox,[]);assert.ok(o.luu.every(r=>r.used_by==='dropped'));assert.match(o.tin.reply,/chưa có tệp nào bị xóa/);
 const bo=ghi(inbox,o);assert.match(xuLy(nut('tl','ds'),bo,[]).tin.reply,/Chưa có tư liệu/);assert.equal(maNut(xuLy(nut('tl','49'),bo,[]))[0],'lu|49');assert.ok(xuLy(nut('lu','49'),bo,[]).luu.every(r=>r.used_by==='tulieu'));
 assert.equal(nhac('dang','D1',bo,[bai('D1','posted',A)]),undefined);
 const lech=nhac('dang','D1',inbox,[bai('D1','posted',A,{notes:'nhẫn bạc S925 2tr',meta_json:JSON.stringify({v:1,goc:'D1',than:'',the:[],ud:{ma:'',thu:2e6,goc:0,luat:3},ls:[]})}),bai('D1V','cancelled',V)]);assert.match(lech.tin.reply,/⚠️ Giá đang khác nhau: bài clip ghi .*2\.150\.000đ.*; bài ảnh ghi 2\.000\.000đ/);
});
test('Rà kho: tệp lưu riêng được giữ mãi kể cả khi nháp đã hủy; bỏ rồi mới tính hạn; dòng hỏng thì dừng',()=>{
 const NG=24*GIO, cu=NAY-200*NG, tep=k=>({Key:k,Size:'10',LastModified:new Date(cu).toISOString()}), files=[...A,...V].map(m=>tep(m.key)), huy=[bai('D1','cancelled',A,{updated_ms:cu}),bai('D1V','cancelled',V,{updated_ms:cu})];
 const ra=inbox=>call('Dọn: báo cáo',{'Cấu hình':[{...cfg,giuNgay:{bo:30,rac:7,chu:60,nhap:60},notifyChatIds:['7']}],'TG: đọc tin':[{chat_id}],'Dọn: đọc bài':huy,'Dọn: đọc tư liệu':inbox},files)[0].reply;
 const inbox=daLuu().map(r=>({...r,created_ms:cu}));
 assert.match(ra(inbox.filter(r=>r.kind!=='tulieu')),/Đã hết hạn giữ, dọn được: 5 file/);
 assert.match(ra(inbox),/Đang dùng, giữ mãi: 5 file, 0 KB của 0 bài\n   trong đó 5 file/);
 assert.match(ra(inbox.map(r=>r.kind==='tulieu'?{...r,used_by:'dropped',created_ms:NAY-2*NG}:r)),/Đang dùng, giữ mãi: 0 file/);assert.doesNotMatch(ra(inbox.map(r=>r.kind==='tulieu'?{...r,used_by:'dropped',created_ms:NAY-2*NG}:r)),/dọn được: 5/);
 assert.match(ra(inbox.map(r=>r.kind==='tulieu'?{...r,text:'{hỏng'}:r)),/DỪNG GIỮA CHỪNG/);
});
test('Lệnh và menu: /tulieu, "tư liệu", nút trong /cho; lệnh từ web không nhắn thêm trừ khi vừa đăng',()=>{
 const doc=text=>{const o=call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:1,text}}]})[0];return [o.act,o.nut,o.draft_id].join();};
 for(const t of ['/tulieu','/tulieu@bot','tư liệu','Kho tư liệu','clip chưa đăng'])assert.equal(doc(t),'revise,tl,ds',t);assert.equal(doc('/tulieu 49'),'revise,tl,49');assert.equal(doc('/tulieu #49'),'revise,tl,49');
 assert.equal(doc('Mặt dây bạc S925, tư liệu đẹp').split(',')[0],'note');
 const cho=call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[{chat_id,kind:'menu',msg_id:'7:5',text:''}],'Ghi chú: đọc bộ':daLuu()},[bai('D5','review',A)])[0];assert.ok(maNut(cho).includes('tl|ds'));
 const viec=(them,dash)=>call('Nhắc: việc gì?',{'Cấu hình':[{...cfg,...(dash?{dash:{act:'x'}}:{})}],...them}).length;
 const dang={'Đăng: tin báo':[{}],'Đăng: kết quả':[{chat_id,draft_id:'D1',status:'posted'}]}, huy={'Lịch/hủy: trả lời':[{}],'Bài: ghi lịch / hủy':[{draft_id:'D1'}],'Bài: đặt lịch / hủy':[{chat_id,draft_id:'D1',status:'cancelled'}]};
 assert.equal(viec(dang,true),1);assert.equal(viec(huy,true),0);assert.equal(viec(huy,false),1);assert.equal(viec({...dang,'Đăng: kết quả':[{chat_id,draft_id:'D1',status:'failed'}]}),0);
});
test('Danh sách dài thì lật trang, bộ còn việc đứng trước, không quá 8 nút',()=>{
 let inbox=[];for(let i=0;i<20;i++)inbox.push(anh(100+i*2,{media_group:'g'+i,used_by:'D26122312'+(10+i)+'i1',text:MOTA,created_ms:luc+i}),clip(101+i*2,{media_group:'g'+i,used_by:'D26122312'+(10+i)+'i1',created_ms:luc+i}));
 const xong=[bai('Dx','posted',[{kind:'photo',key:'inbox/a138.jpg'}]),bai('Dy','posted',[{kind:'video',key:'inbox/c139.mp4'}])], thay=new Set();
 for(let t=0;t<3;t++){const o=xuLy(nut('tl','ds',String(t)),inbox,xong);assert.ok(maNut(o).length<=8);maNut(o).slice(0,-1).forEach(x=>thay.add(x));if(!t)assert.notEqual(maNut(o)[0],'tl|138');}
 assert.equal(thay.size,20);
});
