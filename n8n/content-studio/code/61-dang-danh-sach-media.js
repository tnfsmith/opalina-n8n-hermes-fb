// Chỉ nhận một định dạng đã duyệt. Không tự chọn video thay album.
const cfg = $('Cấu hình').first().json;
const row = $('Đăng: chọn bài').first().json;
const media = JSON.parse(row.media_json);
if (media.length > 1 && media.some(m=>m.kind==='video')) throw new Error('Không đăng tư liệu lẫn định dạng.');
if (cfg.dryRunPost) return [{ json: { kind: 'dry' } }];
const v = media.find(m => m.kind === 'video');
if (v) return [{ json: { kind: 'video', key: v.key } }];
// Bìa ghép / bìa dịp lễ: [bìa mới, ...đủ ảnh gốc]. Ảnh nhấn / ảnh gốc: bản có logo thay ảnh đầu. Quy ước ở bia.js.
const { keys } = postPhotos(media, row.image_mode, row.theme, cfg.maxPhotos, docMeta(row).uk);
return keys.length ? keys.map((key, idx) => ({ json: { kind: 'photo', idx, key } })) : [{ json: { kind: 'text' } }];
