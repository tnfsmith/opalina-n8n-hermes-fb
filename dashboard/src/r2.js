// Ảnh và clip trong bucket opalina-media. Bucket nằm ở tài khoản Cloudflare khác nên đi qua S3 API. Xem ảnh dùng khóa CHỈ ĐỌC;
// tải tệp mới dùng khóa ghi riêng (R2_GHI_*), gỡ khóa đó là hết tải lên mà phần xem không đổi. Tệp này không có lệnh xóa hay liệt kê.
import { AwsClient } from "aws4fetch";
import { Loi, can } from "./chung.js";
const LOAI = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" };

const maHoa = (id, bi) => new AwsClient({ accessKeyId: id, secretAccessKey: bi, service: "s3", region: "auto", retries: 0 });
function diaChi(env, key) {
  const goc = String(env.R2_ENDPOINT || "").replace(/\/+$/, "");
  if (!/^https:\/\/[a-f0-9]{32}(?:\.[a-z]+)?\.r2\.cloudflarestorage\.com$/.test(goc) || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) throw new Loi(503, "r2_not_configured");
  return `${goc}/${env.R2_BUCKET || "opalina-media"}/${key}`;
}
export const ghiDuoc = env => Boolean(env.R2_GHI_ACCESS_KEY_ID && env.R2_GHI_SECRET_ACCESS_KEY);
// Tệp có trên kho không: { bytes, ma_file } hoặc null. Tệp tải một lượt thì etag chính là MD5 của nội dung.
export async function xemTep(env, key) {
  let r; try { r = await maHoa(env.R2_ACCESS_KEY_ID, env.R2_SECRET_ACCESS_KEY).fetch(diaChi(env, key), { method: "HEAD" }); } catch (e) { throw e instanceof Loi ? e : new Loi(502, "r2_down"); }
  if (r.status === 404) return null;
  if (!r.ok) throw new Loi(502, r.status === 403 ? "r2_key" : "r2_down");
  const etag = (r.headers.get("etag") || "").replace(/^W\/|"/g, "");
  return { bytes: Number(r.headers.get("content-length")) || 0, ma_file: /^[0-9a-f]{32}$/.test(etag) ? etag : "" };
}
export async function ghiTep(env, key, than, { bytes, mime, md5 }) {
  const url = diaChi(env, key), dai = new FixedLengthStream(bytes); // kho đòi biết trước độ dài, nên luồng phải mang đúng số byte
  const bom = than.pipeTo(dai.writable).then(() => true, () => false);
  let r; try { r = await maHoa(env.R2_GHI_ACCESS_KEY_ID, env.R2_GHI_SECRET_ACCESS_KEY).fetch(url, { method: "PUT", headers: { "content-type": mime, "content-md5": btoa(String.fromCharCode(...md5.match(/../g).map(h => parseInt(h, 16)))), "x-amz-content-sha256": "UNSIGNED-PAYLOAD" }, body: dai.readable }); }
  catch { throw new Loi(502, await Promise.race([bom, Promise.resolve(true)]) ? "r2_down" : "tep_dut"); }
  if (!r.ok) throw new Loi(r.status === 400 ? 422 : 502, r.status === 403 ? "r2_key_ghi" : r.status === 400 ? "tep_dut" : "r2_down");
}

export async function tep(request, env, key) {
  can(/^(?:inbox|edited)\/[A-Za-z0-9][A-Za-z0-9/_.-]{0,300}$/.test(key) && !key.includes("..") && !key.includes("//"), "khong_thay", 404);
  const loai = LOAI[key.split(".").pop().toLowerCase()]; can(loai, "khong_thay", 404);
  const url = diaChi(env, key), aws = new AwsClient({ accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY, service: "s3", region: "auto", retries: 1 });
  const h = {}; for (const k of ["range", "if-none-match"]) { const v = request.headers.get(k); if (v) h[k] = v; }
  let r; try { r = await aws.fetch(url, { method: request.method, headers: h }); } catch { throw new Loi(502, "r2_down"); }
  if (r.status === 404) throw new Loi(404, "khong_thay");
  if (![200, 206, 304, 416].includes(r.status)) throw new Loi(502, r.status === 403 ? "r2_key" : "r2_down");
  // Loại tệp theo đuôi, không theo những gì kho báo, để không tệp nào chạy được như trang web. Bìa vẽ lại dùng cùng tên nên chỉ giữ 5 phút; ảnh gốc trong inbox/ mỗi tệp một tên, không đổi nội dung, nên trình duyệt giữ một ngày cho đỡ gọi Worker.
  const ra = new Headers({ "content-type": loai, "cache-control": "private, max-age=" + (key.startsWith("inbox/") ? 86400 : 300), "content-security-policy": "default-src 'none'", "accept-ranges": "bytes" });
  for (const k of ["content-length", "content-range", "etag"]) { const v = r.headers.get(k); if (v) ra.set(k, v); }
  return new Response(r.body, { status: r.status, headers: ra });
}
