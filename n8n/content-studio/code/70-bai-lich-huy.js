// Nút 🕚/🕗 (giờ có sẵn), 📅 (chọn ngày giờ, hoặc trả lời bản nháp “25/12 20:00”) và ❌ (hủy bản nháp).
const cfg = $('Cấu hình').first().json;
const b = $('TG: đọc nút').first().json;
const row = $input.first().json || {}, VN = 7 * 3600e3, now = Date.now(), p2 = v => String(v).padStart(2, '0');
const bao = reply => [{ json: { _skip: true, chat_id: b.chat_id, draft_id: b.draft_id, reply } }];
if (!row.draft_id || row.chat_id !== b.chat_id) return bao('Không tìm thấy bản nháp ' + b.draft_id + '.');
const lech = dashLech(row); if (lech) return bao(lech);
if (row.fb_post_id || !['review','scheduled','failed'].includes(row.status) || (row.status==='failed' && b.act!=='x')) return bao('Bài ' + row.draft_id + ' đã đóng, không đổi được. Muốn đăng lại: /xem ' + row.draft_id + ' rồi bấm ♻️ Dùng lại.');
if (b.act === 'x') return [{ json: { ...row, previous:row.status, revision:row.updated_ms, status: 'cancelled', schedule_ms: 0, updated_ms: now, _skip: false, reply: '🗑 Đã hủy bản nháp ' + row.draft_id + '.', l1: '♻️ Mở lại bản này', c1: 'kn|' + row.draft_id, l2: '📂 Kho mẫu', c2: 'k||luu:0' } }];
if (row.media_json && row.media_json!=='[]' && !hasBrief(row.notes)) return bao('Chưa lên lịch: gửi /sua '+row.draft_id+' kèm 1–2 dòng thông tin sản phẩm.');
if (b.act === 'sd') { // sáu lựa chọn nhanh trong ba ngày tới, hoặc gõ ngày giờ bất kỳ
  const o = []; for (let n = 1; o.length < 6; n++) for (const s of cfg.postSlots.slice(0, 2)) { const d = new Date(now + VN + n * 86400e3), day = p2(d.getUTCDate()) + '/' + p2(d.getUTCMonth() + 1); o.push([s + ' · ' + day, 's|' + row.draft_id + '|' + d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + s.replace(':', '')]); }
  return [{ json: { _skip: true, _chon: true, chat_id: b.chat_id, draft_id: row.draft_id, o, reply: '📅 Hẹn giờ đăng BẢN NHÁP ' + row.draft_id + (row.status === 'scheduled' ? ' (đang hẹn ' + gioChu(Number(row.schedule_ms)) + ')' : '') + '\nBấm một giờ bên dưới, hoặc trả lời tin này, ví dụ: 25/12 20:00 · 20h30 mai · 9h sáng 1/1' } }];
}
let t;
if (b.brief) t = docNgayGio(b.brief, now);
else if (/^20\d{10}$/.test(b.arg)) { const a = b.arg; t = Date.UTC(+a.slice(0, 4), +a.slice(4, 6) - 1, +a.slice(6, 8), +a.slice(8, 10), +a.slice(10, 12)) - VN; }
else { const [h, m] = (cfg.postSlots[Number(b.arg || 1) - 1] || cfg.postSlots[0]).split(':').map(Number), d = new Date(now + VN); t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m) - VN; if (t < now + 5 * 60e3) t += 86400e3; }
if (!t) return bao('Chưa hiểu ngày giờ. Trả lời BẢN NHÁP ' + row.draft_id + ' như: 25/12 20:00');
if (t < now + 60e3) return bao('Giờ ' + gioChu(t) + ' đã qua. Chọn giờ khác cho BẢN NHÁP ' + row.draft_id + '.');
if (t > now + 200 * 86400e3) return bao('Giờ ' + gioChu(t) + ' xa quá 200 ngày. Kiểm lại ngày cho BẢN NHÁP ' + row.draft_id + '.');
return [{ json: { ...row, previous:row.status, revision:row.updated_ms, status: 'scheduled', schedule_ms: t, updated_ms: now, _skip: false, reply: '🗓 Đã hẹn đăng ' + row.draft_id + ' lúc ' + gioChu(t) + ' (giờ VN). Bài đăng đúng bản đang lưu; muốn sửa thì gỡ lịch trước.', l1: '✏️ Gỡ lịch để sửa', c1: 'u|' + row.draft_id, l2: '👁 Xem bài', c2: 'v|' + row.draft_id } }];
