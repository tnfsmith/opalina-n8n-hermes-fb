// Bài sản phẩm cho opalina.vn: điền thông tin, soạn lại, lưu nháp WordPress, đăng. Mỗi nút là một lệnh cho bot như bên nut.js; trang không tự ghi gì lên website.
"use strict";
let batWeb = false; // cổng lệnh đã nhận lệnh bài website, và phần này không bị khóa tay trên Cloudflare
const webMo = b => ["web_review", "web_draft", "web_failed"].includes(b.tt) || b.tt === "web_posting" && ket(b); // web_posting quá 15 phút là lượt chạy đã hỏng, cho bấm tiếp
// Thẻ bài website: một hàng ảnh lớn, hoặc một ô lưới. Bài web gom cả ảnh lẫn clip nên không ghi nhãn Ảnh, Clip ở góc hình.
const webBan = b => b.tt === "web_posted" && b.suaDuoc; // sản phẩm đang bán trên opalina.vn: sửa lời bài qua bản sửa riêng, xem lại rồi mới cập nhật
const nhacWeb = b => [b.coSua && "Có bản sửa chưa lên web", b.chuaLen && "Ảnh, clip mới chưa lên web", b.soLoi > 0 && b.soLoi + " điểm chặn đăng"].filter(Boolean).join(" · ");
const theWebHang = b => el("a", { class: "row", href: lienKet(b.id) }, hinh(b.anh), el("span", { class: "row-chu" }, el("b", {}, b.ten), b.gia && el("span", { class: "row-gia" }, b.gia), el("small", {}, [b.sku && "SKU " + b.sku, b.danhMuc].filter(Boolean).join(" · ")), el("small", {}, b.tep), nhacWeb(b) && el("small", { class: "ly" }, nhacWeb(b)), el("small", {}, thoiDiem(b))), el("span", { class: "hai-the" }, chip(b), theLen(b)));
const theWebLuoi = b => el("a", { class: "p", href: lienKet(b.id) }, hinh(b.anh), el("span", { class: "p-body" }, el("b", {}, b.ten), el("span", { class: "muted" }, giaGon(b)), chip(b), theLen(b), el("small", { class: "muted" }, [b.sku, b.tep].filter(Boolean).join(" · ")), nhacWeb(b) && el("small", { class: "ly" }, nhacWeb(b)), el("small", { class: "muted" }, thoiDiem(b))));
const linkNhap = b => /^\d+$/.test(b.wp || "") ? "https://opalina.vn/wp-admin/post.php?post=" + b.wp + "&action=edit" : "";
const loiNhap = P => P.loi.filter(t => !/danh mục/.test(t)); // nháp WordPress được thiếu danh mục, giống nút của bot

// Các ô điền → chữ gửi cho bot. Ô trống nghĩa là giữ như cũ; bot đọc dòng sau thắng dòng trước. Trả "" nếu không điền gì, null nếu gõ sai (đã báo).
const XI = [["", "Giữ như cũ"], ["bạc S925 xi bạch kim", "Bạc S925 xi bạch kim"], ["bạc S925 sắc hồng", "Bạc S925 sắc hồng"], ["bạc S925 xi vàng", "Bạc S925 xi vàng"], ["bạc S925 không xi", "Bạc S925, không ghi xi"]];
function dongWeb(v) {
  const so = s => String(s || "").trim().replace(/\s+/g, ""), sai = [];
  const li = so(v.li).replace(/(li|ly|mm)$/i, ""), size = so(v.size), dai = so(v.dai).replace(/cm$/i, ""), ton = so(v.ton), sku = so(v.sku).toUpperCase(), kieu = String(v.kieu || "").trim().replace(/^kiểu\s+/i, "");
  if (li && !/^\d{1,2}([.,]\d)?([-–]\d{1,2}([.,]\d)?)?$/.test(li)) sai.push(["li", "Số li ghi như 7 hoặc 7-8."]);
  if (size && !/^\d{1,2}(-\d{1,2}|(,\d{1,2})+)?$/.test(size)) sai.push(["size", "Size ghi như 8-17 hoặc 10,12,14."]);
  if (dai && !/^\d{2}(([-–]\d{2})|(,\d{2}){1,3})?$/.test(dai)) sai.push(["dai", "Chiều dài ghi như 45, hoặc 42, 45 nếu bán hai cỡ, hoặc 40-45 nếu dây tăng giảm được."]);
  if (ton && !/^\d{1,4}$/.test(ton)) sai.push(["ton", "Tồn kho là một con số."]);
  if (sku && !/^OPL-[A-Z0-9]+(-[A-Z0-9]+){1,4}$/.test(sku)) sai.push(["sku", "SKU có dạng OPL-RNG-GAR-7."]);
  if (String(v.gia || "").trim() && !docGia(v.gia)) sai.push(["gia", "Chưa hiểu giá này. Gõ như 3tr, 890k hoặc 3.000.000."]);
  if (String(v.day || "").trim() && !docGia(v.day)) sai.push(["day", "Chưa hiểu giá sợi dây. Gõ như 550k."]);
  if (Number(v.pct) && !docGia(v.gia)) sai.push(["gia", "Ghi cả giá khách trả khi đổi phần trăm giảm."]);
  if (sai.length) return { sai: sai[0] };
  const chu = [[v.loai, v.da, v.nguon, li && li + " li", v.xi].filter(Boolean).join(", "), docGia(v.gia) ? v.rieng ? "mặt dây " + docGia(v.gia) / 1e3 + "k" + (Number(v.pct) ? " " + Number(v.pct) + "%" : "") : (Number(v.pct) ? "sale " + Number(v.pct) + "% " : "giá ") + docGia(v.gia) / 1e3 + "k" : "", docGia(v.day) ? "dây " + docGia(v.day) / 1e3 + "k" : "",
    kieu && "kiểu " + kieu, size && "size " + size, dai && "dài " + dai + " cm", ton && "tồn kho " + ton, sku, String(v.them || "").trim()].filter(Boolean).join("\n");
  return { chu };
}
function hopThongTin(b, { nut = "Soạn lại", batBuoc = false, nhac = "" } = {}) {
  const W = DIP.web || { loai: [], da: [] }, chon = (name, ds) => el("select", { name }, ds.map(([k, t]) => el("option", { value: k }, t))), o = (t, n) => el("label", {}, t, n), go = (name, goiY, mode) => el("input", { name, autocomplete: "off", placeholder: goiY, inputmode: mode || "text" }), H = b.sanPham?.hieu, giu = x => [["", b.web ? "Giữ như cũ" + (x ? " (" + x + ")" : "") : "Theo mô tả của bài"]], dang = (x, goiY) => x ? "đang là " + x : goiY,
    rieng = H?.ban === "mặt, dây và combo"; // mặt dây bán theo phân loại: hỏi riêng giá mặt và giá dây, giá combo tự cộng
  const f = el("form", { class: "ttw", oninput: () => { const n = docGia(f.gia.value), p = Number(f.pct.value) || 0; f.querySelector(".goi-y").textContent = n && p > 0 && p < 95 ? "Khách trả " + tien(n) + ", giá niêm yết " + tien(giaGoc(n, p)) + "." : ""; }, onsubmit: ev => {
    ev.preventDefault(); const o1 = Object.fromEntries(new FormData(f)), r = dongWeb({ ...o1, rieng: rieng && (!o1.loai || o1.loai === "mặt dây") });
    if (r.sai) { bao(r.sai[1], true); const n = f.elements[r.sai[0]]; const d = n.closest("details.phu"); if (d) d.open = true; n.focus(); return; }
    if (batBuoc && !r.chu) return bao("Điền ít nhất một mục.", true);
    if (r.chu.length > 1000) return bao("Phần ghi thêm dài quá, rút còn dưới 1000 ký tự.", true);
    lam(b, "w", "", r.chu);
  } }, nhac && el("p", { class: "note" }, nhac),
    el("div", { class: "luoi-nhap" }, o("Loại trang sức", chon("loai", [...giu(H?.loai), ...W.loai.map(t => [t.toLowerCase(), t])])), o("Đá, ngọc", chon("da", [...giu(H?.da), ...W.da.map(t => [t, t]), ["không đá", "Không đá"]])), o("Nguồn gốc đá", chon("nguon", [...giu(H?.nguon), ["thiên nhiên", "Thiên nhiên"], ["nhân tạo", "Nhân tạo"]])), o("Cỡ đá (li)", go("li", dang(H?.li, "7"), "decimal")),
      o("Chất liệu", chon("xi", [b.web ? giu(H?.xi)[0] : XI[0], ...XI.slice(1)])), o(rieng ? "Giá mặt dây (khách trả)" : "Giá khách trả", go("gia", dang(H?.gia && tien(H.gia), "1tr2, 890k…"))), rieng && o("Giá sợi dây", go("day", dang(H.day && tien(H.day), "550k"))), o("Giảm (%)", el("input", { name: "pct", type: "number", min: "1", max: "90", step: "1", inputmode: "numeric", placeholder: H?.pct ? "đang là " + H.pct : "" })), o("Kiểu dáng", go("kieu", dang(H?.kieu, "trái tim")))),
    el("p", { class: "note goi-y" }),
    el("details", { class: "phu" }, el("summary", {}, "Size, chiều dài, tồn kho, SKU"), el("div", { class: "luoi-nhap" }, o("Size nhẫn", go("size", dang(H?.size, "8-17"))), o("Chiều dài (cm)", go("dai", dang(H?.dai, "40-45"))), o("Tồn kho", go("ton", H ? "đang là " + H.ton : "để trống là 10", "numeric")), o("SKU", go("sku", dang(H?.sku, "để trống thì tự đặt"))))),
    o("Ghi thêm", el("textarea", { name: "them", rows: "2", maxlength: "700", placeholder: "Ví dụ: có đá CZ viền quanh, chỉ bán mặt" })),
    b.web && el("p", { class: "note" }, "Đổi thông tin thì gõ thẳng: “bỏ đá CZ”, “thêm size 18”, “bỏ size 8”, “chỉ bán mặt”, “bán cả dây”. Tiêu đề thì sửa ở ô Tiêu đề bên trên. Ý khác (giọng văn, muốn nhấn điều gì) thì AI dùng khi viết lời. Soạn xong, khung trên cùng ghi rõ đã đổi những gì."),
    el("div", { class: "actions" }, el("button", { class: "primary" }, nut), el("span", { class: "muted" }, "Mất khoảng một phút.")));
  return f;
}

