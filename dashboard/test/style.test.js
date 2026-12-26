// Màn Style theo dịp: lưu bộ style qua cổng quản lý, style gợi ý luôn hợp lệ và không trùng, bộ vẽ trong trình duyệt khớp bộ vẽ của bot.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { mo } from "./may.js";
import { gopCfg } from "./mau.js";
const tep = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), J = f => JSON.parse(tep("../data/" + f));
const { LUAT_CAI_DAT } = new Function(tep("../n8n/content-studio/code/cai-dat.js") + ";return { LUAT_CAI_DAT };")();
let m, cookie; before(async () => { m = await mo(); cookie = await m.vao(); }); after(() => m.mf.dispose());
const luu = body => m.goi("/api/cai-dat", { method: "POST", cookie, body, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" } });
const RIENG = { ma: "ztest01", ten: "Bướm tím than", title: "Dịu Dàng Như Em", deco: "buom", dai: "dem", dark: ["#1b1440", "#3a2a7a"], light: ["#f4f0ff", "#e2d9ff"], accent: "#7a5cc8", dip: ["newyear", "valentine"] };

// Bộ vẽ chạy như trong Web Worker: gửi việc vào onmessage, nhận lại qua postMessage.
const tho = () => { let ra; const c = vm.createContext({ postMessage: v => { ra = v; }, console, Uint8Array, Uint8ClampedArray, Float32Array, Float64Array }); vm.runInContext(tep("public/ve.js"), c); return v => { ra = null; c.viecMoi = v; vm.runInContext("onmessage({ data: viecMoi })", c); return ra; }; };
const goi = tho(), DM = JSON.parse(JSON.stringify(goi({ viec: "danhmuc", id: "dm" }).dm));
const trang = (sua = {}) => { const o = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => "" : o, apply: () => o, construct: () => o, set: () => true }), c = vm.createContext({ document: o, localStorage: o, matchMedia: o, location: { hash: "" }, addEventListener() {}, setTimeout() {}, setInterval() {}, clearTimeout() {}, console }); for (const t of [...tep("public/index.html").matchAll(/src="\/([\w-]+\.js)"/g)].map(x => x[1]).filter(t => t !== "app.js")) vm.runInContext(tep("public/" + t), c, { filename: t }); c.dmThu = DM; c.suaThu = sua; vm.runInContext("VE.dm = dmThu; Object.assign(SUA, suaThu)", c); return ma => JSON.parse(vm.runInContext("JSON.stringify(" + ma + ")", c)); };

