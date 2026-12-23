// ==== tu-lieu.js: ảnh và clip gửi chung một lần, lưu riêng từng phần để làm tiếp hoặc dùng lại (dùng chung). Cần uu-dai.js, bai.js, inbox.js, bo-cho.js, gio.js ====
// Phần = mọi ảnh của bộ (mã a), hoặc từng clip (mã v1, v2…). Mỗi phần là một dòng content_inbox: kind "tulieu", msg_id "<chat>:tl<số bộ><mã>", media_group "tl:<số bộ>",
// text = JSON {neo, ma, tep, chu, dip, luc}, used_by "tulieu" | "busy:<nháp>" (đang soạn) | "dropped" (đã bỏ). Dòng chỉ trỏ tới tệp có sẵn, không chép tệp (docs/DON-KHO.md, raKho).
// Phần nào đăng rồi, hẹn rồi hay còn trống thì không ghi ở đâu cả: lúc nào cũng suy từ content_posts, nên không bao giờ lệch với bài thật.
const laTuLieu = r => r.kind === 'tulieu', soTin = r => Number(String(r.msg_id).split(':').pop()) || 0;
function chiaPhan(rows) {
  const tep = [...new Map(rows.filter(isFile).map(r => [r.r2_key, { key: r.r2_key, kind: r.kind, mime: r.mime || '' }])).values()], anh = tep.filter(t => t.kind === 'photo');
  return [...(anh.length ? [{ ma: 'a', kind: 'photo', tep: anh }] : []), ...tep.filter(t => t.kind === 'video').map((t, i) => ({ ma: 'v' + (i + 1), kind: 'video', tep: [t] }))];
}
// Các dòng cần ghi để lưu riêng từng phần. Bộ chỉ có một loại, một clip thì bài nháp đã giữ đủ, không cần lưu thêm.
function dongPhan(chat, neo, rows, bo = false) {
  const phan = chiaPhan(rows); if (phan.length < 2) return [];
  const chu = [...new Set(rows.filter(r => r.kind !== 'theme' && r.text).map(r => String(r.text)))], dip = rows.filter(r => r.kind === 'theme').pop()?.text || '', luc = Math.min(...rows.filter(isFile).map(r => Number(r.created_ms) || Date.now()));
  return phan.map(p => dongTuLieu(chat, { neo: String(neo), chu, dip, luc }, p, bo));
}
const dongTuLieu = (chat, b, p, bo) => ({ chat_id: chat, msg_id: chat + ':tl' + b.neo + p.ma, kind: 'tulieu', text: JSON.stringify({ neo: b.neo, ma: p.ma, tep: p.tep, chu: b.chu, dip: b.dip, luc: b.luc }), media_group: 'tl:' + b.neo, used_by: bo ? 'dropped' : 'tulieu', created_ms: Date.now() });
// Mọi bộ có từ hai phần trở lên: bộ đã lưu riêng, và bộ soạn từ trước khi có tính năng này (luu = false, đọc từ chính các dòng ảnh, clip).
function dsTuLieu(all) {
  const nhom = new Map(), ds = [];
  for (const r of all.filter(laTuLieu)) { const o = rdJson(r.text, null); if (o?.neo && Array.isArray(o.tep)) nhom.set(o.neo, [...(nhom.get(o.neo) || []), { ...o, kind: o.ma === 'a' ? 'photo' : 'video', khoa: r.msg_id, used_by: String(r.used_by || '') }]); }
  for (const [neo, phan] of nhom) { phan.sort((a, b) => a.ma.localeCompare(b.ma, 'en', { numeric: true })); ds.push({ neo, phan, chu: phan[0].chu || [], dip: phan[0].dip || '', luc: Number(phan[0].luc) || 0, luu: true, bo: phan.every(p => p.used_by === 'dropped') }); }
  const cu = new Map();
  for (const r of all) if (isFile(r) && r.r2_key && /^(?:busy:)?D\d/.test(r.used_by || '')) { const k = r.media_group || r.used_by; cu.set(k, [...(cu.get(k) || []), r]); }
  for (const rows of cu.values()) {
    const ids = rows.map(r => String(r.id)); if (ids.some(i => nhom.has(i))) continue;
    rows.sort((a, b) => soTin(a) - soTin(b) || a.id - b.id); const phan = chiaPhan(rows); if (phan.length < 2) continue;
    const chuBo = all.filter(r => !isFile(r) && !laTuLieu(r) && r.kind !== 'theme' && r.text && r.used_by !== 'dropped' && (ids.includes(String(r.media_group || '').replace('brief:', '')) || laWeb(rows[0]) && r.media_group === rows[0].media_group));
    ds.push({ neo: String(Math.min(...rows.map(r => r.id))), phan: phan.map(p => ({ ...p, used_by: rows.find(r => r.kind === p.kind)?.used_by || '' })), chu: [...new Set([...rows, ...chuBo].filter(r => r.text).map(r => String(r.text)))], dip: '', luc: Math.min(...rows.map(r => Number(r.created_ms) || 0)), luu: false, bo: false });
  }
  return ds.sort((a, b) => b.luc - a.luc);
}
// Dòng đang soạn quá 15 phút là lượt chạy đã hỏng: cho soạn lại. Giờ bắt đầu nằm ngay trong mã nháp.
const dangSoan = (used_by, now) => { const m = String(used_by || '').match(/^busy:D(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)/); return !!m && now - (Date.UTC(2000 + +m[1], m[2] - 1, +m[3], +m[4], +m[5]) - 7 * 3600e3) < 15 * 60e3; };

