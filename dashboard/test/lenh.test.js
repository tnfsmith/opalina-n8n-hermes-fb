// Lệnh từ web: ai được gửi, gửi gì, bấm trùng thì sao. Bot là bản giả nên không có gì được đăng.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { the, mo } from "./may.js";
import { bai } from "./mau.js";
const DS = JSON.parse(fs.readFileSync(new URL("../../data/lenh-web.json", import.meta.url))); delete DS._doc;
let m, cookie; before(async () => { m = await mo({ rows: ["A1", "A2", "A3", "A4", "A5"].map(i => bai("D" + i, "review")).concat(bai("DP1", "posting"), bai("DT1", "review", { chat_id: "test" }), { ...bai("DW1", "web_review") }, bai("DB1", "review", { meta: { goc: "DGOC1" } }), bai("DGOC2W", "web_review"), bai("DGOC3W", "web_posting")) }); cookie = await m.vao(); }); after(() => m.mf.dispose());
const rev = id => m.tt.rows.find(r => r.draft_id === id)?.updated_ms ?? 1, than = (id, act, o = {}) => ({ ma: crypto.randomUUID(), act, id, arg: "", chu: "", rev: rev(id), ...o });
const goi = (body, o = {}) => m.goi("/api/lenh", { method: "POST", cookie, body, ...o, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...o.headers } });
const ma = async r => [r.status, (await r.json()).loi];

