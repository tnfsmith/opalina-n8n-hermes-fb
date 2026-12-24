// ==== link.js: đổi link trang chủ ở dòng kênh "Website Opalina" của một bài Facebook thành link sản phẩm ====
// Chỉ đụng đúng chỗ link. Chữ khác, kể cả phần sửa tay trên Page, giữ nguyên từng ký tự.
const docJson = (s, d) => { try { return JSON.parse(s || '') ?? d; } catch (e) { return d; } };
const gonLink = u => String(u || '').trim().replace(/^http:/i, 'https:').replace(/^(https:\/\/)www\./i, '$1').replace(/\/+$/, '').toLowerCase();
// Trả { kq, chu, truoc, sau }. kq: sua (đã đổi trong chu), du (đã đúng link), khac (đang dẫn tới sản phẩm khác, không đụng), khong (bài không in link website).
// cu: link cũ của chính sản phẩm này; dòng đang dùng link đó thì đổi theo khi link sản phẩm đổi.
function doiLink(chu, { site, moi, cu = '' }) {
  const h = String(site).replace(/^https?:\/\/(?:www\.)?/i, '').replace(/\/.*$/, '').replace(/\./g, '\\.');
  const trangChu = new RegExp('(?<![\\w@./-])(?:https?:\\/\\/)?(?:www\\.)?' + h + '\\/?(?![\\w\\-./@?#%])', 'i'), sanPham = new RegExp('https?:\\/\\/(?:www\\.)?' + h + '\\/san-pham\\/[\\w\\-./%]+', 'i'), cuoiDong = new RegExp('(?:^|[:\\s])https?:\\/\\/(?:www\\.)?' + h + '\\/?\\s*$', 'i');
  const dong = String(chu || '').split('\n'), kenh = dong.map((l, i) => i).filter(i => /🛍|website|xem mẫu/i.test(dong[i]) || cuoiDong.test(dong[i])), link = i => dong[i].match(sanPham)?.[0] || '';
  if (moi && kenh.some(i => link(i) && gonLink(link(i)) === gonLink(moi))) return { kq: 'du', chu: String(chu || ''), truoc: '', sau: '' };
  let i = kenh.find(k => trangChu.test(dong[k])), re = trangChu;
  if (i === undefined) { i = kenh.find(k => link(k)); re = sanPham; if (i === undefined) return { kq: 'khong', chu: String(chu || ''), truoc: '', sau: '' }; if (!cu || gonLink(link(i)) !== gonLink(cu)) return { kq: 'khac', chu: String(chu || ''), truoc: dong[i], sau: dong[i] }; }
  const truoc = dong[i]; dong[i] = truoc.replace(re, () => moi || site); return { kq: 'sua', chu: dong.join('\n'), truoc, sau: dong[i] };
}
// Mã mẫu gốc: bài Facebook, bài clip (đuôi V), bản dùng lại và bài website (đuôi W) của một mẫu có chung mã này.
const gocCua = r => String(docJson(r.meta_json, {})?.goc || String(r.draft_id || '').replace(/[VW]$/i, ''));
const linkCu = r => docJson(r.meta_json, {})?.lk?.url || (r.product_ids ? docJson(r.product_json, [])?.[0]?.link || '' : '');
// Sửa hỏng thì thử lại sau 15 phút, 2 giờ, 12 giờ, rồi thôi.
const HOAN = [15 * 60e3, 2 * 3600e3, 12 * 3600e3], LAN_CUOI = HOAN.length + 1;
// Ghép bài website đã có sản phẩm với các bài Facebook cùng mẫu còn in link trang chủ.
// truong: bài ảnh (mã có gạch dưới) để chữ ở message, bài clip đăng qua /videos để chữ ở description.
// route: web = vừa đăng web xong (chỉ mẫu đó, bỏ qua hẹn thử lại), lich = rà mỗi 5 phút, xem = chỉ liệt kê.
function timBai(rows, { site, route, goi = {}, now, choWebMs = 180000, toiDa = 20 }) {
  const web = new Map(), ra = [];
  for (const r of rows) if (/W$/i.test(r.draft_id) && Number(r.product_ids) > 0 && ['web_posted', 'web_draft', 'web_review', 'web_failed'].includes(r.status) && !/^DRYRUN/.test(r.permalink || '')) {
    if (route === 'web' && goi.draft_id && goi.draft_id !== r.draft_id) continue;
    if (route === 'lich' && now - Number(r.updated_ms) < choWebMs) continue; // bot vừa đăng xong đã gọi thẳng, để lượt đó làm
    web.set(r.chat_id + '|' + gocCua(r), r);
  }
  for (const r of rows) {
    if (/W$/i.test(r.draft_id) || !(r.status === 'scheduled' || r.status === 'posted' && r.fb_post_id && !/^DRYRUN/.test(r.fb_post_id))) continue;
    const w = web.get(r.chat_id + '|' + gocCua(r)), lk = docJson(r.meta_json, {})?.lk || {}; if (!w) continue;
    if (route === 'lich' && (Number(lk.lan) >= LAN_CUOI || Number(lk.sau) > now)) continue;
    const moi = /^https?:/.test(w.permalink || '') ? w.permalink : ''; if (doiLink(r.caption, { site, moi, cu: linkCu(r) }).kq !== 'sua') continue;
    ra.push({ draft_id: r.draft_id, chat_id: r.chat_id, status: r.status, rev: r.updated_ms, fb_id: r.fb_post_id || '', clip: (docJson(r.media_json, []) || []).some(m => m?.kind === 'video'), truong: /_/.test(r.fb_post_id || '') ? 'message' : 'description', cu: linkCu(r), web_id: w.draft_id, product_id: Number(w.product_ids), ten: docJson(w.product_json, {})?.name || w.caption || '', t: r.status === 'scheduled' ? -Infinity : -Number(r.updated_ms) });
  }
  return ra.sort((a, b) => a.t - b.t).slice(0, toiDa).map(({ t, ...x }) => x);
}
// ==== hết link.js ====
