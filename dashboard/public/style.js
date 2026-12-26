// Màn Style theo dịp: mỗi dịp dùng những bìa nào, bố cục nào, bảng giá nào, và tạo thêm style mới. Bìa hiện ở đây do chính bộ vẽ của bot dựng (ve.js, chạy trong Web Worker).
// Lưu chung với màn Cài đặt (khóa styleDip, styleThem trong SUA, quan-ly.js): bot dùng ngay, /style trên Telegram cũng đọc đúng dòng này. Dùng hàm của app.js, nut.js, quan-ly.js; ngoài hàm chỉ có hằng và biến trạng thái.
"use strict";
const BO_CUC = [["pair", "Thiệp", ""], ["pair_tapchi", "Tạp chí", "tapchi"], ["pair_lehoi", "Lễ hội", "lehoi"]], GIA_MAU = { ma: "sale", ten: "SALE OPALINA", nhan: "SALE OPALINA", thu: 2100000, goc: 3000000, tiet_kiem: 900000, giam: 30, to: "tien", den: "" };
const VE = { dm: null, loi: "", tho: [], xep: [], cho: new Map(), kho: new Map(), so: 0, anh: "mau", phien: 0 };
let manStyle = null;

// ===== Bộ vẽ: vài luồng cùng vẽ, bìa đã vẽ thì giữ lại =====
function datTho() {
  if (VE.tho.length) return;
  for (let i = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); i--;) {
    const w = new Worker("/ve.js"); w.ranh = true; VE.tho.push(w);
    w.onmessage = ({ data }) => { const xong = VE.cho.get(data.id); VE.cho.delete(data.id); if (data.id !== "dm") w.ranh = true; xong?.(data); chayVe(); };
    w.onerror = () => { VE.loi = "Trình duyệt chưa tải được bộ vẽ bìa. Tải lại trang rồi thử lại."; w.ranh = false; if (man === "style") { manStyle = null; ve(); } };
  }
  VE.cho.set("dm", v => { VE.dm = v.dm; manStyle = null; if (man === "style") ve(); }); VE.tho[0].postMessage({ viec: "danhmuc", id: "dm" }); datAnhMau();
}
function chayVe() {
  for (const w of VE.tho) {
    if (!w.ranh || !VE.phien) continue; let v; while ((v = VE.xep.shift()) && !v.hinh.isConnected) v.hinh.dangXep = false; if (!v) return; // ô đã rời màn hình thì khỏi vẽ
    const id = ++VE.so, phien = VE.phien; w.ranh = false; VE.cho.set(id, r => { v.hinh.dangXep = false; if (r.loi || phien !== VE.phien) { if (r.loi) v.hinh.alt = "Chưa vẽ được bìa này"; return; }
      const c = el("canvas", { width: r.w, height: r.h }); c.getContext("2d").putImageData(new ImageData(r.d, r.w, r.h), 0, 0);
      c.toBlob(b => { const u = URL.createObjectURL(b); VE.kho.set(v.k, u); if (VE.kho.size > 260) { const [k, cu] = VE.kho.entries().next().value; VE.kho.delete(k); URL.revokeObjectURL(cu); } if (v.hinh.khoa === v.k) v.hinh.src = u; }, "image/jpeg", .88); });
    w.postMessage({ id, gia: GIA_MAU, ...v.o });
  }
}
// Mỗi ô ảnh nhớ thứ cần vẽ trong o; gọi lại khi ô vừa vào trang hoặc vừa đổi style.
const oVe = (o, alt, lop = "") => { const n = el("img", { class: "st-ve " + lop, alt }); n.o = o; return n; };
function hienVe(khung) {
  for (const n of khung.querySelectorAll("img.st-ve")) {
    const k = VE.phien + JSON.stringify(n.o); if (n.khoa === k && (n.src || n.dangXep)) continue; n.khoa = k; const co = VE.kho.get(k); if (co) { n.src = co; continue; }
    n.dangXep = true; VE.xep.push({ k, o: n.o, hinh: n });
  }
  chayVe();
}
// Ảnh sản phẩm để thử: hai ảnh mẫu, hoặc ảnh gốc của một bài đã soạn.
async function datAnhMau(id = VE.anh) {
  let ds = ["/mau-1.jpg", "/mau-2.jpg"]; const luot = VE.luot = (VE.luot || 0) + 1; // chọn nhanh hai bài thì chỉ lấy bài chọn sau
  try {
    if (id !== "mau") { const b = (await api("bai/" + encodeURIComponent(id))).bai; ds = b.media.filter(m => m.kind === "photo").slice(0, 3).map(m => anhUrl(m.key)); }
    const anh = await Promise.all(ds.map(async u => { const i = new Image(); i.src = u; await i.decode(); const t = Math.min(1, 1000 / Math.max(i.naturalWidth, i.naturalHeight)), w = Math.round(i.naturalWidth * t), h = Math.round(i.naturalHeight * t), c = el("canvas", { width: w, height: h }), x = c.getContext("2d"); x.drawImage(i, 0, 0, w, h); const s = x.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h * 3); for (let p = 0, q = 0; q < s.length; q += 4) { d[p++] = s[q]; d[p++] = s[q + 1]; d[p++] = s[q + 2]; } return { w, h, d }; }));
    if (luot !== VE.luot) return; VE.anh = id; VE.phien++; VE.xep = []; for (const w of VE.tho) w.postMessage({ viec: "anh", anh }); if (manStyle?.isConnected) hienVe(manStyle);
  } catch { if (luot !== VE.luot) return; bao("Chưa tải được ảnh của bài này. Đang dùng ảnh trước đó.", true); if ($("st-anh")) $("st-anh").value = VE.anh; }
}

