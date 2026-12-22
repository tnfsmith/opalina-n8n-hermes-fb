// Chỉ nhận một định dạng đã duyệt. Không tự chọn video thay album.
const cfg = $('Cấu hình').first().json;
const row = $('Đăng: chọn bài').first().json;
const media = JSON.parse(row.media_json);
if (media.length > 1 && media.some(m=>m.kind==='video')) throw new Error('Không đăng tư liệu lẫn định dạng.');
if (cfg.dryRunPost) return [{ json: { kind: 'dry' } }];
const v = media.find(m => m.kind === 'video');
if (v) return [{ json: { kind: 'video', key: v.key } }];
const ck = ['event','pair'].includes(row.image_mode) ? row.image_mode+'_' + (row.theme || 'light') : row.image_mode;
const photos = media.filter(m => m.kind === 'photo').slice(0, cfg.maxPhotos).map((m, i) => ({
  kind: 'photo', idx: i, key: (i === 0 && (['pair','light','event'].includes(row.image_mode)) && m.edits && m.edits[ck]) || m.key }));
return photos.length ? photos.map(p => ({ json: p })) : [{ json: { kind: 'text' } }];
