"""Wnetrze wneki RAT, w calosci nasze: blender -b -P narzedzia/wneka_rat.py -- <png> [skala] [probki]
Kadlub gry nie ma w tym miejscu otworu, wiec wnetrza nie da sie zamodelowac w grze. Tu powstaje pelna wneka 3D i jej obraz z miejsca, z ktorego zwykle sie na nia patrzy (z dolu, od strony skrzydla); gra naklada go na plat pod poszyciem ta sama kamera (KAM w gra/rat.mjs).
Uklad jak w rat.mjs: x w lewo, y w gore, z do przodu; w Blenderze (x, -z, y)."""
import bpy, sys, math, random
from mathutils import Vector as V
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]; SK = float(A[1]) if len(A) > 1 else 1; PR = int(A[2]) if len(A) > 2 else 48
KAM = dict(c=(-2.1, -2.15, -8.4), d=(-.33, -.944), odl=3.0, tu=.118, tv=.318)
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; random.seed(7)
b = lambda p: V((p[0], -p[2], p[1]))
def mat(n, k, r=.5, m=0, szum=.06):
    x = bpy.data.materials.new(n); x.use_nodes = True; t = x.node_tree; q = t.nodes['Principled BSDF']; q.inputs['Roughness'].default_value = r; q.inputs['Metallic'].default_value = m
    g = t.nodes.new('ShaderNodeTexCoord'); w = t.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 5; w.inputs['Roughness'].default_value = .72; w.inputs['Detail'].default_value = 8; c = t.nodes.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .32; c.color_ramp.elements[1].position = .62
    c.color_ramp.elements[0].color = (*[v * (1 - szum * 5) for v in k], 1); c.color_ramp.elements[1].color = (*k, 1); t.links.new(g.outputs['Object'], w.inputs['Vector']); t.links.new(w.outputs[0], c.inputs[0]); t.links.new(c.outputs[0], q.inputs['Base Color']); return x
M = dict(bialy=mat('b', (.60, .61, .57), .5, 0, .06), wrega=mat('w', (.42, .50, .30), .5, 0, .06), alu=mat('a', (.62, .63, .65), .32, .9), stal=mat('s', (.70, .69, .66), .22, 1, .03), czarny=mat('c', (.018, .018, .02), .55), nieb=mat('n', (.02, .10, .38), .35), czerw=mat('r', (.55, .02, .015), .4), zolty=mat('z', (.75, .52, .03), .45), szary=mat('sz', (.17, .18, .19), .45), miedz=mat('m', (.62, .46, .24), .3, .9), bk=mat('bk', (.75, .75, .72), .6, 0, .02))
def ob(me, m, gl=False):
    me.materials.append(M[m]); o = bpy.data.objects.new('o', me); s.collection.objects.link(o)
    if gl: me.shade_smooth()
    return o
