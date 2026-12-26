// Giao diện dashboard: khung trang, các danh sách, ngăn xem bài. Các nút sửa và đăng nằm ở nut.js. Mọi chữ lấy từ dữ liệu đều đặt bằng textContent, không ghép HTML.
"use strict";
const $ = id => document.getElementById(id), PHUT = 60e3, NGAY = 86400e3, VN = 7 * 3600e3;
function el(the, tt = {}, ...con) {
  const n = document.createElement(the);
  for (const [k, v] of Object.entries(tt)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") n.className = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...con.flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== "")); return n;
}
const giu = { doc(k, m) { try { return localStorage.getItem("content." + k) ?? m; } catch { return m; } }, ghi(k, v) { try { localStorage.setItem("content." + k, v); } catch {} } };

const p2 = n => String(n).padStart(2, "0");
const ngayVN = ms => { const d = new Date(ms + VN); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), t: (d.getUTCDay() + 6) % 7, h: d.getUTCHours(), p: d.getUTCMinutes() }; };
const dauNgay = ms => Math.floor((ms + VN) / NGAY) * NGAY - VN;
const gio = ms => { const x = ngayVN(ms); return p2(x.h) + ":" + p2(x.p); };
const ngay = ms => { const x = ngayVN(ms); return p2(x.d) + "/" + p2(x.m + 1) + (x.y !== ngayVN(Date.now()).y ? "/" + x.y : ""); };
const luc = ms => ms ? gio(ms) + " " + ngay(ms) : "";

const TT = { review: ["Chờ duyệt", "prepare"], scheduled: ["Đang hẹn", "shipping"], posting: ["Đang đăng", "new"], posted: ["Đã đăng", "done"], failed: ["Đăng lỗi", "review"], cancelled: ["Đã hủy", "cancelled"], saved: ["Lưu trong kho", "unpaid"],
  web_need: ["Thiếu thông tin", "unpaid"], web_review: ["Chờ duyệt", "prepare"], web_posting: ["Đang đăng", "new"], web_draft: ["Nháp WordPress", "shipping"], web_posted: ["Đã lên web", "done"], web_failed: ["Đăng lỗi", "review"], web_cancelled: ["Đã bỏ", "cancelled"] };
const GIONG = { auto: "Tự chọn", editor: "Tạp chí", stylist: "Phối đồ", yeu: "Tặng người yêu", me: "Tặng mẹ", dongnghiep: "Tặng đồng nghiệp", gift: "Quà tặng chung", sell: "Bán hàng", daily: "Đời thường", event: "Theo dịp" };
const LOI = { n8n_down: "Không kết nối được n8n. Có thể máy chạy n8n đang tắt hoặc mất mạng; bot Telegram lúc này cũng dừng.", n8n_off: "Workflow “Opalina: Content Dashboard (đọc)” chưa bật trên n8n.", n8n_key: "n8n từ chối khóa của dashboard. Kiểm tra N8N_READ_KEY trên Cloudflare có trùng với credential trên n8n không.", n8n_not_configured: "Chưa đặt N8N_READ_URL hoặc N8N_READ_KEY trên Cloudflare.",
  khong_thay: "Không tìm thấy bài này. Có thể bài vừa được dọn.", invalid_login: "Tên đăng nhập hoặc mật khẩu chưa đúng.", too_many_attempts: "Thử sai nhiều lần. Đợi 15 phút rồi thử lại.", invalid_key: "Khóa thiết lập chưa đúng.", weak_password: "Mật khẩu cần từ 10 ký tự.", invalid_username: "Tên gồm 3 đến 32 chữ thường không dấu, số, dấu chấm hoặc gạch.", setup_not_configured: "Chưa đặt SETUP_KEY (từ 32 ký tự) trên Cloudflare.",
  access_denied: "Phiên đăng nhập Google không hợp lệ. Tải lại trang để đăng nhập lại.", het_phien_google: "Phiên đăng nhập Google đã hết hạn. Tải lại trang để đăng nhập lại.", mat_mang: "Mất kết nối mạng.",
  ban_moi: "Bài vừa được sửa ở nơi khác nên lệnh chưa chạy. Trang đã mở bản mới nhất, xem lại rồi bấm lần nữa.", dang_ban: "Bài này đang chạy một lệnh khác. Đợi xong rồi bấm.", dang_dang: "Bài đang được đăng.", lenh_la: "Lệnh chưa đúng dạng. Kiểm tra lại phần vừa nhập.", bot_tat: "Workflow của bot trên n8n đang tắt nên chưa làm gì.", bo_dong: "Bộ này đang được soạn, đã dùng hoặc đã bỏ ở nơi khác. Xem lại danh sách.", thieu_mo_ta: "Ghi thêm tên mẫu và chất liệu hoặc một đặc điểm, để bot không viết nhầm sản phẩm.", chon_cach: "Bộ có cả ảnh và clip. Chọn bài ảnh, bài video hoặc tách hai bài.", nhieu_tep: "Mỗi bộ tối đa 10 ảnh và 1 clip.", tep_la: "Có tệp không đúng loại.", tep_lon: "Tệp này nặng quá mức cho phép.", tep_dut: "Tệp tải lên bị đứt giữa chừng. Bấm lại, phần đã tải xong không phải tải lần nữa.", tep_mat: "Có tệp chưa nằm trên kho ảnh. Bấm lại để tải bổ sung.", chat_la: "Tài khoản Telegram này chưa từng gửi ảnh cho bot.", chua_co_khoa_ghi: "Cloudflare chưa có khóa ghi kho ảnh.", r2_key_ghi: "Kho ảnh từ chối khóa ghi. Kiểm tra R2_GHI_ACCESS_KEY_ID và R2_GHI_SECRET_ACCESS_KEY trên Cloudflare.", r2_key: "Kho ảnh từ chối khóa đọc.", r2_down: "Kho ảnh chưa trả lời. Thử lại sau ít phút.",
  dong_bo_tat: "Workflow “Opalina: Content Dashboard (đồng bộ nguồn)” chưa bật trên n8n.", cai_dat_moi: "Vừa có người khác lưu cài đặt nên chưa lưu phần đang sửa. Bấm Mở bản mới để xem rồi lưu lại.", lich_moi: "Lịch này vừa đổi ở nơi khác, hoặc vừa tới lượt đăng. Trang đã mở bản mới nhất, xem lại rồi bấm lần nữa.", lich_sai: "Lịch chưa đúng.", sp_tat: "Workflow “Opalina: Lấy sản phẩm opalina.vn về soạn bài FB” trên n8n đang tắt nên chưa lấy được ảnh.", sp_dang_ban: "Bộ ảnh của mẫu này đang được soạn. Đợi bản nháp xong rồi bấm.", sp_khong_anh: "Sản phẩm này chưa có ảnh trên opalina.vn. Thêm ảnh cho sản phẩm hoặc tải ảnh ở Soạn bài mới.", sp_khong_co: "Sản phẩm này không còn trên opalina.vn. Bấm làm mới để đọc lại danh sách.", sp_chat_la: "Tài khoản Telegram này chưa từng gửi ảnh cho bot. Chọn tài khoản khác.", sp_tai_anh: "Không tải được ảnh nào của mẫu này từ opalina.vn. Thử lại sau vài phút.", sp_web_loi: "opalina.vn chưa trả lời. Thử lại sau vài phút.", link_tat: "Workflow “Opalina: Đồng bộ link website → bài Facebook” trên n8n đang tắt nên chưa sửa gì.", web_tat: "Phần bài website đang tắt trên trang này. Dùng bot Telegram.", qua_nhieu: "Bấm quá nhiều lần trong một phút. Đợi một chút rồi thử lại." };
const loiChu = e => LOI[e.message] || "Có lỗi (" + e.message + "). Thử lại sau ít phút.";

async function api(duong, tt = {}) {
  let r;
  try { r = await fetch("/api/" + duong, { ...tt, headers: { "X-Opalina-Content": "1", ...(tt.body ? { "content-type": "application/json" } : {}) }, cache: "no-store", redirect: "manual", credentials: "same-origin" }); } catch { throw new Error("mat_mang"); }
  if (r.type === "opaqueredirect") { // Access hết phiên: tải lại một lần để qua Google, không lặp mãi
    if (Date.now() - Number(giu.doc("tai-lai", 0)) > PHUT) { giu.ghi("tai-lai", Date.now()); location.reload(); }
    throw new Error("het_phien_google");
  }
  const v = await r.json().catch(() => ({}));
  if (r.ok) return v;
  if (r.status === 401 && v.loi === "unauthorized" && duong !== "phien" && !$("app").hidden) moCua(v);
  throw Object.assign(new Error(v.loi || "http_" + r.status), { data: v });
}
const gui = (duong, body, method = "POST") => api(duong, { method, body: JSON.stringify(body || {}) });

