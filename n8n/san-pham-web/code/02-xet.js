// Một node xét cho mọi việc. Trả { viec: 'tra', kq } = xong ngay, hoặc { viec: 'tai', … } = cần tải ảnh về kho rồi ghi bộ mới.
const cfg = $('Cấu hình').first().json, goi = cfg.goi, ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } }, doc = n => $(n).all().map(i => i.json);
const rows = doc('Bài: đọc').filter(r => r.draft_id && r.chat_id !== 'test'), inbox = doc('Tư liệu: đọc').filter(r => r.msg_id && r.chat_id !== 'test'), products = mangWeb($('Web: sản phẩm').all()).filter(p => p && p.id && p.permalink && p.name), pl = phanLoaiWeb($('Web: giá phân loại').all());
const tra = kq => [{ json: { viec: 'tra', kq: { luc: cfg.now, ...kq } } }], bot = o => tra({ chat_id: goi.chat_id || '', ...o });
if (!products.length) return ['menu', 'mau'].includes(cfg.route) ? bot({ reply: '⚠️ Không đọc được danh sách sản phẩm trên opalina.vn. Thử lại sau vài phút.' }) : tra({ ok: false, loi: 'web_loi' });
if (cfg.route === 'lay') {
  const p = products.find(x => x.id === Number(goi.product_id)); if (!p) return tra({ ok: false, loi: 'khong_co' });
  // Chỉ nhận chat đã dùng bot; người lạ bị bot chặn từ trước nên không có dòng nào trong bảng.
  if (goi.web === '1' && !inbox.some(r => String(r.chat_id) === String(goi.chat_id))) return tra({ ok: false, loi: 'chat_la' });
  const b = boMoi(p, { inbox, chat: String(goi.chat_id), toiDa: cfg.maxPhotos, now: cfg.now }), ten = giaiMa(p.name);
  return b.loi ? tra({ ok: false, loi: b.loi, ten }) : b.bo ? tra({ ok: true, bo: b.bo, ten, cu: true }) : [{ json: { viec: 'tai', ten, ...b } }];
}
const clip = ran('FB: clip trên Page') ? $('FB: clip trên Page').first().json : {}, trang = ran('FB: bài trên Page') ? doc('FB: bài trên Page') : [], hong = [clip, ...trang].find(x => x?.error)?.error;
const loi = hong ? 'Facebook không trả danh sách bài: ' + String(hong.message || hong).slice(0, 200) + '. Danh sách này mới so với bài do bot đăng, chưa so được với bài đăng tay.' : '';
const ds = dsSanPham({ products, pl, rows, inbox, videos: clip?.data || [], posts: trang.flatMap(x => x?.data || []), site: cfg.site }), kem = o => bot({ ...o, ...(loi ? { reply: '⚠️ ' + loi + '\n\n' + o.reply } : {}) });
if (cfg.route === 'dsweb') return tra({ ok: true, loi, sp: ds });
if (cfg.route === 'mau') return kem(theSp(ds.find(x => x.id === Number(goi.product_id))));
return kem({ ...menuSp(ds, Number(goi.trang) || 0), ...(cfg.route === 'xem' ? { page: trang.reduce((s, x) => s + (x?.data?.length || 0), 0), clip: clip?.data?.length || 0, ds: ds.map(x => [x.id, SP_TT[x.tt], x.ten, x.bai, x.fb, x.fbTen].filter(Boolean).join(' | ')) } : {}) });
