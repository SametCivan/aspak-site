"""Otel suyun üstünde: banyo, oda, restoran ve plaj köşeleri akşam denizinde kendi iskelelerinde.
sahne.py KİP genişlik örnek çıktı.png     KİP: tam (deniz ve gökle, bakmak için) | yanik | sonuk (saydam zemin) | ayna-yanik | ayna-sonuk (sudaki yansıma)"""
import bpy, bmesh, sys, os, math, random, time
from mathutils import Vector, noise
BU = os.path.dirname(os.path.abspath(__file__)); AR = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; KIP, W, SPP, OUT = AR[0], int(AR[1]), int(AR[2]), AR[3]; YANIK = 'sonuk' not in KIP; AYNA = 'ayna' in KIP; YAKIN = os.environ.get('YAKIN'); T0 = time.time(); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; pi, sin, cos = math.pi, math.sin, math.cos
def mat(ad, renk, ruf=.6, met=0, isik=0, kab=None, tuy=0, cizgi=None):
    m = bpy.data.materials.new(ad); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = ruf; b.inputs['Metallic'].default_value = met; b.inputs['Sheen Weight'].default_value = tuy
    if isik: b.inputs['Emission Color'].default_value = (*renk, 1); b.inputs['Emission Strength'].default_value = isik
    if kab or cizgi: t = n.new('ShaderNodeTexCoord')
    if kab:
        k = n.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value = kab[0]; k.inputs['Detail'].default_value = 3; l.new(t.outputs['Object'], k.inputs['Vector']); u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = kab[1]; u.inputs['Distance'].default_value = kab[2]; l.new(k.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
    if cizgi:
        s = n.new('ShaderNodeSeparateXYZ'); l.new(t.outputs['Object'], s.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'PINGPONG'; q.inputs[1].default_value = cizgi[0]; l.new(s.outputs[cizgi[2]], q.inputs[0]); g = n.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = cizgi[0] / 2; l.new(q.outputs[0], g.inputs[0]); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*renk, 1); x.inputs[7].default_value = (*cizgi[1], 1); l.new(g.outputs[0], x.inputs[0]); l.new(x.outputs[2], b.inputs['Base Color'])
    return m
BZ = (.86, .87, .885); LAC = (.006, .03, .072)
hav = mat('hav', BZ, .95, kab=(170, .55, .006), tuy=.3); car = mat('car', BZ, .62, kab=(5, .25, .03), tuy=.08); lac = mat('lac', LAC, .8, kab=(120, .4, .004), tuy=.2); cizg = mat('cizg', BZ, .95, kab=(170, .5, .005), tuy=.3, cizgi=(.075, LAC, 0))
ahs = mat('ahs', (.17, .085, .04), .45, kab=(8, .2, .01)); koyu = mat('koyu', (.045, .03, .022), .4); bej = mat('bej', (.42, .33, .25), .85, kab=(60, .3, .004)); siva = mat('siva', (.80, .79, .77), .9, kab=(9, .15, .01)); tas = mat('tas', (.30, .27, .24), .5); celik = mat('celik', (.72, .74, .77), .22, met=1); pir = mat('pir', (.78, .52, .27), .28, met=1); lamb = mat('lamb', (1, .66, .34) if YANIK else (.62, .56, .50), .6, isik=7 if YANIK else .02); mum = mat('mum', (1, .58, .24) if YANIK else (.75, .70, .62), .6, isik=26 if YANIK else .02); cam = mat('cam', (.9, .93, .95), .03); cam.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1; lastik = mat('las', (.02, .02, .022), .6); govde = mat('gov', (.92, .92, .92), .14)
def ag(P, F, m, yer=(0, 0, 0), don=0):
    me = bpy.data.meshes.new('a'); me.from_pydata(P, [], F); me.update(); o = bpy.data.objects.new('a', me); sc.collection.objects.link(o); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o.location = yer; o.rotation_euler.z = don; return o
DUZ = lambda o: (o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)), o)[1]
def kutu(m, x, y, z, sx, sy, sz, r=.01, don=0, seg=3):
    a, b, c = sx / 2, sy / 2, sz / 2; o = ag([(i * a, j * b, k * c) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, (x, y, z + c), don)
    if r: q = o.modifiers.new('b', 'BEVEL'); q.width = min(r, a * .98, b * .98, c * .98); q.segments = seg; q.harden_normals = True; q.limit_method = 'NONE'
    else: DUZ(o)
    return o
def donel(m, x, y, z, prof, n=40, f=None):
    P, F = [], []; k = len(prof)
    for i in range(n):
        t = 2 * pi * i / n
        for r, h in prof: rr = f(r, h, t) if f else r; P.append((rr * cos(t), rr * sin(t), h))
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, (i + 1) % n * k + j; F.append((a, b, b + 1, a + 1))
    return ag(P, F, m, (x, y, z))
def boru(m, a, b, r=.015, n=14):
    a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'Y'); L = (b - a).length; P = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), h) for h in (0, L) for i in range(n)]; F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; o = ag(P, F, m, a); o.rotation_euler = q.to_euler(); return o
