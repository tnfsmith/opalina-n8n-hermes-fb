import {doc,bam,them,S} from './thu.mjs';import {seed} from './kb1.mjs';
const p=k=>({key:'inbox/2026/12/'+k+'.jpg',kind:'photo',mime:'image/jpeg'});
await them('fb_pages',[{page_id:'585501644649938',name:'x',access_token:'thu',enabled:true,note:''}]);
await them('content_posts',[{...seed[0],draft_id:'DL3',status:'review',fb_post_id:'',permalink:'',media_json:JSON.stringify([p('g3')]),image_mode:'original'}]);
await bam('p|DL3');console.log((await doc('content_posts')).map(r=>r.draft_id+' '+r.status+' '+r.error).join(' ; '));
