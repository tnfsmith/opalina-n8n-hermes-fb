// Sinh data/logo.json (logo Opalina đóng lên ảnh bìa) từ 2 file PNG nền trong suốt. Cần ImageMagick (lệnh convert hoặc magick).
// Dùng: node scripts/gen-logo.mjs <logo-cho-nen-toi.png> <logo-cho-nen-sang.png>
//   nền tối (sang): chỉ lấy nét chữ, dùng chung opalina-logo-gold-dark-3.png vì nét sắc hơn bản footer; màu được nâng thành vàng sáng
//   nền sáng (toi): logo chữ đậm, ví dụ https://opalina.vn/wp-content/uploads/2026/10/opalina-logo-gold-dark-3.png
// Lưu dạng RLE (mỗi đoạn 5 byte: số điểm, r, g, b, a), viết hex chữ thường (base64 dễ khớp nhầm lệnh grep tìm khóa bí mật), để code node n8n tự giải, không cần thư viện ảnh.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [sang, toi] = process.argv.slice(2); if (!sang || !toi) { console.error('Cần 2 file: <logo nền tối> <logo nền sáng>'); process.exit(1); }
const im = (() => { for (const c of ['magick', 'convert']) try { execFileSync(c, ['-version']); return c; } catch {} throw new Error('Chưa có ImageMagick'); })();
const SANG = [236, 208, 142]; // vàng sáng cùng tông tiêu đề: logo vàng gốc trên nền tối chỉ tương phản ~2,5:1, khó đọc
function pack(file, color) {
  const size = execFileSync(im, [file, '-trim', '+repage', '-resize', '360x90>', '-format', '%w %h', 'info:']).toString().trim().split(' ').map(Number);
  const raw = execFileSync(im, [file, '-trim', '+repage', '-resize', '360x90>', '-depth', '8', 'rgba:-'], { maxBuffer: 1 << 26 });
  const [w, h] = size; if (raw.length !== w * h * 4) throw new Error('Đọc ảnh lỗi: ' + file);
  const out = []; let p = null;
  for (let i = 0; i < w * h; i++) { const a = raw[i * 4 + 3], k = a ? [...(color || [raw[i * 4], raw[i * 4 + 1], raw[i * 4 + 2]]), a] : [0, 0, 0, 0]; if (p && p[0] < 255 && k.every((v, n) => v === p[n + 1])) p[0]++; else out.push(p = [1, ...k]); }
  const vis = raw.filter((_, i) => i % 4 === 3 && _ > 0).length / (w * h);
  if (vis < 0.03 || vis > 0.9) throw new Error(file + ': nền không trong suốt hoặc logo quá mờ (' + Math.round(vis * 100) + '% điểm có màu)');
  return { w, h, hex: Buffer.from(out.flat()).toString('hex') };
}
const doc = 'Logo Opalina đóng lên ảnh bìa. sang = bản cho nền tối (giữ nét chữ gốc, nâng màu vàng cho rõ), toi = bản cho nền sáng. Sinh bằng scripts/gen-logo.mjs từ ' + [sang, toi].map(f => f.split('/').pop()).join(' và ') + '.';
fs.writeFileSync(new URL('../data/logo.json', import.meta.url), JSON.stringify({ _doc: doc, sang: pack(sang, SANG), toi: pack(toi) }));
console.log('OK data/logo.json');