const TT_PHAN = ['posted', 'posting', 'scheduled', 'review', 'failed', 'saved', 'cancelled'], DA_LO = ['posted', 'posting', 'scheduled'];
const baiCua = posts => posts.filter(r => r.draft_id && !/W$/i.test(r.draft_id) && !/^web_/.test(r.status)).map(row => ({ row, media: rdJson(row.media_json, []) }));
// Tệp gửi lại được dùng chung (ma_file), nên cùng một tệp chưa đủ để nói bài thuộc bộ nào: bài soạn từ bộ có ghi số bộ trong meta_json (bo),
// bài cũ hơn thì phải có sau lúc gửi bộ. Nhờ vậy gửi lại ảnh cũ kèm giá mới không lấy nhầm giá của lần gửi trước.
const thuocBo = (x, b) => { const bo = rdJson(x.row.meta_json, {}).bo; return bo ? String(bo) === String(b.neo) : Number(x.row.created_ms) >= b.luc; };
const coTep = (x, p) => Array.isArray(x.media) && x.media.some(m => m.kind === p.kind && p.tep.some(t => t.key === m.key));
// Từng phần đang tới đâu.
function xemBo(b, posts, now) {
  const bai = baiCua(posts), clip = b.phan.filter(p => p.kind === 'video').length;
  return b.phan.map(p => {
    const cua = bai.filter(x => TT_PHAN.includes(x.row.status) && thuocBo(x, b) && coTep(x, p)).map(x => x.row).sort((x, y) => TT_PHAN.indexOf(x.status) - TT_PHAN.indexOf(y.status) || y.updated_ms - x.updated_ms), row = cua[0] || null, st = row ? row.status : dangSoan(p.used_by, now) ? 'dangsoan' : 'trong';
    const ten = p.kind === 'photo' ? 'bài ảnh' : clip > 1 ? 'clip ' + p.ma.slice(1) : 'bài clip';
    return { ...p, cua, row, st, ten, icon: p.kind === 'photo' ? '🖼' : '🎬', dem: p.kind === 'photo' ? p.tep.length + ' ảnh' : clip > 1 ? 'Clip ' + p.ma.slice(1) : '1 clip', xong: DA_LO.includes(st) };
  });
}
const chuPhan = p => p.icon + ' ' + p.dem + ': ' + ({ posted: '✅ đã đăng ' + gioChu(Number(p.row?.updated_ms)), posting: '⏳ đang đăng', scheduled: '🗓 hẹn đăng ' + gioChu(Number(p.row?.schedule_ms)), review: '📝 có bản nháp, chờ anh duyệt', failed: '⚠️ đăng lỗi', saved: '💾 có bản lưu trong kho, chưa đăng', cancelled: '⚪ chưa đăng, bản nháp trước đã hủy', dangsoan: '⏳ đang soạn', trong: '⚪ chưa soạn bài' })[p.st];
const tenBoLuu = b => catChu(b.chu.find(hasBrief) || b.chu[0] || '', 60);

