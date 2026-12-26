// Thẻ web ↔ Page của mọi danh sách, tab "Bài opalina.vn" trong màn Bài website, và ô sửa lời bài đã đăng trên Page.
"use strict";

// ===== Thẻ: mẫu này đã có trên nền tảng kia chưa =====
// Cổng đọc tính sẵn (cheo.js, cùng bản với bot): bài Facebook có lenWeb, bài website có lenFb. Bản cổng cũ không có thì không hiện thẻ.
const LEN_WEB = { co: ["🌐 Đã lên website", "done"], nhap: ["🌐 Nháp WordPress", "shipping"], soan: ["🌐 Đang soạn bài web", "prepare"], chua: ["🌐 Chưa lên website", "unpaid"] };
const LEN_FB = { co: ["📄 Đã đăng Page", "done"], hen: ["📄 Đang hẹn giờ lên Page", "shipping"], soan: ["📄 Có nháp cho Page", "prepare"], chua: ["📄 Chưa đăng Page", "unpaid"] };
const lenCua = b => ["cancelled", "web_cancelled"].includes(b.tt) ? null : b.web ? b.lenFb : b.lenWeb; // bài đã hủy, đã bỏ thì không cần thẻ
const chuLen = b => { const x = lenCua(b), t = x && (b.web ? LEN_FB : LEN_WEB)[x.tt]; return t ? [t[0] + (x.tt === "co" && x.n > 1 ? " · " + x.n + " lần" : ""), t[1]] : null; };
const theLen = b => { const t = chuLen(b); return t && el("span", { class: "len s-" + t[1], title: b.web ? "Mẫu này trên Page Opalina Pearl" : "Mẫu này trên opalina.vn" }, t[0]); };
// Trong ngăn xem bài, thẻ bấm được: mở bài tương ứng bên kia, chưa có bài trong bot thì mở trang thật.
function theLenMo(b) {
  const x = lenCua(b), t = chuLen(b); if (!t) return null; const mo = x.id && D.bai.some(y => y.id === x.id) ? "#/" + (b.web ? "bai-viet" : "web") + "/" + x.id : "", ngoaiDuong = /^https:\/\//.test(x.link || "") ? x.link : "";
  return mo || ngoaiDuong ? el("a", { class: "len s-" + t[1], href: mo || ngoaiDuong, title: mo ? (b.web ? "Mở bài Facebook của mẫu này" : "Mở bài website của mẫu này") : "Mở trang này ở thẻ mới", ...(mo ? {} : { target: "_blank", rel: "noopener noreferrer" }) }, t[0], el("span", { "aria-hidden": "true" }, mo ? " ›" : " ↗")) : theLen(b);
}
// Hàng lọc theo thẻ, dùng cho Bài viết FB và Bài website.
const NHOM_LEN = { bai: [["", "Mọi bài"], ["co", "🌐 Đã lên website"], ["chua", "🌐 Chưa lên website"]], web: [["", "Mọi bài"], ["co", "📄 Đã đăng Page"], ["chua", "📄 Chưa đăng Page"]] };
const dungLen = (b, khoa, chon = loc[khoa + ".len"] || "") => { const x = lenCua(b); return !chon || Boolean(x) && (chon === "co") === (x.tt === "co"); };
const locLen = (khoa, ds) => ds.some(lenCua) && el("div", { class: "hang-len", role: "group", "aria-label": khoa === "bai" ? "Lọc theo website" : "Lọc theo Page" }, NHOM_LEN[khoa].map(([k, t]) => el("button", { class: "tab" + (k === (loc[khoa + ".len"] || "") ? " on" : ""), type: "button", "aria-pressed": String(k === (loc[khoa + ".len"] || "")), onclick: () => { loc[khoa + ".len"] = k; loc[khoa + ".t"] = 0; ve(); } }, t + (k ? " · " + ds.filter(b => dungLen(b, khoa, k)).length : ""))));

