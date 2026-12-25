// Bước kế của lượt chuyển (chien-dich.js → buocChuyen): ghi nhận bài vừa viết, chọn bài sau, hoặc đóng lượt và soạn tin báo.
const v = $('Chuyển: việc gì?').first().json, chon = $('Chuyển: chọn lịch').first().json, now = Date.now(), r = $('Chuyển: đọc lịch').all().map(i => i.json).find(r => r.ma === chon.ma), posts = $input.all().map(i => i.json).filter(p => p.draft_id && p.chat_id === chon.chat_id), map = dsDaDang(posts), x = docLich(r), b = buocChuyen(x, posts, map, now, v);
if (!b) return [];
const goc = b.viec && map.get(b.viec.id)?.row, y = b.x, nhap = ['▶️ BẬT LỊCH', 'xv|' + y.ma + '|bat'], mo = ['📋 Xem lịch và các bài', 'xv|' + y.ma + '|v'], ds = ['🗂 Mở từng bản nháp', 'ds|nhap|0'];
return [{ json: { ma: y.ma, chat_id: y.chat, rev: x.rev, dong: dongLich(y, now),
  viec: goc ? { ma: 'CD' + now.toString(36) + b.viec.stt, act: 'cd', id: b.viec.id, arg: [y.theme, y.ma, b.viec.stt].join(':'), chu: '', rev: Number(goc.updated_ms), chat: y.chat } : null,
  // Bấm trên web thì theo dõi trên web: Telegram chỉ nhận tin bài đã đăng, đăng lỗi (anh Thái chốt 22/12/2026).
  tin: b.het && !y.chuyen.web ? { reply: tinChuyen(y, map, b.nhac), nut: y.tt === 'chay' ? [mo, ['⏸ Tạm dừng lịch', 'xv|' + y.ma + '|dung'], ds] : y.chuyen.so ? [mo, ds, nhap] : [['🔄 Thử lại', 'xv||cd:' + y.chuyen.tu + ':' + y.theme], mo, ['📋 Các lịch đăng lại', 'xv||m']] } : null } }];
