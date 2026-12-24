// So với chữ đang hiện trên Page chứ không dùng chữ lưu trong bảng, vì anh có thể đã sửa tay trên Facebook.
const cfg = $('Cấu hình').first().json, ds = $('Bài trên Page').all().map(i => i.json);
// Bài đã xóa hoặc ẩn khỏi Page: Facebook báo "does not exist". Từ hai bài trở lên mà bài nào cũng vậy thì nhiều khả năng token mất quyền, coi là lỗi để thử lại.
const khongThay = j => Number(j?.error?.code) !== 190 && /does not exist/i.test(String(j?.error?.message || j?.error || '')), vao = $input.all().map(i => i.json), matQuyen = vao.length > 1 && vao.every(khongThay);
return $input.all().map(({ json: j }, i) => {
  const b = ds[i]; if (khongThay(j) && !matQuyen) return { json: { ...b, viec: 'mat' } }; if (j?.error) return { json: { ...b, viec: 'loi', loi: 'Facebook: ' + String(j.error.message || j.error).slice(0, 200) } };
  const chu = String(j[b.truong] ?? ''), k = b.ep ? ganLink(chu, { site: cfg.site, moi: b.url }) : doiLink(chu, { site: cfg.site, moi: b.url, cu: b.cu });
  if (k.kq === 'sua') return { json: { ...b, viec: cfg.route === 'xem' ? 'xem' : 'sua', chu: k.chu, truoc: k.truoc, sau: k.sau } };
  if (k.kq === 'du') return { json: { ...b, viec: 'du' } };
  return { json: { ...b, viec: 'bo', loi: k.kq === 'khac' ? 'bài trên Page đang dẫn tới sản phẩm khác: ' + k.truoc.slice(0, 160) : 'bài trên Page không có dòng link website' } };
});
