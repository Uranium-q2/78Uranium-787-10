"""Ustawia tablet z uchwytem na bocznej szybie kapitana 787 i zapisuje glTF. Uklad kokpitu: x w lewo, y w gore, z do przodu.
Kokpit 787-10 w wersji 2024. Srodek pliku = WEZEL, ta sama liczba idzie do attach_offset; obroty zerowe."""
import bpy, json, sys, math
from mathutils import Vector, Matrix
from mathutils.geometry import intersect_ray_tri
KAT = sys.argv[sys.argv.index('--') + 1]
WEZEL = Vector((1.15, 1.25, 25.90)); OKO = Vector((.53, 1.60, 25.25)); G0 = Vector((1.305, 1.42, 25.595))
_d = json.load(open(KAT + '/szyba.json')); pk = [Vector(p) for p in _d['szyba']]
from mathutils.bvhtree import BVHTree
_v = [Vector(p) for t in _d['troj'] for p in t]; SC = BVHTree.FromPolygons(_v, [(i, i+1, i+2) for i in range(0, len(_v), 3)])
def wolne(p, m):
    q = SC.find_nearest(p); return q[3] > m
def widac(p):
    r = p - OKO; h = SC.ray_cast(OKO, r.normalized(), r.length - .004); return h[0] is None
EFB_ROGI = [Vector(p) for p in ((.95, 1.04, 26.18), (1.07, 1.04, 26.05), (1.01, 1.045, 26.12))]
import numpy as np
# boczna szyba jako gladka powierzchnia x = f(y, z)
Q = np.array([list(p) for p in pk if p.x > .85 and 25.02 < p.z < 26.3 and 1.10 < p.y < 1.80])
def baza(y, z):
    y = np.asarray(y, float) - 1.4; z = np.asarray(z, float) - 25.6
    return np.stack([np.ones_like(y), y, z, y*y, y*z, z*z, y**3, y*y*z, y*z*z, z**3], -1)
wsp = np.linalg.lstsq(baza(Q[:, 1], Q[:, 2]), Q[:, 0], rcond=None)[0]
print('blad dopasowania szyby [mm]', round(float(np.abs(baza(Q[:, 1], Q[:, 2]) @ wsp - Q[:, 0]).max() * 1000), 1))
fx = lambda y, z: float(baza(y, z) @ wsp)
def norm(y, z):
    h = 1e-3; return Vector((1, -(fx(y+h, z)-fx(y-h, z))/(2*h), -(fx(y, z+h)-fx(y, z-h))/(2*h))).normalized()
def odst(p): return (fx(p.y, p.z) - p.x) * norm(p.y, p.z).x     # dodatnie = w kabinie
bl_ = lambda v: Vector((v.x, -v.z, v.y))     # kokpit -> Blender (eksport odwraca to z powrotem)
bpy.ops.wm.open_mainfile(filepath=KAT + '/../tablet_efb.blend')
wez = bpy.data.objects['TABLET_EFB']; obs = [o for o in bpy.data.objects if o.parent == wez and o.name.split('.')[0] not in ('przewod', 'wtyk')]     # kabel nie ma dokad isc w kokpicie, wiec go nie ma
kok = lambda v: Vector((v.x, v.z, -v.y)) + WEZEL
A0 = Vector((0, .044, 0)); B0 = Vector((.052, .083, .062)); C0 = Vector((.012, .124, .118)); PRZ = Vector((.012, .1755, .118)); L1 = (B0-A0).length; L2 = (C0-B0).length
def rama(Y, obr=0):
    Z = Vector((0, 0, 1)); Z = (Z - Y * Z.dot(Y)).normalized(); R = Matrix((Y.cross(Z), Y, Z)).transposed(); return R @ Matrix.Rotation(obr, 3, 'Y')
