// Trước khi ghi gì lên web: tìm SKU. Trùng mẫu khác thì dừng; bản nháp do chính bot tạo dở thì làm tiếp, không tạo thêm.
const cfg = $('Cấu hình').first().json, r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), media = JSON.parse(r.media_json);
const out = o => [{ json: o }], rows = $input.all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]);
if (cfg.dryRunPost) return out({ _route: 'xong', dry: true });
const err = rows.find(x => x.error || (x.code && x.message)); if (err) return out({ _route: 'loi', _loi: 'WordPress từ chối: ' + String(err.message || err.error?.message || err.error).slice(0, 200) });
const mark = p => (p.meta_data || []).find(m => m.key === '_opalina_studio')?.value, found = rows.filter(p => p.id), own = found.find(p => mark(p) === r.draft_id);
if (found.length && !own) return out({ _route: 'loi', _loi: 'SKU ' + P.sku + ' đã có trên web: ' + (found[0].permalink || found[0].name) });
if (own?.status === 'publish') return out({ _route: 'xong', id: own.id, permalink: own.permalink });
const keep = { own: own?.id || 0 };
if (own?.images?.length === media.length) return out({ _route: 'san_pham', ...keep, images: own.images.map(x => x.id) });
return media.slice(0, 10).map((m, i) => { const ext = (m.key.match(/\.(png|webp)$/i) || [, 'jpg'])[1].toLowerCase(); return { json: { _route: 'anh', ...keep, key: m.key, file: P.sku + (i ? '-' + (i + 1) : '') + '.' + ext, mime: { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg' }[ext] } }; });
