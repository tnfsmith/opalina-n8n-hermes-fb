// Màn Cài đặt (sửa cấu hình bot đang dùng) và màn Dọn dẹp (chỉ báo cáo, không có nút xóa). Luật đúng sai do cổng trên n8n giữ; trang chỉ giúp nhập cho dễ.
// Dùng chung hàm của app.js và nut.js; ngoài hàm chỉ có hằng và biến trạng thái.
"use strict";
const QL = { biet: false, mo: false, rev: 0, cai: {}, model: [], moi: [], dongBo: {}, giuNgay: {}, loi: "" }, KHO = { dl: null, loi: "", dang: false };
let SUA = {}, VE_GOC = new Set(), manCai = null, manKho = null, dangLuu = false, banMoi = null; // SUA: giá trị đang hiện trên biểu mẫu; VE_GOC: khóa sẽ trả về mặc định; banMoi: bản người khác vừa lưu, chờ bấm mở
const TEN_CAI = { cotLuoi: "Số cột", kenh: "Kênh mua hàng", linkTrongBai: "In link", postSlots: "Giờ đăng", nguongGhiTien: "Mức in số tiền", modelViet: "Người viết bài Facebook", modelWeb: "Người viết bài website", occasionLeadDays: "Dịp lễ", chuyenDip: "Chuyển chiến dịch", styleDip: "Style theo dịp", styleThem: "Style tự tạo", dongBo: "Đồng bộ" };
const banSao = v => JSON.parse(JSON.stringify(v ?? null)), giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const caiDoi = () => Object.keys(TEN_CAI).filter(k => QL.cai[k] && (VE_GOC.has(k) ? QL.cai[k].web || QL.cai[k].hong : !giong(SUA[k], QL.cai[k].v)));
const datCai = v => { Object.assign(QL, v, { biet: true, loi: "" }); if (v.cai) { SUA = Object.fromEntries(Object.entries(v.cai).map(([k, x]) => [k, banSao(x.v)])); VE_GOC = new Set(); banMoi = null; manCai = null; manStyle = null; if (v.cai.cotLuoi) datCot(v.cai.cotLuoi.v); } };
// Kết quả đồng bộ đổi độc lập với cài đặt (rev không đổi): thay phần trạng thái, giữ nguyên ô đang sửa dở.
const datNguon = v => { const doi = !giong([QL.dongBo, QL.moi, QL.model], [v.dongBo, v.moi, v.model]); if (!v.dongBo) return; Object.assign(QL, { dongBo: v.dongBo, moi: v.moi || [], model: v.model }); if (doi && !$("app").hidden) { ve(); veNguon(); } };
async function hoiCai() {
  const cu = QL.mo; let v;
  try { v = await api("cai-dat"); } catch (e) { QL.loi = loiChu(e); if (man === "cai-dat" && !QL.biet) { manCai = null; ve(); } return; }
  if (!v.mo) { Object.assign(QL, { biet: true, mo: false }); if (cu) ve(); return; }
  if (dangLuu || v.rev === QL.rev && QL.mo && QL.biet && !QL.loi) return datNguon(v);
  const ds = caiDoi(), trung = ds.length && ds.every(k => v.cai[k] && (VE_GOC.has(k) ? !v.cai[k].web : giong(SUA[k], v.cai[k].v))); // đúng thứ mình vừa bấm lưu mà rớt mạng
  if (QL.mo && v.rev !== QL.rev && ds.length && !trung) { banMoi = v; veLuu(); return; } // đang sửa dở: báo, không tự thay
  datCai(v); if (!$("app").hidden && (!cu || ["cai-dat", "don-dep", "style"].includes(man))) ve();
}
async function luuCai() {
  const ds = caiDoi(); if (!ds.length || dangLuu) return;
  if (ds.includes("nguongGhiTien") && !VE_GOC.has("nguongGhiTien") && !SUA.nguongGhiTien) { $("cai-nguong").focus(); return bao("Chưa hiểu mức tiền này. Gõ như 500k hoặc 1tr.", true); }
  dangLuu = true; veLuu();
  try { const v = await gui("cai-dat", { rev: QL.rev, doi: Object.fromEntries(ds.map(k => [k, VE_GOC.has(k) ? null : SUA[k]])) }); datCai(v); bao("Đã lưu. Bot dùng cài đặt mới từ bây giờ."); }
  catch (e) {
    bao(e.message === "cai_dat_sai" ? (TEN_CAI[e.data.khoa] || "Cài đặt") + ": " + e.data.chu : loiChu(e), true);
    if (e.message === "cai_dat_sai") $("cai-" + e.data.khoa)?.scrollIntoView({ block: "start" });
    if (["cai_dat_moi", "n8n_down", "mat_mang"].includes(e.message)) { dangLuu = false; await hoiCai(); } // rớt mạng: xem thử đã lưu được chưa
  } finally { dangLuu = false; if (["cai-dat", "style"].includes(man)) { ve(); veLuu(); } }
}

