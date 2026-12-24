"""Berrak, sakin suda yüzen beyaz otel tekstilleri. Kullanım: yuzen.py en boy örnek çıktı.png|klasör [ilk-son toplam döngü_sn]"""
import sys, os, time, math, types, importlib.util; sys.dont_write_bytecode = True; BU = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [BU, os.path.join(BU, '..', 'cizim'), '/home/claude/film', '/mnt/project-files/aspak-site/sinematik/film-kaynak/film2']
import numpy as np, bpy; from lib import *
def yama(ad, *deg):
    """Modülü küçük değişiklikle yükler (asıl dosyaya dokunmaz)."""
    sp = importlib.util.find_spec(ad); k = open(sp.origin, encoding='utf8').read()
    for a, b in deg: assert a in k, a; k = k.replace(a, b)
    m = types.ModuleType(ad); m.__file__ = sp.origin; sys.modules[ad] = m; exec(compile(k, sp.origin, 'exec'), m.__dict__); return m
tekstil = yama('tekstil', ('np.sign(X)', 'np.tanh(X / .06)')); import tekstil2; from sahne2 import fbm
AR = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; W, Hh, SPP, OUT = int(AR[0]), int(AR[1]), int(AR[2]), AR[3]; KR = [int(v) for v in AR[4].split('-')] if len(AR) > 4 else None; TOP = int(AR[5]) if len(AR) > 5 else 72; DON = float(AR[6]) if len(AR) > 6 else 6.0; LIM = float(os.environ.get('LIM', 0))
T0 = time.time(); sc = reset(); KH, EGIM, LENS = 1.26, 18.0, 38.2                                  # kamera yüksekliği (m), aşağı bakış açısı, mercek
DERIN = .80
# ad: x, y, yarı en, yarı boy, dönüş(derece), yatma x/y (derece), batma (m)
YER = {'yigin': (-1.07, 3.04, .255, .165, 13, 1.0, -1.6, .036), 'rulo': (-.45, 3.26, .165, .190, 0, 0, 0, .042), 'carsaf': (.09, 3.02, .215, .160, -9, -.6, 1.3, .024), 'plaj': (.62, 3.42, .230, .165, 11, 1.2, 1.4, .029), 'pecete': (1.11, 3.06, .180, .145, -15, -.8, -1.2, .021)}
def lin(h): return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
def ters(h):
    """Khronos PBR Neutral'in tersi: çıktıda tam bu rengi verecek sahne ışığı."""
    o = np.array(lin(h)); p = o.max(); s = .76; d = 1 - s
    if p <= s: return tuple(o + .04)
    pk = d * d / (1 - p) - d + s; g = 1 - 1 / (.15 * (pk - p) + 1); c = (o - p * g) / (1 - g) * pk / p; return tuple(c + .04)
ZEMIN = ters('#f2f7fa')
# ---------- su yüksekliği ----------
R = np.random.default_rng(5); NW = 72; LAM = np.exp(np.concatenate([R.uniform(np.log(.075), np.log(1.25), 50), R.uniform(np.log(.032), np.log(.075), 22)])); ANG = R.normal(1.15, .85, NW); FAZ = R.uniform(0, 6.283, NW); AMP = .0056 * (LAM / .3) ** .40 * LAM / 6.283; HIZ = np.maximum(1, np.round(np.sqrt(9.81 * 6.283 / LAM) * .30 * DON / 6.283)) * 6.283; AN = 0.0
def sdf(x, y, k):
    cx, cy, a, b, r = YER[k][:5]; r = math.radians(r); X = (x - cx) * math.cos(r) + (y - cy) * math.sin(r); Y = -(x - cx) * math.sin(r) + (y - cy) * math.cos(r); qx, qy = np.abs(X) - a + .03, np.abs(Y) - b + .03
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - .03
def yuk(x, y, ara=0.0, halka=1.0):
    x = x.astype(np.float32); y = y.astype(np.float32); wx = x + .05 * np.sin(2.1 * y + .7) + .03 * np.sin(3.7 * x - 1.9 * y); wy = y + .05 * np.sin(1.7 * x + 2.2) + .03 * np.sin(4.1 * y + 1.3 * x); h = np.zeros_like(x)
    for l, a, f, A, w_ in zip(LAM, ANG, FAZ, AMP, HIZ): h += A * np.exp(-(ara / l * 2.2) ** 2) * np.sin(6.283 / l * (wx * math.cos(a) + wy * math.sin(a)) + f - w_ * AN)
    for i, k in enumerate(YER):
        d = sdf(x, y, k); dd = np.maximum(d, 0); w = 1 + .35 * np.sin(np.arctan2(y - YER[k][1], x - YER[k][0]) * 2 + i * 1.3)      # halkalar her yönde eşit değil
        h += .0016 * halka * w * np.exp(-dd / .115) * np.cos(6.283 * dd / .060 - .6 * i - 6.283 * round(DON * .55) * AN) * np.clip(dd / .012, 0, 1) + .0028 * halka * np.exp(-dd / .007)
    return h
