const it=$input.first(), j=$('Ảnh: chuẩn bị').first().json;
if (!it.binary?.data || it.json.error || !it.json.ok) return [{json:{_ok:false,_why:'Không ghép đủ hai ảnh'}}];
const buf=await this.helpers.getBinaryDataBuffer(0,'data');
if (buf.length<5000 || buf[0]!==255 || buf[1]!==216) return [{json:{_ok:false,_why:'Bìa ghép không hợp lệ'}}];
return [{json:{_ok:true,_key:j._editKey},binary:{data:it.binary.data}}];
