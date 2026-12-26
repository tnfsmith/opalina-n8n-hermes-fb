// Màn Soạn bài mới: chọn ảnh, clip trên máy, xếp thứ tự, ghi mô tả rồi mới tải lên một lượt. Bộ gửi từ Telegram cũng nằm ở đây để soạn tiếp trên web.
// Dùng chung hàm của app.js, nut.js và md5.js; ngoài hàm chỉ có hằng và biến trạng thái.
"use strict";
const SO = { biet: false, mo: false, tai: false, bo: [], lenh: [], chats: [], han: { anh: 10, clip: 1, mo_ta: 1500, loai: {} }, loi: "" };
let TEP = [], boChon = null, maBo = "", dangGui = false, manSoan = null; // TEP: tệp đã chọn; boChon: bộ đang chờ được mở ra soạn; maBo: mã của lần bấm, giữ nguyên khi thử lại vì rớt mạng
const CANH = 2560, NANG = 4e6; // ảnh to hơn mức này được thu lại trên máy: Facebook hiện tối đa 2048 px, và AI chỉ xem được ảnh nhẹ

const nutSoanMoi = () => { $("soan-moi").hidden = !SO.mo || man === "soan"; };
async function hoiSoan() {
  const dau = () => SO.mo + "|" + SO.bo.map(b => b.id + b.tt).join(), cu = dau();
  try { Object.assign(SO, { mo: false, tai: false }, await api("soan"), { biet: true, loi: "" }); } catch (e) { SO.loi = loiChu(e); if (!SO.biet) return; }
  nutSoanMoi();
  for (const l of SO.lenh) if (l.tt === "cho") theoBo(l.ma, SO.lenh.find(x => x.ma === l.ma).viec + " · bộ #" + l.bo, l.luc);
  if (cu !== dau() && !$("app").hidden) ve(); else if (man === "soan") veBo();
}
async function theoBo(ma, chu, tu = Date.now()) {
  if (CHAY.has(ma)) return; CHAY.set(ma, { href: "#/soan", viec: chu, luc: tu }); veChay();
  for (;;) {
    await new Promise(r => setTimeout(r, Date.now() - tu < 60e3 ? 4000 : 8000));
    if ($("app").hidden) break;
    let v; try { v = await api("soan"); } catch (e) { if (e.message === "unauthorized") break; continue; }
    const k = v.lenh?.find(x => x.ma === ma); if (k?.tt === "cho" || !k && Date.now() - tu < 60e3) continue;
    CHAY.delete(ma); veChay(); if (!k) break;
    const ok = k.tt === "xong", dong1 = k.chu.split("\n").find(Boolean) || "";
    bao(ok ? (k.act === "c" ? "Đã soạn xong" + (k.arg === "split" ? " hai bài, duyệt riêng từng bài." : ". Xem bản nháp rồi duyệt.") : dong1) : (k.tt === "mat" ? "Chưa rõ kết quả: " : "Chưa làm được: ") + dong1, !ok);
    await tai(true); await hoiSoan();
    if (ok && k.act === "c" && k.bai && man === "soan" && $("ngan").hidden && $("hop").hidden && !TEP.length && !boChon) location.hash = "#/bai-viet/" + k.bai;
    return;
  }
  CHAY.delete(ma); veChay();
}

