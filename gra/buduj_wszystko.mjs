/* Jeden mod ze wszystkim: node gra/buduj_wszystko.mjs
   Sklada gotowe czesci i dodaje tablet przy szybie do zwyklego 787-10. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const TU = path.dirname(fileURLToPath(import.meta.url)), PAK = 'mod787-ulepszony', CEL = path.join(TU, 'paczka', PAK), W = '0.3.1', PROBNE = process.argv.includes('--probne');
for (const b of ['buduj.mjs', 'buduj_wbudowany.mjs', 'buduj_klawisze.mjs', 'buduj_test.mjs']) execFileSync(process.execPath, [path.join(TU, b)]);
fs.rmSync(CEL, { recursive: true, force: true }); const byly = new Set();
(function () { for (const p of PROBNE ? ['mod787-efb-tablet', 'mod787-efb-wbudowany', 'mod787-efb-klawisze', 'mod787-test-samolot'] : ['mod787-efb-wbudowany']) (function idz(d, r) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const a = path.join(d, e.name), q = r ? r + '/' + e.name : e.name; if (!r && /^(ContentInfo|layout\.json|manifest\.json)$/.test(e.name)) continue; if (e.isDirectory()) { idz(a, q); continue; } if (byly.has(q.toLowerCase())) throw Error('dwa razy ten sam plik: ' + q); byly.add(q.toLowerCase()); const c = path.join(CEL, q); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.copyFileSync(a, c); } })(path.join(TU, 'paczka', p), ''); })();
const pisz = (p, d) => { p = path.join(CEL, p); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); };
/* Tablet, klawisze ramki i samoloty TEST tylko z --probne: na 787 z 2020 nie zadzialaly, a przy wczytywaniu TEST A gra sie wywalila (2026-12-28). */
if (PROBNE) {
/* zwykly 787-10: sam tablet przy szybie, bez pomocniczych */
const pelny = fs.readFileSync(path.join(CEL, 'SimObjects/Airplanes/mod787_test_a/attached_objects.cfg'), 'utf8'), k = pelny.indexOf('[SIM_ATTACHMENT.1]'); if (k < 0) throw Error('brak czesci 1');
pisz('SimObjects/Airplanes/Asobo_B787_10/attached_objects.cfg', pelny.slice(0, k));
}
if (fs.existsSync(path.join(CEL, 'html_ui/efb_ui'))) throw Error('w paczce zostala aplikacja do EFB gry');
pisz(`ContentInfo/${PAK}/thumbnail.jpg`, fs.readFileSync(path.join(TU, 'miniatura.jpg')));
const wsz = []; (function idz(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? idz(p) : wsz.push(p); } })(CEL);
const content = wsz.map(p => { const s = fs.statSync(p); return { path: path.relative(CEL, p).split(path.sep).join('/'), size: s.size, date: Number((BigInt(Math.floor(s.mtimeMs)) + 11644473600000n) * 10000n) }; });
pisz('layout.json', JSON.stringify({ content }, null, 2));
pisz('manifest.json', JSON.stringify({ dependencies: [], content_type: 'AIRCRAFT', title: '787-10 Improvement', manufacturer: 'Boeing', creator: 'mod787', package_version: W, minimum_game_version: '1.5.0', export_type: 'Community', builder: 'Microsoft Flight Simulator 2024', package_order_hint: 'MISC', release_notes: { neutral: { LastUpdate: '', OlderHistory: '' } }, total_package_size: String(content.reduce((a, y) => a + y.size, 0)).padStart(20, '0') }, null, 2));
console.log(content.map(y => y.path + ' ' + y.size).join('\n'));
