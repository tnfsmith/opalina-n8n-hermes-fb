// Các nút sửa, hẹn giờ, đăng bài. Mỗi nút là một lệnh gửi cho bot qua /api/lenh; trang không tự đổi dữ liệu, chỉ chờ bot làm xong rồi đọc lại bài.
// Dùng chung el, api, bao, D, DIP… của app.js; tệp này nạp trước nên ngoài hàm chỉ có hằng, không gọi gì của app.js.
"use strict";
let bat = false, dangSua = null; // cổng lệnh có mở không; hàm trả true khi ô lời bài có chữ chưa lưu
// Phần đã đổi mà chưa lưu của bài website đang mở: td (tiêu đề), tep (ảnh, clip), dm (danh mục), pl (phân loại, SKU). Mỗi phần { v: lựa chọn, ten, lenh: { act, arg, chu }, rieng? }. rieng = không đi cùng nút lưu chung (tiêu đề của sản phẩm đang bán chỉ ra bản sửa, chưa lên web).
// Nhớ qua các lần vẽ lại, nên lưu phần này không làm mất phần kia; lưu hỏng thì lựa chọn vẫn còn đó để bấm lại.
const CHUA = { id: "" }, PHAN_LENH = { wm: "tep", wu: "tep", wc: "dm", wk: "pl" }; let XEP = [];
const nhoPhan = (b, phan, v) => { if (CHUA.id !== b.id) boNho(b.id); if (v) CHUA[phan] = v; else delete CHUA[phan]; for (const f of nhoPhan.nghe) f(); }, coNho = (b, phan) => CHUA.id === b.id ? CHUA[phan]?.v : undefined;
nhoPhan.nghe = new Set();
function boNho(id = "") { for (const k of Object.keys(CHUA)) delete CHUA[k]; CHUA.id = id; XEP = []; }
const phanChua = () => ["td", "tep", "dm", "pl"].filter(k => CHUA[k]).map(k => CHUA[k]), cauChua = () => { const p = phanChua(); return p.length ? "Chưa lưu: " + p.map(x => x.ten).join(", ") + ". Bấm Lưu hoặc Bỏ thay đổi ở phần đó trước." : ""; };
const CHAY = new Map(); // mã lệnh → { id, ten, viec, luc }
async function hoiCong() { try { const { bat: v, web: w = false } = await api("lenh"); if (v !== bat || w !== batWeb) { bat = v; batWeb = w; $("vai-tro").textContent = v ? "Nội dung" : "Nội dung · chỉ xem"; if (man === "huong-dan") ve(); if (dangMo) moBai(dangMo, true); } } catch {} }

