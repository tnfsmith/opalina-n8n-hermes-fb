// Dựng menu chọn bài, menu chọn sản phẩm, hoặc câu hỏi sau khi một mẫu vừa lên web.
const cfg = $('Cấu hình').first().json, goi = cfg.goi, fb = $('FB: clip trên Page').first().json, rows = $('Bài: đọc').all().map(i => i.json).filter(r => r.draft_id && r.chat_id !== 'test'), products = $input.all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.permalink && p.name);
const loi = fb?.error ? 'Facebook không trả danh sách clip: ' + String(fb.error.message || fb.error).slice(0, 200) : '', ds = dsBai({ videos: fb?.data || [], rows, products, site: cfg.site }), tra = o => [{ json: { chat_id: goi.chat_id || '', ...o, ...(loi && o.reply ? { reply: '⚠️ ' + loi + '\n\n' + o.reply } : {}) } }];
if (cfg.route === 'dsweb') return [{ json: { web: { ok: !loi || ds.length > 0, luc: cfg.now, loi, ...choWeb(ds, products, rows) } } }];
if (cfg.route === 'mau') return tra(menuMau(ds.find(b => b.fb_id === goi.fb_id), products, Number(goi.trang) || 0));
if (cfg.route !== 'web') return tra({ ...menuBai(ds, Number(goi.trang) || 0), ...(cfg.route === 'xem' ? { ds: ds.map(b => [b.tt, b.clip ? 'clip' : 'ảnh', ngay(b.luc), b.ten, b.link].join(' | ')) } : {}) });
// Sản phẩm vừa đăng có thể chưa kịp vào danh sách công khai, nên lấy tên và link từ bài web.
const w = rows.find(r => r.draft_id === goi.draft_id), id = Number(goi.product_ids), p = products.find(x => x.id === id) || (id && w && /^https?:/.test(goi.permalink || '') ? { id, name: docJson(w.product_json, {})?.name || w.caption, permalink: goi.permalink } : null);
return p && w ? hoiClip(ds, p, products).map(j => ({ json: { hoi: true, chat_id: w.chat_id, ...j } })) : [];