def isik(tip, guc, renk, yer, hedef, **kw):
    if tip == 'POINT' and not YANIK: return
    l = bpy.data.lights.new('l', tip); l.energy = guc; l.color = renk; [setattr(l, k, v) for k, v in kw.items()]; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = tip == 'POINT'; return o
class grup:      # içinde kurulan her şeyi birlikte taşır, döndürür
    def __init__(s, x, y, z=0, don=0): s.a = (x, y, z, don)
    def __enter__(s): s.o = set(bpy.data.objects); return s
    def __exit__(s, *_):
        b = bpy.data.objects.new('g', None); sc.collection.objects.link(b); [setattr(o, 'parent', b) for o in set(bpy.data.objects) - s.o if o is not b and o.parent is None]; b.location = s.a[:3]; b.rotation_euler.z = s.a[3]; s.b = b
# ---------- eşyalar ----------
def yastik(m, x, y, z, w, d, h, egim=0, don=0):
    n = 30; P, F = [], []; tz = random.random() * 50
    for yz in (1, -1):
        for j in range(n + 1):
            for i in range(n + 1):
                u, v = -1 + 2 * i / n, -1 + 2 * j / n; e = max(0, 1 - abs(u) ** 3) ** .5 * max(0, 1 - abs(v) ** 3) ** .5; q = noise.noise(Vector((u * 2.2, v * 2.2, tz))) * .16 + noise.noise(Vector((u * 5, v * 5, tz))) * .06; P.append((w / 2 * u * (1 - .07 * (1 - v * v)), d / 2 * v * (1 - .09 * (1 - u * u)), yz * h / 2 * e * (1 + q)))
    for k in (0, (n + 1) ** 2):
        for j in range(n):
            for i in range(n): a = k + j * (n + 1) + i; F.append((a, a + 1, a + n + 2, a + n + 1) if not k else (a, a + n + 1, a + n + 2, a + 1))
    o = ag(P, F, m, (x, y, z)); o.rotation_euler = (egim, 0, don); return o
YG = {}
def yigin(m, x, y, z, w=.52, d=.36, n=6, h=.05, don=0):
    """katlı havlu ya da çarşaf yığını"""
    k = (m.name, w, d, n, h, random.randint(0, 2))
    if k not in YG:
        bm = bmesh.new(); dg = None; eski = set(bpy.data.objects)
        for i in range(n):
            a = random.uniform(-.016, .016); ox, oy = random.uniform(-.006, .006), random.uniform(-.006, .006)
            for j in range(2): kutu(m, ox, oy, i * h + j * h / 2, w, d, h / 2 * .995, h * .235, a, 4)
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
        for o in set(bpy.data.objects) - eski: e = o.evaluated_get(dg); me = e.to_mesh(); me.transform(o.matrix_world); bm.from_mesh(me); e.to_mesh_clear(); bpy.data.objects.remove(o)
        me = bpy.data.meshes.new('yigin'); bm.to_mesh(me); bm.free(); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); YG[k] = me
    o = bpy.data.objects.new('y', YG[k]); sc.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler.z = don; return n * h
