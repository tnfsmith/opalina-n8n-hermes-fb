// Thẻ web ↔ Page, tab Bài opalina.vn (lấy sản phẩm về soạn) và sửa lời bài đã đăng trên Page. Chạy đúng mã của workflow san-pham-web, dong-bo-link và cổng quản lý.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import vm from "node:vm";
import { mo, the } from "./may.js";
import { bai, baiWeb, SP } from "./mau.js";
import { W } from "../../scripts/gia-san-pham.mjs";
const CAP = "🎁 NOEL · giảm 30%\n\nViên garnet đỏ như hạt than hồng giữa đêm giao thừa.\n\n🛍 Website Opalina: https://opalina.vn\n\n#Opalina", FB = "585501644649938_122186893";
const rows = () => [bai("D11", "posted", { fb_post_id: FB, permalink: "https://www.facebook.com/" + FB, caption: CAP }), baiWeb("D11", "web_posted", SP, { product_ids: "3233", permalink: W + "lac-buom/" }), bai("D12", "review", { product_ids: "3180", notes: "lắc tay cỏ bốn lá xà cừ đen\n3tr 30%" }), bai("D13", "posted", { fb_post_id: "585501644649938_122186894", permalink: "https://www.facebook.com/x" }), baiWeb("D14", "web_review", SP), bai("D15", "cancelled")];
let m, cookie; before(async () => { m = await mo({ rows: rows() }); m.tt.tuLieu.push({ id: 1, chat_id: "111", msg_id: "111:5", kind: "photo", r2_key: "inbox/2026/12/7-10.jpg", used_by: "D1", text: "", media_group: "", created_ms: 1 }); cookie = await m.vao(); }); after(() => m.mf.dispose());
const gui = (duong, body, o = {}) => m.goi("/api/" + duong, { method: "POST", cookie, body: { ma: crypto.randomUUID(), ...body }, ...o, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...o.headers } }), ma = async r => [r.status, (await r.json()).loi], xem = async (quet = "") => (await m.goi("/api/san-pham" + (quet && "?quet=" + quet), { cookie })).json(), cua = v => Object.fromEntries(v.sp.map(p => [p.id, p]));