BRZEG = [Vector((x, y, z)) for x in (-.135, -.07, 0, .07, .135) for y in (0, .012) for z in (-.10, -.05, 0, .05, .10)]
ROGI = [Vector((x, .010, z)) for x in (-.135, 0, .135) for z in (-.10, 0, .10)]
naj = None
for sy in np.arange(1.24, 1.37, .015):
    for sz in np.arange(25.70, 25.98, .02):
        for gl in np.arange(.085, .20, .01):
            S = Vector((fx(sy, sz), sy, sz)); S = S - norm(sy, sz) * gl
            if naj and (S - Vector((1.10, 1.30, 25.90))).length * 6 + .15 > naj[0]: continue
            pat = (OKO - S).normalized(); Rt = rama(bl_(-pat)); Tm = Matrix.Translation(bl_(S - WEZEL)) @ Rt.to_4x4()
            if min(odst(kok(Tm @ r)) for r in ROGI) < .012: continue
            Aw = Tm @ A0; Kp = [kok(Tm @ r) for r in BRZEG]
            if not all(wolne(p, .010) for p in Kp) or not all(widac(p) for p in Kp): continue
            Ti = Tm.inverted(); zasl = False
            for e_ in EFB_ROGI:
                a_ = Ti @ bl_(OKO - WEZEL); b_ = Ti @ bl_(e_ - WEZEL); u_ = a_.y / (a_.y - b_.y) if abs(a_.y - b_.y) > 1e-6 else -1; h_ = a_.lerp(b_, u_)
                if 0 < u_ < 1 and abs(h_.x) < .14 and abs(h_.z) < .105: zasl = True
            if zasl: continue
            for gy in np.arange(1.27, 1.40, .02):
                for gz in np.arange(25.80, 25.975, .02):
                    G = Vector((fx(gy, gz), gy, gz)); n = norm(gy, gz); Rm = rama(bl_(n)); Mm = Matrix.Translation(bl_(G - WEZEL) - Rm @ PRZ) @ Rm.to_4x4(); Cw = Mm @ C0; d = (Cw - Aw).length
                    if not .06 < d < L1 + L2 - .004: continue
                    ct = Tm.inverted() @ Cw
                    if ct.y < .05: continue
                    zak = max(abs(odst(kok(Mm @ Vector((.012 + e * .046 + u, .1755, .118 + w))))) for e in (-1, 1) for u in (-.03, 0, .03) for w in (-.03, 0, .03))
                    for o in range(0, 360, 30):
                        os_ = (Cw - Aw).normalized(); q = os_.orthogonal().normalized(); q = Matrix.Rotation(math.radians(o), 3, os_) @ q
                        a1 = (L1*L1 - L2*L2 + d*d) / (2*d); hh = math.sqrt(max(0, L1*L1 - a1*a1)); Bw = Aw + os_ * a1 + q * hh
                        bt = Tm.inverted() @ Bw
                        if bt.y < .034 or odst(kok(Bw)) < .024: continue
                        k1 = math.degrees((Bw - Aw).angle(Rt @ Vector((0, 1, 0)))); k2 = math.degrees((Bw - Cw).angle(Rm @ Vector((0, -1, 0)))); kz = math.degrees((Aw - Bw).angle(Cw - Bw))
                        if max(k1, k2) > 82 or kz < 42: continue
                        # ramie, przegub, pokretla i przyssawki: odstep od listewki, parapetu i ramy okna
                        if not wolne(kok(Bw), .040) or not all(wolne(kok(Aw.lerp(Bw, k)), .030) and wolne(kok(Cw.lerp(Bw, k)), .030) for k in (0, .25, .5, .75)): continue
                        if not all(wolne(kok(Mm @ Vector((.012 + e * .046 + u, .1755 - .01, .118 + w))), .008) for e in (-1, 1) for u in (-.034, 0, .034) for w in (-.034, 0, .034)): continue
                        kara = zak * 30 + (S - Vector((1.10, 1.30, 25.90))).length * 6 + abs(ct.x) * 1.5 + max(0, abs(ct.z) - .06) * 4 + max(0, bt.z - .08) * 5 + max(k1, k2) / 200 + abs(gy - 1.31) * 1.5 + abs(gz - 25.92) * 1.5
                        if naj is None or kara < naj[0]: naj = (kara + 0, Tm.copy(), Mm.copy(), Aw.copy(), Bw.copy(), Cw.copy(), G, n, zak, (k1, k2, kz), S, ct)
