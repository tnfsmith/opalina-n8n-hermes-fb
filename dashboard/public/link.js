// Màn Gắn link: clip và bài trên Page chưa trỏ đúng sản phẩm opalina.vn. Giống lệnh /link của bot, cùng danh sách và cùng gợi ý. Chọn bài, chọn sản phẩm, xem dòng sẽ đổi rồi mới sửa.
"use strict";
const LK = { mo: false, biet: false, dang: false, loi: "", luc: 0, hoi: 0, bai: [], sp: [] };
const LK_TT = { chua: ["Chưa có link", "unpaid"], lech: ["Nghi nhầm mẫu", "review"], co: ["Đã có link", "done"] }, LK_GAN = 90 * 864e5; // app.js nạp sau tệp này nên chưa dùng được NGAY ở đây
// cu: bản đọc chưa cũ hơn chừng này thì thôi. Mỗi lượt đọc là một lần hỏi Facebook, nên không tự hỏi lại mỗi phút như các danh sách khác.
async function hoiLink(cu = 0) {
  if (LK.dang || cu && Date.now() - LK.hoi < cu) return; LK.dang = true; if (man === "link") ve();
  try { const v = await api("link"); Object.assign(LK, { bai: [], sp: [], loi: "" }, v, { biet: true, hoi: Date.now() }); } catch (e) { LK.loi = loiChu(e); }
  LK.dang = false; if (!$("app").hidden) { ve(); if (baiMo && dangMo === baiMo.id && baiMo.tt === "posted" && !$("hop-link-sp")) veHopLink(); }
}
const linkMoi = b => LK.bai.find(x => x.id === b.id) || b; // thẻ đang hiện có thể dựng từ lượt đọc trước
const spLink = id => LK.sp.find(p => p.id === id), tenSpLink = b => spLink(b.sp)?.ten || (b.link ? b.link.replace(/^https?:\/\/[^/]+/, "") : "");
// Số trên menu: bài trỏ nhầm mẫu, hoặc chưa có link mà bot nhận ra mẫu. Chỉ tính 3 tháng gần đây.
const linkCanXem = () => LK.bai.filter(b => b.luc > Date.now() - LK_GAN && (b.tt === "lech" || b.tt === "chua" && b.goiY.length));
const hinhNgoai = (u, thay) => { const o = el("span", { class: "pic" }); if (!/^https:\/\/(?:(?:[a-z0-9-]+\.)+fbcdn\.net|opalina\.vn)\//.test(u || "")) { o.textContent = thay; return o; } o.append(el("img", { src: u, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer", onerror: () => { o.textContent = thay; } })); return o; };
const hinhLink = b => b.key && b.kieu === "photo" ? hinh(b.key) : b.anh ? hinhNgoai(b.anh, b.clip ? "Clip" : "Ảnh") : b.key ? hinhClip(b.key) : hinh("", b.clip ? "Clip" : "Bài ảnh");
const chipLink = b => el("span", { class: "chip s-" + LK_TT[b.tt][1] }, LK_TT[b.tt][0]), xemPage = b => "https://www.facebook.com/" + b.id;
const goiYLink = b => b.goiY.length > 0 && el("small", { class: "ly-tot" }, "⭐ Có thể là " + (spLink(b.goiY[0])?.ten || "một mẫu trên web"));

const theLinkLuoi = b => el("button", { type: "button", class: "p chon", onclick: () => chonSp(b) }, hinhLink(b), nhanLoai(b.clip ? "clip" : "ảnh"), el("span", { class: "p-body" }, el("b", {}, b.ten), chipLink(b), b.link && el("small", { class: "muted" }, tenSpLink(b)), goiYLink(b), el("small", { class: "muted" }, "Đăng " + luc(b.luc))));
const theLinkHang = b => el("button", { type: "button", class: "row", onclick: () => chonSp(b) }, hinhLink(b), el("span", { class: "row-chu" }, el("b", {}, b.ten, " ", nhanLoai(b.clip ? "clip" : "ảnh", true)), el("small", { class: "hai-dong" }, b.chu), el("small", {}, b.link ? "Đang trỏ tới: " + tenSpLink(b) : "Đang ghi link trang chủ hoặc chưa ghi link"), goiYLink(b), el("small", {}, "Đăng " + luc(b.luc))), chipLink(b));

function veLink() {
  if (!LK.biet) return [trong(LK.loi || "Đang đọc clip và bài trên Page…")];
  if (!LK.mo) return [trong("Workflow “Opalina: Đồng bộ link website → bài Facebook” trên n8n đang tắt nên chưa mở được danh sách.")];
  const xa = loc["link.xa"] || "", tim = loc["link.tim"] || "", co = LK.bai.filter(b => (xa || b.luc > Date.now() - LK_GAN) && (!tim || gap(tim).split(/\s+/).every(w => gap([b.ten, b.chu, tenSpLink(b), b.bai].join(" ")).includes(w))));
  const NHOM = [["", "Cần gắn", b => b.tt !== "co"], ["lech", "Nghi nhầm mẫu", b => b.tt === "lech"], ["goi", "Có gợi ý", b => b.tt === "chua" && b.goiY.length > 0], ["co", "Đã có link", b => b.tt === "co"], ["het", "Tất cả", () => true]], on = loc["link.nhom"] || "", ds = co.filter(NHOM.find(n => n[0] === on)[2]), luoiKieu = kieuXem("link") === "luoi";
  return [LK.loi && el("div", { class: "box alert" }, el("p", {}, LK.loi)), tabs(NHOM.map(([k, t, f]) => [k, t, co.filter(f).length]), on, k => { loc["link.nhom"] = k; loc["link.t"] = 0; ve(); }),
    el("div", { class: "toolbar" }, oTim("link.tim", "Tìm lời bài, tên sản phẩm…"), el("select", { "aria-label": "Khoảng thời gian", onchange: ev => { loc["link.xa"] = ev.target.value; loc["link.t"] = 0; ve(); } }, el("option", { value: "", selected: !xa }, "3 tháng gần đây"), el("option", { value: "het", selected: xa === "het" }, "100 clip gần nhất")), nutKieu("link")),
    luoi(ds, "link", luoiKieu ? theLinkLuoi : theLinkHang, luoiKieu ? "gridp" : "rows lon", on === "" ? "Mọi bài trong khoảng này đều đã trỏ đúng sản phẩm." : "Không có bài nào ở mục này."),
    el("p", { class: "note" }, (LK.dang ? "Đang đọc lại từ Facebook… " : "Đọc từ Facebook lúc " + gio(LK.luc) + ". ") + "Đăng mẫu lên opalina.vn xong, bài soạn cùng bộ ảnh tự đổi link. Màn này dành cho clip gửi riêng, clip đăng tay và bài trỏ nhầm mẫu.")];
}

// Địa chỉ opalina.vn đầu tiên trong một dòng chữ: [chữ đứng trước, địa chỉ như đang ghi, chữ đứng sau, địa chỉ để mở]. Dấu câu dính cuối không thuộc địa chỉ.
const tachLink = s => { const m = /^(.*?)(?<![\w.@-])((?:https?:\/\/)?(?:www\.)?opalina\.vn(?:\/[^\s]*?)?)([.,;:!?)\]]*(?:\s.*)?)$/is.exec(s || ""); return m && [m[1], m[2], m[3], "https://" + m[2].replace(/^https?:\/\//i, "")]; };
const moWeb = (href, chu) => el("a", { class: "mo-web", href, target: "_blank", rel: "noopener noreferrer", title: "Mở trang này trên opalina.vn ở thẻ mới" }, chu, el("span", { "aria-hidden": "true" }, " ↗"));
const dongCoLink = s => { const m = tachLink(s); return m ? [m[0], moWeb(m[3], m[1]), m[2]] : [s]; };
// Dòng sẽ hiện trên Page sau khi đổi, dựng giống ganLink của workflow; bài chưa có dòng nào thì thêm một dòng.
const dongMoi = (b, p) => b.dong ? b.dong.replace(/(?:https?:\/\/)?(?:www\.)?opalina\.vn(?:\/[^\s]*)?/i, () => p.link) : "🛍 Xem mẫu này trên web: " + p.link;
let linkDang = false;
function chonSp(cuBai, xong) {
  const b = linkMoi(cuBai), h = $("hop"), cu = document.activeElement; let chon = null, tim = "";
  const dong = () => { if (linkDang) return bao("Đang sửa trên Facebook, đợi vài giây."); h.dong = null; h.hidden = true; h.replaceChildren(); if (cu?.isConnected) cu.focus(); };
  const xep = [...LK.sp].sort((x, y) => (y.id === b.sp) - (x.id === b.sp) || b.goiY.includes(y.id) - b.goiY.includes(x.id) || b.goiY.indexOf(x.id) - b.goiY.indexOf(y.id) || y.id - x.id);
  const o = el("div", { class: "luoi-sp" }), duoi = el("div", { class: "chan-sp" }), kq = el("div", { role: "status" });
  const veSp = () => { const ds = xep.filter(p => !tim || gap(tim).split(/\s+/).every(w => gap(p.day).includes(w)));
    o.replaceChildren(...(ds.length ? ds.map(p => el("button", { type: "button", class: "p chon" + (chon === p ? " on" : ""), "aria-pressed": String(chon === p), disabled: linkDang, onclick: () => { chon = p; kq.replaceChildren(); veSp(); veDuoi(); } }, hinhNgoai(p.anh, "Không có ảnh"), (p.id === b.sp || b.goiY.includes(p.id)) && el("span", { class: "loai" + (p.id === b.sp ? " clip" : " sao") }, p.id === b.sp ? "Đang gắn" : "⭐ Gợi ý"), el("span", { class: "p-body" }, el("b", {}, p.ten), p.gia > 0 && el("small", { class: "muted" }, tien(p.gia))))) : [trong("Không có sản phẩm nào khớp.")])); };
  const veDuoi = () => duoi.replaceChildren(el("dl", {}, el("dt", {}, "Đang ghi"), el("dd", {}, b.dong ? dongCoLink(b.dong) : "Chưa có dòng link"), el("dt", {}, "Sẽ ghi"), el("dd", {}, chon ? el("b", {}, chon.id === b.sp ? "Bài đang gắn mẫu này rồi, chọn mẫu khác để đổi" : dongCoLink(dongMoi(b, chon))) : "Bấm chọn một sản phẩm")),
    el("div", { class: "actions end" }, linkDang && el("span", { class: "dang-chay" }, el("span", { class: "spin", "aria-hidden": "true" }), "Đang sửa trên Facebook, khoảng 10 giây…"), el("button", { type: "button", disabled: linkDang, onclick: dong }, "Đóng"), el("button", { type: "button", class: "primary", disabled: linkDang || !chon || chon.id === b.sp, onclick: luuLink }, "Đổi link trên Page")));
  async function luuLink() {
    const p = chon; linkDang = true; kq.replaceChildren(); veSp(); veDuoi(); let v, loi = "";
    try { v = await gui("link", { ma: crypto.randomUUID(), bai: b.id, sp: p.id }); } catch (e) { loi = loiChu(e); }
    linkDang = false;
    if (v && ["xong", "du", "cho"].includes(v.viec)) {
      Object.assign(linkMoi(b), { dong: dongMoi(b, p), link: p.link, sp: p.id, tt: "co", goiY: [] }); if (LK.bai.filter(x => x.luc > b.luc).length > 20) { SPW.canHet = true; SPW.thu.het = 0; } dong(); ve(); xong?.();
      bao(v.viec === "du" ? "Bài đã trỏ đúng sản phẩm này từ trước." : v.viec === "cho" ? "Facebook đã nhận nhưng chưa hiện chữ mới. Mở bài xem lại sau vài phút." : "Đã gắn link " + p.ten + "."); return;
    }
    const sai = loi || (v.viec === "mat" ? "Bài này không còn trên Page, có thể đã xóa hoặc ẩn." : "Chưa đổi được link. " + (v.loi || "Không rõ lý do."));
    kq.replaceChildren(el("div", { class: "box bad" }, el("p", {}, sai), v && v.viec !== "mat" && el("p", {}, "Chép link rồi sửa tay trên Facebook."), v && v.viec !== "mat" && el("div", { class: "actions" }, el("button", { type: "button", class: "small", onclick: async () => { try { await navigator.clipboard.writeText(p.link); bao("Đã chép link sản phẩm."); } catch { bao(p.link); } } }, "Chép link sản phẩm"), ngoai(xemPage(b), "Mở bài trên Facebook")))); veSp(); veDuoi();
  }
  veSp(); veDuoi();
  h.replaceChildren(el("div", { class: "modal-card chon-sp", role: "dialog", "aria-modal": "true", "aria-label": "Chọn sản phẩm cho bài" },
    el("div", { class: "dau-sp" }, el("div", { class: "hinh-sp" }, hinhLink(b)), el("div", {}, el("h2", {}, "Bài này là mẫu nào?"), el("p", {}, nhanLoai(b.clip ? "clip" : "ảnh", true), " Đăng " + luc(b.luc) + " ", chipLink(b)), el("p", { class: "cap loi-sp" }, b.chu || "Bài không có chữ."), ngoai(xemPage(b), "Xem bài trên Facebook"))),
    el("input", { type: "search", id: "tim-sp", placeholder: "Tìm sản phẩm trên opalina.vn…", "aria-label": "Tìm sản phẩm", oninput: ev => { tim = ev.target.value; veSp(); } }), o, kq, duoi));
  h.dong = dong; h.hidden = false; $("tim-sp").focus({ preventScroll: true });
}

// Trong ngăn xem bài Facebook đã đăng: bài đang trỏ tới sản phẩm nào, và nút đổi.
function hopLinkSp(b) {
  if (b.web || b.tt !== "posted" || !LK.mo) return null;
  const x = LK.bai.find(y => y.bai === b.id); if (!x) return null;
  return el("section", { class: "box", id: "hop-link-sp" }, el("h3", {}, "Link sản phẩm trong bài"), el("p", {}, chipLink(x), " ", x.link ? moWeb(tachLink(x.link)?.[3] || "https://opalina.vn", tenSpLink(x)) : "Bài đang ghi link trang chủ hoặc chưa ghi link."), goiYLink(x), el("div", { class: "actions" }, el("button", { type: "button", onclick: () => chonSp(x, () => { if (dangMo === b.id) moBai(b.id, true); }) }, x.link ? "Đổi link sản phẩm" : "Gắn link sản phẩm")));
}
function veHopLink() { const n = hopLinkSp(baiMo), cho = [...$("ngan").querySelectorAll("section.box>h3")].find(h => h.textContent === "Nội dung bài")?.parentNode; if (n && cho) cho.after(n); }
