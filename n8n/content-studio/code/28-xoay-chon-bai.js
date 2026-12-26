// Chọn bài cho lượt vừa tới, kiểm lại ưu đãi, dịp, giá và tồn kho trên web ngay lúc này. Chưa ghi gì: "Xoay: giành lượt" phải ghi được lượt vào lịch trước,
// rồi "Xoay: thêm bài hẹn" mới tạo dòng. Đứt giữa hai bước thì mất một lượt chứ không bao giờ đăng hai lần.
// Bài đã đăng: tạo một dòng mới (bai). Bản nháp viết cho dịp mới: hẹn giờ cho chính dòng đó (nhap), để lần đầu lên Page vẫn là bài gốc, sửa và gắn link như mọi bài.
const cfg = $('Cấu hình').first().json, r = $('Xoay: tới lượt?').first().json, x = docLich(r), now = Date.now(), luot = r._luot, posts = $('Xoay: đọc bài của lịch').all().map(i => i.json).filter(p => p.draft_id && p.chat_id === x.chat), map = dsDaDang(posts);
const ra = (y, o = {}) => [{ json: { ma: x.ma, rev: x.rev, chat_id: x.chat, dong: dongLich(y, now), bai: null, nhap: null, go: '', reply: '', ...o } }], dau = '🔁 Lịch đăng lại “' + x.ten + '”: ', ten = id => baiLoai(map.get(id)) + ' “' + catChuXv(map.get(id)?.ten || id) + '”';
function catChuXv(s) { return s.length > 50 ? s.slice(0, 49).trim() + '…' : s; }
const daDang = () => x.log.filter(l => l.k === 'hen' && posts.some(p => p.draft_id === l.id && p.status === 'posted')).length;
const sang = r._viec === 'xong' && x.theme ? dipDich(now).find(d => baiChuyen(map, theLich(x), d.the).length) : null;
if (r._viec === 'xong') return ra({ ...x, tt: 'xong' }, { reply: '🏁 ' + dau.slice(3) + 'đã xong, đăng ' + daDang() + ' lượt. ' + (sang ? 'Muốn luôn có bài cho ' + sang.ten + ': /xoay rồi bấm 🔄 Chuyển chiến dịch cũ sang dịp mới, bot viết lại các bài này cho dịp mới.' : 'Muốn chạy tiếp: /xoay') });
if (r._viec === 'ra') { // 2 giờ sau lượt vừa rồi: bài hẹn vẫn còn đó nghĩa là hệ thống đã dừng qua giờ đăng. Gỡ bài, không đăng trễ.
  const l = x.log.at(-1), p = posts.find(p => p.draft_id === l.id), tre = p?.status === 'scheduled' && laCuaLich(p), thao = p?.status === 'review'; // thao: anh đã tự gỡ lịch bản nháp trước giờ đăng
  return ra({ ...x, log: [...x.log.slice(0, -1), { ...l, xet: 1, ...(tre || thao ? { k: 'lo' } : {}) }] }, tre ? { go: l.id, reply: '⏰ ' + dau.slice(3) + 'lỡ lượt ' + gioChu(luot) + ' vì hệ thống dừng qua giờ đăng. Lượt sau vẫn chạy bình thường.' } : {});
}
if (luot < now - XV.lo) return ra({ ...x, luot, log: [...x.log, { t: luot, k: 'lo' }] }, { reply: '⏰ ' + dau.slice(3) + 'lỡ lượt ' + gioChu(luot) + ' vì hệ thống dừng qua giờ đăng. Lượt sau vẫn chạy bình thường.' });