const dongHo = l => { const s = Math.max(0, Math.round((Date.now() - l.luc) / 1000)); return s < 60 ? s + " giây" : Math.floor(s / 60) + " phút " + p2(s % 60) + " giây"; };
function veChay() {
  const o = $("dang-lam"); o.hidden = !CHAY.size;
  o.replaceChildren(...[...CHAY.values()].map(l => el("a", { href: l.href || lienKet(l.id) }, el("span", { class: "spin", "aria-hidden": "true" }), el("span", {}, l.viec + (l.ten ? " · " + l.ten : "")), el("span", { class: "muted" }, dongHo(l)))));
}
setInterval(() => { if (CHAY.size) veChay(); }, 1000);
const maMoi = () => crypto.randomUUID();
async function theo(ma, l) {
  if (CHAY.has(ma)) return; CHAY.set(ma, l); veChay();
  for (;;) {
    await new Promise(r => setTimeout(r, Date.now() - l.luc < 30e3 ? 1500 : 5000));
    if ($("app").hidden) break;
    let v; try { v = await api("lenh/" + l.id); } catch (e) { if (["unauthorized", "khong_thay"].includes(e.message)) break; continue; }
    const k = v.lenh.find(x => x.ma === ma); if (!k) { if (Date.now() - l.luc < 60e3) continue; bao("Lệnh chưa tới được bot: " + l.viec + ". Kiểm tra mạng rồi bấm lại.", true); break; }
    if (k.tt === "cho") continue;
    CHAY.delete(ma); veChay(); await xongLenh(l, k); return;
  }
  CHAY.delete(ma); veChay();
}
async function xongLenh(l, k) {
  const ok = k.tt === "xong", dong1 = k.chu.split("\n").find(Boolean) || "";
  bao(ok ? (["p", "f", "s", "x", "kl", "kx", "w", "wp", "wd", "wx", "wm", "wu", "wc", "wk", "wn", "wh", "wr"].includes(k.act) ? dong1 : "Xong: " + l.viec) : (k.tt === "mat" ? "Chưa rõ kết quả: " : "Chưa làm được: ") + (dong1 || l.viec), !ok);
  const noi = XEP[0]?.id === l.id && XEP[0].sau === k.act ? XEP.shift() : null; if (!ok) XEP = [];
  if (ok && CHUA.id === l.id && (PHAN_LENH[k.act] || k.act === "w")) delete CHUA[PHAN_LENH[k.act] || "td"]; // tiêu đề đi bằng lệnh soạn lại vì lời bài phải viết theo
  await tai(true);
  if (dangMo !== l.id) return;
  if (ok && k.act === "w" && k.bai && k.bai !== l.id) { location.hash = "#/web/" + k.bai; return; }
  if (ok && k.bai && k.bai !== l.id && ["kn", "km"].includes(k.act)) location.hash = "#/bai-viet/" + k.bai; else await moBai(l.id, true);
  if (ok && k.act === "w") $("hop-ban-sua")?.scrollIntoView({ block: "start" }); // sản phẩm đang bán: soạn xong thì đưa tới chỗ xem hai bản
  if (ok && noi && dangMo === l.id && baiMo?.id === l.id) await lam(baiMo, noi.act, noi.arg, noi.chu); // phần còn lại của Lưu tất cả: gửi với mốc sửa mới vừa đọc
}
// Lưu mọi phần đã đổi, lần lượt từng lệnh; phần sau chỉ gửi khi phần trước xong.
async function luuHet(b) {
  const p = phanChua().filter(x => !x.rieng).map(x => x.lenh).filter(Boolean); if (!p.length) return;
  XEP = p.slice(1).map((x, i) => ({ ...x, id: b.id, sau: p[i].act })); await lam(b, p[0].act, p[0].arg, p[0].chu);
}
// Có phần đang sửa chưa lưu thì báo và trả true.
function conSua() { const d = dangSua?.() ? "Lời bài đang sửa chưa lưu. Bấm Lưu lời bài hoặc Bỏ sửa trước." : cauChua(); if (d) bao(d, true); return Boolean(d); }
// Gửi một lệnh. rev là mốc sửa của bản đang hiện: bài đã đổi ở Telegram thì cổng từ chối thay vì ghi đè.
async function lam(b, act, arg = "", chu = "") {
  const luu = act === "sl" || Boolean(PHAN_LENH[act]) || act === "w" && chu.startsWith(DAU_TD); if (!luu && conSua()) return; // lưu từng phần không đụng phần khác nên không cần chặn
  const khung = $("ngan"); for (const n of khung.querySelectorAll(".thao-tac")) n.disabled = true;
  const ma = maMoi(), viec = VIEC[act] || act;
  try { await gui("lenh", { ma, act, id: b.id, arg, chu, rev: b.sua }); dangSua = null; bao("Đã nhận: " + viec + "."); theo(ma, { id: b.id, ten: b.ten, viec, luc: Date.now() }); }
  catch (e) {
    bao(loiChu(e), true); XEP = [];
    // Mất mạng giữa chừng: lệnh có thể đã tới nơi, nên theo dõi mã này thay vì để bấm lại.
    if (["mat_mang", "n8n_down"].includes(e.message)) theo(ma, { id: b.id, ten: b.ten, viec, luc: Date.now() });
    if (act === "sl" || luu && e.message !== "ban_moi") { for (const n of khung.querySelectorAll(".thao-tac")) n.disabled = false; return; }
  }
  if (dangMo === b.id) await moBai(b.id, true);
}
const VIEC = { v: "Tính lại giá", km: "Đổi giá", sl: "Sửa lời bài", r: "Viết lại", o: "Dùng ảnh gốc", l: "Tạo ảnh nhấn", e: "Tạo ảnh dịp lễ", g: "Dựng bìa ghép", tt: "Đổi trang trí", dg: "Đổi dải giảm giá", z: "Lấy bản trước", kn: "Dùng lại", cd: "Viết lại cho dịp mới", u: "Gỡ lịch", s: "Hẹn giờ", x: "Hủy bài", kl: "Lưu vào kho", kx: "Bỏ khỏi kho", p: "Đăng Facebook", f: "Thử đăng lại", w: "Soạn bài website", wp: "Đăng lên opalina.vn", wd: "Lưu nháp WordPress", wx: "Bỏ bài website", wm: "Lưu ảnh, clip", wu: "Cập nhật ảnh, clip lên opalina.vn", wc: "Đổi danh mục", wk: "Sửa phân loại, SKU", wn: "Cập nhật bản sửa lên opalina.vn", wh: "Bỏ bản sửa", wr: "Lấy lại bản cũ" };

