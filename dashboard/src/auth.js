// Lớp đăng nhập thứ hai, sau Google: tên và mật khẩu riêng, theo src/auth.js của telebot-shop.
// - Mật khẩu: PBKDF2-SHA256, 100.000 vòng (mức cao nhất Workers cho phép), muối 16 byte. Không lưu, không ghi nhật ký dạng chữ.
// - Phiên: 32 byte ngẫu nhiên trong cookie HttpOnly; D1 chỉ giữ SHA-256. 12 giờ, hoặc 30 ngày khi chọn Ghi nhớ. Phiên gắn với đúng email Google đã mở nó.
// - Dò mật khẩu: sai 5 lần mỗi tài khoản, 20 lần mỗi địa chỉ IP trong 15 phút thì khóa tạm.
// - SETUP_KEY (secret trên Cloudflare) tạo tài khoản hoặc đặt lại mật khẩu quên. Không dùng để đọc dữ liệu.
import { Loi, can, giongNhau, json } from "./chung.js";

const BANG = [
  "CREATE TABLE IF NOT EXISTS tai_khoan (ten TEXT PRIMARY KEY, mat_khau TEXT NOT NULL, tao INTEGER NOT NULL DEFAULT (unixepoch()), doi INTEGER NOT NULL DEFAULT (unixepoch()))",
  "CREATE TABLE IF NOT EXISTS phien (id TEXT PRIMARY KEY, ten TEXT NOT NULL REFERENCES tai_khoan(ten) ON DELETE CASCADE, email TEXT NOT NULL, dai INTEGER NOT NULL, het INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS phien_ten ON phien(ten)",
  "CREATE TABLE IF NOT EXISTS lan_sai (pham_vi TEXT NOT NULL, luc INTEGER NOT NULL DEFAULT (unixepoch()))",
  "CREATE INDEX IF NOT EXISTS lan_sai_pv ON lan_sai(pham_vi, luc)",
];
const san = new WeakSet();
async function dungBang(env) { if (san.has(env.DB)) return; await env.DB.batch(BANG.map(s => env.DB.prepare(s))); san.add(env.DB); }
const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);

export const COOKIE = "__Host-opalina_content", DAU = "x-opalina-content";
const NGAN = 12 * 3600, DAI = 30 * 86400, VONG = 100000, CUA_SO = 900, MOI_TEN = 5, MOI_IP = 20, TOI_DA = 20;
const chu = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...b)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const bam = async s => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", chu.encode(s))), n => n.toString(16).padStart(2, "0")).join("");
const tenHop = v => typeof v === "string" && /^[a-z0-9][a-z0-9._-]{2,31}$/.test(v.trim().toLowerCase()) ? v.trim().toLowerCase() : null;
const mkHop = v => typeof v === "string" && [...v].length >= 10 && [...v].length <= 128;

async function suy(mk, muoi, vong) {
  const k = await crypto.subtle.importKey("raw", chu.encode(mk.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: muoi, iterations: vong }, k, 256));
}
async function maHoa(mk) { const m = crypto.getRandomValues(new Uint8Array(16)); return `pbkdf2-sha256$${VONG}$${b64(m)}$${b64(await suy(mk, m, VONG))}`; }
// Tên không tồn tại vẫn tốn một lần tính, để thời gian trả lời không lộ tên nào có thật.
const GIA = `pbkdf2-sha256$${VONG}$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=`;
async function dungMk(mk, luu) {
  const [loai, vong, muoi, h] = String(luu || GIA).split("$");
  return loai === "pbkdf2-sha256" && giongNhau(b64(await suy(typeof mk === "string" ? mk.slice(0, 200) : "", unb64(muoi), Number(vong))), h) && Boolean(luu);
}

async function biKhoa(env, pv) {
  const r = await env.DB.batch(pv.map(p => q(env, "SELECT count(*) AS n FROM lan_sai WHERE pham_vi=? AND luc>unixepoch()-?", p, CUA_SO)));
  return r.some((x, i) => x.results[0].n >= (pv[i].startsWith("ip:") ? MOI_IP : MOI_TEN));
}
const ghiSai = (env, pv) => env.DB.batch([...pv.map(p => q(env, "INSERT INTO lan_sai(pham_vi) VALUES(?)", p)), q(env, "DELETE FROM lan_sai WHERE luc<unixepoch()-86400")]);

const cookie = (v, tuoi) => `${COOKIE}=${v}; Path=/; Secure; HttpOnly; SameSite=Strict${tuoi === null ? "" : "; Max-Age=" + tuoi}`;
function tokenCua(request) {
  for (const p of (request.headers.get("cookie") || "").split(";")) { const [n, ...r] = p.trim().split("="); if (n === COOKIE) return r.join("="); }
  return "";
}
async function moPhien(env, ten, email, nho) {
  const t = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), dai = nho ? DAI : NGAN;
  await env.DB.batch([q(env, "DELETE FROM phien WHERE het<=unixepoch()"), q(env, "INSERT INTO phien(id,ten,email,dai,het) VALUES(?,?,?,?,unixepoch()+?)", await bam(t), ten, email, dai, dai)]);
  return cookie(t, nho ? DAI : null);
}

