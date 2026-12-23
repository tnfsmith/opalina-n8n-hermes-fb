// ==== the-su-kien.js: thẻ sự kiện của bài (Christmas2026, Tet2027, 2-2-2027…). Cần OCC và rdJson (uu-dai.js); dùng chung cho bot, bộ hẹn giờ, cổng đọc và cổng quản lý của web ====
// Thẻ tính từ chính bài, không lưu thành cột riêng: bài cũ có thẻ ngay, đổi dịp của bản nháp thì thẻ đổi theo. Chỉ thẻ anh tự chọn mới ghi vào meta_json.nhan ('khong' = không thuộc sự kiện nào).
const NGAY_MS = 86400e3, VN_MS = 7 * 3600e3, DIP_TRUOC = 14 * NGAY_MS;
const CHU_DIP = { christmas: /giáng sinh|noel|christmas|xmas/i, valentine: /valentine|lễ tình nhân/i, midautumn: /trung thu/i, tet: /tết nguyên đán|tết âm|ngày tết|dịp tết|đón tết|sắm tết|đầu xuân|khai xuân/i, newyear: /năm mới|tết dương/i, women83: /(?<![\d/])0?8[/-]0?3(?![\d/])/, women2010: /(?<![\d/])20[/-]10(?![\d/])/, teacher: /(?<![\d/])20[/-]11(?![\d/])/ };
const laDip = theme => OCC.some(o => o.theme === theme && o.kind !== 'manual');
const dipLuc = (theme, t) => OCC.filter(o => o.theme === theme && o.kind !== 'manual' && t <= o.ends_ms && t >= o.starts_ms - DIP_TRUOC).sort((a, b) => a.starts_ms - b.starts_ms)[0] || null;
const tenDipXv = theme => (OCC.find(o => o.theme === theme && o.kind !== 'manual')?.label || '').replace(/\s*\d+\.\d+$|\s+\d{4}$/, '');
const dipCuaBai = row => laDip(row.theme) ? row.theme : Object.keys(CHU_DIP).find(k => k !== 'newyear' && laDip(k) && CHU_DIP[k].test(String(row.caption || ''))) || '';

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
// ==== hết the-su-kien.js ====
