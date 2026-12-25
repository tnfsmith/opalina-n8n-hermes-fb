// Đổi phần lời của một bài đã đăng: tìm đúng khối lời cũ trong chữ đang hiện trên Page rồi thay. Dòng ưu đãi, kênh mua hàng, hashtag đứng ngoài khối này nên giữ nguyên.
// Facebook có thể đổi khoảng trắng, xuống dòng nên so theo từng từ. Không thấy, hoặc thấy từ hai chỗ trở lên, thì không sửa.
const sachLoi = s => String(s ?? '').normalize('NFC').replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
const timLoi = (chu, loi) => { const tu = sachLoi(loi).split(/\s+/).filter(Boolean); return tu.length ? [...String(chu).matchAll(new RegExp('(?<!\\S)' + tu.map(t => t.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')).join('\\s+') + '(?!\\S)', 'gu'))] : []; };
function thayLoi(chu, cu, moi) {
  const c = String(chu ?? '').normalize('NFC'), m = sachLoi(moi), a = timLoi(c, cu);
  if (a.length === 1 && sachLoi(cu) !== m) return { kq: 'sua', chu: c.slice(0, a[0].index) + m + c.slice(a[0].index + a[0][0].length) };
  return timLoi(c, m).length ? { kq: 'du', chu: c } : { kq: 'khac', chu: c };
}
