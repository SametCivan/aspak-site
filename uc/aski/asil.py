"""Askıdaki otel tekstilleri: saydam zeminli tek resim (6.4 m x 1.6667 m; ray üst kenardan .10 m, su çizgisi 1.65 m aşağıda).
Kullanım: asil.py genişlik örnek çıktı.png   (Blender içinde "--" sonrası; ekran kartı varsa onu kullanır)"""
import sys, os, math, time
import bpy
from mathutils import Vector
BU = os.path.dirname(os.path.abspath(__file__)); AR = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
W, SPP, OUT = int(AR[0]), int(AR[1]), AR[2]; T0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
YER = {'bornoz': .67, 'havlu': 1.85, 'oda': 3.328, 'plaj': 4.553, 'masa': 5.60}                      # soldan metre
def yukle(yol):
    with bpy.data.libraries.load(os.path.join(BU, yol)) as (a, b): b.objects = list(a.objects)
    for o in b.objects: sc.collection.objects.link(o)
    return {o.name: o for o in b.objects}
N = yukle(os.environ.get('BORNOZ', 'bornoz.blend')); N.update(yukle('ortuler.blend'))
for k, o in N.items():
    o.location.x += YER['bornoz' if 'bornoz' in k else k] - 3.2
    if 'bornoz' in k: o.rotation_euler.z = math.radians(12)      # bakana dönük

# ---------- malzemeler ----------
class D:
    """Kısa düğüm yazımı."""
    def __init__(s, ad): s.m = bpy.data.materials.new(ad); s.m.use_nodes = True; s.N, s.L = s.m.node_tree.nodes, s.m.node_tree.links; s.b = s.N['Principled BSDF']; s.o = s.N['Material Output']
    def __call__(s, tip, out=0, ins=None, **kw):
        n = s.N.new(tip)
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in (ins or {}).items(): s.L.new(v, n.inputs[k]) if hasattr(v, 'is_output') else setattr(n.inputs[k], 'default_value', v)
        return n.outputs[out]
    def f(s, op, *a): return s('ShaderNodeMath', operation=op, ins=dict(enumerate(a)))
    def mix(s, f, a, b, t='MIX'): return s('ShaderNodeMix', 2, data_type='RGBA', blend_type=t, ins={0: f, 6: a, 7: b})
def kumas(ad, renk, ruf, tuy=0., isik=.3, isikr=(.86, .94, 1., 1), ao=.62, aom=.030):
    """Kumaş: dikiş ve kat diplerini koyultan gölge, arkadan vuran ışığı geçiren ince yüzey."""
    d = D(ad); uv = d('ShaderNodeUVMap', from_instancer=False); s = d.N.new('ShaderNodeSeparateXYZ'); d.L.new(uv, s.inputs[0]); d.u, d.v, d.uv = s.outputs[0], s.outputs[1], uv
    g = d('ShaderNodeAmbientOcclusion', 1, samples=6, ins={'Distance': aom}); g = d('ShaderNodeMapRange', ins={0: g, 1: 0., 2: 1., 3: ao, 4: 1.}); d.renk = renk
    d.taban = lambda c: d.mix(1., c, d('ShaderNodeCombineColor', ins={0: g, 1: g, 2: g}), 'MULTIPLY'); d.L.new(d.taban(renk), d.b.inputs['Base Color']); d.b.inputs['Roughness'].default_value = ruf; d.b.inputs['Sheen Weight'].default_value = tuy; d.b.inputs['Sheen Roughness'].default_value = .5; d.b.inputs['Specular IOR Level'].default_value = .25
    t = d('ShaderNodeBsdfTranslucent', ins={0: isikr}); m = d('ShaderNodeMixShader', ins={0: isik, 1: d.b.outputs[0], 2: t}); d.L.new(m, d.o.inputs[0]); d.t = t.node; return d
def kabart(d, guc, mesafe, *katman):
    """Doku kabartısı: katman = (tür, ölçek, ağırlık, en-boy)"""
    top = None
    for tip, olc, agr, eb in katman:
        v = d('ShaderNodeVectorMath', operation='MULTIPLY', ins={0: d.uv, 1: (olc * eb[0], olc * eb[1], 1)}); n = d('ShaderNodeTexNoise', ins={'Vector': v, 'Scale': 1., 'Detail': 3.}) if tip == 'g' else d('ShaderNodeTexVoronoi', 0, ins={'Vector': v, 'Scale': 1.}); n = d.f('MULTIPLY', n, agr); top = n if top is None else d.f('ADD', top, n)
    b = d('ShaderNodeBump', ins={'Strength': guc, 'Distance': mesafe, 'Height': top}); d.L.new(b, d.b.inputs['Normal']); d.L.new(b, d.t.inputs['Normal'])
