// npm test: dựng Worker rồi chạy thật trong workerd. Không gọi ra Internet.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { AUD, DOI, EMAIL, KHOA, cap, mo, the } from "./may.js";
let m; before(async () => { m = await mo(); }); after(() => m.mf.dispose());
const loi = async r => (await r.json()).loi;

test("Không có chữ ký Access hợp lệ thì không đường nào mở, kể cả tệp giao diện", async () => {
  const t = Math.floor(Date.now() / 1000), khac = cap();
  const sai = { "không có": null, "rác": "a.b.c", "khóa khác": the({}, { khoa: khac.privateKey }), "kid lạ": the({}, { kid: "k9" }), "ứng dụng khác": the({ aud: ["c".repeat(64)] }), "đội khác": the({ iss: "https://ke-xau.cloudflareaccess.com" }), "hết hạn": the({ exp: t - 120 }), "chưa tới hạn": the({ nbf: t + 600 }), "không hạn": the({ exp: undefined }), "service token": the({ email: undefined }), "alg none": the({}, { alg: "none" }), "alg HS256": the({}, { alg: "HS256" }) };
  for (const [ten, jwt] of Object.entries(sai)) for (const d of ["/", "/app.js", "/style.css", "/api/phien", "/api/ds", "/api/anh/inbox/a.jpg"]) assert.equal((await m.goi(d, { jwt })).status, 403, ten + " " + d);
  const s = the(), [a, , c] = s.split("."), gia = Buffer.from(JSON.stringify({ iss: DOI, aud: [AUD], email: "khac@example.com", exp: t + 600 })).toString("base64url");
  assert.equal((await m.goi("/", { jwt: `${a}.${gia}.${c}` })).status, 403, "sửa nội dung");
  assert.equal((await m.goi("/")).status, 200);
});
test("Thiếu cấu hình Access thì đóng cửa", async () => {
  for (const b of [{ ACCESS_AUD: "" }, { ACCESS_TEAM_DOMAIN: "" }, { ACCESS_TEAM_DOMAIN: "https://ke-xau.example.com" }]) { const x = await mo({ bindings: b }); try { assert.equal((await x.goi("/")).status, 503); assert.equal((await x.goi("/api/ds")).status, 503); } finally { await x.mf.dispose(); } }
});
test("Khóa Access lạ không làm Worker tải lại danh sách khóa liên tục", async () => {
  const truoc = m.tt.certs; for (let i = 0; i < 5; i++) await m.goi("/", { jwt: the({}, { kid: "la" + i }) });
  assert.ok(m.tt.certs - truoc <= 1);
});
test("Qua Google rồi vẫn cần tên và mật khẩu", async () => {
  for (const d of ["/api/ds", "/api/dip", "/api/bai/D1", "/api/bai/D1/web", "/api/anh/inbox/2026/12/7-10.jpg"]) assert.equal((await m.goi(d, { headers: { "sec-fetch-site": "same-origin" } })).status, 401, d);
  const p = await m.goi("/api/phien"); assert.equal(p.status, 401); assert.deepEqual(await p.json(), { loi: "unauthorized", email: EMAIL, chuaCo: true });
  assert.equal(await loi(await m.goi("/api/tao", { method: "POST", body: { khoa: "sai".repeat(14), ten: "thai", matKhau: "mat-khau-du-dai" } })), "invalid_key");
  assert.equal(await loi(await m.goi("/api/tao", { method: "POST", body: { khoa: KHOA, ten: "thai", matKhau: "ngan" } })), "weak_password");
  const r = await m.goi("/api/tao", { method: "POST", body: { khoa: KHOA, ten: "Thai", matKhau: "mat-khau-du-dai" } }), c = r.headers.get("set-cookie");
  assert.equal(r.status, 200); for (const x of ["__Host-opalina_content=", "Secure", "HttpOnly", "SameSite=Strict", "Path=/"]) assert.ok(c.includes(x), x);
  const d = await m.goi("/api/dang-nhap", { method: "POST", body: { ten: "thai", matKhau: "mat-khau-du-dai" } }), cookie = m.ck(d);
  assert.equal((await m.goi("/api/ds", { cookie })).status, 200);
  assert.equal((await m.goi("/api/ds", { cookie, dau: false })).status, 401, "thiếu header riêng của trang");
  assert.equal((await m.goi("/api/ds", { cookie, jwt: the({ email: "khac@example.com" }) })).status, 401, "phiên của email Google khác");
  await m.goi("/api/thoat", { method: "POST", cookie }); assert.equal((await m.goi("/api/ds", { cookie })).status, 401, "đã đăng xuất");
});
test("Dò mật khẩu bị khóa tạm; đổi mật khẩu đá các máy khác", async () => {
  const x = await mo(); try {
    const a = await x.vao(), b = x.ck(await x.goi("/api/dang-nhap", { method: "POST", body: { ten: "thai", matKhau: "mat-khau-du-dai" } }));
    assert.equal((await x.goi("/api/mat-khau", { method: "PUT", cookie: a, body: { cu: "sai-mat-khau", moi: "mat-khau-moi-1" } })).status, 403);
    assert.equal((await x.goi("/api/mat-khau", { method: "PUT", cookie: a, body: { cu: "mat-khau-du-dai", moi: "mat-khau-moi-1" } })).status, 200);
    assert.equal((await x.goi("/api/ds", { cookie: a })).status, 200); assert.equal((await x.goi("/api/ds", { cookie: b })).status, 401);
    const thu = mk => x.goi("/api/dang-nhap", { method: "POST", body: { ten: "thai", matKhau: mk } });
    for (let i = 0; i < 4; i++) assert.equal((await thu("sai-" + i)).status, 401);
    assert.equal((await thu("mat-khau-moi-1")).status, 429);
  } finally { await x.mf.dispose(); }
});
test("Chỉ xem: không phương thức ghi nào chạm tới dữ liệu", async () => {
  const cookie = await m.vao(), n = m.tt.goiN8n.length, r2 = m.tt.goiR2.length;
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) for (const d of ["/api/ds", "/api/bai/D1", "/api/anh/inbox/2026/12/7-10.jpg", "/"]) assert.ok([401, 405].includes((await m.goi(d, { cookie, method, body: {} })).status), method + d);
  assert.equal(m.tt.goiN8n.length, n); assert.equal(m.tt.goiR2.length, r2);
  assert.ok(m.tt.goiN8n.every(b => ["ds", "bai"].includes(b.viec)));
});
test("Ảnh: chỉ trong inbox/ và edited/, ký yêu cầu, không tệp nào thành trang web", async () => {
  const cookie = await m.vao(), o = { cookie, dau: false, headers: { "sec-fetch-site": "same-origin" } };
  const r = await m.goi("/api/anh/edited/2026/12/D1-v3_pair.maidao_tet.jpg", o); assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "image/jpeg"); assert.match(r.headers.get("cache-control"), /private/);
  const g = m.tt.goiR2.at(-1); assert.equal(g.path, "/opalina-media/edited/2026/12/D1-v3_pair.maidao_tet.jpg"); assert.match(g.auth, /^AWS4-HMAC-SHA256 .*\/auto\/s3\/aws4_request/);
  const v = await m.goi("/api/anh/inbox/2026/12/7-10.mp4", { ...o, headers: { ...o.headers, range: "bytes=0-1" } }); assert.equal(v.status, 206); assert.equal(m.tt.goiR2.at(-1).range, "bytes=0-1");
  const n = m.tt.goiR2.length; for (const k of ["secret/a.jpg", "inbox/../x.jpg", "inbox/%2e%2e/x.jpg", "inbox/a.html", "inbox/a.svg", "inbox//a.jpg", ""]) assert.notEqual((await m.goi("/api/anh/" + k, o)).status, 200, k);
  assert.equal(m.tt.goiR2.length, n); assert.equal((await m.goi("/api/anh/inbox/mat.jpg", o)).status, 404);
  assert.equal((await m.goi("/api/anh/inbox/a.jpg", { ...o, headers: { "sec-fetch-site": "cross-site" } })).status, 401);
});
test("Bài web hiện trong khung bị khóa, không chạy script", async () => {
  const cookie = await m.vao(), r = await m.goi("/api/bai/D1W/web", { cookie, dau: false, headers: { "sec-fetch-site": "same-origin" } }), c = r.headers.get("content-security-policy");
  assert.equal(r.status, 200); assert.match(c, /^sandbox; default-src 'none'/); assert.doesNotMatch(c, /script-src|allow-scripts/); assert.match(await r.text(), /Thông số sản phẩm/);
  assert.equal((await m.goi("/api/bai/D1/web", { cookie, dau: false, headers: { "sec-fetch-site": "same-origin" } })).status, 404);
});
test("Đầu bảo vệ có ở mọi trả lời", async () => {
  const cookie = await m.vao();
  for (const d of ["/", "/app.js", "/api/ds", "/khong-co"]) { const r = await m.goi(d, { cookie }); assert.match(r.headers.get("content-security-policy"), /default-src 'none'/); assert.equal(r.headers.get("x-content-type-options"), "nosniff"); assert.equal(r.headers.get("cache-control"), "no-store"); assert.match(r.headers.get("x-robots-tag"), /noindex/); }
});
test("n8n tắt, chưa bật workflow, sai khóa: báo đúng nguyên nhân rồi tự hồi lại", async () => {
  const x = await mo(); try {
    const cookie = await x.vao();
    for (const [st, ma] of [[502, "n8n_down"], [404, "n8n_off"], [403, "n8n_key"], [500, "n8n_down"]]) { x.tt.n8n = st; const r = await x.goi("/api/ds", { cookie }); assert.equal(r.status, 502); assert.equal(await loi(r), ma); }
    x.tt.n8n = "chay"; assert.equal((await x.goi("/api/ds", { cookie })).status, 200);
    const n = x.tt.goiN8n.length; await Promise.all(Array.from({ length: 6 }, () => x.goi("/api/ds", { cookie }))); assert.ok(x.tt.goiN8n.length - n <= 1, "nhiều thẻ mở cùng lúc chỉ hỏi n8n một lần");
    assert.equal((await x.goi("/api/bai/D999", { cookie })).status, 404); assert.equal((await x.goi("/api/bai/a'b", { cookie })).status, 404);
  } finally { await x.mf.dispose(); }
});
