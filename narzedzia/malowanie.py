"""Wlasne tekstury silnika i wnek podwozia: python narzedzia/malowanie.py <en|er|wr|wf> <folder pomiarow> [folder PNG].
Z gry pochodzi tylko pomiar: rozklad czesci na teksturze, ich polozenie i jaki to material (srednia barwa czesci). Barwy, brud i zuzycie sa nasze; cien liczony z geometrii w Blenderze (ao_*.png)."""
import sys, os, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ktx2, atlas as atl
CEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gra', 'tekstury', 'part_exterior_airframe'); f4 = np.float32
def szum(P, sk, z=0):  # szum przestrzenny -1..1, bez szwow miedzy czesciami; sk = wielkosc plam w metrach (x, y, z)
    q = P / np.asarray(sk, f4) + 37.7 + z * 11.3; i = np.floor(q).astype(np.int32); t = q - i; t = t * t * (3 - 2 * t); o = np.zeros(len(P), f4)
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                h = ((i[:, 0] + a) * 73856093 ^ (i[:, 1] + b) * 19349663 ^ (i[:, 2] + c) * 83492791 ^ (z * 7919 + 13)).astype(np.uint32); h = (h ^ h >> 15) * np.uint32(2246822519); h ^= h >> np.uint32(13)
                o += (h & 65535).astype(f4) / 32767.5 * (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2])
    return o - 1
