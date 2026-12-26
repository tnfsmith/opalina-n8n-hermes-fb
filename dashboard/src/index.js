// Dashboard content.opalina.vn. Thứ tự cửa: Access (Google) → tên và mật khẩu → dữ liệu.
// Đường ghi: POST /api/cai-dat (src/quan-ly.js) lưu cài đặt của bot; POST /api/xoay (cùng tệp) lưu lịch đăng lại; POST /api/dong-bo (cùng tệp) kiểm tra ngay một nguồn bên ngoài; POST /api/link (src/link.js) gắn link sản phẩm vào bài trên Page, POST /api/loi-page (cùng tệp) sửa lời bài trên Page; POST /api/san-pham (src/san-pham.js) lấy ảnh sản phẩm opalina.vn về để soạn; POST /api/lenh (src/lenh.js) chuyển lệnh cho cổng trên n8n; POST /api/soan và PUT /api/tep (src/soan.js) nhận bộ ảnh, clip mới. Bot mới là bên soạn, sửa và đăng bài.
import { quaAccess } from "./access.js";
import { aiDo, duongDangNhap } from "./auth.js";
import { Loi, can, json, than } from "./chung.js";
import { dip } from "./dip.js";
import { congMo, raLenh, tinhTrang } from "./lenh.js";
import { ganLink, suaLoiPage, xemLink } from "./link.js";
import { hoi } from "./n8n.js";
import { dongBo, luuCai, luuXoay, raKho, xemCai, xemXoay } from "./quan-ly.js";
import { tep } from "./r2.js";
import { laySanPham, xemSanPham } from "./san-pham.js";
import { coSan, dsBo, nhanTep, soan } from "./soan.js";
import { trangWeb } from "./trang-web.js";

// Ảnh ngoài trang: khung hình clip do Facebook trả và ảnh sản phẩm của opalina.vn, dùng ở màn Gắn link và tab Bài opalina.vn.
const TRANG = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' blob: https://*.fbcdn.net https://opalina.vn; media-src 'self' blob:; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const TINH = ["/app.js", "/nut.js", "/soan.js", "/web.js", "/quan-ly.js", "/xoay.js", "/link.js", "/san-pham.js", "/style.js", "/ve.js", "/mau-1.jpg", "/mau-2.jpg", "/md5.js", "/style.css", "/logo.jpg", "/wordmark.png"];
const MA = /^D[A-Za-z0-9]{2,40}$/;

async function dinhTuyen(request, env, duong, moi, quet) {
  const email = await quaAccess(request, env);
  if (duong === "/" || TINH.includes(duong)) {
    can(["GET", "HEAD"].includes(request.method), "method_not_supported", 405);
    return env.ASSETS.fetch(new Request(new URL(duong, request.url), { method: request.method, headers: request.headers }));
  }
  const cua = await duongDangNhap(request, env, duong, email, () => than(request));
  if (cua) return cua;
  can(duong.startsWith("/api/"), "khong_thay", 404);
  const anh = duong.startsWith("/api/anh/") ? duong.slice(9) : "", web = /^\/api\/bai\/([^/]+)\/web$/.exec(duong)?.[1];
  const ai = await aiDo(request, env, email, { nhung: Boolean(anh || web) });
  if (!ai) throw new Loi(401, "unauthorized");
  let r;
  const ghi = { "POST /api/lenh": () => raLenh(request, env, ai, email), "POST /api/soan": () => soan(request, env, ai, email), "POST /api/tep": () => coSan(request, env), "POST /api/cai-dat": () => luuCai(request, env, ai, email), "POST /api/dong-bo": () => dongBo(request, env, ai, email), "POST /api/xoay": () => luuXoay(request, env, ai, email), "POST /api/link": () => ganLink(request, env, ai, email), "POST /api/loi-page": () => suaLoiPage(request, env, ai, email), "POST /api/san-pham": () => laySanPham(request, env, ai, email) }[request.method + " " + duong] || (request.method === "PUT" && duong.startsWith("/api/tep/") ? () => nhanTep(request, env, duong.slice(9)) : null);
  can(ghi || ["GET", "HEAD"].includes(request.method), "method_not_supported", 405);
  if (ghi) r = await ghi();
  else if (duong === "/api/soan") r = await dsBo(env);
  else if (duong === "/api/cai-dat") r = await xemCai(env);
  else if (duong === "/api/xoay") r = await xemXoay(env);
  else if (duong === "/api/kho") r = await raKho(env);
  else if (duong === "/api/link") r = await xemLink(env);
  else if (duong === "/api/san-pham") r = await xemSanPham(env, quet);
  else if (duong === "/api/lenh") r = await congMo(env);
  else if (duong.startsWith("/api/lenh/")) r = await tinhTrang(env, duong.slice(10));
  else if (anh) r = await tep(request, env, anh);
  else if (web) { can(MA.test(web), "khong_thay", 404); r = trangWeb((await hoi(env, { viec: "bai", id: web })).bai, new URL(request.url).searchParams.get("ban") || ""); }
  else if (duong === "/api/ds") r = json({ ...await hoi(env, { viec: "ds" }, moi), nguoi: tenNguoi(env) });
  else if (duong === "/api/dip") r = json(dip());
  else { const id = /^\/api\/bai\/([^/]+)$/.exec(duong)?.[1]; can(id && MA.test(id), "khong_thay", 404); r = json(await hoi(env, { viec: "bai", id }, moi)); }
  if (ai.giaHan) r.headers.append("set-cookie", ai.giaHan);
  return r;
}
// Tên hiện thay cho Telegram ID, đặt ở biến NGUOI_DUNG trên Cloudflare: {"123456789":"Anh Thái"}. Không ghi ID vào Git.
function tenNguoi(env) { try { const v = typeof env.NGUOI_DUNG === "string" ? JSON.parse(env.NGUOI_DUNG) : env.NGUOI_DUNG; return v && typeof v === "object" ? v : {}; } catch { return {}; } }

export default {
  async fetch(request, env) {
    const { pathname: duong, searchParams } = new URL(request.url);
    let r;
    try { r = await dinhTuyen(request, env, duong, searchParams.get("moi") === "1", searchParams.get("quet") || ""); }
    catch (e) {
      if (!(e instanceof Loi)) console.error(JSON.stringify({ loi: String(e?.message || e).slice(0, 300), duong: duong.startsWith("/api/anh/") ? "/api/anh/" : duong }));
      const ma = e instanceof Loi ? e.message : "loi_he_thong", status = e instanceof Loi ? e.status : 500;
      r = duong.startsWith("/api/") ? json({ loi: ma }, status) : new Response(ma === "access_not_configured" ? "Trang chưa cấu hình Cloudflare Access." : status === 404 ? "Không có trang này." : "Không vào được trang này. Hãy đăng nhập Google qua Cloudflare Access.", { status, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    r = new Response(r.body, r);
    const h = r.headers, dat = (k, v) => { if (!h.has(k)) h.set(k, v); };
    dat("content-security-policy", TRANG); dat("x-content-type-options", "nosniff"); dat("referrer-policy", "no-referrer"); dat("x-robots-tag", "noindex, nofollow"); dat("x-frame-options", "DENY");
    if (!duong.startsWith("/api/anh/") || !r.ok) h.set("cache-control", "no-store");
    return r;
  },
};