def siatka(P, F, m): me = bpy.data.meshes.new('m'); me.from_pydata([b(p) for p in P], [], F); return ob(me, m)
def pud(a, c, m, faz=.0015):  # prostopadloscian miedzy dwoma rogami
    P = [(x, y, z) for x in (a[0], c[0]) for y in (a[1], c[1]) for z in (a[2], c[2])]; o = siatka(P, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    q = o.modifiers.new('f', 'BEVEL'); q.width = faz; q.segments = 2; return o
def rura(pk, r, m, gladko=True):
    c = bpy.data.curves.new('r', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
    if gladko:
        q = c.splines.new('BEZIER'); q.bezier_points.add(len(pk) - 1)
        for i, p in enumerate(pk): e = q.bezier_points[i]; e.co = b(p); e.handle_left_type = e.handle_right_type = 'AUTO'
    else:
        q = c.splines.new('POLY'); q.points.add(len(pk) - 1)
        for i, p in enumerate(pk): q.points[i].co = (*b(p), 1)
    c.materials.append(M[m]); o = bpy.data.objects.new('r', c); s.collection.objects.link(o); return o
walec = lambda a, c, r, m: rura([a, c], r, m, False)
def sruba(p, os='y', r=.0055, m='stal'): d = {'x': (.006, 0, 0), 'y': (0, .006, 0), 'z': (0, 0, .006)}[os]; walec([p[i] - d[i] for i in range(3)], [p[i] + d[i] for i in range(3)], r, m)
X0, X1, Z0, Z1, YS = -1.832, -2.368, -7.532, -9.268, -1.62  # swiatlo wneki, strop, spod
spod = lambda x: -2.215 + (-(x + 1.8) / .6) ** 1.6 * .195
# sciany i strop
for z in (Z0, Z1): siatka([(X0, YS, z), (X1, YS, z), (X1, spod(X1) + .004, z), (X0, spod(X0) + .004, z)], [(0, 1, 2, 3)], 'bialy')
for x in (X0, X1): siatka([(x, YS, Z0), (x, YS, Z1), (x, spod(x) + .004, Z1), (x, spod(x) + .004, Z0)], [(0, 1, 2, 3)], 'bialy')
siatka([(X0 + .3, YS, Z0 + .3), (X1 - .3, YS, Z0 + .3), (X1 - .3, YS, Z1 - .3), (X0 + .3, YS, Z1 - .3)], [(0, 1, 2, 3)], 'bialy')
# wregi: srodnik z otworami odciazajacymi, polki i nity; podluznice na stropie
for z in (-7.80, -8.10, -8.42, -8.72):
    o = pud((X0, YS, z - .003), (X1, YS - .115, z + .003), 'wrega'); pud((X0, YS - .112, z - .024), (X1, YS - .118, z + .024), 'wrega')
    for i in range(4):
        x = X0 - .085 - i * .122; q = walec((x, YS - .055, z - .02), (x, YS - .055, z + .02), .034, 'szary'); q.hide_render = True; e = o.modifiers.new('o', 'BOOLEAN'); e.object = q; e.solver = 'EXACT'; t = bpy.data.curves.new('t', 'CURVE'); bpy.ops.mesh.primitive_torus_add(location=b((x, YS - .055, z)), rotation=(math.pi / 2, 0, 0), major_radius=.036, minor_radius=.004); bpy.context.object.data.materials.append(M['wrega'])
    for i in range(17): sruba((X0 - .02 - i * .031, YS - .119, z + (.013 if i % 2 else -.013)), 'y', .0045, 'alu')
    for x, k in ((X0, -1), (X1, 1)): pud((x, YS, z - .022), (x + k * .038, spod(x) + .05, z + .003), 'wrega'); [sruba((x + k * .039, YS - .16 - i * .05, z - .010), 'x', .0045, 'alu') for i in range(6)]
for x in (-1.96, -2.10, -2.24): pud((x - .012, YS, Z0), (x + .012, YS - .035, Z1), 'bialy'); [sruba((x, YS - .036, Z0 - .03 - i * .045), 'y', .004, 'alu') for i in range(38)]
# rury hydrauliczne wzdluz wneki z obejmami i zlaczkami
for x, y, r, m in ((-1.880, -1.80, .0125, 'stal'), (-1.915, -1.785, .0095, 'stal'), (-1.944, -1.79, .008, 'nieb')):
    rura([(x, y, Z0), (x, y, -7.95), (x - .012, y + .01, -8.2), (x, y, -8.45), (x, y, -8.75), (x - .06, y - .06, -8.86), (-2.03, -1.93, -8.90)], r, m)
    for z in (-7.70, -8.00, -8.55): walec((x, y, z - .013), (x, y, z + .013), r * 1.7, 'nieb' if m == 'stal' else 'stal')
for z in (-7.88, -8.30, -8.64): pud((-1.862, -1.775, z - .009), (-1.965, -1.768, z + .009), 'alu'); pud((-1.862, -1.813, z - .009), (-1.965, -1.808, z + .009), 'czarny'); sruba((-1.897, -1.817, z)); sruba((-1.932, -1.817, z))
# wiazki przewodow: kilka zyl, opaski
for x, y in ((-2.318, -1.80), (-2.295, -1.835)):
    for i in range(7): f = i / 7 * 6.283; u = random.random() * .006; rura([(x + math.cos(f) * .009, y + math.sin(f) * .009, Z0), (x + math.cos(f + .8) * .010, y + math.sin(f + .8) * .009 - u, -8.0), (x + math.cos(f + 1.7) * .009, y + math.sin(f + 1.7) * .010, -8.4), (x + math.cos(f + 2.4) * .01 + .02, y + math.sin(f + 2.4) * .009 - .02, -8.78)], .0052, ('czarny', 'czarny', 'bk', 'czarny', 'miedz', 'czarny', 'bk')[i])
    for z in (-7.66, -7.92, -8.05, -8.24, -8.38, -8.60): walec((x, y, z - .004), (x, y, z + .004), .0175, 'bk')
# skrzynka sterujaca z wtykami i tabliczkami
pud((-2.355, -1.88, -8.80), (-2.225, -1.77, -9.06), 'szary', .005)
for z in (-8.85, -8.93, -9.01): walec((-2.29, -1.88, z), (-2.29, -1.905, z), .017, 'stal'); walec((-2.29, -1.905, z), (-2.29, -1.925, z), .013, 'czarny')
pud((-2.345, -1.8815, -8.825), (-2.32, -1.882, -9.03), 'zolty', .0001)
for i in range(4): sruba((-2.346 if i % 2 else -2.236, -1.883, -8.815 if i < 2 else -9.045), 'y', .005)
# silownik wysuwajacy: cylinder, tloczysko, ucha
a, c = V((-2.19, -1.80, -7.72)), V((-2.135, -1.93, -8.78)); d = c - a; w = lambda t: tuple(a + d * t)
walec(w(.02), w(.58), .040, 'alu'); walec(w(.0), w(.03), .047, 'szary'); walec(w(.55), w(.60), .048, 'szary'); walec(w(.60), w(.95), .019, 'stal'); walec(w(.93), w(1), .027, 'szary'); walec(w(.20), w(.215), .043, 'czarny'); walec(w(.40), w(.415), .043, 'czarny')
rura([w(.08), (-2.25, -1.86, -7.86), (-2.262, -1.84, -8.05), (-2.24, -1.80, -8.3)], .0065, 'stal'); pud((-2.23, YS, -7.66), (-2.15, -1.83, -7.70), 'wrega', .003); walec((-2.24, -1.80, -7.72), (-2.14, -1.80, -7.72), .013, 'stal')
# jarzmo nogi i jej gorny koniec (noga w grze wychodzi z plata dokladnie w tym miejscu)
for x in (-2.005, -2.195): pud((x - .014, YS, -8.86), (x + .014, -2.055, -9.04), 'alu', .004); walec((x - .024, -2.0, -8.95), (x + .024, -2.0, -8.95), .034, 'stal')
walec((-2.21, -2.0, -8.95), (-1.99, -2.0, -8.95), .021, 'stal'); walec((-2.1, -2.0, -8.95), (-2.1, -2.30, -8.897), .062, 'bialy'); walec((-2.1, -1.985, -8.953), (-2.1, -2.03, -8.945), .074, 'alu')
pud((-2.02, YS, -9.05), (-2.18, -1.95, -9.075), 'wrega', .003); [sruba((x, -1.952, -9.06), 'y', .006) for x in (-2.04, -2.08, -2.12, -2.16)]
# hak trzymajacy schowana turbine, zderzak lopaty, odplyw
pud((-2.08, YS, -7.93), (-2.12, -1.86, -7.97), 'alu', .003); walec((-2.13, -1.85, -7.95), (-2.07, -1.85, -7.95), .016, 'stal'); pud((-2.05, -1.70, -7.60), (-2.15, -1.79, -7.64), 'czarny', .008); pud((-2.04, YS, -7.585), (-2.16, -1.80, -7.60), 'wrega', .002)
pud((-1.845, -1.90, -8.90), (-1.90, -1.96, -9.12), 'alu', .004); walec((-1.8725, -1.93, -8.90), (-1.8725, -1.93, -8.86), .016, 'czerw'); pud((-1.838, -1.98, -8.18), (-1.8385, -2.03, -8.32), 'bk', .0001); pud((-1.8386, -1.99, -8.19), (-1.8388, -1.995, -8.31), 'czarny', .00005); pud((-1.8386, -2.005, -8.19), (-1.8388, -2.01, -8.28), 'czarny', .00005)
# obrzeze otworu: kolnierz z nitami, dookola
for x, k in ((X0, -1), (X1, 1)): pud((x, spod(x) + .035, Z0), (x + k * .022, spod(x) + .040, Z1), 'alu', .001); [sruba((x + k * .012, spod(x) + .034, Z0 - .04 - i * .040), 'y', .0045) for i in range(43)]
for z, k in ((Z0, -1), (Z1, 1)): pud((X0, spod(-2.1) + .045, z), (X1, spod(-2.1) + .050, z + k * .022), 'alu', .001); [sruba((X0 - .04 - i * .042, spod(-2.1) + .044, z + k * .012), 'y', .0045) for i in range(12)]
# swiatlo: otwarte niebo i ziemia widziane przez otwor, lekkie doswietlenie, zeby zaden kat nie byl czarny
wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.95, .97, 1, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .8
for z in (-7.75, -8.25, -8.6, -9.1): l = bpy.data.lights.new('p', 'POINT'); l.energy = .55; l.shadow_soft_size = .10; o = bpy.data.objects.new('p', l); o.location = b((-2.1, -1.98, z)); s.collection.objects.link(o)
C = V(KAM['c']); D = V((*KAM['d'], 0)).normalized(); p = b(C + D * KAM['odl']); f = (b(C) - p).normalized(); up = b((0, 0, 1)); r = f.cross(up)
from mathutils import Matrix
cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.lens = 12 / KAM['tv']; o = bpy.data.objects.new('c', cam); m = Matrix((r, up, -f)).transposed().to_4x4(); m.translation = p; o.matrix_world = m; s.collection.objects.link(o); s.camera = o
s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = PR; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.render.resolution_y = int(4096 * SK); s.render.resolution_x = int(4096 * SK * KAM['tu'] / KAM['tv']); s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = .1
s.render.image_settings.color_mode = 'RGB'; s.render.filepath = OUT; bpy.ops.render.render(write_still=True)