test("Lưu bộ style và style tự tạo: bot nhận đúng, đọc lại đúng, về mặc định được; dữ liệu lạ bị từ chối", async () => {
  const styleDip = { newyear: { tat: ["ly"], dai: { hoa: "tem", ztest01: "ve" }, bo: ["pair", "pair_lehoi"] } };
  let r = await luu({ rev: 0, doi: { styleDip, styleThem: [RIENG] } }), v = await r.json(); assert.equal(r.status, 200, JSON.stringify(v)); assert.deepEqual(v.cai.styleDip.v, styleDip); assert.deepEqual(v.cai.styleThem.v, [RIENG]); assert.equal(v.cai.styleDip.web, true);
  const c = gopCfg(m.tt.caiDat); assert.deepEqual(c.styleDip, styleDip); assert.deepEqual(c.styleThem, [RIENG]);
  for (const [k, x] of [["styleDip", { newyear: { bo: [] } }], ["styleThem", [{ ...RIENG, title: "<b>" }]], ["styleThem", [RIENG, RIENG]]]) { const s = await luu({ rev: v.rev, doi: { [k]: x } }); assert.deepEqual([s.status, (await s.json()).khoa], [422, k]); }
  const nhieu = Array.from({ length: 40 }, (_, i) => ({ ...RIENG, ma: "z" + String(i).padStart(9, "0"), ten: ("Style thử số " + i).padEnd(30, "ồ"), title: "Ồ".repeat(32), dip: DM.dip.map(d => d.theme).slice(0, 12) })); if (!LUAT_CAI_DAT.styleThem(nhieu)) { r = await luu({ rev: v.rev, doi: { styleThem: nhieu } }); v = await r.json(); assert.equal(r.status, 200, "đủ 40 style vẫn lưu được"); assert.equal(v.cai.styleThem.v.length, 40); } else assert.fail(LUAT_CAI_DAT.styleThem(nhieu));
  v = await (await luu({ rev: v.rev, doi: { styleDip: null, styleThem: null } })).json(); assert.deepEqual([v.cai.styleDip.web, v.cai.styleThem.web, v.cai.styleDip.v, v.cai.styleThem.v], [false, false, {}, []]);
});
test("Trang phục vụ đủ tệp của màn style; danh mục gửi trang có mã từng style", async () => {
  for (const [d, loai] of [["/style.js", /javascript/], ["/ve.js", /javascript/], ["/mau-1.jpg", /image\/jpeg/], ["/mau-2.jpg", /image\/jpeg/]]) { const r = await m.goi(d, { cookie }); assert.equal(r.status, 200, d); assert.match(r.headers.get("content-type"), loai, d); await r.arrayBuffer(); }
  const { kieu } = await (await m.goi("/api/dip", { cookie })).json(), nm = kieu.find(k => k.theme === "newyear"); assert.deepEqual(nm.ds.map(x => x.ten), nm.kieu); assert.deepEqual(nm.ds.map(x => x.ma), DM.dip.find(d => d.theme === "newyear").kieu.map(k => k.ma));
});
test("Bộ vẽ của trang mới nhất: chạy node scripts/gen-ve-web.mjs sau khi sửa; vẽ được style dựng sẵn và style tự tạo", async () => {
  const { lamVe } = await import("../../scripts/gen-ve-web.mjs"); assert.ok(tep("public/ve.js") === lamVe(), "ve.js cũ hơn mã của bot");
  const anh = [0, 1].map(i => { const w = 60, h = 80, d = new Uint8Array(w * h * 3).fill(90 + i * 60); return { w, h, d }; }), gia = { ma: "sale", ten: "SALE", nhan: "SALE", thu: 21e5, goc: 3e6, tiet_kiem: 9e5, giam: 30, to: "tien", den: "" }; goi({ viec: "anh", anh });
  const a = goi({ id: 1, th: "newyear", ma: "ly", bo: "", dai: "kinh", gia, thu: 6 }), b = goi({ id: 2, th: "newyear", ma: RIENG.ma, bo: "tapchi", dai: "dem", gia, thu: 6, them: RIENG }), c = goi({ id: 3, th: "newyear", ma: "ly", bo: "", dai: "kinh", gia, tu: 1086 });
  for (const x of [a, b]) assert.deepEqual([x.loi, x.w, x.h], [undefined, 180, 225]); assert.deepEqual([c.w, c.h], [360, 88]); assert.notDeepEqual([...a.d.slice(0, 40)], [...b.d.slice(0, 40)]);
});
test("Gợi ý style mới: dịp nào cũng đủ 8 mẫu, qua được luật lưu, không trùng tên, tiêu đề, hay cặp họa tiết và màu với style đang có", () => {
  const chay = trang({ styleThem: [RIENG] }), CHU = J("cover-font.json").script, hoa = new Set(DM.hoa.map(h => h.ma)), dai = new Set(DM.dai.map(d => d.ma));
  for (const d of DM.dip) { const co = chay(`styleCua(${JSON.stringify(d.theme)})`), ds = chay(`nghiStyle(${JSON.stringify(d.theme)}).map(gonSt)`); assert.equal(ds.length, 8, d.theme); assert.equal(LUAT_CAI_DAT.styleThem(ds), "", d.theme);
    const tat = [...co, ...ds], khac = f => new Set(ds.map(f)).size; assert.equal(new Set(tat.map(s => s.ten.toLowerCase())).size, tat.length, d.theme); assert.equal(khac(s => s.deco + s.dark), 8, d.theme); assert.ok(khac(s => s.dai) >= 5, d.theme); assert.ok(khac(s => s.title) >= 6, d.theme + " ít tiêu đề");
    for (const s of ds) { assert.ok(hoa.has(s.deco) && dai.has(s.dai), s.ma); if (["vulan", "teacher", "mother"].includes(d.theme)) assert.ok(!["ve", "son", "ruybang"].includes(s.dai), d.theme + s.dai); } }
  for (const [th, ds] of Object.entries(DM.tieuDe)) for (const t of ds) { assert.ok(t.length <= 32, t); for (const ch of t.normalize("NFC").replace(/ /g, "")) assert.ok(CHU[ch], th + ": thiếu nét chữ " + ch); }
  for (const [th, ds] of Object.entries(DM.hopHoa)) for (const h of ds) assert.ok(hoa.has(h), th + "." + h); assert.ok(DM.hoa.every(h => h.ten), "họa tiết nào cũng có tên");
});
test("Bật tắt trên trang: tắt style, tắt bố cục, không tắt được cái cuối, bật lại hết thì về mặc định; kết quả qua được luật lưu", () => {
  const chay = trang(); chay('(veLuu = () => {}, bao = () => {}, 0)'); const ma = DM.dip.find(d => d.theme === "newyear").kieu.map(k => k.ma);
  const v = () => chay("SUA.styleDip || {}"); assert.equal(chay('batTat("newyear", "ly")'), true); assert.deepEqual(v(), { newyear: { tat: ["ly"] } }); assert.ok(!chay('styleDung("newyear").map(s => s.ma)').includes("ly")); chay('batTatBo("newyear", "pair")'); assert.deepEqual(v().newyear.bo, ["pair_tapchi", "pair_lehoi"]); assert.equal(LUAT_CAI_DAT.styleDip(v()), "");
  chay('batTatBo("newyear", "pair")'); chay('batTat("newyear", "ly")'); assert.deepEqual(v(), {}); for (const k of ma.slice(1)) chay(`batTat("newyear", "${k}")`); assert.equal(chay(`batTat("newyear", "${ma[0]}")`), false); assert.deepEqual(chay('styleDung("newyear").map(s => s.ma)'), [ma[0]]);
});
