// Web đăng xong: mọi bản nháp Facebook cùng mẫu còn chờ duyệt được gắn đúng link (và giá web nếu chủ shop chưa ghi giá). Bài đã hẹn giờ hoặc đã đăng thì không đụng.
const cfg = $('Cấu hình').first().json, k = $('Web: kết quả').first().json, r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), goc = r.draft_id.replace(/W$/i, '');
// Mặt dây: báo giá của mặt dây, không lấy giá sợi dây rời làm giá thấp nhất
const mat = P.variations.find(v => v.ten === 'Mặt dây'), ds = mat ? [mat] : P.variations, cost = v => Number(v.sale_price || v.regular_price);
const gia = Math.min(...(ds.length ? ds.map(cost) : [P.sale || P.regular])), range = ds.some(v => cost(v) !== gia);
const nen = { ...k, _fb: false, ve: rdJson(r.meta_json, {}).fb || goc };
if (r._act === 'wu' || k.status !== 'web_posted' || /^DRYRUN/.test(k.permalink)) return [{ json: nen }];
const sp = [{ id: Number(k.product_ids), name: P.name, price: gia, regular: !range && P.sale ? P.regular : 0, range, ...(mat ? { ghi: 'mặt dây' } : {}), link: k.permalink }], ra = [];
for (const fb of $input.all().map(i => i.json)) {
  if (!fb.draft_id || fb.chat_id !== r.chat_id || fb.status !== 'review' || fb.fb_post_id || fb.product_ids) continue;
  const M = docMeta(fb); if (M.goc !== goc) continue;
  const { nhac, ...ud } = docUuDai(fb.notes, sp[0]), m = { ...M, ud: ud.ma || ud.thu || ud.an ? ud : null, uk: khoaUuDai(ud) }, row = { ...fb, product_json: JSON.stringify(sp) };
  ra.push({ json: { ...nen, _fb: true, fb_id: fb.draft_id, fb_rev: fb.updated_ms, caption: dungBai(m, row, cfg), meta_json: luuMeta(m), fb_products: String(k.product_ids), fb_json: row.product_json, _nhac: nhac.find(x => /^Web đang bán/.test(x)) || '' } });
}
return ra.length ? ra : [{ json: nen }];
