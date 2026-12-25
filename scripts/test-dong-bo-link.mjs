// node n8n/content-studio/build.mjs && node n8n/dong-bo-link/build.mjs && node --test scripts/test-dong-bo-link.mjs
// Workflow "Đồng bộ link website → bài Facebook" (n8n/dong-bo-link) và danh sách lệnh / của bot (data/lenh-bot.json).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {deNhau} from '../n8n/content-studio/sap-xep.mjs';
const doc=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),wf=f=>JSON.parse(doc(f)),W=wf('n8n/dong-bo-link/workflow.json'),B=wf('n8n/content-studio/workflow.json');
const P=Object.fromEntries(W.nodes.map(n=>[n.name,n.parameters])),L=new Function(doc('n8n/dong-bo-link/code/link.js')+doc('n8n/content-studio/code/uu-dai.js').match(/\/\/ ---- ten-mon[^]*?\/\/ ---- hết ten-mon ----\n/)[0]+doc('n8n/dong-bo-link/code/clip.js')+';return{doiLink,ganLink,timBai,gocCua,HOAN,LAN_CUOI,doGiong,dungLa,dsBai,menuBai,menuMau,hoiClip,loaiCua,choWeb}')();
const items=r=>({all:()=>r.map(json=>({json})),first:()=>({json:r[0]})});
const chay=(ten,ctx,vao=[],nut=P)=>new Function('$','$input',nut[ten].jsCode)(k=>({isExecuted:k in ctx,...items(ctx[k]||[])}),items(vao)).map(i=>i.json);
const site='https://opalina.vn',buom=site+'/san-pham/lac-tay-dinh-buom/',co=site+'/san-pham/lac-tay-co-bon-la/',D={site,moi:buom};
const chu=(l=site)=>'🎄 Cánh bướm đậu trên cổ tay.\n\n🛍 Website Opalina: '+l+'\n🛒 Shopee Mall: https://shopee.vn/opalina.vn\n💬 Zalo: https://zalo.me/0935231818\n📩 cskh@opalina.vn\n\n#Opalina #Christmas2026';

test('Đổi link: chỉ thay link ở dòng website, mọi chữ khác giữ nguyên',()=>{
 for(const [a,b] of [[chu(),chu(buom)],[chu(site+'/'),chu(buom)],[chu('http://www.opalina.vn'),chu(buom)],[chu('opalina.vn'),chu(buom)],['Xem thêm: '+site,'Xem thêm: '+buom],['🛍 Website Opalina: '+site+' 💛','🛍 Website Opalina: '+buom+' 💛']]){const k=L.doiLink(a,D);assert.equal(k.kq,'sua',a);assert.equal(k.chu,b);}
 const k=L.doiLink(chu(),D);assert.equal(k.truoc,'🛍 Website Opalina: '+site);assert.equal(k.sau,'🛍 Website Opalina: '+buom);
});
test('Đổi link: không đụng Shopee, email, trang liên hệ, tên thương hiệu trong lời văn, link sản phẩm khác',()=>{
 for(const t of ['🛒 Shopee Mall: https://shopee.vn/opalina.vn','📩 cskh@opalina.vn','🛍 Website liên hệ: '+site+'/lien-he/','Opalina.vn gửi anh chị mẫu mới','','🛍 Website: https://shop.opalina.vn','🛍 Website: '+site+'?utm=1']){const k=L.doiLink(t,D);assert.equal(k.kq,'khong',t);assert.equal(k.chu,t);}
 assert.equal(L.doiLink(chu(co),D).kq,'khac');assert.equal(L.doiLink(chu(co),{...D,cu:co}).chu,chu(buom));
 assert.equal(L.doiLink(chu(buom),D).kq,'du');assert.equal(L.doiLink(chu(buom.slice(0,-1)),D).kq,'du');
 assert.equal(L.doiLink(chu(site+'/san-pham/a$&b/'),{site,moi:site+'/san-pham/x/',cu:site+'/san-pham/a$&b/'}).kq,'khac','ký tự lạ không làm hỏng chữ');
});

const T=1.79e12,meta=(goc,o={})=>JSON.stringify({v:1,goc,...o}),anh=JSON.stringify([{kind:'photo'}]),clip=JSON.stringify([{kind:'video'}]);
const r=(draft_id,goc,o={})=>({id:1,draft_id,chat_id:'7',status:'posted',caption:chu(),media_json:anh,product_ids:'',product_json:'[]',fb_post_id:'585_'+draft_id.length,permalink:'https://www.facebook.com/585_1',schedule_ms:0,updated_ms:T-9e6,meta_json:meta(goc),...o});
const web=(o={})=>r('D1W','D1',{status:'web_posted',caption:'Lắc Tay Đính Bướm',product_ids:'3233',permalink:buom,fb_post_id:'',updated_ms:T-6e5,product_json:JSON.stringify({name:'Lắc Tay Đính Bướm',regular:3600000,sale:2520000,variations:[]}),...o});
const kho=[web(),r('D1','D1'),r('D1V','D1',{media_json:clip,fb_post_id:'1234567890123456'}),r('D1c3','D1',{status:'scheduled',fb_post_id:'',permalink:'',schedule_ms:T+36e5}),r('D1r','D1',{status:'review',fb_post_id:''}),r('D2','D2'),r('D3','D1',{chat_id:'8'}),r('D4','D1',{fb_post_id:'DRYRUN-D4'}),r('D5','D1',{caption:chu(buom)}),r('D6','D1',{status:'canceled'})];
const tim=(rows,o={})=>L.timBai(rows,{site,route:'lich',now:T,choWebMs:180000,toiDa:20,...o}),ma=x=>x.map(b=>b.draft_id);

