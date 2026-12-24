// Giãn vị trí node để không node nào đè nhau và tên đọc được. Chạy sau cùng trong build.mjs, CHỈ đổi position.
// n8n chạy các nhánh của một node theo vị trí (trên trước, dưới sau; cùng hàng thì trái trước), nên hàng và cột chỉ được giãn ra, không đổi thứ tự:
// node nào đang cao hơn thì vẫn cao hơn. scripts/test-studio.mjs so thứ tự nhánh trước và sau khi giãn.
export const O_RONG = 256, O_CAO = 208; // chỗ cho một node: hình 96, tên tới ba dòng, dòng phụ, nhãn true/false và dấu + bên phải
const LUOI = 16, tron = v => Math.round(v / LUOI) * LUOI;
export function gianNode(nodes) {
  const ds = nodes.filter(n => !/stickyNote/.test(n.type)), ghi = nodes.filter(n => /stickyNote/.test(n.type)), hang = new Map();
  for (const n of ds) { const y = n.position[1]; if (!hang.has(y)) hang.set(y, []); hang.get(y).push(n); }
  const dat = []; let yCu = null, YCu = 0; // dat: các node đã đặt { X, Y }
  for (const y of [...hang.keys()].sort((a, b) => a - b)) {
    const h = hang.get(y).sort((a, b) => a.position[0] - b.position[0]); let truoc = -Infinity;
    for (const n of h) { n._X = Math.max(tron(n.position[0] * 1.2), truoc + O_RONG); truoc = n._X; }
    let Y = yCu === null ? tron(y * 1.2) : YCu + Math.max(LUOI, tron(Math.min(y - yCu, 320) * 1.2));
    for (const c of dat) if (c.Y + O_CAO > Y && h.some(n => Math.abs(n._X - c.X) < O_RONG)) Y = c.Y + O_CAO;
    for (const n of h) dat.push({ X: n._X, Y }); for (const n of h) { n.position = [n._X, Y]; delete n._X; } yCu = y; YCu = Y;
  }
  const trai = Math.min(...ds.map(n => n.position[0])), tren = Math.min(...ds.map(n => n.position[1])); let x = trai - 128;
  for (const n of ghi) { x -= n.parameters.width; n.position = [tron(x), tron(tren)]; x -= 64; }
  return nodes;
}
// Các cặp node đè lên chỗ của nhau (rỗng là đạt).
export const deNhau = nodes => { const ds = nodes.filter(n => !/stickyNote/.test(n.type)), ra = []; for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (Math.abs(ds[i].position[0] - ds[j].position[0]) < O_RONG && Math.abs(ds[i].position[1] - ds[j].position[1]) < O_CAO) ra.push(ds[i].name + ' × ' + ds[j].name); return ra; };