// Hai giờ đăng gợi ý cho phần còn lại: từ ngày sau bài kia, đúng khung giờ của shop, né giờ đã có bài hẹn.
function goiYGio(cfg, posts, moc, now) {
  const ban = posts.filter(r => r.status === 'scheduled').map(r => Number(r.schedule_ms)), VN = 7 * 3600e3, o = [], p2 = v => String(v).padStart(2, '0');
  for (let n = 1; o.length < 2 && n < 15; n++) for (const s of (cfg.postSlots || []).slice(0, 2)) {
    const [h, m] = s.split(':').map(Number), d = new Date(Math.max(moc, now) + VN + n * 86400e3), t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m) - VN;
    if (o.length < 2 && !ban.some(x => Math.abs(x - t) < 3600e3)) o.push([s + ' · ' + p2(d.getUTCDate()) + '/' + p2(d.getUTCMonth() + 1), d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + s.replace(':', '')]);
  }
  return o;
}
// Giá của phần còn lại khác giá bài đã đăng hoặc đã hẹn: nói trước, vì hai bài cùng một mẫu.
const giaBai = r => giaChu(['cancelled', 'saved', 'failed'].includes(r.status) ? docUuDai(String(r.notes || '').split('\n').filter(Boolean)) : docMeta(r).ud);
// Thẻ của một bộ: từng phần đang ở đâu, bấm gì để làm tiếp. dayDu = mở từ /tulieu (có thêm nút dùng lại và nút bỏ); không thì là tin nhắc, chỉ có việc còn dở.
function theBo(b, posts, cfg, now, dau, dayDu = true) {
  const P = xemBo(b, posts, now), con = P.filter(p => !p.xong), lo = P.filter(p => p.xong), moc = Math.max(0, ...lo.map(p => Number(p.st === 'scheduled' ? p.row.schedule_ms : p.row.updated_ms) || 0)), nhap = con.filter(p => p.st === 'review'), hang = [];
  if (b.bo) return { reply: '🗑 Bộ #' + b.neo + ' đã bỏ khỏi tư liệu.', ban_phim: banPhim([[['↩️ Lấy lại', 'lu|' + b.neo]], [['📦 Các bộ khác', 'tl|ds']]]) };
  if (con.length === P.length && con.some(p => p.ma === 'a') && con.some(p => p.ma === 'v1') && con.every(p => p.st === 'trong')) hang.push([['✂️ Soạn cả hai bài · duyệt riêng', 'tc|' + b.neo + '|split']]);
  for (const p of con) {
    if (p.st === 'review' || p.st === 'failed') hang.push([[(p.st === 'failed' ? '⚠️ Xem ' : '👁 Mở nháp ') + p.ten, 'v|' + p.row.draft_id]]);
    else if (p.st === 'saved' || p.st === 'cancelled') hang.push([['♻️ Soạn lại ' + p.ten, 'kn|' + p.row.draft_id]]);
    else if (p.st === 'trong') hang.push([['✍️ Soạn ' + p.ten, 'tc|' + b.neo + '|' + p.ma]]);
  }
  if (nhap.length === 1 && lo.length) for (const [chu, ma] of goiYGio(cfg, posts, moc, now)) hang.push([['🗓 Hẹn ' + nhap[0].ten + ' ' + chu, 's|' + nhap[0].row.draft_id + '|' + ma]]);
  if (dayDu) for (const p of lo) hang.push(p.st === 'scheduled' ? [['🗓 Xem lịch ' + p.ten, 'v|' + p.row.draft_id]] : [['♻️ Dùng lại ' + p.ten, 'kn|' + p.row.draft_id]]);
  const cuoi = dayDu ? [[['🗑 Bỏ khỏi tư liệu', 'tx|' + b.neo]], [['📦 Các bộ khác', 'tl|ds']]] : [[['📦 Mở tư liệu bộ này', 'tl|' + b.neo]]];
  const mau = lo.find(p => p.row && giaBai(p.row)), lech = mau ? con.filter(p => p.row && giaBai(p.row) !== giaBai(mau.row)) : [];
  return { reply: [dau, '📦 BỘ #' + b.neo + (tenBoLuu(b) ? ' · ' + tenBoLuu(b) : ''), ...P.map(chuPhan), ...lech.map(p => '⚠️ Giá đang khác nhau: ' + p.ten + ' ghi ' + (giaBai(p.row) || 'chưa có giá') + '; ' + mau.ten + ' ghi ' + giaBai(mau.row) + '. Mở nháp rồi gõ giá nếu muốn đổi.'),
    dayDu && (con.length ? '\nẢnh và clip được giữ riêng tới khi anh bấm bỏ.' : '\nBộ này đã xong đủ các phần.')].filter(Boolean).join('\n'), ban_phim: banPhim([...hang.slice(0, MAX_NUT - cuoi.length), ...cuoi]) };
}
// Danh sách tư liệu: bộ còn phần chưa đăng đứng trước. Nút ghi luôn phần nào xong, phần nào còn.
function menuTuLieu(ds, posts, now, trang = 0) {
  const xep = ds.filter(b => !b.bo).map(b => ({ b, P: xemBo(b, posts, now) })).map(x => ({ ...x, con: x.P.filter(p => !p.xong).length })).sort((x, y) => !!y.con - !!x.con || y.b.luc - x.b.luc);
  if (!xep.length) return { reply: '📦 Chưa có tư liệu nào. Khi anh gửi ảnh và clip chung một lần, bot lưu riêng từng phần ở đây để làm tiếp hoặc dùng lại.' };
  const moi = MAX_NUT - 1, so = xep.length > MAX_NUT ? Math.ceil(xep.length / moi) : 1, tr = Math.max(0, Math.floor(Number(trang) || 0)) % so, con = xep.filter(x => x.con).length;
  const nut = x => [['#' + x.b.neo + ' ' + x.P.slice(0, 4).map(p => p.icon + (p.st === 'posted' ? '✅' : p.xong ? '🗓' : '⚪')).join(' ') + ' ' + catChu(tenBoLuu(x.b), 30), 'tl|' + x.b.neo]];
  return { reply: '📦 TƯ LIỆU ẢNH VÀ CLIP GỬI CHUNG\n' + xep.length + ' bộ' + (con ? ', ' + con + ' bộ còn phần chưa đăng' : ', bộ nào cũng đã đăng đủ') + '.\n✅ đã đăng · 🗓 đã hẹn · ⚪ chưa đăng\nBấm một bộ để làm tiếp:', ban_phim: banPhim(so > 1 ? [...xep.slice(tr * moi, (tr + 1) * moi).map(nut), [[tr + 1 < so ? '▶️ Xem tiếp (' + (tr + 2) + '/' + so + ')' : '⏮ Về đầu danh sách', 'tl|ds|' + (tr + 1) % so]]] : xep.map(nut)) };
}
// ==== hết tu-lieu.js ====