// Xem lần cuối trước khi ghi lên website: ảnh đầu, giá, phân loại, trọn bài.
const gonPhanLoai = ds => new Set(ds.map(v => v.gia)).size > 1 ? ds.map(v => v.ten + " " + v.gia).join(", ") : ds.map((v, i) => i ? v.ten.replace(/^Size /, "") : v.ten).join(", ");
const xemWeb = b => { const P = b.sanPham, moi = (b.bangChon || []).filter(x => x.moi).length; return [moi > 0 && el("div", { class: "box alert" }, el("p", {}, "Còn " + moi + " ảnh, clip mới của mẫu này chưa đưa vào bài. Muốn đăng cùng thì bấm Thôi, rồi bấm Lưu ảnh, clip ở mục Ảnh, clip lên website.")), P.nhac.length > 0 && el("div", { class: "box alert" }, P.nhac.map(t => el("p", {}, t))),
  el("div", { class: "duyet" }, b.anh ? hinh(b.anh) : null, el("dl", {}, [["Sản phẩm", b.ten], ["SKU", b.sku], ["Giá", b.gia], ["Phân loại", gonPhanLoai(P.phanLoai)], ["Ảnh, clip", b.tep], ["Tồn kho", String(P.tonKho)]].filter(x => x[1]).flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]))),
  el("iframe", { class: "thap", src: "/api/bai/" + b.id + "/web", title: "Trọn bài " + b.ten })]; };
async function dangWeb(b, act) {
  if (conSua()) return;
  const nhap = act === "wd";
  if (await hoiLai(nhap ? "Lưu nháp vào WordPress?" : "Đăng lên opalina.vn?", nhap ? "Lưu nháp" : "Đăng lên web", [el("p", { class: "note" }, nhap ? "Bot tải ảnh và tạo sản phẩm ở dạng nháp. Khách chưa thấy." : "Khách thấy sản phẩm trên opalina.vn ngay sau khi bot làm xong."), xemWeb(b)])) lam(b, act);
}

function thaoTacWeb(b, ls = []) {
  if (!bat || !batWeb) return { co: false };
  const cho = ls.filter(l => l.tt === "cho"), khoa = khoaBai(b, ls), P = b.sanPham, mo1 = webMo(b), nhap = linkNhap(b);
  const chan = P ? P.loi.length > 0 : true, chanNhap = P ? loiNhap(P).length > 0 : true;
  const bo = el("button", { type: "button", class: "xau", onclick: async () => { if (await hoiLai("Bỏ bài website này?", "Bỏ bài", el("p", {}, "Bài Facebook không ảnh hưởng." + (nhap ? " Bản nháp trong WordPress vẫn còn, muốn xóa thì xóa trong WordPress." : "") + " Sau này vẫn soạn lại được."), { xau: true })) lam(b, "wx"); } }, "Bỏ bài website");
  const co = mo1 && P ? [el("button", { type: "button", class: "primary", disabled: chan, title: chan ? "Còn điểm chặn đăng" : null, onclick: () => dangWeb(b, "wp") }, b.tt === "web_failed" || b.tt === "web_posting" ? "Đăng lại lên opalina.vn" : "Đăng lên opalina.vn"), el("button", { type: "button", disabled: chanNhap, title: chanNhap ? "Còn điểm chặn đăng" : null, onclick: () => dangWeb(b, "wd") }, b.wp ? "Cập nhật nháp WordPress" : "Lưu nháp WordPress"), bo] : b.tt === "web_need" ? [bo] : null;
  const sua = mo1 || ["web_need", "web_cancelled"].includes(b.tt), thieu = b.tt === "web_need";
  const hop = sua && mo(thieu ? "Điền thông tin còn thiếu" : b.tt === "web_cancelled" ? "Soạn lại bài này" : "Bổ sung thông tin, soạn lại", hopThongTin(b, { nut: thieu ? "Soạn bài website" : "Soạn lại", batBuoc: thieu, nhac: thieu ? "" : "Để trống hết rồi bấm Soạn lại thì AI viết lại phần lời, thông tin giữ nguyên." + (b.wp ? " Soạn xong, bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo." : "") }));
  if (hop) { hop.id = "hop-tt"; if (thieu) hop.open = true; }
  return { ...khungLenh(b, ls, cho), co: true, khoa, nut: co && el("fieldset", { class: "thao-tac nut-chinh", disabled: khoa }, co), hop };
}
// Trong bài Facebook: mẫu chưa có bài website thì soạn ngay tại đây, có rồi thì mở.
function hopWebCuaBai(b) {
  if (!batWeb || !(b.nAnh || b.nClip) || !["review", "scheduled", "saved", "posted"].includes(b.tt)) return null;
  const w = D.bai.find(x => x.web && x.goc === b.goc && x.chat === b.chat);
  if (w && w.tt !== "web_cancelled") return hopTin("Bài website", el("div", { class: "actions" }, chip(w), el("a", { href: "#/web/" + w.id }, "Mở bài website")));
  const co = /^https:\/\//.test(b.spLink);
  return mo("Bài website", hopThongTin(b, { nut: "Soạn bài website", batBuoc: co && !w, nhac: co && !w ? "Mẫu này đang khớp với một sản phẩm đã có trên opalina.vn. Nếu thật ra là mẫu khác, điền thông tin đúng rồi soạn." : "Bot gom ảnh gốc, ảnh trang trí và clip của mẫu này, kể cả khi chúng nằm ở nhiều bài Facebook. Biết sẵn thông tin nào thì điền, thiếu gì bot sẽ hỏi." }));
}

