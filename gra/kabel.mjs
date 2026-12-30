/* Kabel zasilajacy tablet: wtyczka USB-C z boku tabletu, przewod lezacy na konsoli i ladowarka z angielska wtyczka w gniazdku nad schowkiem kapitana. Gniazdko jest w modelu gry (uniwersalne, otwory pasuja do rozstawu 22 mm wtyczki BS 1363: bolec ochronny na dole, wiec przewod wychodzi gora).
   Linia kabla: narzedzia/kabel.py -> model/gra24/kabel.json. Uklad kokpitu gry, wynik wzgledem WEZ. */
import fs from 'node:fs';
const jd = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], od = (a, b) => a.map((x, i) => x - b[i]), il = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), plus = (a, ...w) => a.map((x, i) => w.reduce((s, [v, k]) => s + v[i] * k, x));
export function kabelCzesci(plik, WEZ) {
  const K = JSON.parse(fs.readFileSync(plik, 'utf8')), w = [], cz = (n, mat) => { const c = { name: 'T787_KABEL_' + n, mat, P: [], N: [], U: [], X: [] }; w.push(c); return c; };
  const tr = (c, a, b, d) => { const n = kr(od(c.P[b], c.P[a]), od(c.P[d], c.P[a])); if (Math.hypot(...n) < 1e-12) return; const s = c.N[a].map((x, i) => x + c.N[b][i] + c.N[d][i]); c.X.push(...(il(n, s) > 0 ? [a, b, d] : [a, d, b])); };
  /* rura po linii; r = promien w kazdym punkcie, rama przenoszona bez skrecania */
  const rura = (c, P, r, NU = 10) => { let u = null; P.forEach((p, i) => { const t = jd(od(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)])); u = u || (Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]); u = jd(plus(u, [t, -il(u, t)])); const v = kr(t, u), o = c.P.length;
      for (let k = 0; k < NU; k++) { const f = k / NU * 2 * Math.PI, n = plus([0, 0, 0], [u, Math.cos(f)], [v, Math.sin(f)]); c.P.push(plus(p, [n, r[i]])); c.N.push(n); c.U.push([0, 0]); }
      if (i) for (let k = 0; k < NU; k++) { const m = (k + 1) % NU, a = o - NU; tr(c, a + k, a + m, o + k); tr(c, a + m, o + m, o + k); } }); };
  /* zaokraglony klocek: obrys w osiach a, b wyciagniety wzdluz h; pr = [[wysokosc, zmniejszenie obrysu]] */
  const klocek = (c, S, a, b, h, A, B, R, pr) => { const NN = 6, ob = m => { const q = [], rr = Math.max(R - m, .0002); for (let e = 0; e < 4; e++) for (let k = 0; k <= NN; k++) { const f = (e + k / NN) * Math.PI / 2, sx = [1, -1, -1, 1][e], sy = [1, 1, -1, -1][e]; q.push([sx * (A - m - rr) + rr * Math.cos(f), sy * (B - m - rr) + rr * Math.sin(f), Math.cos(f), Math.sin(f)]); } return q; }, ile = 4 * (NN + 1);
    const wiersz = (hh, m, nh) => { const o = c.P.length; ob(m).forEach(([x, y, nx, ny]) => { c.P.push(plus(S, [a, x], [b, y], [h, hh])); c.N.push(jd(plus([0, 0, 0], [a, nx], [b, ny], [h, nh]))); c.U.push([0, 0]); }); return o; };
    let o = null; pr.forEach(([hh, m], i) => { const p0 = pr[Math.max(i - 1, 0)], p1 = pr[Math.min(i + 1, pr.length - 1)], n = wiersz(hh, m, (p1[1] - p0[1]) / (Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]) || 1) * 1.4); if (o !== null) for (let k = 0; k < ile; k++) { const q = (k + 1) % ile; tr(c, o + k, o + q, n + k); tr(c, o + q, n + q, n + k); } o = n; });
    [[pr[0], -1], [pr[pr.length - 1], 1]].forEach(([[hh, m], z]) => { const s = c.P.length; c.P.push(plus(S, [h, hh])); c.N.push(h.map(x => x * z)); c.U.push([0, 0]); ob(m).forEach(([x, y]) => { c.P.push(plus(S, [a, x], [b, y], [h, hh])); c.N.push(h.map(q => q * z)); c.U.push([0, 0]); }); for (let k = 0; k < ile; k++) tr(c, s, s + 1 + k, s + 1 + (k + 1) % ile); }); };
  const R = .0019, L = K.linia, { port, bok, dol, przod } = K.tablet, { srodek, kabina, gora } = K.gniazdko;
  rura(cz('PRZEWOD', 'GPU_GUMA'), L, L.map(() => R));
  /* katowa wtyczka USB-C: metalowa koncowka w tablecie, obudowa 10 x 6 mm wzdluz krawedzi, gumowa odgietka */
  klocek(cz('USB_METAL', 'METAL'), port, dol, przod, bok, .0042, .0013, .0013, [[-.0005, 0], [.0012, 0]]);
  const ub = cz('USB_TABLET', 'GPU_GUMA'), us = plus(port, [bok, .0055]); klocek(ub, us, bok, przod, dol, .0045, .003, .002, [[-.006, .0008], [-.0052, 0], [.0125, 0], [.0133, .0008]]); rura(ub, [.0125, .014, .02, .0235, .024].map(k => plus(us, [dol, k])), [.0028, .0028, .0024, .0022, .0019]);
  /* ladowarka: 50 x 49 mm, 28 mm od sciany, uskok przy scianie jak we wtyczce; dol siega 9 mm pod bolec ochronny */
  const sz = kr(gora, kabina), sr = plus(srodek, [gora, -.001]);
  klocek(cz('LADOWARKA', 'GPU_CIEMNY'), sr, sz, gora, kabina, .025, .0245, .006, [[.0002, .0012], [.0062, .0012], [.0064, .0002], [.0068, 0], [.0262, 0], [.0274, .0006], [.028, .0018]]);
  const lg = plus(srodek, [gora, .0235], [kabina, .016]); klocek(cz('USB_METAL_2', 'METAL'), lg, sz, kabina, gora, .0045, .0016, .0016, [[-.0005, 0], [.0015, 0]]);
  const lb = cz('USB_LADOWARKA', 'GPU_GUMA'); klocek(lb, lg, sz, kabina, gora, .0055, .0033, .0025, [[.0012, .0006], [.0018, 0], [.0185, 0], [.0193, .0008]]); rura(lb, [.0185, .02, .027, .031, .0315].map(k => plus(lg, [gora, k])), [.003, .003, .0025, .0022, .0019]);
  for (const c of w) c.P = c.P.map(p => od(p, WEZ)); return w;
}
