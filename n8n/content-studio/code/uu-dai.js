// ==== uu-dai.js: đọc giá và ưu đãi chủ shop gõ trong Telegram (dùng chung bài Facebook, ảnh bìa, bài website) ====
// LUẬT GIÁ số 2 (anh Thái chốt lại 14:58 ngày 22/12/2026, thay luật cũ “niêm yết = thu về + 30%, in 23%”; áp dụng cho mọi bài đăng từ bot):
// số tiền gõ kèm mức giảm là GIÁ THU VỀ, khách trả đúng số đó; phần trăm gõ là phần trăm IN RA; giá gốc suy ngược lại cho khớp.
// "3tr 30%" → khách trả 3.000.000đ, in giảm 30%, giá gốc 4.290.000đ, tiết kiệm 1.290.000đ.
// Giá gốc làm tròn LÊN chục nghìn (dưới 1 triệu: lên nghìn) nên mức giảm in ra không bao giờ cao hơn mức giảm thật. Muốn đổi luật: sửa giaNiemYet, tăng LUAT_GIA.
// COMBO (anh Thái, 13:43 ngày 23/12/2026): nhiều món nối bằng dấu + là bán theo combo, mỗi món giữ giá và mức giảm riêng, con số lớn trên bài và bìa là TỔNG:
// "mặt dây 1tr6 30% + dây 550k 30%" → combo 2 món 2.150.000đ, giá gốc 3.076.000đ, giảm 926.000đ. Một món thì in đúng món đó như trước.
// thu, goc, giam, tiet_kiem luôn là con số IN RA (combo thì là tổng); từng món nằm ở u.mon. LUAT_GIA = 3 kể từ khi có combo.
const LUAT_GIA = 3;
const giaNiemYet = (thu, pct) => { const b = thu < 1e6 ? 1000 : 10000; return Math.ceil(thu / (1 - pct / 100) / b - 1e-9) * b; };
const mucGiam = (goc, thu) => goc > thu && thu > 0 ? Math.floor((goc - thu) * 100 / goc + 1e-9) : 0;
// Giá đang giảm trên opalina.vn: in đúng con số trên nhãn giảm giá của website (web làm tròn), để khách bấm link sang thấy cùng một mức giảm.
const mucWeb = (goc, thu) => goc > thu && thu > 0 ? Math.round((goc - thu) * 100 / goc) : 0;
const tien = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
const chuPct = n => String(n).replace('.', ',') + '%';
// Con số nào in TO (anh Thái, 14:59 ngày 22/12/2026): tiết kiệm nhiều tiền thì in số tiền, tiết kiệm ít thì in phần trăm; con số còn lại vẫn in nhỏ bên cạnh.
// Mốc nằm ở cfg.nguongGhiTien trong node Cấu hình.
const nguongTien = () => { try { return Number($('Cấu hình').first().json.nguongGhiTien) || 5e5; } catch (e) { return 5e5; } };
// Gõ thẳng số tiền được giảm ("giảm 500k") thì in đúng số tiền đó.
const inTo = u => !(u.tiet_kiem > 0) ? '' : !u.giam || u.bot && !u.pct || u.tiet_kiem >= nguongTien() ? 'tien' : 'pct';