// ===== Chọn tệp =====
async function loaiTep(f) {
  const b = new Uint8Array(await f.slice(0, 16).arrayBuffer()), s = String.fromCharCode(...b);
  if (b[0] === 0xff && b[1] === 0xd8) return "jpg"; if (s.startsWith("\x89PNG")) return "png"; if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "webp";
  if (s.slice(4, 8) === "ftyp") { const h = s.slice(8, 12); return /^(heic|heix|hevc|heim|heis|mif1|msf1|avif)/.test(h) ? "heic" : h === "qt  " ? "mov" : "mp4"; }
  return "";
}
const veLai = (anh, w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(anh, 0, 0, c.width, c.height); return c; };
async function docTep(f) {
  const duoi = await loaiTep(f), mb = f.size / 1e6;
  if (!duoi) throw new Error(f.name + ": chỉ nhận ảnh JPG, PNG, WebP, HEIC và clip MP4, MOV.");
  if (["mp4", "mov"].includes(duoi)) {
    const max = SO.han.loai[duoi]?.toi_da || 99e6; if (f.size > max) throw new Error(f.name + " nặng " + Math.round(mb) + " MB. Clip tối đa " + Math.round(max / 1e6) + " MB, cắt ngắn hoặc nén lại rồi chọn.");
    return { f, kind: "video", duoi, url: URL.createObjectURL(f) };
  }
  let anh; try { anh = await createImageBitmap(f); } catch { throw new Error(f.name + (duoi === "heic" ? ": trình duyệt này không mở được ảnh HEIC. Chọn ảnh từ iPhone, hoặc đổi sang JPG." : ": ảnh hỏng, không mở được.")); }
  const dai = Math.max(anh.width, anh.height), r = { f, kind: "photo", duoi, w: anh.width, h: anh.height };
  if (duoi === "heic" || dai > CANH || f.size > NANG) {
    const t = Math.min(1, CANH / dai), b = await new Promise(x => veLai(anh, anh.width * t, anh.height * t).toBlob(x, "image/jpeg", .92));
    if (!b) throw new Error(f.name + ": không thu nhỏ được ảnh này."); r.f = b; r.duoi = "jpg"; r.w = Math.round(anh.width * t); r.h = Math.round(anh.height * t);
  }
  const t = Math.min(1, 360 / dai); r.url = URL.createObjectURL(await new Promise(x => veLai(anh, anh.width * t, anh.height * t).toBlob(x, "image/jpeg", .8))); anh.close(); return r;
}
async function themTep(ds) {
  if (dangGui || boChon) return; const loi = []; const o = $("so-tep"); o.classList.add("cho");
  for (const f of ds) {
    const ma = [f.name, f.size, f.lastModified].join("|"); if (TEP.some(t => t.ma === ma)) continue;
    try { const t = await docTep(f); if (TEP.filter(x => x.kind === t.kind).length >= (t.kind === "photo" ? SO.han.anh : SO.han.clip)) { URL.revokeObjectURL(t.url); loi.push(t.kind === "photo" ? "Mỗi bộ tối đa " + SO.han.anh + " ảnh." : "Mỗi bộ chỉ một clip."); continue; } TEP.push({ ...t, ma, ten: f.name }); maBo = ""; }
    catch (e) { loi.push(e.message); }
    veTep();
  }
  o.classList.remove("cho"); if (loi.length) bao([...new Set(loi)].slice(0, 3).join(" "), true);
}
const boTep = t => { URL.revokeObjectURL(t.url); TEP = TEP.filter(x => x !== t); maBo = ""; veTep(); };
const doiCho = (t, d) => { const i = TEP.indexOf(t), j = i + d; if (j < 0 || j >= TEP.length) return; TEP.splice(i, 1); TEP.splice(j, 0, t); maBo = ""; veTep(); document.querySelector(`[data-tep="${CSS.escape(t.ma)}"] [data-d="${d}"]:not(:disabled)`)?.focus(); };
const dem = (ds, k) => ds.filter(t => t.kind === k).length, demChu = ds => [dem(ds, "photo") && dem(ds, "photo") + " ảnh", dem(ds, "video") && dem(ds, "video") + " clip"].filter(Boolean).join(", ");

