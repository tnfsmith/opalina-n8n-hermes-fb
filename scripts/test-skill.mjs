// Version của skill Hermes: mỗi lần đổi nội dung là phải có version mới, và lệnh cài phải đối chiếu đủ (anh Thái, 16:02 ngày 26/12/2026).
//   node --test scripts/test-skill.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { SKILL, versionCua, maCua, docSo } from './gen-phien-ban.mjs';
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), doc = f => fs.readFileSync(path.join(goc, f), 'utf8');
test('Sổ version khớp từng skill; nội dung đổi mà version không đổi thì hỏng ở đây', () => {
  const so = docSo(); assert.deepEqual(Object.keys(so).sort(), fs.readdirSync(path.join(goc, 'hermes/skills')).sort());
  for (const s of SKILL) { const v = versionCua(s); assert.match(v, /^\d+\.\d+\.\d+$/); assert.deepEqual([so[s].version, so[s].lich_su[0].version], [v, v], s); assert.ok(so[s].lich_su[0].doi, s + ' thiếu câu ghi đổi gì'); assert.equal(so[s].ma, maCua(s), s + ' đã đổi nội dung: tăng version rồi chạy node scripts/gen-phien-ban.mjs "đổi gì"'); assert.match(doc('hermes/skills/' + s + '/SKILL.md'), new RegExp('\\*\\*Phiên bản skill: ' + v.replace(/\./g, '\\.') + '\\.\\*\\*'), s + ': dòng Phiên bản skill trong bài phải trùng version ở đầu tệp'); }
});
test('Nơi anh Thái chép lệnh (RUNBOOK §A) và STATUS ghi đúng version đang có trong repo, lệnh có bước đối chiếu', () => {
  const rb = doc('docs/RUNBOOK.md'), a = rb.slice(rb.indexOf('## A.'), rb.indexOf('## B.')), st = doc('STATUS.md').split('\n').find(l => l.startsWith('| Skill Hermes'));
  for (const s of SKILL) for (const [ten, chu] of [['RUNBOOK §A', a], ['STATUS', st]]) assert.ok(chu.includes('`' + s + '` **' + versionCua(s) + '**'), ten + ' phải ghi `' + s + '` **' + versionCua(s) + '**');
  assert.match(a, /bash hermes\/install\.sh opalina_cskh\n/); assert.match(a, /bash hermes\/install\.sh opalina_cskh --kiem/);
});
test('install.sh: in version trước, sau; đủ thì ĐỦ và mã 0; lệch version hay lệch tệp thì THIẾU và mã 1; --kiem không đổi gì', () => {
  const nha = fs.mkdtempSync(path.join(os.tmpdir(), 'hermes-')), P = path.join(nha, 'profiles/opalina_cskh'), D = path.join(P, 'skills/opalina'), chay = (...a) => { const r = spawnSync('bash', [path.join(goc, 'hermes/install.sh'), ...a], { env: { ...process.env, HERMES_ROOT: nha }, encoding: 'utf8' }); return { ma: r.status, chu: r.stdout + r.stderr }; };
  try {
    assert.equal(chay().ma, 1, 'chưa có profile'); fs.mkdirSync(path.join(D, 'opalina-fb-content'), { recursive: true }); fs.writeFileSync(path.join(D, 'opalina-fb-content/SKILL.md'), '---\nname: opalina-fb-content\nversion: 3.3.0\n---\n'); fs.mkdirSync(path.join(D, 'skill-khac'));
    let r = chay('opalina_cskh', '--kiem'); assert.equal(r.ma, 1); assert.match(r.chu, /opalina-fb-content +3\.3\.0 +3\.3\.0 +\S+ +SAI VERSION/); assert.match(r.chu, /THIẾU: mới đúng 0\/3/); assert.deepEqual(fs.readdirSync(D).sort(), ['opalina-fb-content', 'skill-khac']);
    r = chay('opalina_cskh'); assert.equal(r.ma, 0, r.chu); assert.match(r.chu, /ĐỦ 3\/3 skill/); assert.match(r.chu, new RegExp('opalina-fb-content +3\\.3\\.0 +' + versionCua('opalina-fb-content') + ' +' + versionCua('opalina-fb-content') + ' +DUNG')); for (const s of SKILL) assert.ok(r.chu.includes(versionCua(s)), s); assert.ok(fs.existsSync(path.join(D, 'skill-khac')), 'không đụng skill khác');
    assert.equal(chay('opalina_cskh', '--kiem').ma, 0); fs.appendFileSync(path.join(D, 'opalina-web-product/references/web-standard.md'), 'x'); r = chay('--kiem'); assert.equal(r.ma, 1); assert.match(r.chu, /opalina-web-product .*LECH TEP/); assert.match(r.chu, /THIẾU: mới đúng 2\/3/);
    assert.equal(chay('--la').ma, 2);
  } finally { fs.rmSync(nha, { recursive: true }); }
});
