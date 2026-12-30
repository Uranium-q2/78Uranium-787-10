"""Wlasne tekstury naszego agregatu (GPU) i RAT: python narzedzia/tekstury_modeli.py <gpu.json> [folder PNG]; same przelaczniki: python narzedzia/tekstury_modeli.py przel [folder PNG]; wneka i klapa RAT: python narzedzia/tekstury_modeli.py ratwn <obraz wneki> [folder PNG].
Tekstura jest mnoznikiem barwy materialu (bialy = czysty lakier). Brud wynika z ksztaltu modelu: osadza sie w zaglebieniach i splywa w dol, krawedzie sa przetarte."""
import sys, os, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ktx2
KAT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gra', 'tekstury'); f4 = np.float32; rng = np.random.default_rng(12)
def gf(a, o, mode=None):  # rozmycie Gaussa przez FFT
    oy, ox = (o, o) if np.isscalar(o) else o; h, w = a.shape; fy = np.exp(-2 * (np.pi * oy * np.fft.fftfreq(h)) ** 2).astype(f4)[:, None]; fx = np.exp(-2 * (np.pi * ox * np.fft.rfftfreq(w)) ** 2).astype(f4)[None]
    return np.fft.irfft2(np.fft.rfft2(a.astype(f4)) * (fy * fx), s=(h, w)).astype(f4)
