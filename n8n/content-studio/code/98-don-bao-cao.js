// Báo cáo rà kho (/don hoặc 9h sáng thứ Hai). CHỈ BÁO CÁO: không có node xóa nào nối sau đây. don.js, bia.js, bai.js do build.mjs chèn.
const cfg = $('Cấu hình').first().json, now = Date.now(), tay = (() => { try { return $('TG: đọc tin').isExecuted; } catch (e) { return false; } })();
const nhan = tay ? [$('TG: đọc tin').first().json.chat_id] : cfg.notifyChatIds.map(String), list = $input.all().map(i => i.json), hong = list.find(f => f.error);
const o = hong ? { loi: 'Không đọc được danh sách file trên R2 (' + String(hong.error.message || hong.error).slice(0, 150) + ')' }
  : raKho({ posts: $('Dọn: đọc bài').all().map(i => i.json), inbox: $('Dọn: đọc tư liệu').all().map(i => i.json), files: list.filter(f => f.Key), now, giu: cfg.giuNgay });
if (!tay && !o.loi && !o.canBao) return []; // tuần nào không có gì cần xem thì im lặng
return nhan.map(chat_id => ({ json: { chat_id, reply: chuRaKho(o, now).slice(0, 4000) } }));
