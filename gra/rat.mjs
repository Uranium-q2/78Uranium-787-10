/* RAT (ram air turbine): mala turbina, ktora wysuwa sie spod kadluba po utracie obu silnikow albo hydrauliki. W modelu gry jej nie ma, wiec cala jest nasza.
   Wyglad: zdjecie United 787-8 N45905 (uzytkownik potwierdzil 2026-12-29) i zdjecie producenta: dwie jasne lopaty, srebrna piasta zwezajaca sie do przodu, okragly dziob, gruba noga pochylona gora do tylu, klapa otwarta od strony skrzydla.
   Miejsce: ze zdjecia z ladowania, wzgledem kol prawego podwozia (rozstaw osi 1,47 m w modelu gry): ok. 2,6 m za tylna osia, po prawej stronie brzucha. Zrodla nie podaja srednicy, wiec 1,30 m i dokladne miejsce sa oszacowane ze zdjec.
   Uklad samolotu: x w lewo, y w gore, z do przodu. Kazda czesc jest zapisana wzgledem swojej osi. */
const SK = [-2.1, -2.0, -8.95], PI = [0, -.85, .15], R = .65, ZAW = [-2.42, -2.006, 0], OTW = 125;
/* kamera, z ktorej wyrenderowano wnetrze wneki (te same liczby w narzedzia/wneka_rat.py); szer = czesc tekstury mod787_ratwn, reszta to klapa */
const KAM = { c: [-2.1, -2.15, -8.4], d: [-.33, -.944], odl: 3, tu: .118, tv: .318, szer: .7 };
/* spod kadluba w modelu gry, zmierzony: x od -1,8 do -2,4 co 0,1; z od -7,5 do -9,3 co 0,3 */
const BX = [-1.8, -1.9, -2, -2.1, -2.2, -2.3, -2.4], BZ = [-7.5, -7.8, -8.1, -8.4, -8.7, -9, -9.3], BY = [[-2.22, -2.203, -2.184, -2.159, -2.129, -2.088, -2.035], [-2.219, -2.202, -2.182, -2.157, -2.127, -2.088, -2.037], [-2.217, -2.2, -2.179, -2.153, -2.122, -2.083, -2.029], [-2.215, -2.197, -2.176, -2.148, -2.116, -2.075, -2.021], [-2.211, -2.192, -2.169, -2.137, -2.104, -2.064, -2.004], [-2.205, -2.185, -2.159, -2.125, -2.09, -2.046, -1.983], [-2.197, -2.175, -2.146, -2.11, -2.069, -2.022, -1.954]];
export const ratCzesci = () => {
  const w = [], cz = (n, mat) => { const c = { name: 'T787_RAT_' + n, mat, P: [], N: [], U: [], X: [] }; w.push(c); return c; };
  const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], od = (a, b) => a.map((x, i) => x - b[i]), il = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), jd = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const tr = (c, a, b, d) => { const n = kr(od(c.P[b], c.P[a]), od(c.P[d], c.P[a])); if (Math.hypot(...n) < 1e-10) return; const s = c.N[a].map((x, i) => x + c.N[b][i] + c.N[d][i]); c.X.push(...(il(n, s) > 0 ? [a, b, d] : [a, d, b])); };
  /* bryla obrotowa wokol osi A->B; prof = [odleglosc, promien], ostre zalamania maja osobne normalne */
  const toczona = (c, A, os, prof, NU = 28) => { os = jd(os); const h = Math.abs(os[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = jd(kr(h, os)), v = kr(os, u);
    for (let i = 0; i < prof.length - 1; i++) { const [[d0, r0], [d1, r1]] = [prof[i], prof[i + 1]], l = Math.hypot(d1 - d0, r1 - r0); if (l < 1e-9) continue; const nr = (d1 - d0) / l, nd = -(r1 - r0) / l, o = c.P.length;
      for (const [d, r] of [[d0, r0], [d1, r1]]) for (let k = 0; k < NU; k++) { const f = k / NU * 2 * Math.PI, q = u.map((x, m) => x * Math.cos(f) + v[m] * Math.sin(f)); c.P.push(A.map((x, m) => x + os[m] * d + q[m] * r)); c.N.push(jd(q.map((x, m) => x * nr + os[m] * nd))); c.U.push([0, 0]); }
      for (let k = 0; k < NU; k++) { const m = (k + 1) % NU; tr(c, o + k, o + m, o + NU + k); tr(c, o + m, o + NU + m, o + NU + k); } } };
  const wzdl = PI.map(x => -x), NOGA = Math.hypot(...PI);
  /* noga: rura z kolnierzem u gory i zwezeniem przy przekladni */
  toczona(cz('NOGA', 'RAT_LAKIER'), PI, wzdl, [[.05, 0], [.05, .062], [.13, .062], [.17, .05], [NOGA - .3, .056], [NOGA - .26, .078], [NOGA - .22, .078], [NOGA - .22, .062], [NOGA, .062], [NOGA, 0]]);
  /* przekladnia: poziomy walec w poprzek i korpus za piasta, okragla pokrywa ze srubami od strony kadluba */
  const g = cz('PRZEKLADNIA', 'RAT_ALU'); toczona(g, [PI[0] - .1, PI[1], PI[2]], [1, 0, 0], [[0, 0], [0, .062], [.012, .078], [.16, .078], [.17, .066], [.195, .066], [.2, .058], [.205, .03], [.205, 0]]); toczona(g, [PI[0], PI[1], PI[2] - .07], [0, 0, 1], [[0, 0], [0, .06], [.02, .08], [.17, .092], [.2, .1], [.215, .1], [.215, 0]]);
  for (let i = 0; i < 10; i++) { const f = i / 10 * 2 * Math.PI; toczona(g, [PI[0] + .095, PI[1] + Math.cos(f) * .052, PI[2] + Math.sin(f) * .052], [1, 0, 0], [[0, .0055], [.012, .0055], [.012, 0]], 6); }
  /* pompa hydrauliczna za przekladnia i trzy gietkie weze: ssacy (gruby), tloczny i przelewowy. Uklad ze zdjecia RAT w 757 (Wikimedia Commons, 757 ram air turbine.jpg): weze wychodza z pompy lukiem i ida w gore za noga, do kadluba. */
  toczona(g, [0, PI[1], .09], [0, 0, -1], [[0, .06], [.02, .06], [.022, .068], [.034, .068], [.036, .05], [.13, .05], [.14, .043], [.15, .03], [.15, 0]]);
  for (let i = 0; i < 4; i++) { const f = (i + .5) / 4 * 2 * Math.PI; toczona(g, [Math.cos(f) * .058, PI[1] + Math.sin(f) * .058, .056], [0, 0, -1], [[0, .007], [.008, .007], [.008, 0]], 6); }
  const p = cz('PRZEWOD', 'GPU_GUMA'), waz = (pk, r) => { const tor = []; for (let i = 0; i < pk.length - 1; i++) { const a = pk[Math.max(0, i - 1)], b = pk[i], c = pk[i + 1], e = pk[Math.min(pk.length - 1, i + 2)]; for (let k = 0; k < 7; k++) { const t = k / 7; tor.push([0, 1, 2].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + e[m]) * t * t * t))); } } tor.push(pk[pk.length - 1]);
    const NU = 12, o = p.P.length; let h = null; tor.forEach((q, i) => { const d = jd(od(tor[Math.min(tor.length - 1, i + 1)], tor[Math.max(0, i - 1)])); h = h || (Math.abs(d[0]) > .9 ? [0, 1, 0] : [1, 0, 0]); h = jd(h.map((x, m) => x - d[m] * il(h, d))); const v = kr(d, h); for (let k = 0; k < NU; k++) { const f = k / NU * 2 * Math.PI, n = h.map((x, m) => x * Math.cos(f) + v[m] * Math.sin(f)); p.P.push(q.map((x, m) => x + n[m] * r)); p.N.push(n); p.U.push([0, 0]); } });
    for (let i = 0; i < tor.length - 1; i++) for (let k = 0; k < NU; k++) { const m = (k + 1) % NU, a = o + i * NU; tr(p, a + k, a + m, a + NU + k); tr(p, a + m, a + NU + m, a + NU + k); }
    /* koncowka: szesciokatna nakretka przy gniezdzie i zacisnieta tuleja */
    const d = od(pk[1], pk[0]), O = pk[0].map((x, m) => x - jd(d)[m] * .012); toczona(g, O, d, [[0, r * 1.75], [.016, r * 1.75], [.016, 0]], 6); toczona(g, O, d, [[.016, r * 1.3], [.022, r * 1.38], [.044, r * 1.38], [.047, r * 1.05]], 16); };
  const WEZE = [[[[.03, -.806, -.012], [.034, -.755, -.055], [.036, -.68, -.095], [.036, -.56, -.108], [.034, -.42, -.10], [.033, -.25, -.112], [.03, -.08, -.10], [.03, .06, -.07]], .019], [[[-.052, -.85, .0], [-.092, -.846, -.004], [-.112, -.79, -.022], [-.092, -.68, -.062], [-.052, -.55, -.082], [-.036, -.42, -.082], [-.034, -.25, -.10], [-.03, -.08, -.09], [-.03, .06, -.06]], .012], [[[0, -.862, -.062], [0, -.862, -.10], [-.002, -.815, -.135], [-.002, -.70, -.142], [0, -.56, -.125], [0, -.42, -.112], [0, -.25, -.128], [0, -.08, -.115], [0, .06, -.08]], .0075]];
  for (const [pk, r] of WEZE) waz(pk, r);
  /* dwie obejmy na nodze, z uchwytem na kazdy waz */
  for (const y of [-.56, -.42]) { const t = jd(wzdl), O = PI.map((x, m) => x + t[m] * (y - PI[1]) / t[1]); toczona(g, O, t, [[-.009, 0], [-.009, .0585], [.009, .0585], [.009, 0]], 24); for (const [pk, r] of WEZE) { const q = pk.find(e => e[1] === y || Math.abs(e[1] - y) < .011); toczona(g, [q[0], q[1] - .008, q[2]], [0, 1, 0], [[0, r], [0, r + .004], [.016, r + .004], [.016, r]], 14); toczona(g, [q[0] * .8, q[1], O[2] - .05], [q[0] * .2, 0, q[2] - O[2] + .05 + r], [[0, .006], [Math.max(.004, O[2] - .05 - q[2] - r), .006]], 8); } }
  /* piasta i lopaty kreca sie razem: uklad ma srodek na osi, z do przodu */
  const pz = .16; toczona(cz('PIASTA', 'RAT_ALU'), [0, 0, 0], [0, 0, 1], [[0, 0], [0, .1], [.03, .104], [.15, .104], [.155, .1], [.2, .099], [.36, .066], [.365, .06], [.385, .057], [.41, .046], [.428, .028], [.434, 0]], 36);
  const s = cz('SRUBY', 'GPU_CIEMNY'); for (let i = 0; i < 14; i++) { const f = i / 14 * 2 * Math.PI; toczona(s, [Math.cos(f) * .1, Math.sin(f) * .1, .036], [Math.cos(f), Math.sin(f), 0], [[0, .005], [.007, .005], [.007, 0]], 6); }
  const b = cz('LOPATY', 'RAT_LAKIER'), PRZ = [[.085, .044, .042, 62], [.13, .05, .034, 58], [.19, .088, .021, 50], [.27, .118, .016, 41], [.36, .122, .0135, 32], [.45, .112, .011, 25], [.54, .092, .0085, 20], [.6, .07, .0065, 17], [.635, .045, .0045, 16], [R, .012, .002, 15]], NP = 16;
  for (const z of [1, -1]) { const o = b.P.length; PRZ.forEach(([r, c, t, kat], i) => { const a = kat * Math.PI / 180; for (let k = 0; k < NP; k++) { const f = k / NP * 2 * Math.PI, x = Math.cos(f) * c / 2, y = Math.sin(f) * t / 2 * (1 + .35 * Math.cos(f)), q = x * Math.cos(a) - y * Math.sin(a), h = x * Math.sin(a) + y * Math.cos(a); b.P.push([q * z, r * z, h + .09]);
      const nx = Math.cos(f) / c, ny = Math.sin(f) / t, l = Math.hypot(nx, ny); b.N.push([(nx * Math.cos(a) - ny * Math.sin(a)) / l * z, 0, (nx * Math.sin(a) + ny * Math.cos(a)) / l]); b.U.push([0, 0]); } });
    for (let i = 0; i < PRZ.length - 1; i++) for (let k = 0; k < NP; k++) { const m = (k + 1) % NP; tr(b, o + i * NP + k, o + i * NP + m, o + (i + 1) * NP + k); tr(b, o + i * NP + m, o + (i + 1) * NP + m, o + (i + 1) * NP + k); }
    const t = o + (PRZ.length - 1) * NP, n = b.P.length; for (let k = 0; k < NP; k++) { b.P.push([...b.P[t + k]]); b.N.push([0, z, 0]); b.U.push([0, 0]); } for (let k = 1; k < NP - 1; k++) tr(b, n, n + k, n + k + 1); }
  /* poszycie: wysokosc i normalna spodu kadluba w dowolnym miejscu */
  const x0 = BX[0], x1 = BX[BX.length - 1], z0 = BZ[0], z1 = BZ[BZ.length - 1], spod = (x, z) => { const a = Math.max(0, Math.min(BX.length - 1.0001, (x - BX[0]) / -.1)), i = Math.floor(a), c = Math.max(0, Math.min(BZ.length - 1.0001, (z - BZ[0]) / -.3)), k = Math.floor(c), f = a - i, g = c - k; return (BY[k][i] * (1 - f) + BY[k][i + 1] * f) * (1 - g) + (BY[k + 1][i] * (1 - f) + BY[k + 1][i + 1] * f) * g; };
  const nsp = (x, z) => { const e = .05, a = Math.max(x1 + e, Math.min(x0 - e, x)), b = Math.max(z1 + e, Math.min(z0 - e, z)), n = jd([(spod(a + e, b) - spod(a - e, b)) / (2 * e), -1, (spod(a, b + e) - spod(a, b - e)) / (2 * e)]); return n; };
  /* obrys z zaokraglonymi rogami (promien 60 mm), wciagniety o s; punkty w stalej kolejnosci, wiec dwa obrysy mozna polaczyc pasem */
  const RG = .06, obrys = (s, ng = 7) => { const w = [], r = Math.max(.004, RG - s); for (const [cx, cz_, a0] of [[x0 - RG, z0 - RG, 0], [x1 + RG, z0 - RG, 1], [x1 + RG, z1 + RG, 2], [x0 - RG, z1 + RG, 3]]) for (let i = 0; i < ng; i++) { const f = (a0 + i / (ng - 1)) * Math.PI / 2; w.push([cx + Math.cos(f) * r * 1 - (s > RG - .004 ? (Math.cos(f) > 0 ? 1 : -1) * (s - RG + .004) : 0), cz_ + Math.sin(f) * r - (s > RG - .004 ? (Math.sin(f) > 0 ? 1 : -1) * (s - RG + .004) : 0)]); }
    const p = []; w.forEach((q, i) => { const n = w[(i + 1) % w.length], l = Math.hypot(n[0] - q[0], n[1] - q[1]), m = i % ng === ng - 1 ? (Math.abs(n[1] - q[1]) > .8 ? 14 : 5) : 1; for (let k = 0; k < m; k++) p.push([q[0] + (n[0] - q[0]) * k / m, q[1] + (n[1] - q[1]) * k / m]); }); return p; };
  /* pas miedzy dwoma obrysami, h = ile nad poszyciem (w glab kadluba); wsk = przeksztalcenie punktu (klapa), zwrot +1 na zewnatrz obrysu */
  const pas = (c, s0, h0, s1, h1, wsk = q => q) => { const A = obrys(s0), B = obrys(s1), m = A.length, o = c.P.length, pt = (q, h) => wsk([q[0], spod(...q) + h, q[1]]); const P = A.map((q, i) => [pt(q, h0), pt(B[i], h1)]);
    P.forEach(([a, b], i) => { const n = P[(i + 1) % m][0], v = P[(i + m - 1) % m][0], nn = jd(kr(od(n, v), od(b, a))); c.P.push(a, b); c.N.push(nn, nn); c.U.push([0, 0], [0, 0]); }); for (let i = 0; i < m; i++) { const a = o + i * 2, b = o + (i + 1) % m * 2; for (const [p, q, r] of [[a, b, a + 1], [b, b + 1, a + 1]]) c.X.push(...(il(kr(od(c.P[q], c.P[p]), od(c.P[r], c.P[p])), c.N[p]) > 0 ? [p, q, r] : [p, r, q])); } };
  /* plat wewnatrz obrysu; do = +1 widoczny z dolu, -1 z gory */
  const plat = (c, s, h, strona, nx, nz, wsk = q => q, wn = n => n) => { const o = c.P.length, r = Math.max(.004, RG - s), xa = x0 - s, xb = x1 + s, za = z0 - s, zb = z1 + s, zs = []; for (let i = 0; i <= 6; i++) zs.push(za - r * (1 - Math.cos(i / 6 * Math.PI / 2))); for (let i = 1; i < nz; i++) zs.push(za - r + (zb + r - za + r) * i / nz); for (let i = 6; i >= 0; i--) zs.push(zb + r * (1 - Math.cos(i / 6 * Math.PI / 2)));
    for (const z of zs) { const e = Math.max(0, r - (za - z), r - (z - zb)), w = r - Math.sqrt(Math.max(0, r * r - e * e)); for (let k = 0; k <= nx; k++) { const x = xa - w + (xb + w - xa + w) * k / nx, n = nsp(x, z).map(v => v * strona); c.P.push(wsk([x, spod(x, z) + h, z])); c.N.push(wn(n)); c.U.push([0, 0]); } }
    const m = nx + 1; for (let i = 0; i < zs.length - 1; i++) for (let k = 0; k < nx; k++) { const q = o + i * m + k; tr(c, q, q + 1, q + m); tr(c, q + 1, q + m + 1, q + m); } };
  /* wneka: kadlub gry nie ma tam otworu, wiec na placie 6 mm pod poszyciem lezy obraz naszego wnetrza 3D (narzedzia/wneka_rat.py), rzutowany ta sama kamera; widac ja tylko przy wysunietym RAT */
  const wn = cz('WNEKA', 'RAT_WNEKA'); plat(wn, .02, -.006, 1, 16, 30);
  { const D = jd([KAM.d[0], KAM.d[1], 0]), O = KAM.c.map((v, i) => v + D[i] * KAM.odl), f = D.map(v => -v), r = [f[1], -f[0], 0]; wn.U = wn.P.map(p => { const v = od(p, O), g = il(v, f); return [KAM.szer * (.5 + il(v, r) / g / KAM.tu / 2), .5 - v[2] / g / KAM.tv / 2]; }); if (wn.U.some(u => u[0] < 0 || u[0] > KAM.szer || u[1] < 0 || u[1] > 1)) throw Error('RAT: wneka poza obrazem'); }
  /* czerwone obramowanie 32 mm z zaokraglonymi rogami: prog od poszycia, pas i zagiecie do srodka; za nim czarna uszczelka klapy */
  const ob = cz('OBRAMOWANIE', 'RAT_CZERWONY'); pas(ob, 0, 0, .002, -.009); pas(ob, .002, -.009, .032, -.009); pas(ob, .032, -.009, .034, -.004);
  const us = cz('USZCZELKA', 'GPU_GUMA'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, b = (i + 1) / 6 * Math.PI; pas(us, .040 - Math.cos(a) * .005, -.006 - Math.sin(a) * .008, .040 - Math.cos(b) * .005, -.006 - Math.sin(b) * .008); }
  /* klapa: zewnetrzne poszycie, od srodka rama, zebra i zawiasy. Liczona w polozeniu otwartym wzgledem krawedzi wneki (ta nie jest prosta) i odkrecana do zamknietego */
  const kat = OTW * Math.PI / 180, kc = Math.cos(kat), ks = Math.sin(kat), zam = ([X, Y, z]) => [(X - ZAW[0]) * kc - (Y - ZAW[1]) * ks, (X - ZAW[0]) * ks + (Y - ZAW[1]) * kc, z], zn = ([X, Y, z]) => [X * kc - Y * ks, X * ks + Y * kc, z];
  const otw = ([x, y, z]) => { const a = x - x1, b = y - spod(x1, z); return [x1 - .012 + a * kc + b * ks, spod(x1, z) - .012 - a * ks + b * kc, z]; }, kl = q => zam(otw(q)); /* punkt klapy zamknietej -> wzgledem zawiasu */
  const k = cz('KLAPA', 'RAT_KLAPA'), pk = (x, z, h) => kl([x, spod(x, z) + h, z]);
  plat(k, .004, -.008, 1, 14, 26, kl); pas(k, .004, .012, .004, -.008, kl); pas(k, .006, .014, .004, .012, kl); pas(k, .030, .014, .006, .014, kl); pas(k, .033, .002, .030, .014, kl); plat(k, .032, .002, -1, 14, 26, kl);
  /* zebro o przekroju kapeluszowym wzdluz lamanej: stopki nitowane do poszycia, wyzszy srodek */
  const zebro = (c, A, B, sz, wys, n) => { const d = jd([B[0] - A[0], 0, B[1] - A[1]]), b = [-d[2], d[0]], pr = [[-sz, .0035], [-sz * .55, .0035], [-sz * .42, wys], [sz * .42, wys], [sz * .55, .0035], [sz, .0035]], kra = i => [A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n];
    for (let e = 0; e < pr.length - 1; e++) { const o = c.P.length; for (let i = 0; i <= n; i++) { const [x, z] = kra(i), q = [pr[e], pr[e + 1]].map(([t, h]) => pk(x + b[0] * t, z + b[1] * t, h)), v = pk(x + d[0] * .01, z + d[2] * .01, pr[e][1]); let nn = jd(kr(od(v, q[0]), od(q[1], q[0]))); const g = od(pk(x, z, .1), pk(x, z, 0)); if (il(nn, g) < -1e-6 || Math.abs(il(jd(g), nn)) < .02 && il(nn, od(q[0], pk(x, z, pr[e][1]))) < 0) nn = nn.map(t => -t); c.P.push(...q); c.N.push(nn, nn); c.U.push([0, 0], [0, 0]); } for (let i = 0; i < n; i++) { const a = o + i * 2; tr(c, a, a + 1, a + 2); tr(c, a + 1, a + 3, a + 2); } }
    for (const i of [0, n]) { const [x, z] = kra(i), o = c.P.length, m = d.map(t => i ? t : -t), nn = jd(od(pk(x + m[0] * .01, z + m[2] * .01, 0), pk(x, z, 0))); for (const [t, h] of [pr[1], pr[2], pr[3], pr[4]]) { c.P.push(pk(x + b[0] * t, z + b[1] * t, h)); c.N.push(nn); c.U.push([0, 0]); } tr(c, o, o + 1, o + 2); tr(c, o, o + 2, o + 3); } };
  const ZEB = [-7.70, -8.02, -8.34, -8.66, -8.98, -9.14]; for (const z of ZEB) zebro(k, [x0 - .045, z], [x1 + .045, z], .026, .024, 8); for (const x of [-1.93, -2.27]) for (let i = 0; i < ZEB.length - 1; i++) zebro(k, [x, ZEB[i] - .016], [x, ZEB[i + 1] + .016], .02, .017, 3);
  /* okucia: trzy zawiasy na zebrach, dwa zaczepy zamka przy wolnej krawedzi, ciegno otwierajace; wszystko porusza sie z klapa */
  const oku = cz('OKUCIA', 'RAT_ALU'), wal = (c, A, B, r, NU = 14) => { const t = { P: [], N: [], U: [], X: [] }, l = Math.hypot(...od(B, A)); toczona(t, A, od(B, A), [[0, 0], [0, r], [l, r], [l, 0]], NU); const o = c.P.length; c.P.push(...t.P.map(zam)); c.N.push(...t.N.map(zn)); c.U.push(...t.U); c.X.push(...t.X.map(i => i + o)); };
  const op = (x, z, h) => otw([x, spod(x, z) + h, z]), pudlo = (c, A, B, g, w_) => { /* belka A->B o grubosci g wzdluz z i wysokosci w_ */ const d = jd(od(B, A)), e = [0, 0, 1], v = kr(e, d), R8 = [A, B].flatMap(p => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => p.map((t, i) => t + e[i] * a * g / 2 + v[i] * b * w_ / 2))); for (const [f, n] of [[[0, 1, 2, 3], d.map(t => -t)], [[4, 5, 6, 7], d], [[0, 1, 5, 4], v.map(t => -t)], [[3, 2, 6, 7], v], [[1, 2, 6, 5], e], [[0, 3, 7, 4], [0, 0, -1]]]) { const o = c.P.length; for (const i of f) { c.P.push(zam(R8[i])); c.N.push(zn(n)); c.U.push([0, 0]); } tr(c, o, o + 1, o + 2); tr(c, o, o + 2, o + 3); } };
  for (const z of [-7.70, -8.34, -8.98]) { const lam = [op(x1 + .20, z, .030), op(x1 + .07, z, .046), op(x1 + .02, z, .040), [x1 + .03, spod(x1 + .03, z) - .004, z]]; for (const dz of [-.011, .011]) for (let i = 0; i < 3; i++) pudlo(oku, lam[i].map((t, m) => t + (m === 2 ? dz : 0)), lam[i + 1].map((t, m) => t + (m === 2 ? dz : 0)), .006, i ? .022 : .028); wal(oku, lam[2].map((t, m) => t + (m === 2 ? -.02 : 0)), lam[2].map((t, m) => t + (m === 2 ? .02 : 0)), .009); for (const q of [.17, .12]) for (const dz of [-.019, .019]) wal(oku, op(x1 + q, z + dz, .003), op(x1 + q, z + dz, .009), .0055, 6); }
  for (const z of [-7.86, -8.82]) { pudlo(oku, op(x0 - .075, z, .016), op(x0 - .038, z, .016), .05, .028); wal(oku, op(x0 - .048, z - .03, .034), op(x0 - .048, z + .03, .034), .007); for (const dz of [-.022, .022]) pudlo(oku, op(x0 - .048, z + dz, .014), op(x0 - .048, z + dz, .042), .006, .02); }
  { const z = -8.18, A = op(-2.12, z, .030), B = [-2.22, spod(-2.22, z) - .002, z], w_ = t => A.map((v, m) => v + (B[m] - v) * t); wal(oku, A, w_(.55), .009); wal(oku, w_(.5), B, .015); wal(oku, w_(.47), w_(.53), .018); for (const dz of [-.014, .014]) pudlo(oku, op(-2.12, z + dz, .002), op(-2.12, z + dz, .042), .005, .03); wal(oku, [A[0], A[1], z - .02], [A[0], A[1], z + .02], .007); }
  /* smigla nie moga zaczepiac o otwarta klape: srodek kola lopat (x, y) kontra kazdy punkt klapy przy plaszczyznie kola */
  { const sx = SK[0] + PI[0], sy = SK[1] + PI[1], naj = Math.min(...[k, oku].flatMap(c => c.P).map(([a, b, z]) => { const X = a * kc + b * ks + ZAW[0], Y = -a * ks + b * kc + ZAW[1]; return Math.abs(z - SK[2] - PI[2] - .24) < .2 ? Math.hypot(X - sx, Y - sy) : 9; })); if (naj < R + .05) throw Error('RAT: lopaty za blisko klapy: ' + naj); }
  /* UV na jedna teksture: lopaty x 0-.25 (krawedz natarcia z prawej, piasta u gory), czesci toczone .27-.73; klapa ma miejsce w drugiej teksturze (narzedzia/tekstury_modeli.py) */
  const uz = (n, f) => { const c = w.find(q => q.name === 'T787_RAT_' + n); c.U = c.P.map(f); };
  b.U = b.P.map((q, i) => { const k = i % (PRZ.length * NP + NP), r = Math.hypot(q[0], q[1]); return k < PRZ.length * NP ? [.125 + .12 * Math.cos((k % NP) / NP * 2 * Math.PI), r / R * .98 + .01] : [.125, .99]; });
  uz('KLAPA', q => [KAM.szer + .01 + (1 - KAM.szer - .02) * Math.max(0, Math.min(1, (q[0] - (x1 - .012 - ZAW[0]) * kc + (spod(x1, q[2]) - .012 - ZAW[1]) * ks) / (x0 - x1))), .005 + .99 * (z0 - q[2]) / (z0 - z1)]);
  uz('OKUCIA', q => [.30 + .4 * Math.abs(q[0] * 3 % 1), .45 + .15 * Math.abs(q[2] * 4 % 1)]);
  uz('NOGA', q => [.27 + .46 * Math.abs(Math.atan2(q[0], q[2] - q[1] * PI[2] / PI[1])) / Math.PI, .01 + .4 * Math.min(1, -q[1] / .9)]);
  uz('PRZEKLADNIA', q => [.27 + .46 * Math.abs(Math.atan2(q[0], q[1] - PI[1])) / Math.PI, .43 + .22 * Math.max(0, Math.min(1, (q[2] - PI[2] + .1) / .3))]);
  uz('PIASTA', q => [.27 + .46 * Math.abs(Math.atan2(q[0], q[1])) / Math.PI, .67 + .32 * Math.max(0, Math.min(1, q[2] / .434))]);
  return w;
};
export const TEKST_RAT = ['RAT_ALU', 'RAT_LAKIER'], TEKST_RATWN = ['RAT_WNEKA', 'RAT_KLAPA'];
const N = q => 'T787_RAT_' + q, qx = f => [Math.sin(f / 2), 0, 0, Math.cos(f / 2)], qz = f => [0, 0, Math.sin(f / 2), Math.cos(f / 2)], RAD = Math.PI / 180;
/* schowany lezy w kadlubie do przodu (90 stopni), klapa otwiera sie w pierwszej polowie ruchu */
export const ratRuch = () => ({ pudelko: [[-3.2, -3.7, -9.8], [-1.4, -1.6, -7.2]],
  osie: [{ name: N('BAZA'), translation: SK, dzieci: [N('NOGA_OS')] }, { name: N('NOGA_OS'), dzieci: ['NOGA', 'PRZEKLADNIA', 'PRZEWOD', 'PIASTA_BAZA'].map(N) }, { name: N('PIASTA_BAZA'), translation: [PI[0], PI[1], PI[2] + .15], dzieci: [N('SMIGLO_OS')] }, { name: N('SMIGLO_OS'), dzieci: ['PIASTA', 'SRUBY', 'LOPATY'].map(N) }, { name: N('KLAPA_BAZA'), translation: ZAW, dzieci: [N('KLAPA_OS')] }, { name: N('KLAPA_OS'), dzieci: ['KLAPA', 'OKUCIA'].map(N) }],
  klipy: [{ name: 'mod787_rat_noga', os: N('NOGA_OS'), path: 'rotation', wart: [90, 90, 67.5, 45, 22.5, 0].map(k => qx(-k * RAD)) }, { name: 'mod787_rat_klapa', os: N('KLAPA_OS'), path: 'rotation', wart: [0, .45, .85, 1, 1, 1].map(k => k * OTW).map(k => qz(-k * RAD)) }, { name: 'mod787_rat_smiglo', os: N('SMIGLO_OS'), path: 'rotation', wart: [0, 1, 2, 3, 4].map(k => qz(k * 90 * RAD)) }] });