// ===== Biểu mẫu =====
const DIP_CHON = () => [["", "Bot chọn theo mô tả và lịch"], ["light", "Không theo dịp nào"], ["auto", "Dịp gần nhất trên lịch"]];
function dungMan() {
  const f = el("form", { id: "so-form", onsubmit: ev => { ev.preventDefault(); guiBo("c"); }, oninput: () => { maBo = ""; goiYGia(f); veNut(); } },
    el("label", { class: "tha", id: "so-tha" }, el("input", { type: "file", id: "so-chon", multiple: true, accept: "image/jpeg,image/png,image/webp,image/heic,video/mp4,video/quicktime", class: "an-nhin", onchange: ev => { const ds = [...ev.target.files]; ev.target.value = ""; themTep(ds); } }), el("b", {}, "Thả ảnh, clip vào đây hoặc bấm để chọn"), el("small", { class: "muted" }, "Tối đa " + SO.han.anh + " ảnh và " + SO.han.clip + " clip dưới 100 MB. Ảnh đầu tiên được dùng dựng bìa.")),
    el("div", { id: "so-tep", class: "luoi-tep" }),
    el("fieldset", { id: "so-o" },
      el("label", {}, el("span", {}, "Mô tả mẫu"), el("textarea", { name: "moTa", rows: "4", maxlength: String(SO.han.mo_ta), placeholder: "Tên mẫu, chất liệu, loại đá, kích thước, tặng ai. Ví dụ: nhẫn garnet đỏ 7 li, bạc S925 xi bạch kim, quà cho bạn gái" }), el("small", { class: "muted", id: "so-co" })),
      khungGia({}), el("p", { class: "note", id: "so-gia-web", hidden: true }), el("div", { class: "luoi-nhap" }, el("label", {}, "Dịp", el("select", { name: "dip", id: "so-dip" })), el("label", { id: "so-chat-o" }, "Bài thuộc tài khoản Telegram", el("select", { name: "chat", id: "so-chat", onchange: ev => giu.ghi("soan.chat", ev.target.value) }))),
      el("div", { id: "so-cach", class: "cach", role: "radiogroup", "aria-label": "Có cả ảnh và clip, soạn thế nào" }, [["split", "Tách hai bài", "Một bài ảnh, một bài video, duyệt riêng"], ["photo", "Chỉ bài ảnh", "Clip không dùng"], ["video", "Chỉ bài video", "Ảnh không đăng"]].map(([k, t, n]) => el("label", { class: "check" }, el("input", { type: "radio", name: "cach", value: k, checked: k === "split" }), el("span", {}, el("b", {}, t), el("small", { class: "muted" }, n)))))),
    el("div", { id: "so-tien", class: "tien-do", role: "status", hidden: true }), el("div", { class: "actions", id: "so-nut" }));
  const o = f.querySelector("#so-tha");
  for (const e of ["dragenter", "dragover"]) f.addEventListener(e, ev => { ev.preventDefault(); o.classList.add("keo"); });
  for (const e of ["dragleave", "drop"]) f.addEventListener(e, ev => { ev.preventDefault(); if (e === "drop" || !f.contains(ev.relatedTarget)) o.classList.remove("keo"); });
  f.addEventListener("drop", ev => themTep([...ev.dataTransfer.files]));
  return el("div", { class: "soan" }, el("section", { class: "card" }, el("h2", { id: "so-ten" }), f), el("section", { class: "card" }, el("h2", {}, "Bộ đang chờ soạn"), el("div", { id: "so-bo", class: "ds-bo" })));
}
function veSoan() {
  if (!SO.mo) { manSoan = manSoan && (TEP.length || dangGui) ? manSoan : null; if (!manSoan) return [trong(SO.loi || (SO.biet ? "Màn này đang tắt trên n8n. Bộ ảnh gửi qua Telegram vẫn soạn như thường." : "Đang tải…"))]; }
  const moi = !manSoan; manSoan ??= dungMan(); if (!manSoan.isConnected) queueMicrotask(() => { if (manSoan?.isConnected) { veO(); veTep(); veBo(); } }); else { veO(); veBo(); }
  if (moi) maBo = ""; return [manSoan];
}
function veO() {
  const d = $("so-dip"), c = $("so-chat"), v = d.value, cu = c.value || giu.doc("soan.chat", ""), dip = [...new Map([...dipToi().map(o => [o.theme, o.ten + " (" + ngayDip(o).slice(0, 5) + ")"]), ...DIP.kieu.filter(k => k.theme !== "light").map(k => [k.theme, k.ten])].reverse())].reverse();
  const co = new Set(DIP.kieu.map(k => k.theme)); // chỉ dịp bot có bộ trang trí
  d.replaceChildren(...DIP_CHON().map(([k, t]) => el("option", { value: k }, t)), el("optgroup", { label: "Theo dịp" }, dip.filter(([k]) => co.has(k)).map(([k, t]) => el("option", { value: k }, t)))); d.value = v; if (d.selectedIndex < 0) d.value = "";
  c.replaceChildren(...(SO.chats.length > 1 ? [el("option", { value: "" }, "Chọn tài khoản…")] : []), ...SO.chats.map(x => el("option", { value: x }, tenNguoi(x)))); c.value = SO.chats.includes(cu) ? cu : SO.chats.length === 1 ? SO.chats[0] : "";
  $("so-chat-o").hidden = SO.chats.length < 2 || Boolean(boChon);
}
function veTep() {
  if (!manSoan?.isConnected) return;
  const cu = boChon?.tep, ds = cu || TEP; $("so-ten").textContent = boChon ? "Soạn bộ #" + boChon.id : "Bộ mới"; $("so-tha").hidden = Boolean(boChon) || !SO.tai;
  let nhat = ds.find(t => t.kind === "photo");
  $("so-tep").replaceChildren(...(!SO.tai && !boChon ? [el("p", { class: "note" }, "Chưa tải được ảnh từ web vì Cloudflare chưa có khóa ghi kho ảnh (R2_GHI_ACCESS_KEY_ID, R2_GHI_SECRET_ACCESS_KEY). Bộ gửi từ Telegram vẫn soạn được ở mục bên dưới.")] : []), ...ds.map((t, i) => el("figure", { class: "tep", "data-tep": t.ma },
    cu ? (t.kind === "video" ? el("video", { src: anhUrl(t.key), preload: "metadata", muted: true }) : hinh(t.key)) : t.kind === "video" ? el("video", { src: t.url, preload: "metadata", muted: true, playsinline: true }) : el("img", { src: t.url, alt: t.ten }),
    t.kind === "video" ? el("span", { class: "tag" }, "Clip") : t === nhat && el("span", { class: "tag" }, "Ảnh đầu"), !cu && el("i", { class: "vach", id: "vach-" + i }),
    !cu && !dangGui && el("figcaption", {}, el("button", { type: "button", class: "small", "data-d": "-1", disabled: i === 0, "aria-label": "Đưa " + t.ten + " lên trước", onclick: () => doiCho(t, -1) }, "‹"), el("button", { type: "button", class: "small", "aria-label": "Bỏ " + t.ten, onclick: () => boTep(t) }, "Bỏ"), el("button", { type: "button", class: "small", "data-d": "1", disabled: i === ds.length - 1, "aria-label": "Đưa " + t.ten + " ra sau", onclick: () => doiCho(t, 1) }, "›")))));
  const hai = dem(ds, "photo") && dem(ds, "video"); $("so-cach").hidden = !hai;
  $("so-co").textContent = boChon?.chu.length ? "Đã có: " + boChon.chu.join(" · ") + (boChon.thieu ? "" : ". Chỉ cần ghi thêm nếu muốn đổi.") : "";
  const gw = chuGiaWeb(boChon); $("so-gia-web").textContent = gw; $("so-gia-web").hidden = !gw; veNut();
}
// Bộ lấy từ opalina.vn (khóa ảnh …/sp<số sản phẩm>-<số ảnh>): giá và mức giảm đã có trên web nên không bắt gõ lại.
function chuGiaWeb(b) {
  const id = Number(/\/sp(\d+)-\d+\.\w+$/.exec(b?.tep[0]?.key || "")?.[1]), p = id && SPW.sp.find(x => x.id === id); if (!id) return "";
  return (p?.gia ? "Đang bán trên opalina.vn: " + giaSpW(p) + ". " : "Mẫu này lấy từ opalina.vn. ") + "Để trống các ô giá thì bài và bìa lấy đúng giá, mức giảm trên web. Chỉ gõ khi muốn ghi khác.";
}
function veNut() {
  if (!manSoan?.isConnected) return; const ds = boChon?.tep || TEP;
  $("so-o").disabled = dangGui; $("so-chon").disabled = dangGui;
  $("so-nut").replaceChildren(...[el("button", { class: "primary", disabled: dangGui || !ds.length }, "Soạn bài"),
    !boChon && el("button", { type: "button", disabled: dangGui || !ds.length, onclick: () => guiBo("mb") }, "Gửi sang Telegram để soạn sau"), boChon && el("button", { type: "button", disabled: dangGui, onclick: () => chonBo(null) }, "Thôi"),
    !boChon && ds.length > 0 && !dangGui && el("button", { type: "button", class: "link", onclick: () => { for (const t of [...TEP]) boTep(t); } }, "Bỏ hết"), ds.length > 0 && el("span", { class: "muted" }, demChu(ds))].filter(Boolean));
}
function chonBo(b) { if (b && TEP.length) return bao("Đang có ảnh chọn dở ở Bộ mới. Gửi hoặc bấm Bỏ hết trước.", true); boChon = b; maBo = ""; $("so-form").reset(); goiYGia($("so-form")); veO(); veTep(); if (b) { $("so-ten").scrollIntoView({ block: "start" }); $("so-form").moTa.focus({ preventScroll: true }); } }

