// Bản sửa của sản phẩm đang bán: wn cập nhật lời bài lên opalina.vn · wh bỏ bản sửa · wr lấy lại bản cũ. Chỉ chạy khi có người bấm, không có lịch tự chạy.
// Nút mang mã của đúng bản đã xem: wn|<bài>|<mã bản sửa>[.<dấu trang sửa tay>] · wh|<bài>|<mã> · wr|<bài>| (danh sách) → <mã bản cũ> (hỏi lại) → <mã>.ok (làm).
// Ra: di = 'len' (khóa dòng rồi gọi WordPress) | 'chu' (chỉ trả lời); ghi = meta_json cần lưu; moi = lời bài sẽ lên web; cat = bản đang bán sẽ cất vào cuBan (null khi lần trước mới ghi được một phần, bản đúng đã cất rồi).
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, row = $('Bản sửa: đọc bài').first().json || {}, id = String(b.draft_id).replace(/W$/i, '') + 'W', now = Date.now(), phim = hang => ({ ban_phim: { rows: hang.map(([text, callback_data]) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } })) } });
const ra = o => [{ json: { chat_id: b.chat_id, draft_id: id, act: b.act, di: 'chu', ghi: null, rev: row.updated_ms || 0, loi: '', reply: '', ...o } }], loi = (s, hang, them) => ra({ loi: s, reply: '⚠️ ' + s, ...(hang ? phim(hang) : {}), ...them });
if (!row.draft_id || row.chat_id !== b.chat_id || !/^web_/.test(row.status)) return loi('Mẫu này chưa có bài website. Mở bản nháp Facebook rồi bấm 🌐 Soạn bài website.');
const lech = dashLech(row); if (lech) return loi(lech);
if (row.status === 'web_posting') return loi('Bài web ' + id + ' đang được đăng, chờ một chút nhé.');
if (!bsDangBan(row)) return loi('Bài web ' + id + ' chưa lên opalina.vn nên chưa có gì để cập nhật.');
const M = bsMeta(row), S = M.sua, ds = M.cuBan || [], P = rdJson(row.product_json, {}) || {}, [ma, dau = ''] = String(b.arg || '').split('.'), xem = [['🌐 Xem bài website', 'wv|' + id]];
if (now - Number(M.khoaLoi || 0) < BS_KHOA) return loi('Lượt trước đang ghi lên opalina.vn, chờ một chút rồi xem lại.');

if (b.act === 'wh') {
  if (!S) return ra({ reply: 'Không có bản sửa nào đang chờ. Trang đang bán giữ nguyên.' });
  if (ma !== S.ma) return loi('Đây là bản sửa cũ, đã có bản mới hơn. Mở bản mới nhất rồi bấm lại.', [['📝 Xem bản sửa mới nhất', 'wv|' + id]]);
  const { sua, ...con } = M; const cau = 'Đã bỏ bản sửa. ' + (S.dodang ? 'Trang đang bán còn dở phần đã ghi lần trước, bấm Lấy lại bản cũ để trả về như trước.' : 'Trang đang bán giữ nguyên.'); return ra({ ghi: { meta_json: JSON.stringify(con) }, reply: '🗑 ' + cau + '\n' + P.name, dash: cau, ...phim(S.dodang ? [['↩️ Lấy lại bản cũ', 'wr|' + id], ...xem] : xem) });
}