test('Tìm bài: đúng mẫu, đúng chat; bài hẹn giờ trước; bỏ bản nháp, chạy thử, đã có link, đã hủy',()=>{
 const x=tim(kho);assert.deepEqual(ma(x).sort(),['D1','D1V','D1c3']);assert.equal(x[0].draft_id,'D1c3');assert.ok(x.every(b=>b.product_id===3233));
 assert.equal(x.find(b=>b.draft_id==='D1').truong,'message');assert.equal(x.find(b=>b.draft_id==='D1V').truong,'description');
 assert.equal(tim(kho,{toiDa:1}).length,1);
});
test('Tìm bài: bot vừa đăng web thì lịch 5 phút nhường 3 phút; bot gọi thẳng thì làm ngay đúng mẫu đó',()=>{
 const moi=[web({updated_ms:T-60000}),...kho.slice(1)];assert.equal(tim(moi).length,0);
 assert.equal(tim(moi,{route:'web',goi:{draft_id:'D1W'}}).length,3);assert.equal(tim(moi,{route:'web',goi:{draft_id:'D9W'}}).length,0);
 assert.equal(tim([web({product_ids:''}),...kho.slice(1)]).length,0,'chưa có sản phẩm thì chưa làm gì');
 assert.equal(tim([web({status:'canceled'}),...kho.slice(1)]).length,0);
});
test('Tìm bài: sửa hỏng thì hẹn lại 15 phút, 2 giờ, 12 giờ rồi thôi; bot gọi thẳng vẫn thử',()=>{
 const loi=lk=>[web(),r('D1','D1',{meta_json:meta('D1',{lk})})];
 assert.equal(tim(loi({lan:1,sau:T+1})).length,0);assert.equal(tim(loi({lan:1,sau:T-1})).length,1);assert.equal(tim(loi({lan:L.LAN_CUOI,sau:0})).length,0);assert.equal(tim(loi({lan:L.LAN_CUOI,sau:0}),{route:'web',goi:{draft_id:'D1W'}}).length,1);
});

