// 📂 Kho mẫu: mỗi trang 4 bản, cùng mẫu với bài đang xem lên trước. arg = "<mục>:<trang>:<từ khóa>".
const b = $('TG: đọc nút').first().json, fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const [muc = 'luu', tr = '0', ...kw] = String(b.arg || 'luu:0').split(':'), tim = fold(kw.join(' ')).trim(), MOI = 4;
const MUC = { luu: ['saved', '💾 Đã lưu'], dang: ['posted', '✅ Đã đăng'], hen: ['scheduled', '🗓 Đang hẹn'], nhap: ['review', '📝 Đang soạn'] }, m = MUC[muc] ? muc : 'luu';
const all = $input.all().map(i => i.json).filter(r => r.draft_id && r.chat_id === b.chat_id && r.status === MUC[m][0] && !(m === 'dang' && laDangLai(r.draft_id))).map(r => ({ r, M: docMeta(r) })).filter(x => !x.M.an);
const ten = x => rdJson(x.r.product_json, [])[0]?.name || String(x.r.notes || '').split('\n').find(l => l && !/^https?:/.test(l))?.slice(0, 80) || 'Mẫu chưa đặt tên';
const hop = tim ? all.filter(x => { const the = theBai(x.r), t = fold([ten(x), x.r.notes, x.M.than, x.M.ud?.ten, x.r.draft_id, the, the.replace(/-/g, '')].join(' ')); return tim.split(/\s+/).every(w => t.includes(w)); }) : all;
const goc = b.draft_id, xep = m === 'hen' ? (a, c) => a.r.schedule_ms - c.r.schedule_ms : (a, c) => (goc ? (c.M.goc === goc) - (a.M.goc === goc) : 0) || c.r.updated_ms - a.r.updated_ms;
hop.sort(xep);
const trang = Math.max(1, Math.ceil(hop.length / MOI)), t = ((Number(tr) || 0) % trang + trang) % trang, cfg = $('Cấu hình').first().json;
const KIEU = { light: 'ảnh nhấn', event: 'ảnh dịp', original: 'ảnh gốc', none: 'video/chữ' };
const the = hop.slice(t * MOI, t * MOI + MOI).map((x, i) => {
  const { r, M } = x, ph = postPhotos(rdJson(r.media_json, []), r.image_mode, r.theme, cfg.maxPhotos, M.uk), gia = giaChu(M.ud);
  const text = [(t * MOI + i + 1) + '. ' + ten(x), (isPair(r.image_mode) ? 'Bìa ' + tenBia(r.image_mode) : KIEU[tach(r.image_mode).bo] || '') + (THEME_KIT[r.theme] && r.theme !== 'light' ? ' · ' + THEME_KIT[r.theme].name : '') + (tenKieu(r.image_mode, r.theme) ? ' · ' + tenKieu(r.image_mode, r.theme) : ''), [tenUuDai(M.ud, r.theme), gia].filter(Boolean).join(' · '),
    { saved: 'Lưu lúc ', posted: 'Đăng lúc ', scheduled: 'Hẹn đăng lúc ', review: 'Sửa lúc ' }[r.status] + gioChu(Number(r.status === 'scheduled' ? r.schedule_ms : r.updated_ms)) + ' · ' + r.draft_id + (theBai(r) ? ' · 🗂 ' + theBai(r) : ''), '“' + String(M.than || '').replace(/\s+/g, ' ').slice(0, 140) + '…”', r.permalink].filter(Boolean).join('\n');
  return { json: { loai: ph.keys[0] ? 'anh' : 'chu', chat_id: b.chat_id, draft_id: r.draft_id, key: ph.keys[0] || '', text: text.slice(0, 1000) } };
});
const kwCb = fold(kw.join(' ')).replace(/[^a-z0-9 ]/g, '').slice(0, 24), cb = (k, p) => 'k|' + goc + '|' + k + ':' + p + (kwCb ? ':' + kwCb : ''), nhan = k => (k === m ? '• ' : '') + MUC[k][1];
const dau = '📂 KHO MẪU · ' + MUC[m][1] + (tim ? ' · tìm “' + kw.join(' ') + '”' : '') + '\n' + (hop.length ? hop.length + ' bản, trang ' + (t + 1) + '/' + trang + '.' : tim ? 'Không thấy bản nào khớp ở mục này. Thử mục khác bên dưới hoặc gõ ít chữ hơn.' : m === 'luu' ? 'Chưa lưu bản nào. Bấm 💾 dưới bản nháp để giữ lại một thiết kế.' : 'Chưa có bài nào ở mục này.') + '\n♻️ Dùng lại tạo bản nháp mới để đổi bìa, giá, lời văn rồi đăng lúc khác; bản cũ giữ nguyên.\nTìm nhanh: /kho tên mẫu, hoặc thẻ sự kiện như /kho Christmas2026';
return [...the, { json: { loai: 'nav', chat_id: b.chat_id, text: dau, ...Object.fromEntries(Object.keys(MUC).flatMap(k => [['n_' + k, nhan(k)], ['c_' + k, cb(k, 0)]])), c_truoc: cb(m, t ? t - 1 : trang - 1), c_sau: cb(m, (t + 1) % trang) } }];
