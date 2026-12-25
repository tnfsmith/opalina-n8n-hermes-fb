// Menu cho một bộ tải từ content.opalina.vn, hoặc bộ vừa lấy từ sản phẩm opalina.vn (nút sp). Bộ gửi từ Telegram đã có menu ở chat nên không gửi thêm lần nữa.
const b = $('TG: đọc nút').first().json, lay = $('SP: tin').isExecuted ? $('SP: tin').first().json : null, id = lay ? lay.bo : b.draft_id, all = $input.all().map(i => i.json), rows = selectInbox(all, b.chat_id, id), neo = rows.find(r => String(r.id) === id);
const dong = reply => [{ json: { dong: true, chat_id: b.chat_id, reply } }];
if (!neo || !isFile(neo)) return dong('Bộ này đang được soạn, đã dùng hoặc đã bỏ.');
if (!laWeb(neo)) return dong('Bộ này đã có menu trên Telegram.');
const menu = menuFor(rows, neo.id), chu = rows.filter(r => !isFile(r) && r.kind !== 'theme' && r.text).map(r => r.text).join('\n');
return [{ json: { chat_id: b.chat_id, state: neo.used_by || '', ...menu, reply: (lay ? lay.dau + '\n' : '🖥 Bộ tải từ web. ') + menu.reply + (chu && !lay ? '\n\n📝 ' + chu.slice(0, 600) : '') } }];
