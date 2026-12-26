// ==== ve-bia.js: bộ vẽ điểm ảnh cho bìa (không cần thư viện, không gọi model, không vẽ lại sản phẩm) ====
// Lý do tự vẽ: Edit Image của n8n (GraphicsMagick) dựng SVG không có chuyển sắc, bóng mờ, chữ. Ảnh vào là BMP, ảnh ra là PNG không nén.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// --- BMP vào, PNG ra ---
function readBmp(b) {
  if (b.length < 54 || b[0] !== 0x42 || b[1] !== 0x4d) return null;
  const off = b.readUInt32LE(10), w = b.readInt32LE(18), hs = b.readInt32LE(22), h = Math.abs(hs), bits = b.readUInt16LE(28), comp = b.readUInt32LE(30);
  if (!(w > 0 && h > 0) || w * h > 4e7 || ![8, 24, 32].includes(bits) || ![0, 3].includes(comp)) return null;
  const stride = (w * bits + 31 >> 5) * 4, swap = comp === 3 && b.readUInt32LE(54) === 255 ? 2 : 0, d = new Uint8Array(w * h * 3), pal = 14 + b.readUInt32LE(14), n = bits / 8;
  if (b.length < off + stride * h) return null;
  for (let y = 0; y < h; y++) {
    let p = off + (hs > 0 ? h - 1 - y : y) * stride, q = y * w * 3;
    for (let x = 0; x < w; x++, p += n, q += 3) { const s = n === 1 ? pal + b[p] * 4 : p; d[q + swap] = b[s + 2]; d[q + 1] = b[s + 1]; d[q + 2 - swap] = b[s]; }
  }
  return { w, h, d };
}
function writePng({ w, h, d }) {
  const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; T[n] = c >>> 0; }
  const chunk = (type, data) => {
    const o = Buffer.alloc(data.length + 12); o.writeUInt32BE(data.length, 0); o.write(type, 4, 'latin1'); data.copy(o, 8);
    let c = 0xffffffff; for (let i = 4; i < data.length + 8; i++) c = T[(c ^ o[i]) & 255] ^ c >>> 8;
    o.writeUInt32BE((c ^ 0xffffffff) >>> 0, data.length + 8); return o;
  };
  const row = w * 3 + 1, raw = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * 3, (y + 1) * w * 3), y * row + 1);
  let a = 1, b = 0; for (let i = 0; i < raw.length;) { const e = Math.min(i + 3800, raw.length); for (; i < e; i++) { a += raw[i]; b += a; } a %= 65521; b %= 65521; }
  const blocks = Math.ceil(raw.length / 65535), z = Buffer.alloc(raw.length + blocks * 5 + 6); z[0] = 0x78; z[1] = 1; let p = 2;
  for (let i = 0; i < raw.length; i += 65535) { const n = Math.min(65535, raw.length - i); z[p] = i + n >= raw.length ? 1 : 0; z.writeUInt16LE(n, p + 1); z.writeUInt16LE(~n & 0xffff, p + 3); raw.copy(z, p + 5, i, i + n); p += 5 + n; }
  z.writeUInt32BE(((b << 16 >>> 0) + a) >>> 0, p);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', z), chunk('IEND', Buffer.alloc(0))]);
}

// --- Vẽ ---
const canvas = (w, h) => ({ w, h, d: new Uint8Array(w * h * 3) });
function px(c, x, y, r, g, b, a) { const i = (y * c.w + x) * 3, d = c.d; d[i] += (r - d[i]) * a; d[i + 1] += (g - d[i + 1]) * a; d[i + 2] += (b - d[i + 2]) * a; }
function eachPx(c, x0, y0, x1, y1, f) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(c.w, Math.ceil(x1)); y1 = Math.min(c.h, Math.ceil(y1)); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) f(x, y); }
function backdrop(c, a, b, cx, cy, reach) { // sáng ở (cx,cy), đậm dần ra mép, có hạt mịn chống sọc màu
  const R = rng(7), D = reach * Math.hypot(c.w, c.h);
  for (let y = 0, i = 0; y < c.h; y++) for (let x = 0; x < c.w; x++, i += 3) { const t = smooth(Math.hypot(x - cx * c.w, (y - cy * c.h) * .82) / D), n = (R() - .5) * 3; for (let k = 0; k < 3; k++) c.d[i + k] = clamp(b[k] + (a[k] - b[k]) * t + n, 0, 255); }
}
function glow(c, x, y, r, col, a) { eachPx(c, x - r, y - r, x + r, y + r, (i, j) => { const q = 1 - ((i - x) ** 2 + (j - y) ** 2) / (r * r); if (q > 0) px(c, i, j, ...col, a * q * q); }); }
function bokeh(c, x, y, r, col, a) { eachPx(c, x - r, y - r, x + r, y + r, (i, j) => { const q = Math.hypot(i - x, j - y) / r; if (q < 1) px(c, i, j, ...col, a * (.55 + .45 * smooth((q - .7) / .25)) * smooth((1 - q) / .12)); }); }
function shadow(c, x, y, w, h, blur, a) { const e = (v, lo, hi) => smooth((v - lo + blur) / (2 * blur)) * smooth((hi - v + blur) / (2 * blur)); eachPx(c, x - blur, y - blur, x + w + blur, y + h + blur, (i, j) => px(c, i, j, 12, 8, 6, a * e(i, x, x + w) * e(j, y, y + h))); }

// Đa giác khử răng cưa (tích lũy diện tích có dấu). paint: [r,g,b] hoặc hàm (x,y) => [r,g,b].
function fill(c, polys, paint, alpha = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of polys) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const w = Math.ceil(x1) - x0 + 3, h = Math.ceil(y1) - y0 + 2; if (!(w > 0 && h > 0) || w * h > 9e6) return;
  const A = new Float32Array(w * h);
  const edge = (ax, ay, bx, by) => {
    if (ay === by) return; let s = 1; if (ay > by) { [ax, ay, bx, by] = [bx, by, ax, ay]; s = -1; } const m = (bx - ax) / (by - ay); let x = ax;
    for (let y = Math.floor(ay), ye = Math.ceil(by); y < ye; y++) {
      const dy = Math.min(y + 1, by) - Math.max(y, ay), xn = x + m * dy, d = dy * s, lo = Math.min(x, xn), hi = Math.max(x, xn), i0 = Math.floor(lo), i1 = Math.ceil(hi), o = y * w;
      if (i1 <= i0 + 1) { const f = .5 * (lo + hi) - i0; A[o + i0] += d * (1 - f); A[o + i0 + 1] += d * f; }
      else { const k = 1 / (hi - lo); let done = 0; for (let i = i0; i < i1; i++) { const l = Math.max(lo, i), r = Math.min(hi, i + 1), part = (r - l) * k, f = .5 * (l + r) - i; A[o + i] += d * part * (1 - f); A[o + i + 1] += d * part * f; } }
      x = xn;
    }
  };
  for (const p of polys) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; edge(a[0] - x0, a[1] - y0, b[0] - x0, b[1] - y0); }
  const fn = typeof paint === 'function';
  for (let y = 0; y < h; y++) { const Y = y + y0; let s = 0; for (let x = 0; x < w; x++) { s += A[y * w + x]; const v = Math.min(1, Math.abs(s)) * alpha, X = x + x0; if (v > .004 && X >= 0 && Y >= 0 && X < c.w && Y < c.h) { const k = fn ? paint(X, Y) : paint; px(c, X, Y, k[0], k[1], k[2], v); } } }
}
const disc = (x, y, rx, ry = rx, rot = 0, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, u = rx * Math.cos(t), v = ry * Math.sin(t); return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Nét có bề rộng thay đổi: w0 → w1 (cùng chiều quay để cộng dồn không khoét lỗ).
function ribbon(pts, w0, w1 = w0) {
  const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2, nx = -(b[1] - a[1]) / l * q, ny = (b[0] - a[0]) / l * q; L.push([pts[i][0] + nx, pts[i][1] + ny]); R.push([pts[i][0] - nx, pts[i][1] - ny]); }
  return L.concat(R.reverse());
}
const bez = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const place = (polys, x, y, s, rot = 0, flip = 1) => { const C = Math.cos(rot) * s, S = Math.sin(rot) * s; return polys.map(p => p.map(([u, v]) => [x + (u * C - v * S) * flip, y + u * S + v * C])); };
// Ánh nhũ kim: dải sáng tối chạy chéo.
const foil = (c1, c2, span = 260) => (x, y) => { const t = ((x + y * .6) / span % 1 + 1) % 1; return mix(c1, c2, .5 + .5 * Math.cos(t * 2 * Math.PI) * (t < .5 ? 1 : .6)); };

