// Rà kho: phân biệt file và dòng còn dùng với rác. Chỉ đọc và đếm, không xóa gì. Quy tắc đầy đủ: docs/DON-KHO.md.
// Đếm người dùng theo TỪNG FILE, không theo bài: bản ♻️ dùng lại, bản 💾 lưu kho và bài web dùng chung file với bài gốc,
// nên bài đã hủy vẫn có thể đang giữ ảnh của một bài đã đăng.
const NGAY = 86400e3;
const BAI_BO = ['cancelled', 'web_cancelled']; // trạng thái lạ, chưa biết thì coi là còn dùng
const NHOM = { thu: 'Bìa đã thử, không chọn', an: 'Bài đã bỏ khỏi kho', huy: 'Bài đã hủy', chuasoan: 'Ảnh, clip gửi lên chưa soạn', bo: 'Ảnh, clip đã bỏ (/bo)', khongchon: 'Ảnh, clip không chọn vào bài', test: 'Đồ chạy thử', loi: 'File tải lỗi', mocoi: 'File không bài nào nhắc tới' };
const hanCua = (n, giu) => ['test', 'loi', 'mocoi'].includes(n) ? giu.rac : giu.bo;
const trongKho = k => /^(inbox|edited)\//.test(k || '');

// posts, inbox: toàn bộ dòng của hai bảng; files: [{Key, Size, LastModified, ETag}] đọc từ R2; giu: số ngày giữ (Cấu hình.giuNgay)
function raKho({ posts, inbox, files, now, giu }) {
  posts = posts.filter(p => p.draft_id); inbox = inbox.filter(r => r.msg_id); files = files.filter(f => trongKho(f.Key));
  const dung = loi => ({ loi });
  if (!posts.length && files.length) return dung('Bảng bài đăng đọc ra rỗng trong khi kho vẫn có ảnh');
  const giuBoi = new Map(), them = (key, nhom, t, id) => { if (!key) return; if (!giuBoi.has(key)) giuBoi.set(key, []); giuBoi.get(key).push({ nhom, t: Number(t) || now, id }); };
  const baiHet = [], quen = [];
  for (const p of posts) {
    let media; try { media = JSON.parse(p.media_json || '[]'); if (!Array.isArray(media)) throw 0; } catch (e) { return dung('Bài ' + p.draft_id + ' có dữ liệu ảnh không đọc được'); }
    const thu = p.chat_id === 'test', M = docMeta(p), an = !!M.an && ['saved', 'posted', 'failed'].includes(p.status);
    const t = an && typeof M.an === 'number' ? M.an : Number(p.updated_ms || p.created_ms) || now, nhom = thu ? 'test' : BAI_BO.includes(p.status) ? 'huy' : an ? 'an' : 'dung';
    const chon = postPhotos(media, p.image_mode, p.theme, 99, M.uk).cover, nen = coverKey(p.image_mode, p.theme); // nen: ảnh trang trí trước khi in dải giá, giữ để đổi giá không phải vẽ lại
    for (const m of media) {
      them(m.key, nhom, t, p.draft_id);
      for (const [k, f] of Object.entries(m.edits || {})) them(f, nhom !== 'dung' || f === chon || k === nen ? nhom : 'thu', t, p.draft_id);
    }
    // Bài đã đăng mà bỏ khỏi kho: chỉ dọn ảnh, giữ dòng ghi lời bài và link Facebook
    if (nhom === 'huy' || nhom === 'test' || nhom === 'an' && p.status !== 'posted') { const den = t + hanCua(nhom, giu) * NGAY; if (den <= now) baiHet.push(p.draft_id); }
    if (nhom === 'dung' && p.status === 'review' && now - t > giu.nhap * NGAY) quen.push(p.draft_id);
  }
  let tinHet = 0;
  for (const r of inbox) {
    if (r.kind === 'focus') continue;
    if (r.kind === 'tulieu') { // ảnh, clip gửi chung được lưu riêng từng phần (tu-lieu.js): giữ tới khi chủ shop bấm bỏ, bỏ rồi còn giữ thêm giu.bo ngày
      let o; try { o = JSON.parse(r.text); if (!Array.isArray(o.tep)) throw 0; } catch (e) { return dung('Dòng tư liệu ' + r.msg_id + ' không đọc được'); }
      for (const m of o.tep) them(m.key, r.chat_id === 'test' ? 'test' : r.used_by === 'dropped' ? 'bo' : 'dung', r.created_ms, r.used_by === 'dropped' ? '' : 'bộ #' + o.neo);
      continue;
    }
    const thu = r.chat_id === 'test', u = String(r.used_by || ''), t = Number(r.created_ms) || now, file = ['photo', 'video'].includes(r.kind);
    const nhom = thu ? 'test' : ['upload_error', 'uploading'].includes(u) ? 'loi' : u === 'dropped' ? 'bo' : /^D/.test(u) ? 'khongchon' : 'chuasoan';
    if (file) them(r.r2_key, nhom, t, /^D/.test(u) ? u : '');
    else if (now - t > (thu ? giu.rac : giu.chu) * NGAY) tinHet++;
  }
  const o = { tong: { n: 0, b: 0 }, giu: { n: 0, b: 0 }, tuLieu: { n: 0, b: 0 }, nhom: {}, het: { n: 0, b: 0, nhom: {} }, trung: { n: 0, b: 0 }, thieu: [], quen, baiHet, tinHet, soBai: posts.length, soTin: inbox.length, ds: [] };
  const vao = (x, b) => { x.n++; x.b += b; }, vet = new Map(), co = new Set(files.map(f => f.Key)), baiDung = new Set();
  const uuTien = Object.keys(NHOM);
  for (const f of files) {
    const b = Number(f.Size) || 0, sua = Date.parse(f.LastModified) || now, ai = giuBoi.get(f.Key) || [], dangDung = ai.filter(x => x.nhom === 'dung');
    vao(o.tong, b);
    const v = String(f.ETag || '').replace(/[^\w-]/g, '') + ':' + b; if (f.ETag && b) { if (vet.has(v)) vao(o.trung, b); else vet.set(v, f.Key); }
    if (dangDung.length) { vao(o.giu, b); const cuaBai = dangDung.filter(x => !/^bộ #/.test(x.id)); cuaBai.forEach(x => baiDung.add(x.id)); if (!cuaBai.length) vao(o.tuLieu, b); continue; }
    const nhom = uuTien.find(k => ai.some(x => x.nhom === k)) || 'mocoi';
    // Hạn tính theo lần dùng muộn nhất trong số các bài từng dùng file; file mới sửa trong 24 giờ thì luôn bỏ qua
    const den = Math.max(sua + NGAY, ...(ai.length ? ai.map(x => x.t + hanCua(x.nhom, giu) * NGAY) : [sua + giu.rac * NGAY]));
    const g = (den <= now ? o.het.nhom : o.nhom)[nhom] ??= { n: 0, b: 0, den: Infinity, bai: [] }; vao(g, b); g.den = Math.min(g.den, den); if (den <= now) vao(o.het, b);
    for (const x of ai) if (x.id && !g.bai.includes(x.id)) g.bai.push(x.id);
    o.ds.push({ key: f.Key, nhom, den, bytes: b, bai: [...new Set(ai.map(x => x.id).filter(Boolean))] });
  }
  for (const [k, ai] of giuBoi) if (!co.has(k)) { const x = ai.find(x => x.nhom === 'dung'); if (x && !o.thieu.includes(x.id)) o.thieu.push(x.id); }
  o.baiDung = baiDung.size;
  o.canBao = !!(o.het.n || baiHet.length || tinHet || o.thieu.length || quen.length);
  return o;
}
const coChu = b => b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
function chuRaKho(o, now) {
  const luc = t => { const d = new Date(t + 7 * 3600e3), p = v => String(v).padStart(2, '0'); return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1); }, dem = x => x.n + ' file, ' + coChu(x.b);
  const ke = (a, n = 3) => a.slice(0, n).join(', ') + (a.length > n ? ' và ' + (a.length - n) + ' bài khác' : '');
  const cuoi = '\n\nℹ️ Bản này chỉ báo cáo. Bot chưa xóa gì.';
  if (o.loi) return '⚠️ RÀ KHO DỪNG GIỮA CHỪNG\n' + o.loi + '. Bot không phân loại tiếp để tránh nhầm.' + cuoi;
  const dong = ([k, g], han) => '• ' + NHOM[k] + ': ' + dem(g) + (han ? ', giữ tới ' + luc(g.den) : '') + (g.bai.length && k !== 'test' ? '\n   ' + ke(g.bai) : '');
  const xep = n => Object.keys(NHOM).filter(k => n[k]).map(k => [k, n[k]]), con = xep(o.nhom), het = xep(o.het.nhom);
  return ['🧹 RÀ KHO ẢNH VÀ BÀI · ' + luc(now) + '\nKho ảnh có ' + dem(o.tong) + ' (miễn phí tới 10 GB). Hai bảng có ' + o.soBai + ' bài và ' + o.soTin + ' tin tư liệu.',
    '✅ Đang dùng, giữ mãi: ' + dem(o.giu) + ' của ' + o.baiDung + ' bài' + (o.tuLieu?.n ? '\n   trong đó ' + dem(o.tuLieu) + ' là ảnh, clip lưu riêng chưa đăng (/tulieu)' : ''),
    o.het.n || o.baiHet.length || o.tinHet ? '🗑 Đã hết hạn giữ, dọn được: ' + [o.het.n && dem(o.het), o.baiHet.length && o.baiHet.length + ' dòng bài', o.tinHet && o.tinHet + ' tin chữ cũ'].filter(Boolean).join(', ') + het.map(g => '\n' + dong(g)).join('') : '🗑 Chưa có gì hết hạn giữ.',
    con.length ? '⏳ Không còn dùng nhưng đang trong hạn giữ:' + con.map(g => '\n' + dong(g, true)).join('') : '',
    o.trung.n ? '🔁 File trùng nội dung: ' + dem(o.trung) + '. Từ nay gửi lại ảnh cũ thì bot dùng file đã có.' : '',
    o.quen.length ? '📝 Bản nháp bỏ quên: ' + ke(o.quen, 5) + '. Gửi /xem kèm ID để giữ hoặc hủy.' : '',
    o.thieu.length ? '⚠️ Bài đang dùng nhưng thiếu file trong kho: ' + ke(o.thieu, 5) + '. Kiểm lại trước khi đăng.' : '',
  ].filter(Boolean).join('\n\n') + cuoi;
}
