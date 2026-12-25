// Tách mô tả sản phẩm khỏi emoji, lời nhắn xã giao và tên dịp.
function hasBrief(value) {
  const t=String(value || '').trim();
  if (/https?:\/\/(?:www\.)?opalina\.vn\/(?:san-pham|product)\/[^\s/?#]+/i.test(t)) return true;
  const words=t.replace(/https?:\/\/\S+/gi,' ').toLowerCase().normalize('NFC');
  if (/\b(?:s925|[a-z]{2,6}-[a-z0-9-]*\d[a-z0-9-]*)\b/i.test(words)) return true;
  if (/(nhẫn|lắc|vòng|bông tai|hoa tai|khuyên|dây (?:chuyền|truyền|mặt|cổ)|mặt (?:dây|đá|chuyền)|chuỗi|ngọc|xà cừ|moissanite|garnet|topaz|citrine|thạch anh|kim cương|trang sức|cài áo|trâm|charm|kiềng|mã mẫu|đá quý|ruby|sapphire|bạc|ngọc trai|vàng (trắng|hồng|\d+))/.test(words)) return true;
  if (/\b(?:lac tay|vong tay|nhan bac|nhan nu|bong tai|day chuyen|ngoc trai|xa cu|mat day|vong co|lac chan|nhan da)\b/i.test(words)) return true;
  const left=words.replace(/giáng sinh|noel|valentine|tết|năm mới|sinh nhật|mừng|ưu đãi|khuyến mãi|quà tặng|quà cho|ngày lễ|viết|soạn|đăng|gửi|làm|bài|post|nội dung|ảnh|video|clip|giúp|nhé|nha|cho|mình|anh|chị|em|ok|đẹp|hay|lại|phong cách|sang trọng|tinh tế|theo dịp|khách hàng/giu,' ');
  return /(?:\d+(?:[.,]\d+)?\s*(?:li|ly|mm|cm|ct)\b|(?<!\d)(?:9|10|14|18|24)\s*k\b|mạ |xi |đính |mắt xích|đá |hạt |bạch kim|vàng tây|mặt cỏ|cỏ bốn lá|cỏ 4 lá|pearl|bracelet|earring|necklace|pendant|ring\b)/iu.test(left);
}
const isFile = r => ['photo','video'].includes(r.kind);
// Chữ bổ sung cho một bộ đứng sau ảnh, xếp theo lúc ghi: số tin của web và của Telegram không so với nhau được, mà dòng ghi sau phải thắng dòng trước.
const sauBo = r => /^brief:/.test(r.media_group || '') || /^web:/.test(r.media_group || '') && !isFile(r) ? 1 : 0;
const free = r => !r.used_by || r.used_by==='menu';
function briefQuestion(id) {
  return `Bộ #${id} · Anh gửi thêm 1–2 dòng: tên mẫu, chất liệu hoặc điểm nổi bật. Có thể thêm người nhận, dịp và giọng bài.\nVí dụ: Lắc tay bạc S925, xà cừ đen và ngọc biển 8 li. Quà Noel cho nàng thích sơ mi trắng.\nGửi ngay trong chat hoặc trả lời tin này. Không cần gửi lại ảnh.`;
}
function menuFor(rows,anchor) {
  const dem=k=>new Set(rows.filter(r=>r.kind===k).map(r=>r.r2_key||r.id)).size, p=dem('photo'), v=dem('video'); // cùng một file gửi hai lần chỉ tính một
  const needsBrief=!rows.some(r=>r.kind!=='theme' && hasBrief(r.text));
  const mixed=!!(p && v);
  const count=[p && p+' ảnh',v && v+' video'].filter(Boolean).join(' và ');
  return {anchor,needsBrief,mixed,reply:'Đã nhận '+count+'. '+(needsBrief?briefQuestion(anchor):`Bộ #${anchor} · `+(mixed?'Chọn định dạng. Nếu tách, anh duyệt từng bài riêng. Phần chưa dùng được lưu riêng để làm sau.':'Bấm Soạn bài để xem bản nháp.')+(v>1?' Mỗi clip là một bài: em soạn clip 1 trước, các clip sau em lưu riêng và nhắc tiếp.':''))};
}
// Bộ tải từ content.opalina.vn mang media_group "web:…": ảnh, clip, mô tả, dịp nằm chung một nhóm. Khi chưa bấm "Gửi sang Telegram" thì chưa có menu ở chat,
// nên chữ gõ trên Telegram, /bo và /dip không được đụng tới bộ đó.
const laWeb = r => /^web:/.test(r.media_group || '');
function anTrenTele(all) {
  const web = all.filter(laWeb), hien = new Set(web.filter(r => r.used_by === 'menu').map(r => r.media_group)), an = web.filter(r => !hien.has(r.media_group)), chu = new Set(an.map(r => 'brief:' + r.id));
  return r => laWeb(r) ? !hien.has(r.media_group) : chu.has(r.media_group);
}
// id = dòng neo mà menu Telegram đã hiển thị; không lấy nhầm album khác cùng chat.
function selectInbox(all, chat, anchor) {
  const cua = all.filter(r => r.chat_id === chat && r.msg_id), neo = cua.find(r => String(r.id) === anchor), an = anTrenTele(cua);
  // Bộ từ web chỉ đi với chữ của chính nó. Bộ Telegram không thấy bộ web chưa gửi sang chat.
  const rows = neo && laWeb(neo) ? cua.filter(r => r.media_group === neo.media_group || /^brief:/.test(r.media_group || '')) : cua.filter(r => !an(r));
  const media = isFile;
  const key = rows.find(r => String(r.id) === anchor);
  if (anchor && (!key || !free(key))) return [];
  const groups = new Set(rows.filter(r => free(r) && media(r)).map(r => r.media_group || ''));
  const group = key && media(key) ? key.media_group : groups.size === 1 ? [...groups][0] : null;
  if (group == null && groups.size > 1) return [];
  const own = rows.filter(r => media(r) && (free(r) || ['uploading','upload_error','error_menu'].includes(r.used_by) || String(r.used_by).startsWith('busy:')) && (r.media_group || '') === (group || ''));
  if (own.some(r => r.used_by === 'uploading' || ['upload_error','error_menu'].includes(r.used_by) || String(r.used_by).startsWith('busy:'))) return [];
  const anchors = new Set(own.filter(free).map(r=>'brief:'+r.id));
  // Chữ gửi trước chỉ đi với bộ kế tiếp, không nhập chung từ album khác hay từ hôm trước.
  // Bộ tải thiếu tệp nằm lại từ trước không được chen vào làm "bộ kế tiếp", nếu không chữ và dịp gửi trước cho bộ mới sẽ mất.
  const hong = new Set(rows.filter(r => media(r) && r.media_group && ['upload_error','error_menu'].includes(r.used_by)).map(r => r.media_group));
  const first = rows.filter(media).filter(r=>!hong.has(r.media_group) && (free(r)||r.used_by==='uploading'||String(r.used_by).startsWith('busy:'))).sort((a,b)=>a.id-b.id)[0];
  const prior = r => !first ? (!anchor || r===key || r.kind==='theme') :
    own.includes(first) && r.id < first.id && first.created_ms-(r.created_ms || 0) < 30*60e3;
  return rows.filter(r => free(r) && (media(r) ? own.includes(r) :
    r.media_group?.startsWith('brief:') ? anchors.has(r.media_group) : !r.media_group || !first ? prior(r) : r.media_group===group))
    .sort((a,b) => sauBo(a)-sauBo(b) || (sauBo(a) ? a.id-b.id : Number(a.msg_id.split(':').pop()) - Number(b.msg_id.split(':').pop()) || a.id-b.id));
}
