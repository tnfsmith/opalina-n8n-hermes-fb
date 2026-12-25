// Mỗi lượt chạy đi tiếp một lịch. Mỗi 5 phút chỉ nhận lịch đang đứng: chưa gọi bài nào, hoặc bài đang viết đã quá 4 phút.
const v = $('Chuyển: việc gì?').first().json, now = Date.now(), ds = $input.all().map(i => i.json).filter(r => r.ma && r.chat_id !== 'test').map(docLich).filter(x => !x.hong && dangChuyen(x));
const x = v.ma ? ds.find(x => x.ma === v.ma) : ds.filter(x => !x.chuyen.dang || now - x.chuyen.dang.luc > 4 * 60e3).sort((a, b) => a.rev - b.rev)[0];
return x ? [{ json: { ma: x.ma, chat_id: x.chat } }] : [];
