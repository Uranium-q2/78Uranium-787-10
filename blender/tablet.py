"""Tablet EFB z uchwytem na przyssawki do bocznej szyby. Jednostki: metry. Ekran patrzy w -Y, szyba jest w +Y."""
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(n, kol, chrop, metal=0, ziarno=0, skala=900, **k):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*kol, 1); b.inputs['Roughness'].default_value = chrop; b.inputs['Metallic'].default_value = metal
    for a, v in k.items(): b.inputs[a].default_value = v
    if ziarno:
        t = nt.nodes.new('ShaderNodeTexCoord'); z = nt.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = skala; z.inputs['Detail'].default_value = 3
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = ziarno; bu.inputs['Distance'].default_value = .0002
        s = nt.nodes.new('ShaderNodeTexNoise'); s.inputs['Scale'].default_value = 22; s.inputs['Detail'].default_value = 6
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = chrop - .1; r.inputs['To Max'].default_value = chrop + .12
        nt.links.new(t.outputs['Object'], z.inputs['Vector']); nt.links.new(t.outputs['Object'], s.inputs['Vector'])
        nt.links.new(z.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
        nt.links.new(s.outputs['Fac'], r.inputs['Value']); nt.links.new(r.outputs['Result'], b.inputs['Roughness'])
    return m
GUMA = mat('guma', (.018, .018, .019), .72, ziarno=.35)
PLAST = mat('plastik', (.03, .031, .033), .5, ziarno=.22, skala=1400)
ALU = mat('aluminium', (.36, .365, .37), .38, 1, ziarno=.06, skala=500)
STAL = mat('stal', (.55, .55, .54), .27, 1)
SZKLO_E = mat('szklo_ekranu', (.004, .004, .005), .06)
PRZYS = mat('przyssawka', (.05, .052, .055), .3, ziarno=.05)
SZYBA = mat('szyba', (.9, .96, .95), .0, **{'Transmission Weight': 1.0, 'IOR': 1.0})
NAPIS = mat('nadruk', (.5, .5, .48), .6)
EKR = bpy.data.materials.new('ekran'); EKR.use_nodes = True; nt = EKR.node_tree; b = nt.nodes['Principled BSDF']
im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(OUT + '/ekran.jpg'); im.image.pack()
b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = .07; b.inputs['Emission Strength'].default_value = 1.0
nt.links.new(im.outputs['Color'], b.inputs['Emission Color'])

def obj(n, bm, m, faza=0, seg=2, gladko=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(n); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); me.materials.append(m)
    if gladko: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(32))
    if faza:
        f = o.modifiers.new('faza', 'BEVEL'); f.width = faza; f.segments = seg; f.limit_method = 'ANGLE'; f.angle_limit = math.radians(32); f.harden_normals = True
    return o