def szum(h, w, sy, sx): n = gf(rng.standard_normal((h // 2, w // 2)).astype(f4), (sy / 2, sx / 2), mode='wrap'); n /= n.std(); return np.asarray(Image.fromarray(n).resize((w, h), Image.BILINEAR))
szum0 = szum
gl = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mie(a, k, t): return a * (1 - t[..., None]) + np.array(k, f4) * t[..., None]
def zapisz(kat, nazwa, A, C, png):
    os.makedirs(f'{KAT}/{kat}', exist_ok=True)
    for s, q in (('albd', A), ('comp', C)):
        q = np.clip(q, 0, 1) * 255; ktx2.zapisz(f'{KAT}/{kat}/{nazwa}_{s}.png.ktx2', q, s)
        if png: Image.fromarray(q.astype('u1')).save(f'{png}/{nazwa}_{s}.png')
def gpu(plik, png):
    W, H, M = 2048, 4096, 2048 / 4.2; D = np.full((H, W), np.nan, f4); ca, sa = np.cos(-.42), np.sin(-.42); tr = []
    for c in json.load(open(plik)):
        if 'baseColorTexture' not in c['m']['pbrMetallicRoughness']: continue
        P = np.array(c['P'], f4); U = np.array(c['U'], f4) * [W, H]; X = np.array(c['X']).reshape(-1, 3); dx, dz = P[:, 0] + 6.6, P[:, 2] - 29.6; a = dx * ca + dz * sa; b = -dx * sa + dz * ca; y = P[:, 1] + 4.445 - P[:, 2] * .0114; N = np.array(c['N'], f4)[X].sum(1)
        for t, n in zip(X, N):
            v = U[t, 1].mean() / M; r = 0 if v < 2.05 else 1 if v < 4.15 else 2 if v < 6.3 else (3 if U[t, 0].mean() / M < 2.1 else 4)
            if r == 2 and n[1] < 0: continue
            tr.append(([b, -b, y, a, -a][r][t].mean(), U[t], [b, -b, y, a, -a][r][t]))
    D[:] = -9e9  # glebia: w kazdym punkcie wygrywa czesc najbardziej na zewnatrz
    for _, u, zz in tr:
        x0, y0 = np.maximum(np.floor(u.min(0) - .5), 0).astype(int); x1, y1 = np.minimum(np.ceil(u.max(0) + .5).astype(int), [W, H]); A, B, G = u; w = (B[0] - A[0]) * (G[1] - A[1]) - (B[1] - A[1]) * (G[0] - A[0])
        if abs(w) < 1e-4 or x1 <= x0 or y1 <= y0: continue
        px = np.arange(x0, x1, dtype=f4)[None] + .5; py = np.arange(y0, y1, dtype=f4)[:, None] + .5; s = ((px - A[0]) * (G[1] - A[1]) - (py - A[1]) * (G[0] - A[0])) / w; q = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) / w
        ok = (s >= -1e-4) & (q >= -1e-4) & (s + q <= 1.0001); gg = zz[0] * (1 - s - q) + zz[1] * s + zz[2] * q; o = D[y0:y1, x0:x1]; o[:] = np.where(ok & (gg > o), gg, o)
    D[D < -1e9] = np.nan
    m = ~np.isnan(D); D0 = np.where(m, D, 0).astype(f4); mf = m.astype(f4); sr = lambda o: gf(D0, o) / np.maximum(gf(mf, o), 1e-3) - D0
    zag = np.zeros((H, W), f4); kra = np.zeros((H, W), f4)
    for o, k in ((5, .006), (16, .02), (48, .07)): r = sr(o); zag = np.maximum(zag, np.clip(r / k, 0, 1) * (.9 if o < 40 else .7)); kra = np.maximum(kra, np.clip(-r / k, 0, 1) if o < 10 else 0)
    zag *= m; kra *= m; g1, g2, g3 = szum(H, W, 2, 2), szum(H, W, 14, 14), szum(H, W, 110, 110); pion = szum(H, W, 90, 3); wy = np.arange(H, dtype=f4)[:, None] / M; wx = np.arange(W, dtype=f4)[None] / M
    # wysokosc nad ziemia na scianach
    h = np.where(wy < 2.05, 2 - wy, np.where(wy < 4.15, 4.1 - wy, 8.3 - wy)) * np.ones((1, W), f4); dach = (wy >= 4.15) & (wy < 6.3); dach = np.broadcast_to(dach, (H, W)); scia = ~dach
    # zacieki: z zaglebien w dol
    zr = np.clip(zag - .45, 0, 1) * (rng.random((1, W)) > .72) * scia; zac = np.zeros((H, W), f4); s = np.zeros(W, f4)
    for i in range(H):
        if abs(wy[i, 0] - 2.02) < .001 or abs(wy[i, 0] - 4.12) < .001: s[:] = 0
        s = np.maximum(zr[i], s * .9935); zac[i] = s
    zac = np.clip(gf(zac, (1, 1.5)) * 1.5, 0, 1) * m
    X = np.ones((H, W, 3), f4) * (.965 + .006 * g1 + .008 * g2 + .012 * g3)[..., None]
    X = mie(X, (.80, .75, .67), .50 * gl(1.15, .55, h + .10 * g3 + .05 * pion) * scia)  # kurz przy dole
    X = mie(X, (.58, .52, .45), .42 * gl(.72, .35, h + .04 * g2) * scia)
    X = mie(X, (.62, .56, .49), .38 * zac * np.clip(.7 + .3 * pion, 0, 1)); X = mie(X, (.36, .32, .28), .62 * np.clip(zag + .06 * g2, 0, 1) ** 1.3)
    X = mie(X, (.74, .70, .63), .32 * gl(-.4, 1.6, g3 + .5 * g2) * dach); r = np.hypot((wx - 2.11), (wy - 5.66)); X = mie(X, (.22, .21, .20), .75 * gl(.42, .04, r + .03 * g3) * dach)  # sadza przy kominie
    odp = gl(1.5, 2.3, g2 + .45 * g1) * np.clip(kra * 1.6, 0, 1); X = mie(X, (.52, .47, .43), .75 * odp); ry = gl(3.0, 3.6, szum(H, W, 1, 16)) * gl(1.3, .8, h) * scia; X = mie(X, (.80, .78, .75), .5 * ry)
    X[~m] = .93; br = np.clip(1 - X.mean(2), 0, 1); C = np.stack([1 - .55 * zag, np.clip(.74 + .06 * g3 + .5 * br, .5, 1), np.ones((H, W), f4) - .5 * np.clip(br * 1.5, 0, 1)], 2); zapisz('Mod787_Gpu', 'mod787_gpu', X, C, png)
def rat(png):
    H = W = 2048; szum = lambda h, w, a, b: szum0(h, w, a * 2, b * 2); u = np.arange(W, dtype=f4)[None] / W * np.ones((H, 1), f4); v = np.arange(H, dtype=f4)[:, None] / H * np.ones((1, W), f4); g1, g2, g3 = szum(H, W, 1.5, 1.5), szum(H, W, 8, 8), szum(H, W, 60, 60)
    X = np.ones((H, W, 3), f4) * (.96 + .006 * g1 + .012 * g3)[..., None]; R = .74 + .05 * g3
    lo = u < .26; nat = gl(.205, .243, u + .006 * g2) * lo  # krawedz natarcia: starta do podkladu, mocniej ku koncowi
    X = mie(X, (.62, .61, .60), nat * (.25 + .6 * v)); kro = (gl(2.6, 3.2, g1) * lo * gl(.10, .22, u)); X = mie(X, (.45, .43, .41), .7 * kro); X = mie(X, (.62, .58, .52), .5 * gl(.16, .06, v + .01 * g2) * lo); X = mie(X, (.80, .77, .72), .25 * gl(0, 1.8, szum(H, W, 5, 40)) * lo)
    tz = (u > .26) & (u < .74); al = tz & (v > .42); X = np.where(al[..., None], X * (1 + .02 * szum(H, W, .8, 200) + .01 * szum(H, W, 60, 1.2))[..., None], X); R = np.where(al, .78 + .07 * szum(H, W, .8, 200) + .05 * g2, R)  # slady toczenia
    X = mie(X, (.42, .36, .29), .45 * gl(.8, 2.0, g3 + .4 * g2) * al)  # olej z przekladni
    for y in (.052, .118, .30, .36, .40, .45, .60, .645, .693, .785, .82, .935): X = mie(X, (.42, .40, .38), .45 * np.exp(-((v - y) / .0022) ** 2) * tz)
    X = mie(X, (.62, .57, .50), .16 * gl(.3, 1.8, szum(H, W, 60, 9)) * tz * (v < .42)); kl = u > .745; X = mie(X, (.55, .50, .44), .35 * gl(.4, 2, g3 + .4 * g2) * kl + .4 * kl * gl(.02, .0, np.minimum(v, 1 - v)))
    zapisz('Mod787_Rat', 'mod787_rat', X, np.stack([np.ones((H, W), f4), np.clip(R + .5 * (1 - X.mean(2)), .4, 1), np.ones((H, W), f4)], 2), png)
def ratwn(obraz, png):
    # druga tekstura RAT, 2048 x 4096: x 0-.7 obraz wnetrza wneki (narzedzia/wneka_rat.py), .71-.99 klapa z gory (x w poprzek, y wzdluz); polozenia zeber (zeb i dwie podluznice) jak w gra/rat.mjs, zeby nity trafily w ich stopki
    W, H, S = 2048, 4096, 1434; X = np.full((H, W, 3), .8, f4); C = np.ones((H, W, 3), f4); C[..., 1] = .5; C[..., 2] = 0
    im = np.asarray(Image.open(obraz).convert('RGB').resize((S, H), Image.LANCZOS), f4) / 255; X[:, :S] = im * np.array([.98, 1, .985], f4); C[:, :S, 1] = .78; C[:, :S, 0] = 1  # cien jest juz w obrazie
    w = W - S; x = -2.4 + ((np.arange(w) + S + .5) / W - .71) / .28 * .6; z = -7.5 - ((np.arange(H) + .5) / H - .005) / .99 * 1.8; x, z = np.meshgrid(x.astype(f4), z.astype(f4))  # polozenie w samolocie
    Y = np.ones((H, w, 3), f4) * (.74 + .012 * szum(H, w, 90, 40) + .006 * szum(H, w, 3, 3))[..., None] * np.array([1, 1, .975], f4); R = .42 + .04 * szum(H, w, 60, 30); nit = np.zeros((H, w), f4); br = np.zeros((H, w), f4)
    def rzad(d, l, co, zakres):  # nity: d = odleglosc od linii, l = wzdluz linii
        q = np.hypot(d, (l / co % 1 - .5) * co); nit[:] = np.maximum(nit, (1 - gl(.0028, .0040, q)) * zakres); br[:] = np.maximum(br, np.exp(-((q - .0046) / .0013) ** 2) * zakres)
    zeb = (-7.70, -8.02, -8.34, -8.66, -8.98, -9.14); sr = (x < -1.85) & (x > -2.35)
    for v in zeb:
        for o in (-.0205, .0205): rzad(z - v - o, x, .028, sr)
    for v in (-1.93, -2.27):
        for o in (-.0157, .0157): rzad(x - v - o, z, .030, np.min([np.abs(z - q) for q in zeb], 0) > .03)
    brzeg = np.minimum(np.minimum(-1.8 - x, x + 2.4), np.minimum(-7.5 - z, z + 9.3)); rzad(brzeg - .019, np.where(np.minimum(-1.8 - x, x + 2.4) < np.minimum(-7.5 - z, z + 9.3), z, x), .030, 1)
    Y = mie(Y, (.42, .40, .37), .55 * br); Y = mie(Y, (.80, .80, .79), .8 * nit); br2 = gl(.4, 2.2, szum(H, w, 40, 8) + .5 * szum(H, w, 6, 6)); Y = mie(Y, (.47, .43, .37), .15 * br2); Y = mie(Y, (.36, .33, .29), .40 * gl(.05, .0, np.minimum.reduce([np.abs(z - v) for v in zeb]) - .012) * gl(-.5, 1.5, szum(H, w, 12, 12))); Y = mie(Y, (.45, .43, .40), .5 * gl(.006, 0, brzeg)); ry = gl(2.3, 2.9, szum(H, w, 60, .8)) + gl(2.4, 3.0, szum(H, w, .8, 50)); Y = mie(Y, (.52, .50, .47), .45 * np.clip(ry, 0, 1))
    X[:, S:] = Y; C[:, S:, 1] = np.clip(R + .12 * br2 - .08 * nit, .2, 1); zapisz('Mod787_Rat', 'mod787_ratwn', X, C, png)
def przel(png):
    # dzwigienki przelacznikow: v = od panelu do czubka; sam cien (srednie zmierzone wzdluz przelacznikow gry) i lekko matowa podstawa, barwa jest w materiale
    H = W = 64; v = np.arange(H, dtype=f4)[:, None] / H * np.ones((1, W), f4); n = szum(H, W, 3, 3); X = np.interp(v, (0, .13, .5, 1), (.93, .98, .985, 1)) + .006 * n
    zapisz('Mod787_Przel', 'mod787_przel', np.stack([X] * 3, 2), np.stack([np.interp(v, (0, .13, .45, .75, .88, 1), (.57, .46, .50, .58, .67, .70)), .97 + .02 * n, np.ones((H, W), f4)], 2), png)
if __name__ == '__main__' and sys.argv[1] == 'ratwn': ratwn(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
elif __name__ == '__main__' and sys.argv[1] == 'przel': przel(sys.argv[2] if len(sys.argv) > 2 else None)
elif __name__ == '__main__': p = sys.argv[2] if len(sys.argv) > 2 else None; przel(p); gpu(sys.argv[1], p); rat(p); print('gotowe')
