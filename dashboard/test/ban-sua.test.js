// Bản sửa của sản phẩm đang bán: cổng đọc đưa bản sửa, bản đang bán, bản cũ; khung xem khóa script; lệnh wn, wh, wr chỉ đi khi đúng dạng.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { mo } from "./may.js";
import { bai, baiWeb, SP } from "./mau.js";
const lay = P => ({ name: P.name, short: P.short, html: P.html, seo: P.seo }), MOI = { ...lay(SP), name: "Nhẫn Garnet Trái Tim 7 Li – Bạc S925", html: "<h3>Thông số sản phẩm</h3><p>Garnet 7 li</p><p>Dáng trái tim</p><script>alert(1)</script>", loi: [], nhac: ["xem lại ảnh"], nguoi_viet: "Hermes", hieu: { kieu: { ten: "Trái Tim" } }, tieu_de: true };
const CU = { ma: "mfk00001", luc: 1766600000000, P: { ...lay(SP), name: "Tên cũ hơn" }, notes: "" }, sua = o => ({ ma: "mfk2ab1c", luc: 1766650000000, P: MOI, notes: "", ...o }), DANG = { product_ids: "9", permalink: "https://opalina.vn/x" };
const dong = (goc, meta, o = {}) => { const r = baiWeb(goc, "web_posted", SP, { ...DANG, ...o }); return { ...r, meta_json: JSON.stringify({ ...JSON.parse(r.meta_json), ...meta }) }; };
let m, cookie; before(async () => { m = await mo({ rows: [...["D1", "D2", "D3", "D4", "D5"].map(d => bai(d, "posted")), dong("D1", { sua: sua(), cuBan: [CU] }), dong("D2", { sua: sua({ tay: { dau: "abc12", muc: ["Tiêu đề"], that: { ...lay(SP), name: "Tên sửa tay" } } }) }), dong("D3", {}), dong("D4", { sua: sua() }, { product_ids: "dry", permalink: "" }), baiWeb("D5", "web_review", SP)] }); cookie = await m.vao(); }); after(() => m.mf.dispose());
const doc = async id => (await (await m.goi("/api/bai/" + id + "?moi=1", { cookie })).json()).bai, khung = async (id, ban) => { const r = await m.goi("/api/bai/" + id + "/web?ban=" + ban, { cookie, dau: false, headers: { "sec-fetch-site": "same-origin" } }); return { s: r.status, c: r.headers.get("content-security-policy"), t: await r.text() }; };
const lenh = (id, act, arg = "", chu = "") => m.goi("/api/lenh", { method: "POST", cookie, body: { ma: crypto.randomUUID(), act, id, arg, chu, rev: m.tt.rows.find(r => r.draft_id === id).updated_ms }, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } });

