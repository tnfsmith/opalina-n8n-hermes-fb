// Cổng lệnh của content.opalina.vn. Node này chỉ xét: nhận hay từ chối, và trả tình trạng các lệnh. Mọi việc sửa bài do workflow của bot làm.
// Vào: { viec: 'hoi', id? } = tình trạng lệnh của một bài (không có id: chỉ hỏi cổng có mở không);
//      { viec: 'lenh', ma, act, id, arg, chu, rev, ten, email } = ra lệnh. rev = mốc sửa (updated_ms) của bản người bấm đang xem.
const q = $('Đọc yêu cầu').first().json, luc = Date.now(), so = v => Number(v) || 0;
const bai = $('Bài: đọc').all().map(i => i.json).find(r => r.draft_id === q.id && r.chat_id !== 'test'), web = /^web_/.test(bai?.status || '');
const tra = o => [{ json: { _chay: false, tra: { luc, ...o } } }];
if (q.loi) return tra({ ok: false, loi: q.loi });
const HAN = l => (LENH[l.act]?.phut || 20) * 60e3;
const ds = $('Lệnh: đọc').all().map(i => i.json).filter(l => l.ma_lenh && l.draft_id === q.id).sort((a, b) => so(b.created_ms) - so(a.created_ms));
const cu = l => {
  let tt = l.trang_thai, chu = String(l.ket_qua || ''), xong = so(l.updated_ms);
  // Hai người cùng bấm đăng: lượt sau bị khóa ở bước giành bài nên không có kết quả riêng. Bài đã đăng hay lỗi thì lệnh đăng cũng đã xong.
  if (tt === 'cho' && ['p', 'f'].includes(l.act) && bai && ['posted', 'failed'].includes(bai.status) && so(bai.updated_ms) > so(l.created_ms) && luc - so(l.created_ms) > 20e3) { tt = bai.status === 'posted' ? 'xong' : 'loi'; chu = bai.status === 'posted' ? 'Bài đã lên Page.' : String(bai.error || ''); xong = so(bai.updated_ms); }
  const xongWeb = { wp: ['web_posted'], wd: ['web_draft', 'web_posted'], wx: ['web_cancelled'], wu: ['web_posted'] }[l.act];
  if (tt === 'cho' && xongWeb && bai && [...xongWeb, 'web_failed'].includes(bai.status) && so(bai.updated_ms) > so(l.created_ms) && luc - so(l.created_ms) > 20e3) { tt = xongWeb.includes(bai.status) && !(l.act === 'wu' && bai.error) ? 'xong' : 'loi'; chu = String(tt === 'loi' && bai.error || ''); xong = so(bai.updated_ms); }
  if (tt === 'cho' && luc - so(l.created_ms) > HAN(l)) { tt = 'mat'; chu = 'Quá lâu chưa có kết quả, lượt chạy có thể đã hỏng. Xem lại bài trước khi bấm lại.'; }
  return { ma: l.ma_lenh, act: l.act, viec: LENH[l.act]?.ten || l.act, ten: l.ten || '', tt, chu, bai: l.bai_moi || '', luc: so(l.created_ms), xong };
};
if (q.viec === 'hoi') return tra({ ok: true, web: true, bai: bai ? { tt: bai.status, sua: so(bai.updated_ms) } : null, lenh: ds.slice(0, 20).map(cu) });

const trung = ds.find(l => l.ma_lenh === q.ma); if (trung) return tra({ ok: true, trung: true, lenh: cu(trung) });
// Lệnh nào đi với loại bài nào: xem "bai" trong data/lenh-web.json.
const choWeb = LENH[q.act].bai; if (!bai || (web ? !choWeb : choWeb === 'web')) return tra({ ok: false, loi: 'khong_thay' });
if (so(bai.updated_ms) !== q.rev) return tra({ ok: false, loi: 'ban_moi' });
if (bai.status === 'posting' || (bai.status === 'web_posting' && luc - so(bai.updated_ms) < 15 * 60e3)) return tra({ ok: false, loi: 'dang_dang' });
if (ds.map(cu).some(l => l.tt === 'cho')) return tra({ ok: false, loi: 'dang_ban' });
// Soạn bài website từ bài Facebook: mỗi mẫu một bài web, nên đi theo mã gốc của mẫu, như nút 🌐 của bot. Trang không được tự chọn mã này.
let goc = ''; if (q.act === 'w' && !web) { try { goc = JSON.parse(bai.meta_json).goc; } catch (e) {} goc = /^D[A-Za-z0-9]{2,35}$/.test(goc || '') ? goc : q.id.replace(/V$/i, ''); }
const arg = q.act === 'w' ? goc : q.arg;
return [{ json: { _chay: true, ma_lenh: q.ma, draft_id: q.id, act: q.act, arg, ten: q.ten, email: q.email, trang_thai: 'cho', ket_qua: '', bai_moi: '', created_ms: luc, updated_ms: luc,
  lenh: { ma: q.ma, act: q.act, id: q.id, arg, chu: q.chu, rev: q.rev, chat: String(bai.chat_id) } } }];
