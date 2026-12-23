// ==== bia.js: quy ước ảnh bìa + bộ vẽ bìa thuần JS (dùng chung, build.mjs chèn vào các node cần) ====
// Quy ước: ảnh bìa là ẢNH MỚI. Bìa ghép / bìa dịp lễ được đăng KÈM ĐỦ ảnh gốc; ảnh nhấn / ảnh gốc có logo thay đúng ảnh đầu.
const isPair = mode => /^pair/.test(mode || '');
const BO_CUC = { pair: 'thiệp sang trọng', pair_tapchi: 'tạp chí', pair_lehoi: 'lễ hội' };
const tenBia = mode => BO_CUC[String(mode || '').split('.')[0]] || BO_CUC.pair;
// mode gồm cả kiểu trang trí (kieu.js), nên mỗi kiểu có bìa riêng và quay lại kiểu cũ thì dùng lại bìa cũ.
// uk = khóa ưu đãi (uu-dai.js): mỗi mức giá, mỗi nhãn có bìa riêng, quay lại ưu đãi cũ thì dùng lại bìa cũ.
// Bìa ghép dùng khóa v4_ từ khi đổi bố cục ảnh chính lớn hơn (23/12/2026); bìa v3_ của bản nháp cũ vẫn dùng được tới khi dựng lại. Mẫu dải ưu đãi (dai-gia.js) chỉ vào khóa khi bài có ưu đãi, nên đổi dải không phải vẽ lại ảnh nền.
const coverKey = (mode, theme, uk = '') => { const m = uk ? mode : boDai(mode); return (isPair(m) ? 'v4_' : 'v3_') + (/^(pair|event)/.test(m || '') ? m + '_' + (theme || 'light') : m) + (uk ? '_u' + uk : ''); };
const legacyKey = (mode, theme) => ['event', 'pair'].includes(boDai(mode)) ? boDai(mode) + '_' + (theme || 'light') : boDai(mode);
// Danh sách ảnh sẽ đăng, đúng thứ tự: [bìa mới, ...ảnh gốc]. dropped = số ảnh gốc phải bỏ vì vượt giới hạn. thieu = bìa chưa có dòng ưu đãi.
function postPhotos(media, mode, theme, max, uk = '') {
  const photos = (media || []).filter(m => m.kind === 'photo');
  if (!photos.length) return { keys: [], cover: '', added: false, dropped: 0 };
  const e = photos[0].edits || {}, lay = k => e[k] || e[k.replace(/^v4_/, 'v3_')] || '', dung = lay(coverKey(mode, theme, uk)), cover = dung || lay(coverKey(mode, theme)), old = cover ? '' : e[legacyKey(mode, theme)] || '';
  const added = !!cover && /^(pair|event)/.test(mode);
  const all = [...(cover || old ? [cover || old] : []), ...photos.slice(cover || old ? (added ? 0 : 1) : 0).map(p => p.key)];
  return { keys: all.slice(0, max), cover: cover || old, logo: !!cover, thieu: !!uk && !dung, added, dropped: Math.max(0, all.length - max) };
}
