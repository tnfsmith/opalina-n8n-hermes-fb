// Gom ảnh gốc, ảnh trang trí, clip của một mẫu cho bài website; chọn trên Telegram và web; đưa lên WordPress. node n8n/content-studio/build.mjs && node --test scripts/test-tu-lieu-web.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=JSON.parse(fs.readFileSync(new URL('../n8n/content-studio/workflow.json',import.meta.url))), nodes=Object.fromEntries(w.nodes.map(n=>[n.name,n.parameters]));
const cfg={maxPhotos:10,allowedUserIds:['7'],postSlots:['11:30','20:00'],occasionLeadDays:7,kenh:[],linkTrongBai:true,webReady:true,site:'https://opalina.vn'}, chat_id='7', GIO=3600e3, NGAY=24*GIO, NAY=Date.now();
const items=rows=>({all:()=>rows.map(json=>({json})),first:()=>({json:rows[0]})});
function call(name,data={},input=[]) { const ctx={'Cấu hình':[cfg],...data}, $=k=>({isExecuted:k in ctx,...items(ctx[k]||[])}); return new Function('$','$input',nodes[name].jsCode)($,items(input)).map(i=>i.json); }
const than=nodes['Tệp: xử lý'].jsCode, H=new Function('$','$input',than.slice(0,than.indexOf('// 🗂 Ảnh, clip của bài website'))+';return {OCC,coverKey,maTep,ungVienWeb,chonTep,bangTep,luuTep,lenDu,demTep,webCuaRow,giaTuBai,WT}')();
const h=H.maTep, dipQua=H.OCC.filter(o=>o.kind!=='manual'&&o.ends_ms<NAY).map(o=>o.theme).find(t=>!H.OCC.some(o=>o.theme===t&&o.kind!=='manual'&&o.ends_ms>=NAY&&o.starts_ms-45*NGAY<=NAY));

