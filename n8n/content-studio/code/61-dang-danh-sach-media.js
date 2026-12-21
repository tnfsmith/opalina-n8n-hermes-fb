// Danh sách media sẽ đăng: có video thì đăng 1 video (Facebook không cho trộn video với ảnh trong 1 bài qua API);
// không thì tối đa 10 ảnh, ảnh bìa dùng bản đã sửa theo chế độ đang chọn.
const cfg = $('Cấu hình').first().json;
const row = $('Đăng: chọn bài').first().json;
let media = []; try { media = JSON.parse(row.media_json || '[]'); } catch (e) {}
if (cfg.dryRunPost) return [{ json: { kind: 'dry' } }];
const v = media.find(m => m.kind === 'video');
if (v) return [{ json: { kind: 'video', key: v.key } }];
const ck = row.image_mode === 'event' ? 'event_' + (row.theme || 'light') : row.image_mode;
const photos = media.filter(m => m.kind === 'photo').slice(0, cfg.maxPhotos).map((m, i) => ({
  kind: 'photo', idx: i, key: (i === 0 && (row.image_mode === 'light' || row.image_mode === 'event') && m.edits && m.edits[ck]) || m.key }));
return photos.length ? photos.map(p => ({ json: p })) : [{ json: { kind: 'text' } }];
