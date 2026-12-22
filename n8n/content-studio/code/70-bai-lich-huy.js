// Nút 🕚/🕗 (lên lịch theo giờ VN) và ❌ (hủy bản nháp).
const cfg = $('Cấu hình').first().json;
const b = $('TG: đọc nút').first().json;
const row = $input.first().json || {};
if (!row.draft_id || row.chat_id !== b.chat_id) return [{ json: { _skip: true, chat_id: b.chat_id, reply: 'Không tìm thấy bản nháp ' + b.draft_id + '.' } }];
if (row.fb_post_id || !['review','scheduled','failed'].includes(row.status) || (row.status==='failed' && b.act!=='x')) return [{ json: { _skip: true, chat_id: b.chat_id, reply: 'Bản nháp ' + row.draft_id + ' đã/đang đăng, không đổi được.' } }];
if (b.act === 'x') return [{ json: { ...row, previous:row.status, revision:row.updated_ms, status: 'cancelled', schedule_ms: 0, updated_ms: Date.now(), _skip: false, reply: '🗑 Đã hủy bản nháp ' + row.draft_id + '.' } }];
if (row.media_json && row.media_json!=='[]' && !hasBrief(row.notes)) return [{json:{_skip:true,chat_id:b.chat_id,reply:'Chưa lên lịch: gửi /sua '+row.draft_id+' kèm 1–2 dòng thông tin sản phẩm.'}}];
const slot = cfg.postSlots[Number(b.arg || 1) - 1] || cfg.postSlots[0];
const [h, m] = slot.split(':').map(Number);
const VN = 7 * 3600e3, now = Date.now(), d = new Date(now + VN);
let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m) - VN;
if (t < now + 5 * 60e3) t += 86400e3;
const show = new Date(t + VN);
const label = slot + ' ' + String(show.getUTCDate()).padStart(2, '0') + '/' + String(show.getUTCMonth() + 1).padStart(2, '0');
return [{ json: { ...row, previous:row.status, revision:row.updated_ms, status: 'scheduled', schedule_ms: t, updated_ms: now, _skip: false, reply: '🗓 Đã lên lịch ' + row.draft_id + ' lúc ' + label + ' (giờ VN). Muốn đổi thì bấm giờ khác hoặc ❌ Hủy.' } }];