def ag(name, V, F, m):
    me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.update(calc_edges=True); me.materials.append(m); return link(bpy.data.objects.new(name, me))
def izgara(nu, nv): i = np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)[None]; return np.stack([i, i + 1, i + 1 + nu, i + nu], -1).reshape(-1, 4)
class D:
    """Kısa düğüm yazımı."""
    def __init__(s, nt): s.N, s.L = nt.nodes, nt.links
    def __call__(s, tip, out=0, **kw):
        n = s.N.new(tip); ins = kw.pop('ins', {})
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in ins.items(): s.L.new(v, n.inputs[k]) if hasattr(v, 'is_output') else setattr(n.inputs[k], 'default_value', v)
        return n.outputs[out]
    def m(s, op, *a, k=False): return s('ShaderNodeMath', operation=op, use_clamp=k, ins=dict(enumerate(a)))
    def r(s, x, a, b, c=0., d=1., t='SMOOTHSTEP'): return s('ShaderNodeMapRange', interpolation_type=t, ins={0: x, 1: a, 2: b, 3: c, 4: d})
    def mix(s, f, a, b, t='MIX'): return s('ShaderNodeMix', 2, data_type='RGBA', blend_type=t, ins={0: f, 6: a, 7: b})
def su():
    m = bpy.data.materials.new('su'); m.use_nodes = True; d = D(m.node_tree); o = d.N['Material Output']; d.N.remove(d.N['Principled BSDF'])
    yk = d.N.new('ShaderNodeAttribute'); yk.attribute_name = 'yakin'; cam = d('ShaderNodeBsdfGlass', ins={'Color': d.mix(yk.outputs['Fac'], (.97, .995, 1, 1), (.40, .60, .68, 1)), 'Roughness': .0, 'IOR': 1.33}); lp = d.N.new('ShaderNodeLightPath'); gec = d.m('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray'])
    a = d('ShaderNodeMixShader', ins={0: gec, 1: cam, 2: d('ShaderNodeBsdfTransparent')}); y = d('ShaderNodeSeparateXYZ', 1, ins={0: d('ShaderNodeNewGeometry')}); f = d.r(d.m('DIVIDE', 1., d.m('MAXIMUM', y, .3)), 1 / 4.3, 1 / 13.0)      # uzakta sayfa zeminine karışır
    e = d('ShaderNodeEmission', ins={0: (*ZEMIN, 1), 1: 1.}); b = d('ShaderNodeMixShader', ins={0: d.m('MULTIPLY', f, d.m('SUBTRACT', 1., gec)), 1: a, 2: e}); d.L.new(b, o.inputs[0])
    nu, nv = 1150, 760; e0 = math.radians(EGIM); hv = 18 / LENS; vv = hv * Hh / W; u = np.linspace(-1.18, 1.18, nu) * hv; v = np.concatenate([np.linspace(-1.35, 1.0, nv - 30), np.linspace(1.004, (math.tan(e0) - .028) / vv, 30)]) * vv; U, Vv = np.meshgrid(u, v)
    dz = -math.sin(e0) + Vv * math.cos(e0); t = -KH / np.minimum(dz, -.02); X = U * t; Y = (math.cos(e0) + Vv * math.sin(e0)) * t; ara = np.maximum(np.gradient(X, axis=1), np.abs(np.gradient(Y, axis=0)))
    global SUXY; SUXY = (X, Y, ara); ob = ag('su', np.stack([X, Y, yuk(X, Y, ara)], -1).reshape(-1, 3), izgara(nu, nv), m)
    en = np.min([sdf(X, Y, k) for k in YER], 0); en = np.maximum(en, 0); at = ob.data.attributes.new('yakin', 'FLOAT', 'POINT'); at.data.foreach_set('value', (.62 * np.exp(-en / .016) + .30 * np.exp(-en / .085)).astype(np.float32).ravel()); return ob