def gl(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def kol(*k): return np.array(k, f4)
def mieszaj(a, b, t): return a + (b - a) * t[:, None]
def przygotuj(zr, maty, nazwa, R, S, prog=32, znak=1):
    os.chdir(S); T, U, _ = atl.wczyt(zr, maty); T = T * f4(znak); w = atl.wyspy(T, U); r0 = 1024; ID, u = atl.raster(U, r0); y, x, t, _, _ = atl.punkty(ID, u, T); g = lambda s: np.array(Image.open(f'tex/{nazwa}_{s}.png').convert('RGB').resize((r0, r0)), f4)[y, x]
    A, C = g('albd'), g('comp'); m = w.max() + 1; k = np.bincount(w[t], minlength=m); sr = lambda a, j, n, mm: np.stack([np.bincount(j, a[:, i], minlength=mm) / np.maximum(n, 1) for i in range(3)], 1)
    a, c = sr(A, w[t], k, m), sr(C, w[t], k, m); od = np.sqrt((sr(A * A, w[t], k, m) - a * a).clip(0).sum(1)); nt = np.bincount(t, minlength=len(T)); at, ct = sr(A, t, nt, len(T)), sr(C, t, nt, len(T)); moz = (od[w] > prog) & (nt > 2)
    a = np.where(moz[:, None], at, a[w]); c = np.where(moz[:, None], ct, c[w])  # czesc z dwoch materialow: decyduje trojkat
    ID, u = atl.raster(U, R); y, x, t, P, n = atl.punkty(ID, u, T); return T, ID, y, x, t, P.astype(f4), n.astype(f4), a, c
def cien(S, k, R, y, x): return np.asarray(Image.open(f'{S}/zew/ao_{k}.png').convert('L').filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(1.6)).resize((R, R), Image.BILINEAR), f4)[y, x] / 255
def silnik(S, k='en'):  # en = lewy, er = prawy: ten sam ksztalt odbity (P = -P lewego), ale wlasny uklad tekstury engine_02
    nr = '02' if k == 'er' else '01'; R = 4096; T, ID, y, x, t, P, n, a, c = przygotuj([k], ['Engine_' + nr, f'Engine_{nr}_Painted'], 'engine_' + nr, R, S, znak=-1 if k == 'er' else 1); ao = cien(S, k, R, y, x)
    q = P - kol(-.12, 0, 0); r = np.hypot(q[:, 0], q[:, 1]); s3 = T.mean(1) - kol(-.12, 0, 0); rt = np.hypot(s3[:, 0], s3[:, 1]); zt = s3[:, 2]; jas = a.mean(1); nas = a.max(1) - a.min(1); met = c[:, 2]
    # rodzaj materialu trojkata
    M = np.full(len(T), 3); M[jas > 148] = 0; M[(met > 150) & (zt > .2)] = 1; oliw = (a[:, 0] - a[:, 2] > 5) & (met < 60) & (zt < -1.5); M[oliw] = 4; M[(jas < 45) & (met < 60)] = 5
    M[(a[:, 0] - a[:, 2] > 14) & (jas < 60) & (zt > -2)] = 6; M[(met > 60) & (zt < -3.5)] = 7; M[(a[:, 2] - a[:, 0] > 14) & (met > 60) & (zt < -4)] = 8; M[(zt > -.1) & (zt < 1.25) & (rt < 1.66) & (met < 60) & (jas > 60) & (jas <= 148)] = 2; M[(zt > -.5) & (zt < .2) & (rt < 1.7) & (met < 60) & (jas > 60)] = 3
    M = M[t]; al = np.zeros((len(P), 3), f4); ro = np.full(len(P), .5, f4); me = np.zeros(len(P), f4)
    g1, g2, g3 = szum(P, [.012] * 3, 1), szum(P, [.05] * 3, 2), szum(P, [.35] * 3, 3); sm = szum(P, [.035, .035, 1.1], 4); sm2 = szum(P, [.012, .012, .5], 5); dol = gl(.2, 1.0, -q[:, 1] / np.maximum(r, .1)); szp = 1 - gl(.25, .8, ao)
    def daj(i, k, rr, mm, *zm):
        z = M == i; b = np.tile(kol(*k), (z.sum(), 1))
        for f in zm: b = f(b, z)
        al[z] = b; ro[z] = np.clip(rr[z] if isinstance(rr, np.ndarray) else rr, .08, 1); me[z] = mm
    daj(0, (180, 179, 177), .155 + .02 * g2 + .05 * dol * np.clip(sm, 0, 1), 0, lambda b, z: b + (sm[z] * 1.2 + g3[z] * 1.2)[:, None], lambda b, z: mieszaj(b, kol(138, 132, 122), .16 * dol[z] * np.clip(sm[z], 0, 1) + .35 * szp[z]))
    daj(1, (176, 177, 179), .25 + .012 * szum(P, [.7, .7, .0035], 6) + .015 * g3, .92, lambda b, z: b + (szum(P[z], [.7, .7, .0035], 7) * 3 + g3[z] * 2)[:, None], lambda b, z: mieszaj(b, kol(128, 123, 116), .12 * dol[z] + .1 * szp[z]))  # polerowana warga
    kat = np.degrees(np.arctan2(q[:, 0], q[:, 1])) % 360; lacz = np.min([np.abs((kat - k0 + 180) % 360 - 180) for k0 in (60, 180, 300)], 0) * np.pi / 180 * r  # trzy laczenia plyt akustycznych
    daj(2, (136, 137, 136), .62 + .06 * g2, 0, lambda b, z: b * (1 + .025 * g1[z] + .02 * g3[z] + .02 * sm[z])[:, None], lambda b, z: mieszaj(b, kol(92, 91, 88), .55 * (1 - gl(.004, .012, lacz[z]))), lambda b, z: mieszaj(b, kol(104, 98, 88), .35 * dol[z] * np.clip(sm[z] * .6 + .4, 0, 1) + .4 * szp[z]))
    daj(3, (92, 93, 93), .56 + .06 * g2, 0, lambda b, z: b * (1 + .05 * g1[z] + .05 * g3[z] + .04 * sm[z])[:, None], lambda b, z: mieszaj(b, kol(52, 50, 47), .6 * szp[z]))
    daj(4, (134, 131, 122), .50 + .07 * g2, 0, lambda b, z: b * (1 + .03 * g2[z] + .035 * sm[z] + .015 * g1[z])[:, None], lambda b, z: mieszaj(b, kol(96, 88, 77), .42 * gl(-3.2, -4.3, P[z, 2]) * (.6 + .4 * sm[z])), lambda b, z: mieszaj(b, kol(70, 66, 60), .55 * szp[z]))  # oslona rdzenia, z tylu przygrzana
    daj(5, (27, 27, 28), .88, 0, lambda b, z: b * (1 + .1 * g2[z])[:, None]); daj(6, (74, 70, 65), .7 + .05 * g2, 0, lambda b, z: b * (1 + .07 * g2[z] + .05 * szum(P[z], [.5, .5, .004], 8))[:, None])
    ciep = gl(-4.2, -5.6, P[:, 2]); pl = g3 * .6 + sm * .4
    def nalot(b, z): b = mieszaj(b, kol(142, 116, 82), .20 * np.clip(pl[z] + .45, 0, 1)); b = mieszaj(b, kol(104, 92, 104), .16 * np.clip(szum(P[z], [.22, .22, .5], 9) - .15, 0, 1) * 1.6); return mieszaj(b, kol(92, 104, 122), .20 * np.clip(szum(P[z], [.3, .3, .35], 10) - .25, 0, 1) * 1.8)
    daj(7, (134, 128, 120), .40 + .06 * g2 + .05 * sm, .88, nalot, lambda b, z: b * (1 + .04 * sm2[z] + .03 * g1[z])[:, None], lambda b, z: mieszaj(b, kol(62, 55, 48), .5 * szp[z]))
    daj(8, (140, 132, 122), .42 + .06 * g2 + .05 * sm, .88, nalot, lambda b, z: b * (1 + .05 * sm2[z] + .03 * g1[z])[:, None], lambda b, z: mieszaj(b, kol(84, 72, 60), .4 * ciep[z] * (.7 + .3 * sm[z])))
    print('udzialy', np.round(np.bincount(M, minlength=9) / len(M), 3)); return 'engine_' + nr, R, y, x, al, ao, ro, me
