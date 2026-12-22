// Kiểm sản phẩm nháp vừa lưu: đủ SKU, ảnh, thuộc tính, SEO mới đi tiếp.
const r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), p = $input.first().json || {};
if (!p.id) return [{ json: { _ok: false, _loi: 'Không tạo được sản phẩm: ' + String(p.message || p.error?.message || p.error || 'không rõ').slice(0, 250) } }];
const thieu = [['SKU', p.sku === P.sku], ['ảnh', (p.images || []).length === JSON.parse(r.media_json).slice(0, 10).length], ['thuộc tính', (p.attributes || []).length === P.attributes.length], ['SEO', (p.meta_data || []).some(m => m.key === 'rank_math_title' && m.value === P.seo.title)]].filter(x => !x[1]).map(x => x[0]);
if (thieu.length) return [{ json: { _ok: false, id: p.id, _loi: 'Web nhận sản phẩm nhưng thiếu ' + thieu.join(', ') + '. Đang để nháp, chưa công khai.' } }];
return [{ json: { _ok: true, id: p.id, permalink: p.permalink, _var: P.variations.length > 0 } }];
