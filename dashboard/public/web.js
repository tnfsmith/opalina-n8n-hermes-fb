// Bài sản phẩm cho opalina.vn: điền thông tin, soạn lại, lưu nháp WordPress, đăng. Mỗi nút là một lệnh cho bot như bên nut.js; trang không tự ghi gì lên website.
"use strict";
let batWeb = false; // cổng lệnh đã nhận lệnh bài website, và phần này không bị khóa tay trên Cloudflare
const webMo = b => ["web_review", "web_draft", "web_failed"].includes(b.tt) || b.tt === "web_posting" && ket(b); // web_posting quá 15 phút là lượt chạy đã hỏng, cho bấm tiếp
const linkNhap = b => /^\d+$/.test(b.wp || "") ? "https://opalina.vn/wp-admin/post.php?post=" + b.wp + "&action=edit" : "";
const loiNhap = P => P.loi.filter(t => !/danh mục/.test(t)); // nháp WordPress được thiếu danh mục, giống nút của bot

// Các ô điền → chữ gửi cho bot. Ô trống nghĩa là giữ như cũ; bot đọc dòng sau thắng dòng trước. Trả "" nếu không điền gì, null nếu gõ sai (đã báo).
const XI = [["", "Giữ như cũ"], ["bạc S925 xi bạch kim", "Bạc S925 xi bạch kim"], ["bạc S925 sắc hồng", "Bạc S925 sắc hồng"], ["bạc S925 xi vàng", "Bạc S925 xi vàng"], ["bạc S925", "Bạc S925, không ghi xi"]];
function dongWeb(v) {
  const so = s => String(s || "").trim().replace(/\s+/g, ""), sai = [];
  const li = so(v.li).replace(/(li|ly|mm)$/i, ""), size = so(v.size), dai = so(v.dai).replace(/cm$/i, ""), ton = so(v.ton), sku = so(v.sku).toUpperCase(), kieu = String(v.kieu || "").trim().replace(/^kiểu\s+/i, "");
  if (li && !/^\d{1,2}([.,]\d)?([-–]\d{1,2}([.,]\d)?)?$/.test(li)) sai.push(["li", "Số li ghi như 7 hoặc 7-8."]);
  if (size && !/^\d{1,2}(-\d{1,2}|(,\d{1,2})+)?$/.test(size)) sai.push(["size", "Size ghi như 8-17 hoặc 10,12,14."]);
  if (dai && !/^\d{2}([-–]\d{2})?$/.test(dai)) sai.push(["dai", "Chiều dài ghi như 45 hoặc 40-45."]);
  if (ton && !/^\d{1,4}$/.test(ton)) sai.push(["ton", "Tồn kho là một con số."]);
  if (sku && !/^OPL-[A-Z0-9]+(-[A-Z0-9]+){1,4}$/.test(sku)) sai.push(["sku", "SKU có dạng OPL-RNG-GAR-7."]);
  if (String(v.gia || "").trim() && !docGia(v.gia)) sai.push(["gia", "Chưa hiểu giá này. Gõ như 3tr, 890k hoặc 3.000.000."]);
  if (Number(v.pct) && !docGia(v.gia)) sai.push(["gia", "Ghi cả giá khách trả khi đổi phần trăm giảm."]);
  if (sai.length) return { sai: sai[0] };
  const chu = [[v.loai, v.da, v.nguon, li && li + " li", v.xi].filter(Boolean).join(", "), docGia(v.gia) ? (Number(v.pct) ? "sale " + Number(v.pct) + "% " : "giá ") + docGia(v.gia) / 1e3 + "k" : "",
    kieu && "kiểu " + kieu, size && "size " + size, dai && "dài " + dai + " cm", ton && "tồn kho " + ton, sku, String(v.them || "").trim()].filter(Boolean).join("\n");
  return { chu };
}
function hopThongTin(b, { nut = "Soạn lại", batBuoc = false, nhac = "" } = {}) {
  const W = DIP.web || { loai: [], da: [] }, chon = (name, ds) => el("select", { name }, ds.map(([k, t]) => el("option", { value: k }, t))), o = (t, n) => el("label", {}, t, n), go = (name, goiY, mode) => el("input", { name, autocomplete: "off", placeholder: goiY, inputmode: mode || "text" }), giuCu = [["", b.web ? "Giữ như cũ" : "Theo mô tả của bài"]];
  const f = el("form", { class: "ttw", oninput: () => { const n = docGia(f.gia.value), p = Number(f.pct.value) || 0; f.querySelector(".goi-y").textContent = n && p > 0 && p < 95 ? "Khách trả " + tien(n) + ", giá niêm yết " + tien(giaGoc(n, p)) + "." : ""; }, onsubmit: ev => {
    ev.preventDefault(); const r = dongWeb(Object.fromEntries(new FormData(f)));
    if (r.sai) { bao(r.sai[1], true); const n = f.elements[r.sai[0]]; const d = n.closest("details.phu"); if (d) d.open = true; n.focus(); return; }
    if (batBuoc && !r.chu) return bao("Điền ít nhất một mục.", true);
    if (r.chu.length > 1000) return bao("Phần ghi thêm dài quá, rút còn dưới 1000 ký tự.", true);
    lam(b, "w", "", r.chu);
  } }, nhac && el("p", { class: "note" }, nhac),
    el("div", { class: "luoi-nhap" }, o("Loại trang sức", chon("loai", [...giuCu, ...W.loai.map(t => [t.toLowerCase(), t])])), o("Đá, ngọc", chon("da", [...giuCu, ...W.da.map(t => [t, t]), ["không đá", "Không đá"]])), o("Nguồn gốc đá", chon("nguon", [...giuCu, ["thiên nhiên", "Thiên nhiên"], ["nhân tạo", "Nhân tạo"]])), o("Cỡ đá (li)", go("li", "7", "decimal")),
      o("Chất liệu", chon("xi", [giuCu[0], ...XI.slice(1)])), o("Giá khách trả", go("gia", "1tr2, 890k…")), o("Giảm (%)", el("input", { name: "pct", type: "number", min: "1", max: "90", step: "1", inputmode: "numeric" })), o("Kiểu dáng", go("kieu", "trái tim"))),
    el("p", { class: "note goi-y" }),
    el("details", { class: "phu" }, el("summary", {}, "Size, chiều dài, tồn kho, SKU"), el("div", { class: "luoi-nhap" }, o("Size nhẫn", go("size", "8-17")), o("Chiều dài (cm)", go("dai", "40-45")), o("Tồn kho", go("ton", "3", "numeric")), o("SKU", go("sku", "để trống thì tự đặt")))),
    o("Ghi thêm", el("textarea", { name: "them", rows: "2", maxlength: "700", placeholder: "Ví dụ: có đá CZ viền quanh, chỉ bán mặt" })),
    el("div", { class: "actions" }, el("button", { class: "primary" }, nut), el("span", { class: "muted" }, "Mất khoảng một phút.")));
  return f;
}

