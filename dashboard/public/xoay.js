// Màn Đăng lại FB: lịch xoay vòng các bài đã đăng. Trang không tự tính lượt: cổng trên n8n tính bằng đúng xoay.js của bot, trang chỉ giúp chọn và hiện kết quả.
// Dùng chung hàm của app.js, nut.js, quan-ly.js; ngoài hàm chỉ có hằng và biến trạng thái.
"use strict";
const XO = { biet: false, mo: false, lich: [], nguon: [], gioDang: [], loi: "", t: {}, moDs: {} }, TT_LICH = { nhap: ["Bản nháp", "prepare"], chay: ["Đang chạy", "done"], dung: ["Tạm dừng", "unpaid"], xong: ["Đã xong", "cancelled"], huy: ["Đã dừng", "cancelled"] };
let NV = null, manXoay = null, dangXoay = false; // NV: lịch đang soạn trên biểu mẫu
const vet = v => JSON.stringify([v.lich, v.nguon]), nguonCua = chat => XO.nguon.find(n => n.chat === chat), tenBai = (chat, id) => nguonCua(chat)?.bai.find(b => b.id === id)?.ten || D.bai.find(b => b.id === id)?.ten || id, veLaiXoay = () => { manXoay = null; if (man === "dang-lai" && !$("app").hidden) ve(); };
const cauLich = x => ({ gio: x.gio, keo: x.keo, bai: x.bai, theme: x.theme, ten: x.ten, chat: x.chat, xep: x.xep || "ac" }), soLich = x => { const c = cauLich(x); return c.xep === "tay" ? c : { ...c, bai: [...c.bai].sort() }; }, cungLich = (a, b) => giong(soLich(a), soLich(b)), // bot tự xếp thì thứ tự bài không tính là khác
  loaiCua = (chat, id) => nguonCua(chat)?.bai.find(b => b.id === id)?.loai || loaiBai(D.bai.find(b => b.id === id) || {}), demLoai = (chat, ids) => ["ảnh", "clip", "chữ"].map(l => [ids.filter(id => loaiCua(chat, id) === l).length, l]).filter(([n]) => n).map(([n, l]) => n + " " + l).join(", "), ngayMa = ms => { const x = ngayVN(ms); return x.y + "-" + p2(x.m + 1) + "-" + p2(x.d); };
async function hoiXoay() {
  let v; try { v = await api("xoay"); } catch (e) { XO.loi = loiChu(e); if (!XO.biet) veLaiXoay(); return; }
  if (dangXoay) return; nhanXoay(v);
}
function nhanXoay(v) {
  const cu = XO.mo, doi = !v.mo || vet(v) !== vet(XO); Object.assign(XO, { lich: [], nguon: [], ...v, biet: true, loi: "" });
  clearTimeout(nhanXoay.t); if (XO.lich.some(x => x.chuyen?.dangViet)) nhanXoay.t = setTimeout(() => { if (!document.hidden && !$("app").hidden) hoiXoay(); }, 15e3); // đang viết bài cho dịp mới: hỏi dày hơn
  const so = XO.lich.reduce((n, x) => n + (x.chuyen?.so || 0), 0); if (cu && so > (nhanXoay.so || 0)) tai(true); nhanXoay.so = so; // có bài vừa viết xong: nạp thêm tên và ảnh của nó
  if (doi && !NV) manXoay = null; if (doi && !$("app").hidden && (cu !== XO.mo || man === "dang-lai" && !NV || ["lich", "tong-quan"].includes(man))) ve();
}
// Lượt dự kiến của các lịch đang chạy, cho màn Lịch đăng và Tổng quan.
const duKienLai = () => { const c = $("nguoi").value; return XO.lich.filter(x => x.tt === "chay" && (!c || x.chat === c)).flatMap(x => x.sap.filter(s => s.id).map(s => ({ lai: true, t: s.t, ten: tenBai(x.chat, s.id), loai: loaiCua(x.chat, s.id) }))); };

// Lịch vừa đổi mốc vì tới một lượt đăng, còn nội dung vẫn như lúc mở thì tự gửi lại một lần với mốc mới; nội dung đã khác thì để người dùng xem lại.
async function luuLich(body, conDung) {
  if (dangXoay) return false; dangXoay = true; veLaiXoay();
  try {
    for (let lan = 0; ; lan++) {
      try { const v = await gui("xoay", body); nhanXoay(v); return true; }
      catch (e) {
        if (!["lich_moi", "mat_mang", "n8n_down"].includes(e.message)) { bao(e.message === "lich_sai" ? e.data.chu || loiChu(e) : loiChu(e), true); return false; }
        let v; try { v = await api("xoay"); nhanXoay(v); } catch { bao(loiChu(e), true); return false; }
        const x = XO.lich.find(l => l.ma === body.ma); if (body.lam === "bat" && x?.tt === "chay" || body.lam === "chuyen" && XO.lich.some(l => l.chat === body.chat && l.theme === body.theme && l.chuyen?.dangViet && l.chuyen.tu === body.tu)) return true; // rớt mạng nhưng lịch đã bật, hoặc bot đã nhận việc chuyển
        if (e.message === "lich_moi" && x && !lan && conDung(x)) { body = { ...body, rev: x.rev }; continue; }
        bao(loiChu(e), true); return false;
      }
    }
  } finally { dangXoay = false; veLaiXoay(); }
}
const doiTrangThai = async (x, lam, xong, them = {}) => { if (await luuLich({ lam, ma: x.ma, rev: x.rev, ...them }, y => y.tt === x.tt && (!them.lich || cungLich(y, x)))) bao(xong); };

