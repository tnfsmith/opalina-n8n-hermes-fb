// ==== da-viet.js: các bài cùng dịp đã viết gì, để cả đợt chuyển dịp không kể đi kể lại một chuyện. Cần bai.js (docMeta), kieu.js (tach, kieuCua) ====
// Mỗi bài chuyển dịp nhận ba thứ ít dùng nhất trong dịp đó: cảnh + góc viết (data/canh-dip.json, build.mjs chèn thành CANH) và kiểu trang trí bìa. meta_json.canh = mã cảnh đã dùng.
// Hình ảnh hay bị lặp khi viết cả loạt. Đã có ở nhiều bài thì bài sau tránh; chủ shop hoặc cảnh được giao có nhắc thì vẫn dùng.
const HINH_LAP = [
  ['nhà hàng', /nhà hàng|bàn tiệc|phòng tiệc/iu], ['quán cà phê', /quán cà phê|quán cafe|tiệm cà phê|quán quen/iu], ['ly nước, ly cà phê trên tay', /(?:cầm|nâng|bưng|đặt) (?:chiếc )?(?:ly|tách|cốc)(?! ?(?:tử|kỳ))/iu],
  ['nâng ly, cụng ly', /nâng ly|cụng ly|chạm ly|sâm panh|champagne/iu], ['váy đen, áo đen', /(?:váy|đầm|áo) (?:\p{L}+ ){0,2}đen/iu], ['sơ mi trắng', /sơ[- ]?mi (?:\p{L}+ )?trắng/iu], ['váy lụa', /(?:váy|đầm|áo)(?: hai dây)? (?:lụa|satin)/iu],
  ['chụp ảnh, lên hình', /chụp (?:chung|ảnh|hình|lại|cho|một|vài)|lên hình|tấm ảnh|tấm hình|selfie|khung hình/iu], ['soi gương', /soi gương|trước gương|nhìn vào gương/iu], ['chìa tay, đưa tay ra', /(?:chìa|đưa|giơ) (?:cổ )?tay/iu],
  ['đèn vàng', /(?:ánh )?đèn (?:vàng|ấm)/iu], ['đi tiệc', /đi tiệc|(?:buổi|bữa|đèn) tiệc|tiệc (?:đầu năm|năm mới|tối|tùng)/iu], ['pháo hoa, đếm ngược', /pháo hoa|đếm ngược|countdown/iu], ['buổi hẹn đầu năm', /(?:buổi |cuộc |cái )?hẹn (?:\p{L}+ ){0,2}đầu năm|đầu năm gặp|gặp (?:mặt|nhau) đầu năm/iu],
  ['mười hai tháng', /(?:mười hai|12) tháng/iu], ['tự thưởng', /tự thưởng|thưởng cho (?:mình|bản thân)/iu], ['bạn thân khen hoặc hỏi mua ở đâu', /(?:bạn|đồng nghiệp|ai đó|cô ấy|người ta)[^.!?\n]{0,30}(?:hỏi|khen)/iu],
];
const gonDv = s => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\d\s]/gu, ' ').replace(/\s+/g, ' ').trim(), dauDv = (s, n) => { const w = gonDv(s).split(' ').filter(Boolean); return w.length < n ? '' : w.slice(0, n).join(' '); };
const cauMoDv = than => String(than || '').split(/\n|(?<=[.!?…])\s+/).map(x => x.trim()).find(x => /\p{L}/u.test(x)) || '';
const boChotDv = than => String(than || '').split(/\n+/).filter(d => !/^\s*💌/u.test(d)).join('\n'); // câu chốt hay nhờ khách "chụp tấm hình", không tính là cảnh
// Bài cùng dịp trong 60 ngày, mới nhất trước. Bản đăng lại (mã D…x…0) có chữ y bài gốc nên bỏ qua. mau = bài của cùng một mẫu (ảnh và clip tách đôi).
function baiCungDip(rows, o) {
  const ra = [];
  for (const r of [...rows].filter(r => r?.draft_id && r.chat_id === o.chat_id && r.draft_id !== o.draft_id && (r.theme || 'light') === (o.theme || 'light') && !/^web_|^cancelled$/.test(r.status) && !/^D\d{10}x.{6}0$/.test(r.draft_id) && Number(r.updated_ms) > o.now - 60 * 86400e3).sort((a, b) => Number(b.updated_ms) - Number(a.updated_ms))) {
    const M = docMeta(r); if (M.an || !gonDv(M.than)) continue; const { bo, ma } = tach(r.image_mode);
    ra.push({ id: r.draft_id, than: M.than, cau: M.cau || '', canh: M.canh || '', giong: M.giong || 'auto', bo, kieu: /^(?:pair|event)/.test(bo) ? ma || kieuCua(o.theme)[0].ma : '', mau: !!o.goc && M.goc === o.goc || !!o.sp && r.product_ids === o.sp });
  }
  return ra.slice(0, 40);
}
const demDv = (bai, lay) => bai.reduce((m, x) => { const k = lay(x); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});
const itNhat = (ds, diem) => ds.length ? ds.reduce((a, b) => diem(b) < diem(a) ? b : a) : null; // bằng điểm thì lấy dòng đứng trước
// cu = cảnh của bản đang viết lại (lần này phải sang cảnh khác). goc = góc viết chủ shop tự bấm, trống thì để cảnh quyết định.
const chonCanh = (theme, bai, cu = '', goc = '') => { const ds = CANH[theme] || [], hop = ds.filter(x => x[1] === goc), c = demDv(bai, x => x.canh), g = demDv(bai, x => x.canh && x.giong); return itNhat(hop.length ? hop : ds, x => (x[0] === cu ? 1e4 : 0) + (c[x[0]] || 0) * 100 + (g[x[1]] || 0)); };
// Style và bố cục bìa ít dùng nhất trong các bài cùng dịp, chỉ lấy trong số anh đang bật cho dịp đó (kieu.js). Bằng nhau thì tránh hai bài mới nhất, để hai bài liền nhau không giống nhau.
const kieuItDung = (theme, bai) => { const c = demDv(bai, x => x.kieu), gan = bai.slice(0, 2).map(x => x.kieu); return itNhat(kieuDung(theme), k => (c[k.ma] || 0) + (gan.includes(k.ma) ? .5 : 0)).ma; };
// Cùng một style quay lại lần hai thì đổi bố cục, nên cặp style + bố cục chỉ lặp khi đã dùng hết.
const boItDung = (theme, bai, ma) => { const cung = demDv(bai, x => x.kieu === ma && x.bo), c = demDv(bai, x => x.bo); return itNhat(boDung(theme), b => (cung[b] || 0) * 100 + (c[b] || 0) + (bai[0]?.bo === b ? .5 : 0)); };
// Hình ảnh nên tránh: có ở từ hai bài trở lên, hoặc có ngay ở bài cùng mẫu. duoc = ghi chú món hàng và cảnh được giao.
const hinhTranh = (bai, duoc = '') => HINH_LAP.map(([ten, re]) => ({ ten, re, n: bai.filter(x => re.test(boChotDv(x.than) + '\n' + x.cau)).length, mau: bai.some(x => x.mau && re.test(boChotDv(x.than))) })).filter(h => (h.n > 1 || h.mau) && !h.re.test(duoc)).sort((a, b) => b.n - a.n).slice(0, 9);
// Phần thêm vào đề bài. Trống khi chưa có bài nào cùng dịp.
function deBaiKhac(bai, tranh) {
  if (!bai.length) return ''; const cat = (s, n) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; }, mau = bai.filter(x => x.mau).slice(0, 2);
  return ['CÁC BÀI CÙNG DỊP ĐÃ VIẾT. Khách theo dõi Page đọc các bài này liền nhau, nên bài mới phải khác hẳn: khác kiểu câu mở, khác nơi chốn, khác quần áo, khác việc đang làm; câu uu_dai mở bằng chữ khác và nêu lý do khác. Đây là dữ liệu để tránh, không phải mẫu để theo:',
    ...bai.slice(0, 12).map(x => '- mở: “' + cat(cauMoDv(x.than), 90) + '”' + (x.cau ? ' | ưu đãi: “' + cat(x.cau, 90) + '”' : '')).filter((d, i, a) => a.indexOf(d) === i),
    tranh.length ? 'HÌNH ẢNH ĐÃ DÙNG NHIỀU, bài này không dùng lại: ' + tranh.map(h => h.ten).join('; ') + '.' : '',
    ...mau.map(x => 'BÀI CÙNG MẪU NÀY: “' + cat(boChotDv(x.than), 420) + '” Chi tiết thật thì giữ đúng, nhưng chọn chi tiết khác làm điểm nhấn, không dùng lại cách ví von hay lý do mua của bài đó.')].filter(Boolean).join('\n');
}
// Đọc lại bài vừa viết: chỗ nào còn trùng các bài kia. d = { tranh: [tên], mo: [ba chữ đầu câu mở], uu: [hai chữ đầu câu ưu đãi] }.
const goiKhac = (bai, tranh) => ({ tranh: tranh.map(h => [h.ten, h.n]), mo: [...new Set(bai.map(x => dauDv(cauMoDv(x.than), 3)).filter(Boolean))].slice(0, 20), uu: [...new Set(bai.map(x => dauDv(x.cau, 2)).filter(Boolean))].slice(0, 20) });
function soatKhac(than, cau, d) {
  if (!d) return []; const t = boChotDv(than), mo = dauDv(cauMoDv(than), 3), uu = dauDv(cau, 2);
  return [...d.tranh.filter(([ten]) => HINH_LAP.find(h => h[0] === ten)?.[1].test(t)).slice(0, 3).map(([ten, n]) => 'còn hình ảnh “' + ten + '”, đã có ở ' + n + ' bài khác cùng dịp: thay bằng chi tiết khác, đúng cảnh được giao'),
    ...(mo && d.mo.includes(mo) ? ['câu mở bắt đầu bằng “' + mo + '” giống một bài khác: viết câu mở kiểu khác'] : []), ...(uu && d.uu.includes(uu) ? ['uu_dai bắt đầu bằng “' + uu + '” giống một bài khác: viết câu khác, lý do khác'] : [])];
}
// ==== hết da-viet.js ====
