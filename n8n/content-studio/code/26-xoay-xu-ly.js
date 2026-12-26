// 🔁 Lịch đăng lại trên Telegram (xoay.js). Nút: xv|<mã lịch>|<việc>. Việc: m danh sách · moi lịch mới · v mở thẻ · g, g:0800-1800 giờ đăng · d, d:dip, d:n5 thời gian · e, e:<dịp> đổi dịp ·
// b:<trang> chọn bài · c:<trang>:<mã bài> thêm, bớt một bài · a:<trang> chọn hết, bỏ hết · bat bật · dung tạm dừng · chay chạy tiếp · het dừng hẳn hoặc bỏ gợi ý · t:<mã bài>, t:* thêm bài mới của dịp · k:<mã bài>, k:* không thêm · x, x:<cách> cách xoay · n nhóm bài theo thẻ sự kiện · go câu gõ tay (brief) ·
// chuyển chiến dịch (chien-dich.js): cd chọn chiến dịch cũ, cd:<thẻ>[:<dịp đích>] mở lượt chuyển · cv:nhap | cv:chay bắt đầu viết · cb:<trang>, cc:<trang>:<mã bài> chọn bài, cx xem lại · ct dừng viết hoặc thôi.
// Ra: ghi = dòng bảng cần lưu (null là không đổi), rev = mốc sửa phải còn đúng, go = bài hẹn cần gỡ, tin = tin gửi đi, sua = số tin cần sửa tại chỗ ('' là gửi tin mới), goi = mã lịch cần bắt đầu viết bài ngay sau khi lưu.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, now = Date.now(), chat = b.chat_id, tinCu = String(cfg.cq?.message?.message_id || '');
const posts = $input.all().map(i => i.json).filter(r => r.draft_id && r.chat_id === chat), map = dsDaDang(posts), ds = $('Xoay: đọc lịch').all().map(i => i.json).filter(r => r.ma && r.chat_id === chat).map(docLich).map(x => gomNhap(x, map, now)).sort((a, c) => c.rev - a.rev);
const [viec, ...them] = String(b.arg || 'm').split(':'), DANG = { nhap: '📝 bản nháp', chay: '🟢 đang chạy', dung: '⏸ tạm dừng', xong: '🏁 đã xong', huy: '⏹ đã dừng' }, con = x => ['chay', 'dung'].includes(x.tt);
const ra = (reply, hang, o = {}) => [{ json: { chat_id: chat, ghi: null, rev: 0, moi: false, go: [], goi: '', sua: ['m', 'moi', 'go'].includes(viec) && !them.length ? '' : tinCu, ...o, tin: { reply, ban_phim: banPhim(hang) } } }];
const nut = (chu, x, v) => [[chu, 'xv|' + (x ? x.ma : '') + '|' + v]], tenNgan = (id, n = 30) => catChu(map.get(id)?.ten || id, n), tenLoai = (id, n) => (map.get(id)?.moi ? '🆕 ' : '') + loaiDau(map.get(id)) + tenNgan(id, n), cachXoay = x => CACH_XOAY[kieuXoay(x.xep)], luu = (x, o = {}) => ({ ghi: dongLich(x, now), rev: x.rev, moi: !x.rev, go: x.rev ? baiCanGo(x, posts) : [], ...o });
const gioXep = x => xepGio(x.gio).join(', '), MO = [['📋 Các lịch đăng lại', 'xv||m']];