def kostik():
    """Işığın dalgalardan kırılıp tabana düştüğü yer gerçekten hesaplanır."""
    n, M_, S = 1300, 900, 8.0; g = (np.arange(n) + .5) / n * S; X, Y = np.meshgrid(g - S / 2, g); h = yuk(X, Y, S / n, 0.0); gy, gx = np.gradient(h, S / n); k = DERIN * .25 * 1.9; px = (X - k * gx + S / 2) / S * M_ - .5; py = (Y - k * gy) / S * M_ - .5; I = np.zeros(M_ * M_)
    ix, iy = np.floor(px).astype(int), np.floor(py).astype(int); fx, fy = px - ix, py - iy
    for a, b, w in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)): I += np.bincount((np.clip(iy + b, 0, M_ - 1) * M_ + np.clip(ix + a, 0, M_ - 1)).ravel(), w.ravel(), M_ * M_)
    I = I.reshape(M_, M_) * (M_ / n) ** 2; I = np.clip(I, 0, 4); I = (I + np.roll(I, 1, 0) + np.roll(I, 1, 1) + np.roll(I, (1, 1), (0, 1))) / 4; im = bpy.data.images.new('kostik', M_, M_, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.stack([I, I, I, I * 0 + 1], -1).astype(np.float32).ravel()); im.update(); return im
