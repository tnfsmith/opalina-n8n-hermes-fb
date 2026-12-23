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
function chay(code,ctx,input=[]){const $=k=>({isExecuted:k in ctx,...items(ctx[k]||[{}])});return new Function('$','$input','Date',code)($,items(input),Gio).map(i=>i.json);}
const goi=(ten,ctx,input)=>chay(nodes[ten].jsCode,{'Cấu hình':[cfg],...ctx},input);
let so=0;const ud=(o={})=>({ma:'sale',ten:'SALE',icon:'🔥',thu:3e6,goc:429e4,giam:30,pct:30,tiet_kiem:129e4,to:'tien',den:'',luat:null,...o});
const LUAT=Number(nodes['Xoay: chọn bài'].jsCode.match(/const LUAT_GIA = (\d+)/)[1]);
const bai=(draft_id,dang,o={})=>{const {meta={},...r}=o;return{id:++so,draft_id,chat_id:chat,status:'posted',theme:'christmas',image_mode:'pair',product_ids:'',product_json:'[]',caption:'Lời bài '+draft_id,media_json:JSON.stringify([{key:'inbox/2026/12/'+draft_id+'.jpg',kind:'photo'}]),notes:'nhẫn '+draft_id+' bạc S925\n3tr 30%',schedule_ms:0,fb_post_id:'1_'+draft_id,permalink:'https://www.facebook.com/1_'+draft_id,error:'',attempts:1,created_ms:at(dang)-H,updated_ms:at(dang),meta_json:JSON.stringify({v:1,goc:draft_id,than:'x',the:['#Opalina'],ud:{...ud(),luat:LUAT},uk:'k',cau:'',giong:'auto',ls:[],...meta}),...r};};
const BA=()=>[bai('D1a','2026-12-20T09:00'),bai('D1b','2026-12-21T09:00'),bai('D1c','2026-12-22T09:00')];