// --- Chữ (nét vector dựng sẵn trong cover-font.json) ---
function glyphPolys(path) {
  const out = []; let cur = null, x = 0, y = 0; const t = path.match(/[MLQCZ]|-?\d+/g) || []; let i = 0, op = '';
  const n = () => Number(t[i++]);
  while (i < t.length) {
    if (/[MLQCZ]/.test(t[i])) op = t[i++];
    if (op === 'Z') { cur = null; continue; }
    if (op === 'M') { x = n(); y = n(); cur = [[x, y]]; out.push(cur); op = 'L'; }
    else if (op === 'L') { x = n(); y = n(); cur.push([x, y]); }
    else if (op === 'Q') { const a = n(), b = n(), c = n(), d = n(); for (let k = 1; k <= 6; k++) { const q = k / 6, u = 1 - q; cur.push([u * u * x + 2 * u * q * a + q * q * c, u * u * y + 2 * u * q * b + q * q * d]); } x = c; y = d; }
    else { const p = [n(), n(), n(), n(), n(), n()]; cur.push(...bez([x, y], [p[0], p[1]], [p[2], p[3]], [p[4], p[5]], 8).slice(1)); x = p[4]; y = p[5]; }
  }
  return out;
}
function measure(font, text, size, track = 0) { const k = size / 500; return [...text].reduce((s, ch) => s + (font[ch] ? font[ch][0] * k : size * .28) + track, -track); }
function write(c, font, text, cx, y, size, paint, alpha = 1, track = 0) {
  const k = size / 500; let x = cx - measure(font, text, size, track) / 2;
  for (const ch of text) { const g = font[ch]; if (g && g[1]) fill(c, place(glyphPolys(g[1]), x, y, k), paint, alpha); x += (g ? g[0] * k : size * .28) + track; }
}

// --- Ảnh sản phẩm: chỉ thu phóng đều hai chiều, không cắt, không đổi màu ---
function resample(im, w, h) {
  const o = canvas(w, h), sx = im.w / w, sy = im.h / h;
  if (sx <= 1 && sy <= 1) { for (let y = 0, q = 0; y < h; y++) { const v = clamp((y + .5) * sy - .5, 0, im.h - 1), y0 = v | 0, y1 = Math.min(im.h - 1, y0 + 1), fy = v - y0; for (let x = 0; x < w; x++) { const u = clamp((x + .5) * sx - .5, 0, im.w - 1), x0 = u | 0, x1 = Math.min(im.w - 1, x0 + 1), fx = u - x0; for (let k = 0; k < 3; k++, q++) { const a = im.d[(y0 * im.w + x0) * 3 + k], b = im.d[(y0 * im.w + x1) * 3 + k], e = im.d[(y1 * im.w + x0) * 3 + k], f = im.d[(y1 * im.w + x1) * 3 + k]; o.d[q] = (a + (b - a) * fx) * (1 - fy) + (e + (f - e) * fx) * fy + .5; } } } return o; }
  const t = new Float32Array(w * im.h * 3); // trung bình diện tích theo ngang rồi dọc
  for (let x = 0; x < w; x++) { const a = x * sx, b = Math.min(im.w, a + sx); for (let i = a | 0; i < b; i++) { const f = (Math.min(b, i + 1) - Math.max(a, i)) / (b - a); for (let y = 0; y < im.h; y++) { const s = (y * im.w + i) * 3, q = (y * w + x) * 3; t[q] += im.d[s] * f; t[q + 1] += im.d[s + 1] * f; t[q + 2] += im.d[s + 2] * f; } } }
  const r = new Float32Array(w * 3);
  for (let y = 0; y < h; y++) { r.fill(0); const a = y * sy, b = Math.min(im.h, a + sy); for (let j = a | 0; j < b; j++) { const f = (Math.min(b, j + 1) - Math.max(a, j)) / (b - a), s = j * w * 3; for (let i = 0; i < r.length; i++) r[i] += t[s + i] * f; } const q = y * w * 3; for (let i = 0; i < r.length; i++) o.d[q + i] = r[i] + .5; }
  return o;
}
function paste(c, im, x, y) { for (let j = 0; j < im.h; j++) if (y + j >= 0 && y + j < c.h) for (let i = 0; i < im.w; i++) if (x + i >= 0 && x + i < c.w) { const s = (j * im.w + i) * 3, q = ((y + j) * c.w + x + i) * 3; c.d[q] = im.d[s]; c.d[q + 1] = im.d[s + 1]; c.d[q + 2] = im.d[s + 2]; } }
// Dán có xoay nhẹ quanh tâm (kiểu lễ hội), viền trắng pad quanh ảnh như ảnh in.
function pasteTilt(c, im, cx, cy, rot, pad, foot) {
  const C = Math.cos(rot), S = Math.sin(rot), W = im.w / 2 + pad, H0 = im.h / 2 + pad, H1 = im.h / 2 + foot, R = Math.hypot(W, H1) + 40;
  eachPx(c, cx - R, cy - R, cx + R, cy + R, (x, y) => { // bóng đổ
    const u = (x - cx - 6) * C + (y - cy - 14) * S, v = -(x - cx - 6) * S + (y - cy - 14) * C, e = 22, a = smooth((W - Math.abs(u) + e) / (2 * e)) * smooth((v + H0 + e) / (2 * e)) * smooth((H1 - v + e) / (2 * e)); if (a > 0) px(c, x, y, 10, 6, 6, a * .42); });
  eachPx(c, cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = (x - cx) * C + (y - cy) * S, v = -(x - cx) * S + (y - cy) * C, a = clamp(W - Math.abs(u) + .5) * clamp(v + H0 + .5) * clamp(H1 - v + .5); if (a <= 0) return;
    const X = u + im.w / 2 - .5, Y = v + im.h / 2 - .5, k = clamp(Math.min(X, im.w - 1 - X, Y, im.h - 1 - Y) + 1); let p = [253, 251, 247];
    if (k > 0) { const xx = clamp(X, 0, im.w - 1), yy = clamp(Y, 0, im.h - 1), x0 = xx | 0, y0 = yy | 0, x1 = Math.min(im.w - 1, x0 + 1), y1 = Math.min(im.h - 1, y0 + 1), fx = xx - x0, fy = yy - y0, g = (i, j, n) => im.d[(j * im.w + i) * 3 + n]; p = [0, 1, 2].map(n => { const t = (g(x0, y0, n) * (1 - fx) + g(x1, y0, n) * fx) * (1 - fy) + (g(x0, y1, n) * (1 - fx) + g(x1, y1, n) * fx) * fy; return p[n] + (t - p[n]) * k; }); }
    px(c, x, y, ...p, a); });
}

// --- Bố cục không cắt ảnh: mỗi khối có bề rộng = a·cao + b, ghép hàng/cột cho các mép thẳng nhau ---
const leaf = (r, i) => ({ a: r, b: 0, set: (x, y, w, h, o) => { o[i] = { x, y, w, h }; } });
const hbox = (k, g) => ({ a: k.reduce((s, c) => s + c.a, 0), b: k.reduce((s, c) => s + c.b, 0) + g * (k.length - 1), set: (x, y, w, h, o) => { for (const c of k) { const cw = c.a * h + c.b; c.set(x, y, cw, h, o); x += cw + g; } } });
const vbox = (k, g) => { const s = k.reduce((t, c) => t + 1 / c.a, 0), a = 1 / s; return { a, b: (k.reduce((t, c) => t + c.b / c.a, 0) - g * (k.length - 1)) * a, set: (x, y, w, h, o) => { for (const c of k) { const ch = (w - c.b) / c.a; c.set(x, y, w, ch, o); y += ch + g; } } }; };
function arrange(ratios, W, H, g) {
  const L = ratios.map(leaf), [p, ...q] = L, n = L.length;
  const tries = n === 1 ? [p] : n === 2 ? [hbox(L, g), vbox(L, g)] : [hbox([p, vbox(q, g)], g), vbox([p, hbox(q, g)], g), ...(n === 4 ? [vbox([hbox(L.slice(0, 2), g), hbox(L.slice(2), g)], g)] : []), ...(n === 5 ? [vbox([hbox(L.slice(0, 2), g), hbox(L.slice(2), g)], g), hbox([vbox(L.slice(0, 2), g), vbox(L.slice(2), g)], g)] : [])];
  let best = null;
  for (const t of tries) { let h = H, w = t.a * h + t.b; if (w > W) { w = W; h = (w - t.b) / t.a; } if (!(h > 0)) continue; const o = []; t.set((W - w) / 2, (H - h) / 2, w, h, o); if (o.some(r => !(r.w > 40 && r.h > 40))) continue; const area = o.reduce((s, r) => s + r.w * r.h, 0) + .8 * o[0].w * o[0].h; if (!best || area > best.area) best = { area, o, w, h }; }
  return best;
}

