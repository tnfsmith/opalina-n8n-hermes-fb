// Phân trang danh sách bài: chạy đúng hàm phanTrang trong app.js với một trang web giả tối thiểu.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { mo } from "./may.js";
const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8"), html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const doan = app.slice(app.indexOf("const CO_TRANG"), app.indexOf("const lenDau"));
const el = (the, tt, ...con) => ({ the, tt, con: con.flat(9).filter(x => x !== false) });
const may = nho => new Function("giu", "el", doan + ";return { phanTrang, moiTrang }")({ doc: (k, m) => nho ?? m }, el);
const ds = n => Array.from({ length: n }, (_, i) => i), nut = t => t.con.filter(c => c.the === "button").map(c => c.con[0]), chon = t => t.con.find(c => c.the === "select");

test("Mặc định 20 bài mỗi trang, chỉ nhận 10, 20, 30, ô chọn trên trang khớp", () => {
  assert.equal(may().moiTrang, 20); assert.equal(may("30").moiTrang, 30); assert.equal(may("10").moiTrang, 10);
  for (const la of ["0", "1000", "abc", ""]) assert.equal(may(la).moiTrang, 20);
  assert.deepEqual([.../id="moi-trang"[^>]*>(.*?)<\/select>/.exec(html)[1].matchAll(/value="(\d+)"/g)].map(m => +m[1]), [10, 20, 30]);
});
test("Mỗi trang chỉ dựng đúng số bài, có trước, sau và ô nhảy tới trang", () => {
  let toi; const f = t => may().phanTrang(ds(45), t, x => { toi = x; });
  assert.deepEqual(f().hien, ds(20)); assert.deepEqual(nut(f().thanh), ["Trang sau ›"]);
  assert.deepEqual(f(1).hien, ds(40).slice(20)); assert.deepEqual(nut(f(1).thanh), ["‹ Trang trước", "Trang sau ›"]);
  assert.deepEqual(f(2).hien, [40, 41, 42, 43, 44]); assert.deepEqual(nut(f(2).thanh), ["‹ Trang trước"]);
  const o = chon(f(1).thanh); assert.deepEqual(o.con.map(c => c.con[0]), ["Trang 1/3", "Trang 2/3", "Trang 3/3"]); assert.equal(o.con[1].tt.selected, true);
  o.tt.onchange({ target: { value: "2" } }); assert.equal(toi, 2);
});
test("Danh sách ngắn lại thì lùi về trang cuối còn bài; một trang thì không có nút; rỗng thì không có thanh", () => {
  const { phanTrang } = may(); assert.deepEqual(phanTrang(ds(21), 9).hien, [20]);
  const mot = phanTrang(ds(20), 0).thanh; assert.deepEqual(nut(mot), []); assert.equal(chon(mot), undefined); assert.equal(phanTrang([], 0).thanh, false);
});
test("Ảnh gốc giữ một ngày trong trình duyệt, bìa vẽ lại giữ 5 phút", async () => {
  const m = await mo(), cookie = await m.vao();
  for (const [k, s] of [["inbox/2026/12/7-10.jpg", 86400], ["edited/2026/12/bia.jpg", 300]]) assert.equal((await m.goi("/api/anh/" + k, { cookie })).headers.get("cache-control"), "private, max-age=" + s);
  await m.mf.dispose();
});
test("Các tệp script của trang nạp chung một trang, không trùng tên biến hay hàm", () => {
  const ten = [...html.matchAll(/<script[^>]*src="\/?([^"]+)"/g)].map(m => m[1]); assert.ok(ten.length >= 5);
  assert.doesNotThrow(() => new vm.Script(ten.map(t => fs.readFileSync(new URL("../public/" + t, import.meta.url), "utf8")).join("\n;\n")));
});
// Các tệp nạp lần lượt, app.js sau cùng: mã chạy ngay lúc nạp ở tệp trước không được dùng tên app.js mới khai. Nạp gộp như test trên không thấy lỗi này.
test("Nạp từng tệp theo đúng thứ tự trong trang thì không tệp nào lỗi", () => {
  const ten = [...html.matchAll(/<script[^>]*src="\/?([^"]+)"/g)].map(m => m[1]), vo = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : vo, set: () => true, apply: () => vo, construct: () => vo });
  assert.equal(ten.at(-1), "app.js"); const ctx = vm.createContext({ document: vo, localStorage: vo, matchMedia: vo, location: { hash: "" }, addEventListener() {}, setTimeout() {}, setInterval() {}, clearTimeout() {}, console });
  for (const t of ten.slice(0, -1)) assert.doesNotThrow(() => vm.runInContext(fs.readFileSync(new URL("../public/" + t, import.meta.url), "utf8"), ctx, { filename: t }), t);
});
test("Chỉ bản do lịch đăng lại tạo mới tính là bài đăng lại; bài đời đầu có đuôi ngẫu nhiên bắt đầu bằng x vẫn là bài gốc", () => {
  const laLai = vm.runInNewContext("(" + /const laLai = (.*?);/.exec(app)[1] + ")"), xoay = fs.readFileSync(new URL("../../n8n/content-studio/code/xoay.js", import.meta.url), "utf8"), maDangLai = vm.runInNewContext("const xvNgay = () => ({ ma: '2612251800' }); (" + /const maDangLai = (.*?);/.exec(xoay)[1] + ")");
  for (const lich of ["Xmy0v0ich", "Xmy3sq9e382"]) assert.equal(laLai({ id: maDangLai(lich, 0) }), true, lich); for (const id of ["D2612212307x6v", "D2612212307x6", "D2612251303i70V", "D2612260924c3288"]) assert.equal(laLai({ id }), false, id);
});
