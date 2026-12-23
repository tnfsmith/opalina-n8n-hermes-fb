// Mục "Ảnh, clip lên website": cổng đọc gom tệp theo mẫu, trang chọn và xếp thứ tự, lệnh wm/wu tới bot đúng danh sách.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { mo } from "./may.js";
import { bai, baiWeb, SP } from "./mau.js";
const web = fs.readFileSync(new URL("../public/web.js", import.meta.url), "utf8");
const T = new Function("el", "anhUrl", "hinh", web + ";return { xepTep, themTep, chuyenTep, tepDau, demTepWeb, clipMo }")(() => ({}), x => x, () => ({}));
const clip = { key: "inbox/2026/12/7-90.mp4", kind: "video", mime: "video/mp4" };
let m, cookie; before(async () => { m = await mo({ rows: [bai("D1", "posted"), bai("D2", "posted", { media_json: JSON.stringify([clip]), meta: { goc: "D1" } }), baiWeb("D1", "web_review", { ...SP, stock: undefined }), bai("D8", "posted", { chat_id: "222", media_json: JSON.stringify([{ ...clip, key: "inbox/2026/12/8-1.mp4" }]), meta: { goc: "D1" } }), baiWeb("D3", "web_posted", SP, { product_ids: "9", permalink: "https://opalina.vn/x" })] }); cookie = await m.vao(); }); after(() => m.mf.dispose());
const doc = async id => (await (await m.goi("/api/bai/" + id + "?moi=1", { cookie })).json()).bai;
const gui = (id, act, chu) => m.goi("/api/lenh", { method: "POST", cookie, body: { ma: crypto.randomUUID(), act, id, arg: "", chu, rev: m.tt.rows.find(r => r.draft_id === id).updated_ms }, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } });

test("Mở bài website thấy đủ ảnh gốc, ảnh trang trí và clip của mẫu, kể cả nằm ở bài khác; không lẫn của người dùng khác", async () => {
  const b = await doc("D1W"), ds = b.bangChon; assert.deepEqual([...new Set(ds.map(x => x.vai))], ["goc", "trang", "clip"]); assert.ok(!ds.some(x => /8-1/.test(x.key)));
  assert.equal(ds.filter(x => x.on).length, 2); assert.ok(ds.find(x => x.vai === "clip").moi); assert.equal(b.tep, "2 ảnh gốc"); assert.deepEqual(b.toiDa, { anh: 14, clip: 3 });
  assert.equal(b.sanPham.tonKho, 10); assert.equal(b.sanPham.tonMacDinh, true);
  assert.deepEqual(T.tepDau(b).map(x => x.kind).at(-1), "video"); assert.match(T.demTepWeb(T.tepDau(b)), /2 ảnh gốc.*1 clip/);
});
test("Chọn và xếp thứ tự: clip sau ảnh, đưa lên đầu thì thành clip chạy đầu tiên, quá số thì báo", () => {
  const a = k => ({ h: k, kind: "photo" }), v = k => ({ h: k, kind: "video" }), ma = l => l.map(x => x.h).join(""), [x, y, c] = [a("a"), a("b"), v("c")];
  assert.equal(ma(T.themTep([x, c], y, { anh: 14, clip: 3 })), "abc"); assert.equal(ma(T.chuyenTep([x, y, c], y, 0)), "bac"); assert.equal(ma(T.chuyenTep([x, y, c], c, 0)), "cab"); assert.equal(ma(T.chuyenTep([c, x, y], y, 1)), "cba"); assert.equal(ma(T.themTep([c], x, { anh: 14, clip: 3 })), "ac", "chỉ còn clip rồi thêm ảnh thì ảnh vẫn trước"); assert.equal(ma(T.chuyenTep([x, y, c], x, -1)), "abc");
  assert.match(T.themTep([x, y], a("d"), { anh: 2, clip: 3 }), /Tối đa 2 ảnh/); assert.match(T.themTep([c], v("e"), { anh: 2, clip: 1 }), /Tối đa 1 clip/);
});
test("Lệnh lưu và cập nhật tới bot kèm đúng thứ tự, chỉ cho bài website", async () => {
  const h = (await doc("D1W")).bangChon.map(x => x.h).join(); assert.equal((await gui("D1W", "wm", h)).status, 200); assert.deepEqual([m.tt.botNhan.at(-1).act, m.tt.botNhan.at(-1).chu], ["wm", h]);
  assert.equal((await gui("D3W", "wu", h)).status, 200); assert.equal(m.tt.botNhan.at(-1).act, "wu"); assert.equal((await gui("D1", "wm", h)).status, 404); assert.equal((await gui("D1", "wu", h)).status, 404);
});

