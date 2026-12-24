// Màn Gắn link: ai được dùng, danh sách khớp với bot, sửa đúng một chỗ, lỗi Facebook nói rõ, và hai kiểu xem danh sách.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import vm from "node:vm";
import { mo, the } from "./may.js";
import { bai } from "./mau.js";
const W = "https://opalina.vn/san-pham/", SP = [[3233, "Lắc Tay Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim", "lac-buom"], [3223, "Mặt Dây Vỏ Ốc Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim", "vo-oc"], [3180, "Lắc Tay Cỏ Bốn Lá Xà Cừ Đen Ngọc Trai Biển 8 Li – Bạc S925 Xi Bạch Kim", "co-den"], [2859, "Dây Chuyền Đính Bướm Ngọc Trai Biển 8 Li – Bạc S925 Sắc Hồng", "day-buom"], [1523, "Nhẫn Trái Tim Garnet &#8211; Bạc S925", "nhan"]].map(([id, name, s]) => ({ id, name, permalink: W + s + "/", images: [{ thumbnail: "https://opalina.vn/wp-content/" + s + ".jpg" }], prices: { price: "2600000", currency_minor_unit: 0 } }));
const nay = Date.now(), luc = d => new Date(nay - d * 864e5).toISOString().replace(/\.\d+Z/, "+0000"), hinh = [{ width: 130, height: 231, picture: "https://scontent.fsgn2-4.fna.fbcdn.net/nho.jpg" }, { width: 480, height: 853, picture: "https://scontent.fsgn2-4.fna.fbcdn.net/vua.jpg" }];
const clip = () => [{ id: "1808301953801662", description: "Vẻ huyền bí từ xà cừ đen.\nLắc tay bạc S925.\n🛍 Xem mẫu: " + W + "day-buom/\n#Opalina", created_time: luc(3), format: hinh }, { id: "29522475227406752", description: "Đơn giản nhưng đậm chất sang trọng\nWebsite: https://opalina.vn/\n#MatDayChuyen", created_time: luc(5), format: hinh }, { id: "1111111111", description: "Clip cũ\nWebsite: https://opalina.vn/", created_time: luc(200), format: hinh, cam: "(#200) App không được sửa bài này" }, { id: "2222222222", description: "Mặt dây vỏ ốc\n🛍 Website Opalina: " + W + "vo-oc/", created_time: luc(1), picture: "http://xau.example/x.jpg" }];
let m, cookie; before(async () => { m = await mo({ rows: [bai("D1", "posted", { fb_post_id: "585501644649938_122186893", caption: "Lắc tay bướm\n\n🛍 Website Opalina: https://opalina.vn\n\n#O", notes: "Lắc tay đính bướm ngọc trai", media_json: JSON.stringify([{ key: "inbox/2026/12/a.jpg", kind: "photo" }]), updated_ms: nay - 864e5 })] }); m.tt.spWeb = SP; m.tt.clip = clip(); cookie = await m.vao(); }); after(() => m.mf.dispose());
const xem = async () => (await m.goi("/api/link", { cookie })).json(), gan = (body, o = {}) => m.goi("/api/link", { method: "POST", cookie, body: { ma: crypto.randomUUID(), ...body }, ...o, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...o.headers } }), ma = async r => [r.status, (await r.json()).loi];

