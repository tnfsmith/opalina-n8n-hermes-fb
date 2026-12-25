// ==== phan-loai.js: phân loại, SKU, giá từng phân loại do anh sửa tay ở mục "Phân loại, SKU" trên content.opalina.vn ====
// Gửi lên: { sku, ton, b, g, v: [{ t: tên, s: SKU, b: giá bán, g: giá gốc (0 = không giảm) }] }. v rỗng = sản phẩm một giá, dùng b và g.
// Lưu hai chỗ: product_json (thứ sẽ đăng) và meta_json.pl (để soạn lại phần lời không làm mất bảng đã sửa).
const PL_TOI_DA = 30, PL_SKU = /^OPL-[A-Z0-9]+(?:-[A-Z0-9]+){1,4}$/, PL_SKU_CON = /^OPL-[A-Z0-9]+(?:-[A-Z0-9]+){1,6}$/;
// Trả { pl } đã chuẩn hóa hoặc { loi } là câu báo cho người sửa.
function docPl(chu) {
  let j; try { j = JSON.parse(chu); } catch (e) { return { loi: 'Bảng phân loại gửi lên không đọc được. Tải lại trang rồi sửa lại.' }; }
  const so = x => Number.isSafeInteger(x) ? x : NaN, gia = (b, g, ten) => !(so(b) >= 10e3 && b <= 1e9) ? 'Giá bán của ' + ten + ' chưa đúng.' : so(g) !== 0 && !(so(g) > b && g <= 2e9) ? 'Giá gốc của ' + ten + ' phải cao hơn giá bán, hoặc để trống.' : '';
  const sku = String(j?.sku || '').trim().toUpperCase(), ton = j?.ton; if (!PL_SKU.test(sku)) return { loi: 'SKU sản phẩm có dạng OPL-RG-GAR-7.' };
  if (!(so(ton) >= 0 && ton <= 9999)) return { loi: 'Tồn kho là số từ 0 đến 9999.' };
  if (!Array.isArray(j.v) || j.v.length > PL_TOI_DA) return { loi: 'Tối đa ' + PL_TOI_DA + ' phân loại.' };
  const v = j.v.map(x => ({ t: String(x?.t || '').replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60), s: String(x?.s || '').trim().toUpperCase(), b: x?.b, g: x?.g || 0 }));
  for (const x of v) { if (!x.t) return { loi: 'Có phân loại chưa đặt tên.' }; if (!PL_SKU_CON.test(x.s)) return { loi: 'SKU của ' + x.t + ' chưa đúng dạng, ví dụ ' + sku + '-M.' }; const l = gia(x.b, x.g, x.t); if (l) return { loi: l }; }
  const trung = (ds, ten) => { const d = ds.find((x, i) => ds.indexOf(x) !== i); return d ? ten + ' “' + d + '” bị trùng.' : ''; }, loi = trung(v.map(x => x.t.toLowerCase()), 'Tên phân loại') || trung([sku, ...v.map(x => x.s)], 'SKU');
  if (loi) return { loi };
  if (!v.length) { const l = gia(j.b, j.g || 0, 'sản phẩm'); if (l) return { loi: l }; }
  return { pl: { sku, ton, v, ...(v.length ? {} : { b: j.b, g: j.g || 0 }) } };
}
// Đặt bảng đã sửa vào bài. Giá đại diện là của Mặt dây (nếu có) hoặc phân loại đầu tiên. Câu trong bài nhắc tới Dây, Combo thì bỏ theo khi không còn bán.
function datPl(P, pl) {
  const chinh = pl.v.find(x => /^mặt dây/i.test(x.t)) || pl.v[0] || pl, variations = pl.v.map(x => ({ ten: x.t, sku: x.s, regular_price: String(x.g || x.b), ...(x.g ? { sale_price: String(x.b) } : {}) }));
  const attributes = [...(P.attributes || []).filter(a => a.name !== 'Phân loại')]; if (variations.length) attributes.push({ name: 'Phân loại', position: attributes.length, visible: true, variation: true, options: variations.map(v => v.ten) });
  let html = String(P.html || ''); const co = re => pl.v.some(x => re.test(x.t));
  if (P.loai === 'mat-day') { if (!co(/^dây/i)) html = html.replace(/<li><strong>Dây<\/strong>[^\n]*<\/li>\n?/g, ''); if (!co(/combo/i)) html = html.replace(/<li><strong>Combo \(Mặt \+ Dây\)<\/strong>[^\n]*<\/li>\n?/g, ''); }
  const giam = pl.v.concat(pl.v.length ? [] : [pl]).map(x => x.g ? (x.g - x.b) * 100 / x.g : 0), nhac = (P.nhac || []).filter(x => !/^mức giảm .* vượt trần|^bài còn nhắc|^bài đang viết là bán trọn bộ/.test(x)); if (Math.max(0, ...giam) > 50) nhac.push('mức giảm ' + Math.floor(Math.max(...giam)) + '% vượt trần 50% của khuyến mãi thông thường');
  if (P.loai === 'mat-day' && !(co(/^dây/i) && co(/combo/i)) && /Combo \(Mặt \+ Dây\)/.test(html)) nhac.push('bài còn nhắc tới dây hoặc combo mà phân loại không còn bán');
  if (P.loai === 'mat-day' && co(/^(?:mặt dây|dây)/i) && /Giá đã gồm cả mặt dây và sợi dây/.test(html)) nhac.push('bài đang viết là bán trọn bộ mặt và dây, phân loại lại có bán riêng. Ghi giá từng món ở Bổ sung thông tin để bot viết lại phần này');
  return { ...P, sku: pl.sku, stock: pl.ton, ton_go: true, regular: chinh.g || chinh.b, sale: chinh.g ? chinh.b : 0, variations, attributes, html, nhac, hieu: { ...(P.hieu || {}), sku: pl.sku, ton: pl.ton, gia: chinh.b, pct: chinh.g ? Math.floor((chinh.g - chinh.b) * 100 / chinh.g + 1e-9) : 0 }, pl_tay: true, loi: (P.loi || []).filter(x => !/^SKU sai mẫu|^chưa có giá/.test(x)) };
}
// ==== hết phan-loai.js ====
