// Ghép bài theo khung web, lọc câu Hermes, chấm lỗi. Lỗi thì vẫn cho xem nhưng khóa nút đăng.
const { _facts: f, messages, vision_keys, _route, _tepNhac, ...row } = $('Web: chuẩn bị').first().json, res = $input.first().json || {}, pic = $('Web: gắn ảnh').first().json;
const catalog = $('Web: sản phẩm hiện có').all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.name), warn = [];
let ai = null; try { ai = JSON.parse(String(res.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {}
if (!ai) warn.push('Hermes chưa trả lời được (' + String(res.error && (res.error.message || res.error) || res.message || 'không rõ').slice(0, 100) + '), bài dùng câu chuẩn có sẵn.');
const media = JSON.parse(row.media_json).filter(m => m.kind !== 'video'), P = wBuild(f, ai, WEB, catalog, warn), c = wCheck(P, f, WEB, catalog, media.length);
const note = wPlain(ai?.canh_bao || '').slice(0, 200); if (note.length > 5) c.nhac.unshift('AI nhìn ảnh thấy: ' + note);
if (pic.small) c.nhac.push('ảnh chỉ ' + pic.small + ' px do Telegram nén; gửi lại dạng Tệp sẽ nét như ảnh web');
// Khung bài thật trên web có còn giống chuẩn trong repo không
const live = catalog.filter(p => (String(p.description || '').match(/<h3>/g) || []).length >= 6).map(p => [...p.description.matchAll(/<h3>(.*?)<\/h3>/gs)].map(m => wPlain(m[1])));
const gone = live.length ? WEB.khung.filter(k => live.filter(h => h.some(x => x.startsWith(k))).length < live.length / 2) : [];
if (gone.length) c.nhac.push('khung bài trên web đã đổi (không còn thấy: ' + gone.join(', ') + '). Báo người giữ repo cập nhật data/web-standard.json');
c.nhac.push(...(_tepNhac || []));
P.loi = c.loi; P.nhac = [...new Set([...warn, ...c.nhac])];
// Danh mục anh đã chọn tay thì giữ khi soạn lại, không theo cách xếp tự động.
let dm = []; try { dm = JSON.parse(row.meta_json).dm || []; } catch (e) {}
return [{ json: { ...row, status: 'web_review', caption: P.name, product_json: JSON.stringify(dm.length ? datDm(P, dm) : P), updated_ms: Date.now() } }];