test("Danh sách: clip và ảnh trên Page, đúng tình trạng, có hình, gợi ý như bot; không lộ gì của Facebook hay n8n", async () => {
  const v = await xem(); assert.equal(v.mo, true); assert.equal(v.loi, ""); assert.deepEqual(Object.fromEntries(v.bai.map(b => [b.id, b.tt])), { "1808301953801662": "lech", "29522475227406752": "chua", "1111111111": "chua", "2222222222": "co", "585501644649938_122186893": "chua" });
  const x = Object.fromEntries(v.bai.map(b => [b.id, b])); assert.deepEqual(x["1808301953801662"].goiY, [3180]); assert.equal(x["1808301953801662"].anh, hinh[1].picture); assert.equal(x["1808301953801662"].dong, "🛍 Xem mẫu: " + W + "day-buom/"); assert.equal(x["2222222222"].anh, "", "ảnh không phải https thì bỏ"); assert.equal(x["585501644649938_122186893"].bai, "D1"); assert.equal(x["585501644649938_122186893"].key, "inbox/2026/12/a.jpg"); assert.deepEqual(x["585501644649938_122186893"].goiY, [3233]);
  assert.equal(v.sp[0].id, 3233); assert.equal(v.sp[0].gia, 2600000); assert.equal(v.sp.at(-1).ten, "Nhẫn Trái Tim Garnet"); assert.doesNotMatch(JSON.stringify(v), /access_token|chat_id|"111"/);
});
test("Người lạ, trang khác, dữ liệu sai đều bị từ chối, không gọi tới n8n", async () => {
  const b = { bai: "1808301953801662", sp: 3180 }, truoc = m.tt.goiN8n.length;
  assert.equal((await m.goi("/api/link", { jwt: null })).status, 403); assert.equal((await m.goi("/api/link")).status, 401); assert.equal((await gan(b, { cookie: undefined })).status, 401); assert.equal((await gan(b, { jwt: the({ email: "khac@example.com" }) })).status, 401);
  for (const s of ["cross-site", "same-site", "none"]) assert.equal((await gan(b, { headers: { "sec-fetch-site": s } })).status, 403); assert.equal((await gan(b, { headers: { "content-type": "text/plain" } })).status, 415);
  for (const x of [{ bai: "../me", sp: 1 }, { bai: "123", sp: 1 }, { bai: 1808301953801662, sp: 1 }, { ...b, sp: "3180" }, { ...b, sp: 0 }, { ...b, sp: 1.5 }, { ...b, ma: "x" }]) assert.deepEqual(await ma(await gan(x)), [400, "lenh_la"], JSON.stringify(x));
  assert.equal(m.tt.goiN8n.length, truoc);
});
test("Gắn link: đổi đúng một chỗ trên Page, danh sách sau đó là đã có link; bấm lại không sửa nữa; bài của bot đổi cả trong bảng", async () => {
  let r = await gan({ bai: "1808301953801662", sp: 3180 }), v = await r.json(); assert.deepEqual([r.status, v.viec, v.url], [200, "xong", W + "co-den/"]); assert.equal(m.tt.clip[0].description, clip()[0].description.replace("day-buom", "co-den"));
  assert.equal((await (await gan({ bai: "1808301953801662", sp: 3180 })).json()).viec, "du"); assert.equal((await xem()).bai.find(b => b.id === "1808301953801662").tt, "co");
  v = await (await gan({ bai: "585501644649938_122186893", sp: 3233 })).json(); assert.equal(v.viec, "xong"); assert.match(m.tt.rows[0].caption, /Website Opalina: https:\/\/opalina\.vn\/san-pham\/lac-buom\//); assert.equal(m.tt.rows[0].product_ids, "3233"); assert.equal(JSON.parse(m.tt.rows[0].meta_json).lk.tay, 1);
  const d = await m.mf.getD1Database("DB"), so = await d.prepare("SELECT act,arg,bai,ket FROM lenh WHERE act='link' ORDER BY rowid").all(); assert.deepEqual(so.results.map(x => [x.arg, x.ket]), [["3180", "xong"], ["3180", "du"], ["3233", "xong"]]);
});
test("Facebook từ chối, bài đã xóa, sản phẩm không có: trả lý do, không đổi gì", async () => {
  let v = await (await gan({ bai: "1111111111", sp: 3233 })).json(); assert.equal(v.viec, "loi"); assert.match(v.loi, /App không được sửa/); assert.equal(v.url, W + "lac-buom/"); assert.equal(m.tt.clip[2].description, clip()[2].description);
  assert.equal((await (await gan({ bai: "9999999999", sp: 3233 })).json()).viec, "mat"); assert.match((await (await gan({ bai: "1111111111", sp: 77 })).json()).loi, /chưa công khai/);
});
test("Facebook không trả danh sách thì vẫn mở màn và nói rõ; workflow hay cổng tắt thì ẩn màn, lệnh sửa báo đang tắt", async () => {
  m.tt.fbLoi = "token hết hạn"; let v = await xem(); assert.equal(v.mo, true); assert.match(v.loi, /token hết hạn/); assert.equal(v.bai.length, 1, "vẫn còn bài ảnh trong bảng"); m.tt.fbLoi = "";
  m.tt.linkTat = true; assert.deepEqual(await xem(), { mo: false }); assert.deepEqual(await ma(await gan({ bai: "1111111111", sp: 3233 })), [502, "link_tat"]); m.tt.linkTat = false;
  m.tt.congQL = 404; assert.deepEqual(await xem(), { mo: false }); m.tt.congQL = "chay";
});
test("Trang chỉ nhận ảnh của Facebook và opalina.vn từ bên ngoài", async () => {
  const c = (await m.goi("/", { cookie })).headers.get("content-security-policy"); assert.match(c, /img-src 'self' blob: https:\/\/\*\.fbcdn\.net https:\/\/opalina\.vn;/); assert.match(c, /script-src 'self';/); assert.match(c, /connect-src 'self';/); assert.equal((await m.goi("/link.js", { cookie })).status, 200);
});
const tep = f => fs.readFileSync(new URL("../public/" + f, import.meta.url), "utf8");
test("Dòng xem trước trên web giống hệt dòng workflow ghi lên Page", async () => {
  const s = tep("link.js"), dongMoi = vm.runInNewContext("(" + /const dongMoi = (.*);\n/.exec(s)[1] + ")"), L = new Function(fs.readFileSync(new URL("../../n8n/dong-bo-link/code/link.js", import.meta.url), "utf8") + ";return{ganLink,linkDangIn}")(), site = "https://opalina.vn", p = { link: W + "vo-oc/" };
  for (const chu of ["A\n🛍 Website Opalina: https://opalina.vn\nB", "Website: https://opalina.vn/", "🛍 Xem mẫu: " + W + "day-buom/ nhé", "Website: www.opalina.vn", "Không có dòng nào\n\n#x"]) { const k = L.ganLink(chu, { site, moi: p.link }); assert.equal(dongMoi({ dong: L.linkDangIn(chu, site).dong }, p), k.sau.trim(), chu); }
});
test("Địa chỉ opalina.vn trong dòng Đang ghi, Sẽ ghi bấm được; chỉ mở đúng opalina.vn", () => {
  const tachLink = vm.runInNewContext("(" + /const tachLink = (.*);\n/.exec(tep("link.js"))[1] + ")"), t = s => { const m = tachLink(s); return m && [...m]; };
  assert.deepEqual(t("🛍 Website Opalina: " + W + "lac-buom/"), ["🛍 Website Opalina: ", W + "lac-buom/", "", W + "lac-buom/"]);
  assert.deepEqual(t("Website: www.opalina.vn, gọi nhé"), ["Website: ", "www.opalina.vn", ", gọi nhé", "https://www.opalina.vn"]); assert.deepEqual(t("Xem http://opalina.vn/a?b=1. Cảm ơn"), ["Xem ", "http://opalina.vn/a?b=1", ". Cảm ơn", "https://opalina.vn/a?b=1"]); assert.deepEqual(t("opalina.vn"), ["", "opalina.vn", "", "https://opalina.vn"]);
  for (const s of ["https://shopee.vn/opalina.vn.x", "mail@opalina.vn", "https://opalina.vn.xau.com/a", "xopalina.vn", "", undefined, "không có gì"]) assert.equal(t(s), null, String(s));
});
test("Hai kiểu xem: mỗi màn nhớ riêng, mặc định là danh sách ảnh lớn", () => {
  const s = tep("app.js"), kho = {}, kieuXem = new Function("giu", /const kieuXem = .*?;\n/.exec(s)[0] + "return kieuXem")({ doc: (k, m) => kho[k] ?? m });
  assert.equal(kieuXem("web"), "hang"); kho["kieu.web"] = "luoi"; assert.equal(kieuXem("web"), "luoi"); assert.equal(kieuXem("link"), "hang"); kho["kieu.web"] = "la"; assert.equal(kieuXem("web"), "hang");
});
