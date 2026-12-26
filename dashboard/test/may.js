// Chạy Worker thật (workerd) với D1 thật; Cloudflare Access, n8n và R2 là bản giả trong máy.
import fs from "node:fs";
import crypto from "node:crypto";
import { Miniflare, Response, convertV4MiniflareOptions } from "miniflare";
import { chayDoc, chayDongBo, chayLenh, chayQuanLy, chaySoan, rowsMau } from "./mau.js";
export const DOI = "https://doi-thu.cloudflareaccess.com", AUD = "a".repeat(64), KHOA = "khoa-thiet-lap-chi-dung-de-thu-0123456789", N8N_KEY = "khoa-n8n-chi-dung-de-thu-0123456789abcd", EMAIL = "chu@example.com";
const b64 = v => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
export const cap = () => crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const chinh = cap();
export const jwk = () => ({ ...chinh.publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" });
export function the(doi = {}, { khoa = chinh.privateKey, kid = "k1", alg = "RS256" } = {}) {
  const t = Math.floor(Date.now() / 1000), s = b64({ alg, kid }) + "." + b64({ iss: DOI, aud: [AUD], email: EMAIL, iat: t, nbf: t, exp: t + 600, ...doi });
  return s + "." + crypto.sign("RSA-SHA256", Buffer.from(s), khoa).toString("base64url");
}
export async function mo({ rows = rowsMau, bindings = {}, anh } = {}) {
  const tt = { rows, n8n: "chay", cong: "chay", soLenh: [], botNhan: [], tuLieu: [], kho: new Map(), congSoan: "chay", caiDat: [], lich: [], tepR2: [], congQL: "chay", nguon: {}, congDB: "chay", clip: [], spWeb: [], goiN8n: [], goiR2: [], certs: 0 };
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: [{ type: "ESModule", path: "index.js", contents: fs.readFileSync(new URL("../.build/index.js", import.meta.url), "utf8") }], modulesRoot: "/", compatibilityDate: "2026-11-01", d1Databases: ["DB"], port: 0,
    assets: { directory: new URL("../public", import.meta.url).pathname, binding: "ASSETS", routerConfig: { invoke_user_worker_ahead_of_assets: true, has_user_worker: true } },
    bindings: { ACCESS_TEAM_DOMAIN: DOI, ACCESS_AUD: AUD, SETUP_KEY: KHOA, N8N_READ_URL: "https://n8n.example.com/webhook/doc", N8N_READ_KEY: N8N_KEY, R2_ENDPOINT: "https://" + "b".repeat(32) + ".r2.cloudflarestorage.com", R2_ACCESS_KEY_ID: "id", R2_SECRET_ACCESS_KEY: "bi-mat", ...bindings },
    async outboundService(req) {
      const u = new URL(req.url);
      if (u.origin === DOI) { tt.certs++; return Response.json({ keys: [jwk()] }); }
      if (u.hostname === "n8n.example.com") {
        const body = await req.json(); tt.goiN8n.push(body);
        if (req.headers.get("x-opalina-key") !== N8N_KEY) return new Response("no", { status: 403 });
        if (tt.n8n !== "chay") return new Response("x", { status: tt.n8n });
        if (u.pathname.endsWith("/lenh")) return tt.cong === "chay" ? Response.json(chayLenh(body, tt)) : new Response("x", { status: tt.cong });
        if (u.pathname.endsWith("/soan")) return tt.congSoan === "chay" ? Response.json(chaySoan(body, tt)) : new Response("x", { status: tt.congSoan });
        if (u.pathname.endsWith("/quan-ly")) { const cham = typeof tt.chamQL === "function" ? tt.chamQL(body) : tt.chamQL; if (cham) await new Promise(r => setTimeout(r, cham)); return tt.congQL === "chay" ? Response.json(await chayQuanLy(body, tt)) : new Response("x", { status: tt.congQL }); }
        if (u.pathname.endsWith("/dong-bo")) return tt.congDB === "chay" ? Response.json(chayDongBo(body, tt)) : new Response("x", { status: tt.congDB });
        return Response.json(chayDoc(body, tt.rows, undefined, tt.tuLieu, tt.caiDat));
      }
      if (u.hostname.endsWith("r2.cloudflarestorage.com")) {
        tt.goiR2.push({ method: req.method, path: u.pathname, auth: req.headers.get("authorization") || "", range: req.headers.get("range") });
        const co = tt.kho.get(u.pathname);
        if (req.method === "PUT") { // như R2: đòi độ dài, so MD5, sai thì không lưu
          const b = Buffer.from(await req.arrayBuffer()), m = crypto.createHash("md5").update(b); tt.goiR2.at(-1).dai = req.headers.get("content-length"); if (tt.khoLoi) return new Response("", { status: tt.khoLoi });
          if (!req.headers.get("content-length")) return new Response("", { status: 411 }); if (m.copy().digest("base64") !== req.headers.get("content-md5")) return new Response("BadDigest", { status: 400 });
          tt.kho.set(u.pathname, { b, etag: '"' + m.digest("hex") + '"', loai: req.headers.get("content-type") }); return new Response("", { headers: { etag: '"x"' } });
        }
        if (req.method === "HEAD") return co ? new Response(null, { headers: { etag: co.etag, "content-length": String(co.b.length) } }) : new Response(null, { status: 404 });
        const d = anh?.(u.pathname); if (d) return new Response(d, { headers: { "content-type": "text/html", etag: '"1"' } });
        return u.pathname.includes("mat") ? new Response("", { status: 404 }) : new Response("ANH", { status: req.headers.get("range") ? 206 : 200, headers: { "content-type": "text/html", etag: '"1"' } });
      }
      return new Response("ngoai", { status: 599 });
    },
  }));
  const goi = (duong, { jwt = the(), cookie, method = "GET", body, headers = {}, dau = true } = {}) => mf.dispatchFetch("https://content.opalina.vn" + duong, { method, redirect: "manual", body: body && (Buffer.isBuffer(body) ? body : JSON.stringify(body)), headers: { ...(jwt ? { "cf-access-jwt-assertion": jwt } : {}), ...(cookie ? { cookie } : {}), ...(dau ? { "x-opalina-content": "1" } : {}), ...headers } });
  const ck = r => (r.headers.get("set-cookie") || "").split(";")[0];
  const vao = async (ten = "thai", matKhau = "mat-khau-du-dai") => ck(await goi("/api/tao", { method: "POST", body: { khoa: KHOA, ten, matKhau } }));
  return { mf, tt, goi, ck, vao };
}
