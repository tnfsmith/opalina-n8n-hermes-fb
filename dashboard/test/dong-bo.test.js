// Đồng bộ nguồn bên ngoài và số cột lưới: nguồn nào tới hạn, nguồn lỗi, dịp lệch ngày, model mới phải thử đạt mới lưu được, và không đụng cài đặt đang sửa.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mo } from "./may.js";
import { chayDongBo, gopCfg } from "./mau.js";
let m, cookie; before(async () => { m = await mo(); cookie = await m.vao(); }); after(() => m.mf.dispose());
const gui = (duong, body, o = {}) => m.goi(duong, { method: "POST", cookie, body, ...o, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...o.headers } });
const doc = async () => (await m.goi("/api/cai-dat", { cookie })).json(), kiem = async b => { const r = await gui("/api/dong-bo", b); return [r.status, await r.json()]; };
const LICH = ["occasions", "occasions-them"].flatMap(f => JSON.parse(fs.readFileSync(new URL("../../data/" + f + ".json", import.meta.url)))), GIO = 3600e3;
const nay = new Date(Date.now() + 7 * GIO).toISOString().slice(0, 10).replace(/-/g, ""), dip = t => LICH.filter(o => o.theme === t && o.date > nay).sort((a, b) => a.date.localeCompare(b.date))[0].date;
const cong = (s, n) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8) + n)).toISOString().slice(0, 10).replace(/-/g, "");
const ics = ds => ({ statusCode: 200, data: "BEGIN:VCALENDAR\r\nVERSION:2.0\r\n" + ds.map(([d, t]) => "BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:" + d + "\r\nDTEND;VALUE=DATE:" + cong(d, 1) + "\r\nSUMMARY:" + t + "\r\nEND:VEVENT\r\n").join("") + "END:VCALENDAR\r\n" });
const cd = ma => m.tt.caiDat.find(r => r.khoa === ma), gia = ma => JSON.parse(cd(ma).gia_tri);
const tot = () => ({ dip: ics([[dip("tet"), "Tết Nguyên Đán"], [cong(dip("tet"), -1), "Giao Thừa"], [cong(dip("tet"), 1), "Mùng 2 Tết"], [dip("midautumn"), "Tết Trung Thu"], [dip("national"), "Quốc khánh"], [cong(dip("women83"), 45), "Giỗ Tổ Hùng\r\n  Vương\\, mùng 10"], ["20200101", "Tết Dương lịch"]]),
  model: { statusCode: 200, data: JSON.stringify({ data: [{ id: "cx/gpt-6.3-astra" }, { id: "cx/gpt-7-moi" }, { id: "cx/gpt-image-2.5" }, { id: "x/text-embedding-1" }, { id: "la <b>" }] }) }, hermes: { statusCode: 200, data: '{"data":[{"id":"opalina_cskh"}]}' }, web: { statusCode: 200, headers: { "x-wp-total": "34" }, data: "[{}]" },
  thu: { statusCode: 200, data: JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: '{"caption":"Nhẫn"}' } }] }) } });

