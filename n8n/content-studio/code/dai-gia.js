// ==== dai-gia.js: mẫu dải ưu đãi trên bìa (dùng chung cho nút 🏷, chữ gõ, bộ vẽ bìa) ====
// Mẫu anh chọn là phần thứ ba của image_mode: "<bố cục>.<kiểu trang trí>.<mẫu dải>", ví dụ "pair.tuyet.kinh". Không có phần thứ ba = tự chọn theo dịp (DAI_DIP).
// hinh: phang (dải thẳng) | bo (bo góc) | tron (hai đầu tròn) | ruybang (ruy băng gấp hai đầu) | ve (vé mép răng cưa) | tem (răng cưa bốn phía) | khung (chỉ có khung). kim: nền là nhũ kim óng ánh. vien: 'ngoc' = hai hàng ngọc trai chạy theo mép.
// nen: [đậm, nhạt] hoặc 'dip' = lấy màu nhấn của kiểu trang trí, hoặc 'kinh' / 'trong' = nhìn xuyên xuống nền bìa. chu: màu giá, nhan: màu nhãn, dau: màu con dấu, bac: viền bạc thay vàng.
const DAI_GIA = [
  { ma: 'kinh', ten: 'Kính mờ trong suốt', tu: ['kính mờ', 'mờ trong suốt', 'trong suốt kính', 'kính', 'mờ'], hinh: 'bo', nen: 'kinh' },
  { ma: 'khung', ten: 'Trong suốt viền vàng', tu: ['trong suốt viền vàng', 'trong suốt', 'không nền', 'viền vàng', 'transparent'], hinh: 'khung', nen: 'trong' },
  { ma: 'ruybang', ten: 'Ruy băng lụa', tu: ['ruy băng', 'ruy băng lụa', 'ribbon', 'nơ lụa'], hinh: 'ruybang', nen: 'dip' },
  { ma: 've', ten: 'Vé ưu đãi', tu: ['vé ưu đãi', 'tấm vé', 'vé', 'phiếu', 'coupon'], hinh: 've', nen: ['#f0dcbc', '#fff9ec'], chu: '#5a1026', nhan: '#8a2f12', dau: ['#c8452a', '#7d1c14'] },
  { ma: 'nga', ten: 'Giấy ngà viền vàng', tu: ['giấy ngà', 'ngà', 'trắng ngà', 'màu kem', 'kem', 'trắng'], hinh: 'bo', nen: ['#efdfc4', '#fdf8ee'], chu: '#4a1c1c', nhan: '#7d4f16', dau: ['#a3202c', '#5f0d18'] },
  { ma: 'vang', ten: 'Nhũ vàng kim', tu: ['nhũ vàng kim', 'nhũ vàng', 'vàng kim', 'vàng', 'ánh kim'], hinh: 'phang', nen: ['#d3a650', '#fbe9b8'], chu: '#4a0c12', nhan: '#5f2a0c', dau: ['#b3202c', '#6d0f18'], kim: '#7a4a14' },
  { ma: 'den', ten: 'Đen tuyền viền vàng', tu: ['đen tuyền', 'đen vàng', 'đen'], hinh: 'phang', nen: ['#0c0c0e', '#38322a'], dau: ['#4a4033', '#12100e'] },
  { ma: 'dem', ten: 'Xanh đêm ánh bạc', tu: ['xanh đêm', 'xanh dương', 'xanh navy', 'xanh biển', 'ánh bạc', 'bạc'], hinh: 'phang', nen: ['#0c1a38', '#2a4a7e'], nhan: '#dfe9f6', dau: ['#35598f', '#0e1d3c'], bac: true },
  { ma: 'reu', ten: 'Xanh rêu nhung', tu: ['xanh rêu', 'xanh lá', 'xanh ngọc', 'xanh lục', 'xanh'], hinh: 'phang', nen: ['#0b3528', '#216a50'], dau: ['#b3202c', '#6d0f18'] },
  { ma: 'man', ten: 'Đỏ mận nhung', tu: ['đỏ mận', 'mận', 'đỏ đô', 'đỏ rượu', 'tím'], hinh: 'phang', nen: ['#430d20', '#8d2f4b'], dau: ['#a8385a', '#4d1024'] },
  { ma: 'hong', ten: 'Hồng phấn', tu: ['hồng phấn', 'hồng', 'hồng nhạt'], hinh: 'bo', nen: ['#f3c3cb', '#fdeaec'], chu: '#6b1230', nhan: '#8a2c4a', dau: ['#c2476a', '#7d1c3c'] },
  { ma: 'son', ten: 'Đỏ son nhũ vàng', tu: ['đỏ son', 'đỏ'], hinh: 'phang', nen: ['#8a0f1c', '#cf2631'], dau: ['#e02a34', '#8c0f1b'] },
  { ma: 'ngoc', ten: 'Viền ngọc trai', tu: ['viền ngọc trai', 'viền ngọc', 'đính ngọc trai', 'đính ngọc'], hinh: 'bo', nen: 'dip', vien: 'ngoc' },
  { ma: 'hongkim', ten: 'Nhũ vàng hồng', tu: ['nhũ vàng hồng', 'vàng hồng', 'rose gold', 'hồng kim'], hinh: 'phang', nen: ['#d99a86', '#fbe0d3'], chu: '#5a1420', nhan: '#64181f', dau: ['#a8385a', '#5a1430'], kim: '#8a4436' },
  { ma: 'tem', ten: 'Tem thư', tu: ['tem thư', 'con tem', 'tem'], hinh: 'tem', nen: ['#f1e6d2', '#fffcf5'], chu: '#2b2a4a', nhan: '#8a2f2a', dau: ['#b5402f', '#6d1c18'] },
  { ma: 'xacu', ten: 'Xà cừ hai đầu tròn', tu: ['xà cừ', 'hai đầu tròn', 'bo tròn', 'ánh ngọc'], hinh: 'tron', nen: ['#dfe3ea', '#fdfaf6'], chu: '#24324a', nhan: '#5b4a78', dau: ['#4a6a94', '#1c2f52'], bac: true },
];
// Mẫu tự chọn cho từng dịp, rồi từng kiểu trang trí: dải phải khác màu nền bìa và đúng không khí dịp. Vu Lan, 20/11, Ngày của Mẹ dùng mẫu nhã, không dùng mẫu săn sale.
const DAI_DIP = {
  light: { '': 'kinh', lua: 'nga', kimcuong: 'khung', hoa: 'nga', buom: 'hongkim', nen: 'ngoc', tulip: 'xacu' }, custom: { '': 'kinh' },
  christmas: { '': 'ruybang', chau: 'reu', tuyet: 'kinh', hopqua: 'son', kimtuyen: 'nga', ngoctrai: 'xacu', nen: 'vang' }, newyear: { '': 'vang', ly: 'khung', kimtuyen: 'kinh', kimcuong: 'nga', ngoctrai: 'hong', hopqua: 'ngoc', hoa: 'hongkim' },
  tet: { '': 'vang', banhtet: 'reu', dangian: 'nga', quat: 'son', denlong: 'kinh', phaohoa: 'khung', lua: 'hongkim' }, thantai: { '': 'vang', quat: 'son', denlong: 'nga', kimtuyen: 'man' },
  valentine: { '': 'hong', traitim: 'kinh', thu: 'nga', lua: 'xacu', nen: 'vang', ngoctrai: 'ngoc' }, women83: { '': 'hong', tulip: 'kinh', huongduong: 'man', hong: 'nga', buom: 'hongkim', ngoctrai: 'xacu' }, mother: { '': 'nga', sen: 'hong', hong: 'hongkim', ngoctrai: 'xacu' }, women2010: { '': 'hong', cucmi: 'man', sen: 'kinh', lua: 'ngoc', buom: 'xacu', ngoctrai: 'hongkim' },
  thattich: { '': 'kinh', thu: 'dem', ngoctrai: 'xacu', nen: 'hongkim' }, vulan: { '': 'nga', sen: 'hong', hoa: 'xacu', nen: 'khung' }, teacher: { '': 'nga', sach: 'khung', hoa: 'khung', sen: 'xacu', thu: 'hong' },
  national: { '': 'vang', phaohoa: 'son', lua: 'ngoc', sonmai: 'khung' }, reunify: { '': 'vang', phuong: 'nga', phaohoa: 'son', sen: 'hongkim', lua: 'ngoc' }, culture: { '': 'nga', sonmai: 'khung', trongdong: 'vang', lua: 'xacu', cucmi: 'man' }, midautumn: { '': 'vang', trang: 'kinh', thongoc: 'dem', sen: 'hong', hopqua: 'hongkim' },
  double: { '': 've', bong: 'kinh', kimcuong: 'khung', phaohoa: 'son', traitim: 'hong', hoa: 'tem' }, supersunday: { '': 've', ngoctrai: 'xacu', lua: 'hongkim', kimcuong: 'vang', hoa: 'tem', nen: 'ngoc', tulip: 'kinh' }, cybermonday: { '': 'dem', ngoctrai: 'kinh', lua: 'den', hoa: 'khung', buom: 'xacu', tulip: 'tem' }, flash: { '': 've', ngoctrai: 'kinh', lua: 'son', kimcuong: 'vang', hoa: 'tem', buom: 'hong', tulip: 'man' }, weekly: { '': 've', ngoctrai: 'khung', lua: 'nga', kimcuong: 'vang', hoa: 'tem', nen: 'den', tulip: 'hong' }, blackfriday: { '': 'den', hopqua: 'vang', lua: 'hongkim', ngoctrai: 'xacu' },
  thanks: { '': 'vang', thu: 'nga', hopqua: 'ngoc', camchuong: 'hongkim', ngoctrai: 'xacu' }, thanksgiving: { '': 'ruybang', phong: 'nga', luami: 'reu', hopqua: 'vang', nen: 'ngoc' },
};
const maDai = mode => { const d = String(mode || '').split('.')[2] || ''; return DAI_GIA.some(x => x.ma === d) ? d : ''; };
const boDai = mode => String(mode || '').split('.').slice(0, 2).join('.').replace(/\.$/, '');
const ganDai = (mode, dai) => { const [bo, ma = ''] = String(mode || '').split('.'); return dai ? bo + '.' + ma + '.' + dai : bo + (ma ? '.' + ma : ''); };
// Dải đang hiện: mẫu ghi trong image_mode trước (anh chọn, hoặc mẫu gắn với style: kieu.js → daiGan), rồi nhãn Black Friday ở dịp khác, rồi dịp + kiểu trang trí. Ảnh đơn không theo dịp thì dùng mẫu ngày thường.
function daiDung(mode, theme, ud) {
  const d = maDai(mode); if (d) return DAI_GIA.find(x => x.ma === d);
  const [bo, ma = ''] = String(mode || '').split('.'), t = DAI_DIP[/^(pair|event)/.test(bo) && theme || 'light'] || DAI_DIP.light, m = ud?.ma === 'bf' && t !== DAI_DIP.blackfriday ? 'den' : t[ma] || t['']; return DAI_GIA.find(x => x.ma === m);
}
const tenDai = (mode, theme, ud) => daiDung(mode, theme, ud).ten + (daiTay(mode, theme) ? '' : ' (theo style)');
// Chữ gõ: "dải trong suốt", "đổi dải giảm giá sang xanh rêu". Cả câu phải chỉ nói về dải. "Dải ngọc trai", "dải lụa" là kiểu trang trí nên không nhận ở đây.
const DAI_XA_GIAO = /(?<![\p{L}])(?:đổi|chuyển|sửa|làm|dùng|thêm|chọn|lấy|cho|sang|thành|qua|lại|theo|với|bằng|có|và|của|cái|một|mẫu|màu|kiểu|nền|tông|bìa|ảnh|bài|này|đi|nhé|nha|em|anh|giúp|mình|ạ|ơi|muốn|thử|xem|đẹp|hơn|phần|chỗ|giá|giảm|khuyến mãi|ưu đãi|sale|băng|khung|nhung|lụa|viền|nhũ|vàng(?= ))(?![\p{L}])|[-–.,;:!?“”"()/]/giu;
function timDai(text) {
  const t = ' ' + String(text || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ') + ' '; if (/\d/.test(t)) return '';
  const m = /(?<![\p{L}])(?:dải|band|băng giảm giá|băng giá|khung giá|khung giảm giá|khung ưu đãi)(?![\p{L}])/u.exec(t); if (!m) return '';
  const con = t.replace(m[0], ' '); if (/(?<![\p{L}])(?:tự chọn|tự động|theo dịp)(?![\p{L}])/u.test(con)) return 'auto';
  const tu = DAI_GIA.flatMap(d => d.tu.map(w => [w, d.ma])).sort((a, b) => b[0].length - a[0].length).find(([w]) => { const r = new RegExp('(?<![\\p{L}])' + w + '(?![\\p{L}])', 'u'); return r.test(con) && !con.replace(r, ' ').replace(DAI_XA_GIAO, ' ').trim(); });
  if (tu) return tu[1];
  return !con.replace(DAI_XA_GIAO, ' ').trim() && /giá|giảm|ưu đãi|khuyến mãi|sale/.test(t) ? 'menu' : ''; // "đổi dải giảm giá": mở menu chọn mẫu
}
// ==== hết dai-gia.js ====
