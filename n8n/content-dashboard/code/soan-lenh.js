// Số bộ = dòng ảnh hoặc clip đầu tiên của bộ. Bộ vừa ghi thì lấy từ chính các dòng vừa thêm.
const q = $('Đọc yêu cầu').first().json, x = $('Xét').first().json, luc = Date.now(), them = $('Tư liệu: thêm').isExecuted ? $('Tư liệu: thêm').all().map(i => i.json) : [];
const neo = x.neo || String(Math.min(...them.filter(r => ['photo', 'video'].includes(r.kind)).map(r => Number(r.id))));
if (!/^\d+$/.test(neo)) throw new Error('Chưa ghi được bộ tư liệu.');
return [{ json: { ma_lenh: q.ma, draft_id: 'B' + neo, act: q.act, arg: q.arg, ten: q.ten, email: q.email, trang_thai: 'cho', ket_qua: '', bai_moi: '', created_ms: luc, updated_ms: luc, lenh: { ma: q.ma, act: q.act, id: neo, arg: q.arg, chu: '', rev: 0, chat: q.chat } } }];