// Hỏi lại trước việc không quay lại được. Trả true khi bấm nút đồng ý.
function hoiLai(ten, nut, con, { xau = false, tich = "" } = {}) {
  return new Promise(xong => {
    const h = $("hop"), cu = document.activeElement, dong = v => { h.dong = null; h.hidden = true; h.replaceChildren(); cu?.isConnected && cu.focus(); xong(v); };
    const ok = el("button", { type: "button", class: xau ? "danger" : "primary", disabled: Boolean(tich), onclick: () => dong(true) }, nut), thoi = el("button", { type: "button", onclick: () => dong(false) }, "Thôi");
    h.replaceChildren(el("div", { class: "modal-card rong", role: "dialog", "aria-modal": "true", "aria-label": ten }, el("h2", {}, ten), con, tich && el("label", { class: "check" }, el("input", { type: "checkbox", onchange: ev => { ok.disabled = !ev.target.checked; } }), tich), el("div", { class: "actions end" }, thoi, ok)));
    h.dong = () => dong(false); h.hidden = false; thoi.focus({ preventScroll: true }); h.firstChild.scrollTop = 0;
  });
}
const xemTruoc = b => [b.nhac.length > 0 && el("div", { class: "box alert" }, b.nhac.map(t => el("p", {}, t))), el("div", { class: "duyet" }, b.dang[0] ? hinh(b.dang[0]) : null, el("dl", {}, [["Mẫu", b.ten], ["Giá", b.gia || "Không ghi giá"], ["Ưu đãi", b.uuDai], ["Tệp", [b.dang.length && b.dang.length + " ảnh", b.nClip && b.nClip + " clip"].filter(Boolean).join(", ") || "Chỉ có chữ"]].filter(x => x[1]).flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]))), el("div", { class: "cap khung-chu", tabindex: "0" }, b.chu)];
async function dang(b) {
  const lai = b.tt === "failed";
  if (await hoiLai(lai ? "Thử đăng lại lên Facebook?" : "Đăng ngay lên Facebook?", lai ? "Đăng lại" : "Đăng ngay", [lai && el("p", {}, "Lần trước: " + (b.loi || "không rõ lỗi")), xemTruoc(b)], { tich: lai ? "Đã mở Page xem, bài này chưa có trên Page" : "" })) lam(b, lai ? "f" : "p");
}

