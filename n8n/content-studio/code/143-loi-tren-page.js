// ✏️ Sửa lời bài đã đăng, ngay trên Page (nút lp). Ba bước: hỏi → cho xem lời mới → chỉ khi bấm "Cập nhật lên Page" mới gọi workflow Đồng bộ link để sửa.
// Chỉ thay phần lời bài. Dòng giá, ưu đãi, kênh mua hàng, hashtag và ảnh trên Page giữ nguyên. Lời mới nằm ngay trong tin xem lại, sau dòng kẻ, nên không cần lưu tạm ở đâu.
const cfg = $('Cấu hình').first().json, b = $('TG: đọc nút').first().json, r = $input.first()?.json || {}, KE = '────────', DAI = 2000;
const ra = (reply, hang, them = {}) => [{ json: { goi: false, chat_id: b.chat_id, reply, ...(hang ? { ban_phim: { rows: hang.map(([text, callback_data]) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } })) } } : {}), ...them } }];
if (!r.draft_id || r.chat_id !== b.chat_id || /^web_/.test(r.status)) return ra('Không tìm thấy bài này.');
const ve = ['⬅️ Về bài', 'v|' + r.draft_id]; if (r.status !== 'posted' || !/^\d{6,25}(_\d{6,25})?$/.test(r.fb_post_id || '')) return ra('Bài ' + r.draft_id + ' chưa có trên Page nên sửa thẳng trong bản nháp, không cần nút này.', [ve]);
const M = docMeta(r), sach = s => String(s || '').replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').trim(), lai = ['✏️ Gõ lại lời khác', 'lp|' + r.draft_id];
if (!rdJson(r.meta_json, {}).v || !M.than || !String(r.caption || '').includes(M.than)) return ra('Bài này soạn từ bản bot cũ nên không tách được phần lời. Sửa thẳng trên Facebook: ' + (r.permalink || ''), [ve]);
if (b.arg === 'ok') {
  const tin = String(cfg.cq?.message?.text || ''), at = tin.indexOf('\n' + KE + '\n'), chu = at < 0 ? '' : sach(tin.slice(at + KE.length + 2)); if (!chu) return ra('Không đọc được lời mới trong tin này. Bấm gõ lại giúp em.', [lai, ve]);
  return [{ json: { goi: true, viec: 'loi', chat_id: b.chat_id, bai: r.draft_id, chu } }];
}
const chu = sach(b.brief); if (!chu) return ra('✏️ SỬA LỜI TRÊN PAGE · ' + r.draft_id + '\nGõ hoặc dán lời mới rồi gửi. Bot cho xem lại trước, bấm xác nhận mới sửa trên Page. Dòng giá, kênh mua hàng, hashtag và ảnh giữ nguyên.\nLời đang có trên Page:\n' + KE + '\n' + M.than, [ve]);
if (b.dai || chu.length > DAI) return ra('Lời mới dài quá ' + DAI + ' ký tự nên Telegram cắt mất phần cuối. Rút gọn, hoặc sửa bài này trên content.opalina.vn.', [lai, ve]);
if (chu === M.than) return ra('Lời này giống hệt lời đang có.', [lai, ve]);
const nhac = soiChu(chu, M.ud); return ra('👀 XEM LẠI LỜI MỚI · ' + r.draft_id + '\nChưa sửa gì trên Page.' + nhac.map(x => '\n⚠️ ' + x).join('') + '\n' + KE + '\n' + chu, [['✅ Cập nhật lên Page', 'lp|' + r.draft_id + '|ok'], lai, ve]);
