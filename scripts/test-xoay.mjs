// Lịch đăng lại, xoay vòng bài đã đăng. node n8n/content-studio/build.mjs && node n8n/content-dashboard/build.mjs && node --test scripts/test-xoay.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const doc=f=>JSON.parse(fs.readFileSync(new URL('../n8n/'+f,import.meta.url))), w=doc('content-studio/workflow.json'), nodes=Object.fromEntries(w.nodes.map(n=>[n.name,n.parameters])), ql=doc('content-dashboard/workflow-quan-ly.json'), nQL=Object.fromEntries(ql.nodes.map(n=>[n.name,n.parameters]));
const H=3600e3, N=24*H, VN=7*H, chat='7', cfg={maxPhotos:10,allowedUserIds:['7'],postSlots:['11:30','20:00'],kenh:[{ma:'web',bat:true,icon:'🛍',chu:'Website',link:'https://opalina.vn'}],linkTrongBai:true};
const at=s=>Date.parse(s+':00+07:00'), gioVN=t=>new Date(t+VN).toISOString().slice(5,16).replace('T',' ');
// Đồng hồ giả: mã trong node chỉ thấy Date.now() và new Date() của thời điểm đang thử.
let NAY=at('2026-12-23T18:30'); const That=Date; class Gio extends That{constructor(...a){a.length?super(...a):super(NAY);}static now(){return NAY;}}
const items=r=>({all:()=>r.map(json=>({json})),first:()=>({json:r[0]})});
const DICH=new Map(); // mỗi node chỉ dịch mã một lần
function chay(code,ctx,input=[]){const $=k=>({isExecuted:k in ctx,...items(ctx[k]||[{}])});if(!DICH.has(code))DICH.set(code,new Function('$','$input','Date',code));return DICH.get(code)($,items(input),Gio).map(i=>i.json);}
const goi=(ten,ctx,input)=>chay(nodes[ten].jsCode,{'Cấu hình':[cfg],...ctx},input);
let so=0;const ud=(o={})=>({ma:'sale',ten:'SALE',icon:'🔥',thu:3e6,goc:429e4,giam:30,pct:30,tiet_kiem:129e4,to:'tien',den:'',luat:null,...o});
const LUAT=Number(nodes['Xoay: chọn bài'].jsCode.match(/const LUAT_GIA = (\d+)/)[1]);
const bai=(draft_id,dang,o={})=>{const {meta={},...r}=o;return{id:++so,draft_id,chat_id:chat,status:'posted',theme:'christmas',image_mode:'pair',product_ids:'',product_json:'[]',caption:'Lời bài '+draft_id,media_json:JSON.stringify([{key:'inbox/2026/12/'+draft_id+'.jpg',kind:'photo'}]),notes:'nhẫn '+draft_id+' bạc S925\n3tr 30%',schedule_ms:0,fb_post_id:'1_'+draft_id,permalink:'https://www.facebook.com/1_'+draft_id,error:'',attempts:1,created_ms:at(dang)-H,updated_ms:at(dang),meta_json:JSON.stringify({v:1,goc:draft_id,than:'x',the:['#Opalina'],ud:{...ud(),luat:LUAT},uk:'k',cau:'',giong:'auto',ls:[],...meta}),...r};};
const BA=()=>[bai('D1a','2026-12-20T09:00'),bai('D1b','2026-12-21T09:00'),bai('D1c','2026-12-22T09:00')];

