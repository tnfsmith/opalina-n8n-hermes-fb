// Lịch dịp, kiểu trang trí và các lựa chọn của bài website: lấy thẳng từ data/ của repo, cùng nguồn với bot.
import LICH from "../../data/occasions.json";
import THEM from "../../data/occasions-them.json";
import WEB from "../../data/web-standard.json";
import KIT from "../../data/theme-kit.json";
const NGAY = 86400e3;
export function dip(nay = Date.now()) {
  const lich = [...LICH, ...THEM].filter(o => o.ends_ms > nay && o.starts_ms < nay + 400 * NGAY && o.kind !== "manual").sort((a, b) => a.starts_ms - b.starts_ms)
    .map(o => ({ key: o.key, theme: o.theme, ten: o.label, icon: o.icon, ngay: o.date, tu: o.starts_ms, den: o.ends_ms, loi: o.pitch }));
  const kieu = Object.entries(KIT).filter(([k, v]) => k !== "_doc" && v.kieu?.length).map(([k, v]) => ({ theme: k, ten: v.name, mua: v.mua || "", tranh: v.tranh || "", kieu: v.kieu.map(x => x.ten), ds: v.kieu.map(x => ({ ma: x.ma, ten: x.ten })) }));
  // Kim cương không nằm trong chuẩn đang bán; "không đá" là một lựa chọn riêng trên trang.
  const web = { loai: Object.values(WEB.loai).map(v => v.ten), da: [...Object.values(WEB.da).map(v => v.ten).filter(Boolean), ...WEB.da_khac.filter(([k]) => k !== "DIA").map(([, ten]) => ten)] };
  return { lich, kieu, web, den: Math.max(...LICH.map(o => o.ends_ms)) };
}