// ===== Tiêu đề =====
// Tiêu đề là chữ của chủ shop: bot giữ đúng từng chữ và soạn lại cả lời bài, SEO, đường dẫn theo tiêu đề đó, nên lưu bằng lệnh soạn lại chứ không sửa riêng mỗi cái tên.
const DAU_TD = "tiêu đề: ", TD_DAI = [6, 120], gonTd = s => s.replace(/["“”<>{}]/g, " ").replace(/\s+/g, " ").trim();
const loiTd = t => t.length < TD_DAI[0] ? "Tiêu đề ngắn quá, ghi đủ loại trang sức và đặc điểm." : t.length > TD_DAI[1] ? "Tiêu đề dài " + t.length + " ký tự, rút còn dưới " + TD_DAI[1] + "." : "";
function hopTieuDe(b, khoa) {
  const P = b.sanPham; if (!P) return null;
  const ban = webBan(b); if (!(bat && batWeb && (webMo(b) || ban))) return null;
  const goc = b.banSua?.ten || b.ten, chu0 = coNho(b, "td") ?? goc, dem = el("span", { class: "muted" }), sai = el("p", { class: "tep-nhac", role: "status" });
  const o = el("textarea", { name: "tieu-de", rows: "2", maxlength: "200", spellcheck: "false", "aria-label": "Tiêu đề sản phẩm", oninput: () => soat(), onkeydown: ev => { if (ev.key === "Enter") { ev.preventDefault(); if (!nutLuu.disabled) nutLuu.click(); } } }); o.value = chu0;
  const nutLuu = el("button", { type: "button", onclick: () => { const t = gonTd(o.value), l = loiTd(t); if (l) return bao(l, true); lam(b, "w", "", DAU_TD + t); } }, ban ? "Soạn bản sửa theo tiêu đề này" : "Lưu tiêu đề, viết lại lời bài"), nutBo = el("button", { type: "button", onclick: () => { o.value = goc; soat(); } }, "Bỏ thay đổi");
  function soat() {
    const t = gonTd(o.value), doi = t !== goc, l = doi ? loiTd(t) : ""; nhoPhan(b, "td", doi ? { v: o.value, ten: "tiêu đề", rieng: ban, lenh: l ? null : { act: "w", arg: "", chu: DAU_TD + t } } : null);
    dem.textContent = t.length + "/" + TD_DAI[1]; sai.textContent = l; sai.hidden = !l; nutLuu.disabled = !doi; nutLuu.className = doi && !l ? "primary" : ""; nutBo.hidden = !doi;
  }
  soat();
  return el("section", { class: "box", id: "hop-td" }, el("h3", {}, "Tiêu đề"), el("fieldset", { class: "thao-tac", disabled: khoa }, el("div", { class: "o-td" }, o), sai, el("div", { class: "actions" }, nutLuu, nutBo, dem),
    el("p", { class: "note" }, ban ? "Bot giữ đúng từng chữ và viết lại lời bài, SEO cho khớp, mất khoảng một phút. Trang đang bán chưa đổi: soạn xong anh xem hai bản cạnh nhau rồi mới cập nhật. Giá, SKU, ảnh, đường dẫn giữ nguyên." : "Bot giữ đúng từng chữ. Lưu xong, lời mô tả, kiểu dáng, SEO và đường dẫn được viết lại cho khớp tiêu đề, mất khoảng một phút. Giá, ảnh, danh mục giữ nguyên.", b.tt === "web_draft" && " Xong thì bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo."),
    (b.banSua || P).tieuDe && el("p", { class: "note" }, "Tiêu đề này do người dùng đặt. ", el("button", { type: "button", class: "link", onclick: () => lam(b, "w", "", DAU_TD + "tự đặt") }, "Để bot tự đặt lại")), nutChung(b)));
}

// ===== Bản sửa của sản phẩm đang bán =====
// Soạn (lệnh w) chỉ tạo bản sửa cất riêng. wn cập nhật lên opalina.vn, wh bỏ bản sửa, wr lấy lại bản cũ. Bot tự đọc lại trang thật trước khi ghi, có người sửa tay thì dừng và báo.
const DOI_GI = "Chỉ đổi tiêu đề, nội dung, mô tả ngắn và SEO. Giá, SKU, tồn kho, phân loại, ảnh, danh mục, đường dẫn giữ nguyên.";
const khungBan = (b, ban, ten, lop = "") => el("iframe", { class: lop, src: "/api/bai/" + b.id + "/web?ban=" + ban, title: ten + " của " + b.ten, loading: "lazy" });
function hopSuaLoi(b, khoa) {
  if (!(bat && batWeb && webBan(b) && b.sanPham)) return null;
  const y = el("textarea", { name: "yeu-cau", rows: "3", maxlength: "800", "aria-label": "Điều cần sửa", placeholder: "Ví dụ: câu mở đầu nói về quà tặng mẹ · tả kỹ hơn phần viền đá · bỏ ý nói về phong cách cổ điển" }), k = el("input", { name: "kieu", autocomplete: "off", placeholder: (b.banSua?.kieu || b.sanPham.hieu?.kieu) ? "đang là " + (b.banSua?.kieu || b.sanPham.hieu.kieu) : "ví dụ: trái tim" });
  const h = mo("Sửa nội dung", el("label", {}, "Muốn sửa gì", y), el("label", {}, "Kiểu dáng (nếu muốn đổi)", k), el("div", { class: "actions" }, el("button", { type: "button", class: "primary", onclick: () => { const kieu = k.value.trim().replace(/^kiểu\s+/i, ""), chu = [kieu && "kiểu " + kieu, y.value.trim()].filter(Boolean).join("\n"); if (!chu) { bao("Ghi điều cần sửa.", true); return y.focus(); } lam(b, "w", "", chu); } }, b.banSua ? "Soạn tiếp trên bản sửa" : "Soạn bản sửa"), el("span", { class: "muted" }, "Mất khoảng một phút.")),
    el("p", { class: "note" }, "Trang đang bán chưa đổi, soạn xong anh xem hai bản cạnh nhau rồi mới cập nhật. Giá, cỡ đá, size, phân loại, SKU thì sửa trong WordPress. ", linkNhap(b) && ngoai(linkNhap(b), "Mở trong WordPress"))); h.id = "hop-sua-loi"; h.querySelector("fieldset").disabled = Boolean(khoa); return h;
}
function hopBanSua(b, khoa) {
  const S = b.banSua; if (!S) return null;
  const sua = bat && batWeb, chan = S.loi.length > 0, tay = S.tay && !S.dodang, canhTay = tay && el("div", { class: "box alert" }, el("p", {}, "Trang đang bán đã được sửa tay trong WordPress: " + S.tay.muc.join(", ") + ". Cập nhật sẽ thay phần sửa tay đó. Bản đang có được cất lại để lấy lại khi cần."));
  const dsKhac = () => S.khac.length ? el("ul", { class: "ds-khac" }, S.khac.map(t => el("li", {}, t))) : el("p", {}, "Bản sửa không khác gì bản đang bán.");
  const cap = async () => { if (await hoiLai("Cập nhật lên opalina.vn?", "Cập nhật", [el("p", { class: "note" }, "Khách thấy ngay sau khi bot làm xong. " + DOI_GI), canhTay, dsKhac(), khungBan(b, "sua", "Bản sửa", "thap")], { tich: tay ? "Đã đọc, đồng ý thay phần sửa tay trong WordPress" : "" })) lam(b, "wn", S.ma + (S.tay ? "." + S.tay.dau : "")); };
  return el("section", { class: "box", id: "hop-ban-sua" }, el("h3", {}, "Bản sửa chờ duyệt · soạn lúc " + luc(S.luc)), el("p", { class: "note" }, S.dodang ? "Lần cập nhật trước WordPress mới nhận một phần. Bấm cập nhật lần nữa để làm tiếp, hoặc lấy lại bản cũ ở mục bên dưới." : "Khách chưa thấy bản này. Trang trên opalina.vn chỉ đổi khi bấm Cập nhật lên opalina.vn."), canhTay,
    chan && el("div", { class: "box bad" }, el("h3", {}, "Chưa cập nhật được vì"), el("ul", {}, S.loi.map(t => el("li", {}, t)))), S.nhac.length > 0 && el("div", { class: "box alert" }, el("h3", {}, "Nên xem lại"), el("ul", {}, S.nhac.map(t => el("li", {}, t)))),
    el("h4", {}, "Khác bản đang bán"), dsKhac(),
    el("div", { class: "hai-ban" }, el("div", {}, el("h4", {}, "Bản sửa (phần đổi tô vàng)"), khungBan(b, "sua", "Bản sửa")), el("div", {}, el("h4", {}, "Đang bán"), khungBan(b, "dang", "Bản đang bán"))),
    S.nguoiViet && el("p", { class: "note" }, "Người viết: " + S.nguoiViet),
    sua && el("fieldset", { class: "thao-tac", disabled: Boolean(khoa) }, el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: chan || !S.khac.length, title: chan ? "Còn điểm chưa đạt" : null, onclick: cap }, "Cập nhật lên opalina.vn"), el("button", { type: "button", onclick: () => lam(b, "w") }, "Soạn lại"),
      el("button", { type: "button", class: "xau", onclick: async () => { if (await hoiLai("Bỏ bản sửa này?", "Bỏ bản sửa", el("p", {}, S.dodang ? "Trang đang bán giữ phần đã ghi lần trước. Muốn trả về như cũ thì dùng mục Bản cũ." : "Trang đang bán giữ nguyên."), { xau: true })) lam(b, "wh", S.ma); } }, "Bỏ bản sửa"))));
}
function hopCuBan(b) {
  if (!b.cuBan?.length || !(bat && batWeb)) return null;
  const lay = async x => { if (await hoiLai("Lấy lại bản cũ này?", "Lấy lại trên opalina.vn", [el("p", { class: "note" }, "Khách thấy ngay sau khi bot làm xong. " + DOI_GI + " Bản đang có được cất lại."), el("p", {}, "Đã thay lúc " + luc(x.luc)), x.khac.length ? el("ul", { class: "ds-khac" }, x.khac.map(t => el("li", {}, t))) : el("p", {}, "Bản này giống bản bot đang giữ."), khungBan(b, x.ma, "Bản cũ", "thap")])) lam(b, "wr", x.ma + ".ok"); };
  return mo("Bản cũ · " + b.cuBan.length + " bản", el("p", { class: "note" }, "Mỗi lần cập nhật lời bài, bản trước được cất lại ở đây, tối đa 3 bản gần nhất."), b.cuBan.map(x => el("div", { class: "hang-cu" }, el("span", {}, el("b", {}, x.ten), el("small", { class: "muted" }, "Đã thay lúc " + luc(x.luc))), el("button", { type: "button", class: "small", onclick: () => lay(x) }, "Lấy lại bản này"))));
}

