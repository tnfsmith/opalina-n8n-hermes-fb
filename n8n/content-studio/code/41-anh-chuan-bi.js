// Quyết định có gọi model ảnh không (có ảnh bìa, chế độ light/event, chưa có bản sửa cùng chế độ).
// THEME_KIT do build.mjs chèn vào đầu node.
const cfg = $('Cấu hình').first().json;
const row = { ...$input.first().json };
if (row._stop) return [{ json: { ...row, _edit: false } }];
let media = []; try { media = JSON.parse(row.media_json || '[]'); } catch (e) { media = []; }
const ci = media.findIndex(m => m.kind === 'photo');
const mode = row.image_mode || 'none';
const tkey = mode === 'event' ? (row.theme || 'light') : 'light';
const cacheKey = mode === 'event' ? 'event_' + tkey : mode;
const kit = THEME_KIT[tkey] || THEME_KIT.light;
const cached = ci >= 0 && media[ci].edits && media[ci].edits[cacheKey];
const edit = ci >= 0 && (mode === 'light' || mode === 'event') && !cached;
// Giữ bố cục gốc: ảnh đeo trên người thì giữ người và dáng, chỉ làm đẹp nền/ánh sáng (21/12: ảnh đeo thực tế bị model dựng lại thành ảnh trải phẳng).
const prompt = 'Lightly retouch this jewelry photo for the Opalina Facebook Page. Keep the jewelry EXACTLY identical: same shape, stones, colors, ' +
  'silver/platinum metal tone, size, number of pieces, chain and every detail; do not redesign, re-color, duplicate, crop off or hide any part of it. ' +
  'Keep the original composition, camera angle and framing; if a person is wearing the jewelry, keep the person and pose unchanged. ' +
  'Background and styling: ' + kit.scene + '. Balance exposure and white balance, keep the natural sparkle, jewelry in sharp focus. ' +
  'Do not add text, letters, logos, watermarks, hands or people.';
const d = new Date(Date.now() + 7 * 3600e3);
return [{ json: { ...row, _media: media, _ci: ci, _cacheKey: cacheKey, _edit: edit, _cover: ci >= 0 ? media[ci].key : '',
  _prompt: prompt, _model: cfg.imageModel, _fallback: cfg.imageFallback, _quality: cfg.imageQuality,
  _editKey: 'edited/' + d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + row.draft_id + '-' + cacheKey + '.jpg' } }];