// ===== Biểu mẫu cài đặt =====
const nutNho = (chu, nhan, onclick, tat = false) => el("button", { type: "button", class: "small", "aria-label": nhan, title: nhan, disabled: tat, onclick }, chu);
function khoiCai(k, ten, mo, dung) {
  const o = el("section", { class: "card", id: "cai-" + k }), veLai = () => {
    const x = QL.cai[k], goc = VE_GOC.has(k), coWeb = x.web || x.hong;
    o.replaceChildren(...[el("h2", {}, ten), el("p", { class: "note" }, mo), x.hong && el("p", { class: "box bad" }, "Giá trị lưu trên web bị hỏng nên bot đang dùng mặc định. Lưu lại để sửa."), ...[dung(() => { VE_GOC.delete(k); veLuu(); }, () => { VE_GOC.delete(k); veLai(); veLuu(); })].flat(),
      k !== "cotLuoi" && k !== "dongBo" || coWeb || goc ? el("p", { class: "note chan" }, el("span", {}, goc ? "Sẽ về mặc định khi lưu." : coWeb ? "Sửa trên web" + (x.ten ? " bởi " + x.ten : "") + " lúc " + luc(x.luc) + "." : "Đang dùng mặc định của bot."), coWeb && !goc && el("button", { type: "button", class: "link", onclick: () => { SUA[k] = banSao(x.goc); VE_GOC.add(k); veLai(); if ($("cai-mau")) $("cai-mau").textContent = chanBai(); veLuu(); } }, "Về mặc định")) : null].filter(Boolean));
  };
  veLai(); return o;
}
const chanBai = () => SUA.kenh.filter(k => k.bat && k.chu.trim()).map(k => [k.icon, k.chu.trim() + (SUA.linkTrongBai && k.link ? ": " + k.link : "")].filter(Boolean).join(" ")).join("\n");
function dungKenh(doi, veLai) {
  const mau = el("div", { class: "cap khung-chu", id: "cai-mau" }, chanBai()), sua = () => { mau.textContent = chanBai(); doi(); }, ds = SUA.kenh;
  const dich = (i, d) => { const [x] = ds.splice(i, 1); ds.splice(i + d, 0, x); veLai(); };
  const them = () => { let n = 1; while (ds.some(k => k.ma === "k" + n)) n++; ds.push({ ma: "k" + n, bat: true, icon: "🔗", chu: "", link: "https://" }); veLai(); $("cai-kenh").querySelector(".kenh:last-of-type [data-o=chu]").focus(); };
  return [el("div", { class: "ds-kenh" }, ds.map((k, i) => { const t = k.chu || "kênh " + (i + 1), o = (o, nhan, tt = {}) => el("input", { value: k[o], "data-o": o, "aria-label": nhan + " của " + t, oninput: ev => { k[o] = ev.target.value; sua(); }, ...tt }); return el("div", { class: "kenh" + (k.bat ? "" : " tat") },
      el("label", { class: "check" }, el("input", { type: "checkbox", checked: k.bat, "aria-label": "Bật " + t, onchange: ev => { k.bat = ev.target.checked; ev.target.closest(".kenh").classList.toggle("tat", !k.bat); sua(); } })), o("icon", "Biểu tượng", { class: "bieu-tuong", maxlength: "8" }), o("chu", "Chữ trong bài", { maxlength: "80", placeholder: "Chữ hiện trong bài" }), o("link", "Link", { type: "url", maxlength: "300", placeholder: "https://…" }),
      el("div", { class: "nut-kenh" }, nutNho("↑", "Đưa " + t + " lên", () => dich(i, -1), i === 0), nutNho("↓", "Đưa " + t + " xuống", () => dich(i, 1), i === ds.length - 1), nutNho("Bỏ", "Bỏ " + t, () => { ds.splice(i, 1); veLai(); }, ds.length === 1)), k.ma === "web" && el("small", { class: "muted" }, "Khi mẫu đã có trên opalina.vn, bot tự đổi thành link đúng sản phẩm đó.")); })),
    ds.length < 8 && el("button", { type: "button", onclick: them }, "Thêm kênh"), el("h3", { class: "nho" }, "Cuối mỗi bài sẽ in"), mau];
}
function dungCai() {
  const S = SUA;
  return el("div", { class: "cai" },
    S.cotLuoi && khoiCai("cotLuoi", "Số bài mỗi hàng", "Áp dụng cho mọi danh sách dạng lưới: Bài viết FB, Đăng lại FB, Kho mẫu, Dọn dẹp, và Bài website, Gắn link khi chọn xem dạng lưới. Màn hình hẹp quá thì trang tự bớt cột cho dễ nhìn; điện thoại luôn hiện 2 cột.", doi => el("div", { class: "hai-o" }, [["dong", "Khi menu trái đang đóng"], ["mo", "Khi menu trái đang mở"]].map(([k, ten]) => el("label", {}, ten, el("select", { "data-cot": k, onchange: ev => { S.cotLuoi[k] = Number(ev.target.value); doi(); } }, [5, 6, 7].map(n => el("option", { value: n, selected: n === S.cotLuoi[k] }, n + " cột"))))))),
    khoiCai("kenh", "Kênh mua hàng", "In ở cuối mỗi bài Facebook, đúng thứ tự này. Áp dụng cho bài soạn mới và bài sửa lại sau khi lưu; nháp đã soạn giữ kênh cũ tới khi được sửa.", dungKenh),
    khoiCai("linkTrongBai", "Link trong bài", "Tắt khi Facebook giới hạn bài có link của Page. Lúc đó bài chỉ in tên kênh.", doi => el("label", { class: "check" }, el("input", { type: "checkbox", checked: S.linkTrongBai, onchange: ev => { S.linkTrongBai = ev.target.checked; $("cai-mau").textContent = chanBai(); doi(); } }), "In link sau tên kênh")),
    khoiCai("postSlots", "Giờ đăng gợi ý", "Hai giờ đầu là hai nút hẹn nhanh trên Telegram. Trang web gợi ý tất cả. Bài đã hẹn giữ giờ cũ.", (doi, veLai) => el("div", { class: "hang gio" }, S.postSlots.map((g, i) => el("span", {}, el("input", { type: "time", value: g, "aria-label": "Giờ đăng " + (i + 1), onchange: ev => { S.postSlots[i] = ev.target.value; doi(); } }), S.postSlots.length > 2 && nutNho("Bỏ", "Bỏ giờ " + g, () => { S.postSlots.splice(i, 1); veLai(); }))), S.postSlots.length < 6 && el("button", { type: "button", onclick: () => { S.postSlots.push(["09:00", "15:00", "18:00", "21:00", "11:30", "20:00", "12:00"].find(g => !S.postSlots.includes(g))); veLai(); } }, "Thêm giờ"))),
    khoiCai("nguongGhiTien", "Khi nào in to số tiền giảm", "Giảm từ mức này trở lên thì bìa và dòng đầu bài in to số tiền; ít hơn thì in to phần trăm. Con số còn lại vẫn in nhỏ bên cạnh.", doi => { const g = el("small", { class: "muted" }, "Gõ như 500k hoặc 1tr"); return el("label", {}, "Mức tiền", el("input", { id: "cai-nguong", value: tien(S.nguongGhiTien), inputmode: "text", oninput: ev => { S.nguongGhiTien = docGia(ev.target.value); g.textContent = S.nguongGhiTien ? tien(S.nguongGhiTien) : "Chưa hiểu, gõ như 500k hoặc 1tr"; doi(); } }), g); }),
    khoiCai("modelViet", "Người viết bài Facebook", "Bot Telegram và trang này dùng chung model chọn ở đây, gọi qua 9router, có hiệu lực từ bài soạn kế tiếp. Model lỗi thì Hermes (profile opalina_cskh) viết thay.", dungModel("modelViet")),
    S.modelWeb !== undefined && khoiCai("modelWeb", "Người viết bài website", "Viết bài sản phẩm cho opalina.vn, soạn từ bot Telegram hay từ trang này đều theo mục này, có hiệu lực từ lần soạn kế tiếp. Mặc định là Hermes (profile opalina_cskh). Chọn model khác thì bot gọi qua 9router, model lỗi thì Hermes viết thay. Bản xem trước ghi rõ ai đã viết.", dungModel("modelWeb")),
    khoiCai("occasionLeadDays", "Dịp lễ gần nhất", "Dịp bắt đầu bán trong số ngày này thì nút Ảnh dịp lễ và bài soạn không ghi dịp sẽ theo dịp đó.", doi => el("label", {}, "Số ngày trước khi vào dịp", el("input", { type: "number", min: "0", max: "60", step: "1", value: String(S.occasionLeadDays), oninput: ev => { S.occasionLeadDays = ev.target.value === "" ? null : Number(ev.target.value); doi(); } }))),
    S.chuyenDip !== undefined && khoiCai("chuyenDip", "Khi một dịp lớn kết thúc", "Dịp lớn kế tiếp đang diễn ra thì bot xử lý các bài của dịp vừa hết, lúc 8 giờ sáng, trong 3 ngày đầu, tối đa 10 bài mỗi lượt. Bài mới giữ giá, ưu đãi, ảnh, clip; chỉ làm lại bìa và lời bài. Bài cũ trên Page không đổi.", doi => el("div", {}, [["nhap", "Tự viết bản nháp", "Anh xem lại rồi bật lịch, chưa bài nào tự lên Facebook."], ["hoi", "Chỉ nhắc trên Telegram", "Bot hỏi, anh bấm thì mới viết."], ["chay", "Tự viết rồi chạy lịch luôn", "Bot tự đăng lần lượt lên Facebook theo lịch, không hỏi lại từng bài."]].map(([k, t, phu]) => el("label", { class: "check" }, el("input", { type: "radio", name: "cai-chuyen", value: k, checked: S.chuyenDip === k, onchange: () => { S.chuyenDip = k; doi(); } }), el("span", {}, el("b", {}, t), el("small", { class: "muted" }, phu)))))),
    S.dongBo && khoiCai("dongBo", "Đồng bộ nguồn bên ngoài", "n8n tự kiểm tra các nguồn dưới đây theo chu kỳ anh chọn. Nguồn lỗi thì giữ dữ liệu lần trước và thử lại sau một giờ.", doi => el("div", { class: "ds-nguon" }, Object.keys(NGUON).map(k => el("div", { class: "nguon", id: "nguon-" + k, "data-nguon": k }, el("div", { class: "nguon-than" }), el("div", { class: "hang" }, el("label", {}, "Tự kiểm tra", el("select", { "aria-label": "Bao lâu kiểm tra " + NGUON[k].ten, onchange: ev => { S.dongBo[k] = Number(ev.target.value); doi(); } }, CHU_KY.map(([g, t]) => el("option", { value: g, selected: g === S.dongBo[k] }, t)))), el("button", { type: "button", class: "small kiem", onclick: () => kiemNguon({ nguon: k }) }, "Kiểm tra ngay")))))),
    el("div", { class: "thanh-luu", id: "cai-luu" }));
}

