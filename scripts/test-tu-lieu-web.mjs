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
 const L=H.luuTep(row,bang,[c,noel,b]);assert.deepEqual(ten(JSON.parse(L.media_json)),['noel.jpg','b.jpg','c.mp4'],'clip luôn sau ảnh');const M=JSON.parse(L.meta_json);assert.deepEqual(M.tl.bo,[a]);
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