// ===== Đăng nhập =====
let tao = false, toi = {};
function moCua(v = {}) {
  clearInterval(nhip); $("splash").hidden = true; $("app").hidden = true; $("ngan").hidden = true; $("hop").hidden = true; $("gate").hidden = false; datCua(Boolean(v.chuaCo), v.email);
}
function datCua(m, email) {
  tao = m; if (email) toi.email = email; const f = $("gate-form");
  $("gate-title").textContent = m ? "Tạo tài khoản hoặc đặt lại mật khẩu" : "Đăng nhập trang nội dung";
  $("gate-note").textContent = (toi.email ? "Đã qua Google: " + toi.email + ". " : "") + (m ? "Nhập tên đã có thì mật khẩu của tên đó được thay mới." : "");
  $("gate-key").hidden = !m; f.khoa.required = m; f.matKhau.autocomplete = m ? "new-password" : "current-password";
  $("gate-go").textContent = m ? "Lưu và đăng nhập" : "Đăng nhập"; $("gate-switch").textContent = m ? "Đã có tài khoản? Đăng nhập" : "Tạo tài khoản hoặc quên mật khẩu"; $("gate-err").textContent = "";
}
$("gate-switch").addEventListener("click", () => datCua(!tao));
$("gate-form").addEventListener("submit", async ev => {
  ev.preventDefault(); const f = ev.target, nut = $("gate-go"); nut.disabled = true; $("gate-err").textContent = "";
  try { toi = await gui(tao ? "tao" : "dang-nhap", { ten: f.ten.value, matKhau: f.matKhau.value, nho: f.nho.checked, ...(tao ? { khoa: f.khoa.value } : {}) }); f.reset(); await vao(); }
  catch (e) { $("gate-err").textContent = loiChu(e); } finally { nut.disabled = false; }
});

// ===== Dữ liệu =====
let D = { bai: [], luc: 0, nguoi: {} }, DIP = { lich: [], kieu: [] }, nhip = 0, dangTai = false, daCo = false;
async function tai(moi) {
  if (dangTai && moi !== true) return; dangTai = true; $("lam-moi").disabled = true; $("lam-moi").classList.add("quay");
  try { D = await api(moi === true ? "ds?moi=1" : "ds"); daCo = true; $("bao").hidden = true; tinhTrang(true); }
  catch (e) { if ($("app").hidden) return; $("bao").textContent = loiChu(e) + (daCo ? " Đang hiện dữ liệu lúc " + luc(D.luc) + "." : ""); $("bao").hidden = false; tinhTrang(false); }
  finally { dangTai = false; $("lam-moi").disabled = false; $("lam-moi").classList.remove("quay"); }
  if (!$("app").hidden && !(daCo && man === "huong-dan")) ve();
}
function tinhTrang(ok) { const n = $("tinh-trang"); n.className = "pill" + (ok ? "" : " hong"); n.replaceChildren(el("span", {}, n.title = ok ? "n8n đang chạy · cập nhật " + gio(D.luc) : "Mất kết nối n8n")); }
const tenNguoi = c => D.nguoi?.[c] || "Tài khoản …" + String(c).slice(-4);
const cua = () => { const c = $("nguoi").value; return D.bai.filter(b => !c || b.chat === c); };
const fb = () => cua().filter(b => !b.web), web = () => cua().filter(b => b.web);
const gap = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const khop = (b, tim) => { const t = gap([b.ten, b.id, b.trich, b.uuDai, b.dip, b.kieu, b.sku, b.the].join(" ")); return gap(tim).split(/\s+/).every(w => t.includes(w)); };
const laLai = b => /^D\d{10}x.{6}0$/.test(b.id); // bản do lịch đăng lại tạo (maDangLai trong code/xoay.js); vài bài đầu tiên có đuôi ngẫu nhiên cũng bắt đầu bằng x nên phải so đủ cả đuôi
// Bài gốc và các lượt bot đăng lại nó: b.tu là mã bài gốc của một lượt. Lượt đã lên Page gom vào bài gốc; lượt không còn bài gốc thì đứng riêng.
let LUOT = { d: null, m: new Map(), co: new Set() };
function luotCua(id) {
  if (LUOT.d !== D.bai) { const m = new Map(); for (const b of D.bai) if (b.tu && laLai(b) && b.tt !== "cancelled") { if (!m.has(b.tu)) m.set(b.tu, []); m.get(b.tu).push(b); } for (const ds of m.values()) ds.sort((a, b) => (a.hen || a.sua) - (b.hen || b.sua)); LUOT = { d: D.bai, m, co: new Set(D.bai.map(b => b.id)) }; }
  return LUOT.m.get(id) || [];
}
const laGom = b => { luotCua(""); return laLai(b) && b.tt === "posted" && Boolean(b.tu) && LUOT.co.has(b.tu); }, lanLai = b => laLai(b) ? 0 : luotCua(b.id).filter(x => x.tt === "posted").length;
const theLan = b => { const n = lanLai(b); return b.tt === "posted" && !laLai(b) && el("span", { class: "lan" + (n ? " nhieu" : ""), title: n ? "Bài gốc và " + n + " lượt bot đăng lại" : "Mới lên Page một lần, chưa đăng lại" }, n ? "🔁 Đăng lại " + n + " lần" : "Đăng 1 lần"); };
// Lượt tới của một bài: lượt đã hẹn, hoặc lượt dự kiến trong các lịch đang chạy.
const luotToi = b => Math.min(...luotCua(b.id).filter(x => x.tt === "scheduled").map(x => x.hen), ...XO.lich.filter(x => x.tt === "chay" && x.chat === b.chat).flatMap(x => x.sap.filter(s => s.id === b.id && s.t > Date.now()).slice(0, 1).map(s => s.t)));
const ket = b => ["posting", "web_posting"].includes(b.tt) && Date.now() - b.sua > 15 * PHUT, treGio = b => b.tt === "scheduled" && b.hen < Date.now() - 12 * PHUT;

// ===== Mảnh dùng chung =====
const chip = b => el("span", { class: "chip s-" + (TT[b.tt]?.[1] || "cancelled") }, TT[b.tt]?.[0] || b.tt);
const anhUrl = k => "/api/anh/" + k.split("/").map(encodeURIComponent).join("/");
function hinh(key, thay = "Không có ảnh") {
  const o = el("span", { class: "pic" }); if (!key) { o.textContent = thay; return o; }
  o.append(el("img", { src: anhUrl(key), alt: "", loading: "lazy", decoding: "async", onerror: () => { o.textContent = thay === "Clip" || thay === "Chữ" ? "Lỗi ảnh" : "Chưa tải được ảnh"; } })); return o;
}
// Khung đầu của clip: chỉ tải phần đầu tệp, và chỉ khi thẻ sắp hiện ra. Trình duyệt không đọc được tệp thì vẫn còn chữ "Clip".
const clipCho = new WeakMap(), xemClip = typeof IntersectionObserver === "function" ? new IntersectionObserver(ds => { for (const d of ds) if (d.isIntersecting) {
  const o = d.target, v = el("video", { src: anhUrl(clipCho.get(o)) + "#t=1", preload: "metadata", muted: true, playsinline: true, tabindex: "-1", "aria-hidden": "true" }); xemClip.unobserve(o);
  v.muted = true; v.addEventListener("loadedmetadata", () => { if (v.videoWidth) o.replaceChildren(v); }, { once: true }); v.load();
} }, { rootMargin: "200px" }) : null;
function hinhClip(key) { const o = el("span", { class: "pic" }, "Clip"); if (key && xemClip) { clipCho.set(o, key); xemClip.observe(o); } return o; }
// Bài ảnh hay bài clip: chữ dùng chung cho mọi danh sách, và nhãn ở góc hình.
const loaiBai = b => b.nClip || b.clip ? "clip" : b.nAnh || b.anh ? "ảnh" : "chữ", hinhBai = b => b.anh || !(b.nClip || b.clip) ? hinh(b.anh, "Bài chữ") : hinhClip(typeof b.clip === "string" ? b.clip : "");
const nhanLoai = (loai, nho) => el("span", { class: "loai" + (nho ? " nho" : "") + (loai === "clip" ? " clip" : "") }, loai === "clip" ? "Clip" : loai === "ảnh" ? "Ảnh" : "Chữ");
const lienKet = id => "#/" + man + "/" + id;
const thoiDiem = b => b.tt === "scheduled" ? "Hẹn " + luc(b.hen) : (b.tt === "posted" ? "Đăng " : b.tt === "saved" ? "Lưu " : "Sửa ") + luc(b.sua) + (laLai(b) ? " · 🔁 đăng lại" : "");
// Thẻ nhỏ chỉ ghi giá khách trả và phần trăm giảm; mở bài mới thấy đủ giá gốc, số tiết kiệm.
const giaGon = b => (b.gia || "").split(" (")[0] + (/giảm [\d,]+%/.exec(b.gia || "")?.[0].replace(/^/, " · ") || "");
const the = b => el("a", { class: "p", href: lienKet(b.id) }, hinhBai(b), nhanLoai(loaiBai(b)), el("span", { class: "p-body" }, el("b", {}, b.ten), el("span", { class: "muted" }, [b.uuDai, giaGon(b)].filter(Boolean).join(" · ")), chip(b), theLan(b), theLen(b), el("small", { class: "muted" }, thoiDiem(b)), b.the && el("small", { class: "the-sk", title: "Thẻ sự kiện" }, b.the)));
const dong = (b, phu) => el("a", { class: "row", href: lienKet(b.id) }, b.web ? hinh(b.anh, "Chữ") : hinhBai(b), el("span", {}, el("b", {}, b.ten, !b.web && [" ", nhanLoai(loaiBai(b), true)]), el("small", {}, phu)), chip(b));
// Mọi lần một bài lên Page: bài gốc trước, rồi từng lượt đăng lại, mỗi lần một link riêng.
const dsLanDang = b => el("ol", { class: "ds-lan" }, [b, ...luotCua(b.id)].map((x, i) => el("li", {}, el("a", { href: lienKet(x.id) }, i ? "Đăng lại lần " + i : "Bài gốc"), " · " + (x.tt === "posted" ? luc(x.sua) : x.tt === "scheduled" ? "hẹn " + luc(x.hen) : TT[x.tt]?.[0] || x.tt), x.link && [" · ", el("a", { href: x.link, target: "_blank", rel: "noopener noreferrer" }, "Xem trên Facebook")])));
const theLai = b => { const ds = luotCua(b.id).filter(x => x.tt === "posted"), toi = luotToi(b); return el("div", { class: "row lai" }, el("a", { href: lienKet(b.id), "aria-label": "Mở " + b.ten }, hinhBai(b)), el("div", { class: "row-chu" }, el("a", { href: lienKet(b.id) }, el("b", {}, b.ten)), el("span", { class: "row-gia" }, [b.uuDai, giaGon(b)].filter(Boolean).join(" · ")),
  el("span", { class: "hang-the" }, theLan(b), nhanLoai(loaiBai(b), true), b.the && el("small", { class: "the-sk" }, b.the)), el("small", {}, "Lần gần nhất " + luc(ds.at(-1).sua) + (Number.isFinite(toi) ? " · lượt tới " + luc(toi) : " · chưa có lượt tới")), dsLanDang(b))); };