// ===== Model và nguồn bên ngoài =====
const CHU_KY = [[6, "6 giờ một lần"], [12, "12 giờ một lần"], [24, "Mỗi ngày"], [168, "Mỗi tuần"], [720, "Mỗi 30 ngày"], [0, "Chỉ khi bấm"]];
const NGUON = {
  dip: { ten: "Dịp lễ", tu: () => "Ngày các dịp do app tính sẵn" + (DIP.den ? " tới năm " + ngayVN(DIP.den).y : "") + ", cùng quy tắc với bot bán hàng Telegram, kèm vài dịp âm lịch thêm riêng. Mỗi lần đồng bộ, app so với lịch lễ Việt Nam của Google để phát hiện ngày lệch và hiện thêm ngày lễ khác ở màn Dịp lễ.",
    kq: d => ["Khớp " + d.khop.length + " dịp" + (d.lech.length ? ", lệch " + d.lech.length + " dịp" : ", không có dịp nào lệch") + (d.them.length ? ". Có thêm " + d.them.length + " ngày lễ khác" : "") + ".", d.lech.length > 0 && el("ul", { class: "xau" }, d.lech.map(x => el("li", {}, x.ten + ": app ghi " + ngaySo(x.app) + ", Google ghi " + ngaySo(x.google))))] },
  model: { ten: "Model viết bài", tu: () => "Danh sách model đang có trên 9router của shop. Model mới tìm được ở mục Người viết bài Facebook hoặc Người viết bài website, thử đạt mới chọn được. App không tự đổi model đang dùng.", kq: d => ["9router đang có " + d.ds.length + " model viết chữ" + (QL.moi.length ? ", " + QL.moi.length + " model chưa thử với bot" : "") + "."] },
  hermes: { ten: "Hermes", tu: () => "Profile opalina_cskh trên máy Hermes: viết bài ở mục nào đang chọn Hermes, và viết thay khi model khác lỗi. Model bên trong Hermes chỉnh trên máy Hermes; ở đây chỉ kiểm tra Hermes có trả lời không.", kq: () => ["Hermes đang trả lời."] },
  web: { ten: "Sản phẩm opalina.vn", tu: () => "Bot đọc thẳng giá, link và tồn kho từ website mỗi lần soạn hoặc đăng lại, nên luôn mới. Mỗi lần kiểm tra còn lấy danh mục đang có trên website để chọn cho bài sản phẩm, trên bot và ở trang này.", kq: d => ["Website đang trả lời, có " + d.so + " sản phẩm.", d.dm && el("p", {}, d.dm.length + " danh mục: " + d.dm.map(x => x.ten + " (" + x.so + ")").join(", ") + "."), d.dm && !d.la.length && !d.mat.length && el("p", { class: "note" }, "Bot đã có đủ các danh mục này."),
    d.la?.length > 0 && el("p", {}, "Danh mục mới, chọn tay được ngay, bot chưa tự xếp vào: " + d.la.join(", ") + "."), d.mat?.length > 0 && el("p", { class: "xau" }, "Website không còn danh mục bot hay dùng: " + d.mat.join(", ") + ".")] },
};
const ngaySo = s => s.slice(6, 8) + "/" + s.slice(4, 6) + "/" + s.slice(0, 4);
let dangKiem = ""; // nguồn hoặc "thu" đang chạy
// Việc cần anh xem: nguồn lỗi, dịp lệch ngày, model đang dùng không còn trên 9router. Số này hiện cạnh mục Cài đặt ở menu.
function canhBaoNguon() {
  if (!QL.mo) return []; const ds = Object.keys(NGUON).filter(k => QL.dongBo[k]?.loi || k === "dip" && QL.dongBo.dip?.du?.lech.length), dung = MUC_MODEL.map(k => QL.cai[k]?.v);
  if (QL.model.some(m => dung.includes(m.ma) && m.co === false)) ds.push("mat-model"); return ds;
}
function veNguon() {
  for (const o of document.querySelectorAll("[data-nguon]")) {
    const k = o.dataset.nguon, x = QL.dongBo[k] || {}, n = NGUON[k], nut = o.querySelector(".kiem"), gio = QL.cai.dongBo?.v[k]; o.classList.toggle("loi", Boolean(x.loi));
    nut.disabled = Boolean(dangKiem); nut.textContent = dangKiem === k ? "Đang kiểm tra…" : "Kiểm tra ngay";
    o.querySelector(".nguon-than").replaceChildren(el("b", {}, n.ten), el("p", { class: "note" }, n.tu()), x.loi ? el("p", { class: "xau" }, x.loi + " lúc " + luc(x.thuLuc) + "." + (x.du ? " Đang giữ kết quả lúc " + luc(x.luc) + "." : "")) : "", x.du && !x.loi ? el("div", {}, n.kq(x.du)) : "",
      el("p", { class: "note" }, !x.thuLuc ? "Chưa kiểm tra lần nào." : (x.loi ? "" : "Kiểm tra lúc " + luc(x.thuLuc) + ". ") + (gio ? "Lần tới khoảng " + luc(Math.max(Date.now(), x.thuLuc + (x.loi ? 1 : gio) * 3600e3)) + "." : "")));
  }
  for (const k of MUC_MODEL) $("ds-" + k)?.replaceWith(oModel(k));
}
// muc: ô "Người viết" nào đang nhờ thử model, thử đạt thì chọn sẵn ở đúng ô đó.
async function kiemNguon(viec, muc) {
  if (dangKiem) return; dangKiem = viec.model ? "thu" : viec.nguon; mucThu = muc || ""; veNguon(); let v;
  try { v = await gui("dong-bo", viec); dangKiem = ""; datNguon(v.cai); if (viec.model && !v.loiNguon) { thuMa[muc] = ""; if ($("ds-" + muc)) { SUA[muc] = viec.model; doiModel[muc]?.(); } } bao(v.loiNguon ? (viec.model || NGUON[viec.nguon].ten) + ": " + v.loiNguon + "." : viec.model ? viec.model + " dùng được. Bấm Lưu để bot viết bằng model này." : "Đã kiểm tra " + NGUON[viec.nguon].ten + ".", Boolean(v.loiNguon)); }
  catch (e) { bao(loiChu(e), true); }
  finally { dangKiem = ""; veNguon(); veLuu(); }
}
const MUC_MODEL = ["modelViet", "modelWeb"], doiModel = {}, thuMa = { modelViet: "", modelWeb: "" }; let mucThu = "";
const dungModel = k => doi => { doiModel[k] = doi; return oModel(k); };
const MO_FB = /^(?!Đã thử gọi được)/; // nhận xét trong MODEL_VIET viết từ lần so bài Facebook, model tự thử thì không có nhận xét
// Chọn trong các model đã thử. Model khác trên 9router (có thể vài trăm) thì gõ để tìm, thử đạt mới vào danh sách chọn.
function oModel(k) {
  const S = SUA, md = QL.model.find(m => m.ma === S[k]), x = QL.dongBo.model, cu = QL.moi.find(m => m.ma === thuMa[k]), ban = dangKiem === "thu" && mucThu === k, muc = m => el("option", { value: m.ma, selected: m.ma === S[k] }, (m.ten || m.ma) + (m.co === false ? " (9router không còn)" : ""));
  const thu = () => { if (!QL.moi.some(m => m.ma === thuMa[k])) return bao("Chọn một tên có trong danh sách 9router.", true); kiemNguon({ model: thuMa[k] }, k); };
  return el("div", { id: "ds-" + k }, el("label", {}, "Model", el("select", { onchange: ev => { S[k] = ev.target.value; doiModel[k]?.(); $("ds-" + k).replaceWith(oModel(k)); } }, !md && el("option", { value: S[k], selected: true }, S[k] + " (đang dùng)"), QL.model.map(muc)), el("small", { class: "muted" }, (k === "modelWeb" && md?.ma && MO_FB.test(md.mo) ? "Khi so bằng bài Facebook: " : "") + (md?.mo || ""))),
    md?.co === false && el("p", { class: "xau" }, "9router không còn model này nên Hermes đang viết thay. Chọn model khác rồi lưu."),
    QL.moi.length > 0 && el("div", {}, el("label", {}, "Thử model khác trên 9router", el("input", { id: "thu-" + k, list: "ds-9router-" + k, value: thuMa[k], autocomplete: "off", spellcheck: "false", placeholder: "Gõ để tìm, ví dụ: gpt, claude, gemini", disabled: ban, oninput: ev => { thuMa[k] = ev.target.value.trim(); }, onkeydown: ev => { if (ev.key === "Enter") { ev.preventDefault(); thu(); } } })),
      el("datalist", { id: "ds-9router-" + k }, QL.moi.map(m => el("option", { value: m.ma }))),
      el("div", { class: "thu-model" }, el("button", { type: "button", disabled: Boolean(dangKiem), onclick: thu }, ban ? "Đang thử, tối đa hơn một phút…" : "Thử model này"), el("span", { class: cu?.loi ? "xau" : "muted" }, cu?.loi ? "Lần thử trước: " + cu.loi + "." : "Thử đạt thì model vào danh sách chọn ở trên. Thử không đổi model đang dùng."))),
    x?.luc ? el("p", { class: "note" }, "Danh sách 9router cập nhật lúc " + luc(x.luc) + ". Đổi chu kỳ ở mục Đồng bộ nguồn bên ngoài.") : false);
}
// Màn Dịp lễ: nguồn của lịch, dịp lệch ngày, và ngày lễ khác lấy từ lịch Google.
function hopLichGoogle() {
  const x = QL.mo && QL.dongBo.dip; if (!x?.du) return null; const nay = Date.now() - NGAY, moc = s => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)) - VN, them = x.du.them.filter(e => moc(e.ngay) > nay);
  return el("section", { class: "card" }, el("h2", {}, "Ngày lễ khác theo lịch Google"), el("p", { class: "note" }, "Đã so với lịch lễ Việt Nam của Google lúc " + luc(x.luc) + ": khớp " + x.du.khop.length + " dịp" + (x.du.lech.length ? "." : ", không lệch dịp nào.") + " Các ngày dưới đây chưa có kiểu trang trí riêng, chỉ để anh tham khảo. ", el("a", { href: "#/cai-dat" }, "Đổi chu kỳ đồng bộ")),
    x.du.lech.length > 0 && el("ul", {}, x.du.lech.map(e => el("li", {}, e.ten + ": app ghi " + ngaySo(e.app) + ", Google ghi " + ngaySo(e.google)))), them.length ? el("div", { class: "kieu" }, them.map(e => el("span", {}, e.ten + " · " + ngaySo(e.ngay)))) : trong("Không có ngày lễ nào khác."));
}
// Người kia lưu mục khác thì phần mình đang sửa vẫn còn; cùng mục thì lấy bản vừa lưu để xem lại.
function moBanMoi() {
  const v = banMoi, ds = caiDoi(), con = ds.filter(k => v.cai[k].luc === QL.cai[k].luc).map(k => [k, SUA[k], VE_GOC.has(k)]);
  datCai(v); for (const [k, x, goc] of con) { SUA[k] = x; if (goc) VE_GOC.add(k); }
  ve(); veLuu(); const mat = ds.filter(k => !con.some(c => c[0] === k)); if (mat.length) bao("Mục " + mat.map(k => TEN_CAI[k]).join(", ") + " đã lấy theo bản vừa lưu. Xem lại trước khi sửa tiếp.");
}
function veLuu() {
  const o = $("cai-luu"); if (!o) return; const ds = caiDoi(); o.hidden = !ds.length && !banMoi;
  o.replaceChildren(...[el("span", {}, banMoi ? "Vừa có người khác lưu cài đặt." : dangLuu ? "Đang lưu…" : "Chưa lưu: " + ds.map(k => TEN_CAI[k]).join(", ")),
    banMoi ? el("button", { type: "button", class: "primary", onclick: moBanMoi }, "Mở bản mới") : el("button", { type: "button", class: "primary", disabled: dangLuu, onclick: luuCai }, "Lưu"), !banMoi && el("button", { type: "button", disabled: dangLuu, onclick: () => { datCai({ cai: QL.cai }); ve(); } }, "Bỏ thay đổi")].filter(Boolean));
}
function veCai() {
  if (!QL.mo) return [trong(QL.loi || (QL.biet ? "Màn này đang tắt trên n8n. Bot vẫn dùng cài đặt đã lưu." : "Đang tải…"))];
  manCai ??= dungCai(); if (!manCai.isConnected) queueMicrotask(() => { veNguon(); veLuu(); }); return [manCai];
}