// ===== Gợi ý theo dịp: lịch nháp bot đã gom, dịp đủ bài mà chưa có lịch, bài mới chưa vào lịch đang chạy =====
const cuaToi = c => { const n = $("nguoi").value; return !n || n === c; };
const dipChua = () => XO.nguon.filter(n => cuaToi(n.chat)).flatMap(n => n.dip.filter(d => !d.co && d.bai.length > 1).map(d => ({ chat: n.chat, d })));
const goiYLai = () => !XO.mo ? [] : [...canChuyen().map(({ d, c }) => c.ten + " đã kết thúc, có " + c.bai.length + " bài chuyển được sang " + d.ten + "."), ...XO.lich.filter(x => x.chuyen?.dangViet && cuaToi(x.chat)).map(x => "Bot đang viết " + x.chuyen.tu + " thành " + x.the + ", xong " + x.chuyen.so + "/" + x.chuyen.tong + " bài."), ...XO.lich.filter(x => x.tt === "nhap" && x.theme && !x.chuyen?.dangViet && cuaToi(x.chat)).map(x => "Đã gom " + x.bai.length + " bài " + x.the + " thành lịch nháp, chưa bật."), ...dipChua().map(({ d }) => d.ten + " có " + d.bai.length + " bài đã đăng, chưa có lịch đăng lại."), ...XO.lich.filter(x => x.cho?.length && cuaToi(x.chat)).map(x => x.cho.length + " bài mới của " + x.the + " chưa nằm trong lịch “" + x.ten + "”.")];
const hopGoiY = () => { const ds = goiYLai(); return ds.length > 0 && el("section", { class: "card goi-y" }, el("h2", {}, "💡 Gợi ý đăng lại"), ds.map(t => el("p", {}, t)), el("div", { class: "actions" }, el("a", { class: "nut primary", href: "#/dang-lai" }, "Xem gợi ý"))); };
// Các bài của một lịch dạng lưới, đánh số theo thứ tự đăng, chia trang như mọi danh sách khác. khoa: giữ trang đang xem khi màn dựng lại.
function luoiBai(khoa, chat, ids, coSo = true) {
  const o = el("div", { class: "luoi-bai" }), G = nguonCua(chat), veLai = () => {
    const { hien, thanh } = phanTrang(ids.map((id, i) => ({ id, so: i + 1 })), XO.t[khoa], t => { XO.t[khoa] = t; veLai(); lenDau(o); });
    o.replaceChildren(el("div", { class: "gridp" }, hien.map(({ id, so }) => { const b = G?.bai.find(b => b.id === id), a = D.bai.find(b => b.id === id); return el("a", { class: "p", href: "#/dang-lai/" + id }, a ? hinhBai(a) : hinh("", loaiCua(chat, id) === "clip" ? "Clip" : "Bài"), coSo && el("span", { class: "so-thu" }, String(so)), nhanLoai(loaiCua(chat, id)), thanBai(b || a || { ten: id }, a, b?.moi && el("span", { class: "chip s-prepare" }, chuBai(b)))); })), thanh || "");
  }; veLai(); return o;
}
const thanBai = (b, a, ...them) => el("span", { class: "p-body" }, el("b", {}, b.ten), a && el("span", { class: "muted" }, [a.uuDai, giaGon(a)].filter(Boolean).join(" · ")), !b.moi && (b.dang || a?.sua) && el("small", { class: "muted" }, "Đăng " + ngay(b.dang || a.sua) + (b.lan ? " · đã đăng lại " + b.lan + " lần" : "")), them);
// ===== Chuyển chiến dịch cũ sang dịp mới: bot viết lại lời và bìa theo dịp mới, giữ giá, ưu đãi, ảnh, clip. Luật chọn bài và tiến độ nằm ở cổng trên n8n (chien-dich.js). =====
const chuBai = b => b.moi ? { review: "Bản nháp, chưa đăng", scheduled: "Đang chờ đăng", failed: "Đăng lỗi" }[b.moi] || "Chưa đăng" : ""; // bài mới viết cho dịp, chưa lên Page lần nào
// Chiến dịch vừa kết thúc nên chuyển sang dịp nào: cổng trên n8n tính bằng đúng luật gợi ý của bot (goiYChuyen). Muốn chuyển chỗ khác vẫn có nút Chuyển chiến dịch cũ.
const canChuyen = () => XO.nguon.filter(n => n.goiY && cuaToi(n.chat)).flatMap(n => { const d = (n.chuyen || []).find(d => d.theme === n.goiY.theme), c = d?.nguon.find(x => x.the === n.goiY.tu); return c ? [{ chat: n.chat, d, c }] : []; });
const theChuyen = ({ chat, d, c }) => el("section", { class: "card lich-lai goi-y" }, el("div", { class: "actions" }, el("h2", {}, "🔄 Chuyển " + c.ten + " sang " + d.ten), theChip(c.the), theChip(d.the), XO.nguon.length > 1 && el("span", { class: "muted" }, tenNguoi(chat))),
  el("p", {}, c.ten + " đã kết thúc, " + d.ten + (d.dang ? " đang diễn ra" : " sắp tới") + ". Có " + c.bai.length + " mẫu (" + demLoai(chat, c.bai) + ") viết lại được cho dịp mới: giữ giá, ưu đãi, ảnh và clip, chỉ làm lại bìa và lời bài."),
  el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: dangXoay, onclick: () => hopChuyen(chat, d.theme, c.the) }, "Chọn bài để chuyển")), luoiBai(chat + c.the + d.the, chat, c.bai, false));
