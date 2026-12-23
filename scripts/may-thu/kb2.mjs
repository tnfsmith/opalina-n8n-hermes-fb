import {doc,bam,dash,them,hong,sua,S} from './thu.mjs';
const w=async()=>(await doc('content_posts')).find(x=>x.draft_id==='DL1W'), in_=async t=>{const r=await w();const M=JSON.parse(r.meta_json);console.log('  ROW',t,r.status,r.product_ids,JSON.parse(r.media_json).map(m=>m.key.split('/').pop()).join(),'wpm',JSON.stringify(M.wpm||{}),'len',M.len?.length,'tl',JSON.stringify(M.tl||{}),'loi',r.error);return r;};
const h=k=>{let x=0x811c9dc5;for(const c of k)x=Math.imul(x^c.charCodeAt(0),0x01000193)>>>0;return x.toString(36).padStart(7,'0');};
await bam('wm|DL1W|t:'+h('inbox/2026/12/g2.jpg'));await in_('bo g2');
await bam('wm|DL1W|c');await bam('wm|DL1W|d:'+h('edited/2026/12/t1.jpg'));await in_('chinh = t1');
await bam('wm|DL1W|lai');await in_('lai');
await hong('-video');await bam('wd|DL1W');await in_('nhap, clip hong');await hong(null);
await bam('wd|DL1W');await in_('nhap lai');