// ===== Giờ đăng =====
const maGio = ms => { const x = ngayVN(ms); return "" + x.y + p2(x.m + 1) + p2(x.d) + p2(x.h) + p2(x.p); };
function hopGio(b) {
  const khung = [...(b.gioDang?.length ? b.gioDang : ["11:30", "20:00"])].sort(), o = [], nay = dauNgay(Date.now());
  for (let n = 0; o.length < 6; n++) for (const s of khung) { const [h, m] = s.split(":").map(Number), t = nay + n * NGAY + h * 3600e3 + m * PHUT; if (t > Date.now() + 10 * PHUT && o.length < 6) o.push(t); }
  const chon = async t => {
    if (!(t > Date.now() + PHUT)) return bao("Giờ này đã qua. Chọn giờ khác.", true);
    if (t > Date.now() + 200 * NGAY) return bao("Giờ này xa quá 200 ngày.", true);
    const trung = D.bai.filter(x => x.id !== b.id && x.tt === "scheduled" && Math.abs(x.hen - t) < 30 * PHUT);
    if (await hoiLai("Hẹn đăng lúc " + luc(t) + "?", "Hẹn giờ", [trung.length > 0 && el("p", { class: "note" }, "Gần giờ này đã có: " + trung.map(x => x.ten + " (" + gio(x.hen) + ")").join(", ") + "."), xemTruoc(b)])) lam(b, "s", maGio(t));
  };
  const x = ngayVN(o[0]), tay = el("input", { type: "datetime-local", "aria-label": "Ngày giờ đăng, giờ Việt Nam", value: x.y + "-" + p2(x.m + 1) + "-" + p2(x.d) + "T" + p2(x.h) + ":" + p2(x.p) });
  // Ô nhập luôn hiểu là giờ Việt Nam, kể cả khi máy đang ở múi giờ khác.
  const doc = () => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(tay.value); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) - VN : 0; };
  return [el("div", { class: "chips" }, o.map(t => el("button", { type: "button", class: "tab", onclick: () => chon(t) }, luc(t)))), el("div", { class: "hang" }, tay, el("button", { type: "button", onclick: () => chon(doc()) }, "Hẹn giờ này")), el("p", { class: "note" }, "Giờ Việt Nam. Tới giờ, bot tự đăng dù trang này đang đóng.")];
}

