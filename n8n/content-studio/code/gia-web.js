// ==== gia-web.js: giá đang bán trên opalina.vn (Woo Store API) → { price, regular, range, ghi } của đúng món đang viết ====
// Sản phẩm nhiều phân loại: danh sách chỉ cho khoảng giá, mà món rẻ nhất của mẫu mặt dây là sợi dây rời (266.000đ, giảm 9%) chứ không phải chiếc mặt (1.175.000đ, giảm 50%).
// Vì vậy phải đọc thêm giá từng phân loại (?type=variation&parent=…): có "Mặt dây" thì lấy giá mặt dây như sp-web.js, không thì phân loại rẻ nhất, kèm giá gốc của CHÍNH phân loại đó.
const soGiaWeb = p => { const pr = p?.prices || {}, m = 10 ** (Number(pr.currency_minor_unit) || 0), so = v => Math.round(Number(v || 0) / m) || 0; return { gia: so(pr.price), goc: so(pr.regular_price), min: so(pr.price_range?.min_amount), max: so(pr.price_range?.max_amount) }; };
const mangWeb = ds => (ds || []).flatMap(i => { const j = i && i.json !== undefined ? i.json : i; return Array.isArray(j) ? j : Array.isArray(j?.data) ? j.data : [j]; });
// Phân loại đọc về → theo từng sản phẩm. Phân loại chưa đặt giá (0đ) thì bỏ.
function phanLoaiWeb(ds) {
  const m = new Map(); for (const v of mangWeb(ds)) { if (!v || !v.parent || !v.prices) continue; const { gia, goc } = soGiaWeb(v); if (gia > 0) (m.get(Number(v.parent)) || m.set(Number(v.parent), []).get(Number(v.parent))).push({ ten: String(v.variation || '').replace(/^[^:]*:\s*/, '').normalize('NFC').trim(), gia, goc: goc > gia ? goc : 0, con: v.is_in_stock !== false }); }
  return m;
}
const coLi = s => [...String(s || '').toLowerCase().matchAll(/(\d+(?:[.,]\d)?)\s*(?:li|ly)(?![\p{L}])/gu)].map(m => m[1].replace(',', '.'));
// p: sản phẩm của Store API. pl: phanLoaiWeb(…). chu: ghi chú của bài, để chọn đúng cỡ khi mặt dây có hai cỡ. thieu = web có khoảng giá mà chưa đọc được phân loại: chỉ biết "từ …", không được nói giảm bao nhiêu.
function giaWeb(p, pl, chu = '') {
  const { gia, goc, min, max } = soGiaWeb(p); if (!min || min === max) return { price: gia || min, regular: goc > (gia || min) ? goc : 0, range: false };
  const co = pl?.get(Number(p.id)) || [], ds = co.some(v => v.con) ? co.filter(v => v.con) : co; if (!ds.length) return { price: min, regular: 0, range: true, thieu: true };
  const re = a => a.reduce((x, y) => y.gia < x.gia ? y : x), mat = ds.filter(v => /^mặt(?: dây)?(?![\p{L}])/iu.test(v.ten));
  if (mat.length) {
    const cua = li => mat.filter(v => coLi(v.ten).includes(li)), ghi = [...new Set(coLi(chu))].filter(li => cua(li).length), ten = coLi(p.name).find(li => cua(li).length), li = ghi.length === 1 ? ghi[0] : ten, v = re(li ? cua(li) : mat);
    return { price: v.gia, regular: v.goc, range: false, ghi: mat.length > 1 ? v.ten.toLowerCase() : 'mặt dây' };
  }
  const v = re(ds); return { price: v.gia, regular: v.goc, range: ds.some(x => x.gia !== v.gia) };
}
// ==== hết gia-web.js ====