// Bìa của các bài sắp chuyển lấy trong các style đang bật cho dịp mới, mỗi bài một style khác nhau.
function oStyleChuyen(d) {
  const ten = tenStyleDung(d.theme), mo = !MAN.style.an(); return [ten.length + " style xoay vòng, mỗi bài một style: " + ten.slice(0, 8).join(", ") + (ten.length > 8 ? " và " + (ten.length - 8) + " style nữa" : "") + ". ", mo && el("a", { href: "#/style/" + d.theme, onclick: () => $("hop").dong?.() }, "Xem ảnh và đổi style")];
}
async function hopChuyen(chat, theme, tu) {
  const ds = nguonCua(chat)?.chuyen || [], S = { theme, tu, bai: [], che: "nhap" }; if (!ds.length) return bao("Không còn bài cũ nào để chuyển sang dịp mới.", true);
  const khung = el("div", { class: "chuyen" }), dich = () => ds.find(d => d.theme === S.theme) || ds[0], goc = () => dich().nguon.find(n => n.the === S.tu) || dich().nguon[0], nut = () => khung.parentNode?.querySelector(".actions.end button:last-child");
  const datNut = () => { const n = nut(); if (n) { n.disabled = !S.bai.length; n.textContent = S.che === "chay" ? "Viết " + S.bai.length + " bài rồi chạy lịch" : "Viết " + S.bai.length + " bản nháp"; } };
  const doiNguon = () => { S.theme = dich().theme; S.tu = goc().the; S.bai = [...goc().bai]; };
  const veLai = () => {
    const d = dich(), n = goc(), lich = XO.lich.find(x => x.chat === chat && x.the === d.the && ["nhap", "chay", "dung"].includes(x.tt)), che = (k, chu, phu) => el("label", { class: "check" }, el("input", { type: "radio", name: "chuyen-che", checked: S.che === k, onchange: () => { S.che = k; veLai(); } }), el("span", {}, el("b", {}, chu), el("small", { class: "muted" }, phu)));
    khung.replaceChildren(...[el("div", { class: "luoi-nhap" }, el("label", {}, "Chiến dịch cũ", el("select", { onchange: ev => { S.tu = ev.target.value; doiNguon(); veLai(); } }, d.nguon.map(x => el("option", { value: x.the, selected: x.the === n.the }, x.ten + " · " + x.bai.length + " bài" + (x.da ? " · đã kết thúc" : ""))))),
        el("label", {}, "Dịp mới", el("select", { onchange: ev => { S.theme = ev.target.value; doiNguon(); veLai(); } }, ds.map(x => el("option", { value: x.theme, selected: x.theme === d.theme }, x.ten + (x.dang ? " · đang diễn ra" : " · sắp tới") + " · " + hanDip(x)))))),
      el("dl", {}, [["Giữ nguyên", "Món hàng, giá, ưu đãi, ảnh gốc, clip, link sản phẩm"], ["Làm mới", "Bìa trang trí và lời bài theo " + d.ten + ", thẻ #" + String(d.the).replace(/-/g, "_")], ["Bài cũ", "Không đổi, vẫn nằm trên Page"], ["Style bìa", oStyleChuyen(d)]].flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)])),
      el("div", { class: "toolbar" }, el("b", {}, "Chọn bài · " + S.bai.length + "/" + n.bai.length), el("button", { type: "button", class: "small", disabled: S.bai.length === n.bai.length, onclick: () => { S.bai = [...n.bai]; veLai(); } }, "Chọn hết"), el("button", { type: "button", class: "small", disabled: !S.bai.length, onclick: () => { S.bai = []; veLai(); } }, "Bỏ chọn hết")),
      el("div", { class: "gridp nho-chuyen" }, n.bai.map(id => { const on = S.bai.includes(id), a = D.bai.find(b => b.id === id); return el("button", { type: "button", class: "p chon" + (on ? " on" : ""), "aria-pressed": String(on), "data-id": id, onclick: () => { S.bai = n.bai.filter(i => i === id ? !on : S.bai.includes(i)); const cuon = khung.parentNode.scrollTop; veLai(); khung.parentNode.scrollTop = cuon; khung.querySelector('[data-id="' + id + '"]')?.focus({ preventScroll: true }); } }, a ? hinhBai(a) : hinh("", "Bài"), nhanLoai(loaiCua(chat, id)), el("span", { class: "p-body" }, el("b", {}, tenBai(chat, id)), a && el("span", { class: "muted" }, [a.uuDai, giaGon(a)].filter(Boolean).join(" · ")))); })),
      che("nhap", "Viết thành bản nháp", "Anh xem lại từng bài rồi bấm Bật lịch. Chưa bài nào lên Facebook."), che("chay", "Viết xong thì chạy lịch luôn", "Bot tự đăng lần lượt lên Facebook theo lịch, không hỏi lại từng bài."),
      el("p", { class: "note" }, (lich ? "Bài mới vào lịch “" + lich.ten + "”, đăng lúc " + lich.gio.join(", ") + "." : "Bot tạo lịch " + d.ten + " cho các bài này, giờ đăng theo lịch gần nhất; sửa được trước khi bật.") + " Bot viết lần lượt, mỗi bài khoảng 2 phút. Đóng trang vẫn chạy tiếp.")]);
    datNut();
  };
  doiNguon(); const cho = hoiLai("Chuyển chiến dịch cũ sang dịp mới", "Viết bản nháp", khung); veLai(); if (!await cho || !S.bai.length) return;
  const chay = S.che === "chay"; if (await luuLich({ lam: "chuyen", ma: "X" + Date.now().toString(36) + p2(Math.floor(Math.random() * 99)), rev: 0, chat, tu: S.tu, theme: S.theme, bai: S.bai, che: S.che }, () => false)) bao("Bot đang viết " + S.bai.length + " bài cho dịp mới. " + (chay ? "Viết xong lịch tự chạy." : "Viết xong anh xem lại rồi bật lịch."));
}
// Tiến độ của lượt chuyển nằm ngay trên thẻ lịch đích; xong thì còn lại các bài chờ duyệt và bài hỏng.
function hopTienDo(x) {
  const c = x.chuyen; if (!c || !c.dangViet && !["nhap", "chay", "dung"].includes(x.tt)) return false; const moi = nguonCua(x.chat)?.bai.filter(b => b.cd === x.ma && b.moi === "review") || [], tat = dangXoay || x.hong;
  if (!c.dangViet && !moi.length && !c.loi.length) return false;
  return el("div", { class: "box moi" }, el("p", {}, el("b", {}, c.dangViet ? "🔄 Đang viết " + c.tu + " thành " + x.the + ": xong " + c.so + "/" + c.tong + " bài" : "🔄 Đã chuyển " + c.so + "/" + c.tong + " bài " + c.tu + " sang " + x.the)),
    c.dangViet && el("progress", { max: String(c.tong), value: String(c.so), "aria-label": "Số bài đã viết xong" }), c.dangViet && el("p", { class: "note" }, (c.dang ? "Đang viết “" + tenBai(x.chat, c.dang) + "”. " : "") + (c.chay ? "Viết xong lịch tự chạy." : "Viết xong mới bật lịch được.") + " Đóng trang vẫn chạy tiếp."),
    moi.length > 0 && el("p", {}, moi.length + " bản nháp chờ xem: ", moi.slice(0, 12).map((b, i) => [i > 0 && ", ", el("a", { href: "#/dang-lai/" + b.id }, b.ten)]), moi.length > 12 && " và " + (moi.length - 12) + " bài nữa"),
    c.bia.length > 0 && el("p", { class: "note" }, c.bia.length + " bài bìa chưa trang trí được nên chưa vào lịch: ", c.bia.map((id, i) => [i > 0 && ", ", el("a", { href: "#/dang-lai/" + id }, tenBai(x.chat, id))]), ". Mở bài, bấm Đổi bìa rồi thêm vào lịch."),
    c.loi.length > 0 && [el("p", {}, el("b", {}, c.dangViet ? "Bài gặp lỗi, bot thử lại một lần:" : "Chưa viết được:")), el("ul", {}, c.loi.map(l => el("li", {}, l.ten + ": " + l.ly)))],
    el("div", { class: "actions" }, c.dangViet && el("button", { type: "button", class: "xau", disabled: tat, onclick: async () => { if (await hoiLai("Dừng viết tiếp?", "Dừng", el("p", {}, "Bài đã viết xong vẫn giữ nguyên. Các bài còn lại không viết nữa, khi cần thì chuyển lại."), { xau: true })) doiTrangThai(x, "thoi", "Đã dừng. Bài đã viết vẫn giữ nguyên."); } }, "Dừng viết tiếp"),
      !c.dangViet && c.loi.length > 0 && nguonCua(x.chat)?.chuyen?.some(d => d.the === x.the && d.nguon.some(n => n.the === c.tu)) && el("button", { type: "button", disabled: tat, onclick: () => hopChuyen(x.chat, x.theme, c.tu) }, "Viết lại bài lỗi")));
}
// Có lưới nào đang hiện thì mới hiện ô "Mỗi trang".
const coLuoi = () => goiYLai().length > 0 || XO.lich.some(x => x.bai.length && cuaToi(x.chat) && ["nhap", "chay", "dung"].includes(x.tt)), chuXep = x => CACH[(x.xep || "ac").split(":")[0]][0];
const CACH = { ac: ["Ảnh, clip xen kẽ", "Ảnh, clip, ảnh, clip… Hết một loại thì đăng tiếp loại còn lại."], aacc: ["2 ảnh rồi 2 clip", "Ảnh, ảnh, clip, clip… rồi lặp lại."], cu: ["Cũ nhất trước", "Bài lâu chưa đăng nhất lên trước, không phân ảnh hay clip."], ngau: ["Ngẫu nhiên", "Trộn thứ tự, vẫn tránh đăng sớm bài vừa đăng."], tay: ["Tự xếp", "Đúng thứ tự anh xếp ở mục Thứ tự xoay vòng, lặp lại y như vậy."] };
const theChip = t => t && el("span", { class: "the-sk" }, t);
function theNhap(x) {
  const viet = x.chuyen?.dangViet, tat = dangXoay || x.hong || viet, dem = nguonCua(x.chat)?.bai.filter(b => b.moi && x.bai.includes(b.id)).length || 0; // đang viết dở thì chưa bật, chưa sửa được
  return el("section", { class: "card lich-lai goi-y" }, el("div", { class: "actions" }, el("h2", {}, (x.chuyen ? "🔄 " : x.theme ? "💡 Gợi ý · " : "📝 ") + x.ten), theChip(x.the), el("span", { class: "chip s-prepare" }, "Bản nháp"), XO.nguon.length > 1 && el("span", { class: "muted" }, tenNguoi(x.chat))),
    el("p", {}, (x.bai.length ? x.bai.length + " bài, mỗi ngày " : "Mỗi ngày ") + x.gio.length + " lần: ", el("b", {}, x.gio.join(", ")), " · " + x.keoChu + (x.tongLuot ? " · " + x.tongLuot + " lượt" : "") + " · " + chuXep(x) + (x.bai.length ? " (" + demLoai(x.chat, x.bai) + ")" : "")), x.loi && !viet && el("p", { class: "box bad" }, x.loi), // đang viết thì lịch chưa có bài là chuyện thường
    el("p", { class: "note" }, "Chưa bật nên chưa bài nào tự đăng lại." + (x.theme ? " Bài mới đăng của dịp này tự vào lịch nháp." : "") + (dem ? " " + dem + " bài mới viết: tới lượt thì lên Page lần đầu, các vòng sau đăng lại như mọi bài." : "")), hopTienDo(x),
    el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: tat || Boolean(x.loi), onclick: async () => { if (await hoiLai("Bật lịch đăng lại?", "Bật lịch", [el("p", {}, "Bot sẽ tự đăng " + x.tongLuot + " lượt lên Facebook, không hỏi lại từng bài. Tạm dừng hoặc dừng hẳn lúc nào cũng được."), dsLuot(x.chat, x.sap, 8, false), nhacHop(x.nhac)])) doiTrangThai(x, "bat", "Đã bật lịch đăng lại.", { lich: cauLich(x) }); } }, "Bật lịch"),
      el("button", { type: "button", disabled: tat, onclick: () => moLich(x) }, "Xem và sửa"), el("button", { type: "button", class: "xau", disabled: dangXoay || x.hong, onclick: async () => { if (await hoiLai("Bỏ lịch nháp “" + x.ten + "”?", "Bỏ", el("p", {}, (viet ? "Bot dừng viết các bài còn lại. " : "") + "Các bài vẫn giữ nguyên. " + (x.theme ? "Bot không gợi ý lại dịp này nữa; khi cần thì tạo lịch bằng tay." : "")), { xau: true })) doiTrangThai(x, "huy", "Đã bỏ lịch nháp."); } }, x.theme && !x.chuyen ? "Bỏ gợi ý" : "Bỏ nháp")),
    luoiBai(x.ma, x.chat, x.bai));
}
const theDip = ({ chat, d }) => el("section", { class: "card lich-lai goi-y" }, el("div", { class: "actions" }, el("h2", {}, "💡 Gợi ý · " + d.ten), theChip(d.the), XO.nguon.length > 1 && el("span", { class: "muted" }, tenNguoi(chat))),
  el("p", {}, d.bai.length + " bài đã đăng của dịp này (" + demLoai(chat, d.bai) + "), chưa có lịch đăng lại. Dịp " + hanDip(d) + "."), el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: dangXoay, onclick: () => moLich(null, d.theme, chat) }, "Xem lịch gợi ý")), luoiBai(chat + d.the, chat, d.bai));
