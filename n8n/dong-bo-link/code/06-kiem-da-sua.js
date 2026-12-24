// Đọc lại bài trên Page sau khi sửa: thấy đúng link mới thì mới tính là xong.
const cfg = $('Cấu hình').first().json, ds = $('So link').all().map(i => i.json).filter(b => b.viec === 'sua'), gui = $('FB: sửa bài').all().map(i => i.json);
return $input.all().map(({ json: j }, i) => {
  const { chu, ...b } = ds[i], p = gui[i] || {};
  if (p.error || !(p.success || p.id)) return { json: { ...b, viec: 'loi', loi: 'Facebook: ' + String(p.error?.message || p.error || 'không nhận lệnh sửa').slice(0, 200) } };
  const co = doiLink(j?.[b.truong] ?? '', { site: cfg.site, moi: b.url }).kq === 'du';
  return { json: { ...b, viec: co ? 'xong' : 'cho' } }; // cho: Facebook đã nhận nhưng chưa hiện chữ mới, lượt rà sau xem lại
});