def taban():
    global KOS; S = 8.0; im = kostik(); m = bpy.data.materials.new('taban'); m.use_nodes = True; d = D(m.node_tree); b = d.N['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0; p = d('ShaderNodeNewGeometry'); s = d.N.new('ShaderNodeSeparateXYZ'); d.L.new(p, s.inputs[0])
    uv = d('ShaderNodeCombineXYZ', ins={0: d.m('ADD', d.m('DIVIDE', s.outputs[0], S), .5), 1: d.m('DIVIDE', s.outputs[1], S)}); KOS = d.N.new('ShaderNodeTexImage'); d.N.remove(KOS); t = d('ShaderNodeTexImage', name='KOS', image=im, interpolation='Cubic', extension='EXTEND', ins={0: uv}); c = d.mix(d.r(s.outputs[1], 1.6, 7.0), (.150, .455, .560, 1), (.46, .74, .82, 1)); kk = d.m('MULTIPLY_ADD', d.m('SUBTRACT', t, 1.), .34, 1.)
    d.L.new(d.mix(1., c, d('ShaderNodeCombineColor', ins={0: kk, 1: kk, 2: kk}), 'MULTIPLY'), b.inputs['Base Color']); mesh_ob('taban', [(-30, -5, -DERIN), (30, -5, -DERIN), (30, 60, -DERIN), (-30, 60, -DERIN)], [(0, 1, 2, 3)], m)
# ---------- tekstil ----------
def islak(m):
    """Su çizgisine değen birkaç santim ıslaktır: biraz koyu."""
    d = D(m.node_tree); b = d.N['Principled BSDF']; i = b.inputs['Base Color']; src = i.links[0].from_socket if i.links else i.default_value[:]; z = d('ShaderNodeSeparateXYZ', 2, ins={0: d('ShaderNodeNewGeometry')}); k = d.r(z, .003, .030, .70, 1.); d.L.new(d.mix(1., src, d('ShaderNodeCombineColor', ins={0: k, 1: k, 2: k}), 'MULTIPLY'), i); return m
def serit(m, renkler, per, oran, ofs=0., ruf=None):
    """Nesnenin x ölçüsüne göre boyuna çizgi."""
    d = D(m.node_tree); b = d.N['Principled BSDF']; x = d('ShaderNodeSeparateXYZ', 0, ins={0: d('ShaderNodeTexCoord', 3)}); f = d.m('FRACT', d.m('DIVIDE', d.m('ADD', x, 10 * per + ofs), per)); w = .035; s = d.m('MULTIPLY', d.r(f, 0., w), d.r(f, oran, oran + w, 1., 0.)); d.L.new(d.mix(s, (*renkler[0], 1), (*renkler[1], 1)), b.inputs['Base Color'])
    if ruf: d.L.new(d.r(s, 0., 1., *ruf, t='LINEAR'), b.inputs['Roughness'])
    return m
def dokuma(m, guc=.25):
    d = D(m.node_tree); b = d.N['Principled BSDF']; n = d('ShaderNodeTexNoise', ins={'Vector': d('ShaderNodeTexCoord', 3), 'Scale': 26., 'Detail': 4.}); d.L.new(d('ShaderNodeBump', ins={'Strength': guc, 'Distance': .004, 'Height': n}), b.inputs['Normal']); return m
def bagla(ad, once, z=0.):
    x, y, _, _, r, ax, ay, bat = YER[ad]; e = link(bpy.data.objects.new(ad, None)); e.rotation_euler = [math.radians(v) for v in (ax, ay, r)]; e.location = (x, y, -bat + z)
    for o in set(bpy.data.objects) - once - {e}:
        if o.parent is None: o.parent = e
    return e
def yerel(ad, s=1.):
    x, y = YER[ad][:2]; r = math.radians(-YER[ad][4]); return ((-x * math.cos(r) + y * math.sin(r)) / s, (-x * math.sin(r) - y * math.cos(r)) / s, KH / s)
def rulo(ad, uz, Ro, mat_, tuy, ofs, eks, seed, donus, geri=False):
    """Rulo havlu: sarmal kesit, uçta kat kat görünür. x ekseni boyunca."""
    t = .0128; r0 = .007; tur = (Ro - t / 2 - r0) / t; ns, nx = int(tur * 64), 90; th = np.linspace(0, tur * 2 * np.pi, ns); r = r0 + t * th / (2 * np.pi); f0 = donus - th[-1]; C = np.stack([r * np.cos(th + f0), r * np.sin(th + f0)], 1); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); Nn = np.stack([T[:, 1], -T[:, 0]], 1)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); x = np.linspace(-uz / 2, uz / 2, nx); x = np.sign(x) * (1 - (1 - np.abs(x) / (uz / 2)) ** 1.35) * uz / 2; S, X = np.meshgrid(s, x, indexing='ij'); puf = fbm(X * 8 + seed, S * 8, S * 0 + seed, 3, .5, seed) * .0030 + fbm(X * 24, S * 24, S * 0 + seed, 2, .55, seed + 3) * .0012
    e = np.clip((uz / 2 - np.abs(X)) / (t * .8), 0, 1); er = np.sqrt(1 - (1 - e) ** 2); son = np.clip((s[-1] - S) / .012, .15, 1) ** .5; kay = (fbm(S * 5 + seed, S * 0 + 2, S * 0, 2, .5, seed + 9) * .006 + (r[:, None] / Ro - .6) * -.007) * np.tanh(X / .05); VV, FF, out = [], [], []
    for i, sg in enumerate((1, -1)):
        P = np.stack([X + kay, C[:, :1] + Nn[:, :1] * (sg * t / 2 * (.3 + .68 * er) * son + puf), C[:, 1:] + Nn[:, 1:] * (sg * t / 2 * (.3 + .68 * er) * son + puf)], -1); VV.append(P.reshape(-1, 3)); q = izgara(nx, ns); FF.append(q + i * ns * nx)
        if sg == 1: k = (np.arange(ns - 1) > ns - 1 - 67).repeat(nx - 1); out.append((q[k], np.zeros((k.sum(), 1)), 0, np.repeat(np.stack([0 * Nn[:-1, 0], Nn[:-1, 0], Nn[:-1, 1]], -1), nx - 1, 0)[k]))
    j = np.arange(ns - 1) * nx; o = ns * nx
    for c, n_ in ((0, -1.), (nx - 1, 1.)): q = np.stack([j + c, j + c + nx, j + c + nx + o, j + c + o], 1); FF.append(q); out.append((q, np.zeros((ns - 1, 1)), 0, np.tile([n_, 0, 0], (ns - 1, 1))))
    V = np.concatenate(VV) + (eks, ofs, Ro); ag(ad, V, np.concatenate(FF), mat_); tekstil2.bukle(ad + 'h', V, out, None, None, tuy, seed); return V
