// node n8n/content-studio/build.mjs && node n8n/dong-bo-link/build.mjs && node --test scripts/test-lenh-bai.mjs
// Lệnh / mới của bot: danh sách bài đã đăng, lệnh cho bài đang mở, bảng chức năng, sản phẩm opalina.vn, sửa lời bài trên Page (bot + workflow Đồng bộ link).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const wf=f=>JSON.parse(fs.readFileSync(new URL('../n8n/'+f,import.meta.url),'utf8')),B=wf('content-studio/workflow.json'),K=wf('dong-bo-link/workflow.json');
const P=w=>Object.fromEntries(w.nodes.map(n=>[n.name,n.parameters])),PB=P(B),PK=P(K);
const items=r=>({all:()=>r.map(json=>({json})),first:()=>r.length?({json:r[0]}):undefined});
const cfg={maxPhotos:10,allowedUserIds:['7'],postSlots:['11:30','20:00'],occasionLeadDays:7,kenh:[{ma:'web',bat:true,icon:'🛍',chu:'Website Opalina',link:'https://opalina.vn'}],linkTrongBai:true,nguongGhiTien:500000,modelViet:'cx/x'};
const chay=(p,ten,ctx={},vao=[])=>{const c={'Cấu hình':[cfg],...ctx};return new Function('$','$input','$getWorkflowStaticData',p[ten].jsCode)(k=>({isExecuted:k in c,...items(c[k]||[])}),items(vao),()=>({})).map(i=>i.json);};
const bot=(ten,ctx,vao)=>chay(PB,ten,ctx,vao),btn='TG: đọc nút',now=Date.now(),PHUT=6e4,GIO=36e5;
const J=JSON.stringify,meta=(goc,o={})=>J({v:1,goc,than:'Câu mở.\n\nThân bài.',the:['#Opalina'],ud:null,uk:'',cau:'',giong:'auto',ls:[],...o}),CAP='Câu mở.\n\nThân bài.\n\n🛍 Website Opalina: https://opalina.vn\n\n#Opalina';
const bai=(draft_id,o={})=>({draft_id,chat_id:'7',status:'posted',theme:'',image_mode:'original',product_ids:'',product_json:'[]',notes:'Lắc tay bạc S925 xà cừ '+draft_id,caption:CAP,media_json:J([{kind:'photo',key:'a'}]),fb_post_id:'585501644649938_12210000'+draft_id.length,permalink:'https://www.facebook.com/585501644649938_1',schedule_ms:0,error:'',created_ms:now-9*GIO,updated_ms:now-5*GIO,meta_json:meta(draft_id.replace(/[VW]$/,'')),...o});
const web=(goc,o={})=>bai(goc+'W',{status:'web_posted',fb_post_id:'',product_ids:'3233',permalink:'https://opalina.vn/san-pham/x/',product_json:J({name:'Lắc Tay Đính Bướm '+goc,regular:3600000,sale:0}),media_json:'[]',meta_json:J({v:1,goc}),...o});
const go=(text,m={})=>bot('TG: đọc tin',{'Cấu hình':[{...cfg,m:{chat:{id:7},from:{id:7},message_id:1,text,...m}}]})[0];
const nutCua=o=>(o.ban_phim?.rows||[]).map(r=>r.row.buttons[0]).map(b=>[b.text,b.additionalFields.callback_data]);
const ds=(loai,rows,arg='0')=>{const [o]=bot('Danh sách: dựng',{[btn]:[{chat_id:'7',act:'ds',draft_id:loai,arg}]},rows);for(const [t,c] of nutCua(o)){assert.ok(Buffer.byteLength(c)<=64,c);assert.ok(t.length<=64,t);}assert.ok(nutCua(o).length<=8);return o;};
const cham=o=>nutCua(o).map(x=>x[1]);

