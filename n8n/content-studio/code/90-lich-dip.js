// Mỗi sáng: nhắc dịp lễ sắp tới (lịch từ telebot-shop, build.mjs chèn OCC). Mỗi dịp nhắc 1 lần lúc còn ≤ 3 ngày tới ngày bắt đầu.
const cfg = $('Cấu hình').first().json;
if (!cfg.notifyChatIds.length) return [];
const sd = $getWorkflowStaticData('global'); sd.occ = sd.occ || {};
const now = Date.now();
const soon = OCC.filter(o => o.kind !== 'manual' && !sd.occ[o.key] && o.ends_ms > now && o.starts_ms <= now + 3 * 86400e3);
if (!soon.length) return [];
const dd = ms => { const d = new Date(ms + 7 * 3600e3); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const lines = soon.slice(0, 5).map(o => o.icon + ' ' + o.label + ' (ngày ' + o.date.slice(6, 8) + '/' + o.date.slice(4, 6) + ', chạy ' + dd(o.starts_ms) + '–' + dd(o.ends_ms) + ')\n   ' + o.title + '\n   Soạn theo dịp: nhắn riêng cho @opalinacontent_bot /dip ' + o.theme + ' rồi gửi ảnh sản phẩm.');
for (const o of soon) sd.occ[o.key] = now;
for (const k of Object.keys(sd.occ)) if (now - sd.occ[k] > 400 * 86400e3) delete sd.occ[k];
const text = '📅 Dịp bán hàng sắp tới (lịch Đẩy sales của telebot):\n' + lines.join('\n') + '\nTrong 7 ngày trước dịp, bản nháp có nút 🎨 Ảnh dịp để trang trí ảnh bìa đúng dịp.';
return cfg.notifyChatIds.map(c => ({ json: { chat_id: String(c), reply: text } }));
