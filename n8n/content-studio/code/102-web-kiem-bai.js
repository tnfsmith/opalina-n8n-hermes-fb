// Ghép bài theo khung web, lọc câu AI viết, chấm lỗi. Lỗi thì vẫn cho xem nhưng khóa nút đăng.
const { _facts: f, _moi: yeuCau = [], _doiTd, _ban, messages, vision_keys, _route, _tepNhac, _model, ...row } = $('Web: chuẩn bị').first().json, res = $('Web: soát lời').first().json, pic = $('Web: gắn ảnh').first().json;
const catalog = $('Web: sản phẩm hiện có').all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.name && !(_ban && String(p.id) === String(row.product_ids))), warn = []; // bản sửa của sản phẩm đang bán: không so trùng với chính nó
let ai = null; try { ai = JSON.parse(String(res.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {}
// Câu gọi sai dáng đã nhờ viết lại (node Web: soát lời): thay đúng những câu đó. Viết lại vẫn sai hoặc không trả lời thì wClean bỏ câu, bài dùng câu chuẩn.
const vaDang = (() => { try { return $('Hermes: sửa câu sai dáng').isExecuted ? $('Hermes: sửa câu sai dáng').first().json : null; } catch (e) { return null; } })();
if (ai && vaDang) { let va = {}; try { va = JSON.parse(String(vaDang.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {} (res._sai || []).forEach((x, n) => { const v = typeof va['c' + (n + 1)] === 'string' ? va['c' + (n + 1)] : ''; if (!v || wLacDang(v, f, WEB)) return; const [k, k2] = x.o.split('.'), cho = k2 ? ai[k] : ai, o = k2 || k; if (x.i === undefined) cho[o] = v; else cho[o][x.i] = v; }); }
// Ai viết bài này: ghi lại để hiện trên bản xem trước và trên trang. Rỗng = không ai trả lời được, bài dùng câu chuẩn.
const bai9 = (() => { try { return $('Web: bài 9router').isExecuted ? $('Web: bài 9router').first().json : null; } catch (e) { return null; } })(), nguoiViet = !ai ? '' : _model && bai9?._dung ? _model : 'Hermes';
if (_model && !bai9?._dung) warn.push('Model ' + _model + ' chưa viết được (' + (bai9?._loi9 || 'không rõ') + ')' + (ai ? ', Hermes viết thay.' : '.'));
if (!ai) warn.push('Hermes chưa trả lời được (' + String(res.error && (res.error.message || res.error) || res.message || 'không rõ').slice(0, 100) + '), bài dùng câu chuẩn có sẵn.');
const media = JSON.parse(row.media_json).filter(m => m.kind !== 'video'), M = (() => { try { return JSON.parse(row.meta_json); } catch (e) { return {}; } })(), P0 = wBuild(f, _ban && !wPlain(ai?.mau || '') && bsMau(_ban.truoc) ? { ...(ai || {}), mau: bsMau(_ban.truoc) } : ai, WEB, catalog, warn), P1 = M.pl ? datPl(P0, M.pl) : P0, Pban = _ban ? JSON.parse(row.product_json) : null,
  // Bản sửa chỉ lấy lời bài vừa viết, mọi thông tin bán hàng theo sản phẩm đang bán.
  P = _ban ? { ...bsGhep(Pban, P1), hieu: { ...P1.hieu, sku: Pban.sku, ...(Pban.hieu || {}), kieu: P1.hieu.kieu, da: P1.hieu.da, dai: P1.hieu.dai } } : P1, c = wCheck(P, f, WEB, catalog, media.length);
const note = wPlain(ai?.canh_bao || '').slice(0, 200); if (note.length > 5) c.nhac.unshift('AI nhìn ảnh thấy: ' + note);
// Tên dáng AI đề nghị khi ảnh không khớp tên đang gọi: trang có nút áp dụng, không tự đổi.
const goiKieu = ai?.kieu_dung ? wTenKieu(wPlain(ai.kieu_dung), WEB) : ''; if (goiKieu && wFind(P.name, goiKieu.toLowerCase()) < 0) P.goi_y = { kieu: goiKieu };
const chuaLam = yeuCau.length ? wPlain(ai?.chua_lam || '').slice(0, 200) : ''; if (chuaLam.length > 5) c.nhac.unshift('AI chưa làm được theo yêu cầu: ' + chuaLam);
if (pic.small && !_ban) c.nhac.push('ảnh chỉ ' + pic.small + ' px do Telegram nén; gửi lại dạng Tệp sẽ nét như ảnh web');
// Khung bài thật trên web có còn giống chuẩn trong repo không
const live = catalog.filter(p => (String(p.description || '').match(/<h3>/g) || []).length >= 6).map(p => [...p.description.matchAll(/<h3>(.*?)<\/h3>/gs)].map(m => wPlain(m[1])));
const gone = live.length ? WEB.khung.filter(k => live.filter(h => h.some(x => x.startsWith(k))).length < live.length / 2) : [];
if (gone.length) c.nhac.push('khung bài trên web đã đổi (không còn thấy: ' + gone.join(', ') + '). Báo người giữ repo cập nhật data/web-standard.json');
c.nhac.push(...(_tepNhac || []));
// Mấy câu bị bỏ vì gọi sai dáng: gom thành một lời nhắc.
const boDang = warn.filter(t => /gọi dáng là/.test(t)); if (boDang.length) { for (const t of boDang) warn.splice(warn.indexOf(t), 1); warn.push('Bỏ ' + boDang.length + ' câu AI viết gọi sai dáng (' + [...new Set(boDang.map(t => t.match(/“[^”]+”/)[0]))].join(', ') + '), dùng câu chuẩn thay. Muốn lời riêng hơn thì soạn lại lần nữa.'); }
if (_ban) {
  if (f.viet_rieng) P.rieng = true; if (f.giu_ten) delete P.tieu_de;
  c.nhac = c.nhac.filter(t => !/^mức giảm|giá trọn bộ|^ghi chú là combo|^chỉ có 1 ảnh|^gần giống mẫu đang bán|^ghi chú (?:gọi tắt|không nêu)/.test(t));
  // Thông số viết trong bài phải khớp thuộc tính đang hiện trên trang sản phẩm.
  const tt = x => new Map((x.attributes || []).filter(a => a.id).map(a => [a.id, a.options.join(', ')])), dangCo = tt(Pban), lech = [...tt(P1)].filter(([k, v]) => k !== WEB.thuoc_tinh.giac_cat && dangCo.has(k) && dangCo.get(k) !== v).map(([k, v]) => dangCo.get(k) + ' → ' + v);
  if (lech.length) c.nhac.unshift('thông số trong bản sửa khác thông số đang ghi ở sản phẩm: ' + lech.join('; ') + '. Đúng theo bản sửa thì sửa cả thông số trong WordPress');
}
P.nguoi_viet = nguoiViet; P.loi = c.loi; P.nhac = [...new Set([...warn, ...(P.nhac || []), ...c.nhac])];
// Danh mục anh đã chọn tay thì giữ khi soạn lại, không theo cách xếp tự động.
const dm = M.dm || [];
// Soạn lại thì báo đúng những gì đã đổi so với bản trước, và dòng nào không làm đổi thông tin nào.
const cu = (() => { try { return JSON.parse($('Web: đọc bài web').first().json.product_json); } catch (e) { return null; } })(), khac = wKhac(cu, P);
const _bao = !cu?.name ? '' : khac.length ? 'Đã đổi:\n• ' + khac.join('\n• ') + (_doiTd || cu.name !== P.name ? '\nLời bài, thông số, SEO, đường dẫn đã viết lại theo tiêu đề này.' : '') : _doiTd && !yeuCau.length ? 'Tiêu đề đang đúng như vừa ghi, lời bài đã viết lại theo tiêu đề.' : yeuCau.length ? 'Thông tin sản phẩm không đổi. Dòng vừa ghi chỉ được AI dùng khi viết lời: “' + yeuCau.join('; ').slice(0, 200) + '”.' : 'Thông tin giữ nguyên, AI chỉ viết lại phần lời.';
if (_ban) { const luc = Date.now(), k2 = bsKhacChu(Pban, P), sua = { ma: luc.toString(36), luc, P: bsLoi(P), notes: _ban.notes, ...(_ban.tay ? { tay: _ban.tay } : {}), ...(_ban.dodang ? { dodang: true } : {}) };
  return [{ json: { ...row, _bao: k2.length ? 'Khác bản đang bán:\n• ' + k2.join('\n• ') : 'Bản sửa không khác gì bản đang bán.', meta_json: JSON.stringify({ ...M, sua }), updated_ms: luc } }]; }
return [{ json: { ...row, _bao, status: 'web_review', caption: P.name, product_json: JSON.stringify(dm.length ? datDm(P, dm) : P), updated_ms: Date.now() } }];
