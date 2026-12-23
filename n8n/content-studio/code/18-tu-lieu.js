// Tư liệu của bộ ảnh + clip gửi chung (tu-lieu.js). Nút: tl|ds|<trang> danh sách, tl|<số bộ> mở một bộ, lu|<số bộ> cất để soạn sau hoặc lấy lại, tx|<số bộ> bỏ, tc|<số bộ>|<a, v1…, split> soạn phần còn lại.
// Cũng chạy sau khi soạn xong, đăng xong, hẹn giờ hoặc hủy (19-nhac-phan-con-lai.js): bộ còn phần chưa làm thì nhắc kèm nút, đủ rồi thì im lặng.
// Ra: tin = tin gửi đi, luu = dòng tư liệu cần ghi, doi = dòng của bộ đang chờ cần đổi trạng thái, soan = gói giao cho "Soạn: chuẩn bị".
const cfg = $('Cấu hình').first().json, nhac = $('Nhắc: việc gì?').isExecuted ? $('Nhắc: việc gì?').first().json : null, b = nhac || $('TG: đọc nút').first().json, now = Date.now(), chat = b.chat_id;
const all = $('Tư liệu: đọc dòng của chat').all().map(i => i.json).filter(r => r.chat_id === chat && r.msg_id), posts = $input.all().map(i => i.json).filter(r => r.draft_id && r.chat_id === chat);
const ra = o => [{ json: { chat_id: chat, tin: null, luu: [], doi: [], soan: null, ...o } }], ds = dsTuLieu(all), ghiLai = (bo, dropped = false) => bo.phan.map(p => dongTuLieu(chat, bo, p, dropped));

if (nhac) {
  const bai = baiCua(posts).find(x => x.row.draft_id === nhac.draft_id); if (!bai) return [];
  const bo = ds.find(x => !x.bo && thuocBo(bai, x) && x.phan.some(p => coTep(bai, p))); if (!bo) return [];
  const P = xemBo(bo, posts, now), con = P.filter(p => !p.xong), nay = P.find(p => coTep(bai, p)), conKhac = con.filter(p => p !== nay), ke = conKhac.map(p => p.ten).join(' và '), luu = bo.luu ? [] : ghiLai(bo);
  if (nhac.viec !== 'huy' && !conKhac.length) return []; // các phần khác đã đăng hoặc đã hẹn: không nhắc
  const tach = conKhac.filter(p => p.st === 'review').length, dau = nhac.viec === 'soan' ? (nhac.moi ? '💾 Đã lưu riêng ' + P.map(p => p.dem.toLowerCase()).join(', ') + ' của bộ #' + bo.neo : '📝 Đã soạn từ tư liệu của bộ #' + bo.neo) + '.\n' + (tach === conKhac.length ? 'Duyệt bài nào trước cũng được. Xong một bài, em nhắc bài còn lại.' : 'Còn ' + conKhac.filter(p => p.st !== 'review').map(p => p.ten).join(' và ') + ', soạn tiếp lúc nào cũng được.')
    : nhac.viec === 'huy' ? '👌 Chỉ hủy bản nháp. Ảnh và clip của bộ #' + bo.neo + ' vẫn được giữ riêng.' : '📌 ' + (nhac.viec === 'dang' ? 'Đã đăng ' : 'Đã hẹn ') + nay.ten + '. Bộ #' + bo.neo + ' còn ' + ke + ' chưa đăng.';
  return ra({ luu, tin: theBo(bo, posts, cfg, now, dau, false) });
}

const act = b.act, id = String(b.draft_id || 'ds'), bo = ds.find(x => x.neo === id) || ds.find(x => !x.luu && all.some(r => String(r.id) === id && isFile(r) && x.phan.some(p => p.tep.some(t => t.key === r.r2_key)))), the = (dau, x = bo, them = {}) => ra({ tin: theBo(x, posts, cfg, now, dau), ...them });
if (!/^\d+$/.test(id)) return ra({ tin: menuTuLieu(ds, posts, now, b.arg) });
if (act === 'lu' && !bo) {
  const rows = selectInbox(all, chat, id), luu = dongPhan(chat, id, rows); if (!luu.length) return ra({ tin: { reply: 'Bộ #' + id + ' không còn chờ nữa.', ban_phim: banPhim([[['📦 Mở kho tư liệu', 'tl|ds']], [['📋 Các mẫu đang chờ', 'cn|ds']]]) } });
  const moi = dsTuLieu(luu)[0];
  return the('💾 Đã lưu riêng ' + xemBo(moi, posts, now).map(p => p.dem.toLowerCase()).join(', ') + '. Muốn soạn lúc nào thì gõ /tulieu.', moi, { luu, doi: rows.map(r => ({ msg_id: r.msg_id, cu: r.used_by || '', used_by: 'luu' })) });
}
if (!bo) return ra({ tin: { reply: 'Không thấy bộ #' + id + ' trong tư liệu.', ban_phim: banPhim([[['📦 Mở kho tư liệu', 'tl|ds']]]) } });
if (act === 'tx') return ra({ luu: ghiLai(bo, true), tin: { reply: '🗑 Đã bỏ bộ #' + bo.neo + ' khỏi tư liệu. Bài đang soạn, đã hẹn, đã đăng không ảnh hưởng, và chưa có tệp nào bị xóa.', ban_phim: banPhim([[['↩️ Lấy lại', 'lu|' + bo.neo]], [['📦 Các bộ khác', 'tl|ds']]]) } });
if (act === 'lu') return the(bo.bo ? '↩️ Đã lấy lại.' : '', { ...bo, bo: false }, { luu: bo.bo || !bo.luu ? ghiLai(bo) : [] });
if (act === 'tc' && !bo.bo) {
  const P = xemBo(bo, posts, now), chon = b.arg === 'split' ? P.filter(p => ['a', 'v1'].includes(p.ma)) : P.filter(p => p.ma === b.arg);
  if (!chon.length || b.arg === 'split' && chon.length < 2) return the('Phần này không còn trong bộ.');
  if (chon.some(p => p.st !== 'trong')) return the(chon.some(p => p.st === 'dangsoan') ? '⏳ Phần này đang được soạn, chờ bot gửi bản nháp.' : 'Phần này đã có bài rồi.');
  // Mô tả, giá và dịp lấy từ bài mới sửa nhất của bộ, vì anh có thể đã đổi giá ở đó sau khi gửi ảnh.
  const mau = P.flatMap(p => p.cua).filter(r => hasBrief(r.notes)).sort((x, y) => (x.status === 'cancelled') - (y.status === 'cancelled') || y.updated_ms - x.updated_ms)[0], notes = mau ? String(mau.notes).split('\n').filter(Boolean) : bo.chu;
  if (!notes.some(hasBrief)) return the('Bộ này chưa có mô tả nên chưa soạn được. Gửi lại ảnh hoặc clip kèm vài dòng mô tả giúp em.');
  const anh = P.find(p => p.ma === 'a')?.tep || [], clip = chon.find(p => p.kind === 'video')?.tep || [];
  return ra({ luu: bo.luu ? [] : ghiLai(bo), soan: { neo: bo.neo, khoa: chon.map(p => chat + ':tl' + bo.neo + p.ma), media: [...anh, ...clip], cach: b.arg === 'split' ? 'split' : clip.length && anh.length ? 'video' : '', notes, theme: mau?.theme || bo.dip || '', goc: mau ? docMeta(mau).goc : '' } });
}
return the('', bo, { luu: bo.luu ? [] : ghiLai(bo) }); // mở bộ soạn từ trước: lưu riêng luôn để không bị dọn