// ===== Ảnh, clip lên website =====
// Facebook tách ảnh và clip thành nhiều bài; bot gom lại theo mẫu (bangChon của cổng đọc). Ở đây chỉ chọn, xếp thứ tự rồi gửi danh sách mã cho bot (lệnh wm lưu, wu đưa lên sản phẩm đang bán).
const demTepWeb = ds => [["goc", "ảnh gốc"], ["trang", "ảnh trang trí"], ["clip", "clip"]].map(([v, t]) => [ds.filter(x => x.vai === v).length, t]).filter(([n]) => n).map(([n, t]) => n + " " + t).join(", ");
const tepDau = b => { const ds = b.bangChon || [], cu = ds.filter(x => x.on).sort((a, c) => a.thu - c.thu); return xepTep([...cu, ...ds.filter(x => x.moi)]); };
const clipMo = ds => ds[0]?.kind === "video" && ds.some(x => x.kind === "photo") ? ds[0] : null;
// Đổi từ hai phần trở lên mà chưa lưu: hiện thêm một nút lưu hết, bot làm lần lượt từng phần.
function nutChung(b) {
  const o = el("div", { class: "actions luu-het" }), dang = b.tt === "web_posted", ve = () => {
    const p = phanChua().filter(x => !x.rieng), ten = p.map(x => x.ten).join(" + "); o.hidden = p.length < 2;
    o.replaceChildren(...(p.length < 2 ? [] : [el("button", { type: "button", class: "primary", disabled: p.some(x => !x.lenh), onclick: async () => { if (!dang || await hoiLai("Cập nhật lên opalina.vn?", "Cập nhật", el("p", {}, "Sẽ đổi " + ten + " của " + b.ten + ". Khách thấy ngay sau khi bot làm xong. Giá, lời bài và tồn kho giữ nguyên."))) luuHet(b); } }, (dang ? "Cập nhật cả " : "Lưu cả ") + ten)]));
  };
  nhoPhan.nghe.add(ve); ve(); return o;
}
const xepTep = ds => { const mo = clipMo(ds); return [...(mo ? [mo] : []), ...ds.filter(x => x.kind === "photo"), ...ds.filter(x => x.kind !== "photo" && x !== mo)]; }; // ảnh trước, clip sau; riêng clip đứng đầu danh sách là clip chạy đầu tiên ở trang sản phẩm
// Bấm + trên một tệp: trả danh sách mới, hoặc câu báo khi đã đủ số.
function themTep(ds, x, toiDa) {
  const clip = x.kind === "video", n = ds.filter(y => (y.kind === "video") === clip).length, max = clip ? toiDa.clip : toiDa.anh;
  return n >= max ? "Tối đa " + max + (clip ? " clip" : " ảnh") + " cho một sản phẩm. Bỏ bớt rồi thêm." : xepTep(ds.some(y => y.kind === "photo") ? [...ds, x] : [x, ...ds]);
}
function chuyenTep(ds, x, vt) { const ra = ds.filter(y => y !== x); ra.splice(Math.max(0, vt), 0, x); return xepTep(ra); }
function oTep(x, ...con) {
  const u = anhUrl(x.key), hinhTep = x.kind === "video" ? el("span", { class: "pic" }, el("video", { src: u + "#t=0.1", preload: "metadata", muted: true, playsinline: true, tabindex: "-1" }), el("span", { class: "tep-phat", "aria-hidden": "true" }, "▶")) : hinh(x.key);
  return el("div", { class: "o-web" + (x.vai === "trang" ? " tep-trang" : "") }, el("a", { href: u, target: "_blank", rel: "noopener", draggable: "false", title: "Xem lớn: " + x.nhan }, hinhTep), con);
}
function hopTep(b, khoa) {
  const ds = b.bangChon || []; if (!ds.length) return b.media.length > 0 && hopTin(b.tep || b.media.length + " tệp", el("div", { class: "strip" }, b.media.map(m => oAnh(m.key, m.kind === "video" ? "Clip" : ""))));
  const dang = b.tt === "web_posted", cu = ds.filter(x => x.on).sort((a, c) => a.thu - c.thu), dau = tepDau(b), sua = bat && batWeb && !["web_cancelled", "web_posting"].includes(b.tt), khung = el("div", {}), ma = l => l.map(x => x.h).join();
  const nhoTep = (coNho(b, "tep") || []).map(h => ds.find(x => x.h === h)).filter(Boolean); // đang chọn dở thì vẽ lại vẫn giữ
  let chon = nhoTep.length ? xepTep(nhoTep) : dau, keo = null, dong = nhoTep.length > 0, moDoan = false;
  const nhoLai = () => nhoPhan(b, "tep", ma(chon) !== ma(dau) && ma(chon) !== ma(cu) ? { v: chon.map(x => x.h), ten: "ảnh, clip", lenh: chon.some(x => x.kind === "photo") ? { act: dang ? "wu" : "wm", arg: "", chu: ma(chon) } : null } : null);
  const dat = l => { if (typeof l === "string") return bao(l, true); chon = l; dong = true; nhoLai(); veTep(); };
  const nho = x => el("small", {}, x.nhan + (x.phu ? ", " + x.phu : "")), luuY = x => [x.tat && x.tat, x.inGia && !/giá|ưu đãi/.test(x.tat) && "ảnh có in giá", x.mov && "tệp .mov, vài máy không xem được"].filter(Boolean).join(" · ");
  const nut = (t, nhan, f, tat) => el("button", { type: "button", class: "small", title: nhan, "aria-label": nhan, disabled: tat, onclick: f }, t);
  function oChon(x, i) {
    const mo = clipMo(chon), clip = x.kind === "video", cung = chon.filter(y => y.kind === x.kind && y !== mo), k = cung.indexOf(x), y = luuY(x), chinh = x === chon.find(z => z.kind === "photo");
    const o = oTep(x, el("span", { class: "tag" }, chinh ? "Ảnh chính" : x === mo ? "Chạy đầu tiên" : String(i + 1)), x.moi && el("span", { class: "tep-moi" }, "Mới"), nho(x), y && el("small", { class: "tep-nhac" }, y),
      sua && el("div", { class: "tep-nut" }, x !== mo && nut("‹", "Đưa " + x.nhan + " lên trước", () => dat(chuyenTep(chon, x, i - 1)), k === 0), x !== mo && nut("›", "Đưa " + x.nhan + " ra sau", () => dat(chuyenTep(chon, x, i + 1)), k === cung.length - 1), !clip && !chinh && nut("★", "Đặt làm ảnh chính", () => dat(chuyenTep(chon, x, mo ? 1 : 0))),
        clip && nut(x === mo ? "Thôi chạy đầu" : "▶ Chạy đầu", x === mo ? "Mở trang sản phẩm bằng ảnh chính" : "Cho clip chạy đầu tiên ở trang sản phẩm", () => dat(x === mo ? [...chon.filter(z => z !== x), x] : [x, ...chon.filter(z => z !== x)]), !chon.some(z => z.kind === "photo")), nut("Bỏ", "Bỏ " + x.nhan + " khỏi bài website", () => dat(chon.filter(z => z !== x)))));
    if (sua && !khoa) { o.draggable = true; o.addEventListener("dragstart", ev => { keo = x; ev.dataTransfer.effectAllowed = "move"; ev.dataTransfer.setData("text/plain", x.h); }); o.addEventListener("dragover", ev => { if (keo) { ev.preventDefault(); o.classList.add("tep-toi"); } }); o.addEventListener("dragleave", () => o.classList.remove("tep-toi")); o.addEventListener("dragend", () => { keo = null; }); o.addEventListener("drop", ev => { ev.preventDefault(); o.classList.remove("tep-toi"); if (keo && keo !== x) dat(chuyenTep(chon, keo, i)); keo = null; }); }
    return o;
  }
  const oBo = x => oTep(x, nho(x), luuY(x) && el("small", { class: "tep-nhac" }, luuY(x)), sua && el("div", { class: "tep-nut" }, nut("+ Thêm", "Thêm " + x.nhan + " vào bài website", () => dat(themTep(chon, x, b.toiDa)))));
  const capNhat = async () => {
    if (await hoiLai("Cập nhật ảnh, clip lên opalina.vn?", "Cập nhật", [el("p", { class: "note" }, "Khách thấy ngay sau khi bot làm xong. Chỉ đổi ảnh và clip của sản phẩm; giá, lời bài và tồn kho giữ nguyên. Tệp bỏ ra vẫn còn trong thư viện WordPress."), bang([["Sản phẩm", b.ten], ["Sẽ có", demTepWeb(chon)]]), el("div", { class: "strip nho" }, chon.map(x => el("span", {}, oTep(x).firstChild)))])) lam(b, "wu", "", ma(chon));
  };
  function veTep() {
    const bo = ds.filter(x => !chon.includes(x)), chac = bo.filter(x => !x.nghi), doan = bo.filter(x => x.nghi), khac = ma(chon) !== ma(cu), moi = chon.filter(x => x.moi).length, anh = chon.some(x => x.kind === "photo");
    khung.replaceChildren(...[
      moi > 0 && !dong && sua && el("p", { class: "note" }, "Có " + moi + " tệp mới của mẫu này, đã chọn sẵn. Xem lại rồi bấm " + (dang ? "Cập nhật lên opalina.vn." : "Lưu ảnh, clip.")),
      b.chuaLen && el("p", { class: "note" }, "Lựa chọn đã lưu chưa lên opalina.vn."),
      el("h4", {}, "Sẽ lên web: " + (demTepWeb(chon) || "chưa có tệp nào")), chon.length > 0 && el("div", { class: "luoi-web" }, chon.map(oChon)), !anh && el("p", { class: "tep-nhac" }, "Bài web cần ít nhất một ảnh."),
      sua && el("p", { class: "note" }, "Kéo để đổi thứ tự, hoặc bấm ‹ ›. Bấm ★ để đổi ảnh chính." + (chon.some(x => x.kind === "video") ? " WordPress chỉ nhận ảnh làm ảnh chính, clip thì không. Muốn khách thấy clip trước, bấm ▶ Chạy đầu: clip tự chạy (tắt tiếng) ở trang sản phẩm, còn ảnh chính vẫn hiện ở danh sách sản phẩm và khi chia sẻ link." : "")),
      chac.length > 0 && [el("h4", {}, "Chưa chọn"), el("div", { class: "luoi-web nho" }, chac.map(oBo))], doan.length > 0 && el("details", { class: "tep-doan", open: moDoan, ontoggle: ev => { moDoan = ev.target.open; } }, el("summary", {}, "Có thể cùng mẫu · " + doan.length + " tệp, xem rồi thêm"), el("div", { class: "luoi-web nho" }, doan.map(oBo))),
      sua && el("div", { class: "actions" }, dang && el("button", { type: "button", class: "primary", disabled: !anh || !(khac || b.chuaLen), onclick: capNhat }, "Cập nhật lên opalina.vn"), el("button", { type: "button", class: dang ? "" : "primary", disabled: !anh || !khac, onclick: () => lam(b, "wm", "", ma(chon)) }, "Lưu ảnh, clip"), ma(chon) !== ma(dau) && el("button", { type: "button", onclick: () => { dong = false; chon = dau; nhoLai(); veTep(); } }, "Bỏ thay đổi")),
      sua && b.tt === "web_draft" && el("p", { class: "note" }, "Lưu xong, bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.")].flat(3).filter(Boolean));
  }
  if (sua) nhoLai(); veTep(); return el("section", { class: "box", id: "hop-tep" }, el("h3", {}, "Ảnh, clip lên website"), el("fieldset", { class: "thao-tac", disabled: khoa }, khung, sua && nutChung(b)));
}

