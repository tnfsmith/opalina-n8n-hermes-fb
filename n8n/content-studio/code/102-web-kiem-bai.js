// Ghép bài theo khung web, lọc câu AI viết, chấm lỗi. Lỗi thì vẫn cho xem nhưng khóa nút đăng.
const { _facts: f, _moi: yeuCau = [], _doiTd, messages, vision_keys, _route, _tepNhac, _model, ...row } = $('Web: chuẩn bị').first().json, res = $('Web: soát lời').first().json, pic = $('Web: gắn ảnh').first().json;
const catalog = $('Web: sản phẩm hiện có').all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.name), warn = [];
let ai = null; try { ai = JSON.parse(String(res.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {}
// Câu gọi sai dáng đã nhờ viết lại (node Web: soát lời): thay đúng những câu đó. Viết lại vẫn sai hoặc không trả lời thì wClean bỏ câu, bài dùng câu chuẩn.
const vaDang = (() => { try { return $('Hermes: sửa câu sai dáng').isExecuted ? $('Hermes: sửa câu sai dáng').first().json : null; } catch (e) { return null; } })();
if (ai && vaDang) { let va = {}; try { va = JSON.parse(String(vaDang.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {} (res._sai || []).forEach((x, n) => { const v = typeof va['c' + (n + 1)] === 'string' ? va['c' + (n + 1)] : ''; if (!v || wLacDang(v, f, WEB)) return; const [k, k2] = x.o.split('.'), cho = k2 ? ai[k] : ai, o = k2 || k; if (x.i === undefined) cho[o] = v; else cho[o][x.i] = v; }); }
// Ai viết bài này: ghi lại để hiện trên bản xem trước và trên trang. Rỗng = không ai trả lời được, bài dùng câu chuẩn.
const bai9 = (() => { try { return $('Web: bài 9router').isExecuted ? $('Web: bài 9router').first().json : null; } catch (e) { return null; } })(), nguoiViet = !ai ? '' : _model && bai9?._dung ? _model : 'Hermes';
if (_model && !bai9?._dung) warn.push('Model ' + _model + ' chưa viết được (' + (bai9?._loi9 || 'không rõ') + ')' + (ai ? ', Hermes viết thay.' : '.'));
if (!ai) warn.push('Hermes chưa trả lời được (' + String(res.error && (res.error.message || res.error) || res.message || 'không rõ').slice(0, 100) + '), bài dùng câu chuẩn có sẵn.');
const media = JSON.parse(row.media_json).filter(m => m.kind !== 'video'), M = (() => { try { return JSON.parse(row.meta_json); } catch (e) { return {}; } })(), P0 = wBuild(f, ai, WEB, catalog, warn), P = M.pl ? datPl(P0, M.pl) : P0, c = wCheck(P, f, WEB, catalog, media.length);
const note = wPlain(ai?.canh_bao || '').slice(0, 200); if (note.length > 5) c.nhac.unshift('AI nhìn ảnh thấy: ' + note);
// Tên dáng AI đề nghị khi ảnh không khớp tên đang gọi: trang có nút áp dụng, không tự đổi.
const goiKieu = ai?.kieu_dung ? wTenKieu(wPlain(ai.kieu_dung), WEB) : ''; if (goiKieu && wFind(P.name, goiKieu.toLowerCase()) < 0) P.goi_y = { kieu: goiKieu };
const chuaLam = yeuCau.length ? wPlain(ai?.chua_lam || '').slice(0, 200) : ''; if (chuaLam.length > 5) c.nhac.unshift('AI chưa làm được theo yêu cầu: ' + chuaLam);
if (pic.small) c.nhac.push('ảnh chỉ ' + pic.small + ' px do Telegram nén; gửi lại dạng Tệp sẽ nét như ảnh web');
// Khung bài thật trên web có còn giống chuẩn trong repo không
const live = catalog.filter(p => (String(p.description || '').match(/<h3>/g) || []).length >= 6).map(p => [...p.description.matchAll(/<h3>(.*?)<\/h3>/gs)].map(m => wPlain(m[1])));
const gone = live.length ? WEB.khung.filter(k => live.filter(h => h.some(x => x.startsWith(k))).length < live.length / 2) : [];
if (gone.length) c.nhac.push('khung bài trên web đã đổi (không còn thấy: ' + gone.join(', ') + '). Báo người giữ repo cập nhật data/web-standard.json');
c.nhac.push(...(_tepNhac || []));
// Mấy câu bị bỏ vì gọi sai dáng: gom thành một lời nhắc.
const boDang = warn.filter(t => /gọi dáng là/.test(t)); if (boDang.length) { for (const t of boDang) warn.splice(warn.indexOf(t), 1); warn.push('Bỏ ' + boDang.length + ' câu AI viết gọi sai dáng (' + [...new Set(boDang.map(t => t.match(/“[^”]+”/)[0]))].join(', ') + '), dùng câu chuẩn thay. Muốn lời riêng hơn thì soạn lại lần nữa.'); }
P.nguoi_viet = nguoiViet; P.loi = c.loi; P.nhac = [...new Set([...warn, ...(P.nhac || []), ...c.nhac])];
// Danh mục anh đã chọn tay thì giữ khi soạn lại, không theo cách xếp tự động.
const dm = M.dm || [];
// Soạn lại thì báo đúng những gì đã đổi so với bản trước, và dòng nào không làm đổi thông tin nào.
const cu = (() => { try { return JSON.parse($('Web: đọc bài web').first().json.product_json); } catch (e) { return null; } })(), khac = wKhac(cu, P);
const _bao = !cu?.name ? '' : khac.length ? 'Đã đổi:\n• ' + khac.join('\n• ') + (_doiTd || cu.name !== P.name ? '\nLời bài, thông số, SEO, đường dẫn đã viết lại theo tiêu đề này.' : '') : _doiTd && !yeuCau.length ? 'Tiêu đề đang đúng như vừa ghi, lời bài đã viết lại theo tiêu đề.' : yeuCau.length ? 'Thông tin sản phẩm không đổi. Dòng vừa ghi chỉ được AI dùng khi viết lời: “' + yeuCau.join('; ').slice(0, 200) + '”.' : 'Thông tin giữ nguyên, AI chỉ viết lại phần lời.';
return [{ json: { ...row, _bao, status: 'web_review', caption: P.name, product_json: JSON.stringify(dm.length ? datDm(P, dm) : P), updated_ms: Date.now() } }];