// --- Họa tiết theo dịp: chỉ vẽ trên nền, trước khi dán ảnh, nên không bao giờ đè sản phẩm ---
const GOLD = [hex('#a8762f'), hex('#fff0c2')];
function ball(c, x, y, r, col) { fill(c, [disc(x, y, r)], (i, j) => { const d = Math.hypot(i - x + r * .35, j - y + r * .4) / (r * 1.6); return mix(mix(col, [255, 255, 255], .45), mix(col, [0, 0, 0], .45), smooth(d)); }); fill(c, [disc(x - r * .36, y - r * .42, r * .2, r * .12, -.6)], [255, 255, 255], .75); }
function star4(c, x, y, r, col, a = 1) { fill(c, [Array.from({ length: 16 }, (_, i) => { const t = i / 16 * 2 * Math.PI, q = i % 4 ? (i % 2 ? .16 : .12) : 1; return [x + Math.sin(t) * r * q, y - Math.cos(t) * r * q]; })], col, a); glow(c, x, y, r * .8, Array.isArray(col) ? col : GOLD[1], a * .4); }
function star5(x, y, r, rot = 0) { return Array.from({ length: 10 }, (_, i) => { const t = i / 10 * 2 * Math.PI + rot, q = i % 2 ? .42 : 1; return [x + Math.sin(t) * r * q, y - Math.cos(t) * r * q]; }); }
function pine(c, x, y, len, rot, R, tone = 0) { // một cành thông có lá kim, cong nhẹ
  const sp = bez([0, 0], [len * .3, -len * .08], [len * .7, -len * .02], [len, len * .12]), greens = ['#0f3d2c', '#1f6146', '#3b8a63', '#7fb58f'].map(hex), T = q => place([q], x, y, 1, rot);
  fill(c, T(ribbon(sp, len * .03, len * .008)), hex('#5a4028'));
  for (let l = 0; l < 3; l++) for (let i = 1; i < sp.length; i++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const [a, b] = sp[i], g = len * (.15 + .12 * R()) * (1.15 - i / sp.length * .5), t = s * (.55 + .45 * R()), e = [a + Math.cos(t) * g, b + Math.sin(t) * g]; fill(c, T(ribbon([[a, b], [(a + e[0]) / 2 + 2, (b + e[1]) / 2 + s * 2], e], len * .012, 1)), mix(greens[l], greens[l + 1], R() * .8), .95); }
}
function petalFlower(c, x, y, r, n, c1, c2, rot, core) { // hoa nhiều cánh, cánh chuyển sắc
  for (let i = 0; i < n; i++) { const t = rot + i / n * 2 * Math.PI, p = place([[...bez([0, 0], [r * .62, -r * .55], [r * 1.02, -r * .5], [r, 0], 12), ...bez([r, 0], [r * 1.02, r * .5], [r * .62, r * .55], [0, 0], 12)]], x, y, 1, t); fill(c, p, (u, v) => mix(c1, c2, smooth(Math.hypot(u - x, v - y) / r)), .97); fill(c, place([ribbon([[r * .2, 0], [r * .8, 0]], 1.6, .6)], x, y, 1, t), c1, .5); }
  for (let i = 0; i < 9; i++) { const t = i * .698 + rot, q = r * .34; fill(c, [ribbon([[x, y], [x + Math.cos(t) * q, y + Math.sin(t) * q]], 1.6, 1.2)], core, .9); fill(c, [disc(x + Math.cos(t) * q, y + Math.sin(t) * q, r * .045)], core); } fill(c, [disc(x, y, r * .11)], core);
}
function leafShape(c, x, y, len, rot, c1, c2) { const p = [...bez([0, 0], [len * .3, -len * .26], [len * .75, -len * .2], [len, 0], 14), ...bez([len, 0], [len * .75, len * .2], [len * .3, len * .26], [0, 0], 14)]; fill(c, place([p], x, y, 1, rot), (u, v) => mix(c1, c2, clamp(((u - x) * Math.cos(rot) + (v - y) * Math.sin(rot)) / len))); fill(c, place([ribbon([[0, 0], [len * .92, 0]], 2, .6)], x, y, 1, rot), c2, .6); }
function rose(c, x, y, r, c1, c2, rot) { for (let l = 0; l < 4; l++) { const n = 6 - l, q = r * (1 - l * .22); for (let i = 0; i < n; i++) { const t = rot + l * .6 + i / n * 2 * Math.PI, u = x + Math.cos(t) * q * .5, v = y + Math.sin(t) * q * .5; fill(c, [disc(u, v, q * .62, q * .5, t)], (a, b) => mix(c2, c1, smooth(Math.hypot(a - x, b - y) / q * .95)), 1); fill(c, [ribbon(Array.from({ length: 9 }, (_, k) => { const w = t - .9 + k * .22; return [x + Math.cos(w) * q * .98, y + Math.sin(w) * q * .98]; }), 1, 1.8)], c2, .35); } } fill(c, [disc(x, y, r * .16)], c2); }
function lotus(c, x, y, r, c1, c2) { for (const [k, s] of [[1, .95], [.78, 1.08], [.5, 1.16], [.2, 1.2]]) for (const d of [-1, 1]) { const t = -Math.PI / 2 + d * k * 1.15, L = r * s; fill(c, place([[...bez([0, 0], [L * .25, -L * .3], [L * .75, -L * .22], [L, 0], 12), ...bez([L, 0], [L * .75, L * .22], [L * .25, L * .3], [0, 0], 12)]], x, y, 1, t), (u, v) => mix(c2, c1, smooth(Math.hypot(u - x, v - y) / L)), .96); fill(c, place([ribbon([[L * .1, 0], [L * .95, 0]], 1.4, .5)], x, y, 1, t), c1, .5); } }
function lantern(c, x, y, r, col, gold) { fill(c, [ribbon([[x, y - r * 3], [x, y - r]], 2)], gold); glow(c, x, y, r * 2.6, [255, 196, 110], .45); fill(c, [disc(x, y, r, r * .86, 0, 40)], (u, v) => mix([255, 214, 130], col, smooth(Math.hypot((u - x) / r, (v - y) / r) * 1.05))); for (const k of [-.62, -.25, .25, .62]) fill(c, [ribbon(bez([x, y - r * .86], [x + r * k * 1.5, y - r * .5], [x + r * k * 1.5, y + r * .5], [x, y + r * .86], 16), 1.6)], gold, .65); for (const s of [-1, 1]) fill(c, [rect(x - r * .36, y + s * r * .86 - 5, r * .72, 10)], foil(...GOLD, 60)); for (let i = -2; i <= 2; i++) fill(c, [ribbon([[x + i * 5, y + r * .9], [x + i * 7, y + r * 1.8]], 2.4, 1)], col); }
function burst(c, x, y, r, col, R) { for (let i = 0; i < 26; i++) { const t = i / 26 * 2 * Math.PI, q = r * (.72 + .28 * R()); fill(c, [ribbon([[x + Math.cos(t) * r * .2, y + Math.sin(t) * r * .2], [x + Math.cos(t) * q, y + Math.sin(t) * q + r * .06]], .8, 3)], col, .85); glow(c, x + Math.cos(t) * q, y + Math.sin(t) * q + r * .06, 9, GOLD[1], .9); } glow(c, x, y, r * .7, GOLD[1], .35); }
function bow(c, x, y, r, c1, c2) { for (const s of [-1, 1]) { fill(c, place([[...bez([0, 0], [r * .5, r * .2], [r * .95, r * 1.3], [r * .6, r * 1.5], 14), ...bez([r * .35, r * 1.45], [r * .5, r], [r * .2, r * .4], [0, 0], 14)]], x, y, 1, 0, s), (u, v) => mix(c1, c2, clamp((v - y) / r / 1.4))); fill(c, place([[...bez([0, 0], [r * .4, -r * .9], [r * 1.35, -r * .75], [r * 1.15, 0], 16), ...bez([r * 1.15, 0], [r, r * .55], [r * .4, r * .35], [0, 0], 16)]], x, y, 1, 0, s), (u, v) => mix(c2, c1, smooth(Math.abs(u - x) / r))); fill(c, place([ribbon(bez([r * .12, 0], [r * .4, -r * .3], [r * .7, -r * .3], [r * .95, -r * .1], 12), 3, 1)], x, y, 1, 0, s), c1, .7); } fill(c, [disc(x, y, r * .2, r * .24)], (u, v) => mix(c2, c1, clamp((v - y + r * .2) / r / .5))); }