BZ = (.90, .905, .912, 1); hav = kumas('hav', BZ, .95, .35, .16); kabart(hav, .75, .0022, ('v', 330, .8, (1, 1)), ('g', 95, .7, (1, 1)))
bor = kumas('bor', BZ, .95, .35, .14, ao=.42, aom=.045); kabart(bor, .75, .0024, ('v', 300, .8, (1, 1)), ('g', 80, .8, (1, 1)))
sat = kumas('sat', BZ, .5, .05, .30); per, w = .0245, .05
f = sat.f('FRACT', sat.f('DIVIDE', sat.f('ADD', sat.u, 10.), per)); st = sat.f('MULTIPLY', sat('ShaderNodeMapRange', ins={0: f, 1: 0., 2: w}), sat('ShaderNodeMapRange', ins={0: f, 1: .5, 2: .5 + w, 3: 1., 4: 0.}))
sat.L.new(sat.taban(sat.mix(st, (.905, .91, .918, 1), (.80, .815, .835, 1))), sat.b.inputs['Base Color']); sat.L.new(sat('ShaderNodeMapRange', ins={0: st, 3: .62, 4: .33}), sat.b.inputs['Roughness']); kabart(sat, .30, .0010, ('g', 600, 1., (1, .25)), ('g', 14, 3., (1, .5)))
pl = kumas('pl', BZ, .95, .30, .20); q = pl.f('GREATER_THAN', pl.f('PINGPONG', pl.u, .06), .03); pl.L.new(pl.taban(pl.mix(q, BZ, (.0065, .034, .082, 1))), pl.b.inputs['Base Color']); pl.L.new(pl.mix(q, (.98, .95, .90, 1), (.02, .08, .16, 1)), pl.t.inputs[0]); kabart(pl, .7, .0020, ('v', 340, .8, (1, 1)), ('g', 95, .7, (1, 1)))
ms = kumas('ms', (.905, .905, .90, 1), .72, .12, .28); kabart(ms, .30, .0010, ('g', 520, 1., (1, .22)), ('g', 520, 1., (.22, 1)), ('g', 9, 2.2, (1, 1)))
ah = D('ah'); ah.b.inputs['Base Color'].default_value = (.36, .18, .075, 1); ah.b.inputs['Roughness'].default_value = .38
ce = D('ce'); ce.b.inputs['Base Color'].default_value = (.86, .78, .66, 1); ce.b.inputs['Metallic'].default_value = 1; ce.b.inputs['Roughness'].default_value = .30
M = {'bornoz': bor.m, 'ahsap': ah.m, 'celik': ce.m, 'saten': sat.m, 'havlu': hav.m, 'plaj': pl.m, 'masa': ms.m}
for o in N.values():
    for s in o.material_slots: s.material = M[s.material.name.split('.')[0]]
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.013, depth=9, rotation=(0, math.pi / 2, 0)); r = bpy.context.object; r.is_holdout = True; r.data.materials.append(ce.m); r.data.polygons.foreach_set('use_smooth', [True] * len(r.data.polygons))

# ---------- ışık: güneş arkada, sağda, ufka yakın ----------
wo = bpy.data.worlds.new('gok'); sc.world = wo; wo.use_nodes = True; nt = wo.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs[0], sp.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; nt.links.new(sp.outputs[2], mr.inputs[0]); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
e = cr.color_ramp.elements; e[0].position, e[0].color = 0., (.10, .19, .26, 1); e[1].position, e[1].color = 1., (.30, .46, .66, 1)
for p, c in ((.44, (.42, .42, .45, 1)), (.505, (1.0, .80, .62, 1)), (.60, (.74, .78, .85, 1)), (.75, (.46, .62, .80, 1))): x = e.new(p); x.color = c
bg.inputs[1].default_value = float(os.environ.get('GOK', .58))
def isik(ad, tip, guc, renk, yer, hedef, **kw):
    l = bpy.data.lights.new(ad, tip); l.energy = guc; l.color = renk; [setattr(l, k, v) for k, v in kw.items()]; o = bpy.data.objects.new(ad, l); sc.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); return o
isik('gunes', 'SUN', float(os.environ.get('GUN', 9)), (1, .74, .48), (4.2, 9., 1.9), (0, 0, -.6), angle=math.radians(3))
isik('yan', 'SUN', float(os.environ.get('YAN', 2.8)), (1, .95, .885), (-5.2, -5.6, 3.4), (0, 0, 0), angle=math.radians(16))
isik('on', 'AREA', float(os.environ.get('ON', 110)), (.88, .94, 1), (1.6, -7.5, 1.2), (0, 0, -.7), size=4.)

# ---------- kamera ve çizim ----------
cd = bpy.data.cameras.new('k'); cd.lens = 45; cd.sensor_width = 36; ca = bpy.data.objects.new('k', cd); sc.collection.objects.link(ca); ca.location = (0, -8, .10 - 1.66667 / 2); ca.rotation_euler = (math.pi / 2, 0, 0); sc.camera = ca
R = sc.render; R.engine = 'CYCLES'; R.resolution_x, R.resolution_y, R.resolution_percentage = W, round(W * 1.66667 / 6.4), 100; R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.image_settings.color_depth = '8'; R.filepath = OUT
c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .012; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 7; c.diffuse_bounces = 4; c.transmission_bounces = 5; c.sample_clamp_indirect = 6; c.filter_width = 1.2
v = sc.view_settings; v.view_transform = 'Khronos PBR Neutral'; v.look = 'None'; v.exposure = float(os.environ.get('POZ', .12))
if '--' in sys.argv:
    p = bpy.context.preferences.addons['cycles'].preferences
    for tur in ('OPTIX', 'CUDA'):
        try: p.compute_device_type = tur
        except TypeError: continue
        p.get_devices(); L = [q for q in p.devices if q.type == tur]
        if L:
            for q in p.devices: q.use = q.type == tur
            c.device = 'GPU'; print('kart', L[0].name); break
print('kurulum', round(time.time() - T0, 1), flush=True); bpy.ops.render.render(write_still=True); print('bitti', round(time.time() - T0, 1), OUT, flush=True)