// ===== Style của một dịp, tính cùng cách với bot (kieu.js) =====
const dmDip = th => VE.dm.dip.find(d => d.theme === th) || VE.dm.dip[0], boDip = th => SUA.styleDip?.[th] || {};
const styleCua = th => [...dmDip(th).kieu, ...(SUA.styleThem || []).filter(s => s.dip.includes(th)).map(s => ({ ...s, them: true }))];
const styleDung = th => { const tat = styleCua(th), a = tat.filter(s => !boDip(th).tat?.includes(s.ma)); return a.length ? a : tat; };
const boDung = th => { const a = BO_CUC.filter(b => boDip(th).bo?.includes(b[0])); return a.length ? a : BO_CUC; };
const daiCua = (th, s) => boDip(th).dai?.[s.ma] || s.dai || dmDip(th).dai0, tenDaiSt = ma => VE.dm.dai.find(d => d.ma === ma)?.ten || "";
// Tên các style đang bật, cho hộp chuyển chiến dịch: chỉ cần /api/dip, không phải tải bộ vẽ.
function tenStyleDung(th) {
  const goc = (DIP.kieu.find(k => k.theme === th) || DIP.kieu.find(k => k.theme === "light"))?.ds || [], ds = [...goc, ...(QL.cai.styleThem?.v || []).filter(s => s.dip.includes(th))], a = ds.filter(s => !QL.cai.styleDip?.v[th]?.tat?.includes(s.ma)); return (a.length ? a : ds).map(s => s.ten);
}
function datBo(th, o) {
  const x = { ...boDip(th), ...o }, v = { ...(SUA.styleDip || {}) }; for (const k of Object.keys(x)) if (!x[k] || (Array.isArray(x[k]) ? !x[k].length : !Object.keys(x[k]).length)) delete x[k];
  if (Object.keys(x).length) v[th] = x; else delete v[th]; SUA.styleDip = v; VE_GOC.delete("styleDip"); veLuu();
}
function batTat(th, ma) { const tat = styleCua(th).map(s => s.ma), dang = styleDung(th).map(s => s.ma), sau = dang.includes(ma) ? dang.filter(m => m !== ma) : [...dang, ma]; if (!sau.length) return bao("Mỗi dịp cần ít nhất một style đang dùng.", true), false; datBo(th, { tat: tat.filter(m => !sau.includes(m)) }); return true; }
function batTatBo(th, bo) { const dang = boDung(th).map(b => b[0]), sau = BO_CUC.map(b => b[0]).filter(b => b === bo ? !dang.includes(b) : dang.includes(b)); if (!sau.length) return bao("Mỗi dịp cần ít nhất một bố cục.", true), false; datBo(th, { bo: sau.length === 3 ? null : sau }); return true; }
// Lệnh vẽ một style. Style tự tạo hoặc đang thử thì gửi kèm màu và họa tiết.
const lenhVe = (th, s, bo, them = {}) => ({ th, ma: s.ma, bo, dai: daiCua(th, s), ...(s.them || s.thu ? { them: { title: s.title, deco: s.deco, dark: s.dark, light: s.light, accent: s.accent } } : {}), ...them });
const daDung = (th, s) => D.bai.filter(b => !b.web && b.nAnh && (b.theme || "light") === th && b.kieu === s.ten && b.tt !== "cancelled" && b.sua > Date.now() - 60 * NGAY).length;