def sahne():
    tekstil2.SIK, tekstil2.BOY, tekstil2.IP = 3.4e5, .0044, .00044; O = lambda: set(bpy.data.objects)
    beyaz = mat('beyaz', color=(.88, .89, .895), rough=.95, sheen=.2); tuy = mat('tuy', color=(.9, .9, .9), rough=.9); tekstil2.pamuk(tuy, (.92, .925, .93), .35); islak(beyaz); islak(tuy)
    s = .90; tekstil2.BAKAN = (yerel('yigin', s),); o = O(); tekstil2.yigin(n=3, bant=False); e = bagla('yigin', o); e.scale = (s,) * 3; tekstil2.pamuk(bpy.data.materials['hav'], (.92, .925, .93), .35); bpy.data.materials['havlu'].node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.88, .89, .895, 1); islak(bpy.data.materials['havlu']); islak(bpy.data.materials['hav'])
    Ro = .075; o = O(); e1 = link(bpy.data.objects.new('r', None)); rulo('rulo1', .37, Ro, beyaz, tuy, .077, .012, 3, math.radians(-60)); rulo('rulo2', .37, Ro * .97, beyaz, tuy, -.075, -.02, 8, math.radians(-115)); e = bagla('rulo', o); e.rotation_euler = (math.radians(.6), math.radians(.8), math.radians(52))
    c = serit(mat('saten', color=(.9, .9, .9), rough=.7, sheen=.25, spec=.3), ((.88, .885, .89), (.735, .755, .78)), .026, .5, ruf=(.72, .46)); dokuma(c, .22); islak(c); o = O(); z = 0
    for i, (w, d_, t) in enumerate(((.43, .32, .0078), (.425, .316, .0076), (.42, .312, .0072))): tekstil.katli_havlu('carsaf%d' % i, w, d_, t, z, 60 + i, c, dx=(0, .004, -.003)[i], dy=(0, .003, .001)[i], kaba=.32); z += 4 * t + .0006
    bagla('carsaf', o)
    lac = lin('#002941'); lac = tuple(max(v, .0025) * 2.2 for v in lac); pb = serit(mat('plaj', color=(.9, .9, .9), rough=.95), ((.88, .89, .895), lac), .090, .46, .026); pt = mat('plajt', color=(.9, .9, .9), rough=.9, sheen=.1); serit(pt, ((.90, .905, .91), lac), .090, .46, .026); islak(pb); islak(pt); o = O(); tekstil2.BAKAN = (yerel('plaj'),)
    V, out = tekstil.katli_havlu('plaj0', .45, .32, .0165, 0, 31, pb); tekstil2.bukle('plajh', V, out, None, None, pt, 4, keep=lambda c, nn: (nn[:, 1] < .5) & (nn[:, 2] > -.6)); bagla('plaj', o)
    k = dokuma(mat('keten', color=(.85, .855, .855), rough=.75, sheen=.2), .3); islak(k); o = O(); z = 0
    for i, (w, d_, t, r) in enumerate(((.36, .29, .0062, 0), (.356, .287, .0060, 1), (.225, .225, .0044, 17), (.223, .223, .0044, 19), (.224, .222, .0044, 16))): tekstil.katli_havlu('pecete%d' % i, w, d_, t, z, 80 + i, k, dx=.012 * (i > 1), dy=.004 * (i > 1), rot=r, kaba=.22); z += 4 * t + .0005
    bagla('pecete', o)