// ===== Tải lên và gửi lệnh =====
function taiLen(t, i) {
  return new Promise((ok, hong) => {
    const x = new XMLHttpRequest(), v = $("vach-" + i); x.open("PUT", "/api/tep/" + t.md5 + "." + t.duoi); x.setRequestHeader("X-Opalina-Content", "1"); x.responseType = "json";
    x.upload.onprogress = ev => { if (!ev.lengthComputable) return; t.xong = ev.loaded / ev.total; if (v) v.style.width = Math.round(t.xong * 100) + "%"; tienDo(); };
    x.onload = () => x.status === 200 && x.response?.key ? ok(x.response.key) : hong(new Error(x.response?.loi || (x.status === 413 ? "tep_lon" : "http_" + x.status))); x.onerror = () => hong(new Error("mat_mang")); x.send(t.f);
  });
}
function tienDo(s) {
  const n = $("so-tien"); if (!n) return; const tong = TEP.reduce((a, t) => a + t.f.size, 0), roi = TEP.reduce((a, t) => a + (t.key ? 1 : t.xong || 0) * t.f.size, 0);
  n.hidden = !dangGui; n.textContent = s || "Đang tải lên " + Math.floor(roi / Math.max(1, tong) * 100) + "% · " + (roi / 1e6).toFixed(1).replace(".", ",") + " / " + (tong / 1e6).toFixed(1).replace(".", ",") + " MB. Giữ trang này mở tới khi tải xong.";
}
async function guiBo(act) {
  if (dangGui) return; const f = $("so-form"), ds = boChon?.tep || TEP, chat = boChon?.chat || $("so-chat").value, moTa = f.moTa.value.trim(), gia = docOGia(f);
  if (!ds.length) return bao("Chọn ít nhất một ảnh hoặc clip.", true);
  if (!chat) { $("so-chat").focus(); return bao("Chọn tài khoản Telegram sẽ giữ bài này.", true); }
  if (gia === null) return;
  if (act === "c" && !moTa && (!boChon || boChon.thieu)) { f.moTa.focus(); return bao(LOI.thieu_mo_ta, true); }
  const hai = dem(ds, "photo") && dem(ds, "video"); maBo ||= maMoi(); const ma = maBo, dip = f.dip.value;
  dangGui = true; veTep(); tienDo("Đang chuẩn bị…");
  try {
    if (!boChon) {
      for (const t of TEP) t.md5 ||= await md5(t.f);
      const thieu = TEP.filter(t => !t.key); if (thieu.length) { const { co } = await gui("tep", { ma_file: thieu.map(t => t.md5) }); for (const t of thieu) if (co[t.md5]) t.key = co[t.md5]; }
      for (const [i, t] of TEP.entries()) for (let lan = 1; !t.key; lan++) { tienDo(); try { t.key = await taiLen(t, i); } catch (e) { t.xong = 0; if (lan >= 3 || !["mat_mang", "tep_dut", "r2_down", "http_0"].includes(e.message)) throw e; await new Promise(r => setTimeout(r, lan * 1500)); } }
      tienDo("Đã tải xong, đang giao cho bot…");
    }
    const than = { ma, act, arg: act === "c" && hai ? f.cach.value : "", chat, ...(boChon ? { bo: boChon.id } : { tep: TEP.map(t => t.key) }), mo_ta: moTa, gia, dip };
    let v; try { v = await gui("soan", than); } catch (e) { if (!["mat_mang", "n8n_down"].includes(e.message)) throw e; await new Promise(r => setTimeout(r, 2000)); v = await gui("soan", than); } // gửi lại đúng mã cũ: đã nhận rồi thì không chạy lần hai
    bao(act === "c" ? "Bot đang soạn, thường mất một tới ba phút. Có thể làm việc khác." : "Đang gửi menu sang Telegram.");
    theoBo(ma, (act === "c" ? "Soạn bài" : "Gửi sang Telegram") + (v.bo ? " · bộ #" + v.bo : ""));
    for (const t of TEP) URL.revokeObjectURL(t.url); TEP = []; boChon = null; maBo = ""; f.reset(); goiYGia(f);
  } catch (e) {
    if (e.message === "tep_mat") for (const t of TEP) t.key = "";
    if (e.message === "thieu_mo_ta") f.moTa.focus();
    bao(loiChu(e), true); if (["bo_dong", "dang_ban"].includes(e.message)) boChon = null;
  } finally { dangGui = false; if (manSoan?.isConnected) { $("so-tien").hidden = true; veO(); veTep(); } hoiSoan(); }
}
async function lenhBo(b, act) {
  if (act === "x0" && !await hoiLai("Bỏ bộ #" + b.id + "?", "Bỏ bộ", el("p", {}, "Bộ này sẽ không còn trong danh sách chờ, cả trên Telegram. Tệp vẫn nằm trên kho, chọn lại ảnh cũ thì không phải tải lần nữa."), { xau: true })) return;
  const ma = maMoi(); try { await gui("soan", { ma, act, chat: b.chat, bo: b.id }); if (boChon?.id === b.id) chonBo(null); theoBo(ma, (act === "x0" ? "Bỏ bộ" : "Gửi sang Telegram") + " · bộ #" + b.id); } catch (e) { bao(loiChu(e), true); } hoiSoan();
}