// ===== Danh mục trên opalina.vn =====
// Danh sách lấy từ website (nguồn "Sản phẩm opalina.vn" ở Cài đặt). Bài chưa đăng thì lưu vào bài; sản phẩm đang bán thì bot đổi ngay trên web, chỉ đụng danh mục.
function hopDanhMuc(b, khoa) {
  const D0 = b.dm; if (!D0) return null;
  const dang = b.tt === "web_posted", sua = bat && batWeb && !["web_cancelled", "web_posting"].includes(b.tt), ten = i => D0.co.find(d => d.id === i)?.ten || "", dau = D0.chon.filter(ten), khung = el("div", {}), ma = l => [...l].sort((x, y) => x - y).join();
  if (!sua) return hopTin("Danh mục trên opalina.vn", el("p", {}, b.danhMuc || "Chưa có danh mục"));
  let chon = (coNho(b, "dm") || D0.cho || dau).filter(ten), dangLay = false;
  const gui1 = async () => {
    const chu = chon.map(ten).join(", ");
    if (dang && !await hoiLai("Đổi danh mục trên opalina.vn?", "Đổi danh mục", [el("p", { class: "note" }, "Khách thấy ngay sau khi bot làm xong. Chỉ đổi danh mục; ảnh, giá, lời bài và tồn kho giữ nguyên."), bang([["Sản phẩm", b.ten], ["Đang ở", dau.map(ten).join(", ") || "chưa có danh mục"], ["Sẽ ở", chu]])])) return;
    lam(b, "wc", chon.join());
  };
  const layMoi = async () => { if (dangLay) return; dangLay = true; veDm(); try { const v = await gui("dong-bo", { nguon: "web" }); if (v.cai) datNguon(v.cai); if (v.loiNguon) bao("Chưa lấy được danh mục: " + v.loiNguon + ".", true); else { bao("Đã lấy danh mục mới nhất từ opalina.vn."); if (dangMo === b.id && !dangSua?.()) return moBai(b.id, true); } } catch (e) { bao(loiChu(e), true); } dangLay = false; veDm(); };
  function veDm() {
    const doi = ma(chon) !== ma(dau); nhoPhan(b, "dm", doi && !(D0.cho && ma(chon) === ma(D0.cho)) ? { v: chon, ten: "danh mục", lenh: chon.length ? { act: "wc", arg: chon.join(), chu: "" } : null } : null);
    khung.replaceChildren(...[el("div", { class: "chon-dm", role: "group", "aria-label": "Danh mục" }, D0.co.map(d => { const on = chon.includes(d.id); return el("button", { type: "button", class: "tab" + (on ? " on" : ""), "aria-pressed": String(on), onclick: () => { if (!on && chon.length >= D0.toiDa) return bao("Tối đa " + D0.toiDa + " danh mục cho một sản phẩm.", true); chon = on ? chon.filter(i => i !== d.id) : [...chon, d.id]; veDm(); } }, (on ? "✓ " : "") + d.ten); })),
      el("p", { class: "note" }, !chon.length ? "Sản phẩm cần ít nhất một danh mục." : D0.cho && doi ? "Lựa chọn từ Telegram chưa lên opalina.vn." : "Bấm để chọn hoặc bỏ. Một sản phẩm nằm được ở nhiều danh mục." + (dang ? "" : " Danh mục đi cùng khi đăng.")),
      el("div", { class: "actions" }, el("button", { type: "button", class: doi && chon.length ? "primary" : "", disabled: !doi || !chon.length, onclick: gui1 }, dang ? "Đổi danh mục trên opalina.vn" : "Lưu danh mục"), doi && el("button", { type: "button", onclick: () => { chon = dau; veDm(); } }, "Bỏ thay đổi"),
        el("button", { type: "button", class: "link", disabled: dangLay, title: D0.luc ? "Lấy lần cuối lúc " + luc(D0.luc) : "", onclick: layMoi }, dangLay ? "Đang lấy…" : "Lấy danh mục mới từ website")),
      b.tt === "web_draft" && el("p", { class: "note" }, "Lưu xong, bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.")].flat(2).filter(Boolean));
  }
  veDm(); return el("section", { class: "box", id: "hop-dm" }, el("h3", {}, "Danh mục trên opalina.vn"), el("fieldset", { class: "thao-tac", disabled: khoa }, khung, nutChung(b)));
}