// ---- Máy giả: hai bảng, chạy đúng mã của làn 5 phút theo đúng thứ tự node ----
function may(posts){
 const tt={posts:[...posts],lich:[],tin:[],fb:[],web:[]};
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
  const [c]=goi('Xoay: chọn bài',{'Xoay: tới lượt?':[v],'Xoay: đọc bài của lịch':tt.posts},tt.web);if(dut==='truoc')return;
  if(!sua(tt.lich,{ma:c.ma,updated_ms:c.rev,trang_thai:'chay'},c.dong))return 'trượt';if(dut==='giua')return;
  if(c.bai){const cu=tt.posts.findIndex(p=>p.draft_id===c.bai.draft_id);if(cu<0)tt.posts.push({...c.bai,id:++so});else tt.posts[cu]={...c.bai,id:tt.posts[cu].id};}
  if(c.go)sua(tt.posts,{draft_id:c.go,status:'scheduled'},{status:'cancelled',updated_ms:NAY});if(c.reply)tt.tin.push(c.reply);
 };
 tt.toi=(den,o={})=>{for(;NAY<=at(den);NAY+=5*60e3){tt.dang(o.hong);tt.xoay(o);}};
 tt.goiY=({hongGhi}={})=>{ // làn gợi ý: có bài mới lên Page thì tính, lưu, rồi mới nhắn
  const moi=tt.posts.filter(p=>p.status==='posted'&&p.updated_ms>NAY-11*60e3);if(!goi('Gợi ý: có bài mới?',{},moi).length)return [];return tt.sang({hongGhi});
 };
 tt.sang=({hongGhi}={})=>{ // 8h05 mỗi sáng: tính luôn
  const v=goi('Gợi ý: tính',{'Gợi ý: đọc lịch':tt.lich.length?tt.lich.map(r=>({...r})):[{}]},tt.posts.filter(p=>p.status==='posted').map(p=>({...p}))),luu=[];
  for(const x of v)if(x.ghi&&!hongGhi){if(x.moi){assert.ok(!tt.lich.some(r=>r.ma===x.ghi.ma));tt.lich.push({...x.ghi});luu.push(x.ghi);}else if(sua(tt.lich,{ma:x.ghi.ma,updated_ms:x.rev},x.ghi))luu.push(x.ghi);}
  return luu.length?goi('Gợi ý: tin',{'Gợi ý: tính':v},luu).map(j=>{const b=j.ban_phim?.rows.map(r=>r.row.buttons[0])||[];for(const n of b)assert.ok(Buffer.byteLength(n.additionalFields.callback_data)<=64);return {chu:j.reply,nut:b.map(n=>n.text),cb:b.map(n=>n.additionalFields.callback_data)};}):[];
 };
 tt.dangMoi=(id,o={})=>{tt.posts.push({...bai(id,'2026-12-01T00:00',o),created_ms:NAY-H,updated_ms:NAY});};
 tt.bam=(arg,ma='',brief='')=>{ // bấm nút hoặc gõ trên Telegram
  const b={chat_id:chat,user_id:'7',act:'xv',draft_id:ma,arg,brief},[j]=goi('Xoay: xử lý',{'TG: đọc nút':[b],'Cấu hình':[{...cfg,cq:{message:{message_id:99}}}],'Xoay: đọc lịch':tt.lich.length?tt.lich.map(r=>({...r})):[{}]},tt.posts.map(p=>({...p})));
  if(j.ghi){if(j.moi){assert.ok(!tt.lich.some(r=>r.ma===j.ghi.ma));tt.lich.push({...j.ghi});}else assert.ok(sua(tt.lich,{ma:j.ghi.ma,updated_ms:j.rev},j.ghi),'mốc sửa phải khớp');for(const id of j.go)sua(tt.posts,{draft_id:id,status:'scheduled'},{status:'cancelled'});}
  const nut=j.tin.ban_phim.rows.map(r=>r.row.buttons);assert.ok(nut.length<=8&&nut.every(b=>b.length===1),'mỗi hàng một nút, tối đa 8');for(const [n] of nut){assert.ok(Buffer.byteLength(n.additionalFields.callback_data)<=64,n.additionalFields.callback_data);assert.ok(n.text);}assert.ok(j.tin.reply.length<4096);
  return {...j,chu:j.tin.reply,nut:nut.map(([n])=>n.text),cb:nut.map(([n])=>n.additionalFields.callback_data)};
 };
 return tt;
}
const go=(tt,chu)=>{const [r]=goi('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:5,text:chu}}]});return r.nut==='xv'?tt.bam('go','',r.brief):r;};
const ma=(j,v)=>{const c=j.cb.find(c=>c.split('|')[2]===v);assert.ok(c,'thiếu nút '+v+': '+j.cb.join(' '));return c.split('|')[1];};

test('Câu của anh Thái hiểu ngay; câu mô tả, giá, hẹn một bài vẫn đi đường cũ',()=>{
 NAY=at('2026-12-23T18:30');const tt=may(BA()), j=go(tt,'Đăng ngày 2 lần 8h sáng 18h chiều');assert.match(j.chu,/Đã hiểu: mỗi ngày 2 lần, 08:00 và 18:00/);assert.match(j.chu,/đến hết dịp Giáng sinh/i);assert.match(j.chu,/3 bài/);assert.match(j.chu,/• 08:00 24\/12 · nhẫn D1a/);assert.equal(tt.lich[0].trang_thai,'nhap','chưa bấm bật thì chưa chạy');
 const di=s=>goi('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:5,text:s}}]})[0];
 for(const s of ['đăng lại ngày 2 lần 8h 18h trong 5 ngày','xoay vòng các bài giáng sinh 8h và 18h đến hết dịp','/xoay','/xoay@bot 8h 20h','mỗi ngày đăng 2 lần lúc 8h30 và 20h trong 1 tuần','đăng lại bài','8 và 18h'])assert.equal(di(s).nut,'xv',s);
 for(const s of ['3tr 30%','20h30 mai','25/12 20:00','8h sáng','nhẫn đeo mỗi ngày bạc S925 7 li','combo 2 món 8h','đăng lại 8h 25/12','Bộ #49 mặt dây bạc S925 1tr6 30%','viết vui hơn','lắc tay 8 li đeo ngày 2 lần đều đẹp','bảo hành 12 tháng, đổi trong 7 ngày','dây 600k, trọn bộ 2tr'])assert.notEqual(di(s).nut,'xv',s);
});
test('Đúng giờ, xoay đủ vòng, dừng khi hết dịp, mỗi lượt chỉ một bài',()=>{
 NAY=at('2026-12-23T18:30');const tt=may(BA());let j=go(tt,'Đăng ngày 2 lần 8h sáng 18h chiều');j=tt.bam('bat',ma(j,'bat'));assert.match(j.chu,/Đã bật lịch\. Lượt đầu: 08:00 24\/12/);assert.match(j.chu,/đang chạy/);
 tt.toi('2026-12-28T12:00');
 assert.deepEqual(tt.fb.map(f=>gioVN(f.t)+' '+f.tu),['12-24 08:00 D1a','12-24 18:00 D1b','12-25 08:00 D1c','12-25 18:00 D1a']);
 assert.equal(tt.lich[0].trang_thai,'xong');assert.match(tt.tin.at(-1),/đã xong, đăng lại 4 lượt/);assert.match(tt.tin[0],/🔁 Đã đăng lại, lượt 1 .*\n.*\nLượt tới: 18:00 24\/12 · nhẫn D1b/);assert.match(tt.tin[3],/lượt cuối/);
 assert.equal(new Set(tt.posts.map(p=>p.draft_id)).size,tt.posts.length);assert.equal(tt.fb[0].caption,'Lời bài D1a','giữ nguyên lời đã duyệt');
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
 NAY+=H;tt.dangMoi('D1c');[t]=tt.goiY();assert.match(t.chu,/Đã thêm “nhẫn D1c.*3 bài/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c']);
 tt.toi('2026-12-16T12:00');assert.equal(tt.fb.length,0,'nháp không tự đăng');assert.deepEqual(tt.sang(),[]);
 // web hoặc bot mở nháp trước khi làn gợi ý chạy vẫn thấy đủ bài
 NAY+=H;tt.dangMoi('D1d');assert.match(tt.bam('v',tt.lich[0].ma).chu,/4 bài/);
 const j=tt.bam('bat',tt.lich[0].ma);assert.match(j.chu,/Đã bật lịch/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c','D1d']);tt.toi('2026-12-17T09:00');assert.equal(tt.fb.length,2);assert.equal(tt.goiY().length,0,'bài do lịch đăng lại không phải bài mới');
});
test('Đã có lịch: bài mới chỉ được đề xuất; thêm hay không là do anh; không hỏi lại, không trùng',()=>{
 NAY=at('2026-12-20T10:00');const tt=may([bai('D1a','2026-12-18T09:00'),bai('D1b','2026-12-19T09:00')]);let [t]=tt.sang(),j=tt.bam('bat',tt.lich[0].ma);const m=tt.lich[0].ma;
 NAY+=H;tt.dangMoi('D1c');[t]=tt.goiY();assert.match(t.chu,/Có bài mới chưa nằm trong lịch/);assert.deepEqual(t.cb,['xv|'+m+'|t:D1c','xv|'+m+'|k:D1c','xv|'+m+'|v']);assert.deepEqual(bai1(tt),['D1a','D1b'],'chưa bấm thì lịch giữ nguyên');assert.deepEqual(tt.sang(),[],'chỉ hỏi một lần');
 assert.match(tt.bam('v',m).chu,/1 bài mới của dịp này/);j=tt.bam('t:D1c',m);assert.match(j.chu,/Đã thêm “nhẫn D1c/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c']);assert.equal(tt.lich[0].trang_thai,'chay');j=tt.bam('t:D1c',m);assert.match(j.chu,/đã xử lý rồi/);assert.deepEqual(bai1(tt),['D1a','D1b','D1c'],'bấm hai lần không trùng');
 NAY+=H;tt.dangMoi('D1d');tt.goiY();j=tt.bam('k:D1d',m);assert.match(j.chu,/giữ lịch như cũ/);assert.deepEqual(tt.sang(),[]);assert.doesNotMatch(tt.bam('v',m).chu,/bài mới của dịp/);
 // bỏ một bài khỏi lịch thì không gợi ý lại bài đó
 tt.bam('c:0:D1a',m);assert.deepEqual(tt.sang(),[]);assert.doesNotMatch(tt.bam('v',m).chu,/bài mới của dịp/);
 // đăng lại cùng mẫu: bản mới thế chỗ bản cũ, không thêm bài thứ hai của mẫu đó
 NAY+=H;tt.dangMoi('D1b2',{meta:{goc:'D1b'}});[t]=tt.goiY();assert.ok(t);tt.bam('t:*',m);assert.deepEqual(bai1(tt),['D1b2','D1c']);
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