// ===== Giá, ưu đãi =====
const NHAN = [["sale", "Sale"], ["hot", "Hot"], ["flash sale", "Flash sale"], ["siêu khuyến mãi", "Siêu khuyến mãi"], ["ưu đãi", "Ưu đãi đặc biệt"], ["ngày đôi", "Ngày đôi"], ["black friday", "Black Friday"], ["tri ân khách hàng", "Tri ân khách hàng"], ["mùa tạ ơn", "Mùa Tạ ơn"], ["khai trương", "Mừng khai trương"]], NHAN_MA = { sale: 0, hot: 1, flash: 2, sieu: 3, uudai: 4, doi: 5, bf: 6, trian: 7, taon: 8, khai: 9 };
// "3tr", "3tr5", "3.000.000", "890k", "890" → số đồng; không hiểu thì 0.
function docGia(s) {
  const t = String(s || "").trim().toLowerCase().replace(/\s+/g, ""); let m, n = 0;
  if ((m = /^(\d{1,3})(?:tr|triệu)(\d{1,3})$/.exec(t))) n = (Number(m[1]) + Number("0." + m[2])) * 1e6;
  else if ((m = /^(\d{1,3}(?:[.,]\d{1,3})?)(?:tr|triệu)$/.exec(t))) n = Number(m[1].replace(",", ".")) * 1e6;
  else if ((m = /^(\d{1,6}|\d{1,3}(?:[.,]\d{3}))(?:k|nghìn|ngàn)$/.exec(t))) n = Number(m[1].replace(/[.,]/g, "")) * 1e3;
  else if ((m = /^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:đ|đồng|vnđ|vnd)?$/.exec(t))) { n = Number(m[1].replace(/[.,]/g, "")); if (n >= 100 && n < 1e5) n *= 1e3; }
  n = Math.round(n / 1e3) * 1e3; return n >= 5e4 && n <= 1e9 ? n : 0;
}
const giaGoc = (thu, pct) => { const b = thu < 1e6 ? 1e3 : 1e4; return Math.ceil(thu / (1 - pct / 100) / b - 1e-9) * b; }; // cùng cách làm tròn với bot (giaNiemYet trong uu-dai.js)
const tien = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".") + "đ";
function dongGia({ nhan, pct, gia, den, combo }) {
  const n = docGia(gia), p = Number(pct) || 0, d = /^\d{4}-(\d\d)-(\d\d)$/.exec(den || "");
  return [nhan || (p ? "sale" : ""), combo && n ? "combo" : "", p ? p + "%" : "", n ? n / 1e3 + "k" : "", d ? "đến " + d[2] + "/" + d[1] : ""].filter(Boolean).join(" ");
}
// Bốn ô giá dùng chung cho bài đã có và bộ mới. docOGia trả dòng giá để gửi bot, "" nếu bỏ trống, null nếu gõ sai (đã báo).
function khungGia(u) {
  const den = /^(\d\d?)\/(\d\d?)/.exec(u.den || ""), x = ngayVN(Date.now()), nam = den && Date.UTC(x.y, den[2] - 1, +den[1]) < Date.now() - 60 * NGAY ? x.y + 1 : x.y;
  return [el("div", { class: "luoi-nhap" }, el("label", {}, u.combo ? "Giá trọn bộ" : "Giá khách trả", el("input", { name: "gia", inputmode: "text", autocomplete: "off", placeholder: "3tr, 890k…", value: u.thu ? tien(u.thu) : "" })), el("label", {}, "Giảm (%)", el("input", { name: "pct", type: "number", min: "1", max: "90", step: "1", inputmode: "numeric", value: u.pct || "" })),
      el("label", {}, "Nhãn", el("select", { name: "nhan" }, el("option", { value: "" }, "Không nhãn"), NHAN.map(([k, t], i) => el("option", { value: k, selected: NHAN_MA[u.ma] === i }, t)))), el("label", {}, "Đến ngày", el("input", { name: "den", type: "date", value: den ? nam + "-" + p2(den[2]) + "-" + p2(den[1]) : "" }))), el("p", { class: "note goi-y" }), u.mon?.length > 0 && el("p", { class: "note" }, "Bài bán theo " + u.combo + ". " + u.mon.join(" · ") + ". Muốn đổi giá từng món thì ghi vào ô bên dưới, nối các món bằng dấu +."),
    u.mon?.length > 0 && el("label", {}, "Giá từng món", el("input", { name: "mon", type: "text", maxlength: "110", autocomplete: "off", placeholder: "mặt dây 1tr6 30% + dây 550k 30%" }))];
}
function docOGia(f) {
  const mon = f.mon?.value.trim(); if (mon) return [f.nhan.value, mon, dongGia({ den: f.den.value })].filter(Boolean).join(" ");
  const v = { nhan: f.nhan.value, pct: f.pct.value, gia: f.gia.value, den: f.den.value, combo: !!f.mon };
  if (v.gia.trim() && !docGia(v.gia)) { f.gia.focus(); bao("Chưa hiểu giá này. Gõ như 3tr, 890k hoặc 3.000.000.", true); return null; }
  return v.nhan || v.pct || v.gia.trim() ? dongGia(v) : "";
}
function goiYGia(f) { const n = docGia(f.gia.value), p = Number(f.pct.value) || 0; f.querySelector(".goi-y").textContent = f.mon ? (n ? "Khách trả " + tien(n) + " cho trọn bộ." : "") : n && p > 0 && p < 95 ? "Khách trả " + tien(n) + ", giá gốc " + tien(giaGoc(n, p)) + "." : n ? "Khách trả " + tien(n) + "." : p ? "Không ghi giá thì bot lấy giá trên opalina.vn, nếu mẫu đã có trên web." : ""; }
function hopGia(b) {
  // Bài đang theo giá web thì để trống ô giá: bấm Áp giá không vô tình ghi cứng con số của web.
  const u = b.ud || {}, web = u.tuWeb && !u.mon?.length;
  const f = el("form", { oninput: () => goiYGia(f), onsubmit: ev => { ev.preventDefault(); const d = docOGia(f); if (d === "") bao("Nhập giá, phần trăm giảm hoặc chọn nhãn.", true); else if (d) lam(b, "km", "", d); } },
    web && u.chu && el("p", { class: "note" }, "Đang lấy theo giá trên opalina.vn: " + u.chu + ". Chỉ gõ khi muốn ghi giá khác."), khungGia(web ? { ...u, thu: 0, ma: u.maWeb ? "" : u.ma } : u), el("div", { class: "actions" }, el("button", { class: "primary" }, "Áp giá"), /^https:/.test(b.spLink || "") && el("button", { type: "button", onclick: () => lam(b, "km", "web") }, web ? "Cập nhật giá web" : "Lấy giá trên web"), el("button", { type: "button", onclick: () => lam(b, "km", "an") }, "Ẩn giá"), el("button", { type: "button", onclick: () => lam(b, "km", "tat") }, "Tắt ưu đãi")));
  goiYGia(f); return f;
}

