// Workflow đọc: khớp với cách bot hiện /kho, /lich, và không có thao tác ghi.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SP, bai, cfg, chayDoc, rowsMau, ud } from "./mau.js";
const doc = f => JSON.parse(fs.readFileSync(new URL("../../n8n/" + f, import.meta.url)));
const ds = (rows = rowsMau) => chayDoc({ viec: "ds" }, rows).bai, mot = (id, rows = rowsMau) => chayDoc({ viec: "bai", id }, rows);

test("Workflow chỉ đọc: một cổng có khóa, chỉ đọc bảng bài, tư liệu và cài đặt, không lưu lượt chạy", () => {
  const w = doc("content-dashboard/workflow.json"), loai = w.nodes.map(n => n.type.split(".")[1]);
  assert.deepEqual(loai, ["webhook", "code", "dataTable", "code", "dataTable", "dataTable", "code"]);
  assert.equal(w.nodes[0].parameters.authentication, "headerAuth"); assert.deepEqual(w.nodes.filter(n => n.type.endsWith("dataTable")).map(n => [n.parameters.operation, n.parameters.dataTableId.cachedResultName]), [["get", "content_config"], ["get", "content_posts"], ["get", "content_inbox"]]);
  assert.equal(w.settings.saveDataSuccessExecution, "none"); assert.equal(w.settings.saveDataErrorExecution, "none");
  assert.doesNotMatch(JSON.stringify(w), /access_token|Bearer |allowedUserIds/);
});
test("Cùng dữ liệu với /kho của bot: cùng bài, cùng ảnh bìa, cùng tên và giá", () => {
  const bot = doc("content-studio/workflow.json").nodes.find(n => n.name === "Kho: dựng trang").parameters.jsCode;
  const rows = rowsMau.filter(r => r.chat_id === "111"), web = ds();
  for (const [muc, tt] of [["luu", "saved"], ["dang", "posted"], ["hen", "scheduled"], ["nhap", "review"]]) {
    const $ = k => ({ first: () => ({ json: k === "Cấu hình" ? cfg : { chat_id: "111", draft_id: "", arg: muc + ":0" } }) });
    const the = new Function("$", "$input", bot)($, { all: () => rows.map(json => ({ json })) }).map(i => i.json).filter(x => x.loai !== "nav");
    const cua = web.filter(b => !b.web && b.tt === tt && !b.an && b.chat === "111");
    assert.deepEqual(the.map(t => t.draft_id).sort(), cua.map(b => b.id).sort(), muc);
    for (const t of the) { const b = cua.find(x => x.id === t.draft_id); assert.equal(t.key, b.anh); for (const s of [b.ten, b.gia, b.uuDai, b.kieu]) assert.ok(t.text.includes(s), s); }
  }
});
test("Bản nháp chạy thử không hiện; bài của người dùng khác có hiện và ghi đúng người", () => {
  assert.ok(!ds().some(b => b.id === "D7")); assert.equal(mot("D7").loi, "khong_thay"); assert.equal(ds().find(b => b.id === "D8").chat, "222");
});
test("Giá: khách trả 3 triệu, giảm 30%, giá gốc 4.290.000đ", () => {
  const b = mot("D1").bai; assert.match(b.gia, /^3\.000\.000đ .*4\.290\.000đ.*30%/); assert.equal(b.uuDai, "SALE TẾT"); assert.equal(b.chu, "Chữ đã lưu của D1\n\n#Tet2027", "nháp hiện sẵn hashtag sự kiện sẽ lên Facebook");
  const cu = mot("D9", [bai("D9", "review", { meta: { ud: { ...ud, goc: 39e5, giam: 23, tiet_kiem: 9e5, luat: 1 } } })]).bai; assert.match(cu.gia, /30%/); assert.match(cu.chu, /4\.290\.000đ/); assert.ok(cu.nhac.some(s => /giá cũ/.test(s)));
  const cb = mot("D8", [bai("D8", "review", { notes: "Mặt dây vỏ ốc bạc S925 1tr6 30% + dây 550k 30%", meta: { ud: { ...ud, thu: 16e5, goc: 229e4, tiet_kiem: 69e4, luat: 2 } } })]).bai; assert.match(cb.gia, /^combo 2 món 2\.150\.000đ/); assert.match(cb.chu, /COMBO 2 MÓN/); assert.equal(cb.ud.mon.length, 2); assert.equal(cb.ud.thu, 215e4); assert.ok(cb.nhac.some(s => /đọc combo/.test(s)));
});
test("Bảng trống, dòng hỏng, việc lạ đều không làm vỡ cổng", () => {
  assert.deepEqual(ds([]), []); assert.equal(chayDoc({ viec: "xoa" }, rowsMau).ok, false); assert.equal(chayDoc(undefined, rowsMau).ok, false);
  const hong = [{ draft_id: "D0", chat_id: 5, status: "review" }, { draft_id: "D0W", chat_id: "5", status: "web_need", product_json: "{", meta_json: "x", media_json: "null" }, bai("DX", "review", { media_json: "[null,{}]", meta_json: "{" })];
  assert.equal(ds(hong).length, 3); for (const r of hong) assert.equal(mot(r.draft_id, hong).ok, true);
});
test("Bài web: đủ SEO, phân loại, giá, lỗi", () => {
  const b = mot("D1W").bai; assert.equal(b.sku, SP.sku); assert.equal(b.sanPham.phanLoai[0].gia, "3.000.000đ"); assert.match(b.gia, /4\.290\.000đ, giảm 30%/); assert.equal(mot("D3W").bai.sanPham, null);
});
test("Lượt đăng lại chỉ về bài gốc, bài viết lại cho dịp mới chỉ về bài cũ; mã lạ thì bỏ", () => {
  const v = ds([bai("D41", "posted"), bai("D2612240800xc123de0", "posted", { meta: { goc: "D41", tu: "D41", xoay: { ma: "Xabc123de" } } }), bai("D42", "review", { meta: { goc: "D41", tu: "D41", cd: "Xchuyen12" } }), bai("D43", "review", { meta: { tu: "<img>" } })]), lay = id => { const { tu, cu } = v.find(b => b.id === id); return [tu, cu]; };
  assert.deepEqual([lay("D41"), lay("D2612240800xc123de0"), lay("D42"), lay("D43")], [[undefined, undefined], ["D41", undefined], [undefined, "D41"], [undefined, undefined]]);
});
