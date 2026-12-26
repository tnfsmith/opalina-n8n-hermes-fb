// Lịch đăng lại: ai được lưu, bấm hai lần, hai người cùng sửa, cổng tắt hoặc bản cổng cũ.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { mo, the } from "./may.js";
import { bai } from "./mau.js";
const N = 86400e3, dang = (id, o = {}) => bai(id, "posted", { theme: "", caption: "Bài " + id, updated_ms: Date.now() - 2 * N, ...o });
let m, cookie; before(async () => { m = await mo(); cookie = await m.vao(); }); after(() => m.mf.dispose());
beforeEach(async () => { m.tt.rows = [dang("D11"), dang("D12"), dang("D13", { meta: { an: true } }), dang("D21", { chat_id: "222" })]; m.tt.lich = []; m.tt.congQL = "chay"; await (await m.mf.getD1Database("DB")).prepare("DELETE FROM lenh").run().catch(() => {}); });
const doc = async () => (await m.goi("/api/xoay", { cookie })).json(), lich = (o = {}) => ({ gio: ["08:00", "18:00"], keo: "n:5", bai: ["D11", "D12"], theme: "", ten: "", chat: "111", ...o });
const luu = (body, o = {}) => m.goi("/api/xoay", { method: "POST", cookie, body, ...o, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...o.headers } }), ma = async r => [r.status, (await r.json()).loi], bat = { lam: "bat", ma: "Xabc123de", rev: 0, lich: lich() };