// Số tiền trong câu: [{v, nhan}] theo thứ tự xuất hiện. nhan: goc | ban | gia | bot (số tiền được giảm) | day (giá sợi dây) | bo (không phải giá bán)
// "mặt dây … 1tr6 + dây bạc xi bạch kim 550k": món đứng riêng bắt đầu bằng chữ dây. "Mặt dây 1tr6", "mặt kèm dây 2tr" thì vẫn là giá của mặt.
const DAU_DAY = /^[^\p{L}\d]*(?:(?:kèm|cộng|thêm|riêng|giá|và|với|phần|còn|có|bán|sale)\s+)*(?:dây|sợi)(?!\s+(?:chuyền|cổ|đeo))/u;
// ---- ten-mon: tên món gõ đảo chữ, thiếu dấu hoặc sai chính tả → tên đúng, để loại hàng, giá, danh mục và link đọc ra như nhau (anh Thái, 13:25 ngày 25/12/2026) ----
// "Dây mặt chuyền hoa" → "Mặt dây chuyền hoa", "dây truyền" → "dây chuyền", "bong tai ngọc trai" → "bông tai ngọc trai". Chỉ đổi khi chắc: "mặt truyền thống", "hoa tại shop", "nhân tạo", "điểm nhấn ngọc trai" giữ nguyên.
// Mỗi dòng: [mẫu so trên chữ đã bỏ dấu, tên đúng, điều kiện trên chữ gốc]. Câu gõ hoàn toàn không dấu thì chỉ sửa thứ tự chữ, vẫn để không dấu.
const boDau = s => String(s || '').replace(/[\u00c0-\u1ef9]/g, c => c.normalize('NFD')[0]).replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const DA_LIEU = 'garnet|bac|vang|ngoc|da|moissanite|citrine|topaz|amethyst|cz|ruby|sapphire|opal|peridot|thach anh|xa cu|nu|nam|cuoi|cau hon|dinh|tron|free|solitaire';
const CHUYEN = '(?:chuyen(?! (?:dong|dung|mau|sang|nghiep|doi|sac))|truyen(?! (?:thong|tay|cam)))', DAU_MON = '(?<=^|[\\n+,;:(–-]\\s?|(?:combo|set|cap|doi|chiec|mau) )';
const SUA_TEN = [
  ['day mat (?:day )?' + CHUYEN, 'mặt dây chuyền', /^d[âăa]y\s+m[ặăạâa]t/],
  ['mat (?:day )?' + CHUYEN, 'mặt dây chuyền', /^m[ặăạâa]t\s+(?:d[âăậa]y|chuy[êềểễệe]n|truy[êềểễệe]n)/],
  ['(?<=^|\\n)day mat(?! xich)', 'mặt dây', /^d[âăa]y\s+m[ặăạâ]t$/], // chỉ ở đầu dòng: "dây mặt hoa …"
  ['mat day', 'mặt dây', /^m[ặăạâa]t\s+d[âăậa]y$/],
  ['day ' + CHUYEN, 'dây chuyền', /^d[âăa]y\s/],
  ['bong tai', 'bông tai', /^b[ôo]ng\s+tai$/], ['kh(?:uy|o)en tai', 'khuyên tai', /^(?:khuy[êe]n|khoen)\s+tai$/],
  ['lac tay', 'lắc tay', /^l[ắăâấặạáa]c\s+t[aâ]y$/], ['vong tay', 'vòng tay', /^v[òo]ng\s+tay$/], ['vong co', 'vòng cổ', /^(?:vòng\s+c[ổô]|vong\s+c[ổôo])$/],
  ['ngoc (?:trai|chai) bien', 'ngọc trai biển', /^ng[ọo]c\s+(?:trai|chai|trại)\s+bi[êểe]n$/], ['ngoc (?:trai|chai)', 'ngọc trai', /^ng[ọo]c\s+(?:trai|chai|trại)$/], ['xa cu', 'xà cừ', /^x[àa]\s+c[ừưu]$/],
  [DAU_MON + 'nhang?(?= (?:' + DA_LIEU + ')(?![\\p{L}]))', 'nhẫn', /^nh[ẩaâăãẫ]ng?$/], ['nhang?', 'nhẫn', /^nhẩng?$/],
].map(([m, ten, dk]) => [new RegExp('(?<![\\p{L}#])(?:' + m.replace(/ /g, '[^\\S\\n]+') + ')(?![\\p{L}])', 'gu'), ten, dk]);
function chuanMon(tho) {
  let t = String(tho || '').normalize('NFC'); const tron = !/[\u00c0-\u1ef9]/.test(t);
  for (const [m, ten, dk] of SUA_TEN) for (const k of [...boDau(t).matchAll(m)].reverse()) {
    const cu = t.slice(k.index, k.index + k[0].length); if (!dk.test(cu.toLowerCase()) || cu.toLowerCase() === ten) continue;
    const moi = tron ? boDau(ten) : ten; t = t.slice(0, k.index) + (cu[0] === cu[0].toUpperCase() && cu[0] !== cu[0].toLowerCase() ? moi[0].toUpperCase() + moi.slice(1) : moi) + t.slice(k.index + cu.length); }
  return t;
}
// ---- hết ten-mon ----
// Tên món trang sức, xếp theo loại để biết "dây 600k" là sửa món nào trong combo.
const MON = [['mat', 'mặt (?:dây|đá)|mặt'], ['day', 'dây(?! (?:chuyền|cổ|đeo))|sợi'], ['co', 'dây (?:chuyền|cổ|đeo)|vòng cổ|chuỗi|kiềng'], ['nhan', 'nhẫn'], ['tai', 'bông(?: tai)?|hoa tai|khuyên(?: tai)?'], ['tay', 'lắc(?: tay| chân)?|vòng(?: tay| chân)?'], ['khac', 'charm|cài áo|trâm']];
const MON_RE = '(?:' + MON.map(x => x[1]).join('|') + ')(?![\\p{L}])', CO_MON = new RegExp('(?<![\\p{L}])' + MON_RE, 'u');
const loaiMon = chu => { const m = CO_MON.exec(chu); return m ? MON.find(x => new RegExp('^(?:' + x[1] + ')$', 'u').test(m[0]) || x[0] === 'day' && /^(?:dây|sợi)$/.test(m[0]))[0] : ''; };
const COMBO = /(?<![\p{L}])(?:combo|com bo)(?![\p{L}])/u;
const BAN_LE = /(?<![\p{L}])(?<!(?:có|nhận|vẫn) )(?:(?:bán|giá|mua|tính|báo) lẻ|(?:bỏ|không|ko|tắt|hủy|huỷ|hết)\s+(?:(?:bán|theo|còn|làm)\s+)*combo|chỉ bán (?:mặt|nhẫn|bông|lắc|vòng|dây)|(?:không|ko) (?:(?:bán|kèm|lấy)\s+)+(?:sợi )?dây|bỏ (?:sợi )?dây(?! (?:chuyền|cổ)))(?![\p{L}])/u;
const BO_DAY = /(?<![\p{L}])(?:bỏ|(?:không|ko) (?:(?:bán|kèm|lấy)\s+)+)\s*(?:sợi )?dây(?![\p{L}])/u; // "bỏ dây", "không bán kèm dây": còn lại món chính, không phải sợi dây
// Các chữ khác cũng nghĩa là "cả bộ": chỉ tính là combo khi câu nêu từ hai món.
const CA_BO = /(?<![\p{L}])(?:combo|com bo|set|trọn bộ|nguyên bộ|cả bộ|bộ (?:đôi|trang sức|2|3|hai|ba))(?![\p{L}])/u;
const GIA_BO = /(?<![\p{L}])(?:trọn bộ|nguyên bộ|cả bộ|tổng(?: cộng)?)\s*(?:(?:giá|còn|chỉ|là|bán|sale|giảm)\s*)*:?\s*$/u; // "dây như cũ, trọn bộ 2tr"
const TUOI_BAC = new Set([375, 416, 585, 610, 750, 925, 950, 990, 999]);
// Đưa các cách gõ tắt về một kiểu trước khi đọc: "1.600k", "1t6", "550 nghìn", "2tr3 → 1tr6", và số trần đứng cạnh món khác ("mặt dây 1tr6 30% + dây 550 30%").
const CHI_MON_SO = new RegExp('^(\\s*(?:(?:giá|đổi|sửa)\\s+)*' + MON_RE + '(?:\\s+bạc)?\\s*:?\\s+(?:(?:còn|lên|xuống|thành|là|giá)\\s+)*)([1-9]\\d{2,3})(\\s+(?:nguyên giá|(?:(?:thôi|nhé|nha|ạ|đi|em)\\s*)+|(?:đến|tới|hết)\\s[^]*\\d))?\\s*$', 'u');
// Câu có giá cả bộ thì số trần đứng sát tên món là giá món đó, dù ngăn bằng dấu gì: "dây 600 trọn bộ 2tr", "dây 600 / combo 2tr", "trọn bộ 2tr (dây 600)".
const CHU_BO = 'combo|com bo|trọn bộ|nguyên bộ|cả bộ|bộ(?! sưu)|set|tổng|tất cả|mua chung|cả (?:2|3|4|hai|ba|bốn)|(?:2|3|hai|ba) món', CO_BO = new RegExp('(?<![\\p{L}])(?:' + CHU_BO + ')(?![\\p{L}])|=', 'u');
const MON_SO_TRAN = new RegExp('((?<![\\p{L}])' + MON_RE + '(?:\\s+bạc)?(?:\\s*:\\s*|\\s+)(?:(?:còn|lên|xuống|thành|là|giá)\\s+)*)([1-9]\\d{1,2}0)(?=\\s*(?:$|[;·|()“”"`\'\\n=–]|[-,./](?!\\d)|(?:thì|mà|hoặc)(?![\\p{L}])|(?:' + CHU_BO + ')(?![\\p{L}])))', 'gu');
function chuanGia(raw) {
  let t = chuanMon(raw).toLowerCase()
    .replace(/(?<![\p{L}\d.,/#-])(\d{1,3})t(\d{1,3})(?![\p{L}\d])/gu, '$1tr$2').replace(/(\d\s*(?:triệu|trieu|tr|củ)\s*\d{1,3})\s*(?:nghìn|ngàn|nghin|ngan)(?![\p{L}\d])/gu, '$1').replace(/(\d)\s*(?:nghìn|ngàn|nghin|ngan)(?![\p{L}])/gu, '$1k').replace(/(?<![\d.,])(\d{1,2})[.,](\d{3})\s*k(?![\p{L}\d])/gu, '$1$2k');
  if (/->|→|➡|–>|=>/.test(t)) { // mũi tên chỉ xuống giá thấp hơn là giá bán, chỉ lên giá cao hơn là giá cả bộ
    const cac = wMoney(t); for (let i = cac.length - 1; i > 0; i--) { const a = cac[i - 1], b = cac[i], giua = t.slice(a.den, b.tu), m = /(?:->|→|➡\ufe0f?|–>|=>)\s*$/u.exec(giua); if (m) t = t.slice(0, a.den + m.index) + (b.v < a.v ? ' còn ' : ' = ') + t.slice(b.tu); }
  }
  if (CO_BO.test(t) && wMoney(t).length) t = t.replace(MON_SO_TRAN, (ca, dau, so) => TUOI_BAC.has(+so) ? ca : dau + so + 'k');
  const gon = t.match(CHI_MON_SO); if (gon && !TUOI_BAC.has(+gon[2]) && !(+gon[2] % 10)) return gon[1] + gon[2] + 'k' + (gon[3] || ''); // "dây 600", "mặt 1500"
  const doan = t.split(/([+&;\n]|,(?!\d)|(?<![\p{L}])(?:và|kèm|cộng|với)(?![\p{L}]))/u); if (!CO_MON.test(t)) return t;
  const coTien = doan.some((d, i) => !(i % 2) && wMoney(d).length);
  return doan.map((d, i) => i % 2 || wMoney(d).length ? d : d.replace(/(?<![\p{L}\d.,#/-])([1-9]\d{2,3})(?=\s*[-–(x]*\s*(?:(?:đang\s+)?(?:giảm|sale|off)\s*)?\d{1,2}(?:[.,]\d)?\s*%|\s*(?:nguyên giá|(?:(?:thôi|nhé|nha|ạ|đi|em)\s*)+)?[.)]*\s*$|\s+(?:đến|tới|hết)\s+(?:hết\s+)?(?:ngày\s+)?\d)/u, (so, n, vt) => {
    const cuoi = !/%/.test(d.slice(vt)); return TUOI_BAC.has(+n) || +n % 5 || /(?:mã|mẫu|số|size|sz|dài|cỡ|đơn|từ)\s*$/u.test(d.slice(0, vt)) || cuoi && (!coTien || +n % 10 || !CO_MON.test(d)) ? so : so + 'k'; })).join('');
}
function wMoney(text) {
  const out = [], t = text.toLowerCase().normalize('NFC');
  // "3tr 30%", "3tr 8 li", "3tr 25/12": số đứng sau không phải phần lẻ của triệu. "bạc S925 900k", "bạc 925 900.000đ": 925 là tuổi bạc, không phải phần đầu của giá
  const re = /(\d+(?:[.,]\d{1,2})?)\s*(?:triệu|trieu|tr|củ)\s*(rưỡi|\d{1,3}(?!\d|[.,]\d|\s*(?:%|phần trăm|phan tram|li|ly|mm|cm|ct|mẫu|chiếc|cái|ngày|h\d|[-:/]\s*\d(?!\d*\s*%))))?(?![\p{L}])|(?<![\p{L}\d]|\d[.,])(\d{1,3}(?:(?<cach>[., ])\d{3})(?:\k<cach>\d{3})*)(?!\d|[.,]\d|\s*k(?![\p{L}\d]))\s*(?:đ|₫|vnđ|vnd|đồng)?|(?<!\d)(\d{2,5})\s*k(?![\p{L}\d])|(?<![\d.])([1-9]\d{5,7})(?!\d)/gu;
  let cuoi = 0; // hết con số tiền trước đó: món đang được nói tới nằm từ đây tới con số này
  for (const m of t.matchAll(re)) {
    const doan = t.slice(cuoi, m.index).split(/[+;\n]|,(?!\d)/).pop(); cuoi = m.index + m[0].length;
    let v = 0;
    if (m[1]) { v = Number(m[1].replace(',', '.')) * 1e6; if (m[2] === 'rưỡi') v += 5e5; else if (m[2]) v += Number(m[2]) * 10 ** (6 - m[2].length); }
    else if (m[3]) v = Number(m[3].replace(/\D/g, '')); else if (m[5]) v = Number(m[5]) * 1000; else v = Number(m[6]);
    v = Math.round(v); if (v < 20000 || v > 5e8) continue;
    const before = t.slice(Math.max(0, m.index - 22), m.index).split(/[,;.\n]|\d/).pop();
    out.push({ v, nhan: /đơn(?: hàng)? (?:từ|trên)|ship|phí|cọc|voucher/.test(before) || out.length && /tặng\s+(?:kèm\s+|thêm\s+)?(?:dây|sợi|hộp|khăn|charm|túi)/.test(before) ? 'bo' : /gốc|niêm yết|cũ|goc|niem yet/.test(before) ? 'goc' : DAU_DAY.test(doan) || out.some(x => x.nhan === 'gia' || x.nhan === 'ban') && /(?<!mặt )dây(?! chuyền)|sợi/.test(before) ? 'day'
      : /(?:giảm|giam|bớt|trừ|off|tiết kiệm)\s*(?:được|ngay|thêm|trực tiếp|tới|đến)?\s*$/.test(before) ? 'bot' : /bán|sale|giảm|còn|khuyến mãi|thu về|thu ve|\bkm\b/.test(before) ? 'ban' : 'gia', tu: m.index, den: cuoi, doan });
  }
  return out;
}
// Nhãn khuyến mãi: [mã, chữ in trên bìa và bài, cách nhận ra, dịp đi kèm, biểu tượng]. Dòng trên thắng dòng dưới.
const NHAN_UU_DAI = [
  ['doi', 'NGÀY ĐÔI', /ngày đôi|ngay doi|double day/, 'double', '🎉'],
  ['bf', 'BLACK FRIDAY', /black ?friday/, 'blackfriday', '🖤'],
  ['flash', 'FLASH SALE', /flash ?sale|giờ vàng|gio vang/, '', '⚡'],
  ['sieu', 'SIÊU KHUYẾN MÃI', /siêu (?:khuyến m[ãạ]i|sale|ưu đãi|giảm giá|km)|sieu (?:khuyen mai|sale)|(?:super|mega|big) ?sale/, '', '🔥'],
  ['trianco', 'TRI ÂN THẦY CÔ', /(?:khuyến mãi|ưu đãi|sale|giảm)[^.\n]*tri ân thầy cô|tri ân thầy cô[^.\n]*(?:khuyến mãi|ưu đãi|sale|giảm|%)/, 'teacher', '💐'],
  ['trian', 'TRI ÂN KHÁCH HÀNG', /tri ân(?! (?:thầy|cô|cha|mẹ|ba|bố))|tri an khach/, 'thanks', '💝'],
  ['taon', 'MÙA TẠ ƠN', /tạ ơn(?! (?:thầy|cô|cha|mẹ|ba|bố|trời|em|anh|vợ|chồng))|thanksgiving/, 'thanksgiving', '🧡'],
  ['khai', 'MỪNG KHAI TRƯƠNG', /khai trương/, '', '🎊'],
  ['sn', 'MỪNG SINH NHẬT OPALINA', /sinh nhật (?:opalina|shop|thương hiệu|cửa hàng)/, '', '🎂'],
  ['hot', 'HOT', /(?<![\p{L}])hot(?![\p{L}])|bán chạy|best ?seller/u, '', '🔥'],
  ['sale', 'SALE', /(?<![\p{L}])sales?(?![\p{L}])|(?<![\p{L}])off(?![\p{L}])|xả hàng|giảm (?:giá|sốc|sâu|còn|\d)|đang giảm|giam gia/u, '', '🔥'],
  ['uudai', 'ƯU ĐÃI ĐẶC BIỆT', /ưu đãi|khuyến m[ãạ]i|khuyen mai|uu dai|(?<![\p{L}])(?:deal|km)(?![\p{L}])/u, '', '🎁'],
];
const nhanUuDai = ma => NHAN_UU_DAI.find(x => x[0] === String(ma || '').replace(/:.*/, ''));
const AN_GIA = /(?:không|ko|bỏ|ẩn|đừng|khỏi)\s*(?:ghi |in |để |hiện |nêu |báo )*giá(?!\s*(?:gốc|niêm|cũ|trị|sốc))/; // “ẩn giá”: khách nhắn hỏi giá
const HUY_UU_DAI = /(?:không|ko|bỏ|hết|ngừng|dừng|tắt|xóa|xoá)\s*(?:có |còn |theo |phần )?(?:sales?|giảm giá|giảm|khuyến m[ãạ]i|ưu đãi|\bkm\b)/;
// "theo giá web", "lấy giá trên web": bỏ mọi giá đã gõ trước đó, lấy giá và mức giảm đang có trên opalina.vn.
const NOI_WEB = '(?:(?:đang )?(?:bán|có) )?(?:(?:trên|của|ở) )?(?:web(?:site)?|opalina\\.vn)(?![\\p{L}])', THEO_WEB = new RegExp('(?<![\\p{L}])(?:theo|lấy|dùng|như|giữ|đúng)\\s+(?:đúng )?(?:giá|sale|mức giảm|giảm giá|ưu đãi)\\s+' + NOI_WEB + '|^\\s*giá\\s+' + NOI_WEB + '[\\s.!]*$', 'u');
// Đọc giá và ưu đãi của MỘT món (hoặc cả dòng, khi dòng chỉ có một món). trongCombo: chữ này là một món đã tách ra từ combo.
function docMotMon(raw, trongCombo = false) {
  // Cả tin chỉ có một số trần và phần trăm ("890 30%", "30% 3600"): số trần tính bằng nghìn đồng.
  const t = String(raw || '').replace(/https?:\/\/\S+/g, ' ').toLowerCase().normalize('NFC').replace(/^\s*(\d{3,5})(?=\s*[-–]?\s+\d{1,2}\s*%\s*$)/, '$1k').replace(/^(\s*\d{1,2}\s*%\s+)(\d{3,5})\s*$/, '$1$2k');
  const o = { huy: HUY_UU_DAI.test(t), ma: '', pct: 0, bot: 0, goc: 0, thu: 0, den: '', roi: false, yeu: false, an: AN_GIA.test(t), kem: null };
  // Dây bán kèm có giá riêng và mức giảm riêng: "+ dây bạc xi bạch kim 550k 30%".
  const tienCua = s => wMoney(s).map(x => trongCombo && x.nhan === 'day' ? { ...x, nhan: 'gia' } : x); let cac = tienCua(t);
  // Chỉ có MỘT giá mà câu nêu từ hai món: "combo mặt dây + dây 2tr150 30%" là giá cả bộ, không phải giá sợi dây. Không có chữ combo mà lại kèm giá gốc thì không đoán.
  const demMon = s => s.split(/[+,&]|(?<![\p{L}])(?:và|với|kèm|cùng)(?![\p{L}])/u).filter(x => CO_MON.test(x)).length, giaBan = cac.filter(x => ['gia', 'ban', 'day'].includes(x.nhan)), mot = giaBan.length === 1 && giaBan[0];
  let khongRo = false;
  if (!trongCombo && mot && demMon(t.slice(0, mot.tu)) > 1) { const cuoi = t.slice(0, cac[0].tu).split(/[+,&]/).pop(); if (mot.nhan === 'day' && CA_BO.test(t)) cac = cac.map(x => x === mot ? { ...x, nhan: 'gia' } : x); else if (!CA_BO.test(t) && DAU_DAY.test(cuoi) && cac.some(x => x.nhan === 'goc')) khongRo = true; }
  const gocDay = !khongRo && mot && mot.nhan === 'day' && cac.includes(mot) ? cac.find(x => x.nhan === 'goc' && x.v > mot.v)?.v || 0 : 0; if (gocDay) cac = cac.filter(x => x.nhan !== 'goc'); // "dây bạc 550k, giá gốc 790k"
  const day = cac.find(x => x.nhan === 'day'), pctDay = day && t.slice(day.den).match(/^[-–(x\s]*(?:(?:đang\s+)?(?:giảm|sale|off)\s*)?(\d{1,2}(?:[.,]\d)?)\s*(?:%|phần trăm|phan tram)/);
  if (day) { const ten = day.doan.replace(/^[^\p{L}\d]*(?:(?:kèm|cộng|thêm|riêng|giá|và|với|phần|còn|có|bán|sale)\s+)*/u, '').replace(/(?:\s*(?:giá|còn|chỉ|bán|sale|giảm|là|:))+\s*$/u, '').trim(), p = pctDay ? Number(pctDay[1].replace(',', '.')) : 0; o.kem = { ten: /^(?:dây|sợi)/.test(ten) ? ten.slice(0, 40).trim() : 'dây kèm theo', thu: day.v, pct: !gocDay && p >= 1 && p <= 90 ? p : 0, ...(gocDay ? { goc: gocDay } : {}) }; if (gocDay && !o.huy) { o.ma = 'sale'; o.yeu = true; } }
  const oDay = pctDay && cac.length > 1 && (t.match(/\d\s*(?:%|phần trăm|phan tram)/g) || []).length > 1 ? [day.den, day.den + pctDay[0].length] : null; // phần trăm này là của dây, không phải của món chính
  const custom = t.match(/nhãn\s*[:“"]\s*([^”"\n,.;]{2,28})/u);
  if (!o.huy) {
    if (custom) o.ma = 'rieng:' + custom[1].trim();
    // Ngày đôi viết kiểu 1-1, 9.9, 12/12: chỉ nhận khi câu đang nói chuyện khuyến mãi, không nhầm ngày đầu năm hay cỡ đá.
    const dd = t.match(/(?<![\d./,-])(\d{1,2})\s*[-./]\s*\1(?![\d./,-]|\s*(?:li|ly|mm|cm|tr|k|%))/), sale = NHAN_UU_DAI.some(x => !['hot', 'trian', 'taon'].includes(x[0]) && x[2].test(t));
    if (!o.ma) { const n = NHAN_UU_DAI.find(x => x[2].test(t)); o.ma = n ? n[0] : ''; o.yeu = o.ma === 'sale' && !/(?<![\p{L}])(?:sales?|off)(?![\p{L}])|xả hàng/u.test(t); }
    if (dd && +dd[1] >= 1 && +dd[1] <= 12 && (o.ma === 'doi' || ['sale', 'uudai', 'sieu', 'flash'].includes(o.ma) && sale && !/tết dương|năm mới/.test(t))) o.ma = 'doi:' + (+dd[1]) + '.' + (+dd[1]);
    // Phần trăm được nhận khi câu có chữ khuyến mãi, HOẶC có giá đi cùng ("3tr 30%", "30% 3tr6"), HOẶC cả tin chỉ có mỗi phần trăm ("30%").
    const coGia = cac.length > 0, chiPct = !t.replace(/\d{1,2}(?:[.,]\d)?\s*(?:%|phần trăm|phan tram)/g, ' ').replace(new RegExp('(?<![\\p{L}])' + MON_RE, 'gu'), ' ').replace(/(?<![\p{L}])(?:còn|lên|xuống|thành|đổi|sửa|thôi|nhé|nha|đi|ạ|em|cho|là|mức)(?![\p{L}])|[-–+.,!:]/gu, ' ').trim();
    for (const m of t.matchAll(/(?<![\d.,])(\d{1,2}(?:[.,]\d)?)\s*(?:%|phần trăm|phan tram)/g)) {
      if (oDay && m.index >= oDay[0] && m.index < oDay[1]) continue;
      const v = Number(m[1].replace(',', '.')), truoc = t.slice(Math.max(0, m.index - 24), m.index), near = truoc + ' ' + t.slice(m.index + m[0].length, m.index + m[0].length + 14);
      if (/(?:bạc|silver|tinh khiết|nguyên chất|hàm lượng|độ bóng|độ tròn|cọc|trả trước|trả góp|phí|vat|thuế|hoa hồng|cotton)[^\d,;]*$/.test(truoc.slice(-14)) || v < 1 || v > 90) continue;
      if (o.ma || coGia || chiPct || /sale|giảm|giam|off|km|khuyến|ưu đãi|deal|chiết khấu|-\s*$/.test(near)) { o.pct = v; break; }
    }
    // Quên gõ dấu %: "3tr giảm 30", "sale 30 3tr6"
    const quen = !o.pct && coGia && t.match(/(?:giảm|giam|sales?|off|km)\s*(\d{1,2})(?!\d)(?=\s*(?:$|[,;]|giá|còn|thu)|\s+\d)(?!\s*[./-]\s*\d)/); if (quen && +quen[1] >= 5 && +quen[1] <= 90) o.pct = +quen[1];
    if (o.pct && !o.ma) { o.ma = 'sale'; o.yeu = true; }
    if (day && cac.length === 1 && o.pct && o.pct === o.kem.pct && (t.match(/\d\s*(?:%|phần trăm|phan tram)/g) || []).length === 1 && t.search(/\d\s*(?:%|phần trăm|phan tram)/) > day.tu) o.pct = 0; // dòng chỉ nói về sợi dây: mức giảm này là của dây
  }
  const all = cac, pick = k => { const v = [...new Set(all.filter(x => x.nhan === k).map(x => x.v))]; if (v.length > 1) o.roi = true; return v[0] || 0; };
  let goc = pick('goc'), ban = pick('ban'), gia = pick('gia'), bot = pick('bot');
  // "giảm 3tr" đứng một mình với phần trăm là giá thu về, không phải số tiền được giảm
  if (bot && o.pct && !goc && !ban && !gia) { gia = bot; bot = 0; }
  if (!goc && gia && ban && gia !== ban) { goc = Math.max(gia, ban); ban = Math.min(gia, ban); gia = 0; }
  if (goc && gia && !ban) { ban = gia; gia = 0; }
  if (goc && ban) { o.goc = goc; o.thu = ban; if (ban >= goc) o.roi = true; }
  else o.thu = ban || gia || goc; // một giá duy nhất luôn là giá thu về
  o.chiGoc = !!goc && !ban && !gia; // chỉ nhắc giá gốc: ghép với giá bán đã gõ trước đó, chưa có thì hiểu là giá bán
  o.bot = bot; if (o.goc) { o.go = o.pct; o.pct = o.bot = 0; } // go: phần trăm gõ kèm hai giá, chỉ để đối chiếu
  const den = t.match(/(?:đến|tới|hết|den|het)\s*(?:hết\s*)?(?:ngày\s*)?(\d{1,2})\s*[./-]\s*(\d{1,2})(?![\d%])/);
  if (den && +den[1] >= 1 && +den[1] <= 31 && +den[2] >= 1 && +den[2] <= 12) o.den = String(+den[1]).padStart(2, '0') + '/' + String(+den[2]).padStart(2, '0');
  if ((o.goc || o.bot) && !o.ma && !o.huy) { o.ma = 'sale'; o.yeu = true; }
  o.nguyen = !o.pct && !o.bot && !o.goc && /nguyên giá/.test(t); o.loai = loaiMon(t); o.ten = o.loai && cac[0] ? tenMon(t.slice(0, cac[0].tu)) : ''; o.caBo = CA_BO.test(t); o.giaBo = giaBan.length === 1 && GIA_BO.test(t.slice(0, giaBan[0].tu)); o.boDay = BO_DAY.test(t); o.le = BAN_LE.test(t) && !COMBO.test(t.replace(new RegExp(BAN_LE.source, 'gu'), ' '));
  // Một giá cho cả bộ: "combo nhẫn và bông tai 1tr8 30%", "nhẫn + bông tai 1tr8".
  const dau = cac[0] ? t.slice(0, cac[0].tu) : t, so = +(t.match(/combo\s*(\d)\s*món/)?.[1] || 0) || demMon(dau);
  if (!trongCombo && !o.le && (COMBO.test(t) || (dau.includes('+') || CA_BO.test(t)) && so > 1 && o.thu)) { o.combo = true; o.soMon = so > 1 ? so : 0; }
  if (khongRo) { o.roi = true; o.kem = null; o.thu = o.goc = o.pct = o.bot = 0; }
  o.web = !trongCombo && !o.thu && !o.roi && !o.an && THEO_WEB.test(t); if (o.web && o.yeu && !o.pct && !o.bot) { o.ma = ''; o.yeu = false; } // "theo giảm giá trên web": chưa phải nhãn anh đặt
  return o.huy || o.ma || o.thu || o.roi || o.an || o.kem || o.le || o.web ? o : null;
}
// ---- Combo ----
const DAU_TIN = '(?:(?:kèm|cộng|thêm|riêng|giá|và|với|cùng|phần|còn|có|bán|sale|combo|tặng)\\s+)*';
// Tên gọn của món để in: "Mặt dây hình vỏ ốc", "Dây bạc xi bạch kim". Không chứa chữ số nên không lẫn với giá khi đọc lại.
function tenMon(chu) {
  const m = CO_MON.exec(chu), day = m && loaiMon(chu) === 'day'; let s = (m ? chu.slice(m.index) : chu).split(/\d|[^\p{L}\s]/u)[0].trim();
  if (!m) s = s.replace(new RegExp('^' + DAU_TIN, 'u'), '');
  s = s.replace(/\s+(?:giá|gốc|niêm yết|còn|chỉ|bán|sale|giảm|là|nguyên|khoảng|size|cỡ|li|kích thước|combo|tổng|trọn bộ)(?![\p{L}]).*$/u, ''); if (!day) s = s.replace(/\s+(?:bạc|chất liệu|đính|màu|xi|mạ|đang|cho|tặng|dành|s)(?![\p{L}]).*$/u, '');
  if (!m && !/^\p{L}[\p{L} ]{2,}$/u.test(s) || !m && /(?<![\p{L}])(?:giá|sale|hot|flash|khuyến|ưu đãi|giảm|ngày|đến|combo|bộ|mẫu|còn|chỉ|bán|sốc)(?![\p{L}])/u.test(s)) return '';
  const tu = s.split(/\s+/); while (tu.join(' ').length > 40) tu.pop(); s = tu.join(' '); s = { 'mặt': 'mặt dây', 'bông': 'bông tai', 'khuyên': 'khuyên tai' }[s] || s; return s ? s[0].toUpperCase() + s.slice(1) : '';
}
const PCT_SAU = /^[-–(x\s]*(?:(?:đang\s+)?(?:giảm|sale|off)\s*)?(\d{1,2}(?:[.,]\d)?)\s*(?:%|phần trăm|phan tram)\)?/;
const gocMon = m => m.goc > m.thu ? m.goc : m.pct ? giaNiemYet(m.thu, m.pct) : m.bot ? m.thu + m.bot : 0;
// Tách một dòng có nhiều món, mỗi món một giá. Trả { mon, tong } nếu là combo, { le: true } nếu chỉ liệt kê giá lẻ của nhiều mẫu, null nếu dòng chỉ có một món.
function tachCombo(goc) {
  let t = goc, tong = null; const dem = x => x.nhan !== 'bo' && x.nhan !== 'bot';
  // Giá chốt cho cả combo ghi kèm giá từng món: "mặt 1tr6, dây 550k, combo 2tr", "… = 2tr150".
  let cac = wMoney(t).filter(dem); const TONG = /(?:=|(?<![\p{L}])(?:combo|trọn bộ|nguyên bộ|cả bộ|cả (?:2|3|4|hai|ba|bốn)(?: món)?|tổng(?: cộng)?|mua chung))[^\d+]{0,30}$|(?<![\p{L}])(?:set|bộ|tất cả|(?:2|3|hai|ba) món)\s*(?:(?:giá|còn|chỉ|là)\s*)*:?\s*$/u;
  for (let i = cac.length - 1; i >= 0 && cac.length > 1; i--) {
    const x = cac[i], truoc = t.slice(i ? cac[i - 1].den : 0, x.tu), m = TONG.exec(truoc) || (i > 1 && i === cac.length - 1 && x.v > cac[i - 1].v && cac[i - 1].nhan !== 'goc' ? /(?<![\p{L}])(?:chỉ\s+)?(?:còn|chỉ|lấy|tính)\s*$/u.exec(truoc) : null), sau = t.slice(x.den), p = sau.match(PCT_SAU), con = p ? sau.slice(p[0].length) : sau; if (!m) continue;
    // Giá cả bộ đứng đầu câu: "trọn bộ 2tr, dây 600", "combo 2tr, dây 600k". Có dấu + ("combo 1tr6 30% + dây 550k") hoặc "combo" kèm mức giảm thì 1tr6 là giá món đầu.
    const boTruoc = !i && cac.length === 2 && /^["“”`')\s]*(?:[(,;./·|\n–-]|mà|trong đó|riêng)/u.test(con) && !CO_MON.test(truoc) && (!/com ?bo/u.test(m[0]) || !/%|phần trăm|phan tram/.test(t));
    if (/^\s*[+&]/.test(con) || !i && !boTruoc && (!/^\s*[(:,;]/.test(con) || cac.length < 3)) continue;
    if (x.nhan === 'goc' && !cac[i + 1]) continue;
    const con2 = x.nhan === 'goc' && cac[i + 1]; // "trọn bộ giá gốc 3tr còn 2tr"
    tong = con2 ? { thu: con2.v, goc: x.v, pct: 0, bot: 0 } : { thu: x.v, pct: p ? Number(p[1].replace(',', '.')) : 0, goc: 0, bot: 0 };
    const tu = (i ? cac[i - 1].den : 0) + m.index; t = t.slice(0, tu) + ' , ' + (con2 ? t.slice(con2.den) : con); break;
  }
  cac = wMoney(t).filter(dem); if (!cac.length) return null;
  const BAT_DAU = new RegExp('([+&,;\\n(]|(?<![\\p{L}])(?:và|kèm|cộng|với|cùng|thêm)(?![\\p{L}]))[\\s*•-]*' + DAU_TIN + '(?=' + MON_RE + ')|[+]', 'u'), cat = [0]; let chac = COMBO.test(goc) || !!tong;
  for (let i = 1; i < cac.length; i++) {
    const a = cac[i - 1].den, m = BAT_DAU.exec(t.slice(a, cac[i].tu)); if (!m) continue;
    if (!cac.some(x => x.tu >= cat[cat.length - 1] && x.den <= a && x.nhan !== 'goc')) continue; // mới có giá gốc, chưa hết món
    cat.push(a + m.index); if (!/^[,;\n(]/.test(m[0])) chac = true;
  }
  if (cat.length < 2 && !tong) return null;
  const doan = cat.map((a, i) => t.slice(a, cat[i + 1] ?? t.length)), mon = doan.map(d => { const o = docMotMon(d.replace(/^[^\p{L}\d]+/u, ''), true) || {}, dau = wMoney(d).find(dem); return { ten: tenMon(d.slice(0, dau ? dau.tu : d.length).replace(/^[^\p{L}]+/u, '')), loai: loaiMon(d), thu: o.thu || 0, pct: o.goc ? 0 : o.pct || 0, bot: o.goc ? 0 : o.bot || 0, goc: o.goc || 0, nguyen: /nguyên giá|giá gốc\s*$/.test(d.trim()), roi: !!o.roi }; }).filter(x => x.thu);
  if (!mon.length || mon.length < 2 && !tong) return null;
  if (mon.length === 1) { const d = t.slice(0, wMoney(t).find(dem).tu).split(/[+&;\n]|,(?!\d)|(?<![\p{L}])(?:và|kèm|với|cùng)(?![\p{L}])/u).filter(x => CO_MON.test(x)).pop(); if (d) Object.assign(mon[0], { ten: tenMon(d.replace(/^[^\p{L}]+/u, '')), loai: loaiMon(d) }); } // "mặt dây vỏ ốc + dây bạc 600k, trọn bộ 2tr": 600k là giá dây
  if (mon.some(x => x.loai === 'mat') && !mon.some(x => x.loai === 'day')) for (const x of mon) if (x.loai === 'co') { x.loai = 'day'; break; } // "mặt dây 1tr6 + dây chuyền bạc 550k": đây là sợi dây của mặt
  const co = k => mon.some(x => x.loai === k), haiMon = co('day') && mon.length === 2 && (co('mat') || mon.some(x => !x.loai)); // mặt dây và sợi dây luôn bán thành bộ
  if (mon.some(x => x.roi) || !chac && !haiMon) return { le: true };
  // Cả dòng chỉ có một mức giảm, ghi ở đầu câu, ở cuối câu hoặc nói rõ cho cả bộ: mọi món cùng giảm. "mặt 1tr6 30% + dây 550k" thì chỉ mặt giảm.
  const giam = mon.filter(x => x.pct || x.bot || x.goc), p = giam.length === 1 && giam[0].pct, viTri = p ? t.search(/\d\s*(?:%|phần trăm|phan tram)/) : -1, monDau = CO_MON.exec(t);
  if (p && (giam[0] === mon[mon.length - 1] || viTri < cac[0].tu && (!monDau || viTri < monDau.index) || /mỗi món|(?<![\p{L}])đều|cả (?:hai|2|3|ba|combo|bộ)|toàn bộ|tất cả/u.test(t))) for (const x of mon) if (!x.nguyen) x.pct = p;
  return { mon: [...mon.filter(x => x.loai !== 'day'), ...mon.filter(x => x.loai === 'day')].map(({ nguyen, roi, ...x }) => x), tong, nguyen: mon.some(x => x.nguyen) };
}
// Đọc một dòng ghi chú. Trả null nếu dòng không nói gì về giá hay ưu đãi. mon = các món của combo, thu khi đó là tổng.
function docDongGia(tho) {
  const raw = chuanGia(String(tho || '').replace(/https?:\/\/\S+/g, ' '));
  const o = docMotMon(raw); if (!o || o.an) return o;
  const c = tachCombo(raw); if (!c) return o;
  if (c.le || o.le) return { ...o, roi: true, nhieuMon: true, kem: null, thu: 0, goc: 0, pct: 0, bot: 0 };
  if (o.huy) for (const x of [...c.mon, c.tong || {}]) x.pct = x.bot = x.goc = 0;
  if (!o.huy && !o.ma && [...c.mon, c.tong || {}].some(x => x.pct || x.bot || x.goc)) { o.ma = 'sale'; o.yeu = true; }
  // "dây 600, trọn bộ 2tr": mới nêu giá MỘT món và giá cả bộ. Đây là câu sửa vào combo đang có (mot = món được sửa), không phải một combo chỉ còn một món.
  if (c.mon.length < 2) return { ...o, roi: false, kem: null, go: 0, chiGoc: false, combo: true, mon: null, mot: { ...c.mon[0], nguyen: c.nguyen }, loai: '', ten: '', ...c.tong };
  return { ...o, roi: false, kem: null, goc: 0, pct: 0, bot: 0, go: 0, chiGoc: false, combo: true, mon: c.mon, tong: c.tong, nguyen: c.nguyen, them: /(?:giảm|bớt|trừ)\s+(?:thêm|tiếp)/.test(raw), thu: c.mon.reduce((s, x) => s + x.thu, 0) };
}
// Ghi chú → từng dòng. Dòng bắt đầu bằng dấu +, và các dòng nằm dưới chữ "combo" thuộc cùng một combo nên được nối lại.
// Tên món một dòng, giá xuống dòng dưới, từ hai món trở lên: kéo giá lên cùng dòng với tên món.
function noiGiaXuongDong(cac) {
  const tien = d => wMoney(chuanGia(d)).length > 0, mon = d => loaiMon(d.toLowerCase().normalize('NFC')), cap = i => mon(cac[i]) && !tien(cac[i]) && cac[i + 1] !== undefined && tien(cac[i + 1]) && !mon(cac[i + 1]) && /^[-–•*\s(]*(?:(?:giá|chỉ|còn|sale|giảm)\s*:?\s*)*\d/iu.test(cac[i + 1]);
  const dau = cac.map((_, i) => i).filter(cap); if (new Set(dau.map(i => mon(cac[i]))).size < 2) return cac;
  return cac.flatMap((d, i) => dau.includes(i) ? [d + ' ' + cac[i + 1]] : dau.includes(i - 1) ? [] : [d]);
}
function dongGhiChu(notes) {
  const ra = []; let trongCombo = false;
  for (const tho of noiGiaXuongDong((Array.isArray(notes) ? notes.join('\n') : String(notes || '')).split('\n').map(s => chuanMon(s).trim()).filter(Boolean))) {
    const d = tho.trim(); if (!d) continue; const t = d.toLowerCase().normalize('NFC'), gia = wMoney(chuanGia(t)).length > 0 || trongCombo && wMoney(chuanGia('combo + ' + t)).length > 0, truoc = ra[ra.length - 1];
    const danhSach = trongCombo && gia && new RegExp('^(?:[-*•▪️\\s]|\\d[.)])*' + MON_RE, 'u').test(t);
    if (truoc !== undefined && gia && (/^[+&]/.test(d) || /[+&]\s*$/.test(truoc) || danhSach)) { ra[ra.length - 1] = truoc.replace(/\s*[+&:]\s*$/, '') + (danhSach && !wMoney(truoc.toLowerCase()).length ? ' ' : ' + ') + d.replace(/^(?:[-*•▪️+&\s]|\d[.)]\s)+/u, ''); continue; }
    trongCombo = COMBO.test(t) && !gia && !BAN_LE.test(t); ra.push(d);
  }
  return ra;
}
// Các dòng gõ sau dòng combo sửa vào đúng món: có tên món thì sửa món đó, chỉ có phần trăm thì mọi món, chỉ có số tiền thì là giá cả combo hoặc giá món chính, tùy số nào gần hơn.
const ganTong = (mon, v) => { const s = mon.reduce((a, x) => a + x.thu, 0); return Math.abs(v - s) < Math.abs(v - mon[0].thu); };
function suaCombo(goc, sau) {
  const mon = goc.mon.map(x => ({ ...x })); let tong = goc.tong ? { ...goc.tong } : null;
  const dat = (m, x) => { if (x.thu) { m.thu = x.thu; delete m.web; } if (x.goc || x.pct || x.bot || x.nguyen) Object.assign(m, { goc: x.goc || 0, pct: x.pct || 0, bot: x.bot || 0 }); };
  for (const x of sau) {
    if (x.huy) { for (const m of mon) m.goc = m.pct = m.bot = 0; if (tong) tong.goc = tong.pct = tong.bot = 0; }
    if (x.mot) { // sửa món được nêu tên rồi đặt giá cả bộ; món chưa có trong combo thì thêm vào
      const { mot } = x, m = mot.loai ? mon.find(y => y.loai === mot.loai) || mot.loai === 'co' && mon.find(y => y.loai === 'day') || mon.find(y => !y.loai && mot.loai !== 'day') : mon[0];
      if (m) dat(m, mot); else if (mot.loai === 'day') mon.push({ ...mot }); else mon.splice(mon.length - (mon[mon.length - 1].loai === 'day'), 0, { ...mot });
      tong = { thu: x.thu, goc: x.goc, pct: x.pct, bot: x.bot }; continue;
    }
    if (x.kem) { const m = mon.find(y => y.loai === 'day'); if (m) { dat(m, { ...x.kem, nguyen: x.nguyen }); tong = null; } else { mon.push({ ...x.kem, ten: hoa(x.kem.ten), loai: 'day', bot: 0, goc: x.kem.goc || 0 }); tong = null; } }
    const k = x.loai && !x.combo && !x.giaBo && (mon.find(m => m.loai === x.loai) || x.loai === 'co' && mon.find(m => m.loai === 'day'));
    if (x.chiGoc) { const s = tong?.thu || mon.reduce((a, m) => a + m.thu, 0); if (k && x.thu > k.thu) Object.assign(k, { goc: x.thu, pct: 0, bot: 0 }); else if (x.thu > s) tong = { thu: s, goc: x.thu, pct: 0, bot: 0 }; }
    else if (x.thu) { if (k) { dat(k, x); tong = null; } else if (x.combo || x.caBo || ganTong(mon, x.thu)) tong = { thu: x.thu, goc: x.goc || 0, pct: x.pct || 0, bot: x.bot || 0 }; else { dat(mon[0], x); tong = null; } }
    else if (x.pct) { if (k) dat(k, x); else for (const m of mon) dat(m, x); if (tong) Object.assign(tong, { goc: 0, bot: 0, pct: k ? 0 : x.pct }); }
    else if (x.bot) { if (k) dat(k, x); else { const s = tong?.thu || mon.reduce((a, m) => a + m.thu, 0); tong = { thu: s, goc: s + x.bot, pct: 0, bot: 0 }; } }
  }
  return { mon, tong };
}
const hoa = s => s ? s[0].toUpperCase() + s.slice(1) : '';
// Cộng các món thành con số in ra. Giá chốt riêng cho combo (tong) thì in giá đó, giá gốc vẫn là tổng giá gốc các món.
function congCombo(r, mon, tong, ghiChu) {
  const S = mon.reduce((a, x) => a + x.thu, 0); if (tong && tong.thu === S && !tong.goc && !tong.bot) { if (tong.pct) for (const x of mon) { x.pct = tong.pct; x.goc = x.bot = 0; } tong = null; }
  const co = new Set(mon.map(x => x.loai).filter(Boolean)), thuTu = ['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu'], la = ghiChu.map(d => d.toLowerCase().normalize('NFC')).filter(d => CO_MON.test(d) && !co.has(loaiMon(d)));
  r.mon = mon.map((x, i) => { const ten = x.ten || (!i && la.length ? tenMon(la[0]) : '') || (!i && mon.some(y => y.loai === 'day') ? 'Mặt dây' : '') || 'Món thứ ' + (thuTu[i] || 'khác'), g = gocMon(x); return { ten, loai: x.loai || loaiMon(ten.toLowerCase()), thu: x.thu, goc: g > x.thu ? g : 0, pct: x.pct || 0, giam: x.pct || (x.web ? mucWeb : mucGiam)(g, x.thu), ...(x.web ? { web: true } : {}) }; });
  const G = r.mon.reduce((a, x) => a + (x.goc || x.thu), 0); r.combo = true; r.soMon = r.mon.length > 1 ? r.mon.length : 0; r.bot = 0;
  if (tong) { r.tong = tong; r.thu = tong.thu; r.pct = tong.pct; r.goc = gocMon(tong) || (r.mon.length > 1 ? G : 0); if (r.mon.length > 1 && r.thu > S) r.nhac.push('Giá combo ' + tien(r.thu) + ' cao hơn mua lẻ từng món (' + tien(S) + '). Kiểm lại giá combo.'); }
  else { r.thu = S; r.goc = G; r.pct = r.mon.every(x => x.pct && x.pct === r.mon[0].pct) ? r.mon[0].pct : 0; }
}
// Đọc mọi ghi chú, dòng sau thắng dòng trước. sp = sản phẩm khớp trên web {price, regular} (có thể thiếu).
// Trả { ma, ten, icon, dip, thu, goc, giam, tiet_kiem, to, den, pct, bot, tuWeb, maWeb, nhac[] }; giam = 0 nghĩa là không in phần trăm, to = con số in to (tien | pct).
// Không gõ giá thì lấy giá trên web, web đang giảm thì giá gốc, mức giảm và nhãn SALE theo luôn (anh Thái, 16:02 ngày 26/12/2026: không phải gõ lại). maWeb = nhãn này do web đang giảm mà có:
// không ghi vào ghi chú (dongUuDai), nên web hết giảm thì nhãn tự mất. "bỏ sale" thì bài chỉ in giá bán, không nhắc giảm.
function docUuDai(notes, sp = null) {
  const ghiChu = dongGhiChu(notes), nhac = []; let lines = ghiChu.map((d, i) => { const x = docDongGia(d); return x && { ...x, i }; }).filter(Boolean).reverse(), laLe = false;
  const truoc = x => docUuDai(ghiChu.slice(0, x.i), sp), giaCua = m => ({ ten: m.ten || '', loai: m.loai || '', thu: m.thu, goc: m.pct ? 0 : m.goc || 0, pct: m.pct || 0, bot: 0, ...(m.web || m.tuWeb ? { web: true } : {}) });
  const thieuMon = (m, bo) => nhac.push('Mới có giá ' + (m.ten || 'một món').toLowerCase() + ' ' + tien(m.thu) + ' và giá trọn bộ ' + tien(bo) + ' nên bài chỉ in giá trọn bộ. Muốn in giá từng món thì gõ đủ các món, ví dụ: mặt dây 1tr6 + dây 600k, trọn bộ 2tr');
  const iWeb = lines.findIndex(x => x.web); if (iWeb >= 0) { lines = lines.slice(0, iWeb + 1); if (!lines.slice(0, iWeb).some(x => x.thu) && !sp?.price) nhac.push('Bài chưa khớp sản phẩm nào trên opalina.vn nên chưa lấy được giá web. Gõ giá, ví dụ: 3tr 30%'); }
  const iLe = lines.findIndex(x => x.le), iBo = lines.findIndex(x => x.mon || x.thu && !x.kem && !x.le && (x.mot || x.combo || x.caBo));
  // Giá cả bộ gõ khi đã biết giá từng món ("dây 600" rồi "trọn bộ 2tr", hoặc cả hai trên một dòng): ghép lại cho đủ món, không để rơi món nào.
  if (iBo >= 0 && !lines[iBo].mon && !(iLe >= 0 && iLe < iBo)) {
    const bo = lines[iBo], u0 = truoc(bo), { mot } = bo; let mon = u0.an ? null : u0.mon?.map(giaCua);
    if (!mon && mot && !u0.an && !u0.combo && !u0.tu) { // mới biết giá một món khác: "1tr6 30%" rồi "dây 600, trọn bộ 2tr"
      const cu = lines.slice(iBo + 1), kem = cu.find(x => x.kem)?.kem, gia = cu.find(x => x.thu);
      if (mot.loai === 'day') { if (u0.thu && !(kem && u0.thu === kem.thu)) mon = [giaCua({ ...u0, ten: gia?.ten, loai: gia?.loai })]; }
      else if (kem && (!u0.thu || u0.thu === kem.thu)) mon = [{ ...giaCua(kem), ten: hoa(kem.ten), loai: 'day' }];
      else if (u0.thu && mot.loai && gia?.loai && gia.loai !== mot.loai) mon = [giaCua({ ...u0, ten: gia.ten, loai: gia.loai })];
    }
    if (mon) lines[iBo] = { ...bo, ...suaCombo({ mon, tong: null }, [bo]), mot: null, combo: true };
    else if (mot) thieuMon(mot, bo.thu);
  }
  // "bán lẻ", "bỏ combo": từ combo quay về một món (món được nêu tên, không thì món chính).
  const iMon = lines.findIndex(x => x.mon);
  if (iLe >= 0 && !(iMon >= 0 && iMon < iLe)) { laLe = true;
    const { mon } = truoc(lines[iLe]), m = mon && (!lines[iLe].boDay && mon.find(y => y.loai && y.loai === lines[iLe].loai) || mon[0]), trong = { mon: null, mot: null, tong: null, kem: null, combo: false, caBo: false, roi: false, an: false, chiGoc: false, thu: 0, goc: 0, pct: 0, bot: 0 };
    lines = m ? [...lines.slice(0, iLe + 1), { ma: '', den: '', loai: '', ten: '', ...trong, ...giaCua(m), loai: '', web: false }, ...lines.slice(iLe + 1).map(x => ({ ...x, ...trong }))] : lines = lines.map((x, i) => { if (i < iLe || !(x.mon || x.kem || x.combo)) return x; const m = x.mon && (!lines[iLe].boDay && x.mon.find(y => y.loai && y.loai === lines[iLe].loai) || x.mon[0]); return m ? { ...x, mon: null, tong: null, combo: false, thu: m.thu, goc: m.goc, pct: m.pct, bot: m.bot } : { ...x, kem: null, combo: false }; }); }
  const cut = lines.findIndex(x => x.huy), live = cut < 0 ? lines : lines.slice(0, cut); // "bỏ sale" xóa mọi ưu đãi gõ trước đó, giá vẫn giữ
  // Dòng chỉ có giá gốc đi với giá bán đang có thì thành giá gốc của giá đó ("giá gốc 4tr2" sau "3tr 30%").
  for (const x of lines) if (x.chiGoc) { const g = lines.find(y => y !== x && y.thu && !y.chiGoc); if (g && g.thu < x.thu) { x.goc = x.thu; x.thu = 0; x.pct = x.bot = 0; if (!x.ma) { x.ma = 'sale'; x.yeu = true; } } }
  const price = lines.find(x => x.thu || x.roi || x.an) || null, num = live.find(x => x.pct || x.bot || x.goc) || null, nhan = live.find(x => x.ma && !x.yeu) || live.find(x => x.ma) || null;
  const r = { ma: '', ten: '', icon: '', dip: '', thu: 0, goc: 0, giam: 0, tiet_kiem: 0, den: '', pct: 0, bot: 0, tuWeb: false, tu: false, an: false, to: '', luat: LUAT_GIA, nhac };
  if (nhan) { ganNhan(r, nhan); r.den = live.find(x => x.den)?.den || ''; }
  if (laLe) r.le = true;
  const cMon = laLe ? -1 : lines.findIndex(x => x.mon), iKem = lines.findIndex(x => x.kem), giaBo = (price?.combo || price?.caBo) && !price.kem && (lines.indexOf(price) < iKem || !price.loai || price.soMon > 1), coKem = giaBo ? null : lines[iKem]?.kem; // số kia đã là giá cả bộ thì không cộng thêm giá sợi dây vào nữa
  if (giaBo && iKem >= 0 && cMon < 0 && !laLe) { r.combo = true; thieuMon(lines[iKem].kem, price.thu); }
  if (price?.an) { r.an = true; return r; }
  const haiMau = cMon < 0 && price?.thu && price.loai && price.loai !== 'day' && !price.combo && lines.slice(lines.indexOf(price) + 1).some(x => x.thu && !x.combo && x.loai && x.loai !== price.loai && !(x.loai === 'day' || x.loai === 'mat' && price.loai === 'co')); // hai dòng, hai loại trang sức, hai giá
  if (price?.nhieuMon || haiMau) { nhac.push('Ghi chú có nhiều giá của nhiều món nên chưa in giá. Bán theo combo thì nối bằng dấu +, ví dụ: nhẫn 1tr 30% + bông tai 800k 30%. Bán lẻ thì gõ giá của một mẫu, ví dụ: 1tr 30%'); return r; }
  if (price?.roi || num?.roi) { nhac.push('Ghi chú có nhiều giá khác nhau nên chưa in giá. Gõ lại một dòng rõ ràng, ví dụ: 3tr 30%'); return r; }
  const boGiam = cut >= 0 && (!r.ma || r.ma === 'hot'), nhanWeb = () => { if (!r.ma) { ganNhan(r, { ma: 'sale' }); r.maWeb = true; r.den = live.find(x => x.den)?.den || ''; } };
  const vuot = v => { if (v > 50) nhac.push('Mức giảm ' + v + '% vượt trần 50% của khuyến mãi thông thường. Kiểm lại trước khi đăng.'); };
  const chot = () => {
    if (r.goc > r.thu) { r.tiet_kiem = r.goc - r.thu; r.giam = r.pct || mucGiam(r.goc, r.thu); r.to = inTo(r); vuot(Math.max(r.giam, ...r.mon.map(x => x.giam))); } else r.goc = 0;
    const chinh = r.mon[0]; if (chinh.web && chinh.goc > chinh.thu && r.tiet_kiem > 0) nhanWeb();
    if (!chinh.web && sp?.price && Number(sp.price) !== chinh.thu) nhac.push('Web đang bán mẫu này ' + tien(sp.price) + ', bài ghi ' + tien(chinh.thu) + ' cho ' + chinh.ten.toLowerCase() + '. Sửa giá trên web cho khớp vì khách sẽ bấm vào link.');
    return r;
  };
  if (cMon >= 0) {
    const L = lines[cMon]; if (L.i && !L.huy && !L.nguyen && L.mon.length > 1 && ![...L.mon, L.tong || {}].some(x => x.pct || x.bot || x.goc)) { // gõ lại giá mà không nhắc mức giảm thì giữ mức giảm đang có, như bài một món
      const cu = truoc(L).mon || []; for (const x of L.mon) { const c = x.loai && cu.find(y => y.loai === x.loai); if (c?.pct) x.pct = c.pct; else if (c?.goc > x.thu) x.goc = c.goc; if (c && (x.pct || x.goc) && !r.ma) { const n = lines.slice(cMon).find(y => y.ma); if (n) ganNhan(r, n); } }
    }
    const { mon, tong } = suaCombo(lines[cMon], lines.slice(0, cMon).reverse()); congCombo(r, mon, tong, ghiChu);
    if (lines[cMon].them && !tong) nhac.push('Chưa tính phần giảm thêm khi mua cả bộ. Gõ giá trọn bộ là xong, ví dụ: combo ' + tien(Math.round(r.thu * .95 / 1e4) * 1e4));
    return chot(); }
  r.thu = price?.thu || 0; let banDay = false;
  if (coKem) {
    const sauKem = lines.slice(0, iKem).find(x => x.pct && !x.thu && !x.loai), p = !live.some(x => x.kem === coKem) ? 0 : sauKem ? sauKem.pct : coKem.pct;
    // Cả ghi chú chỉ bán sợi dây, không có món nào khác: giá dây chính là giá của mẫu.
    if (!r.thu && !sp?.price && !/mặt|nhẫn|bông|hoa tai|khuyên|lắc|vòng|charm|chuỗi/.test((Array.isArray(notes) ? notes.join(' ') : String(notes || '')).toLowerCase().normalize('NFC'))) { r.thu = coKem.thu; banDay = true; }
    else r.kem = { ten: coKem.ten[0].toUpperCase() + coKem.ten.slice(1), thu: coKem.thu, pct: p, goc: p ? giaNiemYet(coKem.thu, p) : live.some(x => x.kem === coKem) && coKem.goc || 0 };
  }
  if (!r.thu && sp?.price) { r.thu = Number(sp.price); r.tuWeb = true; r.tu = !!sp.range; if (sp.ghi) r.ghi = sp.ghi; if (Number(sp.regular) > r.thu && !boGiam) r.goc = Number(sp.regular); }
  // Gõ đúng bằng giá đang bán trên web mà không nói gì về mức giảm: vẫn là mức giảm của web.
  else if (r.thu && r.thu === Number(sp?.price) && Number(sp.regular) > r.thu && !sp.range && !num && !boGiam && !r.kem && !price.kem && !price.combo && !price.caBo && !price.nguyen && !laLe && !banDay) { r.goc = Number(sp.regular); r.gocWeb = true; if (sp.ghi) r.ghi = sp.ghi; }
  if (iWeb >= 0 && (!r.thu || r.tuWeb)) r.theoWeb = true;
  if (banDay && !num && (coKem.pct || coKem.goc) && live.some(x => x.kem === coKem)) { r.pct = coKem.pct; r.goc = r.pct ? giaNiemYet(r.thu, r.pct) : coKem.goc; }
  if (r.kem && (!r.thu || r.tuWeb && r.kem.thu >= r.thu)) nhac.push('Đang hiểu ' + tien(r.kem.thu) + ' là giá riêng của ' + r.kem.ten.toLowerCase() + '. Nếu là giá trọn bộ thì gõ: combo ' + tien(r.kem.thu) + (r.kem.pct ? ' ' + chuPct(r.kem.pct) : ''));
  if (num) {
    r.pct = num.pct; r.bot = num.bot;
    if (num.goc) r.goc = num.goc; else if (r.thu) r.goc = num.pct ? giaNiemYet(r.thu, num.pct) : r.thu + num.bot;
    else nhac.push('Có mức giảm nhưng chưa có giá nên chưa in con số nào. Gõ thêm giá thu về, ví dụ: 3tr');
  }
  if (r.goc > r.thu && r.thu) {
    const theoWeb = !num && (r.tuWeb || r.gocWeb); r.tiet_kiem = r.goc - r.thu; r.giam = r.pct || (theoWeb ? mucWeb : mucGiam)(r.goc, r.thu); if (theoWeb && !r.kem) nhanWeb();
    // Gõ đủ ba số mà không khớp nhau: chỉ in tiền, không in phần trăm sai.
    if (num?.go && Math.abs((r.goc - r.thu) * 100 / r.goc - num.go) >= 1) { nhac.push(tien(r.goc) + ' còn ' + tien(r.thu) + ' là giảm ' + r.giam + '%, không phải ' + chuPct(num.go) + ', nên bài chỉ in số tiền tiết kiệm. Muốn in đúng ' + chuPct(num.go) + ' thì gõ: ' + tien(r.thu) + ' ' + chuPct(num.go)); r.giam = 0; r.lech = num.go; }
    r.to = inTo(r);
    if (r.giam > 50) nhac.push('Mức giảm ' + r.giam + '% vượt trần 50% của khuyến mãi thông thường. Kiểm lại trước khi đăng.');
  } else r.goc = 0;
  if (r.kem && r.thu) { // giá món chính và giá sợi dây nằm ở hai dòng khác nhau (hoặc giá món chính lấy từ web)
    const { kem } = r, chinh = lines.find(x => x.thu && x.loai && x.loai !== 'day'); delete r.kem; delete r.ghi;
    congCombo(r, [{ ten: chinh?.ten || '', loai: chinh?.loai || '', thu: r.thu, goc: r.goc, pct: r.pct, bot: r.bot, ...(r.tuWeb ? { web: true } : {}) }, { ten: kem.ten, loai: 'day', thu: kem.thu, goc: kem.pct ? 0 : kem.goc, pct: kem.pct, bot: 0 }], null, ghiChu); r.tiet_kiem = r.giam = 0; return chot();
  }
  const laCombo = !laLe && price?.thu && (price.combo ? price : !price.loai && lines.slice(lines.indexOf(price) + 1).find(x => x.combo)); if (laCombo) { r.combo = true; r.soMon = laCombo.soMon || lines.find(x => x.combo && x.soMon)?.soMon || 0; } // một giá cho cả combo; gõ lại "2tr" thì vẫn là combo
  if (!r.combo && !laLe && !r.tuWeb && price?.thu && (price.caBo || !price.loai && lines.slice(lines.indexOf(price) + 1).some(x => x.caBo && x.thu))) r.bo = true; // "trọn bộ 2tr": nhớ đây là giá cả bộ để giá sợi dây gõ sau không cộng thêm vào
  if (!r.tuWeb && sp?.price && r.thu && Number(sp.price) !== r.thu) nhac.push('Web đang bán mẫu này ' + tien(sp.price) + ', bài ghi ' + tien(r.thu) + '. Sửa giá trên web cho khớp vì khách sẽ bấm vào link.');
  return r;
}
function ganNhan(r, d) {
  const n = nhanUuDai(d.ma), them = d.ma.includes(':') ? d.ma.slice(d.ma.indexOf(':') + 1) : '';
  r.ma = d.ma; r.ten = d.ma.startsWith('rieng:') ? them.toUpperCase() : n ? n[1] + (them ? ' ' + them : '') : ''; r.icon = n?.[4] || '🎁'; r.dip = n?.[3] || '';
}
// Khóa ngắn cho tệp ảnh bìa: đổi ưu đãi là có bìa riêng, quay lại ưu đãi cũ thì dùng lại bìa cũ.
const khoaUuDai = u => u && u.ma ? [u.ma.replace(/:.*/, '') + (u.ma.includes(':') ? [...u.ma].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 46656, 7).toString(36) : ''), u.tiet_kiem > 0 ? Math.round(u.goc / 1000) + '-' + Math.round(u.thu / 1000) + (inTo(u) === 'tien' ? 't' : 'p') + (u.giam || '') : u.thu ? String(Math.round(u.thu / 1000)) : '', u.combo ? 'c' + (u.soMon || '') + (u.mon ? [...u.mon.map(x => x.ten + x.thu + '/' + x.giam).join('+') + (u.tong ? 't' : '')].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 1679616, 7).toString(36) : '') : '', u.tu ? 'tu' : '', u.den.replace('/', '')].filter(Boolean).join('-') : '';
// Cách gõ của một nhãn, đọc lại ra đúng mã đó.
const chuNhan = ma => !ma ? '' : ma.startsWith('rieng:') ? 'nhãn “' + ma.slice(6) + '”' : ma.startsWith('doi:') ? 'ngày đôi ' + ma.slice(4).replace('.', '-') : ({ doi: 'ngày đôi', bf: 'black friday', flash: 'flash sale', sieu: 'siêu khuyến mãi', trianco: 'sale tri ân thầy cô', trian: 'tri ân khách hàng', taon: 'mùa tạ ơn', khai: 'khai trương', sn: 'sinh nhật Opalina', hot: 'hot', sale: 'sale', uudai: 'ưu đãi' })[ma] || '';
// Dòng ghi chú gọn, đọc lại ra đúng ưu đãi cũ. Dùng khi thay mô tả mà không nhắc lại giá.
function dongUuDai(u) {
  if (u?.theoWeb) return ['theo giá web', dongUuDai({ ...u, theoWeb: false })].filter(Boolean).join(' '); // giữ câu này để giá cũ nằm trong dòng mô tả không quay lại
  if (u?.maWeb) u = { ...u, ma: '' }; if (u?.gocWeb) u = { ...u, goc: 0 }; // nhãn và giá gốc của web: luôn đọc lại từ web, không chép vào ghi chú
  if (!u || u.tuWeb && !u.ma && !u.kem) return ''; if (u.an) return [chuNhan(u.ma), 'ẩn giá', u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
  const nhan = chuNhan(u.ma), giaMon = m => m.pct ? tien(m.thu) + ' giảm ' + chuPct(m.pct) : m.goc > m.thu ? 'giá gốc ' + tien(m.goc) + ' còn ' + tien(m.thu) : m.bot ? tien(m.thu) + ' giảm ' + tien(m.bot) : '';
  if (u.mon && !u.mon[0].web) return [nhan, 'combo', u.mon.map(m => m.ten.toLowerCase() + ' ' + (giaMon(m) || tien(m.thu) + ' nguyên giá')).join(' + ') + (u.tong ? ', trọn bộ ' + (giaMon(u.tong) || tien(u.tong.thu)) : ''), u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
  if (u.mon) { const [m, ...con] = u.mon; return [nhan, m.pct ? 'giảm ' + chuPct(m.pct) : '', con.map(k => '+ ' + k.ten.toLowerCase() + ' ' + (giaMon(k) || tien(k.thu))).join(' ') + (u.tong ? ', trọn bộ ' + (giaMon(u.tong) || tien(u.tong.thu)) : ''), u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' '); }
  const dau = u.le ? 'bán lẻ' : u.combo ? 'combo' + (u.soMon ? ' ' + u.soMon + ' món' : '') : u.bo ? 'trọn bộ' : '';
  const gia = u.tuWeb || !u.thu ? (u.pct ? 'giảm ' + chuPct(u.pct) : u.bot ? 'giảm ' + tien(u.bot) : '') : u.pct ? tien(u.thu) + ' giảm ' + chuPct(u.pct) : u.goc ? 'giá gốc ' + tien(u.goc) + ' còn ' + tien(u.thu) + (u.lech ? ' giảm ' + chuPct(u.lech) : '') : 'giá ' + tien(u.thu);
  return [nhan, dau, gia, u.kem ? '+ ' + u.kem.ten.toLowerCase() + ' ' + tien(u.kem.thu) + (u.kem.pct ? ' ' + chuPct(u.kem.pct) : '') : '', u.den ? 'đến ' + u.den : ''].filter(Boolean).join(' ');
}
// Ghép dòng vừa gõ vào ưu đãi đang có: chỉ gõ "3tr" thì giữ phần trăm cũ, chỉ gõ "40%" thì giữ giá cũ, chỉ gõ "flash sale" thì giữ cả hai.
// moTa: ghi chú của bài. Dòng tả món (không có giá) cho biết bài bán món gì, để "dây 600" trong bài mặt dây không thành giá của mặt dây.
function docGop(cu, dong, sp = null, moTa = '') {
  moTa = chuanMon(moTa); const moi = String(dong || '').split('\n').map(s => s.trim()).filter(Boolean), ta = String(moTa || '').split('\n').map(s => s.trim()).filter(l => l && !docDongGia(l) && CO_MON.test(l.toLowerCase().normalize('NFC')));
  // Giá đang có là của món nào thì ghi kèm tên món đó, để "bông tai 800k" không đè lên giá chiếc nhẫn.
  const co = String(moTa || '').split('\n').map(l => l.toLowerCase().normalize('NFC')).find(l => CO_MON.test(l) && !BAN_LE.test(l)), ten = cu?.thu && !cu.mon && !cu.kem && !cu.combo && !cu.bo && !cu.tuWeb && !cu.an && co ? tenMon(co).toLowerCase() : '';
  const bo = l => { const x = docDongGia(l); return x?.thu && x.caBo && !x.mon && !x.mot && !x.kem && !x.loai ? 1 : 0; }; // "trọn bộ 2tr" xuống dòng "dây 600" trong cùng một tin: giá cả bộ xét sau cùng
  return { moi, u: docUuDai([...ta, [ten, dongUuDai(cu)].filter(Boolean).join(' '), ...[...moi].sort((a, b) => bo(a) - bo(b))].filter(Boolean), sp) };
}
function gopUuDai(cu, dong, sp = null, moTa = '') {
  const { moi, u } = docGop(cu, dong, sp, moTa), ra = dongUuDai(u) || moi.join(' ');
  return moi.some(l => docDongGia(l)?.huy) && !u.ma ? 'bỏ sale' + (ra && ra !== moi.join(' ') ? ', ' + ra : '') : ra; // giữ chữ "bỏ sale" để xóa cả ưu đãi nằm trong dòng mô tả cũ
}
// Ưu đãi lưu theo luật cũ (bản nháp trước 22/12/2026 15:00) được tính lại khi mở ra.
// notes: bản nháp soạn trước khi bot biết đọc combo chỉ giữ giá món chính, nên đọc lại ghi chú để lấy đủ các món.
function capNhatUd(u, notes = '') {
  if (!u || u.luat === LUAT_GIA) return u; const r = { ...u, luat: LUAT_GIA }, c = !u.an && notes ? docUuDai(notes) : null;
  if (c?.mon && c.mon.some(m => m.thu === u.thu || u.kem)) { const { nhac, ma, ten, icon, dip, den, ...so } = c, { kem, ...cu } = r; return { ...cu, ...so, ...(u.ma ? {} : { ma, ten, icon, dip, den }) }; }
  if (u.luat === 2) return r;
  if (r.thu && r.pct) { r.goc = giaNiemYet(r.thu, r.pct); r.giam = r.pct; } else if (r.goc > r.thu && r.thu) r.giam = mucGiam(r.goc, r.thu);
  r.tiet_kiem = r.goc > r.thu && r.thu ? r.goc - r.thu : 0; r.to = inTo(r); return r;
}
// Bài soạn trước 16:00 ngày 26/12/2026: đã lấy giá giảm của web nhưng thiếu nhãn, nên bìa không có dải và câu đầu không nhắc. Anh gõ "bỏ sale" thì tôn trọng.
const thieuNhanWeb = (u, notes = '') => !!u && !!u.tuWeb && !u.ma && !u.an && u.tiet_kiem > 0 && !dongGhiChu(notes).some(d => docDongGia(d)?.huy);
function themNhanWeb(u) { const r = { ...u, giam: u.mon ? u.giam : mucWeb(u.goc, u.thu), maWeb: true }; ganNhan(r, { ma: 'sale' }); r.to = inTo(r); return r; }
// Dòng chỉ nói về giá/ưu đãi (không kèm mô tả sản phẩm): đổi ưu đãi, không viết lại bài.
// boMon: bài đang mở rồi thì "mặt dây 1tr7 20%", "dây 40%" cũng chỉ là đổi giá, không phải mô tả mới.
function chiUuDai(text, boMon = false) {
  let t = chuanGia(text); const d = docDongGia(t); if (!d) return false; if (d.web) t = t.replace(THEO_WEB, ' ');
  for (const m of [...(d.mon || []), ...(d.mot ? [d.mot] : []), ...(d.kem && d.thu ? [d.kem] : [])]) t = t.replace(m.ten.toLowerCase(), ' '); // "1tr6 30% + dây bạc xi bạch kim 550k": vẫn là dòng giá
  if (boMon) t = t.replace(new RegExp('(?<![\\p{L}])' + MON_RE + '(?:\\s+bạc(?!\\p{L}))?', 'gu'), ' ');
  if (d.combo || d.le || boMon || CA_BO.test(t)) t = t.replace(/(?<![\p{L}])(?:combo|com bo|trọn bộ|cả bộ|nguyên bộ|bộ|\d?\s*món|nguyên|lẻ|tổng|cộng|cả hai|tất cả|trong đó|riêng|như cũ|giữ|set|mỗi|đều|chỉ bán|sợi|dây|mặt)(?![\p{L}])|=/gu, ' ');
  const left = NHAN_UU_DAI.reduce((s, x) => s.replace(new RegExp(x[2].source, x[2].flags.replace('g', '') + 'g'), ' '), t.replace(/nhãn\s*[:“"][^\n,.;]*/u, ' ').replace(/\d{1,2}(?:[.,]\d)?\s*(?:%|phần trăm|phan tram)/g, ' '))
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*(?:triệu|trieu|tr|củ)\s*(?:rưỡi|\d{1,3})?|\d{1,3}(?:[., ]\d{3})+\s*(?:đ|₫|vnđ|vnd|đồng)?|\d+\s*(?:k|%|phần trăm|phan tram|đ|đồng)?|(?<![\p{L}])(?:giá|gia|gốc|niêm yết|bán|còn|chỉ|thu về|thu|về|giảm|sales?|tới|đến|hết|ngày|từ|bớt|trừ|khuyến mãi|ưu đãi|tiết kiệm|được|cho|mẫu|này|bài|là|lên|thành|đổi|sửa|bỏ|không|ẩn|đừng|ghi|in|có|theo|tháng|hôm nay|nhé|nha|mã|sốc|sâu|đang|và|kèm|với|khách|hàng|đi|em|cái|ngay|trả|phần|dịp|lễ|noel|giáng sinh|tết|opalina|shop|mức|muốn|lấy|tiền|tính|xuống|thêm|ghi|anh|mình|ạ|ok|á|thôi|nữa|vậy|giúp)(?![\p{L}])|[-–.,;:/%!+“”"()`'·|]/gu, ' ');
  return left.replace(/\s+/g, '').length <= 3;
}
// Câu gõ có nêu đúng loại trang sức của bài đang mở không ("mặt dây 1tr7" với bài mặt dây): khác loại thì là mẫu mới, không đổi giá bài đang mở.
const cungMon = (notes, text) => { const k = s => s === 'co' ? 'day' : s, x = k(loaiMon(chuanMon(text).toLowerCase())); return !x || [...chuanMon(notes).toLowerCase().matchAll(new RegExp('(?<![\\p{L}])' + MON_RE, 'gu'))].some(m => k(loaiMon(m[0])) === x); };
// Gõ lại cả câu mô tả kèm giá mới ("Mặt dây hình vỏ ốc … 1tr6 30% + dây … 550k 30%"): mọi chữ tả món đều có sẵn trong ghi chú của bài thì vẫn là bài đó, chỉ đổi giá. Thêm một chữ lạ ("hình bướm") là mẫu khác.
const CHU_CHUNG = new Set('mặt dây sợi nhẫn bông tai hoa khuyên lắc tay chân vòng cổ chuỗi kiềng charm bạc vàng xi bạch kim s925 925 ngọc trai đá nữ nam'.split(' ')), CHU_GIA = new Set('và với kèm cùng cộng combo set bộ trọn nguyên cả đôi món giá gốc còn chỉ bán lẻ sale off giảm hot flash ưu đãi khuyến mãi km deal đến hết ngày cho mỗi đều đ k tr là có the em anh nhé nha ạ'.split(' '));
function cungMau(notes, text) {
  let t = chuanGia(text); for (const x of wMoney(t).reverse()) t = t.slice(0, x.tu) + ' ' + t.slice(x.den);
  const chu = s => s.toLowerCase().normalize('NFC').match(/[\p{L}\d]+/gu) || [], co = new Set(chu(String(notes || ''))), tu = chu(t.replace(/\d{1,2}(?:[.,]\d)?\s*(?:%|phần trăm)|\d{1,2}\s*[./-]\s*\d{1,2}/g, ' ')).filter(x => !CHU_GIA.has(x));
  return tu.some(x => !CHU_CHUNG.has(x)) && tu.every(x => co.has(x));
}
// Thay ưu đãi trong ghi chú: bỏ các dòng chỉ nói về giá/ưu đãi cũ rồi thêm dòng mới ở cuối (dòng cuối luôn thắng).
const thayUuDai = (notes, line) => [...String(notes || '').split('\n').map(s => s.trim()).filter(l => l && !chiUuDai(l)), ...String(line || '').split('\n').map(s => s.trim())].filter(Boolean).join('\n');
