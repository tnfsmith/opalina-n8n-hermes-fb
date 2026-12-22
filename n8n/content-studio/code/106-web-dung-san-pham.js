// Gom ảnh đã lên thư viện rồi dựng sản phẩm WooCommerce ở trạng thái NHÁP. Chỉ công khai sau khi mọi thứ đủ.
const r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), plan = $('Web: kế hoạch đăng').all().map(i => i.json);
let ids = plan[0].images; if (!ids) { const up = $input.all().map(i => i.json); const bad = up.find(x => !x.id); if (bad || up.length !== plan.length) return [{ json: { _ok: false, _loi: 'Tải ảnh lên web lỗi: ' + String(bad?.message || bad?.error?.message || bad?.error || 'thiếu ảnh').slice(0, 200) } }]; ids = up.map(x => x.id); }
const body = { name: P.name, slug: P.slug, type: P.variations.length ? 'variable' : 'simple', status: 'draft', catalog_visibility: 'visible', sku: P.sku, description: P.html, short_description: P.short,
  ...(P.variations.length ? {} : { regular_price: String(P.regular), sale_price: P.sale ? String(P.sale) : '' }),
  ...(P.stock != null ? { manage_stock: true, stock_quantity: P.stock, backorders: 'notify' } : { stock_status: 'instock' }),
  ...(P.danh_muc.id ? { categories: [{ id: P.danh_muc.id }] } : {}), tags: P.tags.map(id => ({ id })), brands: [{ id: WEB.thuong_hieu }], attributes: P.attributes, upsell_ids: P.upsell, cross_sell_ids: P.cross,
  images: ids.map((id, i) => ({ id, name: P.sku + (i ? '-' + (i + 1) : ''), alt: P.alt + (i ? ' - ảnh chi tiết' + (i > 1 ? ' ' + i : '') : ''), position: i })),
  meta_data: [{ key: 'rank_math_title', value: P.seo.title }, { key: 'rank_math_description', value: P.seo.desc }, { key: 'rank_math_focus_keyword', value: P.seo.keyword }, { key: '_opalina_studio', value: r.draft_id }] };
return [{ json: { _ok: true, path: plan[0].own ? '/' + plan[0].own : '', body } }];
