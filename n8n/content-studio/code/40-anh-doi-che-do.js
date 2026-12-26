// Nút 🖼/✨/🎨/🧩/🎀/🏷: đổi chế độ ảnh, kiểu trang trí hoặc mẫu dải ưu đãi của bản nháp. OCC và THEME_KIT do build.mjs chèn vào đầu node.
const cfg = $('Cấu hình').first().json;
const b = $('TG: đọc nút').first().json;
const row = $input.first().json || {};
if (!row.draft_id || row.chat_id!==b.chat_id || row.status!=='review' || row.fb_post_id || row.image_mode==='none')
  return [{json:{_stop:true,chat_id:b.chat_id,reply:!row.draft_id || row.chat_id!==b.chat_id ? 'Không tìm thấy bản nháp này. Gửi /kho để xem các bài đang có.' : row.image_mode==='none' ? 'Bài này không có ảnh để đổi bìa.' : 'Bài '+row.draft_id+' '+(row.status==='scheduled'?'đang hẹn giờ. Gửi /xem '+row.draft_id+' rồi bấm ✏️ Gỡ lịch để sửa.':'đã đóng. Gửi /xem '+row.draft_id+' rồi bấm ♻️ Dùng lại để có bản nháp mới.')}}];
const lech = dashLech(row); if (lech) return [{json:{_stop:true,chat_id:b.chat_id,reply:lech}}];
const now = Date.now(); const warn = [];
if (b.act === 'dg') { // 🏷 mẫu dải ưu đãi (dai-gia.js): chỉ đổi dải, nền và ảnh giữ nguyên
  const M = docMeta(row), chon = daiTay(row.image_mode,row.theme), daiSan = daiGan(row.theme, tach(row.image_mode).ma);
  if (!b.arg) return [{json:{_stop:true,_menu:'dai',chat_id:b.chat_id,draft_id:row.draft_id,o:DAI_GIA.map(d=>[(d.ma===chon?'✅ ':'')+d.ten,'dg|'+row.draft_id+'|'+d.ma]),tu:(chon?'':'✅ ')+'Theo style bìa',
    reply:'🏷 DẢI GIẢM GIÁ TRÊN BÌA · BẢN NHÁP '+row.draft_id+'\nĐang dùng: '+tenDai(row.image_mode,row.theme,M.ud)+(M.uk?'':'\nBài chưa có giá nên bìa chưa in dải. Chọn trước cũng được, gõ giá là dải hiện.')+'\nBấm một mẫu bên dưới, hoặc gõ thẳng, ví dụ: dải trong suốt · dải xanh rêu · dải nhũ vàng. Ảnh và nền bìa giữ nguyên.'}}];
  if (b.arg !== 'auto' && !DAI_GIA.some(d => d.ma === b.arg)) return [{json:{_stop:true,chat_id:b.chat_id,reply:'Mẫu dải này không còn dùng. Bấm 🏷 ở bản nháp '+row.draft_id+' để chọn lại.'}}];
  if (!M.uk) warn.push('Đã nhớ mẫu dải. Bài chưa có giá nên bìa chưa in dải, gõ giá (ví dụ 3tr 30%) là dải hiện.');
  return [{json:{...row,_revision:row.updated_ms,caption:baiHien(M,row,cfg),meta_json:M.doi?luuMeta(M):row.meta_json,image_mode:ganDai(row.image_mode,b.arg==='auto'?daiSan:b.arg),updated_ms:now,_warn:warn}}];
}
const cu = tach(row.image_mode), doiMau = b.act==='tt';
let mode = doiMau ? cu.bo : b.act==='g' ? (['tapchi','lehoi'].includes(b.arg) ? 'pair_'+b.arg : 'pair') : b.act === 'o' ? 'original' : b.act === 'l' ? 'light' : 'event';
let theme = row.theme || '', ma = cu.ma || 'auto';
let photos=[]; try { photos=JSON.parse(row.media_json).filter(m=>m.kind==='photo'); } catch {}
const haiAnh = photos.length>1 && photos[0].key!==photos[1].key, dipGan = () => [...OCC].sort((a,b)=>(a.kind==='major'?0:1)-(b.kind==='major'?0:1)).find(o=>['major','minor'].includes(o.kind) && o.ends_ms>now && o.starts_ms-now<=cfg.occasionLeadDays*86400e3 && THEME_KIT[o.theme])?.theme || 'light';
const lat = /^trang(\d{1,2})$/.exec(b.arg || '');
if (doiMau && (!b.arg || lat)) { // menu 🎀: style của dịp đang dùng, mỗi trang sáu nút; style đang tắt vẫn chọn tay được
  const th = theme || dipGan(), T = trangKieu(th, lat ? Number(lat[1]) : 0), dang = /^(pair|event)/.test(cu.bo) ? cu.ma || kieuCua(th)[0].ma : '';
  return [{json:{_stop:true,_menu:true,chat_id:b.chat_id,draft_id:row.draft_id,them:'➡️ Style khác (trang '+(T.t+1)+'/'+T.n+')',tiep:(T.t+1)%T.n,o:T.ds.map(k=>[(k.ma===dang?'✅ ':'')+k.ten,'tt|'+row.draft_id+'|'+k.ma]),
    reply:'🎀 STYLE BÌA · BẢN NHÁP '+row.draft_id+'\nDịp: '+(THEME_KIT[th]?.name||th)+(dang?' · đang dùng: '+tenKieu(row.image_mode,th):'')+'\nBấm một style bên dưới, hoặc gõ thẳng, ví dụ: trang trí bánh chưng bánh tét. Ảnh sản phẩm giữ nguyên, chỉ phần nền quanh ảnh đổi. Style đã dựng thì bấm lại hiện ngay.\nChọn style nào được tự dùng cho từng dịp: /style'}}];
}
if (doiMau) {
  const k = timMa(b.arg, theme); if (!k) return [{json:{_stop:true,chat_id:b.chat_id,reply:'Kiểu này không còn dùng. Bấm 🎀 ở bản nháp '+row.draft_id+' để chọn lại.'}}];
  if (!theme) theme = dipGan(); ma = k.ma; const rieng = kieuRieng(ma); if (rieng && !kieuCua(theme).some(x=>x.ma===ma)) theme = rieng;
  if (!/^(pair|event)/.test(mode)) mode = haiAnh ? 'pair' : 'event';
}
if (isPair(mode)) {
  if (!haiAnh) return [{json:{_stop:true,chat_id:b.chat_id,reply:'Bìa ghép cần hai ảnh gốc khác nhau.'}}];
  if (!theme) theme=dipGan();
}
if (mode === 'event' && !doiMau && !(theme && theme !== 'light' && THEME_KIT[theme])) {
  const o = OCC.filter(o => o.kind !== 'manual' && o.ends_ms > now && o.starts_ms - cfg.occasionLeadDays * 86400e3 <= now)
    .sort((a, b) => (a.kind === 'major' ? 0 : 1) - (b.kind === 'major' ? 0 : 1) || a.starts_ms - b.starts_ms)[0];
  if (o && THEME_KIT[o.theme]) theme = o.theme;
  else { mode = 'light'; warn.push('Không có dịp lễ nào trong ' + cfg.occasionLeadDays + ' ngày tới. Dùng ảnh nhấn; muốn theo dịp khác thì gửi /dip <mã> rồi soạn lại.'); }
}
// Đổi sang dịp khác: dòng ưu đãi có tên dịp ("SALE GIÁNG SINH") phải đổi theo bìa; thân bài do model viết nên chỉ nhắc viết lại.
const M = docMeta(row), khac = theme !== (row.theme || ''), moi = { ...row, theme }, caption = khac && M.ud?.ma ? dungBai(M, moi, cfg) : baiHien(M, row, cfg);
if (khac && row.theme && row.theme !== 'light' && theme !== 'light') warn.push('Lời bài đang viết cho dịp ' + (THEME_KIT[row.theme]?.name || row.theme) + '. Bấm ♻️ Viết lại nếu muốn lời bài theo ' + (THEME_KIT[theme]?.name || theme) + '.');
return [{ json: { ...moi, _revision:row.updated_ms, caption, meta_json: M.doi ? luuMeta(M) : row.meta_json, image_mode: datKieu(ganDai(mode, daiTay(row.image_mode, row.theme)), theme, row.draft_id, ma), updated_ms: now, _warn: warn } }];
