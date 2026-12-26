// ==== bai.js: dữ liệu đi kèm bản nháp (cột meta_json) và cách ghép bài Facebook (dùng chung) ====
// Bài = dòng ưu đãi + câu ưu đãi + thân bài AI viết + giá + kênh mua hàng + hashtag. Chỉ ghép ở đây, nơi khác không cắt dán chữ trong caption.
// meta: goc = mã bản nháp đầu tiên của mẫu (mọi kiểu, mọi lần đăng lại và bài web dùng chung), than = thân bài, the = hashtag, ud = ưu đãi (uu-dai.js),
//       uk = khóa bìa theo ưu đãi, cau = câu ưu đãi AI viết, giong = phong cách, an = đã bỏ khỏi kho, ls = tối đa 5 bản trước.
const rdJson = (s, d) => { try { const v = JSON.parse(s || ''); return v ?? d; } catch (e) { return d; } };
const tienBai = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
const TEN_DIP = { christmas: 'GIÁNG SINH', newyear: 'NĂM MỚI', tet: 'TẾT', valentine: 'VALENTINE', women83: '8/3', mother: 'NGÀY CỦA MẸ', midautumn: 'TRUNG THU', women2010: '20/10', teacher: '20/11', national: 'QUỐC KHÁNH', reunify: 'ĐẠI LỄ', culture: 'NGÀY VĂN HÓA', vulan: 'VU LAN', thattich: 'THẤT TỊCH', thantai: 'VÍA THẦN TÀI', double: 'NGÀY ĐÔI', blackfriday: 'BLACK FRIDAY' };
// Nhãn in ra bìa và bài: sale/ưu đãi chung thì ghép thêm tên dịp ("SALE GIÁNG SINH").
const tenUuDai = (u, theme = '') => !u || !u.ma ? '' : TEN_DIP[theme] && ['sale', 'uudai'].includes(u.ma) ? (u.ma === 'sale' ? 'SALE ' : 'ƯU ĐÃI ') + TEN_DIP[theme] : u.ten;
// Con số in to ở dòng đầu (tiền hoặc phần trăm, uu-dai.js → inTo); con số còn lại nằm cạnh giá.
const giamTo = u => !(u?.tiet_kiem > 0) ? '' : u.to === 'pct' ? 'GIẢM ' + chuPct(u.giam) : 'GIẢM NGAY ' + tienBai(u.tiet_kiem);
// Combo (uu-dai.js → u.combo): con số trong bài và trên bìa là của cả bộ, từng món in thành dòng riêng bên dưới.
const comboChu = u => !u?.combo || u.an ? '' : 'combo' + (u.soMon ? ' ' + u.soMon + ' món' : '');
const giaChu = (u, gon) => { const so = giaSo(u, gon), cb = so && comboChu(u); return cb ? cb + ' ' + so : so; };
const giaSo = (u, gon) => !u || !u.thu ? '' : (u.tu ? 'từ ' : '') + tienBai(u.thu) + (u.ghi || u.tiet_kiem > 0 ? ' (' + [u.ghi, u.tiet_kiem > 0 && 'giá gốc ' + tienBai(u.goc), u.tiet_kiem > 0 && u.giam > 0 && !(gon && u.to === 'pct') && 'giảm ' + chuPct(u.giam), u.tiet_kiem > 0 && !(gon && u.to !== 'pct') && 'tiết kiệm ' + tienBai(u.tiet_kiem)].filter(Boolean).join(', ') + ')' : '');
const monChu = u => !u?.mon || u.an ? [] : u.mon.map(m => m.ten + ': ' + (u.tong ? 'mua lẻ ' : '') + tienBai(m.thu) + (!u.tong && m.goc ? ' (giá gốc ' + tienBai(m.goc) + ', giảm ' + chuPct(m.giam) + ')' : ''));
// Mới biết giá sợi dây bán kèm, chưa có giá món chính nên chưa cộng thành combo được.
const kemChu = u => !u?.kem || u.an ? '' : u.kem.ten + ': ' + tienBai(u.kem.thu) + (u.kem.pct ? ' (giá gốc ' + tienBai(u.kem.goc) + ', giảm ' + chuPct(u.kem.pct) + ')' : '');
function docMeta(row) {
  const m = rdJson(row && row.meta_json, null);
  if (m && m.v) {
    // Bài chưa đăng còn giữ ưu đãi tính theo luật giá cũ: tính lại, doi = true để nơi dùng ghép lại caption (baiHien).
    // Bản nháp lấy giá giảm từ web trước 26/12/2026 thiếu nhãn SALE: thêm vào, doi = 'web'. Giá "từ …" thì phải đọc lại web mới biết đúng món nào (22-sua-nhanh.js), ở đây giữ số cũ.
    const cu = m.ud && m.ud.luat !== LUAT_GIA && !['posted', 'posting', 'cancelled'].includes(row.status), web = row.status === 'review' && thieuNhanWeb(m.ud, row.notes), ud0 = cu ? capNhatUd(m.ud, row.notes) : m.ud, ud = web && !m.ud.tu ? themNhanWeb(ud0) : ud0;
    return { ...m, ud, uk: ud !== m.ud ? khoaUuDai(ud) : m.uk, ...(cu && (ud.mon || m.ud.luat !== 2 && ud.tiet_kiem > 0) ? { doi: true } : web ? { doi: 'web' } : {}), ls: Array.isArray(m.ls) ? m.ls : [] };
  }
  // Bản nháp có từ trước khi thêm cột meta_json: tách lại thân bài từ caption cũ
  const cap = String(row?.caption || ''), at = cap.search(/\n+🛍 /), sp = rdJson(row?.product_json, [])[0];
  const than = (at < 0 ? cap : cap.slice(0, at)).replace(/\n+Giá (?:từ )?[\d.]+đ[^\n]*\s*$/, '').trim(), the = (cap.match(/(?:^|\n)((?:#[\p{L}\d_]+[ \t]*)+)\s*$/u)?.[1] || '#Opalina').trim().split(/\s+/);
  return { v: 1, goc: String(row?.draft_id || '').replace(/[VW]$/i, ''), than, the, ud: sp?.price ? { ma: '', ten: '', icon: '', thu: Number(sp.price), goc: 0, giam: 0, tiet_kiem: 0, den: '', tuWeb: true } : null, uk: '', cau: '', giong: 'auto', ls: [] };
}
// Kênh mua hàng lấy từ cfg.kenh. Kênh "web" tự đổi thành link đúng sản phẩm khi bài đã khớp mẫu trên opalina.vn.
function kenhMua(cfg, sp) {
  return (cfg.kenh || []).filter(k => k && k.bat !== false && k.chu).map(k => {
    const dung = k.ma === 'web' && sp?.link, link = dung ? sp.link : k.link || '';
    return [k.icon, (dung ? 'Xem mẫu này trên web' : k.chu) + (link && cfg.linkTrongBai !== false ? ': ' + link : '')].filter(Boolean).join(' ');
  }).join('\n');
}
function dungBai(m, row, cfg) {
  const u = m.ud, sp = rdJson(row.product_json, [])[0], ten = tenUuDai(u, row.theme), gia = giaSo(u, !!ten), kem = kemChu(u), cb = gia && comboChu(u), mon = gia ? monChu(u).map(x => '▫️ ' + x) : [], dau = [];
  if (ten) {
    dau.push((u.icon || '🎁') + ' ' + (u.ma === 'hot' ? 'MẪU ĐANG HOT' : ten) + (cb && ' · ' + cb.toUpperCase()) + (giamTo(u) && ' · ' + giamTo(u)) + (!gia && u.den ? ' · đến hết ' + u.den : ''));
    if (gia) dau.push('💰 ' + (cb ? u.tiet_kiem > 0 && !u.tu ? 'Trọn bộ chỉ còn ' : 'Trọn bộ ' : u.tu ? 'Giá ' : u.tiet_kiem > 0 ? 'Chỉ còn ' : 'Giá ') + gia + (u.den ? ' · đến hết ' + u.den : ''));
    dau.push(...mon); if (kem) dau.push('➕ ' + kem);
  }
  return [dau.join('\n'), ten ? m.cau : '', String(m.than || '').slice(0, 2200), !ten && (gia || kem) ? [gia && 'Giá ' + (cb && cb + ': ') + gia, ...mon, kem && '➕ ' + kem].filter(Boolean).join('\n') : '', kenhMua(cfg, sp), (m.the || []).join(' ')].filter(Boolean).join('\n\n');
}
const luuMeta = m => { const { doi, ...x } = m; return JSON.stringify(x); }; // doi chỉ là cờ lúc đọc, không ghi lại
// Chữ của bài theo đúng luật giá hiện hành. Bài đã đăng thì giữ nguyên chữ đã đăng.
const baiHien = (m, row, cfg) => m.doi ? dungBai(m, row, cfg) : String(row.caption || '');
// Giữ lại bản đang có trước khi sửa để bấm ↩️ là quay về được.
const chupBan = (m, row) => ({ t: Number(row.updated_ms) || 0, than: m.than, the: m.the, ud: m.ud, uk: m.uk, cau: m.cau, giong: m.giong, n: row.notes, th: row.theme, im: row.image_mode, pi: row.product_ids, pj: row.product_json });
const themBan = (m, row) => [...m.ls, chupBan(m, row)].slice(-5);
// ==== hết bai.js ====
