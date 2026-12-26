// ==== chuyen-dip.js: đem một bài cũ sang dịp mới (Giáng sinh → Năm mới…). Cần uu-dai.js. Giá, ưu đãi, món hàng, ảnh, clip giữ nguyên; chỉ chữ và bìa đi theo dịp mới ====
// Lệnh cd|<mã bài>|<dịp đích>[:<mã lịch>:<thứ tự>]. Bài cũ không bị sửa, bot tạo bản nháp mới.
// ten: cách gọi dịp đó · ngay: ngày của dịp · hinh: hình ảnh chỉ có ở dịp đó (món hàng có hình đó thì vẫn được nhắc) · the: chữ trong hashtag. Chữ nào dịp mới cũng dùng thì không tính là chữ của dịp cũ.
const TU_DIP = {
  christmas: { ten: ['giáng sinh', 'noel', 'nô[- ]?en', 'christmas', 'x-?mas', 'giang sinh'], ngay: ['(?:đêm |tối |ngày )?2[45]\\s?[/.-]\\s?12', '(?:đêm|tối) 2[45]', '2[45] tháng (?:12|mười hai)'], hinh: ['(?:cây|nhành|cành|lá) thông', 'quả châu', 'ông già tuyết', 'santa', 'tuần lộc', 'người tuyết', 'bông tuyết', 'tuyết rơi', 'đêm thánh'], the: ['noel', 'giangsinh', 'christmas', 'xmas'] },
  newyear: { ten: ['tết dương(?: lịch)?', 'tết tây', 'new ?year', 'năm mới'], ngay: ['31\\s?/\\s?12', '0?1\\s?/\\s?0?1', '31 tháng (?:12|mười hai)'], hinh: ['countdown', 'đếm ngược', 'nâng ly', 'giao thừa', 'pháo hoa'], the: ['newyear', 'tetduong', 'tettay', 'nammoi'] },
  tet: { ten: ['tết nguyên đán', 'nguyên đán', 'tết (?:âm(?: lịch)?|ta|cổ truyền)', 'tết(?! (?:dương|tây|thiếu nhi|độc lập|trung thu|trông trăng|đoan ngọ|tóc|nơ|dây))', 'năm mới', '(?:đầu|khai|du) xuân', 'xuân (?:mới|sang|về)', 'tất niên', 'lì xì'], ngay: ['(?:mùng|mồng) (?:một|hai|ba|[1-9])(?! tháng)'], hinh: ['bánh (?:chưng|tét)', 'hoa mai', 'hoa đào', 'cành (?:mai|đào|quất)', 'mai vàng', 'ngũ quả', 'câu đối', 'đèn lồng', 'giao thừa', 'pháo hoa'], the: ['tet(?!duong|tay)', 'nguyendan', 'nammoi', 'xuan'] },
  thantai: { ten: ['(?:vía |ngày )*thần tài'], ngay: ['(?:mùng|mồng) (?:10|mười)(?: tháng giêng)?'], hinh: ['tài lộc'], the: ['thantai'] },
  valentine: { ten: ['valentine(?:[’\']s)?(?: day)?', '(?:lễ |ngày )?tình nhân'], ngay: ['14\\s?[/.-]\\s?0?2', '14 tháng (?:2|hai)'], hinh: ['chocolate', 'socola', 'sô[- ]?cô[- ]?la', 'cupid'], the: ['valentine', 'tinhnhan'] },
  women83: { ten: ['(?:ngày )?quốc tế phụ nữ'], ngay: ['0?8\\s?[/.-]\\s?0?3', '(?:mùng |mồng )?(?:8|tám) tháng (?:3|ba)'], hinh: ['mimosa'], the: ['8_?3', 'quoctephunu'] },
  reunify: { ten: ['giải phóng miền nam', '(?:ngày )?thống nhất(?: đất nước)?', 'quốc tế lao động', 'đại lễ'], ngay: ['30\\s?[/.-]\\s?0?4', '0?1\\s?/\\s?0?5', '30 tháng (?:4|tư)'], hinh: [], the: ['30_?4', '1_?5', 'thongnhat'] },
  mother: { ten: ['ngày của mẹ', 'mother[’\']?s day'], ngay: [], hinh: [], the: ['ngaycuame', 'mothersday'] },
  thattich: { ten: ['thất tịch'], ngay: ['0?7\\s?/\\s?0?7'], hinh: ['ngưu lang', 'chức nữ', 'ô thước', 'chè đậu đỏ'], the: ['thattich'] },
  vulan: { ten: ['vu lan(?: báo hiếu)?', 'báo hiếu'], ngay: ['rằm tháng (?:bảy|7)'], hinh: ['(?:bông|hoa) hồng cài áo'], the: ['vulan', 'baohieu'] },
  national: { ten: ['quốc khánh', 'tết độc lập'], ngay: ['0?2\\s?[/.-]\\s?0?9', '(?:mùng |mồng )?(?:2|hai) tháng (?:9|chín)'], hinh: ['cờ đỏ sao vàng'], the: ['2_?9', 'quockhanh'] },
  midautumn: { ten: ['(?:tết )?trung thu', 'tết trông trăng'], ngay: ['rằm tháng (?:tám|8)'], hinh: ['đèn lồng', 'lồng đèn', 'ông sao', 'bánh (?:trung thu|nướng|dẻo)', 'thỏ ngọc', 'cung trăng', 'phá cỗ', 'chú cuội', 'chị hằng', 'trăng rằm'], the: ['trungthu', 'midautumn'] },
  women2010: { ten: ['(?:ngày )?phụ nữ việt nam'], ngay: ['20\\s?[/.-]\\s?10', '20 tháng (?:10|mười)'], hinh: [], the: ['20_?10', 'phunuvietnam'] },
  teacher: { ten: ['(?:ngày )?nhà giáo(?: việt nam)?', '(?:tri ân )?(?:các )?thầy cô(?: giáo)?', '(?:thầy|cô) giáo'], ngay: ['20\\s?[/.-]\\s?11', '20 tháng (?:11|mười một)'], hinh: ['bục giảng', 'viên phấn', 'bảng đen'], the: ['20_?11', 'nhagiao', 'thayco'] },
  culture: { ten: ['ngày văn h(?:óa|oá)(?: việt nam)?'], ngay: ['24\\s?[/.-]\\s?11'], hinh: [], the: ['24_?11', 'ngayvanhoa'] },
  blackfriday: { ten: ['black ?friday', 'thứ sáu đen'], ngay: [], hinh: [], the: ['blackfriday'] },
  double: { ten: ['(?:siêu )?(?:sale )?ngày đôi', 'double day'], ngay: [...Array(12)].map((_, i) => 12 - i).map(n => '0?' + n + '\\s?[/.-]\\s?0?' + n + '(?!\\s*(?:li|ly|mm|cm|tr|k|%))'), hinh: [], the: ['(?:sale)?(\\d{1,2})_?\\1', 'ngaydoi'] },
  thanksgiving: { ten: ['(?:lễ |mùa )?tạ ơn', 'thanksgiving'], ngay: [], hinh: [], the: ['thanksgiving', 'taon'] },
};
// cu: một dịp hoặc nhiều dịp (bài Giáng sinh mang nhãn "ngày đôi 12-12" thì cả hai đều là chuyện cũ).
const tuCu = (cu, moi, ...loai) => { const co = new Set(Object.values(TU_DIP[moi] || {}).flat()); return [cu].flat().flatMap(c => loai.flatMap(l => TU_DIP[c]?.[l] || [])).filter((w, i, a) => !co.has(w) && a.indexOf(w) === i); };
const reTu = (ds, truoc = '', sau = '') => ds.length ? new RegExp('(?<![\\p{L}\\d/.#-])' + truoc + '(?:' + ds.join('|') + ')(?![\\p{L}\\d]|[/.]\\d)' + sau, 'giu') : /(?!)/g;
// Chữ của dịp cũ còn sót trong một đoạn. duoc: tên và mô tả món hàng, vì mặt dây hình bông tuyết thì vẫn phải gọi là bông tuyết.
function conDipCu(chu, cu, moi, duoc = '') {
  const t = String(chu || '').normalize('NFC'), d = String(duoc || '').normalize('NFC').toLowerCase(), tim = ds => [...t.matchAll(reTu(ds))].map(m => m[0].trim());
  return [...new Set([...tim(tuCu(cu, moi, 'ten', 'ngay')), ...tim(tuCu(cu, moi, 'hinh')).filter(w => !d.includes(w.toLowerCase()))].map(w => w.toLowerCase()))];
}
const theDipCu = (tag, cu, moi) => { const ds = tuCu(cu, moi, 'the'); return ds.length > 0 && new RegExp('^#(?:opalina|qua|quatang|sale|le|mua|dip|ngay)*(?:' + ds.join('|') + ')(?:20\\d\\d|_\\d+)*(?:opalina)?$', 'i').test(boDau(tag)); };
// Bỏ từng câu còn nhắc dịp cũ. Trả null khi bỏ xong thì bài không còn đủ ý.
function boCauDipCu(chu, cu, moi, duoc) {
  const con = conDipCu(chu, cu, moi, duoc); if (!con.length) return { chu, bo: [] };
  const bo = [], ra = String(chu).split('\n').map(d => d.split(/(?<=[.!?…])\s+/).filter(c => !conDipCu(c, cu, moi, duoc).length || !bo.push(c.trim())).join(' ')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return ra.length < String(chu).length * 0.6 ? null : { chu: ra, bo };
}

const TRANG_TRI = /(?<![\p{L}])(?:trang trí|họa tiết|hoạ tiết|phong cách|chủ đề|thiết kế|style|theme|decor|design|nền|phông|bìa|concept|không khí)(?![\p{L}])/iu;
const NOI_DIP = '(?:(?:nhân|vào|trong|theo|cho|đúng|mừng|đón|chào|của|hợp|kịp|trước|đến|tới|hết|và|để|suốt|sắp|merry|happy)\\s+)*(?:(?:dịp|mùa|lễ|đêm|ngày|tiệc|không khí|phong cách|kiểu|style|chủ đề)\\s+)*', SAU_DIP = '(?:\\s*20\\d\\d)?(?:\\s+(?:này|sắp tới|năm nay|an lành|vui vẻ|ấm áp|style|vibes?))*';
const CHI_VIEC = /(?<![\p{L}])(?:viết|làm|soạn|đăng|quà|tặng|trang trí|thiết kế|bìa|ảnh|nền|phông|giọng|bài|mẫu|style|theme|theo|kiểu|giao(?: hàng)?|ship|nhận(?: hàng)?|kịp|trước|cho|và|với|có|thêm|nhé|nha|em|anh|giúp|đẹp|sang trọng|sang|xịn|mịn|ấm áp|lung linh|rực rỡ|phong cách|họa tiết|chủ đề|không khí|decor|concept|the|by)(?![\p{L}])|[^\p{L}\d]/giu;
const soUuDai = u => JSON.stringify([u.thu || 0, u.goc || 0, u.giam || 0, u.tiet_kiem || 0, !!u.an, (u.mon || []).map(m => [m.ten, m.thu, m.goc || 0]), u.tong?.thu || 0, u.kem ? [u.kem.thu, u.kem.pct || 0] : 0, u.ma === 'hot']);
// Ghi chú của bài cũ → ghi chú cho dịp mới. Con số giá, giá gốc, mức giảm, từng món của combo phải y như cũ: lệch một số là quay về cách ghép chắc hơn, cuối cùng là giữ nguyên ghi chú cũ.
// o: sp = sản phẩm web đã khớp, dang = ngày bài cũ lên, tenMoi = tên dịp mới, doi = ngày đôi mới ("1.1"), den_moi = mốc dịp mới bắt đầu bán. Hạn ưu đãi rơi trước mốc này thì bỏ, không tự đặt hạn mới.
const DIP_NHAN = { doi: 'double', bf: 'blackfriday', trianco: 'teacher', taon: 'thanksgiving' }, dipNhan = ma => DIP_NHAN[String(ma || '').split(':')[0]] || '';
function doiGhiChu(notes, cu, moi, o = {}) {
  const goc = (Array.isArray(notes) ? notes : String(notes || '').split('\n')).map(s => String(s).normalize('NFC').trim()).filter(Boolean), u0 = docUuDai(goc, o.sp || null), so = soUuDai(u0), nhac = []; if (dipNhan(u0.ma) && dipNhan(u0.ma) !== moi) cu = [cu, dipNhan(u0.ma)].flat(); const ten = tuCu(cu, moi, 'ten', 'ngay');
  const [d, m] = String(u0.den || '').split('/').map(Number), nam = new Date((o.dang || o.now || Date.now()) + 7 * 3600e3).getUTCFullYear(), han = y => Date.UTC(y, m - 1, d + 1) - 7 * 3600e3 - 1, het = !!d && (han(nam) < (o.dang || 0) - 60 * 86400e3 ? han(nam + 1) : han(nam)) < Math.max(o.now || Date.now(), o.den_moi || 0) + 2 * 86400e3;
  const boDip = new RegExp('\\s*' + reTu(ten, NOI_DIP, SAU_DIP).source, 'giu'), coDip = s => reTu(ten).test(s), boHan = s => het ? s.replace(/\s*(?:đến|tới|hết|den|het)\s*(?:hết\s*)?(?:ngày\s*)?\d{1,2}\s*[./-]\s*\d{1,2}(?![\d%])/giu, '') : s;
  const nhanMoi = s => s.replace(/nhãn\s*[:“"]\s*[^”"\n,.;]{2,28}/giu, x => ten.length ? x.replace(reTu(ten), o.tenMoi || '').slice(0, 34) : x), gon = s => s.replace(/\(\s*\)|“\s*”|"\s*"/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([,;.!?])/g, '$1').replace(/^[\s,;.:!–-]+|[\s,;:–-]+$/g, '').trim();
  const sach = dong => {
    let s = boHan(nhanMoi(dong)); if (moi === 'double' && o.doi) s = s.replace(/(?<![\d./,-])(\d{1,2})\s*[-./]\s*\1(?![\d./,-]|\s*(?:li|ly|mm|cm|tr|k|%))/g, o.doi.replace('.', '/')); if (!conDipCu(s, cu, moi).length) return gon(s);
    if (chiUuDai(s)) return gon(s.replace(boDip, ' '));
    return gon(s.split(/([,;!?](?!\d)|\.(?!\d)|\s[-–|]\s)/).reduce((ra, c, i, a) => { if (i % 2) return ra; const coGia = wMoney(c.toLowerCase()).length > 0 || /\d\s*%/.test(c), mon = CO_MON.test(c.toLowerCase());
      if (!coGia && !mon && conDipCu(c, cu, moi).length) { const k = c.replace(reTu(tuCu(cu, moi, 'ten', 'ngay', 'hinh')), ' '); if (TRANG_TRI.test(c) || /\p{L}/u.test(k) && !k.replace(CHI_VIEC, '')) return ra; } // cả vế chỉ nói về trang trí, hẹn ngày của dịp cũ
      const t = coDip(c) ? c.replace(boDip, ' ') : c; return t !== c && !coGia && !t.replace(CHI_VIEC, '') ? ra : ra + (ra && i ? a[i - 1] : '') + t; }, ''));
  };
  const dung = ds => { const u = docUuDai(ds, o.sp || null), dip = dipNhan(u.ma); return soUuDai(u) === so && !!u.ma === !!u0.ma && (!het || !u.den) && (!dip || dip === moi && (dip !== 'double' || !o.doi || u.ma === 'doi:' + o.doi)) && !conDipCu(ds.join('\n'), cu, moi, ds.join('\n')).length; };
  const ta = goc.filter(l => !chiUuDai(l)).map(sach).filter(Boolean); let ra = goc.map(sach).filter(Boolean);
  if (!dung(ra)) { // ghép lại dòng giá theo đúng ưu đãi đang có
    const nhan = String(u0.ma || '').startsWith('rieng:') ? u0.ma.replace(reTu(ten), o.tenMoi || '') : !dipNhan(u0.ma) ? u0.ma : dipNhan(u0.ma) !== moi ? 'sale' : moi === 'double' && o.doi ? 'doi:' + o.doi : u0.ma; ra = thayUuDai(ta.join('\n'), dongUuDai({ ...u0, ma: nhan, den: het ? '' : u0.den })).split('\n').filter(Boolean);
    if (!dung(ra)) { ra = goc; nhac.push('Giữ nguyên ghi chú cũ vì không chắc giá còn đúng sau khi đổi chữ. Xem lại giá trước khi đăng.'); }
  }
  if (het && ra !== goc) nhac.push('Đã bỏ hạn ưu đãi cũ (đến ' + u0.den + '), giá và mức giảm giữ nguyên. Muốn đặt hạn mới thì gõ, ví dụ: đến 09/01.');
  return { notes: ra, nhac };
}
// ==== hết chuyen-dip.js ====
