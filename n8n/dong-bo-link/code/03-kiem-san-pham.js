// Chỉ đi tiếp khi WordPress xác nhận sản phẩm đang công khai. Bản nháp thì chờ; đăng tay trong WordPress thì lượt rà sau tự thấy.
const cfg = $('Cấu hình').first().json, ds = $('Tìm bài cần gắn link').all().map(i => i.json);
return $input.all().flatMap(({ json: p }, i) => {
  const b = ds[i], loi = p?.error || p?.code;
  if (loi && p?.code !== 'woocommerce_rest_product_invalid_id') return [{ json: { ...b, viec: 'loi', url: '', loi: 'WordPress: ' + String(p.message || p.error?.message || p.error || p.code).slice(0, 160) } }];
  return p?.id === b.product_id && p.status === 'publish' && String(p.permalink || '').startsWith(cfg.site + '/') && !/[?&]/.test(p.permalink) ? [{ json: { ...b, viec: b.status === 'scheduled' ? 'hen' : 'page', url: p.permalink, ten: p.name || b.ten, ...(b.ep ? { gia: { price: Number(p.price) || 0, regular: Number(p.regular_price) || 0 } } : {}) } }]
    : b.ep ? [{ json: { ...b, viec: 'loi', url: '', loi: 'sản phẩm này chưa công khai trên opalina.vn' } }] : [];
});