def isik():
    d = D(sc.world.node_tree); bg = d.N['Background']; z = d('ShaderNodeSeparateXYZ', 2, ins={0: d('ShaderNodeTexCoord', 0)}); c = d.mix(d.r(z, .0, .62), (.90, .95, .98, 1), (.52, .73, .86, 1)); d.L.new(c, bg.inputs[0]); bg.inputs[1].default_value = .92
    l = bpy.data.lights.new('gunes', 'SUN'); l.energy = 1.75; l.angle = math.radians(24); l.color = (1, .965, .91); g = link(bpy.data.objects.new('gunes', l)); g.location = (2.6, 5.5, 4.6); aim(g, (0, 3, 0))      # arkadan sağdan yumuşak güneş
    l2 = bpy.data.lights.new('parilti', 'SUN'); l2.energy = .016; l2.angle = math.radians(.55); l2.color = (1, .97, .92); g2 = link(bpy.data.objects.new('parilti', l2)); g2.visible_diffuse = g2.visible_transmission = False; g2.location = (.9, 12, 5.6); aim(g2, (0, 0, 0))
    a = area('dolgu', (-1.6, .2, 2.4), (0, 3.2, 0), 3.0, 118, (1, .965, .915)); a.visible_glossy = False
taban(); print('taban', round(time.time() - T0, 1)); su(); print('su', round(time.time() - T0, 1)); sahne(); print('tekstil', round(time.time() - T0, 1)); isik()
e0 = math.radians(EGIM); camera((0, 0, KH), (0, math.cos(e0), KH - math.sin(e0)), LENS, 11, 3.35); settings(W, Hh, SPP, bounces=7, look='None', trans=5); v = sc.view_settings; v.look = 'None'; v.view_transform = 'Khronos PBR Neutral'; v.exposure = 0; sc.cycles.caustics_refractive = sc.cycles.caustics_reflective = False
if LIM: sc.cycles.time_limit = LIM
def kart():
    if os.environ.get('CPU') or bpy.app.background and '--' not in sys.argv: return 'islemci'
    p = bpy.context.preferences.addons['cycles'].preferences
    for tur in ('OPTIX', 'CUDA'):
        try: p.compute_device_type = tur
        except TypeError: continue
        p.get_devices(); v = [q for q in p.devices if q.type == tur]
        if v:
            for q in p.devices: q.use = q.type == tur
            sc.cycles.device = 'GPU'; return tur + ' ' + v[0].name
    return 'islemci'
print('kurulum', round(time.time() - T0, 1), kart(), flush=True); SUOB = bpy.data.objects['su']; TBN = bpy.data.materials['taban'].node_tree.nodes['KOS']; YER0 = {k: (bpy.data.objects[k].location.copy(), bpy.data.objects[k].rotation_euler.copy()) for k in YER}
def an(a):
    """Döngünün a (0-1) anı: su, taban ışığı ve tekstilin hafif salınması."""
    global AN; AN = a; X, Y, ara = SUXY; SUOB.data.vertices.foreach_set('co', np.stack([X, Y, yuk(X, Y, ara)], -1).astype(np.float32).ravel()); SUOB.data.update(); eski = TBN.image; TBN.image = kostik(); bpy.data.images.remove(eski)
    for i, k in enumerate(YER):
        o = bpy.data.objects[k]; L0, E0 = YER0[k]; f = 6.283 * a; o.location = (L0.x + .006 * math.sin(f + i), L0.y + .005 * math.cos(f + 1.7 * i), L0.z + .0055 * math.sin(2 * f + 1.9 * i)); o.rotation_euler = (E0.x + math.radians(.9) * math.sin(2 * f + 1.1 * i), E0.y + math.radians(1.0) * math.sin(f + 2.3 * i + .8), E0.z + math.radians(1.1) * math.sin(f + 1.3 * i))
if KR is None: t1 = time.time(); render(OUT); print('cizim', round(time.time() - t1, 1), 's', flush=True)
else:
    os.makedirs(OUT, exist_ok=True)
    for n in range(KR[0], KR[1] + 1):
        yol = os.path.join(OUT, '%04d.png' % n)
        if os.path.exists(yol): continue
        t1 = time.time(); an(n / TOP); render(yol); print('kare', n, round(time.time() - t1, 1), 's', flush=True)
