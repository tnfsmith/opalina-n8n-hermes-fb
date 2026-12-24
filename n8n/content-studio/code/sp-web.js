// ==== sp-web.js: thông tin sản phẩm của một bài website (product_json của dòng …W) theo đúng dạng bài Facebook đang dùng ====
// Mặt dây: báo giá của mặt dây, không lấy giá sợi dây rời làm giá thấp nhất.
function spTuBaiWeb(P, id, link) {
  const pl = P.variations || [], mat = pl.find(v => v.ten === 'Mặt dây'), ds = mat ? [mat] : pl, cost = v => Number(v.sale_price || v.regular_price);
  const gia = Math.min(...(ds.length ? ds.map(cost) : [P.sale || P.regular])), range = ds.some(v => cost(v) !== gia);
  return { id: Number(id), name: P.name, price: gia, regular: !range && P.sale ? P.regular : 0, range, ...(mat ? { ghi: 'mặt dây' } : {}), link };
}
// ==== hết sp-web.js ====