const HOA_CO = ['thong', 'hong', 'hoa', 'sen', 'trang', 'phaohoa', 'sao', 'ruybang', 'la']; // các kiểu vẽ ngay trong decorate
// Trang trí hai góc đối nhau: (0,0) là góc trên trái, (1,1) là góc dưới phải; k = độ lớn; rich = kiểu lễ hội.
// Kiểu mới nằm ở hoa-tiet.js (HOA_TIET); các kiểu đầu tiên vẽ ngay dưới đây.
function decorate(c, deco, accent, k, rich, R, dark, hb = 130) {
  const W = c.w, H = c.h, g = foil(...GOLD, 220), at = [[0, 0, 1], [W, H, -1]], acc = hex(accent), light = mix(acc, [255, 255, 255], .72), deep = mix(acc, [30, 0, 0], .35);
  const leafs = [hex('#2f5d43'), hex('#86ab84')], corner = f => { for (const [x, y, s] of at) f((u, v) => [x + s * u * k, y + s * v * k], s > 0 ? 0 : Math.PI, s); };
  if (HOA_TIET[deco]) HOA_TIET[deco]({ c, W, H, k, g, acc, light, deep, R, rich, dark, hb, goc: corner });
  if (deco === 'thong') { corner((p, r) => { for (const [u, v, l, t] of [[-30, 60, 330, .12], [40, -30, 330, 1.35], [-20, 10, 300, .72], [120, 10, 210, .35], [10, 130, 210, 1.05]]) pine(c, ...p(u, v), l * k, t + r, R); for (const [u, v, q] of [[88, 96, 30], [168, 62, 19], [60, 176, 21]]) ball(c, ...p(u, v), q * k, u === 168 ? hex('#d9a441') : hex('#b3202c')); for (const [u, v] of [[128, 128], [142, 140], [126, 146]]) ball(c, ...p(u, v), 9 * k, hex('#d43a3f')); }); }
  if (deco === 'hong') corner((p, r) => { for (const [u, v, t] of [[150, 50, .1], [60, 160, 1.4], [190, 110, .5], [100, 200, 1.05]]) leafShape(c, ...p(u, v), 110 * k, t + r, ...leafs); for (const [u, v, q] of [[78, 74, 74], [190, 48, 48], [54, 190, 50]]) rose(c, ...p(u, v), q * k, mix(light, acc, .35), deep, u); for (let i = 0; i < 6; i++) { const [x, y] = p(120 + R() * 260, 90 + R() * 210); fill(c, [disc(x, y, 15 * k, 9 * k, R() * 6)], mix(acc, light, R()), .8); } });
  if (deco === 'hoa') corner((p, r) => { for (const [u, v, t] of [[130, 60, .15], [70, 130, 1.35], [190, 40, .3], [50, 190, 1.2], [150, 120, .75]]) leafShape(c, ...p(u, v), 128 * k, t + r, ...leafs); for (const [u, v, q, n] of [[86, 82, 74, 8], [204, 62, 50, 7], [62, 206, 52, 7], [168, 150, 32, 6]]) petalFlower(c, ...p(u, v), q * k, n, mix(acc, [255, 255, 255], .12), light, u, hex('#e2ad3d')); });
  if (deco === 'sen') corner((p, r, s) => { fill(c, [disc(...p(70, 150), 170 * k, 60 * k, .1)], (x, y) => mix(leafs[0], leafs[1], clamp((x / W + y / H) / 2)), .9); lotus(c, ...p(130, s > 0 ? 190 : 60), 118 * k, hex('#fbe3ea'), hex('#d8527f')); lotus(c, ...p(300, s > 0 ? 100 : 40), 58 * k, hex('#fdeef2'), hex('#e0809f')); });
  if (deco === 'trang') { glow(c, W * .915, H * .085, 280 * k, [255, 226, 160], .6); fill(c, [disc(W * .915, H * .085, 100 * k, 100 * k, 0, 60)], (x, y) => mix([255, 249, 222], [246, 208, 128], smooth(Math.hypot(x - W * .885, y - H * .065) / (170 * k)))); lantern(c, 92 * k, 206 * k, 52 * k, hex('#c0362c'), GOLD[1]); lantern(c, 210 * k, 122 * k, 34 * k, hex('#d9772b'), GOLD[1]); for (const [x, y, s] of [[W * .1, H * .94, 1.3], [W * .88, H * .95, 1.2]]) for (let i = 0; i < 4; i++) fill(c, [ribbon(Array.from({ length: 26 }, (_, j) => { const t = j / 25 * 4.6, q = (46 - i * 11) * s * k; return [x + i * 14 + (t < Math.PI ? -Math.cos(t) * q : q + (t - Math.PI) * 20), y - (t < Math.PI ? Math.sin(t) * q : 0)]; }), 3)], g, .8); }
  if (deco === 'phaohoa') { for (const [x, y, r] of [[.1, .08, 150], [.9, .11, 190], [.95, .9, 130], [.05, .93, 170]]) burst(c, x * W, y * H, r * k, g, R); }
  if (deco === 'sao') { corner(p => { for (const [u, v, q] of [[74, 74, 50], [170, 48, 26], [52, 168, 28], [140, 138, 16]]) { const [x, y] = p(u, v); fill(c, [star5(x + 3, y + 5, q * k, .2)], [60, 0, 0], .35); fill(c, [star5(x, y, q * k, .2)], g); } }); for (const t of [0, 1, 2]) for (const [x, y, s] of at) fill(c, [ribbon(bez([x, y + s * (250 + t * 22) * k], [x + s * 130 * k, y + s * (190 + t * 26) * k], [x + s * 180 * k, y + s * (120 + t * 10) * k], [x + s * (330 + t * 26) * k, y]), 5 - t)], g, .75); }
  if (deco === 'ruybang') { corner((p, r, s) => { fill(c, [[p(0, 170), p(0, 236), p(236, 0), p(170, 0)]], (x, y) => mix(acc, deep, .5 + .5 * Math.sin((x - y) / 60))); for (const e of [176, 230]) fill(c, [ribbon([p(0, e), p(e, 0)], 3)], g); }); bow(c, 104 * k, 104 * k, 74 * k, ...(dark ? [GOLD[1], hex('#b98a3c')] : [light, deep])); }
  if (deco === 'la') corner((p, r) => { for (const [a, b, d, e] of [[p(-20, 60), p(130, 70), p(230, 50), p(360, 96)], [p(60, -20), p(70, 130), p(50, 230), p(96, 360)]]) { const st = bez(a, b, d, e, 9); fill(c, [ribbon(st, 3, 1)], g); st.forEach(([x, y], i) => { if (!i) return; const q = st[i - 1], t = Math.atan2(y - q[1], x - q[0]); for (const s of [-1, 1]) leafShape(c, x, y, (52 - i * 3) * k, t + s * .75, ...GOLD); }); } });
  // Lớp hạt: tuyết, cánh hoa, kim tuyến, đèn mờ
  const n = rich ? 46 : 16; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, q = R(); if (dark) bokeh(c, x, y, (10 + 34 * q * q) * k, mix(GOLD[1], acc, R() * .5), .07 + .13 * R()); }
  for (let i = 0; i < (rich ? 90 : 26); i++) { const x = R() * W, y = R() * H, q = R(); if (['thong', 'chau', 'tuyet'].includes(deco) && dark) glow(c, x, y, (3 + 6 * q) * k, [255, 255, 255], .75); else if (['maidao', 'hong', 'hoa', 'sen', 'thu', 'tulip', 'camchuong'].includes(deco) && q < .45) fill(c, [disc(x, y, (7 + 8 * q) * k, (4 + 5 * q) * k, R() * 6)], mix(light, acc, R() * .6), .7); else if (rich && q < .5) fill(c, place([rect(-5, -2, 10, 4)], x, y, k, R() * 6), g, .75); else if (q > .9) star4(c, x, y, (8 + 10 * R()) * k, GOLD[1], .85); }
}

// --- Logo ---
// Dán logo đúng màu gốc. tone 'sang' = bản dùng trên nền tối, 'toi' = bản dùng trên nền sáng.
function drawLogo(c, logo, x, y, w, tone) {
  const v = logo[tone], h = w * v.h / v.w, s = v.w / w, a = v.rgba; x = Math.round(x); y = Math.round(y);
  eachPx(c, x, y, x + w, y + h, (i, j) => { let r = 0, g = 0, b = 0, q = 0, n = 0; const u = (i - x) * s, t = (j - y) * s; for (let m = 0; m < 3; m++) for (let l = 0; l < 3; l++) { const X = Math.min(v.w - 1, u + (l + .5) * s / 3 | 0), Y = Math.min(v.h - 1, t + (m + .5) * s / 3 | 0), p = (Y * v.w + X) * 4, k = a[p + 3]; r += a[p] * k; g += a[p + 1] * k; b += a[p + 2] * k; q += k; n++; } if (q) px(c, i, j, r / q, g / q, b / q, q / n / 255); });
  return h;
}
// Ảnh đơn: chọn góc trống nhất (ít chi tiết nhất). Góc nào cũng có chi tiết thì nối thêm dải thương hiệu bên dưới, không che ảnh.
function logoSpot(im, bw, bh, m) {
  const st = Math.max(1, Math.round(Math.min(im.w, im.h) / 420)), L = (x, y) => { const p = (y * im.w + x) * 3; return lum(im.d[p], im.d[p + 1], im.d[p + 2]); };
  const spots = [['br', 1, 1], ['bl', 0, 1], ['tr', 1, 0], ['tl', 0, 0]].map(([name, r, b], order) => {
    const x = Math.round(r ? im.w - m - bw : m), y = Math.round(b ? im.h - m - bh : m), pad = Math.round(bh * .5); let e = 0, n = 0, s = 0, s2 = 0, strong = 0;
    for (let j = Math.max(st, y - pad); j < Math.min(im.h - st, y + bh + pad); j += st) for (let i = Math.max(st, x - pad); i < Math.min(im.w - st, x + bw + pad); i += st) { const v = L(i, j), d = Math.abs(v - L(i - st, j)) + Math.abs(v - L(i, j - st)); e += d; if (d > 26) strong++; s += v; s2 += v * v; n++; }
    const mean = s / n, sd = Math.sqrt(Math.max(0, s2 / n - mean * mean)); return { name, x, y, mean, busy: e / n + sd * .35 + strong / n * 120 + order * .4 };
  });
  return spots.sort((a, b) => a.busy - b.busy)[0];
}
// Ảnh đã in sẵn chữ OPALINA (nhiều ảnh sản phẩm lấy từ opalina.vn): so hình chữ của logo với phần tư trên và phần tư dưới của ảnh, không phụ thuộc màu.
// Đo trên 94 ảnh thật của opalina.vn ngày 25/12/2026: ảnh có logo 0,70 đến 0,94, ảnh không có cao nhất 0,45. Logo kiểu chữ cũ (mẫu 2859) thì không nhận ra.
const CO_LOGO = .6;
function anhXam(G, w, h, W) { // thu nhỏ về W cột, mỗi điểm là trung bình của ô
  const H = Math.max(1, Math.round(h * W / w)), k = w / W, o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const y0 = Math.min(h - 1, y * k | 0), y1 = Math.min(h, Math.max(y0 + 1, (y + 1) * k | 0)); for (let x = 0; x < W; x++) { const x0 = x * k | 0, x1 = Math.min(w, Math.max(x0 + 1, (x + 1) * k | 0)); let s = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) s += G[j * w + i]; o[y * W + x] = s / ((y1 - y0) * (x1 - x0)); } }
  return { g: o, w: W, h: H };
}
function doLogo(im, logo) { // 0 = không giống chút nào, 1 = trùng khít
  const v = logo.toi, tw = 56, th = 7, N = tw * th, T = new Float32Array(N), sx = v.w / tw, sy = v.h / th, G = new Float32Array(im.w * im.h); let m = 0, tt = 0, best = 0;
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { let a = 0, n = 0; for (let q = j * sy | 0; q < Math.min(v.h, (j + 1) * sy); q++) for (let l = i * sx | 0; l < Math.min(v.w, (i + 1) * sx); l++) { a += v.rgba[(q * v.w + l) * 4 + 3]; n++; } m += T[j * tw + i] = a / n; }
  m /= N; for (let i = 0; i < N; i++) { T[i] -= m; tt += T[i] * T[i]; }
  for (let i = 0, p = 0; i < G.length; i++, p += 3) G[i] = lum(im.d[p], im.d[p + 1], im.d[p + 2]);
  const goc = anhXam(G, im.w, im.h, Math.min(im.w, 900));
  for (let f = .075; f <= .4; f *= 1.06) { // f: bề ngang chữ so với bề ngang ảnh
    const W = Math.round(tw / f); if (W > goc.w) continue; const { g, h } = anhXam(goc.g, goc.w, goc.h, W), Y = Math.ceil(h / 4);
    for (const [y0, y1] of [[0, Y], [h - Y, h]]) for (let y = y0; y + th <= y1; y++) {
      let a = 0, b = 0; for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const t = g[(y + j) * W + i]; a += t; b += t * t; }
      for (let x = 0; ; x++) {
        const d = b - a * a / N; // nền phẳng thì bỏ qua cho nhanh
        if (d > N * 40) { let c = 0; for (let j = 0, q = 0; j < th; j++) { const o = (y + j) * W + x; for (let i = 0; i < tw; i++, q++) c += g[o + i] * T[q]; } best = Math.max(best, Math.abs(c) / Math.sqrt(d * tt)); }
        if (x + tw >= W) break; for (let j = 0; j < th; j++) { const o = (y + j) * W + x, r = g[o], t = g[o + tw]; a += t - r; b += t * t - r * r; }
      }
    }
  }
  return best;
}
function stampLogo(im, logo) {
  if (doLogo(im, logo) >= CO_LOGO) return { im, spot: 'có sẵn' };
  const bw = Math.round(Math.min(im.w * .27, im.h * .36)), bh = Math.ceil(bw * logo.toi.h / logo.toi.w), m = Math.round(Math.min(im.w, im.h) * .038), s = logoSpot(im, bw, bh, m);
  if (s.busy > 24) { const band = Math.round(bh + m * 1.7), c = canvas(im.w, im.h + band); fill(c, [rect(-2, im.h - 2, c.w + 4, band + 4)], [252, 248, 241]); paste(c, im, 0, 0); fill(c, [rect(0, im.h, c.w, Math.max(2, im.h * .002))], foil(...GOLD, im.w / 3)); drawLogo(c, logo, (c.w - bw) / 2, im.h + (band - bh) / 2, bw, 'toi'); return { im: c, spot: 'dải dưới' }; }
  const bright = s.mean > 132, tone = bright ? 'toi' : 'sang', c = { w: im.w, h: im.h, d: im.d.slice() };
  eachPx(c, s.x - bh * 2.4, s.y - bh * 2.4, s.x + bw + bh * 2.4, s.y + bh * 3.4, (i, j) => { const dx = Math.max(s.x - i, 0, i - s.x - bw) / bh / 2.4, dy = Math.max(s.y - j, 0, j - s.y - bh) / bh / 2.4, a = smooth(1 - Math.hypot(dx, dy)); const v = bright ? 255 : 0; px(c, i, j, v, v, v, a * .15); });
  drawLogo(c, logo, s.x, s.y, bw, tone); return { im: c, spot: s.name };
}

