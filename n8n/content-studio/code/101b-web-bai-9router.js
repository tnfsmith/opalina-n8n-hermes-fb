// Bài web do model ở mục "Người viết bài website" viết: có dùng được không. Không gọi được, bị cắt giữa chừng, trả sai JSON hoặc thiếu khóa đã hỏi thì Hermes viết thay.
const r = $input.first().json || {}, c = r.choices?.[0]; let ai = null; try { ai = JSON.parse(String(c?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {}
const loi = c?.finish_reason === 'length' ? 'bài bị cắt giữa chừng' : !c ? String(r.error && (r.error.message || r.error) || r.message || 'không trả lời').slice(0, 100) : !ai || Array.isArray(ai) || !['ly_do', 'mau', 'canh_bao'].some(k => Object.hasOwn(ai, k)) ? 'trả lời không đúng khuôn' : '';
return [{ json: { ...r, _dung: !loi, _loi9: loi } }];
