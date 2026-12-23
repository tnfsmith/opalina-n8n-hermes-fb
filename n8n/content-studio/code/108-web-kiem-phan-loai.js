// Đủ phân loại, đúng giá mới cho công khai. Bấm "Lưu nháp WP" thì dừng ở nháp.
const r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), base = $('Web: phân loại').first().json;
if (r._act !== 'wu' && P.variations.length) {
  const got = $input.first().json || {}, made = [...(got.create || []), ...(got.update || [])].filter(v => v.id && !v.error);
  if (made.length !== P.variations.length || P.variations.some(v => !made.some(m => m.sku === v.sku && Number(m.regular_price) === Number(v.regular_price)))) return [{ json: { _ok: false, id: base.id, _loi: 'Tạo phân loại chưa đủ (' + made.length + '/' + P.variations.length + '): ' + String([...(got.create || []), ...(got.update || [])].find(v => v.error)?.error?.message || got.message || got.error?.message || '').slice(0, 200).replace(/[.\s]*$/, '.') + ' Sản phẩm đang để nháp.' } }];
}
return [{ json: { _ok: true, id: base.id, permalink: base.permalink, _publish: r._act === 'wp' } }];