// Chạy lần lượt các node như trên n8n, fb là Page giả: { mã bài: { chu, loi, khongLuu } }
function luong(rows,{fb={},wp={id:3233,name:'Lắc Tay Đính Bướm',status:'publish',permalink:buom},tu='Lịch: rà lại (5 phút)',goi={},kenh=['-1']}={}){
 const cfg={...chay('Cấu hình',{[tu]:[goi]})[0],now:T,notifyChatIds:kenh},c={'Cấu hình':[cfg],'Bài: đọc':rows},page=structuredClone(fb),sua=[];
 const g=(ten,vao)=>c[ten]=chay(ten,c,vao),so=['Tìm bài cần gắn link','Kiểm sản phẩm'];
 g(so[0],rows);if(!c[so[0]].length)return{cfg,sua,page,ghi:[],tin:[]};
 g(so[1],c[so[0]].map(()=>wp));const nhanh=k=>c[so[1]].filter(b=>b.viec===k);let xong=[],khac=[];
 if(nhanh('page').length){
  g('Bài trên Page',[{access_token:'bi-mat'}]);assert.doesNotMatch(JSON.stringify(c['Bài trên Page']),/bi-mat/);
  const doc=b=>{const x=page[b.fb_id];return x?.loi?{error:{message:x.loi,code:x.code||100}}:{id:b.fb_id,[b.truong]:x?.chu??chu()};};
  g('So link',c['Bài trên Page'].map(doc));const can=c['So link'].filter(b=>b.viec==='sua');khac=c['So link'].filter(b=>b.viec!=='sua');
  if(can.length){c['FB: sửa bài']=can.map(b=>{sua.push([b.fb_id,b.truong,b.chu]);const x=page[b.fb_id]??={chu:chu()};if(x.cam)return{error:{message:x.cam}};if(!x.khongLuu)x.chu=b.chu;return{success:true};});g('Bài vừa sửa',c['FB: sửa bài']);xong=g('Kiểm bài đã sửa',c['Bài vừa sửa'].map(doc));}
 }
 const ghi=g('Ghi gì?',[...xong,...khac,...nhanh('hen'),...nhanh('loi')]);return{cfg,sua,page,ghi,tin:ghi.length?chay('Tin báo',c,ghi):[]};
}
test('Cả luồng: sửa bài ảnh và bài clip trên Page, đổi bài hẹn giờ, ghi bảng, báo kênh một tin',()=>{
 const x=luong(kho,{goi:{draft_id:'D1W'},tu:'Bot gọi'});assert.equal(x.cfg.route,'web');
 assert.deepEqual(x.sua.map(s=>s.slice(0,2)).sort(),[['1234567890123456','description'],['585_2','message']]);assert.ok(x.sua.every(s=>s[2]===chu(buom)));
 const g=Object.fromEntries(x.ghi.map(b=>[b.draft_id,b]));assert.deepEqual(Object.keys(g).sort(),['D1','D1V','D1c3']);
 for(const b of x.ghi){assert.equal(b.caption,chu(buom));assert.equal(b.rev,T-9e6);assert.equal(b.product_ids,'3233');const s=JSON.parse(b.product_json)[0];assert.equal(s.link,buom);assert.equal(s.price,2520000);assert.equal(s.regular,3600000);const m=JSON.parse(b.meta_json);assert.equal(m.lk.url,buom);assert.equal(m.goc,'D1');}
 assert.equal(g.D1.updated_ms,T-9e6,'giờ lên Page giữ nguyên');assert.equal(g.D1c3.updated_ms,T);
 assert.equal(x.tin.length,1);assert.equal(x.tin[0].chat_id,'-1');assert.match(x.tin[0].reply,/Đã gắn link sản phẩm/);for(const m of ['D1:','D1V:','D1c3, hẹn'])assert.ok(x.tin[0].reply.includes(m),m);
 const lai=kho.map(k=>g[k.draft_id]?{...k,...Object.fromEntries(['caption','product_ids','product_json','meta_json','updated_ms'].map(c=>[c,g[k.draft_id][c]]))}:k);assert.equal(tim(lai).length,0,'chạy lại không sửa nữa');
});
test('Cả luồng: chữ anh sửa tay trên Page được giữ, chỉ link đổi',()=>{
 const tay=chu().replace('Cánh bướm','Đôi cánh bướm nhỏ'),x=luong([web(),r('D1','D1')],{fb:{'585_2':{chu:tay}}});assert.equal(x.sua[0][2],tay.replace(site+'\n',buom+'\n'));assert.equal(x.page['585_2'].chu,x.sua[0][2]);
});
test('Cả luồng: xem trước không sửa, không ghi, không báo',()=>{
 const x=luong(kho,{tu:'Xem trước (không sửa)'});assert.equal(x.cfg.route,'xem');assert.deepEqual([x.sua,x.ghi,x.tin],[[],[],[]]);
});
test('Bấm Execute trong n8n luôn là xem trước, dù bấm từ lịch hay từ node bot gọi',()=>{
 const cau=(tu,mode)=>new Function('$','$input','$execution',P['Cấu hình'].jsCode)(k=>({isExecuted:k===tu,...items([{}])}),items([]),{mode})[0].json.route;
 for(const t of ['Lịch: rà lại (5 phút)','Bot gọi','Xem trước (không sửa)'])assert.equal(cau(t,'test'),'xem',t);assert.equal(cau('Lịch: rà lại (5 phút)','production'),'lich');assert.equal(cau('Bot gọi','production'),'web');
});
test('Cả luồng: sản phẩm còn nháp thì chờ; đã có link đúng trên Page thì chỉ ghi bảng, không báo',()=>{
 const mot=[web(),r('D1','D1')];for(const wp of [{id:3233,status:'draft',permalink:buom},{code:'woocommerce_rest_product_invalid_id',message:'ID không hợp lệ'},{id:3233,status:'publish',permalink:site+'/?post_type=product&p=3233'}]){const x=luong(mot,{wp});assert.deepEqual([x.sua,x.ghi],[[],[]]);}
 const du=luong(mot,{fb:{'585_2':{chu:chu(buom)}}});assert.equal(du.sua.length,0);assert.equal(du.ghi[0].caption,chu(buom));assert.equal(du.tin.length,0);
});
test('Cả luồng: Facebook từ chối thì báo lý do, hẹn thử lại, không đổi chữ trong bảng; lần giữa im, lần cuối báo sửa tay',()=>{
 const mot=lk=>[web(),r('D1','D1',lk?{meta_json:meta('D1',{lk})}:{})],cam={fb:{'585_2':{chu:chu(),cam:'(#200) not allowed'}}};
 const x=luong(mot(),cam),m=JSON.parse(x.ghi[0].meta_json);assert.equal(x.ghi[0].caption,chu());assert.equal(m.lk.lan,1);assert.equal(m.lk.sau,T+L.HOAN[0]);assert.equal(m.lk.url,undefined);assert.match(x.tin[0].reply,/not allowed[\s\S]*tự thử lại/);assert.doesNotMatch(x.tin[0].reply,/Đã gắn/);
 assert.equal(luong(mot({lan:1,sau:0}),cam).tin.length,0);assert.match(luong(mot({lan:L.LAN_CUOI-1,sau:0}),cam).tin[0].reply,/anh sửa tay/);
 const w=luong(mot(),{wp:{code:'rest_forbidden',message:'Không có quyền'}});assert.match(w.tin[0].reply,/WordPress: Không có quyền/);assert.equal(w.sua.length,0);
});
test('Cả luồng: bài trên Page không còn dòng website hoặc trỏ sản phẩm khác thì báo một lần rồi thôi; Facebook chưa hiện chữ mới thì chờ lượt sau',()=>{
 for(const [c,re] of [['Bài đã sửa hết chữ',/không có dòng link website/],[chu(co),/sản phẩm khác/]]){const x=luong([web(),r('D1','D1')],{fb:{'585_2':{chu:c}}});assert.equal(x.sua.length,0);assert.match(x.tin[0].reply,re);assert.equal(JSON.parse(x.ghi[0].meta_json).lk.lan,L.LAN_CUOI);}
 const y=luong([web(),r('D1','D1')],{fb:{'585_2':{chu:chu(),khongLuu:true}}});assert.equal(y.ghi[0].viec,'cho');assert.equal(y.ghi[0].caption,chu());assert.equal(y.tin.length,0);
});
test('Cả luồng: bài đã xóa khỏi Page thì chỉ đổi chữ trong kho mẫu, báo một dòng, không thử lại; bài nào cũng không thấy thì coi là lỗi quyền',()=>{
 const xoa={loi:'(#10) Object does not exist, cannot be loaded due to missing permission',code:10},ba=[web(),r('D1','D1'),r('D1V','D1',{media_json:clip,fb_post_id:'1234567890123456'})];
 const x=luong(ba,{fb:{'585_2':xoa}}),g=x.ghi.find(b=>b.draft_id==='D1');assert.equal(g.viec,'mat');assert.equal(g.caption,chu(buom));assert.equal(g.updated_ms,T-9e6);assert.match(x.tin[0].reply,/D1 không còn trên Page/);assert.match(x.tin[0].reply,/clip D1V: https/);assert.equal(x.sua.length,1);
 assert.equal(luong([web(),r('D1','D1')],{fb:{'585_2':xoa}}).ghi[0].viec,'mat');
 const y=luong(ba,{fb:{'585_2':xoa,'1234567890123456':xoa}});assert.ok(y.ghi.every(b=>b.viec==='loi'&&b.caption===chu()));
 assert.equal(luong([web(),r('D1','D1')],{fb:{'585_2':{loi:'token does not exist',code:190}}}).ghi[0].viec,'loi');
});
test('Tin báo: chưa có kênh thì báo người soạn; bài hẹn giờ vừa bị sửa chỗ khác thì không báo xong',()=>{
 assert.equal(luong([web(),r('D1','D1')],{kenh:[]}).tin[0].chat_id,'7');
 const b={draft_id:'D1c3',chat_id:'7',viec:'hen',ten:'Lắc',url:buom,luc:T,lan:1};assert.equal(chay('Tin báo',{'Cấu hình':[{notifyChatIds:['-1']}],'Ghi gì?':[b]},[{}]).length,0);
});

