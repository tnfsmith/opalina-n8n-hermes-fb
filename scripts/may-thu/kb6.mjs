// Ngay sau kb1: sửa phân loại, SKU từ dashboard, soạn lại bằng ghi chú mới, lưu nháp WordPress, đăng Facebook; mọi tin báo phải có thêm bản gửi vào kênh -100999.
import {doc,dash,them,S} from './thu.mjs';import {seed} from './kb1.mjs';
const id='DL1W',w=async()=>{const r=(await doc('content_posts')).find(x=>x.draft_id===id),P=JSON.parse(r.product_json);console.log('  ROW',r.status,P.name,P.sku,'ton',P.stock,P.variations.map(v=>v.ten+'='+(v.sale_price||v.regular_price)+' '+v.sku).join(' | '),'pl',!!JSON.parse(r.meta_json).pl);};
const lam=async o=>{const k=await dash({id,...o});console.log('  LENH',k.lenh.trang_thai,JSON.stringify(k.lenh.ket_qua));await w();return k;};
await lam({act:'wk',chu:JSON.stringify({sku:'OPL-BR-PRL-7',ton:3,v:[{t:'Dài 17 cm',s:'OPL-BR-PRL-7-17',b:3600000,g:5150000},{t:'Dài 19 cm',s:'OPL-BR-PRL-7-19',b:3800000,g:0}]})});
await lam({act:'wk',chu:JSON.stringify({sku:'x',ton:3,v:[]})});
await lam({act:'w',chu:'nhấn vào quà tặng mẹ'});
await lam({act:'wd'});console.log('  WP',JSON.stringify((await S()).wp.products.map(p=>({id:p.id,type:p.type,sku:p.sku,var:(p.variations||[]).length}))));
await lam({act:'w',chu:'sale 20% 3500k'});
await them('fb_pages',[{page_id:'585501644649938',name:'x',access_token:'thu',enabled:true,note:''}]);
await them('content_posts',[{...seed[0],draft_id:'DL9',status:'review',fb_post_id:'',permalink:'',media_json:JSON.stringify([{key:'inbox/2026/12/g3.jpg',kind:'photo',mime:'image/jpeg'}]),image_mode:'original'}]);
let k=await dash({act:'p',id:'DL9'});console.log('  LENH',k.lenh.trang_thai,JSON.stringify(k.lenh.ket_qua));
console.log('KENH',k.tg.map(t=>[t.chat_id,t.text?.slice(0,40)]));