const cu = b.act === 'wr' ? ds.find(x => x.ma === ma) : null;
if (b.act === 'wr' && !ma) return ds.length ? ra({ reply: '↩️ LẤY LẠI BẢN CŨ · BÀI WEB ' + id + '\nTrang đang bán: ' + P.name + '\n\n' + ds.map((x, i) => (i + 1) + '. ' + (x.that || x.P).name + '\nđã thay lúc ' + bsGio(x.luc)).join('\n') + '\n\nBấm một bản để xem lại lần cuối. Trang chưa đổi gì.', ...phim([...ds.map((x, i) => ['↩️ Bản ' + (i + 1) + ' · thay lúc ' + bsGio(x.luc), 'wr|' + id + '|' + x.ma]), ...xem]) }) : ra({ reply: 'Chưa có bản cũ nào. Bản cũ được cất mỗi lần cập nhật lời bài lên opalina.vn.', ...phim(xem) });
if (b.act === 'wr' && !cu) return loi('Bản cũ này không còn. Mở lại danh sách rồi chọn.', [['↩️ Các bản cũ', 'wr|' + id]]);
if (b.act === 'wn' && !S) return ra({ loi: cfg.dash ? 'Không có bản sửa nào đang chờ, có thể bản này đã lên web hoặc đã bỏ.' : '', reply: 'Không có bản sửa nào đang chờ. Bản này đã lên web hoặc đã bỏ.', ...phim(xem) });
if (b.act === 'wn' && ma !== S.ma) return loi('Đây là bản sửa cũ, đã có bản mới hơn. Mở bản mới nhất, đọc lại rồi bấm cập nhật.', [['📝 Xem bản sửa mới nhất', 'wv|' + id]]);
if (b.act === 'wn' && S.P.loi?.length) return loi('Bản sửa còn điểm chưa đạt nên chưa cập nhật được: ' + S.P.loi.join('; ') + '.', [['📝 Sửa nội dung', 'wt|' + id + '|nd'], ['✏️ Sửa tiêu đề', 'wt|' + id]]);
if (cfg.dryRunPost) return ra({ reply: '📝 Chạy thử, chưa đổi gì trên web.' });
if (!cfg.webReady) return loi('Chưa nối WordPress nên chưa cập nhật được.');

const sp = $('Bản sửa: trang đang bán').all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).find(p => p?.id && String(p.id) === String(row.product_ids));
if (!sp) return loi('Chưa đọc được sản phẩm này trên opalina.vn nên chưa ghi gì. Thử lại sau ít phút.');
const that = bsTrang(sp), moi = cu ? cu.that || cu.P : S.P, tay = bsKhac(that, P), coTay = tay.length > 0 && bsKhac(that, moi).length > 0;
if (cu && dau !== 'ok') return ra({ reply: '↩️ Lấy lại bản đã thay lúc ' + bsGio(cu.luc) + '?\n• ' + (bsKhacChu(that, moi).map(x => x.length > 330 ? x.slice(0, 330) + '…' : x).join('\n• ') || 'Trang đang bán đã giống bản này.') + (coTay ? '\n\nTrang đang bán có phần sửa tay trong WordPress (' + tay.join(', ') + '), phần đó sẽ được cất lại.' : '') + '\n\nKhách thấy ngay khi bấm nút dưới. Giá, SKU, ảnh, đường dẫn giữ nguyên.', ...phim([['✅ Lấy lại bản này trên opalina.vn', 'wr|' + id + '|' + cu.ma + '.ok'], ...xem]) });
// Trang thật khác bản bot giữ: có người sửa tay. Chưa được đồng ý thay đúng bản sửa tay này thì không ghi.
if (!cu && coTay && dau !== bsDau(that) && !(S.dodang && S.tay?.dau === bsDau(that))) return loi('Trang đang bán đã được sửa tay trong WordPress: ' + tay.join(', ') + '. Bot chưa ghi gì. Cập nhật thì phần sửa tay đó bị thay, bản đang có được cất lại.', [['⚠️ Vẫn cập nhật, thay phần sửa tay', 'wn|' + id + '|' + S.ma + '.' + bsDau(that)], ['📝 Xem bản sửa, bản đang bán', 'wv|' + id]], { ghi: { meta_json: JSON.stringify({ ...M, sua: { ...S, tay: { dau: bsDau(that), muc: tay, that } } }) } });
return ra({ di: 'len', wp: Number(row.product_ids), body: bsGui(moi), moi, notes: cu ? cu.notes : S.notes, that, cat: S?.dodang && !cu && bsDau(that) === S.tay?.dau ? null : { ma: now.toString(36), luc: now, P: bsLoi(P), notes: row.notes || '', ...(coTay ? { that } : {}) }, lay: cu ? cu.ma : '', slug: String(sp.slug || ''), ghi: { meta_json: JSON.stringify({ ...M, khoaLoi: now }) } });