// ===== Màn hình =====
const dsDipSt = () => VE.dm.dip.map(d => { const o = dipToi().find(x => x.theme === d.theme); return { ...d, o, icon: d.theme === "light" ? "🤍" : o?.icon || "🎀", xep: o ? (o.tu <= Date.now() ? 0 : o.tu) : d.theme === "light" ? 9e14 : 9.1e14 }; }).sort((a, b) => a.xep - b.xep);
function veStyle() {
  if (!QL.mo || !QL.cai.styleDip) return [trong(QL.loi || (QL.biet ? "Màn này đang tắt trên n8n. Bot vẫn xoay vòng mọi style như thường." : "Đang tải…"))];
  if (VE.loi) return [trong(VE.loi)]; datTho(); if (!VE.dm) return [trong("Đang mở bộ vẽ bìa…")];
  const ds = dsDipSt(), id = location.hash.split("/")[2] || "", th = ds.some(d => d.theme === id) ? id : loc["style.dip"] || ds[0].theme;
  if (!manStyle || manStyle.dip !== th) { loc["style.dip"] = th; manStyle = dungStyle(ds, th); manStyle.dip = th; }
  if (!manStyle.isConnected) queueMicrotask(() => { if (!manStyle?.isConnected) return; hienVe(manStyle); veLuu(); const n = manStyle.querySelector(".st-dip a.on"), k = n?.parentNode; if (k) k.scrollLeft = n.offsetLeft - k.offsetLeft - 20; });
  return [manStyle];
}
const demSt = th => styleDung(th).length + "/" + styleCua(th).length + " style";
function dungStyle(ds, th) {
  const d = ds.find(x => x.theme === th), luoiSt = el("div", { class: "st-luoi" }), tom = el("p", { class: "note" }), oBo = el("div", { class: "hang" });
  const demLai = () => { manStyle?.querySelector(".st-dip a.on small")?.replaceChildren(chuDip(d)); tom.textContent = "Bài mới và bài chuyển sang dịp này xoay vòng " + styleDung(th).length + " style và " + boDung(th).length + " bố cục đang bật, cái nào ít dùng thì lấy trước, nên các bài gần nhau không giống nhau."; };
  const chuDip = x => [x.o && conNgay(x.o), demSt(x.theme)].filter(Boolean).join(" · ");
  const veBo = () => oBo.replaceChildren(el("b", {}, "Bố cục"), ...BO_CUC.map(([ma, ten]) => el("label", { class: "check" }, el("input", { type: "checkbox", checked: boDung(th).some(b => b[0] === ma), onchange: ev => { if (!batTatBo(th, ma)) ev.target.checked = true; else { demLai(); veLuoi(); } } }), ten)));
  const veLuoi = () => { const bo = boDung(th), dung = styleDung(th).map(s => s.ma); luoiSt.replaceChildren(...styleCua(th).map((s, i) => oStyle(th, s, bo[i % bo.length], dung.includes(s.ma), { demLai, veLuoi }))); if (luoiSt.isConnected) hienVe(luoiSt); };
  const bai = D.bai.filter(b => !b.web && b.nAnh > 1).slice(0, 15); veBo(); veLuoi(); demLai();
  return el("div", { class: "st-man" }, el("nav", { class: "st-dip", "aria-label": "Chọn dịp" }, ds.map(x => el("a", { href: "#/style/" + x.theme, class: x.theme === th ? "on" : "", "aria-current": x.theme === th ? "true" : null }, el("span", { class: "icon" }, x.icon), el("span", {}, el("b", {}, x.ten), el("small", {}, chuDip(x)))))),
    el("div", { class: "st-chinh" }, el("section", { class: "card" }, el("h2", {}, d.icon + " " + d.ten), tom, oBo,
      el("div", { class: "toolbar st-cong" }, el("button", { type: "button", class: "primary", onclick: () => hopGoiYSt(th) }, "Gợi ý style mới"), el("button", { type: "button", onclick: () => hopTao(th) }, "Tự tạo style"), el("button", { type: "button", onclick: () => { datBo(th, { tat: null, bo: null }); veBo(); veLuoi(); demLai(); } }, "Dùng lại tất cả"),
        el("label", { class: "inline" }, el("span", {}, "Xem trên ảnh"), el("select", { id: "st-anh", onchange: ev => datAnhMau(ev.target.value) }, el("option", { value: "mau" }, "Ảnh mẫu"), bai.map(b => el("option", { value: b.id, selected: b.id === VE.anh }, b.ten.slice(0, 50))))))),
      luoiSt, el("p", { class: "note" }, "Bìa đã dựng giữ nguyên, thay đổi ở đây chỉ áp dụng cho bài soạn mới, bài chuyển dịp và lần đổi bìa kế tiếp. Trên Telegram gõ /style để bật tắt nhanh."), el("div", { class: "thanh-luu", id: "cai-luu", hidden: true })));
}
function oStyle(th, s, bo, on, g) {
  const n = daDung(th, s), khung = el("article", { class: "st-o" + (on ? "" : " tat") });
  khung.append(el("button", { type: "button", class: "st-anh", "aria-label": "Xem lớn " + s.ten, onclick: () => xemLon(th, s) }, oVe(lenhVe(th, s, bo[2]), "Bìa " + s.ten)),
    el("label", { class: "check" }, el("input", { type: "checkbox", checked: on, onchange: ev => { if (!batTat(th, s.ma)) { ev.target.checked = true; return; } khung.classList.toggle("tat", !ev.target.checked); g.demLai(); } }), el("b", {}, s.ten)),
    el("small", { class: "muted" }, "“" + s.title + "” · " + bo[1].toLowerCase() + (n ? " · đã dùng " + n + " bài" : "")),
    el("div", { class: "actions" }, el("button", { type: "button", class: "small", title: "Đổi bảng giá", onclick: async () => { const d = await chonDai(th, s, bo); if (d === null) return; datBo(th, { dai: Object.fromEntries([...Object.entries(boDip(th).dai || {}).filter(([k]) => k !== s.ma), ...(d === (s.dai || dmDip(th).dai0) ? [] : [[s.ma, d]])]) }); g.veLuoi(); } }, "🏷 " + tenDaiSt(daiCua(th, s))),
      s.them ? [el("button", { type: "button", class: "small", onclick: () => hopTao(th, s) }, "Sửa"), el("button", { type: "button", class: "small xau", onclick: () => xoaStyle(s) }, "Xóa")] : el("button", { type: "button", class: "small", title: "Lấy style này làm gốc, đổi màu, tiêu đề hoặc dùng cho dịp khác", onclick: () => hopTao(th, { ...s, them: false, dai: daiCua(th, s) }) }, "Làm bản khác")));
  return khung;
}