function danhSach(dau = '') {
  const muc = x => con(x) ? 0 : x.tt === 'nhap' ? 1 : 2, co = ds.filter(x => x.tt === 'nhap' ? nhapHien(x, ds, now) : !daBoNhap(x)).sort((a, c) => muc(a) - muc(c) || c.rev - a.rev).slice(0, 5), cd = dipDich(now).some(d => nguonChuyen(map, d.the, now).length); if (cd) co.splice(4);
  return ra([dau, '🔁 LỊCH ĐĂNG LẠI', co.length ? 'Bot tự đăng xoay vòng các bài đã đăng theo giờ anh chọn. Bấm một lịch để xem hoặc đổi:' : 'Chưa có lịch nào. Bấm ➕ để chọn bài đã đăng, giờ đăng và thời gian.'].filter(Boolean).join('\n'),
    [...co.map(x => nut((DANG[x.tt] || '').split(' ')[0] + ' ' + catChu(x.ten, 24) + ' · ' + gioXep(x) + ' · ' + (DANG[x.tt] || '').split(' ').slice(1).join(' '), x, 'v')), nut('➕ Tạo lịch đăng lại mới', null, 'moi'), ...(cd ? [nut('🔄 Chuyển chiến dịch cũ sang dịp mới', null, 'cd')] : []), nut('🗂 Bài theo sự kiện', null, 'n'), [['📂 Kho mẫu', 'k||dang:0']]]);
}
// Thẻ của một lịch: thông tin, các lượt sắp tới, điều cần biết, nút.
function the(x, dau = '', o = {}) {
  if (sapChuyen(x) && x.tt === 'nhap') return manChuyen(x, dau, o);
  const thu = x.tt === 'chay' ? { x, sap: duKien(x, map, now) } : x.tt === 'xong' || x.tt === 'huy' ? { x, sap: [] } : chayTiep(x, map, now), sap = thu.sap || [], co = sap.filter(s => s.id), y = thu.x || x, cho = con(x) && conLuot(y, now) ? baiCho(x, map, now) : [], log = x.log.filter(l => l.k === 'hen'), xong = log.filter(l => posts.some(p => p.draft_id === l.id && p.status === 'posted'));
  const chu = [dau, '🔁 LỊCH ĐĂNG LẠI · ' + x.ten + ' (' + DANG[x.tt] + ')', x.theme && '🗂 ' + theLich(x), '⏰ Mỗi ngày ' + x.gio.length + ' lần: ' + gioXep(x), '📅 ' + hoa(chuKeo(x)) + (y.den ? ' · hết ' + xvNgay(y.den).d : '') + (co.length ? ' · còn ' + co.length + ' lượt' : ''), '🖼 ' + x.bai.length + ' bài' + (x.bai.length ? ' (' + demLoai(x.bai, map) + ')' : '') + ' · 🔀 ' + cachXoay(x) + (xong.length ? ' · đã đăng ' + xong.length + ' lượt' : ''), tienDo(x),
    sap.length ? '\n' + (x.tt === 'chay' ? 'Sắp tới:' : 'Khi bật, bot sẽ đăng:') + '\n' + sap.slice(0, 6).map(s => '• ' + gioChu(s.t) + ' · ' + (s.id ? tenLoai(s.id, 44) : 'bỏ qua, không có bài phù hợp')).join('\n') + (sap.length > 6 ? '\n… và ' + (sap.length - 6) + ' lượt nữa' : '') : '',
    cho.length ? '\n🆕 ' + cho.length + ' bài mới của dịp này chưa có trong lịch:\n' + cho.slice(0, 5).map(id => '• ' + tenLoai(id, 44)).join('\n') : '', thu.loi ? '\n⚠️ ' + thu.loi : '', ...nhacLich(y, map, sap).map((w, i) => (i ? '' : '\n') + '⚠️ ' + w), x.tt === 'nhap' ? '\n' + (x.bai.some(id => map.get(id)?.moi) ? 'Bài 🆕 là bản nháp, tới lượt thì lên Page lần đầu. Bài đã đăng thì đăng lại y như cũ.' : 'Bài đăng lại giữ nguyên bìa, giá và lời văn.') + ' Bot chỉ đăng sau khi anh bấm ▶️.' + (x.theme ? ' Trước đó, bài mới đăng của dịp này tự vào lịch nháp.' : '') : ''].filter(Boolean).join('\n');
  const them = cho.length ? [nut('➕ Thêm ' + cho.length + ' bài mới vào lịch', x, 't:*'), nut('Không thêm', x, 'k:*')] : [];
  const sua = [nut('⏰ Đổi giờ đăng · ' + gioXep(x), x, 'g'), nut('📅 Đổi thời gian · ' + chuKeo(x), x, 'd'), nut('🖼 Chọn bài · ' + x.bai.length + ' bài', x, 'b:0'), nut('🔀 Cách xoay · ' + cachXoay(x), x, 'x')];
  const viet = [nut('⏳ Đang viết bài cho dịp mới, bấm để xem lại', x, 'v'), nut('⏹ Dừng viết tiếp', x, 'ct')], sang = x.theme && !dipLuc(x.theme, now) && dipDich(now).find(d => nguonChuyen(map, d.the, now).some(n => n.the === theLich(x)));
  const hang = dangChuyen(x) && x.tt === 'nhap' ? [...(co.length ? [nut('▶️ BẬT LỊCH', x, 'bat')] : []), ...viet, ...sua.slice(0, 3), MO] : { nhap: [nut('▶️ BẬT LỊCH', x, 'bat'), ...sua, nut('🎀 Đổi dịp · ' + (x.theme ? tenDipXv(x.theme) : 'không theo dịp'), x, 'e'), nut('🗑 Bỏ lịch nháp này', x, 'het'), MO], chay: [...them, ...(dangChuyen(x) && !them.length ? [nut('⏹ Dừng viết tiếp', x, 'ct')] : []), nut('⏸ Tạm dừng', x, 'dung'), ...sua, nut('⏹ Dừng hẳn lịch này', x, 'het'), MO], dung: [...them, nut('▶️ Chạy tiếp', x, 'chay'), ...sua, nut('⏹ Dừng hẳn lịch này', x, 'het'), MO] }[x.tt] || [...(sang ? [nut('🔄 Chuyển sang ' + sang.ten, null, 'cd:' + theLich(x) + ':' + sang.theme)] : []), nut('▶️ Chạy lại lịch này', x, 'chay'), ...sua, MO];
  return ra(chu.slice(0, 3900), hang.length > 8 ? hang.filter(h => h !== MO) : hang, o); // bàn phím tối đa 8 hàng
}
// Mỗi dịp một lịch nháp: đã có nháp của dịp đó thì mở lại, chưa có thì dùng nháp trống việc, không đụng nháp của dịp khác.
function lichMoi(theme) {
  const dip = theme !== undefined ? theme : dipDangCo(map, now)[0]?.theme || '', moi = xepLai(lichTrong(chat, now, { theme: dip, bai: baiMacDinh(map, dip, now), nguoi: 'Telegram' }), map, now), nhap = ds.filter(x => x.tt === 'nhap' && !x.hong), cu = nhap.find(x => theLich(x) === theLich(moi)) || nhap.find(x => x.theme && theLich(x) !== theCuaDip(dipLuc(x.theme, now)));
  return !cu ? moi : dip && theLich(cu) === theLich(moi) ? { ...cu, cho: now, ...(nhapThua(cu, ds) ? { tao: now } : {}) } : { ...moi, ma: cu.ma, rev: cu.rev, tao: now, gio: cu.gio.length ? cu.gio : moi.gio };
}
// Dòng tiến độ của lượt chuyển trong thẻ lịch.
function tienDo(x) {
  const c = x.chuyen; if (!c) return ''; const hong = Object.values(c.loi).filter(l => l[0] > 1).length;
  return dangChuyen(x) ? '🔄 Đang viết lại bài ' + c.tu + ' cho dịp này: xong ' + c.so + '/' + c.tong + (c.dang ? ', đang viết ' + loaiDau(map.get(c.dang.id)) + tenNgan(c.dang.id, 40) : '') + (c.che === 'chay' ? '. Viết xong lịch tự chạy.' : '. Viết xong để ở bản nháp.') : c.xong && c.tong ? '🔄 Đã chuyển ' + c.so + '/' + c.tong + ' bài từ ' + c.tu + (hong ? ', ' + hong + ' bài chưa viết được' : '') : '';
}
// Màn xác nhận trước khi viết: bài nào, giữ gì, đổi gì, chạy kiểu nào.
function manChuyen(x, dau = '', o = {}) {
  const c = x.chuyen, khac = dipDich(now).filter(d => d.the !== theLich(x) && baiChuyen(map, c.tu, d.the).length).slice(0, 2);
  return ra([dau, '🔄 CHUYỂN CHIẾN DỊCH · ' + c.tu + ' sang ' + theLich(x), c.cho.length + ' bài sẽ được viết lại cho dịp ' + tenDipXv(x.theme) + ':', ...c.cho.slice(0, 8).map(id => '• ' + tenLoai(id, 50)), c.cho.length > 8 ? '… và ' + (c.cho.length - 8) + ' bài nữa' : '',
    '\nGiữ nguyên: giá, ưu đãi, thông tin sản phẩm, ảnh gốc, clip.\nLàm mới: trang trí bìa và lời bài theo dịp mới. Bài cũ trên Page không đổi.', 'Mỗi bài viết khoảng 2 phút, xong hết bot sẽ báo.'].filter(Boolean).join('\n'),
    [...(c.cho.length ? [nut('📝 Viết thành bản nháp để duyệt', x, 'cv:nhap'), nut('▶️ Viết xong thì chạy lịch luôn', x, 'cv:chay')] : []), nut('🖼 Chọn bài · ' + c.cho.length + ' bài', x, 'cb:0'), ...khac.map(d => nut('🎯 Đổi sang dịp ' + d.ten, null, 'cd:' + c.tu + ':' + d.theme)), nut('🗑 Thôi, không chuyển', x, 'ct'), MO], o);
}
function xong(x, dau) { const y = traLuot(x, posts, now); return the(y, dau, luu(y)); }
const themMoi = (x, ids, dau) => doi(x, themVao(x, ids, map), dau);
function doi(x, moi, dau) { const r = doiLich(x, moi, map, now); return r.loi ? the(x, '⚠️ Chưa đổi được: ' + r.loi, { sua: tinCu }) : xong(r.x, dau); }
if (!map.size) return ra('🔁 Chưa có bài nào đã đăng để đăng lại. Đăng bài đầu tiên xong rồi quay lại đây.', [[['📋 Các mẫu đang chờ', 'cn|ds']], [['📂 Kho mẫu', 'k||luu:0']]]);