const an = (n, kod, wr) => `			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>${n}</ANIM_NAME>
				<ANIM_CODE>${kod}</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>${wr}</ANIM_WRAP>
			</UseTemplate>
`;
/* wysuwa sie ok. 1,5 s; obroty rosna z predkoscia, ale najwyzej 9 na sekunde, bo szybsze na ekranie wygladaja jak stojace */
/* licznik ruchu siedzi w modelu tabletu, bo ten dziala zawsze */
export const ratLicznik = `		<Component ID="T787_RUCH_RAT">
			<Update Frequency="30">
				(L:MOD787_RAT, number) 0.5 &gt; 100 * (L:MOD787_RAT_POZ, number) - -2.2 max 2.2 min (L:MOD787_RAT_POZ, number) + (&gt;L:MOD787_RAT_POZ, number)
				(L:MOD787_RAT_POZ, number) 99 &gt; (A:AIRSPEED TRUE, knots) 0.2 * 0 max 30 min * (L:MOD787_RAT_KAT, number) + 100 % (&gt;L:MOD787_RAT_KAT, number)
			</Update>
		</Component>
`;
export const ratXml = c => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c31-2b64-4f0e-8c19-787a27a00787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Rat787.gltf"/>
	</LODS>
	<Behaviors>
		<Include ModelBehaviorFile="Asobo_EX1\\ExteriorDefs.xml"/>
		<Component ID="T787_ANIM_RAT">
			<Update Frequency="1">
				1 (&gt;L:MOD787_RAT_JEST)
			</Update>
${an('mod787_rat_noga', '(L:MOD787_RAT_POZ, number)', 'False')}${an('mod787_rat_klapa', '(L:MOD787_RAT_POZ, number)', 'False')}${an('mod787_rat_smiglo', '(L:MOD787_RAT_KAT, number)', 'True')}		</Component>
${c.map(({ name: n }) => `		<Component ID="${n}" Node="${n}">
			<Visibility>
				<Parameter>
					<Code>(L:MOD787_RAT_POZ, number) 0.5 &gt;</Code>
				</Parameter>
			</Visibility>
		</Component>
`).join('')}	</Behaviors>
</ModelInfo>
`;
