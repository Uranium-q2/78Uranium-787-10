/* Litery napisow na przyciskach, narysowane przez nas z kresek i lukow. Proporcje, grubosc i odstepy zmierzone 2026-12-29 na dwoch krojach napisow gry:
   gruby (NORM, ARMED, OFF...) i cienki, ciasny (CANCEL). Samej czcionki nie kopiujemy.
   Zwraca wielokaty wypukle w ukladzie: wysokosc litery = 1, poczatek w lewym dolnym rogu. w = szerokosc, l i p = miejsce wolne z lewej i z prawej. */
const GRUBY = { s: .184, w: { A: .89, C: .77, D: .785, E: .53, F: .53, H: .765, I: .187, L: .505, M: 1.055, N: .835, O: .945, P: .6, K: .7, R: .635, S: .6, T: .68, U: .79, V: .87, W: 1.26, B: .62, G: .86, 1: .36, 2: .58, ' ': .24 },
  b: { A: [0, 0], C: [.07, .07], D: [.105, .07], E: [.105, .075], F: [.105, .06], H: [.105, .105], I: [.105, .105], L: [.105, 0], M: [.07, .07], N: [.105, .105], O: [.07, .07], P: [.105, .03], K: [.105, 0], R: [.105, .03], S: [.04, .04], T: [.02, .02], U: [.095, .095], V: [0, 0], W: [0, 0], B: [.105, .045], G: [.07, .09], 1: [.05, .09], 2: [.05, .05], ' ': [0, 0] } };
const CIENKI = { s: .11, w: { C: .73, A: .78, N: .71, E: .44, L: .42 }, b: { C: [0, -.01], A: [-.01, -.015], N: [-.015, .035], E: [.065, .05], L: [.05, 0] } };
export function litera(z, cienki) {
  const K = cienki ? CIENKI : GRUBY, s = K.s, w = K.w[z], o = []; if (!w) throw Error('brak litery ' + z);
  const pr = (x0, y0, x1, y1) => o.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  /* skos: srodki koncow, h = polowa szerokosci w poziomie */
  const sk = (x0, y0, x1, y1, h) => o.push([[x0 - h, y0], [x0 + h, y0], [x1 + h, y1], [x1 - h, y1]]);
  const luk = (cx, cy, rx, ry, a, b, n = 14) => { for (let i = 0; i < n; i++) { const [f, g] = [a + (b - a) * i / n, a + (b - a) * (i + 1) / n].map(q => q * Math.PI / 180), p = (k, r) => [cx + Math.cos(k) * (rx - r), cy + Math.sin(k) * (ry - r)]; o.push([p(f, 0), p(g, 0), p(g, s), p(f, s)]); } };
  const h = s * .56;
  if (z === 'A') { sk(h, 0, w / 2 - s * .06, 1, h); sk(w - h, 0, w / 2 + s * .06, 1, h); pr(w * .2, .19, w * .8, .19 + s * .85); }
  else if (z === 'V') { sk(w / 2, 0, h, 1, h); sk(w / 2, 0, w - h, 1, h); }
  else if (z === 'W') { const g = s * .5, d = (w - 2 * g) / 4; for (const [a, b] of [[1, 0], [1, 2], [3, 2], [3, 4]]) sk(g + d * a, 0, g + d * b, 1, g); }
  else if (z === 'B') { const r = .5 - s * .27, r2 = .5 + s * .27; for (const [y0, y1, x] of [[0, r2, w], [r, 1, w - .035]]) { const q = (y1 - y0) / 2; pr(0, y0, x - q, y0 + s); pr(0, y1 - s, x - q, y1); luk(x - q, y0 + q, q, q, -90, 90, 14); } pr(0, 0, s, 1); }
  else if (z === '1') { pr(w - s, 0, w, 1); sk(s * .5, .74, w - s * .8, .95, s * .5); }
  else if (z === '2') { const r = w / 2; pr(0, 0, w, s); luk(r, 1 - r, r, r, -35, 165, 18); sk(h * .9, s * .7, w - s * .75, 1 - r - .1, h * .95); }
  else if (z === ' ') { /* odstep miedzy wyrazami */ }
  else if (z === 'C') { const r = .5, a = Math.acos((w - r) / r) * 180 / Math.PI; luk(r, .5, r, .5, a, 360 - a, 22); }
  else if (z === 'G') { const r = .5; luk(r, .5, r, .5, 48, 338, 24); pr(w - s, .1, w, .5); pr(w * .56, .5 - s * .85, w, .5); }
  else if (z === 'D') { const r = .48; pr(0, 0, s, 1); pr(0, 0, w - r, s); pr(0, 1 - s, w - r, 1); luk(w - r, .5, r, .5, -90, 90, 18); }
  else if (z === 'E' || z === 'F') { pr(0, 0, s, 1); pr(0, 1 - s, w, 1); pr(0, .5 - s * .46, w, .5 + s * .46); if (z === 'E') pr(0, 0, w, s); }
  else if (z === 'H') { pr(0, 0, s, 1); pr(w - s, 0, w, 1); pr(0, .5 - s * .46, w, .5 + s * .46); }
  else if (z === 'I') pr(0, 0, s, 1);
  else if (z === 'L') { pr(0, 0, s, 1); pr(0, 0, w, s); }
  else if (z === 'M') { const g = s * .5; sk(g, 0, g + .125, 1, g); sk(w - g, 0, w - g - .125, 1, g); sk(w / 2, 0, g + .14, 1, g * .95); sk(w / 2, 0, w - g - .14, 1, g * .95); }
  else if (z === 'N') { const g = s * .62; pr(0, 0, s, 1); pr(w - s, 0, w, 1); sk(w - g, 0, g, 1, g); }
  else if (z === 'O') luk(w / 2, .5, w / 2, .5, 0, 360, 32);
  else if (z === 'P') { const r = .3; pr(0, 0, s, 1); pr(0, 1 - s, .3, 1); pr(0, .4, .3, .4 + s * .85); luk(.3, .7, r, r, -90, 90, 14); }
  else if (z === 'K') { pr(0, 0, s, 1); sk(.2, .5, w - h, 1, h); sk(w - h, 0, .2, .56, h); }
  else if (z === 'R') { const r = .3; pr(0, 0, s, 1); pr(0, 1 - s, .31, 1); pr(0, .4, .31, .4 + s * .85); luk(.31, .7, r, r, -90, 90, 14); sk(w - h, 0, .27, .47, h * 1.05); }
  else if (z === 'T') { pr(0, 1 - s, w, 1); pr(w / 2 - s / 2, 0, w / 2 + s / 2, 1); }
  else if (z === 'U') { const r = w / 2; pr(0, r, s, 1); pr(w - s, r, w, 1); luk(r, r, r, r, 180, 360, 18); }
  else if (z === 'S') { const r = .5 + s / 2, r1 = r / 2; luk(w / 2 + .01, 1 - r1, w / 2 - .03, r1, 28, 268, 18); luk(w / 2, r1, w / 2, r1, -150, 92, 18); }
  return { w, l: K.b[z][0], p: K.b[z][1], o };
}
/* uklada napis; W = szerokosc w wysokosciach liter, dla jednej litery bez marginesow */
export function uloz(tekst, cienki) { let x = 0, p = 0; const L = [...tekst].map((z, i) => { const l = litera(z, cienki); if (i) x += p + l.l; const x0 = x; x += l.w; p = l.p; return { x: x0, o: l.o }; }); return { L, w: x }; }