const hopBaiMoi = x => x.cho?.length > 0 && el("div", { class: "box moi" }, el("p", {}, el("b", {}, x.cho.length + " bài mới của " + x.the + " chưa có trong lịch")), luoiBai(x.ma + "cho", x.chat, x.cho, false), el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: dangXoay, onclick: () => doiTrangThai(x, "them", "Đã thêm vào lịch.", { bai: x.cho }) }, "Thêm vào lịch"), el("button", { type: "button", disabled: dangXoay, onclick: () => doiTrangThai(x, "khong", "Giữ lịch như cũ.", { bai: x.cho }) }, "Không thêm")));
// Bài đã đăng gom theo thẻ sự kiện; bấm một thẻ là mở Kho mẫu lọc sẵn.
function nhomThe() {
  const dem = new Map(); for (const b of fb().filter(b => b.tt === "posted" && !b.an && !laLai(b)).sort((a, b) => b.sua - a.sua)) if (b.the) dem.set(b.the, (dem.get(b.the) || 0) + 1);
  return dem.size > 0 && el("section", { class: "card" }, el("h2", {}, "Bài đã đăng theo sự kiện"), el("div", { class: "chips" }, [...dem].map(([k, n]) => el("a", { class: "tab", href: "#/kho", onclick: () => { loc["kho.nhom"] = "posted"; loc["kho.the"] = k; loc["kho.tim"] = ""; loc["kho.t"] = 0; } }, k + " · " + n + " bài"))), el("p", { class: "note" }, "Chỉ đếm bài gốc còn trong kho mẫu, không tính các lượt đăng lại và bài đã bỏ khỏi kho."));
}