// Ai đang hỏi. nhung = true cho thẻ <img>, <video>, <iframe> của chính trang (không gửi được header riêng): chỉ GET, và trình duyệt phải báo cùng nguồn.
export async function aiDo(request, env, email, { nhung = false } = {}) {
  const t = tokenCua(request);
  const cuaTrang = request.headers.get(DAU) === "1" || (nhung && ["GET", "HEAD"].includes(request.method) && request.headers.get("sec-fetch-site") === "same-origin");
  if (!/^[A-Za-z0-9_-]{43}$/.test(t) || !cuaTrang) return null;
  await dungBang(env);
  const id = await bam(t), s = await q(env, "SELECT ten,email,dai,het FROM phien WHERE id=? AND het>unixepoch()", id).first();
  if (!s || s.email !== email) return null;
  let giaHan = null;
  if (s.het - Date.now() / 1000 < s.dai - 3600) { // đang dùng thì gia hạn, nhiều nhất mỗi giờ một lần
    await q(env, "UPDATE phien SET het=unixepoch()+dai WHERE id=?", id).run();
    if (s.dai === DAI) giaHan = cookie(t, DAI);
  }
  return { ten: s.ten, id, giaHan };
}

const tra = (v, c, status = 200) => json(v, status, c ? { "set-cookie": c } : {});

// /api/phien, /api/dang-nhap, /api/tao, /api/thoat, /api/mat-khau. Đường khác trả null.
export async function duongDangNhap(request, env, duong, email, doc) {
  const viec = { "/api/phien": "GET", "/api/dang-nhap": "POST", "/api/tao": "POST", "/api/thoat": "POST", "/api/mat-khau": "PUT" }[duong];
  if (!viec) return null;
  can(request.method === viec, "method_not_supported", 405);
  can(request.headers.get(DAU) === "1", "unauthorized", 401);
  await dungBang(env);
  const dem = async () => (await q(env, "SELECT count(*) AS n FROM tai_khoan").first("n")) || 0;
  if (duong === "/api/phien") {
    const ai = await aiDo(request, env, email);
    return ai ? tra({ ten: ai.ten, email }, ai.giaHan) : tra({ loi: "unauthorized", email, chuaCo: await dem() === 0 }, null, 401);
  }
  if (duong === "/api/thoat") { const t = tokenCua(request); if (t) await q(env, "DELETE FROM phien WHERE id=?", await bam(t)).run(); return tra({ ok: true }, cookie("", 0)); }
  const b = await doc(), ip = "ip:" + (request.headers.get("cf-connecting-ip") || "khong-ro");
  if (duong === "/api/dang-nhap") {
    const ten = tenHop(b.ten), pv = ten ? [ip, "ten:" + ten] : [ip];
    can(!await biKhoa(env, pv), "too_many_attempts", 429);
    const r = ten ? await q(env, "SELECT ten,mat_khau FROM tai_khoan WHERE ten=?", ten).first() : null;
    if (!await dungMk(b.matKhau, r?.mat_khau)) { await ghiSai(env, pv); throw new Loi(401, "invalid_login"); }
    await q(env, "DELETE FROM lan_sai WHERE pham_vi=?", "ten:" + ten).run();
    return tra({ ok: true, ten, email }, await moPhien(env, ten, email, b.nho === true));
  }
  if (duong === "/api/tao") {
    can(!await biKhoa(env, [ip]), "too_many_attempts", 429);
    const k = env.SETUP_KEY;
    can(typeof k === "string" && k.length >= 32, "setup_not_configured", 503);
    if (!giongNhau(String(b.khoa || "").trim(), k)) { await ghiSai(env, [ip]); throw new Loi(401, "invalid_key"); }
    const ten = tenHop(b.ten); can(ten, "invalid_username"); can(mkHop(b.matKhau), "weak_password");
    const co = await q(env, "SELECT 1 AS x FROM tai_khoan WHERE ten=?", ten).first();
    can(co || await dem() < TOI_DA, "too_many_users", 409);
    await env.DB.batch([q(env, "INSERT INTO tai_khoan(ten,mat_khau) VALUES(?,?) ON CONFLICT(ten) DO UPDATE SET mat_khau=excluded.mat_khau,doi=unixepoch()", ten, await maHoa(b.matKhau)),
      q(env, "DELETE FROM phien WHERE ten=?", ten), q(env, "DELETE FROM lan_sai WHERE pham_vi=?", "ten:" + ten)]);
    return tra({ ok: true, ten, email }, await moPhien(env, ten, email, b.nho === true));
  }
  // Đổi mật khẩu của chính mình; các máy khác phải đăng nhập lại.
  const ai = await aiDo(request, env, email); can(ai, "unauthorized", 401);
  const pv = ["ten:" + ai.ten]; can(!await biKhoa(env, pv), "too_many_attempts", 429);
  const r = await q(env, "SELECT mat_khau FROM tai_khoan WHERE ten=?", ai.ten).first();
  if (!await dungMk(b.cu, r?.mat_khau)) { await ghiSai(env, pv); throw new Loi(403, "invalid_login"); }
  can(mkHop(b.moi), "weak_password");
  await env.DB.batch([q(env, "UPDATE tai_khoan SET mat_khau=?,doi=unixepoch() WHERE ten=?", await maHoa(b.moi), ai.ten), q(env, "DELETE FROM phien WHERE ten=? AND id!=?", ai.ten, ai.id)]);
  return tra({ ok: true });
}
