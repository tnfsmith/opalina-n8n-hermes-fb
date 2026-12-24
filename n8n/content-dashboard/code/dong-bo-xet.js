// Đọc câu trả lời của một nguồn và dựng dòng ghi vào content_config. NGUON do build.mjs đặt ở đầu node; lịch dịp (LICH) chỉ chèn cho nguồn 'dip'.
// Nguồn lỗi thì giữ dữ liệu của lần tốt gần nhất, chỉ ghi thêm lý do. Không nguồn nào tự đổi ngày dịp lễ, model đang dùng hay sản phẩm.
const rows = $('Cài đặt: đọc').all().map(i => i.json).filter(r => r.khoa), nay = Date.now(), r = $input.first().json, cu = docDongBo(rows)[NGUON], ma = Number(r.statusCode) || 0;
const docThan = r => { const b = r.body ?? r.data; if (typeof b !== 'string') return b; try { return JSON.parse(b); } catch (e) { return b; } }, than = docThan(r);
// Lý do nguồn tự ghi trong câu trả lời lỗi (hết lượt, model bị khóa…), bỏ email và chuỗi giống khóa.
const lyDo = r => { const t = docThan(r), m = t?.error?.message || t?.message || (typeof t?.error === 'string' ? t.error : ''); return m ? ': ' + String(m).replace(/<[^>]*>/g, ' ').replace(/\S+@\S+/g, '(email)').replace(/\b(?:sk-|Bearer )\S+/g, '***').replace(/\s+/g, ' ').trim().slice(0, 160) : ''; };
const loiCua = (r, ma) => r.error ? (/timeout|ETIMEDOUT|ESOCKETTIMEDOUT|aborted/i.test(JSON.stringify(r.error)) ? 'Không trả lời kịp' : 'Không kết nối được') : ma === 401 || ma === 403 ? 'Từ chối khóa truy cập' : ma >= 400 ? 'Báo lỗi ' + ma + lyDo(r) : '', loiMang = () => loiCua(r, ma);
const khongDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const ngayVN = ms => new Date(ms + 7 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
const mocNgay = s => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)), CACH = 86400e3;

// Lịch lễ Việt Nam công khai của Google, dạng iCalendar. Google ghi dấu tiếng Việt tách rời nên phải gộp lại (NFC) trước khi so chữ.
function docLich(chu) {
  if (typeof chu !== 'string' || !/BEGIN:VCALENDAR/.test(chu)) return null;
  const goc = s => s.normalize('NFC').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  return chu.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).map(v => ({ ngay: /^DTSTART[^:\r\n]*:(\d{8})/m.exec(v)?.[1], ten: goc(/^SUMMARY[^:\r\n]*:(.*)$/m.exec(v)?.[1] || '') })).filter(e => e.ngay && e.ten);
}
const DIP_GOOGLE = { tet: t => /\btet\b|\bgiao thua\b/.test(t) && !/trung thu|duong lich|doan ngo|thieu nhi|han thuc/.test(t), newyear: t => /tet duong lich|nam moi duong lich|new year/.test(t), midautumn: t => /trung thu/.test(t), women83: t => /quoc te phu nu/.test(t), women2010: t => /phu nu viet nam/.test(t), reunify: t => /giai phong|thong nhat/.test(t),
  national: t => /quoc khanh/.test(t), christmas: t => /giang sinh|noel/.test(t), valentine: t => /valentine|tinh nhan/.test(t), mother: t => /ngay cua me/.test(t), teacher: t => /nha giao/.test(t), culture: t => /van hoa viet nam/.test(t), vulan: t => /vu lan/.test(t) };