// Xem lần cuối trước khi ghi lên website: ảnh đầu, giá, phân loại, trọn bài.
const gonPhanLoai = ds => new Set(ds.map(v => v.gia)).size > 1 ? ds.map(v => v.ten + " " + v.gia).join(", ") : ds.map((v, i) => i ? v.ten.replace(/^Size /, "") : v.ten).join(", ");
const xemWeb = b => { const P = b.sanPham; return [P.nhac.length > 0 && el("div", { class: "box alert" }, P.nhac.map(t => el("p", {}, t))),
  el("div", { class: "duyet" }, b.anh ? hinh(b.anh) : null, el("dl", {}, [["Sản phẩm", b.ten], ["SKU", b.sku], ["Giá", b.gia], ["Phân loại", gonPhanLoai(P.phanLoai)], ["Ảnh", b.nAnh + " ảnh gốc"]].filter(x => x[1]).flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]))),
  el("iframe", { class: "thap", src: "/api/bai/" + b.id + "/web", title: "Trọn bài " + b.ten })]; };
async function dangWeb(b, act) {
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
  if (hop && thieu) hop.open = true;
  return { ...khungLenh(b, ls, cho), co: true, nut: co && el("fieldset", { class: "thao-tac nut-chinh", disabled: khoa }, co), hop };
}
// Trong bài Facebook: mẫu chưa có bài website thì soạn ngay tại đây, có rồi thì mở.
function hopWebCuaBai(b) {
  if (!batWeb || !b.nAnh || !["review", "scheduled", "saved", "posted"].includes(b.tt)) return null;
  const w = D.bai.find(x => x.web && x.goc === b.goc && x.chat === b.chat);
  if (w && w.tt !== "web_cancelled") return hopTin("Bài website", el("div", { class: "actions" }, chip(w), el("a", { href: "#/web/" + w.id }, "Mở bài website")));
  const co = /^https:\/\//.test(b.spLink);
  return mo("Bài website", hopThongTin(b, { nut: "Soạn bài website", batBuoc: co && !w, nhac: co && !w ? "Mẫu này đang khớp với một sản phẩm đã có trên opalina.vn. Nếu thật ra là mẫu khác, điền thông tin đúng rồi soạn." : "Bot lấy ảnh và mô tả của bài này. Biết sẵn thông tin nào thì điền, thiếu gì bot sẽ hỏi." }));
}