test("Người lạ, trang khác không đọc và không lưu được; mỗi tài khoản chỉ thấy bài đã đăng còn trong kho", async () => {
  assert.equal((await luu(bat, { jwt: null })).status, 403); assert.equal((await luu(bat, { cookie: undefined })).status, 401); assert.equal((await luu(bat, { jwt: the({ email: "khac@example.com" }) })).status, 401); assert.equal((await m.goi("/api/xoay", {})).status, 401);
  for (const s of ["cross-site", "same-site", "none"]) assert.equal((await luu(bat, { headers: { "sec-fetch-site": s } })).status, 403); assert.equal((await luu(bat, { headers: { "content-type": "text/plain" } })).status, 415); assert.equal(m.tt.lich.length, 0);
  for (const method of ["PUT", "DELETE"]) assert.equal((await m.goi("/api/xoay", { cookie, method, headers: { "sec-fetch-site": "same-origin" } })).status, 405);
  const v = await doc(); assert.equal(v.mo, true); assert.deepEqual(v.nguon.map(n => [n.chat, n.bai.map(b => b.id).sort()]), [["111", ["D11", "D12"]], ["222", ["D21"]]]);
});
test("Tính thử không ghi gì; bật rồi bấm lại vẫn một lịch; dừng, chạy tiếp, sửa, dừng hẳn", async () => {
  let r = await luu({ lam: "thu", ma: "", lich: lich() }), v = await r.json(); assert.equal(r.status, 200); assert.equal(v.tongLuot, 10); assert.equal(v.sap[0].id, "D11"); assert.equal(m.tt.lich.length, 0);
  const hai = await Promise.all([luu(bat), luu(bat)]); assert.deepEqual(hai.map(x => x.status).sort(), [200, 409]); assert.equal(m.tt.lich.length, 1); assert.equal(m.tt.lich[0].nguoi, "thai"); assert.ok(!JSON.stringify(m.tt.lich).includes("@"));
  v = await doc(); assert.equal(v.lich[0].tt, "chay"); assert.equal(v.lich[0].ten, "Đăng lại bài cũ"); const lam = async (l, o = {}) => { const x = await luu({ lam: l, ma: "Xabc123de", rev: m.tt.lich[0].updated_ms, ...o }); return [x.status, (await x.json()).lich?.[0].tt]; };
  assert.deepEqual(await lam("dung"), [200, "dung"]); assert.deepEqual(await lam("chay"), [200, "chay"]); assert.deepEqual(await lam("doi", { lich: lich({ gio: ["20:30"], bai: ["D12"] }) }), [200, "chay"]); assert.equal(m.tt.lich[0].gio, '["20:30"]');
  assert.deepEqual(await ma(await luu({ lam: "dung", ma: "Xabc123de", rev: 5 })), [409, "lich_moi"]); assert.deepEqual(await lam("huy"), [200, "huy"]); assert.equal(m.tt.lich.length, 1, "không xóa dòng");
});
test("Tạm dừng thì gỡ luôn bài đã hẹn cho lượt sắp tới; bài anh tự hẹn không bị đụng", async () => {
  await luu(bat); m.tt.rows.push(bai("D2612240800xc123de0", "scheduled", { meta: { tu: "D11", xoay: { ma: "Xabc123de" } } }), bai("D30", "scheduled"));
  assert.equal((await luu({ lam: "dung", ma: "Xabc123de", rev: m.tt.lich[0].updated_ms })).status, 200); assert.deepEqual(m.tt.rows.slice(-2).map(r => r.status), ["cancelled", "scheduled"]);
});
test("Lịch sai có lý do; lệnh lạ bị chặn trước khi tới n8n; lưu hỏng thì nhả chỗ để bấm lại", async () => {
  for (const o of [{ gio: [] }, { gio: ["08:00", "08:10"] }, { gio: ["25:00"] }, { bai: [] }, { bai: ["D13x"] }, { bai: ["D21"] }, { keo: "n:0" }, { keo: "dip" }]) { const r = await luu({ ...bat, lich: lich(o) }), j = await r.json(); assert.deepEqual([r.status, j.loi], [422, "lich_sai"], JSON.stringify(o)); assert.ok(j.chu.length > 10); }
  const n = m.tt.goiN8n.length; for (const b of [{ ...bat, lam: "xoa" }, { ...bat, ma: "x" }, { ...bat, rev: "0" }, { ...bat, lich: [] }, { ...bat, lich: undefined }, { lam: "dung", ma: "Xabc123de", rev: 1, lich: lich() }]) assert.deepEqual(await ma(await luu(b)), [400, "lenh_la"]); assert.equal(m.tt.goiN8n.length, n);
  m.tt.congQL = 500; assert.deepEqual(await ma(await luu(bat)), [502, "n8n_down"]); m.tt.congQL = "chay"; assert.equal((await luu(bat)).status, 200);
});
test("Cổng tắt hoặc bản cổng cũ chưa biết lịch đăng lại: ẩn màn, không báo lỗi", async () => { m.tt.congQL = 404; assert.deepEqual(await doc(), { mo: false }); });
test("Bot vừa nhận một lượt đúng lúc bấm lưu: không ghi đè, báo mở bản mới, bấm lại được", async () => {
  await luu(bat); const rev = m.tt.lich[0].updated_ms, b = { lam: "dung", ma: "Xabc123de", rev }; m.tt.chenXoay = true; assert.deepEqual(await ma(await luu(b)), [409, "lich_moi"]); assert.equal(m.tt.lich[0].trang_thai, "chay"); assert.equal((await luu(b)).status, 200); assert.equal(m.tt.lich[0].trang_thai, "dung");
});
test("Bài của dịp chưa có lịch thì trang gợi ý; nháp bot gom sẵn bật, lưu, bỏ được; bài mới chỉ thêm khi bấm", async () => {
  const theo = (id, o = {}) => dang(id, { chat_id: "111", media_json: JSON.stringify([{ key: "inbox/" + id + ".jpg", kind: "photo" }]), meta: { nhan: DIP.the }, ...o }), DIP = { the: "" };
  m.tt.rows = [dang("D11"), dang("D12")]; const co = (await doc()).nguon[0].dip[0]; if (!co) return; // ngoài mọi dịp thì không có gì để gợi ý
  DIP.the = co.the; m.tt.rows = [theo("D11"), theo("D12")]; let v = await doc(); assert.equal(v.nguon[0].dip[0].co, false); assert.deepEqual(v.nguon[0].dip[0].bai.sort(), ["D11", "D12"]);
  const l = lich({ keo: "n:5", theme: co.theme, bai: ["D11"], bo: ["D12"] }), g = async (lam, o = {}) => { const r = await luu({ lam, ma: "Xnhap1234", rev: m.tt.lich[0]?.updated_ms || 0, ...o }); return [r.status, await r.json()]; };
  let [s, j] = await g("nhap", { lich: l }); assert.equal(s, 200); assert.deepEqual([j.lich[0].tt, j.lich[0].bai, j.lich[0].the, j.nguon[0].dip.find(d => d.the === co.the).co], ["nhap", ["D11"], co.the, true]);
  m.tt.rows.push(theo("D14")); assert.deepEqual((await doc()).lich[0].bai, ["D11", "D14"], "bài mới tự vào nháp, bài đã bỏ thì không");
  [s, j] = await g("bat", { lich: { ...l, bai: ["D11", "D14"], bo: [] } }); assert.equal(s, 200); assert.equal(m.tt.lich.length, 1); assert.equal(j.lich[0].tt, "chay");
  m.tt.rows.push(theo("D15")); assert.deepEqual((await doc()).lich[0].cho, ["D15"]); assert.equal(JSON.parse(m.tt.lich[0].bai).length, 2);
  for (const bai of [[], ["x"], "D15", undefined, Array(41).fill("D15")]) assert.equal((await g("them", { bai }))[0], 400); assert.equal((await g("dung", { bai: ["D15"] }))[0], 400);
  [s, j] = await g("them", { bai: ["D15"] }); assert.equal(s, 200); assert.deepEqual(j.lich[0].bai, ["D11", "D14", "D15"]); assert.deepEqual(j.lich[0].cho, []);
});
test("Đổi thẻ sự kiện: chỉ đổi thẻ, giữ nguyên giờ đăng và lời bài; bản cũ, thẻ lạ, trang khác bị từ chối", async () => {
  const r = m.tt.rows[0], truoc = structuredClone(r), gui = (o, x) => luu({ lam: "the", id: "D11", rev: r.updated_ms, the: "Tet2027", ...o }, x), xem = async () => (await (await m.goi("/api/bai/D11?moi=1", { cookie })).json()).bai;
  const v = await gui({}); assert.equal(v.status, 200); assert.deepEqual(await v.json(), { ok: true, the: "Tet2027" }); let b = await xem(); assert.deepEqual([b.the, b.theTay], ["Tet2027", "Tet2027"]); assert.ok(b.theChon.some(t => t.ma === "Tet2027")); assert.deepEqual({ ...r, meta_json: "" }, { ...truoc, meta_json: "" });
  assert.equal((await gui({ the: "khong" })).status, 200); assert.equal((await xem()).the, ""); assert.equal((await gui({ the: "" })).status, 200); assert.equal(r.meta_json, truoc.meta_json);
  assert.deepEqual(await ma(await gui({ rev: 5 })), [409, "ban_moi"]); assert.deepEqual(await ma(await gui({ id: "D99" })), [404, "khong_thay"]); for (const o of [{ the: "<img>" }, { the: 5 }, { id: "../x" }, { the: "A".repeat(30) }]) assert.deepEqual(await ma(await gui(o)), [400, "lenh_la"]); assert.equal((await gui({}, { headers: { "sec-fetch-site": "cross-site" } })).status, 403);
});
test("Cách xoay: lưu, tính thử và mở lại đều giữ; thứ tự do bot xếp; cách lạ bị từ chối; trang bản cũ vẫn dùng được", async () => {
  const clip = (id, n) => dang(id, { updated_ms: Date.now() - n * N, media_json: JSON.stringify([{ key: "inbox/" + id + ".mp4", kind: "video" }]) }), anh = (id, n) => dang(id, { updated_ms: Date.now() - n * N, media_json: JSON.stringify([{ key: "inbox/" + id + ".jpg", kind: "photo" }]) });
  m.tt.rows = [anh("D11", 9), anh("D12", 8), clip("D13", 7), clip("D14", 6)]; const l = lich({ bai: ["D14", "D13", "D12", "D11"], xep: "ac" }), thu = async o => (await luu({ lam: "thu", ma: "", lich: { ...l, ...o } })).json();
  let v = await thu({}); assert.deepEqual(v.bai, ["D11", "D13", "D12", "D14"]); assert.deepEqual(v.sap.slice(0, 5).map(s => s.id), ["D11", "D13", "D12", "D14", "D11"]); assert.deepEqual((await thu({ xep: "aacc" })).bai, ["D11", "D12", "D13", "D14"]); assert.deepEqual((await thu({ xep: "tay" })).bai, l.bai); assert.deepEqual((await thu({ xep: undefined })).bai, l.bai);
  assert.deepEqual((await thu({ xep: "ngau:7" })).sap, (await thu({ xep: "ngau:7" })).sap); for (const xep of ["la", "ngau:x", 5, null]) assert.deepEqual(await ma(await luu({ lam: "thu", ma: "", lich: { ...l, xep } })), [400, "lenh_la"]);
  assert.equal((await luu({ ...bat, lich: l })).status, 200); v = await doc(); assert.deepEqual([v.lich[0].xep, v.lich[0].bai], ["ac", ["D11", "D13", "D12", "D14"]]); assert.deepEqual(v.nguon[0].bai.map(b => b.loai), ["clip", "clip", "ảnh", "ảnh"]);
});