const trong = s => el("p", { class: "empty" }, s);
const hinhVe = d => { const i = document.createElementNS("http://www.w3.org/2000/svg", "svg"); i.setAttribute("viewBox", "0 0 24 24"); i.setAttribute("class", "i"); i.setAttribute("aria-hidden", "true"); i.innerHTML = d; return i; }; // d là hằng trong mã, không phải dữ liệu
// Hai cách hiện danh sách: từng hàng có ảnh lớn, hoặc lưới theo số cột trong Cài đặt. Mỗi màn nhớ riêng trên từng máy.
const kieuXem = k => giu.doc("kieu." + k, "") === "luoi" ? "luoi" : "hang";
const nutKieu = k => el("div", { class: "kieu-xem", role: "group", "aria-label": "Cách hiện danh sách" }, [["hang", "Danh sách", '<rect x="3" y="4" width="5" height="6" rx="1"/><rect x="3" y="14" width="5" height="6" rx="1"/><path d="M12 6h9M12 9h6M12 16h9M12 19h6"/>'], ["luoi", "Lưới", '<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="8" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>']].map(([m, t, d]) => el("button", { type: "button", class: kieuXem(k) === m ? "on" : null, "aria-pressed": String(kieuXem(k) === m), title: "Xem dạng " + t.toLowerCase(), onclick: () => { giu.ghi("kieu." + k, m); ve(); } }, hinhVe(d), el("span", {}, t))));
const tabs = (ds, on, chon) => el("div", { class: "chips" }, ds.map(([k, t, n]) => el("button", { class: "tab" + (k === on ? " on" : ""), type: "button", "aria-pressed": String(k === on), onclick: () => chon(k) }, t + (n === undefined ? "" : " · " + n))));
// Phân trang như telebot.opalina.vn: "Mỗi trang" 10/20/30 ở góc trên, dưới danh sách có ‹ Trang trước, ô chọn trang và Trang sau ›.
// Chỉ thẻ của trang đang xem được dựng, nên ảnh của các trang khác không gọi tới Worker.
const CO_TRANG = [10, 20, 30]; let moiTrang = Number(giu.doc("moi-trang", 20)); if (!CO_TRANG.includes(moiTrang)) moiTrang = 20;
function phanTrang(ds, trang, sang, donVi = "bài") {
  const so = Math.max(1, Math.ceil(ds.length / moiTrang)), t = Math.min(Math.max(0, trang || 0), so - 1); // danh sách vừa ngắn lại thì lùi về trang cuối còn bài
  return { hien: ds.slice(t * moiTrang, (t + 1) * moiTrang), thanh: ds.length > 0 && el("div", { class: "pager", role: "navigation", "aria-label": "Phân trang" },
    t > 0 && el("button", { type: "button", onclick: () => sang(t - 1) }, "‹ Trang trước"),
    so > 1 && el("select", { "aria-label": "Đến trang", title: "Chọn trang để đến ngay", onchange: ev => sang(Number(ev.target.value)) }, Array.from({ length: so }, (_, i) => el("option", { value: i, selected: i === t }, "Trang " + (i + 1) + "/" + so))),
    el("span", { class: "muted" }, ds.length + " " + donVi), t + 1 < so && el("button", { type: "button", onclick: () => sang(t + 1) }, "Trang sau ›")) };
}
const lenDau = o => { if (o && o.getBoundingClientRect().top < 0) o.scrollIntoView({ block: "start" }); }; // sang trang thì về đầu danh sách
// Ô lọc theo thẻ sự kiện: chỉ hiện các thẻ đang có bài, thẻ có bài mới nhất lên trước.
function oThe(khoa, ds) {
  const dem = new Map(), on = loc[khoa + ".the"] || ""; for (const b of [...ds].sort((a, b) => b.sua - a.sua)) dem.set(b.the || "", (dem.get(b.the || "") || 0) + 1);
  const muc = [...[...dem].filter(([k]) => k), ...(dem.get("") && dem.size > 1 ? [["-", dem.get("")]] : [])]; if (on && !muc.some(([k]) => k === on)) muc.unshift([on, 0]);
  return muc.length > 0 && el("select", { id: "loc-the", "aria-label": "Lọc theo thẻ sự kiện", onchange: ev => { loc[khoa + ".the"] = ev.target.value; loc[khoa + ".t"] = 0; ve(); } }, el("option", { value: "" }, "Mọi sự kiện"), muc.map(([k, n]) => el("option", { value: k, selected: k === on }, (k === "-" ? "Không thuộc sự kiện" : k) + " · " + n)));
}
const dungThe = (b, khoa) => { const k = loc[khoa + ".the"]; return !k || (k === "-" ? !b.the : b.the === k); };
const luoiCu = {};
function luoi(ds, khoa, dungThe, lop, rong) {
  if (!ds.length) return trong(rong);
  const { hien, thanh } = phanTrang(ds, loc[khoa + ".t"], t => { loc[khoa + ".t"] = t; ve(); lenDau($("man")); });
  // Trang tự làm mới mỗi phút: các thẻ không đổi thì giữ nguyên phần đang hiện, không tải lại ảnh.
  const moi = el("div", { class: lop }, hien.map(dungThe)); if (!luoiCu[khoa]?.goc.isEqualNode(moi)) luoiCu[khoa] = { goc: moi.cloneNode(true), hien: moi }; // so với bản lúc dựng, vì clip tải xong thì thẻ đang hiện đã khác
  return el("div", {}, luoiCu[khoa].hien, thanh);
}
function oTim(khoa, goiY) {
  let cho; return el("input", { type: "search", id: "tim", placeholder: goiY, "aria-label": goiY, value: loc[khoa] || "", oninput: ev => { clearTimeout(cho); loc[khoa] = ev.target.value; loc[khoa.replace("tim", "t")] = 0; cho = setTimeout(ve, 220); } });
}
function bao(s, xau = false) { const t = $("toast"); t.textContent = s; t.classList.toggle("hong", xau); t.classList.add("show"); clearTimeout(bao.t); bao.t = setTimeout(() => t.classList.remove("show"), Math.min(9000, 2200 + s.length * 45)); }

// ===== Các màn hình =====
const loc = {}; let man = "tong-quan";
const dipToi = () => DIP.lich.filter(o => o.den > Date.now());
const conNgay = o => { const n = Math.round((dauNgay(o.tu) - dauNgay(Date.now())) / NGAY); return n > 0 ? "còn " + n + " ngày" : "đang diễn ra"; };
const ngayDip = o => o.ngay.slice(6, 8) + "/" + o.ngay.slice(4, 6) + "/" + o.ngay.slice(0, 4);

