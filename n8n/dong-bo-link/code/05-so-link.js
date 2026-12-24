// So với chữ đang hiện trên Page chứ không dùng chữ lưu trong bảng, vì anh có thể đã sửa tay trên Facebook.
const cfg = $('Cấu hình').first().json, ds = $('Bài trên Page').all().map(i => i.json);
return $input.all().map(({ json: j }, i) => {
  const b = ds[i]; if (j?.error) return { json: { ...b, viec: 'loi', loi: 'Facebook: ' + String(j.error.message || j.error).slice(0, 200) } };
  const chu = String(j[b.truong] ?? ''), k = doiLink(chu, { site: cfg.site, moi: b.url, cu: b.cu });
  if (k.kq === 'sua') return { json: { ...b, viec: cfg.route === 'xem' ? 'xem' : 'sua', chu: k.chu, truoc: k.truoc, sau: k.sau } };
  if (k.kq === 'du') return { json: { ...b, viec: 'du' } };
  return { json: { ...b, viec: 'bo', loi: k.kq === 'khac' ? 'bài trên Page đang dẫn tới sản phẩm khác: ' + k.truoc.slice(0, 160) : 'bài trên Page không có dòng link website' } };
});
