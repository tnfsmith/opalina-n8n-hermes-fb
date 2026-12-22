// Trọn bài sản phẩm như khách sẽ đọc trên opalina.vn, hiện trong khung riêng. Nội dung có phần do AI viết nên trang bị khóa: không script, không gửi đi đâu.
import { can } from "./chung.js";
const e = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function trangWeb(b) {
  can(b.web && b.sanPham, "khong_thay", 404);
  const P = b.sanPham, s = P.seo || {};
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${e(b.ten)}</title><style>body{font:16px/1.65 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:18px;color:#222;background:#fff}h1{font-size:23px;line-height:1.3}h3{color:#8a6420;margin-top:26px}a{color:#14657a}.seo{border:1px solid #ddd;border-radius:10px;padding:12px 16px;background:#fafafa}.seo b{color:#1a0dab;font-size:18px;font-weight:500}.opl-fengshui{background:#faf5ea;padding:2px 16px;border-radius:8px}</style><div class="seo"><b>${e(s.title)}</b><br>opalina.vn › san-pham › ${e(P.slug)}<br>${e(s.desc)}</div><h1>${e(b.ten)}</h1><p>SKU ${e(b.sku)} · ${e(b.gia)}</p>${P.ngan}<hr>${P.html}</html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "content-security-policy": "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src https://opalina.vn; frame-ancestors 'self'; base-uri 'none'; form-action 'none'", "x-frame-options": "SAMEORIGIN" } });
}