// --- Dải giá và khuyến mãi: luôn có chỗ riêng, không đè lên ảnh sản phẩm ---
// u = ưu đãi đã tính (uu-dai.js), ten = nhãn in ra, D = mẫu dải (dai-gia.js), acc = màu nhấn của kiểu trang trí. Con số giảm chỉ in khi có đủ hai giá.
const vndBia = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ', SILVER = [hex('#7f93ad'), hex('#f4f8fd')], TRANG_NGA = [255, 252, 244];
function writeAt(c, font, text, x, y, size, paint, alpha = 1, track = 0) { const w = measure(font, text, size, track); write(c, font, text, x + w / 2, y, size, paint, alpha, track); return w; }
const sang = p => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(p[0]) + .7152 * f(p[1]) + .0722 * f(p[2]); };
const tuongPhan = (a, b) => { const x = sang(a), y = sang(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// Màu của dải lấy theo màu nhấn: tối dần cho tới khi chữ ngà đọc rõ ở chỗ sáng nhất.
const nenDip = acc => { let s = acc; for (let i = 0; i < 40 && tuongPhan(s, TRANG_NGA) < 5.2; i++) s = mix(s, [20, 6, 10], .06); return [mix(s, [16, 4, 8], .42), s]; };
// Vùng nền phía sau dải kính: thu nhỏ rồi làm nhòe, trả hàm lấy màu tại (x, y).
function nhoe(c, x, y, w, h, o = 10) {
  const W = Math.max(2, Math.ceil(w / o)), H = Math.max(2, Math.ceil(h / o)); let a = new Float32Array(W * H * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let n = 0; const q = (j * W + i) * 3; for (let v = 1; v < o; v += 3) for (let u = 1; u < o; u += 3) { const X = clamp(Math.round(x + i * o + u), 0, c.w - 1), Y = clamp(Math.round(y + j * o + v), 0, c.h - 1), p = (Y * c.w + X) * 3; a[q] += c.d[p]; a[q + 1] += c.d[p + 1]; a[q + 2] += c.d[p + 2]; n++; } a[q] /= n; a[q + 1] /= n; a[q + 2] /= n; }
  for (let l = 0; l < 3; l++) { const b = new Float32Array(a.length); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let k = 0; k < 3; k++) { let s = 0, n = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= W || J >= H) continue; s += a[(J * W + I) * 3 + k]; n++; } b[(j * W + i) * 3 + k] = s / n; } a = b; }
  return (X, Y) => { const u = clamp((X - x) / o - .5, 0, W - 1), v = clamp((Y - y) / o - .5, 0, H - 1), i = u | 0, j = v | 0, I = Math.min(W - 1, i + 1), J = Math.min(H - 1, j + 1), f = u - i, g = v - j; return [0, 1, 2].map(k => (a[(j * W + i) * 3 + k] * (1 - f) + a[(j * W + I) * 3 + k] * f) * (1 - g) + (a[(J * W + i) * 3 + k] * (1 - f) + a[(J * W + I) * 3 + k] * f) * g); };
}
// Độ phủ của dải trong suốt tính theo từng ô: chỗ nền êm thì trong veo, chỗ có họa tiết sáng nằm sau chữ thì phủ đậm hơn vừa đủ để đọc.
function luoiPhu(x, y, w, h, mo, can, toi, o = 18) {
  const W = Math.ceil(w / o) + 1, H = Math.ceil(h / o) + 1; let a = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let xau = null, s = 0; for (let v = 0; v < o; v += 3) for (let u = 0; u < o; u += 3) { const p = mo(clamp(Math.round(x + i * o + u), Math.ceil(x), Math.floor(x + w) - 1), clamp(Math.round(y + j * o + v), Math.ceil(y), Math.floor(y + h) - 1)), q = sang(p); if (!xau || (toi ? q > s : q < s)) { xau = p; s = q; } } a[j * W + i] = can(xau); }
  for (const lon of [true, true, false]) { const b = new Float32Array(a.length); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0, n = 0, m = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= W || J >= H) continue; const q = a[J * W + I]; s += q; n++; m = Math.max(m, q); } b[j * W + i] = lon ? m : s / n; } a = b; }
  return (X, Y) => { const u = clamp((X - x) / o, 0, W - 1), v = clamp((Y - y) / o, 0, H - 1), i = u | 0, j = v | 0, I = Math.min(W - 1, i + 1), J = Math.min(H - 1, j + 1), f = u - i, g = v - j; return (a[j * W + i] * (1 - f) + a[j * W + I] * f) * (1 - g) + (a[J * W + i] * (1 - f) + a[J * W + I] * f) * g; };
}
// Hình dải. Vé có mép răng cưa hai đầu, ruy băng có đuôi gấp vẽ riêng ở nenDai.
function hinhDai(hinh, x, y, w, h) {
  if (hinh === 'bo' || hinh === 'khung') return bo(x, y, w, h, h * .13);
  if (hinh === 'tron') return [[-Math.PI / 2, x + w - h / 2], [Math.PI / 2, x + h / 2]].flatMap(([t0, X]) => Array.from({ length: 33 }, (_, i) => { const t = t0 + i / 32 * Math.PI; return [X + Math.cos(t) * h / 2, y + h / 2 + Math.sin(t) * h / 2]; }));
  if (hinh === 'tem') { // răng cưa bốn phía như con tem: mỗi cạnh một hàng nửa hình tròn lõm vào
    const canhTem = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / 19), dx = (bx - ax) / L, dy = (by - ay) / L, r = L / n * .3; return [[ax, ay], ...Array.from({ length: n }, (_, i) => { const m = (i + .5) / n * L; return Array.from({ length: 7 }, (_, k) => { const t = Math.PI * (1 - k / 6), u = m + Math.cos(t) * r, v = Math.sin(t) * r; return [ax + dx * u - dy * v, ay + dy * u + dx * v]; }); }).flat()]; };
    return [...canhTem(x, y, x + w, y), ...canhTem(x + w, y, x + w, y + h), ...canhTem(x + w, y + h, x, y + h), ...canhTem(x, y + h, x, y)];
  }
  if (hinh !== 've') return rect(x, y, w, h);
  const n = Math.max(5, Math.round(h / 30)), r = h / n * .34, canh = (X, s) => Array.from({ length: n }, (_, i) => { const m = (i + .5) / n * h, Y = s > 0 ? y + m : y + h - m; return Array.from({ length: 9 }, (_, k) => { const t = -Math.PI / 2 + k / 8 * Math.PI; return [X - s * Math.cos(t) * r, Y + s * Math.sin(t) * r]; }); }).flat();
  return [[x, y], [x + w, y], ...canh(x + w, 1), [x + w, y + h], [x, y + h], ...canh(x, -1)];
}
// Vẽ nền dải, trả bộ màu cho chữ và con dấu.
function nenDai(c, x, y, w, h, D, acc, bleed, trong) {
  const kim = foil(...(D.bac ? SILVER : GOLD), w / 3), hinh = bleed ? 'phang' : D.hinh, vung = [hinhDai(hinh, x, y, w, h)], net = Math.max(1.4, trong * .014), ria = trong * .06;
  const duong = (d, day, a) => fill(c, [ribbon([[x + d, y + d], [x + w - d, y + d]], day), ribbon([[x + d, y + h - d], [x + w - d, y + h - d]], day), ribbon([[x + d, y + d], [x + d, y + h - d]], day), ribbon([[x + w - d, y + d], [x + w - d, y + h - d]], day)], kim, a);
  const vienBo = (d, day, son, a) => { const ngoai = bo(x + d, y + d, w - 2 * d, h - 2 * d, Math.max(4, h * .13 - d)), trongRa = bo(x + d + day, y + d + day, w - 2 * d - 2 * day, h - 2 * d - 2 * day, Math.max(3, h * .13 - d - day)).reverse(); fill(c, [ngoai, trongRa], son, a); };
  if (D.nen === 'kinh' || D.nen === 'trong') { // nhìn xuyên xuống nền bìa; phủ thêm vừa đủ để chữ luôn đọc rõ
    const mo = D.nen === 'kinh' ? nhoe(c, x, y, w, h) : (X, Y) => { const p = (Y * c.w + X) * 3; return [c.d[p], c.d[p + 1], c.d[p + 2]]; }, mau = []; for (let j = 2; j < h - 2; j += 5) for (let i = 2; i < w - 2; i += 5) mau.push(mo(Math.min(c.w - 1, Math.round(x + i)), Math.min(c.h - 1, Math.round(y + j))));
    const tb = mau.reduce((s, p) => s + lum(...p), 0) / mau.length, toi = tb < 150, phu = toi ? mix(nenDip(acc)[0], [8, 12, 22], .6) : [255, 253, 249], chu = toi ? TRANG_NGA : mix(acc, [24, 8, 12], .72), nhan = toi ? GOLD[1] : mix(hex('#6f4714'), [30, 10, 0], .15);
    const tach = p => Math.min(tuongPhan(p, chu), tuongPhan(p, nhan)), goc = D.nen === 'kinh' ? .24 : .08, can = p => { let a = goc; while (a < .94 && tach(mix(p, phu, a)) < 4.6) a += .03; return a; }, phuTai = luoiPhu(x, y, w, h, mo, can, toi);
    if (!bleed && D.nen === 'kinh') shadow(c, x + 2, y + h * .05, w - 4, h * .95, trong * .12, .22);
    fill(c, vung, (X, Y) => mix(mix(mo(X, Y), phu, phuTai(X, Y)), [255, 255, 255], toi && D.nen === 'kinh' ? .07 * smooth(1 - (Y - y) / h * 1.8) : 0));
    if (bleed) for (const q of [y + trong * .055, y + h - trong * .055]) fill(c, [ribbon([[x, q], [x + w, q]], net)], kim, .95);
    else if (D.nen === 'kinh') { vienBo(0, Math.max(1.6, net * .9), [255, 255, 255], toi ? .5 : .95); vienBo(ria, net * .7, kim, .7); } else { vienBo(0, net * 1.7, kim, 1); vienBo(ria, net * .7, kim, .8); }
    return { chu, nhan, kim, dau: nenDip(acc).reverse(), phuTai };
  }
  const [c0, c1] = D.nen === 'dip' ? nenDip(acc) : D.nen.map(hex), nhat = !!D.chu, chu = nhat ? hex(D.chu) : TRANG_NGA, nhan = D.nhan ? hex(D.nhan) : GOLD[1];
  if (hinh === 'ruybang') for (const s of [-1, 1]) { // đuôi ruy băng gấp ra sau
    const X = s < 0 ? x : x + w, d = h * .1, L = Math.min(34, w * .036), v = h * .86, toi = mix(c0, [0, 0, 0], .28); fill(c, [[[X - s * 26, y + d], [X + s * L, y + d], [X + s * L * .45, y + d + v / 2], [X + s * L, y + d + v], [X - s * 26, y + d + v]]], (i, j) => mix(toi, c0, clamp(Math.abs(i - X) / L))); fill(c, [[[X, y + h], [X - s * 26, y + h], [X - s * 26, y + d + v], [X, y + d + v]].map(p => p), [[X - s * 26, y + h], [X, y + h], [X - s * 26, y + d + v]]], mix(c0, [0, 0, 0], .6));
  }
  if (!bleed) shadow(c, x + 2, y + trong * .06, w - 4, h - trong * .04, trong * .14, nhat ? .3 : .4);
  const lua = hinh === 'ruybang' ? (i, j) => .1 * Math.sin((i + j * .35) / w * 15) * Math.sin((j - y) / h * Math.PI) : () => 0, anh = D.kim ? foil(hex(D.nen[0]), hex(D.nen[1]), w * .62) : D.ma === 'xacu' ? (i, j) => { const t = (i - x + (j - y) * 1.4) / w * 9, m = mix(c0, c1, .55 + .45 * Math.sin(t * .8)); return mix(m, t % 2 < 1 ? [226, 214, 236] : [206, 230, 230], .22 + .16 * Math.sin(t * 1.7 + 1)); } : null;
  fill(c, vung, anh || ((i, j) => { const m = mix(c1, c0, smooth(Math.hypot((i - x - w * .5) / w, (j - y) / h * .5) * 1.5)), l = lua(i, j); return l > 0 ? mix(m, c1, l * 3) : l < 0 ? mix(m, c0, -l * 3) : m; }));
  if (D.vien === 'ngoc') { const r = trong * .052, buoc = r * 2.06, X0 = x + (bleed ? 0 : h * .1), n = Math.floor((w - (bleed ? 0 : h * .2)) / buoc), le = (w - (bleed ? 0 : h * .2) - n * buoc) / 2 + r; for (const q of bleed ? [y + r * 1.2, y + h - r * 1.2] : [y, y + h]) { fill(c, [ribbon([[X0, q], [X0 + n * buoc + le, q]], net)], kim, .9); for (let i = 0; i < n; i++) ngocTrai(c, X0 + le + i * buoc, q, r); } if (!bleed) vienBo(ria * 1.5, net * .7, kim, .8); }
  else if (hinh === 'tron') for (const [d, day, a] of [[0, net * 1.4, 1], [ria, net * .7, .75]]) fill(c, [hinhDai('tron', x + d, y + d, w - 2 * d, h - 2 * d), hinhDai('tron', x + d + day, y + d + day, w - 2 * d - 2 * day, h - 2 * d - 2 * day).reverse()], kim, a);
  else if (hinh === 'tem') { const d = trong * .13; fill(c, [ribbon([[x + d, y + d], [x + w - d, y + d]], net), ribbon([[x + d, y + h - d], [x + w - d, y + h - d]], net), ribbon([[x + d, y + d], [x + d, y + h - d]], net), ribbon([[x + w - d, y + d], [x + w - d, y + h - d]], net)], nhan, .55); }
  else if (hinh === 'bo') { vienBo(0, net * 1.3, kim, 1); vienBo(ria, net * .7, kim, .8); }
  else if (hinh === 've') { const cham = []; for (let i = x + trong * .2; i < x + w - trong * .2; i += 15) for (const q of [y + trong * .06, y + h - trong * .06]) cham.push(rect(i, q - net / 2, 8, net)); fill(c, cham, kim, .95); }
  else if (D.kim) { if (bleed) for (const q of [y + trong * .055, y + h - trong * .055]) fill(c, [ribbon([[x, q], [x + w, q]], net)], hex(D.kim), .7); else { const k2 = hex(D.kim); for (const [d, day] of [[trong * .05, net], [trong * .085, net * .6]]) fill(c, [ribbon([[x + d, y + d], [x + w - d, y + d]], day), ribbon([[x + d, y + h - d], [x + w - d, y + h - d]], day), ribbon([[x + d, y + d], [x + d, y + h - d]], day), ribbon([[x + w - d, y + d], [x + w - d, y + h - d]], day)], k2, .7); } }
  else if (['den', 'dem'].includes(D.ma) && !bleed) { duong(trong * .05, net, .95); duong(trong * .085, net * .6, .7); }
  else for (const q of [y + trong * .055, y + h - trong * .055]) fill(c, [ribbon([[x + (bleed ? 0 : ria), q], [x + w - (bleed ? 0 : ria), q]], net)], kim, .95);
  return { chu, nhan, kim, dau: D.dau ? D.dau.map(hex) : [mix(c1, [255, 255, 255], .08), mix(c0, [0, 0, 0], .2)], nhat };
}
// Con dấu răng cưa nhũ kim, tối đa ba dòng: [nhỏ, TO, nhỏ].
function seal(c, x, y, r, dong, font, [d0, d1] = ['#e02a34', '#8c0f1b'].map(hex), bac = false) {
  const kim = bac ? SILVER : GOLD, n = 28, ring = Array.from({ length: n * 2 }, (_, i) => { const t = i / n * Math.PI, q = r * (i % 2 ? .93 : 1); return [x + Math.cos(t) * q, y + Math.sin(t) * q]; });
  fill(c, [ring.map(([a, b]) => [a + r * .03, b + r * .06])], [30, 0, 0], .35); fill(c, [ring], foil(...kim, r * 1.7)); fill(c, [disc(x, y, r * .87, r * .87, 0, 60)], (i, j) => mix(d0, d1, smooth(Math.hypot(i - x + r * .3, j - y + r * .3) / (r * 1.25))));
  const [tren, to, duoi] = dong, s = Math.min(r * (duoi ? .72 : .8), r * .8 * r * 1.5 / measure(font, to, r * .8)), nho = r * .27, cao = nho * .72 + r * .13 + s * .72 + (duoi ? r * .13 + nho * .72 : 0); let v = y - cao / 2 + (duoi ? 0 : -r * .02);
  v += nho * .72; write(c, font, tren, x, v, nho, kim[1], 1, r * .035); v += r * .13 + s * .72; write(c, font, to, x + 1, v + 3, s, mix(d1, [0, 0, 0], .5), .45); write(c, font, to, x, v, s, TRANG_NGA); if (duoi) write(c, font, duoi, x, v + r * .13 + nho * .72, nho, kim[1], 1, r * .035);
}
// Chữ trong con dấu: tiết kiệm nhiều tiền thì ghi tiền, ít thì ghi phần trăm (uu-dai.js → inTo). Làm tròn xuống, không bao giờ in cao hơn mức thật.
const chuDau = u => { if (u.to === 'pct') return ['GIẢM', String(u.giam).replace('.', ',') + '%']; const v = u.tiet_kiem, so = (n, d) => String(+(Math.floor(n * 10 ** d + 1e-6) / 10 ** d)).replace('.', ','); return v >= 1e6 ? ['GIẢM', so(v / 1e6, v % 1e4 ? 3 : 2), 'TRIỆU'] : ['GIẢM', so(v / 1000, 0) + 'K']; };
// Combo có giá từng món (u.mon): dải cao thêm một hàng dưới ghi "COMBO 2 MÓN" và giá, mức giảm của từng món; hàng trên in con số tổng.
// Tên món viết HOA vì bộ chữ của bìa chỉ có đủ dấu tiếng Việt ở chữ hoa.
const CAO_COMBO = 1.46, tenNgan = (m, ds) => { const s = (/^(?:mặt (?:dây|đá)|dây (?:chuyền|cổ)|vòng cổ|bông tai|hoa tai|khuyên tai|(?:lắc|vòng) (?:tay|chân)|cài áo|hộp quà|món thứ \p{L}+|\p{L}+)/iu.exec(m.ten) || [m.ten])[0]; return ds.filter(x => x.ten.toLowerCase().startsWith(s.toLowerCase() + ' ') || x.ten === s).length > 1 ? m.ten.split(' ').slice(0, 4).join(' ') : s; };
function hangCombo(c, x, y, w, h, u, f, S) {
  const gold = S.nhan, ivory = S.chu, pad = h * .32, nhan = u.mon.length > 1 ? 'COMBO ' + u.mon.length + ' MÓN' : 'TRỌN BỘ', ns = h * .36, nw = measure(f, nhan, ns, ns * .05), pw = nw + ns * 1.3, ph = h * .66, L = x + pad + pw + h * .3, max = x + w - pad - L;
  fill(c, [ribbon([[x + pad, y], [x + w - pad, y]], Math.max(1, h * .02))], gold, .55);
  fill(c, [bo(x + pad, y + (h - ph) / 2, pw, ph, ph / 2)], S.vienThuoc(pw)); writeAt(c, f, nhan, x + pad + (pw - nw) / 2, y + h / 2 + ns * .36, ns, S.chuThuoc, 1, ns * .05);
  const ten = m => tenNgan(m, u.mon).toUpperCase(), gia = m => vndBia(m.thu) + (!u.tong && m.giam > 0 ? ' -' + String(m.giam).replace('.', ',') + '%' : ''), cach = '  +  ';
  let mieng = u.mon.flatMap((m, i) => [...(i ? [[cach, gold]] : []), [ten(m) + ' ', gold], [(u.tong ? 'LẺ ' : '') + gia(m), ivory]]), dai = s => mieng.reduce((a, [t]) => a + measure(f, t, s), 0), s = Math.min(h * .46, h * .46 * max / dai(h * .46));
  if (s < h * .27) { mieng = u.mon.flatMap((m, i) => [...(i ? [[cach, gold]] : []), [ten(m), ivory]]); s = Math.min(h * .44, h * .44 * max / dai(h * .44)); } // nhiều món quá thì chỉ ghi tên, giá từng món nằm trong bài
  let v = L + Math.max(0, (max - dai(s)) / 2); for (const [t, m] of mieng) v += writeAt(c, f, t, v, y + h / 2 + s * .36, s, m);
}
function dealBar(c, x, y, w, h, u, ten, FONT, bleed = false, D = DAI_GIA.find(d => d.ma === 'son'), acc = hex('#a5262f')) {
  const f = FONT.sans, fit = (t, size, max, tr = 0) => Math.min(size, size * max / measure(f, t, size, tr)), S = nenDai(c, x, y, w, h, D, acc, bleed, u.mon && u.thu ? h / CAO_COMBO : h), gold = S.nhan, ivory = S.chu;
  S.vienThuoc = pw => S.nhat ? mix(S.chu, S.dau[0], .55) : foil(...(D.bac ? SILVER : GOLD), pw); S.chuThuoc = S.nhat ? [255, 250, 238] : mix(mix(S.dau[1], [0, 0, 0], .35), [40, 6, 10], .4); // viên thuốc "giảm 30%", "COMBO 2 MÓN"
  const ca = h; if (u.mon && u.thu) { h = h / CAO_COMBO; hangCombo(c, x, y + h, w, ca - h - ca * .055, u, f, S); } else if (u.combo && u.thu) ten = (ten || u.ten) + ' · COMBO' + (u.soMon ? ' ' + u.soMon + ' MÓN' : '');
  const big = u.tiet_kiem > 0 && u.thu > 0, pad = h * .2, r = h * (bleed || ['khung', 'bo', 'tron', 'tem'].includes(D.hinh) ? .46 : .53); let L = x + pad, R = x + w - pad; ten = (ten || u.ten || 'ƯU ĐÃI').toUpperCase();
  if (big) { seal(c, x + pad * .7 + r, y + h / 2, r, chuDau(u), f, S.dau, D.bac); L = x + pad * .7 + r * 2 + h * .2; }
  if (!u.thu) { // chỉ có nhãn
    const size = fit(ten, h * .44, w * .8, h * .03), base = y + h * (u.den ? .56 : .655), tw = measure(f, ten, size, h * .03); write(c, f, ten, x + w / 2, base, size, ivory, 1, h * .03);
    for (const s of [-1, 1]) star4(c, x + w / 2 + s * (tw / 2 + h * .3), base - size * .36, h * .13, gold);
    if (u.den) write(c, f, 'đến hết ' + u.den, x + w / 2, y + h * .82, h * .15, gold, .95); return;
  }
  const now = (u.tu ? 'TỪ ' : '') + vndBia(u.thu); // nhiều phân loại: đây là giá thấp nhất
  if (!big) { // có giá, không có mức giảm
    const size = fit(now, h * .46, w * .46), ls = fit(ten, h * .3, w * .36, h * .02); writeAt(c, f, ten, L + h * .1, y + h * .5 + ls * .36, ls, gold, 1, h * .02);
    const nw = measure(f, now, size); writeAt(c, f, now, R - nw - h * .05, y + h * (u.den ? .56 : .5) + size * (u.den ? .2 : .36), size, ivory); if (u.den) { const t = 'đến hết ' + u.den, s = h * .14; writeAt(c, f, t, R - measure(f, t, s) - h * .05, y + h * .83, s, gold, .95); } return;
  }
  // Có giảm giá: con dấu ghi con số TO, giữa là giá khách trả, phải là giá gốc gạch đi và con số còn lại.
  const old = vndBia(u.goc), them = u.to === 'pct' ? 'tiết kiệm ' + vndBia(u.tiet_kiem) : u.giam > 0 ? 'giảm ' + String(u.giam).replace('.', ',') + '%' : 'giá gốc', wide = R - L, rightW = wide * .37, os = fit(old, h * .25, rightW), ss = fit(them, h * (u.to === 'pct' ? .145 : .2), rightW * .92), ls = fit(ten + (u.den ? ' · đến ' + u.den : ''), h * .17, wide * .6, h * .012), ps = fit(now, h * .47, wide * .585);
  writeAt(c, f, ten, L, y + h * .32, ls, gold, 1, h * .012); if (u.den) writeAt(c, f, ' · đến ' + u.den, L + measure(f, ten, ls, h * .012) + h * .012, y + h * .32, ls, gold, .95, h * .012);
  writeAt(c, f, now, L, y + h * .4 + ps * .86, ps, ivory);
  const ow = measure(f, old, os), ox = R - ow; writeAt(c, f, old, ox, y + h * .42, os, ivory, .82); fill(c, [ribbon([[ox - os * .12, y + h * .42 - os * .26], [ox + ow + os * .12, y + h * .42 - os * .46]], Math.max(2, os * .1))], gold);
  const tw = measure(f, them, ss), ph = ss * 1.62, pw = tw + ss * 1.1, py = y + h * .54; fill(c, [bo(R - pw, py, pw, ph, ph / 2)], S.vienThuoc(pw)); writeAt(c, f, them, R - pw + (pw - tw) / 2, py + ph / 2 + ss * .3, ss, S.chuThuoc);
}
// Ảnh đơn: nối dải khuyến mãi bên dưới ảnh, ảnh giữ nguyên từng điểm ảnh. Mẫu trong suốt: phần nối thêm là bóng soi của chân ảnh, làm nhòe, nên dải tiệp màu với ảnh.
function addDeal(im, u, ten, FONT, D, acc) {
  const h = Math.round(Math.max(im.w * .165, Math.min(im.w, im.h) * .13) * (u.mon && u.thu ? CAO_COMBO : 1)), c = canvas(im.w, im.h + h); c.d.set(im.d);
  if (D && ['kinh', 'trong'].includes(D.nen)) { for (let j = 0; j < h; j++) { const n = Math.max(0, im.h - 1 - j) * im.w * 3; c.d.set(im.d.subarray(n, n + im.w * 3), (im.h + j) * im.w * 3); } const mo = nhoe(c, 0, im.h, im.w, h, Math.max(10, Math.round(im.w / 50))); eachPx(c, 0, im.h, im.w, im.h + h, (i, j) => px(c, i, j, ...mo(i, j), 1)); }
  dealBar(c, 0, im.h, im.w, h, u, ten, FONT, true, D, acc); return c;
}