test("Danh sách bài có thẻ chéo: bài Facebook biết đã lên web chưa, bài website biết đã đăng Page chưa", async () => {
  const v = await (await m.goi("/api/ds?moi=1", { cookie })).json(), b = Object.fromEntries(v.bai.map(x => [x.id, x]));
  assert.deepEqual([b.D11.lenWeb.tt, b.D11.lenWeb.id, b.D11.lenWeb.link], ["co", "D11W", W + "lac-buom/"]); assert.equal(b.D13.lenWeb.tt, "chua"); assert.equal(b.D11.lenFb, undefined);
  assert.deepEqual([b.D11W.lenFb.tt, b.D11W.lenFb.id, b.D11W.lenFb.n], ["co", "D11", 1]); assert.equal(b.D14W.lenFb.tt, "chua"); assert.equal(b.D11W.lenWeb, undefined);
  const mot = (await (await m.goi("/api/bai/D11", { cookie })).json()).bai; assert.equal(mot.lenWeb.id, "D11W");
});
test("Tab Bài opalina.vn: chỉ mẫu chưa có trên Page và chưa có trong Bài viết FB; không lộ token, chat", async () => {
  const v = await xem(), x = cua(v); assert.equal(v.mo, true); assert.equal(v.loi, ""); assert.deepEqual([3233, 3180, 2859, 1523].map(i => x[i].tt), ["co", "soan", "chua", "chua"]); assert.equal(x[3180].bai, "D12"); assert.equal(x[2859].nAnh, 12); assert.doesNotMatch(JSON.stringify(v), /access_token|"111"/);
});
test("Lấy một mẫu về: ra bộ ảnh trong Soạn bài mới, gửi được sang Telegram; bấm lại vẫn một bộ", async () => {
  const v = await (await gui("san-pham", { sp: 2859, chat: "111" })).json(); assert.deepEqual([v.ok, v.anh, v.thieu, v.cu], [true, 10, 0, false]); assert.match(v.ten, /Dây Chuyền Đính Bướm/);
  const s = await (await m.goi("/api/soan", { cookie })).json(), b = s.bo.find(x => x.id === v.bo); assert.equal(b.tt, "cho"); assert.equal(b.tep.length, 10); assert.equal(b.thieu, false, "tên và link sản phẩm đủ để soạn"); assert.match(b.chu[0], /opalina\.vn\/san-pham\/day-buom/);
  assert.deepEqual([(await (await gui("san-pham", { sp: 2859, chat: "111" })).json()).bo, (await (await gui("san-pham", { sp: 2859, chat: "111" })).json()).cu], [v.bo, true]); assert.equal(cua(await xem())[2859].tt, "lay");
  const r = await (await gui("soan", { act: "mb", chat: "111", bo: v.bo })).json(); assert.equal(r.bo, v.bo); assert.deepEqual([m.tt.botNhan.at(-1).act, m.tt.botNhan.at(-1).id], ["mb", v.bo]);
  const d = await m.mf.getD1Database("DB"), so = await d.prepare("SELECT arg,ket FROM lenh WHERE act='san-pham'").all(); assert.deepEqual(so.results.map(x => [x.arg, x.ket]), [["2859", "xong"], ["2859", "xong"], ["2859", "xong"]]);
});
test("Người lạ, trang khác, dữ liệu sai bị từ chối trước khi tới n8n; tài khoản chưa dùng bot thì workflow từ chối", async () => {
  const truoc = m.tt.goiN8n.length, sp = { sp: 1523, chat: "111" }, loi = { bai: "D11", chu: "Mới" };
  for (const [d, b] of [["san-pham", sp], ["loi-page", loi]]) { assert.equal((await gui(d, b, { cookie: undefined })).status, 401); assert.equal((await gui(d, b, { jwt: null })).status, 403); assert.equal((await gui(d, b, { jwt: the({ email: "khac@example.com" }) })).status, 401); assert.equal((await gui(d, b, { headers: { "sec-fetch-site": "cross-site" } })).status, 403); assert.equal((await gui(d, b, { headers: { "content-type": "text/plain" } })).status, 415); }
  for (const x of [{ ...sp, sp: "1523" }, { ...sp, sp: 0 }, { ...sp, sp: 1.5 }, { ...sp, chat: 111 }, { ...sp, chat: "../x" }, { sp: 1523 }, { ...sp, ma: "x" }]) assert.deepEqual(await ma(await gui("san-pham", x)), [400, "lenh_la"], JSON.stringify(x));
  for (const x of [{ ...loi, bai: "D11W" }, { ...loi, bai: "../a" }, { ...loi, chu: "  " }, { ...loi, chu: "x".repeat(2201) }, { ...loi, chu: 1 }, { ...loi, ma: "x" }]) assert.deepEqual(await ma(await gui("loi-page", x)), [400, "lenh_la"], JSON.stringify(x));
  assert.equal(m.tt.goiN8n.length, truoc); assert.deepEqual(await ma(await gui("san-pham", { sp: 1523, chat: "999" })), [409, "sp_chat_la"]); assert.deepEqual(await ma(await gui("san-pham", { sp: 77, chat: "111" })), [409, "sp_khong_co"]);
});
test("Mỗi mã lỗi của trang có câu tiếng Việt", async () => {
  const s = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8"), LOI = vm.runInNewContext("(" + /const LOI = (\{[^]*?\});\n/.exec(s)[1] + ")"); for (const k of ["sp_tat", ...["dang_ban", "khong_anh", "khong_co", "chat_la", "tai_anh", "web_loi"].map(x => "sp_" + x)]) assert.ok(LOI[k]?.length > 20, k);
});
test("Sửa lời trên Page: chỉ phần lời đổi, kho đổi theo; bấm lại là đủ rồi; Facebook từ chối hay đã sửa tay thì không đổi gì", async () => {
  const chu = "Lời mới cho đêm giao thừa.\n\nHai đoạn.", v = await (await gui("loi-page", { bai: "D11", chu })).json(); assert.deepEqual([v.viec, v.fb], ["xong", "https://www.facebook.com/" + FB]); const mong = CAP.replace(/Viên garnet[^\n]*/, () => chu); assert.equal(m.tt.trang[FB], mong); assert.equal(m.tt.rows[0].caption, mong); assert.equal(JSON.parse(m.tt.rows[0].meta_json).than, chu);
  const b = (await (await m.goi("/api/bai/D11?moi=1", { cookie })).json()).bai; assert.equal(b.than, chu); assert.match(b.truoc[0].chu, /Viên garnet/); assert.equal((await (await gui("loi-page", { bai: "D11", chu })).json()).viec, "du");
  m.tt.fbCam = "(#200) App không được sửa"; const c = await (await gui("loi-page", { bai: "D11", chu: "Khác nữa" })).json(); assert.equal(c.viec, "loi"); assert.match(c.loi, /App không được sửa/); m.tt.fbCam = ""; m.tt.trang[FB] = "Anh sửa tay trên Facebook"; assert.equal((await (await gui("loi-page", { bai: "D11", chu: "Khác nữa" })).json()).viec, "khac"); assert.equal(m.tt.trang[FB], "Anh sửa tay trên Facebook"); assert.equal(m.tt.rows[0].caption, mong);
  assert.equal((await (await gui("loi-page", { bai: "D12", chu: "a" })).json()).viec, "loi", "bản nháp không đi đường này");
});
test("Workflow hay cổng tắt: ẩn tab, lệnh báo đang tắt; Facebook không trả lời thì vẫn có danh sách và nói rõ", async () => {
  m.tt.fbLoi = "token hết hạn"; const v = await xem("moi"); assert.equal(v.mo, true); assert.match(v.loi, /token hết hạn/); assert.ok(v.sp.length > 0); m.tt.fbLoi = "";
  m.tt.spTat = true; assert.deepEqual(await xem(), { mo: false }); assert.deepEqual(await ma(await gui("san-pham", { sp: 1523, chat: "111" })), [502, "sp_tat"]); m.tt.spTat = false; m.tt.congQL = 404; assert.deepEqual(await xem(), { mo: false }); m.tt.congQL = "chay"; m.tt.linkTat = true; assert.deepEqual(await ma(await gui("loi-page", { bai: "D11", chu: "a" })), [502, "link_tat"]); m.tt.linkTat = false;
});
test("Bản lưu lần quét trước: quet=luu trả ngay, không hỏi Facebook hay website; quet=moi chỉ hỏi phần mới; quet=het đọc lại từ đầu; ba cách ra cùng một danh sách", async () => {
  const lay = async q => { m.tt.hoi = []; const v = await xem(q), hoi = m.tt.hoi; return { v, hoi, ds: v.sp.map(p => [p.id, p.tt, p.gia, p.bai].join()).sort().join("|") }; };
  const het = await lay("het"), luu = await lay("luu"), moi = await lay("moi"), la = await lay("linh-tinh"); assert.deepEqual([het.v.quet, luu.v.quet, moi.v.quet, la.v.quet], ["het", "khong", "moi", "khong"], "giá trị lạ coi như để trống: vừa quét xong thì dùng bản lưu");
  assert.deepEqual([luu.hoi, la.hoi], [[], []]); assert.ok(moi.hoi.length && moi.hoi.every(x => !/^sản phẩm|^phân loại|^clip 100/.test(x)), moi.hoi.join()); assert.ok(het.hoi.some(x => /^sản phẩm/.test(x)));
  assert.equal(luu.ds, het.ds); assert.equal(moi.ds, het.ds); assert.ok(het.ds.length > 20); assert.ok(luu.v.quetLuc >= het.v.quetLuc && luu.v.hetLuc === het.v.hetLuc && het.v.hetLuc > 1.7e12); assert.ok(moi.v.quetLuc >= luu.v.quetLuc);
});
test("Trang: vào lại không đọc lại từ đầu; mở tab mới hỏi phần mới, 5 phút một lần; lỗi thì giữ danh sách cũ", async () => {
  const s = fs.readFileSync(new URL("../public/san-pham.js", import.meta.url), "utf8"), P = 6e4, dau = /const SPW = [^\n]*\n/.exec(s)[0], than = s.slice(s.indexOf("const dangXemSp"), s.indexOf("// Danh sách sản phẩm đọc cách vài phút"));
  const x = vm.runInNewContext("let gioGia = 1e12, man = 'web', goi = [], tra = null, soVe = 0; const loc = {}, Date = { now: () => gioGia }, $ = () => ({ hidden: false }), ve = () => { soVe++; }, loiChu = e => e.message, setTimeout = () => 0, clearTimeout = () => 0, api = async d => { goi.push(d.split('=')[1]); const v = tra(d.split('=')[1]); if (v?.stack) throw v; return v; };" + dau + than + "({ SPW, loc, moSpWeb, hoiSpWeb, dat: o => { if (o.tra) tra = o.tra; if (o.troi) gioGia += o.troi; if (o.man) man = o.man; }, lay: () => { const g = goi; goi = []; return g.join(); }, now: () => gioGia })");
  let may = { quetLuc: 1e12 - 60 * P, hetLuc: 1e12 - 60 * P }; const sp = () => [{ id: 1, tt: "chua" }, { id: 2, tt: "co" }]; x.dat({ tra: q => { if (q === "moi") may.quetLuc = x.now(); if (q === "het") may.quetLuc = may.hetLuc = x.now(); return { mo: true, luc: x.now(), loi: "", sp: sp(), quet: q, ...may }; } });
  await x.moSpWeb(); assert.equal(x.lay(), "luu", "mới vào màn, chưa mở tab: chỉ lấy bản lưu"); x.loc["web.nhom"] = "opalina"; await Promise.all([x.moSpWeb(), x.moSpWeb()]); assert.equal(x.lay(), "moi", "mở tab: bản lưu đã một giờ nên hỏi phần mới, một lần");
  await x.moSpWeb(); x.dat({ man: "bai" }); await x.moSpWeb(); x.dat({ man: "web", troi: 4 * P }); await x.moSpWeb(); assert.equal(x.lay(), "", "đi chỗ khác rồi quay lại trong 5 phút: không hỏi gì"); x.dat({ troi: 2 * P }); await x.moSpWeb(); assert.equal(x.lay(), "moi");
  x.dat({ troi: 1440 * P }); await x.moSpWeb(); assert.equal(x.lay(), "moi,het", "qua một ngày: hỏi phần mới trước, rồi đối chiếu lại từ đầu"); x.SPW.canHet = true; x.SPW.thu.het = 0; x.dat({ troi: P }); await x.moSpWeb(); assert.equal(x.lay(), "het", "vừa gắn link cho bài cũ: đối chiếu lại"); await x.moSpWeb(); assert.equal(x.lay(), "");
  const cuTra = q => Error("mất mạng"); x.dat({ tra: cuTra, troi: 6 * P }); await x.moSpWeb(); assert.equal(x.lay(), "moi"); assert.deepEqual([x.SPW.sp.length, x.SPW.loi, x.SPW.biet, x.SPW.dang], [2, "mất mạng", true, ""]); await x.moSpWeb(); assert.equal(x.lay(), "", "lỗi thì không hỏi dồn");
  x.SPW.vua[1] = { bo: "55", luc: x.now() + P }; x.dat({ tra: () => ({ mo: true, luc: x.now(), loi: "", sp: sp(), ...may }) }); await x.hoiSpWeb("moi"); assert.deepEqual([x.SPW.sp[0].tt, x.SPW.sp[0].bo, x.SPW.sp[1].tt], ["lay", "55", "co"], "danh sách đọc trước lúc lấy ảnh về sau không ghi đè trạng thái");
  x.dat({ tra: () => ({ mo: false }) }); await x.hoiSpWeb("moi"); x.lay(); x.dat({ tra: () => ({ mo: true, luc: x.now(), loi: "", sp: sp(), quetLuc: x.now(), hetLuc: x.now() }) }); await x.moSpWeb(); assert.equal(x.lay(), "luu", "workflow vừa bật lại thì hỏi lại"); assert.equal(x.SPW.mo, true);
});
test("Menu và chữ trên trang: đúng tên mới, mô tả Đăng lại FB nói rõ kênh", () => {
  const tep = f => fs.readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), a = tep("app.js"), x = tep("xoay.js"); assert.match(a, /ten: "Bài viết FB"/); assert.match(a, /ten: "Đăng lại FB"/); assert.doesNotMatch(a, /ten: "(?:Bài viết|Đăng lại)"/); assert.match(x, /Facebook, Page Opalina Pearl\. Không đăng lên website/); assert.match(tep("index.html"), /san-pham\.js/);
});
test("Tab Bài opalina.vn đổi trạng thái theo bài vừa soạn, không đợi đọc lại danh sách; hủy nháp thì trở về như cũ", () => {
  const s = fs.readFileSync(new URL("../public/san-pham.js", import.meta.url), "utf8"), ma = /const FB_SPW = [^]*?\n\}\n/.exec(s)[0], x = vm.runInNewContext(ma + "const D = { bai: [] }, SPW = { luc: 100, sp: [{ id: 1, tt: 'lay', bai: '', fb: '', link: 'https://opalina.vn/san-pham/nhan/' }, { id: 2, tt: 'co', bai: 'D0', fb: 'x', link: 'https://opalina.vn/san-pham/lac/' }] }; ({ D, SPW, capNhatSp })");
  const bai = (tt, o = {}) => ({ id: "D9", tt, web: false, spLink: "https://opalina.vn/san-pham/nhan", sua: 200, link: "", ...o }), xem = b => { x.D.bai = b; x.capNhatSp(); return [x.SPW.sp[0].tt, x.SPW.sp[0].bai, x.SPW.sp[1].tt].join(); };
  assert.equal(xem([bai("review")]), "soan,D9,co"); assert.equal(xem([bai("scheduled")]), "hen,D9,co"); assert.equal(xem([bai("cancelled")]), "lay,,co"); assert.equal(xem([bai("review", { sua: 50 })]), "lay,,co", "bài cũ hơn lần đọc thì tin theo workflow"); assert.equal(xem([bai("review", { spLink: "https://opalina.vn/san-pham/lac/" })]), "lay,,co");
});
// Mẫu đang giảm trên opalina.vn (anh Thái, 16:02 ngày 26/12/2026): web nói rõ đang lấy giá nào, không bắt gõ lại, và không ghi cứng giá web khi bấm Áp giá.
const elGia = (the, tt, ...con) => ({ the, tt: tt || {}, con: con.flat(9).filter(x => x !== false && x != null) }), moiChu = n => typeof n === "string" ? [n] : (n?.con || []).flatMap(moiChu), tepW = t => fs.readFileSync(new URL("../public/" + t, import.meta.url), "utf8");
test("Thẻ sản phẩm và màn soạn ghi giá gốc, mức giảm đang có trên web", () => {
  const gia = /const giaSpW = .*\n/.exec(tepW("san-pham.js"))[0], chu = /function chuGiaWeb[^]*?\n\}\n/.exec(tepW("soan.js"))[0], tien = /const tien = .*\n/.exec(tepW("nut.js"))[0], X = vm.runInNewContext(tien + gia + "const SPW = { sp: [{ id: 1525, gia: 720000, goc: 900000, giam: 20 }, { id: 1538, gia: 1175000, goc: 2349000, giam: 50, ghi: 'mặt dây' }, { id: 9, gia: 0 }] };" + chu + "({ SPW, giaSpW, chuGiaWeb })"), bo = k => ({ tep: [{ key: k }] });
  assert.equal(X.giaSpW(X.SPW.sp[0]), "720.000đ · giá gốc 900.000đ, đang giảm 20%"); assert.equal(X.giaSpW(X.SPW.sp[1]), "1.175.000đ (mặt dây) · giá gốc 2.349.000đ, đang giảm 50%"); assert.equal(X.giaSpW({ gia: 308000, goc: 385000, giam: 20, tu: true }), "Từ 308.000đ · giá gốc 385.000đ, đang giảm 20%"); assert.equal(X.giaSpW({ gia: 5e5 }), "500.000đ");
  assert.match(X.chuGiaWeb(bo("inbox/2026/12/sp1525-7.jpg")), /^Đang bán trên opalina\.vn: 720\.000đ · giá gốc 900\.000đ, đang giảm 20%\. Để trống các ô giá/); assert.match(X.chuGiaWeb(bo("inbox/2026/12/sp77-1.jpg")), /^Mẫu này lấy từ opalina\.vn/, "chưa tải danh sách sản phẩm"); assert.equal(X.chuGiaWeb(bo("inbox/2026/12/7-10.jpg")), "", "ảnh gửi từ Telegram"); assert.equal(X.chuGiaWeb(null), "");
});
test("Hộp Giá, ưu đãi: bài theo giá web thì ô giá để trống, có nút cập nhật; bài có giá gõ tay thì giữ số đã gõ", () => {
  const goi = []; const hop = new Function("el", "goiYGia", "khungGia", "lam", "bao", "docOGia", /function hopGia[^]*?\n\}\n/.exec(tepW("nut.js"))[0] + "return hopGia;")(elGia, () => {}, u => elGia("khung", { u }), (b, act, arg) => goi.push([act, arg]), () => {}, () => ""), khung = f => f.con.find(c => c.the === "khung").tt.u, nut = f => f.con.at(-1).con;
  const w = hop({ spLink: "https://opalina.vn/x/", ud: { ma: "sale", maWeb: true, tuWeb: true, thu: 720000, chu: "720.000đ (giá gốc 900.000đ, giảm 20%)", mon: [] } }); assert.match(moiChu(w).join(" "), /Đang lấy theo giá trên opalina\.vn: 720\.000đ \(giá gốc 900\.000đ, giảm 20%\)/); assert.deepEqual([khung(w).thu, khung(w).ma], [0, ""]); const n = nut(w).find(x => x.con[0] === "Cập nhật giá web"); n.tt.onclick(); assert.deepEqual(goi, [["km", "web"]]);
  const t = hop({ spLink: "https://opalina.vn/x/", ud: { ma: "flash", thu: 650000, tuWeb: false, mon: [] } }); assert.deepEqual([khung(t).thu, khung(t).ma], [650000, "flash"]); assert.ok(moiChu(t).includes("Lấy giá trên web")); assert.ok(!moiChu(t).join().includes("Đang lấy theo giá"));
  assert.ok(!moiChu(hop({ spLink: "", ud: null })).includes("Lấy giá trên web"), "bài chưa gắn sản phẩm thì không có nút");
});
test("Danh sách bài: nháp giảm giá theo web mà bìa thiếu dải thì nhắc bấm Tính lại giá; bìa đủ dải thì thôi", async () => {
  const ud = { luat: 2, ma: "", ten: "", thu: 720000, goc: 900000, giam: 20, pct: 0, tiet_kiem: 180000, den: "", an: false, tuWeb: true, to: "pct", nhac: [] }, m2 = await mo({ rows: [bai("D31", "review", { notes: "Bông tai nụ moissanite", meta_json: JSON.stringify({ v: 1, than: "Thân bài.", cau: "", the: ["#Opalina"], ud, uk: "", ls: [] }) })] }), ck = await m2.vao();
  try { const b = (await (await m2.goi("/api/bai/D31", { cookie: ck })).json()).bai; assert.equal(b.doi, true); assert.match(b.nhac.join(" "), /đang giảm giá trên opalina\.vn mà bìa chưa có dải giảm giá/); assert.equal(b.ud.maWeb, true); assert.match(b.chu, /GIẢM 20%/); assert.match(b.ud.chu, /720\.000đ/); } finally { await m2.mf.dispose(); }
});
