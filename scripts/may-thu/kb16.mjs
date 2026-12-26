// Mẫu đang giảm giá trên opalina.vn: lấy về bằng nút như thật, soạn bài, không gõ giá → bài và bìa có giảm giá; bài dài thì Hermes tự cắt; nháp cũ thiếu dải mở ra là có. Ngay sau chay.mjs, khoảng một phút.
import fs from 'node:fs';import {them,doc,xoa,bam,go,S} from './thu.mjs';
const T=JSON.parse(fs.readFileSync(import.meta.dirname+'/tt.json')),B='http://127.0.0.1:5700',G='http://127.0.0.1:9100';let dung=0,sai=0;
const kiem=(ten,ok,x)=>{ok?dung++:sai++;console.log((ok?'ĐẠT  ':'HỎNG ')+ten+(ok?'':' '+JSON.stringify(x)?.slice(0,1500)));},gui=(p,o={})=>fetch(G+p,{method:'POST',body:JSON.stringify(o)}).then(x=>x.json());
const nut=s=>s.tg.filter(t=>t.reply_markup).flatMap(t=>(typeof t.reply_markup==='string'?JSON.parse(t.reply_markup):t.reply_markup).inline_keyboard.flat()).map(b=>b.callback_data),chu=s=>s.tg.map(t=>t.text||t.caption||'').join('\n');
const r=async p=>JSON.parse(await(await fetch(B+p,{headers:{cookie:T.ck,'browser-id':'x'}})).text()).data;
const gia=(p,g,min,max)=>({price:String(p),regular_price:String(g),sale_price:String(p),price_range:min?{min_amount:String(min),max_amount:String(max)}:null,currency_minor_unit:0});
const sp=(id,name,g,anh)=>({id,name,permalink:'https://opalina.vn/san-pham/m'+id+'/',is_in_stock:true,prices:g,categories:[],short_description:'<p>Điểm sáng tinh tế cho mọi phong cách từ công sở đến dạ tiệc.</p>',description:'<h3>Thông số sản phẩm</h3>\n<ul><li><strong>Chất liệu:</strong> Bạc S925</li></ul>',images:anh.map((a,i)=>({id:id*10+i,src:'https://opalina.vn/wp-content/uploads/'+a+'.jpg'}))});
const SP=[sp(5001,'Bông Tai Nụ 4 Cánh Hoa Mini Moissanite Xanh Lá 4 Li &#8211; Bạc S925',gia(720000,900000),['g1','g2']),sp(5002,'Mặt Dây 4 Cánh Hoa Moissanite Xanh Lá 6 Li &#8211; Bạc S925',gia(266000,295000,266000,1441000),['g2','g3'])];
// 118 dòng phân loại của mẫu khác đứng trước: giá mặt dây nằm ở trang 2, bot phải lật trang mới thấy.
const BIEN=[...Array.from({length:118},(_,i)=>({id:9000+i,parent:5002,variation:'Phân loại: Dây '+(i+1),prices:gia(266000,295000),is_in_stock:true})),{id:9500,parent:5002,variation:'Phân loại: Mặt dây',prices:gia(1175000,2349000),is_in_stock:true}];
for(const b of ['content_posts','content_inbox','content_lenh','content_config','content_xoay'])await xoa(b);await gui('/_web',{sp:SP,bien:BIEN});await gui('/_ai',{kieu:'dai'});await S();
const lay=async id=>{let s=await go('/chuafb');s=await bam('sp|'+id);const mo=chu(s);s=await bam('sp|'+id+'|lay');const c=nut(s).find(x=>/^c\|\d+/.test(x));return{mo,c,s};};
const soan=async c=>{const cu=(await doc('content_posts')).map(x=>x.draft_id),s=await bam(c,700);return{s,d:(await doc('content_posts')).find(x=>!cu.includes(x.draft_id))};};
const bia=async(d,ten)=>{const k=Object.entries(JSON.parse(d?.media_json||'[]').find(m=>m.edits)?.edits||{}).pop();if(!k)return'';const a=await fetch(G+'/s3/opalina-media/'+k[1]);if(a.ok)fs.writeFileSync(import.meta.dirname+'/bia16-'+ten+'.jpg',Buffer.from(await a.arrayBuffer()));return k[0];};

