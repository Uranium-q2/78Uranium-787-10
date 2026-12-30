"""Wlasne tekstury opon 787-10: python narzedzia/opony.py [folder podgladu PNG]. Z gry pochodza tylko zmierzone polozenia: gdzie na teksturze lezy bieznik, rowki i boki.
Rozmiary opon: glowne 54x21.0R23, przednie 40x16.0R16. Bez marki producenta."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ktx2
CEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gra', 'tekstury'); W, H = 2048, 4096
# bieznik (u0, u1), srodki rowkow i pol szerokosci dna; boki: (u przy barku, u przy feldze); promienie w metrach; polowa rozmyta przesunieta o RU
OP = {'rear': dict(b=(282, 738), r=[347, 398, 448, 572, 622, 673], rs=3, ps=6, boki=[(13, 266), (989, 752)], R=(.628, .351), obw=4.18, RU=1040, tx='54x21.0R23', st=(0, 1)),  # 0 = bez napisow: strona wewnetrzna
     'right': None,
      'front': dict(b=(282, 608), r=[320, 386, 502, 568], rs=3, ps=7, boki=[(282, 27), (909, 608)], R=(.489, .259), obw=3.18, RU=1112, tx='40x16.0R16', st=(0, 0))}  # przednie kola maja w modelu wspolna, odbita teksture, wiec napis na jednym bylby odwrocony
OP['right'] = dict(OP['rear'], st=(0, -1))  # prawe podwozie: kolo zewnetrzne jest odbite
def szum(r, su, sv, h=H, w=W):  # szum bez szwu, su i sv = wielkosc plam w pikselach
    f = np.fft.rfft2(r.standard_normal((h, w))); x = np.fft.rfftfreq(w)[None] * su; y = np.fft.fftfreq(h)[:, None] * sv
    a = np.fft.irfft2(f * np.exp(-2 * np.pi ** 2 * (x * x + y * y) / 4), (h, w)); return ((a - a.mean()) / a.std()).astype(np.float32)
def gl(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def napis(t, wys, odst=0):  # maska napisu, rosnaca w prawo
    f = ImageFont.truetype('arialbd.ttf', wys * 2); x = 0; im = Image.new('L', (wys * 2 * len(t) * 2, wys * 3), 0); d = ImageDraw.Draw(im)
    for c in t: d.text((x, 0), c, 255, f); x += d.textlength(c, f) + odst * 2
    a = im.crop(im.getbbox()); return np.asarray(a.resize((a.width // 2, a.height // 2), Image.LANCZOS), np.float32) / 255
def opona(k):
    o = OP[k]; r = np.random.default_rng(710 if k == 'front' else 787); u = np.arange(W, dtype=np.float32)[None]; v = np.arange(H, dtype=np.float32)[:, None]; mmv = o['obw'] * 1000 / H
    g1, g2, g3, sm = szum(r, 1.6, 1.6), szum(r, 5, 5), szum(r, 60, 90), szum(r, 3, 220)
    h = np.zeros((H, W), np.float32); alb = np.zeros((H, W, 3), np.float32); szo = np.zeros((H, W), np.float32); ao = np.ones((H, W), np.float32); mmu = np.ones(W, np.float32)
    # bieznik
    b0, b1 = o['b']; m = ((u >= b0 - 8) & (u <= b1 + 8)).astype(np.float32); sr = (b0 + b1) / 2; t = np.abs(u - sr) / ((b1 - b0) / 2); zuz = 1 - gl(.25, 1.0, t)
    row = np.zeros_like(u)
    for q in o['r']: row = np.maximum(row, 1 - gl(o['rs'], o['ps'] + 1, np.abs(u - q)))
    brzeg = np.zeros_like(u)
    for q in o['r']: brzeg = np.maximum(brzeg, np.exp(-((np.abs(u - q) - o['ps'] - 2) / 2.2) ** 2))
    kol = 50 + 11 * zuz + sm * (2.2 + 2.6 * zuz) + g1 * 2.6 + g2 * 1.8 + g3 * 2.5 + brzeg * 7; kol = kol * (1 - row) + (25 + g2 * 2) * row
    alb += (m * kol)[..., None] * np.array([1.0, .985, .965], np.float32); szo += m * (.86 - .07 * zuz + g2 * .02 + sm * .015); ao -= m * row * .5; h += m * (g1 * .035 + g2 * .03 + sm * .045 * zuz)
    # drobne naciecia i kamyki na biezniku
    P = Image.new('L', (W, H), 0); d = ImageDraw.Draw(P)
    for _ in range(420):
        x, y, l, a = r.uniform(b0 + 6, b1 - 6), r.uniform(20, H - 20), r.uniform(4, 22), r.normal(np.pi / 2, .5); d.line([x, y, x + np.cos(a) * l, y + np.sin(a) * l], int(r.uniform(90, 255)), int(r.integers(1, 3)))
    n = np.asarray(P, np.float32) / 255 * m * (1 - row); h -= n * .35; alb *= (1 - .3 * n)[..., None]
    # boki
    for (ub, uf), st in zip(o['boki'], o['st']):
        z = 1 if uf > ub else -1; s = (u - ub) * z / abs(uf - ub); m = ((s >= -.05) & (s <= 1.05)).astype(np.float32); L = abs(uf - ub); mm = (o['R'][0] - o['R'][1]) * 1250 / L; mmu[(np.abs(u[0] - (ub + uf) / 2) <= L / 2 + 6)] = mm
        kur = gl(.35, 1.0, s) * .6 + .4 * np.clip(g3 * .5 + .5, 0, 1); kol = 37 + g1 * 1.3 + g2 * 1.2 + g3 * 1.5; pas = 1 - gl(0, .13, s); kol = kol + pas * (9 + sm * 2)
        alb += (m * kol)[..., None] * np.array([1.0, 1.0, 1.0], np.float32) + (m * kur * 7)[..., None] * np.array([1.0, .86, .66], np.float32); szo += m * (.72 + .10 * pas + .09 * kur + g2 * .02); h += m * (g1 * .02 + g2 * .015)
        for c, sz, w in [(.15, .010, .9), (.19, .005, .5), (.62, .006, .5), (.80, .005, .5), (.86, .014, 1.0), (.93, .006, .6)]:  # pierscienie z formy
            q = np.exp(-((s - c) / sz) ** 2) * m; h += q * w; alb *= (1 + .16 * q)[..., None]; ao -= .12 * np.exp(-((s - c) / (sz * 2.4)) ** 2) * m * (1 - q)
        for i in range(60):  # wasy po odpowietrzeniu formy
            y = int((i + .5) * H / 60 + r.uniform(-9, 9)); x = int(ub + z * L * (.28 if i % 2 else .72)); h[y:y + 2, x:x + 2] += .8
        def wstaw(t, c, wm, odst, vv, sila):  # napis: gora liter do bieznika, kierunek wynika z geometrii (st)
            a = napis(t, int(round(wm / mm)), int(odst / mm)); a = np.asarray(Image.fromarray((a * 255).astype('u1')).resize((max(1, int(a.shape[1] * mm / mmv)), a.shape[0]), Image.LANCZOS), np.float32) / 255
            q = a.T if st > 0 else a[:, ::-1].T; q = q if z > 0 else q[:, ::-1]; y0 = int(vv * H) - q.shape[0] // 2; x0 = int(round(ub + z * L * c - q.shape[1] / 2)); ys = np.arange(y0, y0 + q.shape[0]) % H
            h[ys, x0:x0 + q.shape[1]] += q * .9; alb[ys, x0:x0 + q.shape[1]] *= (1 + sila * q)[..., None]; szo[ys, x0:x0 + q.shape[1]] -= .1 * q
        # kolo blizej kadluba jest w grze odbiciem zewnetrznego na tej samej teksturze, wiec napis od strony brzucha zawsze jest odwrotny: ma byc czarny i tylko wypukly
        for i in range(2 if st else 0):
            wstaw(o['tx'], .38, 46, 8, .125 + i * .5, .22); wstaw('TUBELESS', .40, 28, 7, .375 + i * .5, .18); wstaw('RADIAL', .70, 20, 6, .25 + i * .5, .16); wstaw('AIRCRAFT', .70, 20, 6, .0 + i * .5, .16)
        cx, cy = ub + z * L * .80, H * .31; q = np.clip(1.5 - np.hypot((u - cx) * mm, (v - cy) * mmv) / 6, 0, 1); alb = alb * (1 - q[..., None]) + np.array([128, 26, 20], np.float32) * q[..., None]  # czerwony znak wywazenia
    # polowa dla kreconego kola: to samo rozmazane po obwodzie
    RU = o['RU']; lew = slice(0, RU - 8); 
    for a in (alb, szo, ao, h):
        q = a[:, lew]; sr = q.mean(0, keepdims=True); ile = min(q.shape[1], W - RU); a[:, RU:RU + ile] = (sr + (q - sr) * .10)[:, :ile]
    mmu[RU:RU + min(RU - 8, W - RU)] = mmu[lew][:W - RU]
    # tlo miedzy polami: kolor sasiada, zeby mipmapy nie lapaly czerni
    jest = alb.sum((0, 2)) > 0; ix = np.arange(W); naj = ix[jest][np.abs(ix[:, None] - ix[jest][None]).argmin(1)]; alb, szo, ao, h = alb[:, naj], szo[:, naj], ao[:, naj], h[:, naj]
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 / mmu; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 / mmv; n = np.dstack([-dx, -dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    comp = np.dstack([np.clip(ao, 0, 1), np.clip(szo, .35, 1), np.zeros_like(h)]) * 255
    return np.clip(alb, 0, 255), (comp[0::2, 0::2] + comp[1::2, 1::2]) / 2, n * 127.5 + 127.5
def jedna(k):
    a, c, n = opona(k)
    for d in [{'rear': 'landing_gear_left', 'right': 'landing_gear_right', 'front': 'landing_gear_nose'}[k]]:
        for s, x in (('albd', a), ('comp', c), ('norm', n)): ktx2.zapisz(f'{CEL}/part_exterior_{d}/b787-10_airframe_wheels_tyre_{"front" if k == "front" else "rear"}_{s}.png.ktx2', x, s)
    if len(sys.argv) > 1:
        for s, x in (('albd', a), ('comp', c), ('norm', n)): Image.fromarray(np.clip(x, 0, 255).astype('u1')).save(f'{sys.argv[1]}/' + ('right/wheels_tyre_rear' if k == 'right' else 'wheels_tyre_' + k) + f'_{s}.png')
    return k
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as e: print(*e.map(jedna, OP))
