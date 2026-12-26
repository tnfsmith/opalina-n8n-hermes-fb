// Chạy thử workflow n8n/san-pham-web không cần n8n: đúng mã từng node, bảng và Facebook, opalina.vn, R2 là bản giả. Dùng chung cho scripts/test-san-pham-web.mjs và dashboard/test.
import fs from 'node:fs';
export const root = new URL('../', import.meta.url), doc = f => fs.readFileSync(new URL(f, root), 'utf8'), wf = JSON.parse(doc('n8n/san-pham-web/workflow.json')), nut = t => wf.nodes.find(n => n.name === t);
export const W = 'https://opalina.vn/san-pham/', NAY = Date.now(), CHAT = '7';
export const SP = [[3248, 'Mặt Dây Hoa Ngọc Trai Biển 8 Li – Bạc S925', 'mat-hoa'], [3233, 'Lắc Tay Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim', 'lac-buom'], [3180, 'Lắc Tay Cỏ Bốn Lá Xà Cừ Đen Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim', 'co-den'], [2859, 'Dây Chuyền Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Sắc Hồng', 'day-buom'], [1523, 'Nhẫn Trái Tim Garnet &#8211; Bạc S925', 'nhan'], [1520, 'Bông Tai Citrine Giọt Nước – Bạc S925', 'bong']].map(([id, name, s], i) => ({ id, name, permalink: W + s + '/', images: Array.from({ length: i === 3 ? 12 : 2 }, (_, k) => ({ id: id * 10 + k, src: 'https://opalina.vn/wp-content/uploads/2026/12/' + s + '-' + k + '.jpg', thumbnail: 'https://opalina.vn/wp-content/uploads/2026/12/' + s + '-' + k + '-600x600.jpg' })), prices: { price: '2100000', regular_price: '3000000', price_range: null, currency_minor_unit: 0 }, is_in_stock: true }));
export const bai = (draft_id, status, o = {}) => ({ draft_id, chat_id: CHAT, status, product_ids: '', product_json: '[]', notes: '', caption: '', media_json: '[]', fb_post_id: '', permalink: '', updated_ms: NAY - 864e5, ...o, meta_json: JSON.stringify({ goc: draft_id.replace(/[VW]$/, ''), ...o.meta }) });
// Chạy đúng mã trong từng node theo đúng thứ tự. taiLoi: ảnh nào tải hỏng; bảng giả nằm ở tt.inbox.
export async function chay(goi, tt, tay = false) {
  const ra = {}, bin = {}, items = (ds, b = []) => ds.map((json, i) => ({ json, ...(b[i] ? { binary: { data: { x: b[i] } } } : {}) })), $ = k => { if (!(k in ra)) { if (!nut(k)) throw new Error('Không có node ' + k); return { isExecuted: false, all: () => { throw new Error('chưa chạy ' + k); }, first: () => { throw new Error('chưa chạy ' + k); } }; } const a = items(ra[k], bin[k]); return { isExecuted: true, all: () => a, first: () => a[0] }; };
  const code = async (t, vao = [], b = []) => { const a = items(vao, b), r = await new (async () => {}).constructor('$', '$input', '$execution', nut(t).parameters.jsCode).call({ helpers: { getBinaryDataBuffer: async i => a[i].binary.data.x } }, $, { all: () => a, first: () => a[0] }, { mode: tay ? 'test' : 'integrated' }); ra[t] = r.map(i => i.json); bin[t] = r.map(i => i.binary?.data.x); return ra[t]; };
  if (tay) ra['Xem trước (không ghi)'] = [{}]; else ra['Bot gọi'] = [goi]; if (!(await code('Cấu hình')).length) return undefined;
  ra['Bài: đọc'] = tt.rows.length ? tt.rows : [{}]; ra['Tư liệu: đọc'] = tt.inbox.length ? tt.inbox.map(r => ({ ...r })) : [{}];
  // Bản lưu lần quét trước nằm ở tt.quet; tt.hoi ghi lại đã hỏi những gì. Facebook và opalina.vn giả trả đúng kiểu thật: Page chia trang, web có giờ sửa từng mẫu (tt.sua).
  const kho = tt.quet ??= [], hoi = tt.hoi ??= []; ra['Quét: đọc'] = tt.quetHong ? [{ error: 'bảng hỏng' }] : kho.length ? kho.map(r => ({ ...r })) : [{}]; const [kh] = await code('Quét: kế hoạch', ra['Quét: đọc']), hong = m => [{ error: { message: m } }];
  if (kh.fb) {
    hoi.push('clip ' + kh.trang); ra['FB: clip trên Page'] = tt.fbLoi ? hong(tt.fbLoi) : [{ data: (tt.clip || []).slice(0, kh.trang) }]; const trang = ra['FB: bài trên Page'] = tt.fbLoi ? hong(tt.fbLoi) : [], feed = tt.feed || [];
    if (!tt.fbLoi) for (let i = 0; i < 5; i++) { const data = feed.slice(i * kh.trang, (i + 1) * kh.trang), con = (i + 1) * kh.trang < feed.length; hoi.push('bài ' + data.length); trang.push({ data, paging: con ? { next: 'x' } : {} }); if (!con || kh.quet === 'moi' && Date.parse(data.at(-1).created_time) <= kh.baiMoi) break; }
  }
  const SPW = tt.sp || SP; if (kh.web !== 'khong') {
    if (kh.web === 'nhe') { hoi.push('giờ sửa'); ra['Web: giờ sửa'] = tt.suaLoi ? [{ code: 'rest_no_route', message: 'không có đường này' }] : SPW.filter(p => p.id).map(p => ({ id: p.id, modified_gmt: tt.sua?.[p.id] || '2026-12-01T00:00:00' })); }
    const [can] = await code('Web: mẫu cần đọc', ra['Web: giờ sửa'] || [{}]);
    if (can.hong || can.ids.length) {
      const ds = SPW.filter(p => p.error || !p.an && (can.hong || can.ids.includes(p.id))); hoi.push('sản phẩm ' + (can.hong ? 'hết' : can.ids.join())); ra['Web: sản phẩm'] = ds.length ? ds : [{}]; const nhieu = ds.filter(p => p.prices?.price_range).map(p => p.id);
      if (kh.web !== 'mot' && nhieu.length) { hoi.push('phân loại ' + nhieu.join()); const pl = (tt.pl || []).filter(v => v.error || nhieu.includes(v.parent)); ra['Web: giá phân loại'] = pl.length ? pl : [{}]; }
    }
  }
  await code('Xét', [{}]); const x = ra['Xét'][0]; if (x.viec === 'tra') { if (x.ghi.length && !tt.quetHong) for (const d of await code('Quét: dòng')) { const r = kho.find(r => r.khoa === d.khoa); if (r) Object.assign(r, d); else kho.push({ id: kho.length + 1, ...d }); } return (await code('Trả lời', [x]))[0]; }
  const JPG = u => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from(u)]); await code('Ảnh: danh sách', [x]); const anh = ra['Ảnh: danh sách'].map(a => tt.taiLoi?.test(a.url) ? null : tt.khongAnh?.test(a.url) ? Buffer.from('<html>') : JPG(a.url));
  await code('Ảnh: kiểm', anh.map(b => b ? {} : { error: 'x' }), anh); if (ra['Ảnh: kiểm'][0].trong) return (await code('Trả lời'))[0];
  const ma = ra['Ảnh: kiểm'].map(a => ({ ...a, ma_file: 'md5-' + a.msg_id.slice(-2) + '-' + a.r2_key.split('sp')[1] })); await code('Ảnh: có sẵn chưa?', ma, bin['Ảnh: kiểm']); const can = ra['Ảnh: có sẵn chưa?'].filter(a => !a.co_san);
  if (can.length) ra['R2: lưu ảnh'] = can.map(a => tt.khoLoi ? { error: 'R2 từ chối' } : (tt.kho.push(a.r2_key), { success: true }));
  await code('Tư liệu: dựng dòng'); if (!ra['Tư liệu: dựng dòng'][0].trong) ra['Tư liệu: ghi'] = ra['Tư liệu: dựng dòng'].map(d => { let r = tt.inbox.find(r => r.msg_id === d.msg_id); if (r) Object.assign(r, d); else tt.inbox.push(r = { id: tt.inbox.length + 1, ...d }); return r; });
  return (await code('Trả lời'))[0];
}
