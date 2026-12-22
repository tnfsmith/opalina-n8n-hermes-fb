// ==== gio.js: đọc ngày giờ đăng gõ tay (giờ Việt Nam). "25/12 20:00", "20h30 mai", "tối nay 8h", "9h sáng 1/1" ====
function docNgayGio(text, now) {
  const VN = 7 * 3600e3, t = String(text || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim(), n = new Date(now + VN);
  const g = t.match(/(?<![\d/.-])(\d{1,2})\s*(?::|h|giờ|g)\s*(\d{2})?(?!\d)/), d = t.match(/(?<![\d:.])(\d{1,2})\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(20\d{2}))?(?![\d%])/);
  if (!g) return null;
  let h = Number(g[1]); const m = Number(g[2] || 0); if (h < 12 && /chiều|tối|đêm|\bpm\b/.test(t)) h += 12; if (h === 24) h = 0; if (h > 23 || m > 59) return null;
  // Chỉ nhận khi cả tin là ngày giờ, không bắt nhầm câu mô tả có con số
  const left = t.replace(g[0], ' ').replace(d ? d[0] : '\u0000', ' ').replace(/đăng|lên lịch|đặt lịch|hẹn|lịch|bài|lúc|vào|ngày|giờ|sáng|trưa|chiều|tối|đêm|mai|mốt|kia|hôm|nay|này|cho|em|anh|mình|nhé|nha|giúp|lại|sang|đổi|am|pm|[,.;:!-]/g, ' ').replace(/\s+/g, '');
  if (left.length > 2) return null;
  let Y = n.getUTCFullYear(), M = n.getUTCMonth(), D = n.getUTCDate();
  if (d) { D = Number(d[1]); M = Number(d[2]) - 1; if (d[3]) Y = Number(d[3]); if (M > 11 || D < 1 || D > new Date(Date.UTC(Y, M + 1, 0)).getUTCDate()) return null; if (!d[3] && Date.UTC(Y, M, D, h, m) - VN < now - 86400e3) Y++; }
  else D += /mốt|ngày kia/.test(t) ? 2 : /mai/.test(t) ? 1 : 0;
  let at = Date.UTC(Y, M, D, h, m) - VN; if (!d && !/mai|mốt|kia|nay/.test(t) && at < now + 5 * 60e3) at += 86400e3;
  return at;
}
const gioChu = ms => { const x = new Date(ms + 7 * 3600e3), p = v => String(v).padStart(2, '0'); return p(x.getUTCHours()) + ':' + p(x.getUTCMinutes()) + ' ' + p(x.getUTCDate()) + '/' + p(x.getUTCMonth() + 1) + (x.getUTCFullYear() !== new Date(Date.now() + 7 * 3600e3).getUTCFullYear() ? '/' + x.getUTCFullYear() : ''); };
// ==== hết gio.js ====
