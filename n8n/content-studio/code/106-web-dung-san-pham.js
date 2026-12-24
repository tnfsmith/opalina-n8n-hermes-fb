// Gom ảnh, clip đã lên thư viện rồi dựng sản phẩm WooCommerce ở trạng thái NHÁP. Chỉ công khai sau khi mọi thứ đủ. Nút 🔄 Cập nhật (wu) thì chỉ đổi thư viện ảnh và video, không đụng chữ, giá, tồn kho.
// Clip vào thư viện video của giao diện WoodMart (woodmart_wc_video_gallery): mỗi clip nằm trên một ảnh, khách bấm ▶ trên ảnh đó để xem. Clip mở đầu (đứng đầu danh sách) nằm trên ảnh chính và tự chạy, tắt tiếng; ảnh chính vẫn là ảnh đại diện vì WooCommerce không nhận clip.
const r = $('Web: chọn bài đăng').first().json, P = JSON.parse(r.product_json), plan = $('Web: kế hoạch đăng').all().map(i => i.json), k = plan[0], vu = r._act === 'wu', tep = tepWeb(r);
const ids = { ...(k.co || {}) }, url = { ...(k.url || {}) }, hong = [];
if (k._route === 'anh') { const up = $input.all().map(i => i.json); plan.forEach((p, i) => { const x = up[i], h = p.h || maTep(p.key); if (Number(x?.id)) { ids[h] = Number(x.id); url[h] = x.source_url || ''; } else hong.push({ vai: p.vai || 'goc', loi: String(x?.message || x?.error?.message || x?.error || 'WordPress không nhận tệp').slice(0, 160) }); }); }
const wpm = { ...(k.wpm || {}), ...ids }, hongGoc = hong.find(x => x.vai === 'goc');
if (hongGoc) return [{ json: { _ok: false, wpm, _loi: 'Tải ảnh lên web lỗi: ' + hongGoc.loi } }];
const anh = tep.filter(m => m.kind === 'photo').map(m => ({ m, id: ids[maTep(m.key)] })).filter(x => x.id), clip = tep.filter(m => m.kind === 'video').map(m => ({ h: maTep(m.key) })).filter(x => ids[x.h]);
if (!anh.length) return [{ json: { _ok: false, wpm, _loi: 'Tải ảnh lên web lỗi: chưa có ảnh nào lên được' } }];
const tay = k.tay || [], cuaBot = new Set(Object.values(wpm).map(Number)); let soGoc = 0;
const alt = m => vaiTep(m) === 'trang' ? P.alt + ' - ' + (m.nhan || 'ảnh trang trí').toLowerCase() : P.alt + (soGoc++ ? ' - ảnh chi tiết' + (soGoc > 2 ? ' ' + (soGoc - 1) : '') : '');
const images = [...(k.dauTay ? [{ id: tay[0] }] : []), ...anh.map((x, i) => ({ id: x.id, name: P.sku + (i ? '-' + (i + 1) : ''), alt: alt(x.m) })), ...tay.slice(k.dauTay ? 1 : 0).map(id => ({ id }))].map((x, i) => ({ ...x, position: i }));