def wneka(S, k):
    zr, maty, naz = (['lg'], ['Landing_Well_Rear', 'Landing_Well_Rear_Painted'], 'landing_well_rear') if k == 'wr' else (['ng'], ['Landing_Well_Front'], 'landing_well_front'); R = 2048
    T, ID, y, x, t, P, n, a, c = przygotuj(zr, maty, naz, R, S, 1e9); ao = cien(S, k, R, y, x)
    # nasze barwy materialow; wzorzec (barwa, metal) sluzy tylko do rozpoznania
    WZ = [((180, 180, 180), 0, (177, 177, 176), .42, 0), ((160, 162, 162), 210, (168, 169, 170), .34, .9), ((99, 95, 93), 190, (112, 109, 106), .42, .85), ((124, 142, 91), 0, (112, 128, 78), .52, 0), ((70, 67, 65), 0, (44, 44, 45), .62, 0), ((111, 64, 61), 0, (128, 40, 34), .5, 0),
          ((63, 70, 84), 0, (42, 60, 96), .5, 0), ((65, 83, 65), 0, (52, 80, 56), .5, 0), ((158, 148, 118), 0, (165, 155, 128), .5, 0), ((139, 138, 137), 0, (138, 138, 135), .6, 0)]
    od = np.stack([((a - kol(*w[0])) ** 2).sum(1) + ((c[:, 2] - w[1]) * .8) ** 2 for w in WZ], 1); M = od.argmin(1)[t]; Pk, Pr, Pm = (np.array([w[i] for w in WZ], f4) for i in (2, 3, 4)); al = Pk[M]; ro = Pr[M]; me = Pm[M]
    g1, g2, g3 = szum(P, [.01] * 3, 1), szum(P, [.045] * 3, 2), szum(P, [.3] * 3, 3); zac = szum(P, [.03, .5, .03], 4); szp = 1 - gl(.3, .85, ao); al = al * (1 + .008 * g1 + .008 * g2 + .012 * g3)[:, None]
    al = mieszaj(al, kol(104, 97, 86), np.clip(.46 * szp * (.85 + .25 * g3), 0, .5)); al = mieszaj(al, kol(122, 114, 100), .20 * gl(.1, .9, zac) * (np.abs(n[:, 1]) < .7))
    return naz, R, y, x, al, ao, np.clip(ro + .08 * szp + .015 * g2 + .06 * gl(.2, .8, zac), .15, 1), me
def wypelnij(o, m, n=10):  # rozlewa barwe poza brzegi czesci, dalej srednia
    o = o.copy(); m = m.copy(); sr = o[m].mean(0)
    for _ in range(n):
        s = np.zeros_like(o); k = np.zeros(m.shape, f4)
        for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)): q = np.roll(m, d, ax); s += np.roll(o, d, ax) * q[..., None]; k += q
        z = ~m & (k > 0); o[z] = s[z] / k[z][:, None]; m |= z
    o[~m] = sr; return o
if __name__ == '__main__':
    K, S = sys.argv[1:3]; naz, R, y, x, al, ao, ro, me = silnik(S, K) if K in ('en', 'er') else wneka(S, K); m = np.zeros((R, R), bool); m[y, x] = True; A = np.zeros((R, R, 3), f4); A[y, x] = np.clip(al, 0, 255); A = wypelnij(A, m); C = np.zeros((R, R, 3), f4); C[y, x] = np.stack([.25 + .75 * ao, ro, me], 1) * 255; C = wypelnij(C, m)
    if R == 4096: C = (C[0::2, 0::2] + C[1::2, 0::2] + C[0::2, 1::2] + C[1::2, 1::2]) / 4
    for s, q in (('albd', A), ('comp', C)):
        ktx2.zapisz(f'{CEL}/b787-10_airframe_{naz}_{s}.png.ktx2', q, s)
        if len(sys.argv) > 3: Image.fromarray(np.clip(q, 0, 255).astype('u1')).save(f'{sys.argv[3]}/{naz}_{s}.png')
    print(naz, 'gotowe')
