// Web đăng xong: bài Facebook còn chờ duyệt thì gắn đúng giá + link sản phẩm mới. Bài đã lên lịch hoặc đã đăng thì không đụng.
const k = $('Web: kết quả').first().json, r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), fb = $input.first().json || {};
// Mặt dây: báo giá của mặt dây, không lấy giá sợi dây rời làm giá thấp nhất
const mat = P.variations.find(v => v.ten === 'Mặt dây'), ds = mat ? [mat] : P.variations, cost = v => Number(v.sale_price || v.regular_price);
const gia = Math.min(...(ds.length ? ds.map(cost) : [P.sale || P.regular])), range = ds.some(v => cost(v) !== gia);
const ok = k.status === 'web_posted' && !/^DRYRUN/.test(k.permalink) && fb.draft_id && fb.status === 'review' && !fb.fb_post_id && !fb.product_ids && /\n🛍 opalina\.vn(?=\n)/.test(fb.caption || '');
if (!ok) return [{ json: { ...k, _fb: false } }];
const caption = fb.caption.replace(/\n🛍 opalina\.vn(?=\n)/, '\nGiá ' + (range ? 'từ ' : '') + gia.toLocaleString('vi-VN') + 'đ' + (mat ? ' (mặt dây)' : '') + '\n\n🛍 Xem mẫu: ' + k.permalink);
return [{ json: { ...k, _fb: true, fb_id: fb.draft_id, fb_rev: fb.updated_ms, caption, fb_products: k.product_ids, fb_json: JSON.stringify([{ id: Number(k.product_ids), name: P.name, price: gia, link: k.permalink }]) } }];