test('Workflow: đủ dây, không đè node, không xóa, chỉ ghi khi dòng chưa đổi, không có khóa',()=>{
 assert.deepEqual(deNhau(W.nodes),[]);const s=JSON.stringify(W);assert.doesNotMatch(s,/Bearer |EAA[A-Za-z0-9]{20}|sk-[A-Za-z0-9]{16}|"credentials"/);assert.match(P['Cấu hình'].jsCode,/notifyChatIds: \[\]/);
 assert.ok(W.nodes.every(n=>!/delete|DELETE/.test(n.parameters.operation||n.parameters.method||'')));
 const g=P['Bài: ghi link'];assert.deepEqual(g.filters.conditions.map(c=>c.keyName),['draft_id','chat_id','status','updated_ms']);assert.deepEqual(Object.keys(g.columns.value).sort(),['caption','meta_json','product_ids','product_json','updated_ms']);
 const den=new Set(Object.values(W.connections).flatMap(o=>o.main.flat().map(c=>c.node)));for(const n of W.nodes)if(!/Trigger|stickyNote/.test(n.type))assert.ok(den.has(n.name),n.name+' chưa nối');
 for(const n of W.nodes)if(n.type.endsWith('httpRequest')&&n.parameters.method==='POST')assert.ok(['FB: sửa bài','Lời: FB sửa'].includes(n.name),n.name);
});
test('Workflow con trả dữ liệu của node chạy sau cùng: nhánh sửa lời tách hẳn khỏi nhánh gắn link, mỗi việc chỉ đi một nhánh',()=>{
 const di=(n,o=0)=>(W.connections[n]?.main?.[o]||[]).map(c=>c.node);assert.deepEqual(di('Bài: đọc'),['Sửa lời bài?']);assert.deepEqual(di('Sửa lời bài?'),['Lời: tìm bài']);assert.deepEqual(di('Sửa lời bài?',1),['Tìm bài cần gắn link','Clip: cần xem?']);
 assert.match(JSON.stringify(P['Sửa lời bài?'].conditions),/route === 'loi'/);const cao=t=>W.nodes.find(n=>n.name===t).position[1];assert.ok(cao('Tìm bài cần gắn link')<cao('Clip: cần xem?'),'nhánh trên chạy trước, nhánh soạn tin trả lời chạy sau cùng');
});
test('Bot gọi workflow này ngay sau khi đăng web xong, không chờ, không kèm khóa',()=>{
 const n=B.nodes.find(x=>x.name==='Gọi: đồng bộ link bài Facebook');assert.ok(B.connections['Web: xong hẳn?'].main[0].some(c=>c.node===n.name));assert.equal(n.parameters.options.waitForSubWorkflow,false);assert.equal(n.onError,'continueRegularOutput');assert.deepEqual(Object.keys(n.parameters.workflowInputs.value),['draft_id','product_ids','permalink']);
 const day=doc('scripts/n8n-push.js');assert.ok(day.includes("['__WF_DONG_BO_LINK__', '"+W.name+"']"),'script đẩy bot tìm đúng tên workflow');
 const vt=t=>B.nodes.find(x=>x.name===t).position;assert.deepEqual(vt('TG: nhận tin (bot Content)'),[-176,3808]);assert.deepEqual(vt('Dash: nhận lệnh'),[-224,5120]);assert.deepEqual(deNhau(B.nodes),[]);
});

