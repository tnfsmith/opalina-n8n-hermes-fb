// Trước khi ghi gì lên web: tìm theo SKU và theo số sản phẩm đã lưu ở lần trước. Trùng mẫu khác thì dừng; bản nháp do chính bot tạo dở thì làm tiếp, không tạo thêm.
// Phải tìm cả hai: sửa số li hay loại đá làm SKU đổi, nếu chỉ tìm theo SKU mới thì bot không thấy bản nháp cũ và tạo sản phẩm thứ hai.
// Ảnh, clip đã tải lên WordPress lần trước (meta_json.wpm) thì dùng lại, chỉ tải tệp còn thiếu. Ảnh và clip anh thêm tay trong WordPress được giữ nguyên.
const cfg = $('Cấu hình').first().json, r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), vu = r._act === 'wu', M = metaWeb(r), tep = tepWeb(r);
const out = o => [{ json: o }], phang = ds => ds.flatMap(i => Array.isArray(i.json) ? i.json : [i.json]), theoSku = phang($('WP: tìm SKU').all()), rows = [...theoSku, ...phang($input.all())];
if (cfg.dryRunPost) return out({ _route: 'xong', dry: true });
const err = rows.find(x => x.error || (x.code && x.message)); if (err) return out({ _route: 'loi', _loi: 'WordPress từ chối: ' + String(err.message || err.error?.message || err.error).slice(0, 200) });
const mark = p => (p.meta_data || []).find(m => m.key === '_opalina_studio')?.value, own = vu ? rows.find(p => p.id && String(p.id) === String(r.product_ids)) : rows.find(p => p.id && mark(p) === r.draft_id), khac = vu ? null : theoSku.find(p => p.id && mark(p) !== r.draft_id);
if (vu && !own) return out({ _route: 'loi', _loi: 'Không còn thấy sản phẩm này trên opalina.vn, có thể đã bị xóa hoặc chuyển vào thùng rác.' });
if (khac) return out({ _route: 'loi', _loi: 'SKU ' + P.sku + ' đã có trên web: ' + (khac.permalink || khac.name) });
if (!vu && own?.status === 'publish') return out({ _route: 'xong', id: own.id, permalink: own.permalink });

const anh = tep.filter(m => m.kind === 'photo').slice(0, WT.anh), clip = tep.filter(m => m.kind === 'video').slice(0, WT.clip), can = [...anh, ...clip];
// Tệp đã tải lên mà bị xóa khỏi thư viện WordPress thì phải tải lại; không hỏi được thư viện thì tin số đã nhớ.
const tv = phang($('WP: tệp đã có').all()).filter(x => x && Object.keys(x).length), hoiLoi = tv.some(x => x.code && x.message || x.error), con = new Map(tv.filter(x => Number(x.id)).map(x => [Number(x.id), x.source_url || '']));
const wpm = { ...(M.wpm || {}) }, anhWeb = own?.images || [];
if (!M.wpm && own) { const cu = M.cu || anh.map(m => maTep(m.key)); if (cu.length && anhWeb.length === Math.min(cu.length, 10)) cu.forEach((h, i) => { if (anhWeb[i]) wpm[h] = anhWeb[i].id; }); }
const trenWeb = new Set(anhWeb.map(x => Number(x.id))), co = {}, url = {};
for (const m of can) { const h = maTep(m.key), id = Number(wpm[h]); if (id && (hoiLoi || con.has(id) || trenWeb.has(id))) { co[h] = id; url[h] = con.get(id) || ''; } }
const cuaBot = new Set(Object.values(wpm).map(Number)), tay = anhWeb.filter(x => !cuaBot.has(Number(x.id))).map(x => x.id);
const vid = (own?.meta_data || []).find(m => m.key === 'woodmart_wc_video_gallery')?.value;
const chung = { own: own?.id || 0, co, url, wpm, tay, laAnhCu: !M.wpm, dauTay: !!tay.length && tay[0] === anhWeb[0]?.id, tonCo: own?.manage_stock === true && own.stock_quantity != null, vid: vid && typeof vid === 'object' ? vid : null };
const thieu = can.map((m, i) => ({ m, i, h: maTep(m.key) })).filter(x => !co[x.h]);
if (!thieu.length) return out({ _route: 'san_pham', ...chung, images: anh.map(m => co[maTep(m.key)]) });
const LOAI = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };
return thieu.map(({ m, i, h }) => {
  const phim = m.kind === 'video', duoi = (String(m.key).match(/\.([a-z0-9]{3,4})$/i) || [])[1]?.toLowerCase(), ext = LOAI[duoi] && /^video/.test(LOAI[duoi]) === phim ? duoi : phim ? (/quicktime/.test(m.mime) ? 'mov' : /webm/.test(m.mime) ? 'webm' : 'mp4') : 'jpg', n = phim ? clip.indexOf(m) : i;
  return { json: { _route: 'anh', ...chung, key: m.key, h, vai: vaiTep(m), file: P.sku + (phim ? '-video' : vaiTep(m) === 'trang' ? '-trang-tri' : '') + (n ? '-' + (n + 1) : '') + '.' + (ext === 'jpeg' ? 'jpg' : ext), mime: LOAI[ext] } };
});