// Gỡ bài đã hẹn, đúng biểu thức trong node: bản đăng lại thì hủy, bản nháp của dịp mới thì về lại bản nháp.
const goHen=(tt,draft_id)=>{const v=nodes['Xoay: gỡ bài hẹn'].columns.value,status=new Function('$json','return '+v.status.slice(3,-2))({draft_id}),p=tt.posts.find(p=>p.draft_id===draft_id&&p.status==='scheduled');if(p)Object.assign(p,{status,schedule_ms:v.schedule_ms,updated_ms:NAY});};
// ---- Máy giả: hai bảng, chạy đúng mã của làn 5 phút theo đúng thứ tự node ----
function may(posts){
 const tt={posts:[...posts],lich:[],tin:[],fb:[],web:[],viec:[],viet:[]};
 const sua=(bang,khop,moi)=>{const r=bang.find(x=>Object.entries(khop).every(([k,v])=>x[k]===v));if(r)Object.assign(r,moi);return r;};
 tt.dang=(hong=false)=>{ // làn đăng bài đến giờ
  const [r]=goi('Đăng: chọn bài',{},tt.posts.filter(p=>p.status==='scheduled'));if(!r||r._skip)return;
  assert.ok(sua(tt.posts,{draft_id:r.draft_id,status:'scheduled',updated_ms:r.updated_ms},{status:'posting',updated_ms:NAY}));
  tt.fb.push({t:NAY,id:r.draft_id,caption:r.caption,tu:JSON.parse(r.meta_json).tu});
  const [k]=goi('Đăng: kết quả',{'Đăng: chọn bài':[r],'FB: đăng bài':[hong?{error:{message:'hỏng'}}:{id:'1_'+r.draft_id}]});sua(tt.posts,{draft_id:r.draft_id},{status:k.status,fb_post_id:k.fb_post_id,permalink:k.permalink,updated_ms:NAY});tt.tin.push(k.reply);
  assert.deepEqual(goi('Nhắc: việc gì?',{'Đăng: tin báo':[{}],'Đăng: kết quả':[k]}).length,k.xoay||k.status!=='posted'?0:1);
 };
 tt.xoay=({dut}={})=>{ // làn xoay
  const [v]=goi('Xoay: tới lượt?',{},tt.lich.filter(r=>r.trang_thai==='chay'));if(!v)return;
  const [c]=goi('Xoay: chọn bài',{'Xoay: tới lượt?':[v],'Xoay: đọc bài của lịch':tt.posts,'Xoay: giá web':tt.web,'Xoay: giá phân loại':tt.pl||[{}]},tt.web);if(dut==='truoc')return;
  if(!sua(tt.lich,{ma:c.ma,updated_ms:c.rev,trang_thai:'chay'},c.dong))return 'trượt';if(dut==='giua')return;
  if(c.bai){const cu=tt.posts.findIndex(p=>p.draft_id===c.bai.draft_id);if(cu<0)tt.posts.push({...c.bai,id:++so});else tt.posts[cu]={...c.bai,id:tt.posts[cu].id};}
  if(c.nhap){const{rev,draft_id,...m}=c.nhap;sua(tt.posts,{draft_id,status:'review',updated_ms:rev},{...m,status:'scheduled',error:'',updated_ms:NAY});}
  if(c.go)goHen(tt,c.go);if(c.reply)tt.tin.push(c.reply);
 };
 tt.toi=(den,o={})=>{for(;NAY<=at(den);NAY+=5*60e3){tt.dang(o.hong);tt.xoay(o);}};
 tt.goiY=({hongGhi}={})=>{ // làn gợi ý: có bài mới lên Page thì tính, lưu, rồi mới nhắn
  const moi=tt.posts.filter(p=>p.status==='posted'&&p.updated_ms>NAY-11*60e3);if(!goi('Gợi ý: có bài mới?',{},moi).length)return [];return tt.sang({hongGhi});
 };
 tt.sang=({hongGhi}={})=>{ // 8h05 mỗi sáng: tính luôn
  const v=goi('Gợi ý: tính',{'Gợi ý: đọc lịch':tt.lich.length?tt.lich.map(r=>({...r})):[{}]},tt.posts.map(p=>({...p}))),luu=[];
  for(const x of v)if(x.ghi&&!hongGhi){if(x.moi){assert.ok(!tt.lich.some(r=>r.ma===x.ghi.ma));tt.lich.push({...x.ghi});luu.push(x.ghi);}else if(sua(tt.lich,{ma:x.ghi.ma,updated_ms:x.rev},x.ghi))luu.push(x.ghi);}
  return luu.length?goi('Gợi ý: tin',{'Gợi ý: tính':v},luu).map(j=>{const b=j.ban_phim?.rows.map(r=>r.row.buttons[0])||[];for(const n of b)assert.ok(Buffer.byteLength(n.additionalFields.callback_data)<=64);return {chu:j.reply,nut:b.map(n=>n.text),cb:b.map(n=>n.additionalFields.callback_data)};}):[];
 };
 // Làn chuyển chiến dịch: một bước = đọc lịch, đọc bài, tính, lưu có điều kiện, rồi gọi viết bài kế.
 tt.buoc=(v={ma:'',xong:'',ly:''})=>{
  const lich=tt.lich.length?tt.lich.map(r=>({...r})):[{}],[c]=goi('Chuyển: chọn lịch',{'Chuyển: việc gì?':[v]},lich);if(!c)return null;
  const [j]=goi('Chuyển: tính',{'Chuyển: việc gì?':[v],'Chuyển: chọn lịch':[c],'Chuyển: đọc lịch':lich},tt.posts.map(p=>({...p})));if(!j)return null;
  if(!sua(tt.lich,{ma:j.ma,updated_ms:j.rev},j.dong))return 'trượt';if(j.viec)tt.viet.push(j.viec);if(j.tin){tt.tin.push(j.tin.reply);for(const [,cb] of j.tin.nut)assert.ok(Buffer.byteLength(cb)<=64);}return j;
 };
 // Bot viết xong một bài: thêm bản nháp mới, bài cũ giữ nguyên. hong = lý do không viết được.
 tt.vietXong=(w,{hong='',bia='pair.phaohoa'}={})=>{
  assert.match(w.arg,/^[a-z0-9]{2,20}:X[a-z0-9]{6,12}:\d{1,2}$/);assert.equal(w.act,'cd');const cu=tt.posts.find(p=>p.draft_id===w.id),[theme,lich]=w.arg.split(':');assert.equal(w.rev,cu.updated_ms);const M=JSON.parse(cu.meta_json);NAY+=2*60e3;
  if(!hong)tt.posts.push({...cu,id:++so,draft_id:'Dm'+w.id,status:'review',theme,image_mode:cu.image_mode==='none'?'none':bia,caption:'Lời mới '+w.id,schedule_ms:0,fb_post_id:'',permalink:'',attempts:0,created_ms:NAY,updated_ms:NAY,meta_json:JSON.stringify({...M,tu:w.id,cd:lich,ls:[]})});
  return tt.buoc({ma:lich,xong:w.id,ly:hong});
 };
 tt.vietHet=(o={})=>{let n=0;while(tt.viet.length){assert.ok(++n<60);tt.vietXong(tt.viet.shift(),typeof o==='function'?o(n):o);}return n;};
 tt.dangMoi=(id,o={})=>{tt.posts.push({...bai(id,'2026-12-01T00:00',o),created_ms:NAY-H,updated_ms:NAY});};
 tt.bam=(arg,ma='',brief='')=>{ // bấm nút hoặc gõ trên Telegram
  const b={chat_id:chat,user_id:'7',act:'xv',draft_id:ma,arg,brief},[j]=goi('Xoay: xử lý',{'TG: đọc nút':[b],'Cấu hình':[{...cfg,cq:{message:{message_id:99}}}],'Xoay: đọc lịch':tt.lich.length?tt.lich.map(r=>({...r})):[{}]},tt.posts.map(p=>({...p})));
  if(j.ghi){if(j.moi){assert.ok(!tt.lich.some(r=>r.ma===j.ghi.ma));tt.lich.push({...j.ghi});}else assert.ok(sua(tt.lich,{ma:j.ghi.ma,updated_ms:j.rev},j.ghi),'mốc sửa phải khớp');for(const id of j.go)goHen(tt,id);if(j.goi)tt.viec.push({ma:j.goi,xong:'',ly:''});}
  const nut=j.tin.ban_phim.rows.map(r=>r.row.buttons);assert.ok(nut.length<=8&&nut.every(b=>b.length===1),'mỗi hàng một nút, tối đa 8');for(const [n] of nut){assert.ok(Buffer.byteLength(n.additionalFields.callback_data)<=64,n.additionalFields.callback_data);assert.ok(n.text);}assert.ok(j.tin.reply.length<4096);
  return {...j,chu:j.tin.reply,nut:nut.map(([n])=>n.text),cb:nut.map(([n])=>n.additionalFields.callback_data)};
 };
 return tt;
}
const go=(tt,chu)=>{const [r]=goi('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:5,text:chu}}]});return r.nut==='xv'?tt.bam('go','',r.brief):r;};
const ma=(j,v)=>{const c=j.cb.find(c=>c.split('|')[2]===v);assert.ok(c,'thiếu nút '+v+': '+j.cb.join(' '));return c.split('|')[1];};

test('Câu của anh Thái hiểu ngay; câu mô tả, giá, hẹn một bài vẫn đi đường cũ',()=>{
 NAY=at('2026-12-23T18:30');const tt=may(BA()), j=go(tt,'Đăng ngày 2 lần 8h sáng 18h chiều');assert.match(j.chu,/Đã hiểu: mỗi ngày 2 lần, 08:00 và 18:00/);assert.match(j.chu,/đến hết dịp Giáng sinh/i);assert.match(j.chu,/3 bài/);assert.match(j.chu,/• 08:00 24\/12 · ảnh · nhẫn D1a/);assert.equal(tt.lich[0].trang_thai,'nhap','chưa bấm bật thì chưa chạy');
 const di=s=>goi('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:5,text:s}}]})[0];
 for(const s of ['đăng lại ngày 2 lần 8h 18h trong 5 ngày','xoay vòng các bài giáng sinh 8h và 18h đến hết dịp','/xoay','/xoay@bot 8h 20h','mỗi ngày đăng 2 lần lúc 8h30 và 20h trong 1 tuần','đăng lại bài','8 và 18h'])assert.equal(di(s).nut,'xv',s);
 for(const s of ['3tr 30%','20h30 mai','25/12 20:00','8h sáng','nhẫn đeo mỗi ngày bạc S925 7 li','combo 2 món 8h','đăng lại 8h 25/12','Bộ #49 mặt dây bạc S925 1tr6 30%','viết vui hơn','lắc tay 8 li đeo ngày 2 lần đều đẹp','bảo hành 12 tháng, đổi trong 7 ngày','dây 600k, trọn bộ 2tr'])assert.notEqual(di(s).nut,'xv',s);
});
test('Đúng giờ, xoay đủ vòng, dừng khi hết dịp, mỗi lượt chỉ một bài',()=>{
 NAY=at('2026-12-23T18:30');const tt=may(BA());let j=go(tt,'Đăng ngày 2 lần 8h sáng 18h chiều');j=tt.bam('bat',ma(j,'bat'));assert.match(j.chu,/Đã bật lịch\. Lượt đầu: 08:00 24\/12/);assert.match(j.chu,/đang chạy/);
 tt.toi('2026-12-28T12:00');
 assert.deepEqual(tt.fb.map(f=>gioVN(f.t)+' '+f.tu),['12-24 08:00 D1a','12-24 18:00 D1b','12-25 08:00 D1c','12-25 18:00 D1a']);
 assert.equal(tt.lich[0].trang_thai,'xong');assert.match(tt.tin.at(-1),/đã xong, đăng 4 lượt\. Muốn luôn có bài cho Năm mới/);assert.match(tt.tin[0],/🔁 Đã đăng lại, lượt 1 .*\n.*\nLượt tới: 18:00 24\/12 · ảnh · nhẫn D1b/);assert.match(tt.tin[3],/lượt cuối/);
 assert.equal(new Set(tt.posts.map(p=>p.draft_id)).size,tt.posts.length);assert.equal(tt.fb[0].caption,'Lời bài D1a\n\n#Christmas2026','giữ nguyên lời đã duyệt, chỉ thêm hashtag sự kiện');
 const m=JSON.parse(tt.posts.find(p=>p.draft_id===tt.fb[0].id).meta_json);assert.equal(m.goc,'D1a');assert.match(tt.fb[0].id,/^D2612240800x[a-z0-9]+0$/);
});
test('Đứt giữa chừng, chạy chồng, chạy lại: không bao giờ đăng hai lần một lượt',()=>{
 NAY=at('2026-12-23T18:30');let tt=may(BA()),j=go(tt,'ngày 2 lần 8h 18h');tt.bam('bat',ma(j,'bat'));NAY=at('2026-12-24T07:50');
 tt.xoay({dut:'truoc'});const chup=structuredClone(tt.lich);tt.xoay();assert.equal(tt.posts.filter(p=>p.status==='scheduled').length,1);tt.xoay();tt.xoay();assert.equal(tt.posts.filter(p=>p.status==='scheduled').length,1);
 // lượt chạy khác đọc lịch từ trước đó: mã sửa đã đổi nên không giành được
 const [v]=goi('Xoay: tới lượt?',{},chup),[c]=goi('Xoay: chọn bài',{'Xoay: tới lượt?':[v],'Xoay: đọc bài của lịch':tt.posts},[]);assert.notEqual(c.rev,tt.lich[0].updated_ms);assert.equal(c.bai,null,'đã có dòng của lượt này');
 tt.toi('2026-12-24T09:00');assert.equal(tt.fb.length,1);
 // đứt sau khi giành lượt, trước khi tạo bài: mất một lượt, lượt sau vẫn chạy
 tt=may(BA());NAY=at('2026-12-23T18:30');j=go(tt,'ngày 2 lần 8h 18h');tt.bam('bat',ma(j,'bat'));NAY=at('2026-12-24T07:50');tt.xoay({dut:'giua'});tt.toi('2026-12-24T19:00');assert.deepEqual(tt.fb.map(f=>gioVN(f.t)),['12-24 18:00']);
});
test('Máy tắt qua giờ đăng: không đăng dồn, không đăng trễ, có báo',()=>{
 NAY=at('2026-12-23T18:30');let tt=may(BA()),j=go(tt,'ngày 2 lần 8h 18h');tt.bam('bat',ma(j,'bat'));
 NAY=at('2026-12-25T11:00');tt.toi('2026-12-25T12:00');assert.equal(tt.fb.length,0);assert.equal(tt.tin.filter(t=>/lỡ lượt 08:00 25\/12/.test(t)).length,1);tt.toi('2026-12-25T18:30');assert.equal(tt.fb.length,1);
 // bài đã hẹn rồi máy mới tắt
 tt=may(BA());NAY=at('2026-12-23T18:30');j=go(tt,'ngày 2 lần 8h 18h');tt.bam('bat',ma(j,'bat'));NAY=at('2026-12-24T07:52');tt.xoay();assert.equal(tt.posts.at(-1).status,'scheduled');NAY=at('2026-12-24T11:00');tt.toi('2026-12-24T11:20');assert.equal(tt.fb.length,0);assert.equal(tt.posts.at(-1).status,'cancelled');assert.match(tt.tin.join(),/lỡ lượt 08:00 24\/12/);
 // bài anh tự hẹn bị trễ thì vẫn đăng như trước
 tt=may([bai('D1h','2026-12-20T09:00',{status:'scheduled',schedule_ms:at('2026-12-24T01:00'),fb_post_id:''})]);tt.dang();assert.equal(tt.fb.length,1);
});
test('Hết ưu đãi, hết dịp, hết hàng, đổi giá trên web, bỏ khỏi kho: tự bỏ qua và nói lý do một lần',()=>{
 NAY=at('2026-12-23T18:30');const sp=(id,gia,goc=0)=>({product_ids:String(id),product_json:JSON.stringify([{id,name:'Mẫu '+id,price:gia,regular:goc}])});
 const posts=[bai('D1a','2026-12-20T09:00',{meta:{ud:{...ud({den:'24/12'}),luat:LUAT}}}),bai('D1b','2026-12-21T09:00',sp(5,3e6)),bai('D1c','2026-12-22T09:00'),bai('D1n','2026-12-22T10:00',{theme:'newyear'}),bai('D1k','2026-12-22T11:00',{meta:{an:true}})];
 const tt=may(posts);let j=go(tt,'/xoay 8h 12h 18h 6 ngày');assert.match(j.chu,/nhẫn D1a.*ưu đãi hết hạn 24\/12, sẽ tự bỏ qua từ/);assert.deepEqual(JSON.parse(tt.lich[0].bai),['D1a','D1b','D1c']);
 j=tt.bam('c:0:D1n',ma(j,'bat'));assert.match(j.chu,/4\/4 bài/);tt.bam('bat',tt.lich[0].ma);tt.web=[{id:5,prices:{price:'3000000',regular_price:'3000000'},is_in_stock:false,permalink:'https://opalina.vn/x'}];
 tt.toi('2026-12-30T12:00');const theo=d=>tt.fb.filter(f=>gioVN(f.t).startsWith(d)).map(f=>f.tu);
 assert.deepEqual(theo('12-24'),['D1a','D1c','D1n']);assert.ok(!tt.fb.some(f=>f.tu==='D1b'));assert.ok(!tt.fb.some(f=>f.tu==='D1a'&&f.t>at('2026-12-25T00:00')));assert.ok(!tt.fb.some(f=>f.tu==='D1c'&&f.t>at('2026-12-26T00:00')),'hết Noel không đăng bài Noel');assert.ok(tt.fb.some(f=>f.tu==='D1n'&&f.t>at('2026-12-27T00:00')));
 assert.equal(tt.tin.filter(t=>/hết hàng trên web/.test(t)).length,1,'nhắc một lần cho mỗi lý do');
 // giá lấy theo web: chữ được dựng lại; bìa có in giá thì bỏ qua
 const web=[{id:6,prices:{price:'2500000',regular_price:'2500000'},is_in_stock:true,permalink:'https://opalina.vn/6'}],t2=(uk,udWeb)=>{NAY=at('2026-12-23T18:30');const t=may([bai('D1z','2026-12-20T09:00',{...sp(6,3e6),notes:'nhẫn garnet đỏ bạc S925',meta:{uk,ud:{...udWeb,luat:LUAT}}})]);const j=go(t,'/xoay 8h 2 ngày');t.bam('bat',ma(j,'bat'));t.web=web;t.toi('2026-12-24T09:00');return t;};
 const a=t2('',{ma:'',ten:'',icon:'',thu:3e6,goc:0,giam:0,tiet_kiem:0,den:'',tuWeb:true});assert.match(a.fb[0].caption,/2\.500\.000đ/);assert.doesNotMatch(a.fb[0].caption,/3\.000\.000đ/);
 const b=t2('sale-1',{ma:'sale',ten:'SALE',icon:'🔥',thu:3e6,goc:4e6,giam:25,tiet_kiem:1e6,den:'',tuWeb:true});assert.equal(b.fb.length,0);assert.match(b.tin.join(),/giá trên web đã đổi, bìa còn in giá cũ/);
});
test('Không còn bài nào dùng được thì lịch tự dừng và báo, không chạy rỗng mãi',()=>{
 NAY=at('2026-12-23T18:30');const tt=may([bai('D1a','2026-12-20T09:00',{meta:{ud:{...ud({den:'24/12'}),luat:LUAT}}})]),j=go(tt,'/xoay 8h 10 ngày');tt.bam('bat',ma(j,'bat'));tt.toi('2026-12-27T12:00');
 assert.equal(tt.fb.length,1);assert.equal(tt.lich[0].trang_thai,'xong');assert.match(tt.tin.at(-1),/Không còn lượt nào đăng được nên lịch đã dừng/);
});
test('Tạm dừng, chạy tiếp, dừng hẳn, bỏ bài, đổi giờ ngay trước lượt đăng đều có hiệu lực',()=>{
 const mo=()=>{NAY=at('2026-12-23T18:30');const tt=may(BA()),j=go(tt,'ngày 2 lần 8h 18h');tt.bam('bat',ma(j,'bat'));NAY=at('2026-12-24T07:51');tt.xoay();assert.equal(tt.posts.at(-1).status,'scheduled');return tt;};
 let tt=mo(),m=tt.lich[0].ma;let j=tt.bam('dung',m);assert.equal(tt.posts.at(-1).status,'cancelled');assert.ok(j.cb.some(c=>c.endsWith('|chay')));tt.toi('2026-12-24T12:00');assert.equal(tt.fb.length,0);
 j=tt.bam('chay',m);assert.match(j.chu,/Lượt đầu: 18:00 24\/12/);tt.toi('2026-12-24T18:30');assert.equal(tt.fb.length,1);assert.equal(tt.lich[0].den_ms,at('2026-12-25T23:59')+(tt.lich[0].den_ms%60e3),'giữ ngày kết thúc');
 // dừng rồi chạy tiếp ngay trước giờ: lượt đó vẫn đăng, một lần
 tt=mo();m=tt.lich[0].ma;tt.bam('dung',m);NAY+=60e3;tt.bam('chay',m);tt.toi('2026-12-24T09:00');assert.equal(tt.fb.length,1);assert.equal(tt.fb[0].tu,'D1a');assert.match(tt.tin.at(-1),/lượt 1 của lịch/,'lượt hẹn lại không tính thành hai');
 tt=mo();m=tt.lich[0].ma;tt.bam('het',m);tt.toi('2026-12-25T23:00');assert.equal(tt.fb.length,0);assert.equal(tt.lich[0].trang_thai,'huy');
 tt=mo();m=tt.lich[0].ma;tt.bam('c:0:D1a',m);assert.equal(tt.posts.at(-1).status,'cancelled','bài vừa bỏ ra không được đăng');tt.toi('2026-12-24T08:20');assert.deepEqual(tt.fb.map(f=>f.tu),['D1b'],'bài khác thay vào đúng giờ đó');tt.toi('2026-12-25T23:00');assert.ok(!tt.fb.some(f=>f.tu==='D1a'));assert.equal(tt.lich[0].trang_thai,'chay');
 tt=mo();m=tt.lich[0].ma;tt.bam('g:0830-2000',m);tt.toi('2026-12-24T21:00');assert.deepEqual(tt.fb.map(f=>gioVN(f.t)),['12-24 08:31','12-24 20:01']);
 // lịch đang chạy không cho bỏ hết bài
 tt=mo();m=tt.lich[0].ma;for(const id of ['D1a','D1b'])tt.bam('c:0:'+id,m);j=tt.bam('c:0:D1c',m);assert.match(j.chu,/Chưa đổi được/);assert.deepEqual(JSON.parse(tt.lich[0].bai),['D1c']);
});
test('Mọi nút đều mở được và sửa đúng tin đang bấm; gõ giờ khi đang mở mục giờ thì áp vào lịch đó',()=>{
 NAY=at('2026-12-23T18:30');const nhieu=Array.from({length:13},(_,i)=>bai('D'+(100+i),'2026-12-1'+(i%10)+'T09:00',{theme:i%3?'christmas':'light'})),tt=may(nhieu);let j=tt.bam('moi');const m=tt.lich[0].ma;assert.equal(j.sua,'');
 const di=new Set(),q=[...j.cb];while(q.length){const c=q.pop(),[act,x,v]=c.split('|');if(act!=='xv'||di.has(v)||di.size>60)continue;di.add(v);const r=tt.bam(v,x);assert.equal(r.sua,['m','moi','n'].includes(v)?'':'99',v);q.push(...r.cb);}
 for(const v of ['m','moi','g','d','b:0','b:1','b:2','a:0','e','bat','dung','het','d:dip','d:n5'])assert.ok(di.has(v),'thiếu '+v);
 const t2=may(BA());j=go(t2,'ngày 1 lần 20h');t2.bam('bat',ma(j,'bat'));NAY+=60e3;const m2=t2.lich[0].ma;t2.bam('g',m2);NAY+=60e3;j=go(t2,'9h sáng, 9h tối');assert.equal(t2.lich.length,1);assert.deepEqual(JSON.parse(t2.lich[0].gio),['09:00','21:00']);assert.equal(t2.lich[0].trang_thai,'chay');
 NAY+=60e3;t2.bam('d',m2);NAY+=60e3;j=go(t2,'trong 3 ngày');assert.equal(t2.lich[0].keo,'n:3');assert.equal(gioVN(t2.lich[0].den_ms),'12-26 20:59');
 NAY+=2*H;j=go(t2,'ngày 3 lần 8h 12h 18h');assert.equal(t2.lich.length,2,'không đổi lịch đang chạy khi anh không mở nó');assert.equal(t2.lich[1].trang_thai,'nhap');
 assert.ok(!Object.values(nodes).some(n=>n.operation==='deleteRows'||n.operation==='delete'));
 const kho=goi('Kho: dựng trang',{'TG: đọc nút':[{chat_id:chat,draft_id:'',arg:'dang:0'}]},[...BA(),bai('D2612240800xabc0','2026-12-24T08:00')]);assert.match(kho.at(-1).text,/3 bản/,'bản đăng lại không làm đầy mục Đã đăng');
});
test('Mẫu đăng nhiều lần chỉ lấy bản mới nhất; bài cũ hẳn từ mùa trước không tự chọn; giờ sai thì nhắc',()=>{
 NAY=at('2026-12-23T18:30');const tt=may([bai('D1a','2026-12-10T09:00'),bai('D1a2','2026-12-20T09:00',{meta:{goc:'D1a'}}),bai('D1cu','2025-12-20T09:00'),bai('D1v','2026-12-19T09:00',{theme:'light',caption:'Quà Noel cho nàng',media_json:'[{"key":"inbox/a.mp4","kind":"video"}]'})]);go(tt,'/xoay 8h 20h');assert.deepEqual(JSON.parse(tt.lich[0].bai),['D1v','D1a2']);
 assert.match(go(tt,'/xoay 25h').chu,/Giờ đăng chưa đúng/);assert.match(may([]).bam('m').chu,/Chưa có bài nào đã đăng/);
});
// ---- Cổng quản lý cho web ----
function web(tt,body){const ctx={'Cổng quản lý':[{body}],'Cấu hình':[cfg],'Xoay: đọc lịch':tt.lich.length?tt.lich:[{}],'Xoay: đọc bài':tt.posts},[x]=chay(nQL['Xoay: xét'].jsCode,ctx);
 if(x._luu){if(x._moi)tt.lich.push({...x.ghi});else{const r=tt.lich.find(r=>r.ma===x.ghi.ma&&r.updated_ms===x.rev);assert.ok(r);Object.assign(r,x.ghi);}for(const id of x.go)tt.posts.find(p=>p.draft_id===id&&p.status==='scheduled').status='cancelled';}return x.tra;}
test('Web: tính thử, bật, đổi, dừng; cùng luật với bot; bấm lại không tạo hai lịch',()=>{
 NAY=at('2026-12-23T18:30');const tt=may(BA());let v=web(tt,{viec:'xoay'});assert.equal(v.ok,true);assert.deepEqual(v.nguon[0].dip[0].bai,['D1a','D1b','D1c']);assert.deepEqual(v.lich,[]);
 const lich={chat,gio:['18:00','08:00'],keo:'dip',theme:'christmas',bai:['D1b','D1a'],ten:'Noel'};v=web(tt,{viec:'xoay-thu',lich});assert.equal(v.tongLuot,4);assert.deepEqual(v.sap.map(s=>s.id),['D1b','D1a','D1b','D1a']);assert.equal(tt.lich.length,0);assert.match(v.nhac.join(),/lặp lại/);
 const bat={viec:'xoay-luu',lam:'bat',ma:'Xabcdefgh',rev:0,lich,ten:'thai'};v=web(tt,bat);assert.equal(v.ok,true);assert.equal(v.lich[0].tt,'chay');assert.equal(tt.lich.length,1);v=web(tt,bat);assert.equal(v.ok,true);assert.equal(tt.lich.length,1);
 const rev=tt.lich[0].updated_ms;assert.equal(web(tt,{viec:'xoay-luu',lam:'dung',ma:'Xabcdefgh',rev:rev-1}).loi,'lich_moi');NAY=at('2026-12-24T07:51');tt.xoay();assert.equal(web(tt,{viec:'xoay-luu',lam:'dung',ma:'Xabcdefgh',rev}).loi,'lich_moi','bot vừa nhận lượt thì trang phải mở bản mới');
 v=web(tt,{viec:'xoay-luu',lam:'dung',ma:'Xabcdefgh',rev:tt.lich[0].updated_ms});assert.equal(v.lich[0].tt,'dung');assert.equal(tt.posts.at(-1).status,'cancelled');v=web(tt,{viec:'xoay-luu',lam:'chay',ma:'Xabcdefgh',rev:v.lich[0].rev});assert.equal(v.lich[0].tt,'chay');
 NAY+=60e3;v=web(tt,{viec:'xoay-luu',lam:'doi',ma:'Xabcdefgh',rev:v.lich[0].rev,lich:{...lich,gio:['20:00'],keo:'n:2'}});assert.deepEqual(v.lich[0].gio,['20:00']);tt.toi('2026-12-26T12:00');assert.deepEqual(tt.fb.map(f=>gioVN(f.t)+f.tu),['12-24 20:02D1b','12-25 20:02D1a']);assert.equal(web(tt,{viec:'xoay'}).lich[0].log.filter(l=>l.tt==='posted').length,2);
 for(const [o,loi] of [[{gio:[]},'lich_sai'],[{gio:['08:00','08:00']},'lich_sai'],[{gio:['08:00','08:10']},'lich_sai'],[{gio:['8h']},'lich_sai'],[{gio:'08:00'},'lenh_la'],[{bai:[]},'lich_sai'],[{bai:['D1la']},'lich_sai'],[{bai:['D1a','D1a']},'lich_sai'],[{keo:'n:99'},'lich_sai'],[{keo:'ngay:2026-12-01'},'lich_sai'],[{theme:'constructor'},'lenh_la'],[{chat:'999'},'lenh_la'],[{keo:'dip',theme:''},'lich_sai']])assert.equal(web(tt,{viec:'xoay-thu',lich:{...lich,...o}}).loi,loi,JSON.stringify(o));
 assert.equal(web(tt,{viec:'xoay-luu',lam:'xoa',ma:'Xabcdefgh',rev:tt.lich[0].updated_ms}).loi,'lenh_la');assert.ok(!ql.nodes.some(n=>/delete/i.test(n.parameters.operation||'')));
});
test('Ảnh của bài trong lịch luôn tính là đang dùng khi rà kho; bảng lịch không giữ khóa file',()=>{
 const js=nodes['Dọn: báo cáo'].jsCode, raKho=new Function(js.replace(/const cfg = \$\('Cấu hình'\)[\s\S]*$/,'')+'\nreturn raKho')(), posts=[...BA(),bai('D2612240800xabc0','2026-12-24T08:00',{status:'cancelled',media_json:BA()[0].media_json})];
 const o=raKho({posts,inbox:[],files:['D1a','D1b','D1c'].map(k=>({Key:'inbox/2026/12/'+k+'.jpg',Size:1,LastModified:'2025-01-01'})),now:at('2027-06-01T00:00'),giu:{bo:30,rac:7,chu:60,nhap:60}});assert.equal(o.giu.n,3);assert.equal(o.het.n,0);
 assert.ok(!nodes['Xoay: lưu lịch'].columns.schema.some(c=>/key|media/.test(c.id)));
});

// ---- Thẻ sự kiện và gợi ý theo dịp ----
const phan=nodes['Xoay: chọn bài'].jsCode,the=r=>new Function('row',phan.slice(0,phan.indexOf('// ==== hết xoay.js ===='))+phan.match(/^const PITCH = .*\n(?:const OCC = .*\n?)/m)[0]+'\nreturn theBai(row)')(r), bai1=(tt,i=0)=>JSON.parse(tt.lich[i].bai);
test('Thẻ sự kiện: theo dịp trang trí, theo chữ, theo dịp lớn lúc đăng, theo ngày; anh đặt tay thì thắng',()=>{
 for(const [mong,dang,o] of [['Christmas2026','2026-12-23T09:00',{}],['Christmas2026','2026-12-20T09:00',{theme:'light',caption:'Nhẫn ngọc'}],['NewYear2027','2026-12-28T09:00',{theme:'light'}],['NewYear2027','2026-12-20T09:00',{theme:'newyear'}],['Tet2027','2027-01-20T09:00',{theme:'tet'}],['Tet2027','2027-01-12T09:00',{theme:'light'}],['2-2-2027','2027-02-02T09:00',{theme:'double'}],['12-12-2027','2027-12-12T09:00',{theme:'double'}],['12-12-2026','2026-12-12T09:00',{theme:'double'}],['8-3-2027','2027-03-05T09:00',{theme:'women83'}],['20-10-2027','2027-10-15T09:00',{theme:'women2010'}],['2-9-2027','2027-08-30T09:00',{theme:'national'}],['30-4-2027','2027-04-25T09:00',{theme:'reunify'}],['Valentine2027','2027-02-10T09:00',{theme:'valentine'}],['','2027-06-15T09:00',{theme:'light'}],['Christmas2025','2025-12-20T09:00',{}],
  ['Tet2027','2026-12-23T09:00',{meta:{nhan:'Tet2027'}}],['','2026-12-23T09:00',{meta:{nhan:'khong'}}],['Christmas2026','2026-12-23T09:00',{meta:{nhan:'"><b>'}}]])assert.equal(the(bai('D1',dang,o)),mong,mong+' '+dang);
});
test('Đang mùa Giáng sinh: đủ 2 bài thì tự có lịch nháp, bài mới tự vào nháp, không bài nào tự đăng khi chưa bật',()=>{
 NAY=at('2026-12-15T10:00');const tt=may([]);tt.dangMoi('D1a');assert.deepEqual(tt.goiY(),[],'một bài thì chưa gợi ý');NAY+=H;tt.dangMoi('D1b',{theme:'light'});
 let [t]=tt.goiY();assert.match(t.chu,/GỢI Ý LỊCH ĐĂNG LẠI · Giáng sinh · Christmas2026/);assert.match(t.chu,/2 bài/);assert.match(t.chu,/08:00, 18:00/);assert.deepEqual(t.nut,['▶️ BẬT LỊCH','📝 Xem và sửa','🗑 Bỏ gợi ý này']);assert.equal(tt.lich[0].trang_thai,'nhap');assert.deepEqual(bai1(tt),['D1a','D1b']);
 NAY+=5*60e3;assert.deepEqual(tt.goiY(),[],'không nhắn lại cùng một việc');assert.equal(tt.lich.length,1);
 NAY+=H;tt.dangMoi('D1c');[t]=tt.goiY();assert.match(t.chu,/Đã thêm bài ảnh “nhẫn D1c.*3 bài/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c']);
 tt.toi('2026-12-16T12:00');assert.equal(tt.fb.length,0,'nháp không tự đăng');assert.deepEqual(tt.sang(),[]);
 // web hoặc bot mở nháp trước khi làn gợi ý chạy vẫn thấy đủ bài
 NAY+=H;tt.dangMoi('D1d');assert.match(tt.bam('v',tt.lich[0].ma).chu,/4 bài/);
 const j=tt.bam('bat',tt.lich[0].ma);assert.match(j.chu,/Đã bật lịch/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c','D1d']);tt.toi('2026-12-17T09:00');assert.equal(tt.fb.length,2);assert.equal(tt.goiY().length,0,'bài do lịch đăng lại không phải bài mới');
});
test('Đã có lịch: bài mới chỉ được đề xuất; thêm hay không là do anh; không hỏi lại, không trùng',()=>{
 NAY=at('2026-12-20T10:00');const tt=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00')]);let [t]=tt.sang(),j=tt.bam('bat',tt.lich[0].ma);const m=tt.lich[0].ma;
 NAY+=H;tt.dangMoi('D1c');[t]=tt.goiY();assert.match(t.chu,/Có bài mới chưa nằm trong lịch/);assert.deepEqual(t.cb,['xv|'+m+'|t:D1c','xv|'+m+'|k:D1c','xv|'+m+'|v']);assert.deepEqual(bai1(tt),['D1a','D1b'],'chưa bấm thì lịch giữ nguyên');assert.deepEqual(tt.sang(),[],'chỉ hỏi một lần');
 assert.match(tt.bam('v',m).chu,/1 bài mới của dịp này/);j=tt.bam('t:D1c',m);assert.match(j.chu,/Đã thêm bài ảnh “nhẫn D1c/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c']);assert.equal(tt.lich[0].trang_thai,'chay');j=tt.bam('t:D1c',m);assert.match(j.chu,/đã xử lý rồi/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c'],'bấm hai lần không trùng');
 NAY+=H;tt.dangMoi('D1d');tt.goiY();j=tt.bam('k:D1d',m);assert.match(j.chu,/giữ lịch như cũ/);assert.deepEqual(tt.sang(),[]);assert.doesNotMatch(tt.bam('v',m).chu,/bài mới của dịp/);
 // bỏ một bài khỏi lịch thì không gợi ý lại bài đó
 tt.bam('c:0:D1a',m);assert.deepEqual(tt.sang(),[]);assert.doesNotMatch(tt.bam('v',m).chu,/bài mới của dịp/);
 // đăng lại cùng mẫu: bản mới thế chỗ bản cũ, không thêm bài thứ hai của mẫu đó
 NAY+=H;tt.dangMoi('D1b2',{meta:{goc:'D1b'}});[t]=tt.goiY();assert.ok(t);tt.bam('t:*',m);assert.deepEqual(bai1(tt),['D1c','D1b2']);
 // cùng một bộ ảnh soạn thành bài khác cũng là một mẫu
 NAY+=H;tt.dangMoi('D1c9',{media_json:tt.posts.find(p=>p.draft_id==='D1c').media_json});tt.goiY();tt.bam('t:*',m);assert.deepEqual(bai1(tt),['D1b2','D1c9']);
});
test('Bài cuối của dịp vào nhóm cho đủ nhưng không đăng lại; hết dịp thì thôi, dịp sau tính riêng',()=>{
 NAY=at('2026-12-24T10:00');const tt=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00')]);tt.sang();tt.bam('bat',tt.lich[0].ma);tt.toi('2026-12-25T19:00');const n=tt.fb.length;
 NAY=at('2026-12-25T19:30');tt.dangMoi('D1cuoi');const [t]=tt.goiY();
 assert.match(t.chu,/nhóm Christmas2026 cho đủ/);assert.match(t.chu,/Không đăng lại nữa/);assert.deepEqual(t.nut,[]);assert.ok(bai1(tt).includes('D1cuoi'));assert.deepEqual(tt.sang(),[]);
 // lịch 1 ngày xong sớm, dịp vẫn còn: báo và chỉ đường, không tự chạy
 NAY=at('2026-12-20T10:00');const t3=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00')]);t3.sang();t3.bam('d:n1',t3.lich[0].ma);const kk=t3.bam('bat',t3.lich[0].ma);assert.match(kk.chu,/Đã bật/);t3.toi('2026-12-22T10:00');assert.equal(t3.lich[0].trang_thai,'xong');t3.dangMoi('D1c');const [z]=t3.goiY();assert.match(z.chu,/Dịp vẫn còn/);assert.deepEqual(z.nut,['📋 Mở lịch']);assert.equal(t3.lich[0].trang_thai,'xong');NAY=at('2026-12-25T19:30');
 tt.toi('2026-12-27T12:00');assert.equal(tt.fb.length,n,'không đăng thêm sau khi hết dịp');assert.equal(the(tt.posts.find(p=>p.draft_id==='D1cuoi')),'Christmas2026');
 NAY=at('2026-12-28T09:00');tt.dangMoi('D1n1',{theme:'newyear'});NAY+=H;tt.dangMoi('D1n2',{theme:'light'});const [u]=tt.goiY();assert.match(u.chu,/NewYear2027/);assert.deepEqual(bai1(tt,1),['D1n1','D1n2']);
});
test('Bỏ gợi ý thì thôi hẳn; anh tự tạo thì vẫn được; nháp của dịp này không bị dịp khác ghi đè; ban đêm không nhắn',()=>{
 NAY=at('2026-12-20T10:00');const tt=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00'),bai('D1n','2026-12-19T10:00',{theme:'newyear'}),bai('D1m','2026-12-19T11:00',{theme:'newyear'})]);
 let ds=tt.sang();assert.equal(ds.length,2,'hai dịp cùng lúc, hai nháp');assert.notEqual(tt.lich[0].ma,tt.lich[1].ma);const noel=tt.lich.find(r=>r.theme==='christmas'),nam=tt.lich.find(r=>r.theme==='newyear');
 let j=tt.bam('e:newyear',noel.ma);assert.equal(j.cb.some(c=>c.includes(nam.ma)),true,'đổi dịp thì mở nháp của dịp đó');assert.equal(noel.theme,'christmas');
 j=tt.bam('het',noel.ma);assert.match(j.chu,/Đã bỏ lịch nháp/);NAY+=H;tt.dangMoi('D1c');assert.ok(!tt.goiY().some(t=>/Christmas/.test(t.chu)));assert.doesNotMatch(tt.bam('m').nut.join(),/Giáng sinh/);
 j=tt.bam('n');assert.match(j.chu,/Christmas2026 · Giáng sinh: 3 bài/);assert.ok(j.cb.includes('k||dang:0:christmas2026'));
 NAY=at('2026-12-20T23:00');tt.dangMoi('D1x');assert.deepEqual(goi('Gợi ý: có bài mới?',{},[tt.posts.at(-1)]),[]);
 // lưu trượt thì không nhắn; bấm sửa đúng lúc thì không ghi đè
 NAY=at('2026-12-21T10:00');const t2=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00')]);assert.deepEqual(t2.sang({hongGhi:true}),[]);assert.equal(t2.lich.length,0);assert.deepEqual(goi('Gợi ý: tính',{'Gợi ý: đọc lịch':[{error:'bảng lỗi'}]},t2.posts),[]);
});
test('Lọc kho theo thẻ và gõ thẻ trên Telegram',()=>{
 NAY=at('2026-12-23T18:30');const ps=[...BA(),bai('D1h','2026-12-22T09:00',{theme:'women83',meta:{nhan:'8-3-2027'}})],kho=arg=>goi('Kho: dựng trang',{'TG: đọc nút':[{chat_id:chat,draft_id:'',arg}]},ps).at(-1).text;
 assert.match(kho('dang:0:christmas2026'),/3 bản/);assert.match(kho('dang:0:832027'),/1 bản/);const di=s=>goi('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:5,text:s}}]})[0];
 assert.deepEqual([di('/the').nut,di('/the').arg],['xv','n']);for(const s of ['#Christmas2026','/the Christmas2026','/tag #christmas2026'])assert.deepEqual([di(s).nut,di(s).arg],['k','dang:0:christmas2026'],s);assert.equal(di('#8-3-2027').arg,'dang:0:8-3-2027');assert.notEqual(di('#49').nut,'k');
});
test('Web: thấy nháp và bài mới, bật nháp, thêm, bỏ qua, đổi thẻ; luật giống bot',()=>{
 NAY=at('2026-12-20T10:00');const tt=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00')]);tt.sang();const m=tt.lich[0].ma;let v=web(tt,{viec:'xoay'});assert.deepEqual([v.lich[0].tt,v.lich[0].the,v.lich[0].bai.length],['nhap','Christmas2026',2]);assert.equal(v.nguon[0].dip[0].the,'Christmas2026');
 const lich={chat,gio:['09:00'],keo:'dip',theme:'christmas',bai:['D1b'],ten:'Noel',bo:['D1a']};assert.equal(web(tt,{viec:'xoay-luu',lam:'nhap',ma:m,rev:1,lich}).loi,'lich_moi');v=web(tt,{viec:'xoay-luu',lam:'nhap',ma:m,rev:v.lich[0].rev,lich,ten:'thai'});assert.deepEqual([v.lich[0].tt,v.lich[0].bai],['nhap',['D1b']],'bài đã bỏ không tự vào lại');
 NAY+=H;tt.dangMoi('D1c');v=web(tt,{viec:'xoay'});assert.deepEqual(v.lich[0].bai,['D1b','D1c'],'bài mới vào nháp');v=web(tt,{viec:'xoay-luu',lam:'bat',ma:m,rev:v.lich[0].rev,lich:{...lich,bai:['D1b','D1c'],bo:[]},ten:'thai'});assert.equal(v.lich[0].tt,'chay');assert.equal(tt.lich.length,1);assert.deepEqual(v.lich[0].cho,[]);
 NAY+=H;tt.dangMoi('D1d');tt.dangMoi('D1e');v=web(tt,{viec:'xoay'});assert.deepEqual(v.lich[0].cho,['D1d','D1e']);v=web(tt,{viec:'xoay-luu',lam:'them',ma:m,rev:v.lich[0].rev,bai:['D1d']});assert.deepEqual([v.lich[0].bai,v.lich[0].cho],[['D1b','D1c','D1d'],['D1e']]);v=web(tt,{viec:'xoay-luu',lam:'khong',ma:m,rev:v.lich[0].rev,bai:['D1e']});assert.deepEqual(v.lich[0].cho,[]);assert.equal(web(tt,{viec:'xoay-luu',lam:'them',ma:m,rev:v.lich[0].rev,bai:['D1la']}).loi,'lich_moi');
 const r=tt.posts.find(p=>p.draft_id==='D1e'),x=chay(nQL['Xoay: xét'].jsCode,{'Cổng quản lý':[{body:{viec:'xoay-the',id:'D1e',rev:r.updated_ms,the:'Tet2027'}}],'Cấu hình':[cfg],'Xoay: đọc lịch':[{}],'Xoay: đọc bài':tt.posts})[0];assert.equal(x.tra.the,'Tet2027');assert.equal(JSON.parse(x._the.meta_json).nhan,'Tet2027');assert.equal(JSON.parse(x._the.meta_json).goc,'D1e');
 for(const [o,loi] of [[{the:'<b>'},'lenh_la'],[{rev:1},'ban_moi'],[{id:'D9'},'khong_thay']])assert.equal(web(tt,{viec:'xoay-the',id:'D1e',rev:r.updated_ms,the:'Tet2027',...o}).loi,loi);
});

// ---- Cách xoay vòng ----
const clip=(id,dang,o={})=>bai(id,dang,{media_json:JSON.stringify([{key:'inbox/'+id+'.mp4',kind:'video'}]),...o}), loai=ds=>ds.map(id=>/c/.test(id)?'c':'a').join('');
const dau=phan.slice(0,phan.indexOf('// ==== hết xoay.js ===='))+phan.match(/^const PITCH = .*\n(?:const OCC = .*\n?)/m)[0], XX=new Function('Date',dau+'\nreturn {dsDaDang,xepLai,lichTrong,duKien,chonLuot,docXoay,capThe,hashThe,theBai,docLich,dongLich,batLich,laXep}')(Gio);
test('Xen kẽ ảnh và clip, 2 ảnh 2 clip, cũ nhất trước: đúng thứ tự, bài vừa đăng không lên đầu',()=>{
 NAY=at('2026-12-20T10:00');const ps=[bai('Da1','2026-12-10T09:00'),bai('Da2','2026-12-11T09:00'),clip('Dc1','2026-12-12T09:00'),bai('Da3','2026-12-13T09:00'),clip('Dc2','2026-12-14T09:00'),clip('Dc3','2026-12-15T09:00')],map=XX.dsDaDang(ps),xep=(k,ids=ps.map(p=>p.draft_id))=>XX.xepLai(XX.lichTrong('7',NAY,{bai:ids,xep:k}),map,NAY).bai;
 assert.deepEqual(xep('ac'),['Da1','Dc1','Da2','Dc2','Da3','Dc3']);assert.deepEqual(xep('aacc'),['Da1','Da2','Dc1','Dc2','Da3','Dc3']);assert.deepEqual(xep('cu'),['Da1','Da2','Dc1','Da3','Dc2','Dc3']);assert.deepEqual(xep('tay',['Dc3','Da1']),['Dc3','Da1']);
 assert.deepEqual(xep('ngau:5'),xep('ngau:5'));assert.ok(new Set(Array.from({length:20},(_,i)=>xep('ngau:'+i).join())).size>3);
 // vừa đăng một clip rồi đưa vào lịch: không đứng đầu, cũng không đứng ngay sau bài đầu tiên của vòng dài
 const m2=XX.dsDaDang([...ps.filter(p=>!/c/.test(p.draft_id)),bai('Da4','2026-12-14T09:00'),bai('Da5','2026-12-15T09:00'),clip('Dcmoi','2026-12-20T09:55')]);for(const k of ['ac','aacc','cu','ngau:1','ngau:2','ngau:3'])assert.ok(XX.xepLai(XX.lichTrong('7',NAY,{bai:['Dcmoi','Da5','Da4','Da3','Da2','Da1'],xep:k}),m2,NAY).bai.indexOf('Dcmoi')>=2,k);
 // chỉ có một ảnh vừa đăng và một clip cũ: clip cũ vẫn đi trước
 const m3=XX.dsDaDang([bai('Da1','2026-12-20T09:55'),clip('Dc1','2026-12-12T09:00')]);for(const k of ['ac','aacc','cu','ngau:1','ngau:2','ngau:3','ngau:4'])assert.deepEqual(XX.xepLai(XX.lichTrong('7',NAY,{bai:['Da1','Dc1'],xep:k}),m3,NAY).bai,['Dc1','Da1'],k);
});
test('Mọi cách xoay, dữ liệu bất kỳ: xem trước đúng như lúc đăng, mỗi vòng đủ bài, khoảng cách đều',()=>{
 let h=7;const r=n=>(h=(h*1103515245+12345)%2147483648)%n;
 for(let lan=0;lan<60;lan++){
  const n=2+r(11),k=['ac','aacc','cu','ngau:'+r(999),'tay'][lan%5],ps=Array.from({length:n},(_,i)=>(r(2)?clip:bai)('D'+(100+i),'2026-12-'+String(1+r(18)).padStart(2,'0')+'T0'+r(9)+':0'+r(9),{theme:'light',meta:{nhan:'khong'}}));
  NAY=at('2026-12-20T10:00');const tt=may(ps),lich={chat,gio:['08:00','13:00','18:00'],keo:'n:20',theme:'',bai:ps.map(p=>p.draft_id),ten:'x',xep:k},v=web(tt,{viec:'xoay-thu',lich}),b=web(tt,{viec:'xoay-luu',lam:'bat',ma:'Xabcdefgh',rev:0,lich,ten:'t'});assert.equal(b.ok,true,b.chu);assert.deepEqual(b.lich[0].bai,v.bai);assert.equal(b.lich[0].xep,k);
  if(n>4){NAY=at('2026-12-22T11:00')-2*N;} tt.toi('2027-01-10T12:00');const ra=tt.fb.map(f=>f.tu),mong=v.sap.map(s=>s.id).filter(Boolean);assert.deepEqual(ra,mong.slice(0,ra.length),k+' '+n);assert.ok(ra.length>=mong.length-1);
  const w=k==='cu'||k==='tay'?0:Math.floor(n/(k==='ac'||k==='aacc'?2:3));for(let i=0;i+n<=ra.length;i+=n)assert.equal(new Set(ra.slice(i,i+n)).size,n,'mỗi vòng đủ bài: '+k);
  const sau={};ra.forEach((id,i)=>{if(id in sau)assert.ok(i-sau[id]>=n-w,`${k} n=${n} ${id} cách ${i-sau[id]}`);sau[id]=i;});
 }
});
test('Đổi cách xoay, thêm bài giữa chừng: bài đã đăng lại về cuối, không lặp, không mất lượt; đổi giờ thì giữ thứ tự',()=>{
 NAY=at('2026-12-15T10:00');const tt=may([bai('Da1','2026-12-10T09:00'),bai('Da2','2026-12-11T09:00'),bai('Da3','2026-12-12T09:00'),clip('Dc1','2026-12-13T09:00'),clip('Dc2','2026-12-14T09:00')]);tt.sang();const m=tt.lich[0].ma;assert.deepEqual(bai1(tt),['Da1','Dc1','Da2','Dc2','Da3']);let j=tt.bam('bat',m);assert.match(j.chu,/5 bài \(3 ảnh, 2 clip\) · 🔀 Ảnh, clip xen kẽ/);assert.match(j.chu,/• 08:00 16\/12 · clip · nhẫn Dc1/);
 tt.toi('2026-12-16T08:30');assert.deepEqual(tt.fb.map(f=>f.tu),['Da1','Dc1']);
 j=tt.bam('x',m);assert.match(j.chu,/CÁCH XOAY/);assert.deepEqual(j.nut,['✅ Ảnh, clip xen kẽ','2 ảnh rồi 2 clip','Cũ nhất trước','Ngẫu nhiên','⬅️ Về lịch']);
 tt.bam('g:0900-1900',m);assert.equal(tt.lich[0].tiep,'Da2');assert.deepEqual(bai1(tt),['Da1','Dc1','Da2','Dc2','Da3']);
 tt.dangMoi('Dc9');tt.goiY();assert.ok(j=tt.bam('t:*',m));assert.deepEqual(bai1(tt).slice(0,1),['Da2']);assert.ok(bai1(tt).indexOf('Dc9')>2);assert.match(j.chu,/Đã thêm/);
 j=tt.bam('x:cu',m);assert.match(j.chu,/🔀 Cũ nhất trước/);assert.deepEqual(bai1(tt),['Da2','Da3','Dc2','Da1','Dc1','Dc9']);assert.equal(JSON.parse(tt.lich[0].de_xuat).xep,'cu');
 const g=NAY;tt.bam('x:ngau',m);const x1=bai1(tt);assert.match(tt.lich[0].de_xuat,/"ngau:\d+"/);assert.ok(x1.indexOf('Dc9')>=3);NAY=g;
 // vừa hẹn bài rồi mới đổi cách xoay: bài đã hẹn không bị xếp lên đầu lần nữa
 tt.bam('x:cu',m);NAY=at('2026-12-16T18:52');tt.xoay();assert.equal(tt.posts.at(-1).status,'scheduled');tt.bam('x:ac',m);assert.notEqual(bai1(tt)[0],'Da2');tt.toi('2026-12-17T10:00');assert.deepEqual(tt.fb.slice(2).map(f=>f.tu),['Da2',bai1(tt)[0]].slice(0,2).map((x,i)=>i?tt.fb[3].tu:x));assert.notEqual(tt.fb[3].tu,'Da2');
 // web: tự xếp thì theo đúng thứ tự trang gửi, bắt đầu từ bài đầu
 let v=web(tt,{viec:'xoay'}),l=v.lich[0];const lich={chat,gio:l.gio,keo:l.keo,theme:l.theme,ten:l.ten};v=web(tt,{viec:'xoay-luu',lam:'doi',ma:m,rev:l.rev,lich:{...lich,bai:[...l.bai].reverse(),xep:l.xep}});assert.deepEqual(v.lich[0].bai,l.bai,'bot tự xếp nên không theo thứ tự gửi lên');
 const tay=['Dc9','Da3','Dc2','Da1','Dc1','Da2'];v=web(tt,{viec:'xoay-luu',lam:'doi',ma:m,rev:v.lich[0].rev,lich:{...lich,bai:tay,xep:'tay'}});assert.deepEqual([v.lich[0].bai,v.lich[0].xep],[tay,'tay']);assert.equal(v.lich[0].sap[0].id,'Dc9');assert.equal(web(tt,{viec:'xoay-thu',ma:m,lich:{...lich,bai:tay,xep:'la'}}).loi,'lenh_la');
 // trang bản cũ không gửi cách xoay thì giữ cách đang có
 v=web(tt,{viec:'xoay-luu',lam:'doi',ma:m,rev:v.lich[0].rev,lich:{...lich,bai:tay}});assert.equal(v.lich[0].xep,'tay');
});
test('Gõ cách xoay bằng lời',()=>{
 NAY=at('2026-12-23T18:30');const k=s=>(XX.docXoay(s)?.xep||'').split(':')[0];
 for(const [s,m] of [['đăng lại ảnh clip xen kẽ ngày 2 lần 8h 18h','ac'],['/xoay 8h 18h ảnh > clip > ảnh > clip','ac'],['/xoay ảnh > ảnh > clip > clip','aacc'],['đăng lại ngày 2 lần 8h 18h, 2 ảnh 2 clip','aacc'],['/xoay 8h 20h cũ nhất trước','cu'],['xoay vòng ngẫu nhiên 8h và 18h','ngau'],['/xoay random','ngau'],['/xoay 8h 18h','']])assert.equal(k(s),m,s);
 const tt=may([bai('Da1','2026-12-20T09:00'),clip('Dc1','2026-12-21T09:00')]),j=go(tt,'đăng lại ngày 2 lần 8h 18h, bài cũ nhất trước');assert.match(j.chu,/Đã hiểu: mỗi ngày 2 lần, 08:00 và 18:00, cũ nhất trước\./);assert.equal(JSON.parse(tt.lich[0].de_xuat).xep,'cu');
 for(const s of ['nhẫn đính đá xen kẽ ngọc trai','dây chuyền mix ngẫu nhiên màu 8h','ảnh và clip mẫu nhẫn'])assert.equal(XX.docXoay(s),null,s);
});
// ---- Hashtag sự kiện ----
test('Hashtag sự kiện: đúng một cái, ngay sau #Opalina, đúng năm, gọi lại không đổi; anh đặt "không" thì không gắn',()=>{
 const C=XX.capThe,b='Lời bài\n\n🛍 Website: https://opalina.vn/#gioi-thieu\n\n';
 assert.equal(C(b+'#Opalina #NgocTraiBien #QuaTang','Christmas2026'),b+'#Opalina #Christmas2026 #NgocTraiBien #QuaTang');for(const t of ['Christmas2026','12-12-2027','20-10-2027',''])assert.equal(C(C(b+'#Opalina #NhanBac',t),t),C(b+'#Opalina #NhanBac',t));
 assert.equal(C(b+'#Opalina #Christmas2025 #Tet2026 #NhanBac','Tet2027'),b+'#Opalina #Tet2027 #NhanBac');assert.equal(C(b+'#Opalina #christmas2026','Christmas2026'),b+'#Opalina #Christmas2026');assert.equal(C(b+'#Opalina #Christmas2026',''),b+'#Opalina');assert.equal(C('Chỉ có chữ','NewYear2027'),'Chỉ có chữ\n\n#NewYear2027');assert.equal(C(b+'#Opalina #NhanBac',''),b+'#Opalina #NhanBac');
 assert.deepEqual(['Christmas2026','2-2-2027','12-12-2027','8-3-2027','','khong','"><b>'].map(XX.hashThe),['#Christmas2026','#Sale2_2_2027','#Sale12_12_2027','#Ngay8_3_2027','','','']);
 assert.equal(C('#Opalina #ChristmasGift2026x','Christmas2026'),'#Opalina #Christmas2026 #ChristmasGift2026x');
 // hashtag đã gắn không kéo bài sang dịp khác
 assert.equal(the(bai('D1','2026-12-28T09:00',{theme:'light',caption:'Nhẫn\n\n#Opalina #Christmas2026'})),'NewYear2027');
});
test('Hashtag có ở bản xem trước, trên web, ở bài đăng mới và bài đăng lại; chữ lưu lại đúng chữ đã đăng',()=>{
 NAY=at('2026-12-23T18:30');const cap='Lời\n\n#Opalina #NhanBac',mong='Lời\n\n#Opalina #Christmas2026 #NhanBac',nhap=bai('D9','2026-12-23T18:00',{status:'review',caption:cap,fb_post_id:''}),W=doc('content-dashboard/workflow.json').nodes.find(n=>n.name==='Dựng kết quả').parameters.jsCode;
 const xem=r=>chay(W,{'Cổng đọc':[{body:{viec:'bai',id:r.draft_id}}],'Cấu hình':[cfg],'Bài: đọc hết':[r],'Tư liệu: đọc':[]},[])[0].bai;assert.equal(xem(nhap).chu,mong);assert.equal(xem({...nhap,status:'posted'}).chu,cap,'bài đã đăng hiện đúng chữ đang có trên Facebook');assert.equal(xem({...nhap,meta_json:JSON.stringify({...JSON.parse(nhap.meta_json),nhan:'khong'})}).chu,cap);
 assert.equal(xem(clip('D8','2026-12-23T18:00')).clip,'inbox/D8.mp4');
 const [t]=goi('Xem trước: chuẩn bị',{'Xem trước: bài':[nhap]},[{}]);assert.ok(t.text.endsWith(mong),t.text);
 const [d]=goi('Đăng: chọn bài',{'Bài: đọc (đăng)':[nhap],'TG: đọc nút':[{chat_id:chat,act:'p'}]},[nhap]);assert.equal(d.caption,mong);assert.equal(nodes['Đăng: khóa bài'].columns.value.caption,'={{ $json.caption }}');
 // hẹn từ Giáng sinh sang năm mới, bài không trang trí: hashtag theo ngày lên Page
 const [h]=(NAY=at('2026-12-28T08:02'),goi('Đăng: chọn bài',{},[{...nhap,theme:'light',status:'scheduled',schedule_ms:at('2026-12-28T08:00')}]));assert.match(h.caption,/#Opalina #NewYear2027 #NhanBac$/);
});

// ---- Chuyển chiến dịch cũ sang dịp mới (chien-dich.js) ----
const NOEL=()=>[bai('D1a','2026-12-20T09:00'),bai('D1b','2026-12-21T09:00',{image_mode:'none',media_json:JSON.stringify([{key:'inbox/2026/12/b.mp4',kind:'video'}])}),bai('D1c','2026-12-22T09:00')], lichNm=tt=>tt.lich.find(r=>r.theme==='newyear'), dxNm=tt=>JSON.parse(lichNm(tt).de_xuat).chuyen;
test('Hết Giáng sinh: chuyển cả chiến dịch sang Năm mới thành bản nháp, bài cũ không đổi, bật lịch thì bản nháp lên Page lần đầu rồi mới xoay vòng',()=>{
 NAY=at('2026-12-26T09:00');const cu=NOEL(),tt=may(structuredClone(cu));let j=tt.bam('m');assert.ok(j.cb.includes('xv||cd'),j.nut.join());
 j=tt.bam('cd');assert.deepEqual(j.nut.slice(0,1),['🗂 Christmas2026 · 3 bài · đã kết thúc']);assert.equal(tt.lich.length,0,'mới xem thì chưa ghi gì');
 j=tt.bam('cd:Christmas2026');assert.match(j.chu,/Christmas2026 sang NewYear2027/);assert.match(j.chu,/3 bài sẽ được viết lại cho dịp Năm mới/);assert.equal(tt.viec.length,0);const m=ma(j,'cv:nhap');
 j=tt.bam('cc:0:D1c',m);assert.match(j.chu,/Đang chọn 2\/3 bài/);j=tt.bam('cc:0:D1c',m);assert.match(j.chu,/Đang chọn 3\/3 bài/);
 j=tt.bam('cv:nhap',m);assert.match(j.chu,/xong 0\/3/);assert.deepEqual(tt.viec,[{ma:m,xong:'',ly:''}]);assert.ok(j.cb.includes('xv|'+m+'|ct'));assert.match(tt.bam('cv:chay',m).chu,/Đang viết rồi/);
 tt.buoc(tt.viec.shift());assert.deepEqual(tt.viet.map(w=>w.id),['D1a']);assert.match(tt.bam('v',m).chu,/đang viết ảnh · nhẫn D1a/);assert.equal(tt.vietHet(),3);
 assert.equal(tt.tin.length,1);assert.match(tt.tin[0],/✅ Đã chuyển 3\/3 bài Christmas2026 sang NewYear2027/);assert.match(tt.tin[0],/Chưa bài nào lên Facebook/);assert.equal(tt.fb.length,0);
 // Cùng lượt đó nhưng mở từ content.opalina.vn: viết y hệt, Telegram không có tin nào
 const w2=may(structuredClone(cu)),m2=ma(w2.bam('cd:Christmas2026'),'cv:nhap');w2.bam('cv:nhap',m2);{const l=lichNm(w2),d=JSON.parse(l.de_xuat);d.chuyen.web=true;l.de_xuat=JSON.stringify(d);}w2.buoc(w2.viec.shift());assert.equal(w2.vietHet(),3);assert.equal(w2.tin.length,0);assert.equal(dxNm(w2).so,3);assert.equal(dxNm(w2).web,true);
 const x=lichNm(tt);assert.equal(x.trang_thai,'nhap');assert.deepEqual(JSON.parse(x.bai).sort(),['DmD1a','DmD1b','DmD1c']);assert.equal(tt.buoc(),null,'xong rồi thì tick không làm gì');
 for(const p of cu)assert.deepEqual({...tt.posts.find(q=>q.draft_id===p.draft_id),id:0},{...p,id:0},'bài cũ giữ nguyên từng cột');
 j=tt.bam('v',m);assert.match(j.chu,/🆕 ảnh · nhẫn D1a/);assert.match(j.chu,/Đã chuyển 3\/3 bài/);j=tt.bam('bat',m);assert.match(j.chu,/Đã bật lịch/);
 const truoc=tt.tin.length;tt.toi('2026-12-28T20:00');assert.deepEqual(tt.fb.map(f=>f.id.startsWith('Dm')?f.id:'lại '+f.tu),['DmD1a','DmD1b','DmD1c','lại DmD1a','lại DmD1b']);
 assert.match(tt.tin[truoc],/🆕 Đã đăng bài mới, lượt 1 /);assert.match(tt.tin.at(-1),/🔁 Đã đăng lại, lượt 5 /);assert.match(tt.fb[0].caption,/#NewYear2027/);assert.doesNotMatch(tt.fb[0].caption,/Christmas/);
 assert.equal(new Set(tt.posts.map(p=>p.draft_id)).size,tt.posts.length);assert.ok(tt.posts.filter(p=>/^Dm/.test(p.draft_id)).every(p=>p.status==='posted'));
 assert.match(tt.bam('cd:Christmas2026:newyear').chu,/Không còn bài nào của Christmas2026/,'đã chuyển hết thì không chuyển trùng');
});
test('Viết xong thì chạy luôn: chỉ bật sau khi anh chọn và sau khi viết hết; bài hỏng viết lại một lần, bìa chưa trang trí được thì để riêng',()=>{
 NAY=at('2026-12-26T09:00');const tt=may(NOEL()),m=ma(tt.bam('cd:Christmas2026:newyear'),'cv:chay');tt.bam('cv:chay',m);tt.buoc(tt.viec.shift());
 const lan=[];while(tt.viet.length){const w=tt.viet.shift();lan.push(w.id);assert.equal(lichNm(tt).trang_thai,'nhap','chưa viết hết thì chưa chạy');tt.vietXong(w,w.id==='D1a'?{hong:'Model viết lỗi'}:w.id==='D1c'?{bia:'original'}:{});}
 assert.deepEqual(lan,['D1a','D1b','D1c','D1a']);assert.equal(lichNm(tt).trang_thai,'chay');assert.deepEqual(JSON.parse(lichNm(tt).bai),['DmD1b'],'bài hỏng và bài bìa gốc không tự vào lịch');
 assert.match(tt.tin.at(-1),/Đã chuyển 2\/3 bài/);assert.match(tt.tin.at(-1),/Chưa viết được “nhẫn D1a[^”]*”: Model viết lỗi/);assert.match(tt.tin.at(-1),/1 bài bìa chưa trang trí được \(DmD1c\)/);assert.match(tt.tin.at(-1),/Lịch đang chạy/);
 sua2(tt,'DmD1c',{image_mode:'pair.ly'});const j=tt.bam('v',m);assert.match(j.chu,/1 bài mới của dịp này chưa có trong lịch/,'làm lại bìa xong thì được mời vào lịch');tt.bam('t:*',m);assert.deepEqual(JSON.parse(lichNm(tt).bai).sort(),['DmD1b','DmD1c']);
 const h=may(NOEL()),mh=ma(h.bam('cd:Christmas2026'),'cv:chay');h.bam('cv:chay',mh);h.buoc(h.viec.shift());h.vietHet({hong:'9router tắt'});assert.equal(lichNm(h).trang_thai,'nhap','không viết được bài nào thì không bật lịch');assert.match(h.tin.at(-1),/Đã chuyển 0\/3/);
 assert.match(h.bam('cd:Christmas2026:newyear').chu,/3 bài sẽ được viết lại/,'thử lại được');
});
const sua2=(tt,id,moi)=>Object.assign(tt.posts.find(p=>p.draft_id===id),moi,{updated_ms:NAY});
test('Chuyển chiến dịch: chạy chồng, đứt giữa chừng, dừng giữa chừng đều không viết trùng và không kẹt',()=>{
 NAY=at('2026-12-26T09:00');const tt=may(NOEL()),m=ma(tt.bam('cd:Christmas2026'),'cv:nhap');tt.bam('cv:nhap',m);
 // hai lượt cùng đọc một bản lịch: chỉ một lượt ghi được
 const lich=tt.lich.map(r=>({...r})),v={ma:m,xong:'',ly:''},[c]=goi('Chuyển: chọn lịch',{'Chuyển: việc gì?':[v]},lich),[b]=goi('Chuyển: tính',{'Chuyển: việc gì?':[v],'Chuyển: chọn lịch':[c],'Chuyển: đọc lịch':lich},tt.posts);tt.buoc(v);assert.notEqual(tt.lich[0].updated_ms,b.rev);assert.equal(tt.viet.length,1);
 assert.equal(tt.buoc(),null,'đang viết thì tick không gọi thêm');NAY+=5*60e3;assert.equal(tt.buoc(),null);assert.equal(tt.viet.length,1);
 // máy tắt giữa lúc viết: 20 phút sau tick bỏ qua bài kẹt, viết bài kế, bài kẹt về cuối
 tt.viet=[];NAY+=20*60e3;tt.buoc();assert.deepEqual(tt.viet.map(w=>w.id),['D1b']);assert.deepEqual(dxNm(tt).cho,['D1b','D1c','D1a']);
 // viết xong nhưng không gọi được bài kế: tick thấy bản nháp đã có thì đi tiếp ngay, không viết lại
 const w=tt.viet.shift(),goiKe=tt.buoc;tt.buoc=()=>null;tt.vietXong(w);tt.buoc=goiKe;NAY+=5*60e3;tt.buoc();assert.deepEqual(tt.viet.map(w=>w.id),['D1c']);
 // dừng: bài đã viết còn nguyên, bài chưa viết thì thôi, bài đang viết xong sau đó không kéo thêm bài nào
 const j=tt.bam('ct',m);assert.match(j.chu,/Đã dừng\. 1 bài đã viết/);tt.vietXong(tt.viet.shift());assert.equal(tt.viet.length,0);assert.equal(tt.buoc(),null);assert.equal(tt.tin.length,0);assert.equal(lichNm(tt).trang_thai,'nhap');
 assert.match(tt.bam('v',m).chu,/Lịch|LỊCH/);assert.equal(tt.fb.length,0);
});
test('Bản nháp đang tới lượt mà tạm dừng, đổi giờ hay máy tắt: về lại bản nháp, không mất bài, không đăng trễ',()=>{
 const mo=()=>{NAY=at('2026-12-26T09:00');const tt=may(NOEL()),m=ma(tt.bam('cd:Christmas2026'),'cv:chay');tt.bam('cv:chay',m);tt.buoc(tt.viec.shift());tt.vietHet();tt.toi('2026-12-26T17:52');const p=tt.posts.find(p=>p.status==='scheduled');assert.equal(p.draft_id,'DmD1a');assert.equal(gioVN(p.schedule_ms),'12-26 18:00');return [tt,m,p];};
 let [tt,m,p]=mo();tt.bam('dung',m);assert.equal(p.status,'review');assert.equal(p.schedule_ms,0);tt.toi('2026-12-26T19:00');assert.equal(tt.fb.length,0);tt.bam('chay',m);tt.toi('2026-12-27T09:00');assert.deepEqual(tt.fb.map(f=>f.id),['DmD1a'],'chạy tiếp thì đúng bài đó lên trước');
 [tt,m,p]=mo();NAY=at('2026-12-26T21:00');tt.dang();assert.equal(tt.fb.length,0,'trễ quá 2 giờ thì không đăng');tt.xoay();assert.equal(p.status,'review');assert.match(tt.tin.at(-1),/lỡ lượt 18:00/);tt.toi('2026-12-28T09:00');assert.deepEqual(tt.fb.map(f=>f.id),['DmD1b','DmD1c','DmD1a'],'bài lỡ được đăng ở vòng sau');
 // anh tự gỡ lịch rồi hẹn giờ khác cho đúng bản nháp đó: lịch không gỡ giờ anh đặt
 [tt,m,p]=mo();Object.assign(p,{status:'scheduled',schedule_ms:at('2026-12-29T10:00'),updated_ms:NAY});tt.bam('dung',m);assert.equal(p.status,'scheduled');assert.match(tt.bam('b:0',m).chu,/đã hẹn đăng riêng lúc 10:00 29\/12/);
});
test('Sáng hôm sau dịp lớn kết thúc: tự viết bản nháp, chỉ hỏi, hoặc chạy luôn theo Cài đặt; mỗi dịp một lần; không đụng dịp khác',()=>{
 const sang=(cach,o={})=>{NAY=at(o.luc||'2026-12-26T08:05');const tt=may(o.posts||NOEL());if(o.lich)tt.lich.push(...o.lich);cfg.chuyenDip=cach;const t=tt.sang();delete cfg.chuyenDip;return [tt,t];};
 let [tt,t]=sang('nhap');assert.equal(t.length,1);assert.match(t[0].chu,/Giáng sinh đã kết thúc, Năm mới đang diễn ra/);assert.match(t[0].chu,/Bot đang viết lại 3 bài/);assert.match(t[0].chu,/chưa đăng gì cho tới khi anh bấm bật lịch/);tt.buoc();assert.equal(tt.viet.length,1,'tick 5 phút bắt đầu viết');tt.vietHet();assert.equal(lichNm(tt).trang_thai,'nhap');assert.deepEqual(tt.sang(),[],'không hỏi hay viết lại lần nữa');tt.toi('2026-12-28T08:00');assert.equal(tt.fb.length,0,'chưa bấm bật thì không đăng');
 [tt,t]=sang('hoi');assert.match(t[0].chu,/Viết lại 3 bài Christmas2026 cho NewYear2027\?/);assert.equal(tt.buoc(),null,'chưa chọn thì chưa viết');assert.deepEqual(tt.sang(),[]);const m=t[0].cb[0].split('|')[1];tt.bam('ct',m);assert.deepEqual(tt.sang(),[],'đã thôi thì không hỏi lại');
 [tt,t]=sang('chay');tt.buoc();tt.vietHet();assert.equal(lichNm(tt).trang_thai,'chay');
 assert.equal(sang('nhap',{luc:'2026-12-25T08:05'})[1].filter(t=>/kết thúc/.test(t.chu)).length,0,'dịp cũ còn chạy thì thôi');
 [tt,t]=sang('nhap',{luc:'2026-12-31T08:05'});assert.match(t[0].chu,/\?/,'quá 3 ngày thì chỉ hỏi');assert.equal(tt.buoc(),null);
 assert.deepEqual(sang('nhap',{posts:NOEL().slice(0,1)})[1],[],'một bài thì không gợi ý');
 // Tết vào tầm 14 ngày: Giáng sinh đã chuyển sang Năm mới (viết xong, mới hỏi, hay đã thôi) thì không mời chuyển Giáng sinh sang Tết nữa
 for(const [cach,sau] of [['nhap',tt=>{tt.buoc();tt.vietHet();}],['hoi',()=>{}],['hoi',(tt,t)=>tt.bam('ct',t[0].cb[0].split('|')[1])]]){[tt,t]=sang(cach);sau(tt,t);for(const luc of ['2026-12-28T08:05','2027-01-02T08:05','2027-01-08T08:05']){NAY=at(luc);assert.deepEqual(tt.sang().map(t=>t.chu),[],cach+' '+luc);}}
 // Lịch Giáng sinh đã xong: trước khi chuyển thì mời Năm mới; chuyển hết rồi thì không mời thêm dịp khác. Nút Chuyển chiến dịch cũ vẫn chọn được dịp khác
 NAY=at('2026-12-24T09:00');tt=may(NOEL());let j=tt.bam('moi');const mc=ma(j,'bat');tt.bam('bat',mc);tt.lich[0].trang_thai='xong';NAY=at('2026-12-26T09:00');assert.ok(tt.bam('v',mc).nut.includes('🔄 Chuyển sang Năm mới'));
 j=tt.bam('cd:Christmas2026:newyear');tt.bam('cv:nhap',ma(j,'cv:nhap'));tt.buoc(tt.viec.shift());tt.vietHet();NAY=at('2026-12-28T09:00');assert.ok(!tt.bam('v',mc).nut.some(n=>/Chuyển sang/.test(n)));assert.ok(tt.bam('m').cb.includes('xv||cd'));
});
