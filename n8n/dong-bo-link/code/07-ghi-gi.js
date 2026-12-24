// Ghi lại vào content_posts để kho mẫu, trang content.opalina.vn và lịch đăng lại dùng đúng link mới.
// Bài đã xóa khỏi Page (mat): vẫn đổi link trong bảng, vì kho mẫu và lịch đăng lại chép chữ từ đây.
// Bài đã đăng: giữ nguyên updated_ms vì đó là giờ bài lên Page. Bài hẹn giờ: đổi updated_ms để trang web biết có bản mới.
const cfg = $('Cấu hình').first().json; if (cfg.route === 'xem') return [];
const rows = new Map($('Bài: đọc').all().map(i => [i.json.chat_id + '|' + i.json.draft_id, i.json]));
return $input.all().map(i => i.json).flatMap(b => {
  // Clip không có trong bảng (đăng tay, đăng trước khi có bot): vẫn báo kết quả, lệnh ghi bảng không khớp dòng nào nên không ghi gì.
  const r = rows.get(b.chat_id + '|' + b.draft_id) || (b.ep ? { draft_id: b.draft_id, chat_id: b.chat_id, status: '-', caption: '', product_ids: '', product_json: '[]', meta_json: '{}', updated_ms: 0, ngoai: true } : null); if (!r) return [];
  const M = docJson(r.meta_json, {}) || {}, lan = (Number(M.lk?.lan) || 0) + 1, nen = { draft_id: r.draft_id, chat_id: r.chat_id, status: r.status, rev: r.updated_ms, updated_ms: r.updated_ms, caption: r.caption, product_ids: r.product_ids, product_json: r.product_json, viec: b.viec, loi: b.loi || '', url: b.url, ten: b.ten, clip: b.clip, fb: r.permalink || (b.fb_id ? 'https://www.facebook.com/' + b.fb_id : ''), ep: !!b.ep, ngoai: !!r.ngoai, luc: r.schedule_ms, lan };
  if (b.ep) { // anh tự chọn sản phẩm bằng /link: sửa được mới ghi, hỏng thì giữ nguyên dòng cũ, không tự thử lại
    if (r.ngoai || !['xong', 'du', 'mat'].includes(b.viec)) return [{ json: { ...nen, meta_json: r.meta_json } }];
    const w = rows.get(b.chat_id + '|' + b.web_id), P = docJson(w?.product_json, null), g = b.gia || {}, sp = P?.name ? spTuBaiWeb(P, b.product_id, b.url) : { id: b.product_id, name: b.ten, price: g.price || 0, regular: g.regular > g.price ? g.regular : 0, range: false, link: b.url };
    return [{ json: { ...nen, caption: ganLink(r.caption, { site: cfg.site, moi: b.url }).chu, product_ids: String(b.product_id), product_json: JSON.stringify([sp]), meta_json: JSON.stringify({ ...M, lk: { url: b.url, luc: cfg.now, tay: 1, ...(b.viec === 'mat' ? { mat: 1 } : {}) } }) } }];
  }
  if (['loi', 'bo', 'cho'].includes(b.viec)) return [{ json: { ...nen, meta_json: JSON.stringify({ ...M, lk: { ...(M.lk?.url ? { url: M.lk.url } : {}), luc: cfg.now, lan: b.viec === 'bo' ? LAN_CUOI : lan, sau: b.viec === 'cho' ? cfg.now + 4 * 60e3 : cfg.now + (HOAN[lan - 1] || 0), loi: b.loi || '' } }) } }];
  const w = rows.get(b.chat_id + '|' + b.web_id), P = docJson(w?.product_json, null), sp = !r.product_ids && P?.name ? { product_ids: String(b.product_id), product_json: JSON.stringify([spTuBaiWeb(P, b.product_id, b.url)]) } : {};
  return [{ json: { ...nen, ...sp, caption: doiLink(r.caption, { site: cfg.site, moi: b.url, cu: b.cu }).chu, updated_ms: b.viec === 'hen' ? cfg.now : r.updated_ms, meta_json: JSON.stringify({ ...M, lk: { url: b.url, luc: cfg.now, ...(b.viec === 'mat' ? { mat: 1 } : {}) } }) } }];
});
