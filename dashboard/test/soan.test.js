// Soạn bài mới từ web: tải tệp, chống trùng, ghi bộ tư liệu, giao cho bot. n8n, bot và R2 là bản giả; mã của cổng soạn bài là mã thật.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { mo } from "./may.js";
const DS = JSON.parse(fs.readFileSync(new URL("../../data/soan-web.json", import.meta.url))), KHOA = { R2_GHI_ACCESS_KEY_ID: "ghi", R2_GHI_SECRET_ACCESS_KEY: "bi-mat-ghi" };
const nay = Date.now(), dongTg = (id, kind, o = {}) => ({ id, chat_id: "111", msg_id: "111:" + (300 + id), kind, r2_key: ["photo", "video"].includes(kind) ? `inbox/2026/12/111-${300 + id}.${kind === "video" ? "mp4" : "jpg"}` : "", mime: "", bytes: 9, text: "", media_group: "g1", used_by: "", created_ms: nay - 60e3, ma_file: "", ...o });
let m, cookie; before(async () => { m = await mo({ bindings: KHOA }); cookie = await m.vao(); m.tt.tuLieu.push(dongTg(1, "photo", { used_by: "menu", text: "nhẫn garnet đỏ 7 li" }), dongTg(2, "photo"), { id: 3, chat_id: "111", msg_id: "111:focus", kind: "focus", text: "D1", used_by: "focus", media_group: "", created_ms: nay }); }); after(() => m.mf.dispose());
const DAU = { "sec-fetch-site": "same-origin" }, gui = (duong, body, o = {}) => m.goi(duong, { method: "POST", cookie, body, ...o, headers: { ...DAU, "content-type": "application/json", ...o.headers } });
const md5 = b => crypto.createHash("md5").update(b).digest("hex"), tai = (b, duoi = "jpg", o = {}) => m.goi("/api/tep/" + (o.md5 || md5(b)) + "." + duoi, { method: "PUT", cookie, body: b, ...o, headers: { ...DAU, ...o.headers } });
const than = (o = {}) => ({ ma: crypto.randomUUID(), act: "c", arg: "", chat: "111", mo_ta: "nhẫn garnet đỏ 7 li, bạc S925", gia: "", dip: "", ...o }), loi = async r => [r.status, (await r.json()).loi];
const anh = async (n = 1, duoi = "jpg") => { const k = []; for (let i = 0; i < n; i++) k.push((await (await tai(crypto.randomBytes(500), duoi)).json()).key); return k; };