if (viec === 'go') {
  const g = docXoay(b.brief) || {}, dem = { 1: ['20:00'], 2: cfg.postSlots?.slice(0, 2) || ['11:30', '20:00'], 3: ['08:00', '12:00', '20:00'], 4: ['08:00', '12:00', '16:00', '20:00'] }, gio = g.gio?.length ? g.gio.slice(0, XV.maxGio) : dem[g.lan] || null;
  if (!gio && !g.keo && !g.theme && !g.xep) return danhSach(g.sai ? '⚠️ Giờ đăng chưa đúng. Ví dụ: ngày 2 lần 8h sáng 18h chiều' : '');
  // Vừa mở mục giờ hoặc thời gian của lịch nào thì câu gõ áp vào lịch đó; không thì vào lịch nháp, chưa có nháp thì tạo mới.
  const mo = ds.filter(x => x.cho > now - 30 * 60e3 && ['nhap', 'chay', 'dung'].includes(x.tt)).sort((a, c) => c.cho - a.cho)[0], x = mo && !(g.theme && g.theme !== mo.theme) ? mo : lichMoi(g.theme && dipLuc(g.theme, now) ? g.theme : undefined);
  const lech = g.lan && g.gio?.length && g.lan !== g.gio.length ? '\n⚠️ Câu ghi ' + g.lan + ' lần nhưng có ' + g.gio.length + ' giờ, bot theo giờ đã ghi.' : '', keo = g.keo === 'dip' && !x.theme ? '' : g.keo;
  return doi(x, { ...(gio ? { gio: xepGio(gio) } : {}), ...(keo ? { keo } : {}), ...(g.xep ? { xep: g.xep } : {}), cho: now }, '✍️ Đã hiểu: ' + [gio && 'mỗi ngày ' + gio.length + ' lần, ' + xepGio(gio).join(' và '), keo && chuKeo({ keo, theme: x.theme }), g.xep && cachXoay(g).toLowerCase()].filter(Boolean).join(', ') + '.' + lech);
}
if (viec === 'm') return danhSach();
if (viec === 'cd') {
  const dich = dipDich(now), D = dich.find(d => d.theme === them[1]) || dich.find(d => baiChuyen(map, them[0], d.the).length); if (!dich.length) return danhSach('Hiện chưa có dịp nào đang diễn ra hay sắp tới để chuyển sang.');
  if (them[0] && D) { const r = moChuyen({ chat, tu: them[0], theme: D.theme, che: '', nguoi: 'Telegram' }, map, ds, now); return r.loi ? danhSach('⚠️ ' + r.loi) : manChuyen(r.x, '', luu(r.x, { go: [] })); }
  const co = nguonChuyen(map, dich[0].the, now).slice(0, 6); return ra('🔄 CHUYỂN CHIẾN DỊCH CŨ SANG DỊP MỚI\nBot viết lại bài của dịp cũ thành bài cho dịp ' + dich[0].ten + ': giữ giá, ưu đãi, ảnh, clip; làm mới bìa và lời bài.\n' + (co.length ? '\nChọn chiến dịch cũ:' : '\nChưa có bài nào chuyển được.'), [...co.map(n => nut('🗂 ' + n.the + ' · ' + n.bai.length + ' bài' + (n.da ? ' · đã kết thúc' : ''), null, 'cd:' + n.the)), MO], { sua: tinCu });
}
if (viec === 'n') { // nhóm bài đã đăng theo thẻ; bấm một nhóm là mở kho lọc theo thẻ đó
  const nhom = new Map(); for (const p of [...map.values()].filter(p => !p.an && !p.moi).sort((a, c) => c.dang - a.dang)) nhom.set(p.the, (nhom.get(p.the) || 0) + 1); const co = [...nhom].filter(([k]) => k).slice(0, 6);
  return ra('🗂 BÀI ĐÃ ĐĂNG THEO SỰ KIỆN\n' + (co.length ? 'Mỗi bài tự có một thẻ theo dịp đã trang trí, hoặc theo dịp đang diễn ra lúc đăng.\n' + co.map(([k, n]) => '• ' + k + ' · ' + tenThe(k) + ': ' + n + ' bài').join('\n') + (nhom.get('') ? '\n• Không thuộc sự kiện nào: ' + nhom.get('') + ' bài' : '') + '\n\nBấm một thẻ để xem bài, hoặc gõ /kho ' + co[0][0] : 'Chưa có bài nào thuộc một sự kiện.'), [...co.map(([k, n]) => [['🗂 ' + k + ' · ' + n + ' bài', 'k||dang:0:' + k.toLowerCase()]]), MO], { sua: '' });
}
if (viec === 'moi') { const x = lichMoi(); return the(x, x.theme ? '' : 'Hiện chưa có bài đã đăng nào thuộc một dịp đang bán.', luu(x)); }
const x = ds.find(r => r.ma === b.draft_id); if (!x || x.hong) return danhSach('Không mở được lịch này.');
if (viec === 'v') return the(x);
if (viec === 'cx') return sapChuyen(x) ? manChuyen(x) : the(x);
if (viec === 'cv') {
  if (dangChuyen(x)) return the(x, 'Đang viết rồi.'); if (!sapChuyen(x) || !x.chuyen.cho.length) return the(x, 'Lượt chuyển này đã đóng.');
  const c = x.chuyen, y = { ...x, chuyen: { ...c, che: them[0] === 'chay' ? 'chay' : 'nhap', tong: c.cho.length, luc: now } }; return the(y, '🔄 Bắt đầu viết ' + c.cho.length + ' bài.', { ...luu(y), go: [], goi: x.ma });
}
if (viec === 'ct') {
  if (sapChuyen(x)) { const y = thoiChuyen({ ...x, chuyen: { ...x.chuyen, tong: 0 } }, now); x.chuyen = y.chuyen; return x.bai.length ? the(y, 'Đã thôi chuyển.', { ...luu(y), go: [] }) : [{ json: { ...danhSach('Đã thôi chuyển, chưa viết bài nào.')[0].json, ...luu(y), go: [], sua: tinCu } }]; }
  if (!dangChuyen(x)) return the(x); const y = thoiChuyen(x, now); return the(y, '⏹ Đã dừng. ' + (x.chuyen.so ? x.chuyen.so + ' bài đã viết vẫn còn trong bản nháp.' : 'Bài đang viết dở, nếu có, vẫn sẽ nằm ở bản nháp.'), { ...luu(y), go: [] });
}
if (viec === 'cb' || viec === 'cc') { // chọn bài cũ cần chuyển
  if (!sapChuyen(x)) return the(x); const co = baiChuyen(map, x.chuyen.tu, theLich(x)), MOI = 5, so = Math.max(1, Math.ceil(co.length / MOI)), tr = (Number(them[0]) || 0) % so, id = them[1]; let y = x;
  if (viec === 'cc' && co.includes(id)) { const s = new Set(x.chuyen.cho); s.has(id) ? s.delete(id) : s.add(id); y = { ...x, chuyen: { ...x.chuyen, cho: co.filter(i => s.has(i)) } }; }
  const chon = y.chuyen.cho, trang = co.slice(tr * MOI, (tr + 1) * MOI);
  return ra('🖼 CHỌN BÀI CẦN CHUYỂN · ' + x.chuyen.tu + '\nĐang chọn ' + chon.length + '/' + co.length + ' bài. Bấm vào bài để thêm hoặc bớt.\n\n' + trang.map((i, k) => (tr * MOI + k + 1) + '. ' + (chon.includes(i) ? '✅ ' : '⚪ ') + tenLoai(i, 60) + '\n    ' + [giaChu(map.get(i).M.ud, true).split(' (')[0], 'đăng ' + gioChu(map.get(i).dang)].filter(Boolean).join(' · ')).join('\n'),
    [...trang.map((i, k) => nut((chon.includes(i) ? '✅ ' : '⚪ ') + (tr * MOI + k + 1) + '. ' + tenLoai(i, 32), y, 'cc:' + tr + ':' + i)), ...(so > 1 ? [nut(tr + 1 < so ? '▶️ Xem tiếp (' + (tr + 2) + '/' + so + ')' : '⏮ Về đầu danh sách', y, 'cb:' + (tr + 1) % so)] : []), nut('✔️ Xong', y, 'cx')], y === x ? {} : { ...luu(y), go: [] });
}
if (viec === 'bat' || viec === 'chay') {
  if (x.tt === 'chay') return the(x, 'Lịch này đang chạy rồi.');
  const r = chayTiep(['nhap', 'dung'].includes(x.tt) ? x : { ...x, log: [] }, map, now); if (r.loi) return the(x, '⚠️ Chưa bật được: ' + r.loi + (!con(x) && x.theme && !dipLuc(x.theme, now) && dipDich(now).length ? ' Dịp đã hết thì bấm 🔄 để viết lại bài cho dịp mới.' : ''));
  const y = r.x; return xong(y, '✅ ' + (x.tt === 'nhap' ? 'Đã bật lịch.' : 'Lịch chạy tiếp.') + ' Lượt đầu: ' + gioChu(r.sap.find(s => s.id).t) + '.');
}
if (viec === 't' || viec === 'k') { // trả lời gợi ý thêm bài mới vào lịch đã có
  const cho = baiCho(x, map, now), ids = them[0] === '*' ? cho : cho.filter(id => id === them[0]); if (!con(x) || !ids.length) return the(x, con(x) ? 'Bài này đã xử lý rồi.' : '');
  if (viec === 't') return themMoi(x, ids, '✅ Đã thêm ' + (ids.length > 1 ? ids.length + ' bài' : baiLoai(map.get(ids[0])) + ' “' + tenNgan(ids[0], 44) + '”') + ' vào lịch.');
  return the({ ...x, dx: { ...x.dx, bo: [...x.dx.bo, ...ids] } }, 'Đã giữ lịch như cũ. Muốn thêm sau thì bấm 🖼 Chọn bài.', { ...luu({ ...x, dx: { ...x.dx, bo: [...x.dx.bo, ...ids] } }), go: [] });
}
if (viec === 'het' && x.tt === 'nhap') { const y = { ...x, tt: 'huy' }; return ra('🗑 Đã bỏ lịch nháp “' + x.ten + '”.' + (x.theme ? ' Bot không gợi ý lại dịp này nữa. Khi cần, bấm ➕ để tạo lịch.' : ''), [nut('➕ Tạo lịch đăng lại mới', null, 'moi'), MO], luu(y)); }
if (viec === 'dung' || viec === 'het') { if (!con(x)) return the(x); const y = { ...x, tt: viec === 'dung' ? 'dung' : 'huy' }; return xong(y, viec === 'dung' ? '⏸ Đã tạm dừng. Bot không đăng lại bài nào cho tới khi anh bấm chạy tiếp.' : '⏹ Đã dừng hẳn. Các bài đã lên Facebook vẫn giữ nguyên.'); }
if (viec === 'g') {
  const g = (them[0] || '').split('-').map(s => s.slice(0, 2) + ':' + s.slice(2)); if (them[0] && !kiemLich({ gio: g, bai: ['D100'], keo: 'n:1' })) return doi(x, { gio: g }, '⏰ Đã đổi giờ đăng.');
  const mau = [['08:00', '18:00'], (cfg.postSlots || []).slice(0, 2), ['08:00'], ['20:00'], ['08:00', '12:00', '20:00']].filter((v, i, a) => v.length && a.findIndex(z => z.join() === v.join()) === i), y = { ...x, cho: now };
  return ra('⏰ GIỜ ĐĂNG LẠI · ' + x.ten + '\nĐang đặt: ' + gioXep(x) + '\n\nBấm một mẫu, hoặc gõ thẳng giờ anh muốn, ví dụ:\n• ngày 2 lần 8h sáng 18h chiều\n• ngày 1 lần 20h30', [...mau.map(v => nut((v.join() === gioXep(x).replace(/ /g, '') ? '✅ ' : '') + v.length + ' lần: ' + v.join(' và '), x, 'g:' + v.map(s => s.replace(':', '')).join('-'))), nut('⬅️ Về lịch', x, 'v')], { ...luu(y), go: [] });
}
if (viec === 'd') {
  const k = them[0] === 'dip' ? 'dip' : /^n\d{1,2}$/.test(them[0] || '') ? 'n:' + them[0].slice(1) : ''; if (k && !kiemLich({ gio: ['08:00'], bai: ['D100'], keo: k })) return doi(x, { keo: k }, '📅 Đã đổi thời gian.');
  const o = x.theme && dipLuc(x.theme, now), y = { ...x, cho: now };
  return ra('📅 ĐĂNG LẠI TRONG BAO LÂU · ' + x.ten + '\nĐang đặt: ' + chuKeo(x) + '\n\nBấm một mục, hoặc gõ, ví dụ: trong 10 ngày · đăng lại đến 31/12', [...(o ? [nut((x.keo === 'dip' ? '✅ ' : '') + 'Đến hết dịp ' + tenDipXv(x.theme) + ' (' + xvNgay(o.ends_ms).d + ')', x, 'd:dip')] : []), ...[2, 3, 5, 7, 14].map(n => nut((x.keo === 'n:' + n ? '✅ ' : '') + n + ' ngày', x, 'd:n' + n)), nut('⬅️ Về lịch', x, 'v')], { ...luu(y), go: [] });
}
if (viec === 'x') { // cách xoay vòng
  const k = them[0] === 'ngau' ? 'ngau:' + Math.floor(now / 1000) % 1e6 : laXep(them[0]) && them[0] !== 'tay' ? them[0] : ''; if (k) return doi(x, { xep: k }, '🔀 Đã đổi cách xoay: ' + cachXoay({ xep: k }) + '.');
  const MO_TA = { ac: '1 ảnh, 1 clip, 1 ảnh, 1 clip…', aacc: '2 ảnh, 2 clip, 2 ảnh, 2 clip…', cu: 'chỉ theo ngày đăng, không phân ảnh hay clip', ngau: 'bấm lại lần nữa là trộn lại' }, on = kieuXoay(x.xep);
  return ra('🔀 CÁCH XOAY VÒNG · ' + x.ten + '\nĐang đặt: ' + cachXoay(x) + (on === 'tay' ? ' (xếp trên web)' : '') + '\nTrong lịch có ' + (demLoai(x.bai, map) || '0 bài') + '.\n\n' + Object.entries(MO_TA).map(([k, v]) => '• ' + CACH_XOAY[k] + ': ' + v).join('\n') + '\n\nCách nào thì mỗi vòng mỗi bài cũng đăng đúng một lần, bài lâu chưa đăng lên trước, bài vừa đăng không bị đăng lại sớm.', [...Object.keys(MO_TA).map(k => nut((k === on ? '✅ ' : '') + CACH_XOAY[k], x, 'x:' + k)), nut('⬅️ Về lịch', x, 'v')]);
}
if (viec === 'e') {
  const co = dipDangCo(map, now); if (them.length && (them[0] === '' || co.some(d => d.theme === them[0]))) { const m = lichMoi(them[0]); if (x.tt === 'nhap') return the(m, m.bai.length ? '🎀 Đã chọn bài theo dịp.' : '⚠️ Chưa có bài nào phù hợp.', { ...luu(m), go: [] }); return doi(x, { theme: m.theme, ten: m.ten, keo: m.theme ? 'dip' : x.keo === 'dip' ? 'n:7' : x.keo, bai: m.bai.length ? m.bai : x.bai }, m.bai.length ? '🎀 Đã chọn lại bài theo dịp.' : '⚠️ Chưa có bài nào phù hợp, giữ các bài đang chọn.'); }
  return ra('🎀 CHỌN DỊP · ' + x.ten + '\nBot lấy các bài đã đăng của dịp đó, và dừng khi hết dịp.', [...co.slice(0, 5).map(d => nut((d.theme === x.theme ? '✅ ' : '') + d.ten + ' · ' + d.so + ' bài · hết ' + xvNgay(d.den).d, x, 'e:' + d.theme)), nut((x.theme ? '' : '✅ ') + 'Bài không theo dịp nào', x, 'e:'), nut('⬅️ Về lịch', x, 'v')]);
}
// Chọn bài: đúng dịp lên trước, mỗi trang 4 bài. ✅ đang chọn · ⚪ chưa chọn · 🚫 giờ không đăng lại được.
if (['b', 'c', 'a'].includes(viec)) {
  const xep = [...map.values()].filter(p => !p.an && (!p.moi || p.cd === x.ma)).sort((p, q) => !!q.moi - !!p.moi || x.theme && (q.the === theLich(x)) - (p.the === theLich(x)) || q.dang - p.dang), MOI = 4, so = Math.max(1, Math.ceil(xep.length / MOI)), tr = Math.max(0, Number(them[0]) || 0) % so; let y = x, dau = '';
  if (viec === 'c') { const id = them[1], ly = x.bai.includes(id) ? '' : xetBai(map.get(id), now); if (ly) dau = '🚫 “' + tenNgan(id) + '”: ' + ly + '.'; else if (!x.bai.includes(id) && x.bai.length >= XV.maxBai) dau = '⚠️ Tối đa ' + XV.maxBai + ' bài.'; else y = { ...x, bai: x.bai.includes(id) ? x.bai.filter(i => i !== id) : [...x.bai, id] }; }
  const du = [...new Set([...xep.filter(p => p.moi && !xetBai(p, now)).map(p => p.id), ...baiMacDinh(map, x.theme, now)])], het = du.length > 0 && du.every(id => x.bai.includes(id)); if (viec === 'a') y = { ...x, bai: het ? [] : [...new Set([...x.bai, ...du])].slice(0, XV.maxBai) };
  if (y !== x) { const r = doiLich(x, { bai: y.bai }, map, now); if (r.loi) { y = x; dau = '⚠️ Chưa đổi được: ' + r.loi; } else y = traLuot(r.x, posts, now); }
  const het2 = du.length > 0 && du.every(id => y.bai.includes(id)), trang = xep.slice(tr * MOI, (tr + 1) * MOI);
  return ra([dau, '🖼 CHỌN BÀI ĐĂNG LẠI · ' + y.ten, 'Đang chọn ' + y.bai.length + '/' + xep.length + ' bài. Bấm vào bài để thêm hoặc bớt.', '', ...trang.map((p, i) => (tr * MOI + i + 1) + '. ' + (y.bai.includes(p.id) ? '✅' : xetBai(p, now) ? '🚫' : '⚪') + ' ' + tenLoai(p.id, 60) + '\n    ' + [giaChu(p.M.ud, true).split(' (')[0], p.moi ? 'bản nháp, chưa đăng' : 'đăng ' + gioChu(p.dang), p.lan && 'đã đăng lại ' + p.lan + ' lần', p.the !== theLich(y) && p.the, xetBai(p, now)].filter(Boolean).join(' · '))].filter((s, i) => s || i === 3).join('\n'),
    [...trang.map((p, i) => nut((y.bai.includes(p.id) ? '✅ ' : xetBai(p, now) ? '🚫 ' : '⚪ ') + (tr * MOI + i + 1) + '. ' + tenLoai(p.id, 32), y, 'c:' + tr + ':' + p.id)), ...(so > 1 ? [nut(tr + 1 < so ? '▶️ Xem tiếp (' + (tr + 2) + '/' + so + ')' : '⏮ Về đầu danh sách', y, 'b:' + (tr + 1) % so)] : []), ...(du.length ? [nut(het2 ? '☐ Bỏ chọn hết' : '☑️ Chọn hết bài ' + (x.theme ? tenDipXv(x.theme) : 'dùng được'), y, 'a:' + tr)] : []), nut('✔️ Xong, về lịch', y, 'v')], y === x ? {} : luu(y));
}
return the(x);
