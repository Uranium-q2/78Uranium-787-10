"""Wlasne tekstury silnika i wnek podwozia: python narzedzia/malowanie.py <en|er|ed|wr|wf> <folder pomiarow> [folder PNG].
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
    ID, u = atl.raster(U, R); return T, U, ID, u, a, c
def cien(S, k, R): return np.asarray(Image.open(f'{S}/zew/ao_{k}.png').convert('L').filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(1.6)).resize((R, R), Image.BILINEAR))
def rysy(P, n=1): return gl(.80, .97, szum(P, [.0016, .0016, .09], 20 + n)) + gl(.84, .98, szum(P, [.0013, .055, .0021], 30 + n))  # cienkie rysy wzdluz i w poprzek
def nity(z, luk, z0, co, r=.0035):  # rzad nitow na z0, co ile metrow po luku: (leb, brudna obwodka)
    d = np.hypot(z - z0, (luk / co % 1 - .5) * co); return 1 - gl(r * .75, r, d), np.exp(-((d - r * 1.15) / (r * .3)) ** 2)
def spaw(d, wzd): w = np.exp(-(d / .0035) ** 2); return w, w * (.5 + .5 * np.sin(wzd * 2 * np.pi / .006))  # lico spawu i jego luski
def stozek_wylotu(P, al, ro, me, ao):
    # stozek za turbina: os i promien zmierzone z modelu; metal przegrzany, od brazu przez purpure do fioletu, z lekkim blekitem na koncu, a plaska zaslepka (13 cm) to otwor rury odpowietrzajacej
    z = P[:, 2]; dx, dy = P[:, 0] - (.034 - .0368 * (z + 4.82)), P[:, 1] + .016; d = np.hypot(dx, dy); Rz = np.interp(z, (-6.26, -5.9, -5.6, -4.82), (.06, .179, .314, .522)); w = np.nonzero((z < -4.78) & (z > -6.4) & (d < Rz + .02) & ((d > Rz - .05) | (z < -6.2)))[0]
    if len(w) == 0: return
    P, z, d, ka = P[w], z[w], d[w], np.arctan2(dx[w], dy[w]); n1, n2, n3, n0 = szum(P, [.16, .16, .22], 40), szum(P, [.05, .05, .11], 41), szum(P, [.012, .012, .16], 42), szum(P, [.003] * 3, 43); luk = ka * d; sz = np.zeros(len(P), f4); lu = np.zeros(len(P), f4); bl = np.zeros(len(P), f4)
    for z0 in (-5.12, -5.58, -5.98): a, b = spaw(z - z0, luk); sz += a; lu += b; bl += np.exp(-np.abs(z - z0) / .035)
    for k0 in (.5, .5 + 2 * np.pi / 3, .5 - 2 * np.pi / 3): e = ((ka - k0 + np.pi) % (2 * np.pi) - np.pi) * d; a, b = spaw(e, z); sz += a; lu += b; bl += np.exp(-np.abs(e) / .03)
    t = np.clip((-4.80 - z) / 1.46, 0, 1) + .075 * n1 + .045 * n2 + .02 * n3 + .07 * np.clip(bl, 0, 1)
    K = np.array([(0, 104, 93, 86), (.13, 142, 110, 78), (.25, 150, 92, 76), (.38, 136, 70, 112), (.55, 118, 62, 130), (.72, 102, 62, 142), (.86, 92, 74, 148), (1.0, 104, 98, 146), (1.15, 122, 116, 140)], f4); b = np.stack([np.interp(t, K[:, 0], K[:, i]) for i in (1, 2, 3)], 1).astype(f4)
    b *= (1 + .05 * n3 + .035 * n0 + .03 * n2)[:, None]; b = mieszaj(b, kol(60, 52, 54), .30 * gl(.25, .9, szum(P, [.02, .02, .3], 44))); b = mieszaj(b, kol(150, 140, 146), .35 * np.clip(rysy(P, 5), 0, 1)); b = mieszaj(b, kol(150, 134, 140), .45 * np.clip(sz, 0, 1)) * (1 - .22 * np.clip(lu, 0, 1))[:, None]; b = mieszaj(b, kol(44, 38, 40), .45 * (1 - gl(.25, .8, ao[w])))
    g = .33 + .05 * n2 + .04 * n3 + .03 * n0 + .1 * np.clip(sz, 0, 1); m = np.full(len(P), .92, f4)
    kon = z < -6.225; ot = 1 - gl(.0505, .0525, d); brz = np.exp(-((d - .056) / .0035) ** 2) * kon; b = mieszaj(b, kol(156, 146, 150), .6 * brz); o = ot * (z < -6.262); b = mieszaj(b, (kol(2, 2, 2) + kol(16, 14, 15) * gl(.030, .050, d)[:, None]), o); g = g * (1 - o) + 1 * o; m *= 1 - o  # otwor
    al[w] = b; ro[w] = g; me[w] = m
def silnik(S, k='en'):  # en = lewy, er = prawy: ten sam ksztalt odbity (P = -P lewego), ale wlasny uklad tekstury engine_02
    nr = '02' if k == 'er' else '01'; R = 8192; T, U, ID, u, a, c = przygotuj([k], ['Engine_' + nr, f'Engine_{nr}_Painted'], 'engine_' + nr, R, S, znak=-1 if k == 'er' else 1); AO = cien(S, k, R)
    s3 = T.mean(1) - kol(-.12, 0, 0); rt = np.hypot(s3[:, 0], s3[:, 1]); zt = s3[:, 2]; jas = a.mean(1); nas = a.max(1) - a.min(1); met = c[:, 2]
    # rodzaj materialu trojkata
    M = np.full(len(T), 3); M[jas > 148] = 0; M[(met > 150) & (zt > .2)] = 1; oliw = (a[:, 0] - a[:, 2] > 5) & (met < 60) & (zt < -1.5); M[oliw] = 4; M[(jas < 45) & (met < 60)] = 5
    M[(a[:, 0] - a[:, 2] > 14) & (jas < 60) & (zt > -2)] = 6; M[(met > 60) & (zt < -3.5)] = 7; M[(a[:, 2] - a[:, 0] > 14) & (met > 60) & (zt < -4)] = 8; M[(zt > -.1) & (zt < 1.25) & (rt < 1.66) & (met < 60) & (jas > 60) & (jas <= 148)] = 2; M[(zt > -.5) & (zt < .2) & (rt < 1.7) & (met < 60) & (jas > 60)] = 3
    MT = M
    def maluj(y, x, t, P, n):
        ao = AO[y, x].astype(f4) / 255; q = P - kol(-.12, 0, 0); r = np.hypot(q[:, 0], q[:, 1]); M = MT[t]; al = np.zeros((len(P), 3), f4); ro = np.full(len(P), .5, f4); me = np.zeros(len(P), f4)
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
        # drobne slady na calosci: ziarno, rysy, okopcenie
        g0, ry = szum(P, [.0028] * 3, 11), rysy(P); jasny = M <= 1; al *= (1 + (.007 * jasny + .022 * ~jasny) * g0)[:, None]; al = mieszaj(al, al * .82 + 26, np.clip(ry, 0, 1) * np.where(jasny, .10, .30)); ro += .02 * g0 + .06 * np.clip(ry, 0, 1)
        luk = np.radians(kat) * r
        for k0 in (60, 180, 300):  # nity po obu stronach laczen plyt akustycznych
            dl = ((kat - k0 + 180) % 360 - 180) * np.pi / 180 * r
            for s0 in (-.016, .016): le, br = nity(dl, P[:, 2], s0, .032); le, br = le * (M == 2), br * (M == 2); al = mieszaj(al, kol(150, 150, 148), .55 * le); al = mieszaj(al, kol(66, 64, 61), .6 * br); ro -= .12 * le
        for z0 in (-4.655, -4.615): le, br = nity(P[:, 2], luk, z0, .024, .0032); le, br = le * (M == 7), br * (M == 7); al = mieszaj(al, kol(158, 146, 134), .4 * le); al = mieszaj(al, kol(70, 60, 54), .55 * br)
        stozek_wylotu(P, al, ro, me, ao); return al, ao, np.clip(ro, .08, 1), me
    print('udzialy', np.round(np.bincount(M, minlength=9) / len(M), 3)); return 'engine_' + nr, R, ID, u, T, maluj, None
def wneka(S, k):
    zr, maty, naz = (['lg'], ['Landing_Well_Rear', 'Landing_Well_Rear_Painted'], 'landing_well_rear') if k == 'wr' else (['ng'], ['Landing_Well_Front'], 'landing_well_front'); R = 2048
    T, U, ID, u, a, c = przygotuj(zr, maty, naz, R, S, 1e9); AO = cien(S, k, R)
    # nasze barwy materialow; wzorzec (barwa, metal) sluzy tylko do rozpoznania
    WZ = [((180, 180, 180), 0, (177, 177, 176), .42, 0), ((160, 162, 162), 210, (168, 169, 170), .34, .9), ((99, 95, 93), 190, (112, 109, 106), .42, .85), ((124, 142, 91), 0, (112, 128, 78), .52, 0), ((70, 67, 65), 0, (44, 44, 45), .62, 0), ((111, 64, 61), 0, (128, 40, 34), .5, 0),
          ((63, 70, 84), 0, (42, 60, 96), .5, 0), ((65, 83, 65), 0, (52, 80, 56), .5, 0), ((158, 148, 118), 0, (165, 155, 128), .5, 0), ((139, 138, 137), 0, (138, 138, 135), .6, 0)]
    od = np.stack([((a - kol(*w[0])) ** 2).sum(1) + ((c[:, 2] - w[1]) * .8) ** 2 for w in WZ], 1); MT = od.argmin(1); Pk, Pr, Pm = (np.array([w[i] for w in WZ], f4) for i in (2, 3, 4))
    def maluj(y, x, t, P, n):
        ao = AO[y, x].astype(f4) / 255; M = MT[t]; al = Pk[M]; ro = Pr[M]; me = Pm[M]
        g1, g2, g3 = szum(P, [.01] * 3, 1), szum(P, [.045] * 3, 2), szum(P, [.3] * 3, 3); zac = szum(P, [.03, .5, .03], 4); szp = 1 - gl(.3, .85, ao); al = al * (1 + .008 * g1 + .008 * g2 + .012 * g3)[:, None]
        al = mieszaj(al, kol(104, 97, 86), np.clip(.46 * szp * (.85 + .25 * g3), 0, .5)); al = mieszaj(al, kol(122, 114, 100), .20 * gl(.1, .9, zac) * (np.abs(n[:, 1]) < .7))
        return al, ao, np.clip(ro + .08 * szp + .015 * g2 + .06 * gl(.2, .8, zac), .15, 1), me
    return naz, R, ID, u, T, maluj, None
def detale(S):
    # engine_details: wentylator, stozek ze spirala, wnetrze odwracaczy ciagu; jedna tekstura na oba silniki
    R = 8192; T, U, ID, u, a, c = przygotuj(['en'], ['Engine_details', 'Propeller_Left'], 'engine_details', R, S, 1e9); AO = cien(S, 'ed', R)
    WZ = [((178, 177, 175), 0, (178, 178, 176), .42, 0), ((130, 129, 128), 236, (134, 133, 132), .42, .9), ((101, 98, 96), 209, (106, 104, 102), .46, .85), ((160, 159, 157), 15, (160, 160, 158), .5, 0), ((41, 41, 42), 0, (27, 27, 28), .4, 0), ((90, 86, 81), 162, (94, 88, 82), .55, .7), ((140, 143, 143), 246, (144, 147, 148), .34, .92), ((1, 1, 1), 0, (14, 14, 15), .75, 0), ((98, 125, 75), 4, (108, 130, 80), .52, 0), ((185, 126, 9), 3, (192, 128, 14), .5, 0), ((133, 115, 73), 174, (150, 122, 76), .42, .85), ((67, 68, 67), 35, (62, 62, 62), .55, 0)]
    MT = np.stack([((a - kol(*w[0])) ** 2).sum(1) + ((c[:, 2] - w[1]) * .6) ** 2 for w in WZ], 1).argmin(1); Pk, Pr, Pm = (np.array([w[i] for w in WZ], f4) for i in (2, 3, 4))
    # lopaty: dwie strony, kazda na jednej wyspie wspolnej dla 18 lopat; krawedz natarcia lezy przy brzegu wyspy (v gora i v dol), wiec odleglosc od niej liczymy w teksturze: 10 m na jednostke v
    s = T.mean(1); r3 = np.hypot(s[:, 0] + .12, s[:, 1]); f = U.mean(1); f = f - np.floor(f); w = atl.wyspy(T, U); rm = np.zeros(w.max() + 1); np.maximum.at(rm, w, r3); u0, u1 = np.full(len(rm), 9.), np.zeros(len(rm)); np.minimum.at(u0, w, f[:, 0]); np.maximum.at(u1, w, f[:, 0]); LOP = (rm[w] > 1.3) & ((u1 - u0)[w] > .08) & (f[:, 0] > .632) & (f[:, 0] < .881) & (f[:, 1] > .732) & (f[:, 1] < .809); str2 = f[:, 0] > .7565
    kr = {}
    for i in (0, 1):
        z = np.isin(ID, np.nonzero(LOP & (str2 == bool(i)))[0]); kol_ = np.nonzero(z.any(0))[0]; v = (z.argmax(0) if i == 0 else R - 1 - z[::-1].argmax(0))[kol_].astype(f4); n = 41; v = np.convolve(np.pad(v, n // 2, 'edge'), np.ones(n) / n, 'valid'); e = np.zeros(R, f4); e[kol_] = v; kr[i] = (e, kol_[0], kol_[-1]); print('lopata', i, kol_[0], kol_[-1])
    CX, CY = .66867, .6277; STO = (np.hypot(f[:, 0] - CX, f[:, 1] - CY) < .0905) & (f[:, 1] < CY) & (r3 < .4) & (s[:, 2] > -.03)
    def maluj(y, x, t, P, n):
        ao = AO[y, x].astype(f4) / 255; M = MT[t]; al = Pk[M]; ro = Pr[M]; me = Pm[M]; g0, g1, g2, g3 = (szum(P, [k] * 3, i) for i, k in enumerate((.0025, .01, .045, .3))); ry = np.clip(rysy(P), 0, 1); szp = 1 - gl(.25, .85, ao); sm = szum(P, [.02, .02, .35], 4)
        al = al * (1 + .015 * g0 + .012 * g1 + .015 * g2 + .015 * g3)[:, None]; al = mieszaj(al, al * .8 + 34, .28 * ry); al = mieszaj(al, kol(88, 80, 70), np.clip(.45 * szp * (.85 + .3 * g3) + .10 * gl(.2, .9, sm), 0, .5)); ro = ro + .02 * g0 + .02 * g2 + .08 * szp + .05 * ry
        z = np.nonzero(LOP[t])[0]
        if len(z):  # kompozyt: czarny lakier z bardzo slabym splotem; tytanowa nakladka 7 cm, szersza ku koncowi
            Y, X = y[z], x[z]; d = np.zeros(len(z), f4); wz = np.zeros(len(z), f4)
            for i in (0, 1):
                e, x0, x1 = kr[i]; k = str2[t[z]] == bool(i); d[k] = np.abs(Y[k] + .5 - e[X[k]]) / R * 10; wz[k] = (X[k] - x0) / (x1 - x0)
            q = P[z]; ti = 1 - gl(-.0012, .0012, d - (.055 + .05 * wz ** 2)); sp = szum(q, [.0016, .0016, .0016], 9); b = np.tile(kol(20, 20, 22), (len(z), 1)) * (1 + .08 * sp + .06 * g2[z])[:, None]; b = mieszaj(b, kol(58, 56, 54), .10 * ry[z] + .10 * gl(.1, .9, sm[z])); g = .34 + .03 * g2[z] + .03 * sp
            m = mieszaj(np.tile(kol(176, 177, 180), (len(z), 1)) * (1 + .03 * szum(q, [.05, .0012, .05], 12) + .02 * g2[z])[:, None], kol(120, 116, 112), .35 * (1 - gl(0, .006, d)) + .25 * ry[z]); sz = np.exp(-((d - (.055 + .05 * wz ** 2)) / .0016) ** 2)
            b = mieszaj(b, m, ti); al[z] = mieszaj(b, kol(52, 50, 48), .7 * sz) * (1 - .45 * szp[z])[:, None]; ro[z] = g * (1 - ti) + (.27 + .03 * g2[z] + .08 * ry[z]) * ti; me[z] = .93 * ti
        z = np.nonzero(STO[t])[0]
        if len(z):  # stozek rozwiniety na pol kola: kat w teksturze x 2 = kat na stozku; spirala liczona ze wzoru, wiec ma gladkie brzegi
            dx, dy = (x[z] + .5) / R - CX, CY - (y[z] + .5) / R; Q = np.hypot(dx, dy) * R; fi = np.degrees(np.arctan2(np.maximum(dy, 0), dx)); od = np.full(len(z), 1e9, f4)
            for o in (0, 180, 360): h = fi + o - 100; tt = h / 375; ok = (h > -2) & (h < 377); sr = (75 + 405 * tt) / 7168 * R; sze = 24 / 7168 * R * gl(0, .16, tt); kon_ = np.maximum(-h, h - 375) * np.pi / 180 * Q; od = np.where(ok, np.minimum(od, np.maximum(np.abs(Q - sr) - sze, kon_)), od)
            bi = 1 - gl(-1.1, 1.1, od); q = P[z]; b = np.tile(kol(23, 23, 25), (len(z), 1)) * (1 + .05 * g1[z] + .04 * g0[z])[:, None]; b = mieszaj(b, kol(70, 68, 66), .16 * ry[z]); l = np.tile(kol(214, 214, 211), (len(z), 1)) * (1 + .012 * g1[z] + .015 * g3[z])[:, None]; l = mieszaj(l, kol(150, 146, 138), .22 * ry[z] + .16 * gl(.2, .9, szum(q, [.03, .03, .2], 13))); al[z] = mieszaj(b, l, bi); ro[z] = .36 + .03 * g2[z] + .08 * bi + .05 * ry[z]; me[z] = 0
        return al, ao, np.clip(ro, .08, 1), me
    return 'engine_details', R, ID, u, T, maluj, None
def wypelnij(o, m, n=8, h=512):  # rozlewa barwe poza brzegi czesci (pasami, z zakladka), dalej srednia
    sr = np.array([o[::4, ::4, i][m[::4, ::4]].mean() for i in range(3)], f4); H = len(o); w = np.empty_like(o)
    for y0 in range(0, H, h):
        a, b = max(0, y0 - n), min(H, y0 + h + n); q = o[a:b].astype(f4); z = m[a:b].copy()
        for _ in range(n):
            s = np.zeros_like(q); k = np.zeros(z.shape, f4)
            for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)): p = np.roll(z, d, ax); s += np.roll(q, d, ax) * p[..., None]; k += p
            e = ~z & (k > 0); q[e] = s[e] / k[e][:, None]; z |= e
        q[~z] = sr; w[y0:y0 + h] = np.round(q)[y0 - a:y0 - a + h]
    return w
def maluj_calosc(naz, R, ID, u, T, f, _, h=256, watki=3):  # pasami, bo cale 8192 x 8192 nie zmiesciloby sie w pamieci
    from concurrent.futures import ThreadPoolExecutor
    A, C, m = np.zeros((R, R, 3), 'u1'), np.zeros((R, R, 3), 'u1'), ID >= 0
    def pas(y0):
        v = u.astype(f4) - kol(0, y0); I = ID[y0:y0 + h]
        if not (I >= 0).any(): return
        y, x, t, P, n = atl.punkty(I, v, T); al, ao, ro, me = f(y + y0, x, t, P.astype(f4), n.astype(f4)); A[y + y0, x] = np.clip(al, 0, 255) + .5 * (al < 254); C[y + y0, x] = np.clip(np.stack([.25 + .75 * ao, ro, me], 1), 0, 1) * 254.99
    with ThreadPoolExecutor(watki) as e: list(e.map(pas, range(0, R, h)))
    return A, C, m
if __name__ == '__main__':
    K, S = sys.argv[1:3]; W = silnik(S, K) if K in ('en', 'er') else detale(S) if K == 'ed' else wneka(S, K); naz, R = W[:2]; A, C, m = maluj_calosc(*W); del W; A = wypelnij(A, m); C = wypelnij(C, m)
    if R > 2048: C = ((C[0::2, 0::2].astype('u2') + C[1::2, 0::2] + C[0::2, 1::2] + C[1::2, 1::2] + 2) // 4).astype('u1')
    for s, q in (('albd', A), ('comp', C)):
        ktx2.zapisz(f'{CEL}/b787-10_airframe_{naz}_{s}.png.ktx2', q, s)
        if len(sys.argv) > 3: Image.fromarray(q).save(f'{sys.argv[3]}/{naz}_{s}.png', compress_level=1)
    print('gotowe', naz)