const plWeb = phanLoaiWeb($('Xoay: giá phân loại').all()), live = new Map(mangWeb($('Xoay: giá web').all()).filter(p => p && p.id && p.prices).map(p => [Number(p.id), { tho: p, con: p.is_in_stock !== false }]));
const moi = new Map(); // bài lấy giá theo web mà giá đã đổi: dựng lại chữ; bìa có in giá thì không dùng được nữa
function trenWeb(p) {
  if (p.moi && p.tt !== 'review') return 'đang chờ đăng';
  const sp = rdJson(p.row.product_json, []), co = sp.map(s => live.get(Number(s.id))); if (co.some(l => l && !l.con)) return 'đang hết hàng trên web';
  const l = co[0] && giaWeb(co[0].tho, plWeb, p.row.notes); if (!l || !l.price || l.thieu || !p.M.ud?.tuWeb || l.price === Number(sp[0].price) && l.regular === (Number(sp[0].regular) || 0)) return '';
  const spMoi = [{ ...sp[0], ...l, ghi: l.ghi }, ...sp.slice(1)], { nhac, ...ud } = docUuDai(p.row.notes, spMoi[0]);
  if (!p.M.uk && ud.maWeb) Object.assign(ud, { ma: '', ten: '', icon: '', dip: '', maWeb: false }); // bìa cũ không in giá nào nên vẫn dùng được: chỉ sửa giá trong chữ
  const M = { ...p.M, ud, uk: khoaUuDai(ud) };
  if ((M.uk || '') !== (p.M.uk || '')) return 'giá trên web đã đổi, bìa còn in giá cũ';
  const row = { ...p.row, product_json: JSON.stringify(spMoi) }; moi.set(p.id, { M, row: { ...row, caption: dungBai(M, row, cfg) } }); return '';
}
const c = chonLuot(x, map, luot, new Map(), trenWeb), sauLuot = { ...x, luot, bai: c.bai, tiep: c.tiep }, sau = duKien(sauLuot, map, luot, c.id ? [[c.id, luot]] : []).find(s => s.id), truoc = x.log.filter(l => l.t !== luot), cu = new Set(truoc.flatMap(l => (l.bo || []).map(b => b.id + b.ly)));
const bo = c.bo.filter(b => b.ly !== 'vừa đăng xong'), nhac = bo.filter(b => !cu.has(b.id + b.ly)).map(b => 'Bỏ qua ' + ten(b.id) + ': ' + b.ly), het = !sau && !c.id;
if (!c.id) return ra({ ...sauLuot, tt: het ? 'xong' : 'chay', log: [...x.log, { t: luot, k: 'bo', bo }] }, { reply: '⚠️ ' + dau.slice(3) + 'lượt ' + gioChu(luot) + ' không đăng vì không có bài phù hợp.\n' + c.bo.slice(0, 5).map(b => '• ' + ten(b.id) + ': ' + b.ly).join('\n') + (het ? '\nKhông còn lượt nào đăng được nên lịch đã dừng. Chọn bài khác: /xoay' : '\nLượt tới: ' + gioChu(sau.t)) });
const id = maDangLai(x.ma, luot), g = moi.get(c.id) || c.p, lan = truoc.filter(l => l.k === 'hen').length + 1;
const xoay = { ma: x.ma, ten: x.ten, lan, luot, sau: sau?.t || 0, sauTen: sau ? loaiDau(map.get(sau.id)) + catChuXv(map.get(sau.id)?.ten || '') : '', nhac };
if (c.p.moi) return ra({ ...sauLuot, log: [...truoc, { t: luot, b: c.id, id: c.id, k: 'hen', ...(bo.length ? { bo } : {}) }] }, { nhap: { draft_id: c.id, rev: Number(c.p.row.updated_ms), schedule_ms: luot, caption: g.row.caption, product_json: g.row.product_json, meta_json: luuMeta({ ...g.M, xoay }) } });
const bai = { ...g.row, draft_id: id, status: 'scheduled', schedule_ms: luot, fb_post_id: '', permalink: '', error: '', attempts: 0, created_ms: now, updated_ms: now, meta_json: luuMeta({ ...g.M, tu: c.id, cd: undefined, an: false, ls: [], xoay }) };
// Mã đã có dòng thì thôi. Riêng bài vừa bị gỡ vì tạm dừng rồi chạy tiếp ngay trước giờ đăng, chưa lên Facebook, thì hẹn lại.
return ra({ ...sauLuot, log: [...truoc, { t: luot, b: c.id, id, k: 'hen', ...(bo.length ? { bo } : {}) }] }, posts.some(p => p.draft_id === id && (p.status !== 'cancelled' || p.fb_post_id)) ? {} : { bai });