assert naj, 'nie ma ustawienia'; print('kara', round(naj[0], 3))
_, T, M, Aw, Bw, Cw, G, n, zak, katy, S0, ct = naj
print('tablet', [round(x, 3) for x in S0], 'przyssawki', [round(x, 3) for x in G], 'szczelina na krzywiznie [mm]', round(zak*1000, 1), 'katy', [round(x) for x in katy], 'kula3 wzgledem tabletu', [round(x, 3) for x in ct])
def czlonM(a0, b0, a1, b1, tyl):      # sztywne przeniesienie czlonu na nowe kule
    def r(d): 
        X = d.normalized(); t = tyl if abs(X.dot(tyl)) < .95 else tyl.orthogonal(); Z = (t - X*t.dot(X)).normalized(); return Matrix((X, Z.cross(X), Z)).transposed()
    q0 = (b0-a0).to_track_quat('X', 'Z').to_matrix(); return Matrix.Translation(a1) @ (r(b1-a1) @ q0.transposed()).to_4x4() @ Matrix.Translation(-a0)
tyl = (T.to_3x3() @ Vector((0, 0, 1)))
K1 = czlonM(A0, B0, Aw, Bw, tyl); K2 = czlonM(B0, C0, Bw, Cw, tyl)
def gdzie(o):
    b = o.name.split('.')[0]
    if b in ('trzpien2', 'belka', 'przyssawka', 'korpus', 'jezyczek', 'widelki', 'os', 'dzwignia', 'karb_dz', 'kula3'): return M
    if b in ('zacisk1', 'pokretlo1', 'kula2', 'czasza1'): return K1
    if b in ('zacisk2', 'pokretlo2', 'czasza2', 'szyjka2'): return K2
    if b in ('zab', 'nakr'): p = o.matrix_world.translation; return K1 if (p - (A0+B0)/2).length < (p - (B0+C0)/2).length else K2
    return T
prosty = {}
def mat(m):
    if m.name in prosty: return prosty[m.name]
    b = m.node_tree.nodes['Principled BSDF']; k = b.inputs['Base Color'].default_value[:]; r = b.inputs['Roughness'].default_value; me = b.inputs['Metallic'].default_value
    q = bpy.data.materials.new('T787_' + m.name); q.use_nodes = True; w = q.node_tree.nodes['Principled BSDF']; w.inputs['Base Color'].default_value = k; w.inputs['Roughness'].default_value = r; w.inputs['Metallic'].default_value = me; prosty[m.name] = q; return q
dg = bpy.context.evaluated_depsgraph_get(); czesci = {'T787_KORPUS': [], 'T787_EKRAN': []}
for o in obs:
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, depsgraph=dg); me.transform(gdzie(o) @ o.matrix_world)
    ms = [mat(m) for m in me.materials]; me.materials.clear(); [me.materials.append(m) for m in ms]
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    me.uv_layers[0].name = 'UVMap'; czesci['T787_EKRAN' if o.name == 'ekran' else 'T787_KORPUS'].append(me)
sc = bpy.data.scenes.new('GRA'); bpy.context.window.scene = sc; wyn = []
for nm, L in czesci.items():
    ob = [bpy.data.objects.new(nm, m) for m in L]
    for o in ob: sc.collection.objects.link(o); o.select_set(True)
    bpy.context.view_layer.objects.active = ob[0]
    if len(ob) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nm; o.data.name = nm; wyn.append(o); bpy.ops.object.select_all(action='DESELECT')
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.triangulate(b,faces=b.faces); b.to_mesh(o.data); b.free()
    o.data.calc_loop_triangles(); print(nm, 'trojkaty', len(o.data.loop_triangles))
