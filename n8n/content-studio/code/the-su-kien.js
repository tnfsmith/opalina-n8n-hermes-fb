// ==== the-su-kien.js: thẻ sự kiện của bài (Christmas2026, Tet2027, 2-2-2027…). Cần OCC và rdJson (uu-dai.js); dùng chung cho bot, bộ hẹn giờ, cổng đọc và cổng quản lý của web ====
// Thẻ tính từ chính bài, không lưu thành cột riêng: bài cũ có thẻ ngay, đổi dịp của bản nháp thì thẻ đổi theo. Chỉ thẻ anh tự chọn mới ghi vào meta_json.nhan ('khong' = không thuộc sự kiện nào).
const NGAY_MS = 86400e3, VN_MS = 7 * 3600e3, DIP_TRUOC = 14 * NGAY_MS;
const CHU_DIP = { christmas: /giáng sinh|noel|christmas|xmas/i, valentine: /valentine|lễ tình nhân/i, midautumn: /trung thu/i, tet: /tết nguyên đán|tết âm|ngày tết|dịp tết|đón tết|sắm tết|đầu xuân|khai xuân/i, newyear: /năm mới|tết dương/i, women83: /(?<![\d/])0?8[/-]0?3(?![\d/])/, women2010: /(?<![\d/])20[/-]10(?![\d/])/, teacher: /(?<![\d/])20[/-]11(?![\d/])/ };
const laDip = theme => OCC.some(o => o.theme === theme && o.kind !== 'manual');
const dipLuc = (theme, t) => OCC.filter(o => o.theme === theme && o.kind !== 'manual' && t <= o.ends_ms && t >= o.starts_ms - DIP_TRUOC).sort((a, b) => a.starts_ms - b.starts_ms)[0] || null;
const tenDipXv = theme => (OCC.find(o => o.theme === theme && o.kind !== 'manual')?.label || '').replace(/\s*\d+\.\d+$|\s+\d{4}$/, '');
// Hashtag sự kiện do bot gắn không phải lời của bài, nên bỏ ra trước khi tìm tên dịp trong lời bài.
const dipCuaBai = row => { if (laDip(row.theme)) return row.theme; const chu = String(row.caption || '').replace(new RegExp(maHash(), 'giu'), ' '); return Object.keys(CHU_DIP).find(k => k !== 'newyear' && laDip(k) && CHU_DIP[k].test(chu)) || ''; };

// Dịp có tên riêng thì dùng tên, dịp gọi bằng ngày thì dùng ngày: 2-2-2027, 8-3-2027, 20-10-2027.
const TEN_THE = { christmas: 'Christmas', newyear: 'NewYear', tet: 'Tet', valentine: 'Valentine', midautumn: 'MidAutumn', blackfriday: 'BlackFriday', mother: 'MothersDay', thantai: 'ThanTai', thattich: 'ThatTich', vulan: 'VuLan' };
const namVN = t => new Date(t + VN_MS).getUTCFullYear(), thangVN = t => new Date(t + VN_MS).getUTCMonth() + 1;
const ngayTrongTen = o => { const m = String(o?.label || '').match(/(\d{1,2})[./](\d{1,2})/); return m ? Number(m[1]) + '-' + Number(m[2]) : ''; };
const theCuaDip = o => !o ? '' : TEN_THE[o.theme] ? TEN_THE[o.theme] + namVN(o.ends_ms) : ngayTrongTen(o) ? ngayTrongTen(o) + '-' + namVN(o.ends_ms) : o.theme + namVN(o.ends_ms);
const dipCuaThe = the => OCC.find(o => o.kind !== 'manual' && theCuaDip(o) === the) || null;
const laThe = the => /^(?:[A-Za-z][A-Za-z0-9]{1,20}20\d\d|\d{1,2}-\d{1,2}-20\d\d)$/.test(String(the || ''));
// Thẻ của một dịp tính theo ngày bài lên. Lịch dịp chỉ giữ vài năm tới, nên dịp đã bị cắt khỏi lịch thì suy từ năm của bài.
function theTheoDip(theme, t) {
  const ds = OCC.filter(o => o.theme === theme && o.kind !== 'manual'), o = ds.find(o => t <= o.ends_ms && t >= o.starts_ms - 45 * NGAY_MS); if (o) return theCuaDip(o);
  const y = namVN(t) + (['newyear', 'tet'].includes(theme) && thangVN(t) >= 10 ? 1 : 0);
  return theme === 'double' ? thangVN(t) + '-' + thangVN(t) + '-' + y : TEN_THE[theme] ? TEN_THE[theme] + y : ds[0] && ngayTrongTen(ds[0]) ? ngayTrongTen(ds[0]) + '-' + y : theme + y;
}
// Thứ tự: thẻ anh chọn, dịp bài đã trang trí hoặc nhắc tới, rồi dịp lớn đang diễn ra lúc bài lên. '' là không thuộc sự kiện nào.
function theBai(row) {
  const chon = rdJson(row.meta_json, {})?.nhan; if (chon === 'khong') return ''; if (laThe(chon)) return String(chon);
  const t = Number(row.status === 'scheduled' ? row.schedule_ms : row.updated_ms || row.created_ms) || 0, dip = dipCuaBai(row); if (dip) return theTheoDip(dip, t);
  return theCuaDip(OCC.filter(o => o.kind === 'major' && t >= o.starts_ms && t <= o.ends_ms).sort((a, b) => a.ends_ms - b.ends_ms)[0]);
}
const tenThe = the => { const o = dipCuaThe(the); return o ? tenDipXv(o.theme) + (o.theme === 'double' ? ' ' + ngayTrongTen(o).replace('-', '.') : '') : the; };

