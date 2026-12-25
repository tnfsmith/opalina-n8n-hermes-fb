// ==== cheo.js: một mẫu đã lên website chưa, đã lên Page chưa (dùng chung cho bot, cổng đọc của dashboard và workflow lấy sản phẩm) ====
// Hai bài là cùng một mẫu khi có chung mã gốc (meta_json.goc), hoặc bài Facebook gắn đúng số sản phẩm của bài website. Chỉ dựa vào dữ liệu đã ghi, không đoán theo chữ.
// Trạng thái: co = đã đăng · hen = đang hẹn giờ · nhap = nháp WordPress · soan = đang soạn, chưa đăng · chua = chưa có gì.
const CHEO_WEB = { web_posted: 'co', web_posting: 'co', web_draft: 'nhap', web_review: 'soan', web_need: 'soan', web_failed: 'soan' }, CHEO_FB = { posted: 'co', posting: 'co', scheduled: 'hen', review: 'soan', failed: 'soan' };
const CHEO_THU = ['co', 'hen', 'nhap', 'soan', 'chua'], cheoDoc = (s, d) => { try { return JSON.parse(s || '') ?? d; } catch (e) { return d; } };
const cheoWeb = r => /^web_/.test(r?.status || ''), cheoLink = u => /^https:\/\/(?:www\.)?opalina\.vn\/./.test(u || '') ? u : '';
const cheoGoc = r => String(cheoDoc(r.meta_json, {})?.goc || String(r.draft_id || '').replace(/[VW]$/i, '')), cheoSp = r => String(r.product_ids || '').split(',').map(s => s.trim()).filter(s => /^[1-9]\d*$/.test(s));
function lapCheo(rows) {
  const ds = rows.filter(r => r.draft_id && r.chat_id !== 'test'), them = (m, k, r) => m.set(k, [...(m.get(k) || []), r]), khoa = r => r.chat_id + '|' + cheoGoc(r), W = { goc: new Map(), sp: new Map() }, F = { goc: new Map(), sp: new Map() };
  for (const r of ds) { const T = cheoWeb(r) ? CHEO_WEB[r.status] && W : CHEO_FB[r.status] && F; if (!T) continue; them(T.goc, khoa(r), r); for (const id of cheoSp(r)) them(T.sp, id, r); }
  // Bài tốt nhất trong nhóm: đã đăng trước, rồi hẹn giờ, nháp, đang soạn; cùng mức thì bài mới hơn.
  const nhat = (nhom, bang) => [...new Set(nhom)].sort((a, b) => CHEO_THU.indexOf(bang[a.status]) - CHEO_THU.indexOf(bang[b.status]) || Number(b.updated_ms) - Number(a.updated_ms));
  const fbCua = nhom => { const x = nhat(nhom, CHEO_FB), r = x[0]; return r ? { tt: CHEO_FB[r.status], id: r.draft_id, link: /^https:\/\//.test(r.permalink || '') ? r.permalink : '', n: x.filter(y => CHEO_FB[y.status] === 'co').length } : { tt: 'chua', id: '', link: '', n: 0 }; };
  return {
    // Bài Facebook này đã lên website chưa? Không có bài web của bot mà bài đã gắn sản phẩm opalina.vn thì vẫn là đã lên.
    web: r => {
      const sp = cheoSp(r), w = nhat([...(W.goc.get(khoa(r)) || []), ...sp.flatMap(id => W.sp.get(id) || [])], CHEO_WEB)[0], tt = w ? CHEO_WEB[w.status] : '';
      if (tt === 'co') return { tt, id: w.draft_id, link: cheoLink(w.permalink) };
      const link = cheoLink(cheoDoc(r.meta_json, {})?.lk?.url) || (sp.length ? cheoLink(cheoDoc(r.product_json, [])?.[0]?.link) : '');
      return link ? { tt: 'co', id: '', link } : w ? { tt, id: w.draft_id, link: '' } : { tt: 'chua', id: '', link: '' };
    },
    // Bài website này đã lên Page chưa? n = số bài đã đăng của mẫu, tính cả bài đăng lại.
    fb: r => fbCua([...(F.goc.get(khoa(r)) || []), ...cheoSp(r).flatMap(id => F.sp.get(id) || [])]),
    // Sản phẩm opalina.vn số id đã lên Page chưa? bo = những bài không tính (gắn nhầm sản phẩm).
    sp: (id, bo = new Set()) => fbCua([...(F.sp.get(String(id)) || []), ...(W.sp.get(String(id)) || []).flatMap(w => F.goc.get(khoa(w)) || [])].filter(r => !bo.has(r.draft_id))),
  };
}
// ==== hết cheo.js ====
