// Nhận loại trang sức và danh mục từ ghi chú gõ đảo chữ; đúng dữ liệu của bài D2612251303i70 (25/12/2026). Chạy sau chay.mjs.
import {them,doc,xoa,bam,S} from './thu.mjs';
let sai=0;const kiem=(ten,ok,x='')=>{if(!ok)sai++;console.log((ok?'  ĐẠT ':'  HỎNG ')+ten,ok?'':x);},N=Date.now(),I70='Dây mặt chuyền hoa bạc S925 ngọc trai biển 8li 2tr1 30%\nsale combo 2.100.000đ giảm 30%',HAI='[{"key":"inbox/2026/12/g1.jpg","kind":"photo","mime":"image/jpeg"},{"key":"inbox/2026/12/g2.jpg","kind":"photo","mime":"image/jpeg"}]';
const nen={chat_id:'7',theme:'',image_mode:'light',product_ids:'',product_json:'[]',caption:'x',media_json:HAI,schedule_ms:0,fb_post_id:'',permalink:'',error:'',attempts:0,created_ms:N-6e5,updated_ms:N-6e5},W=async id=>(await doc('content_posts')).find(r=>r.draft_id===id+'W'),J=r=>r&&r.product_json?JSON.parse(r.product_json):null;
await xoa('content_posts');await xoa('content_config');const id='D2612251303i70';
await them('content_posts',[{...nen,draft_id:id,status:'posted',notes:I70,caption:'🔥 SALE\n\nMặt dây chuyền hoa bạc S925 này là hai nhành lá.\n\n#MatDayChuyen',meta_json:JSON.stringify({v:1,goc:id})},{...nen,draft_id:id+'W',status:'web_need',image_mode:'web',product_json:'',caption:'',notes:I70,meta_json:JSON.stringify({v:1,goc:id,fb:id,fbn:I70,thieu:['loại trang sức (nhẫn, bông tai, mặt dây, dây chuyền, lắc tay)']})}]);
await bam('w|'+id);let r=await W(id),P=J(r);
kiem('bấm Soạn bài website: ra bài, không hỏi nữa',r.status==='web_review'&&!JSON.parse(r.meta_json).thieu,r.status+' '+r.meta_json);
kiem('hai danh mục: Dây Chuyền & Mặt Dây, Ngọc Trai',P&&JSON.stringify(P.danh_muc.ids)==='[37,23]'&&P.danh_muc.ten==='Dây Chuyền & Mặt Dây, Ngọc Trai',JSON.stringify(P?.danh_muc));
kiem('bán trọn bộ 2.100.000đ, hai chiều dài dây',P?.variations.length===2&&P.variations.every(v=>v.sale_price==='2100000'&&/^Combo/.test(v.ten)),JSON.stringify(P?.variations));kiem('không có lỗi chặn đăng',P&&!P.loi.length,JSON.stringify(P?.loi));
await bam('wd|'+id+'W');await bam('wp|'+id+'W');const sp=(await S()).wp.products.find(p=>p.slug===P?.slug);
kiem('WordPress nhận đúng hai danh mục',JSON.stringify((sp?.categories||[]).map(c=>c.id))==='[37,23]',JSON.stringify(sp||null).slice(0,300));
await them('content_posts',[{...nen,draft_id:'DLB1',status:'review',notes:'Hoa ngọc trai biển 8li bạc S925 xi bạch kim 1tr8 30%',caption:'Lên tay là thấy xinh.\n\n#Opalina #LacTayNgocTrai',meta_json:'{}'}]);
await bam('w|DLB1');P=J(await W('DLB1'));kiem('ghi chú không nêu loại: lấy theo bài Facebook và nói rõ',P?.loai==='lac-tay'&&JSON.stringify(P.danh_muc.ids)==='[21,23]'&&P.nhac.some(t=>/theo bài Facebook: Lắc Tay/.test(t)),JSON.stringify([P?.loai,P?.danh_muc,P?.nhac]));
console.log('\nKB10 hỏng:',sai);process.exit(sai?1:0);