def lamba(x, y, z, h=.52):
    donel(pir, x, y, z, [(0, 0), (.09, 0), (.09, .015), (.015, .03), (.012, h * .55)], 24); donel(lamb, x, y, z + h * .5, [(.14, 0), (.105, h * .5)], 32); isik('POINT', 9, (1, .62, .32), (x, y - .02, z + h * .7), (x, y, 0), shadow_soft_size=.10)
def bornoz(x, y, z, don=.2):
    with bpy.data.libraries.load(os.path.join(BU, 'bornoz.blend')) as (a, b): b.objects = list(a.objects)
    M = {'bornoz': hav, 'ahsap': ahs, 'celik': pir}
    for o in b.objects:
        sc.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler.z = don
        for s in o.material_slots: s.material = M.get(s.material.name.split('.')[0], hav)
def ayakli_aski():
    boru(pir, (0, 0, 0), (0, 0, 1.75), .014); boru(pir, (-.35, 0, 1.75), (.35, 0, 1.75), .014); donel(pir, 0, 0, 0, [(0, 0), (.19, 0), (.19, .014), (0, .02)], 40); bornoz(0, -.03, 1.735, .25)
def fener(x, y, z=0, h=.42):
    kutu(koyu, x, y, z, .22, .22, .02, .004); kutu(koyu, x, y, z + h, .22, .22, .025, .004); donel(mum, x, y, z + .02, [(.035, 0), (.035, .16), (0, .16)], 16); isik('POINT', 7, (1, .58, .28), (x, y, z + .28), (x, y, 0), shadow_soft_size=.05); [boru(koyu, (x + i * .10, y + j * .10, z), (x + i * .10, y + j * .10, z + h), .006, 8) for i in (-1, 1) for j in (-1, 1)]
ET = []
def yaz(ad, alt, x, y, z): ET.append((ad, alt, Vector((x, y, z))))
# ---------- ortam ----------
def gok(R, guc):
    w = bpy.data.worlds.new('g'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs[0], sp.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; nt.links.new(sp.outputs[2], mr.inputs[0]); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); e = cr.color_ramp.elements; e[0].position, e[0].color = 0, (*R[0][1], 1); e[1].position, e[1].color = 1, (*R[-1][1], 1)
    for p, c in R[1:-1]: x = e.new(p); x.color = (*c, 1)
    bg.inputs[1].default_value = guc