// Video anh gắn tay trong WordPress giữ nguyên; video của bot thì xếp lại theo danh sách đã duyệt: ảnh chính để trống, clip nằm từ ảnh thứ hai.
const cu = k.vid || {}, tren = new Set(images.map(x => String(x.id))), phim = Object.fromEntries(Object.entries(cu).filter(([id, v]) => tren.has(id) && v && !cuaBot.has(Number(v.upload_video_id)))), canh = [];
const oChinh = String(images[0].id), mo = clipMo(tep), clipDau = mo && !phim[oChinh] ? clip.find(x => x.h === maTep(mo.key)) : null, conLai = clip.filter(x => x !== clipDau);
const phimMp4 = (c, dau) => ({ video_type: 'mp4', upload_video_id: String(ids[c.h]), upload_video_url: url[c.h] || '', youtube_url: '', vimeo_url: '', autoplay: dau ? '1' : '0', video_size: 'contain', video_control: 'theme', hide_gallery_img: '0', hide_information: '0', audio_status: dau ? 'mute' : 'unmute' });
if (clipDau) phim[oChinh] = phimMp4(clipDau, true);
const cho = images.map(x => String(x.id)).filter(id => !phim[id]), oClip = cho.length > 1 && cho[0] === oChinh ? [...cho.slice(1), cho[0]] : cho;
conLai.slice(0, oClip.length).forEach((c, i) => { phim[oClip[i]] = phimMp4(c, false); });
if (mo && !clipDau && ids[maTep(mo.key)]) canh.push('Ảnh chính đang có video gắn tay trong WordPress nên clip mở đầu nằm ở ảnh kế tiếp.');
if (k.laAnhCu && tay.length) canh.push('Sản phẩm còn ' + tay.length + ' ảnh cũ bot không nhận ra nên giữ nguyên. Thấy trùng thì bỏ bớt trong WordPress.');
if (conLai.length > oClip.length) canh.push((conLai.length - oClip.length) + ' clip chưa có chỗ vì mỗi clip cần nằm trên một ảnh. Thêm ảnh rồi cập nhật lại.');
for (const [vai, ten] of [['trang', 'ảnh trang trí'], ['clip', 'clip']]) { const h = hong.filter(x => x.vai === vai); if (h.length) canh.push(h.length + ' ' + ten + ' chưa lên được (' + h[0].loi + '). ' + (r._act === 'wd' ? 'Bấm Lưu nháp WP lần nữa để thử tiếp.' : 'Mở 🗂 Ảnh, clip rồi bấm Cập nhật lên opalina.vn để thử tiếp.')); }
const metaPhim = Object.keys(phim).length ? [{ key: 'woodmart_wc_video_gallery', value: phim }] : Object.keys(cu).length ? [{ key: 'woodmart_wc_video_gallery', value: '' }] : [];
const xong = { _ok: true, wpm, canh, len: tep.map(m => maTep(m.key)).filter(h => ids[h]), dem: demTep(tep.filter(m => ids[maTep(m.key)])), path: k.own ? '/' + k.own : '' };
if (vu) return [{ json: { ...xong, body: { images, ...(metaPhim.length ? { meta_data: metaPhim } : {}) } } }];

// Tồn kho: số anh ghi, không ghi thì mặc định trong data/web-standard.json. Sản phẩm đã có số tồn (anh sửa trong WordPress) thì chỉ đổi khi anh ghi số mới.
const ton = P.stock ?? WEB.ton_mac_dinh, tonGo = P.ton_go ?? P.stock != null;
// Bài soạn trước khi có danh sách ids: lấy danh mục của loại cùng danh mục đã ghi.
const dm = P.danh_muc.ids || [...new Set([WEB.loai[P.loai]?.dm, P.danh_muc.id])].filter(Boolean);
const body = { name: P.name, slug: P.slug, type: P.variations.length ? 'variable' : 'simple', status: 'draft', catalog_visibility: 'visible', sku: P.sku, description: P.html, short_description: P.short,
  ...(P.variations.length ? {} : { regular_price: String(P.regular), sale_price: P.sale ? String(P.sale) : '' }),
  ...(k.tonCo && !tonGo ? {} : { manage_stock: true, stock_quantity: ton, backorders: 'notify' }),
  ...(dm.length ? { categories: dm.map(id => ({ id })) } : {}), tags: P.tags.map(id => ({ id })), brands: [{ id: WEB.thuong_hieu }], attributes: P.attributes, upsell_ids: P.upsell, cross_sell_ids: P.cross, images,
  meta_data: [{ key: 'rank_math_title', value: P.seo.title }, { key: 'rank_math_description', value: P.seo.desc }, { key: 'rank_math_focus_keyword', value: P.seo.keyword }, { key: '_opalina_studio', value: r.draft_id }, ...metaPhim] };
return [{ json: { ...xong, body } }];
