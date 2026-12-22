// Cloudflare Access đứng trước cả tên miền. Worker tự kiểm lại chữ ký ở MỌI yêu cầu, kể cả tệp giao diện:
// nếu ứng dụng Access bị gỡ hoặc cấu hình nhầm, trang đóng lại chứ không mở ra.
// Theo https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
import { Loi } from "./chung.js";
const GIU = 3600e3, NGHI = 30e3, LECH = 30; // giữ khóa 1 giờ; gặp khóa lạ thì tải lại, cách nhau ít nhất 30 giây; lệch đồng hồ 30 giây
let kho = { doi: "", luc: 0, khoa: new Map() };
const giai = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const doc = s => JSON.parse(new TextDecoder().decode(giai(s)));

async function khoa(doi, kid) {
  const cu = Date.now() - kho.luc;
  if (kho.doi === doi && (kho.khoa.has(kid) ? cu < GIU : cu < NGHI)) return kho.khoa.get(kid);
  const r = await fetch(doi + "/cdn-cgi/access/certs", { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Loi(503, "access_certs");
  const m = new Map();
  for (const k of (await r.json()).keys || []) if (k.kty === "RSA" && k.kid)
    m.set(k.kid, await crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
  kho = { doi, luc: Date.now(), khoa: m };
  return m.get(kid);
}

// Trả email đã đăng nhập Google. Sai bất kỳ điều gì thì ném lỗi 403.
export async function quaAccess(request, env) {
  const doi = String(env.ACCESS_TEAM_DOMAIN || "").replace(/\/+$/, ""), aud = String(env.ACCESS_AUD || "");
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(doi) || !/^[a-f0-9]{64}$/.test(aud)) throw new Loi(503, "access_not_configured");
  const the = request.headers.get("cf-access-jwt-assertion") || "", phan = the.split(".");
  const sai = () => new Loi(403, "access_denied");
  if (phan.length !== 3 || the.length > 8000) throw sai();
  let dau, y, ky; try { dau = doc(phan[0]); y = doc(phan[1]); ky = giai(phan[2]); } catch { throw sai(); }
  if (dau?.alg !== "RS256" || typeof dau.kid !== "string") throw sai();
  const k = await khoa(doi, dau.kid);
  if (!k || !await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, ky, new TextEncoder().encode(phan[0] + "." + phan[1]))) throw sai();
  const nay = Date.now() / 1000;
  if (y.iss !== doi || ![].concat(y.aud).includes(aud) || !(y.exp > nay - LECH) || (y.nbf !== undefined && !(y.nbf <= nay + LECH))) throw sai();
  // Chỉ nhận người thật có email; service token (không có email) không dùng được trang này.
  if (typeof y.email !== "string" || !y.email.includes("@")) throw sai();
  return y.email.toLowerCase();
}