// ===== Chuyển chiến dịch cũ sang dịp mới: giờ của cổng đặt cố định, ngay sau khi Giáng sinh 2026 kết thúc =====
const GIO = s => Date.parse(s + "+07:00"), noel = (id, ngay, o = {}) => dang(id, { theme: "christmas", created_ms: GIO(ngay + "T09:00"), updated_ms: GIO(ngay + "T09:00"), media_json: JSON.stringify([{ key: "inbox/" + id + ".jpg", kind: "photo" }]), ...o });
const caiNoel = () => { m.tt.nay = GIO("2026-12-26T09:00"); m.tt.botNhan = []; m.tt.rows = [noel("D31", "2026-12-20"), noel("D32", "2026-12-21"), noel("D33", "2026-12-22"), noel("D34", "2026-12-23", { meta: { an: true } })]; m.tt.lich = []; };
const doiSang = (o = {}, x = {}) => luu({ lam: "chuyen", ma: "Xchuyen12", rev: 0, chat: "111", tu: "Christmas2026", theme: "newyear", bai: ["D31", "D33"], che: "nhap", ...o }, x);
test("Chuyển chiến dịch: trang thấy nguồn và dịp đích, bấm là ghi lịch nháp và gọi bot đúng một lần", async () => {
  try {
    caiNoel(); let v = await doc(); const d = v.nguon[0].chuyen; assert.deepEqual(d.map(x => x.the).slice(0, 1), ["NewYear2027"]); assert.equal(d[0].dang, true); assert.deepEqual(v.nguon[0].goiY, { tu: "Christmas2026", theme: "newyear" }); assert.deepEqual(d[0].nguon, [{ the: "Christmas2026", ten: d[0].nguon[0].ten, da: true, bai: ["D31", "D32", "D33"] }]);
    let r = await doiSang(); assert.equal(r.status, 200); v = await r.json(); assert.equal(m.tt.lich.length, 1); const x = v.lich[0];
    assert.deepEqual([x.ma, x.tt, x.the, x.chuyen.tu, x.chuyen.tong, x.chuyen.so, x.chuyen.dangViet, x.chuyen.chay], ["Xchuyen12", "nhap", "NewYear2027", "Christmas2026", 2, 0, true, false]);
    assert.deepEqual(m.tt.botNhan.map(b => [b.act, b.id, b.chat]), [["chuyen", "Xchuyen12", "111"]]); assert.ok(!JSON.stringify([m.tt.lich, m.tt.botNhan]).includes("@")); assert.equal(JSON.parse(m.tt.lich[0].de_xuat).chuyen.web, true, "mở từ web thì bot không nhắn Telegram"); assert.ok(m.tt.rows.every(b => b.status === "posted"), "bài cũ không đổi");
    r = await doiSang({ ma: "Xchuyen34" }); assert.equal(r.status, 200); assert.equal(m.tt.botNhan.length, 1, "bấm lại sau khi rớt mạng không viết thêm lần nữa"); assert.equal(m.tt.lich.length, 1);
    for (const t of ["2026-12-26T10:00", "2026-12-28T09:00", "2027-01-05T09:00"]) { m.tt.nay = GIO(t); v = await doc(); assert.equal(v.nguon[0].goiY, null, "đã sang Năm mới thì không mời sang Tết hay siêu sale nữa: " + t); assert.ok(v.nguon[0].chuyen.length, "vẫn chọn tay được"); } m.tt.nay = GIO("2026-12-26T09:00");
    r = await luu({ lam: "thoi", ma: "Xchuyen12", rev: m.tt.lich[0].updated_ms }); v = await r.json(); assert.equal(r.status, 200); assert.equal(v.lich.find(l => l.ma === "Xchuyen12")?.chuyen?.dangViet ?? false, false);
  } finally { delete m.tt.nay; }
});
test("Chuyển chiến dịch: thân yêu cầu sai, trang khác, dịp chưa tới hoặc không còn bài đều bị từ chối, không ghi gì", async () => {
  try {
    caiNoel(); for (const o of [{ che: "" }, { che: "dang" }, { chat: 111 }, { chat: undefined }, { tu: "<img>" }, { theme: "../x" }, { bai: [] }, { bai: ["x"] }, { rev: 5 }, { ma: "x" }, { lich: lich() }]) assert.deepEqual(await ma(await doiSang(o)), [400, "lenh_la"], JSON.stringify(o));
    assert.deepEqual(await ma(await luu({ lam: "dung", ma: "Xchuyen12", rev: 1, chat: "111" })), [400, "lenh_la"]); assert.equal((await doiSang({}, { headers: { "sec-fetch-site": "cross-site" } })).status, 403);
    for (const o of [{ theme: "christmas" }, { bai: ["D34"] }, { tu: "Tet2027" }]) { const r = await doiSang(o), j = await r.json(); assert.deepEqual([r.status, j.loi], [422, "lich_sai"], JSON.stringify(o)); assert.ok(j.chu.length > 10); }
    assert.equal(m.tt.lich.length, 0); assert.equal(m.tt.botNhan.length, 0);
  } finally { delete m.tt.nay; }
});
test("Lịch đã xong: nói vì sao chưa chạy lại được, chỉ sang dịp mới, và sửa được rồi chạy lại như trên bot", async () => {
  try {
    caiNoel(); m.tt.nay = GIO("2026-12-25T10:00"); const l = lich({ keo: "dip", theme: "christmas", bai: ["D31", "D32"], gio: ["18:00"] }); assert.equal((await luu({ ...bat, lich: l })).status, 200);
    m.tt.lich[0].trang_thai = "xong"; m.tt.nay = GIO("2026-12-26T09:00"); let x = (await doc()).lich[0]; assert.equal(x.tt, "xong"); assert.ok(x.loi.length > 10); assert.equal(x.sang.the, "NewYear2027");
    let r = await luu({ lam: "chay", ma: x.ma, rev: x.rev }); assert.deepEqual(await ma(r), [422, "lich_sai"]);
    r = await luu({ lam: "doi", ma: x.ma, rev: x.rev, lich: { ...l, keo: "n:3", theme: "" } }); assert.equal(r.status, 200); x = (await r.json()).lich[0]; assert.deepEqual([x.tt, x.keo], ["xong", "n:3"]); assert.match(x.loi, /hết dịp Giáng sinh/, "bài trang trí Giáng sinh thì đổi giờ cũng không đăng lại được");
    m.tt.rows.push(dang("D11"), dang("D12")); r = await luu({ lam: "doi", ma: x.ma, rev: x.rev, lich: { ...l, keo: "n:3", theme: "", bai: ["D11", "D12"] } }); assert.equal(r.status, 200); x = (await r.json()).lich[0]; assert.deepEqual([x.tt, x.loi], ["xong", ""]);
    r = await luu({ lam: "chay", ma: x.ma, rev: x.rev }); assert.equal(r.status, 200); assert.equal((await r.json()).lich[0].tt, "chay");
  } finally { delete m.tt.nay; }
});
