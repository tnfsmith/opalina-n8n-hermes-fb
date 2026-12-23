// Sinh lịch dịp lễ cho Content Studio từ đúng code của telebot-shop (src/campaigns.js: holidays(), THEMES).
// Telebot là nguồn duy nhất của danh sách dịp. Chạy lại mỗi năm (hoặc khi telebot đổi lịch):
//   node scripts/gen-occasions.mjs /đường/dẫn/telebot-shop > data/occasions.json
// rồi nạp vào Data Table `content_occasions` (xem docs/RUNBOOK.md mục "Cập nhật lịch dịp").
import path from "node:path";
import {pathToFileURL} from "node:url";
const root = process.argv[2] || "../telebot-shop";
const {holidays, THEMES} = await import(pathToFileURL(path.resolve(root, "src/campaigns.js")).href);
const seen = new Map();
const startYear = 2026; // giữ cả dịp đã qua: thẻ sự kiện của bài cũ (Christmas2026, 2-2-2027…) tính từ lịch này
for (let y = startYear; y <= new Date().getUTCFullYear() + 3; y++) {
  const from = Math.floor(Date.UTC(y, 0, 1) / 1000) - 86400 * 40;
  for (const o of holidays(from, 800)) {
    const key = o.theme + "-" + o.date;
    if (seen.has(key)) continue;
    seen.set(key, {
      key, theme: o.theme, label: o.label, kind: o.kind, icon: o.icon, date: o.date,
      starts_ms: o.starts_at * 1000, ends_ms: o.ends_at * 1000,
      title: o.title, pitch: o.pitch, deco: THEMES[o.theme].deco.join(""),
    });
  }
}
const tu = Date.UTC(2026, 11, 1); // thẻ sự kiện có từ tháng 12/2026
const list = [...seen.values()].filter(o => o.ends_ms > tu).sort((a, b) => a.date.localeCompare(b.date) || a.theme.localeCompare(b.theme));
process.stdout.write(JSON.stringify(list, null, 1) + "\n");
