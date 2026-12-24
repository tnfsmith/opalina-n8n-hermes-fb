// node n8n/content-studio/build.mjs && node n8n/dong-bo-link/build.mjs && node --test scripts/test-dong-bo-link.mjs
// Workflow "Đồng bộ link website → bài Facebook" (n8n/dong-bo-link) và danh sách lệnh / của bot (data/lenh-bot.json).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {deNhau} from '../n8n/content-studio/sap-xep.mjs';
const doc=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),wf=f=>JSON.parse(doc(f)),W=wf('n8n/dong-bo-link/workflow.json'),B=wf('n8n/content-studio/workflow.json');
const P=Object.fromEntries(W.nodes.map(n=>[n.name,n.parameters])),L=new Function(doc('n8n/dong-bo-link/code/link.js')+';return{doiLink,timBai,gocCua,HOAN,LAN_CUOI}')();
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
 const x=luong(kho,{goi:{draft_id:'D1W'},tu:'Web vừa đăng'});assert.equal(x.cfg.route,'web');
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
 for(const t of ['Lịch: rà lại (5 phút)','Web vừa đăng','Xem trước (không sửa)'])assert.equal(cau(t,'test'),'xem',t);assert.equal(cau('Lịch: rà lại (5 phút)','production'),'lich');assert.equal(cau('Web vừa đăng','production'),'web');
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
 for(const n of W.nodes)if(n.type.endsWith('httpRequest')&&n.parameters.method==='POST')assert.equal(n.name,'FB: sửa bài');
});
test('Bot gọi workflow này ngay sau khi đăng web xong, không chờ, không kèm khóa',()=>{
 const n=B.nodes.find(x=>x.name==='Gọi: đồng bộ link bài Facebook');assert.ok(B.connections['Web: xong hẳn?'].main[0].some(c=>c.node===n.name));assert.equal(n.parameters.options.waitForSubWorkflow,false);assert.equal(n.onError,'continueRegularOutput');assert.deepEqual(Object.keys(n.parameters.workflowInputs.value),['draft_id','product_ids','permalink']);
 const day=doc('scripts/n8n-push.js');assert.ok(day.includes("name === '"+W.name+"'"),'script đẩy bot tìm đúng tên workflow');
 const vt=t=>B.nodes.find(x=>x.name===t).position;assert.deepEqual(vt('TG: nhận tin (bot Content)'),[-176,3808]);assert.deepEqual(vt('Dash: nhận lệnh'),[-224,5120]);assert.deepEqual(deNhau(B.nodes),[]);
});

const lenh=JSON.parse(doc('data/lenh-bot.json')).lenh,PB=Object.fromEntries(B.nodes.map(n=>[n.name,n.parameters]));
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