// ===== Danh sách lịch =====
const dsLuot = (chat, sap, n = 6, link = true) => el("ul", { class: "luot" }, sap.slice(0, n).map(s => el("li", { class: s.id ? "" : "muted" }, el("b", {}, luc(s.t)), " ", s.id && [nhanLoai(loaiCua(chat, s.id), true), " "], s.id ? (link ? el("a", { href: "#/dang-lai/" + s.id }, tenBai(chat, s.id)) : tenBai(chat, s.id)) : "bỏ qua, không có bài phù hợp")), sap.length > n && el("li", { class: "muted" }, "và " + (sap.length - n) + " lượt nữa"));
const nhacHop = ds => ds.length > 0 && el("div", { class: "box alert" }, ds.map(t => el("p", {}, t)));
function theLich(x) {
  if (x.tt === "nhap") return theNhap(x); const con = ["chay", "dung"].includes(x.tt), tat = dangXoay || x.hong, lai = !con && !x.hong, sang = lai && x.sang && nguonCua(x.chat)?.chuyen?.some(d => d.theme === x.sang.theme && d.nguon.some(n => n.the === x.the)) ? x.sang : null, xong = x.log.filter(l => l.tt === "posted").length, KQ = { lo: "Lỡ giờ, không đăng", bo: "Bỏ qua, không có bài phù hợp", mat: "Không còn dòng bài" };
  return el("section", { class: "card lich-lai" }, el("div", { class: "actions" }, el("h2", {}, "🔁 " + x.ten), theChip(x.the), el("span", { class: "chip s-" + (TT_LICH[x.tt]?.[1] || "cancelled") }, TT_LICH[x.tt]?.[0] || x.tt), XO.nguon.length > 1 && el("span", { class: "muted" }, tenNguoi(x.chat))),
    el("p", {}, "Mỗi ngày " + x.gio.length + " lần: ", el("b", {}, x.gio.join(", ")), " · " + x.keoChu + (con && x.den ? " (hết " + luc(x.den) + ")" : "") + " · " + x.bai.length + " bài (" + demLoai(x.chat, x.bai) + ") · " + chuXep(x) + (xong ? " · đã đăng " + xong + " lượt" : "")),
    x.hong && el("p", { class: "box bad" }, "Dòng lịch này bị hỏng nên bot không chạy. Tạo lịch mới thay cho nó."), con && x.loi && el("p", { class: "box bad" }, x.loi), con && nhacHop(x.nhac), con && hopTienDo(x), con && !x.chuyen?.dangViet && hopBaiMoi(x),
    lai && x.loi && el("p", { class: "note" }, sang ? "Dịp đã qua nên các bài này không đăng lại nữa. Muốn có bài đăng tiếp thì chuyển chúng sang " + sang.ten + "." : "Chưa chạy lại được: " + x.loi + " Bấm Sửa lịch để đổi thời gian hoặc bài."),
    con && x.sap.length > 0 && [el("h3", { class: "nho" }, x.tt === "chay" ? "Sắp đăng, còn " + x.tongLuot + " lượt" : "Khi chạy tiếp sẽ đăng"), dsLuot(x.chat, x.sap, 4)],
    con && x.bai.length > 0 && el("details", { open: Boolean(XO.moDs[x.ma]), ontoggle: ev => { XO.moDs[x.ma] = ev.target.open; } }, el("summary", {}, "Các bài trong lịch · " + x.bai.length), luoiBai(x.ma, x.chat, x.bai)),
    x.log.length > 0 && el("details", {}, el("summary", {}, "Các lượt vừa qua"), el("ul", { class: "luot" }, x.log.map(l => el("li", {}, el("b", {}, luc(l.t)), " ", l.id && [nhanLoai(loaiCua(x.chat, l.id), true), " "], l.id && (l.dong ? el("a", { href: "#/dang-lai/" + l.dong }, tenBai(x.chat, l.id)) : tenBai(x.chat, l.id)), l.id && " · ", KQ[l.tt] || TT[l.tt]?.[0] || l.tt, l.link && [" · ", ngoai(l.link, "Xem trên Facebook")], l.ly.length > 0 && el("small", { class: "muted" }, " (" + l.ly.map(b => tenBai(x.chat, b.id) + ": " + b.ly).join("; ") + ")"))))),
    el("div", { class: "actions" }, x.tt === "chay" && el("button", { type: "button", disabled: tat, onclick: () => doiTrangThai(x, "dung", "Đã tạm dừng. Bot không đăng lại bài nào của lịch này cho tới khi bấm chạy tiếp.") }, "Tạm dừng"),
      sang && el("button", { type: "button", class: "primary", disabled: tat, onclick: () => hopChuyen(x.chat, sang.theme, x.the) }, "🔄 Chuyển sang " + sang.ten),
      !x.hong && x.tt !== "chay" && el("button", { type: "button", class: sang || lai && x.loi ? null : "primary", disabled: tat || lai && Boolean(x.loi), onclick: async () => { if (await hoiLai("Chạy tiếp lịch “" + x.ten + "”?", "Chạy tiếp", [el("p", {}, "Bot tự đăng lên Facebook theo lịch, không hỏi lại từng bài."), x.sap.length > 0 && dsLuot(x.chat, x.sap, 6, false)])) doiTrangThai(x, "chay", "Lịch đang chạy."); } }, x.tt === "dung" ? "Chạy tiếp" : "Chạy lại"),
      !x.hong && el("button", { type: "button", disabled: tat || x.chuyen?.dangViet, onclick: () => moLich(x) }, "Sửa lịch"), con && el("button", { type: "button", class: "xau", disabled: tat, onclick: async () => { if (await hoiLai("Dừng hẳn lịch “" + x.ten + "”?", "Dừng hẳn", el("p", {}, "Các bài đã lên Facebook vẫn giữ nguyên. Bot không đăng thêm bài nào của lịch này."), { xau: true })) doiTrangThai(x, "huy", "Đã dừng hẳn lịch."); } }, "Dừng hẳn")));
}
// Nói rõ đăng lại ở kênh nào và chạy ra sao, luôn hiện ở đầu màn.
const gioiThieuXoay = () => el("section", { class: "card gioi-thieu" }, el("h2", {}, "Màn này làm gì?"), el("dl", {}, [
  ["Đăng lại lên đâu", "Facebook, Page Opalina Pearl. Không đăng lên website opalina.vn hay kênh nào khác."],
  ["Đăng lại cái gì", "Bài ảnh và clip đã từng đăng trên Page này. Tới giờ, bot đăng thành một bài mới, giữ nguyên lời, ảnh và giá; bài cũ trên Page vẫn còn."],
  ["Để làm gì", "Giữ Page đều bài mỗi ngày mà không phải soạn mới, và đẩy lại bài của dịp lễ đang tới."],
  ["Cách dùng", "Bấm Tạo lịch đăng lại, chọn bài, chọn giờ (ví dụ 08:00 và 18:00) và chạy trong bao lâu. Xem trước các lượt rồi bấm Bật lịch. Lịch nháp chưa bật thì chưa đăng gì."],
  ["Hết dịp thì sao", "Bấm Chuyển sang dịp mới: bot viết lại các bài của dịp vừa hết cho dịp đang tới, giữ giá, ưu đãi, ảnh và clip, làm mới bìa và lời bài. Bài cũ trên Page không đổi."],
  ["Bot tự bỏ qua", "Bài đã hết ưu đãi, hết dịp, mẫu hết hàng hoặc giá trên website đã đổi. Tạm dừng hay sửa lịch lúc nào cũng được."]].flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)])));