const kho=[bai('D1'),web('D1'),bai('D2'),bai('D2V',{media_json:J([{kind:'video',key:'v'}]),fb_post_id:'1234567890'}),bai('D3',{status:'review',fb_post_id:'',permalink:''}),web('D3',{status:'web_review',permalink:'',product_ids:''}),bai('D4',{status:'scheduled',fb_post_id:'',schedule_ms:now+GIO}),bai('D5',{status:'scheduled',fb_post_id:'',schedule_ms:now-GIO}),
 bai('D6',{status:'failed',fb_post_id:'',error:'x'}),bai('D7',{status:'posting',fb_post_id:'',updated_ms:now-PHUT}),bai('D2612010000x1',{updated_ms:now-GIO,meta_json:meta('D1')}),bai('D9',{status:'canceled'}),{...bai('D8'),chat_id:'8'}];
test('Danh sách: bài trên Page, trên web, chưa lên web, nháp, lỗi; mỗi bài một nút mở đúng bài, có thẻ web/Page',()=>{
 const fb=ds('fb',kho);assert.deepEqual(cham(fb),['v|D2612010000x1','v|D1','v|D2','v|D2V','ds|chuaweb|0']);assert.match(fb.reply,/4 bài\./);assert.match(fb.reply,/D1[^]*đã lên website/);assert.match(fb.reply,/chưa lên website/);assert.match(fb.reply,/\(đăng lại\)/);
 assert.deepEqual(cham(ds('web',kho)),['wv|D1W','sp||0']);assert.match(ds('web',kho).reply,/đã đăng Page/);assert.match(ds('web',[web('D1')]).reply,/chưa đăng Page/);
 assert.deepEqual(cham(ds('chuaweb',kho)).slice(0,-1).sort(),['v|D2','v|D4','v|D5'],'ảnh và clip cùng mẫu chỉ hiện một dòng, bỏ bài đăng lại và mẫu đã có web');
 assert.deepEqual(cham(ds('nhap',kho)).slice(0,-1).sort(),['v|D3','wv|D3W']);
 const loi=ds('loi',kho);assert.deepEqual(cham(loi).slice(0,-1).sort(),['v|D5','v|D6']);assert.match(loi.reply,/mà chưa đăng/);assert.match(loi.reply,/đăng lỗi/);
 for(const l of ['fb','web','chuaweb','nhap','loi','km','wt'])assert.ok(ds(l,[]).reply.length>20&&cham(ds(l,[])).length===1,l);
 assert.doesNotMatch(J([fb,loi]),/D8/,'bài của chat khác không lộ ra');
});
test('Danh sách: chia trang 6 bài, quay vòng, lọc theo tên không cần dấu',()=>{
 const nhieu=Array.from({length:14},(_,i)=>bai('D1'+String(i).padStart(2,'0'),{updated_ms:now-i*GIO,notes:(i%2?'Nhẫn ngọc trai ':'Mặt dây đá xanh ')+i}));
 const t0=ds('fb',nhieu),t2=ds('fb',nhieu,'2');assert.equal(cham(t0).length,8);assert.equal(cham(t0)[6],'ds|fb|1');assert.match(nutCua(t0)[6][0],/2\/3/);assert.equal(cham(t2).at(-2),'ds|fb|0');assert.match(t2.reply,/13\. 🖼/);assert.equal(cham(ds('fb',nhieu,'99')).at(-2)!==undefined,true);
 const l=ds('fb',nhieu,'0:nhan ngoc');assert.match(l.reply,/7 bài khớp/);assert.equal(cham(l)[6],'ds|fb|1:nhan ngoc');assert.match(ds('fb',nhieu,'0:vòng cổ').reply,/Không có bài nào khớp/);
});
test('Danh sách chọn bài cho một việc: chỉ hiện bài làm được việc đó, bấm là chạy đúng việc',()=>{
 const cu=bai('D31',{status:'review',fb_post_id:'',meta_json:meta('D31',{ls:[{than:'cũ'}]})}),R=[...kho,cu];
 for(const a of ['km','r','tt','dg','sd','kl'])assert.deepEqual(cham(ds(a,R)).slice(0,-1).sort(),[a+'|D3',a+'|D31'],a);
 assert.deepEqual(cham(ds('z',R)).slice(0,-1),['z|D31'],'chỉ bài có bản trước');
 for(const a of ['wt','wm','wc'])assert.deepEqual(cham(ds(a,R)).slice(0,-1).sort(),[a+'|D1W',a+'|D3W'],a);assert.deepEqual(cham(ds('nd',R)).slice(0,-1).sort(),['wt|D1W|nd','wt|D3W|nd']);
 assert.equal(ds('la',R).reply.split('\n')[0],ds('fb',R).reply.split('\n')[0]);
});
test('Lệnh mở danh sách: đúng nút, gõ thêm chữ là lọc, lệnh lạ chỉ sang /menu',()=>{
 const x=t=>{const j=go(t);return [j.act,j.nut,j.draft_id,j.arg].join('|');};
 for(const [t,k] of [['/menu','mn||'],['/caidat','mn|cd|'],['/baifb','ds|fb|0'],['/baiweb@opalinacontent_bot','ds|web|0'],['/chuaweb','ds|chuaweb|0'],['/nhap','ds|nhap|0'],['/loi','ds|loi|0'],['/baifb lắc tay','ds|fb|0:lắc tay'],['/chuafb','sp||0'],['/chuafb 3180','sp|3180|'],['/luu','ds|kl|0'],['/bantruoc','ds|z|0']])assert.equal(x(t),'revise|'+k,t);
 assert.match(go('/lung tung').reply,/\/menu/);assert.ok(go('/help').reply.length<4000);for(const l of ['menu','baifb','baiweb','chuafb','chuaweb','nhap','loi','gia','tieude','noidung','caidat'])if(l!=='caidat')assert.match(go('/help').reply,new RegExp('/'+l+'\\b'),l);
});
const focus=(text,viec='xem',t=now-PHUT)=>({id:90,chat_id:'7',msg_id:'7:focus',kind:'focus',text,media_group:viec,used_by:'focus',created_ms:t});
const ghep=(m,inbox,rows=kho)=>bot('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[m],'Ghi chú: đọc bộ':inbox},rows)[0],doc=(m,g)=>bot(btn,{'Cấu hình':[{...cfg,route:'msg'}],'TG: đọc tin':[m],'Ghi chú: ghép đúng bộ':[g]})[0];
const lenh=(t,inbox,rows)=>{const m=go(t);assert.equal(m.act,'note',t);const g=ghep(m,inbox,rows),d=doc(m,g);return [d.act,d.draft_id,d.arg,d.brief].join('|');};
test('Lệnh cho bài đang mở: bài hợp thì làm ngay trên bài đó, không hợp hoặc chưa mở thì hiện danh sách',()=>{
 for(const [t,a] of [['/gia','km'],['/vietlai','r'],['/trangtri','tt'],['/dai','dg'],['/hengio','sd']]){assert.equal(lenh(t,[focus('D3')]),a+'|D3||',t);assert.equal(lenh(t,[focus('D1')]),'ds|'+a+'|0|',t+' bài đã đăng');assert.equal(lenh(t,[]).split('|')[0],a,t+' bản nháp mới sửa trong 24 giờ');assert.equal(lenh(t,[],[bai('D1')]),'ds|'+a+'|0|',t+' chưa có nháp');}
 for(const [t,a,r=''] of [['/tieude','wt'],['/noidung','wt','nd'],['/anhweb','wm'],['/danhmuc','wc']]){assert.equal(lenh(t,[focus('D1W')]),a+'|D1W|'+r+'|',t);assert.equal(lenh(t,[focus('D1')]),a+'|D1W|'+r+'|',t+' đang mở bài Facebook của mẫu đó');assert.equal(lenh(t,[focus('D2')]),'ds|'+(r||a)+'|0|',t+' mẫu chưa có web');}
 assert.equal(lenh('/gia',[focus('D3','xem',now-30*GIO)]),'ds|km|0|','mở từ hôm trước thì hỏi lại');assert.match(lenh('/tieude Mặt Dây Hoa Xanh',[focus('D1W')]),/^w\|D1W\|\|tiêu đề: Mặt Dây Hoa Xanh$/);
 assert.equal(lenh('/gia 3tr 30%',[focus('D3')]),'km|D3||3tr 30%');assert.match(lenh('/vietlai vui hơn',[focus('D3')]),/^r\|D3\|auto\|viết lại vui hơn$/);assert.match(lenh('/hengio 25/12/2027 20:00',[focus('D3')]),/^s\|D3\|/);
});
test('Bảng /menu: đủ nút, nút nào cũng có đường xử lý; /caidat không lộ khóa, ID',()=>{
 const n=PB['TG: bảng chức năng'],nut=n.inlineKeyboard.rows.flatMap(r=>r.row.buttons).map(b=>b.additionalFields.callback_data),sw=J(PB['Nút gì?'].rules);assert.equal(nut.length,14);for(const c of nut)assert.ok(sw.includes('\\"'+c.split('|')[0]+'\\"'),c);
 const [c]=bot('Bảng: cài đặt',{'Cấu hình':[{...cfg,hermesKey:'BI-MAT',notifyChatIds:['-100999']}],[btn]:[{chat_id:'7',act:'mn',draft_id:'cd'}]});assert.match(c.reply,/11:30, 20:00/);assert.match(c.reply,/Website Opalina/);assert.doesNotMatch(c.reply,/BI-MAT|100999/);
});
test('Sản phẩm opalina.vn: bot chỉ chuyển lời; có bộ ảnh thì ra menu soạn; workflow tắt thì nói rõ',()=>{
 const g=(draft_id,arg='')=>bot('SP: đọc nút',{[btn]:[{chat_id:'7',act:'sp',draft_id,arg}]})[0];assert.deepEqual(g('','2'),{viec:'menu',chat_id:'7',product_id:'',xem_page:'',bao:true,trang:2});assert.equal(g('3180').viec,'mau');assert.equal(g('3180').xem_page,'');assert.equal(g('3180','n').xem_page,'1');assert.equal(g('3180','n').viec,'mau');assert.equal(bot('SP: đọc nút',{'Cấu hình':[{...cfg,cq:{id:'1'}}],[btn]:[{chat_id:'7',act:'sp',draft_id:'',arg:'0'}]})[0].bao,false);assert.equal(g('3180','lay').viec,'lay');assert.equal(g('abc','lay').viec,'menu');
 const tin=j=>bot('SP: tin',{'SP: đọc nút':[{chat_id:'7'}]},[j])[0];assert.match(tin({}).reply,/đang bật không/);assert.match(tin({ok:false,loi:'khong_anh'}).reply,/chưa có ảnh/);assert.equal(tin({reply:'a',ban_phim:{rows:[1]},la:1}).la,undefined);
 const b=tin({ok:true,bo:'90',ten:'Nhẫn Hoa',anh:3,thieu:1});assert.equal(b.bo,'90');assert.match(b.dau,/Nhẫn Hoa[^]*1 ảnh tải không được/);
 const bo=[0,1,2].map(i=>({id:90+i,chat_id:'7',msg_id:'7:9000'+i,kind:'photo',media_group:'web:sp3180-1',r2_key:'inbox/2026/12/sp'+i+'.jpg',text:i?'':'Nhẫn Hoa',used_by:'',ok:true,created_ms:now-i})),[m]=bot('Bộ: dựng menu',{[btn]:[{chat_id:'7',act:'sp',draft_id:'3180',arg:'lay'}],'SP: tin':[b]},bo);assert.match(m.reply,/^🛍 Lấy từ opalina.vn: Nhẫn Hoa/);assert.equal(m.anchor,90);
 const goi=B.nodes.find(n=>n.name==='SP: gọi workflow');assert.equal(goi.parameters.workflowId.value,'__WF_SAN_PHAM_WEB__');assert.equal(goi.onError,'continueRegularOutput');assert.equal(goi.parameters.options.waitForSubWorkflow,true);
});

const xet=(b,r,cq)=>bot('Lời: xét',{'Cấu hình':[{...cfg,cq}],[btn]:[{chat_id:'7',act:'lp',draft_id:'D1',arg:'',brief:'',...b}]},r?[r]:[])[0];
test('Sửa lời trên Page, phần bot: hỏi → xem lại → chỉ bấm xác nhận mới gọi sửa; chữ đi qua nguyên vẹn',()=>{
 const hoi=xet({},bai('D1'));assert.equal(hoi.goi,false);assert.match(hoi.reply,/^✏️ SỬA LỜI TRÊN PAGE · D1\n/);assert.ok(hoi.reply.endsWith('Câu mở.\n\nThân bài.'));
 const chu='Lời mới < & > 3tr 30%.\n\n────\nDòng hai',xem=xet({brief:chu},bai('D1'));assert.equal(xem.goi,false);assert.deepEqual(cham(xem),['lp|D1|ok','lp|D1','v|D1']);
 const ok=xet({arg:'ok'},bai('D1'),{message:{text:xem.reply}});assert.deepEqual(ok,{goi:true,viec:'loi',chat_id:'7',bai:'D1',chu});
 assert.equal(xet({arg:'ok'},bai('D1'),{message:{}}).goi,false);assert.equal(xet({brief:'x'.repeat(2001)},bai('D1')).goi,false);assert.match(xet({brief:'x',dai:true},bai('D1')).reply,/content\.opalina\.vn/);assert.match(xet({brief:'Câu mở.\n\nThân bài.  '},bai('D1')).reply,/giống hệt/);
 for(const r of [null,bai('D1',{status:'review',fb_post_id:''}),bai('D1',{fb_post_id:'DRYRUN-1'}),bai('D1',{meta_json:''}),web('D1')])for(const arg of ['','ok'])assert.equal(xet({arg,brief:'a'},r,{message:{text:xem.reply}}).goi,false);
 const c=B.connections['Lời: đã xác nhận?'].main;assert.deepEqual(c[0].map(x=>x.node),['Lời: gọi workflow']);assert.ok(xem.reply.length<4096&&xet({brief:'ấ'.repeat(2000)},bai('D1')).reply.length<4096);
});
test('Sửa lời trên Page: chữ gõ ngay sau khi bấm, hoặc bấm trả lời tin hỏi, đều vào đúng bài dù có giá, ngày, số bộ',()=>{
 for(const t of ['Giá 3tr 30% tới 25/12 20:00','Bộ #49 mặt dây','Đăng ngày 2 lần 8h sáng 18h chiều']){const [act,id,,chu]=(m=>{const g=m.act==='revise'?m:ghep(m,[focus('D1','lp')]);const d=doc(m,g);return [d.act,d.draft_id,d.arg,d.brief];})(go(t,{reply_to_message:{from:{is_bot:true},text:'✏️ SỬA LỜI TRÊN PAGE · D1\nGõ hoặc dán'}}));assert.deepEqual([act,id,chu],['lp','D1',t],t);}
 for(const t of ['Giá 3tr 30% tới 25/12 20:00','Bộ #49 mặt dây']){const m=go(t),d=doc(m,ghep(m,[focus('D1','lp')]));assert.deepEqual([d.act,d.draft_id,d.brief],['lp','D1',t],t);}
 const m=go('mặt dây bạc S925 1tr6');assert.notEqual(ghep(m,[focus('D1','lp',now-2*GIO)]).nut,'lp','quá một giờ thì thôi');assert.notEqual(ghep(m,[focus('D1','lp'),{id:49,chat_id:'7',msg_id:'7:49',kind:'photo',r2_key:'a',used_by:'',created_ms:now,text:'',media_group:'',ok:true}]).nut,'lp','vừa gửi ảnh mới thì là mô tả cho ảnh đó');
 const nho=o=>bot('Nhớ: bài đang mở?',{[btn]:[{chat_id:'7',act:'lp',draft_id:'D1i1',arg:'',...o}]})[0].media_group;assert.equal(nho({}),'lp');assert.equal(nho({arg:'ok'}),'v');
});
test('Bài đang có trên Page có bộ nút riêng: sửa lời, đổi link, dùng lại; bài đã lưu, bài chạy thử vẫn bộ nút kho',()=>{
 const see=r=>bot('Xem trước: chuẩn bị',{'Ảnh: ghi vào bài':[r],'Xem trước: bài':[r]},[{}])[0];const p=see(bai('D1'));assert.equal(p.kb,'dang');assert.match(p.lk_cb,/^lk\|585501644649938_\d+$/);assert.equal(see(bai('D1',{status:'saved',fb_post_id:''})).kb,'kho');assert.equal(see(bai('D1',{fb_post_id:'DRYRUN-1'})).kb,'kho');
 const n=PB['TG: bài trên Page'];assert.match(J(n.inlineKeyboard),/lp\|/);const sw=B.connections['Xem trước: bộ nút nào?'].main;assert.equal(PB['Xem trước: bộ nút nào?'].rules.values[5].outputKey,'dang');assert.match(sw[5][0].node,/TG: bài trên Page/);
});

// ===== Workflow Đồng bộ link, nhánh "Lời: …" =====
const k=(ten,ctx,vao)=>chay(PK,ten,ctx,vao),PAGE='🎁 NOEL · giảm 30%\n💰 Chỉ còn 3tr\n\nCâu mở.\n\nThân bài.\n\n🛍 Website Opalina: https://opalina.vn/san-pham/x/\n\n#Opalina #Christmas2026';
function sua(row,goi,page={},fb={}){
 const c={'Bot gọi':[{viec:'loi',chat_id:'7',bai:row?.draft_id||'D1',...goi}]};const cf=k('Cấu hình',c);if(!cf.length)return null;c['Cấu hình']=cf;c['Bài: đọc']=row?[row]:[];assert.deepEqual(k('Tìm bài cần gắn link',c,c['Bài: đọc']),[],'không chạy luồng link');assert.deepEqual(k('Clip: cần xem?',c),[]);
 const g=(ten,vao)=>c[ten]=k(ten,c,vao),[b]=g('Lời: tìm bài',c['Bài: đọc']);let gui=null;
 if(b.doc){const truong=b.truong,doc=chu=>[page.loi?{error:{message:page.loi,code:page.code||100}}:{id:'1',[truong]:chu}];let s=g('Lời: so với Page',doc(page.chu??PAGE))[0];
  if(s.viec==='sua'){gui=s.chu;c['Lời: FB sửa']=[fb.loi?{error:{message:fb.loi}}:{success:true}];s=g('Lời: kiểm bài đã sửa',doc(fb.cham||fb.loi?PAGE:s.chu))[0];}
  g('Lời: ghi gì?',[s]);}
 return {tra:k('Lời: trả lời',c,[])[0],gui,ghi:c['Lời: ghi gì?']?.[0]};
}
test('Sửa lời trên Page: chỉ thay khối lời, giữ dòng ưu đãi, link, hashtag; ghi kho đúng chữ, giữ giờ đăng, cất lời cũ',()=>{
 const r=bai('D1'),x=sua(r,{chu:'Lời mới $& giá tốt.\n\n\n\nHết.  '});assert.equal(x.gui,PAGE.replace('Câu mở.\n\nThân bài.',()=>'Lời mới $& giá tốt.\n\nHết.'));assert.deepEqual([x.tra.ok,x.tra.viec,x.tra.id],[true,'xong','D1']);
 assert.equal(x.ghi.ghi,true);assert.equal(x.ghi.updated_ms,r.updated_ms);assert.equal(x.ghi.caption,CAP.replace('Câu mở.\n\nThân bài.',()=>'Lời mới $& giá tốt.\n\nHết.'));const M=JSON.parse(x.ghi.meta_json);assert.equal(M.than,'Lời mới $& giá tốt.\n\nHết.');assert.equal(M.ls.at(-1).than,'Câu mở.\n\nThân bài.');assert.ok(x.ghi.caption.includes(M.than));
 assert.equal(sua(r,{chu:'Mới'},{chu:PAGE.replace('Câu mở.\n\nThân bài.','Câu mở.\nThân  bài.')}).tra.viec,'xong','Facebook đổi khoảng trắng vẫn nhận ra');
});
test('Sửa lời trên Page: Page đã sửa tay, có hai chỗ giống nhau, bài đã xóa, Facebook báo lỗi thì không đè và không ghi kho',()=>{
 const r=bai('D1'),khong=(x,viec)=>{assert.equal(x.tra.viec,viec);assert.ok(!x.ghi||!x.ghi.ghi);};
 let x=sua(r,{chu:'Mới'},{chu:'Anh đã sửa tay.\n\n#Opalina'});khong(x,'khac');assert.equal(x.gui,null);x=sua(r,{chu:'Mới'},{chu:PAGE+'\n\nCâu mở. Thân bài.'});khong(x,'khac');assert.equal(x.gui,null);
 khong(sua(r,{chu:'Mới'},{loi:'Object does not exist'}),'mat');khong(sua(r,{chu:'Mới'},{loi:'Token hết hạn',code:190}),'loi');khong(sua(r,{chu:'Mới'},{},{loi:'(#200) no permission'}),'loi');
 x=sua(r,{chu:'Mới'},{},{cham:true});assert.equal(x.tra.viec,'cho');assert.equal(x.ghi.ghi,true);x=sua(r,{chu:'Mới tinh.'},{chu:PAGE.replace('Câu mở.\n\nThân bài.','Mới tinh.')});assert.equal(x.tra.viec,'du');assert.equal(x.gui,null);assert.equal(x.ghi.ghi,true,'Page đã đúng, kho còn chữ cũ thì ghi lại kho');
});
test('Sửa lời trên Page: chỉ nhận đúng một bài có thật trên Page; web gọi không cần chat; clip sửa trường description; không lộ token',()=>{
 for(const [r,g] of [[null,{}],[bai('D1',{status:'review',fb_post_id:''}),{}],[bai('D1',{fb_post_id:'DRYRUN-1'}),{}],[{...bai('D1'),chat_id:'8'},{}],[bai('D1',{meta_json:''}),{}],[bai('D1'),{chu:''}],[bai('D1'),{chu:'x'.repeat(2201)}]]){const x=sua(r,{chu:'Mới',...g});assert.equal(x.tra.viec,'loi');assert.ok(x.tra.loi);assert.equal(x.gui,null);}
 assert.equal(sua(bai('D1'),{bai:'../x',chu:'a'}),null);assert.equal(sua(bai('D1'),{chat_id:'',web:'1',chu:'Mới'}).tra.viec,'xong');assert.equal(sua(bai('D1'),{chat_id:'',chu:'Mới'}).tra.viec,'loi');
 const c={'Cấu hình':[{route:'loi',goi:{bai:'D1V',chat_id:'7',chu:'a'},now}]};assert.equal(k('Lời: tìm bài',c,[bai('D1V',{fb_post_id:'1234567890'})])[0].truong,'description');
 const g=K.nodes.find(n=>n.name==='Lời: ghi bài').parameters;assert.deepEqual(g.filters.conditions.map(x=>x.keyName),['draft_id','chat_id','status','updated_ms']);assert.deepEqual(Object.keys(g.columns.value).sort(),['caption','meta_json','updated_ms']);
 for(const n of K.nodes.filter(n=>/^Lời: /.test(n.name)&&/code$/.test(n.type)))assert.doesNotMatch(n.parameters.jsCode,/access_token/,n.name);
});
