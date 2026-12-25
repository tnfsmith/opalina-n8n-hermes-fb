// 🌐 Xem bài website: mở lại bản đã soạn, không nhờ AI viết lại. Sản phẩm đang bán: có bản sửa đang chờ thì mở bản sửa, không thì hiện link và các nút sửa.
const b = $('TG: đọc nút').first().json, r = $input.first().json || {};
const bao = (reply, hang) => [{ json: { _route: 'bao', chat_id: b.chat_id, reply, ...(hang ? { ban_phim: { rows: hang.map(([text, callback_data]) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } })) } } : {}) } }];
if (!r.draft_id || r.chat_id !== b.chat_id || !/^web_/.test(r.status)) return bao('Mẫu này chưa có bài website. Mở bản nháp Facebook rồi bấm 🌐 Soạn bài website.');
if (r.status === 'web_posted') return bsDangBan(r) && bsMeta(r).sua ? [{ json: { ...r, _route: 'xem' } }] : bao('✅ Mẫu này đang bán trên web: ' + r.permalink, bsNut(r));
if (r.status === 'web_posting') return bao('Bài web ' + r.draft_id + ' đang được đăng, chờ một chút nhé.');
if (!['web_review', 'web_draft', 'web_failed'].includes(r.status) || !r.product_json) return bao('Bài web ' + r.draft_id + (r.status === 'web_cancelled' ? ' đã bỏ' : ' còn thiếu thông tin') + '. Mở bản nháp Facebook rồi bấm nút 🌐.');
return [{ json: { ...r, _route: 'xem' } }];