// ===== Các hộp =====
function moHopSt(ten, con, nut = [], lop = "") {
  const h = $("hop"), cu = document.activeElement, dong = () => { h.dong = null; h.hidden = true; h.replaceChildren(); if (cu?.isConnected) cu.focus({ preventScroll: true }); h.xong?.(); h.xong = null; };
  h.replaceChildren(el("div", { class: "modal-card st-hop " + lop, role: "dialog", "aria-modal": "true", "aria-label": ten }, el("h2", {}, ten), con, el("div", { class: "actions end" }, el("button", { type: "button", onclick: dong }, "Đóng"), nut))); h.dong = dong; h.hidden = false; hienVe(h); h.querySelector(".actions.end button").focus({ preventScroll: true }); h.firstChild.scrollTop = 0; return dong;
}
const xemLon = (th, s) => moHopSt(s.ten, [el("p", { class: "note" }, "Tiêu đề “" + s.title + "”, bảng giá " + tenDaiSt(daiCua(th, s)).toLowerCase() + ". Ảnh sản phẩm luôn giữ nguyên, bot chỉ vẽ nền và khung quanh ảnh."), el("div", { class: "st-ba" }, BO_CUC.map(([ma, ten, bo]) => el("figure", {}, oVe(lenhVe(th, s, bo, { thu: 2 }), "Bố cục " + ten), el("figcaption", {}, ten + (boDung(th).some(b => b[0] === ma) ? "" : " (đang tắt)")))))]);
const chonDai = (th, s, bo) => new Promise(xong => {
  let chon = null; const dang = daiCua(th, s); let dong; dong = moHopSt("Bảng giá cho " + s.ten, [el("p", { class: "note" }, VE.dm.dai.length + " mẫu, vẽ trên đúng nền của style này. Bấm để chọn."), el("div", { class: "st-dai" }, VE.dm.dai.map(d => el("button", { type: "button", class: d.ma === dang ? "on" : "", "aria-pressed": String(d.ma === dang), onclick: () => { chon = d.ma; dong(); } }, oVe(lenhVe(th, s, bo[2], { dai: d.ma, tu: 1086, thu: 3 }), d.ten, "ngang"), el("span", {}, d.ten + (d.ma === (s.dai || dmDip(th).dai0) ? " (đi kèm style)" : "")))))]);
  $("hop").xong = () => xong(chon);
});
async function xoaStyle(s) {
  if (!await hoiLai("Xóa style “" + s.ten + "”?", "Xóa", el("p", {}, "Bìa đã dựng bằng style này giữ nguyên. Bài mới sẽ dùng các style còn lại."), { xau: true })) return;
  SUA.styleThem = SUA.styleThem.filter(x => x.ma !== s.ma); for (const t of s.dip) datBo(t, { tat: (boDip(t).tat || []).filter(m => m !== s.ma), dai: Object.fromEntries(Object.entries(boDip(t).dai || {}).filter(([k]) => k !== s.ma)) }); manStyle = null; ve(); luuCai();
}

