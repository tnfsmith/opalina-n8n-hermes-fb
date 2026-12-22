// ==== bia.js: quy ước ảnh bìa + bộ vẽ bìa thuần JS (dùng chung, build.mjs chèn vào các node cần) ====
// Quy ước: ảnh bìa là ẢNH MỚI. Bìa ghép / bìa dịp lễ được đăng KÈM ĐỦ ảnh gốc; ảnh nhấn / ảnh gốc có logo thay đúng ảnh đầu.
const isPair = mode => /^pair/.test(mode || '');
const BO_CUC = { pair: 'thiệp sang trọng', pair_tapchi: 'tạp chí', pair_lehoi: 'lễ hội' };
const tenBia = mode => BO_CUC[String(mode || '').split('.')[0]] || BO_CUC.pair;
// mode gồm cả kiểu trang trí (kieu.js), nên mỗi kiểu có bìa riêng và quay lại kiểu cũ thì dùng lại bìa cũ.
// uk = khóa ưu đãi (uu-dai.js): mỗi mức giá, mỗi nhãn có bìa riêng, quay lại ưu đãi cũ thì dùng lại bìa cũ.
const coverKey = (mode, theme, uk = '') => 'v3_' + (/^(pair|event)/.test(mode || '') ? mode + '_' + (theme || 'light') : mode) + (uk ? '_u' + uk : '');
const legacyKey = (mode, theme) => ['event', 'pair'].includes(mode) ? mode + '_' + (theme || 'light') : mode;
// Danh sách ảnh sẽ đăng, đúng thứ tự: [bìa mới, ...ảnh gốc]. dropped = số ảnh gốc phải bỏ vì vượt giới hạn. thieu = bìa chưa có dòng ưu đãi.
function postPhotos(media, mode, theme, max, uk = '') {
  const photos = (media || []).filter(m => m.kind === 'photo');
  if (!photos.length) return { keys: [], cover: '', added: false, dropped: 0 };
  const e = photos[0].edits || {}, dung = e[coverKey(mode, theme, uk)] || '', cover = dung || e[coverKey(mode, theme)] || '', old = cover ? '' : e[legacyKey(mode, theme)] || '';
  const added = !!cover && /^(pair|event)/.test(mode);
  const all = [...(cover || old ? [cover || old] : []), ...photos.slice(cover || old ? (added ? 0 : 1) : 0).map(p => p.key)];
  return { keys: all.slice(0, max), cover: cover || old, logo: !!cover, thieu: !!uk && !dung, added, dropped: Math.max(0, all.length - max) };
}