const PB=Object.fromEntries(B.nodes.map(n=>[n.name,n.parameters]));
// ===== Clip trên Page =====
const SP=[[3233,'Lắc Tay Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim','lac-tay-dinh-buom'],[3223,'Mặt Dây Vỏ Ốc Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim','mat-day-vo-oc'],[3180,'Lắc Tay Cỏ Bốn Lá Xà Cừ Đen Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim','lac-tay-co-bon-la-den'],[2859,'Dây Chuyền Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Sắc Hồng','day-chuyen-buom'],[1548,'Mặt Dây Moissanite Trắng 5 Li – Bạc S925 Xi Bạch Kim','mat-day-moissanite-trang'],[1547,'Mặt Dây Moissanite Xanh Lá 5 Li – Bạc S925 Xi Bạch Kim','mat-day-moissanite-xanh'],[1546,'Bông Tai Nụ Moissanite Trắng 4 Li – Bạc S925 Xi Bạch Kim','bong-tai-moissanite-trang'],[1544,'Bông Tai Nụ Citrine Thiên Nhiên 4 Li – Bạc S925 Xi Bạch Kim','bong-tai-citrine'],[1523,'Nhẫn Trái Tim Garnet &#8211; Bạc S925','nhan-garnet']].map(([id,name,s])=>({id,name,permalink:site+'/san-pham/'+s+'/'}));
const lk=id=>SP.find(p=>p.id===id).permalink,DEN='Vẻ huyền bí từ xà cừ đen, điểm sáng bằng ngọc biển 8 li.\nLắc tay bạc S925 xi bạch kim mang nét thanh lịch, hiện đại.\nNhắn tin Page hoặc xem mẫu trên opalina.vn để được tư vấn.\n\n🛍 Xem mẫu: '+lk(2859)+'\n☎ Hotline 07 8484 8888\n\n#Opalina #NgocTraiBien';
const TRANG='🔥 SALE · GIẢM NGAY 1.550.000đ\n💰 Chỉ còn 3.600.000đ (giá gốc 5.150.000đ, giảm 30%)\n\nĐeo lên rồi xoay cổ tay thật chậm, cỏ bốn lá sẽ đổi màu. 🍀\nĐứng yên thì xà cừ trắng như sữa.\n\n🛍 Website Opalina: '+site+'\n🧡 Shopee Mall: https://shopee.vn/opalina.vn\n\n#Opalina #LacTayNgocTrai',TAY='Đơn giản nhưng đậm chất sang trọng\n--------------------------------\n⚪ OPALINA PEARL\nWebsite: '+site+'/\nShopee: https://vn.shp.ee/x\n\n#Opalina #MatDayChuyen #DayChuyenBac';
const VID=[{id:'2315567042693784',description:TRANG,created_time:'2026-12-24T06:02:00+0000'},{id:'1000000000000001',description:chu(lk(3223)).replace('Cánh bướm','Mặt dây vỏ ốc'),created_time:'2026-12-23T13:02:00+0000'},{id:'1808301953801662',description:DEN,created_time:'2026-12-21T16:18:00+0000'},{id:'29522475227406752',description:TAY,created_time:'2026-12-19T05:00:00+0000'},{id:'999999999',description:'ẩn',published:false}];
const nutTin=t=>t.ban_phim.rows.map(r=>r.row.buttons[0]).map(b=>[b.text,b.additionalFields.callback_data]);

