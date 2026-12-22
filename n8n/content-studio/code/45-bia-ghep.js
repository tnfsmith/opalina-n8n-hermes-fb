// Dùng PNG đã chuẩn hóa hướng của Edit Image. Chỉ vẽ trên nền, không vẽ lại sản phẩm.
const items=$input.all();
if (items.length!==2 || items.some(i=>!i.binary?.data || i.json.error)) return [{json:{ok:false}}];
const dims=[];
for(let i=0;i<2;i++) {
  const buf=await this.helpers.getBinaryDataBuffer(i,'data');
  if (buf.length<24 || buf.readUInt32BE(0)!==0x89504e47) return [{json:{ok:false}}];
  const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20);
  if (!w || !h || w/h<0.38 || w/h>2.5) return [{json:{ok:false}}];
  dims.push([w,h]);
}
const theme=$('Ảnh: chuẩn bị').first().json.theme || 'light';
const palettes={christmas:['#133e35','#28564b','#edcf94'],tet:['#742435','#a64131','#f7d393'],valentine:['#6f2844','#994955','#ffd6c0'],newyear:['#123047','#305569','#e1c390'],midautumn:['#283558','#66516d','#efd592'],mother:['#745056','#956b6e','#ffe1c4'],women83:['#6e4d64','#a57378','#ffe8c6'],women2010:['#6e4d64','#a57378','#ffe8c6']};
const [base,tint,foil]=palettes[theme] || (theme==='light'?['#e8ddd2','#faf6ef','#957347']:['#353142','#51475d','#f8dda9']);
const wide=dims.every(([w,h])=>w/h>1.18);
const width=wide?1080:1440,height=wide?1350:1080;
const boxes=wide?[[48,48,984,656],[175,740,730,550]]:[[44,48,745,984],[815,143,580,794]];
const pos=dims.map(([w,h],i)=>{
  const [left,top,bw,bh]=boxes[i], scale=Math.min(bw/w,bh/h);
  const dw=Math.round(w*scale),dh=Math.round(h*scale);
  return {x:Math.round(left+(bw-dw)/2),y:Math.round(top+(bh-dh)/2),w:dw,h:dh};
});
const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" fill="${foil}" d="M0 -1 Q.08 -.08 1 0 Q.08 .08 0 1 Q-.08 .08 -1 0 Q-.08 -.08 0 -1Z"/>`;
const accent=theme==='christmas'?`<g transform="translate(${width-144} 74) rotate(-35)" stroke="${foil}" stroke-width="2" fill="none"><path d="M-90 0 L82 0"/>${Array.from({length:9},(_,i)=>`<path d="M${i*15-70} 0 l30 -21 M${i*15-70} 0 l30 21"/>`).join('')}<g fill="#cb6360" stroke="none"><circle r="8"/><circle cx="16" cy="10" r="6"/><circle cx="17" cy="-7" r="7"/></g></g>`:star(width-93,72,24)+star(width-132,86,10);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<defs><linearGradient id="silk" x2=".9" y2="1"><stop stop-color="${base}"/><stop offset=".62" stop-color="${tint}"/><stop offset="1" stop-color="${base}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#silk)"/>
<g fill="none" stroke="${foil}" stroke-width="1.8" opacity=".78"><ellipse cx="${width*.7}" cy="${height*.52}" rx="${width*.48}" ry="${height*.48}" transform="rotate(-16 ${width*.7} ${height*.52})"/><path d="M0 ${height-32} Q${width*.45} ${height-190} ${width} ${height-24}"/></g>
${pos.map(p=>`<rect x="${p.x-8}" y="${p.y-8}" width="${p.w+16}" height="${p.h+16}" fill="#fffcf6" stroke="${foil}" stroke-width="1.5"/>`).join('')}
${accent}${star(width-156,height-60,17)}${star(width-112,height-81,7)}</svg>`;
const data=await this.helpers.prepareBinaryData(Buffer.from(svg),'frame.svg','image/svg+xml');
return [{json:{ok:true,pos,width,height},binary:{data,left:items[0].binary.data,right:items[1].binary.data}}];
