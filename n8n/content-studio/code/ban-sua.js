// ==== ban-sua.js: bản sửa tiêu đề, nội dung của sản phẩm đang bán (dùng chung cho bot và cổng đọc) ====
// Bản đang bán = product_json, notes. Bản sửa nằm riêng ở meta_json.sua = { ma, luc, P, notes, tay?, dodang? }; P chỉ gồm các trường lời bài (BS_LOI). status vẫn là web_posted.
// dodang = lần cập nhật trước WordPress mới nhận một phần (trang đang ở đúng trạng thái tay.that), bấm cập nhật lần nữa là làm tiếp.
// tay = { dau, muc, that }: trang thật khác bản bot giữ, tức có người sửa tay trong WordPress; that = lời bài thật đang có trên trang.
// meta_json.cuBan = các bản đã bị thay, mới trước, tối đa BS_GIU: { ma, luc, P, notes, that? }. meta_json.khoaLoi = lúc bắt đầu ghi lên web, để hai lượt bấm không cùng ghi.
const BS_LOI = ['name', 'ten', 'short', 'html', 'seo', 'alt', 'hieu', 'tieu_de', 'goi_y', 'nguoi_viet', 'loi', 'nhac', 'giong', 'rieng'], BS_GIU = 3, BS_KHOA = 5 * 60e3;
const bsLoi = P => Object.fromEntries(BS_LOI.filter(k => P?.[k] !== undefined).map(k => [k, P[k]]));
// Đặt lời bài mới vào bản đang bán: giá, SKU, tồn kho, phân loại, thuộc tính, danh mục, đường dẫn giữ nguyên.
const bsGhep = (P, loi) => ({ ...Object.fromEntries(Object.entries(P || {}).filter(([k]) => !BS_LOI.includes(k))), ...bsLoi(loi) });
// Sản phẩm WooCommerce trả về (context=edit) → đúng sáu trường mà bot được sửa.
const bsTrang = p => { const m = k => String((p?.meta_data || []).find(x => x.key === k)?.value || ''); return { name: String(p?.name || ''), short: String(p?.short_description || ''), html: String(p?.description || ''), seo: { title: m('rank_math_title'), desc: m('rank_math_description'), keyword: m('rank_math_focus_keyword') } }; };
// Thứ duy nhất gửi lên WordPress. Không bao giờ thêm slug, sku, giá, tồn kho, status, type, attributes, phân loại, danh mục, ảnh vào đây.
const bsGui = T => ({ name: T.name, description: T.html, short_description: T.short, meta_data: [['rank_math_title', T.seo?.title], ['rank_math_description', T.seo?.desc], ['rank_math_focus_keyword', T.seo?.keyword]].map(([key, v]) => ({ key, value: String(v || '') })) });
// So theo chữ và link khách đọc thấy: WordPress có thể đổi cách xuống dòng, cách ghi ký tự đặc biệt mà nội dung vẫn y nguyên.
const BS_KT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
const bsSach = h => String(h ?? '').replace(/<(?:a|img|iframe)\s[^>]*?(?:href|src)=["']([^"']*)["'][^>]*>/gi, ' [$1] ').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&(\w+);/g, (m, k) => BS_KT[k] ?? m).normalize('NFC').replace(/\s+/g, ' ').trim();
const BS_MUC = [['Tiêu đề', T => T?.name], ['Mô tả ngắn', T => T?.short], ['Nội dung', T => T?.html], ['Tiêu đề SEO', T => T?.seo?.title], ['Mô tả SEO', T => T?.seo?.desc], ['Từ khóa SEO', T => T?.seo?.keyword]];
const bsKhac = (A, B) => BS_MUC.filter(([, lay]) => bsSach(lay(A)) !== bsSach(lay(B))).map(([ten]) => ten);
// Dấu ngắn của lời bài trên trang: nút "vẫn thay" chỉ có tác dụng với đúng bản sửa tay đã báo, sửa thêm lần nữa thì báo lại.
const bsDau = T => { let x = 0x811c9dc5; for (const c of BS_MUC.map(([, lay]) => bsSach(lay(T))).join('\u0001')) x = Math.imul(x ^ c.codePointAt(0), 0x01000193) >>> 0; return x.toString(36); };
// Các đoạn khách đọc (đoạn văn, dòng liệt kê, tiêu đề mục), để đếm và tô phần đã đổi.
const BS_DOAN = /<(p|li|h3|h4)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g, bsDoan = h => [...String(h || '').matchAll(BS_DOAN)].map(m => bsSach(m[2])).filter(Boolean);
const bsTo = (moi, cu) => { const co = new Set(bsDoan(cu)); return String(moi || '').replace(BS_DOAN, (m, the, chu) => !bsSach(chu) || co.has(bsSach(chu)) ? m : '<' + the + ' class="moi">' + chu + '</' + the + '>'); };
// "mục: cũ → mới" cho tin duyệt và trang web.
function bsKhacChu(cu, moi) {
  const d = (ten, a, b) => bsSach(a) === bsSach(b) ? '' : ten + ': ' + (bsSach(a) || 'chưa có') + ' → ' + (bsSach(b) || 'bỏ trống'), co = new Set(bsDoan(cu.html)), ds = bsDoan(moi.html), n = ds.filter(x => !co.has(x)).length, bot = bsKhac(cu, moi).includes('Nội dung');
  return [d('Tiêu đề', cu.name, moi.name), d('Mô tả ngắn', cu.short, moi.short), bot && 'Nội dung: ' + (n ? 'viết lại ' + n + '/' + ds.length + ' đoạn' : 'bớt hoặc đổi chỗ vài đoạn'), d('Tiêu đề SEO', cu.seo?.title, moi.seo?.title), d('Mô tả SEO', cu.seo?.desc, moi.seo?.desc), d('Từ khóa SEO', cu.seo?.keyword, moi.seo?.keyword)].filter(Boolean);
}
// Màu đá đang ghi trên trang (“8 li màu trắng ngà”): soạn bản sửa mà AI không nói màu thì giữ màu này, không quay về câu chuẩn.
const bsMau = P => (/\sli ((?:màu|ánh) [^.,—]{2,50})[.,—]/iu.exec(bsSach(P?.seo?.desc) + '.') || [])[1]?.trim() || '';
// Lời đang có của mẫu, đưa cho AI để chỉ đổi phần được yêu cầu.
function bsLoiCu(P) {
  const muc = t => bsSach((String(P?.html || '').split('<h3>' + t)[1] || '').split('<h3>')[0].replace(/^[^<]*<\/h3>/, '')), ngan = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
  return [['màu', bsMau(P)], ['mô tả ngắn', ngan(bsSach(P?.short), 300)], ['đoạn mở', ngan(bsDoan(P?.html)[0] || '', 400)], ['kiểu dáng', (bsDoan(P?.html).find(x => /^Kiểu dáng/.test(x)) || '').replace(/^Kiểu dáng\s*:\s*/, '')], ['phong thủy', ngan(muc('Phong thủy'), 260)], ['lý do nên chọn', ngan(muc('Vì sao nên chọn'), 400)]].filter(x => x[1]).map(([k, v]) => k + ': ' + v).join('\n');
}
// Sản phẩm bot sửa được lời bài: đã lên opalina.vn thật, có số sản phẩm.
const bsDangBan = r => r?.status === 'web_posted' && /^[1-9]\d*$/.test(r.product_ids || '') && /^https:/.test(r.permalink || '');
const bsMeta = r => { try { return JSON.parse(r?.meta_json || '{}') || {}; } catch (e) { return {}; } };
// Nút của một sản phẩm đang bán trên Telegram.
const bsNut = r => { const M = bsMeta(r), id = r.draft_id; return [...(bsDangBan(r) ? [M.sua ? ['📝 Xem bản sửa đang chờ', 'wv|' + id] : null, ['✏️ Sửa tiêu đề', 'wt|' + id], ['📝 Sửa nội dung', 'wt|' + id + '|nd']] : []), ['🗂 Ảnh, clip trên web', 'wm|' + id], ['📂 Danh mục trên web', 'wc|' + id], bsDangBan(r) && M.cuBan?.length ? ['↩️ Lấy lại bản cũ', 'wr|' + id] : null].filter(Boolean); };
const bsGio = ms => new Date(Number(ms) + 7 * 3600e3).toISOString().replace(/^\d{4}-(\d\d)-(\d\d)T(\d\d:\d\d).*$/, '$3 $2/$1');
// ==== hết ban-sua.js ====
