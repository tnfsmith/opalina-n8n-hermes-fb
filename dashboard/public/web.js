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
    el("details", { class: "phu" }, el("summary", {}, "Size, chiều dài, tồn kho, SKU"), el("div", { class: "luoi-nhap" }, o("Size nhẫn", go("size", "8-17")), o("Chiều dài (cm)", go("dai", "40-45")), o("Tồn kho", go("ton", "để trống là 10", "numeric")), o("SKU", go("sku", "để trống thì tự đặt")))),
    o("Ghi thêm", el("textarea", { name: "them", rows: "2", maxlength: "700", placeholder: "Ví dụ: có đá CZ viền quanh, chỉ bán mặt" })),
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
  if (hop && thieu) hop.open = true;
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

// ===== Ảnh, clip lên website =====
// Facebook tách ảnh và clip thành nhiều bài; bot gom lại theo mẫu (bangChon của cổng đọc). Ở đây chỉ chọn, xếp thứ tự rồi gửi danh sách mã cho bot (lệnh wm lưu, wu đưa lên sản phẩm đang bán).
const demTepWeb = ds => [["goc", "ảnh gốc"], ["trang", "ảnh trang trí"], ["clip", "clip"]].map(([v, t]) => [ds.filter(x => x.vai === v).length, t]).filter(([n]) => n).map(([n, t]) => n + " " + t).join(", ");
const tepDau = b => { const ds = b.bangChon || [], cu = ds.filter(x => x.on).sort((a, c) => a.thu - c.thu); return xepTep([...cu, ...ds.filter(x => x.moi)]); };
const clipMo = ds => ds[0]?.kind === "video" && ds.some(x => x.kind === "photo") ? ds[0] : null;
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
  let chon = dau, keo = null, dong = false, moDoan = false; const CAU = "Ảnh, clip vừa chọn chưa lưu. Bấm " + (dang ? "Cập nhật lên opalina.vn hoặc " : "") + "Lưu ảnh, clip trước.";
  const dat = l => { if (typeof l === "string") return bao(l, true); chon = l; dong = true; dangSua = ma(chon) !== ma(dau) ? () => CAU : null; veTep(); };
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
      sua && el("div", { class: "actions" }, dang && el("button", { type: "button", class: "primary", disabled: !anh || !(khac || b.chuaLen), onclick: capNhat }, "Cập nhật lên opalina.vn"), el("button", { type: "button", class: dang ? "" : "primary", disabled: !anh || !khac, onclick: () => lam(b, "wm", "", ma(chon)) }, "Lưu ảnh, clip"), ma(chon) !== ma(dau) && el("button", { type: "button", onclick: () => { dong = false; chon = dau; dangSua = null; veTep(); } }, "Bỏ thay đổi")),
      sua && b.tt === "web_draft" && el("p", { class: "note" }, "Lưu xong, bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.")].flat(3).filter(Boolean));
  }
  veTep(); return el("section", { class: "box", id: "hop-tep" }, el("h3", {}, "Ảnh, clip lên website"), el("fieldset", { class: "thao-tac", disabled: khoa }, khung));
}

// ===== Danh mục trên opalina.vn =====
// Danh sách lấy từ website (nguồn "Sản phẩm opalina.vn" ở Cài đặt). Bài chưa đăng thì lưu vào bài; sản phẩm đang bán thì bot đổi ngay trên web, chỉ đụng danh mục.
function hopDanhMuc(b, khoa) {
  const D0 = b.dm; if (!D0) return null;
  const dang = b.tt === "web_posted", sua = bat && batWeb && !["web_cancelled", "web_posting"].includes(b.tt), ten = i => D0.co.find(d => d.id === i)?.ten || "", dau = D0.chon.filter(ten), khung = el("div", {}), ma = l => [...l].sort((x, y) => x - y).join();
  if (!sua) return hopTin("Danh mục trên opalina.vn", el("p", {}, b.danhMuc || "Chưa có danh mục"));
  let chon = D0.cho ? D0.cho.filter(ten) : dau, dangLay = false;
  const gui1 = async () => {
    const chu = chon.map(ten).join(", ");
    if (dang && !await hoiLai("Đổi danh mục trên opalina.vn?", "Đổi danh mục", [el("p", { class: "note" }, "Khách thấy ngay sau khi bot làm xong. Chỉ đổi danh mục; ảnh, giá, lời bài và tồn kho giữ nguyên."), bang([["Sản phẩm", b.ten], ["Đang ở", dau.map(ten).join(", ") || "chưa có danh mục"], ["Sẽ ở", chu]])])) return;
    lam(b, "wc", chon.join());
  };
  const layMoi = async () => { if (dangLay) return; dangLay = true; veDm(); try { const v = await gui("dong-bo", { nguon: "web" }); if (v.cai) datNguon(v.cai); if (v.loiNguon) bao("Chưa lấy được danh mục: " + v.loiNguon + ".", true); else { bao("Đã lấy danh mục mới nhất từ opalina.vn."); if (dangMo === b.id && !dangSua && !suaDm) return moBai(b.id, true); } } catch (e) { bao(loiChu(e), true); } dangLay = false; veDm(); };
  function veDm() {
    const doi = ma(chon) !== ma(dau); suaDm = doi && !(D0.cho && ma(chon) === ma(D0.cho)) ? "Danh mục vừa chọn chưa lưu. Bấm " + (dang ? "Đổi danh mục trên opalina.vn" : "Lưu danh mục") + " hoặc Bỏ thay đổi trước." : "";
    khung.replaceChildren(...[el("div", { class: "chon-dm", role: "group", "aria-label": "Danh mục" }, D0.co.map(d => { const on = chon.includes(d.id); return el("button", { type: "button", class: "tab" + (on ? " on" : ""), "aria-pressed": String(on), onclick: () => { if (!on && chon.length >= D0.toiDa) return bao("Tối đa " + D0.toiDa + " danh mục cho một sản phẩm.", true); chon = on ? chon.filter(i => i !== d.id) : [...chon, d.id]; veDm(); } }, (on ? "✓ " : "") + d.ten); })),
      el("p", { class: "note" }, !chon.length ? "Sản phẩm cần ít nhất một danh mục." : D0.cho && doi ? "Lựa chọn từ Telegram chưa lên opalina.vn." : "Bấm để chọn hoặc bỏ. Một sản phẩm nằm được ở nhiều danh mục." + (dang ? "" : " Danh mục đi cùng khi đăng.")),
      el("div", { class: "actions" }, el("button", { type: "button", class: doi && chon.length ? "primary" : "", disabled: !doi || !chon.length, onclick: gui1 }, dang ? "Đổi danh mục trên opalina.vn" : "Lưu danh mục"), doi && el("button", { type: "button", onclick: () => { chon = dau; veDm(); } }, "Bỏ thay đổi"),
        el("button", { type: "button", class: "link", disabled: dangLay, title: D0.luc ? "Lấy lần cuối lúc " + luc(D0.luc) : "", onclick: layMoi }, dangLay ? "Đang lấy…" : "Lấy danh mục mới từ website")),
      b.tt === "web_draft" && el("p", { class: "note" }, "Lưu xong, bấm Cập nhật nháp WordPress để bản trong WordPress đổi theo.")].flat(2).filter(Boolean));
  }
  veDm(); return el("section", { class: "box", id: "hop-dm" }, el("h3", {}, "Danh mục trên opalina.vn"), el("fieldset", { class: "thao-tac", disabled: khoa }, khung));
}