test("Chỉ người đã qua Google và mật khẩu, bấm từ chính trang này, mới gửi được lệnh", async () => {
  const b = than("DA1", "p");
  assert.equal((await goi(b, { jwt: null })).status, 403); assert.equal((await goi(b, { cookie: undefined })).status, 401); assert.equal((await goi(b, { dau: false })).status, 401);
  assert.equal((await goi(b, { jwt: the({ email: "khac@example.com" }) })).status, 401);
  for (const s of ["cross-site", "same-site", "none"]) assert.equal((await goi(b, { headers: { "sec-fetch-site": s } })).status, 403, s);
  assert.equal((await goi(b, { headers: { "content-type": "text/plain" } })).status, 415);
  for (const method of ["PUT", "PATCH", "DELETE"]) assert.equal((await m.goi("/api/lenh", { cookie, method, body: b })).status, 405);
  assert.equal(m.tt.botNhan.length, 0);
});
test("Lệnh lạ, tham số lạ, bài lạ bị chặn ngay ở Worker, không tới n8n", async () => {
  const n = m.tt.goiN8n.length;
  for (const o of [{ act: "web" }, { act: "wz" }, { act: "wp", arg: "D1" }, { act: "w", chu: "a".repeat(1001) }, { act: "__proto__" }, { act: "p", arg: "x" }, { act: "x", chu: "x" }, { act: "tt", arg: "a|b" }, { act: "s", arg: "" }, { act: "s", arg: "202612" }, { act: "r", arg: "event:../x" }, { act: "sl", chu: "a".repeat(2201) }, { act: "x", ma: "1" }, { act: "x", rev: "5" }, { act: "x", rev: 0 }, { act: "x", arg: 5 }]) assert.deepEqual(await ma(await goi(than("DA1", "x", o))), [400, "lenh_la"], JSON.stringify(o).slice(0, 60));
  for (const id of ["../x", "", "D", "D'1"]) assert.equal((await goi({ ...than("DA1", "x"), id })).status, 404);
  assert.equal((await goi(than("DA1", "sl", { chu: "a".repeat(20000) }))).status, 413);
  assert.equal(m.tt.goiN8n.length, n);
});
test("Lệnh hợp lệ tới bot một lần, kèm đúng bản đang xem; bấm lại cùng mã không chạy lần hai", async () => {
  const b = than("DA1", "p"), r = await Promise.all([goi(b), goi(b), goi(b)]); assert.ok(r.every(x => x.status === 200));
  assert.equal((await Promise.all(r.map(x => x.json()))).filter(x => x.trung).length, 2);
  assert.deepEqual(m.tt.botNhan, [{ ma: b.ma, act: "p", id: "DA1", arg: "", chu: "", rev: b.rev, chat: "111" }], "bot không nhận email hay khóa");
  assert.deepEqual(await ma(await goi(than("DA1", "x"))), [409, "dang_ban"], "lệnh khác khi lệnh trước chưa xong");
  const v = await (await m.goi("/api/lenh/DA1", { cookie })).json(); assert.equal(v.lenh.length, 1); assert.equal(v.lenh[0].tt, "cho"); assert.equal(v.lenh[0].ten, "thai"); assert.ok(!JSON.stringify(v).includes("@"), "không trả email ra trang");
});
test("Bài đã đổi ở nơi khác, đang đăng, bài thử, bài website đều bị từ chối", async () => {
  const n = m.tt.botNhan.length;
  assert.deepEqual(await ma(await goi(than("DA2", "x", { rev: rev("DA2") - 1 }))), [409, "ban_moi"]); assert.deepEqual(await ma(await goi(than("DP1", "p"))), [409, "dang_dang"]);
  for (const i of ["DT1", "DW1", "DKHONG"]) assert.deepEqual(await ma(await goi(than(i, "x"))), [404, "khong_thay"], i);
  assert.equal(m.tt.botNhan.length, n);
});
test("Lệnh bài website: soạn từ bài Facebook đi theo mã gốc của mẫu, lưu nháp và đăng chỉ nhận bài website", async () => {
  const bot = () => m.tt.botNhan.at(-1);
  assert.equal((await goi(than("DB1", "w", { chu: "nhẫn garnet, 7 li" }))).status, 200); assert.deepEqual([bot().act, bot().id, bot().arg, bot().chu], ["w", "DB1", "DGOC1", "nhẫn garnet, 7 li"]);
  assert.equal((await goi(than("DA5", "w", { arg: "DKHAC" }))).status, 200); assert.equal(bot().arg, "DA5", "trang không tự chọn được mẫu khác");
  const n = m.tt.botNhan.length;
  for (const act of ["wp", "wd", "wx"]) assert.deepEqual(await ma(await goi(than("DA3", act))), [404, "khong_thay"], act);
  assert.deepEqual(await ma(await goi(than("DGOC2W", "p"))), [404, "khong_thay"]);
  m.tt.rows.find(r => r.draft_id === "DGOC3W").updated_ms = Date.now() - 60e3; assert.deepEqual(await ma(await goi(than("DGOC3W", "wp"))), [409, "dang_dang"]);
  assert.deepEqual(await ma(await goi(than("DGOC2W", "wp", { rev: 1 }))), [409, "ban_moi"]); assert.equal(m.tt.botNhan.length, n);
  m.tt.rows.find(r => r.draft_id === "DGOC3W").updated_ms = Date.now() - 16 * 60e3; assert.equal((await goi(than("DGOC3W", "wp"))).status, 200, "lượt đăng hỏng quá 15 phút thì bấm tiếp được");
  const b = than("DGOC2W", "wd"), r = await Promise.all([goi(b), goi(b)]); assert.ok(r.every(x => x.status === 200)); assert.deepEqual(m.tt.botNhan.filter(x => x.id === "DGOC2W").map(x => [x.act, x.arg]), [["wd", ""]]);
});
test("TAT_DANG_WEB = 1: ẩn và chặn phần website, phần Facebook vẫn chạy", async () => {
  const x = await mo({ bindings: { TAT_DANG_WEB: "1" }, rows: [bai("DA1", "review"), bai("DW2W", "web_review")] });
  try {
    const c = await x.vao(), g = (id, act) => x.goi("/api/lenh", { method: "POST", cookie: c, body: { ...than("DA1", act), id, rev: x.tt.rows.find(r => r.draft_id === id).updated_ms }, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } });
    assert.deepEqual(await (await x.goi("/api/lenh", { cookie: c })).json(), { bat: true, web: false });
    for (const [id, act] of [["DA1", "w"], ["DW2W", "wp"], ["DW2W", "wd"]]) assert.deepEqual(await ma(await g(id, act)), [409, "web_tat"]); assert.equal(x.tt.botNhan.length, 0); assert.equal((await g("DA1", "x")).status, 200);
  } finally { await x.mf.dispose(); }
});
test("Giá gốc trang báo trước khớp giá bot sẽ ghi", () => {
  const s = fs.readFileSync(new URL("../public/nut.js", import.meta.url), "utf8"), b = fs.readFileSync(new URL("../../n8n/content-studio/code/uu-dai.js", import.meta.url), "utf8"), lay = (t, n) => new Function(t.split("\n").find(l => l.startsWith("const " + n + " =")) + "\nreturn " + n)();
  for (const [g, p] of [[12e5, 30], [89e4, 15], [3e6, 30], [295e3, 10]]) assert.equal(lay(s, "giaGoc")(g, p), lay(b, "giaNiemYet")(g, p));
});
test("Mỗi lựa chọn trong phần Bổ sung thông tin đều được bot hiểu đúng", async () => {
  const doc = p => fs.readFileSync(new URL(p, import.meta.url), "utf8"), nut = doc("../public/nut.js"), web = doc("../public/web.js"), ham = (s, t) => s.slice(s.indexOf(t), s.indexOf("\n}\n", s.indexOf(t)) + 3);
  const dongWeb = new Function(ham(nut, "function docGia") + ham(web, "function dongWeb") + "return dongWeb")(), S = JSON.parse(doc("../../data/web-standard.json"));
  const wFacts = new Function(doc("../../n8n/content-studio/code/uu-dai.js") + doc("../../n8n/content-studio/code/web-chuan.js") + ";return wFacts")();
  const W = (await (await m.goi("/api/dip", { cookie })).json()).web, XI = new Function("return " + /const XI = (\[.*?\]);\n/s.exec(web)[1])(); assert.equal(W.loai.length, 5); assert.ok(W.da.length > 20 && !W.da.includes("Kim Cương"));
  const du = { loai: "nhẫn", da: "Garnet", nguon: "thiên nhiên", li: "7", xi: "bạc S925 xi bạch kim", gia: "1tr2", pct: "30" }, cu = "lắc tay topaz 9 li nhân tạo, bạc S925 xi vàng, giá 500k", f = o => { const r = dongWeb({ ...du, ...o }); assert.ok(r.chu, JSON.stringify(r)); return wFacts(cu + "\n" + r.chu, S); };
  for (const [k, v] of Object.entries(S.loai)) assert.equal(f({ loai: v.ten.toLowerCase() }).loai, k);
  for (const t of W.da) { const r = f({ da: t }); assert.equal(r.da_ten, t, t); assert.deepEqual(r.thieu, [], t); } assert.equal(f({ da: "không đá", nguon: "", li: "" }).da, "BAC");
  assert.deepEqual(XI.slice(1).map(([k]) => [f({ xi: k }).kim_loai, f({ xi: k }).xi]).slice(0, 3), [["bac", "Xi Bạch Kim"], ["bac", "Sắc Hồng"], ["bac", "Xi Vàng"]]);
  const r = f({ size: "8-17", dai: "40-45", ton: "3", sku: "opl-rng-gar-7", kieu: "Trái Tim" }); assert.deepEqual([r.gia_ban, r.gia, r.li, r.size.length, r.dai.replace(/\s/g, ""), r.ton, r.sku, r.nguon], [12e5, 172e4, "7", 10, "40-45", 3, "OPL-RNG-GAR-7", "tunhien"]);
  assert.equal(f({ nguon: "nhân tạo" }).nguon, "lab"); assert.equal(f({ pct: "" }).gia, 12e5); assert.equal(dongWeb({}).chu, "");
  for (const [k, v] of [["li", "bảy"], ["size", "to"], ["ton", "nhiều"], ["sku", "ABC"], ["gia", "rẻ"], ["dai", "dài"]]) assert.equal(dongWeb({ [k]: v }).sai[0], k); assert.equal(dongWeb({ pct: "30" }).sai[0], "gia");
});
test("Quá 30 lệnh một phút thì dừng", async () => {
  const x = await mo(); try { const c = await x.vao(); let r; for (let i = 0; i < 31; i++) r = await x.goi("/api/lenh", { method: "POST", cookie: c, body: than("DA9", "x"), headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } }); assert.deepEqual(await ma(r), [429, "qua_nhieu"]); } finally { await x.mf.dispose(); }
});
test("Cổng tắt thì trang về chỉ xem; n8n tắt thì báo đúng lỗi", async () => {
  const hoi = async () => { const r = await m.goi("/api/lenh", { cookie }); return [r.status, await r.json()]; };
  assert.deepEqual(await hoi(), [200, { bat: true, web: true }]); m.tt.cong = 404; assert.deepEqual(await hoi(), [200, { bat: false, web: false }]); assert.deepEqual(await ma(await goi(than("DA3", "x"))), [502, "n8n_off"]);
  m.tt.cong = 502; assert.equal((await hoi())[0], 502); assert.deepEqual(await ma(await goi(than("DA3", "x"))), [502, "n8n_down"]); m.tt.cong = "chay"; assert.equal((await goi(than("DA3", "x"))).status, 200);
});
test("Ngay sau lệnh, trang đọc được bản mới chứ không phải bản nhớ tạm", async () => {
  const doc = async h => (await (await m.goi("/api/bai/DA4" + h, { cookie })).json()).bai.tt; assert.equal(await doc(""), "review");
  m.tt.rows.find(r => r.draft_id === "DA4").status = "cancelled"; assert.equal(await doc(""), "review"); assert.equal(await doc("?moi=1"), "cancelled");
});
test("Mỗi nút trên trang là một lệnh có trong danh sách chung, và ngược lại", () => {
  const s = fs.readFileSync(new URL("../public/nut.js", import.meta.url), "utf8"), viec = new Function("return " + /const VIEC = (\{.*?\});/s.exec(s)[1])();
  assert.deepEqual(Object.keys(viec).sort(), Object.keys(DS).sort());
});
test("Ô giá trên trang và cách bot đọc giá hiểu như nhau", () => {
  const s = fs.readFileSync(new URL("../public/nut.js", import.meta.url), "utf8"), ham = t => /\n/.test(t) && s.slice(s.indexOf(t.trim()), s.indexOf("\n}\n", s.indexOf(t.trim())) + 3);
  const { docGia, dongGia } = new Function(ham("\nfunction docGia") + ham("\nfunction dongGia") + "return { docGia, dongGia }")();
  for (const [g, n] of [["3tr", 3e6], ["3tr5", 35e5], ["3,5tr", 35e5], ["3tr490", 349e4], ["3.000.000", 3e6], ["3.000.000đ", 3e6], ["3000000", 3e6], ["890", 89e4], ["890k", 89e4], ["1.250k", 125e4], ["abc", 0], ["3", 0], ["-5tr", 0], ["", 0]]) assert.equal(docGia(g), n, g);
  const bot = new Function(fs.readFileSync(new URL("../../n8n/content-studio/code/uu-dai.js", import.meta.url), "utf8") + ";return { docDongGia, docUuDai }")();
  for (const [v, thu, pct, ma] of [[{ nhan: "", pct: "30", gia: "3tr", den: "" }, 3e6, 30, "sale"], [{ nhan: "", pct: "", gia: "890", den: "" }, 89e4, 0, ""], [{ nhan: "flash sale", pct: "15", gia: "1.250.000", den: "2026-12-31" }, 125e4, 15, "flash"], [{ nhan: "black friday", pct: "50", gia: "12tr5", den: "" }, 125e5, 50, "bf"], [{ nhan: "hot", pct: "", gia: "", den: "" }, 0, 0, "hot"]]) {
    const d = dongGia(v), o = bot.docUuDai("nhẫn garnet\n" + d, null); assert.equal(o.thu, thu, d); assert.equal(o.pct || 0, pct, d); assert.equal(String(o.ma || "").replace(/:.*/, ""), ma, d); if (v.den) assert.equal(o.den, "31/12");
  }
  // Bài combo: ô "Giá trọn bộ" đổi giá cả bộ; giữ nguyên số thì từng món không đổi.
  const nen = "Mặt dây vỏ ốc bạc S925 1tr6 30% + dây 550k 30%", cb = v => { const u = bot.docUuDai(nen + "\n" + dongGia({ nhan: "sale", den: "", combo: true, ...v })); return [u.thu, u.goc, u.giam, u.mon.map(m => m.thu)]; };
  assert.deepEqual(cb({ gia: "2.150.000đ", pct: "30" }), [215e4, 3076e3, 30, [16e5, 55e4]]); assert.deepEqual(cb({ gia: "2tr", pct: "30" }), [2e6, 286e4, 30, [16e5, 55e4]]);
});
