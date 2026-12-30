/* Buduje paczke i sprawdza wszystko, co da sie sprawdzic bez gry. node narzedzia/sprawdz.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const K = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), P = path.join(K, 'gra/paczka/mod787-efb-tablet'); let zle = 0;
const wynik = (n, ok, d = '') => { console.log((ok ? 'ok   ' : 'BLAD ') + n + (d ? ': ' + d : '')); if (!ok) zle++; };
const node = (...a) => { const r = spawnSync(process.execPath, a, { cwd: K, encoding: 'utf8' }); return [r.status === 0, (r.status ? r.stderr : r.stdout).trim().split('\n').slice(r.status ? -8 : -1).join('\n')]; };
{ const [ok, d] = node('gra/buduj.mjs'); wynik('budowanie', ok, d); if (!ok) process.exit(1); }
for (const t of fs.readdirSync(path.join(K, 'testy')).filter(f => /\.test\.js$/.test(f))) { const [ok, d] = node('testy/' + t); wynik(t, ok, ok ? '' : d); }
const pliki = []; (function idz(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) idz(p); else pliki.push(path.relative(P, p).replace(/\\/g, '/')); } })(P);
for (const f of pliki.filter(f => f.endsWith('.js'))) { const [ok, d] = node('--check', path.join(P, f)); if (!ok) wynik(f, false, d); }
const L = new Map(JSON.parse(fs.readFileSync(path.join(P, 'layout.json'))).content.map(q => [q.path, q.size])), F = pliki.filter(f => !/^(layout|manifest)\.json$/.test(f));
wynik('layout.json', L.size === F.length && F.every(f => L.get(f) === fs.statSync(path.join(P, f)).size), F.length + ' plikow');
for (const f of pliki.filter(f => f.endsWith('.gltf'))) { const x = path.join(P, f.replace(/\.gltf$/, '.xml')); if (!fs.existsSync(x)) continue; const n = JSON.parse(fs.readFileSync(path.join(P, f))).nodes.map(q => q.name), s = new Set(n), brak = [...fs.readFileSync(x, 'utf8').matchAll(/Node="(\w+)"/g)].map(m => m[1]).filter(q => !s.has(q)); wynik(f, !brak.length && s.size === n.length, brak.length ? 'brak wezlow ' + brak : ''); }
/* siatka bez materialu albo z kilkoma wywala gre przy wczytywaniu (0.9.9) */
for (const f of pliki.filter(f => f.endsWith('.gltf'))) { const j = JSON.parse(fs.readFileSync(path.join(P, f))), M = j.materials || [], A = j.accessors || [], b = [];
  if (j.buffers && j.buffers[0].byteLength !== fs.statSync(path.join(P, path.dirname(f), j.buffers[0].uri)).size) b.push('zly rozmiar bin');
  for (const n of j.nodes) if (n.mesh !== undefined) { const p = (j.meshes[n.mesh] || { primitives: [] }).primitives; if (!p.length || new Set(p.map(q => q.material)).size > 1) b.push(n.name + ' kilka materialow albo brak siatki'); for (const q of p) { if (!M[q.material]) b.push(n.name + ' bez materialu'); if (!A[q.indices] || !A[q.indices].count) b.push(n.name + ' pusta'); } }
  for (const a of j.animations || []) for (const c of a.channels) if (!j.nodes[c.target.node]) b.push(a.name + ' zly wezel');
  wynik('model ' + path.basename(path.dirname(path.dirname(f))), !b.length, b.join(', ')); }
console.log(zle ? `\nBledow: ${zle}` : '\nWszystko dobrze, wersja ' + JSON.parse(fs.readFileSync(path.join(P, 'manifest.json'))).package_version); process.exit(zle ? 1 : 0);