// ===== Phân loại, SKU, giá =====
// Sửa tay từng phân loại cho bài chưa lên web. Sản phẩm đang bán thì chỉ xem, sửa trong WordPress vì đơn hàng đang gắn với từng phân loại.
const plTuBai = b => { const P = b.sanPham, g = n => n ? tien(n) : ""; return { sku: b.sku, ton: String(P.tonKho), b: g(P.ban), g: g(P.goc), v: P.phanLoai.map(v => ({ t: v.ten, s: v.sku, b: g(v.ban), g: g(v.goc) })) }; };
// Bảng đang sửa → chữ gửi bot, hoặc câu báo chỗ sai. Bot kiểm lại lần nữa (phan-loai.js).
function dongPl(T) {
  const sku = T.sku.trim().toUpperCase(), ton = T.ton.trim(), v = [], skuDung = /^OPL-[A-Z0-9]+(-[A-Z0-9]+){1,4}$/, conDung = /^OPL-[A-Z0-9]+(-[A-Z0-9]+){1,6}$/;
  const gia = (x, ten) => { const ban = docGia(x.b), goc = x.g.trim() ? docGia(x.g) : 0; return !ban ? "Chưa hiểu giá bán của " + ten + ". Gõ như 3tr, 890k hoặc 3.000.000." : x.g.trim() && !goc ? "Chưa hiểu giá gốc của " + ten + "." : goc && goc <= ban ? "Giá gốc của " + ten + " phải cao hơn giá bán, hoặc để trống." : { b: ban, g: goc }; };
  if (!skuDung.test(sku)) return { loi: "SKU sản phẩm có dạng OPL-RG-GAR-7." }; if (!/^\d{1,4}$/.test(ton)) return { loi: "Tồn kho là một con số." };
  for (const x of T.v) { const t = x.t.trim(), s = x.s.trim().toUpperCase(); if (!t) return { loi: "Có phân loại chưa đặt tên." }; if (!conDung.test(s)) return { loi: "SKU của " + t + " chưa đúng dạng, ví dụ " + sku + "-M." }; if (s === sku) return { loi: "SKU của " + t + " phải khác SKU sản phẩm." }; if (v.some(y => y.t.toLowerCase() === t.toLowerCase())) return { loi: "Tên phân loại “" + t + "” bị trùng." }; if (v.some(y => y.s === s)) return { loi: "SKU “" + s + "” bị trùng." }; const g = gia(x, t); if (typeof g === "string") return { loi: g }; v.push({ t, s, ...g }); }
  if (v.length) return { chu: JSON.stringify({ sku, ton: Number(ton), v }) };
  const g = gia(T, "sản phẩm"); return typeof g === "string" ? { loi: g } : { chu: JSON.stringify({ sku, ton: Number(ton), v, ...g }) };
}
function hopPhanLoai(b, khoa) {
  const P = b.sanPham; if (!P) return null;
  const ten = P.phanLoai.length ? "Phân loại, SKU, giá · " + P.phanLoai.length + " phân loại" : "SKU, giá, phân loại";
  if (!(bat && batWeb && webMo(b))) { const h = hopTin(ten, P.phanLoai.length > 0 ? el("table", {}, el("thead", {}, el("tr", {}, ["Tên", "SKU", "Giá bán", "Giá gốc"].map(t => el("th", {}, t)))), el("tbody", {}, P.phanLoai.map(v => el("tr", {}, [v.ten, v.sku, v.gia, v.giaGoc].map(t => el("td", {}, t)))))) : el("p", {}, [b.sku, b.gia].filter(Boolean).join(" · ")),
    b.tt === "web_posted" && el("p", { class: "note" }, "Sản phẩm đang bán thì sửa phân loại, SKU, giá trong WordPress. ", linkNhap(b) && ngoai(linkNhap(b), "Mở trong WordPress"))); h.id = "hop-pl"; return h; }
  const goc = plTuBai(b), khung = el("div", {}), sao = x => JSON.parse(JSON.stringify(x)); let T = coNho(b, "pl") || sao(goc);
  const bao1 = el("p", { class: "tep-nhac", role: "status" }), nutLuu = el("button", { type: "button", onclick: () => { const d = dongPl(T); if (d.loi) bao(d.loi, true); else lam(b, "wk", "", d.chu); } }, "Lưu phân loại, SKU"), nutBo = el("button", { type: "button", onclick: () => { T = sao(goc); vePl(); } }, "Bỏ thay đổi");
  const soat = () => { const doi = JSON.stringify(T) !== JSON.stringify(goc), d = dongPl(T); nhoPhan(b, "pl", doi ? { v: T, ten: "phân loại, SKU", lenh: d.chu ? { act: "wk", arg: "", chu: d.chu } : null } : null); bao1.textContent = doi && d.loi || ""; bao1.hidden = !bao1.textContent; nutLuu.disabled = !doi; nutLuu.className = doi && !d.loi ? "primary" : ""; nutBo.hidden = !doi; };
  const o = (x, k, nhan, them = {}) => el("label", {}, el("span", {}, nhan), el("input", { type: "text", autocomplete: "off", value: x[k], oninput: ev => { x[k] = ev.target.value; soat(); }, ...them }));
  const themDong = () => { const c = T.v[T.v.length - 1], m = /^Size (\d+)$/.exec(c?.t || ""), goc1 = T.sku.trim().toUpperCase(); let n = T.v.length + 1; while (T.v.some(x => x.s === goc1 + "-" + n)) n++; T.v.push({ t: m ? "Size " + (Number(m[1]) + 1) : "", s: m ? goc1 + "-S" + (Number(m[1]) + 1) : goc1 + "-" + n, b: c?.b || T.b, g: c ? c.g : T.g }); vePl(); const ds = khung.querySelectorAll(".pl-dong"); ds[ds.length - 1]?.querySelector("input").focus(); };
  function vePl() {
    const doiSku = ev => { const cu = T.sku, moi = ev.target.value; T.sku = moi; for (const [i, x] of T.v.entries()) if (cu && x.s.startsWith(cu + "-")) { x.s = moi.trim().toUpperCase() + x.s.slice(cu.length); const n = khung.querySelectorAll(".pl-dong")[i]?.querySelectorAll("input")[1]; if (n) n.value = x.s; } T.sku = moi.trim().toUpperCase(); soat(); };
    khung.replaceChildren(...[
      el("div", { class: "luoi-nhap" }, o(T, "sku", "SKU sản phẩm", { oninput: doiSku }), o(T, "ton", "Tồn kho", { inputmode: "numeric" }), !T.v.length && [o(T, "b", "Giá bán"), o(T, "g", "Giá gốc", { placeholder: "trống = không giảm" })]),
      T.v.length > 0 && el("div", { class: "pl-bang" }, T.v.map((x, i) => el("div", { class: "pl-dong", role: "group", "aria-label": "Phân loại " + (i + 1) }, o(x, "t", "Tên"), o(x, "s", "SKU"), o(x, "b", "Giá bán"), o(x, "g", "Giá gốc", { placeholder: "không giảm" }), el("button", { type: "button", class: "small", title: "Bỏ phân loại " + x.t, "aria-label": "Bỏ phân loại " + (x.t || i + 1), onclick: () => { T.v.splice(i, 1); vePl(); } }, "Bỏ")))),
      el("div", { class: "actions" }, el("button", { type: "button", class: "small", disabled: T.v.length >= 30, onclick: themDong }, "+ Thêm phân loại"), T.v.length > 1 && el("button", { type: "button", class: "small", onclick: () => { for (const x of T.v) { x.b = T.v[0].b; x.g = T.v[0].g; } vePl(); } }, "Lấy giá dòng đầu cho mọi dòng")),
      el("p", { class: "note" }, "Giá gõ như 1tr6, 890k. Giá gốc để trống là không giảm. Bảng này đi thẳng lên website, AI không sửa." + (P.plTay ? " Đang dùng bảng đã sửa tay: soạn lại phần lời vẫn giữ, đổi giá, size hay loại hàng ở ô Bổ sung thông tin thì bot tính lại." : "")), bao1, el("div", { class: "actions" }, nutLuu, nutBo),
      b.tt === "web_draft" && el("p", { class: "note" }, "Lưu xong, bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.")].flat(2).filter(Boolean)); soat();
  }
  vePl(); return el("section", { class: "box", id: "hop-pl" }, el("h3", {}, ten), el("fieldset", { class: "thao-tac", disabled: khoa }, khung, nutChung(b)));
}

