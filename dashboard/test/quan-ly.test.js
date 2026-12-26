// Cài đặt và Dọn dẹp: ai được lưu, giá trị nào bị chặn, hai người lưu cùng lúc, và màn Dọn dẹp chỉ đọc.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mo, the } from "./may.js";
import { bai, cfg, cfgQL, chayDoc, gopCfg } from "./mau.js";
let m, cookie; before(async () => { m = await mo(); cookie = await m.vao(); }); after(() => m.mf.dispose());
const doc = async () => (await m.goi("/api/cai-dat", { cookie })).json();
const luu = (body, o = {}) => m.goi("/api/cai-dat", { method: "POST", cookie, body, ...o, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...o.headers } });
const ma = async r => [r.status, (await r.json()).loi], kenh = (o = {}) => [{ ma: "web", bat: true, icon: "🛍", chu: "Website", link: "https://opalina.vn", ...o }];

test("Xem cài đặt: chưa lưu gì thì là cấu hình của bot; người lạ và trang khác không đọc, không lưu được", async () => {
  const v = await doc(); assert.equal(v.mo, true); assert.equal(v.rev, 0); assert.deepEqual(v.cai.kenh.v, cfgQL.kenh); assert.equal(v.cai.kenh.web, false); assert.ok(v.model.some(x => x.ma === cfgQL.modelViet));
  assert.ok(!JSON.stringify(v).match(/allowedUserIds|notifyChatIds|dryRunPost/));
  const b = { rev: 0, doi: { linkTrongBai: false } };
  assert.equal((await luu(b, { jwt: null })).status, 403); assert.equal((await luu(b, { cookie: undefined })).status, 401); assert.equal((await luu(b, { jwt: the({ email: "khac@example.com" }) })).status, 401);
  for (const s of ["cross-site", "same-site", "none"]) assert.equal((await luu(b, { headers: { "sec-fetch-site": s } })).status, 403);
  assert.equal((await luu(b, { headers: { "content-type": "text/plain" } })).status, 415); assert.equal(m.tt.caiDat.length, 0);
});
test("Giá trị sai bị từ chối kèm lý do, không ghi gì; sửa đúng rồi lưu lại được ngay", async () => {
  const sai = [["kenh", []], ["kenh", kenh({ link: "http://opalina.vn" })], ["kenh", kenh({ link: "javascript:alert(1)" })], ["kenh", kenh({ link: "https://a b.vn" })], ["kenh", kenh({ chu: "" })], ["kenh", kenh({ chu: "a\nb" })], ["kenh", kenh({ bat: false })], ["kenh", [...kenh(), ...kenh()]], ["kenh", Array.from({ length: 9 }, (_, i) => kenh({ ma: "k" + i })[0])], ["postSlots", ["20:00"]], ["postSlots", ["24:00", "11:30"]], ["postSlots", ["11:30", "11:30"]], ["nguongGhiTien", 0], ["nguongGhiTien", "500000"], ["modelViet", "ag/la"], ["occasionLeadDays", -1], ["occasionLeadDays", 1.5], ["linkTrongBai", "false"]];
  for (const [k, v] of sai) { const r = await luu({ rev: 0, doi: { [k]: v } }), j = await r.json(); assert.deepEqual([r.status, j.loi, j.khoa], [422, "cai_dat_sai", k], k + JSON.stringify(v).slice(0, 50)); assert.ok(j.chu.length > 10); if (m.tt.goiN8n.length % 9 === 0) await m.mf.getD1Database("DB").then(d => d.prepare("DELETE FROM lenh").run()); }
  for (const b of [{ rev: 0, doi: {} }, { rev: 0, doi: [] }, { rev: "0", doi: { linkTrongBai: false } }, { rev: 0, doi: { dryRunPost: true } }, { rev: 0, doi: { allowedUserIds: ["1"] } }, { rev: 0, doi: { "a b": 1 } }]) assert.deepEqual(await ma(await luu(b)), [400, "lenh_la"], JSON.stringify(b));
  assert.equal(m.tt.caiDat.length, 0);
});
test("Lưu: chỉ khóa vừa sửa được ghi, trang và bản xem trước dùng ngay; về mặc định trả lại cấu hình của bot", async () => {
  let r = await luu({ rev: 0, doi: { kenh: kenh({ la: "x" }), postSlots: ["09:00", "21:15"] } }), v = await r.json(); assert.equal(r.status, 200); assert.ok(v.rev > 0); assert.deepEqual(m.tt.caiDat.map(x => x.khoa), ["kenh", "postSlots"]); assert.deepEqual(JSON.parse(m.tt.caiDat[0].gia_tri), kenh(), "ô lạ bị bỏ"); assert.equal(m.tt.caiDat[0].ten, "thai"); assert.ok(!JSON.stringify(m.tt.caiDat).includes("@"));
  const { luc: _, ...sau } = await doc(), { luc: __, ...tra } = v; assert.deepEqual(sau, tra, "trả về đúng như đọc lại"); assert.equal(v.cai.kenh.web, true); assert.equal(v.cai.modelViet.web, false);
  const c = gopCfg(m.tt.caiDat); assert.deepEqual(c.postSlots, ["09:00", "21:15"]); assert.equal(c.nguongGhiTien, cfg.nguongGhiTien); assert.deepEqual(chayDoc({ viec: "bai", id: "D1" }, m.tt.rows, c).bai.gioDang, ["09:00", "21:15"]);
  assert.deepEqual(await ma(await luu({ rev: 0, doi: { linkTrongBai: false } })), [409, "cai_dat_moi"], "đang xem bản cũ");
  r = await luu({ rev: v.rev, doi: { kenh: null } }); const w = await r.json(); assert.equal(w.cai.kenh.web, false); assert.deepEqual(w.cai.kenh.v, cfgQL.kenh); assert.ok(w.rev > v.rev); assert.equal(m.tt.caiDat.length, 2, "không thêm dòng, không xóa dòng");
});
test("Hai người lưu cùng lúc: một lượt được ghi, lượt kia được báo; cổng hỏng thì nhả chỗ để lưu lại", async () => {
  const { rev } = await doc(); m.tt.chamQL = 150;
  const r = await Promise.all([10, 20, 30].map(n => luu({ rev, doi: { occasionLeadDays: n } }))); m.tt.chamQL = 0;
  assert.deepEqual(r.map(x => x.status).sort(), [200, 409, 409]); const v = await doc(); assert.equal(v.cai.occasionLeadDays.v, [10, 20, 30][r.findIndex(x => x.status === 200)]);
  m.tt.congQL = 500; assert.deepEqual(await ma(await luu({ rev: v.rev, doi: { linkTrongBai: false } })), [502, "n8n_down"]); m.tt.congQL = "chay"; assert.equal((await luu({ rev: v.rev, doi: { linkTrongBai: false } })).status, 200);
});
test("Dòng hỏng trong bảng: dùng cấu hình của bot, trang nói rõ; cổng tắt thì ẩn hai màn", async () => {
  m.tt.caiDat = [{ khoa: "kenh", gia_tri: "[{", updated_ms: 5 }, { khoa: "postSlots", gia_tri: '["99:00","1"]', updated_ms: 6 }, { khoa: "dryRunPost", gia_tri: "true", updated_ms: 7 }, { khoa: "occasionLeadDays", gia_tri: "3", updated_ms: 9 }, { khoa: "occasionLeadDays", gia_tri: "4", updated_ms: 8 }];
  const v = await doc(); assert.deepEqual(v.cai.kenh.v, cfgQL.kenh); assert.equal(v.cai.kenh.hong, true); assert.equal(v.cai.postSlots.hong, true); assert.equal(v.cai.occasionLeadDays.v, 3); const c = gopCfg(m.tt.caiDat); assert.deepEqual(c.kenh, cfg.kenh); assert.ok(!("dryRunPost" in c));
  assert.deepEqual(gopCfg([{ error: "bảng mất" }]), cfg);
  m.tt.congQL = 404; assert.deepEqual(await doc(), { mo: false }); m.tt.congQL = "chay";
});
test("Dọn dẹp: phân loại như bot, không có đường xóa ở Worker lẫn workflow", async () => {
  const cu = Date.now() - 90 * 86400e3, tep = (Key, Size = 1000) => ({ Key, Size, LastModified: new Date(cu).toISOString(), ETag: '"' + Key + '"' });
  m.tt.rows = [bai("D1", "review"), bai("D6", "cancelled", { updated_ms: cu, media_json: JSON.stringify([{ key: "inbox/2026/12/7-10.jpg", kind: "photo" }, { key: "inbox/2026/12/bo.jpg", kind: "photo" }]) })];
  m.tt.tepR2 = ["inbox/2026/12/7-10.jpg", "inbox/2026/12/7-11.jpg", "inbox/2026/12/bo.jpg", "inbox/2026/12/la.jpg"].map(k => tep(k));
  const v = await (await m.goi("/api/kho", { cookie })).json(); assert.equal(v.ok, true); assert.equal(v.dang.n, 2, "ảnh bài hủy nhưng nháp còn dùng thì giữ"); assert.deepEqual(v.ds.map(f => [f.key.split("/").pop(), f.nhom, f.bai]).sort(), [["bo.jpg", "huy", ["D6"]], ["la.jpg", "mocoi", []]]); assert.ok(v.ds.every(f => f.den < Date.now()));
  m.tt.tepR2 = [{ error: "Forbidden" }]; const h = await (await m.goi("/api/kho", { cookie })).json(); assert.match(h.dung, /Forbidden/); assert.equal(h.ds, undefined);
  for (const method of ["POST", "PUT", "DELETE"]) assert.equal((await m.goi("/api/kho", { cookie, method, headers: { "sec-fetch-site": "same-origin" } })).status, 405); assert.equal((await m.goi("/api/kho", {})).status, 401);
  const wf = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-quan-ly.json", import.meta.url)));
  assert.deepEqual(wf.nodes.filter(n => /s3|dataTable|httpRequest|executeWorkflow/i.test(n.type)).map(n => n.name + ":" + n.parameters.operation).sort(), ["Cài đặt: lưu:upsert", "Cài đặt: đọc:get", "Dọn: đọc bài:get", "Dọn: đọc file R2:getAll", "Dọn: đọc tư liệu:get", "Link: gọi workflow:undefined", "Sản phẩm: gọi workflow:undefined", "Xoay: đọc lịch:get", "Xoay: đọc bài:get", "Xoay: thêm lịch:upsert", "Xoay: lưu lịch:update", "Xoay: gỡ bài hẹn:update", "Thẻ: lưu:update", "Chuyển: gọi bot:undefined"].sort());
  const goi = wf.nodes.find(n => n.name === "Link: gọi workflow").parameters; assert.equal(goi.workflowId.value, "__WF_DONG_BO_LINK__"); assert.deepEqual(Object.keys(goi.workflowInputs.value), ["viec", "chat_id", "fb_id", "product_id", "bai", "chu", "web"], "không gửi header có khóa sang workflow khác");
  const cb = wf.nodes.find(n => n.name === "Chuyển: gọi bot").parameters; assert.equal(cb.workflowId.value, "DCM19IahKqTTl0sT"); assert.deepEqual(Object.keys(cb.workflowInputs.value), ["ma", "act", "id", "arg", "chu", "rev", "chat"]); assert.equal(cb.options.waitForSubWorkflow, false);
  const sp = wf.nodes.find(n => n.name === "Sản phẩm: gọi workflow").parameters; assert.equal(sp.workflowId.value, "__WF_SAN_PHAM_WEB__"); assert.deepEqual(Object.keys(sp.workflowInputs.value), ["viec", "chat_id", "product_id", "quet", "web"], "không gửi header có khóa sang workflow khác");
});
