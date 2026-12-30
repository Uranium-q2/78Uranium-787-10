"""Kabel od tabletu do gniazdka na scianie konsoli kapitana (gniazdko uniwersalne jest w modelu gry). Liczy, jak kabel sam sie ulozy na konsoli: lina z grawitacja i kolizja z siatka kokpitu.
Wynik (sama linia srodka i miejsca wtyczek, nasze liczby): model/gra24/kabel.json. Siatka kokpitu sluzy tylko do pomiaru.
blender -b -P narzedzia/kabel.py -- <kok.pkl z pomiaru>"""
import bpy, sys, json, pickle, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
T = os.path.dirname(os.path.abspath(__file__)); R0 = .0019; ODS = R0 + .0010
O = pickle.load(open(sys.argv[sys.argv.index('--') + 1], 'rb')); V = [Vector(p) for o in O for p in o[2].tolist()]
WEZ = Vector((1.15, 1.25, 25.90)); G = T + '/../model/gra24/tablet787.gltf'; j = json.load(open(G)); b = open(T + '/../model/gra24/tablet787.bin', 'rb').read()
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(b, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
TB = []
for n in j['nodes']:
    for p in j['meshes'][n['mesh']]['primitives']:
        P = acc(p['attributes']['POSITION']); I = acc(p['indices']).ravel(); TB += [Vector(P[i].tolist()) + WEZ for i in I]
        if n['name'] == 'T787_EKRAN': E = P + np.array(WEZ); U = acc(p['attributes']['TEXCOORD_0'])
r = lambda u, v: Vector(E[np.argmin(((U - [u, v]) ** 2).sum(1))].tolist())
lg, pg, ld = r(0, 0), r(1, 0), r(0, 1); X = (lg - pg).normalized(); D = (ld - lg).normalized(); N = X.cross(D).normalized()
if N.x > 0: N = -N   # ku pilotowi
sr = (lg + ld) / 2; SK = BVHTree.FromPolygons(V, [(i, i + 1, i + 2) for i in range(0, len(V), 3)]); ST = BVHTree.FromPolygons(TB, [(i, i + 1, i + 2) for i in range(0, len(TB), 3)])
# krawedz obudowy: strzal z zewnatrz w bok tabletu, w polowie grubosci
gr = [k * .0005 for k in range(0, 30) if ST.ray_cast(sr - N * k * .0005 + X * .05, -X, .06)[0]]; glb = (gr[0] + gr[-1]) / 2; PORT = ST.ray_cast(sr - N * glb + X * .05, -X, .06)[0]
print('port', [round(q, 4) for q in PORT], 'grubosc', round(gr[-1] - gr[0], 4), 'do kokpitu [mm]', round(SK.find_nearest(PORT)[3] * 1000, 1), 'w bok do sciany', SK.ray_cast(PORT + X * .001, X, .3)[3])
GN = Vector((1.2064, .7952, 25.2681)); GK = Vector((-.98710, 0, -.16008)).normalized(); GO = Vector((0, 1, 0))
START = PORT + X * .0055 + D * .021; KON = GN + GK * .016 + GO * .053
W = [START, START + D * .02, Vector((1.215, 1.222, 25.752)), Vector((1.30, 1.19, 25.715)), Vector((1.36, 1.168, 25.64)), Vector((1.40, 1.155, 25.55)), Vector((1.415, 1.145, 25.47)), Vector((1.405, 1.135, 25.41)), Vector((1.382, 1.112, 25.36)), Vector((1.372, 1.055, 25.333)), Vector((1.362, 1.005, 25.32)), Vector((1.33, .972, 25.314)), Vector((1.28, .952, 25.31)), Vector((1.235, .933, 25.30)), Vector((1.206, .920, 25.282)), Vector((1.1905, .893, 25.267)), KON + GO * .010, KON]
# krzywa przez punkty, rowne odcinki
q = [np.array(w) for w in W]; gst = []
for i in range(len(q) - 1):
    a, c, d, e = q[max(i - 1, 0)], q[i], q[i + 1], q[min(i + 2, len(q) - 1)]
    for t in np.linspace(0, 1, 40, endpoint=False): gst.append(.5 * ((2 * c) + (d - a) * t + (2 * a - 5 * c + 4 * d - e) * t * t + (3 * c - a - 3 * d + e) * t ** 3))
gst = np.array(gst + [q[-1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(gst, axis=0), axis=1))]; n = int(s[-1] / .005); P = np.stack([np.interp(np.linspace(0, s[-1], n + 1), s, gst[:, k]) for k in range(3)], 1); L = s[-1] / n * 1.01
print('dlugosc', round(L * n, 3), 'punktow', n + 1); S0 = P.copy(); PP = P.copy()
st = {0: np.array(START), 1: np.array(START + D * L), n: np.array(KON), n - 1: np.array(KON + GO * L)}
for it in range(700):
    v = (P - PP) * .9; PP = P.copy(); P = P + np.clip(v, -.0015, .0015); P[:, 1] -= .00006
    for _ in range(12):
        for od in (0, 1):
            a, c = P[od:-1:2], P[od + 1::2]; m = min(len(a), len(c)); d = c[:m] - a[:m]; l = np.linalg.norm(d, axis=1, keepdims=True); k = d * (1 - L / l) * .5; P[od:-1:2][:m] += k; P[od + 1::2][:m] -= k
        z = (P[:-2] + P[2:]) / 2 - P[1:-1]; P[1:-1] += z * .22   # sztywnosc kabla
        for i, w in st.items(): P[i] = w
    for i in range(2, n - 1):
        for B in (SK, ST):
            w = Vector(P[i].tolist()); h = B.find_nearest(w, ODS)
            if h[0] is not None:
                k = w - h[0]
                if k.length > 1e-9: nr = np.array(k.normalized()); r_ = P[i] - PP[i]; r_ -= nr * r_.dot(nr); P[i] = np.array(h[0]) + nr * ODS - (r_ if np.linalg.norm(r_) < .0006 else r_ * .5); PP[i] = P[i]   # tarcie: lezacy kabel sie nie zsuwa
# nadmiar dlugosci zbiera sie w zmarszczke: wygladzenie calej linii bez stalej dlugosci, dalej z kolizja (kabel robi sie o kilka mm krotszy)
for it in range(160):
    P[2:-2] += ((P[1:-3] + P[3:-1]) / 2 - P[2:-2]) * .5
    if it > 100: P[2:-2] += (4 * (P[1:-3] + P[3:-1]) - P[:-4] - P[4:] - 6 * P[2:-2]) * .06
    for i in range(2, n - 1):
        for B in (SK, ST):
            w = Vector(P[i].tolist()); h = B.find_nearest(w, ODS)
            if h[0] is not None and (w - h[0]).length > 1e-9: P[i] = np.array(h[0]) + np.array((w - h[0]).normalized()) * ODS
PP = P.copy()
ods = [min(B.find_nearest(Vector(p.tolist()))[3] for B in (SK, ST)) for p in P]; prz = [i for i in range(n) if SK.ray_cast(Vector(P[i].tolist()), (Vector((P[i + 1] - P[i]).tolist())).normalized(), float(np.linalg.norm(P[i + 1] - P[i])))[0]]
kat = [float(np.degrees(np.arccos(np.clip(np.dot(P[i] - P[i - 1], P[i + 1] - P[i]) / np.linalg.norm(P[i] - P[i - 1]) / np.linalg.norm(P[i + 1] - P[i]), -1, 1)))) for i in range(1, n)]
print('najmniejszy odstep [mm]', round(min(ods[2:-2]) * 1000, 2), 'przebicia', prz, 'lezy', sum(o < .004 for o in ods), 'z', n, 'najwiekszy zgiecie', round(max(kat), 1), 'ruch', float(np.abs(P - PP).max())); print(np.round(P[::8], 3).tolist())
assert not prz and max(kat) < 50, 'kabel zalamany albo przechodzi przez kokpit'
json.dump({'linia': np.round(P, 5).tolist(), 'tablet': {k: [round(float(x), 5) for x in w] for k, w in dict(port=PORT, bok=X, dol=D, przod=N).items()}, 'gniazdko': {k: [round(float(x), 5) for x in w] for k, w in dict(srodek=GN, kabina=GK, gora=GO).items()}}, open(T + '/../model/gra24/kabel.json', 'w'))