let a=await lay(5001);kiem('màn sản phẩm chưa đăng Page: ghi giá gốc và mức giảm',/720\.000đ/.test(a.mo)&&/900\.000đ/.test(a.mo)&&/20%/.test(a.mo),a.mo);kiem('lấy ảnh về: có nút soạn bài',!!a.c,nut(a.s));
let {s,d}=await soan(a.c);const M=JSON.parse(d?.meta_json||'{}');
kiem('bài có SALE, giảm 20%, giá gốc mà không gõ giá',/SALE[^\n]*GIẢM 20%\n💰 Chỉ còn 720\.000đ \(giá gốc 900\.000đ, tiết kiệm 180\.000đ\)/.test(d?.caption||''),[d?.caption,chu(s)]);kiem('ghi chú không bị ghi cứng giá web',!/720|sale/i.test(d?.notes||'x'),d?.notes);
kiem('bìa có khóa dải giảm giá',M.uk==='sale-900-720p20'&&/sale-900-720p20/.test(await bia(d,'1525')),[M.uk,d?.media_json]);
const ai=(await gui('/_ai')).filter(x=>!/image/.test(x.model));kiem('9router hỏng một lần, Hermes viết rồi chính Hermes cắt bài',ai.map(x=>x.ai).join()==='9router,hermes,hermes',ai);kiem('bài lên bản nháp là bài đã cắt ngắn',/Đá sáng rõ khi nghiêng đầu/.test(d?.caption||'')&&!/thăm họ hàng/.test(d?.caption||''),d?.caption);

a=await lay(5002);kiem('mặt dây: màn sản phẩm ghi giá mặt dây',/1\.175\.000đ/.test(a.mo),a.mo);const m=await soan(a.c);kiem('mặt dây: lấy giá chiếc mặt (trang 2 của danh sách phân loại), giảm 50%',/1\.175\.000đ/.test(m.d?.caption)&&/2\.349\.000đ/.test(m.d?.caption)&&/50%/.test(m.d?.caption),[m.d?.caption,chu(m.s)]);await bia(m.d,'1538');

// Bản nháp soạn trước khi sửa: ưu đãi không có nhãn, bìa không có dải.
const cu={...d};delete cu.id;delete cu.createdAt;delete cu.updatedAt;const Mc=JSON.parse(cu.meta_json);Object.assign(Mc.ud,{ma:'',ten:'',maWeb:undefined});Mc.uk='';const an=JSON.parse(cu.media_json);an[0].edits={};await them('content_posts',[{...cu,draft_id:'D2612260900i1',meta_json:JSON.stringify(Mc),media_json:JSON.stringify(an),caption:Mc.than}]);
s=await bam('p|D2612260900i1',701);kiem('nháp cũ chưa có dải: chặn đăng, chỉ cách mở',/chưa có dải giảm giá của website/.test(chu(s))&&!s.s3.some(x=>/^FB \//.test(x)),[chu(s),s.s3]);
s=await bam('v|D2612260900i1',702);const c2=(await doc('content_posts')).find(x=>x.draft_id==='D2612260900i1');kiem('mở nháp cũ: chữ và bìa có giảm giá',/GIẢM 20%/.test(c2.caption)&&JSON.parse(c2.meta_json).uk==='sale-900-720p20'&&/sale-900/.test(c2.media_json)&&/Đã lấy giá đang bán trên opalina\.vn/.test(chu(s)),[c2.caption,c2.media_json,chu(s)]);

s=await go('650k');let x=(await doc('content_posts')).find(z=>z.draft_id==='D2612260900i1');kiem('gõ 650k: theo giá anh gõ, bỏ mức giảm của web',/650\.000đ/.test(x.caption)&&!/900\.000đ|GIẢM 20%/.test(x.caption),x.caption);
s=await bam('km|D2612260900i1|web',703);x=(await doc('content_posts')).find(z=>z.draft_id==='D2612260900i1');kiem('nút Theo giá đang bán trên web: có lại mức giảm',/GIẢM 20%/.test(x.caption)&&/720\.000đ/.test(x.caption),[x.caption,chu(s)]);

await gui('/_web',{sp:SP,hong:1});await xoa('content_inbox');await xoa('content_posts');a=await lay(5002);const h=await soan(a.c);kiem('web không trả giá phân loại: vẫn ra bài, không đoán mức giảm',!!h.d&&!/giảm \d+%|GIẢM/.test(h.d.caption),[h.d?.caption,chu(h.s)]);
const hong=((await r(`/rest/executions?filter=${encodeURIComponent(JSON.stringify({workflowId:T.wf}))}&limit=50`)).results||[]).filter(z=>['error','crashed'].includes(z.status));kiem('không lượt chạy nào lỗi',!hong.length,hong.map(z=>z.id));
await gui('/_ai',{kieu:'tot'});await gui('/_web',{});console.log('\nKB16:',dung,'đạt,',sai,'hỏng');process.exit(sai?1:0);