// ===== Tạo style =====
const hexSt = ([r, g, b]) => "#" + [r, g, b].map(x => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0")).join(""), rgbSt = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function hslSt(h) { const [r, g, b] = rgbSt(h).map(x => x / 255), a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i; return [d ? 60 * (a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
const tuHsl = (h, s, l) => { const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return hexSt([0, 8, 4].map(n => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))))); };
// Từ một màu anh chọn ra đủ bộ: nền tối, nền sáng, màu nhấn, giữ độ sáng đủ để chữ vàng và chữ tối đều đọc được.
const mauTu = h => { const [x, s] = hslSt(h), t = Math.min(s, .62); return { dark: [tuHsl(x, t, .12), tuHsl(x, t * .85, .32)], light: [tuHsl(x, Math.min(t, .5), .92), tuHsl(x, Math.min(t, .4), .98)], accent: tuHsl(x, Math.min(s, .5), .48) }; };
const xaoSt = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, maStyleMoi = () => "z" + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6).padEnd(4, "0");
const TIEU_DE_OK = /^[\p{Script=Latin}\d .,!?&/-]{2,32}$/u, hoaHop = th => VE.dm.hopHoa[th] || VE.dm.hoa.filter(h => !h.rieng).map(h => h.ma), tenHoa = ma => VE.dm.hoa.find(h => h.ma === ma)?.ten || "";
const lechMau = (a, b) => { const [h1, s1] = hslSt(a), [h2, s2] = hslSt(b); return s1 < .12 || s2 < .12 ? Math.abs(s1 - s2) * 180 : Math.min(Math.abs(h1 - h2), 360 - Math.abs(h1 - h2)); };
const tenKhacSt = (ten, co) => { let t = ten.slice(0, 30).trim(), i = 2; while (co.includes(t.toLowerCase())) t = ten.slice(0, 27).trim() + " " + i++; return t; };
// Nghĩ n style chưa có trong dịp: họa tiết hợp dịp, màu khác hẳn các style cùng họa tiết, tiêu đề chưa dùng, bảng giá ít gặp.
function nghiStyle(th, n = 8) {
  const co = [...styleCua(th)], ra = [], NHA = ["vulan", "teacher", "mother"].includes(th) ? ["ve", "son", "ruybang"] : [];
  for (let lan = 0; ra.length < n && lan < 400; lan++) {
    const tat = [...co, ...ra], dem = (k, v) => tat.filter(s => s[k] === v).length, noi = lan < 300 ? 35 : 0, deco = xaoSt(hoaHop(th)).sort((a, b) => ra.filter(s => s.deco === a).length - ra.filter(s => s.deco === b).length)[0], mau = xaoSt(VE.dm.mau).find(m => tat.every(s => (s.deco !== deco || lechMau(s.dark[1], m.dark[1]) >= noi) && (noi === 0 || !ra.some(x => x.dark[1] === m.dark[1])))); if (!mau) continue;
    const chu = xaoSt(VE.dm.tieuDe[th] || []), title = chu.find(t => !dem("title", t)) || xaoSt(VE.dm.tieuDe.light).find(t => !dem("title", t)) || chu[0], dai = xaoSt(VE.dm.dai.map(d => d.ma).filter(d => !NHA.includes(d))).sort((a, b) => dem("dai", a) - dem("dai", b))[0];
    ra.push({ ma: maStyleMoi(), ten: tenKhacSt(tenHoa(deco).split(",")[0] + " " + mau.ten.toLowerCase(), tat.map(s => s.ten.toLowerCase())), title, deco, dai, dark: mau.dark, light: mau.light, accent: mau.accent, dip: [th] });
  }
  return ra;
}
const gonSt = ({ ma, ten, title, deco, dai, dark, light, accent, dip }) => ({ ma, ten: ten.trim(), title: title.trim(), deco, dai, dark, light, accent, dip });
async function themStyle(ds) { const cu = SUA.styleThem || []; SUA.styleThem = [...cu.map(s => ds.find(x => x.ma === s.ma) || s), ...ds.filter(x => !cu.some(s => s.ma === x.ma))].map(gonSt); VE_GOC.delete("styleThem"); manStyle = null; ve(); await luuCai(); }
function hopGoiYSt(th) {
  if ((SUA.styleThem || []).length >= 40) return bao("Đã có 40 style tự tạo. Xóa bớt style ít dùng rồi thêm.", true);
  let ds = nghiStyle(th), chon = new Set(), dong; const luoiG = el("div", { class: "st-luoi" }), them = el("button", { type: "button", class: "primary", disabled: true, onclick: () => { const x = ds.filter(s => chon.has(s.ma)); dong(); themStyle(x); } });
  const datNut = () => { them.disabled = !chon.size; them.textContent = chon.size ? "Thêm " + chon.size + " style" : "Chọn style để thêm"; };
  const veG = () => { luoiG.replaceChildren(...ds.map((s, i) => { const b = BO_CUC[i % 3], n = el("button", { type: "button", class: "st-o chon", "aria-pressed": "false", onclick: () => { if (chon.has(s.ma)) chon.delete(s.ma); else chon.add(s.ma); n.classList.toggle("on", chon.has(s.ma)); n.setAttribute("aria-pressed", String(chon.has(s.ma))); datNut(); } }, oVe(lenhVe(th, { ...s, thu: true }, b[2]), "Bìa " + s.ten), el("b", {}, s.ten), el("small", { class: "muted" }, "“" + s.title + "” · " + tenDaiSt(s.dai).toLowerCase())); return n; })); datNut(); if (luoiG.isConnected) hienVe(luoiG); };
  veG(); dong = moHopSt("Gợi ý style mới · " + dmDip(th).ten, [el("p", { class: "note" }, "Mỗi mẫu là họa tiết, màu, tiêu đề và bảng giá chưa có trong dịp này. Chọn mẫu anh thích, thêm rồi vẫn sửa được."), luoiG], [el("button", { type: "button", onclick: () => { ds = nghiStyle(th); chon = new Set(); veG(); } }, "8 mẫu khác"), them], "rong-st");
}
function hopTao(th, goc = null) {
  if (!goc?.them && (SUA.styleThem || []).length >= 40) return bao("Đã có 40 style tự tạo. Xóa bớt style ít dùng rồi thêm.", true);
  const ten = s => s.toLowerCase(), S = goc ? { ...banSao(goc), ma: goc.them ? goc.ma : maStyleMoi(), dip: goc.them ? [...goc.dip] : [th], ten: goc.them ? goc.ten : tenKhacSt(goc.ten, styleCua(th).map(s => ten(s.ten))) } : nghiStyle(th, 1)[0]; let bo = 0, cho, dong;
  const hinhLon = oVe({}, "Bìa đang tạo", "lon"), loi = el("output", { role: "alert" }), veThu = (ngay = false) => { clearTimeout(cho); cho = setTimeout(() => { hinhLon.o = lenhVe(S.dip.includes(th) ? th : S.dip[0] || th, { ...S, thu: true }, BO_CUC[bo][2], { dai: S.dai, thu: 2, them: { title: S.title.trim() || " ", deco: S.deco, dark: S.dark, light: S.light, accent: S.accent } }); if (hinhLon.isConnected) hienVe(hinhLon.parentNode); }, ngay ? 0 : 260); };
  const tabBo = el("div", { class: "chips" }), veTab = () => tabBo.replaceChildren(...BO_CUC.map((b, i) => el("button", { type: "button", class: "tab" + (i === bo ? " on" : ""), "aria-pressed": String(i === bo), onclick: () => { bo = i; veTab(); veThu(true); } }, b[1])));
  const oHoa = el("select", { onchange: ev => { S.deco = ev.target.value; veThu(true); } }), veHoa = () => { const hop = hoaHop(th), khac = VE.dm.hoa.filter(h => !hop.includes(h.ma) && (!h.rieng || S.dip.includes(h.rieng))), muc = ma => el("option", { value: ma, selected: ma === S.deco }, tenHoa(ma)); oHoa.replaceChildren(el("optgroup", { label: "Hợp với " + dmDip(th).ten }, [...new Set([...hop, S.deco])].map(muc)), ...(khac.length ? [el("optgroup", { label: "Họa tiết khác" }, khac.filter(h => h.ma !== S.deco).map(h => muc(h.ma)))] : [])); };
  const oMau = el("div", { class: "st-mau" }), veMau = () => { oMau.replaceChildren(...VE.dm.mau.map(m => { const n = el("button", { type: "button", title: m.ten, "aria-label": "Màu " + m.ten, "aria-pressed": String(giong(m.dark, S.dark)), class: giong(m.dark, S.dark) ? "on" : "", onclick: () => { Object.assign(S, { dark: m.dark, light: m.light, accent: m.accent }); veMau(); veThu(true); } }); n.style.background = "linear-gradient(135deg," + m.dark[1] + " 50%," + m.light[0] + " 50%)"; return n; }), el("label", { class: "inline" }, el("span", {}, "Màu riêng"), el("input", { type: "color", value: S.dark[1], "aria-label": "Màu riêng", oninput: ev => { Object.assign(S, mauTu(ev.target.value)); for (const n of oMau.querySelectorAll(".on")) { n.classList.remove("on"); n.setAttribute("aria-pressed", "false"); } veThu(); } }))); };
  const luu = el("button", { type: "button", class: "primary", onclick: () => {
    const k = gonSt({ ...S, title: S.title.normalize("NFC") }), trung = k.dip.find(t => styleCua(t).some(s => s.ma !== k.ma && ten(s.ten) === ten(k.ten))), sai = !k.ten ? "Đặt tên cho style để gọi trên bot." : !TIEU_DE_OK.test(k.title) ? "Tiêu đề trên bìa từ 2 đến 32 ký tự, chỉ gồm chữ, số và dấu . , ! ? & / -" : !k.dip.length ? "Chọn ít nhất một dịp." : trung ? "Dịp " + dmDip(trung).ten + " đã có style tên này. Đặt tên khác." : "";
    loi.textContent = sai; if (sai) return; dong(); themStyle([k]);
  } }, goc?.them ? "Lưu style" : "Thêm style");
  const bien = el("div", { class: "st-tao" }, el("div", {}, tabBo, hinhLon), el("div", { class: "st-form" },
    el("label", {}, "Tên style", el("input", { value: S.ten, maxlength: "30", oninput: ev => { S.ten = ev.target.value; } })), el("label", {}, "Chữ trên bìa", el("input", { value: S.title, maxlength: "32", list: "st-tieu-de", oninput: ev => { S.title = ev.target.value; veThu(); } })), el("datalist", { id: "st-tieu-de" }, (VE.dm.tieuDe[th] || VE.dm.tieuDe.light).map(t => el("option", { value: t }))),
    el("label", {}, "Họa tiết", oHoa), el("div", { class: "st-nhom" }, el("span", {}, "Màu"), oMau), el("label", {}, "Bảng giá", el("select", { onchange: ev => { S.dai = ev.target.value; veThu(true); } }, VE.dm.dai.map(d => el("option", { value: d.ma, selected: d.ma === S.dai }, d.ten)))),
    el("details", { open: Boolean(goc) }, el("summary", {}, "Dùng cho dịp nào"), el("div", { class: "st-chon-dip" }, dsDipSt().map(d => el("label", { class: "check" }, el("input", { type: "checkbox", checked: S.dip.includes(d.theme), onchange: ev => { S.dip = ev.target.checked ? [...S.dip, d.theme] : S.dip.filter(t => t !== d.theme); veHoa(); } }), d.ten)))), loi));
  veTab(); veHoa(); veMau(); dong = moHopSt(goc?.them ? "Sửa style" : "Tạo style mới", bien, [luu], "rong-st"); veThu(true);
}
