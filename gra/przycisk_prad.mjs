/* Wlasny przycisk EXT PWR (2026-12-29): ocenione przez uzytkownika i wlozone w 0.9.24 (DZWIGNIE 8-10). Uklad przycisku gry: x w prawo, y od lica w gore, z do gornej krawedzi; wymiary zmierzone na przycisku gry (25,6 x 28,2 mm, okienko 20,4 x 9,8 mm, dno 0,67 mm nizej). */
import { uloz } from './litery_przyciskow.mjs';
const NK = 6;
const obrys = (cx, cz, a, b, r) => { const o = []; for (const [sx, sz, f0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= NK; k++) { const f = (f0 + k / NK) * Math.PI / 2; o.push([cx + sx * (a - r) + Math.cos(f) * r, cz + sz * (b - r) + Math.sin(f) * r]); } return o; };
/* pierscienie [obrys, y]; kazdy pasek ma wlasna normalna, wiec fazki lapia odblask, a sciany zostaja plaskie */
const pas = (c, A, ya, B, yb) => { const n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [[A[i][0], ya, A[i][1]], [A[j][0], ya, A[j][1]], [B[j][0], yb, B[j][1]], [B[i][0], yb, B[i][1]]], u = q[2].map((v, k) => v - q[0][k]), w = q[3].map((v, k) => v - q[1][k]);
    let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...N); if (l < 1e-13) continue; N = N.map(v => -v / l); const o = c.P.length; q.forEach(p => { c.P.push(p); c.N.push(N); c.U.push([0, 0]); }); c.X.push(o, o + 2, o + 1, o, o + 3, o + 2); } };
const pokrywa = (c, A, y) => { const o = c.P.length; A.forEach(([x, z]) => { c.P.push([x, y, z]); c.N.push([0, 1, 0]); c.U.push([0, 0]); }); for (let i = 1; i < A.length - 1; i++) c.X.push(o, o + i + 1, o + i); };
/* plaski przycisk bez okienka: twarz na wysokosci g, dol d, polowki a x b */
export function przyciskPlaski(name, a, b, g, d) {
  const c = { name, mat: 'PRZYCISK', P: [], N: [], U: [], X: [] }, zew = q => obrys(0, 0, a - q, b - q, .0011 - q * .5); pas(c, zew(0), d, zew(0), g - .0006); pas(c, zew(0), g - .0006, zew(.0002), g - .0002); pas(c, zew(.0002), g - .0002, zew(.0007), g); pokrywa(c, zew(.0007), g); return c;
}
/* p = przedrostek nazw; bez napisow = sam korpus (CARGO FIRE ARM, napisy daje dodatki_modelu) */
/* wypelnienie gniazda: nieruchoma ramka na wysokosci panelu, od przycisku do brzegu gniazda, a w gniezdzie wspolnym do polowy odstepu od sasiada. Bez niej wokol przycisku i miedzy parami widac bylo dno gniazda (uzytkownik, 2026-12-29). Wymiary w mm: model/gra24/sufit_przyciski.json */
export function ramka(name, { a, b, ram: [x0, x1, z0, z1], y }) {
  const c = { name, mat: 'PRZYCISK', P: [], N: [], U: [], X: [] }, Z = .0067, A = a / 1000 + .00012, B = b / 1000 + .00012, h = y / 1000, m = q => q / 1000;
  const zew = obrys(m(x1 - x0) / 2, Z + m(z1 - z0) / 2, m(x1 + x0) / 2, m(z1 + z0) / 2, .0009), wew = obrys(0, Z, A, B, .0011); pas(c, zew, h, wew, h); pas(c, wew, h, wew, -.0078); return c;
}
/* a, b = polowki przycisku w metrach: kazdy wypelnia swoje gniazdo */
export function przyciskPrad(p, gora, dol, { a = 12.8, b = 14.1 } = {}) {
  const cz = {}, kaw = (n, mat) => cz[n] = cz[n] || { name: n, mat, P: [], N: [], U: [], X: [] };
  const Z = .0067, k = kaw(`T787_${p}_KORPUS`, 'PRZYCISK'), w = kaw(`T787_${p}_OKNO`, 'OKNO'), zew = d => obrys(0, Z, a / 1000 - d, b / 1000 - d, .0011 - d * .5), okn = d => obrys(0, .0135, .0102 - d, .0049 - d, .0004);
  pas(k, zew(0), -.0080, zew(0), -.0006); pas(k, zew(0), -.0006, zew(.0002), -.0002); pas(k, zew(.0002), -.0002, zew(.0007), 0); pas(k, zew(.0007), 0, okn(-.0003), 0); pas(k, okn(-.0003), 0, okn(0), -.00015); pas(w, okn(0), -.00015, okn(.0002), -.00067); pokrywa(w, okn(.0002), -.00067);
  const napis = (n, t, y, z) => { const c = kaw(n, 'CIEPLY'), H = .0031, { L, w: szer } = uloz(t); for (const l of L) for (const q of l.o) { const o = c.P.length; q.forEach(([a, b]) => { c.P.push([-(l.x + a - szer / 2) * H, y, z + (b - .5) * H]); c.N.push([0, 1, 0]); c.U.push([0, 0]); });
    const [A, B, D] = c.P.slice(o, o + 3), s = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]) > 0; for (let i = 1; i < q.length - 1; i++) c.X.push(...(s ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i])); } };
  if (gora) napis('T787_EP_ON', gora, -.0006, .0135); if (dol) napis('T787_EP_AVAIL', dol, .00006, .0006); /* srodek dolnego pola (uzytkownik, zdjecie 2026-12-29) */ return Object.values(cz);
}
