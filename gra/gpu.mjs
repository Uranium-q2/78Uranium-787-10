/* Agregat pradu z ziemi (GPU) przy samolocie i dwa kable do przednich gniazd.
   Zrodlo: Boeing 787 Airplane Characteristics, Rev Q. 5.4.6 (787-10): dwa przednie gniazda 5,9 m za nosem, 1,4 m w lewo od osi, do 2,5 m nad ziemia; trzecie 36,4 m za nosem. 5.1.3: agregaty stoja z przodu po PRAWEJ, bo po lewej jest rekaw.
   Model gry ma klapke gniazd (Door_Ground_Connector) dokladnie w tym miejscu: x 1,40, y -1,78, z 22,56; lewa strona = +x. */
import { uloz } from './litery_przyciskow.mjs';
export const gpuCzesci = () => {
  const w = {}, cz = (n, mat) => w[n] || (w[n] = { name: 'T787_GPU_' + n, mat, P: [], N: [], U: [], X: [] });
  const ziemia = z => -4.445 + z * .0114; /* wysokosc ziemi w ukladzie samolotu, zmierzona na postoju; zgadza sie z oponami */
  const C = [-6.6, 29.6], A = -.42, ca = Math.cos(A), sa = Math.sin(A);
  /* uklad agregatu: a = wzdluz (dodatnie w strone samolotu), y = nad ziemia, b = w bok */
  const T = (a, y, b) => { const x = C[0] + a * ca - b * sa, z = C[1] + a * sa + b * ca; return [x, ziemia(z) + y, z]; }, K = (a, y, b) => [a * ca - b * sa, y, a * sa + b * ca];
  const plat = (c, pk, n) => { const o = c.P.length, [p, q, r] = pk, u = q.map((v, i) => v - p[i]), v = r.map((e, i) => e - p[i]), zg = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0; pk.forEach(e => { c.P.push(e); c.N.push(n); c.U.push([0, 0]); }); for (let i = 1; i < pk.length - 1; i++) c.X.push(...(zg ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i])); };
  const skrz = (c, [a0, y0, b0], [a1, y1, b1], f = 0) => { /* f = sciecie gornych krawedzi */
    const pr = [[b0, y0], [b1, y0], [b1, y1 - f], [b1 - f, y1], [b0 + f, y1], [b0, y1 - f]].filter((p, i, t) => !i || p[0] !== t[i - 1][0] || p[1] !== t[i - 1][1]), sb = (b0 + b1) / 2, sy = (y0 + y1) / 2;
    pr.forEach((p, i) => { const q = pr[(i + 1) % pr.length]; let nb = q[1] - p[1], ny = -(q[0] - p[0]); const l = Math.hypot(nb, ny); if (l < 1e-6) return; nb /= l; ny /= l; if (nb * ((p[0] + q[0]) / 2 - sb) + ny * ((p[1] + q[1]) / 2 - sy) < 0) { nb = -nb; ny = -ny; } plat(c, [T(a0, p[1], p[0]), T(a1, p[1], p[0]), T(a1, q[1], q[0]), T(a0, q[1], q[0])], K(0, ny, nb)); });
    plat(c, pr.map(p => T(a0, p[1], p[0])), K(-1, 0, 0)); plat(c, pr.map(p => T(a1, p[1], p[0])), K(1, 0, 0)); };
  /* Wyglad ze zdjec prawdziwych agregatow (Wikimedia Commons, Category:Ground power units: Luxair 101 i 102, ILA 2008 PD 183), gabaryty typowe dla 90-180 kVA: 3,3 x 1,88 x 1,77 m. Bez marki. Uklad lokalny [a, y, b]. */
  const HA = 1.60, HB = .90, Y0 = .70, YB = 1.60, PI2 = Math.PI * 2, oc = cz('OCYNK', 'GPU_OCYNK'), cze = cz('CZERWONY', 'GPU_CZERWONY'), pom = cz('POMARANCZ', 'GPU_POMARANCZ'), kor = cz('KORPUS', 'GPU_BIALY'), ram = cz('RAMA', 'GPU_CIEMNY'), gum = cz('GUMA', 'GPU_GUMA'), zo = cz('ZOLTY', 'GPU_ZOLTY'), ekr = cz('EKRAN', 'GPU_EKRAN'), kab = cz('KABEL', 'GPU_GUMA'), zw = cz('ZWOJ', 'GPU_GUMA');
  const TT = q => T(q[0], q[1], q[2]), KK = q => { const l = Math.hypot(...q) || 1; return K(q[0] / l, q[1] / l, q[2] / l); }, pl = (c, pk, n) => plat(c, pk.map(TT), KK(n));
  const tr3 = (c, i, j, k) => { const [E, F, G] = [c.P[i], c.P[j], c.P[k]], u = F.map((v, m) => v - E[m]), v = G.map((e, m) => e - E[m]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], N = c.N[i].map((x, m) => x + c.N[j][m] + c.N[k][m]); if (Math.hypot(...n) < 1e-10) return; c.X.push(...(n[0] * N[0] + n[1] * N[1] + n[2] * N[2] > 0 ? [i, j, k] : [i, k, j])); };
  const siatka = (c, wiersze, petla, swiat) => { const o = c.P.length, n = wiersze[0].length; wiersze.forEach(w => w.forEach(([p, q]) => { c.P.push(swiat ? p : TT(p)); c.N.push(swiat ? q : KK(q)); c.U.push([0, 0]); })); for (let r = 0; r < wiersze.length - 1; r++) for (let i = 0; i < (petla ? n : n - 1); i++) { const j = (i + 1) % n; tr3(c, o + r * n + i, o + r * n + j, o + (r + 1) * n + i); tr3(c, o + r * n + j, o + (r + 1) * n + j, o + (r + 1) * n + i); } };
  /* bryla obrotowa: srodek O, os 0/1/2, profil [wzdluz osi, promien] */
  const obr = (c, O, os, PR, NU = 28) => { const u = (os + 1) % 3, v = (os + 2) % 3; for (let i = 0; i < PR.length - 1; i++) { const [d0, r0] = PR[i], [d1, r1] = PR[i + 1], l = Math.hypot(d1 - d0, r1 - r0) || 1, nr = (d1 - d0) / l, nd = -(r1 - r0) / l; siatka(c, [[d0, r0], [d1, r1]].map(([d, r]) => Array.from({ length: NU }, (_, k) => { const f = k / NU * PI2, p = [...O], n = [0, 0, 0]; p[os] += d; p[u] += Math.cos(f) * r; p[v] += Math.sin(f) * r; n[os] = nd; n[u] = Math.cos(f) * nr; n[v] = Math.sin(f) * nr; return [p, n]; })), true); } };
  /* rura po punktach */
  const rura = (c, tor, r, NU = 10, swiat = false) => { let u0 = null; siatka(c, tor.map((p, i) => { const q = tor[Math.min(tor.length - 1, i + 1)], z = tor[Math.max(0, i - 1)]; let d = q.map((v, k) => v - z[k]); const l = Math.hypot(...d); d = d.map(v => v / l); let h = u0 || (Math.abs(d[1]) > .9 ? [0, 0, 1] : [0, 1, 0]); const s = h.reduce((a, x, k) => a + x * d[k], 0); h = h.map((x, k) => x - d[k] * s); const lh = Math.hypot(...h); h = u0 = h.map(x => x / lh); const w = [d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]]; return Array.from({ length: NU }, (_, k) => { const f = k / NU * PI2, n = h.map((x, m) => x * Math.cos(f) + w[m] * Math.sin(f)); return [p.map((x, m) => x + n[m] * r), n]; }); }), true, swiat); };
  /* bryla ze stosu zaokraglonych prostokatow: [y, wciecie, kat normalnej w gore] */
  const stos = (c, A, B, R, PR, a0 = 0, [da, db] = [0, 0]) => { const NK = 6, ob = w => { const o = [], r = Math.max(.012, R - w * .5); for (const [sa, sb, f0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= NK; k++) { const f = (f0 + k / NK) * Math.PI / 2; o.push([a0 + da + sa * (A - w - r) + Math.cos(f) * r, db + sb * (B - w - r) + Math.sin(f) * r, Math.cos(f), Math.sin(f)]); } return o; };
    siatka(c, PR.map(([y, w, f]) => ob(w).map(([a, b, na, nb]) => [[a, y, b], [na * Math.cos(f), Math.sin(f), nb * Math.cos(f)]])), true); const g = PR[PR.length - 1], d = PR[0]; pl(c, ob(g[1]).map(q => [q[0], g[0], q[1]]), [0, 1, 0]); pl(c, ob(d[1]).map(q => [q[0], d[0], q[1]]), [0, -1, 0]); };
  const kl = (c, a, b, f = 0) => { /* klocek w ukladzie lokalnym */ skrz(c, [a[0], a[1], a[2]], [b[0], b[1], b[2]], f); };
  /* sciany pochylone do srodka: bok s albo czolo e; u = wspolrzedna wzdluz sciany */
  const ZB = .075, wc = y => (y - Y0) / (YB - Y0) * ZB, sc = (cz, s) => (u, y, out) => cz ? [s * (HA - wc(y) + out), y, u] : [u, y, s * (HB - wc(y) + out)], nsc = (cz, s) => cz ? [s, ZB / (YB - Y0), 0] : [0, ZB / (YB - Y0), s];
  const plyta = (c, F, N, u0, u1, y0, y1, out, gl = .012) => { const q = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], os = N[2] ? 0 : 2; pl(c, q.map(e => F(...e, out)), N); q.forEach((e, i) => { const g = q[(i + 1) % 4], n = [0, 0, 0]; if (i % 2) n[os] = i === 1 ? 1 : -1; else n[1] = i ? 1 : -1; if (os === 2 || os === 0) pl(c, [F(...e, out), F(...g, out), F(...g, out - gl), F(...e, out - gl)], n); }); };
  const ramka = (c, F, N, u0, u1, y0, y1, g, out, gl) => { plyta(c, F, N, u0, u1, y0, y0 + g, out, gl); plyta(c, F, N, u0, u1, y1 - g, y1, out, gl); plyta(c, F, N, u0, u0 + g, y0 + g, y1 - g, out, gl); plyta(c, F, N, u1 - g, u1, y0 + g, y1 - g, out, gl); };
  /* zaluzja: ciemne tlo i pochylone listwy */
  const zaluzja = (F, N, u0, u1, y0, y1, ile) => { plyta(ram, F, N, u0, u1, y0, y1, .002); ramka(kor, F, N, u0 - .025, u1 + .025, y0 - .025, y1 + .025, .025, .014); const k = (y1 - y0) / ile, os = N[2] ? 0 : 2; for (let i = 0; i < ile; i++) { const a = y0 + i * k + .004, g = a + k * .62, p = (u, y, o) => F(u, y, o); pl(kor, [p(u0, a, .030), p(u1, a, .030), p(u1, g, .004), p(u0, g, .004)], [N[0] * (g - a), .026, N[2] * (g - a)]); pl(kor, [p(u0, a, .030), p(u1, a, .030), p(u1, a, .004), p(u0, a, .004)], [0, -1, 0]); for (const [u, s] of [[u0, -1], [u1, 1]]) { const n = [0, 0, 0]; n[os] = s; pl(kor, [p(u, a, .030), p(u, g, .004), p(u, a, .004)], n); } } };

  /* obudowa: lekko pochylone sciany, duzy promien przy dachu */
  { const R = .11, PR = [[Y0, 0, 0], [YB, ZB, 0]]; for (let k = 1; k <= 6; k++) { const f = k / 6 * Math.PI / 2; PR.push([YB + Math.sin(f) * R, ZB + (1 - Math.cos(f)) * R, f]); } stos(kor, HA, HB, .10, PR); }
  /* taca z ocynku: burta naokolo, nizej skosne boki, pod spodem rama */
  stos(oc, HA + .06, HB + .04, .05, [[.52, .02, 0], [.70, 0, 0]]); stos(oc, .92, HB + .02, .05, [[.36, .16, -.5], [.52, .0, -.5]]); kl(ram, [-1.62, .40, -.42], [1.62, .52, -.30]); kl(ram, [-1.62, .40, .30], [1.62, .52, .42]);
  stos(oc, HA + .075, HB + .055, .055, [[.672, 0, 0], [.704, 0, 0]]);
  /* osie, kola: opona z zaokraglonym barkiem i rowkami, wglebiona felga, piasta, sruby; blotniki */
  const RK = .305, OSIE = [-1.18, 1.18]; for (const a of OSIE) { kl(ram, [a - .045, RK - .045, -.66], [a + .045, RK + .045, .66]); for (const s of [-1, 1]) { const O = [a, RK, s * .74], m = q => q.map(([d, r]) => [s * d, r]);
      const op = m([[-.09, .17], [-.10, .20], [-.10, .255], [-.088, .285], [-.066, .302], [-.036, RK], [-.034, .294], [-.028, .294], [-.026, RK], [.026, RK], [.028, .294], [.034, .294], [.036, RK], [.066, .302], [.088, .285], [.10, .255], [.10, .20], [.09, .17]]); obr(gum, O, 2, s > 0 ? op : op.slice().reverse(), 36);
      const fe = m([[.09, .172], [.094, .158], [.05, .146], [.036, .075], [.062, .062], [.075, .045], [.082, 0]]); obr(oc, O, 2, s > 0 ? fe : fe.slice().reverse(), 28); const ty = m([[-.05, 0], [-.05, .172]]); obr(ram, O, 2, s > 0 ? ty : ty.slice().reverse(), 20);
      for (let k = 0; k < 5; k++) { const f = k / 5 * PI2 + .3, sr = m([[.034, .011], [.054, .011], [.056, 0]]); obr(ram, [a + Math.cos(f) * .102, RK + Math.sin(f) * .102, s * .74], 2, s > 0 ? sr : sr.slice().reverse(), 6); } } }
  kl(ram, [-1.40, .33, -.34], [-.96, .41, .34]);
  /* dyszel zlozony do gory (stoi przy samolocie), z uchem i sprezyna */
  { const b0 = .38, x = -(HA + .17); kl(ram, [x + .02, .40, b0 - .10], [-1.5, .47, b0 + .10]); kl(ram, [x - .03, .34, b0 - .035], [x + .03, 1.36, b0 + .035]); for (const s of [-1, 1]) kl(ram, [x - .05, .34, b0 + s * .05 - .012], [x + .05, .56, b0 + s * .05 + .012]); obr(oc, [x, .44, b0], 2, [[-.08, 0], [-.08, .022], [.08, .022], [.08, 0]], 12);
    rura(ram, Array.from({ length: 25 }, (_, k) => [x, 1.43 + Math.sin(k / 24 * PI2) * .06, b0 + Math.cos(k / 24 * PI2) * .06]), .017); kl(zo, [x - .031, 1.10, b0 - .036], [x + .031, 1.24, b0 + .036]); }
  /* czolo od dyszla: wielka zaluzja chlodnicy, skrzynka na gasnice, swiatla odblaskowe */
  { const F = sc(1, -1), N = nsc(1, -1); zaluzja(F, N, -.70, .22, .92, 1.52, 11); for (const s of [-1, 1]) plyta(pom, F, N, s * .80 - .035, s * .80 + .035, .78, .83, .008);
    const x = -(HA + .035); stos(cze, .075, .125, .03, [[.84, .012, 0], [.86, 0, 0], [1.42, 0, 0], [1.44, .012, .8]], x - .02); }
  { const x = -(HA + .055); for (const y of [.98, 1.28]) kl(ram, [x - .078, y, .125 - .02], [x - .03, y + .05, .14]); }
  /* boki: z jednej strony pulpit w szybie, z drugiej drzwi; szwy, zamki, zawiasy, zaluzje, odblaski, pasy ostrzegawcze */
  for (const s of [-1, 1]) { const F = sc(0, s), N = nsc(0, s), szew = (u, a, b) => plyta(ram, F, N, u - .004, u + .004, a, b, .0015), poz = (y, a, b) => plyta(ram, F, N, a, b, y - .004, y + .004, .0015);
    for (const u of [-.62, .30, 1.22]) szew(u, .74, 1.60); poz(.74, -.62, 1.22); poz(1.60, -.62, 1.22);
    for (const u of [.20, -.52]) { plyta(ram, F, N, u - .045, u + .045, 1.12, 1.21, .003); plyta(oc, F, N, u - .032, u + .032, 1.145, 1.17, .016); } for (const u of [-.50, .18, .42, 1.10]) plyta(oc, F, N, u - .035, u + .035, 1.588, 1.612, .012);
    zaluzja(F, N, -1.36, -.74, .86, 1.44, 10); for (const u of [-1.46, 1.46]) plyta(pom, F, N, u - .045, u + .045, .765, .805, .008);
    if (s > 0) { /* pulpit: rama, ciemne wnetrze, ekran, liczniki, przyciski, grzybek awaryjny */
      plyta(ram, F, N, .44, 1.08, .98, 1.50, .003); ramka(oc, F, N, .42, 1.10, .96, 1.52, .022, .018); plyta(ekr, F, N, .50, .74, 1.30, 1.44, .010); for (let i = 0; i < 3; i++) { plyta(kor, F, N, .79 + i * .088, .855 + i * .088, 1.355, 1.44, .009); plyta(ram, F, N, .82 + i * .088, .826 + i * .088, 1.375, 1.425, .011); }
      for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) plyta(k ? oc : i % 3 ? kor : cze, F, N, .52 + i * .075, .552 + i * .075, 1.12 + k * .085, 1.152 + k * .085, .012); const e = F(1.02, 1.09, 0); plyta(zo, F, N, .975, 1.065, 1.045, 1.135, .012); obr(cze, [e[0], e[1], e[2]], 2, [[.010, .012], [.022, .012], [.022, .028], [.034, .026], [.040, 0]], 18); }
    else { plyta(oc, F, N, .52, 1.0, .86, 1.0, .004); plyta(ram, F, N, .60, .92, 1.24, 1.50, .003); ramka(kor, F, N, .575, .945, 1.215, 1.525, .025, .012); for (let i = 0; i < 9; i++) plyta(oc, F, N, .60, .92, 1.262 + i * .026, 1.268 + i * .026, .006); }
    /* bialo-czerwone pasy na rogach tacy */
    for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const u = e > 0 ? 1.28 + i * .05 : -1.58 + i * .05, z = s * (HB + .0405), p = (x, y) => [x, y, z - s * .02 * (.67 - y) / .18 + s * .0015]; pl(i % 2 ? kor : cze, [p(u, .54), p(u + .05, .54), p(u + .08, .665), p(u + .03, .665)], [0, 0, s]); }
    /* uchwyty do podnoszenia na dachu */
    for (const u of [-1.0, 1.0]) rura(oc, [[u - .05, 1.69, s * .66], [u - .045, 1.75, s * .66], [u - .02, 1.775, s * .66], [u + .02, 1.775, s * .66], [u + .045, 1.75, s * .66], [u + .05, 1.69, s * .66]], .009, 8); }
  /* niebieski pas, gumowe narozniki tacy, blotniki, zolta tabliczka ostrzegawcza z blyskawica */
  { const nie = cz('NIEBIESKI', 'GPU_NIEBIESKI'); for (const s of [-1, 1]) { const F = sc(0, s), N = nsc(0, s); plyta(nie, F, N, -1.39, 1.39, .772, .826, .001); plyta(zo, F, N, -.09, .05, .90, 1.02, .003); pl(ram, [F(-.012, 1.005, .004), F(-.045, .955, .004), F(-.022, .955, .004), F(.008, 1.005, .004)], N); pl(ram, [F(-.022, .968, .004), F(.005, .968, .004), F(-.035, .915, .004)], N); }
    for (const e of [-1, 1]) for (const s of [-1, 1]) { stos(gum, .05, .05, .03, [[.60, .008, 0], [.61, 0, 0], [.69, 0, 0], [.70, .008, 0]], 0, [e * (HA + .055), s * (HB + .035)]); } }
  /* numer boczny */
  { const { L, w: sze } = uloz('GPU 12'), H = .13; for (const s of [-1, 1]) { const F = sc(0, s), N = nsc(0, s); for (const l of L) for (const q of l.o) pl(ram, q.map(([x, y]) => F(-.16 + s * (l.x + x - sze / 2) * H, 1.42 + (y - .5) * H, .0035)), N); } }
  /* dach: krata chlodnicy, komin z klapka, kogut, wlew paliwa */
  { const y = YB + .11; kl(ram, [-1.30, y - .004, -.48], [-.62, y + .004, .48]); for (let i = 0; i <= 16; i++) kl(oc, [-1.30 + i * .0425 - .003, y, -.48], [-1.30 + i * .0425 + .003, y + .013, .48]); for (const b of [-.48, 0, .48]) kl(oc, [-1.31, y, b - .008], [-.61, y + .016, b + .008]);
    obr(oc, [.06, y, .46], 1, [[0, .075], [.012, .075], [.014, .048], [.15, .048], [.15, .040], [.09, .040]], 20); pl(ram, Array.from({ length: 16 }, (_, k) => [.06 + Math.cos(k / 16 * PI2) * .04, y + .092, .46 + Math.sin(k / 16 * PI2) * .04]), [0, 1, 0]); kl(oc, [.005, y + .165, .405], [.12, y + .170, .515]); kl(oc, [.108, y + .145, .445], [.122, y + .168, .475]);
    obr(ram, [1.18, y, -.52], 1, [[0, .062], [.022, .062], [.026, .05]], 20); obr(pom, [1.18, y + .026, -.52], 1, [[0, .05], [.055, .047], [.078, .036], [.088, .015], [.089, 0]], 22); obr(ram, [.70, y, -.50], 1, [[0, .045], [.03, .045], [.03, 0]], 16); }
  /* czolo od samolotu: gniazda kabli, stopien z kraty, hak na kable */
  { const F = sc(1, 1), N = nsc(1, 1); zaluzja(F, N, -.62, .62, 1.16, 1.50, 7); for (const b of [-.24, .24]) { plyta(ram, F, N, b - .13, b + .13, .76, 1.02, .02); obr(ram, [HA + .01, .87, b], 0, [[0, .062], [.05, .055], [.052, .034]], 18); } for (const s of [-1, 1]) { plyta(cze, F, N, s * .78 - .035, s * .78 + .035, .80, .87, .010); rura(oc, [[HA - .04, 1.08, s * .70], [HA + .10, 1.07, s * .70], [HA + .15, 1.10, s * .70], [HA + .16, 1.16, s * .70]], .012, 8); }
    for (let i = 0; i < 9; i++) kl(oc, [HA + .07 + i * .035, .545, -.70], [HA + .078 + i * .035, .57, .70]); for (const b of [-.70, 0, .70]) kl(oc, [HA + .05, .545, b - .01], [HA + .37, .575, b + .01]); kl(zo, [HA + .355, .54, -.71], [HA + .37, .58, .71]); }
  /* zwiniete kable wisza na hakach tylko dopoki agregat nie jest podlaczony */
  for (const s of [-1, 1]) for (let q = 0; q < 4; q++) { const N = 56, dl = [.160, .145, .168, .152][q], sz = [.135, .15, .12, .14][q], x = HA + .062 + q * .034; rura(zw, Array.from({ length: N + 1 }, (_, i) => { const f = i / N * PI2, g = (1 - Math.cos(f)) / 2; return [x + .01 * Math.sin(f), 1.085 - 2 * dl * g, s * .70 + Math.sin(f) * sz * (.55 + .45 * g) + (q - 1.5) * .008]; }), .026, 10); }
  /* kliny pod kolem */
  for (const e of [-1, 1]) { const x = 1.18 + e * .30, p = [[x - e * .06, .005], [x + e * .12, .005], [x + e * .10, .05], [x - e * .02, .13]]; for (const [b, n] of [[.64, -1], [.84, 1]]) pl(zo, p.map(q => [q[0], q[1], b]), [0, 0, n]); p.forEach((q, i) => { const g = p[(i + 1) % 4], n = [g[1] - q[1], -(g[0] - q[0]), 0], mx = (q[0] + g[0]) / 2 - (x + e * .03), my = (q[1] + g[1]) / 2 - .045; pl(zo, [[...q, .64], [...g, .64], [...g, .84], [...q, .84]], n[0] * mx + n[1] * my < 0 ? n.map(v => -v) : n); }); }
  /* dwa kable: od agregatu po ziemi, za przednim kolem, w gore do klapki po lewej */
  for (const s of [-1, 1]) { const r = .032, g = (x, z) => [x, ziemia(z) + r, z], S = T(1.64, .87, s * .24), S1 = T(1.98, .70, s * .24), S2 = T(2.32, r, s * .2), d = s * .09;
    const pk = [S, S1, S2, g(-3.3 + d, 26.6 + d), g(-1.75 + d, 24.3 - d), g(-.95 + d, 22.7 + d), g(.1, 21.75 + d), g(1.0, 21.85 + d), [1.36, ziemia(22.2) + .16, 22.25 + d * .8], [1.42, -3.2, 22.5 + d * .8], [1.42, -2.25, 22.56 + d * .8], [1.42, -1.92, 22.56 + d * .8]], tor = [];
    for (let i = 0; i < pk.length - 1; i++) { const a = pk[Math.max(0, i - 1)], b = pk[i], c = pk[i + 1], e = pk[Math.min(pk.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10, p = [0, 1, 2].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + e[m]) * t * t * t)); p[1] = Math.max(p[1], ziemia(p[2]) + r); tor.push(p); } } tor.push(pk[pk.length - 1]);
    rura(kab, tor, r, 10, true);
    /* wtyczka: gumowy korpus (owal), zolta opaska i uchwyt; wchodzi w gniazdo na y -1,78 */
    const zz = 22.56 + d * .8, xs = 1.42, wt = cz('WTYCZKI', 'GPU_ZOLTY'), owal = (c, PR) => { for (let i = 0; i < PR.length - 1; i++) { const [y0, r0] = PR[i], [y1, r1] = PR[i + 1], l = Math.hypot(y1 - y0, r1 - r0), nr = (y1 - y0) / l, ny = (r0 - r1) / l; siatka(c, [[y0, r0], [y1, r1]].map(([y, r]) => Array.from({ length: 24 }, (_, k) => { const f = k / 24 * PI2, cx = Math.cos(f), cy = Math.sin(f), m = Math.hypot(cx, cy / .72), n = [cx / m * nr, ny, cy / .72 / m * nr]; return [[xs + cx * r, y, zz + cy * r * .72], n]; })), true, true); } };
    owal(kab, [[-2.10, .033], [-2.06, .040], [-2.02, .058], [-1.99, .064], [-1.80, .064], [-1.785, .058], [-1.77, .058]]); owal(wt, [[-1.90, .0641], [-1.90, .0665], [-1.865, .0665], [-1.865, .0641]]);
    rura(kab, [[xs - .055, -1.985, zz], [xs - .10, -1.975, zz], [xs - .118, -1.95, zz], [xs - .118, -1.86, zz], [xs - .10, -1.835, zz], [xs - .055, -1.825, zz]], .011, 8, true); }
  /* UV: rzut z szesciu stron na jedna teksture 4,2 x 8,4 m (narzedzia/tekstury_modeli.py uzywa tego samego ukladu); kable, gumy i swiatla zostaja bez tekstury */
  for (const c of Object.values(w)) { if (!TEKST_GPU.includes(c.mat)) continue; const P = [], N = [], U = [], X = [], m = new Map();
    for (let i = 0; i < c.X.length; i += 3) { const t = [c.X[i], c.X[i + 1], c.X[i + 2]], s = [0, 1, 2].map(k => t.reduce((q, j) => q + c.N[j][k], 0)), n = [s[0] * ca + s[2] * sa, s[1], -s[0] * sa + s[2] * ca], a = n.map(Math.abs), r = a[1] > a[0] && a[1] > a[2] ? (n[1] > 0 ? 2 : 5) : a[2] >= a[0] ? (n[2] > 0 ? 0 : 1) : (n[0] > 0 ? 3 : 4);
      for (const j of t) { const k = j + '|' + r; if (!m.has(k)) { const [x, y, z] = c.P[j], dx = x - C[0], dz = z - C[1]; m.set(k, P.length); P.push(c.P[j]); N.push(c.N[j]); U.push(uvGpu(r, dx * ca + dz * sa, y - ziemia(z), -dx * sa + dz * ca)); } X.push(m.get(k)); } }
    Object.assign(c, { P, N, U, X }); }
  return Object.values(w);
};
export const TEKST_GPU = ['GPU_BIALY', 'GPU_CIEMNY', 'GPU_OCYNK', 'GPU_ZOLTY', 'GPU_CZERWONY', 'GPU_NIEBIESKI'];
/* rzut: 0 bok +b, 1 bok -b, 2 dach, 3 czolo +a, 4 czolo -a, 5 spod; metry -> UV */
const uvGpu = (r, a, y, b) => { const [u, v] = r === 0 ? [a + 2.05, 2 - y] : r === 1 ? [2.05 - a, 4.1 - y] : r === 2 ? [a + 2.05, 5.2 + b] : r === 3 ? [1.05 - b, 8.3 - y] : r === 4 ? [3.15 + b, 8.3 - y] : [a + 2.05, 5.2 + b]; return [Math.max(0, Math.min(1, u / 4.2)), Math.max(0, Math.min(1, v / 8.4))]; };
const widac = (n, od, d) => `		<Component ID="${n}" Node="${n}">
			<Visibility>
				<Parameter>
					<Code>(L:MOD787_GPU, number) ${od} &gt; (A:SIM ON GROUND, bool) and${d ? ` (L:MOD787_GPU, number) ${d} &lt; and` : ''}</Code>
				</Parameter>
			</Visibility>
		</Component>
`;
export const gpuXml = cz => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c31-2b64-4f0e-8c19-787a90b00787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Gpu787.gltf"/>
	</LODS>
	<Behaviors>
		<Component ID="T787_ZGLOS_GPU">
			<Update Frequency="1">
				1 (&gt;L:MOD787_GPU_JEST)
			</Update>
		</Component>
${cz.map(c => widac(c.name, /KABEL|WTYCZKI/.test(c.name) ? 1.5 : .5, c.name === 'T787_GPU_ZWOJ' && 1.5)).join('')}	</Behaviors>
</ModelInfo>
`;