// ===== Dọn dẹp =====
const nang = b => b < 1048576 ? Math.max(b ? 1 : 0, Math.round(b / 1024)) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : (b / 1073741824).toFixed(2).replace(".", ",") + " GB";
async function hoiKho() {
  if (KHO.dang) return; KHO.dang = true; manKho = null; if (man === "don-dep") ve();
  try { KHO.dl = await api("kho"); KHO.loi = ""; } catch (e) { KHO.loi = loiChu(e); }
  KHO.dang = false; manKho = null; if (man === "don-dep" && !$("app").hidden) ve();
}
const moLink = id => D.bai.some(b => b.id === id) ? el("a", { href: "#/don-dep/" + id }, D.bai.find(b => b.id === id).ten) : id;
const noiBai = (ds, n = 8) => [ds.slice(0, n).flatMap((id, i) => [i > 0 && ", ", moLink(id)]), ds.length > n && " và " + (ds.length - n) + " bài khác"];
function dungKho() {
  const v = KHO.dl, G = v.giuNgay, dau = el("div", { class: "actions" }, el("button", { type: "button", disabled: KHO.dang, onclick: hoiKho }, KHO.dang ? "Đang rà…" : "Rà lại"), el("span", { class: "muted" }, "Rà lúc " + luc(v.luc)));
  const bc = el("p", { class: "note" }, "Trang này chỉ báo cáo. Chưa có gì bị xóa, và chưa có nút xóa."), quyTac = el("details", { class: "box" }, el("summary", {}, "Bot giữ và coi là rác theo quy tắc nào"), el("ul", {}, el("li", {}, "Tệp còn ít nhất một bài đang dùng thì giữ mãi: nháp, bài hẹn, bài đã đăng, mẫu trong kho và bài website."), el("li", {}, "Bài hủy, bìa thử, ảnh không chọn: giữ thêm " + G.bo + " ngày kể từ lần dùng cuối, để còn lấy lại."), el("li", {}, "Đồ chạy thử, tệp tải lỗi, tệp không bài nào nhắc tới: giữ " + G.rac + " ngày."), el("li", {}, "Tin chữ cũ: giữ " + G.chu + " ngày. Nháp để quên " + G.nhap + " ngày thì nhắc, không tự coi là rác."), el("li", {}, "Dùng lại một mẫu thì mọi tệp của mẫu đó tự rời danh sách này.")));
  if (v.dung) return el("div", {}, dau, el("section", { class: "box bad" }, el("h3", {}, "Rà kho dừng giữa chừng"), el("p", {}, v.dung + ". Bot không phân loại tiếp để tránh nhầm.")), bc, quyTac);
  const o = (so, t, mau) => el("div", { class: "stage-card s-" + mau }, el("strong", {}, so), el("span", { class: "muted" }, t)), cho = v.ds.filter(f => f.den > v.luc), het = v.ds.filter(f => f.den <= v.luc);
  const on = loc["don.nhom"] || "", ten = Object.fromEntries(v.nhom.map(g => [g.ma, g.ten])), hien = v.ds.filter(f => !on || (on === "het" ? f.den <= v.luc : f.nhom === on)), { hien: hienTrang, thanh } = phanTrang(hien, loc["don.t"], t => { loc["don.t"] = t; manKho = null; ve(); lenDau($("kho-ds")); }, "tệp"), chon = k => { loc["don.nhom"] = k; loc["don.t"] = 0; manKho = null; ve(); };
  const loai = k => /\.(jpe?g|png|webp)$/i.test(k) ? "anh" : "clip", nho = f => el("article", { class: "p" }, loai(f.key) === "anh" ? el("a", { href: anhUrl(f.key), target: "_blank", rel: "noopener" }, hinh(f.key)) : el("a", { href: anhUrl(f.key), target: "_blank", rel: "noopener" }, hinh("", "Clip")),
    el("span", { class: "p-body" }, el("b", {}, ten[f.nhom] || f.nhom), el("span", { class: "chip s-" + (f.den <= v.luc ? "unpaid" : "cancelled") }, f.den <= v.luc ? "Hết hạn giữ " + ngay(f.den) : "Giữ tới " + ngay(f.den)), el("small", { class: "muted" }, nang(f.bytes)), f.bai.length > 0 && el("small", {}, noiBai(f.bai.slice(0, 3)), f.nBai > 3 && " và " + (f.nBai - 3) + " bài khác")));
  return el("div", {}, dau, bc,
    el("div", { class: "board" }, o(nang(v.tong.b), v.tong.n + " tệp trong kho, miễn phí tới 10 GB", "shipping"), o(nang(v.dang.b), v.dang.n + " tệp đang dùng của " + v.baiDung + " bài, giữ mãi", "done"), o(nang(v.het.b), v.het.n + " tệp đã hết hạn giữ, dọn được", "unpaid"), o(nang(v.nhom.reduce((a, g) => a + g.choB, 0)), v.nhom.reduce((a, g) => a + g.cho, 0) + " tệp không còn dùng, đang trong hạn giữ", "cancelled")),
    v.thieu.length > 0 && el("section", { class: "box bad" }, el("h3", {}, "Bài đang dùng nhưng thiếu tệp trong kho"), el("p", {}, noiBai(v.thieu)), el("p", { class: "note" }, "Kiểm tra lại ảnh trước khi đăng.")),
    v.quen.length > 0 && el("section", { class: "box alert" }, el("h3", {}, "Nháp để quên hơn " + G.nhap + " ngày"), el("p", {}, noiBai(v.quen)), el("p", { class: "note" }, "Mở ra đăng, lưu vào kho hoặc hủy.")),
    (v.baiHet.length > 0 || v.tinHet > 0) && el("section", { class: "box" }, el("h3", {}, "Trong hai bảng dữ liệu"), v.baiHet.length > 0 && el("p", {}, v.baiHet.length + " dòng bài đã hết hạn giữ: ", noiBai(v.baiHet)), v.tinHet > 0 && el("p", {}, v.tinHet + " tin chữ cũ hết hạn giữ.")),
    v.trung.n > 0 && el("section", { class: "box" }, el("h3", {}, "Tệp trùng nội dung"), el("p", {}, v.trung.n + " tệp giống hệt tệp khác, " + nang(v.trung.b) + ". Có từ trước khi bot biết dùng lại tệp cũ.")),
    el("h2", { id: "kho-ds" }, "Tệp không còn bài nào dùng"),
    v.soDs ? [tabs([["", "Tất cả", v.soDs], ["het", "Dọn được", v.het.n], ...v.nhom.map(g => [g.ma, g.ten, g.het + g.cho])], on, chon), v.soDs > v.ds.length && el("p", { class: "note" }, "Danh sách hiện " + v.ds.length + " tệp hết hạn sớm nhất."), el("div", { class: "gridp" }, hienTrang.map(nho)), !hien.length && trong(on === "het" ? "Chưa có tệp nào hết hạn giữ." : "Không có tệp nào ở mục này."), thanh] : trong("Mọi tệp trong kho đều đang được dùng."), quyTac);
}
function veDon() {
  if (!QL.mo) return [trong(QL.loi || (QL.biet ? "Màn này đang tắt trên n8n. Gửi /don cho bot để xem báo cáo." : "Đang tải…"))];
  if (!KHO.dl) { if (!KHO.dang && !KHO.loi) queueMicrotask(hoiKho); return KHO.loi ? [el("section", { class: "box bad" }, el("p", {}, KHO.loi), el("button", { type: "button", onclick: hoiKho }, "Thử lại"))] : [trong("Đang rà từng thư mục trong kho ảnh, thường mất dưới nửa phút…")]; }
  if (manKho?.coBai !== daCo) manKho = null; // tên bài tới sau thì dựng lại
  return [manKho ??= Object.assign(el("div", {}, KHO.loi && el("p", { class: "banner" }, KHO.loi + " Đang hiện lần rà trước."), dungKho()), { coBai: daCo })];
}