test("Cổng đọc: bản sửa nằm riêng, bài đang bán giữ nguyên; danh sách báo có bản sửa", async () => {
  const b = await doc("D1W"); assert.equal(b.ten, SP.name); assert.equal(b.suaDuoc, true); assert.equal(b.banSua.ten, MOI.name); assert.equal(b.banSua.ma, "mfk2ab1c"); assert.equal(b.banSua.dangBan.ten, SP.name); assert.equal(b.banSua.tay, null); assert.equal(b.banSua.tieuDe, true); assert.equal(b.banSua.kieu, "Trái Tim");
  assert.match(b.banSua.khac.join("\n"), /^Tiêu đề: Nhẫn Garnet Đỏ .* → Nhẫn Garnet Trái Tim/); assert.match(b.banSua.html, /<p class="moi">Dáng trái tim<\/p>/); assert.doesNotMatch(b.banSua.html, /class="moi">Garnet 7 li/);
  assert.deepEqual(b.cuBan.map(x => [x.ma, x.ten]), [["mfk00001", "Tên cũ hơn"]]); assert.ok(!JSON.stringify(b.banSua).includes('"notes"'));
  const t = await doc("D2W"); assert.deepEqual(t.banSua.tay, { dau: "abc12", muc: ["Tiêu đề"] }); assert.equal(t.banSua.dangBan.ten, "Tên sửa tay", "đặt cạnh bản đang có thật trên trang");
  const ds = (await (await m.goi("/api/ds?moi=1", { cookie })).json()).bai, co = id => ds.find(x => x.id === id).coSua; assert.deepEqual(["D1W", "D3W", "D4W", "D5W"].map(co), [true, false, false, false]);
  for (const [id, duoc] of [["D3W", true], ["D4W", false], ["D5W", false]]) { const x = await doc(id); assert.deepEqual([x.suaDuoc, x.banSua, x.cuBan], [duoc, null, []], id); }
});
test("Khung xem hai bản: khóa script như cũ, phần đổi được tô, mã lạ thì không có trang", async () => {
  const s = await khung("D1W", "sua"), d = await khung("D1W", "dang"), c = await khung("D1W", "mfk00001"); assert.deepEqual([s.s, d.s, c.s], [200, 200, 200]); assert.match(s.c, /^sandbox; default-src 'none'/); assert.doesNotMatch(s.c, /script-src|allow-scripts/);
  assert.match(s.t, /<h1>Nhẫn Garnet Trái Tim/); assert.match(s.t, /class="moi"/); assert.match(d.t, /<h1>Nhẫn Garnet Đỏ/); assert.match(c.t, /<h1>Tên cũ hơn/); assert.match(s.t, /san-pham › nhan-garnet-do-7-li/, "đường dẫn giữ nguyên"); assert.match((await khung("D2W", "dang")).t, /<h1>Tên sửa tay/);
  for (const [id, b] of [["D3W", "sua"], ["D1W", "khongco1"], ["D1", "sua"]]) assert.equal((await khung(id, b)).s, 404, id + b); assert.match((await khung("D3W", "")).t, /<h1>Nhẫn Garnet Đỏ/);
});
test("Lệnh: đúng dạng thì tới bot nguyên vẹn, thiếu mã hoặc sai loại bài thì từ chối", async () => {
  for (const [act, arg] of [["wn", "mfk2ab1c"], ["wn", "mfk2ab1c.abc12"], ["wh", "mfk2ab1c"], ["wr", "mfk00001.ok"]]) { m.tt.soLenh.length = 0; assert.equal((await lenh("D1W", act, arg)).status, 200, act); assert.deepEqual([m.tt.botNhan.at(-1).act, m.tt.botNhan.at(-1).arg, m.tt.botNhan.at(-1).id], [act, arg, "D1W"]); }
  m.tt.soLenh.length = 0; const n = m.tt.botNhan.length; for (const [act, arg] of [["wn", ""], ["wn", "MFK|x"], ["wh", ""], ["wh", "mfk2ab1c.x"], ["wr", ""], ["wr", "mfk00001"], ["wn", "mfk2ab1c.ok.ok"]]) assert.equal((await lenh("D1W", act, arg)).status, 400, act + arg);
  assert.equal((await lenh("D1", "wn", "mfk2ab1c")).status, 404, "bài Facebook không có bản sửa"); assert.equal(m.tt.botNhan.length, n);
  m.tt.soLenh.length = 0; assert.equal((await lenh("D3W", "w", "", "tiêu đề: Nhẫn Garnet Trái Tim 7 Li")).status, 200); assert.equal(m.tt.botNhan.at(-1).chu, "tiêu đề: Nhẫn Garnet Trái Tim 7 Li");
});
test("Trang: chỉ hiện phần sửa cho sản phẩm bot sửa được; tiêu đề đang bán không đi cùng nút cập nhật ảnh, danh mục", () => {
  const web = fs.readFileSync(new URL("../public/web.js", import.meta.url), "utf8"), nut = fs.readFileSync(new URL("../public/nut.js", import.meta.url), "utf8"), W = new Function("el", web + ";return { webBan, webMo, nhacWeb }")(() => ({}));
  assert.deepEqual([{ tt: "web_posted", suaDuoc: true }, { tt: "web_posted", suaDuoc: false }, { tt: "web_review", suaDuoc: false }].map(b => Boolean(W.webBan(b))), [true, false, false]); assert.match(W.nhacWeb({ coSua: true, soLoi: 0 }), /Có bản sửa chưa lên web/);
  assert.match(web, /rieng: ban, lenh:/); assert.match(web, /phanChua\(\)\.filter\(x => !x\.rieng\)/); assert.match(nut, /phanChua\(\)\.filter\(x => !x\.rieng\)/);
  assert.equal((web.match(/lam\(b, "wn"/g) || []).length, 1); assert.match(web, /await hoiLai\("Cập nhật lên opalina\.vn\?", "Cập nhật", \[.*lam\(b, "wn"/s); assert.match(web, /if \(await hoiLai\("Lấy lại bản cũ này\?"/);
});
