/* mapa trasy z samolotem: tablet i wbudowany EFB */
const a = require('assert'); require('../efb/js/mapa.js');
const T = [{ id: 'EDDM', lat: 48.35, lon: 11.79 }, { id: 'SRODEK', lat: 52, lon: -20 }, { id: 'KJFK', lat: 40.64, lon: -73.78 }], S = { lat: 48.35, lon: 11.79, kurs: 84 };
const rys = (k, o) => { o = Object.assign({ w: 632, h: 736, i: 0, z: 1 }, o); const s = MAPA(k, o); a(!/NaN|Infinity|undefined/.test(s), s.match(/.{30}(NaN|Infinity|undefined)/)); return { s, o, sam: (/class="sam" transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)/.exec(s) || []).slice(1).map(Number), tor: /class="tor" d="([^"]*)"/.exec(s)[1] }; };
a(!rys(T, {}).sam.length, 'bez pozycji nie ma samolotu');
for (const z of [1, 4, 16, 64]) for (const za of [true, false]) { const r = rys(T, { z, za, sam: S, i: 2 }); if (z > 1 && za) a.deepStrictEqual(r.sam.slice(0, 2), [316, 368], 'samolot na srodku'); if (za) a(r.tor.length, 'trasa widoczna przy z=' + z); }
/* samolot stoi na pierwszym punkcie, kurs 84 */
{ const r = rys(T, { sam: S }), p = /data-map="0"[^>]*><circle class="cel" cx="([-\d.]+)" cy="([-\d.]+)"/.exec(r.s); a(Math.abs(r.sam[0] - p[1]) < 1 && Math.abs(r.sam[1] - p[2]) < 1); }
/* bez planu: samolot na srodku, 600 mil, polnoc w gore */
{ const r = rys([], { sam: S, za: true }); a.deepStrictEqual(r.sam.slice(0, 2), [316, 368]); a(Math.abs(r.sam[2] - 84) < 0.5, r.sam[2]); a(Math.abs(r.o.nm - 600) < 1); a.strictEqual(r.tor, ''); a((/class="siatka" d="([^"]*)"/.exec(r.s)[1].match(/M/g) || []).length > 8, 'siatka co stopien'); }
/* w polowie dlugiego odcinka samolot lezacy na kole wielkim lezy na linii trasy */
{ const R = Math.PI / 180, w = q => [Math.cos(q.lat * R) * Math.cos(q.lon * R), Math.cos(q.lat * R) * Math.sin(q.lon * R), Math.sin(q.lat * R)], m = w(T[1]).map((x, i) => x + w(T[2])[i]);
  const r = rys(T, { z: 16, za: true, sam: { lat: Math.atan2(m[2], Math.hypot(m[0], m[1])) / R, lon: Math.atan2(m[1], m[0]) / R, kurs: 260 } }), pk = r.tor.split(/[ML]/).filter(Boolean).map(x => x.split(' ').map(Number)); let naj = 1e9;
  for (let i = 1; i < pk.length; i++) { const [x, y] = pk[i - 1], dx = pk[i][0] - x, dy = pk[i][1] - y, t = Math.max(0, Math.min(1, ((316 - x) * dx + (368 - y) * dy) / (dx * dx + dy * dy || 1))); naj = Math.min(naj, Math.hypot(x + dx * t - 316, y + dy * t - 368)); } a(naj < 2, 'odleglosc od trasy ' + naj); }
for (const q of [{ lat: -33, lon: 179.9, kurs: 10 }, { lat: 88, lon: 0, kurs: 0 }, { lat: 0.5, lon: -0.2, kurs: 359 }]) for (const z of [1, 8, 64]) rys([], { sam: q, z, za: true });
const t0 = process.hrtime(); for (let i = 0; i < 50; i++) rys(T, { sam: S }); const d = process.hrtime(t0); a(d[0] * 1e3 + d[1] / 1e6 < 1500, 'za wolno');
/* samolot daleko od trasy: zawsze widac i jego, i kawalek trasy */
for (const q of [{ lat: 35, lon: 10, kurs: 200 }, { lat: 20, lon: -60, kurs: 5 }]) for (const z of [1, 4, 64]) for (const za of [true, false]) { const r = rys(T, { sam: q, z, za, i: 0 }); a(+r.sam[0] >= 24 && +r.sam[0] <= 608 && +r.sam[1] >= 24 && +r.sam[1] <= 712, 'samolot w oknie'); a(r.tor.length > 5, 'trasa widoczna ' + z); if (z === 1) a(!/poza/.test(r.s)); }
a(/class="poza"/.test(rys(T, { sam: S, z: 64, za: false, i: 2 }).s), 'poza oknem: pusty symbol');
console.log('mapa: wszystko ok');