test('Gắn link anh đã chọn: thay link sản phẩm sai, thay trang chủ, hoặc thêm dòng; câu văn nhắc opalina.vn giữ nguyên',()=>{
 const g=(t,id)=>L.ganLink(t,{site,moi:lk(id)});
 assert.equal(g(DEN,3180).chu,DEN.replace(lk(2859),lk(3180)));assert.match(g(DEN,3180).chu,/xem mẫu trên opalina\.vn để được tư vấn/);
 assert.equal(g(TRANG,3233).chu,TRANG.replace(site+'\n',lk(3233)+'\n'));assert.equal(g(TAY,1548).chu,TAY.replace(site+'/',lk(1548)));assert.equal(g(DEN,2859).kq,'du');
 const t=g('Clip không có dòng kênh\n\n#Opalina #Bac',3223);assert.equal(t.chu,'Clip không có dòng kênh\n🛍 Xem mẫu này trên web: '+lk(3223)+'\n\n#Opalina #Bac');assert.equal(L.doiLink(t.chu,{site,moi:lk(3223)}).kq,'du');
 assert.equal(L.doiLink('Nhắn tin Page hoặc xem mẫu trên opalina.vn để được tư vấn.',D).kq,'khong');
});
test('Danh sách bài trên Page: nhận ra clip chưa có link, clip trỏ nhầm mẫu, clip đã đúng; bỏ clip ẩn',()=>{
 const ds=L.dsBai({videos:VID,rows:[r('D1','D1',{fb_post_id:'2315567042693784',media_json:clip,notes:'Lắc tay cỏ bốn lá xà cừ trắng ngọc biển 8li\n3tr6 30%'}),r('D7','D7',{updated_ms:T}),r('D8','D8',{caption:chu(),meta_json:meta('D8',{lk:{mat:1}}),fb_post_id:'585_999'}),web()],products:SP,site});
 assert.deepEqual(ds.map(b=>[b.fb_id,b.tt]),[['2315567042693784','chua'],['1808301953801662','lech'],['29522475227406752','chua'],['585_2','chua'],['1000000000000001','co']]);
 assert.match(ds[0].ten,/^Lắc tay cỏ bốn lá xà cừ trắng/);assert.match(ds[1].ten,/^Vẻ huyền bí/);
 const nay=Date.parse('2026-12-24T08:00:00Z'),m=L.menuBai(ds,0,nay),n=nutTin(m);assert.match(m.reply,/3 tháng qua: 2 bài chưa có link sản phẩm, 1 bài có vẻ trỏ nhầm[\s\S]*Clip cũ hơn/);assert.match(L.dsBai({videos:VID,rows:[r('D1','D1',{fb_post_id:'2315567042693784',media_json:clip,notes:'Lắc tay bạc S925 xi bạch kim đính xà cừ trắng - ngọc biển 8li, 3tr6 30%'})],products:SP,site})[0].ten,/^Lắc tay đính xà cừ trắng/);assert.equal(n.length,5);assert.match(n[1][0],/^⚠️ 🎬 21\/12/);assert.equal(n[1][1],'lk|1808301953801662');assert.match(n[4][0],/^✅/);
 const nhieu=Array.from({length:16},(_,i)=>({...ds[1],fb_id:'10000000'+i}));assert.equal(nutTin(L.menuBai(nhieu)).length,8);assert.equal(nutTin(L.menuBai(nhieu)).at(-1)[1],'lk||1');assert.equal(nutTin(L.menuBai(nhieu,2)).length,3);assert.equal(nutTin(L.menuBai(nhieu,2)).at(-1)[1],'lk||0');
});
test('Chọn sản phẩm: mẫu giống nhất lên đầu có ⭐, khác màu hoặc khác loại không được gợi ý, luôn đủ mọi mẫu qua các trang',()=>{
 const ds=L.dsBai({videos:VID,rows:[],products:SP,site}),b=id=>ds.find(x=>x.fb_id===id),dau=id=>nutTin(L.menuMau(b(id),SP));
 assert.match(dau('1808301953801662')[0][0],/^⭐ Lắc Tay Cỏ Bốn Lá Xà Cừ Đen/);assert.equal(dau('1808301953801662')[0][1],'lk|1808301953801662|3180');
 assert.ok(dau('2315567042693784').every(n=>!n[0].startsWith('⭐')),'xà cừ trắng không gợi ý mẫu xà cừ đen');
 assert.ok(dau('29522475227406752').every(n=>!n[0].startsWith('⭐')));assert.match(dau('29522475227406752')[0][0],/Mặt Dây|Dây Chuyền/);
 const het=[0,1].flatMap(t=>nutTin(L.menuMau(b('29522475227406752'),SP,t))).map(n=>n[1]).filter(c=>/\|\d+$/.test(c)&&c.split('|')[1]);assert.equal(new Set(het).size,SP.length);
 for(const id of ['1808301953801662','29522475227406752'])for(const n of dau(id)){assert.ok(Buffer.byteLength(n[1])<=64);assert.ok([...n[0]].length<=60);}assert.ok(dau('1808301953801662').length<=8);
 assert.ok(Buffer.byteLength('lk|585501644649938_122186890046801389|1234567')<=64);assert.match(L.menuMau(undefined,SP).reply,/Không thấy bài/);
});
// 24/12 15:45: bot đánh ⭐ lắc tay đính bướm và dây chuyền cho clip lắc tay cỏ bốn lá xà cừ trắng, anh bấm theo nên clip trỏ nhầm.
test('Gợi ý không dựa vào chữ "đính", "vòng cổ tay" không phải vòng cổ; bài đã gắn khác hẳn ghi chú thì báo nghi nhầm',()=>{
 const notes='Lắc tay bạc S925 xi bạch kim đính xà cừ trắng - ngọc trai biển 8li giá 3tr6 30%',loi=TRANG+'\n💌 Lấy thước dây quấn một vòng cổ tay, nhắn số đo cho Opalina.\nCổ tay phối thêm dây chuyền càng xinh.';
 const bai=(chu,n=notes)=>L.dsBai({videos:[],rows:[r('D60','D60',{fb_post_id:'585501644649938_60',caption:chu,notes:n})],products:SP,site})[0],goiY=b=>L.choWeb([b],SP,[]).bai[0].goiY;
 assert.deepEqual([...L.loaiCua('quấn một vòng cổ tay, chiếc lắc')],['tay']);assert.deepEqual([...L.loaiCua('Mặt dây chuyền garnet')],['mat']);assert.deepEqual([...L.loaiCua('vòng cổ ngọc trai')],['co']);assert.deepEqual([...L.loaiCua('Lên tai sáng rõ')],['tai']);assert.deepEqual([...L.loaiCua('Dây mặt chuyền hoa bạc S925')],['mat']);assert.deepEqual([...L.loaiCua('dây truyền bướm')],['co']);
 assert.deepEqual(goiY(bai(loi)),[],'mẫu xà cừ trắng chưa có trên web thì không gợi ý mẫu nào');assert.ok(nutTin(L.menuMau(bai(loi),SP)).every(n=>!n[0].startsWith('⭐')));
 assert.deepEqual(goiY(bai(loi.replace('trắng như sữa','đen óng ánh'),notes.replace('trắng','đen'))),[3180]);assert.deepEqual(goiY(bai('Đôi khuyên ngọc trai đính sao','')),[]);assert.deepEqual(goiY(bai('Viên trai biển kết hợp bạc hồng cực kỳ hài hòa','')),[],'màu bạc không phải đặc điểm mẫu');
 const gan=(id,n)=>bai(loi.replace(site,lk(id)),n).tt;assert.equal(gan(3233),'lech','khác hẳn ghi chú');assert.equal(gan(3180),'lech','khác màu');assert.equal(gan(2859),'lech','khác loại');assert.equal(gan(3233,'Lắc tay bạc đính bướm ngọc trai 8li'),'co');assert.equal(gan(3233,'lắc tay 2tr6 giảm 30%'),'co','ghi chú không nêu mẫu thì không đoán');assert.equal(bai(TRANG.replace(site,lk(3233)),'').tt,'co','không có ghi chú thì không đoán');
 const TRG={id:3300,name:'Lắc Tay Cỏ Bốn Lá Xà Cừ Trắng Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim',permalink:site+'/san-pham/lac-tay-co-bon-la-trang/'},moi=[TRG,...SP],h=L.hoiClip(L.dsBai({videos:[],rows:[r('D60V','D60',{fb_post_id:'585501644649938_60',caption:loi.replace(site,lk(3233)),notes})],products:moi,site}),TRG,moi);
 assert.equal(h.length,1,'mẫu đúng lên web thì hỏi lại bài đang trỏ nhầm');assert.equal(h[0].dung,'lk|585501644649938_60|3300');
});
test('Vừa đăng mẫu lên web: chỉ hỏi về bài giống mẫu đó mà chưa có link đúng',()=>{
 const hoi=(id,rows=[])=>L.hoiClip(L.dsBai({videos:VID,rows,products:SP,site}),SP.find(p=>p.id===id),SP);
 const x=hoi(3180);assert.equal(x.length,1);assert.equal(x[0].dung,'lk|1808301953801662|3180');assert.equal(x[0].khac,'lk|1808301953801662');assert.match(x[0].reply,/facebook\.com\/1808301953801662/);
 assert.equal(hoi(3223).length,0,'đã có link đúng');assert.equal(hoi(1548).length,0,'clip đăng tay không nói rõ mẫu thì không đoán');
});
function goiBot(goi,{rows=[],vid=VID,loi=null,wp=SP.map(p=>({...p,status:'publish',price:'1000000',regular_price:'1200000'})),cam=''}={}){
 const cfg=chay('Cấu hình',{'Bot gọi':[goi]})[0];if(!cfg)return null;const c={'Cấu hình':[{...cfg,now:T,notifyChatIds:['-1']}],'Bài: đọc':rows},g=(t,v)=>c[t]=chay(t,c,v);
 if(cfg.route!=='gan'){assert.equal(cfg.route==='web'||!g('Tìm bài cần gắn link',rows).length,true);if(!g('Clip: cần xem?',rows).length)return{cfg};c['FB: clip trên Page']=[loi?{error:{message:loi}}:{data:vid}];g('Clip: soạn tin',SP);return{cfg,hoi:c['Clip: soạn tin'].filter(j=>j.hoi),tra:chay('Trả lời bot',c,c['Clip: soạn tin'].filter(j=>!j.hoi))};}
 g('Tìm bài cần gắn link',rows);g('Kiểm sản phẩm',c['Tìm bài cần gắn link'].map(b=>wp.find(p=>p.id===b.product_id)||{code:'woocommerce_rest_product_invalid_id',message:'x'}));if(c['Kiểm sản phẩm'][0].viec==='loi'){g('Ghi gì?',c['Kiểm sản phẩm']);return{cfg,tra:chay('Trả lời bot',c,[{}])};}
 const v=structuredClone(vid).find(x=>x.id===goi.fb_id),doc=b=>v?{id:v.id,[b.truong]:v.description}:{error:{message:'(#100) Object does not exist',code:100}},sua=[];
 g('Bài trên Page',[{}]);g('So link',c['Bài trên Page'].map(doc));let kq=c['So link'];
 if(kq[0].viec==='sua'){c['FB: sửa bài']=[cam?{error:{message:cam}}:{success:true}];if(!cam){sua.push(kq[0].chu);v.description=kq[0].chu;}g('Bài vừa sửa',[{}]);kq=g('Kiểm bài đã sửa',c['Bài vừa sửa'].map(doc));}
 g('Ghi gì?',kq);return{cfg,sua,ghi:c['Ghi gì?'],tin:chay('Tin báo',c,c['Ghi gì?'][0].ngoai?[{}]:c['Ghi gì?']),tra:chay('Trả lời bot',c,[{}])};
}
test('/link từ đầu tới cuối: danh sách, chọn mẫu, gắn vào clip trỏ nhầm; bảng ghi đúng sản phẩm và lượt tự động không đổi lại',()=>{
 const m=goiBot({viec:'menu',chat_id:'7',trang:0});assert.equal(m.tra.length,1);assert.equal(m.tra[0].chat_id,'7');assert.equal(nutTin(m.tra[0]).length,4);assert.deepEqual(Object.keys(m.tra[0]).sort(),['ban_phim','chat_id','reply']);
 assert.match(nutTin(goiBot({viec:'mau',chat_id:'7',fb_id:'1808301953801662'}).tra[0])[0][0],/^⭐/);
 const dong=r('D9','D9',{fb_post_id:'1808301953801662',media_json:clip,caption:DEN,product_ids:'2859',product_json:JSON.stringify([{id:2859,link:lk(2859)}])}),x=goiBot({viec:'gan',chat_id:'7',fb_id:'1808301953801662',product_id:'3180'},{rows:[dong,web({product_ids:'2859',meta_json:meta('D9')})]});
 assert.deepEqual(x.sua,[DEN.replace(lk(2859),lk(3180))]);const g=x.ghi[0];assert.equal(g.caption,x.sua[0]);assert.equal(g.product_ids,'3180');assert.deepEqual(JSON.parse(g.product_json),[{id:3180,name:SP[2].name,price:1000000,regular:1200000,range:false,link:lk(3180)}]);assert.equal(g.updated_ms,T-9e6);assert.equal(JSON.parse(g.meta_json).lk.tay,1);
 assert.match(x.tra[0].reply,/✅ Đã gắn link vào clip/);assert.equal(x.tin.length,1);assert.equal(x.tin[0].chat_id,'-1');
 const sau={...dong,caption:g.caption,product_ids:g.product_ids,product_json:g.product_json,meta_json:g.meta_json};assert.equal(tim([web({product_ids:'2859',permalink:lk(2859),meta_json:meta('D9')}),sau]).length,0,'không ghi đè lựa chọn của anh');
});
test('/link với clip ngoài bot: sửa được, báo kênh, không ghi dòng nào; Facebook từ chối thì đưa link để dán tay, không báo kênh',()=>{
 const x=goiBot({viec:'gan',chat_id:'7',fb_id:'29522475227406752',product_id:'1548'});assert.deepEqual(x.sua,[TAY.replace(site+'/',lk(1548))]);assert.equal(x.ghi[0].draft_id,'ngoai:29522475227406752');assert.equal(x.ghi[0].status,'-');assert.match(x.tin[0].reply,/Bài clip ngoài bot: https/);assert.match(x.tra[0].reply,/✅/);
 const k=goiBot({viec:'gan',chat_id:'7',fb_id:'29522475227406752',product_id:'1548'},{cam:'(#200) no permission'});assert.match(k.tra[0].reply,/no permission[\s\S]*dán tay[\s\S]*mat-day-moissanite-trang/);assert.equal(k.tin.length,0);
 assert.match(goiBot({viec:'gan',chat_id:'7',fb_id:'1000000000000001',product_id:'3223'}).tra[0].reply,/đã có đúng link/);
 assert.match(goiBot({viec:'gan',chat_id:'7',fb_id:'123456789',product_id:'3223'}).tra[0].reply,/Không thấy clip/);
 const ko=goiBot({viec:'gan',chat_id:'7',fb_id:'29522475227406752',product_id:'77'},{khongPage:true}).tra[0].reply;assert.match(ko,/chưa công khai/);assert.doesNotMatch(ko,/dán tay/);
});
test('Bot gọi sai dữ liệu thì không chạy; Facebook không trả danh sách thì nói rõ; đăng web xong thì hỏi trong chat',()=>{
 for(const g of [{viec:'gan',fb_id:'../me',product_id:'1'},{viec:'gan',fb_id:'123456789',product_id:'0'},{viec:'mau',fb_id:''}])assert.equal(goiBot(g),null);
 assert.match(goiBot({viec:'menu',chat_id:'7'},{loi:'hết hạn'}).tra[0].reply,/Facebook không trả danh sách clip: hết hạn/);
 const x=goiBot({draft_id:'D1W',product_ids:'3180',permalink:lk(3180)},{rows:[web({product_ids:'3180'})]});assert.equal(x.cfg.route,'web');assert.equal(x.hoi.length,1);assert.equal(x.hoi[0].chat_id,'7');assert.equal(x.tra.length,0);
 assert.equal(chay('Clip: cần xem?',{'Cấu hình':[{route:'lich'}]}).length,0);
});
test('Nút lk trong bot: đọc đúng việc, trả lời luôn có tin',()=>{
 const d=(draft_id,arg='')=>chay('Link: đọc nút',{'TG: đọc nút':[{chat_id:'7',draft_id,arg}]},[],PB)[0];
 assert.deepEqual([d(''),d('','2'),d('1808301953801662'),d('1808301953801662','p1'),d('585_122186','3180')].map(x=>[x.viec,x.fb_id,x.product_id,x.trang]),[['menu','','',0],['menu','','',2],['mau','1808301953801662','',0],['mau','1808301953801662','',1],['menu','','',0]].slice(0,4).concat([['menu','','',0]]));
 assert.equal(d('585501644649938_122186890046801389','3180').viec,'gan');assert.equal(d('D123','3180').viec,'menu');
 const tin=(j,viec='gan')=>chay('Link: tin',{'Link: đọc nút':[{chat_id:'7',viec}]},[j],PB)[0];assert.match(tin({}).reply,/chưa công khai/);assert.match(tin({},'menu').reply,/Chưa mở được/);assert.deepEqual(tin({reply:'a',access_token:'x'}),{chat_id:'7',reply:'a'});
 const g=B.nodes.find(n=>n.name==='Link: gọi workflow');assert.equal(g.parameters.options.waitForSubWorkflow,true);assert.ok(B.connections['Nút gì?'].main[18].some(c=>c.node==='Link: đọc nút'));
 for(const t of ['/link','gắn link','gắn link cho clip','sửa link sản phẩm'])assert.equal(go(t)[0].nut,'lk',t);for(const t of ['gắn link https://opalina.vn/x','link nhẫn này đẹp'])assert.notEqual(go(t)[0].nut,'lk',t);
});

