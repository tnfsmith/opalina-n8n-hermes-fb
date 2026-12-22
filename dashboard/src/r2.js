// Ảnh và clip trong bucket opalina-media. Bucket nằm ở tài khoản Cloudflare khác nên đi qua S3 API với khóa CHỈ ĐỌC.
import { AwsClient } from "aws4fetch";
import { Loi, can } from "./chung.js";
const LOAI = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" };

export async function tep(request, env, key) {
  can(/^(?:inbox|edited)\/[A-Za-z0-9][A-Za-z0-9/_.-]{0,300}$/.test(key) && !key.includes("..") && !key.includes("//"), "khong_thay", 404);
  const loai = LOAI[key.split(".").pop().toLowerCase()]; can(loai, "khong_thay", 404);
  const goc = String(env.R2_ENDPOINT || "").replace(/\/+$/, "");
  if (!/^https:\/\/[a-f0-9]{32}(?:\.[a-z]+)?\.r2\.cloudflarestorage\.com$/.test(goc) || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) throw new Loi(503, "r2_not_configured");
  const aws = new AwsClient({ accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY, service: "s3", region: "auto", retries: 1 });
  const h = {}; for (const k of ["range", "if-none-match"]) { const v = request.headers.get(k); if (v) h[k] = v; }
  let r; try { r = await aws.fetch(`${goc}/${env.R2_BUCKET || "opalina-media"}/${key}`, { method: request.method, headers: h }); } catch { throw new Loi(502, "r2_down"); }
  if (r.status === 404) throw new Loi(404, "khong_thay");
  if (![200, 206, 304, 416].includes(r.status)) throw new Loi(502, r.status === 403 ? "r2_key" : "r2_down");
  // Loại tệp theo đuôi, không theo những gì kho báo, để không tệp nào chạy được như trang web. Bìa vẽ lại dùng cùng tên nên chỉ giữ 5 phút.
  const ra = new Headers({ "content-type": loai, "cache-control": "private, max-age=300", "content-security-policy": "default-src 'none'", "accept-ranges": "bytes" });
  for (const k of ["content-length", "content-range", "etag"]) { const v = r.headers.get(k); if (v) ra.set(k, v); }
  return new Response(r.body, { status: r.status, headers: ra });
}
