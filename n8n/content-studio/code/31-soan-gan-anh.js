// Tối đa hai góc ảnh gốc. Không chuyển khóa R2 hoặc file video cho LLM.
const j=$('Soạn: chuẩn bị').first().json;
const content=[{type:'text',text:j.messages[1].content}];
let total=0;
for (const [i,it] of $input.all().slice(0,2).entries()) {
  if (!it.binary?.data) continue;
  const buf=await this.helpers.getBinaryDataBuffer(i,'data');
  const mime=buf[0]===0xff && buf[1]===0xd8?'image/jpeg':buf[0]===137 && buf[1]===80?'image/png':buf.toString('ascii',8,12)==='WEBP'?'image/webp':'';
  if (!mime || total+buf.length>6*1024*1024) continue;
  content.push({type:'image_url',image_url:{url:'data:'+mime+';base64,'+buf.toString('base64')}});
  total+=buf.length;
}
if (content.length-1<j.vision_keys.length) content[0].text+='\nKhông đọc đủ ảnh. Chỉ dùng dữ kiện đã xác nhận, không phỏng đoán.';
return [{json:{messages:[j.messages[0],{role:'user',content}],seen:content.length-1}}];
