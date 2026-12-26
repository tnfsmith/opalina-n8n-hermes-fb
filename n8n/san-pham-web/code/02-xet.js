// Một node xét cho mọi việc. Trả { viec: 'tra', kq, ghi } = xong ngay (ghi = dòng bản lưu cần ghi lại), hoặc { viec: 'tai', … } = cần tải ảnh về kho rồi ghi bộ mới.
const cfg = $('Cấu hình').first().json, goi = cfg.goi, ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }, doc = n => $(n).all().map(i => i.json);
const rows = doc('Bài: đọc').filter(r => r.draft_id && r.chat_id !== 'test'), inbox = doc('Tư liệu: đọc').filter(r => r.msg_id && r.chat_id !== 'test'), kh = $('Quét: kế hoạch').first().json, sp = ran('Web: sản phẩm') ? mangWeb($('Web: sản phẩm').all()) : null, pl = ran('Web: giá phân loại') ? $('Web: giá phân loại').all() : null;
let ghi = []; const tra = kq => [{ json: { viec: 'tra', kq: { luc: cfg.now, ...kq }, ghi } }], bot = o => tra({ chat_id: goi.chat_id || '', ...o });
if (cfg.route === 'lay') {
  const p = sp.find(x => x?.id === Number(goi.product_id) && x.permalink && x.name); if (!p) return tra({ ok: false, loi: sp.some(loiCua) ? 'web_loi' : 'khong_co' });
  // Chỉ nhận chat đã dùng bot; người lạ bị bot chặn từ trước nên không có dòng nào trong bảng.
  if (goi.web === '1' && !inbox.some(r => String(r.chat_id) === String(goi.chat_id))) return tra({ ok: false, loi: 'chat_la' });
  const b = boMoi(p, { inbox, chat: String(goi.chat_id), toiDa: cfg.maxPhotos, now: cfg.now }), ten = giaiMa(p.name);
  return b.loi ? tra({ ok: false, loi: b.loi, ten }) : b.bo ? tra({ ok: true, bo: b.bo, ten, cu: true }) : [{ json: { viec: 'tai', ten, ghi, ...b } }];
}
const q = ghepQuet({ bang: quetBang(doc('Quét: đọc')), kh, now: cfg.now, clip: ran('FB: clip trên Page') ? $('FB: clip trên Page').first().json : null, trang: ran('FB: bài trên Page') ? doc('FB: bài trên Page') : null, can: ran('Web: mẫu cần đọc') ? $('Web: mẫu cần đọc').first().json : null, sp, pl });
if (cfg.route !== 'xem') ghi = q.ghi; // bấm Execute trong n8n thì không ghi bảng nào
if (!q.products.length) return ['menu', 'mau'].includes(cfg.route) ? bot({ reply: '⚠️ Không đọc được danh sách sản phẩm trên opalina.vn. Thử lại sau vài phút.' }) : tra({ ok: false, loi: 'web_loi' });
const cu = q.moc.moi ? ' Danh sách này dùng bản đọc lúc ' + new Date(q.moc.moi + 7 * 3600e3).toISOString().slice(0, 16).replace(/^\d+-(\d+)-(\d+)T(.*)$/, '$3 $2/$1') + '.' : '', loi = [q.loiFb && 'Facebook không trả danh sách bài: ' + q.loiFb.slice(0, 200) + '.' + (cu || ' Danh sách này mới so với bài do bot đăng, chưa so được với bài đăng tay.'), q.loiWeb && 'opalina.vn không trả lời: ' + q.loiWeb.slice(0, 200) + '.' + cu].filter(Boolean).join('\n');
const ds = dsSanPham({ products: q.products, pl: q.pl, rows, inbox, videos: q.videos, posts: q.posts, site: cfg.site }), kem = o => bot({ ...o, ...(loi ? { reply: '⚠️ ' + loi + '\n\n' + o.reply } : {}) });
if (cfg.route === 'dsweb') return tra({ ok: true, loi, sp: ds, quet: kh.quet, quetLuc: q.moc.moi, hetLuc: q.moc.het });
if (cfg.route === 'mau') return kem(theSp(ds.find(x => x.id === Number(goi.product_id))));
return kem({ ...menuSp(ds, Number(goi.trang) || 0), ...(cfg.route === 'xem' ? { quet: kh, soDongMoi: q.ghi.length, page: q.posts.length, clip: q.videos.length, ds: ds.map(x => [x.id, SP_TT[x.tt], x.ten, x.bai, x.fb, x.fbTen].filter(Boolean).join(' | ')) } : {}) });
