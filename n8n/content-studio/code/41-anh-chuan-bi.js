// Quyết định ảnh bìa: dựng bìa ghép (vẽ thuần JS), nhờ model trang trí (light/event) hay chỉ gắn logo (original).
// Chế độ nào cũng có logo Opalina. Bài có ưu đãi (meta.uk) thì bìa có thêm dải giá; đổi ưu đãi không gọi lại model ảnh. THEME_KIT, bai.js và bia.js do build.mjs chèn vào đầu node.
const cfg = $('Cấu hình').first().json;
const row = { ...$input.first().json };
if (row._stop) return [{ json: { ...row, _edit: false } }];
let media = []; try { media = JSON.parse(row.media_json || '[]'); } catch (e) { media = []; }
const ci = media.findIndex(m => m.kind === 'photo');
const mode = row.image_mode || 'none', { bo, ma } = tach(mode), pair = isPair(mode), ai = ['light', 'event'].includes(bo);
const tkey = pair || bo === 'event' ? (row.theme || 'light') : 'light';
const M = docMeta(row), uk = M.uk || '', ud = uk ? { ...M.ud, nhan: tenUuDai(M.ud, pair || bo === 'event' ? tkey : '') } : null;
const cacheKey = coverKey(mode, tkey, uk), baseKey = coverKey(mode, tkey);
const photos = media.filter(m => m.kind === 'photo').map(m => m.key);
const kit = THEME_KIT[tkey] || THEME_KIT.light, canh = (ma && timMa(ma, tkey)?.scene) || kit.scene;
const edits = (ci >= 0 && media[ci].edits) || {}, edit = ci >= 0 && mode !== 'none' && !edits[cacheKey];
// Ảnh model trang trí đã có sẵn: chỉ nối dải giá vào bản đó, không gọi model lần nữa.
const noi = edit && ai && uk && edits[baseKey] ? edits[baseKey] : '';
// Giữ bố cục gốc: ảnh đeo trên người thì giữ người và dáng, chỉ làm đẹp nền/ánh sáng (21/12: ảnh đeo thực tế bị model dựng lại thành ảnh trải phẳng).
const prompt = 'Retouch this jewelry photo for the Opalina Facebook Page. Keep the jewelry EXACTLY identical: same shape, stones, colors, ' +
  'silver/platinum metal tone, size, number of pieces, chain and every detail; do not redesign, re-color, duplicate, crop off or hide any part of it. ' +
  'Keep the original composition, camera angle and framing; if a person is wearing the jewelry, keep the person and pose unchanged. ' +
  'Background and styling: ' + canh + '. Balance exposure and white balance, keep the natural sparkle, jewelry in sharp focus. ' +
  (bo === 'event'
    ? 'Art direction: a finished ' + (tkey === 'light' ? 'luxury brand campaign cover' : 'holiday campaign cover, clearly festive at first glance') + ', not a plain snapshot. Build the scene in three depths: a soft out-of-focus foreground motif entering from one or two corners, the untouched product sharp in the middle, a luminous decorated background with large creamy bokeh. ' +
      'Use one rich color story taken from the setting, real materials (velvet, silk, pine, petals, paper, candlelight), directional warm light and believable contact shadows. Decorate the surroundings generously but arrange everything around the product with clear breathing room. '
    : 'Art direction: one asymmetric editorial accent confined to empty outer background. Use a fine, broken mother-of-pearl light arc with two tiny tapered brush glints at one end, like a hand-drawn flourish. Echo a color already present; use grazing side-light and soft negative space for depth. If no clear space exists, leave it untouched. ') +
  'Never overlay the skin, face, jewelry, clasp, thread or reflections on the product. No added gems, beads, extra jewelry or false sparkle on stones. ' +
  'Keep one outer corner calm and uncluttered for a small brand mark that will be added later. ' +
  'Do not add text, letters, logos, watermarks, hands or people.';
const d = new Date(Date.now() + 7 * 3600e3), dir = 'edited/' + d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + row.draft_id + '-';
return [{ json: { ...row, _pair: pair, _ai: ai && !noi, _noi: !!noi, _ud: ud, _keys: noi ? [noi] : pair ? photos.slice(0, 5) : photos.slice(0, 1), _ma: ma, _them: STYLE_THEM.find(s => s.ma === ma) || null, _dai: ud ? daiDung(mode, tkey, M.ud) : null, _plainMode: ganDai('original', maDai(mode)), _media: media, _ci: ci, _cacheKey: cacheKey, _edit: edit, _cover: ci >= 0 ? media[ci].key : '',
  _prompt: prompt, _model: cfg.imageModel, _fallback: cfg.imageFallback, _quality: cfg.imageQuality,
  _baseKey: baseKey, _editKey: dir + cacheKey + '.jpg', _baseFile: dir + baseKey + '.jpg', _plainCache: coverKey(ganDai('original', maDai(mode)), '', uk), _plainKey: dir + coverKey(ganDai('original', maDai(mode)), '', uk) + '.jpg' } }];