const MAN = {
  "tong-quan": { ten: "Tổng quan", mo: "Việc đang chờ, bài sắp đăng và dịp sắp tới", icon: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    ve() {
      const f = fb(), w = web(), nhap = f.filter(b => b.tt === "review"), hen = f.filter(b => b.tt === "scheduled").sort((a, b) => a.hen - b.hen), tuan = f.filter(b => b.tt === "posted" && b.sua > Date.now() - 7 * NGAY);
      const loi = [...f.filter(b => b.tt === "failed" || ket(b) || treGio(b)), ...w.filter(b => b.tt === "web_failed" || b.tt === "web_need" || ket(b))];
      const sapDang = [...hen.map(b => ({ b, t: b.hen })), ...duKienLai().filter(x => x.t > Date.now())].sort((a, b) => a.t - b.t); // bài hẹn giờ và các lượt của lịch đăng lại
      const lyDo = b => ket(b) ? "Đang đăng quá 15 phút chưa xong" : treGio(b) ? "Quá giờ hẹn " + luc(b.hen) + " mà chưa đăng" : b.tt === "web_need" ? "Bài web còn thiếu thông tin" : (b.web ? "Bài web: " : "") + (b.loi || "Đăng lỗi");
      const o = (so, t, mau, h) => el("a", { class: "stage-card s-" + mau, href: h }, el("strong", {}, String(so)), el("span", { class: "muted" }, t));
      return [el("div", { class: "board" }, o(nhap.length, "Nháp chờ duyệt", "prepare", "#/bai-viet"), o(sapDang.length, "Sắp đăng", "shipping", "#/lich"), o(loi.length, "Cần xử lý", "review", "#/tong-quan"), o(tuan.length, "Đã đăng 7 ngày qua", "done", "#/bai-viet"), o(w.filter(b => ["web_review", "web_draft"].includes(b.tt)).length, "Bài web chờ đăng", "new", "#/web")),
        hopGoiY(),
        el("div", { class: "grid2" },
          el("section", { class: "card" }, el("h2", {}, "Cần xử lý"), loi.length ? el("div", { class: "rows" }, loi.slice(0, 8).map(b => dong(b, lyDo(b)))) : trong("Không có bài lỗi hay bài thiếu thông tin.")),
          el("section", { class: "card" }, el("h2", {}, "Sắp đăng"), sapDang.length ? el("div", { class: "rows" }, sapDang.slice(0, 6).map(x => x.b ? dong(x.b, luc(x.t) + (x.b.uuDai ? " · " + x.b.uuDai : "")) : el("a", { class: "row no-pic", href: "#/dang-lai" }, el("span", { class: "icon", "aria-hidden": "true" }, "↻"), el("span", {}, el("b", {}, x.ten), el("small", {}, luc(x.t))), el("span", { class: "muted" }, "Đăng lại")))) : trong("Chưa hẹn giờ bài nào.")),
          el("section", { class: "card" }, el("h2", {}, "Dịp sắp tới"), el("div", { class: "rows" }, dipToi().slice(0, 5).map(d => el("a", { class: "row no-pic", href: "#/dip" }, el("span", { class: "icon" }, d.icon), el("span", {}, el("b", {}, d.ten), el("small", {}, ngayDip(d) + " · bán từ " + ngay(d.tu))), el("span", { class: "muted" }, conNgay(d)))))),
          el("section", { class: "card" }, el("h2", {}, "Nháp mới nhất"), nhap.length ? el("div", { class: "rows" }, nhap.slice(0, 6).map(b => dong(b, thoiDiem(b)))) : trong("Không có nháp nào đang chờ."))) ];
    } },
  soan: { ten: "Soạn bài mới", mo: "Tải ảnh, clip lên rồi để bot viết bài và dựng bìa", icon: '<path d="M12 20h9"/><path d="M16.500 3.500a2.120 2.120 0 0 1 3 3L7 19l-4 1 1-4Z"/>', an: () => !SO.mo, so: () => SO.bo.filter(b => b.tt === "cho").length, giu: () => manSoan, ve: veSoan },
  "bai-viet": { ten: "Bài viết FB", trang: () => true, mo: "Bài Facebook của Page Opalina Pearl. Thẻ 🌐: mẫu đã lên website chưa", icon: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>', so: () => fb().filter(b => b.tt === "review").length,
    ve() {
      const NHOM = [["", "Tất cả", b => b.tt !== "saved"], ["nhap", "Chờ duyệt", b => b.tt === "review"], ["hen", "Đang hẹn", b => b.tt === "scheduled"], ["dang", "Đã đăng", b => ["posted", "posting"].includes(b.tt)], ["lai", "🔁 Đăng lại FB", b => lanLai(b) > 0], ["loi", "Đăng lỗi", b => b.tt === "failed"], ["huy", "Đã hủy", b => b.tt === "cancelled"]];
      const tat = fb().filter(b => !laGom(b) && (!loc["bai.tim"] || [b, ...luotCua(b.id)].some(x => khop(x, loc["bai.tim"])))), coThe = tat.filter(b => dungThe(b, "bai")), co = coThe.filter(b => dungLen(b, "bai")), on = loc["bai.nhom"] || "", tim = co.filter(NHOM.find(n => n[0] === on)[2]);
      // Tab Đã đăng tách được bài mới lên Page một lần với bài đã đăng lại; các lượt đăng lại gom vào bài gốc nên một mẫu chỉ hiện một thẻ.
      const LAN = [["", "Mọi bài", () => true], ["mot", "Đăng 1 lần", b => !lanLai(b) && !laLai(b)], ["nhieu", "Đăng lại nhiều lần", b => lanLai(b) > 0]], lan = on === "dang" ? loc["bai.lan"] || "" : "", ds = tim.filter(LAN.find(n => n[0] === lan)[2]), luot = ds.reduce((n, b) => n + lanLai(b), 0), an = ds.filter(b => b.an).length;
      if (on === "hen") ds.sort((a, b) => a.hen - b.hen); if (on === "lai") ds.sort((a, b) => luotCua(b.id).findLast(x => x.tt === "posted").sua - luotCua(a.id).findLast(x => x.tt === "posted").sua);
      return [tabs(NHOM.map(([k, t, f]) => [k, t, co.filter(f).length]), on, k => { loc["bai.nhom"] = k; loc["bai.t"] = 0; ve(); }), locLen("bai", coThe.filter(NHOM.find(n => n[0] === on)[2])), el("div", { class: "toolbar" }, oTim("bai.tim", "Tìm tên mẫu, mã bài, thẻ sự kiện…"), oThe("bai", tat.filter(NHOM.find(n => n[0] === on)[2]))),
        on === "dang" && el("div", { class: "hang-len", role: "group", "aria-label": "Lọc theo số lần đăng" }, LAN.map(([k, t, f]) => el("button", { class: "tab" + (k === lan ? " on" : ""), type: "button", "aria-pressed": String(k === lan), onclick: () => { loc["bai.lan"] = k; loc["bai.t"] = 0; ve(); } }, t + " · " + tim.filter(f).length))),
        ["dang", "lai"].includes(on) && ds.length > 0 && el("p", { class: "note" }, ds.length + " bài gốc" + (luot ? ", bot đã đăng lại thêm " + luot + " lượt" + (on === "dang" ? " (gom vào bài gốc, xem ở tab Đăng lại FB)" : "") : "") + "." + (an ? " " + an + " bài đã bỏ khỏi kho mẫu nên không được chọn để đăng lại." : ""), on === "lai" && XO.mo && [" ", el("a", { href: "#/dang-lai" }, "Mở lịch đăng lại")]),
        on === "lai" ? luoi(ds, "bai", theLai, "rows lon", "Chưa có bài nào được đăng lại. Tạo lịch ở màn Đăng lại FB, bài lên lần hai sẽ hiện ở đây.") : luoi(ds, "bai", the, "gridp", "Không có bài nào ở mục này.")];
    } },
  lich: { ten: "Lịch đăng", mo: "Bài đang hẹn, bài đã đăng và các dịp lễ, theo giờ Việt Nam", icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', so: () => fb().filter(b => b.tt === "scheduled").length, ve: lich },
  "dang-lai": { ten: "Đăng lại FB", trang: () => XO.mo && (NV || coLuoi()), mo: "Tự đăng lại bài cũ lên Page Facebook Opalina Pearl theo lịch. Không đăng lên website", icon: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', an: () => !XO.mo, so: () => goiYLai().length || XO.lich.filter(x => x.tt === "chay").length, giu: true, ve: veXoay },
  kho: { ten: "Kho mẫu", trang: () => true, mo: "Bản đã lưu và bài đã đăng, để dùng lại", icon: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    ve() {
      const co = fb().filter(b => !b.an && !laLai(b) && ["saved", "posted"].includes(b.tt)), on = loc["kho.nhom"] || "saved", tim = co.filter(b => !loc["kho.tim"] || khop(b, loc["kho.tim"])), hop = tim.filter(b => dungThe(b, "kho"));
      return [tabs([["saved", "Đã lưu", hop.filter(b => b.tt === "saved").length], ["posted", "Đã đăng", hop.filter(b => b.tt === "posted").length]], on, k => { loc["kho.nhom"] = k; loc["kho.t"] = 0; ve(); }),
        el("div", { class: "toolbar" }, oTim("kho.tim", "Tìm tên mẫu, thẻ sự kiện…"), oThe("kho", tim.filter(b => b.tt === on))),
        luoi(hop.filter(b => b.tt === on), "kho", the, "gridp", on === "saved" ? "Chưa lưu bản nào. Mở một bản nháp rồi bấm Lưu vào kho để giữ thiết kế đó." : "Chưa có bài đã đăng nào khớp.")];
    } },
  web: { ten: "Bài website", trang: () => loc["web.nhom"] !== "opalina" || SPW.sp.length > 0, mo: "Bài sản phẩm cho opalina.vn. Thẻ 📄: mẫu đã đăng lên Page chưa", icon: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"/>', so: () => web().filter(b => ["web_need", "web_review", "web_draft", "web_failed"].includes(b.tt)).length,
    ve() {
      const NHOM = [["", "Tất cả", b => b.tt !== "web_cancelled"], ["need", "Thiếu thông tin", b => b.tt === "web_need"], ["cho", "Chờ duyệt", b => b.tt === "web_review"], ["nhap", "Nháp WordPress", b => b.tt === "web_draft"], ["dang", "Đã lên web", b => ["web_posted", "web_posting"].includes(b.tt)], ["loi", "Đăng lỗi", b => b.tt === "web_failed"], ["bo", "Đã bỏ", b => b.tt === "web_cancelled"]], coSp = SPW.mo || !SPW.biet;
      const tat = web().filter(b => !loc["web.tim"] || khop(b, loc["web.tim"])), co = tat.filter(b => dungLen(b, "web")), on = loc["web.nhom"] === "opalina" && !coSp ? "" : loc["web.nhom"] || "", muc = tabs([...NHOM.map(([k, t, f]) => [k, t, co.filter(f).length]), ...(coSp ? [["opalina", "🛍️ Bài opalina.vn", SPW.biet ? choSpWeb() : undefined]] : [])], on, k => { loc["web.nhom"] = k; loc["web.t"] = 0; ve(); if (k === "opalina") hoiSpWeb(5 * PHUT); });
      if (on === "opalina") return [muc, ...veSpWeb()].filter(Boolean);
      return [muc, locLen("web", tat.filter(NHOM.find(n => n[0] === on)[2])), el("div", { class: "toolbar" }, oTim("web.tim", "Tìm tên sản phẩm, SKU…"), nutKieu("web")),
        kieuXem("web") === "luoi" ? luoi(co.filter(NHOM.find(n => n[0] === on)[2]), "web", theWebLuoi, "gridp", "Không có bài web nào ở mục này.") : luoi(co.filter(NHOM.find(n => n[0] === on)[2]), "web", theWebHang, "rows lon", "Không có bài web nào ở mục này."), batWeb && el("p", { class: "note" }, "Thêm bài mới: mở một bài Facebook có ảnh hoặc clip, vào mục Bài website rồi bấm Soạn bài website.")].filter(Boolean);
    } },
  link: { ten: "Gắn link", trang: () => LK.mo && LK.bai.length > 0, mo: "Đưa link sản phẩm opalina.vn vào clip và bài đã đăng trên Page", icon: '<path d="M10 13a5 5 0 0 0 7.500.500l3-3a5 5 0 0 0-7-7l-1.700 1.700"/><path d="M14 11a5 5 0 0 0-7.500-.500l-3 3a5 5 0 0 0 7 7l1.700-1.700"/>', an: () => !LK.mo, so: () => linkCanXem().length, ve: veLink },
  dip: { ten: "Dịp lễ", mo: "Lịch bán hàng và kiểu trang trí của từng dịp", icon: '<path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M2 7h20v5H2zM12 22V7"/><path d="M12 7S9 2 6.500 4 9 7 12 7Zm0 0s3-5 5.500-3S15 7 12 7Z"/>',
    ve() {
      const f = fb().filter(b => b.tt !== "cancelled"), n = loc["dip.n"] || 12, ds = dipToi();
      return [hopLichGoogle(), el("section", { class: "card" }, el("h2", {}, "Các dịp trong 12 tháng tới"), el("div", { class: "rows" }, ds.slice(0, n).map(d => { const so = f.filter(b => b.theme === d.theme && b.sua > d.tu - 45 * NGAY).length; return el("div", { class: "row no-pic" }, el("span", { class: "icon" }, d.icon), el("span", {}, el("b", {}, d.ten), el("small", {}, ngayDip(d) + " · bán từ " + ngay(d.tu) + " đến " + ngay(d.den) + (so ? " · " + so + " bài đã soạn" : "")), el("small", {}, d.loi)), el("span", { class: "muted" }, conNgay(d))); })), ds.length > n && el("div", { class: "more" }, el("button", { type: "button", onclick: () => { loc["dip.n"] = n + 24; ve(); } }, "Xem thêm"))),
        el("section", { class: "card" }, el("h2", {}, "Style bìa theo dịp"), DIP.kieu.map(k => el("details", { open: loc["dip.mo"] === k.theme, ontoggle: ev => { if (ev.target.open) loc["dip.mo"] = k.theme; else if (loc["dip.mo"] === k.theme) loc["dip.mo"] = ""; } }, el("summary", {}, k.ten + " · " + k.kieu.length + " style"), el("div", { class: "kieu" }, k.kieu.map(t => el("span", {}, t))), !MAN.style.an() && el("p", {}, el("a", { href: "#/style/" + k.theme }, "Xem ảnh, bật tắt, tạo style mới")), k.mua && el("p", { class: "note" }, k.mua), k.tranh && el("p", { class: "note" }, "Tránh: " + k.tranh)))) ].filter(Boolean);
    } },
  style: { ten: "Style theo dịp", mo: "Chọn bìa, bố cục, bảng giá cho từng dịp và tạo style mới", icon: '<circle cx="13.5" cy="6.5" r=".8"/><circle cx="17.5" cy="10.5" r=".8"/><circle cx="8.5" cy="7.5" r=".8"/><circle cx="6.5" cy="12.5" r=".8"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 1.7-.9 1.7-1.7 0-.5-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6h2a5.5 5.5 0 0 0 5.5-5.5C22 6 17.5 2 12 2Z"/>', an: () => !QL.mo || !QL.cai.styleDip, giu: true, ve: veStyle },
  "don-dep": { ten: "Dọn dẹp", trang: () => QL.mo && KHO.dl?.ds?.length, mo: "Ảnh, clip và bản nháp không còn dùng", icon: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>', an: () => !QL.mo, giu: true, ve: veDon },
  "cai-dat": { ten: "Cài đặt", so: () => canhBaoNguon().length, mo: "Kênh mua hàng, giờ đăng, giá, người viết, số cột và đồng bộ", icon: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>', an: () => !QL.mo, giu: true, ve: veCai },
  "huong-dan": { ten: "Hướng dẫn", mo: "Trang này làm được gì và xử lý khi gặp lỗi", icon: '<circle cx="12" cy="12" r="10"/><path d="M9.090 9a3 3 0 0 1 5.830 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    ve: () => [bat ? el("section", { class: "card" }, el("h2", {}, "Sửa và đăng bài từ trang này"), el("p", {}, "Mở một bài Facebook là thấy các nút. Mỗi nút do chính bot Telegram làm, nên kết quả giống hệt khi bấm trên bot, và hai bên luôn cùng một bài."), el("ul", {}, el("li", {}, "Đăng ngay và hẹn giờ luôn hỏi lại, có bìa và trọn lời bài để xem lần cuối."), el("li", {}, "Bấm hai lần, hay web và Telegram cùng bấm đăng, thì vẫn chỉ có một bài trên Page."), el("li", {}, "Bài vừa được sửa trên bot thì trang mở bản mới nhất trước, không ghi đè."), el("li", {}, "Bot chỉ nhắn Telegram khi bài đã đăng hoặc đăng lỗi. Các lần sửa từ web không nhắn."), QL.mo && el("li", {}, "Cài đặt: đổi kênh mua hàng, giờ đăng, mức in số tiền, model viết, số bài mỗi hàng. Lưu xong là bot dùng ngay, kể cả khi soạn trên Telegram. Mục Đồng bộ cho biết dịp lễ, model lấy ở đâu và lần kiểm tra gần nhất."), el("li", {}, "Thẻ 🌐 ở Bài viết FB cho biết mẫu đã lên opalina.vn chưa, thẻ 📄 ở Bài website cho biết mẫu đã đăng Page chưa. Bấm hàng lọc phía trên danh sách để chỉ xem một loại; mở bài rồi bấm thẻ là sang bài bên kia."), SPW.mo && el("li", {}, "Bài website, tab Bài opalina.vn: sản phẩm trên web chưa có bài trên Page. Bấm Đưa vào bot Telegram hoặc Soạn ngay ở đây, bot lấy ảnh, tên, link về để soạn. Trên bot: /chuafb."), LK.mo && el("li", {}, "Sửa lời bài đã đăng: mở bài, bấm Sửa lời bài trên Page. Chỉ phần lời đổi, trang hỏi lại trước khi sửa."), LK.mo && el("li", {}, "Gắn link: clip và bài trên Page chưa trỏ đúng sản phẩm opalina.vn. Bấm bài, chọn mẫu, xem dòng sẽ đổi rồi bấm Đổi link trên Page. Giống lệnh /link trên bot; chỉ link đổi, chữ khác giữ nguyên."), XO.mo && el("li", {}, "Đăng lại FB: chọn bài đã đăng trên Page Facebook, giờ đăng và thời gian, bot tự đăng lại lên chính Page đó theo vòng: ảnh clip xen kẽ, 2 ảnh rồi 2 clip, cũ nhất trước, ngẫu nhiên hoặc tự xếp. Bài hết ưu đãi, hết dịp hoặc hết hàng trên web thì tự bỏ qua. Dịp lễ có từ 2 bài đã đăng thì bot tự gom thành lịch nháp; bài mới của dịp tự vào nháp, còn lịch đã bật thì bot hỏi trước khi thêm. Trên bot: gõ “đăng ngày 2 lần 8h sáng 18h chiều” hoặc /xoay."), XO.mo && el("li", {}, "Thẻ sự kiện như Christmas2026, Tet2027, 2-2-2027: bài nào cũng tự có thẻ theo dịp trang trí, hoặc theo dịp lễ lớn lúc bài lên. Lọc theo thẻ ở Bài viết FB và Kho mẫu; đổi thẻ trong mục Thông tin của bài. Bài lên Facebook tự có hashtag của thẻ đó, ví dụ #Christmas2026."), QL.mo && el("li", {}, "Dọn dẹp: xem tệp nào không còn bài nào dùng và giữ tới ngày nào. Trang chỉ báo cáo, không xóa."), SO.mo && el("li", {}, "Soạn bài mới: chọn ảnh, clip, ghi mô tả rồi bấm Soạn bài. Bộ tải ở đây gửi được sang Telegram, và bộ gửi từ Telegram cũng soạn được ở đây."), batWeb && el("li", {}, "Bài website: mở bài Facebook, vào mục Bài website để soạn. Đọc trọn bài, xem SEO, rồi lưu nháp WordPress hoặc đăng lên opalina.vn. Bấm lại nhiều lần vẫn chỉ có một sản phẩm."), batWeb && el("li", {}, "Sửa bài website chưa đăng: đổi tiêu đề, ảnh, danh mục, phân loại, SKU, giá ngay trong bài; đổi tiêu đề thì bot giữ đúng từng chữ và viết lại lời mô tả cho khớp; lưu từng phần hoặc bấm Lưu cả để bot lưu lần lượt. Thiếu hoặc sai thông tin thì điền ở Bổ sung thông tin, soạn lại; xong trang ghi rõ đã đổi những gì."), batWeb && el("li", {}, "Sản phẩm đang bán trên opalina.vn: sửa ở ô Tiêu đề hoặc mục Sửa nội dung. Bot soạn một bản sửa riêng, trang đang bán chưa đổi; xem hai bản cạnh nhau rồi bấm Cập nhật lên opalina.vn. Bản trước được cất ở mục Bản cũ để lấy lại. Ai đã sửa tay trong WordPress thì trang báo trước khi thay. Giá, SKU, size, phân loại vẫn sửa trong WordPress."), batWeb && el("li", {}, "Khung Nên xem lại chỉ nhắc, không chặn đăng. Mỗi dòng nói rõ nghĩa là gì và có nút tới đúng chỗ sửa."), !(SO.mo && batWeb) && el("li", {}, [!SO.mo && "Soạn bài mới từ ảnh", !batWeb && "Bài website"].filter(Boolean).join(" và ") + " vẫn làm trên bot.")))
      : el("section", { class: "card" }, el("h2", {}, "Đang ở chế độ chỉ xem"), el("p", {}, "Trang này đọc cùng dữ liệu với bot Telegram. Soạn, sửa, đổi giá, hẹn giờ và đăng bài làm trên bot. Sửa trên bot xong, bấm nút làm mới ở góc trên là thấy; trang cũng tự cập nhật mỗi phút."), el("p", {}, "Muốn sửa một bài: mở bài, bấm Chép lệnh, dán vào bot Telegram.")),
      el("section", { class: "card" }, el("h2", {}, "Khi gặp lỗi"), el("ul", {}, el("li", {}, "“Không kết nối được n8n”: kiểm tra máy chạy n8n và mạng ở shop. Bot Telegram cũng dừng trong lúc này."), el("li", {}, "“Chưa tải được ảnh”: tệp không còn trong kho ảnh, hoặc khóa kho ảnh trên Cloudflare đã hết hạn."), el("li", {}, "“Quá giờ hẹn mà chưa đăng”: n8n dừng đúng lúc tới giờ. Khi n8n chạy lại, bài được đăng ở lượt kế tiếp."), el("li", {}, "“Đăng lỗi”: mở Page kiểm tra bài đã lên chưa trước khi bấm Thử đăng lại."), el("li", {}, "“Không rõ kết quả”: lượt chạy trên n8n bị ngắt giữa chừng. Mở lại bài xem đang ở trạng thái nào rồi mới bấm tiếp.")))] },
};

function lich() {
  const kieu = loc["lich.kieu"] || giu.doc("lich", "thang"), moc = loc["lich.moc"] || Date.now(), m = ngayVN(moc), nay = dauNgay(Date.now());
  const dauThang = Date.UTC(m.y, m.m, 1) - VN, dau = kieu === "tuan" ? dauNgay(moc) - m.t * NGAY : dauThang - ngayVN(dauThang).t * NGAY, soNgay = kieu === "tuan" ? 7 : Math.ceil((Date.UTC(m.y, m.m + 1, 1) - VN - dau) / NGAY / 7) * 7;
  const doi = d => { loc["lich.moc"] = kieu === "tuan" ? moc + d * 7 * NGAY : Date.UTC(m.y, m.m + d, 1) - VN; ve(); }, chon = k => { loc["lich.kieu"] = k; giu.ghi("lich", k); ve(); };
  const viec = fb().filter(b => ["scheduled", "posted", "posting"].includes(b.tt)).map(b => ({ b, t: b.tt === "scheduled" ? b.hen : b.sua })).concat(duKienLai()).sort((a, b) => a.t - b.t);
  const o = Array.from({ length: soNgay }, (_, i) => {
    const d = dau + i * NGAY, x = ngayVN(d), ma = x.y + p2(x.m + 1) + p2(x.d), le = DIP.lich.filter(l => l.ngay === ma), vs = viec.filter(v => v.t >= d && v.t < d + NGAY);
    return el("div", { class: "day" + (kieu === "thang" && x.m !== m.m ? " xa" : "") + (d === nay ? " nay" : "") + (vs.length || le.length || d === nay ? "" : " trong") }, el("span", { class: "so" }, kieu === "tuan" || x.d === 1 ? x.d + "/" + (x.m + 1) : String(x.d)), le.map(l => el("span", { class: "ev-dip", title: l.ten }, l.icon + " " + l.ten)),
      vs.map(v => v.lai ? el("a", { class: "ev s-shipping du-kien", href: "#/dang-lai", title: "Dự kiến đăng lại " + luc(v.t) + " · " + v.loai + " · " + v.ten }, "🔁 " + gio(v.t) + " ", nhanLoai(v.loai, true), " " + v.ten) : el("a", { class: "ev s-" + (treGio(v.b) ? "review" : TT[v.b.tt][1]), href: lienKet(v.b.id), title: TT[v.b.tt][0] + " " + luc(v.t) + " · " + loaiBai(v.b) + " · " + v.b.ten }, gio(v.t) + " ", nhanLoai(loaiBai(v.b), true), " " + v.b.ten)));
  });
  return [el("div", { class: "cal-head" }, el("button", { type: "button", class: "square", "aria-label": "Trước", onclick: () => doi(-1) }, "‹"), el("button", { type: "button", onclick: () => { loc["lich.moc"] = 0; ve(); } }, "Hôm nay"), el("button", { type: "button", class: "square", "aria-label": "Sau", onclick: () => doi(1) }, "›"), el("h2", {}, kieu === "tuan" ? "Tuần " + ngay(dau) + " – " + ngay(dau + 6 * NGAY) : "Tháng " + (m.m + 1) + "/" + m.y), el("div", { class: "actions" }, [["tuan", "Tuần"], ["thang", "Tháng"]].map(([k, t]) => el("button", { type: "button", class: "tab" + (k === kieu ? " on" : ""), "aria-pressed": String(k === kieu), onclick: () => chon(k) }, t)))),
    el("div", { class: "cal " + kieu }, ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"].map(t => el("div", { class: "thu" }, t)), o)];
}

function ve() {
  // Vẽ lại mỗi phút: giữ con trỏ nếu đang gõ ô tìm.
  const go = document.activeElement?.id === "tim" ? document.activeElement.selectionStart : -1;
  const m = MAN[man]; $("tieu-de").textContent = m.ten; $("mo-ta").textContent = m.mo; nutSoanMoi(); $("loc-trang").hidden = !m.trang?.(); document.title = m.ten + " · Opalina";
  const chats = [...new Set(D.bai.map(b => b.chat))], s = $("nguoi"), cu = s.value || giu.doc("nguoi", "");
  $("loc-nguoi").hidden = chats.length < 2; s.replaceChildren(el("option", { value: "" }, "Tất cả"), ...chats.map(c => el("option", { value: c }, tenNguoi(c)))); s.value = chats.includes(cu) && chats.length > 1 ? cu : "";
  $("nav").replaceChildren(...Object.entries(MAN).filter(([k, x]) => k === man || !x.an?.()).map(([k, x]) => {
    const i = hinhVe(x.icon);
    const n = x.so ? x.so() : 0; return el("a", { class: "nav" + (k === man ? " on" : ""), href: "#/" + k, title: x.ten, "aria-current": k === man ? "page" : null }, i, el("span", {}, x.ten), n > 0 && el("b", { class: "badge" }, String(n)));
  }));
  const on = $("nav").querySelector(".on"), nav = $("nav"); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 24;
  const o = (daCo || ["dip", "style", "huong-dan", "soan", "cai-dat", "don-dep", "dang-lai", "link"].includes(man) ? m.ve() : [trong(dangTai ? "Đang tải…" : "Chưa có dữ liệu.")]).flat(9).filter(Boolean);
  if (!(m.giu && o.length === 1 && o[0] === $("man").firstChild)) $("man").replaceChildren(...o); // biểu mẫu đang gõ dở thì để yên tại chỗ
  if (go >= 0 && $("tim")) { $("tim").focus(); $("tim").setSelectionRange(go, go); }
}

// ===== Ngăn xem trọn bài =====
let dangMo = "", truocDo = null, baiMo = null; // baiMo: bản mới nhất của bài đang mở
const hopTin = (ten, ...con) => el("section", { class: "box" }, el("h3", {}, ten), con);
const bang = ds => el("dl", {}, ds.filter(x => x[1]).flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]));
const ngoai = (href, chu) => el("a", { href, target: "_blank", rel: "noopener noreferrer" }, chu);
// yen = true: nạp lại bài đang mở sau một lệnh, giữ chỗ đang cuộn.
async function moBai(id, yen = false) {
  const lan = dangMo = id, khung = $("ngan").firstElementChild, tom = D.bai.find(b => b.id === id), dong = el("button", { class: "close", type: "button", onclick: dongNgan }, "Đóng");
  if ($("ngan").hidden) truocDo = document.activeElement;
  if (!yen) { dangSua = null; khung.replaceChildren(dong, el("div", { class: "d-head" }, el("h2", { id: "ngan-ten" }, tom?.ten || id), el("p", { class: "note" }, "Đang tải…"))); $("ngan").hidden = false; khung.focus(); }
  let b, ls = []; try { [b, ls] = await Promise.all([api("bai/" + encodeURIComponent(id) + (bat ? "?moi=1" : "")).then(v => v.bai), bat ? api("lenh/" + encodeURIComponent(id)).then(v => v.lenh, () => []) : []]); } catch (e) { if (dangMo === lan && yen) bao(loiChu(e), true); else if (dangMo === lan) khung.lastElementChild.lastElementChild.textContent = loiChu(e); return; }
  if (dangMo !== lan) return;
  const lenh = "/xem " + b.id, chep = el("div", { class: "actions" }, el("button", { type: "button", class: "small", onclick: async () => { try { await navigator.clipboard.writeText(lenh); bao("Đã chép. Dán vào bot Telegram để sửa bài."); } catch { bao("Gõ trên bot: " + lenh); } } }, !(b.web ? batWeb : bat) ? "Chép lệnh sửa trên bot" : "Chép lệnh mở trên bot"), el("code", {}, lenh));
  const dau = el("div", { class: "d-head" }, el("h2", { id: "ngan-ten" }, b.ten), el("div", { class: "actions" }, chip(b), theLenMo(b), el("span", { class: "muted" }, thoiDiem(b)), b.link && ngoai(b.link, b.web ? "Xem trên opalina.vn" : "Xem trên Facebook")));
  const T = thaoTac(b, ls), cuon = yen ? khung.scrollTop : 0, moSan = yen ? [...khung.querySelectorAll("details[open]>summary")].map(n => n.textContent.split(" · ")[0]) : [];
  dangSua = null; baiMo = b; if (CHUA.id !== b.id) boNho(b.id); nhoPhan.nghe.clear(); khung.replaceChildren(dong, dau, ...(b.web ? chiTietWeb : chiTietBai)(b, T).flat(9).filter(Boolean), chep);
  for (const n of khung.querySelectorAll("details>summary")) if (moSan.includes(n.textContent.split(" · ")[0])) n.parentNode.open = true;
  for (const n of khung.querySelectorAll("details .thao-tac")) if (khoaBai(b, ls)) n.disabled = true;
  khung.scrollTop = cuon;
}
const oAnh = (k, nhan) => el("a", { href: anhUrl(k), target: "_blank", rel: "noopener" }, hinh(k), nhan && el("span", { class: "tag" }, nhan));
const loiHop = b => b.loi && ["failed", "web_failed"].includes(b.tt) && el("section", { class: "box bad" }, el("h3", {}, "Lỗi lần đăng gần nhất"), el("p", {}, b.loi));
const khoaBai = (b, ls) => b.tt === "posting" || b.tt === "web_posting" && !ket(b) || ls.some(l => l.tt === "cho");
// Thẻ sự kiện: bot tự gắn theo dịp trang trí hoặc dịp lớn lúc bài lên; đổi ở đây khi cần gom khác đi.
function oDatThe(b) {
  if (!XO.mo || !b.theChon || laLai(b) || b.tt === "posting") return b.the || "";
  const ds = b.theChon.some(t => t.ma === b.the) || !b.the ? b.theChon : [{ ma: b.the, ten: b.the }, ...b.theChon];
  return el("select", { id: "dat-the", "aria-label": "Thẻ sự kiện của bài", onchange: async ev => {
    const o = ev.target; o.disabled = true; try { const v = await gui("xoay", { lam: "the", id: b.id, rev: b.sua, the: o.value }); bao(v.the ? "Đã gắn thẻ " + v.the + "." : "Bài không thuộc sự kiện nào."); await tai(true); hoiXoay(); } catch (e) { bao(loiChu(e), true); } if (dangMo === b.id) moBai(b.id, true);
  } }, el("option", { value: "", selected: !b.theTay }, "Tự gắn" + (b.theTay ? "" : ": " + (b.the || "không thuộc sự kiện"))), ds.map(t => el("option", { value: t.ma, selected: t.ma === b.theTay }, t.ma + (t.ten !== t.ma ? " · " + t.ten : ""))), el("option", { value: "khong", selected: b.theTay === "khong" }, "Không thuộc sự kiện nào"));
}
function chiTietBai(b, T) {
  const goc = b.tu ? D.bai.find(x => x.id === b.tu) : D.bai.find(x => x.id === b.id) || b, moi = D.bai.filter(x => x.cu === b.id && x.tt !== "cancelled"), noiBai = id => el("a", { href: lienKet(id) }, D.bai.find(x => x.id === id)?.the || id);
  const clip = b.media.filter(m => m.kind === "video"), w = D.bai.find(x => x.web && x.goc === b.goc && x.chat === b.chat);
  return [loiHop(b), b.nhac.length > 0 && el("section", { class: "box alert" }, el("h3", {}, "Lưu ý"), b.nhac.map(t => el("p", {}, t))), T.dau,
    b.dang.length > 0 && hopTin(b.dang.length + " ảnh, đúng thứ tự đăng", el("div", { class: "strip" }, b.dang.map((k, i) => oAnh(k, i === 0 ? (b.coBia ? "Bìa mới" : "Ảnh đầu") : "")))),
    T.bia, clip.map(m => hopTin("Clip", el("video", { controls: true, preload: "metadata", src: anhUrl(m.key) }))),
    hopTin("Nội dung bài", el("div", { class: "cap" }, b.chu)), goc && luotCua(goc.id).length > 0 && hopTin("Các lần đăng trên Page", dsLanDang(goc)), hopLinkSp(b), hopLoiPage(b), T.loi, T.gia, T.webHop,
    hopTin("Thông tin", bang([["Mã bài", b.id], ["Giá", b.gia], ["Ưu đãi", b.uuDai], ["Dịp", b.dip], ["Thẻ sự kiện", oDatThe(b)], ["Bìa", [b.bia, b.kieu].filter(Boolean).join(" · ")], ["Giọng viết", GIONG[b.giong] || b.giong], ["Người dùng", tenNguoi(b.chat)], ["Soạn lúc", luc(b.tao)], ["Ghi chú", b.ghiChu && el("span", { class: "cap" }, b.ghiChu)], ["Viết lại từ", b.cu && noiBai(b.cu)], ["Đã viết lại cho", moi.length > 0 && moi.map((x, i) => [i > 0 && ", ", noiBai(x.id)])], ["Sản phẩm", /^https:\/\//.test(b.spLink) && ngoai(b.spLink, "Mở trên opalina.vn")], ["Bài web", w && el("a", { href: "#/web/" + w.id }, TT[w.tt]?.[0] || w.tt)]])),
    b.truoc.length > 0 && el("section", { class: "box" }, el("h3", {}, b.truoc.length + " bản trước"), b.truoc.map(t => el("details", {}, el("summary", {}, luc(t.luc) || "Bản cũ"), el("div", { class: "cap" }, t.chu)))), T.so];
}
function chiTietWeb(b, T) {
  const P = b.sanPham, nhap = linkNhap(b);
  return [loiHop(b), b.tt === "web_need" && b.thieu?.length > 0 && el("section", { class: "box alert" }, el("h3", {}, "Còn thiếu " + b.thieu.length + " thông tin"), el("ul", {}, b.thieu.map(t => el("li", {}, t)))), T.dau, T.nut, hopBanSua(b, T.khoa), hopTieuDe(b, T.khoa), hopSuaLoi(b, T.khoa), hopCuBan(b), T.hop, P?.loi.length > 0 && el("section", { class: "box bad" }, el("h3", {}, "Chưa đăng được vì"), el("ul", {}, P.loi.map(t => el("li", {}, t)))), P?.nhac.length > 0 && hopNhac(b, T),
    !P && !b.thieu?.length && el("section", { class: "box alert" }, el("h3", {}, "Còn thiếu thông tin"), el("p", {}, T.co ? "Bài chưa dựng được. Điền các mục bên trên rồi soạn, bot sẽ báo nếu còn thiếu." : "Bài chưa dựng được. Mở bài trên bot để xem còn thiếu gì và gõ bổ sung.")),
    hopTep(b, T.khoa), hopDanhMuc(b, T.khoa), hopPhanLoai(b, T.khoa),
    hopTin("Thông tin", bang([["Mã bài", b.id], ["SKU", b.sku], ["Giá", b.gia], ["Tồn kho", P && P.tonKho + (P.tonMacDinh ? " (mặc định)" : "")], ["Người viết", P?.nguoiViet], ["Người dùng", tenNguoi(b.chat)], ["Ghi chú", b.ghiChu && el("span", { class: "cap" }, b.ghiChu)], ["Bài Facebook", b.fb && el("a", { href: "#/bai-viet/" + b.fb }, b.fb)], ["WordPress", nhap && b.tt !== "web_posted" && ngoai(nhap, "Mở bản nháp trong WordPress")]])),
    P && hopTin("SEO", bang([["Tiêu đề", (P.seo.title || "") + " (" + (P.seo.title || "").length + "/60)"], ["Mô tả", (P.seo.desc || "") + " (" + (P.seo.desc || "").length + "/160)"], ["Từ khóa", P.seo.keyword], ["Đường dẫn", "/san-pham/" + P.slug + "/"]])),
    P && !b.banSua && hopTin(webBan(b) ? "Bài đang bán trên opalina.vn" : "Trọn bài như khách sẽ đọc", el("iframe", { src: "/api/bai/" + b.id + "/web", title: "Bài sản phẩm " + b.ten, loading: "lazy" })), T.so];
}
async function dongNgan() { const loi = dangSua?.(), s = loi || cauChua(); if (s && !await hoiLai(loi ? "Bỏ phần lời đang sửa?" : "Bỏ phần vừa đổi?", "Bỏ sửa", el("p", {}, loi ? "Lời bài đang gõ chưa được lưu." : s), { xau: true })) return; dangSua = null; boNho(); location.hash = "#/" + man; }

// ===== Tài khoản =====
function hopToi() {
  const h = $("hop"), dong = () => { h.hidden = true; $("toi").focus(); }, err = el("output", { role: "alert" });
  const f = el("form", { onsubmit: async ev => { ev.preventDefault(); err.textContent = ""; try { await gui("mat-khau", { cu: f.cu.value, moi: f.moi.value }, "PUT"); dong(); bao("Đã đổi mật khẩu. Máy khác phải đăng nhập lại."); } catch (e) { err.textContent = e.message === "invalid_login" ? "Mật khẩu hiện tại chưa đúng." : loiChu(e); } } },
    el("label", {}, "Mật khẩu hiện tại", el("input", { name: "cu", type: "password", autocomplete: "current-password", required: true })), el("label", {}, "Mật khẩu mới (từ 10 ký tự)", el("input", { name: "moi", type: "password", autocomplete: "new-password", minlength: "10", required: true })), err,
    el("div", { class: "actions end" }, el("button", { type: "button", onclick: dong }, "Đóng"), el("button", { type: "button", onclick: async () => { try { await gui("thoat"); } catch {} moCua(); } }, "Đăng xuất"), el("button", { class: "primary" }, "Đổi mật khẩu")));
  h.replaceChildren(el("div", { class: "modal-card", role: "dialog", "aria-modal": "true", "aria-label": "Tài khoản" }, el("h2", {}, toi.ten), el("p", { class: "note" }, "Google: " + toi.email), f)); h.hidden = false; f.cu.focus();
}

function theoDuong() {
  const [, m = "", id = ""] = location.hash.split("/"); man = MAN[m] ? m : "tong-quan"; ve();
  if (man === "style" && QL.mo) hoiCai(); if (man === "link") hoiLink(5 * PHUT); if (man === "web") hoiSpWeb(10 * PHUT);
  if (/^D[A-Za-z0-9]{2,40}$/.test(id)) moBai(id); else if (!$("ngan").hidden) { dangMo = ""; dangSua = null; boNho(); $("ngan").hidden = true; $("ngan").firstElementChild.replaceChildren(); truocDo?.isConnected && truocDo.focus(); }
}
async function vao() {
  $("splash").hidden = true; $("gate").hidden = true; $("app").hidden = false; $("toi").querySelector("span").textContent = "Tài khoản: " + toi.ten; $("toi").title = "Tài khoản: " + toi.ten;
  api("dip").then(v => { DIP = v; ve(); }).catch(() => {});
  clearInterval(nhip); nhip = setInterval(() => { if (!document.hidden) { tai(); hoiCong(); hoiSoan(); hoiXoay(); if (["cai-dat", "style"].includes(man) || !QL.mo) hoiCai(); } }, PHUT);
  const t = tai(); hoiCong(); hoiSoan(); hoiCai(); hoiXoay(); theoDuong(); await t; hoiLink(5 * PHUT); // đọc Facebook nên chậm hơn, để sau cùng
}
addEventListener("hashchange", () => { if (!$("app").hidden) theoDuong(); });
addEventListener("keydown", ev => { if (ev.key === "Escape") { if (!$("hop").hidden) { if ($("hop").dong) $("hop").dong(); else $("hop").hidden = true; } else if (!$("ngan").hidden) dongNgan(); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("app").hidden && Date.now() - D.luc > PHUT) tai(); });
$("ngan").addEventListener("click", ev => { if (ev.target === $("ngan")) dongNgan(); });
addEventListener("beforeunload", ev => { if (dangGui || TEP.length || caiDoi().length || NV?.doi) ev.preventDefault(); });
const veTrangDau = () => { for (const k of ["bai", "kho", "web", "don", "link", "spw"]) loc[k + ".t"] = 0; };
$("nguoi").addEventListener("change", ev => { giu.ghi("nguoi", ev.target.value); veTrangDau(); ve(); });
$("moi-trang").value = String(moiTrang);
$("moi-trang").addEventListener("change", ev => { moiTrang = Number(ev.target.value); giu.ghi("moi-trang", moiTrang); veTrangDau(); manKho = null; if (NV) { NV.t = 0; $("xo-bai")?.veLai(); } else { XO.t = {}; manXoay = null; } ve(); });
$("lam-moi").addEventListener("click", () => { tai(true); hoiCong(); hoiSoan(); hoiCai(); hoiXoay(); if (man === "don-dep") hoiKho(); if (man === "link") hoiLink(); if (man === "web") hoiSpWeb(); }); $("toi").addEventListener("click", hopToi);

// ===== Độ rộng menu trái: kéo mép để đổi, bấm nút để thu gọn; nhớ riêng trên từng máy =====
const MENU = { nho: 190, chuan: 232, lon: 380, gon: 64 };
let menuRong = Math.min(MENU.lon, Math.max(MENU.nho, Number(giu.doc("menu-rong", MENU.chuan)) || MENU.chuan)), menuGon = giu.doc("menu-gon", "") === "1";
function datMenu(rong = menuRong, gon = menuGon) {
  menuRong = Math.round(Math.min(MENU.lon, Math.max(MENU.nho, rong))); menuGon = gon; const n = $("thu-menu"), k = $("keo-menu"), t = gon ? "Mở rộng menu" : "Thu gọn menu";
  $("app").style.setProperty("--menu", (gon ? MENU.gon : menuRong) + "px"); $("app").classList.toggle("gon", gon);
  n.title = t; n.setAttribute("aria-label", t); n.setAttribute("aria-expanded", String(!gon)); k.setAttribute("aria-valuenow", String(gon ? MENU.gon : menuRong));
  giu.ghi("menu-rong", menuRong); giu.ghi("menu-gon", gon ? "1" : ""); datCot();
}
// Số bài mỗi hàng của mọi lưới (.gridp): theo Cài đặt, riêng cho lúc menu trái mở và đóng. Máy nhớ bản gần nhất để lưới không nhảy khi vừa mở trang.
function datCot(c) {
  if (c) giu.ghi("cot", JSON.stringify(c)); else try { c = JSON.parse(giu.doc("cot", "")); } catch {}
  const n = Number(c?.[menuGon ? "dong" : "mo"]); $("app").style.setProperty("--cot", [5, 6, 7].includes(n) ? n : menuGon ? 6 : 5);
}
datMenu();
// ===== Độ rộng khung chỉnh sửa bên phải: mặc định rộng hơn bản đầu 1/3 (680 → 907), kéo mép trái để đổi, bấm đúp về mặc định; nhớ riêng trên từng máy =====
const NGAN = { nho: 420, chuan: 907, chua: 48 }; // chua: phần màn hình luôn chừa lại để bấm ra ngoài là đóng
let nganRong = Math.max(NGAN.nho, Number(giu.doc("ngan-rong", NGAN.chuan)) || NGAN.chuan);
const nganLon = () => Math.max(NGAN.nho, innerWidth - NGAN.chua), nganThat = () => Math.min(nganRong, nganLon());
function datNgan(rong = nganRong, luu = true) {
  nganRong = Math.round(Math.min(luu ? nganLon() : Infinity, Math.max(NGAN.nho, rong))); $("ngan").style.setProperty("--ngan", nganRong + "px");
  const k = $("keo-ngan"); k.setAttribute("aria-valuemin", NGAN.nho); k.setAttribute("aria-valuemax", nganLon()); k.setAttribute("aria-valuenow", nganThat()); if (luu) giu.ghi("ngan-rong", nganRong);
}
datNgan(nganRong, false); addEventListener("resize", () => datNgan(nganRong, false));
$("keo-ngan").addEventListener("pointerdown", ev => {
  if (ev.button) return; ev.preventDefault(); const k = ev.currentTarget, lech = ev.clientX - (innerWidth - nganThat()); k.setPointerCapture(ev.pointerId); $("ngan").classList.add("dang-keo");
  const keo = e => datNgan(innerWidth - e.clientX + lech), thoi = () => { k.removeEventListener("pointermove", keo); $("ngan").classList.remove("dang-keo"); };
  k.addEventListener("pointermove", keo); k.addEventListener("lostpointercapture", thoi, { once: true });
});
$("keo-ngan").addEventListener("dblclick", () => datNgan(NGAN.chuan));
$("keo-ngan").addEventListener("keydown", ev => { const b = { ArrowLeft: 32, ArrowRight: -32 }[ev.key]; if (b) datNgan(nganThat() + b); else if (ev.key === "Home") datNgan(NGAN.nho); else if (ev.key === "End") datNgan(nganLon()); else if (ev.key === "Enter") datNgan(NGAN.chuan); else return; ev.preventDefault(); });
$("thu-menu").addEventListener("click", () => datMenu(menuRong, !menuGon));
$("keo-menu").addEventListener("pointerdown", ev => {
  if (ev.button) return; ev.preventDefault(); const k = ev.currentTarget; k.setPointerCapture(ev.pointerId); $("app").classList.add("dang-keo");
  const keo = e => { const x = e.clientX - $("app").getBoundingClientRect().left; datMenu(x < MENU.nho - 50 ? menuRong : x, x < MENU.nho - 50); }; // kéo hẳn về mép trái là thu gọn
  const thoi = () => { k.removeEventListener("pointermove", keo); $("app").classList.remove("dang-keo"); };
  k.addEventListener("pointermove", keo); k.addEventListener("lostpointercapture", thoi, { once: true });
});
$("keo-menu").addEventListener("dblclick", () => datMenu(MENU.chuan, false));
$("keo-menu").addEventListener("keydown", ev => { const b = { ArrowLeft: -16, ArrowRight: 16 }[ev.key]; if (b) datMenu(menuGon ? MENU.nho : menuRong + b, menuGon ? b < 0 : menuRong === MENU.nho && b < 0); else if (ev.key === "Home") datMenu(MENU.nho, false); else if (ev.key === "End") datMenu(MENU.lon, false); else if (ev.key === "Enter") datMenu(menuRong, !menuGon); else return; ev.preventDefault(); });
const nen = t => { if (t) document.documentElement.dataset.theme = t; }; nen(giu.doc("nen", ""));
$("sang-toi").addEventListener("click", () => { const r = document.documentElement, toiNay = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches, t = toiNay ? "light" : "dark"; nen(t); giu.ghi("nen", t); });
(async () => { try { toi = await api("phien"); await vao(); } catch (e) { moCua(e.data || {}); if (e.message !== "unauthorized") $("gate-err").textContent = loiChu(e); } })();