test("Tải tệp: đúng khóa ghi, đúng tên theo dấu vân tay, tải lại không sinh tệp thứ hai", async () => {
  const b = crypto.randomBytes(300000), r = await tai(b); assert.equal(r.status, 200); const { key } = await r.json();
  assert.match(key, new RegExp("^inbox/\\d{4}/\\d\\d/w" + md5(b) + "\\.jpg$")); const l = m.tt.goiR2.at(-1); assert.equal(l.dai, "300000"); assert.match(l.auth, /Credential=ghi\//); assert.equal(m.tt.kho.get("/opalina-media/" + key).loai, "image/jpeg");
  const n = m.tt.kho.size; assert.equal((await (await tai(b)).json()).key, key); assert.equal(m.tt.kho.size, n);
  const x = await m.goi("/api/anh/" + key, { cookie }); assert.equal(x.status, 200); assert.match(m.tt.goiR2.at(-1).auth, /Credential=id\//, "xem ảnh vẫn dùng khóa chỉ đọc");
});
test("Tệp sai nội dung, sai loại, quá nặng, từ trang khác, chưa đăng nhập: không có gì lên kho", async () => {
  const b = Buffer.from("abc"), n = m.tt.kho.size;
  assert.deepEqual(await loi(await tai(b, "jpg", { md5: "0".repeat(32) })), [422, "tep_dut"]);
  for (const d of ["html", "svg", "gif", "exe"]) assert.equal((await tai(b, d)).status, 400, d);
  assert.equal((await tai(b, "jpg", { headers: { "sec-fetch-site": "cross-site" } })).status, 403); assert.equal((await tai(b, "jpg", { cookie: undefined })).status, 401); assert.equal((await tai(b, "jpg", { jwt: null })).status, 403);
  // Worker từ chối trước khi nhận hết tệp nên máy thử đôi khi cắt kết nối giữa chừng: gửi lại, tối đa 8 lần.
  const lon = async (n = 8) => { try { return await loi(await tai(Buffer.alloc(DS.loai.jpg.toi_da + 1))); } catch (e) { if (n < 2 || !/terminated|fetch failed/.test(e.message)) throw e; return lon(n - 1); } }; assert.deepEqual(await lon(), [413, "tep_lon"]); assert.equal((await m.goi("/api/tep/../x.jpg", { method: "PUT", cookie, body: b, headers: DAU })).status >= 400, true);
  m.tt.khoLoi = 403; assert.deepEqual(await loi(await tai(b)), [502, "r2_key_ghi"]); m.tt.khoLoi = 0; assert.equal(m.tt.kho.size, n);
});
test("Tệp bot đã có thì dùng lại, miễn là còn nằm trên kho", async () => {
  const a = "a".repeat(32), b = "b".repeat(32), c = "c".repeat(32); m.tt.tuLieu.push(dongTg(4, "photo", { ma_file: a, used_by: "D1", media_group: "cu" }), dongTg(5, "photo", { ma_file: b, used_by: "D1", media_group: "cu" }), dongTg(6, "photo", { ma_file: c, r2_key: "inbox/test/6.jpg", chat_id: "test" }));
  m.tt.kho.set("/opalina-media/inbox/2026/12/111-304.jpg", { b: Buffer.from("x"), etag: `"${a}"` });
  assert.deepEqual((await (await gui("/api/tep", { ma_file: [a, b, c] })).json()).co, { [a]: "inbox/2026/12/111-304.jpg" });
  for (const x of [[], ["x"], "a", Array.from({ length: 12 }, (_, i) => i.toString(16).repeat(32).slice(0, 32))]) assert.equal((await gui("/api/tep", { ma_file: x })).status, 400);
});
test("Bộ mới: ảnh, mô tả, giá, dịp ghi chung một nhóm; bấm trùng hay gửi lại chỉ chạy một lần", async () => {
  const tep = await anh(2), b = than({ tep, gia: "sale 30% 3000k", dip: "tet" }), n = m.tt.botNhan.length, r = await Promise.all([gui("/api/soan", b), gui("/api/soan", b)]); assert.ok(r.every(x => x.status === 200));
  const ds = m.tt.tuLieu.filter(x => x.media_group === "web:" + b.ma); assert.deepEqual(ds.map(x => [x.kind, x.text]), [["photo", ""], ["photo", ""], ["text", b.mo_ta], ["text", b.gia], ["theme", "tet"]]);
  assert.deepEqual(ds.slice(0, 2).map(x => [x.r2_key, x.ma_file, x.bytes, x.used_by]), tep.map(k => [k, /w([0-9a-f]{32})/.exec(k)[1], 500, ""])); assert.equal(new Set(ds.map(x => x.msg_id)).size, 5);
  assert.deepEqual(m.tt.botNhan.slice(n), [{ ma: b.ma, act: "c", id: String(ds[0].id), arg: "", chu: "", rev: 0, chat: "111" }], "bot không nhận email hay khóa");
  const v = await (await m.goi("/api/soan", { cookie })).json(); assert.equal(v.mo && v.tai, true); assert.ok(!JSON.stringify(v).includes("@")); const bo = v.bo.find(x => x.id === String(ds[0].id)); assert.deepEqual([bo.web, bo.menu, bo.tt, bo.dip, bo.thieu, bo.tep.length], [true, false, "ban", "tet", false, 2]); assert.deepEqual(bo.chu, [b.mo_ta, b.gia]);
  assert.deepEqual(await loi(await gui("/api/soan", than({ bo: bo.id, act: "x0", mo_ta: "" }))), [409, "dang_ban"]); m.tt.soLenh.at(-1).trang_thai = "xong";
});
test("Rớt mạng sau khi bộ đã ghi: gửi lại đúng mã đó thì chạy tiếp, không ghi bộ thứ hai", async () => {
  const b = than({ tep: await anh(1) }); m.tt.dutSauGhi = true; assert.equal((await gui("/api/soan", b)).status, 502);
  assert.equal((await gui("/api/soan", b)).status, 200); assert.equal(m.tt.tuLieu.filter(x => x.media_group === "web:" + b.ma && x.kind === "photo").length, 1); assert.equal(m.tt.botNhan.at(-1).ma, b.ma);
});
test("Bộ gửi từ Telegram: thấy trên web, soạn được, chữ ghi thêm gắn đúng bộ", async () => {
  const v = await (await m.goi("/api/soan", { cookie })).json(), bo = v.bo.find(x => x.id === "1"); assert.deepEqual([bo.web, bo.tt, bo.tep.length, bo.chu, bo.thieu], [false, "cho", 2, ["nhẫn garnet đỏ 7 li"], false]);
  const b = than({ bo: "1", mo_ta: "", gia: "3000k" }); assert.equal((await gui("/api/soan", b)).status, 200); assert.deepEqual([m.tt.tuLieu.at(-1).media_group, m.tt.tuLieu.at(-1).text], ["brief:1", "3000k"]); assert.equal(m.tt.botNhan.at(-1).id, "1");
});
test("Thiếu mô tả, trộn ảnh với clip, quá số tệp, bộ đã dùng, tệp không có trên kho, chat lạ: báo đúng lý do, bot không nhận gì", async () => {
  const n = m.tt.botNhan.length, d = m.tt.tuLieu.length, a = await anh(2), c = await anh(2, "mp4"), t = async (o, ra) => assert.deepEqual(await loi(await gui("/api/soan", than(o))), ra, JSON.stringify(o).slice(0, 120));
  await t({ tep: a, mo_ta: "đẹp lắm nhé" }, [422, "thieu_mo_ta"]); await t({ tep: [a[0], c[0]] }, [422, "chon_cach"]); await t({ tep: a, arg: "photo" }, [422, "chon_cach"]); await t({ tep: c }, [422, "nhieu_tep"]);
  await t({ tep: ["inbox/2026/12/wkhongco.jpg"] }, [409, "tep_mat"]); await t({ tep: a, chat: "999" }, [400, "chat_la"]); await t({ bo: "4" }, [409, "bo_dong"]); await t({ bo: "3" }, [409, "bo_dong"]); await t({ bo: "1", chat: "222" }, [400, "chat_la"]);
  for (const o of [{ tep: a, dip: "la" }, { tep: a, act: "p" }, { tep: a, act: "__proto__" }, { tep: a, arg: "x" }, { tep: ["edited/2026/12/a.jpg"] }, { tep: ["inbox/2026/12/../a.jpg"] }, {}, { tep: a, bo: "1" }, { tep: a, act: "x0" }, { tep: a, mo_ta: "a".repeat(1501) }, { tep: a, ma: "1" }]) await t(o, [400, "lenh_la"]);
  assert.equal((await gui("/api/soan", than({ tep: a }), { headers: { "sec-fetch-site": "cross-site" } })).status, 403); assert.equal(m.tt.botNhan.length, n); assert.equal(m.tt.tuLieu.length, d);
});
test("Tách hai bài và gửi sang Telegram tới bot đúng lệnh", async () => {
  m.tt.soLenh.forEach(l => l.trang_thai = "xong"); const tep = [...await anh(1), ...await anh(1, "mov")];
  for (const [act, arg, mo_ta] of [["c", "split", "lắc tay bạc S925"], ["mb", "", ""]]) { const b = than({ tep, act, arg, mo_ta }); assert.equal((await gui("/api/soan", b)).status, 200); assert.deepEqual([m.tt.botNhan.at(-1).act, m.tt.botNhan.at(-1).arg], [act, arg]); }
});
test("Cổng soạn tắt thì ẩn màn; chưa có khóa ghi thì không tải lên được nhưng vẫn soạn bộ từ Telegram", async () => {
  m.tt.congSoan = 404; assert.deepEqual(await (await m.goi("/api/soan", { cookie })).json(), { mo: false }); m.tt.congSoan = "chay";
  const k = await mo(), ck = await k.vao(); k.tt.tuLieu.push(dongTg(1, "photo", { text: "nhẫn garnet" })); const v = await (await k.goi("/api/soan", { cookie: ck })).json(); assert.deepEqual([v.mo, v.tai, v.bo.length], [true, false, 1]);
  assert.deepEqual(await loi(await k.goi("/api/tep/" + "a".repeat(32) + ".jpg", { method: "PUT", cookie: ck, body: Buffer.from("a"), headers: DAU })), [503, "chua_co_khoa_ghi"]); assert.equal(k.tt.goiR2.length, 0); await k.mf.dispose();
});
test("Cổng soạn bài: có khóa, không lưu lượt chạy, chỉ thêm dòng tư liệu và ghi sổ lệnh, không chạm Telegram, Facebook, kho", () => {
  const w = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-soan.json", import.meta.url))), n = Object.fromEntries(w.nodes.map(x => [x.name, x]));
  assert.equal(n["Cổng soạn"].parameters.authentication, "headerAuth"); assert.deepEqual([w.settings.saveDataSuccessExecution, w.settings.saveDataErrorExecution], ["none", "none"]); assert.equal(n["Gọi bot"].parameters.mode, "each");
  assert.deepEqual(w.nodes.filter(x => x.type.endsWith("dataTable") && x.parameters.operation !== "get").map(x => [x.parameters.dataTableId.cachedResultName, x.parameters.operation]), [["content_inbox", "insert"], ["content_lenh", "insert"], ["content_lenh", "update"]]); assert.ok(!w.nodes.some(x => /telegram|facebook|s3|httpRequest/i.test(x.type)));
});
test("Dấu vân tay tính trên trình duyệt khớp MD5 chuẩn ở mọi độ dài; mọi lý do từ chối đều có câu báo", async () => {
  const doc = f => fs.readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), f = new Function(doc("md5.js") + ";return md5")();
  for (const n of [0, 1, 55, 56, 57, 63, 64, 65, 119, 120, 1000, 5000]) { const b = crypto.randomBytes(n); assert.equal(await f(new Blob([b]), 128), md5(b), String(n)); }
  const src = fs.readFileSync(new URL("../src/soan.js", import.meta.url), "utf8"), app = doc("app.js"); for (const k of ["bo_dong", "dang_ban", "thieu_mo_ta", "chon_cach", "nhieu_tep", "tep_la", "tep_lon", "tep_dut", "tep_mat", "chat_la", "lenh_la", "bot_tat", "chua_co_khoa_ghi", "r2_key_ghi", "r2_down", "cai_dat_moi"]) assert.match(app, new RegExp("[ ,{]" + k + ": \""), k); assert.ok(src.length);
});