function dungDs() {
  const c = $("nguoi").value, ds = XO.lich.filter(x => !c || x.chat === c), con = ds.filter(x => ["chay", "dung"].includes(x.tt)), nhap = ds.filter(x => x.tt === "nhap"), cu = ds.filter(x => !con.includes(x) && !nhap.includes(x)), chua = dipChua(), sang = canChuyen(), nguon = XO.nguon.find(n => cuaToi(n.chat) && n.chuyen?.length);
  return el("div", { class: "ds-lich", "data-nguoi": c }, gioiThieuXoay(), el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: dangXoay || !XO.nguon.length, onclick: () => moLich() }, "Tạo lịch đăng lại"), nguon && el("button", { type: "button", disabled: dangXoay, onclick: () => hopChuyen(nguon.chat) }, "🔄 Chuyển chiến dịch cũ"), dangXoay && el("span", { class: "muted" }, "Đang lưu…")),
    !XO.nguon.length ? trong("Chưa có bài nào đã đăng. Đăng bài đầu tiên xong thì tạo lịch được ở đây.") : [sang.map(theChuyen), nhap.map(theLich), chua.map(theDip), con.map(theLich)], XO.nguon.length > 0 && !con.length && !nhap.length && !chua.length && !sang.length && trong("Chưa có lịch nào đang chạy. Chọn bài đã đăng, giờ đăng và thời gian, bot sẽ tự đăng xoay vòng."),
    nhomThe(), cu.length > 0 && el("details", { class: "box" }, el("summary", {}, "Lịch cũ · " + cu.length), cu.map(theLich)));
}

