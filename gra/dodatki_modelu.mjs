/* Nasze male czesci w kokpicie: pola klikania, lampki testu pozaru, okienka przeplywu tlenu i papier drukarki. Punkty w metrach, uklad kokpitu gry, wynik wzgledem WEZ. */
import { przyciskPrad, przyciskPlaski, ramka } from './przycisk_prad.mjs';
import fs from 'node:fs';
import { LAMPKI, TESTOWE, TEST, WTESCIE, PRAD, lampkaKod, stukaj, WASKIE, WASKIE_OPIS, waska } from './lampki.mjs';
import { SCHOWANE, GNIAZDA, WASKIE_POZ } from './chowanie.mjs';
import { uloz } from './litery_przyciskow.mjs';
/* dzwignie pozarowe: kod, litery i ich uklad */
/* polozenie wzdluz dzwigienki 0 (panel) - 1 (czubek) = V w teksturze przelacznikow */
const wzdluz = (d, PR) => Math.min(.985, Math.max(.015, (d - PR[0][0]) / (PR[PR.length - 1][0] - PR[0][0])));
/* ksztalty w mm: [odleglosc od osi obrotu, pol szerokosci, pol grubosci, zaokraglenie]; sama druga liczba = przekroj okragly. Wymiary zmierzone na przelacznikach gry, siatka nasza. Powtorzony punkt = ostra krawedz. */
const KSZT_LTS = [[-2.8, 1.7], [3.3, 1.7], [3.3, 1.7], [3.3, 2.3], [3.55, 2.55], [3.55, 2.55], [19.6, 4.2], [20.2, 4.2], [22.7, 3.45], [23.7, 2.5], [24.2, 1.2], [24.3, 0]];
const KSZT_STAB = [[-1, 1.35], [5, 1.35], [5, 1.35], [5, 1.8], [5.25, 2], [5.25, 2], [17.8, 3.3], [18.3, 3.3], [20.3, 2.7], [21.1, 2], [21.5, 1], [21.6, 0]];
const KSZT_ALTG = [[-.8, .6], [2.5, .6], [2.5, .6], [2.5, 1.1], [2.65, 1.27], [2.65, 1.27], [5.5, 1.27], [5.5, 1.27], [5.5, 1.5], [5.7, 1.65], [5.7, 1.65], [9.4, 1.6], [10, 1.4], [10.5, 1], [10.8, .4], [10.85, 0]];
const KSZT_FD = [[-1.2, 1.05], [5.4, 1.05], [5.4, 1.05], [5.4, 2.6, 1.4, 1.15], [5.6, 2.85, 1.6, 1.35], [5.6, 2.85, 1.6, 1.35], [18.6, 4.05, 1.67, 1.4], [18.9, 3.95, 1.55, 1.3], [19, 3.75, 1.35, 1.1], [19, 3.75, 1.35, 1.1], [19, 0, 0, 0]];
const dzwigienka = ({ kr, il, dod, jd }, c, OS, K) => { const X = [1, 0, 0], Y = kr(OS, X), CW = 7, NU = CW * 4, PR = K.map(([d, a, b = a, r = a]) => [d, a, b, r].map(q => q / 1000));
  PR.forEach(([d, a, b, r], i) => { const p = PR[Math.max(0, i - 1)], q = PR[Math.min(PR.length - 1, i + 1)], l = q[0] - p[0];
    for (let u = 0; u < NU; u++) { const w = Math.floor(u / CW), f = (w + u % CW / (CW - 1)) * Math.PI / 2, C = Math.cos(f), Z = Math.sin(f), sx = w === 0 || w === 3 ? 1 : -1, sy = w < 2 ? 1 : -1, sp = (q[1] - p[1]) * Math.abs(C) + (q[2] - p[2]) * Math.abs(Z);
      c.P.push(dod(dod(OS.map(e => e * d), X, sx * (a - r) + r * C), Y, sy * (b - r) + r * Z)); c.N.push(jd(dod(dod(OS.map(e => -e * sp), X, C * l), Y, Z * l))); c.U.push([u / NU, wzdluz(d, PR)]); } });
  const tr = (i, j, k) => { const [A, B, D] = [i, j, k].map(e => c.P[e]), N = dod(dod(c.N[i], c.N[j]), c.N[k]), n = kr(dod(B, A, -1), dod(D, A, -1)); if (Math.hypot(...n) < 1e-12) return; c.X.push(...(il(n, N) > 0 ? [i, j, k] : [i, k, j])); };
  for (let r = 0; r < PR.length - 1; r++) for (let u = 0; u < NU; u++) { const v = (u + 1) % NU; tr(r * NU + u, r * NU + v, (r + 1) * NU + u); tr(r * NU + v, (r + 1) * NU + v, (r + 1) * NU + u); } };