// --- Dựng bìa ghép 1080x1350 (4:5) ---
// style = bố cục ('' thiệp, tapchi, lehoi); ma = kiểu trang trí của dịp (cover-kit.json → kieu), trống = kiểu đầu tiên của dịp. Mục trong kieu có deco thì vẽ họa tiết đó, không thì mã kiểu cũng là mã họa tiết.
function buildCover(photos, theme, style, KIT, FONT, logo, deal = null, ma = '', dai = undefined) {
  const goc = KIT[theme] || KIT.light, k0 = goc.kieu?.[ma] || (ma && KIT.light.kieu?.[ma] ? { ...KIT.light.kieu[ma], title: goc.title } : {}), kit = { ...goc, ...k0, deco: k0.deco || (HOA_TIET[ma] || HOA_CO.includes(ma) ? ma : goc.deco) }, W = 1080, H = 1350, c = canvas(W, H), R = rng([...theme + style + ma].reduce((s, x) => s * 31 + x.charCodeAt(0) | 0, 17)), [d0, d1] = kit.dark.map(hex), [l0, l1] = kit.light.map(hex), ratios = photos.map(p => p.w / p.h), g = foil(...GOLD, 240), acc = hex(kit.accent);
  const fitSize = (font, text, size, max, track = 0) => Math.min(size, size * max / measure(font, text, size, track)), CD = deal ? Math.round(134 * (deal.mon && deal.thu ? CAO_COMBO : 1)) : 0; // CD = cao của dải giá; combo: dải giá cao thêm một hàng, ảnh nhường chỗ
  if (style === 'tapchi') { // nền giấy sáng, khoảng thở rộng, ảnh lớn, chữ nằm dưới
    backdrop(c, l0, l1, .35, .3, .75); fill(c, [rect(W * .56, -2, W * .46, H + 4)], mix(l0, acc, .2), .75); decorate(c, kit.deco, kit.accent, .62, false, R, false, 110);
    const T = deal ? 54 : 70, yd = 1254 - CD, room = deal ? yd - 52 - 108 - T : 1000, best = arrange(ratios, W - 128, room, 30); if (!best) return null; const lift = (room - best.h) * .1, ty = Math.min(deal ? yd - 54 : 1190, T + (room + best.h) / 2 - lift + (deal ? 116 : 160));
    best.o.forEach((r, i) => { const x = Math.round(64 + r.x), y = Math.round(T + r.y - lift); shadow(c, x + 4, y + 16, r.w, r.h, 24, .26); const im = resample(photos[i], Math.round(r.w), Math.round(r.h)); fill(c, [rect(x - 7, y - 7, im.w + 14, im.h + 14)], [255, 253, 249]); paste(c, im, x, y); });
    const size = fitSize(FONT.script, kit.title, deal ? 96 : 104, 760); let mucDe = mix(acc, [20, 10, 10], .25); for (let i = 0; i < 20 && tuongPhan(mucDe, mix(l0, acc, .2)) < 3.6; i++) mucDe = mix(mucDe, [20, 10, 10], .1); write(c, FONT.script, kit.title, W / 2, ty, size, mucDe); fill(c, [ribbon([[W / 2 - 150, ty + 36], [W / 2 + 150, ty + 36]], 1.6)], g);
    if (deal) dealBar(c, 64, yd, W - 128, CD, deal, deal.nhan, FONT, false, dai, acc);
    const lw = deal ? 230 : 270; drawLogo(c, logo, (W - lw) / 2, deal ? 1278 : 1250, lw, 'toi'); return c;
  }
  const rich = style === 'lehoi';
  backdrop(c, d0, d1, .5, rich ? .3 : .42, rich ? .62 : .58); glow(c, W / 2, 120, 520, mix(d1, GOLD[1], .5), .28); decorate(c, kit.deco, kit.accent, rich ? .8 : .72, rich, R, true, 138);
  if (!rich) for (const [q, w] of [[26, 2.6], [36, 1]]) for (const [a, b] of [[[q, q], [W - q, q]], [[W - q, q], [W - q, H - q]], [[W - q, H - q], [q, H - q]], [[q, H - q], [q, q]]]) fill(c, [ribbon([a, b], w)], g, .9);
  if (rich) { const wire = bez([-20, 18], [W * .3, 92], [W * .7, 92], [W + 20, 18], 60); fill(c, [ribbon(wire, 2.4)], mix(d0, [0, 0, 0], .4)); wire.forEach(([x, y], i) => { if (i % 4 !== 2) return; glow(c, x, y + 14, 46, [255, 214, 130], .75); fill(c, [disc(x, y + 14, 7, 10)], [255, 246, 214]); }); }
  const size = fitSize(FONT.script, kit.title, 112, 610), ty = rich ? 182 : 146; write(c, FONT.script, kit.title, W / 2 + 3, ty + 5, size, [0, 0, 0], .35); let sangDe = 0; while (sangDe < .7 && tuongPhan(mix(mix(...GOLD, sangDe), GOLD[1], .35), mix(d0, d1, .7)) < 4.2) sangDe += .05; write(c, FONT.script, kit.title, W / 2, ty, size, foil(mix(...GOLD, sangDe), GOLD[1], 240)); // nền sáng thì nhũ sáng hơn để tiêu đề luôn đọc rõ
  const cap = 'TRANG SỨC BẠC S925 · NGỌC TRAI · ĐÁ QUÝ'; write(c, FONT.serif, cap, W / 2, ty + 62, 18, GOLD[1], .92, 4.2);
  const lw = deal ? 240 : 280, lh = lw * logo.sang.h / logo.sang.w, yl = H - 76, yd = Math.round(yl - lh / 2 - 20 - CD), top = ty + 80, area = [rich ? 66 : 70, top, W - (rich ? 132 : 140), (deal ? yd - 14 : yl - lh / 2 - 18) - top], gap = rich ? 40 : 34, best = arrange(ratios, area[2] - (rich ? 24 : 16), area[3] - (rich ? 34 : 16), gap); if (!best) return null;
  best.o.forEach((r, i) => { const x = area[0] + (rich ? 12 : 8) + r.x, y = area[1] + (rich ? 8 : 8) + r.y;
    if (rich) { const im = resample(photos[i], Math.round(r.w - 12), Math.round((r.w - 12) * photos[i].h / photos[i].w)); pasteTilt(c, im, x + r.w / 2, y + r.h / 2, [-.016, .02, -.018, .016, -.02][i], 11, 22); return; }
    const im = resample(photos[i], Math.round(r.w), Math.round(r.h)), X = Math.round(x), Y = Math.round(y); shadow(c, X - 4, Y + 16, im.w + 8, im.h + 8, 26, .5); fill(c, [rect(X - 8, Y - 8, im.w + 16, im.h + 16)], g); fill(c, [rect(X - 6, Y - 6, im.w + 12, im.h + 12)], [253, 249, 241]); paste(c, im, X, Y); });
  if (deal) dealBar(c, 70, yd, W - 140, CD, deal, deal.nhan, FONT, false, dai, acc);
  drawLogo(c, logo, (W - lw) / 2, yl - lh / 2, lw, 'sang'); return c;
}
// Logo thật được nén chạy dài (đếm, r, g, b, a) trong data/logo.json để node nhẹ.
function loadLogo(src) {
  const un = v => { const s = Buffer.from(v.hex, 'hex'), // hex chữ thường: không bao giờ trùng mẫu grep tìm khóa bí mật
    a = Buffer.alloc(v.w * v.h * 4); let q = 0; for (let p = 0; p < s.length; p += 5) for (let n = s[p]; n--; q += 4) { a[q] = s[p + 1]; a[q + 1] = s[p + 2]; a[q + 2] = s[p + 3]; a[q + 3] = s[p + 4]; } return { w: v.w, h: v.h, rgba: a }; };
  return { sang: un(src.sang), toi: un(src.toi) };
}
