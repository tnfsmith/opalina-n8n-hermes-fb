// Vẽ nhiều bìa mẫu cùng lúc bằng đúng bộ vẽ của bot (dai-gia.js, ve-bia.js, hoa-tiet.js), chia cho các nhân máy. Dùng cho test-style.mjs và gen-style-anh.mjs.
// viec = [{ th: dịp, bo: '' | 'tapchi' | 'lehoi', ma: style, dai: mẫu dải, them: style tự tạo hoặc null }]; o = { anh: [{ w, h, d }], uu: ưu đãi, thu: chia nhỏ mấy lần (0 = không trả ảnh), mau: [r, g, b] đếm số điểm ảnh sản phẩm }.
import fs from 'node:fs'; import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const src = f => fs.readFileSync(new URL('../n8n/content-studio/code/' + f, import.meta.url), 'utf8'), J = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
export async function veLo(viec, o) {
  const n = Math.min(os.availableParallelism(), viec.length, 6), ra = [];
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise((xong, hong) => { const w = new Worker(new URL(import.meta.url), { workerData: { viec: viec.map((v, i) => ({ ...v, i })).filter((_, i) => i % n === k), o } }); w.on('message', r => { ra[r.i] = r; }); w.on('error', hong); w.on('exit', xong); })));
  return ra;
}
if (!isMainThread && workerData?.viec) {
  const V = new Function('Buffer', src('dai-gia.js') + src('ve-bia.js') + src('hoa-tiet.js') + ';return { buildCover, loadLogo, DAI_GIA };')(Buffer), KIT = J('cover-kit.json'), FONT = J('cover-font.json'), logo = V.loadLogo(J('logo.json')), { viec, o } = workerData;
  for (const v of viec) {
    const goc = KIT[v.th] || KIT.light, kit = v.them ? { light: KIT.light, [v.th]: { ...goc, kieu: { ...goc.kieu, [v.ma]: v.them } } } : KIT;
    const c = V.buildCover(o.anh, v.th, v.bo, kit, FONT, logo, o.uu, v.ma, V.DAI_GIA.find(d => d.ma === v.dai)), r = { i: v.i, w: c.w, h: c.h, sp: 0 };
    if (o.mau) for (let p = 0; p < c.d.length; p += 3) if (c.d[p] === o.mau[0] && c.d[p + 1] === o.mau[1] && c.d[p + 2] === o.mau[2]) r.sp++;
    if (o.thu) { const t = o.thu, w = Math.floor(c.w / t), h = Math.floor(c.h / t), d = new Uint8Array(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let q = 0; q < 3; q++) { let a = 0; for (let j = 0; j < t; j++) for (let l = 0; l < t; l++) a += c.d[((y * t + j) * c.w + x * t + l) * 3 + q]; d[(y * w + x) * 3 + q] = a / t / t; } r.anh = { w, h, d }; }
    parentPort.postMessage(r);
  }
}