// ===== Danh sách bộ đang chờ =====
function veBo() {
  const o = $("so-bo"); if (!o) return; const c = $("nguoi").value, ds = SO.bo.filter(b => !c || b.chat === c);
  o.replaceChildren(...(ds.length ? ds.map(b => el("article", { class: "bo" + (boChon?.id === b.id ? " on" : "") }, el("div", { class: "bo-anh" }, b.tep.slice(0, 5).map(t => t.kind === "video" ? el("span", { class: "pic" }, "Clip") : hinh(t.key)), b.tep.length > 5 && el("span", { class: "pic" }, "+" + (b.tep.length - 5))),
    el("div", {}, el("b", {}, "Bộ #" + b.id + " · " + demChu(b.tep)), el("small", { class: "muted" }, (b.web ? (/\/sp\d+-\d+\.\w+$/.test(b.tep[0]?.key || "") ? "Lấy từ opalina.vn" : "Tải từ web") + (b.menu ? ", đã gửi sang Telegram" : "") : "Gửi từ Telegram") + " · " + luc(b.luc) + (SO.chats.length > 1 ? " · " + tenNguoi(b.chat) : "")), el("p", { class: b.chu.length ? "" : "muted" }, b.chu.join(" · ") || "Chưa có mô tả")),
    b.tt === "cho" ? el("div", { class: "actions" }, el("button", { type: "button", class: "small primary", disabled: dangGui, onclick: () => chonBo(b) }, "Soạn bộ này"), b.web && el("button", { type: "button", class: "small", onclick: () => lenhBo(b, "mb") }, b.menu ? "Gửi lại menu Telegram" : "Gửi sang Telegram"), el("button", { type: "button", class: "small xau", onclick: () => lenhBo(b, "x0") }, "Bỏ")) : el("p", { class: "note" }, { ban: "Bot đang làm…", tai: "Telegram đang tải tệp…", loi: "Telegram tải thiếu tệp. Gõ /bo trên bot rồi gửi lại, hoặc chọn ảnh ngay ở đây." }[b.tt]))) : [trong("Không có bộ nào đang chờ. Bộ ảnh gửi cho bot mà chưa bấm Soạn bài sẽ hiện ở đây.")]));
}