// ===== Tab Bài opalina.vn: sản phẩm trên web chưa đăng Page =====
// quetLuc: lần gần nhất đọc Page và website. hetLuc: lần gần nhất đọc lại từ đầu. dang: đang đọc kiểu nào, bắt đầu lúc tu. canHet: vừa gắn link cho một bài cũ, lượt quét phần mới không đọc tới bài đó. lam: số sản phẩm đang lấy ảnh về. vua: mẫu vừa lấy ảnh, để danh sách đọc trước đó về sau không ghi đè.
const SPW = { mo: false, biet: false, dang: "", hen: null, loi: "", luc: 0, quetLuc: 0, hetLuc: 0, thu: { moi: 0, het: 0 }, canHet: false, tu: 0, sp: [], lam: 0, vua: {} };
const SPW_TT = { chua: ["Chưa đăng Page", "unpaid"], nghi: ["Có thể đã có bài", "review"], lay: ["Đã đưa vào bot, chưa soạn", "prepare"], soan: ["Đang có bản nháp", "prepare"], hen: ["Đang hẹn giờ", "shipping"], co: ["Đã đăng Page", "done"] };
const NHOM_SPW = [["", "Chưa đăng Page", p => p.tt === "chua"], ["nghi", "Có thể đã có bài", p => p.tt === "nghi"], ["lam", "Đang soạn, đang hẹn", p => ["lay", "soan", "hen"].includes(p.tt)], ["co", "Đã đăng Page", p => p.tt === "co"], ["het", "Tất cả", () => true]];
// Kết quả lần quét gần nhất nằm sẵn trên n8n (bảng content_quet), nên vào màn là hiện ngay. Hỏi thêm phần mới thì chạy ngầm, danh sách đang xem giữ nguyên tới khi có kết quả.
// quet: luu = lấy bản lưu · moi = hỏi bài Page mới, sản phẩm vừa sửa · het = đọc lại từ đầu.
const dangXemSp = () => man === "web" && loc["web.nhom"] === "opalina", veLaiSp = () => { if (!$("app").hidden && man === "web") ve(); };
function hoiSpWeb(quet) {
  if (SPW.dang) return SPW.hen; SPW.dang = quet; SPW.tu = Date.now(); if (quet !== "luu") SPW.thu[quet] = SPW.tu; if (quet === "het") SPW.canHet = false; const cham = setTimeout(veLaiSp, 3000); veLaiSp();
  return SPW.hen = (async () => {
    try {
      const v = await api("san-pham?quet=" + quet); Object.assign(SPW, { sp: [], loi: "" }, v, { biet: true });
      for (const p of SPW.sp) { const x = SPW.vua[p.id]; if (x && x.luc > SPW.luc) datLay(p, x.bo); }
    } catch (e) { SPW.loi = loiChu(e); }
    clearTimeout(cham); SPW.dang = ""; veLaiSp();
  })();
}
// Vào màn Bài website thì lấy bản lưu. Vào đúng tab Bài opalina.vn mới hỏi phần mới, cách nhau ít nhất 5 phút; mỗi ngày một lần đối chiếu lại từ đầu để bắt bài cũ bị xóa, bị sửa.
const NHIP_SP = { moi: 5 * 6e4, het: 864e5 };
async function moSpWeb() {
  if (SPW.dang) await SPW.hen; if (!SPW.biet || !SPW.mo) await hoiSpWeb("luu");
  const can = (kieu, tu) => SPW.biet && SPW.mo && dangXemSp() && Date.now() - tu > NHIP_SP[kieu] && Date.now() - SPW.thu[kieu] > (kieu === "het" ? 36e5 : NHIP_SP.moi);
  if (can("moi", SPW.quetLuc)) await hoiSpWeb("moi");
  if (can("het", SPW.canHet ? 0 : SPW.hetLuc)) await hoiSpWeb("het");
}
const datLay = (p, bo) => { if (["chua", "nghi", "lay"].includes(p.tt)) Object.assign(p, { tt: "lay", bo, doc: null }); };
// Danh sách sản phẩm đọc cách vài phút một lần, còn bài thì mới hơn: vừa soạn xong là mẫu chuyển sang "Đang có bản nháp" ngay, không đợi đọc lại.
const FB_SPW = { posted: "co", posting: "co", scheduled: "hen", review: "soan", failed: "soan" };
function capNhatSp() {
  const link = u => String(u || "").split(/[?#]/)[0].replace(/\/+$/, ""), theo = new Map(); for (const b of D.bai) if (!b.web && FB_SPW[b.tt] && b.spLink && b.sua > SPW.luc) theo.set(link(b.spLink), b);
  // p.doc: trạng thái như lúc đọc. Lần nào cũng tính lại từ đó, nên hủy bản nháp thì mẫu trở về như cũ.
  for (const p of SPW.sp) { p.doc ||= { tt: p.tt, bai: p.bai, fb: p.fb }; Object.assign(p, p.doc); const b = ["chua", "nghi", "lay"].includes(p.tt) && theo.get(link(p.link)); if (b) Object.assign(p, { tt: FB_SPW[b.tt], bai: b.id, fb: b.link || "" }); }
}
const chipSp = p => el("span", { class: "chip s-" + SPW_TT[p.tt][1] }, SPW_TT[p.tt][0]);
const baiCuaSp = p => p.bai && D.bai.some(b => b.id === p.bai) && el("a", { href: "#/bai-viet/" + p.bai }, "Mở bài đang có");
const nutSp = p => [p.nAnh ? el("button", { type: "button", class: "small primary", disabled: SPW.lam > 0, onclick: () => laySp(p, "web") }, SPW.lam === p.id ? "Đang lấy ảnh…" : "Soạn ngay ở đây") : null, p.nAnh ? el("button", { type: "button", class: "small", disabled: SPW.lam > 0, onclick: () => laySp(p, "bot") }, "Đưa vào bot Telegram") : el("small", { class: "ly" }, "Sản phẩm chưa có ảnh trên web")].filter(Boolean);
const nghiSp = p => p.tt === "nghi" && el("small", { class: "ly" }, p.bai ? "Trong Bài viết FB có bài chưa đăng giống mẫu này." : "Trên Page có bài giống mẫu này" + (p.fbLuc ? ", đăng " + ngay(p.fbLuc) : "") + ". ", !p.bai && /^https:\/\//.test(p.fb) && ngoai(p.fb, "Xem bài đó"));
const theSpHang = p => el("article", { class: "row" }, hinhNgoai(p.anh, "Không có ảnh"), el("span", { class: "row-chu" }, el("b", {}, p.day), el("span", { class: "row-gia" }, giaSpW(p)), el("small", {}, [p.nAnh + " ảnh", p.con ? "" : "Đang hết hàng"].filter(Boolean).join(" · ")), nghiSp(p), el("small", {}, ngoai(p.link, "Xem trên opalina.vn"), " ", baiCuaSp(p)), el("span", { class: "actions" }, nutSp(p))), chipSp(p));
const theSpLuoi = p => el("article", { class: "p" }, hinhNgoai(p.anh, "Không có ảnh"), el("span", { class: "p-body" }, el("b", {}, p.day), el("span", { class: "muted" }, giaSpW(p)), chipSp(p), !p.con && el("small", { class: "ly" }, "Đang hết hàng"), nghiSp(p), el("small", {}, ngoai(p.link, "Xem trên opalina.vn")), baiCuaSp(p) && el("small", {}, baiCuaSp(p)), el("span", { class: "actions" }, nutSp(p))));
const giaSpW = p => p.gia ? (p.tu ? "Từ " : "") + tien(p.gia) + (p.ghi ? " (" + p.ghi + ")" : "") + (p.goc ? " · giá gốc " + tien(p.goc) + (p.giam ? ", đang giảm " + p.giam + "%" : "") : "") : "Chưa có giá";
// Dòng trạng thái quét, luôn nằm trên đầu danh sách.
const dongQuet = () => el("div", { class: "hang-quet", role: "status" }, SPW.dang && el("span", { class: "spin", "aria-hidden": "true" }), el("span", {}, (SPW.quetLuc ? "Danh sách quét lúc " + luc(SPW.quetLuc) + ". " : "") + (SPW.dang === "het" ? "Đang đối chiếu lại toàn bộ Page và website, khoảng nửa phút. Anh cứ dùng danh sách này." : SPW.dang ? "Đang xem Page và website có gì mới…" : "Vào lại thì chỉ quét phần mới.")),
  !SPW.dang && el("button", { type: "button", class: "small", title: "Dùng khi thấy trạng thái một mẫu chưa đúng, ví dụ vừa xóa hay sửa một bài cũ trên Page", onclick: () => hoiSpWeb("het") }, "Đối chiếu lại từ đầu"));
const choSpWeb = () => capNhatSp() || SPW.sp.filter(p => p.tt === "chua").length;
function veSpWeb() {
  if (!SPW.biet) return SPW.loi && !SPW.dang ? [el("div", { class: "box bad" }, el("p", {}, "Chưa mở được danh sách. " + SPW.loi), el("div", { class: "actions" }, el("button", { type: "button", class: "small", onclick: moSpWeb }, "Thử lại")))] : [trong("Đang mở danh sách…" + (SPW.dang && Date.now() - SPW.tu > 2900 ? " Lần đầu tiên phải đọc hết Page và website nên mất khoảng nửa phút, các lần sau hiện ngay." : ""))];
  if (!SPW.mo) return [trong("Workflow “Opalina: Lấy sản phẩm opalina.vn về soạn bài FB” trên n8n đang tắt nên chưa mở được danh sách.")];
  capNhatSp(); const tim = loc["spw.tim"] || "", co = SPW.sp.filter(p => !tim || gap(tim).split(/\s+/).every(w => gap(p.day + " " + p.id).includes(w))), on = loc["spw.nhom"] || "", ds = co.filter(NHOM_SPW.find(n => n[0] === on)[2]), luoiKieu = kieuXem("spw") === "luoi";
  return [el("p", { class: "note" }, "Sản phẩm đang bán trên opalina.vn nhưng chưa có bài nào trên Page Opalina Pearl và chưa có trong Bài viết FB. Bấm một nút, bot lấy ảnh, tên và link của sản phẩm về để soạn bài. Chưa có gì được đăng cho tới khi anh duyệt bản nháp."),
    dongQuet(), SPW.loi && el("div", { class: "box alert" }, SPW.loi.split("\n").map(t => el("p", {}, t))),
    tabs(NHOM_SPW.map(([k, t, f]) => [k, t, co.filter(f).length]), on, k => { loc["spw.nhom"] = k; loc["spw.t"] = 0; ve(); }),
    el("div", { class: "toolbar" }, oTim("spw.tim", "Tìm tên sản phẩm trên opalina.vn…"), SO.chats.length > 1 && el("select", { "aria-label": "Tài khoản Telegram giữ bài", title: "Bài sẽ nằm ở tài khoản Telegram này", onchange: ev => { giu.ghi("soan.chat", ev.target.value); ve(); } }, el("option", { value: "" }, "Chọn tài khoản…"), SO.chats.map(c => el("option", { value: c, selected: c === chatSp() }, tenNguoi(c)))), nutKieu("spw")),
    luoi(ds, "spw", luoiKieu ? theSpLuoi : theSpHang, luoiKieu ? "gridp" : "rows lon", { "": "Mọi sản phẩm trên opalina.vn đều đã có bài.", nghi: "Không có mẫu nào nghi đã có bài." }[on] || "Không có sản phẩm nào ở mục này."),
    el("p", { class: "note" }, "“Có thể đã có bài” là bài trên Page hoặc bản nháp chưa gắn sản phẩm nhưng lời giống mẫu này, anh xem lại rồi quyết.")];
}
const chatSp = () => { const c = giu.doc("soan.chat", ""); return SO.chats.includes(c) ? c : SO.chats.length === 1 ? SO.chats[0] : ""; };
// Lấy ảnh về thành một bộ đang chờ. cach "bot": gửi menu soạn bài sang Telegram. "web": mở luôn bộ đó ở màn Soạn bài mới.
async function laySp(p, cach) {
  if (SPW.lam) return; const chat = chatSp(); if (!chat) return bao(SO.chats.length ? "Chọn tài khoản Telegram sẽ giữ bài này ở ô cạnh ô tìm." : "Chưa có tài khoản Telegram nào từng gửi ảnh cho bot. Gửi bot một ảnh trước đã.", true);
  if (["soan", "hen", "co"].includes(p.tt) && !await hoiLai("Mẫu này đã có bài, vẫn soạn thêm?", "Soạn bài mới", el("p", {}, SPW_TT[p.tt][0] + ". Bài đang có giữ nguyên, bot tạo một bài khác."))) return;
  SPW.lam = p.id; ve(); let v; const xong = () => { SPW.lam = 0; if (man === "web") ve(); };
  try { v = await gui("san-pham", { ma: maMoi(), sp: p.id, chat }); } catch (e) { xong(); return bao(loiChu(e), true); }
  SPW.vua[p.id] = { bo: v.bo, luc: Date.now() }; for (const x of new Set([p, SPW.sp.find(x => x.id === p.id) || p])) datLay(x, v.bo); const thieu = v.thieu ? " " + v.thieu + " ảnh tải không được." : "";
  if (cach === "bot") {
    const ma = maMoi(); try { await gui("soan", { ma, act: "mb", chat, bo: v.bo }); bao("Đã lấy " + v.anh + " ảnh, menu soạn bài đang gửi sang Telegram." + thieu); theoBo(ma, "Gửi sang Telegram · bộ #" + v.bo); } catch (e) { bao("Ảnh đã về bộ #" + v.bo + " nhưng chưa gửi được menu. " + loiChu(e), true); }
    xong(); hoiSoan(); return;
  }
  xong(); await hoiSoan(); const b = SO.bo.find(x => x.id === v.bo && x.tt === "cho"); location.hash = "#/soan";
  for (let i = 0; i < 40 && !$("so-form"); i++) await new Promise(r => setTimeout(r, 50));
  if (b && $("so-form") && !TEP.length) { chonBo(b); bao("Đã lấy " + v.anh + " ảnh của " + v.ten + "." + thieu + " Ghi thêm giá, ưu đãi nếu muốn rồi bấm Soạn bài."); } else bao("Ảnh đã nằm ở bộ #" + v.bo + ", mục Bộ đang chờ soạn." + thieu);
}

// ===== Sửa lời bài đã đăng, ngay trên Page =====
function hopLoiPage(b) {
  if (b.web || b.tt !== "posted" || !b.than || !/^https:\/\/www\.facebook\.com\//.test(b.link || "") || !LK.mo) return null; // cùng workflow với Gắn link nên workflow đó tắt thì ẩn
  const o = el("textarea", { rows: "10", maxlength: "2200", "aria-label": "Lời bài trên Page" }), dem = el("span", { class: "muted" }), nut = el("button", { type: "button", class: "primary" }, "Cập nhật lên Page"); o.value = b.than;
  const khac = () => o.value.trim() !== b.than.trim(), nho = () => { dem.textContent = [...o.value].length + "/2200"; nut.disabled = !khac() || !o.value.trim(); dangSua = khac() ? khac : null; }; o.addEventListener("input", nho); nho();
  nut.addEventListener("click", async () => {
    const chu = o.value.trim(); if (!await hoiLai("Sửa lời bài này trên Page?", "Cập nhật lên Page", [el("p", {}, "Khách đang xem bài sẽ thấy lời mới. Dòng giá, kênh mua hàng, hashtag, ảnh và lượt thích giữ nguyên."), el("div", { class: "cap khung-chu", tabindex: "0" }, chu)])) return;
    nut.disabled = o.disabled = true; nut.textContent = "Đang sửa trên Facebook…"; let v, loi = ""; try { v = await gui("loi-page", { ma: maMoi(), bai: b.id, chu }); } catch (e) { loi = loiChu(e); }
    const tot = v && ["xong", "du", "cho"].includes(v.viec); bao(loi || { xong: "Đã sửa lời bài trên Page.", du: "Bài trên Page đã đúng lời này rồi.", cho: "Facebook đã nhận nhưng chưa hiện chữ mới. Mở bài xem lại sau vài phút.", mat: "Không thấy bài này trên Page, có thể đã xóa hoặc ẩn.", khac: "Lời trên Page đã được sửa tay trên Facebook nên không đè lên. Sửa thẳng trên Facebook." }[v.viec] || "Chưa sửa được. " + (v.loi || ""), !tot);
    if (tot) { dangSua = null; await tai(true); if (dangMo === b.id) moBai(b.id, true); } else { o.disabled = false; nut.textContent = "Cập nhật lên Page"; nho(); }
  });
  return el("details", { class: "box" }, el("summary", {}, "Sửa lời bài trên Page"), el("div", { class: "trong-hop" }, el("p", { class: "note" }, "Chỉ sửa phần lời. Giá, kênh mua hàng và hashtag trong bài giữ nguyên."), o, el("div", { class: "actions" }, nut, el("button", { type: "button", onclick: () => { o.value = b.than; nho(); } }, "Bỏ sửa"), dem)));
}