const lenh=JSON.parse(doc('data/lenh-bot.json')).lenh;
const go=text=>new Function('$','$input','$getWorkflowStaticData',PB['TG: đọc tin'].jsCode)(()=>({isExecuted:true,...items([{allowedUserIds:['7'],m:{chat:{id:7},from:{id:7},message_id:1,text}}])}),items([]),()=>({})).map(i=>i.json);
test('Lệnh trong menu /: chạm lệnh nào bot cũng hiểu, tài liệu dán BotFather khớp tệp dữ liệu',()=>{
 for(const [l] of lenh){const j=go('/'+l);assert.equal(j.length,1,l);assert.ok(j[0].act&&!/chưa có lệnh/i.test(j[0].reply||''),'/'+l+': '+(j[0].reply||j[0].act));}
 assert.match(go('/khongco')[0].reply,/chưa có lệnh/i);
 const d=doc('docs/LENH-BOT.md');for(const [l,m] of lenh)assert.ok(d.includes('\n'+l+' - '+m+'\n'),l);
});
test('/bo trống luôn hỏi trước, kể cả khi chỉ còn một bộ',()=>{
 const bo=[{id:49,chat_id:'7',msg_id:'7:49',kind:'photo',r2_key:'a',used_by:'',created_ms:Date.now(),text:'Lắc tay',media_group:''}],ct=o=>({'Cấu hình':[{}],'TG: đọc tin':[{chat_id:'7',act:'drop',so:'',...o}],'Bỏ tư liệu: lấy tư liệu':bo});
 const chay2=(t,c,v)=>new Function('$','$input',PB[t].jsCode)(k=>({isExecuted:k in c,...items(c[k]||[])}),items(v)).map(i=>i.json);
 assert.equal(chay2('Bỏ tư liệu: đánh dấu',ct(),bo).filter(x=>x.msg_id).length,0);const h=chay2('Bỏ tư liệu: trả lời',ct(),[{}])[0];assert.match(h.reply,/Bỏ bộ ảnh này\?/);assert.match(JSON.stringify(h),/x0\|/);
 assert.equal(chay2('Bỏ tư liệu: đánh dấu',ct({so:'49'}),bo).filter(x=>x.msg_id).length,1);
});