// ===== Tạo và sửa lịch =====
const hanDip = d => d ? "hết " + ngay(d.den) : "";
function moLich(x, theme, cua) {
  const chat = x?.chat || cua || (nguonCua($("nguoi").value) || XO.nguon.reduce((a, b) => b.bai.length > a.bai.length ? b : a)).chat, G = nguonCua(chat), d = theme === undefined ? G.dip.find(d => !d.co) || G.dip[0] : G.dip.find(d => d.theme === theme), nhap = !x && d && XO.lich.find(l => l.tt === "nhap" && l.chat === chat && l.the === d.the); if (nhap) x = nhap; // dịp đã có lịch nháp thì mở nháp đó
  NV = x ? { ...banSao(cauLich(x)), ma: x.ma, rev: x.rev, nhap: x.tt === "nhap", tt: x.tt, goc: banSao(cauLich(x)) } : { nhap: true, ma: "X" + Date.now().toString(36) + p2(Math.floor(Math.random() * 99)), rev: 0, chat, ten: "", gio: ["08:00", "18:00"], theme: d?.theme || "", keo: d ? "dip" : "n:7", xep: "ac", bai: [...(d ? d.bai : nguonCua(chat).thuong)] };
  NV.tim = ""; NV.loc = "dip"; NV.t = 0; NV.thay = [...((x ? G.dip.find(d => d.theme === x.theme) : d)?.bai || []), ...G.bai.filter(b => b.moi && x && b.cd === x.ma).map(b => b.id)]; NV.thu = null; NV.doi = false; veLaiXoay(); scrollTo(0, 0); thuLich();
}
async function dongLich() { if (NV?.doi && !await hoiLai("Bỏ lịch đang soạn?", "Bỏ", el("p", {}, "Phần vừa chọn chưa được lưu."), { xau: true })) return; NV = null; veLaiXoay(); }
const guiLich = () => { const { gio, keo, bai, theme, ten, chat, xep } = NV; return { gio, keo, bai, theme, ten, chat, xep, ...(NV.nhap ? { bo: NV.thay.filter(i => !bai.includes(i)) } : {}) }; }; // bo: bài của dịp đã hiện mà không chọn, bot không gợi ý lại
// Tính thử sau mỗi lần đổi, đợi ngừng tay một chút. Trả lời về trễ của lần trước thì bỏ.
function thuLich(cho = 0) {
  clearTimeout(thuLich.t); if (!NV) return; const nay = NV, so = nay.lanThu = (nay.lanThu || 0) + 1; nay.dangThu = true; veThu();
  thuLich.t = setTimeout(async () => {
    let r; try { r = await gui("xoay", { lam: "thu", ma: nay.rev && !nay.nhap ? nay.ma : "", lich: guiLich() }); } catch (e) { r = { loi: e.message === "lich_sai" ? e.data.chu || loiChu(e) : loiChu(e) }; }
    if (NV === nay && nay.lanThu === so) { nay.thu = r; nay.dangThu = false; if (r.bai && nay.xep !== "tay" && giong([...r.bai].sort(), [...nay.bai].sort()) && !giong(r.bai, nay.bai)) { nay.bai = [...r.bai]; $("xo-thu-tu")?.veLai(); danhSo(); } veThu(); } // bot vừa xếp lại thứ tự
  }, cho);
}
// Số thứ tự trên các thẻ đang hiện: đổi tại chỗ, không dựng lại ảnh.
function danhSo() { for (const o of document.querySelectorAll("#xo-bai .p.chon")) { const s = o.querySelector(".so-thu"), i = NV.bai.indexOf(o.id.slice(5)); if (s && i >= 0) s.textContent = String(i + 1); } }
async function luuNhap() {
  const nv = NV; if (await luuLich({ lam: "nhap", ma: nv.ma, rev: nv.rev, lich: guiLich() }, x => cungLich(x, nv.goc))) { NV = null; veLaiXoay(); bao("Đã lưu lịch nháp. Bot chưa đăng gì cho tới khi bật."); }
  else { const x = XO.lich.find(l => l.ma === nv.ma); if (nv.rev && x && x.rev !== nv.rev) moLich(x); }
}
async function luuNV() {
  const sua = !NV.nhap, r = NV.thu; if (!r || r.loi || NV.dangThu) return;
  const nghi = sua && NV.tt !== "chay"; // lịch tạm dừng hoặc đã xong: lưu xong vẫn đứng yên
  if (!await hoiLai(sua ? "Lưu thay đổi của lịch?" : "Bật lịch đăng lại?", sua ? "Lưu" : "Bật lịch", [el("p", {}, (nghi ? "Lưu xong bot chưa đăng gì, bấm " + (NV.tt === "dung" ? "Chạy tiếp" : "Chạy lại") + " thì mới đăng: " : "Bot sẽ tự đăng ") + r.tongLuot + " lượt lên Facebook, đến " + luc(r.den) + ", không hỏi lại từng bài. Bài giữ nguyên bìa, giá và lời văn. Tạm dừng hoặc dừng hẳn lúc nào cũng được."), dsLuot(NV.chat, r.sap, 8, false), nhacHop(r.nhac)])) return;
  const nv = NV, goc = nv.goc; if (await luuLich({ lam: sua ? "doi" : "bat", ma: nv.ma, rev: nv.rev, lich: guiLich() }, x => cungLich(x, goc))) { NV = null; veLaiXoay(); bao(sua ? "Đã lưu lịch." : "Đã bật lịch đăng lại."); }
  else if (nv.rev) { const x = XO.lich.find(l => l.ma === nv.ma); if (!x || !["nhap", "chay", "dung", nv.tt].includes(x.tt)) { NV = null; veLaiXoay(); } else if (x.rev !== nv.rev) moLich(x); }
}
function veThu() {
  const o = $("xo-thu"); if (!o || !NV) return; const r = NV.thu, sua = !NV.nhap, dung = sua && NV.tt !== "chay";
  o.classList.toggle("cho", Boolean(NV.dangThu));
  o.replaceChildren(...[el("h2", {}, "Bot sẽ đăng"), !r ? el("p", { class: "note" }, "Đang tính…") : r.loi ? el("p", { class: "box bad" }, r.loi) : [el("p", {}, el("b", {}, r.tongLuot + " lượt"), " đến " + luc(r.den)), dsLuot(NV.chat, r.sap, 10), nhacHop(r.nhac)],
    el("div", { class: "actions" }, el("button", { type: "button", class: "primary", disabled: Boolean(!r || r.loi || NV.dangThu || dangXoay), onclick: luuNV }, dangXoay ? "Đang lưu…" : sua ? "Lưu thay đổi" : "Bật lịch"), !sua && el("button", { type: "button", disabled: Boolean(!NV.bai.length || dangXoay), onclick: luuNhap }, "Lưu nháp"), el("button", { type: "button", disabled: dangXoay, onclick: dongLich }, "Thôi")), dung && el("p", { class: "note" }, NV.tt === "dung" ? "Lịch đang tạm dừng: lưu xong vẫn dừng, bấm Chạy tiếp để đăng." : "Lịch đã xong: lưu xong vẫn đứng yên, bấm Chạy lại để đăng.")].flat().filter(Boolean));
}
function dungForm() {
  const N = NV, G = nguonCua(N.chat), o = (id, ten, dung) => { const s = el("section", { class: "card", id }), veLai = () => s.replaceChildren(el("h2", {}, ten), ...[dung(veLai)].flat(9).filter(Boolean)); s.veLai = veLai; veLai(); return s; }, doi = (cho = 500) => { N.doi = true; thuLich(cho); };
  const veO = (...ids) => ids.forEach(i => $(i)?.veLai()), dip = k => G.dip.find(d => d.theme === k);
  const chonDip = k => { const d = dip(k); if (N.nhap && k !== N.theme && (N.rev || XO.lich.some(l => l.tt === "nhap" && l.chat === N.chat && l.theme === k))) return moLich(null, k, N.chat); N.thay = d?.bai || []; N.theme = k; N.keo = d ? "dip" : N.keo === "dip" ? "n:7" : N.keo; N.bai = [...(d ? d.bai : G.thuong)]; N.loc = "dip"; N.t = 0; veO("xo-dip", "xo-gio", "xo-keo", "xo-bai", "xo-thu-tu"); doi(0); };
  const MAU = [["1 lần", ["20:00"]], ["2 lần", ["08:00", "18:00"]], ["3 lần", ["08:00", "12:00", "20:00"]], ...(XO.gioDang.length ? [["Theo Cài đặt", XO.gioDang.slice(0, 6)]] : [])].map(([t, g]) => [t, [...g].sort()]);
  const trai = el("div", {},
    o("xo-dip", "Dịp", () => [XO.nguon.length > 1 && !N.rev && el("label", {}, "Bài của", el("select", { onchange: ev => { N.chat = ev.target.value; const d = nguonCua(N.chat).dip[0]; N.theme = d?.theme || ""; N.keo = d ? "dip" : "n:7"; N.bai = [...(d ? d.bai : nguonCua(N.chat).thuong)]; N.thay = d?.bai || []; N.doi = true; veLaiXoay(); thuLich(); } }, XO.nguon.map(n => el("option", { value: n.chat, selected: n.chat === N.chat }, tenNguoi(n.chat) + " · " + n.bai.filter(b => !b.moi).length + " bài")))),
      el("div", { class: "chips" }, [...G.dip.map(d => [d.theme, d.ten + " · " + d.so + " bài · " + hanDip(d)]), ...(N.theme && !dip(N.theme) ? [[N.theme, "Dịp đã qua"]] : []), ["", "Không theo dịp"]].map(([k, t]) => el("button", { type: "button", class: "tab" + (k === N.theme ? " on" : ""), "aria-pressed": String(k === N.theme), onclick: () => chonDip(k) }, t))), el("p", { class: "note" }, "Chọn dịp thì trang tự tích các bài đã đăng của dịp đó. Mẫu đăng nhiều lần chỉ lấy bản mới nhất." + (N.nhap && N.theme ? " Khi còn là nháp, bài mới đăng của dịp tự vào đây." : ""))]),
    o("xo-gio", "Giờ đăng mỗi ngày", veLai => [el("div", { class: "chips" }, MAU.map(([t, g]) => el("button", { type: "button", class: "tab" + (giong(g, [...N.gio].sort()) ? " on" : ""), onclick: () => { N.gio = [...g]; veLai(); doi(0); } }, t + ": " + g.join(", ")))),
      el("div", { class: "hang gio" }, N.gio.map((g, i) => el("span", {}, el("input", { type: "time", value: g, "aria-label": "Giờ đăng lại " + (i + 1), onchange: ev => { if (ev.target.value) { N.gio[i] = ev.target.value; doi(0); } } }), N.gio.length > 1 && nutNho("Bỏ", "Bỏ giờ " + g, () => { N.gio.splice(i, 1); veLai(); doi(0); }))), N.gio.length < 6 && el("button", { type: "button", onclick: () => { N.gio.push(["08:00", "12:00", "18:00", "20:00", "10:00", "15:00", "21:30"].find(g => !N.gio.includes(g))); veLai(); doi(0); } }, "Thêm giờ"))]),
    o("xo-keo", "Đăng trong bao lâu", veLai => { const d = dip(N.theme), k = N.keo.split(":")[0], dat = v => { N.keo = v; veLai(); doi(0); }, r = (loai, chu, con, v) => el("label", { class: "check" }, el("input", { type: "radio", name: "xo-keo", checked: k === loai, onchange: () => dat(v) }), chu, k === loai && con);
      return [d && r("dip", "Trong sự kiện: đến hết dịp " + d.ten + " (" + ngay(d.den) + ")", null, "dip"),
        r("n", "Trong số ngày:", el("input", { type: "number", min: "1", max: "60", class: "so-ngay", "aria-label": "Số ngày", value: N.keo.slice(2), oninput: ev => { N.keo = "n:" + (Number(ev.target.value) || 0); doi(); } }), "n:7"),
        r("ngay", "Đến hết ngày:", el("input", { type: "date", class: "den-ngay", "aria-label": "Đến hết ngày", min: ngayMa(Date.now()), max: ngayMa(Date.now() + 60 * NGAY), value: N.keo.slice(5), onchange: ev => { if (ev.target.value) { N.keo = "ngay:" + ev.target.value; doi(0); } } }), "ngay:" + ngayMa(Date.now() + 6 * NGAY))]; }),
    o("xo-xep", "Cách xoay vòng", veLai => { const on = N.xep.split(":")[0], dat = k => { N.xep = k === "ngau" ? "ngau:" + Math.floor(Math.random() * 1e6) : k; veLai(); veO("xo-thu-tu"); doi(0); };
      return [tabs(Object.entries(CACH).map(([k, [t]]) => [k, t]), on, dat), el("p", { class: "note" }, CACH[on][1]), on === "ngau" && el("div", { class: "actions" }, el("button", { type: "button", onclick: () => dat("ngau") }, "Trộn lại")),
        on !== "tay" && el("p", { class: "note" }, "Mỗi vòng mỗi bài đăng đúng một lần nên các lần đăng lại cách nhau đều. Bài lâu chưa đăng lên trước, bài vừa đăng không bị đăng lại sớm.")]; }),
    o("xo-bai", "Chọn bài đã đăng", veLai => {
      const theN = dip(N.theme)?.the, bai = G.bai.filter(b => !b.moi || b.cd === N.ma || N.bai.includes(b.id)), hop = bai.filter(b => (N.loc === "het" || N.loc === "chon" && N.bai.includes(b.id) || N.loc === "dip" && ((N.theme ? theN && b.the === theN : !b.dip) || N.bai.includes(b.id))) && (!N.tim || gap(b.ten + " " + b.id + " " + b.the).includes(gap(N.tim)))).sort((x, y) => N.loc === "chon" ? N.bai.indexOf(x.id) - N.bai.indexOf(y.id) : 0), macDinh = dip(N.theme)?.bai || (N.theme ? [] : G.thuong);
      const bam = id => { const i = N.bai.indexOf(id); if (i >= 0) N.bai.splice(i, 1); else if (N.bai.length >= 40) return bao("Mỗi lịch tối đa 40 bài.", true); else N.bai.push(id); veO("xo-bai", "xo-thu-tu"); $("xo-b-" + id)?.focus(); doi(); }, anh = id => D.bai.find(b => b.id === id);
      let cho; const tim = el("input", { type: "search", id: "xo-tim", placeholder: "Tìm tên mẫu…", "aria-label": "Tìm tên mẫu", value: N.tim, oninput: ev => { N.tim = ev.target.value; N.t = 0; clearTimeout(cho); cho = setTimeout(() => { const c = $("xo-tim").selectionStart; veLai(); $("xo-tim").focus(); $("xo-tim").setSelectionRange(c, c); }, 220); } });
      const { hien, thanh } = phanTrang(hop, N.t, t => { N.t = t; veLai(); lenDau($("xo-bai")); });
      return [tabs([["dip", N.theme ? "Bài của dịp" : "Bài không theo dịp"], ["het", "Mọi bài đã đăng", bai.length], ["chon", "Đang chọn", N.bai.length]], N.loc, k => { N.loc = k; N.t = 0; veLai(); }), el("div", { class: "toolbar" }, tim, el("button", { type: "button", disabled: !macDinh.length, onclick: () => { N.bai = [...new Set([...N.bai, ...macDinh])].slice(0, 40); veO("xo-bai", "xo-thu-tu"); doi(0); } }, "Chọn hết"), el("button", { type: "button", disabled: !N.bai.length, onclick: () => { N.bai = []; veO("xo-bai", "xo-thu-tu"); doi(0); } }, "Bỏ chọn hết")),
        hop.length ? el("div", { class: "gridp" }, hien.map(b => { const i = N.bai.indexOf(b.id), a = anh(b.id); return el("button", { type: "button", id: "xo-b-" + b.id, class: "p chon" + (i >= 0 ? " on" : "") + (b.ly ? " mo" : ""), "aria-pressed": String(i >= 0), disabled: Boolean(b.ly) && i < 0, onclick: () => bam(b.id) }, a ? hinhBai(a) : hinh("", b.clip ? "Clip" : "Bài"), nhanLoai(b.loai || (b.clip ? "clip" : "ảnh")), i >= 0 && el("span", { class: "so-thu" }, String(i + 1)),
          thanBai(b, a, b.moi && el("span", { class: "chip s-prepare" }, chuBai(b)), b.the && b.the !== theN && theChip(b.the), b.ly && el("small", { class: "ly" }, (b.moi ? "Chưa đăng được: " : "Không đăng lại được: ") + b.ly))); })) : trong("Không có bài nào ở mục này."),
        thanh];
    }));
  const phai = el("div", { class: "cot-phai" }, el("section", { class: "card", id: "xo-thu", "aria-live": "polite" }),
    o("xo-thu-tu", "Thứ tự xoay vòng", veLai => { const dich = (i, d) => { const [x] = N.bai.splice(i, 1); N.bai.splice(i + d, 0, x); if (N.xep !== "tay") { N.xep = "tay"; veO("xo-xep"); } veO("xo-thu-tu"); danhSo(); doi(); }; return N.bai.length ? [N.xep !== "tay" && el("p", { class: "note" }, "Bot xếp theo “" + chuXep(N) + "”. Bấm mũi tên để tự xếp."), el("ol", { class: "thu-tu" }, N.bai.map((id, i) => el("li", {}, el("span", {}, nhanLoai(loaiCua(N.chat, id), true), " ", tenBai(N.chat, id)), nutNho("↑", "Đưa " + tenBai(N.chat, id) + " lên", () => dich(i, -1), i === 0), nutNho("↓", "Đưa " + tenBai(N.chat, id) + " xuống", () => dich(i, 1), i === N.bai.length - 1))))] : el("p", { class: "note" }, "Chưa chọn bài nào."); }),
    el("section", { class: "card" }, el("label", {}, "Tên lịch (không bắt buộc)", el("input", { value: N.ten, maxlength: "40", placeholder: dip(N.theme)?.ten || "Đăng lại bài cũ", oninput: ev => { N.ten = ev.target.value; N.doi = true; } })), el("p", { class: "note" }, "Tới lượt nào bot kiểm lại lượt đó: bài hết ưu đãi, hết dịp, hết hàng hoặc đã đổi giá trên web thì bỏ qua, lấy bài kế tiếp và nhắn Telegram lý do.")));
  return el("div", {}, el("h2", { class: "dau-form" }, N.rev ? (N.nhap ? "Lịch nháp “" : "Sửa lịch “") + N.goc.ten + "”" : "Lịch đăng lại mới"), el("div", { class: "soan" }, trai, phai));
}
function veXoay() {
  if (!XO.mo) return [trong(XO.loi || (XO.biet ? "Màn này đang tắt trên n8n. Trên bot Telegram, gõ /xoay." : "Đang tải…"))];
  if (NV && !nguonCua(NV.chat)) NV = null;
  if (!NV && manXoay && manXoay.dataset.nguoi !== $("nguoi").value) manXoay = null; if (manXoay && manXoay.coBai !== daCo) manXoay = null; // tên và ảnh bài tới sau thì dựng lại
  if (!manXoay) { manXoay = Object.assign(NV ? dungForm() : dungDs(), { coBai: daCo }); if (NV) queueMicrotask(veThu); }
  return [manXoay];
}