// ---- Hashtag của sự kiện trong bài Facebook: #Christmas2026, #Tet2027, #Sale12_12_2027, #Ngay20_10_2027 ----
// Facebook không nhận dấu gạch ngang và không nhận hashtag toàn số, nên dịp gọi bằng ngày có thêm chữ đứng trước.
const maHash = () => '#(?:(?:' + [...new Set([...Object.values(TEN_THE), ...OCC.map(o => o.theme)])].join('|') + ')20\\d\\d|(?:Sale|Ngay)\\d{1,2}_\\d{1,2}_20\\d\\d)(?![\\p{L}\\d_])', laHash = t => new RegExp('^' + maHash() + '$', 'iu').test(t);
const hashThe = the => { const m = /^(\d{1,2})-(\d{1,2})-(20\d\d)$/.exec(the || ''); return m ? '#' + (m[1] === m[2] ? 'Sale' : 'Ngay') + m.slice(1).join('_') : laThe(the) ? '#' + the : ''; };
// Đặt đúng một hashtag sự kiện vào dòng hashtag cuối bài, ngay sau #Opalina; hashtag sự kiện cũ (năm trước, dịp trước) thì thay. Gọi lại nhiều lần vẫn ra một kết quả.
function capThe(caption, the) {
  const s = String(caption || ''), h = hashThe(the), m = s.match(/(^|\n)([ \t]*#[\p{L}\d_]+(?:[ \t]+#[\p{L}\d_]+)*[ \t]*)\s*$/u); if (!m) return h ? (s.trimEnd() + '\n\n' + h).trim() : s;
  const cu = m[2].trim().split(/\s+/), con = cu.filter(t => !laHash(t)), moi = h ? [...(/^#opalina$/i.test(con[0] || '') ? [con[0], h, ...con.slice(1)] : [h, ...con])] : con;
  return moi.join(' ') === cu.join(' ') ? s : (s.slice(0, m.index) + (moi.length ? m[1] + moi.join(' ') : '')).trimEnd();
}
// Lời bài đúng như sẽ lên Facebook (cần bai.js): luc = giờ đăng, bỏ trống thì theo bài. Bài đã đăng, đã hủy thì giữ nguyên chữ cũ. Bản lưu trong bảng không mang hashtag này cho tới lúc đăng, nên đổi thẻ là đổi ngay.
const baiCoThe = (M, row, cfg, luc = 0) => ['posted', 'posting', 'cancelled'].includes(row.status) ? baiHien(M, row, cfg) : capThe(baiHien(M, row, cfg), theBai(luc ? { ...row, status: 'scheduled', schedule_ms: luc } : row));
// ==== hết the-su-kien.js ====