// ===== Nên xem lại =====
// Mỗi câu nhắc: nghĩa là gì, sửa ở đâu, nút tới đúng chỗ. Đích: tên ô trong Bổ sung thông tin, hoặc id của khung bên dưới. Không câu nào chặn đăng.
const NHAC = [
  [/^AI nhìn ảnh thấy: /, "AI so ảnh với thông tin đã ghi và thấy chưa khớp. Bài vẫn viết theo thông tin đã ghi. Thấy AI đúng thì đổi ô Kiểu dáng rồi Soạn lại, thấy AI sai thì bỏ qua.", "kieu"],
  [/^AI chưa làm được theo yêu cầu: .*tiêu đề/i, "Tiêu đề sửa thẳng ở ô Tiêu đề. Bot giữ đúng từng chữ và viết lại lời bài theo tiêu đề đó.", "hop-td"],
  [/^tiêu đề “.*” không còn khớp/, "Loại trang sức hoặc đá vừa đổi nên tiêu đề cũ sẽ sai. Muốn tiêu đề khác thì sửa ở ô Tiêu đề.", "hop-td"],
  [/^Bỏ \d+ câu AI viết gọi sai dáng/, "Những câu đó tả khác tiêu đề nên bot không dùng. Bài vẫn đúng nội dung, chỉ là lời chung hơn.", "them"],
  [/^AI chưa làm được theo yêu cầu: /, "Phần này AI không tự sửa được. Tìm đúng mục bên dưới để sửa, hoặc lưu nháp rồi sửa trong WordPress.", ""],
  [/^Tên kiểu “.*” do AI/, "Tên dáng do AI đặt vì ghi chú chưa có. Chưa ưng thì sửa ở ô Tiêu đề, lời bài viết lại theo.", "hop-td"],
  [/^ảnh chỉ \d+ px/, "Khách phóng to sẽ thấy mờ. Gửi ảnh gốc cho bot dạng Tệp, hoặc tải lên ở màn Soạn bài mới, rồi chọn ảnh đó ở mục Ảnh, clip.", "hop-tep"],
  [/^ảnh đang chọn “/, "Khách sẽ thấy giá in trên ảnh khác giá bán. Bỏ ảnh này, chọn ảnh khác rồi Lưu ảnh, clip.", "hop-tep"],
  [/^không dùng nữa \d+ ảnh/, "Ảnh trang trí in giá hoặc ưu đãi cũ nên bot đã bỏ ra khỏi bài. Vẫn muốn dùng thì thêm lại ở mục Ảnh, clip.", "hop-tep"],
  [/^chỉ có 1 ảnh/, "Thêm ảnh ở mục Ảnh, clip để khách xem được nhiều góc.", "hop-tep"],
  [/vượt trần 50%/, "Khuyến mãi thông thường chỉ được giảm tối đa 50%. Sửa giá bán hoặc giá gốc ở mục Phân loại, SKU, giá.", "hop-pl"],
  [/^ghi chú là combo /, "Bài web chỉ đăng một món. Xem lại giá từng phân loại; món còn lại cần bài website riêng.", "hop-pl"],
  [/^bảng phân loại, SKU anh sửa tay/, "Xem lại bảng, sửa lại nếu cần.", "hop-pl"],
  [/^bài còn nhắc tới dây hoặc combo/, "Phần chữ còn nói tới món không bán. Chỉ bán mặt dây thì ghi “chỉ bán mặt” vào ô Ghi thêm rồi Soạn lại.", "them"],
  [/^gần giống mẫu đang bán: /, "Nếu là cùng một món thì bấm Bỏ bài website để khỏi đăng trùng. Nếu khác, đặt Kiểu dáng riêng để khách phân biệt.", "kieu"],
  [/Moissanite Trắng/, "Viên đá màu khác thì chọn lại ở ô Đá, ngọc rồi Soạn lại.", "da"],
  [/^tên sản phẩm dài /, "Khách xem trên điện thoại chỉ thấy phần đầu. Rút gọn ở ô Tiêu đề nếu muốn.", "hop-td"],
  [/^mô tả SEO hơi ngắn/, "Không ảnh hưởng việc bán. Muốn chỉnh thì lưu nháp rồi sửa trong WordPress.", ""],
  [/^Model .+ chưa viết được/, "Bài vẫn soạn xong. Lặp lại nhiều lần thì chọn model khác ở Cài đặt, mục Người viết bài website.", ""],
  [/^Bỏ (?:câu|tên kiểu) (?:Hermes|AI)/, "Bot đã tự bỏ và dùng câu chuẩn thay vào, không cần làm gì.", ""],
  [/^Hermes chưa trả lời được/, "Bài đang dùng câu chuẩn có sẵn. Bấm Soạn lại để AI viết thử lần nữa.", "them"],
  [/^khung bài trên web đã đổi/, "Việc của người giữ mã nguồn, không ảnh hưởng bài này.", ""] ];
