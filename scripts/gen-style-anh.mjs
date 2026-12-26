// Ảnh mẫu mọi style của từng dịp cho /style trên Telegram và docs/STYLE-THEO-DIP.md: docs/style/<dịp>.jpg. Vẽ bằng đúng bộ vẽ của bot, ảnh sản phẩm mẫu là dashboard/public/mau-1.jpg, mau-2.jpg.
// node scripts/gen-style-anh.mjs [dịp,dịp]   (cần python3 có Pillow; chạy lại khi sửa cover-kit, theme-kit, dai-gia, ve-bia, hoa-tiet)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { veLo } from './ve-lo.mjs';
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), J = f => JSON.parse(fs.readFileSync(path.join(goc, f), 'utf8')), src = f => fs.readFileSync(path.join(goc, 'n8n/content-studio/code', f), 'utf8');
const TK = J('data/theme-kit.json'), CK = J('data/cover-kit.json'), { kieuCua, daiDung } = new Function('THEME_KIT', src('uu-dai.js') + src('dai-gia.js') + src('kieu.js') + ';return { kieuCua, daiDung };')(TK), BO = ['', 'tapchi', 'lehoi'], TEN_BO = ['thiệp', 'tạp chí', 'lễ hội'];
export const DIP_ANH = Object.keys(TK).filter(t => !['_doc', 'custom'].includes(t));
// Danh sách ô của một dịp, và mã đại diện: test so mã này để biết ảnh trong docs/style còn khớp dữ liệu hay không.
export const oAnh = th => kieuCua(th).map((k, i) => { const d = daiDung('pair.' + k.ma, th, null); return { th, ma: k.ma, ten: k.ten, bo: BO[i % 3], tenBo: TEN_BO[i % 3], dai: d.ma, tenDai: d.ten }; });
export const maAnh = th => crypto.createHash('sha256').update(JSON.stringify([oAnh(th), { ...CK[th], kieu: undefined }, oAnh(th).map(o => CK[th]?.kieu?.[o.ma] || CK.light.kieu?.[o.ma] || null)])).digest('hex').slice(0, 12);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const chon = (process.argv[2] || '').split(',').filter(Boolean), tam = fs.mkdtempSync(path.join(os.tmpdir(), 'style-')), dich = path.join(goc, 'docs/style'); fs.mkdirSync(dich, { recursive: true });
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfor i in (1,2):\n im=Image.open(sys.argv[1]+"/mau-%d.jpg"%i).convert("RGB"); im.thumbnail((1000,1000)); open(sys.argv[2]+"/%d.raw"%i,"wb").write(im.width.to_bytes(4,"little")+im.height.to_bytes(4,"little")+im.tobytes())', path.join(goc, 'dashboard/public'), tam]);
  const anh = [1, 2].map(i => { const b = fs.readFileSync(path.join(tam, i + '.raw')); return { w: b.readUInt32LE(0), h: b.readUInt32LE(4), d: new Uint8Array(b.subarray(8)) }; });
  const uu = { ma: 'sale', ten: 'SALE OPALINA', nhan: 'SALE OPALINA', thu: 21e5, goc: 3e6, tiet_kiem: 9e5, giam: 30, to: 'tien', den: '' }, ds = DIP_ANH.filter(t => !chon.length || chon.includes(t)), viec = ds.flatMap(oAnh);
  const ra = await veLo(viec, { anh, uu, thu: 4 }), bang = ds.map(th => ({ th, o: viec.map((v, i) => ({ v, i })).filter(x => x.v.th === th).map(({ v, i }) => { const f = path.join(tam, i + '.rgb'); fs.writeFileSync(f, ra[i].anh.d); return { f, w: ra[i].anh.w, h: ra[i].anh.h, ten: v.ten, phu: 'Bố cục ' + v.tenBo + ' · ' + v.tenDai }; }) }));
  fs.writeFileSync(path.join(tam, 'bang.json'), JSON.stringify({ dich, bang })); execFileSync('python3', [path.join(goc, 'scripts/ghep-style.py'), path.join(tam, 'bang.json')], { stdio: 'inherit' });
  const f = path.join(dich, 'ma.json'), cu = fs.existsSync(f) ? J('docs/style/ma.json') : {}; fs.writeFileSync(f, JSON.stringify(Object.fromEntries(DIP_ANH.map(t => [t, ds.includes(t) ? maAnh(t) : cu[t] || ''])), null, 1) + '\n'); fs.rmSync(tam, { recursive: true });
  console.log('OK', viec.length, 'style,', ds.length, 'dịp → docs/style');
}