def zarys(w, h, r, n=8):
    """prostokat z zaokraglonymi naroznikami w plaszczyznie XZ"""
    p = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        p += [(cx + r*math.cos(math.radians(a0+90*i/n)), cz + r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return p
def plyta(n, pkt, y0, y1, m, faza=0, otw=None, cx=0, cz=0, seg=2):
    bm = bmesh.new(); A = [bm.verts.new((x+cx, y0, z+cz)) for x, z in pkt]; B = [bm.verts.new((x+cx, y1, z+cz)) for x, z in pkt]; k = len(pkt)
    for i in range(k): bm.faces.new((A[i], A[(i+1)%k], B[(i+1)%k], B[i]))
    if otw:
        C = [bm.verts.new((x+cx, y0, z+cz)) for x, z in otw]; D = [bm.verts.new((x+cx, y1, z+cz)) for x, z in otw]
        for i in range(k):
            j = (i+1)%k; bm.faces.new((C[j], C[i], D[i], D[j])); bm.faces.new((A[j], A[i], C[i], C[j])); bm.faces.new((B[i], B[j], D[j], D[i]))
    else: bm.faces.new(A[::-1]); bm.faces.new(B)
    return obj(n, bm, m, faza, seg)
def kostka(n, s, p, m, faza=.0008, rot=None, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts); o = obj(n, bm, m, faza, seg)
    o.matrix_world = Matrix.Translation(p) @ (rot.to_4x4() if rot else Matrix()); return o
def tocz(n, prof, p, os, m, seg=48, faza=0):
    """bryla obrotowa: prof = [(r, h)], os = kierunek"""
    bm = bmesh.new(); R = []
    for r, h in prof: R.append([bm.verts.new((r*math.cos(2*math.pi*i/seg), r*math.sin(2*math.pi*i/seg), h)) for i in range(seg)] if r > 1e-6 else [bm.verts.new((0, 0, h))])
    for a, c in zip(R, R[1:]):
        for i in range(seg):
            j = (i+1)%seg
            if len(a) == 1 and len(c) > 1: bm.faces.new((a[0], c[i], c[j]))
            elif len(c) == 1 and len(a) > 1: bm.faces.new((a[i], a[j], c[0]))
            elif len(a) > 1: bm.faces.new((a[i], a[j], c[j], c[i]))
    o = obj(n, bm, m, faza); o.matrix_world = Matrix.Translation(p) @ Vector(os).to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def sruba(n, p, os, r=.0032):
    tocz(n, [(0, .0004), (r*.42, .0004), (r*.5, .0022), (r*.92, .0022), (r, .0016), (r, -.001), (0, -.001)], p, os, STAL, 24)
def kula(n, p, r, m):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=r); o = obj(n, bm, m); o.location = p; return o

# --- tablet: 248 x 179 x 6 mm, etui z gumowymi naroznikami
W, H = .2486, .1795
plyta('tablet', zarys(W, H, .011), .0005, .0060, ALU, .0007)
plyta('szklo', zarys(W-.0012, H-.0012, .0104), .0000, .0006, SZKLO_E, .0002)
sw, sh = .2288, .1716          # 4:3 jak ekran 1024x768
bm = bmesh.new(); v = [bm.verts.new((x, -.00006, z)) for x, z in ((-sw/2, -sh/2), (sw/2, -sh/2), (sw/2, sh/2), (-sw/2, sh/2))]; f = bm.faces.new(v)
uv = bm.loops.layers.uv.new('UVMap')
for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
me = bpy.data.meshes.new('ekran'); bm.to_mesh(me); bm.free(); me.materials.append(EKR); sc.collection.objects.link(bpy.data.objects.new('ekran', me))
plyta('etui_rama', zarys(W+.0086, H+.0086, .0135), -.0022, .0088, GUMA, .0011, otw=zarys(W-.0030, H-.0030, .0098), seg=3)
plyta('etui_tyl', zarys(W+.0050, H+.0050, .012), .0062, .0092, PLAST, .0008)
for sx in (-1, 1):
    for sz in (-1, 1):
        # naroznik: litera L na zewnatrz ramy
        a, b_, g = .034, .0032, .0068
        L = [(0, 0), (-a, 0), (-a-.004, -g*.5), (-a, -g), (-g-.004, -g), (-g, -g-.004), (-g, -a), (-g*.5, -a-.004), (0, -a)]
        r = .013; n = 6; L = [(-r + r*math.sin(math.radians(90*i/n)), -r + r*math.cos(math.radians(90*i/n))) for i in range(n+1)][::-1] + L[1:-1] + [(0, -a)]
        plyta('naroznik', [(sx*(x+W/2+.0066), sz*(z+H/2+.0066)) for x, z in L], -.0031, .0102, GUMA, .0009)
        for i in range(3): kostka('zebro', (.0011, .0098, .0012), (sx*(W/2+.0069), .0036, sz*(H/2-.012-i*.0042)), GUMA, .0003)
# przyciski z boku i gniazdo
kostka('glosniej', (.013, .0032, .0016), (-.082, .0034, H/2+.0047), PLAST, .0004); kostka('ciszej', (.013, .0032, .0016), (-.064, .0034, H/2+.0047), PLAST, .0004)
kostka('zasilanie', (.0016, .0032, .013), (W/2+.0047, .0034, .060), PLAST, .0004)
tocz('kamera', [(0, .0001), (.0011, .0001), (.0011, -.0002), (0, -.0002)], (0, -.0001, H/2-.0021), (0, -1, 0), PRZYS, 20)
# tyl etui: zebra i plyta mocujaca
for i in range(7):
    for sx in (-1, 1): kostka('zebro_tyl', (.050, .0014, .0022), (sx*.083, .0096, -.036+i*.012), PLAST, .0004)
plyta('plyta_moc', zarys(.074, .074, .006), .0088, .0142, ALU, .0007)
for sx in (-1, 1):
    for sz in (-1, 1): sruba('sr', (sx*.030, .0142, sz*.030), (0, 1, 0))
tocz('zamek', [(.024, 0), (.024, .003), (.0225, .0045), (.0225, .010), (.021, .0112), (.012, .0112), (.0105, .015), (0, .015)], (0, .0140, 0), (0, 1, 0), PLAST, 64, .0004)
for i in range(24):
    a = 2*math.pi*i/24; kostka('karb', (.0016, .0058, .0022), (.0226*math.sin(a), .0214, .0226*math.cos(a)), PLAST, .0004, Matrix.Rotation(a, 3, 'Y'))
kostka('dzwignia_zam', (.009, .0045, .022), (.018, .0225, .024), ALU, .0010, Matrix.Rotation(math.radians(38), 3, 'Y'))

# --- ramie: dwa czlony, przeguby kulowe w zaciskach
A = Vector((0, .044, 0)); B = Vector((.052, .083, .062)); Cc = Vector((.012, .124, .118))
tocz('trzpien', [(.0062, 0), (.0062, .012), (.0045, .014), (.0045, .019), (0, .019)], (0, .0265, 0), (0, 1, 0), STAL, 32)
def obrys(x0, x1, l, p):
    """gladki obrys polowki ramienia: szyja 17 mm, okragle gniazda kul o promieniu 14,5 mm na koncach (l, p = czy jest gniazdo)"""
    R, W0 = .0145, .0080; n = 96; g = []
    def hw(x):
        y = W0
        for jest, c, zn in ((l, x0, 1), (p, x1, -1)):
            if jest:
                k = math.sqrt(max(0, R*R - (x-c)**2)); h = max(0, .0078 - abs(k-y))/.0078; y = max(k, y) + h*h*.0078/4 if (x-c)*zn > 0 else k     # lagodne przejscie gniazda w szyje
            elif (x-c)*zn < W0: y = min(y, math.sqrt(max(0, W0*W0 - (W0-(x-c)*zn)**2)))     # zaokraglony koniec
        return y
    a, b = x0 - (R if l else 0), x1 + (R if p else 0)
    xs = [a + (b-a)*(.5 - .5*math.cos(math.pi*i/n)) for i in range(n+1)]
    g = [(x, hw(x)) for x in xs[1:-1]]; return [(a, 0)] + g + [(b, 0)] + [(x, -y) for x, y in g[::-1]]
def czlon(a, b, nr):
    """czlon 1 trzyma kule na obu koncach; czlon 2 zaczyna sie 26 mm od kuli 2 i siedzi na jej trzpieniu, wiec czlony sie nie przenikaja"""
    d = (b-a); dl = d.length; q = d.to_track_quat('X', 'Z').to_matrix(); m = (a+b)/2; w = q @ Vector((0, 1, 0)); u = d.normalized()
    x0 = -dl/2 + (.026 if nr == 2 else 0)
    for s in (-1, 1):
        o = plyta(f'zacisk{nr}', obrys(x0, dl/2, nr == 1, True), s*.0014, s*.0096, PLAST, .0026, seg=5); o.matrix_world = Matrix.Translation(m) @ q.to_4x4()
        for c in ((a, b) if nr == 1 else (b,)): tocz(f'czasza{nr}', [(.0112, .0088), (.0110, .0104), (.0098, .0117), (.0074, .0126), (.0040, .0131), (0, .0133)], c, w*s, PLAST, 48)
    if nr == 2: tocz('szyjka2', [(.0050, .0070), (.0050, .0215), (.0072, .0228), (.0086, .0240), (.0086, .0300), (0, .0300)], a, u, STAL, 48, .0003)
    p = m + w*.0098; tocz(f'pokretlo{nr}', [(.0055, 0), (.0055, .004), (.0125, .0052), (.0135, .0066), (.0135, .0140), (.0125, .0152), (.005, .0152), (.0045, .0146), (0, .0146)], p, w, PLAST, 48, .0003)
    for i in range(14):
        a_ = 2*math.pi*i/14; r = q @ Matrix.Rotation(a_, 3, 'Y'); kostka('zab', (.0022, .0078, .0030), p + w*.0103 + r @ Vector((.0136, 0, 0)), PLAST, .0006, r)
    sruba('nakr', m - w*.0098, -w, .0052)
kula('kula1', A, .0088, STAL); kula('kula2', B, .0088, STAL); kula('kula3', Cc, .0088, STAL); czlon(A, B, 1); czlon(B, Cc, 2)

# --- belka z dwiema przyssawkami
Y = .1760
tocz('trzpien2', [(.0060, 0), (.0060, .010), (.0045, .013), (.0045, .020), (0, .020)], Cc + Vector((0, .028, 0)), (0, -1, 0), STAL, 32)
plyta('belka', [(-.066, -.010), (-.060, -.015), (.060, -.015), (.066, -.010), (.066, .010), (.060, .015), (-.060, .015), (-.066, .010)], Cc.y+.026, Cc.y+.033, ALU, .0012, cx=Cc.x, cz=Cc.z)
for sx in (-1, 1):
    p = Vector((Cc.x + sx*.046, Y, Cc.z)); h = Y - (Cc.y+.033)
    tocz('przyssawka', [(0, .001), (.020, .001), (.0325, .0002), (.0345, .0004), (.0340, .0018), (.0275, .0056), (.0215, .0078), (.0215, .0098), (0, .0098)], p, (0, -1, 0), PRZYS, 72)
    tocz('korpus', [(.0225, .0070), (.0235, .0084), (.0235, .0130), (.0215, .0155), (.0110, .0165), (.0110, h), (0, h)], p, (0, -1, 0), PLAST, 64, .0004)
    kostka('jezyczek', (.012, .0016, .016), p + Vector((0, -.0012, -.0365)), PRZYS, .0006)
    q = Vector((p.x, Cc.y+.026, p.z))
    for s in (-1, 1): kostka('widelki', (.0032, .012, .014), q + Vector((s*.0082, -.0055, 0)), PLAST, .0008)
    tocz('os', [(0, -.0112), (.0023, -.0112), (.0023, .0112), (0, .0112)], q + Vector((0, -.0075, 0)), (1, 0, 0), STAL, 20)
    r = Matrix.Rotation(math.radians(-14), 3, 'X'); kostka('dzwignia', (.0126, .0052, .040), q + Vector((0, -.0105, .016)), PLAST, .0016, r, 3)
    for i in range(4): kostka('karb_dz', (.0100, .0010, .0012), q + r @ Vector((0, -.0131, .018+i*.0036)), PLAST, .0003, r)

# --- przewod zasilania spiety z ramieniem
kostka('wtyk', (.019, .0056, .0105), (-W/2-.0150, .0034, 0), PLAST, .0014, None, 3)
cu = bpy.data.curves.new('przewod', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0017; cu.bevel_resolution = 5; cu.resolution_u = 24
P = [(-W/2-.024, .0034, 0), (-W/2-.044, .006, -.004), (-W/2-.050, .024, -.022), (-W/2-.030, .034, -.050), (-.085, .034, -.066), (-.030, .036, -.070), (.040, .046, -.072), (.090, .080, -.080), (.118, .130, -.100), (.124, .160, -.150), (.125, .165, -.200)]
s = cu.splines.new('NURBS'); s.points.add(len(P)-1); s.use_endpoint_u = True; s.order_u = 4
for q, p in zip(s.points, P): q.co = (*p, 1)
co = bpy.data.objects.new('przewod', cu); cu.materials.append(GUMA); sc.collection.objects.link(co)

model = list(sc.collection.objects)
wez = bpy.data.objects.new('TABLET_EFB', None); sc.collection.objects.link(wez)
for o in model: o.parent = wez
dg = bpy.context.evaluated_depsgraph_get(); tri = 0
for o in model:
    e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles(); tri += len(m.loop_triangles); e.to_mesh_clear()
print('obiekty', len(model), 'trojkaty', tri)

# --- scena podgladu (nie nalezy do modelu)
pod = bpy.data.collections.new('PODGLAD'); sc.collection.children.link(pod)
def lampa(p, cel, moc, roz, kol):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = moc; l.size = roz; l.color = kol; o = bpy.data.objects.new('l', l); pod.objects.link(o); o.location = p; o.rotation_euler = (Vector(cel)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
lampa((-.9, -.8, .9), (0, 0, 0), 12, .7, (1, .95, .88)); lampa((.9, .9, .7), (0, .1, 0), 16, .5, (.85, .92, 1)); lampa((.5, -1.1, -.2), (0, 0, 0), 3, 1, (1, 1, 1))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.33, .39, .45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
sc.render.engine = 'CYCLES'; sc.cycles.samples = 160; sc.cycles.use_denoising = True
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = 1400; sc.render.resolution_y = 1000
for n, p, cel, ob in (('przod', (-.30, -.62, .20), (0, .05, .035), 50), ('tyl', (-.40, .52, .34), (0, .07, .045), 50), ('bok', (.62, .03, .16), (0, .08, .045), 55)):
    c = bpy.data.cameras.new(n); c.lens = ob; o = bpy.data.objects.new(n, c); pod.objects.link(o); o.location = p; o.rotation_euler = (Vector(cel)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o; sc.render.filepath = f'{OUT}/tablet_{n}.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/tablet_efb.blend')