test("Kiểm tra ngay từng nguồn: kết quả hiện ở Cài đặt, mốc sửa của cài đặt không đổi", async () => {
  m.tt.nguon = tot(); let v = await doc(); assert.deepEqual([v.rev, v.dongBo.dip.luc, v.moi], [0, 0, []]); assert.deepEqual(v.cai.cotLuoi.v, { mo: 5, dong: 6 }); assert.equal(v.model[0].co, null);
  for (const nguon of ["dip", "model", "hermes", "web"]) { const [s, k] = await kiem({ nguon }); assert.deepEqual([s, k.loiNguon], [200, ""], nguon); v = k.cai; }
  assert.equal(v.rev, 0, "dòng đồng bộ không làm người đang sửa cài đặt bị báo có bản mới"); assert.ok(v.dongBo.dip.du.khop.length >= 3); assert.deepEqual(v.dongBo.dip.du.lech, []);
  assert.deepEqual(v.dongBo.dip.du.them.map(x => x.ten), ["Giỗ Tổ Hùng Vương, mùng 10"], "bỏ ngày đã qua, nối dòng gập, gỡ dấu thoát; Giao thừa, mùng 2 thuộc Tết");
  assert.deepEqual(v.dongBo.model.du.ds, ["cx/gpt-6.3-astra", "cx/gpt-7-moi"]); assert.deepEqual(v.moi, [{ ma: "cx/gpt-7-moi", loi: "" }]); assert.deepEqual([v.model[0].co, v.model[1].co, v.model.at(-1).co], [true, false, null]); assert.equal(v.dongBo.web.du.so, 34);
});
test("Dịp lệch ngày thì báo, không tự đổi lịch", async () => {
  m.tt.nguon.dip = ics([[cong(dip("midautumn"), 1), "Tết Trung Thu"], [dip("tet"), "Tết Nguyên Đán"], [dip("national"), "Quốc khánh"], [dip("women2010"), "Ngày Phụ nữ Việt Nam"], [dip("christmas"), "Lễ Giáng Sinh"]]);
  const [, k] = await kiem({ nguon: "dip" }); assert.deepEqual(k.cai.dongBo.dip.du.lech.map(x => [x.app, x.google]), [[dip("midautumn"), cong(dip("midautumn"), 1)]]);
});
test("Đúng cách Google đang ghi (đọc 23/12/2026): nhận ra từng dịp, tên ngày lễ khác đọc được", () => {
  const tt = { caiDat: [], nguon: { dip: ics([["20261224", "Đêm Giáng sinh"], ["20261225", "Giáng sinh/Nôen"], ["20261231", "Đêm giao thừa"], ["20270101", "Tết dương lịch"], ["20270204", "Tết"], ["20270205", "Tết đêm giao thừa"], ["20270206", "Tết Nguyên Đán"], ["20270207", "Tết Nguyên Đán"], ["20270328", "chủa nhật phục sinh"], ["20270416", "Giỗ tổ Hùng Vương"], ["20270430", "Ngày giải phóng"], ["20270501", "Ngày Quốc tế Lao động"], ["20270503", "ngày nghỉ Ngày Quốc tế Lao động"], ["20270727", "War Invalids and Martyrs’ Day"], ["20270902", "Quốc khánh"], ["20270903", "Quốc khánh (ngày lễ bổ sung)"], ["20271124", "Ngày Văn hoá Việt Nam"]]) } };
  const that = Date.now; Date.now = () => Date.UTC(2026, 11, 23, 15); try { chayDongBo({ viec: "nguon", nguon: "dip" }, tt); } finally { Date.now = that; }
  const d = JSON.parse(tt.caiDat[0].gia_tri).du; assert.deepEqual(d.lech, []); assert.deepEqual(d.khop.map(k => k.split("-")[0]).sort(), ["christmas", "culture", "national", "newyear", "reunify", "tet"]);
  assert.deepEqual(d.them.map(x => x.ten), ["Chủ nhật phục sinh", "Giỗ tổ Hùng Vương", "Ngày Quốc tế Lao động", "Nghỉ bù Ngày Quốc tế Lao động", "Ngày Thương binh Liệt sĩ"]);
});
test("Nguồn lỗi: giữ kết quả tốt gần nhất, nói rõ lý do", async () => {
  for (const [tl, re] of [[{ error: { message: "connect ECONNREFUSED" } }, /Không kết nối/], [{ error: { message: "timeout of 30000ms exceeded" } }, /Không trả lời kịp/], [{ statusCode: 401, data: "{}" }, /Từ chối khóa/], [{ statusCode: 502, data: "x" }, /Báo lỗi 502$/], [{ statusCode: 503, data: '{"error":{"message":"[cx] hết lượt\\n của a@b.vn, khóa sk-abc123"}}' }, /^Báo lỗi 503: \[cx\] hết lượt của \(email\) khóa \*\*\*$/], [{ statusCode: 200, data: "<html>" }, /không đọc được/], [{ statusCode: 200, data: '{"data":[]}' }, /không đọc được/], [{}, /không đọc được/]]) {
    m.tt.nguon.model = tl; const [s, k] = await kiem({ nguon: "model" }); assert.equal(s, 200); assert.match(k.loiNguon, re); assert.equal(k.cai.dongBo.model.du.ds.length, 2); assert.ok(k.cai.dongBo.model.luc < k.cai.dongBo.model.thuLuc || k.cai.dongBo.model.luc > 0);
  }
  m.tt.nguon.model = tot().model; await kiem({ nguon: "model" }); assert.equal(gia("sync.model").loi, "");
});
test("Model mới: phải thử đạt mới lưu được, bot dùng đúng model đó; lần thử sau lỗi không gỡ model đang dùng", async () => {
  const luu = async (rev, v) => { const r = await gui("/api/cai-dat", { rev, doi: { modelViet: v } }); return [r.status, await r.json()]; };
  assert.equal((await luu(0, "cx/gpt-7-moi"))[0], 422); m.tt.nguon.thu = { statusCode: 200, data: '{"choices":[{"finish_reason":"length","message":{"content":"{\\"caption"}}]}' };
  let [, k] = await kiem({ model: "cx/gpt-7-moi" }); assert.match(k.loiNguon, /không đúng dạng/); assert.match(k.cai.moi[0].loi, /không đúng dạng/); assert.equal((await luu(0, "cx/gpt-7-moi"))[0], 422);
  m.tt.nguon.thu = tot().thu; [, k] = await kiem({ model: "cx/gpt-7-moi" }); assert.equal(k.loiNguon, ""); assert.deepEqual(k.cai.moi, []); assert.ok(k.cai.model.some(x => x.ma === "cx/gpt-7-moi" && x.co === true));
  const [s, v] = await luu(k.cai.rev, "cx/gpt-7-moi"); assert.equal(s, 200); assert.equal(v.cai.modelViet.v, "cx/gpt-7-moi"); assert.equal(gopCfg(m.tt.caiDat).modelViet, "cx/gpt-7-moi");
  const w = await gui("/api/cai-dat", { rev: v.rev, doi: { modelWeb: "cx/gpt-7-moi" } }), vw = await w.json(); assert.equal(w.status, 200); assert.deepEqual([vw.cai.modelWeb.v, vw.cai.modelWeb.goc, vw.cai.modelWeb.web, vw.cai.modelViet.v], ["cx/gpt-7-moi", "", true, "cx/gpt-7-moi"]); assert.equal(gopCfg(m.tt.caiDat).modelWeb, "cx/gpt-7-moi");
  const la = await gui("/api/cai-dat", { rev: vw.rev, doi: { modelWeb: "cx/chua-thu" } }); assert.equal(la.status, 422); assert.equal((await la.json()).khoa, "modelWeb"); const ve = await gui("/api/cai-dat", { rev: vw.rev, doi: { modelWeb: null } }); assert.deepEqual((({ v, web }) => [v, web])((await ve.json()).cai.modelWeb), ["", false], "về mặc định là Hermes");
  m.tt.nguon.thu = { statusCode: 422, data: '{"error":{"message":"projectId"}}' }; await kiem({ model: "cx/gpt-7-moi" }); assert.equal(gopCfg(m.tt.caiDat).modelViet, "cx/gpt-7-moi"); assert.equal((await doc()).cai.modelViet.hong, false);
  assert.equal(gopCfg(m.tt.caiDat.filter(r => !/^thu:/.test(r.khoa))).modelViet, undefined, "không có dấu thử đạt thì về model mặc định của bot");
});
test("Lịch mỗi giờ: chỉ nguồn tới hạn, nguồn tắt thì thôi, nguồn lỗi thử lại sau một giờ", () => {
  const luc = Date.now(), dong = (k, o) => ({ khoa: "sync." + k, gia_tri: JSON.stringify({ luc: 1, thuLuc: luc, loi: "", du: null, ...o }), updated_ms: 1 }), chay = caiDat => chayDongBo(null, { caiDat, nguon: tot() });
  assert.deepEqual(chay([]), ["dip", "model", "hermes", "web"]); const vua = ["dip", "model", "hermes", "web"].map(k => dong(k)); assert.deepEqual(chay(vua), []);
  assert.deepEqual(chay([dong("dip", { thuLuc: luc - 25 * GIO }), dong("model", { thuLuc: luc - 25 * GIO }), dong("hermes", { thuLuc: luc - GIO, loi: "x" }), dong("web", { thuLuc: luc - 0.5 * GIO, loi: "x" })]), ["model", "hermes"]);
  assert.deepEqual(chay([{ khoa: "dongBo", gia_tri: '{"dip":0,"model":6,"hermes":0,"web":0}', updated_ms: 5 }]), ["model"]); assert.deepEqual(chay([{ khoa: "dongBo", gia_tri: '{"dip":0}', updated_ms: 5 }]).length, 4, "dòng hỏng thì theo chu kỳ mặc định");
});
test("Số cột và chu kỳ sai bị từ chối; lệnh lạ, người lạ không chạy được; cổng tắt thì nói rõ", async () => {
  let v = await doc(); for (const [k, x] of [["cotLuoi", { mo: 4, dong: 6 }], ["cotLuoi", { mo: 5, dong: 8 }], ["cotLuoi", { mo: 5 }], ["cotLuoi", 6], ["cotLuoi", { mo: 5, dong: 6, la: 1 }], ["dongBo", { dip: 1, model: 24, hermes: 24, web: 24 }], ["dongBo", null + ""]]) { const r = await gui("/api/cai-dat", { rev: v.rev, doi: { [k]: x } }); assert.equal(r.status, 422, JSON.stringify(x)); }
  await (await m.mf.getD1Database("DB")).prepare("DELETE FROM lenh").run();
  const r = await gui("/api/cai-dat", { rev: v.rev, doi: { cotLuoi: { mo: 7, dong: 7 } } }); assert.equal(r.status, 200); assert.deepEqual((await r.json()).cai.cotLuoi.v, { mo: 7, dong: 7 });
  for (const b of [{}, { nguon: "la" }, { model: "a b" }, { nguon: "dip", model: "cx/a" }, { model: "cx/khong-co-trong-danh-sach" }]) assert.equal((await kiem(b))[0], 400, JSON.stringify(b));
  assert.equal((await gui("/api/dong-bo", { nguon: "dip" }, { cookie: undefined })).status, 401); assert.equal((await gui("/api/dong-bo", { nguon: "dip" }, { headers: { "sec-fetch-site": "cross-site" } })).status, 403); assert.equal((await m.goi("/api/dong-bo", { cookie })).status, 404);
  m.tt.congDB = 404; assert.deepEqual((await kiem({ nguon: "dip" }))[1], { loi: "dong_bo_tat" }); m.tt.congDB = "chay";
});
test("Workflow đồng bộ chỉ ghi content_config, khóa 9router nằm trong credential và không đi tới nguồn khác", () => {
  const wf = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-dong-bo.json", import.meta.url)));
  assert.deepEqual(wf.nodes.filter(n => /dataTable/.test(n.type)).map(n => n.parameters.operation + ":" + n.parameters.dataTableId.cachedResultName).sort(), ["get:content_config", "upsert:content_config"]);
  for (const n of wf.nodes.filter(n => /httpRequest/.test(n.type))) { assert.equal(n.parameters.headerParameters, undefined, n.name + ": khóa không được ghi trong node"); assert.equal(n.parameters.nodeCredentialType === "openAiApi", n.parameters.url.startsWith("http://192.168.1.201:20128/"), n.name); assert.equal(!!n.credentials?.openAiApi, n.parameters.nodeCredentialType === "openAiApi", n.name); }
  assert.equal(wf.settings.saveDataSuccessExecution, "none");
});
test("Dữ liệu thật: Google ghi dấu tách rời, 9router có vài trăm model lẫn model ảnh, nhạc", async () => {
  m.tt.nguon.dip = ics([[dip("tet"), "Tết Nguyên Đán"], [dip("national"), "Quốc khánh"], [dip("midautumn"), "Tết Trung Thu"], [cong(dip("women83"), 45), "Giỗ Tổ Hùng Vương"], [cong(dip("women83"), 56), "Ngày nghỉ Ngày Quốc tế Lao động"]].map(([d, t]) => [d, t.normalize("NFD")]));
  let [s, k] = await kiem({ nguon: "dip" }); assert.deepEqual([s, k.loiNguon], [200, ""]); const du = k.cai.dongBo.dip.du; assert.deepEqual(du.lech, []); assert.equal(du.khop.length, 3);
  assert.deepEqual(du.them.map(x => x.ten), ["Giỗ Tổ Hùng Vương", "Nghỉ bù Ngày Quốc tế Lao động"]);
  const chu = Array.from({ length: 450 }, (_, i) => "nous/hang/model-" + i); m.tt.nguon.model = { statusCode: 200, data: JSON.stringify({ data: [...chu, "zz/cuoi", "gemini/lyria-4", "gemini/nano-banana-pro", "nous/a/b:batch", "gemini/genie-4"].map(id => ({ id })) }) };
  [s, k] = await kiem({ nguon: "model" }); assert.deepEqual([s, k.loiNguon], [200, ""]); assert.equal(k.cai.dongBo.model.du.ds.length, 451); assert.ok(k.cai.moi.some(x => x.ma === "zz/cuoi")); m.tt.nguon.model = tot().model; await kiem({ nguon: "model" });
});
