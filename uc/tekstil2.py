"""Havlu ve çarşafın gerçeğine yaklaştırılmış hali. Havlunun yüzü uzun tüy değil, dokumadaki gibi kısa ve sık bukledir (iki ucu kumaşa bağlı ilmek); çarşafın kat izi yumuşaktır."""
import numpy as np, bpy, tekstil, sahne9; from lib import *; from sahne2 import fbm; from mathutils.bvhtree import BVHTree
SIK, BOY, IP = 1.0e6, .0032, .00027                                              # metrekaredeki bukle sayısı, bukle yüksekliği, ipliğin yarıçapı
def bukle(name, V, outs, dens, length, mat_, seed=0, rad=None, keep=None):
    """tekstil.hav'ın yerine geçer: yüzeye ilmek eker. Komşu ilmekler aynı yana yatar (yıkanmış havludaki açık koyu izler buradan gelir)."""
    rng = np.random.default_rng(seed); q = np.concatenate([o[0] for o in outs]); bd = np.concatenate([o[1][:, 0] for o in outs]); q = q[bd < .5]; p = V[q]; c = np.cross(p[:, 2] - p[:, 0], p[:, 3] - p[:, 1]); A = np.linalg.norm(c, axis=1) / 2; nn = c / (2 * A[:, None] + 1e-12); ref = np.concatenate([o[3] for o in outs])[bd < .5]; nn = nn * np.sign((nn * ref).sum(1, keepdims=True))
    if keep is not None: k = keep(p.mean(1), nn); q, p, A, nn = q[k], p[k], A[k], nn[k]
    n = int(A.sum() * SIK); fi = rng.choice(len(q), n, p=A / A.sum()); u, v = rng.random((2, n, 1)); P = p[fi]; B = (P[:, 0] * (1 - u) + P[:, 1] * u) * (1 - v) + (P[:, 3] * (1 - u) + P[:, 2] * u) * v; N = nn[fi]
    t1 = np.cross(N, np.where(np.abs(N[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]])); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(N, t1); a = rng.uniform(0, 2 * np.pi, (n, 1)); d = np.cos(a) * t1 + np.sin(a) * t2
    g = lambda o, s: fbm(B[:, 0] * o + seed * 1.7, B[:, 1] * o + s, B[:, 2] * o, 3, .55, seed + s)[:, None]; yat = (g(16, 3) * .95 + rng.normal(0, .16, (n, 1))) * t1 + (g(16, 9) * .95 + rng.normal(0, .16, (n, 1))) * t2
    h = BOY * rng.uniform(.84, 1.10, (n, 1)) * (1 + .22 * g(55, 5)); w = .00105 * rng.uniform(.7, 1.3, (n, 1)); L = []
    for yan, boy, egim in ((-1, -.12, 0), (-1.2, .45, .28), (-.80, .86, .72), (0, 1.0, .95), (.80, .86, .72), (1.2, .45, .28), (1, -.12, 0)): L.append(B + d * w * yan + N * h * boy + yat * h * egim + rng.normal(0, .00011, (n, 3)))
    cu = bpy.data.hair_curves.new(name); cu.add_curves([7] * n); cu.position_data.foreach_set('vector', np.stack(L, 1).astype(np.float32).ravel()); r = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.repeat(IP * rng.uniform(.85, 1.12, n), 7).astype(np.float32)); cu.materials.append(mat_); return link(bpy.data.objects.new(name, cu)), n
BAKAN = ((-.74, -1.24, .45), (-.37, -4.30, 1.10), (-.52, -1.12, .40))            # yığına bakılan yerler (yığının kendi ölçüsünde): filmin sonu, çarşafın açıldığı an, "Neden Aspak" resmi
def yigin(dens=None, n=5, z=.001, kirli=False, bant=True):
    """tekstil.yigin ile aynı yığın; bukleler yalnız bir kameradan görünen yüzlere ekilir (iki havlunun arasında kalan, görünmeyen bukleler kartın belleğini boşa doldurmasın)."""
    base = mat('havlu', color=(.80, .81, .81), rough=.95, sheen=.3); tuy = mat('hav', color=(.86, .87, .87), rough=.9); tot = 0; rng = np.random.default_rng(11); H = []
    if kirli: tekstil.lekeli(base); tekstil.lekeli(tuy)
    for i, (w, d, th) in enumerate([(.56, .36, .0150), (.555, .355, .0145), (.55, .355, .0150), (.42, .30, .0125), (.415, .295, .0125)][:n]):
        a, o_, r = rng.uniform(-1, 1, 3); k = (.035, .022, 8.0) if kirli else (.006, .006, 1.2); H.append(tekstil.katli_havlu('havlu%d' % i, w, d, th * (.88 if kirli else 1), z, 20 + i + 40 * kirli, base, bant and i in (2, n - 1) and not kirli, a * k[0], o_ * k[1], r * k[2], kaba=3.2 if kirli else 1)); z += 4 * th + .0012
    V = np.concatenate([v for v, _ in H]); s = np.cumsum([0] + [len(v) for v, _ in H]); F = np.concatenate([np.array([p.vertices[:] for p in bpy.data.objects['havlu%d' % i].data.polygons]) + s[i] for i in range(len(H))]); T = BVHTree.FromPolygons(V.tolist(), F.tolist())
    def gorunur(c, nn):
        g = np.zeros(len(c), bool); p = c + nn * .010
        for b in BAKAN:
            v = np.array(b) - p; u = np.linalg.norm(v, axis=1, keepdims=True); v /= u; j = np.nonzero(((nn * v).sum(1) > -.25) & ~g)[0]; g[j] = [T.ray_cast(Vector(x), Vector(y), q)[0] is None for x, y, q in zip(p[j].tolist(), v[j].tolist(), u[j, 0].tolist())]
        return g
    for i, (v, o) in enumerate(H): _, c = bukle('hav%d' % i, v, o, None, None, tuy, i, keep=gorunur); tot += c
    return z, tot