// ===== Lời bài =====
function hopLoi(b) {
  const o = el("textarea", { rows: "12", maxlength: "2200", "aria-label": "Lời bài" }), dem = el("span", { class: "muted" }); o.value = b.than;
  const khac = () => o.value.trim() !== b.than.trim(), nho = () => { dem.textContent = [...o.value].length + "/2200"; dangSua = khac() ? khac : null; };
  o.addEventListener("input", nho); nho();
  return [el("p", { class: "note" }, "Giá, kênh mua hàng và hashtag do bot tự ghép ở cuối, không cần gõ vào đây."), o, el("div", { class: "actions" }, el("button", { type: "button", class: "primary", onclick: () => o.value.trim() ? khac() ? lam(b, "sl", "", o.value.trim()) : bao("Lời bài chưa đổi gì.") : bao("Lời bài đang trống.", true) }, "Lưu lời bài"), el("button", { type: "button", onclick: () => { o.value = b.than; nho(); } }, "Bỏ sửa"), dem)];
}
function hopVietLai(b) {
  const g = el("select", { "aria-label": "Phong cách" }, Object.entries(GIONG).filter(([k]) => k !== "event").map(([k, t]) => el("option", { value: k, selected: k === b.giong }, t)), el("optgroup", { label: "Theo dịp" }, DIP.kieu.filter(k => k.theme !== "light").map(k => el("option", { value: "event:" + k.theme, selected: b.giong === "event" && k.theme === b.theme }, k.ten))));
  const y = el("textarea", { rows: "3", maxlength: "600", placeholder: "Ví dụ: vui hơn, gọi má thay vì mẹ (có thể bỏ trống)", "aria-label": "Muốn đổi gì" });
  return [el("label", {}, "Phong cách", g), el("label", {}, "Muốn đổi gì", y), el("div", { class: "actions" }, el("button", { type: "button", class: "primary", onclick: () => lam(b, "r", g.value, y.value.trim()) }, "Viết lại bằng AI"), el("span", { class: "muted" }, "Bản hiện tại vẫn giữ trong Bản trước."))];
}

// ===== Bìa =====
function hopBia(b) {
  const nut = (act, arg, t, on, tat) => el("button", { type: "button", class: "tab" + (on ? " on" : ""), "aria-pressed": String(on), disabled: tat, onclick: () => lam(b, act, arg) }, t), hai = b.nAnh > 1, bo = b.boCuc, ma = b.kieuMa;
  return [el("p", { class: "note" }, "Ảnh sản phẩm giữ nguyên, chỉ phần nền và khung đổi."), el("div", { class: "chips" }, nut("o", "", "Ảnh gốc có logo", bo === "original"), nut("l", "", "Ảnh nhấn", bo === "light"), nut("e", "", "Ảnh dịp lễ", bo === "event"), nut("g", "", "Ghép hai ảnh", bo === "pair", !hai), nut("g", "tapchi", "Ghép kiểu tạp chí", bo === "pair_tapchi", !hai), nut("g", "lehoi", "Ghép kiểu lễ hội", bo === "pair_lehoi", !hai)),
    b.kieuChon.length > 0 && [el("h4", {}, "Style bìa"), el("div", { class: "chips" }, b.kieuChon.map(k => nut("tt", k.ma, k.ten, k.ma === ma, false))), !MAN.style.an() && el("p", { class: "note" }, el("a", { href: "#/style/" + (b.theme || "light") }, "Xem ảnh từng style của dịp này"))],
    b.daiChon?.length > 0 && [el("h4", {}, "Dải giảm giá"), el("div", { class: "chips" }, b.daiChon.map(k => nut("dg", k.ma, k.ten, k.ma === b.daiMa, false)))]];
}