// Vài tên Google để tiếng Anh, viết sai hoặc không viết hoa.
const tenDep = s => { const t = /war invalids/i.test(s) ? 'Ngày Thương binh Liệt sĩ' : s.replace(/^chủa nhật/i, 'Chủ nhật').replace(/^ngày nghỉ /i, 'Nghỉ bù '); return (t[0].toUpperCase() + t.slice(1)).slice(0, 80); };
// So từng dịp trong 13 tháng tới. Một dịp lệch khi Google có đúng dịp đó trong vòng 20 ngày mà không rơi vào ngày của app.
function soLich(ds) {
  const tu = ngayVN(nay), den = ngayVN(nay + 400 * CACH), sk = ds.filter(e => e.ngay >= tu && e.ngay < den).map(e => ({ ...e, t: khongDau(e.ten) })), khop = [], lech = [], dung = new Set();
  for (const o of LICH.filter(o => o.date >= tu && o.date < den && DIP_GOOGLE[o.theme])) {
    const gan = sk.filter(e => DIP_GOOGLE[o.theme](e.t) && Math.abs(mocNgay(e.ngay) - mocNgay(o.date)) <= 20 * CACH); if (!gan.length) continue; for (const e of gan) dung.add(e);
    if (gan.some(e => e.ngay === o.date)) khop.push(o.key); else lech.push({ key: o.key, ten: o.label, app: o.date, google: gan.map(e => e.ngay).sort()[0] });
  }
  const them = []; for (const e of sk.sort((a, b) => a.ngay.localeCompare(b.ngay))) if (!dung.has(e) && !Object.values(DIP_GOOGLE).some(f => f(e.t)) && !them.some(x => x.ten === tenDep(e.ten))) them.push({ ten: tenDep(e.ten), ngay: e.ngay });
  return { so: sk.length, khop, lech, them: them.slice(0, 20) };
}

let loi = loiMang(), moi = null;
if (NGUON === 'thu') { // cùng điều kiện nhận bài với node "9router trả bài?" của bot
  const model = $('Cần làm gì?').first().json.model, truoc = docThu(rows)[model], tl = than?.choices?.[0], dat = !loi && tl?.finish_reason !== 'length' && /"caption"/.test(String(tl?.message?.content || ''));
  if (!dat && !loi) loi = than?.error ? 'Báo lỗi: ' + String(than.error.message || than.error).slice(0, 160) : 'Trả lời không đúng dạng bot cần';
  return [{ json: { khoa: 'thu:' + model, gia_tri: JSON.stringify({ dat: dat || truoc?.dat === true, lucDat: dat ? nay : truoc?.lucDat || 0, thuLuc: nay, loi: dat ? '' : loi }), ten: '', updated_ms: nay, ok: dat, loi } }];
}
if (!loi) {
  if (NGUON === 'dip') { const ds = docLich(than); if (ds?.length >= 5) moi = soLich(ds); }
  if (NGUON === 'model') { const ds = Array.isArray(than?.data) ? [...new Set(than.data.map(m => String(m?.id || '')))].filter(id => /^[\w][\w.:/-]{1,79}$/.test(id) && !/image|embed|tts|whisper|audio|speech|rerank|moderation|video|transcri|lyria|genie|robotics|banana|imagen|\bveo|deep-research|antigravity|:batch$/i.test(id)) : []; if (ds.length) moi = { ds: ds.sort().slice(0, 1000) }; }
  if (NGUON === 'hermes') { if (Array.isArray(than?.data)) moi = { ds: than.data.map(m => String(m?.id || '').slice(0, 80)).filter(Boolean).slice(0, 10) }; }
  if (NGUON === 'web') { // sản phẩm đang bán và danh mục: dm = mọi danh mục trên web, sp = danh mục của từng sản phẩm, la = danh mục bot chưa tự xếp, mat = danh mục bot hay dùng mà web không còn
    const rd = $('opalina.vn: danh mục').first().json, dm = docDmWeb(docThan(rd)); loi = loiCua(rd, Number(rd.statusCode) || 0);
    if (!loi && Array.isArray(than) && dm.length) moi = { so: Number(r.headers?.['x-wp-total']) || than.length, dm, sp: Object.fromEntries(than.filter(p => p?.id).map(p => [p.id, dmCuaSp(p).map(d => d.id)])), la: dm.filter(d => !DM_BOT[d.id]).map(d => d.ten), mat: Object.entries(DM_BOT).filter(([id]) => !dm.some(d => d.id === Number(id))).map(([, ten]) => ten) };
  }
  if (!moi && !loi) loi = 'Trả về dữ liệu không đọc được';
}
return [{ json: { khoa: 'sync.' + NGUON, gia_tri: JSON.stringify({ luc: moi ? nay : cu.luc, thuLuc: nay, loi, du: moi || cu.du }), ten: '', updated_ms: nay, ok: !loi, loi } }];