tekstil.yigin = yigin
def pamuk(m, renk=(.90, .91, .915), gecir=.42):
    """Pamuk iplik ışığı geçirir: bukle araları kararmaz, havlu beyaz görünür."""
    N, K = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (*renk, 1); o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); t = N.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (*renk, 1); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = gecir; K.new(b.outputs[0], x.inputs[1]); K.new(t.outputs[0], x.inputs[2]); K.new(x.outputs[0], o.inputs['Surface'])
def masa(rough=.15, color=(.007, .011, .017)):
    """Havluların durduğu koyu cilalı yüzey (karo derzi yok)."""
    m = mat('masa', color=color, rough=rough, spec=.5); N, K = m.node_tree.nodes, m.node_tree.links; tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 3; K.new(tc.outputs['Object'], n.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rough - .02; r.inputs['To Max'].default_value = rough + .03; K.new(n.outputs[0], r.inputs[0]); K.new(r.outputs[0], N['Principled BSDF'].inputs['Roughness'])
    return mesh_ob('zemin', [(-14, -14, 0), (14, -14, 0), (14, 14, 0), (-14, 14, 0)], [(0, 1, 2, 3)], m)
def ince(m):
    """sahne9.kumas_ince'nin yerine geçer: çizgi renkte de seçilir; ütü katı ip gibi değil, geniş ve yer yer silinen yumuşak bir izdir."""
    N, K = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; uv = next(n for n in N if n.type == 'UVMAP'); gt = next(n for n in N if n.type == 'MATH' and n.operation == 'GREATER_THAN'); tr = next(n for n in N if n.type == 'BSDF_TRANSLUCENT'); sp = next(n for n in N if n.type == 'SEPXYZ')
    def M(op, a, c=None, d=None, k=False):
        q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = k
        for i, x in enumerate((a, c, d)):
            if x is not None: (setattr(q.inputs[i], 'default_value', x) if isinstance(x, (int, float)) else K.new(x, q.inputs[i]))
        return q.outputs[0]
    def gur(olcek, detay, puruz, bukum=0): q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = olcek; q.inputs['Detail'].default_value = detay; q.inputs['Roughness'].default_value = puruz; q.inputs['Distortion'].default_value = bukum; K.new(uv.outputs[0], q.inputs['Vector']); return q.outputs[0]
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; K.new(gt.outputs[0], mx.inputs['Factor']); mx.inputs[6].default_value = (.885, .895, .905, 1); mx.inputs[7].default_value = (.800, .815, .835, 1); K.new(mx.outputs[2], b.inputs['Base Color']); K.new(mx.outputs[2], tr.inputs[0]); gk = gur(3.2, 3, .5)
    def kat(ch, ad, gen): u = M('ABSOLUTE', M('SUBTRACT', M('FRACT', M('DIVIDE', M('ADD', sp.outputs[ch], M('MULTIPLY', gk, .02)), ad)), .5)); r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHERSTEP'; K.new(u, r.inputs[0]); r.inputs['From Min'].default_value = gen / ad; r.inputs['From Max'].default_value = 0; return r.outputs[0]      # gen: izin yarı genişliği (metre)
    sil = N.new('ShaderNodeMapRange'); sil.interpolation_type = 'SMOOTHSTEP'; K.new(gur(1.9, 2, .5), sil.inputs[0]); sil.inputs['From Min'].default_value = .36; sil.inputs['From Max'].default_value = .62; sil.inputs['To Min'].default_value = .15
    h = M('MULTIPLY_ADD', M('MULTIPLY', M('MAXIMUM', kat(0, .75, .013), kat(1, .60, .015)), sil.outputs[0]), .20, gur(9, 3, .5))                                                                       # ince ayrıntı ve bükülme yok: yakından bakınca kumaşı kürk gibi gösteriyordu
    def ip(x, y): v = N.new('ShaderNodeCombineXYZ'); K.new(M('MULTIPLY', sp.outputs[0], x), v.inputs[0]); K.new(M('MULTIPLY', sp.outputs[1], y), v.inputs[1]); q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 1; q.inputs['Detail'].default_value = 1; K.new(v.outputs[0], q.inputs['Vector']); return q.outputs[0]
    dok = M('ADD', ip(520, 16), ip(16, 520)); ton = N.new('ShaderNodeMix'); ton.data_type = 'RGBA'; ton.blend_type = 'MULTIPLY'; ton.inputs['Factor'].default_value = 1; K.new(mx.outputs[2], ton.inputs[6]); r = M('MULTIPLY_ADD', dok, .16, .84); rg = N.new('ShaderNodeCombineColor'); [K.new(r, rg.inputs[i]) for i in range(3)]; K.new(rg.outputs[0], ton.inputs[7]); K.new(ton.outputs[2], b.inputs['Base Color']); K.new(ton.outputs[2], tr.inputs[0])      # dokumadaki iplikler: enine ve boyuna çok hafif ton farkı
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .50; bp.inputs['Distance'].default_value = .008; K.new(h, bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal']); K.new(bp.outputs[0], tr.inputs['Normal'])
sahne9.kumas_ince = ince