// ===== Ghép vào ngăn xem bài =====
const mo = (ten, ...con) => el("details", { class: "box" }, el("summary", {}, ten), el("fieldset", { class: "thao-tac" }, con));
const nutLam = (b, act, t, lop) => el("button", { type: "button", class: lop, onclick: () => lam(b, act) }, t);
// Phần chung của mọi bài: lệnh đang chạy, kết quả lệnh vừa xong, sổ lệnh gần đây.
function khungLenh(b, ls, cho) {
  for (const l of cho) theo(l.ma, { id: b.id, ten: b.ten, viec: VIEC[l.act] || l.viec, luc: l.luc });
  const cuoi = ls.filter(l => l.tt !== "cho");
  return { dau: [cho.length > 0 && el("section", { class: "box dang-chay" }, el("span", { class: "spin", "aria-hidden": "true" }), el("span", {}, "Bot đang làm: " + (VIEC[cho[0].act] || cho[0].viec) + ". Có thể đóng ngăn này, xong trang sẽ báo.")), cuoi[0] && Date.now() - cuoi[0].xong < 30 * PHUT && cuoi[0].chu && el("section", { class: "box " + (cuoi[0].tt === "xong" ? "good" : "bad") }, el("h3", {}, (cuoi[0].tt === "xong" ? "Vừa xong: " : "Chưa làm được: ") + (VIEC[cuoi[0].act] || cuoi[0].viec) + " · " + luc(cuoi[0].xong)), el("p", { class: "cap" }, cuoi[0].chu))],
    so: cuoi.length > 0 && el("section", { class: "box" }, el("h3", {}, "Lệnh gần đây từ web"), el("dl", {}, cuoi.slice(0, 8).flatMap(l => [el("dt", {}, luc(l.luc)), el("dd", {}, (VIEC[l.act] || l.viec) + " · " + l.ten + " · " + ({ xong: "xong", loi: "chưa làm được", mat: "không rõ kết quả" }[l.tt] || l.tt))]))) };
}
function thaoTac(b, ls = []) {
  if (b.web) return thaoTacWeb(b, ls);
  if (!bat) return { co: false };
  const cho = ls.filter(l => l.tt === "cho"), khoa = cho.length > 0 || b.tt === "posting", R = { co: true, khoa, ...khungLenh(b, ls, cho) };
  const huy = el("button", { type: "button", class: "xau", onclick: async () => { if (await hoiLai("Hủy bài này?", "Hủy bài", el("p", {}, b.tt === "scheduled" ? "Bài đang hẹn " + luc(b.hen) + " sẽ không đăng nữa. Muốn lấy lại thì vào mục Đã hủy, bấm Dùng lại." : "Bài chuyển sang mục Đã hủy, không bị xóa. Muốn lấy lại thì bấm Dùng lại."), { xau: true })) lam(b, "x"); } }, "Hủy bài");
  const luu = nutLam(b, "kl", "Lưu vào kho"), dung = nutLam(b, "kn", "Dùng lại thành nháp mới"), dangNgay = el("button", { type: "button", class: "primary", onclick: () => dang(b) }, b.tt === "failed" ? "Thử đăng lại" : "Đăng ngay");
  const co = { review: [dangNgay, b.doi && nutLam(b, "v", "Tính lại giá"), b.truoc.length > 0 && nutLam(b, "z", "Lấy bản trước"), luu, huy], scheduled: [nutLam(b, "u", "Gỡ lịch để sửa", "primary"), dangNgay, luu, huy], failed: [dangNgay, dung, huy], posted: [dung, b.an ? nutLam(b, "kl", "Đưa lại vào kho") : nutLam(b, "kx", "Bỏ khỏi kho")], saved: [dung, b.an ? nutLam(b, "kl", "Đưa lại vào kho") : nutLam(b, "kx", "Bỏ khỏi kho")], cancelled: [dung] }[b.tt];
  if (b.tt === "scheduled") dangNgay.className = "";
  const sua = b.tt === "review", hen = sua || b.tt === "scheduled";
  R.dau = [R.dau,
    co && el("fieldset", { class: "thao-tac nut-chinh", disabled: khoa }, co), hen && mo(b.tt === "scheduled" ? "Đổi giờ đăng" : "Hẹn giờ đăng", hopGio(b))];
  R.bia = sua && b.nAnh > 0 && mo("Đổi bìa", hopBia(b));
  R.loi = sua && [mo("Sửa lời bài", hopLoi(b)), mo("Viết lại bằng AI", hopVietLai(b))];
  R.gia = sua && mo("Giá và ưu đãi" + (b.gia ? " · " + giaGon(b) : ""), hopGia(b));
  R.webHop = hopWebCuaBai(b);
  return R;
}
