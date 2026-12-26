// Đọc nút bấm. callback_data: "<act>|<draft_id>|<arg>" (≤ 64 byte).
const cfg = $('Cấu hình').first().json;
if (cfg.dash) {
  // Lệnh từ dashboard: người bấm đã qua Google, mật khẩu và khóa riêng; chat_id lấy từ chính dòng bài. Chỉ nhận lệnh có trong data/lenh-web.json (đi với mã bài)
  // hoặc data/soan-web.json (đi với số bộ tư liệu, chat phải là người được dùng bot).
  const w=cfg.dash, bo=Object.hasOwn(LENH_BO,w.act), L=bo ? LENH_BO[w.act] : Object.hasOwn(LENH,w.act) ? LENH[w.act] : null, arg=String(w.arg||''), chu=String(w.chu||'').trim(), web=/W$/i.test(w.id);
  if (!L || !(bo ? /^\d{1,15}$/ : /^D[A-Za-z0-9]{2,40}$/).test(w.id) || !w.chat || bo && !cfg.allowedUserIds.map(String).includes(String(w.chat)) || !(L.arg ? new RegExp(L.arg).test(arg) : arg==='') || chu.length>(L.chu||0) || (L.bai==='web' ? !web : web && L.bai!=='ca')) return [];
  return [{json:{act:w.act,draft_id:w.id,arg,brief:chu,chat_id:String(w.chat),user_id:'web',query_id:'',answer:''}}];
}
if (cfg.route==='msg') {
  // Gõ thẳng (không bấm trả lời): "Ghi chú: ghép đúng bộ" đã tìm ra bài đang mở và việc cần làm.
  const g=$('Ghi chú: ghép đúng bộ').isExecuted ? $('Ghi chú: ghép đúng bộ').first().json : {}, m=g.act==='revise' ? g : $('TG: đọc tin').first().json;
  if (m.act!=='revise' || !cfg.allowedUserIds.map(String).includes(m.user_id)) return [];
  return [{json:{...m,act:m.nut || (/W$/i.test(m.draft_id)?'w':'r'),arg:m.nut==='r' && !m.lenh || !m.nut ? 'auto' : m.arg || ''}}];
}
if ($('Chọn mẫu: xử lý').isExecuted) {
  // Bấm trong menu "đang chờ": 17-chon-mau.js đã tìm ra dòng chữ và mẫu được chọn. Chọn bộ ảnh thì hiện menu của bộ, chọn bài thì đi đúng đường sửa bài.
  const c = $('Chọn mẫu: xử lý').first().json, duoc = cfg.allowedUserIds.map(String).includes(c.user_id), mat = c.phaiGhi && !$input.all().some(i => i.json.id);
  return [{json:{act:!duoc?'deny':mat?'cm':c.act,draft_id:c.draft_id,arg:c.act==='r'?'auto':c.arg||'',brief:c.brief||'',chat_id:c.chat_id,user_id:c.user_id,query_id:c.query_id,answer:!duoc?'Bạn không có quyền dùng bot này.':mat?'Dòng này vừa được ghép rồi.':c.answer}}];
}
const q = cfg.cq || {};
const uid = String(q.from && q.from.id || '');
const chat = String(q.message && q.message.chat && q.message.chat.id || uid);
const [act, draft_id = '', arg = ''] = String(q.data || '').split('|');
const brief = '';
const ok = cfg.allowedUserIds.map(String).includes(uid);
const LABEL = { c: arg ? 'Đang soạn, ảnh và clip được lưu riêng…' : 'Đang soạn bài…', tl: 'Đang mở tư liệu…', lu: 'Đang lưu riêng ảnh và clip…', tc: arg === 'split' ? 'Đang soạn hai bài…' : 'Đang soạn phần này…', tx: 'Đang bỏ khỏi tư liệu…', p: 'Đang đăng…', f: 'Đang đăng lại…', s: 'Đã nhận, đang lên lịch…', o: 'Dùng ảnh gốc, gắn logo…', l: 'Đang tạo điểm nhấn…', e: 'Đang trang trí theo dịp…', g: 'Đang dựng bìa ghép…', tt: arg ? 'Đang đổi trang trí…' : 'Chọn kiểu trang trí…', r: !arg || arg==='dates'?'Chọn cách viết…':'Đang viết lại…', w: 'Đang soạn bài website…', cn: 'Đang mở bộ ảnh…', ck: 'Dùng phần đã nhận…', wp: 'Đang đăng lên opalina.vn…', wd: 'Đang lưu nháp WordPress…', wx: 'Đang bỏ bài web…', wm: !arg ? 'Đang mở ảnh, clip…' : arg === 'c' ? 'Chọn ảnh chính…' : /^[td]:|^moi|^lai/.test(arg) ? 'Đã nhận…' : 'Ảnh, clip của bài website…', wu: 'Đang cập nhật ảnh, clip lên opalina.vn…', wc: !arg ? 'Đang mở danh mục…' : arg === 'len' ? 'Đang cập nhật danh mục lên opalina.vn…' : /^t:/.test(arg) ? 'Đã nhận…' : 'Bấm vào tên danh mục để chọn.', x: 'Đang kiểm tra bản nháp…', x0: 'Đang kiểm tra tư liệu…',
  st: arg === 'a' ? 'Đang gửi ảnh mẫu…' : /^t/.test(arg) ? 'Đang lưu…' : 'Style theo dịp…', dg: arg ? 'Đang đổi dải giảm giá…' : 'Chọn mẫu dải giảm giá…', km: arg ? 'Đang đổi ưu đãi…' : 'Giá và ưu đãi…', v: 'Đang mở bài…', wv: 'Đang mở bài website…', wt: arg === 'nd' ? 'Gõ điều cần sửa…' : 'Gõ tiêu đề mới…', wn: 'Đang kiểm tra trang đang bán rồi cập nhật…', wh: 'Đang bỏ bản sửa…', wr: /ok$/.test(arg) ? 'Đang lấy lại bản cũ…' : 'Các bản cũ…', z: 'Đang lấy lại bản trước…', kn: 'Đang tạo bản nháp mới từ mẫu này…', cd: 'Đang viết lại cho dịp mới, khoảng 2 phút…', u: 'Đang gỡ lịch…', sd: 'Chọn ngày giờ…', k: 'Đang mở kho…', lk: /^\d/.test(arg) && draft_id ? 'Đang sửa link trên Page…' : draft_id ? 'Đang mở danh sách sản phẩm…' : 'Đang đọc bài trên Page…', kl: 'Đang lưu vào kho…', xv: /^c:|^a:/.test(arg) ? 'Đã ghi…' : /^bat|^chay/.test(arg) ? 'Đang bật lịch…' : 'Lịch đăng lại…', kx: 'Đang bỏ khỏi kho…', ds: 'Đang mở danh sách…', sp: !draft_id ? 'Đang so opalina.vn với Page…' : arg === 'lay' ? 'Đang lấy ảnh về…' : 'Đang mở sản phẩm…', lp: arg === 'ok' ? 'Đang sửa lời trên Page…' : 'Gõ lời mới…', mn: draft_id === 'cd' ? 'Cài đặt đang dùng…' : 'Mọi chức năng…' };
return [{ json: { act: ok ? act : 'deny', draft_id, arg, brief, chat_id: chat, user_id: uid, query_id: q.id, answer: ok ? (LABEL[act] || 'OK') : 'Bạn không có quyền dùng bot này.' } }];