# kontrola na prawdziwych scianach: nic nie moze przecinac kokpitu
for o in wyn:
    w = [kok(v.co) for v in o.data.vertices]; tr = BVHTree.FromPolygons(w, [tuple(q.vertices) for q in o.data.polygons]); mi = min((SC.find_nearest(q)[3], tuple(round(x, 3) for x in q)) for q in w)
    print('KONTROLA', o.name, 'przeciecia z kokpitem', len(tr.overlap(SC)), 'najmniejszy odstep [mm]', round(mi[0] * 1000, 1), 'w', mi[1])
print('KONTROLA przegub', [round(x, 3) for x in kok(Bw)], 'odstep', round(SC.find_nearest(kok(Bw))[3], 3))
# kontrola: ile tablet i uchwyt wystaje przez szybe (dodatnie = na zewnatrz)
for o in wyn:
    L = [-odst(kok(v.co)) for v in o.data.vertices]; P = [kok(v.co) for v in o.data.vertices]
    print(o.name, 'najdalej za plaszczyzna szyby', round(max(L), 4), 'zakres', [(round(min(p[i] for p in P), 2), round(max(p[i] for p in P), 2)) for i in range(3)])
e = wyn[1]; s = sum((kok(v.co) for v in e.data.vertices), Vector()) / len(e.data.vertices); print('srodek ekranu', [round(x, 3) for x in s], 'od oka', round((s - OKO).length, 2), 'normalna do oka', round(-( (OKO - s).normalized()).dot(Vector((0,0,0)) ), 2), 'zgodnosc', round((e.data.polygons[0].normal).dot(bl_(OKO - s).normalized()), 3))
bpy.ops.export_scene.gltf(filepath=KAT + '/tablet787.gltf', export_format='GLTF_SEPARATE', use_active_scene=True, export_apply=False, export_tangents=True, export_animations=False, export_yup=True, export_materials='EXPORT')
bpy.ops.wm.save_as_mainfile(filepath=KAT + '/tablet787_gra.blend')

# podglad z oczu kapitana
import os
im = bpy.data.materials['T787_ekran']; im.use_nodes = True; nt = im.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(KAT + '/../ekran.jpg')); w = nt.nodes['Principled BSDF']; nt.links.new(t.outputs['Color'], w.inputs['Emission Color']); w.inputs['Emission Strength'].default_value = 1
sc.world = bpy.data.worlds['w']; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x = 960; sc.render.resolution_y = 640; sc.view_settings.view_transform = 'Standard'
me = bpy.data.meshes.new('kabina'); me.from_pydata([tuple(bl_(p - WEZEL)) for p in _v], [], [(i, i+1, i+2) for i in range(0, len(_v), 3)]); so = bpy.data.objects.new('kabina', me); sc.collection.objects.link(so)
km = bpy.data.materials.new('kabina'); km.use_nodes = True; km.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.25, .27, .3, 1); me.materials.append(km)
c = bpy.data.cameras.new('oko'); c.lens = 38; c.clip_start = .01; o = bpy.data.objects.new('oko', c); sc.collection.objects.link(o); o.location = bl_(OKO - WEZEL); o.rotation_euler = (T @ Vector((0, 0, .03)) - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
for i, p in enumerate([q for q in pk if q.x > .7 and q.z < 26.5]):
    if i % 2 == 0: bpy.ops.mesh.primitive_uv_sphere_add(radius=.004, segments=8, ring_count=6, location=bl_(p - WEZEL))
sc.render.filepath = KAT + '/z_oczu.png'; bpy.ops.render.render(write_still=True)

o.location = bl_(Vector((.98, 1.36, 25.62)) - WEZEL); o.rotation_euler = ((Bw + Cw) / 2 - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = KAT + '/bok.png'; bpy.ops.render.render(write_still=True)