const LAC='Lắc tay bạc S925 xi bạch kim đính xà cừ đen - ngọc trai biển 8li, 3tr6 30%', UD={ma:'sale',ten:'SALE',icon:'🔥',thu:36e5,goc:515e4,giam:30,pct:30,tiet_kiem:155e4,to:'tien',den:'',luat:2};
const p=(k,edits)=>({key:'inbox/'+k+'.jpg',kind:'photo',mime:'image/jpeg',...(edits?{edits}:{})}), v=k=>({key:'inbox/'+k+'.mp4',kind:'video',mime:'video/mp4'});
const bia=(ma,theme,key)=>({[H.coverKey(ma,theme,'kX')]:key});
const fb=(draft_id,status,media,{meta={},...o}={})=>({draft_id,chat_id,status,theme:'christmas',image_mode:'light',notes:LAC,caption:'x',product_ids:'',product_json:'[]',media_json:JSON.stringify(media),schedule_ms:0,fb_post_id:'',permalink:'',error:'',created_ms:NAY-2*NGAY,updated_ms:NAY-NGAY,meta_json:JSON.stringify({v:1,goc:'D1',than:'x',the:[],ud:UD,uk:'kX',ls:[],...meta}),...o});
const P={name:'Lắc Tay Xà Cừ Đen',slug:'lac-tay',sku:'OPL-BR-PRL-1',alt:'Lắc tay xà cừ đen',regular:515e4,sale:36e5,stock:10,ton_go:false,variations:[],danh_muc:{id:23},tags:[],attributes:[],upsell:[],cross:[],seo:{},html:'h',short:'s',loi:[],nhac:[]};
const web=(o={},meta={},media=[p('a'),p('b')])=>({draft_id:'D1W',chat_id,status:'web_review',theme:'',image_mode:'web',notes:LAC,caption:P.name,product_ids:'',permalink:'',error:'',product_json:JSON.stringify(P),media_json:JSON.stringify(media),created_ms:NAY-NGAY,updated_ms:123,meta_json:JSON.stringify({v:1,goc:'D1',fb:'D1',...meta}),...o});
const uv=(posts,{inbox=[],row=web(),gia=H.giaTuBai(P)}={})=>H.ungVienWeb({web:H.webCuaRow(row),posts,inbox,now:NAY,gia}), ten=ds=>ds.map(x=>x.key.replace(/^\w+\//,''));
const BA=[fb('D1','posted',[p('a',bia('light','christmas','edited/noel.jpg')),p('b')]),fb('D2','posted',[v('c')])];

test('Bài ảnh và bài clip của cùng một mẫu gom về một bài web: ảnh gốc, ảnh trang trí, rồi clip',()=>{
 const chon=H.chonTep(uv(BA));assert.deepEqual(ten(chon),['a.jpg','b.jpg','noel.jpg','c.mp4']);assert.deepEqual(chon.map(m=>m.vai),['goc','goc','trang','clip']);assert.equal(H.demTep(chon),'2 ảnh gốc, 1 ảnh trang trí, 1 clip');
 // Mở từ bài clip không có ảnh vẫn ra đủ ảnh của mẫu
 assert.deepEqual(ten(H.chonTep(uv(BA,{row:web({}, {fb:'D2'},[])}))).sort(),['a.jpg','b.jpg','c.mp4','noel.jpg']);
 // Bài của người dùng khác không bao giờ lẫn vào
 assert.deepEqual(ten(uv([...BA,{...fb('D8','posted',[p('la')]),chat_id:'8'}])),ten(uv(BA)));
});
test('Bộ gửi chung chưa đăng clip: clip vẫn vào bài web; phần đã bỏ thì không',()=>{
 const dong=(used_by='tulieu')=>[['a','photo',['a','b']],['v1','video',['c']]].map(([s,kind,k],i)=>({id:60+i,chat_id,msg_id:'7:tl49'+s,kind:'tulieu',media_group:'tl:49',used_by:i?used_by:'tulieu',r2_key:'',text:JSON.stringify({neo:'49',ma:s,dip:'',tep:k.map(x=>kind==='photo'?p(x):v(x)),chu:[LAC],luc:NAY-NGAY}),created_ms:NAY-NGAY}));
 const co=uv([BA[0]],{inbox:dong()});assert.ok(ten(co).includes('c.mp4'),JSON.stringify(ten(co)));assert.ok(ten(H.chonTep(co)).includes('c.mp4'));assert.ok(!ten(uv([BA[0]],{inbox:dong('dropped')})).includes('c.mp4'));
});
test('Ảnh trang trí sai giá, hết hạn ưu đãi, qua dịp, của bài đã hủy thì không tự chọn và ghi rõ lý do',()=>{
 const mot=(o,m={})=>uv([fb('D1','posted',[p('a',bia('light',o.theme||'christmas','edited/x.jpg'))],{...o,meta:m})]).find(x=>x.vai==='trang');
 assert.equal(mot({}).tat,'');assert.match(mot({},{ud:{...UD,thu:3e6,goc:429e4}}).tat,/in giá 3\.000\.000đ, khác giá trên web/);
 const hom=new Date(NAY-2*NGAY+7*GIO),den=hom.getUTCDate()+'/'+(hom.getUTCMonth()+1);assert.match(mot({created_ms:NAY-5*NGAY},{ud:{...UD,den}}).tat,/hết hạn/);
 if(dipQua)assert.match(mot({theme:dipQua}).tat,/đã qua/);
 assert.equal(mot({status:'cancelled'}),undefined);assert.ok(uv([fb('D1','posted',[p('a')]),fb('D3','cancelled',[p('z')])]).find(x=>/z\.jpg/.test(x.key)).tat);
});
test('Mẫu tên gần giống hoặc bài combo chỉ được gợi ý, không tự vào bài; mẫu khác hẳn thì không hiện',()=>{
 const khac=fb('D5','posted',[p('g')],{notes:'Lắc tay bạc S925 đính xà cừ đen, ngọc trai biển 8li kèm hộp',meta:{goc:'D5'}}), la=fb('D6','posted',[p('n')],{notes:'Nhẫn garnet đỏ 7 li thiên nhiên',meta:{goc:'D6'}}), ds=uv([...BA,khac,la]);
 const g=ds.find(x=>/g\.jpg/.test(x.key));assert.ok(g?.nghi&&g.tat);assert.ok(!ten(ds).includes('n.jpg'));assert.ok(!ten(H.chonTep(ds)).includes('g.jpg'));
 const combo=fb('D7','posted',[p('a'),p('day')],{meta:{goc:'D7',ud:{...UD,combo:2,mon:[{ten:'a',thu:1},{ten:'b',thu:1}]}}});assert.ok(uv([...BA,combo]).find(x=>/day\.jpg/.test(x.key)).nghi,'ảnh món thêm của combo');
});
test('Bỏ hay thêm tay được nhớ: soạn lại không tự đưa ảnh đã bỏ trở lại, giữ thứ tự và ảnh chính',()=>{
 const ds=uv(BA), row=web({}, {}, H.chonTep(ds)), bang=H.bangTep(row,ds), [a,b,noel,c]=['inbox/a.jpg','inbox/b.jpg','edited/noel.jpg','inbox/c.mp4'].map(h);
 const L=H.luuTep(row,bang,[noel,c,b]);assert.deepEqual(ten(JSON.parse(L.media_json)),['noel.jpg','b.jpg','c.mp4'],'clip luôn sau ảnh');const M=JSON.parse(L.meta_json);assert.deepEqual(M.tl.bo,[a]);
 assert.deepEqual(ten(H.chonTep(ds,M.tl,JSON.parse(L.media_json))),['noel.jpg','b.jpg','c.mp4']);
 // Có thêm bài mới: tệp mới được đánh dấu mới, thứ đã bỏ vẫn bỏ
 const ds2=uv([...BA,fb('D4','posted',[p('m')])]), b2=H.bangTep({...row,...L},ds2);assert.deepEqual(ten(b2.filter(x=>x.moi)),['m.jpg']);assert.equal(b2.find(x=>x.h===a).on,false);assert.equal(b2.find(x=>x.h===noel).chinh,true);
 assert.match(H.luuTep(row,bang,[c]).loi,/ít nhất một ảnh/);assert.match(H.luuTep(row,bang,[a,'khongco']).loi,/vừa đổi/);
 const nhieu=uv([fb('D1','posted',Array.from({length:18},(_,i)=>p('n'+i)))]), r0=web({}, {}, [p('n0')]);assert.equal(H.chonTep(nhieu).length,H.WT.goc);assert.match(H.luuTep(r0,H.bangTep(r0,nhieu),nhieu.map(x=>x.h)).loi,/Tối đa 14 ảnh/);
});

// ===== Nút trên Telegram và lệnh từ web =====
const bam=(act,arg,row,{posts=BA,cq,...them}={})=>call('Tệp: xử lý',{'Cấu hình':[{...cfg,...(cq?{cq:{message:{message_id:5}}}:{}),...them}],'TG: đọc nút':[{chat_id,user_id:'7',act,draft_id:'D1W',arg,brief:them.brief}],'Tệp: đọc bài':[...posts,row]},[])[0];
const luu=(row,o)=>({...row,...o.ghi});
test('Telegram: bảng chọn đánh số trùng nút, bấm là đổi ngay, nút không quá 64 byte',()=>{
 let row=web(), o=bam('wm','',row);assert.equal(o.di,'moi');assert.equal(o.ghi,null);assert.match(o.reply,/✅ 1\. ⭐ Ảnh gốc/);assert.match(o.reply,/🆕 3\. Trang trí/);assert.equal(o.nut.length%5,0);assert.equal(o.phu.length,4);assert.deepEqual(o.anh.map(x=>x.so),[1,2,3,4]);
 for(const [t,d] of [...o.nut,...o.phu]){assert.ok(t&&Buffer.byteLength(d)<=64,d);}
 o=bam('wm','moi',row,{cq:1});assert.equal(o.di,'sua');row=luu(row,o);assert.deepEqual(ten(JSON.parse(row.media_json)),['a.jpg','b.jpg','noel.jpg','c.mp4']);
 row=luu(row,bam('wm','d:'+h('edited/noel.jpg'),row,{cq:1}));assert.equal(ten(JSON.parse(row.media_json))[0],'noel.jpg');
 row=luu(row,bam('wm','t:'+h('inbox/b.jpg'),row,{cq:1}));assert.deepEqual(ten(JSON.parse(row.media_json)),['noel.jpg','a.jpg','c.mp4']);
 o=bam('wm','lai',row,{cq:1});assert.deepEqual(ten(JSON.parse(luu(row,o).media_json)),['a.jpg','b.jpg','noel.jpg','c.mp4']);
 // Bỏ nốt ảnh cuối cùng thì từ chối, bảng vẫn hiện
 const mot=web({}, {}, [p('a')]);o=bam('wm','t:'+h('inbox/a.jpg'),mot,{cq:1});assert.equal(o.ghi,null);assert.match(o.reply,/ít nhất một ảnh/);
 assert.match(bam('wm','',web({status:'web_cancelled'})).reply,/đã bỏ/);assert.match(bam('wm','',web({status:'web_posting',updated_ms:NAY})).reply,/đang được đăng/);
});
test('Web: gửi trọn danh sách theo thứ tự; bản đang xem đã cũ thì từ chối; wu chỉ chạy với sản phẩm đã lên web',()=>{
 const ds=['edited/noel.jpg','inbox/a.jpg','inbox/c.mp4'].map(h).join(), dash={ma:'1',rev:123}, o=bam('wm','',web(),{dash,brief:ds});
 assert.deepEqual(ten(JSON.parse(o.ghi.media_json)),['noel.jpg','a.jpg','c.mp4']);assert.equal(o.di,'chu');assert.match(o.reply,/Đã lưu ảnh, clip/);
 assert.match(bam('wm','',web(),{dash,brief:''}).loi,/Chưa chọn/);assert.match(bam('wm','',web(),{dash,brief:'xxx'}).loi,/vừa đổi/);
 assert.match(bam('wu','',web(),{dash,brief:ds}).loi,/chưa lên opalina\.vn/);
 const len=bam('wu','',web({status:'web_posted',product_ids:'5',permalink:'https://opalina.vn/x'}),{dash,brief:ds});assert.equal(len.di,'len');assert.ok(len.ghi);
});

// ===== WordPress =====
const pick='Web: chọn bài đăng', kh='Web: kế hoạch đăng', FULL=[p('a'),p('b'),{...p('x'),key:'edited/noel.jpg',vai:'trang',nhan:'Trang trí Noel'},{...v('c'),vai:'clip'}].map(m=>({vai:'goc',...m}));
const keHoach=(row,{cu=[{}],sku=[{}],tv=[{}]}={})=>call(kh,{[pick]:[row],'WP: tìm SKU':sku,'WP: tệp đã có':tv},cu);
const dung=(row,plan,up)=>call('Web: dựng sản phẩm',{[pick]:[row],[kh]:plan},up)[0], ketQua=(row,d,j={},luuDuoc=true)=>call('Web: kết quả',{[pick]:[row],...(d?{'Web: dựng sản phẩm':[d]}:{}),...(luuDuoc?{'Web: phân loại':[{id:5}]}:{})},[j])[0];
test('Đăng mới: ảnh gốc, ảnh trang trí vào thư viện, clip vào thư viện video từ ảnh thứ hai, tồn kho 10',()=>{
 const row=web({_act:'wd'},{},FULL), k=keHoach(row);assert.deepEqual(k.map(x=>[x._route,x.vai,x.file]),[['anh','goc','OPL-BR-PRL-1.jpg'],['anh','goc','OPL-BR-PRL-1-2.jpg'],['anh','trang','OPL-BR-PRL-1-trang-tri-3.jpg'],['anh','clip','OPL-BR-PRL-1-video.mp4']]);
 const d=dung(row,k,[1,2,3,4].map(i=>({id:100+i,source_url:'https://opalina.vn/'+i})));assert.equal(d._ok,true);assert.deepEqual(d.body.images.map(x=>x.id),[101,102,103]);assert.ok(d.body.images.every(x=>x.alt));assert.equal(new Set(d.body.images.map(x=>x.alt)).size,3);assert.equal(d.body.status,'draft');
 const phim=d.body.meta_data.find(m=>m.key==='woodmart_wc_video_gallery').value;assert.deepEqual(Object.keys(phim),['102']);assert.equal(phim['102'].upload_video_id,'104');assert.equal(phim['102'].video_type,'mp4');
 assert.deepEqual([d.body.manage_stock,d.body.stock_quantity,d.body.backorders],[true,10,'notify']);
 const r=ketQua(row,d,{id:5}), M=JSON.parse(r.meta_json);assert.equal(r.status,'web_draft');assert.equal(M.wpm[h('inbox/c.mp4')],104);assert.equal(H.lenDu({...row,...r}),true);
 // Làm lại: không tải tệp nào lần hai; bị xóa khỏi thư viện thì tải lại đúng tệp đó
 const lai={...row,...r,_act:'wd'}, own={id:5,status:'draft',images:[{id:101},{id:102},{id:103}],meta_data:[{key:'_opalina_studio',value:'D1W'}]}, tv=[101,102,103,104].map(id=>({id,source_url:'u'+id}));
 assert.deepEqual(keHoach(lai,{cu:[own],tv}).map(x=>x._route),['san_pham']);assert.deepEqual(keHoach(lai,{cu:[own],tv:tv.slice(0,3)}).map(x=>[x._route,x.vai]),[['anh','clip']]);
});
test('Tồn kho: anh gõ số nào thì theo số đó; sản phẩm đã có tồn trong WordPress thì giữ nguyên khi anh không gõ',()=>{
 const chay=(pp,own)=>{const row=web({_act:'wd',product_json:JSON.stringify({...P,...pp})},{},[p('a')]),k=keHoach(row,own?{cu:[own]}:{});return dung(row,k,[{id:101}]).body;}, own={id:5,status:'draft',images:[],manage_stock:true,stock_quantity:4,meta_data:[{key:'_opalina_studio',value:'D1W'}]};
 assert.equal(chay({}).stock_quantity,10);assert.equal(chay({stock:3,ton_go:true}).stock_quantity,3);assert.equal(chay({stock:0,ton_go:true}).stock_quantity,0);assert.ok(!('stock_quantity' in chay({},own)));assert.equal(chay({stock:7,ton_go:true},own).stock_quantity,7);
 assert.equal(chay({stock:undefined,ton_go:undefined}).stock_quantity,10,'bài soạn từ trước cũng có tồn 10');
});
test('Ảnh gốc hỏng thì dừng, giữ các tệp đã tải; ảnh trang trí hay clip hỏng thì vẫn đăng và báo',()=>{
 const row=web({_act:'wp'},{},FULL), k=keHoach(row);
 const a=dung(row,k,[{id:101},{message:'quá lớn'},{id:103},{id:104}]);assert.equal(a._ok,false);assert.match(a._loi,/quá lớn/);assert.equal(JSON.parse(ketQua(row,a,{_loi:a._loi},false).meta_json).wpm[h('inbox/a.jpg')],101);
 const b=dung(row,k,[{id:101},{id:102},{id:103},{message:'413'}]);assert.equal(b._ok,true);assert.match(b.canh.join(),/1 clip chưa lên được/);assert.ok(!b.body.meta_data.some(m=>m.key==='woodmart_wc_video_gallery'));assert.equal(H.lenDu({...row,...ketQua(row,b,{id:5})}),false,'còn thiếu clip thì nhắc cập nhật lại');
});
test('🔄 Cập nhật sản phẩm đang bán: chỉ đổi ảnh và video, giữ ảnh và video anh thêm tay, lỗi vẫn là đã đăng',()=>{
 const wpm={[h('inbox/a.jpg')]:101,[h('inbox/b.jpg')]:102}, row=web({_act:'wu',status:'web_posted',product_ids:'5',permalink:'https://opalina.vn/x'},{wpm,len:[h('inbox/a.jpg'),h('inbox/b.jpg')]},[FULL[0],FULL[2],FULL[3]]);
 const own={id:5,status:'publish',manage_stock:true,stock_quantity:4,images:[{id:101},{id:102},{id:900}],meta_data:[{key:'woodmart_wc_video_gallery',value:{900:{video_type:'youtube',youtube_url:'y',upload_video_id:''}}}]}, tv=[101,102].map(id=>({id,source_url:'u'}));
 const k=keHoach(row,{cu:[own],tv});assert.deepEqual(k.map(x=>x.vai),['trang','clip']);
 const d=dung(row,k,[{id:103,source_url:'u3'},{id:104,source_url:'u4'}]);assert.deepEqual(Object.keys(d.body).sort(),['images','meta_data']);assert.deepEqual(d.body.images.map(x=>x.id),[101,103,900]);
 const phim=d.body.meta_data[0].value;assert.equal(phim[900].video_type,'youtube');assert.equal(phim[103].upload_video_id,'104');assert.ok(!phim[101],'ảnh chính để trống');
 assert.equal(ketQua(row,d,{id:5}).status,'web_posted');const loi=ketQua(row,null,{_loi:'WordPress từ chối: x'},false);assert.equal(loi.status,'web_posted');assert.equal(loi.permalink,row.permalink);assert.match(loi.reply,/vẫn đang bán/);
 assert.match(keHoach(row,{cu:[{}]})[0]._loi,/Không còn thấy/);
});
test('Sản phẩm đăng từ trước khi bot nhớ số tệp: nhận ra ảnh cũ theo thứ tự, không tải lên lần hai',()=>{
 const own={id:5,status:'publish',images:[{id:11},{id:12}],meta_data:[]}, row=web({status:'web_posted',product_ids:'5',permalink:'https://opalina.vn/x',_act:'wu'}), o=bam('wu','',row,{dash:{ma:'1',rev:123},brief:['inbox/a.jpg','inbox/b.jpg','edited/noel.jpg'].map(h).join()}), r={...luu(row,o),_act:'wu'};
 assert.deepEqual(keHoach(r,{cu:[own],tv:[{id:11},{id:12}]}).map(x=>x.vai),['trang']);
 const la=keHoach(r,{cu:[{...own,images:[{id:11},{id:12},{id:13}]}],tv:[]});assert.equal(la.length,3,'số ảnh không khớp thì không đoán');const d=dung(r,la,[{id:21},{id:22},{id:23}]);assert.deepEqual(d.body.images.map(x=>x.id).sort(),[11,12,13,21,22,23]);assert.match(d.canh.join(),/3 ảnh cũ/);
});
test('Đăng Facebook xong mà bài web chưa có ảnh, clip đó thì nhắc một tin; không có gì mới thì im',()=>{
 const nhac=(row,id='D2')=>call('Nhắc web: tính',{'Nhắc web: việc gì?':[{chat_id,draft_id:id}],'Nhắc web: đọc bài':[...BA,...(row?[row]:[])]},[]);
 const [o]=nhac(web({status:'web_posted',permalink:'L',product_ids:'5'}));assert.match(o.reply,/chưa có 1 ảnh trang trí, 1 clip/);for(const x of o.ban_phim.rows)assert.ok(Buffer.byteLength(x.row.buttons[0].additionalFields.callback_data)<=64);
 assert.equal(nhac(null).length,0);assert.equal(nhac(web({status:'web_cancelled'})).length,0);assert.equal(nhac(web({}, {}, H.chonTep(uv(BA)))).length,0);assert.equal(nhac(web({}, {tl:{bo:[h('inbox/c.mp4')],them:[]}})).length,0,'clip anh đã bỏ thì không nhắc');
});
test('Bảng ảnh trên Telegram có đủ chữ số để vẽ số trên từng ảnh',()=>{
 const f=JSON.parse(/const COVER_FONT = (\{.*?\});\n/.exec(nodes['Tệp: ghép bảng ảnh'].jsCode)[1]);for(const c of '0123456789')assert.ok(f[c]?.[0]>0&&f[c][1],c);
});
test('Cùng một ảnh gửi nhiều lần (trùng đúng số byte) chỉ hiện một lần; ảnh trong cùng một lần gửi thì không bao giờ gộp',()=>{
 const tin=(k,bytes,lan,kind='photo')=>({id:1,chat_id,msg_id:'7:'+k,kind,r2_key:'inbox/'+k+(kind==='video'?'.mp4':'.jpg'),bytes,media_group:lan,used_by:'x',text:''});
 const lai=fb('D4','posted',[p('a2'),p('b2'),v('c2')],{notes:LAC,meta:{goc:'D4'}}), inbox=[tin('a',100,'g1'),tin('b',200,'g1'),tin('a2',100,'g2'),tin('b2',200,'g2'),tin('c',900,'g3','video'),tin('c2',900,'g2','video')];
 const ds=ten(uv([...BA,lai],{inbox}));assert.deepEqual(ds.filter(k=>/^[abc]\d?\./.test(k)).sort(),['a.jpg','b.jpg','c.mp4']);
 // Không có số byte thì giữ nguyên, không đoán
 assert.ok(ten(uv([...BA,lai])).includes('a2.jpg'));
 // Tệp đang chọn được giữ thay cho tệp trùng đứng trước; tệp đã bỏ tay thì bản trùng của nó không quay lại
 const chon=uv([...BA,lai],{inbox,row:web({}, {fb:'D1'},[p('a2'),p('b')])});assert.ok(ten(chon).includes('a2.jpg')&&!ten(chon).includes('a.jpg'));
 const boA=web({}, {fb:'D1',tl:{bo:[h('inbox/a2.jpg')],them:[]}},[p('b')]), ra=uv([...BA,lai],{inbox,row:boA});assert.ok(!ten(H.chonTep(ra,{bo:[h('inbox/a2.jpg')]},[p('b')])).some(k=>/^a/.test(k)));
 // Hai tệp khác nhau tình cờ cùng số byte trong một lần gửi: giữ cả hai
 assert.deepEqual(ten(uv([BA[0]],{inbox:[tin('a',100,'g1'),tin('b',100,'g1')]})).filter(k=>/^[ab]\./.test(k)),['a.jpg','b.jpg']);
});

// ===== Clip chạy đầu tiên =====
test('⭐ vào clip: clip mở đầu trang sản phẩm, ảnh chính vẫn là ảnh; bấm lại thì thôi; đổi ảnh chính và soạn lại không làm mất',()=>{
 const c=h('inbox/c.mp4');let row=web({}, {}, H.chonTep(uv(BA))), o=bam('wm','c',row,{cq:1});assert.match(o.reply,/WordPress không cho clip làm ảnh đại diện/);assert.ok(o.nut.some(([t,d])=>t.startsWith('▶️')&&d.endsWith('d:'+c)));
 o=bam('wm','d:'+c,row,{cq:1});assert.match(o.reply,/chạy đầu tiên/);assert.notEqual(o.reply,bam('wm','',row).reply,'tin phải đổi, nếu không Telegram im lặng');row=luu(row,o);assert.deepEqual(ten(JSON.parse(row.media_json)),['c.mp4','a.jpg','b.jpg','noel.jpg']);
 const x=H.bangTep(row,uv(BA));assert.equal(x.find(y=>y.chinh).h,h('inbox/a.jpg'));assert.equal(x.find(y=>y.mo).h,c);
 row=luu(row,bam('wm','d:'+h('edited/noel.jpg'),row,{cq:1}));assert.deepEqual(ten(JSON.parse(row.media_json)),['c.mp4','noel.jpg','a.jpg','b.jpg']);
 row=luu(row,bam('wm','t:'+h('inbox/b.jpg'),row,{cq:1}));assert.deepEqual(ten(H.chonTep(uv(BA),JSON.parse(row.meta_json).tl,JSON.parse(row.media_json))),['c.mp4','noel.jpg','a.jpg']);
 row=luu(row,bam('wm','d:'+c,row,{cq:1}));assert.deepEqual(ten(JSON.parse(row.media_json)),['noel.jpg','a.jpg','c.mp4']);
});
test('Clip mở đầu lên WordPress: nằm trên ảnh chính, tự chạy tắt tiếng; clip khác từ ảnh thứ hai; video anh gắn tay ở ảnh chính thì nhường',()=>{
 const F=[FULL[3],FULL[0],FULL[1],{...v('d'),vai:'clip'}], row=web({_act:'wd'},{},F), k=keHoach(row), len=(own)=>dung(row,own?keHoach(row,{cu:[own]}):k,[1,2,3,4].map(i=>({id:100+i,source_url:'u'+i})));
 const phim=len().body.meta_data.find(m=>m.key==='woodmart_wc_video_gallery').value;assert.deepEqual(len().body.images.map(x=>x.id),[101,102]);assert.deepEqual([phim[101].autoplay,phim[101].audio_status,phim[102].autoplay,phim[102].audio_status],['1','mute','0','unmute']);assert.deepEqual([phim[101].upload_video_id,phim[102].upload_video_id],['103','104']);
 // chỉ có một ảnh: clip mở đầu nằm ngay trên ảnh đó
 const mot=web({_act:'wd'},{},[FULL[3],FULL[0]]),d=dung(mot,keHoach(mot),[{id:101},{id:102}]);assert.equal(d.body.meta_data.at(-1).value[101].autoplay,'1');assert.deepEqual(d.canh,[]);
});

// ===== Danh mục =====
const CAT=[{id:21,name:'Lắc Tay',slug:'lac-tay',count:1},{id:23,name:'Ngọc Trai',slug:'ngoc-trai',count:4},{id:37,name:'Dây Chuyền &amp; Mặt Dây',slug:'d',count:16},{id:50,name:'Charm',slug:'charm',count:0},{id:15,name:'Uncategorized',slug:'uncategorized',count:0}];
const dm=(arg,row,{song=CAT,sp=[21,23],cq,...them}={})=>call('Danh mục: xử lý',{'Cấu hình':[{...cfg,...(cq?{cq:{message:{message_id:5}}}:{}),...them}],'TG: đọc nút':[{chat_id,act:'wc',draft_id:'D1W',arg}],'Danh mục: đọc bài':[row],'Danh mục: trên opalina.vn':song,'Danh mục: của sản phẩm':sp?[{id:5,categories:sp.map(id=>CAT.find(c=>c.id===id))}]:[{}]})[0];
const DANG={status:'web_posted',product_ids:'5',permalink:'https://opalina.vn/x'}, PJ=r=>JSON.parse(r.product_json);
test('Danh mục trên Telegram: đủ danh mục thật của web, bấm là đổi, không để trống, soạn lại vẫn giữ',()=>{
 let row=web(), o=dm('',row);assert.equal(o.di,'moi');assert.equal(o.ghi,null);assert.match(o.reply,/Đang chọn: Ngọc Trai/);assert.equal(o.nut.length%2,0);assert.ok(o.nut.some(x=>/Dây Chuyền & Mặt Dây/.test(x[0]))&&o.nut.some(x=>/Charm/.test(x[0]))&&!o.nut.some(x=>/Uncat/.test(x[0])));for(const [,d] of [...o.nut,...o.phu])assert.ok(Buffer.byteLength(d)<=64);
 o=dm('t:21',row,{cq:1});assert.equal(o.di,'sua');row={...row,...o.ghi};assert.deepEqual([PJ(row).danh_muc.ids,PJ(row).danh_muc.ten],[[23,21],'Ngọc Trai, Lắc Tay']);assert.deepEqual(JSON.parse(row.meta_json).dm.map(d=>d.id),[23,21]);
 row={...row,...dm('t:23',row,{cq:1}).ghi};o=dm('t:21',row,{cq:1});assert.equal(o.ghi,null);assert.match(o.reply,/ít nhất một danh mục/);
 // Đăng lên web theo đúng danh mục đã chọn
 const r2={...row,_act:'wd',media_json:JSON.stringify([p('a')])};assert.deepEqual(dung(r2,keHoach(r2),[{id:101}]).body.categories,[{id:21}]);
 // Web không trả lời: dùng danh sách bot nhớ và nói rõ
 assert.match(dm('',row,{song:[{message:'x'}]}).reply,/danh sách bot đang nhớ/);
 assert.match(dm('',web({product_json:'',status:'web_need'})).reply,/còn thiếu thông tin/);
 // Mẫu chưa có danh mục tự xếp: chọn tay là hết lỗi chặn đăng
 const chan=web({product_json:JSON.stringify({...P,danh_muc:{id:0,ids:[]},loi:['web chưa có danh mục Charm, cần tạo trong WordPress trước','khác']})});assert.deepEqual(PJ(dm('t:50',chan,{cq:1}).ghi).loi,['khác']);
});
test('Danh mục sản phẩm đang bán: lấy theo web, chọn trước rồi mới đưa lên, chỉ tin câu trả lời của WordPress',()=>{
 let row=web(DANG), o=dm('',row);assert.match(o.reply,/Đang chọn: Lắc Tay, Ngọc Trai/);assert.match(o.reply,/đúng như đang chọn/);
 o=dm('t:23',row,{cq:1});assert.equal(o.ghi.product_json,row.product_json);assert.match(o.reply,/chưa lên web/);row={...row,...o.ghi};assert.deepEqual(JSON.parse(row.meta_json).dmCho,[21]);
 assert.equal(JSON.parse(dm('t:23',row,{cq:1}).ghi.meta_json).dmCho,undefined,'chọn lại như cũ thì thôi chờ');
 o=dm('len',row,{cq:1});assert.equal(o.di,'len');assert.deepEqual([o.wp,o.dm],[5,[{id:21,ten:'Lắc Tay'}]]);assert.equal(o.ghi,null);assert.match(dm('len',web(DANG),{cq:1}).reply,/không cần cập nhật/);
 const len=(tra)=>call('Danh mục: đã lên web',{'Danh mục: xử lý':[o],'Danh mục: đọc bài':[row]},[tra])[0];
 let k=len({id:5,categories:[CAT[0]]});assert.match(k.reply,/Đã cập nhật danh mục trên opalina\.vn: Lắc Tay/);const M=JSON.parse(k.ghi.meta_json);assert.ok(!('dmCho' in M)&&M.dmLuc>0);assert.deepEqual(PJ(k.ghi).danh_muc.ids,[21]);
 k=len({code:'x',message:'Từ chối'});assert.match(k.loi,/Từ chối.*giữ nguyên/);assert.ok(!k.ghi);assert.match(len({id:5,categories:[CAT[1]]}).loi,/không nhận danh mục Lắc Tay.*Ngọc Trai/);
 assert.match(dm('t:21',row,{sp:null}).loi,/Chưa đọc được sản phẩm/);assert.equal(dm('len',row,{dryRunPost:true}).di,'chu');
});
test('Danh mục từ web: bài chưa đăng thì lưu, đang bán thì gọi WordPress; mã lạ hoặc bản cũ thì từ chối; WordPress chỉ nhận đúng trường danh mục',()=>{
 const dash={ma:'1',rev:123};let o=dm('21,23',web(),{dash});assert.equal(o.di,'chu');assert.deepEqual(PJ(o.ghi).danh_muc.ids,[21,23]);assert.match(o.reply,/Đã lưu danh mục: Lắc Tay, Ngọc Trai/);
 assert.equal(dm('21',web(DANG),{dash}).di,'len');assert.match(dm('99',web(),{dash}).loi,/không còn trên/);assert.match(dm('21',web({updated_ms:9}),{dash}).loi,/vừa được sửa/);
 assert.match(nodes['WP: đổi danh mục'].jsonBody,/^=\{\{ JSON\.stringify\(\{ categories: /);assert.equal(nodes['WP: đổi danh mục'].method,'PUT');
});

// ===== Phân loại, SKU sửa tay và soạn lại =====
// Chạy đúng hai node thật: chuẩn bị → kiểm bài. Trả dòng bài web như lúc lưu, kèm _nhac (lời nhắc cho AI) để xem đề bài.
function soan(old,brief,ai={},them={},va=null){
 const nen={'TG: đọc nút':[{chat_id,act:'w',draft_id:'D1W',arg:'',brief}],'Web: tìm bài FB':[{goc:'D1'}],'Web: đọc bài FB':[{draft_id:'D1',chat_id,status:'review',notes:'',media_json:JSON.stringify([p('a'),p('b')]),meta_json:'{}'}],'Web: đọc bài web':[old],'Web: sản phẩm hiện có':[{id:9,name:'Lắc tay khác',slug:'lac-khac',sku:'OPL-BR-SIL-1',description:''}],'Web: đọc mọi bài':[],'Web: đọc tư liệu':[],...them};
 const cb=call('Web: chuẩn bị',nen)[0];if(cb._route!=='go')return cb;
 const tra=x=>({choices:[{message:{content:JSON.stringify(x)}}]}),sl=call('Web: soát lời',{...nen,'Web: chuẩn bị':[cb]},[tra(ai)])[0];
 const r=call('Web: kiểm bài',{...nen,'Web: chuẩn bị':[cb],'Web: gắn ảnh':[{small:0}],'Web: soát lời':[sl],...(sl._sua?{'Hermes: sửa câu sai dáng':[typeof va==='function'?tra(va(sl)):{error:'x'}]}:{})},[{}])[0];
 return {...r,sl,cb,de:cb.messages.map(m=>typeof m.content==='string'?m.content:JSON.stringify(m.content)).join('\n'),P:JSON.parse(r.product_json),M:JSON.parse(r.meta_json)};
}
const bai=(notes,them={})=>({draft_id:'D1W',chat_id,status:'web_review',product_ids:'',meta_json:'{}',media_json:JSON.stringify([p('a'),p('b')]),product_json:'',updated_ms:123,...them,notes});
const OC='Mặt dây kiểu vỏ ốc bạc S925 xi bạch kim, ngọc trai biển 8 li\nmặt dây 1tr6 30% + dây 550k 30%', NH='nhẫn garnet thiên nhiên 7 li bạc S925 xi bạch kim viền đá CZ, sale 20% 1tr2';
const nen0=(notes,ai)=>{const a=soan({},notes,ai);return {...bai(a.notes),product_json:a.product_json,meta_json:a.meta_json};}, cacPl=P=>P.variations.map(v=>[v.ten,v.sku,Number(v.sale_price||v.regular_price)]);
test('Người viết bài website: mặc định Hermes; chọn model thì gọi 9router, model hỏng thì Hermes viết thay và nói rõ; bản xem trước ghi ai viết',()=>{
 const tra=(noi,o={})=>({choices:[{finish_reason:'stop',message:{content:noi},...o}]}), doc9=r=>call('Web: bài 9router',{},[r])[0], AI={ly_do:[],mau:'',canh_bao:''};
 // Bài 9router có dùng được không
 let r9=doc9({...tra('```json\n'+JSON.stringify(AI)+'\n```'),model:'cx/m'});assert.deepEqual([r9._dung,r9._loi9,r9.model],[true,'','cx/m']);
 for(const [r,re] of [[{error:{message:'Service unavailable'}},/Service unavailable/],[{message:'hết lượt'},/hết lượt/],[{},/không trả lời/],[tra(JSON.stringify(AI),{finish_reason:'length'}),/bị cắt/],[tra('Xin lỗi, tôi không giúp được'),/không đúng khuôn/],[tra('{"ly_do":['),/không đúng khuôn/],[tra('{"caption":"bài Facebook"}'),/không đúng khuôn/],[tra(''),/không đúng khuôn/]]){r9=doc9(r);assert.equal(r9._dung,false,JSON.stringify(r));assert.match(r9._loi9,re);}
 // Ai viết, và lời nhắc
 const viet=(modelWeb,b9)=>soan({},NH,AI,{'Cấu hình':[{...cfg,modelWeb}],...(b9?{'Web: bài 9router':[b9]}:{})}),nhac=r=>r.P.nhac.filter(t=>/viết được|viết thay|trả lời/.test(t));
 let r=viet('');assert.equal(r.P.nguoi_viet,'Hermes');assert.deepEqual(nhac(r),[]);r=soan({},NH,AI);assert.equal(r.P.nguoi_viet,'Hermes','cấu hình cũ chưa có khóa này vẫn chạy');
 r=viet('cx/m',{_dung:true,_loi9:''});assert.equal(r.P.nguoi_viet,'cx/m');assert.deepEqual(nhac(r),[]);assert.ok(!('_model' in r));
 r=viet('cx/m',{_dung:false,_loi9:'Báo lỗi 503'});assert.equal(r.P.nguoi_viet,'Hermes');assert.deepEqual(nhac(r),['Model cx/m chưa viết được (Báo lỗi 503), Hermes viết thay.']);assert.deepEqual(r.P.loi,viet('').P.loi,'chỉ nhắc, không chặn đăng');
 // Bản xem trước trên Telegram
 const xt=nodes['Web: xem trước'].jsCode;assert.match(xt,/✍️ Người viết: ' \+ P\.nguoi_viet/);
 // Dây nối: cùng đề bài, đúng một lượt viết đi tới Kiểm bài
 const di=n=>(w.connections[n]?.main||[]).map(m=>(m||[]).map(c=>c.node));assert.deepEqual(di('Web: gắn ảnh'),[['Web: chọn người viết']]);assert.deepEqual(di('Web: chọn người viết'),[['9router: viết bài web'],['Hermes: viết bài web']]);assert.deepEqual(di('9router: viết bài web'),[['Web: bài 9router']]);assert.deepEqual(di('Web: bài 9router'),[['Web: dùng bài 9router?']]);assert.deepEqual(di('Web: dùng bài 9router?'),[['Web: soát lời'],['Hermes: viết bài web']]);assert.deepEqual(di('Hermes: viết bài web'),[['Web: soát lời']]);
 assert.deepEqual(di('Web: câu sai dáng?'),[['Hermes: sửa câu sai dáng'],['Web: kiểm bài']]);assert.deepEqual(di('Hermes: sửa câu sai dáng'),[['Web: kiểm bài']]);assert.equal(w.nodes.find(x=>x.name==='Hermes: sửa câu sai dáng').onError,'continueRegularOutput');
 const DE=/\$\(["']Web: gắn ảnh["']\)\.first\(\)\.json\.messages/;for(const n of ['9router: viết bài web','Hermes: viết bài web']){assert.match(nodes[n].jsonBody,DE,n);assert.equal(w.nodes.find(x=>x.name===n).onError,'continueRegularOutput',n);}assert.match(nodes['Hermes: viết bài web'].jsonBody,/"opalina_cskh"/);assert.match(nodes['9router: viết bài web'].jsonBody,/_model/);
});
const WEB=JSON.parse(fs.readFileSync(new URL('../data/web-standard.json',import.meta.url))), rd=f=>fs.readFileSync(new URL('../n8n/content-studio/code/'+f+'.js',import.meta.url),'utf8');
// Lỗi anh Thái báo 13:25 ngày 25/12/2026: bài D2612251303i70 ghi "Dây mặt chuyền hoa …" mà bot vẫn hỏi loại trang sức.
const I70='Dây mặt chuyền hoa bạc S925 ngọc trai biển 8li 2tr1 30%\nsale combo 2.100.000đ giảm 30%', fbLa=(notes,caption)=>({'Web: đọc bài FB':[{draft_id:'D1',chat_id,status:'posted',notes,caption,media_json:JSON.stringify([p('a'),p('b')]),meta_json:'{}'}]});
test('Nhận loại và danh mục: đúng ghi chú của D2612251303i70 thì soạn luôn, vào Dây Chuyền & Mặt Dây và Ngọc Trai, bán trọn bộ đúng giá combo',()=>{
 const r=soan({},'',{kieu:'Hoa'},fbLa(I70,'')), P=r.P;assert.equal(r.status,'web_review',r.reply);assert.match(P.name,/^Mặt Dây Hoa Ngọc Trai Biển 8 Li/);assert.equal(P.loai,'mat-day');
 assert.deepEqual([P.danh_muc.ids,P.danh_muc.ten],[[37,23],'Dây Chuyền & Mặt Dây, Ngọc Trai']);assert.deepEqual(P.loi,[]);
 assert.deepEqual(cacPl(P),[['Combo (Mặt + Dây 42cm)',P.sku+'-C42',21e5],['Combo (Mặt + Dây 45cm)',P.sku+'-C',21e5]]);assert.deepEqual([P.sale,P.regular],[21e5,3e6]);
 assert.match(P.html,/Giá đã gồm cả mặt dây và sợi dây/);assert.match(P.html,/<h4>Sản phẩm có kèm sợi dây chuyền không\?<\/h4>\n<p><strong>Có\.<\/strong>/);assert.doesNotMatch(P.html,/KHÔNG kèm|Sợi dây trong ảnh chỉ để minh họa/);assert.match(P.nhac.join(),/2\.100\.000đ là giá trọn bộ/);
 // Bản tin duyệt in đủ hai danh mục; đổi giá vẫn là trọn bộ; gõ đủ hai giá thì tách ra bán riêng
 const nen={...bai(r.notes),product_json:r.product_json,meta_json:r.meta_json};let d=soan(nen,'giá 2tr2 30%',{},fbLa(I70,''));assert.deepEqual(cacPl(d.P).map(x=>x[2]),[22e5,22e5]);
 d=soan(nen,'mặt dây 1tr6 30% + dây 550k 30%',{},fbLa(I70,''));assert.deepEqual(d.P.variations.map(v=>v.ten),['Mặt dây','Dây','Combo (Mặt + Dây 42cm)','Combo (Mặt + Dây 45cm)']);assert.doesNotMatch(d.P.html,/Giá đã gồm cả/);
});
test('Nhận loại: gõ đảo chữ, thiếu dấu, sai chính tả, gọi tắt đều ra đúng loại và danh mục; chữ gần giống thì không đổi',()=>{
 const F=new Function(rd('uu-dai')+rd('web-chuan')+';return{wFacts,wBuild,chuanMon,loaiMon}')(), nho=' bạc S925 ngọc trai biển 8li 2tr1 30%';
 for(const [mo,loai,ids] of [['Dây mặt chuyền hoa','mat-day',[37,23]],['mặt chuyền hoa','mat-day',[37,23]],['Măt dây chuyền hoa','mat-day',[37,23]],['Mat day chuyền hoa','mat-day',[37,23]],['Mặt hoa','mat-day',[37,23]],['Dây mặt hoa','mat-day',[37,23]],['Dây truyền bướm','day-chuyen',[37,23]],['dây chuyên bướm','day-chuyen',[37,23]],['Dây cổ bướm','day-chuyen',[37,23]],['Bong tai','bong-tai',[22,23]],['Khuyên','bong-tai',[22,23]],['Lac tay bướm','lac-tay',[21,23]],['Lắc bướm','lac-tay',[21,23]],['Vòng bướm','lac-tay',[21,23]],['Nhẩn','nhan',[24,23]],['Nhãn','nhan',[24,23]],['nhan','nhan',[24,23]]]){
  const f=F.wFacts(mo+nho,WEB);assert.equal(f.loai,loai,mo);assert.deepEqual(f.thieu,[],mo);assert.deepEqual(F.wBuild(f,{},WEB,[],[]).danh_muc.ids,ids,mo);}
 for(const t of ['mat day chuyen garnet do thien nhien 7 li bac 1tr','day mat chuyen garnet do thien nhien 7 li bac 1tr'])assert.deepEqual([F.wFacts(t,WEB).loai,F.wFacts(t,WEB).da],['mat-day','GAR'],t);
 for(const t of ['bề mặt truyền thống','dây truyền thống','hoa tại Opalina','đá nhân tạo','điểm nhấn ngọc trai','nhận đính đá theo yêu cầu','nhân đôi ưu đãi','mặt chuyển động','vòng cỡ 16','Mặt Dây Vỏ Ốc','Lắc Tay Đính Bướm'])assert.equal(F.chuanMon(t),t);
 assert.equal(F.chuanMon(F.chuanMon(I70)),F.chuanMon(I70));assert.equal(F.loaiMon(F.chuanMon('Dây mặt chuyền hoa').toLowerCase()),'mat');
 // Không có ngọc trai thì không vào Ngọc Trai; ngọc trai đính kèm đá khác thì có
 const dm=n=>{const f=F.wFacts(n,WEB);return F.wBuild(f,{},WEB,[],[]).danh_muc.ids;};assert.deepEqual(dm('mặt dây garnet thiên nhiên 7 li bạc S925 1tr'),[37]);assert.deepEqual(dm('mặt dây garnet thiên nhiên 7 li đính ngọc trai biển bạc S925 1tr'),[37,23]);
});
test('Nhận loại: ghi chú không nêu thì xem bài Facebook của mẫu đó, nói rõ đã lấy từ đâu; không có gì thì mới hỏi; giá và đá không bao giờ lấy từ lời bài',()=>{
 const n='Hoa ngọc trai biển 8li 2tr1 30%';let r=soan({},'',{},fbLa(n,'Mua liền tay nha.\nMặt dây chuyền hoa bạc S925 này phối cùng bông tai là xinh.\n#Opalina'));assert.equal(r.P.loai,'mat-day');assert.match(r.P.nhac.join(),/lấy theo bài Facebook: Mặt Dây/);assert.match(r.P.nhac.join(),/lấy theo bài Facebook: bạc S925/);
 r=soan({},'',{},fbLa(n+' bạc','Xinh ghê.\n#Opalina #LacTayNgocTrai'));assert.equal(r.P.loai,'lac-tay');
 r=soan({},'',{},fbLa('nhẫn bạc','Mặt dây garnet thiên nhiên 7 li, 3.000.000đ'));assert.equal(r._route,'need');assert.match(r.reply,/giá bán/);assert.match(r.reply,/loại đá/);assert.doesNotMatch(r.reply,/loại trang sức/);
 r=soan({},'',{},fbLa(n+' bạc','Xinh ghê'));assert.equal(r._route,'need');assert.match(r.reply,/loại trang sức/);
});
// Anh Thái 14:43 ngày 25/12/2026: "Mặt dây chuyền hoa" bị bài web đổi thành "Mặt Dây Cành Lá"; sửa tiêu đề thì nội dung bên trong cũng phải đúng theo.
const TD='Mặt Dây Hoa Ngọc Trai Biển 8 Li – Bạc S925', AI_LA={kieu:'Cành Lá',ngan:'hai cành lá bạc bắt chéo mềm mại, nâng viên ngọc tròn óng ánh',mo:'Hai nhành lá bạc đan chéo như vòng nguyệt quế nhỏ, buông xuống một viên ngọc tròn.',dang:'hai cành lá bắt chéo, ngọc trai buông dưới',pt:'Hình cành lá gợi sự sinh sôi và tươi mới cho người đeo.',ly_do:['Viên ngọc treo rời dưới điểm giao của hai cành lá.','Bề mặt bạc bóng, bắt sáng đẹp, tổng thể thanh mảnh.']}, SUA=sl=>Object.fromEntries(sl._sai.map((x,i)=>['c'+(i+1),x.chu.replace(/(?:hai |hình )?(?:cành|nhành) lá/gi,'cánh hoa').replace(/như vòng nguyệt quế nhỏ/,'mềm mại')]));
const conLa=P=>(P.name+P.short+P.html+JSON.stringify(P.seo)+P.slug+P.alt).match(/(?:cành|nhành) lá|nguyệt quế|canh-la/i);
test('Tiêu đề: chữ hoa trong ghi chú giữ nguyên, AI nhìn ảnh gọi cành lá thì bị bắt viết lại; viết lại vẫn sai thì bỏ câu',()=>{
 let r=soan({},'',AI_LA,fbLa(I70,'Mặt dây chuyền hoa bạc S925 này là hai nhành lá bắt chéo nhau. Dưới treo viên ngọc trai biển ánh vàng kem.\n#MatDayChuyen'),SUA);
 assert.equal(r.P.name,TD);assert.equal(r.sl._sua,true);assert.deepEqual(r.sl._sai.map(x=>x.o),['ngan','mo','dang','pt','ly_do']);assert.equal(conLa(r.P),null);assert.match(r.P.html,/cánh hoa bạc đan chéo mềm mại/i);assert.match(r.P.html,/Kiểu dáng:<\/strong> Cánh hoa bắt chéo/);assert.ok(!r.P.nhac.some(x=>/sai dáng/.test(x)));
 assert.match(r.de,/TÊN GỌI ĐÃ CHỐT: Dáng là “Hoa”/);assert.match(r.de,/BÀI FACEBOOK CỦA MẪU NÀY: Dưới treo viên ngọc trai/);assert.doesNotMatch(r.de.split('BÀI FACEBOOK CỦA MẪU NÀY')[1].split('\n')[0],/nhành lá/);
 for(const va of [null,sl=>Object.fromEntries(sl._sai.map((x,i)=>['c'+(i+1),x.chu]))]){r=soan({},'',AI_LA,fbLa(I70,''),va);assert.equal(conLa(r.P),null);assert.deepEqual(r.P.loi,[]);assert.equal(r.P.nhac.filter(x=>/^Bỏ 5 câu AI viết gọi sai dáng/.test(x)).length,1);}
 // Lời đã khớp thì không nhờ viết lại; mẫu chưa có tên dáng thì AI vẫn được đặt theo ảnh
 assert.equal(soan({},'',{ngan:'bông hoa bạc nâng viên ngọc tròn óng ánh bên dưới'},fbLa(I70,'')).sl._sua,false);r=soan({},'',AI_LA,fbLa('Mặt dây bạc S925 ngọc trai biển 8li 2tr1 30%',''));assert.equal(r.sl._sua,false);assert.match(r.P.name,/^Mặt Dây Cành Lá/);
});
test('Tiêu đề: gõ kiểu nào cũng nhận, giữ đúng từng chữ; lời bài, SEO, đường dẫn theo tiêu đề; soạn lại không mất',()=>{
 const cu=soan({},'',AI_LA,fbLa('Mặt dây bạc S925 ngọc trai biển 8li 2tr1 30%','')), nen={...bai(cu.notes),product_json:cu.product_json,meta_json:cu.meta_json}, F0=fbLa('Mặt dây bạc S925 ngọc trai biển 8li 2tr1 30%','');assert.match(cu.P.name,/Cành Lá/);
 for(const g of ['tiêu đề: '+TD,'Sửa tiêu đề lại là "'+TD+'"','đổi tiêu đề thành “'+TD+'”','đổi tên sản phẩm thành '+TD]){
  const r=soan(nen,g,AI_LA,F0,SUA);assert.equal(r.P.name,TD,g);assert.equal(r.P.tieu_de,true);assert.equal(r.P.slug,'mat-day-hoa-ngoc-trai-bien-8-li-bac-s925');assert.equal(conLa(r.P),null,g);assert.match(r.P.seo.title,/^Mặt Dây Hoa Ngọc Trai Biển 8 Li/);assert.match(r.P.seo.keyword,/mặt dây hoa/);assert.match(r.P.html,/^<p>Mặt Dây Hoa Ngọc Trai Biển là mặt dây hoa bạc S925/);assert.match(r.P.html,/Vì sao nên chọn Mặt Dây Hoa Ngọc Trai Biển\?/);assert.equal(r.P.sku,cu.P.sku);assert.equal(r.P.sale,cu.P.sale);
  assert.match(r._bao,/Tên: Mặt Dây Cành Lá .* → Mặt Dây Hoa .*\nLời bài, thông số, SEO, đường dẫn đã viết lại/s);assert.match(r.de,/không nhắc “cành lá”/);assert.doesNotMatch(r.de,/YÊU CẦU MỚI NHẤT/);assert.equal(r.notes.split('\n').filter(x=>/tiêu đề/i.test(x)).join(),'tiêu đề: '+TD);
  const n2={...nen,notes:r.notes,product_json:r.product_json,meta_json:r.meta_json};assert.equal(soan(n2,'',AI_LA,F0,SUA).P.name,TD,'soạn lại giữ tiêu đề');assert.equal(soan(n2,'giá 2tr5 30%',AI_LA,F0,SUA).P.name,TD);assert.match(soan(n2,'ngọc 7 li',AI_LA,F0,SUA).P.name,/^Mặt Dây Hoa Ngọc Trai Biển 7 Li – Bạc S925$/);
  assert.match(soan(n2,'tiêu đề: tự đặt',AI_LA,F0,SUA).P.name,/^Mặt Dây .*Ngọc Trai Biển 8 Li – Bạc S925$/);assert.equal(soan(n2,'tiêu đề: tự đặt',AI_LA,F0,SUA).P.tieu_de,undefined);assert.match(soan(n2,'kiểu trái tim',{},F0).P.name,/^Mặt Dây Trái Tim/);
  const m2=soan(n2,'tiêu đề: Mặt Dây Nơ Ngọc Trai Biển 8 Li – Bạc S925',{},F0);assert.match(m2.P.name,/^Mặt Dây Nơ/);assert.doesNotMatch(m2.P.html,/dây hoa/i);assert.equal(m2.notes.match(/tiêu đề/gi).length,1);
 }
 // Tiêu đề đổi cả loại thì cả bài theo loại đó; ngắn hoặc dài quá thì báo; câu nhờ chung chung không thành tiêu đề
 const d=soan(nen,'tiêu đề: Dây Chuyền Hoa Ngọc Trai Biển 8 Li – Bạc S925',{},F0);assert.equal(d.P.loai,'day-chuyen');assert.equal(d.P.variations.length,0);assert.match(d.P.html,/Đây là dây chuyền hoàn chỉnh/);
 assert.match(soan(nen,'tiêu đề: Hoa',{},F0).reply,/ngắn quá/);assert.match(soan(nen,'tiêu đề: '+'Mặt Dây Hoa '.repeat(12),{},F0).reply,/dài \d+ ký tự/);assert.match(soan(nen,'sửa tiêu đề cho hay hơn',{},F0).P.name,/Cành Lá/);
 assert.match(soan({...nen,status:'web_posted',product_ids:'5'},'tiêu đề: '+TD,{},F0).reply,/sửa tiêu đề và lời bài trong WordPress.*post=5&/);
});
test('Tiêu đề trên Telegram: nút hỏi, chữ gõ tiếp hoặc bấm trả lời đều thành tiêu đề, gõ giá thì vẫn là giá',()=>{
 const oc=nen0(OC), hoi=r=>call('Tiêu đề: hỏi',{'TG: đọc nút':[{chat_id,act:'wt',draft_id:'D1W'}]},[r])[0];let h=hoi(oc);assert.match(h.reply,/^✏️ SỬA TIÊU ĐỀ · BÀI WEB D1W\nĐang là: Mặt Dây Vỏ Ốc/);assert.equal(h.hoi,true);
 for(const r of [{...oc,status:'web_posted',product_ids:'5'},{...oc,status:'web_posting'},{...oc,product_json:''},{},{...oc,chat_id:'8'}])assert.equal(hoi(r).hoi,false);
 const nho=call('Nhớ: bài đang mở?',{'TG: đọc nút':[{chat_id,act:'wt',draft_id:'D1W'}],'Tiêu đề: hỏi':[h]})[0];assert.deepEqual([nho.text,nho.media_group],['D1W','wt']);
 const tin=(text,quoted)=>call('TG: đọc tin',{'Cấu hình':[{...cfg,m:{message_id:9,date:NAY/1000,chat:{id:7},from:{id:7},text,...(quoted?{reply_to_message:{message_id:8,from:{is_bot:true},text:quoted}}:{})}}]},[])[0];
 let t=tin(TD,h.reply);assert.deepEqual([t.nut,t.draft_id,t.brief],['w','D1W','tiêu đề: '+TD]);assert.equal(tin('giá 2tr1 30%',h.reply).brief,'giá 2tr1 30%');assert.equal(tin('tiêu đề: '+TD,h.reply).brief,'tiêu đề: '+TD);
 const ghep=(text,viec)=>call('Ghi chú: ghép đúng bộ',{'TG: đọc tin':[{...tin(text),chat_id}],'Ghi chú: đọc bộ':[{kind:'focus',text:'D1W',media_group:viec,created_ms:NAY,chat_id,msg_id:'7:focus',used_by:'focus'}],'Ghi chú: đọc bản nháp':[oc]},[oc])[0];
 let g=ghep(TD,'wt');assert.deepEqual([g.act,g.nut,g.draft_id,g.brief],['revise','w','D1W','tiêu đề: '+TD]);g=ghep('Sửa tiêu đề lại là '+TD,'webxem');assert.deepEqual([g.nut,g.brief],['w','Sửa tiêu đề lại là '+TD]);assert.equal(ghep('mặt dây 1tr7 30%','wt').brief,'mặt dây 1tr7 30%');
 const nut=JSON.stringify(nodes['TG: duyệt bài web']);assert.match(nut,/✏️ Sửa tiêu đề/);assert.match(nut,/'wt\|'/);
});
test('Soạn lại: mỗi ý bổ sung được hiểu đúng, đổi đúng chỗ đó và báo lại',()=>{
 const nh=nen0(NH), oc=nen0(OC), doi=(nen,b,ai)=>soan(nen,b,ai);
 // Câu ví dụ in sẵn trong ô Ghi thêm: thêm đá viền, đá chủ và SKU giữ nguyên.
 let v=doi(oc,'có đá CZ viền quanh');assert.match(v.P.name,/Ngọc Trai Biển 8 Li .*Viền Đá CZ$/);assert.equal(v.P.sku,JSON.parse(oc.product_json).sku);v=doi({...oc,notes:v.notes,product_json:v.product_json},'bỏ đá CZ');assert.match(v.P.name,/Ngọc Trai Biển 8 Li/);assert.doesNotMatch(v.P.name,/CZ/);
 v=doi(nen0('nhẫn bạc S925 viền đá CZ, sale 20% 1tr2'),'');assert.match(v.P.name,/Đá CZ/,'không có đá nào khác thì CZ là đá chủ');
 v=doi(oc,'không đá');assert.doesNotMatch(v.P.name,/Ngọc|Li/);assert.match(doi(oc,'không đá, 3 li').P.name,/3 Li/);
 let r=doi(nh,'bỏ đá CZ');assert.match(r.P.name,/^Nhẫn Garnet Thiên Nhiên 7 Li/);assert.doesNotMatch(r.P.name,/CZ/);assert.match(r._bao,/^Đã đổi:\n• Tên: /);
 r=doi(nh,'thêm size 18, 19');assert.equal(r.P.variations.length,12);assert.match(r._bao,/Phân loại: .*17 → .*18, 19/);
 r=doi(nh,'bỏ size 8');assert.equal(r.P.variations[0].ten,'Size 9');assert.equal(r.P.variations.length,9);
 r=doi(nh,'size 10-12');assert.deepEqual(r.P.variations.map(v=>v.ten),['Size 10','Size 11','Size 12']);
 r=doi(oc,'dài 42 cm');assert.deepEqual(r.P.variations.map(v=>v.ten),['Mặt dây','Dây','Combo (Mặt + Dây 42cm)']);
 r=doi(oc,'dài 42,45 cm');assert.equal(r.P.variations.length,4);
 r=doi(oc,'chỉ bán mặt');assert.equal(r.P.variations.length,0);assert.doesNotMatch(r.P.html,/Combo/);
 r=doi({...oc,notes:r.notes,product_json:r.product_json},'bán cả dây');assert.equal(r.P.variations.length,4);
 r=doi(oc,'mặt dây 1800k 20%\ndây 600k');assert.deepEqual([r.P.sale,r.P.regular,r.P.hieu.day],[18e5,225e4,6e5]);assert.equal(cacPl(r.P)[2][2],24e5);
 r=doi(oc,'bạc S925 không xi');assert.doesNotMatch(r.P.name,/Xi Bạch Kim/);r=doi(nh,'nhân tạo');assert.match(r.P.name,/Garnet Nhân Tạo/);
 r=doi(oc,'kiểu vỏ sò',{kieu:'Cái Quạt'});assert.match(r.P.name,/^Mặt Dây Vỏ Sò Ngọc Trai/);assert.match(r.de,/chủ shop đặt, giữ nguyên/);
 r=doi(oc,'tên là Mặt Dây Vỏ Sò Biển');assert.match(r.P.name,/^Mặt Dây Vỏ Sò Biển /);assert.equal(r.P.loai,'mat-day');
});
test('Soạn lại: ý tự do đi tới AI, không làm được thì nói; ảnh khác tên thì gợi ý chứ không tự đổi',()=>{
 const oc=nen0(OC,{kieu:'Vỏ Ốc'});assert.match(JSON.parse(oc.product_json).name,/Vỏ Ốc/);let r=soan(oc,'nhấn vào quà tặng mẹ',{kieu:'Cái Quạt',chua_lam:''});assert.match(r.P.name,/Vỏ Ốc/,'soạn lại không tự đổi tên dáng');assert.match(r.de,/YÊU CẦU MỚI NHẤT[^\n]*nhấn vào quà tặng mẹ/);assert.match(r._bao,/không đổi.*“nhấn vào quà tặng mẹ”/);
 r=soan(oc,'thêm mục hỏi đáp về đeo khi tắm',{chua_lam:'thêm mục hỏi đáp'});assert.ok(r.P.nhac.includes('AI chưa làm được theo yêu cầu: thêm mục hỏi đáp'));
 r=soan(oc,'',{canh_bao:'dáng giống vỏ sò hơn vỏ ốc',kieu_dung:'Vỏ Sò'});assert.equal(r.P.goi_y.kieu,'Vỏ Sò');assert.match(r.P.name,/Vỏ Ốc/);assert.match(r._bao,/giữ nguyên/);assert.doesNotMatch(r.de,/YÊU CẦU MỚI NHẤT/);
 assert.equal(soan(oc,'',{kieu_dung:'Vỏ Ốc'}).P.goi_y,undefined);
});
const wk=(row,b,dash={ma:'1',rev:123})=>call('Danh mục: xử lý',{'Cấu hình':[{...cfg,dash}],'TG: đọc nút':[{chat_id,act:'wk',draft_id:'D1W',arg:'',brief:typeof b==='string'?b:JSON.stringify(b)}],'Danh mục: đọc bài':[row],'Danh mục: trên opalina.vn':CAT,'Danh mục: của sản phẩm':[{}]})[0];
const BANG={sku:'OPL-PP-SHL-9',ton:4,v:[{t:'Mặt dây',s:'OPL-PP-SHL-9-M',b:17e5,g:2e6},{t:'Combo (Mặt + Dây 45cm)',s:'OPL-PP-SHL-9-C',b:22e5,g:0}]};
test('Sửa phân loại, SKU: lưu đúng bảng, soạn lại lời vẫn giữ, đổi giá thì tính lại và báo',()=>{
 const oc=nen0(OC);let o=wk(oc,BANG);assert.equal(o.di,'chu');assert.equal(o.loi,'');assert.match(o.reply,/2 phân loại, SKU OPL-PP-SHL-9, tồn kho 4/);
 const P1=JSON.parse(o.ghi.product_json);assert.deepEqual(cacPl(P1),[['Mặt dây','OPL-PP-SHL-9-M',17e5],['Combo (Mặt + Dây 45cm)','OPL-PP-SHL-9-C',22e5]]);
 assert.deepEqual([P1.sku,P1.stock,P1.ton_go,P1.sale,P1.regular],['OPL-PP-SHL-9',4,true,17e5,2e6]);assert.deepEqual(P1.attributes.filter(a=>a.variation).map(a=>a.options),[['Mặt dây','Combo (Mặt + Dây 45cm)']]);
 assert.equal(P1.variations[1].sale_price,undefined);assert.ok(!P1.html.includes('<li><strong>Dây</strong>'),'món không bán thì bỏ khỏi danh sách phân loại');assert.ok(P1.nhac.some(x=>/bài còn nhắc tới dây/.test(x)));
 const row={...oc,...o.ghi};let r=soan(row,'nhấn vào quà tặng mẹ');assert.deepEqual(cacPl(r.P),cacPl(P1));assert.equal(r.P.sku,'OPL-PP-SHL-9');assert.ok(r.M.pl);assert.doesNotMatch(r._bao,/Phân loại:/);
 r=soan(row,'tồn kho 7');assert.equal(r.P.stock,7);assert.deepEqual(cacPl(r.P),cacPl(P1));
 r=soan(row,'mặt dây 1500k');assert.equal(r.M.pl,undefined);assert.deepEqual([r.P.sku,r.P.stock,r.P.variations[0].sku],['OPL-PP-SHL-9',4,'OPL-PP-SHL-9-M'],'SKU, tồn kho đã gõ vẫn giữ');assert.equal(soan({...row,notes:r.notes,product_json:r.product_json,meta_json:r.meta_json},'').P.sku,'OPL-PP-SHL-9');assert.match(soan(row,'bông tai').P.sku,/^OPL-ER-/);assert.equal(r.P.variations.length,4);assert.ok(r.P.nhac.some(x=>/tính lại vì giá/.test(x)));assert.match(r._bao,/Giá: /);
 o=wk(oc,{sku:'OPL-PP-SHL-9',ton:1,b:9e5,g:0,v:[]});const P2=JSON.parse(o.ghi.product_json);assert.deepEqual([P2.variations.length,P2.regular,P2.sale,P2.attributes.some(a=>a.variation)],[0,9e5,0,false]);
 assert.ok(JSON.parse(wk(oc,{...BANG,v:[{...BANG.v[0],b:5e5,g:2e6}]}).ghi.product_json).nhac.some(x=>/75% vượt trần/.test(x)));
});
test('Sửa phân loại, SKU: sai thì từ chối, đang bán hoặc bản cũ thì không đụng',()=>{
 const oc=nen0(OC), d=(x={},v={})=>({...BANG,...x,v:[{...BANG.v[0],...v},BANG.v[1]]});
 for(const [b,re] of [['{',/không đọc được/],[d({sku:'abc'}),/SKU sản phẩm/],[d({ton:-1}),/Tồn kho/],[d({ton:1.5}),/Tồn kho/],[d({},{t:' '}),/chưa đặt tên/],[d({},{s:'X'}),/chưa đúng dạng/],[d({},{b:0}),/Giá bán/],[d({},{b:'17'}),/Giá bán/],[d({},{g:1e6}),/cao hơn giá bán/],[d({},{s:'OPL-PP-SHL-9-C'}),/bị trùng/],[d({},{s:'OPL-PP-SHL-9'}),/bị trùng/],[d({},{t:'combo (mặt + dây 45cm)'}),/bị trùng/],[{...BANG,v:Array(31).fill(BANG.v[0])},/Tối đa 30/],[{sku:'OPL-A-B',ton:1,v:[]},/Giá bán của sản phẩm/]]){const o=wk(oc,b);assert.match(o.loi,re,JSON.stringify(b).slice(0,80));assert.equal(o.ghi,null);}
 assert.doesNotMatch(wk(oc,d({},{t:'<b>Mặt</b> dây'})).ghi.product_json,/<b>Mặt/);
 assert.match(wk({...oc,status:'web_posted',product_ids:'5'},BANG).loi,/WordPress/);assert.match(wk({...oc,updated_ms:9},BANG).loi,/vừa được sửa/);assert.match(wk(oc,BANG,null).loi,/content\.opalina\.vn/);
});
test('Kênh báo: chép tin báo sang kênh, bỏ dòng chỉ cách bấm; đồ chạy thử và chính chat đó thì không gửi',()=>{
 const k=(input,ds=['-100',7])=>call('Kênh báo: tin',{'Cấu hình':[{...cfg,notifyChatIds:ds}]},input);
 assert.deepEqual(k([{chat_id:'7',reply:'🔁 Đã đăng lại, lượt 1\nhttps://fb/1\nĐổi hoặc tạm dừng: /xoay'}]),[{chat_id:'-100',reply:'🔁 Đã đăng lại, lượt 1\nhttps://fb/1'}]);
 assert.deepEqual(k([{chat_id:'test',reply:'x'},{chat_id:'7',reply:''}]),[]);assert.deepEqual(k([{chat_id:'9',reply:'x'}],[]),[]);
 for(const n of ['Đăng: tin báo','Web: tin báo','Xoay: tin báo','Gợi ý: tin']){const ds=w.connections[n].main.flat().map(c=>c.node);assert.ok(ds.includes('Kênh báo: tin'),n);const cao=x=>w.nodes.find(y=>y.name===x).position[1];assert.ok(ds.every(x=>x==='Kênh báo: tin'||cao(x)<cao('Kênh báo: tin')),n+': kênh phải chạy sau cùng');}
});