test("Danh mục: chọn theo danh sách đồng bộ từ opalina.vn, sản phẩm đang bán thì theo website; lệnh tới bot chỉ mang mã danh mục", async () => {
  let b = await doc("D3W"); assert.deepEqual([b.dm.co.map(d => d.ten), b.dm.chon, b.dm.luc], [["Bông Tai", "Dây Chuyền & Mặt Dây", "Lắc Tay", "Ngọc Trai", "Nhẫn"], [24], 0], "chưa đồng bộ lần nào thì dùng danh sách bot nhớ");
  m.tt.nguon = { web: { statusCode: 200, headers: { "x-wp-total": "34" }, data: JSON.stringify([{ id: 9, categories: [{ id: 24, name: "Nhẫn" }, { id: 50, name: "Charm" }] }]) }, dm: { statusCode: 200, data: JSON.stringify([{ id: 24, name: "Nhẫn", slug: "nhan", count: 5 }, { id: 50, name: "Charm", slug: "charm", count: 1 }]) } };
  const r = await (await m.goi("/api/dong-bo", { method: "POST", cookie, body: { nguon: "web" }, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } })).json(); assert.equal(r.loiNguon, ""); assert.deepEqual([r.cai.dongBo.web.du.so, r.cai.dongBo.web.du.la, r.cai.dongBo.web.du.mat], [34, ["Charm"], ["Lắc Tay", "Bông Tai", "Ngọc Trai", "Dây Chuyền & Mặt Dây"]]);
  b = await doc("D3W"); assert.deepEqual([b.dm.chon, b.danhMuc], [[24, 50], "Nhẫn, Charm"]); assert.deepEqual((await doc("D1W")).dm.chon, [24], "bài chưa đăng theo bài đã soạn");
  // Bot vừa đổi sau lần đồng bộ: theo bot
  const row = m.tt.rows.find(x => x.draft_id === "D3W"), cu = row.meta_json; row.meta_json = JSON.stringify({ ...JSON.parse(cu), dmLuc: Date.now() + 1e6, dmCho: [50] }); b = await doc("D3W"); assert.deepEqual([b.dm.chon, b.dm.cho], [[24], [50]]); row.meta_json = cu;
  const lenh = (id, arg) => m.goi("/api/lenh", { method: "POST", cookie, body: { ma: crypto.randomUUID(), act: "wc", id, arg, chu: "", rev: m.tt.rows.find(r => r.draft_id === id).updated_ms }, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } });
  assert.equal((await lenh("D3W", "")).status, 400); assert.equal((await lenh("D3W", "24,x")).status, 400); assert.equal((await lenh("D8", "24")).status, 404);
  m.tt.soLenh.length = 0; assert.equal((await lenh("D3W", "24,50")).status, 200); assert.deepEqual([m.tt.botNhan.at(-1).act, m.tt.botNhan.at(-1).arg], ["wc", "24,50"]);
  m.tt.nguon.dm = { statusCode: 500, data: "" }; const l = await (await m.goi("/api/dong-bo", { method: "POST", cookie, body: { nguon: "web" }, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } })).json(); assert.equal(l.loiNguon, "Báo lỗi 500"); assert.deepEqual((await doc("D3W")).dm.chon, [24, 50], "lỗi thì giữ lần trước");
});