def deniz(renk=(.004, .016, .028), guc=.22):
    m = mat('su', renk, .035); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['IOR'].default_value = 1.36; t = n.new('ShaderNodeTexCoord'); top = None
    for olc, agr in (((.35, 1.5, 1), 1.), ((1.4, 6.5, 1), .30), ((5, 20, 1), .06)):
        v = n.new('ShaderNodeMapping'); v.inputs['Scale'].default_value = olc; l.new(t.outputs['Object'], v.inputs[0]); k = n.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value = 1; k.inputs['Detail'].default_value = 2; l.new(v.outputs[0], k.inputs[0]); c = n.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; c.inputs[1].default_value = agr; l.new(k.outputs[0], c.inputs[0])
        if top is None: top = c
        else: a = n.new('ShaderNodeMath'); l.new(top.outputs[0], a.inputs[0]); l.new(c.outputs[0], a.inputs[1]); top = a
    u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = guc; u.inputs['Distance'].default_value = .10; l.new(top.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal']); ag([(-900, -60, 0), (900, -60, 0), (900, 900, 0), (-900, 900, 0)], [(0, 1, 2, 3)], m)
def tepeler(L, isiklar=140):
    for y, h, renk, tz in L:
        m = mat('tepe', renk, 1, isik=1); P, F = [], []; n = 160
        for i in range(n + 1): x = -420 + 840 * i / n; q = max(.02, .55 + noise.noise(Vector((x * .0085, tz, 0))) * 1.0 + noise.noise(Vector((x * .03, tz, 3))) * .16); P += [(x, y, 0), (x, y, h * q)]
        for i in range(n): F.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        ag(P, F, m)
    y = L[0][0] - 4
    h, tz = L[0][1], L[0][3]
    for i in range(isiklar):
        x = random.gauss(random.choice((-150, -110, -60, 70, 120, 165)), 20); q = max(.02, .55 + noise.noise(Vector((x * .0085, tz, 0)))) * h; z = random.random() ** 2 * q * .55 + .5; r = random.uniform(.10, .19)
        if q > 3: donel(mum, x, y, z, [(0, -r), (r, 0), (0, r)], 6)
AK = [(0, (.004, .01, .018)), (.495, (.10, .08, .09)), (.503, (.95, .42, .25)), (.525, (.60, .31, .30)), (.565, (.20, .24, .35)), (.65, (.055, .115, .20)), (.80, (.016, .038, .075)), (1, (.005, .012, .026))]
GE = [(0, (.002, .005, .009)), (.495, (.03, .045, .06)), (.503, (.20, .19, .24)), (.53, (.09, .125, .19)), (.60, (.030, .060, .105)), (.75, (.010, .022, .045)), (1, (.003, .008, .018))]
def kamera(yer, hedef, lens, w, h):
    cd = bpy.data.cameras.new('k'); cd.lens = lens; cd.sensor_width = 36; o = bpy.data.objects.new('k', cd); sc.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o; cd.clip_end = 3000; sc.render.resolution_x, sc.render.resolution_y = w, h
# ---------- ayrıntılı eşyalar ----------
sat = mat('sat', (.875, .885, .90), .48, kab=(5, .22, .03), tuy=.05, cizgi=(.034, (.79, .805, .83), 0)); kap = mat('kap', (.50, .41, .32), .82, kab=(140, .35, .003), tuy=.25); agac = mat('agac', (.26, .135, .062), .42, kab=(6, .25, .012)); yer = mat('yer', (.235, .125, .062), .38, kab=(5, .22, .010)); sera = mat('sera', (.90, .905, .91), .16); serit = mat('serit', (1, .62, .30) if YANIK else (.35, .28, .22), .6, isik=5 if YANIK else 0)
branda = mat('branda', (.90, .89, .87), .8, kab=(60, .2, .003)); q = branda.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (1, .74, .50, 1); q.inputs['Emission Strength'].default_value = .16 if YANIK else 0
def ortu(m, W_, L, z, sarX, sarY, r=.07, kab=.02, x=0, y=0, bas=0, kat_=.016, dal=1., tohum=None):
    """yatağın üstüne serili örtü: iki yana ve ayak ucuna sarkar, köşede yelpaze gibi döner, etek düz biter"""
    nx, ny = 170, 170; P, F = [], []; tz = random.random() * 40 if tohum is None else tohum; N = lambda a, b, c=0: noise.noise(Vector((a, b, tz + c))); A, B, q90 = W_ / 2 - r, L / 2 - r, r * pi / 2; X = A + q90 + sarX; Y = B + q90 + sarY if sarY else L / 2
    for j in range(ny + 1):
        for i in range(nx + 1):
            sx = -X + 2 * X * i / nx; sy = L / 2 - bas - (L / 2 - bas + Y) * j / ny; ex, ey = max(0, abs(sx) - A), max(0, -sy - B) if sarY else 0; g = 1 if sx > 0 else -1; cx, cy = max(-A, min(A, sx)), max(-B, sy) if sarY else sy; e = max(ex / (q90 + sarX), ey / (q90 + sarY) if sarY else 0) * (q90 + sarX); d = math.hypot(ex, ey) or 1; ox, oy = g * ex / d, -ey / d
            if e < q90: cik, dus = r * sin(e / r), r - r * cos(e / r)
            else: cik, dus = r, r + e - q90
            s = min(1, dus * 3.6); px, py = cx + ox * cik, cy + oy * cik; yy = py + y; k = N(px * 1.3, yy * 1.3) * kab * 1.1 + N(px * 4.2, yy * 2.6) * kab * .45 + N(px * 11, yy * 8) * kab * .10; w = max(.006, .020 * sin(11 * (px - g * yy) + 3 * N(px * 1.4, yy * 1.4)) + .034 * N(px * 4.5, yy * 4.5, 3) + .022 + .05 * s * dus) * s * dal
            P.append((px + ox * w, py + oy * w, z - dus + k * (1 - s) + kab * .5 + .010 * N(px * 2.5, yy * 2.5, 6) * s))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + nx + 1, a + nx + 2, a + 1))
    o = ag(P, F, m, (x, y, 0)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = kat_; return o
def serili(m, w, on, arka, r, yer_, don=0, n=60):
    """bir kenarın üstünden iki yana sarkan havlu"""
    P, F = [], []; k = 70; tz = random.random() * 30; L = on + arka + pi * r
    for j in range(k + 1):
        s = -arka + L * j / k
        if s < 0: y0, z0, h = r, s, min(1, -s / .15)
        elif s < pi * r: a = s / r; y0, z0, h = r * cos(a), r * sin(a), 0
        else: y0, z0, h = -r, -(s - pi * r), min(1, (s - pi * r) / .15)
        for i in range(n + 1): u = -1 + 2 * i / n; P.append((w / 2 * u * (1 - .03 * h) + .012 * h * noise.noise(Vector((s * 4, u, tz))), y0 + (-1 if y0 < 0 else 1) * h * (.018 * noise.noise(Vector((u * 2.6, s * 1.2, tz))) + .008), z0 + .008 * h * noise.noise(Vector((u * 2, 7, tz)))))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; F.append((a, a + n + 1, a + n + 2, a + 1))
    o = ag(P, F, m, yer_, don); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012; return o
def rulo(m, x, y, z, w=.46, r=.07, don=0):
    """rulo havlu: uçta sarım çizgisi görünür"""
    P, F = [], []; n = 130; T = 3.1; e = r * .23
    for yz in (0, 1):
        for i in range(n + 1): t = 2 * pi * T * i / n; q = r * (.12 + .88 * i / n); P += [((yz - .5) * w, q * cos(t), q * sin(t)), ((yz - .5) * w, (q - e * .8) * cos(t), (q - e * .8) * sin(t))]
    b = 2 * (n + 1)
    for i in range(n): a = 2 * i; F += [(a, a + 1, a + 3, a + 2), (b + a, b + a + 2, b + a + 3, b + a + 1), (a, a + 2, b + a + 2, b + a)]
    return ag(P, F, m, (x, y, z + r), don)
def yatak(w=1.95, L=2.1):
    kutu(koyu, 0, 0, 0, w - .18, L - .16, .09, .01); kutu(kap, 0, 0, .08, w - .015, L - .015, .27, .035, seg=5); kutu(car, 0, 0, .35, w - .02, L - .02, .26, .075, seg=6); ortu(sat, w, L, .665, .36, .36, bas=.66, kab=.026, tohum=3.3); ortu(car, w + .028, .50, .683, .34, 0, y=L / 2 - .90, kab=.026, tohum=3.3); ortu(lac, w + .032, .62, .685, .375, 0, y=-L / 2 + .56, kab=.026, tohum=3.3)
    for i in (-1, 1): yastik(car, i * .49, L / 2 - .13, .985, .88, .62, .25, 1.18, random.uniform(-.03, .03)); yastik(sat, i * .48, L / 2 - .37, .895, .80, .52, .23, .98, random.uniform(-.04, .04))
    yastik(lac, 0, L / 2 - .60, .835, .66, .34, .17, .90); rulo(hav, -.20, -L / 2 + .54, .712, .44, .062, .06); rulo(hav, -.18, -L / 2 + .40, .712, .44, .062, .02); yigin(hav, .46, -L / 2 + .48, .712, w=.44, d=.32, n=3, h=.05, don=-.08)
    kutu(kap, 0, L / 2 + .115, 0, w + 1.75, .09, 1.34, .02); g = (w + 1.75) / 13; [kutu(kap, (i - 6) * g, L / 2 + .055, .32, g * .985, .11, 1.0, .05, seg=5) for i in range(13)]
    for i in (-1, 1): kutu(agac, i * (w / 2 + .40), L / 2 - .19, .14, .54, .42, .40, .012); kutu(koyu, i * (w / 2 + .40), L / 2 - .406, .335, .50, .006, .012, 0); lamba(i * (w / 2 + .40), L / 2 - .15, .54, .56)
def sandalye():
    """kavisli sırtlı, döşemeli restoran sandalyesi"""
    kutu(kap, 0, -.01, .42, .50, .48, .085, .035, seg=5); P, F = [], []; n, k = 40, 14; R_ = .275
    for i in range(n + 1):
        a = pi * (.02 + .96 * i / n); kn = 1 - abs(2 * i / n - 1) ** 6 * .28
        for j in range(k): t = 2 * pi * j / k; q = R_ + .028 * cos(t); P.append((q * cos(a), .02 + q * sin(a) * .86, .50 + .19 * kn + .19 * kn * max(-1, min(1, 1.25 * sin(t)))))
    for i in range(n):
        for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; F.append((a, b, b + k, a + k))
    F += [tuple(range(k)), tuple(n * k + j for j in reversed(range(k)))]; ag(P, F, kap)
    for i in (-1, 1): boru(agac, (i * .23, -.21, 0), (i * .19, -.17, .43), .016); boru(agac, (i * .21, .22, 0), (i * .18, .17, .43), .016)
def masa(x=0, y=0, R_=.60, acilar=(.35, 2.79)):
    H = .75; f = 2.1; prof = [(.001, H)] + [(R_ * i / 6, H) for i in range(1, 7)] + [(R_ + .010, H - .010)] + [(R_ + .02, H - .735 * i / 22) for i in range(1, 23)]
    donel(car, x, y, 0, prof, 320, lambda r, h, t: r if h > H - .011 else R_ + .012 + ((H - h) / .735) ** .8 * (.030 + .105 * (.5 + .5 * cos(12 * t + f + 1.1 * sin(3 * t) + .6 * sin(5 * t + 1))) ** 1.4))
    P, F = [], []; n = 90; K = .74      # üstte çapraz duran kare örtü
    for j in range(n + 1):
        for i in range(n + 1):
            a, b = -K + 2 * K * i / n, -K + 2 * K * j / n; q = math.hypot(a, b); t = math.atan2(b, a)
            if q <= R_: P.append((a, b, H + .004))
            else: s = q - R_; e = min(1, s / .06); rr = R_ + .022 + min(s, .03) * .5 + s * .30 * (.5 + .5 * cos(12 * t + f + 1.1 * sin(3 * t) + .6 * sin(5 * t + 1))) + .015 * s / .3; P.append((rr * cos(t), rr * sin(t), H + .004 - s * .97 * e - .0 * s))
    for j in range(n):
        for i in range(n): a = j * (n + 1) + i; F.append((a, a + 1, a + n + 2, a + n + 1))
    o = ag(P, F, sat, (x, y, 0), .5); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006
    for a in acilar:
        c, s = cos(a), sin(a); px, py, z = x + c * R_ * .60, y + s * R_ * .60, H + .008; donel(sera, px, py, z, [(0, .004), (.095, .004), (.145, .018), (.147, .022), (.096, .009), (0, .009)], 48); donel(sera, px, py, z + .008, [(0, .004), (.065, .004), (.10, .014), (.102, .018), (.066, .008), (0, .008)], 40)
        donel(car, px, py, z + .016, [(.062, 0), (.058, .03), (.030, .11), (.004, .17), (.001, .172)], 60, lambda r, h, t: r * (1 + .16 * cos(5 * t)))
        for k in (-1, 1): o = kutu(celik, px - s * k * .185, py + c * k * .185, z, .19, .012, .004, .002, a)
        for k, rr in ((.50, .036), (.78, .030)): donel(cam, x + cos(a + k) * R_ * .62, y + sin(a + k) * R_ * .62, z, [(.036, 0), (.034, .004), (.004, .010), (.004, .10), (rr * .75, .125), (rr * 1.15, .17), (rr * .95, .235)], 32)
        with grup(x + c * (R_ + .42), y + s * (R_ + .42), 0, a - pi / 2): sandalye()
    donel(mum, x, y, H + .008, [(.024, 0), (.024, .11), (0, .11)], 20); donel(cam, x, y, H + .008, [(.055, 0), (.058, .17)], 32); isik('POINT', 6, (1, .56, .26), (x, y, H + .26), (x, y, 0), shadow_soft_size=.05)
def sezlong():
    for i in (-1, 1): boru(agac, (i * .34, -1.0, .27), (i * .34, .98, .27), .028); [boru(agac, (i * .34, j, 0), (i * .34, j, .27), .026) for j in (-.85, .80)]
    [boru(agac, (-.34, j, .27), (.34, j, .27), .022) for j in (-1.0, .98)]; kutu(car, 0, -.42, .29, .70, 1.18, .12, .05, seg=6); a = kutu(car, 0, 0, 0, .70, .84, .12, .05, seg=6); a.rotation_euler.x = .80; a.location = (0, .465, .645)
    kutu(cizg, 0, -.44, .408, .62, 1.10, .018, .008); b = kutu(cizg, 0, 0, 0, .62, .80, .018, .008); b.rotation_euler.x = .80; b.location = (0, .418, .694); rulo(cizg, 0, -.76, .425, .52, .075); o = donel(car, -.24, .66, .885, [(0, -.01), (.05, 0), (.066, .02), (.068, .24), (.066, .46), (.05, .48), (0, .49)], 32); o.rotation_euler.y = pi / 2
def semsiye(h=2.62, r=1.55):
    boru(agac, (0, 0, 0), (0, 0, h + .14), .027); o = donel(branda, 0, 0, h - .50, [(.03, .60), (r * .25, .47), (r * .5, .335), (r * .75, .20), (r, .06), (r * 1.004, .05), (r * 1.0, -.10)], 96, lambda q, z, t: q * (1 - .060 * (1 - abs(cos(4 * t)))) * (1 + (.012 * sin(24 * t) if z < 0 else 0))); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006
    donel(branda, 0, 0, h + .02, [(.03, .20), (.20, .10), (.30, .06)], 48); [boru(agac, (0, 0, h - .55), (cos(pi / 8 + i * pi / 4) * r * .93, sin(pi / 8 + i * pi / 4) * r * .93, h - .45), .009, 8) for i in range(8)]; kutu(tas, 0, 0, 0, .55, .55, .07, .02); isik('POINT', 34, (1, .72, .46), (0, -.15, h - .75), (0, 0, 0), shadow_soft_size=.14); boru(koyu, (0, -.10, h - .62), (0, -.10, h - .30), .004, 8); donel(lamb, 0, -.10, h - .76, [(.070 * sin(pi * k / 16), .070 - .070 * cos(pi * k / 16)) for k in range(17)], 32)
def kuvet():
    donel(sera, 0, 0, 0, [(0, .02), (.30, .02), (.345, .05), (.375, .20), (.425, .48), (.455, .60), (.448, .615), (.432, .605), (.40, .46), (.35, .20), (.30, .12), (0, .11)], 90, lambda r, h, t: r * (1 + .92 * abs(cos(t)) ** 2.2)); boru(pir, (.98, .10, 0), (.98, .10, .92), .014); boru(pir, (.98, .10, .92), (.74, .06, .92), .012); boru(pir, (.74, .06, .92), (.74, .06, .84), .012)
    serili(hav, .46, .40, .22, .022, (-.12, -.425, .625), .02)
def tabure(): donel(agac, 0, 0, .40, [(0, 0), (.24, 0), (.245, .02), (.24, .04), (0, .04)], 48); [boru(agac, (cos(a) * .19, sin(a) * .19, 0), (cos(a) * .15, sin(a) * .15, .41), .014) for a in (.5, 2.6, 4.7)]
def iskele(w, d, x=0, y=0):      # suyun hemen üstünde ahşap platform, altında ince ışık
    n = round(d / .14); [kutu(yer, x, y - d / 2 + (i + .5) * d / n, .075, w, d / n - .007, .045, .006) for i in range(n)]; kutu(koyu, x, y, 0, w - .10, d - .10, .072, 0)
    for i in (-1, 1): kutu(serit, x, y + i * (d / 2 - .035), .052, w - .12, .012, .014, 0); kutu(serit, x + i * (w / 2 - .035), y, .052, .012, d - .12, .014, 0)
# ---------- sahne ----------
gok(AK, 1.0); KY, KH, LENS = (0, -11.6, 1.95), (0, 0, 1.42), 31; Z = .12
if YAKIN: a = [float(q) for q in YAKIN.split(',')]; KY, KH, LENS = a[:3], a[3:6], a[6]
if AYNA: KY, KH = (KY[0], KY[1], -KY[2]), (KH[0], KH[1], -KH[2])
if KIP == 'tam': deniz(); tepeler([(300, 17, (.030, .055, .085), 2.), (420, 34, (.16, .135, .17), 9.)])
kamera(KY, KH, LENS, W, round(W * .54))
with grup(-4.72, .55, 0, .10):
    iskele(3.15, 2.1)
    with grup(.42, .30, Z, .10): kuvet()
    with grup(-1.08, .15, Z): ayakli_aski()
    with grup(-.52, -.62, Z): tabure()
    yigin(hav, -.52, -.62, Z + .44, w=.44, d=.32, n=5, h=.048, don=.15); fener(-1.36, -.80, Z); fener(1.38, -.82, Z, .34)
with grup(-.92, 1.45, 0, -.36):
    iskele(4.2, 3.4, 0, .1)
    with grup(0, .20, Z): yatak()
    fener(-1.85, -1.38, Z); fener(1.88, -1.38, Z, .34)
with grup(2.62, -.12, 0, 0):
    iskele(2.75, 2.3)
    with grup(0, .02, Z): masa()
    fener(-1.15, -.95, Z, .34); fener(1.18, -.93, Z)
with grup(5.72, 2.95, 0, .36):
    iskele(3.4, 2.9)
    for i in (-1, 1):
        with grup(i * .78 - .02, -.12, Z, 0): sezlong()
    with grup(0, .85, Z): semsiye()
    fener(-1.46, -1.22, Z); fener(1.46, -1.22, Z, .34)
yaz('Bornoz ve banyo havluları', '', -4.72, -1.1, -.42); yaz('Oda tekstili', 'Çarşaf, nevresim, yastık kılıfı, pike', -1.35, -1.5, -.50); yaz('Restoran tekstili', 'Masa örtüsü, peçete', 2.62, -1.6, -.36); yaz('Spa ve plaj havluları', '', 5.72, .5, -.45)
E_ = lambda a, v: float(os.environ.get(a, v))
isik('AREA', E_('ON', 660), (1, .94, .88), (-5, -10, 5.5), (0, 0, .5), size=5); isik('AREA', E_('SAG', 260), (1, .92, .85), (7.5, -6, 3.4), (5.8, 2.4, .8), size=3); isik('SUN', E_('GUN', .55), (1, .56, .36), (3, 30, 4.2), (0, 0, .5), angle=.12); poz = E_('POZ', .28)
# ---------- çizim ----------
R = sc.render; R.engine = 'CYCLES'; R.resolution_percentage = 100; R.image_settings.file_format = 'PNG'; R.filepath = OUT; R.film_transparent = KIP != 'tam'; R.image_settings.color_mode = 'RGBA' if KIP != 'tam' else 'RGB'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 4; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
v = sc.view_settings; v.view_transform = os.environ.get('GOR', 'Khronos PBR Neutral'); v.look = os.environ.get('LOOK', 'None'); v.exposure = poz
from bpy_extras.object_utils import world_to_camera_view as wc; import json; bpy.context.view_layer.update(); json.dump([(a, b, wc(sc, sc.camera, p)[0], 1 - wc(sc, sc.camera, p)[1]) for a, b, p in ET], open(OUT[:-4] + '.json', 'w'))
if '--' in sys.argv:
    p = bpy.context.preferences.addons['cycles'].preferences
    for tur in ('OPTIX', 'CUDA'):
        try: p.compute_device_type = tur
        except TypeError: continue
        p.get_devices(); L = [q for q in p.devices if q.type == tur]
        if L:
            for q in p.devices: q.use = q.type == tur
            c.device = 'GPU'; print('kart', L[0].name); break
print('kurulum', round(time.time() - T0, 1), len(bpy.data.objects), flush=True); bpy.ops.render.render(write_still=True); print('bitti', KIP, round(time.time() - T0, 1), flush=True)
