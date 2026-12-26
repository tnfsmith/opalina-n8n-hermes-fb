// ==== chien-dich.js: chuyển cả một chiến dịch cũ sang dịp mới (Christmas2026 → NewYear2027). Cần xoay.js, the-su-kien.js, OCC. Dùng chung cho bot và cổng quản lý của web ====
// Bài cũ trên Page giữ nguyên. Mỗi bài cũ sinh một bản nháp mới: cùng món hàng, giá, ưu đãi, ảnh gốc, clip; bìa và lời viết lại theo dịp mới (lệnh cd, chuyen-dip.js).
// Bài mới nằm trong lịch của dịp mới. Tới lượt thì bản nháp lên Page lần đầu, các vòng sau đăng lại như mọi bài khác.
// Tiến độ ở de_xuat.chuyen của lịch đích: tu = thẻ chiến dịch cũ, cho = mã bài cũ chưa viết, dang = bài đang viết {id, luc, lenh}, loi = {mã bài cũ: [số lần, lý do]}, bia = bản nháp có bìa chưa trang trí được,
// che = 'nhap' (viết xong để anh duyệt) | 'chay' (viết xong thì bật lịch luôn) | '' (chưa bắt đầu, hoặc đã xong khi có xong), tong = số bài đã chọn, luc = lúc bắt đầu, xong = lúc xong, so = số bài viết được.
const CD = { tuBai: 10, treo: 20 * 60e3, goiY: 14 * 86400e3, tuChay: 3 * 86400e3 };
const dangChuyen = x => !!x.chuyen?.che && !x.chuyen.xong && ['nhap', 'chay', 'dung'].includes(x.tt), sapChuyen = x => !!x.chuyen && !x.chuyen.che && !x.chuyen.xong && ['nhap', 'chay', 'dung'].includes(x.tt);
// Dịp có thể chuyển sang: đang diễn ra hoặc sắp tới trong 14 ngày. Dịp lớn đang diễn ra đứng đầu.
const dipDich = now => OCC.filter(o => o.kind !== 'manual' && dipLuc(o.theme, now) === o).map(o => ({ theme: o.theme, the: theCuaDip(o), ten: tenThe(theCuaDip(o)), tu: o.starts_ms, den: o.ends_ms, dang: o.starts_ms <= now, lon: o.kind === 'major' })).sort((a, b) => (b.dang && b.lon) - (a.dang && a.lon) || b.lon - a.lon || a.tu - b.tu);
// Bài của một thẻ còn chuyển được sang dịp đích: mỗi mẫu lấy bản đăng mới nhất; mẫu đã có bài của dịp đích (đã đăng hoặc còn là nháp) thì thôi. Bài lên trước viết trước.
function baiChuyen(map, the, dich) {
  const moi = new Map(), co = new Set([...map.values()].filter(p => !p.an && p.the === dich).map(p => p.mau));
  for (const p of [...map.values()].sort((a, b) => a.dang - b.dang)) if (!p.moi && !p.an && p.the === the && the !== dich && !co.has(p.mau)) { moi.delete(p.mau); moi.set(p.mau, p); }
  return [...moi.values()].sort((a, b) => a.dang - b.dang).slice(-XV.maxBai).map(p => p.id);
}
// Các chiến dịch cũ của một chat: dịp vừa kết thúc đứng đầu, rồi tới dịp đang chạy, rồi dịp cũ hơn.
function nguonChuyen(map, dich, now) {
  const the = [...new Set([...map.values()].filter(p => !p.moi && !p.an && p.the && p.the !== dich).map(p => p.the))];
  return the.map(t => { const o = dipCuaThe(t), bai = baiChuyen(map, t, dich); return { the: t, ten: tenThe(t), het: o ? o.ends_ms : 0, da: !o || o.ends_ms < now, lon: o?.kind === 'major', bai, tat: [...map.values()].filter(p => !p.moi && p.the === t).length }; }).filter(n => n.bai.length).sort((a, b) => b.da - a.da || b.het - a.het);
}
const lichDich = (ds, chat, the) => { const co = ds.filter(x => x.chat === chat && !x.hong && theLich(x) === the); return co.find(x => ['chay', 'dung'].includes(x.tt)) || co.filter(x => x.tt === 'nhap' && !nhapThua(x, ds)).sort((a, b) => b.rev - a.rev)[0] || null; };
// Chiến dịch này đã được đem sang một dịp khác (đã viết, đang viết, mới hỏi hay anh đã thôi): bot không mời chuyển nó thêm lần nữa. Muốn chuyển thêm vẫn chọn tay được.
const daSangDip = (ds, chat, tu, den) => ds.some(x => x.chat === chat && !x.hong && x.chuyen?.tu === tu && theLich(x) !== den);
// Lịch của dịp đã qua thì mời sang dịp nào: dịp đứng đầu còn bài chuyển được.
const dipTiep = (map, ds, x, now) => x.theme && !dipLuc(x.theme, now) && dipDich(now).find(d => baiChuyen(map, theLich(x), d.the).length && !daSangDip(ds, x.chat, theLich(x), d.the)) || null;
// Gợi ý: chiến dịch vừa hết và dịp mới đang chạy (hoặc sắp tới) mà chưa có bài nào được chuyển. Web dùng cùng hàm này (goiY trong quan-ly-xoay.js).
function goiYChuyen(map, ds, chat, now, trong = CD.goiY) {
  for (const d of dipDich(now)) { if (!d.lon || ds.some(x => x.chat === chat && !x.hong && theLich(x) === d.the && (x.chuyen || x.tt === 'huy'))) continue; const n = nguonChuyen(map, d.the, now).find(n => n.da && n.lon && now - n.het < trong && n.bai.length > 1 && !daSangDip(ds, chat, n.the, d.the)); if (n) return { tu: n.the, tenTu: n.ten, theme: d.theme, den: d.the, tenDen: d.ten, dang: d.dang, so: n.bai.length }; }
  return null;
}
// Mở một lượt chuyển trong lịch của dịp đích (chưa có lịch thì tạo lịch nháp). che '' = mới chọn, chưa viết. Trả { x, loi }.
function moChuyen(o, map, ds, now) { // o: chat, tu, theme, ids, che, nguoi, ma, web (mở từ content.opalina.vn: theo dõi trên trang, bot không nhắn tin)
  const dip = dipLuc(o.theme, now); if (!dip) return { loi: 'Dịp này chưa tới hoặc đã qua. Chọn dịp đang diễn ra hoặc sắp tới trong 14 ngày.' };
  const the = theCuaDip(dip), co = baiChuyen(map, o.tu, the), cho = (o.ids || co).filter(id => co.includes(id)), cu = lichDich(ds, o.chat, the); if (!cho.length) return { loi: 'Không còn bài nào của ' + o.tu + ' để chuyển: mẫu nào cũng đã có bài cho ' + the + ', hoặc đã bỏ khỏi kho.' };
  if (cu && dangChuyen(cu)) return { loi: 'Lịch ' + cu.ten + ' đang chuyển dở ' + cu.chuyen.cho.length + ' bài từ ' + cu.chuyen.tu + '. Đợi xong rồi chuyển tiếp.' };
  const mau = ds.filter(x => x.chat === o.chat && ['chay', 'dung', 'xong'].includes(x.tt)).sort((a, b) => b.rev - a.rev)[0], x = cu || xepLai(lichTrong(o.chat, now, { ...(o.ma ? { ma: o.ma } : {}), theme: o.theme, bai: baiMacDinh(map, o.theme, now), ...(mau ? { gio: mau.gio, xep: mau.xep === 'tay' ? 'ac' : mau.xep } : {}) }), map, now);
  return { x: { ...x, nguoi: o.nguoi || x.nguoi, chuyen: { tu: o.tu, cho, dang: null, loi: {}, bia: [], che: o.che || '', tong: cho.length, luc: now, xong: 0, so: 0, web: !!o.web } }, loi: '' };
}
// Dừng giữa chừng: bài đã viết giữ nguyên, bài chưa viết thì thôi.
const thoiChuyen = (x, now) => ({ ...x, chuyen: { ...x.chuyen, cho: [], dang: null, che: '', xong: now } });
const baiDaChuyen = (x, posts) => new Map(posts.filter(r => !laDangLai(r.draft_id) && Number(r.created_ms) >= (x.chuyen?.luc || 0)).map(r => [rdJson(r.meta_json, {}), r]).filter(([M]) => M.cd === x.ma && M.tu).map(([M, r]) => [M.tu, r]));
// Một bước: ghi nhận bài vừa viết xong hoặc hỏng, rồi chọn bài kế. Trả null khi không có gì để làm; viec = bài cần viết; het = vừa xong cả lượt.
// Bài hỏng được viết lại một lần ở cuối. vao: { xong: mã bài cũ vừa gọi viết, ly: lý do nếu hỏng }.
function buocChuyen(x, posts, map, now, vao = {}) {
  if (!dangChuyen(x)) return null; const da = baiDaChuyen(x, posts), c = x.chuyen, loi = { ...c.loi }; let { cho, dang } = c;
  if (dang) {
    if (da.has(dang.id)) dang = null; else if (vao.xong === dang.id || now - dang.luc > CD.treo) { const n = (loi[dang.id]?.[0] || 0) + 1, id = dang.id; loi[id] = [n, String(vao.xong === id && vao.ly || 'viết quá lâu chưa xong').slice(0, 200)]; cho = [...cho.filter(i => i !== id), ...(n < 2 ? [id] : [])]; dang = null; } else return null;
  }
  for (const id of da.keys()) delete loi[id];
  cho = cho.filter(id => { if (da.has(id)) return false; if (map.get(id) && !map.get(id).an) return true; loi[id] = [2, 'bài cũ không còn trong kho mẫu']; return false; });
  // Bìa không trang trí được thì bot dùng ảnh gốc: bài đó để riêng cho anh xem, không tự vào lịch (baiCho cũng bỏ qua) cho tới khi bìa được làm lại.
  const bia = [...da.values()].filter(r => r.status === 'review' && /^original/.test(r.image_mode || '')).map(r => r.draft_id), duoc = [...da.values()].map(r => r.draft_id).filter(id => map.get(id)?.tt === 'review' && !bia.includes(id));
  let y = { ...x, dx: { bo: x.dx.bo, bao: [...new Set([...x.dx.bao, ...duoc])] }, chuyen: { ...c, cho, dang, loi, bia, so: da.size } }, nhac = '';
  if (y.tt === 'nhap') y = gomNhap(y, map, now);
  else if (c.che === 'chay') { const ids = duoc.filter(id => !y.bai.includes(id) && !y.dx.bo.includes(id)); if (ids.length) { const r = doiLich(y, themVao(y, ids, map), map, now); if (!r.loi) y = r.x; else nhac = r.loi; } }
  if (cho.length) { const id = cho[0]; y.chuyen = { ...y.chuyen, dang: { id, luc: now } }; return { x: y, viec: { id, stt: c.tong - cho.length }, het: false, nhac }; }
  y.chuyen = { ...y.chuyen, che: '', xong: now };
  if (c.che === 'chay' && y.tt !== 'chay' && da.size) { const r = chayTiep(y, map, now); if (r.loi) nhac = r.loi; else y = r.x; }
  return { x: y, viec: null, het: true, nhac };
}
// Tin báo khi xong cả lượt.
function tinChuyen(x, map, nhac = '') {
  const c = x.chuyen, ten = id => '“' + String(map.get(id)?.ten || id).slice(0, 44) + '”', hong = Object.entries(c.loi), moi = [...map.values()].filter(p => p.cd === x.ma && !p.an && Number(p.row.created_ms) >= c.luc);
  return ['✅ Đã chuyển ' + c.so + '/' + c.tong + ' bài ' + c.tu + ' sang ' + theLich(x) + '. Bìa và lời viết mới theo dịp ' + tenDipXv(x.theme) + '; giá, ưu đãi, ảnh, clip giữ nguyên. Bài cũ trên Page không đổi.',
    moi.length ? moi.slice(0, 10).map(p => '• ' + loaiDau(p) + String(p.ten).slice(0, 50) + ' · ' + p.id).join('\n') + (moi.length > 10 ? '\n… và ' + (moi.length - 10) + ' bài nữa' : '') : '',
    ...hong.slice(0, 5).map(([id, [, ly]]) => '⚠️ Chưa viết được ' + ten(id) + ': ' + ly), c.bia.length ? '⚠️ ' + c.bia.length + ' bài bìa chưa trang trí được (' + c.bia.slice(0, 3).join(', ') + '), chưa cho vào lịch. Mở bài, bấm lại nút ảnh rồi thêm vào lịch.' : '',
    nhac ? '⚠️ ' + nhac : '', x.tt === 'chay' ? '🟢 Lịch đang chạy, bot sẽ đăng lần lượt các bài này.' : c.so ? 'Chưa bài nào lên Facebook. Xem lại từng bài trong Kho mẫu, mục Bản nháp, rồi bấm ▶️ để bot đăng lần lượt theo lịch.' : ''].filter(Boolean).join('\n').slice(0, 3900);
}
// ==== hết chien-dich.js ====
