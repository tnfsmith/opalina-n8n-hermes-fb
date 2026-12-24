// may gia: Telegram, WordPress, R2, AI
import http from 'node:http'; import fs from 'node:fs';
const CAT=[[22,'Bông Tai','bong-tai',12],[37,'Dây Chuyền &amp; Mặt Dây','day-chuyen-mat-day',16],[21,'Lắc Tay','lac-tay',1],[23,'Ngọc Trai','ngoc-trai',4],[24,'Nhẫn','nhan',5],[15,'Uncategorized','uncategorized',0]].map(([id,name,slug,count])=>({id,name,slug,count}));
export const S={tg:[],wp:{media:new Map(),products:new Map(),id:100,hong:null,log:[]},s3:[],fb:new Map()};
const F={'g1':import.meta.dirname+'/mau/g1.jpg','g2':import.meta.dirname+'/mau/g2.jpg','t1':import.meta.dirname+'/mau/t1.jpg','g3':import.meta.dirname+'/mau/g3.jpg','c1':import.meta.dirname+'/mau/c1.mp4'};
http.createServer(async(q,r)=>{ const bs=[];for await(const c of q)bs.push(c);const b=Buffer.concat(bs),u=new URL(q.url,'http://x'),js=(o,s=200)=>{r.writeHead(s,{'content-type':'application/json'});r.end(JSON.stringify(o));};let j={};try{j=JSON.parse(b)}catch{}
 const p=decodeURIComponent(u.pathname);
 if(p==='/_s')return js({tg:S.tg.splice(0),wp:{media:[...S.wp.media.values()],products:[...S.wp.products.values()],log:S.wp.log.splice(0)},s3:S.s3.splice(0)});
 if(p==='/_hong'){S.wp.hong=j.hong;return js({});}
 if(p==='/_sua'){Object.assign(S.wp.products.get(j.id),j.o);return js({});}
 if(p.startsWith('/tg/')){const m=p.split('/').pop();if(/multipart/.test(q.headers['content-type']||'')){const t=b.toString('latin1');const i=b.indexOf(Buffer.from([0xff,0xd8]));if(m==='sendPhoto'&&i>0)fs.writeFileSync(import.meta.dirname+'/bang-'+Date.now()+'.jpg',b.subarray(i,b.lastIndexOf(Buffer.from([0xff,0xd9]))+2));S.tg.push({m,multipart:b.length});}else S.tg.push({m,...j});return js({ok:true,result:{message_id:500+S.tg.length,chat:{id:7}}});}
 if(p.startsWith('/s3')){S.s3.push(q.method+' '+p);const k=p.split('/').pop().replace(/\..*/,'');if(u.searchParams.has('location')){r.writeHead(200,{'content-type':'application/xml'});return r.end('<?xml version="1.0"?><LocationConstraint xmlns="http://s3.amazonaws.com/doc/2006-03-01/">auto</LocationConstraint>');}if(F[k]){const d=fs.readFileSync(F[k]);r.writeHead(200,{'content-type':/^c/.test(k)?'video/mp4':'image/jpeg','content-length':d.length});return r.end(d);}r.writeHead(404);return r.end();}
 if(p.startsWith('/ai'))return js({choices:[{message:{content:JSON.stringify({kieu:'Cỏ Bốn Lá',ngan:'bốn cánh xà cừ đen xen ngọc trai trắng trên sợi bạc mảnh',mo:'Lắc tay điểm những bông cỏ bốn lá xà cừ đen xen ngọc trai trắng dịu dàng.',dang:'Lắc mảnh đính cỏ bốn lá',pt:'Cỏ bốn lá theo quan niệm là hình ảnh của may mắn.',mau:'',ly_do:[],canh_bao:''})}}]});
 const W=S.wp;if(p.startsWith('/wp/')){W.log.push(q.method+' '+p+(q.method==='GET'?u.search.slice(0,90):' '+(q.headers['content-disposition']||'')+(j.status||j.images||j.categories?JSON.stringify({status:j.status,dm:j.categories?.map(x=>x.id),phim:(j.meta_data||[]).find(m=>/video/.test(m.key))?.value&&Object.entries((j.meta_data||[]).find(m=>/video/.test(m.key)).value).map(([k,v])=>k+':'+v.upload_video_id+(v.autoplay==='1'?' tự chạy':'')),images:j.images?.map(x=>x.id),stock:j.stock_quantity,keys:Object.keys(j).length}):'')));
  if(/store\/v1\/products/.test(p))return js([{id:1,name:'Nhẫn Trái Tim Garnet',sku:'OPL-X',slug:'x',permalink:'https://opalina.vn/x/',description:'<h3>a</h3><p>b</p>',short_description:'c',prices:{price:'1'},categories:[],tags:[]}]);
  if(/v2\/product_cat/.test(p))return js(CAT);
  if(/v2\/media/.test(p)){if(q.method==='POST'){if(W.hong&&(q.headers['content-disposition']||'').includes(W.hong))return js({code:'rest_upload',message:'Tệp quá lớn'},413);const id=++W.id;const m={id,source_url:'https://opalina.vn/wp-content/'+(/filename="(.*?)"/.exec(q.headers['content-disposition'])||[])[1],mime_type:q.headers['content-type'],n:b.length};W.media.set(id,m);return js(m,201);}
   const inc=(u.searchParams.get('include')||'').split(',').map(Number);return js(inc.map(i=>W.media.get(i)).filter(Boolean));}
  const m=/wc\/v3\/products(?:\/(\d+))?(\/variations(?:\/batch)?)?$/.exec(p);
  if(m){if(m[2])return js(q.method==='GET'?[]:{create:(j.create||[]).map((x,i)=>({id:900+i,...x}))});
   if(q.method==='GET'){if(m[1]){const x=W.products.get(+m[1]);return x?js(x):js({code:'x',message:'Invalid ID.'},404);}const inc=u.searchParams.get('include'),sku=u.searchParams.get('sku');return js([...W.products.values()].filter(x=>inc?String(x.id)===inc:x.sku===sku));}
   const id=m[1]?+m[1]:++W.id+3000,old=W.products.get(id)||{id,meta_data:[],images:[],permalink:'https://opalina.vn/san-pham/'+(j.slug||'x')+'/'};const meta=[...old.meta_data];for(const x of j.meta_data||[]){const i=meta.findIndex(y=>y.key===x.key);if(i<0)meta.push(x);else meta[i]=x;}const n={...old,...j,meta_data:meta,...(j.categories?{categories:j.categories.map(c=>CAT.find(x=>x.id===c.id)).filter(Boolean).map(({id,name,slug})=>({id,name,slug}))}:{})};W.products.set(id,n);return js(n);}
  return js([]);}
 if(p==='/_fb'){if(j.bai)for(const[k,v]of Object.entries(j.bai))S.fb.set(k,v);return js(Object.fromEntries(S.fb));}
 // Bài trên Page giả: đọc và sửa chữ như Graph API. Bài có cam thì Facebook từ chối sửa.
 const bai=/^\/fb\/v[\d.]+\/(\d+(?:_\d+)?)$/.exec(p)?.[1];if(bai&&bai!=='585501644649938'){const x=S.fb.get(bai),t=/_/.test(bai)?'message':'description';S.s3.push('FB '+q.method+' '+bai+(u.searchParams.get('access_token')==='thu'?'':' THIEU TOKEN'));if(!x)return js({error:{message:'Unsupported get request. Object does not exist',code:100}},400);
  if(q.method==='GET')return js({id:bai,...(u.searchParams.get('fields')||'').includes(t)?{[t]:x.chu}:{}});if(x.cam)return js({error:{message:x.cam,code:200}},403);if(typeof j[t]!=='string')return js({error:{message:'thieu '+t}},400);x.chu=j[t];return js({success:true});}
 if(p.startsWith('/fb/')){S.s3.push('FB '+p);return js({id:'1_'+Date.now(),post_id:'1_2',permalink_url:'https://www.facebook.com/1_2'});}
 js({},404);
}).listen(9100,'127.0.0.1');