export const TEKST_PRZEL = { nazwa: 'mod787_przel', maty: ['PRZEL'] };
export const DZWIGNIE_POZ = [{ kod: 'SILNIK_L', tekst: 'LEFT', gora: [0, 0, 1], start: .0118, skok: .0095, H: .0068 }, { kod: 'SILNIK_P', tekst: 'RIGHT', gora: [0, 0, 1], start: .0116, skok: .0084, H: .0062 }, { kod: 'APU', tekst: 'APU', gora: [0, .7, -.7], start: .0146, skok: .0125, H: .0082 }];
/* DZW = numer dzwigni 1-3 albo galki paliwa 4-5, albo przycisku CARGO ARM 6-7: zamiast calosci zwraca sama nakladke tej dzwigni w jej wlasnym ukladzie (do przyczepienia do dzwigni gry) */
export const dodatki = (plik, WEZ, DZW = 0) => czesciDodatkow(plik, WEZ, DZW);
function czesciDodatkow(plik, WEZ, DZW = 0) {
  const S = JSON.parse(fs.readFileSync(plik, 'utf8')), wynik = [], dod = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], il = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), jd = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, wz = p => p.map((x, i) => x - WEZ[i]);
  const nowa = (name, mat) => { const o = { name, mat, P: [], N: [], U: [], X: [] }; wynik.push(o); return o; };
  /* prostopadloscian: srodek C, osie prawoskretne o[0..2], polowki h */
  function skrz(c, C, o, h) {
    if (il(kr(o[0], o[1]), o[2]) < 0) o = [o[1], o[0], o[2]], h = [h[1], h[0], h[2]];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const u = (a + 1) % 3, w = (a + 2) % 3, i = c.P.length; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.P.push(wz(dod(dod(dod(C, o[a], s * h[a]), o[u], p * h[u]), o[w], q * h[w]))); c.N.push(o[a].map(x => x * s)); c.U.push([(p + 1) / 2, (q + 1) / 2]); } c.X.push(...(s > 0 ? [i, i + 1, i + 2, i, i + 2, i + 3] : [i, i + 2, i + 1, i, i + 3, i + 2])); }
  }
  const osie = M => [0, 1, 2].map(k => M.slice(k * 4, k * 4 + 3)), pkt = (M, p) => dod(dod(dod(M.slice(12, 15), osie(M)[0], p[0]), osie(M)[1], p[1]), osie(M)[2], p[2]);
  const zCz = (c, n, mn, mx) => skrz(c, pkt(S[n].M, mn.map((x, i) => (x + mx[i]) / 2)), osie(S[n].M), mn.map((x, i) => (mx[i] - x) / 2));
  const pole = (nazwa, n, zap = .0008) => zCz(nowa(nazwa, 'POLE'), n, S[n].min.map(x => x - zap), S[n].max.map(x => x + zap));

  if (DZW) WEZ = [0, 0, 0];
  for (const k of ['pwr', 'slew', 'canc', 'test']) pole('T787_KL_DRUK_' + k.toUpperCase(), 'Btn_pedestal_back_' + k);
  pole('T787_KL_TLEN_GALKA_1', 'Mask_Knob_Test', .004); pole('T787_KL_TLEN_GALKA_2', 'Mask_Knob_Test2', .004);

  /* litery z czcionki (narzedzia/litery.py): pion = jedna pod druga, poziom = normalny napis */
  const LIT = JSON.parse(fs.readFileSync(new URL('../model/gra24/litery.json', import.meta.url), 'utf8')), WYS = Math.max(...LIT.E.v.map(v => v[1]));
  const zakres = z => { const x = LIT[z].v.map(q => q[0]); return [Math.min(...x), Math.max(...x)]; };
  /* napis osadzony w przycisku: kilka warstw od powierzchni do 1,1 mm, bo dokladny model gry bywa grubszy od zmierzonego. Nie wisi w powietrzu i nie ginie pod powierzchnia. */
  const wtopiony = (c, tekst, C, NN, ...r) => { for (const h of [.0001, .0003, .0005, .0007, .0009, .0011]) napis(c, tekst, dod(C, NN, h), NN, ...r); };
  function napis(c, tekst, C, NN, pr, up, H, SK) {
    const k = H / WYS, pion = SK > 0, odst = .16 * H; let x = 0; const sz = [...tekst].map(z => (zakres(z)[1] - zakres(z)[0]) * k), cal = sz.reduce((q, w) => q + w + odst, -odst);
    [...tekst].forEach((z, i) => { const { v, t } = LIT[z], [x0, x1] = zakres(z), o = c.P.length, dx = pion ? -(x0 + x1) / 2 * k : x - cal / 2 - x0 * k, dy = pion ? ((tekst.length - 1) / 2 - i) * SK : 0; x += sz[i] + odst;
      v.forEach(q => { c.P.push(wz(dod(dod(C, pr, q[0] * k + dx), up, q[1] * k - H / 2 + dy))); c.N.push(NN); c.U.push([0, 0]); });
      t.forEach(q => { const [A, B, D] = q.map(e => c.P[o + e]); c.X.push(...(il(kr(dod(B, A, -1), dod(D, A, -1)), NN) > 0 ? q : [q[0], q[2], q[1]]).map(e => o + e)); }); });
  }
  /* napis przycisku krojem gry; cienki = kroj napisu CANCEL */
  function napisG(c, tekst, C, NN, pr, up, H, cienki) {
    const { L, w } = uloz(tekst, cienki);
    for (const l of L) for (const q of l.o) { const o = c.P.length; q.forEach(([a, b]) => { c.P.push(wz(dod(dod(C, pr, (l.x + a - w / 2) * H), up, (b - .5) * H))); c.N.push(NN); c.U.push([0, 0]); });
      const [A, B, D] = c.P.slice(o, o + 3), zg = il(kr(dod(B, A, -1), dod(D, A, -1)), NN) > 0; for (let i = 1; i < q.length - 1; i++) c.X.push(...(zg ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i])); }
  }
  /* Glowica dzwigni pozarowej wedlug rysunku uzytkownika (2026-12-29), widok od tylu: ciemny dol, na nim pusta nasadka ze szkla, ktora na srodku obu waskich scianek (tyl i przod) wchodzi w dol zebem;
     w srodku plytka z trzema LED-ami w rzedzie wzdluz dzwigni. t = -1 przy pilocie, 1 z przodu; w = odsuniecie obrysu do srodka. */
  const GL = { a: .0109, b: .02744, r: .0036, dol: .0570, styk: .0722, zab: .0040, z1: .0044, z0: .0034, plyta: .0738 };
  const glTop = t => .0880 - .0030 * Math.pow((1 - Math.max(-1, Math.min(1, t))) / 2, 1.5), glPrzes = () => 0;
  const glStyk = (zz, y) => { const q = Math.abs(zz) > GL.b - .0036 ? Math.abs(y) : 1; return GL.styk - GL.zab * (q <= GL.z0 ? 1 : q >= GL.z1 ? 0 : (GL.z1 - q) / (GL.z1 - GL.z0)); };
  function glObrys(w) { const { a, b, r } = GL, NK = 7, R = r - w, A = a - w, B = b - w, o = [[0, B, 0, 1], [GL.z0, B, 0, 1], [GL.z1, B, 0, 1]];
    for (let k = 0; k <= NK; k++) { const f = k / NK * Math.PI / 2; o.push([A - R + Math.sin(f) * R, B - R + Math.cos(f) * R, Math.sin(f), Math.cos(f)]); }
    for (const q of [.0205, .0170, .0135, .0090, .0045, 0, -.0045, -.0090, -.0135, -.0170, -.0205]) o.push([A, q, 1, 0]);
    for (let k = 0; k <= NK; k++) { const f = k / NK * Math.PI / 2; o.push([A - R + Math.cos(f) * R, -B + R - Math.sin(f) * R, Math.cos(f), -Math.sin(f)]); }
    o.push([GL.z1, -B, 0, -1], [GL.z0, -B, 0, -1], [0, -B, 0, -1]); return [...o, ...o.slice(1, -1).reverse().map(([y, q, m, k]) => [-y, q, -m, k])]; }
  /* pas = lista pierscieni [w, wysokosc(zz, t)]; nak: 1 zamyka gore, -1 dol; kier = skladowa pionowa oczekiwanej normalnej */
  function glPas(c, SY, SZ, zg, pas, nak = 0, kier = 0) {
    const L = pas.map(([w, h]) => glObrys(w).map(([y, q, m, k]) => { const t = q / GL.b, x = h(q, t, y); return { p: [x, SY + y, SZ + zg * (q + glPrzes(x, t))], n: [kier, m, zg * k] }; })), n = L[0].length, P = L.flat(), F = [], N = P.map(() => [0, 0, 0]);
    const dodaj = (i, j, k, h) => { const v = kr(dod(P[j].p, P[i].p, -1), dod(P[k].p, P[i].p, -1)); if (Math.hypot(...v) < 1e-13) return; const s = il(v, h) > 0 ? 1 : -1; F.push(s > 0 ? [i, j, k] : [i, k, j]); for (const e of [i, j, k]) N[e] = dod(N[e], v, s); };
    for (let r = 0; r < L.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r * n, h = dod(P[a + i].n, P[a + j].n); dodaj(a + i, a + j, a + n + i, h); dodaj(a + j, a + n + j, a + n + i, h); }
    if (nak) { const a = nak > 0 ? (L.length - 1) * n : 0, m = n / 2, h = [nak, 0, 0]; for (let i = 0; i < m; i++) { const l0 = (n - i) % n, l1 = n - i - 1; dodaj(a + i, a + i + 1, a + l1, h); if (i) dodaj(a + i, a + l1, a + l0, h); } }
    const o = c.P.length; P.forEach((q, i) => { c.P.push(wz(q.p)); c.N.push(jd(Math.hypot(...N[i]) ? N[i] : q.n)); c.U.push([0, 0]); }); F.forEach(f => c.X.push(...f.map(e => e + o)));
  }
  const wPrawo = a => a.map(x => x * Math.sign(-a[0])), wGore = (a, g) => a.map(x => x * Math.sign(il(a, g)));
  /* Dzwignie pozarowe. W modelu gry sa martwe (bez animacji i zdarzen), wiec ruchoma jest nasza: pelna glowica z trzonkiem okrywa glowice gry co do milimetra i zakrywa ja w calosci.
     Glowice gry chowa w pulpicie Mod787_Kokpit.gltf (gra/chowanie.mjs). Napisy ze zdjec: u gory DISCH i podwojna strzalka, nizej litery. [start, skok, wysokosc] liczone od gornej krawedzi */
  if (DZW) wynik.length = 0;
  DZWIGNIE_POZ.forEach(({ kod, tekst, gora, start, skok, H }, nr) => {
    const n = 'SAFETY_Knob_Discharge_' + (nr + 1), { min, max } = S[n];
    /* stale pole w modelu tabletu: obejmuje cala dzwignie gry, zeby nigdzie nie wyszedl jej stary dymek */
    if (!DZW) { zCz(nowa('T787_KL_DZW_' + kod, 'POLE'), n, [.05, min[1] - .004, min[2] - .004], [max[0] + .0080, max[1] + .004, max[2] + .004]); return; }
    if (DZW !== nr + 1) return;
    const O = osie(S[n].M), M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], L = osie(M);
    const zp = Math.sign(-O[1][0]), zg = Math.sign(il(O[2], gora)), pr = L[1].map(x => x * zp), up = L[2].map(x => x * zg), NN = L[0];
    const SY = (min[1] + max[1]) / 2, SZ = (min[2] + max[2]) / 2, zk = nowa('T787_ZK_' + kod, 'CIEMNE'), st = (d = 0) => (q, t, y) => glStyk(q, y) + d, wys = d => (q, t) => glTop(t) - d;
    /* ciemny dol: spod z fazka, bok do styku ze szklem, polka pod szklem */
    glPas(zk, SY, SZ, zg, [[.0012, () => GL.dol], [.0004, () => GL.dol + .0003], [0, () => GL.dol + .0011], [0, st(-.0004)]], -1); glPas(zk, SY, SZ, zg, [[0, st(-.0004)], [.0004, st()]], 0, 1); glPas(zk, SY, SZ, zg, [[.0004, st()], [.0030, st()]], 0, 1);
    /* szklo puste w srodku: zgaszone mocno przydymione, przy pozarze to samo szklo robi sie czerwone */
    for (const [nz, mt] of [['T787_SZ_', 'SZKLO'], ['T787_LG_', 'SZKLO_C']]) glPas(nowa(nz + kod, mt), SY, SZ, zg, [[.0005, st(.00005)], [.0006, wys(.0016)], [.0009, wys(.0007)], [.0014, wys(.0002)], [.0021, wys(0)]], 1);
    /* plytka i trzy LED-y w rzedzie wzdluz dzwigni; w pozarze plytka lekko czerwona, a LED-y swieca */
    { const PL = d => [[.0017 - d, () => .0650], [.0017 - d, () => GL.plyta - .0004], [.0021 - d, () => GL.plyta + d]], rd = nowa('T787_RD_' + kod, 'CZARNE'), ld = nowa('T787_RL_' + kod, 'DIODA'), lp = nowa('T787_LP_' + kod, 'DIODA_C');
      glPas(rd, SY, SZ, zg, PL(0), 1);
      /* wneka (uzytkownik, 2026-12-29): plytka w ramce i trzy zwykle, wysokie diody 5 mm; bez odblysnikow i drobnicy */
      const HP = GL.plyta;
      glPas(zk, SY, SZ, zg, [[.0018, () => HP - .0002], [.0018, () => HP + .0011], [.0021, () => HP + .0014], [.0027, () => HP + .0014]], 0, 1); glPas(zk, SY, SZ, zg, [[.0027, () => HP + .0014], [.0030, () => HP + .0011], [.0033, () => HP]], 0, 10); /* 10: ta scianka patrzy do srodka, wiec o stronie decyduje pion */
      /* bryla obrotowa wokol pionu: pary [promien, wysokosc nad plytka] od czubka w dol; gladka = wspolne normalne */
      const obrot = (c, zz, pr, NU = 28) => { for (let i = 0; i < pr.length - 1; i++) { const [r0, h0] = pr[i], [r1, h1] = pr[i + 1], l = Math.hypot(r1 - r0, h1 - h0), n1 = [(r1 - r0) / l, -(h1 - h0) / l], o = c.P.length;
        for (const [r, h, w] of [[r0, h0, pr[i][2]], [r1, h1, pr[i + 1][2]]]) for (let u = 0; u < NU; u++) { const f = u / NU * 2 * Math.PI, C = Math.cos(f), D = Math.sin(f), [nh, nr] = w === undefined ? n1 : [Math.sin(w), Math.cos(w)]; c.P.push(wz([HP + h, SY + C * r, SZ + zz + D * r])); c.N.push([nh, nr * C, nr * D]); c.U.push([0, 0]); }
        for (let u = 0; u < NU; u++) { const w = (u + 1) % NU; for (const q of [[o + u, o + w, o + NU + u], [o + w, o + NU + w, o + NU + u]]) { const [A, B, D] = q.map(e => c.P[e]), v = kr(dod(B, A, -1), dod(D, A, -1)); if (Math.hypot(...v) < 1e-13) continue; c.X.push(...(il(v, dod(dod(c.N[q[0]], c.N[q[1]]), c.N[q[2]])) > 0 ? q : [q[0], q[2], q[1]])); } } } };
      /* dioda: kolnierz, walec, kopulka; g = zapas na zewnatrz (swiecaca lezy na zgaszonej) */
      const dioda = g => { const R = .0025 + g, k = [...Array(7)].map((_, i) => { const w = Math.PI / 2 * (1 - i / 6); return [Math.cos(w) * R, .0053 + Math.sin(w) * R, w]; }); return [...k, [R, .0010, 0]]; }, KOL = [[.0025, .0010], [.0029, .0010], [.0030, .0008], [.0030, 0]];
      const lc = nowa('T787_LC_' + kod, 'POSWIATA');
      for (const zz of [-.0155, 0, .0155]) { obrot(ld, zz, dioda(0)); obrot(ld, zz, KOL); obrot(lp, zz, dioda(.00006));
        /* swiatlo na plytce: plaskie, prawie przezroczyste krazki jeden na drugim, wiec plama gasnie plynnie od diody na zewnatrz */
        for (let i = 0; i < 14; i++) obrot(lc, zz, [[.0024, .00012 + i * .00002], [.0074 - i * .00035, .00012 + i * .00002]]); } }
    /* napisy klada sie na luku gory: h = wysokosc nad szklem */
    const naLuk = c => { c.P.forEach((p, i) => { const q = zg * (p[2] - SZ), t = q / GL.b, x = glTop(t) + p[0] - max[0], d = -.0065 * 1.5 * Math.sqrt(Math.max(0, (1 - t) / 2)) * -.5 / GL.b; c.P[i] = [x, p[1], SZ + zg * (q + glPrzes(x, t))]; c.N[i] = jd([1, 0, -zg * d]); }); };
    /* trzonek: 6,6 mm promienia; dol jest o caly skok nizej, zeby po wyciagnieciu dalej siegal pod panel (do 0.9.20 konczyl sie 8 mm nad nim i glowica wisiala w powietrzu) */
    { const NU = 24, r = .0066, o = zk.P.length; for (const x of [.014 - SKOK, .067]) for (let u = 0; u < NU; u++) { const f = u / NU * 6.283185; zk.P.push([x, Math.cos(f) * r, Math.sin(f) * r]); zk.N.push([0, Math.cos(f), Math.sin(f)]); zk.U.push([0, 0]); } for (let u = 0; u < NU; u++) { const v = (u + 1) % NU; zk.X.push(o + u, o + v, o + NU + u, o + v, o + NU + v, o + NU + u); } }
    skrz(nowa('T787_KL_DZWR_' + kod, 'POLE'), [(.056 + max[0] + .0075) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], L, [(max[0] + .0075 - .056) / 2, (max[1] - min[1]) / 2 + .003, (max[2] - min[2]) / 2 + .003]);
    /* przekrecanie kliknieciem: gorna czesc glowicy, tam gdzie sa cyfry 1 i 2; reszta glowicy wciska dzwignie */
    const gz = (max[2] - min[2]) / 2; for (const [m, q] of [['L', -1], ['P', 1]]) skrz(nowa(`T787_KL_OBR${m}_${kod}`, 'POLE'), dod(dod(pkt(M, [max[0] + .0087, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]), pr, q * .0062), up, gz - .0095), [NN, pr, up], [.0009, .0060, .0115]);
    const wP = (d, h) => dod(pkt(M, [max[0] + h, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]), up, gz - d), sr = start + ((tekst.length - 1) * skok + H) / 2;
    { const a = nowa('T787_NP_' + kod, 'NAPIS'), b = nowa('T787_LB_' + kod, 'BEZ'); /* w pozarze jasny nadruk bez swiecenia (uzytkownik, 2026-12-29) */ napis(a, tekst, wP(sr, .0001), NN, pr, up, H, skok); napis(b, tekst, wP(sr, .0002), NN, pr, up, H, skok); naLuk(a); naLuk(b); }
    const g = nowa('T787_NP_DISCH_' + kod, 'BEZ'); napis(g, 'DISCH', wP(.0044, .00012), NN, pr, up, .0032, 0);
    /* luk ze strzalkami na obu koncach */
    const C = wP(.0079, .00012), pt = (x, y) => dod(dod(C, pr, x), up, y), plat = pk => { const o = g.P.length; pk.forEach(q => { g.P.push(wz(q)); g.N.push(NN); g.U.push([0, 0]); }); for (let i = 1; i < pk.length - 1; i++) { const zw = il(kr(dod(pk[i], pk[0], -1), dod(pk[i + 1], pk[0], -1)), NN) > 0; g.X.push(...(zw ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i])); } };
    const R = .0085, K = .5, na = (f, r) => [Math.sin(f) * r, Math.cos(f) * r - R], NS = 12;
    for (let i = 0; i < NS; i++) { const f0 = -K + 2 * K * i / NS, f1 = -K + 2 * K * (i + 1) / NS; plat([na(f0, R - .00022), na(f0, R + .00022), na(f1, R + .00022), na(f1, R - .00022)].map(q => pt(...q))); }
    napis(g, '1', dod(wP(.0094, .00012), pr, -.0067), NN, pr, up, .0024, 0); napis(g, '2', dod(wP(.0094, .00012), pr, .0067), NN, pr, up, .0024, 0);
    for (const z of [-1, 1]) plat([na(z * (K + .19), R), na(z * K, R + .00075), na(z * K, R - .00075)].map(q => pt(...q)));
    naLuk(g);
  });
  /* CARGO FIRE ARM: napisy w ukladzie samego przycisku gry, wiec chodza razem z nim. Zaglebione okienko (zmierzone): z 8,6-18,4 mm, dno 0,67 mm pod lica. Warstwy od dna w gore, ale nadal w zaglebieniu, bo dokladny model gry moze miec inna glebokosc. */
  /* EXT PWR 8-10: przyciski gry swieca AVAIL zawsze, wiec sa schowane (gra/chowanie.mjs), a w ich miejscu stoja nasze, zaakceptowane przez uzytkownika na renderze. Przyciski z TESTOWE: plytki z napisem tylko w tescie lampek. */
  const GN = DZW > 5 && GNIAZDA[(SCHOWANE['TB_' + DZW] || SCHOWANE['EP_' + DZW] || SCHOWANE['CA_' + DZW] || {}).wezel];
  if (DZW > 7 && DZW < 11) { wynik.push(...przyciskPrad('EP', 'ON', 'AVAIL', GN), ramka('T787_EP_RAMKA', GN)); skrz(nowa('T787_KL_EP_' + DZW, 'POLE'), [0, -.0035, .0067], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [.0129, .0042, .0142]); return wynik; }
  { const t = TESTOWE.find(q => q.nr === DZW), os = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    /* 40 przyciskow sufitu: caly przycisk nasz, gry schowany (chowanie.mjs). Gorny napis pokazuje stan i jak w grze jest widoczny takze bez pradu, prad go tylko podswietla. */
    if (t) { wynik.push(...przyciskPrad('TB', '', '', GN), ramka('T787_TB_RAMKA', GN)); const A = [[0, 1, 0], [-1, 0, 0], [0, 0, 1]];
      if (t.gora) napisG(nowa('T787_TLG_' + DZW, 'CIEPLY'), t.gora, [0, -.0006, .0135], ...A, .0031);
      if (t.dol) napisG(nowa('T787_TLD_' + DZW, t.dolMat || 'BURSZTYN'), t.dol, [0, .00006, .0006], ...A, .0031); else if (t.dol !== false) skrz(nowa('T787_TLP_' + DZW, 'CIEPLY'), [0, .00002, .0003], os, [.0063, .00004, .0005]);
      skrz(nowa('T787_KL_TB_' + DZW, 'POLE'), [0, -.0035, .0067], os, [.0129, .0042, .0142]); return wynik; } }
  /* lampki sufitu od 12: gra/lampki.mjs */
  /* FD: plaska lopatka jak w grze (zmierzona: 2 cm, od 2 x 2 do 8,2 x 3,2 mm); nieruchome pole klikniecia obejmuje oba polozenia */
  /* AURAL CANCEL: caly przycisk nasz, gry schowany. Uklad kokpitu (x w lewo, z do przodu), srodek = wezel gry. Bialy pasek u gory i CANCEL na dole tak jak w grze; pasek gry (osobna naklejka, y = 2,29 mm nad wezlem) lezy pod nasza twarza takze po wcisnieciu.
     Napis widac tez bez swiecenia, bursztynowy zapala sie po uzyciu i w tescie lampek. */
  /* oslona EMER LIGHTS: cienka matowa wykladzina na jej wnetrzu (naroza zmierzone w ukladzie oslony, 0,3 mm nad scianka), bo po otwarciu widac tam jasna smuge gry (zdjecie uzytkownika 2026-12-29). Wisi na oslonie, wiec rusza sie z nia. */
  /* FUEL TO REMAIN: wlasne pokretlo (gra swoim nie umie ruszyc). Uklad: y = od panelu do pilota, z = gora napisow. Wymiary jak pokretlo gry: promien 9,2 mm, wysokosc 18,8 mm. Lewa polowa pola zmniejsza, prawa zwieksza. */
  /* ksztalt wedlug zdjecia pokretla gry od uzytkownika (2026-12-29): gladki trzonek zwezajacy sie ku pilotowi, na nim szersza karbowana nakladka z plaskim czolem, bez kreski; kolory ze zdjecia w dziennym swietle, pod spodem napis gry PULL ON. [wysokosc, promien, glebokosc karbow] */
  if (DZW === JET) { const trzon = nowa('T787_DZL_JET', 'KD_SZARY'), nakl = nowa('T787_DZL_JETN', 'KD_JASNY'), KARBY = 40, NU = KARBY * 4, PR = [[-.0055, .0084, 0], [0, .0084, 0], [.0122, .0070, 0], [.0130, .0064, 0], [.0134, .0066, 0], [.0134, .0086, 0], [.0139, .0092, .0004], [.0180, .0092, .0004], [.0186, .0087, 0], [.0188, .0082, 0], [.0188, 0, 0]], P = PR.map(([h, r, k]) => [...Array(NU)].map((_, u) => { const f = u / NU * 2 * Math.PI, q = r - k * (1 - Math.cos(KARBY * f)) / 2; return [q * Math.sin(f), h, q * Math.cos(f)]; }));
    for (let i = 0; i < PR.length - 1; i++) for (let u = 0; u < NU; u++) { const c = i < 4 ? trzon : nakl, v = (u + 1) % NU, q = [P[i][u], P[i][v], P[i + 1][v], P[i + 1][u]], m = kr(dod(q[1], q[3], -1), dod(q[2], q[0], -1)), l = Math.hypot(...m), N = m.map(x => x / l), o = c.P.length; c.P.push(...q); c.N.push(N, N, N, N); c.U.push([0, 0], [0, 0], [0, 0], [0, 0]);
      for (const t of [[0, 1, 2], [0, 2, 3]]) if (Math.hypot(...kr(dod(q[t[1]], q[t[0]], -1), dod(q[t[2]], q[t[0]], -1))) > 1e-14) c.X.push(...t.map(x => o + x)); }
    const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (const [d, sx, sz] of [['M', .0072, .0034], ['C', 0, .0036], ['P', -.0072, .0034]]) skrz(nowa('T787_KL_JET_' + d, 'POLE'), [sx, .0118, 0], I3, [sz, .0125, .0108]); /* srodek: wyciaganie (PULL ON) */
    return wynik; }
  if (DZW === EMER) { const c = nowa('T787_ZK_EMER', 'CIEMNE'), PR = [[-.00058, -.00033], [-.00297, -.00985], [-.00274, -.01105], [.00399, -.02227]];
    for (let i = 0; i < 3; i++) { const [[y0, z0], [y1, z1]] = [PR[i], PR[i + 1]], n = jd([0, z0 - z1, y1 - y0]), o = c.P.length; for (const [x, y, z] of [[-.00972, y0, z0], [-.00147, y0, z0], [-.00147, y1, z1], [-.00972, y1, z1]]) { c.P.push([x, y, z]); c.N.push(n); c.U.push([0, 0]); } const s = il(kr(dod(c.P[o + 1], c.P[o], -1), dod(c.P[o + 2], c.P[o], -1)), n) > 0; c.X.push(...(s ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); } return wynik; }
  /* PCH: przyciski, ktore trzyma sie wcisniete: 13 waskich lampek, TEST baterii holowania i FIRE/OVHT TEST. Kazdy w ukladzie wlasnego wezla: y = od panelu do pilota. */
  if (DZW === PCH) { const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], NN = [0, 1, 0];
    WASKIE_POZ.forEach((q, i) => { const [x, y, z, w] = q.rotation, R0 = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], R2x = 2 * (x * z + y * w), pr = [0, 0, Math.sign(-R2x)], up = [Math.sign(il(R0, [0, .7, -.7])), 0, 0], n = WASKIE[q.wezel];
      wynik.push(przyciskPlaski('T787_WL_KORPUS_' + i, .00775, .0150, 0, -.008)); if (n) napisG(nowa('T787_WLN_' + i, /towing|_irs$/.test(q.wezel) ? 'CIEPLY' : 'BURSZTYN'), n, [0, .0001, 0], NN, pr, up, .0036);
      skrz(nowa('T787_KL_WL_' + i, 'POLE'), [0, .0006, 0], I3, [.0074, .0016, .0147]);
      if (q.wezel === 'Btn_ovh_cargoFire_push') { const c = nowa('T787_LS_BTL_APU', 'BURSZTYN'); for (const [s, tx] of [[1, 'APU BTL'], [-1, 'DISCH']]) napisG(c, tx, dod([0, .0001, 0], up, s * .0027), NN, pr, up, .0036); } });
    /* ENG BTL 1 i 2 DISCH na konsoli: 29,5 x 15,6 mm, lico 4,3 mm nad wezlem. Do 0.9.33 swiecila je gra, ale tylko przez wcisniecie swojego przycisku, a to slychac bylo przy kazdym tescie lampek (uzytkownik, 2026-12-29). */
    for (const k of [1, 2]) { const i = 12 + k, c = nowa('T787_LS_BTL_' + k, 'BURSZTYN'); wynik.push(przyciskPlaski('T787_WL_KORPUS_' + i, .01475, .0078, .0043, -.0043)); for (const [s, tx] of [[1, 'ENG BTL ' + k], [-1, 'DISCH']]) napisG(c, tx, [0, .0044, s * .0027], NN, [-1, 0, 0], [0, 0, 1], .0036); skrz(nowa('T787_KL_WL_' + i, 'POLE'), [0, .0045, 0], I3, [.0150, .0014, .0080]); }
    /* okragle guziki: [wysokosc, promien] w mm zmierzone z przyciskow gry; dol siega w glab, zeby przy wcisnieciu nie bylo szpary */
    const guzik = (nazwa, PR) => { const c = nowa(nazwa, 'PRZYCISK'), NU = 36; for (let v = 0; v < PR.length - 1; v++) { const [y0, r0] = PR[v], [y1, r1] = PR[v + 1], l = Math.hypot(r1 - r0, y1 - y0), nr = (y1 - y0) / l, ny = (r0 - r1) / l, o = c.P.length;
        for (let u = 0; u <= NU; u++) { const f = u / NU * 2 * Math.PI, C = Math.cos(f), D = Math.sin(f); for (const [y, r] of [PR[v], PR[v + 1]]) { c.P.push([C * r / 1000, y / 1000, D * r / 1000]); c.N.push([C * nr, ny, D * nr]); c.U.push([0, 0]); } }
        for (let u = 0; u < NU; u++) for (const t of [[0, 1, 2], [1, 3, 2]].map(q => q.map(e => o + u * 2 + e))) { const [A, B, E] = t.map(e => c.P[e]), g = kr(dod(B, A, -1), dod(E, A, -1)); if (Math.hypot(...g) > 1e-13) c.X.push(...(il(g, c.N[t[0]]) > 0 ? t : [t[0], t[2], t[1]])); } } };
    guzik('T787_PT_TOW', [[-3, 5.3], [6.2, 5.3], [6.6, 5.2], [6.85, 4.8], [6.8, 3.5], [6, 2.4], [5.7, 1.6], [5.5, 0]]); guzik('T787_PT_POZAR', [[-7.9, 4.05], [-1.2, 4], [-.9, 3.95], [-.4, 3.55], [-.12, 2.85], [-.03, 1.35], [0, 0]]);
    skrz(nowa('T787_KL_TOW_TEST', 'POLE'), [0, .0035, 0], I3, [.0062, .0042, .0062]); skrz(nowa('T787_KL_POZAR_TEST', 'POLE'), [0, 0, 0], I3, [.0050, .0020, .0050]); return wynik; }
  if (DZW === AURAL) { const g = .0031, A = [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], K = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; wynik.push(przyciskPlaski('T787_CA_KORPUS', .0110, .0114, g, -.0030)); skrz(nowa('T787_NP_PASEK', 'BEZ'), [0, g + .00001, .0055], K, [.0063, .00004, .0005]);
    napisG(nowa('T787_NP_AURAL', 'NAPIS'), 'CANCEL', [0, g + .00005, -.0057], ...A, .00246, true); napisG(nowa('T787_LS_AURAL', 'BURSZTYN'), 'CANCEL', [0, g + .0001, -.0057], ...A, .00246, true); return wynik; }
  /* FD: plaska lopatka na trzonku wedlug pomiaru przelacznika gry (2026-12-30); podstawke pod nim ma gra. Baza lezy 1 mm przed osia gry (FD_OS), stad 19 mm zamiast 20. */
  if (DZW > ALTG && DZW < AURAL) { dzwigienka({ kr, il, dod, jd }, nowa('T787_DZL_FD', 'PRZEL'), [0, 0, -1], KSZT_FD);
    skrz(nowa('T787_KL_FD_' + (DZW - ALTG), 'POLE'), [0, 0, -.0100], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [.0056, .0100, .0092]); return wynik; }
  if (DZW > 11 && DZW < ALTG) { const l = LAMPKI.find(q => q.nr === DZW), c = nowa('T787_LAM_' + DZW, l.mat);
    /* gora = zaglebione okienko, tam gra ma swoje ON, wiec najpierw ciemna plytka; dol = plaska polowa pod okienkiem, bez plytki */
    if (!l.dol) skrz(nowa('T787_PLY_' + DZW, 'OKNO'), [0, -.00045, .01375], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [.0102, .00015, .00475]);
    for (const h of l.dol ? [.0001, .0003, .0005] : [-.00025, -.00015, -.00005]) napisG(c, l.tekst, [0, h, l.dol ? .0035 : .0135], [0, 1, 0], [-1, 0, 0], [0, 0, 1], .0031); return wynik; }
  /* IND LTS 11: wlasna dzwigienka. Napisy na panelu gry: u gory TEST, w srodku AUTO, na dole BRT; model gry stoi na TEST. Nasza w spoczynku stoi prosto (AUTO). Os obrotu = x. */
  /* ALTN GEAR: ta sama robota, wymiary przelacznika gry (3,3 mm srednicy, 11 mm dlugosci) */
  if (DZW === 11 || DZW === ALTG || DZW > EMER) { const st = DZW > EMER && DZW < OUTF; dzwigienka({ kr, il, dod, jd }, nowa(DZW === ALTG ? 'T787_DZL_ALTG' : DZW > EMER ? 'T787_DZL_M' : 'T787_DZL_LTS', 'PRZEL'), DZW === ALTG ? ALTG_N : st ? [0, 1, 0] : LTS_N, DZW === ALTG ? KSZT_ALTG : st ? KSZT_STAB : KSZT_LTS); return wynik; }
  if (DZW > 5) { const k = DZW === 6 ? 'PRZOD' : 'TYL', Of = osie(S[DZW === 6 ? 'SAFETY_Push_Fire_CargoFwd' : 'SAFETY_Push_Fire_CargoAft'].M), pr = [Math.sign(-Of[0][0]), 0, 0], up = [0, 0, Math.sign(il(Of[2], [0, .7, -.7]))];
    /* rysunek panelu od uzytkownika (2026-12-29): ARMED w gornym okienku, pod nim osobno czerwone FWD albo AFT, wiec oba moga swiecic naraz */
    /* caly przycisk nasz (przycisk gry schowany w chowanie.mjs); czerwony napis w srodku dolnego pola (uzytkownik, zdjecie 2026-12-29) */
    wynik.push(...przyciskPrad('CA', '', '', GN), ramka('T787_CA_RAMKA', GN));
    for (const [m, mat, tekst, H, zz, h] of [['T787_LP_CARGO_', 'CZERWONE', DZW === 6 ? 'FWD' : 'AFT', .0036, .0006, .00006], ['T787_LS_ARM_', 'CIEPLY', 'ARMED', .0031, .0135, -.0006]]) napisG(nowa(m + k, mat), tekst, [0, h, zz], [0, 1, 0], pr, up, H);
    return wynik; }
  if (DZW) { galki(); return wynik; }
  /* galki Fuel Control: sama gwiazda */
  function galki() {
  for (const [nazwa, n, nr] of [['T787_LP_PALIWO_L', 'FUEL_Switch_Valve_1', 4], ['T787_LP_PALIWO_P', 'FUEL_Switch_Valve_2', 5]]) {
    if (DZW && DZW !== nr) continue;
    const M = DZW ? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] : S[n].M;
    /* prawdziwy ksztalt glowki: bryla obrotowa na osi pochylonej o 25 stopni, [odleglosc wzdluz osi, promien] w mm zmierzone z modelu gry; nakladka lezy 0,4 mm nad nia */
    const o = [0, .422618, -.906308], q = [0, .906308, .422618], PR = [[18.6, 8.9], [19.1, 10.9], [19.6, 11.35], [20.6, 11.2], [21.6, 10.9], [25.4, 10.9], [27.4, 10.45], [29.6, 9.4], [31.6, 7.85], [33.3, 5.75], [34.4, 3.85], [35, 1.9], [35.15, 0]], NU = 48, NV = PR.length - 1;
    /* przy pozarze swieci sama gwiazda, galka zostaje ciemna i bez szkla: cala czerwona, bez bialego srodka, ramiona do samego brzegu galki (uzytkownik, 2026-12-29); piec ramion, jedno w strone pilota, ku koncom szersze (zdjecie @787guide) */
    { const g = nowa(nazwa, 'CZERWONE'), Mo = osie(M), sw = a => [0, 1, 2].map(k => Mo[0][k] * a[0] + Mo[1][k] * a[1] + Mo[2][k] * a[2]), st = sw(q)[2] < 0 ? 1 : -1, H = .4;
      /* punkt na glowce w odleglosci r od osi, odsuniety o H wzdluz prostopadlej do powierzchni */
      const p3 = (a, b) => { const r = Math.hypot(a, b); let v = NV; while (v > 6 && r > PR[v - 1][1]) v--; const [A0, r0] = PR[v], [A1, r1] = PR[v - 1], s = (r - r0) / (r1 - r0), l = Math.hypot(r1 - r0, A0 - A1), na = (r1 - r0) / l, nr = (A0 - A1) / l, R = r + H * nr, A = A0 + (A1 - A0) * s + H * na, ca = r ? a / r : 1, sb = r ? b / r : 0;
        return [wz(pkt(M, [0, 1, 2].map(k => o[k] * A / 1000 + (k ? 0 : ca * R / 1000) + q[k] * (sb * R / 1000 + .00025)))), jd(sw([0, 1, 2].map(k => o[k] * na + (k ? 0 : ca * nr) + q[k] * sb * nr)))]; };
      const szer = r => { const T = [[0, .3], [3, .34], [6, .42], [9, .5], [10.4, .48], [10.88, .3]]; let i = 1; while (i < T.length - 1 && r > T[i][0]) i++; const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); }, RR = [0, .9, 1.9, 2.9, 3.85, 4.8, 5.75, 6.8, 7.85, 8.6, 9.4, 9.9, 10.2, 10.45, 10.7, 10.88];
      for (let e = 0; e < 5; e++) { const f = st * (Math.PI / 2 + e * 2 * Math.PI / 5), dx = Math.cos(f), dy = Math.sin(f), b0 = g.P.length;
        /* rzedy punktow sa rowno oddalone od osi, wiec brzeg ramienia nie wychodzi poza glowke */
        RR.forEach(r => [-1, -.5, 0, .5, 1].forEach(s => { const w = szer(r) * s, x = Math.sqrt(Math.max(0, r * r - w * w)) , [P, N] = p3(dx * x - dy * w, dy * x + dx * w); g.P.push(P); g.N.push(N); g.U.push([0, 0]); }));
        for (let i = 0; i < RR.length - 1; i++) for (let k = 0; k < 4; k++) { const a = b0 + i * 5 + k; for (const t of [[a, a + 1, a + 5], [a + 1, a + 6, a + 5]]) { const [A, B, D] = t.map(x => g.P[x]), n = kr(dod(B, A, -1), dod(D, A, -1)); if (Math.hypot(...n) > 1e-13) g.X.push(...(il(n, g.N[t[0]]) > 0 ? t : [t[0], t[2], t[1]])); } } } }
  }
  }
  /* ladownie: pola ARM FWD / AFT (napisy wisza na samych przyciskach, wyzej) i DISCH pod oslona, ktora otwiera gra. Miejsce DISCH = srodek oslony na plaszczyznie sasiednich przyciskow */
  { const G = [0, .7, -.7], F = S.SAFETY_Push_Fire_CargoFwd, Of = osie(F.M), os = [0, 2].sort((a, b) => Math.abs(Of[b][0]) - Math.abs(Of[a][0])), NN = Of[1], pr = wPrawo(Of[os[0]]), up = wGore(Of[os[1]], G), sr = q => pkt(q.M, [(q.min[0] + q.max[0]) / 2, q.max[1], (q.min[2] + q.max[2]) / 2]);
    for (const [k, n] of [['PRZOD', 'SAFETY_Push_Fire_CargoFwd'], ['TYL', 'SAFETY_Push_Fire_CargoAft']]) pole('T787_KL_ARM_' + k, n, .002);
    /* rozladowane butle: wszystkie trzy lampki nasze, w czesci PCH. Lampka APU (Btn_ovh_cargoFire_push) nie ma w grze zadnego zdarzenia, wiec tam zostaje nasz napis na plytce, wedlug rysunku */
    /* waskie lampki: korpusy nasze, wszystkie poziomo (29 x 15 mm); napis tylko w tescie lampek, a APU BTL DISCH takze po rozladowaniu butli */
    /* sa w osobnej czesci (PCH), bo wciskaja sie */ }
  /* przyciski kursora przy klawiaturach: 1 EFB, 2 L, 3 R, 4 LWR; prawa strona wedlug napisow w kokpicie. Pole obejmuje caly przycisk razem z lampka i siega panelu, zeby nigdzie nie lapal sie przycisk gry z jego starym dymkiem. */
  for (let i = 1; i < 9; i++) { const [x, z] = [[.21672, 25.99992], [.19954, 26.0138], [.18277, 26.0138], [.16598, 25.99992], [-.16658, 25.99992], [-.1829, 26.0138], [-.19979, 26.0138], [-.21586, 25.99992]][i - 1], y = .84789, os = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    skrz(nowa('T787_KL_KUR_' + i, 'POLE'), [x, y - .0004, z + .00165], os, [.0082, .0016, .00785]);
    /* gra swieci wszystkimi lampkami naraz: zgaszona lampka przykrywa kazda, a zielona widac tylko nad wybranym ekranem. Miejsce i wysokosc panelu (0,8 mm pod przyciskiem) policzone ze zdjecia z gry. */
    skrz(nowa('T787_ZP_' + i, 'GASNACA'), [x, y - .0013, z + .00715], os, [.0042, .0009, .0011]); skrz(nowa('T787_LK_' + i, 'ZIELONY'), [x, y - .0003, z + .00715], os, [.0036, .0001, .0007]); }
  /* drzwi kokpitu (zmierzone): z kokpitu do kabiny i z powrotem. Powrot tylko liczy klikniecia, a widok zmienia doKokpitu() w systemy.js: zapis kamery z samego pola nie dzialal (uzytkownik, 2026-12-30). Pole od strony kokpitu lezy 11 cm przed drzwiami, bo zamek wystaje, a pod nim gra ma swoje wyjscie z samolotu */
  { const os = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; skrz(nowa('T787_KL_DRZWI_KOKPIT', 'POLE'), [.5215, 1.4, 24.255], os, [.4235, 1.094, .145]); 
    /* od strony kabiny drzwi zaslania zaslona (z 23,22) i scianka gry (23,894); pole do 0.9.6 lezalo za nimi i klikniecie lapala gra */
    skrz(nowa('T787_KL_DRZWI_KABINA', 'POLE'), [.615, 1.385, 23.18], os, [.455, 1.0, .015]);
    /* drzwi 1L-4R (numery jak INTERACTIVE POINT): cienkie pole tuz przed wewnetrzna strona, zeby klikniecie nie wysadzalo z samolotu */
    [[1.88, 21.62, 22.9], [2.32, 6.6, 7.88], [2.32, -10.4, -9.11], [2.05, -27.01, -25.72]].forEach(([x, z0, z1], i) => [1, -1].forEach((s, k) => skrz(nowa('T787_KL_DRZ_' + (i * 2 + k), 'POLE'), [s * (x - .03), 1.375, (z0 + z1) / 2], os, [.01, .995, (z1 - z0) / 2]))); }
  /* przelacznik swiatel (LIGHTING_Switch_Master, zmierzony): w modelu gry nieruchomy i bez zdarzen */
  /* pod oslona, ktora otwiera sama gra: zamknieta zaslania pole */
  skrz(nowa('T787_KL_ALTG', 'POLE'), [-.0267, 1.0467, 26.3255], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [.0062, .0068, .0066]);
  for (const [k, s] of [['G', -1], ['D', 1]]) skrz(nowa('T787_KL_LTS_' + k, 'POLE'), [-.15875, 1.779, 25.8531 + s * .0073], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [.008, .0165, .0072]);
  /* AURAL CANCEL: miejsce zmierzone w kokpicie, przycisk = DZWIGNIE nr AURAL */
  { skrz(nowa('T787_KL_AURAL', 'POLE'), [-.043, .8474, 25.60639], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [.0112, .0014, .0116]);
    /* 0.9.28-0.9.29: pole obejmowalo cala oslone, wiec nie dalo sie jej otworzyc, a klik w nia wyciszal dzwonek (uzytkownik, 2026-12-29). Teraz tylko sam przycisk i tylko przy otwartej oslonie. */ }
  galki();
  /* STAB CUTOUT pod oslonami i reczne OUTFLOW VALVE: gorna polowa OPEN, dolna CLOSE (napisy na panelu gry), trzyma sie przycisk */
  for (const k of [1, 2]) { const os = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [sx, sy, sz] = SCHOWANE['STAB_' + k].translation, [ox, oy, oz] = SCHOWANE['OUTF_' + k].translation;
    skrz(nowa('T787_KL_STAB_' + k, 'POLE'), [sx, sy + .763 * .0110, sz - .647 * .0110], [[1, 0, 0], [0, .763, -.647], [0, .647, .763]], [.0060, .0115, .0118]);
    for (const [d, s] of [['O', -1], ['Z', 1]]) skrz(nowa(`T787_KL_OUTR_${k}_${d}`, 'POLE'), [ox, oy - .0085, oz - .0070 + s * .0064], os, [.0070, .0145, .0063]); }
  /* skrzynka maski: plaszczyzna z rogow otworu w panelu, miejsca zmierzone ze zrzutu z gry (blad dopasowania kamery ok. 1 px) */
  const n1 = jd([-.3459, .9368, -.0515]), rg = [[1.3089, .9662, 25.6095], [1.3051, .966, 25.6308], [1.2435, .9418, 25.6038], [1.2412, .9415, 25.6145]];
  for (const [nr, z] of [[1, 1], [2, -1]]) {
    const lu = p => [p[0] * z, p[1], p[2]], n = lu(n1), sr = lu(rg.reduce((s, p) => dod(s, p, .25), [0, 0, 0])); let u = jd(lu(dod(dod(rg[0], rg[1]), dod(rg[2], rg[3]), -1))); u = jd(dod(u, n, -il(u, n))); const w0 = kr(n, u), w = w0[2] > 0 ? w0 : w0.map(q => -q);
    /* okienko: pierwszy pomiar byl o 11 mm za daleko od fotela i 2,8 mm w tyl (zdjecie z gry; zgadza sie tez odleglosc od krawedzi panelu). Suwak lezy 52 mm blizej fotela i 1,8 mm w przod. */
    const okno = dod(dod(lu([1.3275, .9735, 25.6176]), u, -.011), w, .0028), suw = dod(dod(okno, u, -.052), w, .0018);
    skrz(nowa('T787_KL_TLEN_SUWAK_' + nr, 'POLE'), dod(suw, n, .001), [u, w, n], [.036, .0095, .003]);
    /* wskaznik przeplywu: mala gwiazdka, ktorej ramiona rozszerzaja sie do plusa (uzytkownik, 2026-12-29). Trzy ksztalty pokazywane po kolei, wymiary na oko: [dlugosc ramienia, polowa szerokosci przy srodku, na koncu] */
    [[.0020, .0006, .0001], [.0034, .0008, .0008], [.0046, .0010, .0018]].forEach(([R, a, b], e) => { const k = nowa(`T787_LP_TLEN_${nr}_${e + 1}`, 'KRZYZ'), pt = (x, y) => dod(dod(dod(okno, n, .0007), u, x), w, y), ob = [];
      for (const [cx, cy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (const [q, s] of [[a, -a], [R, -b], [R, b]]) ob.push(pt(cx * q - cy * s, cy * q + cx * s));
      [dod(okno, n, .0007), ...ob].forEach(p => { k.P.push(wz(p)); k.N.push(n); k.U.push([0, 0]); }); for (let i = 0; i < 12; i++) { const A = i + 1, B = (i + 1) % 12 + 1, zg = il(kr(dod(k.P[A], k.P[0], -1), dod(k.P[B], k.P[0], -1)), n) > 0; k.X.push(...(zg ? [0, A, B] : [0, B, A])); } });
  }

  /* papier: wychodzi ze szczeliny z tylu panelu srodkowego, opada za polke. 40 pasow po 6 mm */
  const tor = [[25.2235, .8445], [25.2110, .8420], [25.1980, .8365], [25.1870, .8305], [25.1810, .8225], [25.1785, .8120], [25.1775, .7000], [25.1775, .5000]], SEG = 40, KR = .006, W = .108;
  const naT = d => { for (let i = 0; i < tor.length - 1; i++) { const [a, b] = [tor[i], tor[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return a.map((x, k) => x + (b[k] - x) * d / l); d -= l; } };
  for (let i = 0; i < SEG; i++) {
    const c = nowa('T787_PAPIER_' + i, 'PAPIER'), a = naT(i * KR), b = naT((i + 1) * KR), t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t), n = [0, -t[0] / l, t[1] / l];
    for (const s of [1, -1]) { const p = [[W, a, i], [-W, a, i], [-W, b, i + 1], [W, b, i + 1]], o = c.P.length;
      for (const [x, q, d] of p) { c.P.push(wz(dod([x, q[1], q[0]], n, s * .00008))); c.N.push(n.map(v => v * s)); c.U.push(s > 0 ? [(x + W) / (2 * W), 1 - d / SEG] : [.004, .5 + d * .0001]); }
      const [A, B, C] = [c.P[o], c.P[o + 1], c.P[o + 2]], zg = il(kr(dod(B, A, -1), dod(C, A, -1)), n) * s > 0; c.X.push(...(zg ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); }
  }
  /* kartka na klipsie po lewej od EFB kapitana: miejsce z dwoch zrzutow (blad ok. 4 mm). Zwisa pionowo z klipsa, na zagieciu konsoli przechodzi w skos. Pomniejszona do 121 x 135 mm: pelna nie miesci sie na konsoli i wchodzilaby w skrzynke maski. */
  { const N = 40, W2 = .0605, DL = .1345, n0 = jd([-.449, .665, -.597]), rG = jd([-.58, -.05, .815]), rD = jd([-.8, 0, .598]), R = [];
    let P = dod([1.1494, 1.055, 25.9177], rG, .01); const P0 = [1.1149, .9999, 25.9603], wys = p => il(dod(p, P0, -1), n0), gl = f => f * f * (3 - 2 * f);
    for (let i = 0; i <= N; i++) { const h = wys(P), f = gl(Math.min(1, Math.max(0, (.022 - h) / .017))), r = jd(dod(rG.map(q => q * (1 - f)), rD, f)), sk = jd(dod([0, -1, 0], n0, -il([0, -1, 0], n0))), d = jd(dod([0, -(1 - f), 0], sk, f)); let nn = kr(r, d); if (il(nn, n0) < 0) nn = nn.map(q => -q); R.push([P, r, jd(nn)]); P = dod(P, d, DL / N); const b = .005 - wys(P); if (b > 0) P = dod(P, n0, b); }
    const paski = Array.from({ length: N / 2 }, (_, i) => nowa('T787_KLIPS_' + i, 'KLIPS'));
    for (const s of [1, -1]) for (let i = 0; i < N; i++) { const c = paski[i >> 1], o = c.P.length;
      for (const [k, x] of [[i, -1], [i, 1], [i + 1, 1], [i + 1, -1]]) { const [p, r, n] = R[k]; c.P.push(wz(dod(dod(p, r, x * W2), n, s * .0001))); c.N.push(n.map(q => q * s)); c.U.push(s > 0 ? [(x + 1) / 2, k / N] : [.004, .5 + k * .0001]); }
      const [A, B, C] = [c.P[o], c.P[o + 1], c.P[o + 2]], zg = il(kr(dod(B, A, -1), dod(C, A, -1)), R[i][2]) * s > 0; c.X.push(...(zg ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); }
  }
  return wynik;
}
/* podpis po najechaniu, w obu trybach obslugi kokpitu; zastepuje napis gry o niesprawnym przycisku */
/* Zatrzask lapie tylko lewy przycisk, tak jak w kazdym przycisku z SDK (LockFlagsTemporary). Bez tego gra przyjmowala tez prawy, ktory sluzy do kamery (uzytkownik, 2026-12-29). */
export const TYLKO_LEWY = `
				<Lock>False</Lock>
				<LockFlagsTemporary>LeftSingle</LockFlagsTemporary>`;
export const podpis = t => `
				<IMTooltipsInstances>
					<IMDefault><TooltipID>${t}</TooltipID></IMDefault>
					<IMDrag><TooltipEntries><TTTitle RPN="True">'${t}'</TTTitle></TooltipEntries></IMDrag>
				</IMTooltipsInstances>`;
const NAZWY = { JET_C: 'FUEL TO REMAIN: PULL ON / PUSH AUTO', JET_M: 'FUEL TO REMAIN: DECREASE (CLICK OR WHEEL)', JET_P: 'FUEL TO REMAIN: INCREASE (CLICK OR WHEEL)', ...Object.fromEntries(WASKIE_POZ.map((q, i) => ['WL_' + i, WASKIE_OPIS[q.wezel] + ' LIGHT: PUSH TO TEST'])), WL_13: 'ENG BTL 1 DISCH LIGHT: PUSH TO TEST', WL_14: 'ENG BTL 2 DISCH LIGHT: PUSH TO TEST', TOW_TEST: 'TOWING BATTERY TEST (HOLD)', ...Object.fromEntries(TESTOWE.map(q => ['TB_' + q.nr, q.opis])), FD_1: 'F/D L: ON / OFF', FD_2: 'F/D R: ON / OFF', ...Object.fromEntries(['1L', '1R', '2L', '2R', '3L', '3R', '4L', '4R'].map((d, i) => ['DRZ_' + i, `DOOR ${d}: OPEN / CLOSE (ON GROUND)`])), POZAR_TEST: 'FIRE/OVHT TEST', TLEN_GALKA: 'OXYGEN EMERGENCY/TEST', TLEN_SUWAK: 'OXYGEN RESET/TEST', DRUK_PWR: 'PRINTER POWER', DRUK_SLEW: 'PRINTER SLEW', DRUK_CANC: 'PRINTER CANCEL', DRUK_TEST: 'PRINTER TEST/RESET', ARM_PRZOD: 'CARGO FIRE ARM FWD (CLICK OR WHEEL)', ARM_TYL: 'CARGO FIRE ARM AFT (CLICK OR WHEEL)', EP_8: 'EXT PWR: FWD L', EP_9: 'EXT PWR: FWD R', EP_10: 'EXT PWR: AFT', AURAL: 'AURAL CANCEL', DZW_SILNIK_L: 'L ENGINE FIRE SWITCH: PULL', DZW_SILNIK_P: 'R ENGINE FIRE SWITCH: PULL', DZW_APU: 'APU FIRE SWITCH: PULL', OBRL_SILNIK_L: 'TURN LEFT: BOTTLE 1', OBRP_SILNIK_L: 'TURN RIGHT: BOTTLE 2', OBRL_SILNIK_P: 'TURN LEFT: BOTTLE 1', OBRP_SILNIK_P: 'TURN RIGHT: BOTTLE 2', OBRL_APU: 'TURN: APU BOTTLE', OBRP_APU: 'TURN: APU BOTTLE', LTS_G: 'IND LTS: UP (TEST - AUTO)', LTS_D: 'IND LTS: DOWN (AUTO - BRT)', ALTG: 'ALTN GEAR: NORM / DOWN', KUR_1: 'CURSOR: EFB', KUR_2: 'CURSOR: L', KUR_3: 'CURSOR: R', KUR_4: 'CURSOR: LWR', PAPIER: 'PUT PAPER ON CLIP', KLIPS: 'REMOVE PAPER', STAB_1: 'STAB CUTOUT L2: NORM / CUTOUT', STAB_2: 'STAB CUTOUT R2: NORM / CUTOUT', OUTR_1_O: 'OUTFLOW VALVE FWD: OPEN (HOLD)', OUTR_1_Z: 'OUTFLOW VALVE FWD: CLOSE (HOLD)', OUTR_2_O: 'OUTFLOW VALVE AFT: OPEN (HOLD)', OUTR_2_Z: 'OUTFLOW VALVE AFT: CLOSE (HOLD)', DRZWI_KOKPIT: 'ENTER CABIN', DRZWI_KABINA: 'BACK TO COCKPIT' };
const nazwa = n => { const k = n.replace(/^T787_(KL_)?/, '').replace('DZWR_', 'DZW_'), m = /^KUR_(\d)$/.exec(k), t = NAZWY[m && +m[1] > 4 ? 'KUR_' + [2, 3, 4, 1][m[1] - 5] : k] || NAZWY[k.replace(/_\d+$/, '')]; if (!t) throw Error('brak podpisu: ' + n); return t; };
/* zachowanie tych czesci w grze */
export function dodatkiXml(czesci, DZW = 0) {
  const G = '&gt;', E = '&lt;', trzyma = (l, wc, pu) => [`(M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{ 1 (${G}L:MOD787_${l}) ${wc} } els{ (M:Event) 'LeftRelease' scmi 0 == (M:Event) 'Unlock' scmi 0 == or if{ 0 (${G}L:MOD787_${l}) ${pu} } }`, true];
  const STUKA = nr => `6 (${G}L:MOD787_EPW_${nr}) ${stukaj(1)}`;
  const klik = (l, wc) => [`(M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{ (L:MOD787_${l}) 1 + (${G}L:MOD787_${l}) ${wc} }`, false], INOP = k => `1 (${G}B:B787_INOP_AVIONICS_BTN_PEDESTAL_BACK_${k}_Push)`;
  /* Wszystko klika sie lewym przyciskiem, prawy nie dziala nigdzie (uzytkownik, 2026-12-29: wczesniej pomylil strony). ARM ma tez kolko: w gore uzbraja, w dol rozbraja. */
  const KOLKO = /^T787_KL_ARM_/;
  const PR_ZD = "(M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{";
  const zKolkiem = (x, n) => { const m = /^T787_KL_(ARM_\w+)$/.exec(n), kolo = '+WheelUp+WheelDown', zd = "(M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or" + ` (M:Event) 'WheelUp' scmi 0 == (L:MOD787_${m[1]}, number) 0.5 ${E} and or (M:Event) 'WheelDown' scmi 0 == (L:MOD787_${m[1]}, number) 0.5 ${G} and or if{`;
    if (x.split(PR_ZD).length !== 3) throw Error('kolko: ' + n);
    return x.replace('<IMDefault>LeftSingle</IMDefault>', `<IMDefault>LeftSingle${kolo}</IMDefault>`).replace('<IMDrag>Lock</IMDrag>', `<IMDrag>Lock${kolo}</IMDrag>`).split(PR_ZD).join(zd); };
  const mysz = ([kod, tr, kolo]) => `
			<MouseRect>
				<IMCursorsInstances>
					<IMDefault><Cursor>Hand</Cursor></IMDefault>
					<IMDrag><Cursor>Hand</Cursor></IMDrag>
				</IMCursorsInstances>
				<IMMouseFlagsInstances>
					<IMDefault>LeftSingle${tr ? '+LeftRelease' : ''}${kolo ? '+WheelUp+WheelDown' : ''}</IMDefault>
					<IMDrag>Lock${tr ? '+Unlock' : ''}${kolo ? '+WheelUp+WheelDown' : ''}</IMDrag>
				</IMMouseFlagsInstances>@PODPIS@${TYLKO_LEWY}
				<CallbackCode>
					<IMCodeInstances>
						<IMDefault>${kod}</IMDefault>
						<IMDrag>${kod}</IMDrag>
					</IMCodeInstances>
				</CallbackCode>
			</MouseRect>`;
  /* dzwignia: klik ciagnie albo wciska (licznik + trzymanie, bo zablokowana trzeba przytrzymac), kolko przekreca */
  const dzwignia = nr => { const ile = (n, d) => `(L:MOD787_${n}_${nr}) ${d} + (${G}L:MOD787_${n}_${nr})`; return [`(M:Event) 'WheelUp' scmi 0 == if{ ${ile('KL_OBR', 1)} } els{ (M:Event) 'WheelDown' scmi 0 == if{ ${ile('KL_OBR', -1)} } els{ (M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{ ${ile('KL_DZW', 1)} 1 (${G}L:MOD787_DZW_TRZ_${nr}) } els{ (M:Event) 'LeftRelease' scmi 0 == (M:Event) 'Unlock' scmi 0 == or if{ 0 (${G}L:MOD787_DZW_TRZ_${nr}) } } } }`, true, true]; };
  const widac = kod => `
			<Visibility>
				<Parameter>
					<Code>${kod}</Code>
				</Parameter>
			</Visibility>`, /* bez OverrideBaseEmissive=FALSE gra wyrzuca kolor materialu i swieci na bialo; ekrany html maja kolor z obrazu, wiec zostaja po staremu */ swieci = (a, b, ekran) => `
			<Material>
				<EmissiveFactor>
					<Parameter>
						<Code>(A:AMBIENT LIGHT SENSOR, Number) 1 4000 ${a} ${b} (F:MapRange)${ekran ? '' : ` sp0 ${b} l0 (L:MOD787_LTS_BRT, number) 0.5 ${G} ?`}</Code>
					</Parameter>${ekran ? '' : `
					<OverrideBaseEmissive>FALSE</OverrideBaseEmissive>`}
				</EmissiveFactor>
			</Material>`;
  /* nakladki galek paliwa w modelu tabletu sa tylko na wypadek, gdyby te przyczepione do galek sie nie wczytaly */
  const BRAK = k => `(L:MOD787_DZW_${{ PALIWO_L: 4, PALIWO_P: 5 }[k]}, number) 0.5 ${E}`;
  const EPJEST = `(L:MOD787_PRAD_Z, number) 0.5 ${G}`;
  /* 1 EFB, 2 MFD kapitana, 3 MFD oficera, 4 dolny, 5 PFD kapitana, 6 PFD oficera. Po stronie kapitana L = PFD, R = MFD (uzytkownik, 2026-12-29); u oficera odpowiednio L = jego MFD, R = jego PFD, bo tak stoja jego ekrany */
  const KUR = [0, 1, 5, 2, 4, 3, 6, 4, 1];
  const OGIEN = { SILNIK_L: 'ENG ON FIRE:1', PALIWO_L: 'ENG ON FIRE:1', SILNIK_P: 'ENG ON FIRE:2', PALIWO_P: 'ENG ON FIRE:2', APU: 'APU ON FIRE DETECTED' }, WLASNY = { APU: 'APU', CARGO_PRZOD: 'PRZOD', CARGO_TYL: 'TYL' }, LTS = ` (L:XMLVAR_LTS_Test, number) 0.5 ${G} or`;
  return czesci.map(({ name: n }) => { let s = '', m;
    if (n === 'T787_KL_POZAR_TEST') s = mysz(trzyma('POZAR_TEST', `1 (${G}B:AIRLINER_CARGO_FIRE_TEST_Push) ${stukaj(1)}`, `1 (${G}B:AIRLINER_CARGO_FIRE_TEST_Release) ${stukaj(0)}`));
    else if ((m = /^T787_KL_(TLEN_\w+)$/.exec(n))) s = mysz(trzyma(m[1], '', ''));
    else if (n === 'T787_KL_DRUK_SLEW') s = mysz(trzyma('DRUK_SLEW', INOP('SLEW'), ''));
    else if ((m = /^T787_KL_DRUK_(\w+)$/.exec(n))) s = mysz(klik('DRUK_' + m[1], INOP(m[1])));
    else if ((m = /^T787_LP_TLEN_(\d)_(\d)$/.exec(n))) s = widac(`(L:MOD787_TLEN_ROZ_${m[1]}, number) ${m[2]} ==`) + swieci(.02, .5);
    else if ((m = /^T787_(?:L[PBCG]|SZ)_(.+)$/.exec(n))) { const o = OGIEN[m[1]], w = WLASNY[m[1]], pali = `(L:MOD787_POZAR_SW, number) 0.5 ${G}` + (o ? ` (A:${o}, bool)${/^ENG/.test(o) ? ` (L:MOD787_BRAK_DET, number) 0.5 ${E} and (L:MOD787_ZGASZONY_${o.slice(-1)}, number) 0.5 ${E} and` : ''} or` : '') + (w ? ` (L:MOD787_OGIEN_${w}, number) 0.5 ${G} or` : '') + LTS + ` (L:MOD787_POZAR_PRAD, number) 0.5 ${G} and` + (!DZW && /^PALIWO/.test(m[1]) ? ` ${BRAK(m[1])} and` : ''); s = /_SZ_/.test(n) ? widac(pali + ' !') : widac(pali) + (/_LB_/.test(n) ? '' : swieci(.05, .9)); }
    else if (/^T787_ZP_/.test(n) || (DZW && /^T787_(ZK|NP|RD|RM|RL)_/.test(n))) return '';
    else if ((m = /^T787_KL_OBR([LP])_(\w+)$/.exec(n))) { const nr = DZWIGNIE_POZ.findIndex(q => q.kod === m[2]) + 1, d = m[1] === 'L' ? -1 : 1, ob = `(L:MOD787_KL_OBR_${nr})`; s = widac(`(L:MOD787_CIAG_POZ_${nr}, number) 50 ${G}`) + mysz([`(M:Event) 'WheelUp' scmi 0 == if{ ${ob} 1 + (${G}L:MOD787_KL_OBR_${nr}) } els{ (M:Event) 'WheelDown' scmi 0 == if{ ${ob} 1 - (${G}L:MOD787_KL_OBR_${nr}) } els{ (M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{ ${ob} ${d} + (${G}L:MOD787_KL_OBR_${nr}) } } }`, false, true]); }
/* EXT PWR: AVAIL na wszystkich trzech (uzytkownik, 2026-12-29; gra tez podaje EXTERNAL POWER AVAILABLE:3); wlaczyc mozna tylko podlaczone, wylaczyc zawsze */
    else if (/^T787_(EP|CA|TB|WL)_(KORPUS|OKNO|RAMKA)(_\d+)?$|^T787_PT_/.test(n)) return '';
    else if ((m = /^T787_WLN_(\d+)$/.exec(n))) s = widac(waska(+m[1], WASKIE_POZ[m[1]].wezel)) + swieci(.05, .9);
    else if ((m = /^T787_KL_WL_(\d+)$/.exec(n))) s = mysz(trzyma('WLT_' + m[1], stukaj(1), stukaj(0)));
    else if (n === 'T787_KL_TOW_TEST') s = mysz(trzyma('TOW_TEST', stukaj(1), stukaj(0)));
    else if (n === 'T787_EP_ON') s = widac(`(A:EXTERNAL POWER ON:${DZW - 7}, bool) ${WTESCIE} or`) + swieci(.05, .9);
    else if (n === 'T787_EP_AVAIL') s = widac(`${EPJEST} (A:EXTERNAL POWER ON:${DZW - 7}, bool) ! and ${WTESCIE} or`) + swieci(.05, .9);
    else if ((m = /^T787_KL_FD_(\d)$/.exec(n))) s = mysz([`${PR_ZD} ${m[1]} (${G}K:TOGGLE_FLIGHT_DIRECTOR) }`, false]);
    else if (/^T787_KL_EP_/.test(n)) s = mysz([`${PR_ZD} ${STUKA(DZW)} ${EPJEST} (A:EXTERNAL POWER ON:${DZW - 7}, bool) or if{ ${DZW - 7} (${G}K:TOGGLE_EXTERNAL_POWER) } }`, false]);
    else if ((m = /^T787_TL([GDP])_(\d+)$/.exec(n))) { const q = TESTOWE.find(l => l.nr === +m[2]); s = (m[1] === 'P' ? '' : widac(m[1] === 'G' ? `${q.stan} ${WTESCIE} or` : `${q.ostrz}${q.wlasny ? '' : ` ${PRAD} and`} ${WTESCIE} or`)) + (q.wlasny ? swieci(.05, .9) : swieci(.05, .9).replace('</Code>', ` ${PRAD} *</Code>`)); }
    /* co robi klik: gra/lampki.mjs. Oslony nie sprawdzamy: zamknieta zaslania pole, tak samo jak nad RAT i DISCH */
    else if ((m = /^T787_KL_TB_(\d+)$/.exec(n))) { const q = TESTOWE.find(l => l.nr === +m[1]); s = (q.oslona ? widac(q.oslona) : '') + mysz([`${PR_ZD} ${q.klik} }`, false]); }
    else if ((m = /^T787_(PLY|LAM)_(\d+)$/.exec(n))) s = widac(lampkaKod(+m[2])) + (m[1] === 'LAM' ? swieci(.05, .9) : '');
    else if ((m = /^T787_KL_DRZ_(\d)$/.exec(n))) s = mysz(klik('KL_DRZ_' + m[1], ''));
    else if (/^T787_DZL_/.test(n)) return '';
    else if ((m = /^T787_KL_DZWR?_(\w+)$/.exec(n))) s = mysz(dzwignia(DZWIGNIE_POZ.findIndex(q => q.kod === m[1]) + 1));
    else if (/^T787_KL_(LTS_[GD]|ALTG)$/.test(n)) s = mysz(klik(n.slice(5), ''));
    else if ((m = /^T787_KL_DRZWI_(\w+)$/.exec(n))) s = mysz([PR_ZD + ' ' + (m[1] === 'KOKPIT' ? `(A:CAMERA VIEW TYPE AND INDEX:0, Enum) 2 == (A:CAMERA VIEW TYPE AND INDEX:1, Enum) (A:CAMERA VIEW TYPE AND INDEX MAX:2, Number) 1 - == and ! if{ (A:CAMERA VIEW TYPE AND INDEX:0, Enum) (${G}L:MOD787_KAM_T) (A:CAMERA VIEW TYPE AND INDEX:1, Enum) (${G}L:MOD787_KAM_I) 2 (${G}A:CAMERA VIEW TYPE AND INDEX:0, Enum) (A:CAMERA VIEW TYPE AND INDEX MAX:2, Number) 1 - (${G}A:CAMERA VIEW TYPE AND INDEX:1, Enum) }` : `(L:MOD787_KL_KOKPIT) 1 + (${G}L:MOD787_KL_KOKPIT)`) + ' }', false]);
    else if (n === 'T787_KL_JET_C') { const ile = d => `(L:MOD787_KL_JET) ${d} + (${G}L:MOD787_KL_JET)`; s = mysz([`(M:Event) 'WheelUp' scmi 0 == if{ ${ile(1)} } els{ (M:Event) 'WheelDown' scmi 0 == if{ ${ile(-1)} } els{ ${klik('KL_JET_C', '')[0]} } }`, false, true]); }
    else if ((m = /^T787_KL_JET_([MP])$/.exec(n))) { const ile = d => `(L:MOD787_KL_JET) ${d} + (${G}L:MOD787_KL_JET)`; s = mysz([`(M:Event) 'WheelUp' scmi 0 == if{ ${ile(1)} } els{ (M:Event) 'WheelDown' scmi 0 == if{ ${ile(-1)} } els{ (M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{ ${ile(m[1] === 'P' ? 1 : -1)} } } }`, false, true]); }
    else if ((m = /^T787_KL_STAB_(\d)$/.exec(n))) s = widac(`(B:COMMON_STAB_TRIM_${+m[1] + 1}_COVER_COVER) 0.5 ${G}`) + mysz(klik('KL_STAB_' + m[1], STUKA(EMER + +m[1])));
    else if ((m = /^T787_KL_OUTR_(\d)_([OZ])$/.exec(n))) s = mysz(trzyma(`OUTR_${m[1]}_${m[2]}`, STUKA(OUTF - 1 + +m[1]), ''));
    else if ((m = /^T787_KL_(ARM_PRZOD|ARM_TYL|AURAL)$/.exec(n))) s = (m[1] === 'AURAL' ? widac(`(B:COMMON_LOCK_PEDESTAL_AURAL_CANCEL_COVER) 0.5 ${G}`) : '') + mysz(klik('KL_' + m[1], { ARM_PRZOD: STUKA(6), ARM_TYL: STUKA(7), AURAL: STUKA(AURAL) }[m[1]] || ''));
    else if ((m = /^T787_KL_KUR_(\d)$/.exec(n))) s = mysz([`${KUR[m[1]]} (${G}L:MOD787_KURSOR) ${KUR[m[1]]} (${G}L:MOD787_KURSOR_W${m[1] < 5 ? 1 : 2}) ${m[1] < 5 ? 0 : 1} (${G}L:MOD787_KURSOR_STR) (L:MOD787_KURSOR_SKOK) 1 + (${G}L:MOD787_KURSOR_SKOK) 1 (${G}B:B787_INOP_AVIONICS_BTN_PEDESTAL_00${m[1]}_Push)`, false]);
    /* swieci tylko lampka ekranu, na ktorym kursor naprawde stoi */
    else if ((m = /^T787_LK_(\d)$/.exec(n))) s = widac(`(L:MOD787_KURSOR, number) ${KUR[m[1]]} == (L:XMLVAR_LTS_Test, number) 0.5 ${G} or (A:ELECTRICAL MAIN BUS VOLTAGE, volts) 20 ${G} and`) + swieci(.03, .6);
    else if ((m = /^T787_PB_(\w+)$/.exec(n))) s = widac(`(L:MOD787_LS_${m[1]}, number) 0.5 ${G}`);
    else if (n === 'T787_LS_BTL_APU') s = widac(`(L:MOD787_LS_BTL_APU, number) 0.5 ${G} ${waska(WASKIE_POZ.findIndex(q => q.wezel === 'Btn_ovh_cargoFire_push'), '')} or`) + swieci(.02, .5);
    else if ((m = /^T787_LS_BTL_(\d)$/.exec(n))) s = widac(`(L:MOD787_LS_BTL_${m[1]}, number) 0.5 ${G} (L:MOD787_WLT_${12 + +m[1]}, number) 0.5 ${G} (L:MOD787_POZAR_PRAD, number) 0.5 ${G} and or`) + swieci(.02, .5);
    else if ((m = /^T787_LS_(\w+)$/.exec(n))) s = widac(`(L:MOD787_LS_${m[1]}, number) 0.5 ${G}`) + swieci(.02, .5);
    else if ((m = /^T787_PAPIER_(\d+)$/.exec(n))) s = widac(`(L:MOD787_PAPIER, number) ${m[1]} ${G}`) + swieci(.004, .6, true) + mysz(klik('DRUK_ODERWIJ', ''));
    else if ((m = /^T787_KLIPS_(\d+)$/.exec(n))) s = widac(`(L:MOD787_KLIPS, number) 0 ${G} (L:MOD787_KLIPS_DL, number) ${2 * m[1]} ${G} and`) + swieci(.004, .6, true) + mysz(klik('KL_KLIPS', ''));
    else throw Error(n);
    if (KOLKO.test(n)) s = zKolkiem(s, n);
    return `		<Component ID="${n}" Node="${n}">${s.replace('@PODPIS@', () => podpis(nazwa(n)))}\n		</Component>\n`; }).join('');
}

/* Zrzut paliwa: wlasna smuga za kazda dysza (klatki: narzedzia/smuga.py). Do 0.9.45 byl tu gotowy efekt gry (zrzut balastu wodnego), ktorego w locie nie bylo widac (uzytkownik, 2026-12-30); platy z klatkami dzialaja juz przy plomieniach silnika.
   L:MOD787_SMUGA_n ustawia zrzut() w systemy.js. Miejsce policzone ze zrzutu z zewnatrz i rozpietosci 60,05 m, dlugosc i szerokosc: na oko, do sprawdzenia w locie. Do 0.9.51 smuga miala przy dyszy kilka cm i szybko nikla, wiec z daleka byla ledwo widoczna kreska. */
/* Od 0.9.58: koniec prawdziwej rurki miedzy lotka a klapa, zmierzony na siatce skrzydla gry [+-21,159; 1,724; -13,04]. Skrzydlo ugina sie w locie, wiec smuga jedzie razem z nim: UGIECIE = przesuniecie rurki w klipie gry Wing_Flex co 10%, 50% = skrzydlo proste.
   Zachowania skrzydla sa zablokowane, wiec przeliczenie WING FLEX PCT na klip (50 + 50 x) jest przyjete z tego, ze polowa klipu to skrzydlo proste (odczyt w locie: 0,231). */
const DYSZE = [['L', 21.159, 1], ['P', -21.159, 2]], DY = 1.724, DZ = -13.04, SM_KL = 8, SM_TEMPO = 14, SM_DL = 130, SM_POL = 14, SM_KATY = [0, 60, 120];
const UGIECIE = [[.017, -1.002, -.006], [.021, -.802, -.008], [.021, -.601, -.009], [.017, -.401, -.008], [.01, -.2, -.005], [0, 0, 0], [-.012, .277, .017], [-.031, .553, .038], [-.057, .829, .061], [-.09, 1.103, .088], [-.129, 1.377, .119]];
export const zrzutRuch = () => ({ pudelko: [[-28, -7, DZ - SM_DL - 1], [28, 9, DZ + 1]], osie: DYSZE.map(([s]) => ({ name: 'T787_SMUGA_OS_' + s, dzieci: Array.from({ length: SM_KL }, (_, k) => `T787_SMUGA_${s}_${k}`) })),
  klipy: DYSZE.map(([s, x]) => ({ name: 'mod787_smuga_' + s.toLowerCase(), os: 'T787_SMUGA_OS_' + s, path: 'translation', wart: UGIECIE.map(([a, b, c]) => [a * Math.sign(x) || 0, b, c]) })) });
export const TEKST_SMUGA = ['SMUGA'];
export const zrzutCzesci = () => DYSZE.flatMap(([s, x]) => Array.from({ length: SM_KL }, (_, k) => { const c = { name: `T787_SMUGA_${s}_${k}`, mat: 'SMUGA', P: [], N: [], U: [], X: [] };
  SM_KATY.forEach((kat, nr) => { const a = kat * Math.PI / 180, o = [Math.cos(a), Math.sin(a)], f = (k + nr * 3) % SM_KL, u0 = f % 4 / 4, v0 = Math.floor(f / 4) / 2;
    for (const st of [1, -1]) { const i = c.P.length; /* normalna w gore z obu stron: mgla ma byc rowno jasna */
      for (let q = 0; q <= SM_POL; q++) { const t = Math.pow(q / SM_POL, 1.8), sz = .1 + 5.4 * Math.pow(t, .6); for (const p of [-1, 1]) { c.P.push([x + o[0] * p * sz, DY + o[1] * p * sz - 2.2 * t * t, DZ - t * SM_DL]); c.N.push([0, 1, 0]); c.U.push([u0 + (p + 1) / 8 * .98 + .0025, v0 + (1 - t) * .498 + .001]); } }
      for (let q = 0; q < SM_POL; q++) { const m = i + q * 2; c.X.push(...(st > 0 ? [m, m + 1, m + 2, m + 1, m + 3, m + 2] : [m, m + 2, m + 1, m + 1, m + 2, m + 3])); } } }); return c; }));
export const zrzutXml = `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c31-2b64-4f0e-8c19-787fde1a0787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Zrzut787.gltf"/>
	</LODS>
	<Behaviors>
		<Include ModelBehaviorFile="Asobo_EX1\\ExteriorDefs.xml"/>
		<Component ID="T787_ZGLOS_ZRZUT">
			<Update Frequency="1">
				1 (&gt;L:MOD787_ZRZUT_JEST)
			</Update>
${DYSZE.map(([s, , n]) => `			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>mod787_smuga_${s.toLowerCase()}</ANIM_NAME>
				<ANIM_CODE>(A:WING FLEX PCT:${n}, percent over 100) 50 * 50 + 0 max 100 min</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>False</ANIM_WRAP>
			</UseTemplate>
`).join('')}		</Component>
${DYSZE.flatMap(([s, , n]) => Array.from({ length: SM_KL }, (_, k) => `		<Component ID="T787_SMUGA_${s}_${k}" Node="T787_SMUGA_${s}_${k}">
			<Visibility>
				<Parameter>
					<Code>(L:MOD787_SMUGA_${n}, number) 0.5 &gt; if{ (E:SIMULATION TIME, second) ${SM_TEMPO} * flr ${SM_KL} % ${k} == } els{ 0 }</Code>
				</Parameter>
			</Visibility>
		</Component>
`)).join('')}	</Behaviors>
</ModelInfo>
`;

/* Brakujaca polowa podlogi przy drzwiach nr 2: model gry ma tam tylko jeden z dwoch trojkatow prostokata (zmierzone narzedziem, na wszystkich LOD). Rogi z siatki obok, kolor i polysk = srednia z tekstury plytek. Pas 4 mm pod sasiadem, zeby nie bylo szpary. */
/* 0.9.2-0.9.5: latka byla plaska, jednostronna i przyczepiona do wnetrza, i w grze jej nie bylo. Teraz jest plyta 3 cm (widoczna z obu stron), tak samo zamocowana jak czesci kokpitu gry; L:MOD787_PODLOGA = 1 mowi, ze sie wczytala. */
export const podlogaCzesci = () => { const X = 2.767, Z0 = 4.899, Z1 = 8.0433, Y = .3738, H = .032, c = { name: 'T787_PODLOGA', mat: 'PODLOGA', P: [], N: [], U: [], X: [] };
  /* druga dziura: przod kabiny, od scianki kokpitu do drzwi 1R (gra ma tylko trojkat z lewej strony; rogi z jej siatki, prawy brzeg = odbicie lewego) */
  /* cala podloga przejscia, a nie sama brakujaca polowa: latka obok trojkata gry sie odcinala (uzytkownik, 2026-12-29). Lezy 2 mm nad podloga gry (.3718), wiec zaslania jej trojkat. */
  const LATY = [[[-X, Z1], [X, Z1], [X, Z0], [-X, Z0]], [[-2.7197, 20.7316], [-2.2215, 23.9598], [2.2215, 23.9598], [2.7197, 20.7316]]];
  const sc = (pk, n) => { const o = c.P.length, [a, b, e] = pk, u = b.map((q, i) => q - a[i]), v = e.map((q, i) => q - a[i]), zg = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0;
    pk.forEach(p => { c.P.push(p); c.N.push(n); c.U.push(uv(p[0], p[2])); }); for (let i = 1; i < pk.length - 1; i++) c.X.push(...(zg ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i])); };
  /* rzut tekstury = ten sam co na trojkacie gry obok (zmierzony z jej UV, bez calych powtorzen) */
  const RZUT = [(x, z) => [(x + X) * .18811 - .0449, (z - 4.899) * .18824 - .0488], (x, z) => [.4102 + (z - 20.732) * .18897, -.2207 - (x + 2.72) * .18829]]; let uv;
  for (const R of LATY) { uv = RZUT[LATY.indexOf(R)]; sc(R.map(([x, z]) => [x, Y, z]), [0, 1, 0]); sc(R.map(([x, z]) => [x, Y - H, z]), [0, -1, 0]);
  const sx = R.reduce((q, p) => q + p[0] / 4, 0), sz = R.reduce((q, p) => q + p[1] / 4, 0); R.forEach((p, i) => { const q = R[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let n = [(q[1] - p[1]) / l, 0, -(q[0] - p[0]) / l]; if (n[0] * (p[0] - sx) + n[2] * (p[1] - sz) < 0) n = n.map(w => -w); sc([[p[0], Y, p[1]], [q[0], Y, q[1]], [q[0], Y - H, q[1]], [p[0], Y - H, p[1]]], n); });
  }
  return [c]; };
export const podlogaXml = `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c31-2b64-4f0e-8c19-787f100a0787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Podloga787.gltf"/>
	</LODS>
	<Behaviors>
		<Component ID="T787_ZGLOS_PODLOGA">
			<Update Frequency="1">
				1 (&gt;L:MOD787_PODLOGA)
			</Update>
		</Component>
	</Behaviors>
</ModelInfo>
`;

/* Nakladki dzwigni jako osobne czesci przyczepione do dzwigni gry: ruszaja sie razem z nia. Kazda zglasza sie zmienna, a wtedy zapasowa w modelu tabletu znika. */
/* dzwignie pozarowe, dzwigienka lampek i ALTN GEAR wisza na HIPS, bo ich wezly gry sa schowane w pulpicie */
const LTS_N = [0, -.9415, -.337];
/* ALTN GEAR: prosta prostopadla do panelu; NORM = w gore, DOWN = w dol */
/* F/D: os dzwigni prostopadla do panelu MCP, ktory jest pochylony o 24,2 stopnia (normalna z przyciskow obok: 0, 0.4095, -0.9123). Do 0.9.31 braly obrot z przelacznika gry, a on patrzyl 20 stopni w dol, wiec cala dzwignia zwisala (uzytkownik, zdjecie 2026-12-29).
   1 mm w strone pilota, zeby kolnierz przykryl krazek podstawy z gry. */
export const STAB_KATY = [-18, -40.3, -62.6];
export const FD_OS = t => ({ translation: [t[0], t[1] + .0004095, t[2] - .0009123], rotation: [Math.sin(12.0865 * Math.PI / 180), 0, 0, Math.cos(12.0865 * Math.PI / 180)] });
const ALTG = 12 + LAMPKI.length + TESTOWE.length, AURAL = ALTG + 3, EMER = AURAL + 1, OUTF = EMER + 3, PCH = OUTF + 2, JET = PCH + 1, OSTATNI = JET, ALTG_N = [0, .415, -.91];
/* za ALTN GEAR ida przelaczniki FD: kapitan, pierwszy oficer */
export const DZWIGNIE = [...Array(OSTATNI)].map((_, i) => i + 1).map(nr => ({ nr, wezel: nr === EMER ? 'lock_ovh_emerLights' : nr >= ALTG || nr < 4 || (nr > 5 && nr < 12) || TESTOWE.some(q => q.nr === nr) ? 'HIPS' : nr > 11 ? LAMPKI.find(l => l.nr === nr).wezel : 'FUEL_Switch_Valve_' + (nr - 3) }));
/* wyciaganie 30 mm i obrot 60 stopni w kazda strone: na oko, zrodla podaja tylko kolejnosc ruchow. Os x = trzonek, dodatni kat = w lewo (butla 1), patrzac od strony pilota. */
const SKOK = .03, KAT = 60;
const PCHANE = [...WASKIE_POZ.map((q, i) => ({ kod: 'WL_' + i, l: 'WLT_' + i, gdzie: q, skok: .001, dzieci: ['T787_WL_KORPUS_' + i, ...(WASKIE[q.wezel] ? ['T787_WLN_' + i] : []), 'T787_KL_WL_' + i, ...(q.wezel === 'Btn_ovh_cargoFire_push' ? ['T787_LS_BTL_APU'] : [])] })),
  ...[1, 2].map(k => ({ kod: 'WL_' + (12 + k), l: 'WLT_' + (12 + k), gdzie: SCHOWANE['BTL_' + k], skok: .001, dzieci: ['T787_WL_KORPUS_' + (12 + k), 'T787_LS_BTL_' + k, 'T787_KL_WL_' + (12 + k)] })),
  { kod: 'TOW', l: 'TOW_TEST', gdzie: { translation: SCHOWANE.PT_TOW.translation, rotation: WASKIE_POZ.find(q => q.wezel === 'Btn_ovhd_towing_batt2').rotation }, skok: .002, dzieci: ['T787_PT_TOW', 'T787_KL_TOW_TEST'] }, { kod: 'POZAR', l: 'POZAR_TEST', gdzie: SCHOWANE.PT_POZAR, skok: .001, dzieci: ['T787_PT_POZAR', 'T787_KL_POZAR_TEST'] }];
export const ruchDzwigni = nr => {
  if (nr === 11) return { osie: [{ name: 'T787_BAZA_LTS', ...SCHOWANE.LTS, dzieci: ['T787_OBR_LTS'] }, { name: 'T787_OBR_LTS', dzieci: ['T787_DZL_LTS'] }], klipy: [{ name: 'mod787_lts', os: 'T787_OBR_LTS', path: 'rotation', wart: [-30, -15, 0, 15, 30].map(q => [Math.sin(q * Math.PI / 360), 0, 0, Math.cos(q * Math.PI / 360)]) }] };
  /* obrot wokol x: dodatni kat pochyla czubek w dol */
  if (nr === ALTG) return { osie: [{ name: 'T787_BAZA_ALTG', ...SCHOWANE.ALTG, dzieci: ['T787_OBR_ALTG'] }, { name: 'T787_OBR_ALTG', dzieci: ['T787_DZL_ALTG'] }], klipy: [{ name: 'mod787_altg', os: 'T787_OBR_ALTG', path: 'rotation', wart: [20, 0, -20].map(q => [Math.sin(q * Math.PI / 360), 0, 0, Math.cos(q * Math.PI / 360)]) }] };
  /* FD: ON = 24 stopnie w gore (tak stoi w modelu gry), OFF = 24 w dol; dodatni kat podnosi czubek */
  if (nr === EMER) return null;
  /* pelny obrot w 16 kluczach; w prawo (patrzac od pilota) = wiecej */
  if (nr === JET) { const b = Math.atan2(-.337, -.9415) / 2; /* y obraca sie na normalna panelu (0, -.9415, -.337) */ return { osie: [{ name: 'T787_BAZA_JET', translation: SCHOWANE.JET.translation, rotation: [Math.sin(b), 0, 0, Math.cos(b)], dzieci: ['T787_CIAG_JET', 'T787_KL_JET_M', 'T787_KL_JET_C', 'T787_KL_JET_P'] }, { name: 'T787_CIAG_JET', dzieci: ['T787_OBR_JET'] }, { name: 'T787_OBR_JET', dzieci: ['T787_DZL_JET', 'T787_DZL_JETN'] }], klipy: [{ name: 'mod787_jet_ciag', os: 'T787_CIAG_JET', path: 'translation', wart: [[0, 0, 0], [0, .004, 0]] }, { name: 'mod787_jet', os: 'T787_OBR_JET', path: 'rotation', wart: [...Array(17)].map((_, i) => [0, -Math.sin(i * Math.PI / 16), 0, Math.cos(i * Math.PI / 16)]) }] }; }
  /* skok wcisniecia na oko: lampki i FIRE/OVHT TEST 1 mm, TEST baterii 2 mm z siedmiu wystajacych */
  if (nr === PCH) { const osie = [], klipy = []; PCHANE.forEach(({ kod, gdzie: { translation, rotation }, skok, dzieci }) => { osie.push({ name: 'T787_BAZA_' + kod, translation, ...(rotation ? { rotation } : {}), dzieci: ['T787_WCIS_' + kod] }, { name: 'T787_WCIS_' + kod, dzieci }); klipy.push({ name: 'mod787_pch_' + kod.toLowerCase(), os: 'T787_WCIS_' + kod, path: 'translation', wart: [[0, 0, 0], [0, -skok, 0]] }); }); return { osie, klipy }; }
  if (nr === AURAL) return { osie: [{ name: 'T787_BAZA_CA', ...SCHOWANE.AURAL, dzieci: ['T787_WCIS_CA'] }, { name: 'T787_WCIS_CA', dzieci: ['T787_CA_KORPUS', 'T787_NP_PASEK', 'T787_NP_AURAL', 'T787_LS_AURAL'] }], klipy: [{ name: 'mod787_ep_' + nr, os: 'T787_WCIS_CA', path: 'translation', wart: [[0, 0, 0], [0, -.0006, 0]] }] };
  /* STAB: NORM = tam, gdzie do 0.9.32 stal CUTOUT, a CUTOUT tyle samo po drugiej stronie prostej z konsoli, w dol do pilota (uzytkownik, 2026-12-29). Konsola jest tu pochylona o 40,3 stopnia (zmierzone: normalna 0, .763, -.647); dzwignia gry tez lezy ok. 16 stopni w gore od tej prostej. Do 0.9.32 katy liczone byly od pionu. OUTFLOW: sam wraca na srodek. */
  if (nr > EMER) { const st = nr < OUTF, k = nr - (st ? EMER : OUTF - 1), { translation } = SCHOWANE[(st ? 'STAB_' : 'OUTF_') + k]; return { osie: [{ name: 'T787_BAZA_M', translation, dzieci: ['T787_OBR_M'] }, { name: 'T787_OBR_M', dzieci: ['T787_DZL_M'] }], klipy: [{ name: 'mod787_m_' + nr, os: 'T787_OBR_M', path: 'rotation', wart: (st ? STAB_KATY : [-15, 0, 15]).map(q => [Math.sin(q * Math.PI / 360), 0, 0, Math.cos(q * Math.PI / 360)]) }] }; }
  if (nr > ALTG) { const k = nr - ALTG; return { osie: [{ name: 'T787_BAZA_FD', ...FD_OS(SCHOWANE['FD_' + k].translation), dzieci: ['T787_OBR_FD', 'T787_KL_FD_' + k] }, { name: 'T787_OBR_FD', dzieci: ['T787_DZL_FD'] }], klipy: [{ name: 'mod787_fd_' + k, os: 'T787_OBR_FD', path: 'rotation', wart: [-14, 0, 14].map(q => [Math.sin(q * Math.PI / 360), 0, 0, Math.cos(q * Math.PI / 360)]) }] }; }
  { const q = TESTOWE.find(l => l.nr === nr); if (q) return { osie: [{ name: 'T787_BAZA_TB', ...SCHOWANE['TB_' + nr], dzieci: ['T787_WCIS_TB', 'T787_TB_RAMKA'] }, { name: 'T787_WCIS_TB', dzieci: ['T787_TB_KORPUS', 'T787_TB_OKNO', ...(q.gora ? ['T787_TLG_' + nr] : []), ...(q.dol === false ? [] : [(q.dol ? 'T787_TLD_' : 'T787_TLP_') + nr]), 'T787_KL_TB_' + nr] }], klipy: [{ name: 'mod787_ep_' + nr, os: 'T787_WCIS_TB', path: 'translation', wart: [[0, 0, 0], [0, -.0022, 0]] }] }; }
  /* EXT PWR: wcisniecie 2 mm w glab panelu (na oko) */
  if (nr > 7 && nr < 11) return { osie: [{ name: 'T787_BAZA_EP', ...SCHOWANE['EP_' + nr], dzieci: ['T787_WCIS_EP', 'T787_EP_RAMKA'] }, { name: 'T787_WCIS_EP', dzieci: ['KORPUS', 'OKNO', 'ON', 'AVAIL'].map(q => 'T787_EP_' + q).concat('T787_KL_EP_' + nr) }], klipy: [{ name: 'mod787_ep_' + nr, os: 'T787_WCIS_EP', path: 'translation', wart: [[0, 0, 0], [0, -.002, 0]] }] };
  if (nr === 6 || nr === 7) { const k = nr === 6 ? 'PRZOD' : 'TYL'; return { osie: [{ name: 'T787_BAZA_CA', ...SCHOWANE['CA_' + nr], dzieci: ['T787_WCIS_CA', 'T787_CA_RAMKA'] }, { name: 'T787_WCIS_CA', dzieci: ['T787_CA_KORPUS', 'T787_CA_OKNO', 'T787_LP_CARGO_' + k, 'T787_LS_ARM_' + k] }], klipy: [{ name: 'mod787_ep_' + nr, os: 'T787_WCIS_CA', path: 'translation', wart: [[0, 0, 0], [0, -.002, 0]] }] }; }
  if (nr > 3) return null; const { kod } = DZWIGNIE_POZ[nr - 1], ob = [1, .5, 0, -.5, -1].map(q => q * KAT * Math.PI / 360);
  return { osie: [{ name: 'T787_BAZA_' + kod, ...SCHOWANE['DZW_' + nr], dzieci: ['T787_CIAG_' + kod] }, { name: 'T787_CIAG_' + kod, dzieci: ['T787_OBR_' + kod] }, { name: 'T787_OBR_' + kod, dzieci: ['ZK', 'SZ', 'RD', 'RL', 'KL_DZWR', 'KL_OBRL', 'KL_OBRP', 'NP', 'LP', 'LC', 'LG', 'LB', 'NP_DISCH'].map(q => `T787_${q}_${kod}`) }],
    klipy: [{ name: 'mod787_ciag_' + nr, os: 'T787_CIAG_' + kod, path: 'translation', wart: [[0, 0, 0], [SKOK, 0, 0]] }, { name: 'mod787_obrot_' + nr, os: 'T787_OBR_' + kod, path: 'rotation', wart: ob.map(f => [Math.sin(f), 0, 0, Math.cos(f)]) }] }; };
/* polozenie dochodzi do celu plynnie: 30 krokow na sekunde, caly ruch 1/3 s */
const ruchXml = nr => { const krok = (poz, cel) => `${cel} (L:${poz}, number) - -10 max 10 min (L:${poz}, number) + (&gt;L:${poz}, number)`, an = (n, k) => `			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>${n}</ANIM_NAME>
				<ANIM_CODE>${k}</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>False</ANIM_WRAP>
			</UseTemplate>
`; return `		<Component ID="T787_RUCH_${nr}">
			<Update Frequency="30">
				${krok('MOD787_CIAG_POZ_' + nr, `(L:MOD787_CIAG_${nr}, number) 100 *`)} ${krok('MOD787_OBR_POZ_' + nr, `(L:MOD787_OBR_${nr}, number) 50 *`)}
			</Update>
${an('mod787_ciag_' + nr, `(L:MOD787_CIAG_POZ_${nr}, number)`)}${an('mod787_obrot_' + nr, `(L:MOD787_OBR_POZ_${nr}, number) 50 +`)}		</Component>
`; };
/* Klikniecie = dzwiek samej gry (uzytkownik, 2026-12-29: stary dzwiek): wciskamy jej ukryty przycisk i zaraz go puszczamy. Zapalanie lampek ta droga bylo w grze slychac. Przyciski z dzialajacym zdarzeniem B: stukaja same. */
const ZD_KLIK = nr => (nr > 5 && nr < 11) || nr === AURAL || nr > EMER || TESTOWE.some(q => q.nr === nr);
/* wlaczony zostaje nizej, wylaczony wystaje; bez stanu (EXT PWR, DISCH, RAT) odskakuje */
const WCIS = nr => (TESTOWE.find(q => q.nr === nr) || {}).wcis || (nr === 6 || nr === 7 ? `(L:MOD787_ARM_${nr === 6 ? 'PRZOD' : 'TYL'}, number) 0.5 &gt;` : `(L:MOD787_EPW_${nr}, number) 0 &gt;`);
const PUSC = nr => `(L:MOD787_EPW_${nr}, number) 1 - 0 max (&gt;L:MOD787_EPW_${nr}, number)${ZD_KLIK(nr) ? ` (L:MOD787_EPW_${nr}, number) 1 == if{ ${stukaj(0)} }` : ''}`;
const ruchMaly = (kod, klip, cel) => `		<Component ID="T787_RUCH_${kod}">
			<Update Frequency="30">
				${cel} (L:MOD787_${kod}_POZ, number) - -25 max 25 min (L:MOD787_${kod}_POZ, number) + (&gt;L:MOD787_${kod}_POZ, number)
			</Update>
			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>${klip}</ANIM_NAME>
				<ANIM_CODE>(L:MOD787_${kod}_POZ, number)</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>False</ANIM_WRAP>
			</UseTemplate>
		</Component>
`;
/* FUEL TO REMAIN: jeden zabek = 1/16 obrotu = 500 kg; pozycja goni licznik KL_JET, zawijana do 0-100 */
const jetXml = `		<Component ID="T787_RUCH_JET">
			<Update Frequency="30">
				(L:MOD787_KL_JET, number) 6.25 * (L:MOD787_JET_POZ, number) - 0.4 * (L:MOD787_JET_POZ, number) + (&gt;L:MOD787_JET_POZ, number)
			</Update>
			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>mod787_jet</ANIM_NAME>
				<ANIM_CODE>(L:MOD787_JET_POZ, number) 100 / (L:MOD787_JET_POZ, number) 100 / flr - 100 *</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>True</ANIM_WRAP>
			</UseTemplate>
		</Component>
`;
export const dzwigniaXml = (nr, czesci) => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{3f1e7a${nr.toString(16).padStart(2, '0')}-5c42-4b7d-9a10-787d21a078${nr.toString(16).padStart(2, '0')}}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Dzwignia787.gltf"/>
	</LODS>
	<Behaviors>${nr < 4 || nr > 5 ? '\n		<Include ModelBehaviorFile="Asobo_EX1\\ExteriorDefs.xml"/>' : ''}
		<Component ID="T787_ZGLOS_${nr}">
			<Update Frequency="1">
				1 (&gt;L:MOD787_DZW_${nr})${nr > ALTG && nr < AURAL ? ` (L:MOD787_DZW_${ALTG + 1}, number) (L:MOD787_DZW_${ALTG + 2}, number) * (&gt;L:MOD787_FD_OSOBNO)` : ''}
			</Update>
		</Component>
${nr === JET ? jetXml + ruchMaly('JETC', 'mod787_jet_ciag', '(L:MOD787_JET_KG, number) 0 &gt; 100 *') : nr === PCH ? PCHANE.map(q => ruchMaly('PCH_' + q.kod, 'mod787_pch_' + q.kod.toLowerCase(), `(L:MOD787_${q.l}, number) 0.5 &gt; 100 *`)).join('') : nr > ALTG && nr < AURAL ? ruchMaly('FD_' + (nr - ALTG), 'mod787_fd_' + (nr - ALTG), `(A:AUTOPILOT FLIGHT DIRECTOR ACTIVE:${nr - ALTG}, bool) 100 *`) : nr < 4 ? ruchXml(nr) : (nr > 5 && nr < 11) || nr === AURAL || TESTOWE.some(q => q.nr === nr) ? ruchMaly('EP_' + nr, 'mod787_ep_' + nr, `${PUSC(nr)} ${WCIS(nr)} 100 *`) : nr === 11 ? ruchMaly('LTS', 'mod787_lts', '(L:XMLVAR_LTS_Test, number) 0.5 &gt; 50 * 50 + (L:MOD787_LTS_BRT, number) 0.5 &gt; 50 * -') : nr === ALTG ? ruchMaly('ALTG', 'mod787_altg', '(L:MOD787_ALTG, number) 0.5 &gt; 100 *') : nr > EMER ? ruchMaly('M_' + nr, 'mod787_m_' + nr, PUSC(nr) + ' ' + (nr < OUTF ? `(L:MOD787_STAB_${nr - EMER}, number) 0.5 &gt; 100 *` : `(L:MOD787_OUTR_${nr - OUTF + 1}_O, number) 0.5 &gt; 50 * 50 + (L:MOD787_OUTR_${nr - OUTF + 1}_Z, number) 0.5 &gt; 50 * -`)) : ''}${dodatkiXml(czesci, nr)}	</Behaviors>
</ModelInfo>
`;