const timNhac = t => NHAC.find(([re]) => re.test(t)) || [null, "", ""], TEN_DICH = { "hop-td": "Tới ô Tiêu đề", "hop-tep": "Tới Ảnh, clip", "hop-pl": "Tới Phân loại, SKU", kieu: "Tới ô Kiểu dáng", da: "Tới ô Đá, ngọc", them: "Tới ô Ghi thêm" };
function toiCho(dich) {
  const h = $(/^hop-/.test(dich) ? dich : "hop-tt"); if (!h) return; if (h.tagName === "DETAILS") h.open = true;
  const o = /^hop-/.test(dich) ? null : h.querySelector('[name="' + dich + '"]'); (o || h).scrollIntoView({ block: o ? "center" : "start", behavior: "smooth" }); o?.focus({ preventScroll: true });
}
function hopNhac(b, T) {
  const P = b.sanPham, sua = T.co && !T.khoa && webMo(b);
  return el("section", { class: "box alert", id: "hop-nhac" }, el("h3", {}, "Nên xem lại"), el("p", { class: "note" }, "Vài điểm bot thấy chưa chắc, không chặn đăng. Đúng ý rồi thì cứ đăng."),
    el("ul", { class: "ds-nhac" }, P.nhac.map(t => { const [, y, dich] = timNhac(t), dung = P.goiY && /^AI nhìn ảnh thấy: /.test(t), coDich = dich && (/^hop-/.test(dich) || sua);
      return el("li", {}, el("b", {}, t.charAt(0).toUpperCase() + t.slice(1)), y && el("p", { class: "note" }, y), sua && (dung || coDich) && el("div", { class: "actions" }, dung && el("button", { type: "button", class: "small thao-tac", onclick: () => lam(b, "w", "", "kiểu " + P.goiY) }, "Đổi thành “" + P.goiY + "” và soạn lại"), coDich && el("button", { type: "button", class: "small", onclick: () => toiCho(dich) }, TEN_DICH[dich]))); })));
}
