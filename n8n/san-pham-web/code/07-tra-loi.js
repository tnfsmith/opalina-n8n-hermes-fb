// Bot và content.opalina.vn cùng nhận một dạng: { ok, bo, … } khi lấy ảnh, { reply, ban_phim } cho bot, { ok, sp } cho trang web.
const x = $('Xét').first().json, ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }; if (x.viec === 'tra') return [{ json: x.kq }];
const dong = ran('Tư liệu: ghi') ? $('Tư liệu: ghi').all().map(i => i.json).filter(r => r.id && r.kind === 'photo') : [], n = dong.length;
return [{ json: { luc: Date.now(), ten: x.ten, ...(n ? { ok: true, bo: String(Math.min(...dong.map(r => Number(r.id)))), anh: n, thieu: x.anh.length - n } : { ok: false, loi: 'tai_anh' }) } }];
