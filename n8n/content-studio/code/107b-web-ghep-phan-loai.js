// Phân loại (size, mặt/dây/combo): SKU đã có thì cập nhật, thiếu thì thêm, thừa thì xóa. Bấm lại bao nhiêu lần cũng không trùng.
const P = JSON.parse($('Web: chọn bài đăng').first().json.product_json), id = $('Web: phân loại').first().json.id;
const have = $input.all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(v => v.id && v.sku !== undefined);
const body = { create: [], update: [], delete: have.filter(h => !P.variations.some(v => v.sku === h.sku)).map(h => h.id) };
P.variations.forEach((v, i) => { const o = have.find(h => h.sku === v.sku), x = { sku: v.sku, regular_price: v.regular_price, sale_price: v.sale_price || '', menu_order: i, attributes: [{ name: 'Phân loại', option: v.ten }] }; o ? body.update.push({ id: o.id, ...x }) : body.create.push(x); });
return [{ json: { id, body } }];
