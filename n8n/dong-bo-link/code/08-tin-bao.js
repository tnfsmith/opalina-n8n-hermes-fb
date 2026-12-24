// Một tin cho mỗi sản phẩm. Lỗi chỉ báo lần đầu và lần cuối, không nhắc mỗi 5 phút.
const cfg = $('Cấu hình').first().json, ghi = new Set($input.all().map(i => i.json.draft_id).filter(Boolean)), nhom = new Map(), gio = ms => { const d = new Date(Number(ms) + 7 * 3600e3), p = v => String(v).padStart(2, '0'); return p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' ' + p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1); };
for (const b of $('Ghi gì?').all().map(i => i.json)) {
  if (b.ep && b.viec !== 'xong') continue; // chọn bằng /link mà chưa sửa được thì chỉ trả lời trong chat, không báo kênh
  const loai = b.clip ? 'Bài clip ' : 'Bài ảnh ', cuoi = b.viec === 'bo' || b.lan >= LAN_CUOI, x = b.viec === 'xong' ? '• ' + loai + (b.ngoai ? 'ngoài bot' : b.draft_id) + ': ' + b.fb
    : b.viec === 'hen' && ghi.has(b.draft_id) ? '• ' + loai + b.draft_id + ', hẹn ' + gio(b.luc) + ': sẽ lên Page với link mới'
    : b.viec === 'mat' && ghi.has(b.draft_id) ? '• ' + loai + b.draft_id + ' không còn trên Page (đã xóa hoặc ẩn): chỉ đổi link trong kho mẫu'
    : ['loi', 'bo'].includes(b.viec) && (b.lan === 1 || cuoi) ? '⚠️ ' + loai + b.draft_id + ' chưa đổi được link: ' + b.loi + (cuoi ? '\n   Bot không thử nữa, anh sửa tay: ' : '\n   Bot sẽ tự thử lại. Bài: ') + (b.fb || 'chưa lên Page') : '';
  if (x) { const k = b.chat_id + '|' + b.ten; nhom.has(k) || nhom.set(k, { ...b, dong: [], duoc: false }); const n = nhom.get(k); n.dong.push(x); n.duoc ||= ['xong', 'hen'].includes(b.viec); n.url ||= b.url; }
}
const kenh = (cfg.notifyChatIds || []).map(String);
return [...nhom.values()].flatMap(n => (kenh.length ? kenh : [n.chat_id].filter(Boolean)).map(chat_id => ({ json: { chat_id, reply: ((n.duoc ? '🔗 Đã gắn link sản phẩm vào bài Facebook\n' : '🔗 Đồng bộ link website sang Facebook\n') + n.ten + '\n' + (n.url ? n.url + '\n' : '') + n.dong.join('\n')).slice(0, 3900) } })));
