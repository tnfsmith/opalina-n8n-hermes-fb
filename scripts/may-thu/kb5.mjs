// Danh mục và clip chạy đầu tiên, sau kb1.mjs: chọn trên Telegram, lưu nháp, đăng, đổi danh mục sản phẩm đang bán từ Telegram và từ web, soạn lại vẫn giữ.
import {doc,bam,dash} from './thu.mjs';
const h=k=>{let x=0x811c9dc5;for(const c of k)x=Math.imul(x^c.charCodeAt(0),0x01000193)>>>0;return x.toString(36).padStart(7,'0');};
const xem=async t=>{const r=(await doc('content_posts')).find(x=>x.draft_id==='DL1W'),M=JSON.parse(r.meta_json),P=JSON.parse(r.product_json||'{}');console.log('  ROW',t,r.status,'dm',JSON.stringify(P.danh_muc?.ids),P.danh_muc?.ten,'meta',JSON.stringify({dm:M.dm,cho:M.dmCho,luc:!!M.dmLuc}),JSON.parse(r.media_json).map(m=>m.key.split('/').pop()).join());return r;};
await bam('wc|DL1W');await bam('wc|DL1W|t:24');await bam('wc|DL1W|t:23');await xem('chon');
await bam('w|DL1W');await xem('soan lai');
await bam('wm|DL1W|c');await bam('wm|DL1W|d:'+h('inbox/2026/12/c1.mp4'));await xem('clip dau');
await bam('wd|DL1W');await bam('wp|DL1W');await xem('da dang');
await bam('wc|DL1W');await bam('wc|DL1W|t:24');await xem('cho');await bam('wc|DL1W|len');await xem('da len');
console.log((await dash({id:'DL1W',act:'wc',arg:'21,23'})).lenh);await xem('dash');console.log((await dash({id:'DL1W',act:'wc',arg:'99'})).lenh);await bam('w|DL1W');
