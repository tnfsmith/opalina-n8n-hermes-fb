// Màn Soạn bài mới của content.opalina.vn. Node này chỉ xét: trả danh sách bộ, nhận hay từ chối một lệnh. Soạn bài, bỏ bộ, gửi Telegram đều do workflow của bot làm.
const q = $('Đọc yêu cầu').first().json, luc = Date.now(), so = v => Number(v) || 0, tra = o => [{ json: { _chay: false, tra: { luc, ...o } } }];
if (q.loi) return tra({ ok: false, loi: q.loi });
const kho = $('Tư liệu: đọc').all().map(i => i.json).filter(r => r.msg_id && r.chat_id !== 'test');
if (q.viec === 'tim') { // cùng luật với bot (15-file-co-san.js): dòng nào có ma_file là tệp đã nằm trên kho, lấy dòng cũ nhất
  const co = {}; for (const m of q.ma_file) { const r = kho.filter(x => x.ma_file === m && x.r2_key && !/^inbox\/test\//.test(x.r2_key)).sort((a, b) => a.id - b.id)[0]; if (r) co[m] = r.r2_key; } return tra({ ok: true, co });
}
const lenh = $('Lệnh: đọc').all().map(i => i.json).filter(l => l.ma_lenh && Object.hasOwn(SOAN.lenh, l.act)).sort((a, b) => so(b.created_ms) - so(a.created_ms)).map(l => {
  const treo = l.trang_thai === 'cho' && luc - so(l.created_ms) > SOAN.lenh[l.act].phut * 60e3;
  return { ma: l.ma_lenh, act: l.act, arg: l.arg || '', viec: SOAN.lenh[l.act].ten, bo: String(l.draft_id).replace(/^B/, ''), ten: l.ten || '', tt: treo ? 'mat' : l.trang_thai, chu: treo ? 'Quá lâu chưa có kết quả, lượt chạy có thể đã hỏng. Xem mục Bài viết FB trước khi soạn lại.' : String(l.ket_qua || ''), bai: l.bai_moi || '', luc: so(l.created_ms), xong: so(l.updated_ms) };
});
const dangLam = id => lenh.some(l => l.bo === String(id) && l.tt === 'cho');
const chats = [...new Set(kho.map(r => String(r.chat_id)))];
if (q.viec === 'hoi') {
  const nhom = new Map(); for (const r of kho.filter(isFile)) { const k = r.chat_id + '|' + (r.media_group || ''), u = String(r.used_by || ''); if (['', 'menu', 'uploading', 'upload_error', 'error_menu'].includes(u)) nhom.set(k, [...(nhom.get(k) || []), r]); }
  const bo = [...nhom.values()].map(ds => {
    ds.sort((a, b) => Number(a.msg_id.split(':').pop()) - Number(b.msg_id.split(':').pop()) || a.id - b.id);
    const neo = ds.find(r => r.used_by === 'menu') || ds.reduce((a, b) => a.id < b.id ? a : b), chon = selectInbox(kho, neo.chat_id, String(neo.id)), chu = (chon.length ? chon : ds).filter(r => r.text), tep = [...new Map(ds.map(r => [r.r2_key, { key: r.r2_key, kind: r.kind }])).values()];
    const hong = ds.some(r => ['upload_error', 'error_menu'].includes(r.used_by)), tai = ds.some(r => r.used_by === 'uploading');
    return { id: String(neo.id), chat: String(neo.chat_id), web: laWeb(neo), menu: neo.used_by === 'menu', tt: hong ? 'loi' : tai ? 'tai' : dangLam(neo.id) ? 'ban' : 'cho', tep, chu: chu.filter(r => r.kind !== 'theme').map(r => String(r.text)), dip: chu.filter(r => r.kind === 'theme').pop()?.text || '',
      thieu: !chu.some(r => r.kind !== 'theme' && hasBrief(r.text)), luc: Math.max(...ds.map(r => so(r.created_ms))) };
  }).sort((a, b) => b.luc - a.luc);
  return tra({ ok: true, bo: bo.slice(0, 40), chats, lenh: lenh.slice(0, 20) });
}
const trung = lenh.find(l => l.ma === q.ma); if (trung) return tra({ ok: true, trung: true, lenh: trung });
if (!chats.includes(q.chat)) return tra({ ok: false, loi: 'chat_la' }); // chỉ người đã dùng bot mới có dòng trong bảng, người lạ bị bot chặn từ trước
const nhom = 'web:' + q.ma, daGhi = kho.filter(r => r.chat_id === q.chat && r.media_group === nhom); // gửi lại đúng yêu cầu cũ sau khi rớt mạng: bộ đã ghi rồi thì chạy tiếp, không ghi lần hai
let neo = q.bo, co = daGhi;
if (q.bo || daGhi.length) {
  if (!q.bo) neo = String(Math.min(...daGhi.filter(isFile).map(r => r.id)));
  const goc = kho.find(r => String(r.id) === neo && r.chat_id === q.chat); if (!goc || !isFile(goc)) return tra({ ok: false, loi: 'bo_dong' });
  if (dangLam(neo)) return tra({ ok: false, loi: 'dang_ban' });
  co = selectInbox(kho, q.chat, neo); if (!co.length) return tra({ ok: false, loi: 'bo_dong' });
}
const tep = q.bo || daGhi.length ? [...new Map(co.filter(isFile).map(r => [r.r2_key, r])).values()] : q.tep, dem = k => tep.filter(t => t.kind === k).length, anh = dem('photo'), clip = dem('video');
const chuMoi = daGhi.length ? [] : [[q.mo_ta, 'text'], [q.gia, 'text'], [q.dip, 'theme']].filter(x => x[0]);
if (q.act !== 'x0') {
  if (anh > SOAN.anh || clip > SOAN.clip) return tra({ ok: false, loi: 'nhieu_tep' });
}
if (q.act === 'c') {
  if (![...co.filter(r => r.kind !== 'theme').map(r => r.text), q.mo_ta].some(hasBrief)) return tra({ ok: false, loi: 'thieu_mo_ta' });
  if (anh && clip ? !q.arg : q.arg) return tra({ ok: false, loi: 'chon_cach' });
}
// Bộ mới: ảnh, clip, mô tả, giá, dịp ghi một lượt chung một nhóm. Bộ đang chờ: chỉ ghi thêm chữ, gắn vào đúng bộ.
const dong = [...(q.bo || daGhi.length ? [] : q.tep.map(t => ({ kind: t.kind, r2_key: t.key, mime: t.mime, bytes: t.bytes, ma_file: t.ma_file, text: '' }))), ...(q.act === 'x0' ? [] : chuMoi.map(([text, kind]) => ({ kind: kind === 'text' && /https?:\/\//i.test(text) ? 'link' : kind, r2_key: '', mime: '', bytes: 0, ma_file: '', text })))]
  .map((d, i) => ({ chat_id: q.chat, msg_id: q.chat + ':' + (luc * 100 + i), ...d, media_group: q.bo ? 'brief:' + neo : nhom, used_by: '', created_ms: luc }));
return [{ json: { _chay: true, _dong: dong, neo: neo || '' } }];
