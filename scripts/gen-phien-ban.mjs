// Sổ version của ba skill Hermes: hermes/phien-ban.json giữ version và mã nội dung (băm mọi tệp của skill). Anh Thái 26/12/2026: mỗi lần cập nhật skill phải có version để đối chiếu.
// Chạy sau cùng, khi đã sửa skill và chạy gen-fb-skill.mjs, gen-web-skill.mjs: node scripts/gen-phien-ban.mjs "đổi gì, một câu"
// Nội dung đã khác bản trên main mà version chưa tăng thì lệnh này báo lỗi; test-skill.mjs cũng báo.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SK = path.join(goc, 'hermes/skills'), SO = path.join(goc, 'hermes/phien-ban.json');
export const SKILL = ['opalina-fb-content', 'opalina-event-visual', 'opalina-web-product'];
export const versionCua = s => (fs.readFileSync(path.join(SK, s, 'SKILL.md'), 'utf8').match(/^version: (\S+)$/m) || [])[1] || '';
export const maCua = s => { const h = crypto.createHash('sha256'), di = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).forEach(e => { const f = path.join(d, e.name); if (e.isDirectory()) di(f); else h.update(path.relative(path.join(SK, s), f) + '\0').update(fs.readFileSync(f)).update('\0'); }); di(path.join(SK, s)); return h.digest('hex').slice(0, 12); };
export const docSo = () => JSON.parse(fs.readFileSync(SO, 'utf8'));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const doi = (process.argv[2] || '').trim(), cu = fs.existsSync(SO) ? docSo() : {}, moi = {}, loi = []; let main = {};
  try { main = JSON.parse(execFileSync('git', ['show', 'origin/main:hermes/phien-ban.json'], { cwd: goc, stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) {} // chưa có sổ trên main thì thôi
  const ngay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10).split('-').reverse().join('/');
  for (const s of SKILL) {
    const version = versionCua(s), ma = maCua(s), m = main[s], ls = (cu[s]?.lich_su || []).filter(x => x.version !== version), truoc = (cu[s]?.lich_su || []).find(x => x.version === version);
    if (m && m.ma !== ma && m.version === version) loi.push(s + ': nội dung đã khác bản ' + version + ' trên main, tăng version trong SKILL.md trước');
    if (!truoc && !doi) loi.push(s + ' ' + version + ': version mới, ghi thêm một câu đổi gì: node scripts/gen-phien-ban.mjs "…"');
    moi[s] = { version, ma, lich_su: [{ version, ngay: truoc?.ngay || ngay, doi: truoc && !(doi && truoc.doi === '') ? truoc.doi : doi }, ...ls].slice(0, 12) };
  }
  if (loi.length) { console.error(loi.join('\n')); process.exit(1); }
  fs.writeFileSync(SO, JSON.stringify(moi, null, 1) + '\n'); console.log('OK hermes/phien-ban.json: ' + SKILL.map(s => s + ' ' + moi[s].version).join(', '));
}
