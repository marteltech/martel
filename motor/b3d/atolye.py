"""3B oyuncak atölyesi (Blender/Cycles): malzemeler, şekiller, karakterler ve dekorlar.
Her şey programla modellenir; hazır model, doku ya da ücretli servis kullanılmaz.
Yön kuralı: karakterler -Y'ye bakar, Z yukarıdır."""
import bpy, math, random
import numpy as np
from math import sin, cos, pi
from mathutils import Vector, Matrix, noise
from PIL import Image, ImageDraw, ImageFilter

# ------------------------------------------------------------ zaman yardımcıları
def sik(x, a=0., b=1.): return max(a, min(b, x))
def yum(a, b, t):
    """a-b arasında 0->1 yumuşak geçiş"""
    x = sik((t - a) / (b - a)); return x * x * (3 - 2 * x)
def esnek(a, b, t):
    """0->1, hedefi biraz aşıp oturan geçiş"""
    x = sik((t - a) / (b - a))
    return 1 - math.exp(-6 * x) * cos(9 * x) * (1 - x) if x > 0 else 0.
def kar(a, b, k): return a + (b - a) * k
def darbe(a, b, t): return yum(a, (a + b) / 2, t) * (1 - yum((a + b) / 2, b, t))

def hexr(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (1.,)

# ------------------------------------------------------------ malzemeler
_m = {}
def _yeni(ad):
    m = bpy.data.materials.new(ad); m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']

def malz(tur, renk='#ffffff', **k):
    anahtar = (tur, renk, tuple(sorted(k.items())))
    if anahtar in _m: return _m[anahtar]
    m, nt, N, L, p = _yeni(tur + renk)
    c = hexr(renk)
    p.inputs['Base Color'].default_value = c
    def gurultu(olcek, detay=2.):
        tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = olcek; n.inputs['Detail'].default_value = detay
        L.new(tc.outputs['Object'], n.inputs['Vector']); return n
    def kabart(n, guc, mesafe=.02):
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = guc; b.inputs['Distance'].default_value = mesafe
        L.new(n.outputs[0], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal'])
    def alacali(n, fark=.25):
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
        r.color_ramp.elements[0].color = tuple(x * (1 - fark) for x in c[:3]) + (1,)
        r.color_ramp.elements[1].color = tuple(min(1, x * (1 + fark)) for x in c[:3]) + (1,)
        L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color'])
    s = k.get('olcek', 1.)
    if tur == 'kece':
        p.inputs['Roughness'].default_value = 1; p.inputs['Sheen Weight'].default_value = .45; p.inputs['Sheen Roughness'].default_value = .4
        n = gurultu(38 * s, 4); alacali(n, .3); kabart(n, .75, .03 / s)
    elif tur == 'kil':
        p.inputs['Roughness'].default_value = .52
        n = gurultu(5 * s, 3); alacali(n, .08); kabart(n, .35, .05 / s)
    elif tur == 'ten':
        p.inputs['Roughness'].default_value = .55; p.inputs['Subsurface Weight'].default_value = .12
        p.inputs['Subsurface Radius'].default_value = (.12, .05, .03)
        n = gurultu(6, 2); kabart(n, .15, .03)
    elif tur == 'pamuk':
        p.inputs['Roughness'].default_value = 1; p.inputs['Sheen Weight'].default_value = .5
        p.inputs['Emission Color'].default_value = c; p.inputs['Emission Strength'].default_value = k.get('isik', .2); m.cycles.emission_sampling = 'NONE'
        n = gurultu(16 * s, 4); alacali(n, .06); kabart(n, .45, .05 / s)
    elif tur == 'parlak':
        p.inputs['Roughness'].default_value = .18; p.inputs['Coat Weight'].default_value = .6
    elif tur == 'tahta':
        w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.6 * s; w.inputs['Distortion'].default_value = 6
        w.bands_direction = k.get('yon', 'Y'); w.inputs['Detail'].default_value = 3
        tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], w.inputs['Vector']); alacali(w, .18); kabart(w, .12, .02)
        p.inputs['Roughness'].default_value = .42
    elif tur == 'karton':
        n = gurultu(24, 4); alacali(n, .12); p.inputs['Roughness'].default_value = .9
        w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 9; w.bands_direction = 'X'
        tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], w.inputs['Vector']); kabart(w, .18, .01)
    elif tur == 'isik':
        p.inputs['Emission Color'].default_value = c; p.inputs['Emission Strength'].default_value = k.get('guc', 5.); p.inputs['Base Color'].default_value = (0, 0, 0, 1); m.cycles.emission_sampling = 'NONE'
    elif tur == 'buz':
        p.inputs['Roughness'].default_value = .12; p.inputs['Transmission Weight'].default_value = .55
        p.inputs['Emission Color'].default_value = c; p.inputs['Emission Strength'].default_value = .12
    _m[anahtar] = m
    return m

def resimli(ad, img, kaba=.95, kabartma=None, isik=0., tekrar=True, sheen=.3):
    """PIL resminden malzeme (UV ile). kabartma: gri PIL resmi"""
    m, nt, N, L, p = _yeni(ad)
    def tex(i, renkli):
        a = np.asarray(i.convert('RGBA')).astype(np.float32)[::-1] / 255
        b = bpy.data.images.new(ad, i.width, i.height); b.pixels.foreach_set(a.ravel()); b.update(); b.pack()
        if not renkli: b.colorspace_settings.name = 'Non-Color'
        t = N.new('ShaderNodeTexImage'); t.image = b; t.extension = 'REPEAT' if tekrar else 'EXTEND'; return t
    t = tex(img, True); L.new(t.outputs[0], p.inputs['Base Color'])
    if isik: L.new(t.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = isik
    p.inputs['Roughness'].default_value = kaba; p.inputs['Sheen Weight'].default_value = sheen
    if kabartma:
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .8; b.inputs['Distance'].default_value = .04
        L.new(tex(kabartma, False).outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return m

# ------------------------------------------------------------ şekiller
def _ekle(ad, veri, mat=None, ebeveyn=None, yer=(0, 0, 0), olcek=(1, 1, 1), don=(0, 0, 0)):
    o = bpy.data.objects.new(ad, veri); bpy.context.scene.collection.objects.link(o)
    if mat and veri is not None and not veri.materials: veri.materials.append(mat)
    if ebeveyn: o.parent = ebeveyn
    o.location = yer; o.scale = (olcek,) * 3 if isinstance(olcek, (int, float)) else olcek; o.rotation_euler = don
    return o
def bos(ebeveyn=None, yer=(0, 0, 0), olcek=1., don=(0, 0, 0)): return _ekle('grup', None, None, ebeveyn, yer, olcek, don)

def ag(v, f, mat=None, ebeveyn=None, puruzsuz=True, uv=None, **k):
    me = bpy.data.meshes.new('ag'); me.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f])
    if puruzsuz: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if uv is not None:
        ul = me.uv_layers.new(); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li)
        ul.data.foreach_set('uv', np.asarray(uv, np.float32)[li].ravel())
    me.update(); return _ekle('ag', me, mat, ebeveyn, **k)

_top = {}
def _kure_ag(ince, mat):
    if (ince, mat) not in _top:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=ince, ring_count=ince // 2)
        o = bpy.context.object; me = o.data; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        bpy.data.objects.remove(o); me.materials.append(mat); _top[(ince, mat)] = me
    return _top[(ince, mat)]
def kure(mat, yer=(0, 0, 0), olcek=1., ebeveyn=None, don=(0, 0, 0), ince=32): return _ekle('kure', _kure_ag(ince, mat), None, ebeveyn, yer, olcek, don)

def kutu(mat, yer, boy, ebeveyn=None, don=(0, 0, 0), pah=.03, uv=None):
    x, y, z = (b / 2 for b in boy)
    v = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    U = None if uv is None else [((yer[0] + a[0]) * uv, (yer[2] + a[2]) * uv) for a in v]
    o = ag(v, f, mat, ebeveyn, puruzsuz=False, uv=U, yer=yer, don=don)
    if pah:
        b = o.modifiers.new('p', 'BEVEL'); b.width = min(pah, min(boy) * .45); b.segments = 3
        o.data.polygons.foreach_set('use_smooth', [True] * 6)
    return o

def koni(mat, yer, r1, r2, h, ebeveyn=None, don=(0, 0, 0), n=32, uv=False):
    a = np.linspace(0, 2 * pi, n, endpoint=False)
    v = [(r1 * cos(q), r1 * sin(q), 0) for q in a] + [(r2 * cos(q), r2 * sin(q), h) for q in a]
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    o = ag(v, f, mat, ebeveyn, yer=yer, don=don)
    o.data.polygons[-1].use_smooth = False; o.data.polygons[-2].use_smooth = False
    return o

class Boru:
    """Her karede noktaları değişebilen, yuvarlak uçlu boru (kol, bacak, ağız, kaş, ip)."""
    def __init__(s, mat, r, ebeveyn=None, n=9, uc=True):
        c = bpy.data.curves.new('boru', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
        s.sp = c.splines.new('POLY'); s.sp.points.add(n - 1); s.n = n; s.c = c
        s.o = _ekle('boru', c, mat, ebeveyn); s.r = r
        s.sp.use_smooth = True
        s.uc = [kure(mat, olcek=r, ebeveyn=ebeveyn, ince=16) for _ in range(2)] if uc else []
    def nokta(s, P, kalin=None):
        for i, q in enumerate(P):
            s.sp.points[i].co = (*q, 1); s.sp.points[i].radius = 1 if kalin is None else kalin[i]
        for u, i in zip(s.uc, (0, -1)): u.location = P[i]; u.scale = (s.r * (1 if kalin is None else kalin[i]),) * 3
    def yay(s, a, b, c, kalin=None):
        a, b, c = map(Vector, (a, b, c)); T = [i / (s.n - 1) for i in range(s.n)]
        s.nokta([a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t for t in T], kalin)
    def gizle(s, g):
        for o in [s.o] + s.uc: o.hide_render = g

class Kumas:
    """Her karede yeniden biçimlenen kumaş: fonksiyon (U,V) -> (n,3)"""
    def __init__(s, mat, nu=48, nv=36, kalin=.05, ebeveyn=None):
        s.U, s.V = (q.ravel() for q in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)))
        f = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]
        s.o = ag(np.stack([s.U, s.V, s.U * 0], 1), f, mat, ebeveyn, uv=np.stack([s.U, s.V], 1))
        m = s.o.modifiers.new('k', 'SOLIDIFY'); m.thickness = kalin; m.offset = 0
    def bicim(s, fn):
        P = np.stack(np.broadcast_arrays(*fn(s.U, s.V)), 1).astype(np.float32)
        s.o.data.vertices.foreach_set('co', P.ravel()); s.o.data.update()

_yb = {}
def yildiz(mat, yer=(0, 0, 0), olcek=1., ebeveyn=None, don=(0, 0, 0)):
    """Tombul beş köşeli yıldız"""
    if mat not in _yb:
        n = 60; ic = []
        for i in range(n):
            a = 2 * pi * i / n; k = abs(((a * 5 / (2 * pi)) % 1) - .5) * 2
            ic.append((.52 + .48 * k ** 1.25, a + pi / 2))
        v, f = [], []
        R = [(.0, .3), (.35, .27), (.7, .19), (.93, .09), (1, 0), (.93, -.09), (.7, -.19), (.35, -.27), (.0, -.3)]
        for rr, y in R: v += [(q * rr * cos(a), y, q * rr * sin(a)) for q, a in ic]
        for j in range(len(R) - 1): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
        o = ag(v, f, mat); _yb[mat] = o.data; bpy.data.objects.remove(o)
    return _ekle('yildiz', _yb[mat], None, ebeveyn, yer, olcek, don)

_bl = {}
def bulut(tohum, yer, olcek=1., renk='#f1eeff', isik=.24, don=0., ebeveyn=None):
    """Pamuk bulut; 5 kalıptan çoğaltılır"""
    a = (tohum % 5, renk, isik)
    if a not in _bl:
        r = random.Random(tohum % 5 + 3); bpy.ops.object.select_all(action='DESELECT'); L = []
        for i in range(13):
            x = r.uniform(-1.5, 1.5); q = (1 - abs(x) / 2.1) * r.uniform(.55, .85)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=q, location=(x, r.uniform(-.55, .55), q * .55 + r.uniform(-.1, .25))); L.append(bpy.context.object)
        for o in L: o.select_set(True)
        bpy.ops.object.join(); o = bpy.context.object
        o.modifiers.new('r', 'REMESH').mode = 'VOXEL'; o.modifiers['r'].voxel_size = .065; o.modifiers['r'].use_smooth_shade = True
        s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 4
        bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s')
        me = o.data
        for v in me.vertices:
            p = v.co + Vector((tohum % 5 * 9, 0, 0))
            v.co += v.normal * ((noise.fractal(p * 3.2, .9, 2., 4) * .055 + .07 * (1 - 2 * abs(noise.noise(p * 2.1)))))
        me.transform(Matrix.Translation(o.location)); bpy.data.objects.remove(o)
        me.materials.clear(); me.materials.append(malz('pamuk', renk, isik=isik)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); _bl[a] = me
    return _ekle('bulut', _bl[a], None, ebeveyn, yer, olcek, (0, 0, don))

# ------------------------------------------------------------ boyalı dokular
def _titrek(d, P, renk, w, r):
    """Pastel boya çizgisi"""
    for _ in range(4):
        d.line([(x + r.uniform(-w * .35, w * .35), y + r.uniform(-w * .35, w * .35)) for x, y in P], fill=renk, width=max(2, int(w * .7)), joint='curve')
def _cember(x, y, rx, ry=None, a0=0, a1=360, n=40): ry = ry or rx; return [(x + rx * cos(math.radians(a0 + (a1 - a0) * i / n)), y + ry * sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def _yld(x, y, R, a=0): return [(x + R * (1 if i % 2 == 0 else .45) * sin(a + i * pi / 5), y - R * (1 if i % 2 == 0 else .45) * cos(a + i * pi / 5)) for i in range(11)]
def _kalp(x, y, R): return [(x + R * .06 * 16 * sin(q) ** 3, y - R * .06 * (13 * cos(q) - 5 * cos(2 * q) - 2 * cos(3 * q) - cos(4 * q))) for q in np.linspace(0, 2 * pi, 40)]

def kirkyama():
    """Kırkyama battaniye: (renk, kabartma)"""
    r = random.Random(4); K = 170; nx, ny = 7, 5
    im = Image.new('RGB', (nx * K, ny * K)); d = ImageDraw.Draw(im); h = Image.new('L', im.size, 0); hd = ImageDraw.Draw(h)
    R = ['#e5484d', '#ffb224', '#2f9e8f', '#f76b8a', '#4a6fdc', '#fff1d6', '#8e4ec6', '#ff8a3d']; onceki = None
    for j in range(ny):
        for i in range(nx):
            z = R[(i * 3 + j * 5 + (i * j) % 3) % 8]; m = '#fff1d6' if z != '#fff1d6' else '#e5484d'
            x, y = i * K, j * K; d.rectangle([x, y, x + K, y + K], fill=z); c = (x + K / 2, y + K / 2); q = (i + 2 * j) % 5
            if q == 0:
                for a in range(3):
                    for b in range(3): d.ellipse([x + 28 + a * 48 - 9 + 9, y + 28 + b * 48, x + 46 + a * 48, y + 46 + b * 48], fill=m)
            elif q == 1:
                for a in range(4): d.rectangle([x + 14 + a * 42, y, x + 30 + a * 42, y + K], fill=m)
            elif q == 2: d.polygon(_yld(*c, 56), fill=m)
            elif q == 3: d.polygon(_kalp(*c, 52), fill=m)
            for a in range(8, K - 8, 24):
                for S in ([x + a, y + 7, x + a + 13, y + 7], [x + a, y + K - 8, x + a + 13, y + K - 8], [x + 7, y + a, x + 7, y + a + 13], [x + K - 8, y + a, x + K - 8, y + a + 13]): d.line(S, fill='#fffaf0', width=4)
    a = np.zeros((ny * K, nx * K)); yy, xx = np.mgrid[0:ny * K, 0:nx * K]
    a = (np.abs(np.sin(pi * xx / K) * np.sin(pi * yy / K)) ** .35 * 225 + np.random.default_rng(1).uniform(0, 25, a.shape)).astype(np.uint8)
    n = np.random.default_rng(2).normal(0, 9, (ny * K, nx * K, 1)); im = Image.fromarray(np.clip(np.asarray(im) + n, 0, 255).astype(np.uint8))
    return im, Image.fromarray(a)
def kirkyama_malz(): i, k = kirkyama(); return resimli('kirkyama', i, 1, k)

def yildiz_ortu_malz():
    """Yıldız tozundan örülmüş battaniye"""
    r = random.Random(8); im = Image.new('RGB', (1000, 800), '#27408f'); d = ImageDraw.Draw(im)
    for i in range(1000 // 40):
        for j in range(20): d.line([i * 40, j * 40, i * 40 + 20, j * 40 + 14, i * 40 + 40, j * 40], fill='#3555ad', width=5)
    for i in range(70): d.polygon(_yld(r.uniform(0, 1000), r.uniform(0, 800), r.uniform(14, 42), r.uniform(0, 6)), fill=r.choice(['#ffe27a', '#fff6cf', '#9be7ff']))
    return resimli('yildizortu', im, .9, isik=.55)

def cizim(tur):
    """Çocuğun duvardaki pastel boya resimleri; filmde göreceğimiz her şeyin ilk hâli"""
    r = random.Random(hash(tur) if 0 else len(tur)); im = Image.new('RGB', (520, 400), '#fdf8ea'); d = ImageDraw.Draw(im)
    if tur == 'balina':
        for q in range(9): _titrek(d, [(20 + q * 60, 340 + 14 * (-1) ** q), (80 + q * 60, 340 - 14 * (-1) ** q)], '#8fb8ff', 12, r)
        d.polygon(_cember(230, 230, 160, 80), fill='#4a7be0'); _titrek(d, _cember(230, 230, 160, 80), '#24469c', 10, r)
        _titrek(d, [(385, 220), (460, 150), (480, 210), (400, 250)], '#24469c', 16, r); d.ellipse([125, 200, 145, 222], fill='#111')
        _titrek(d, _cember(120, 240, 40, 22, 10, 120), '#111', 6, r)
        for x in (190, 260): d.polygon([(x, 150), (x + 50, 150), (x + 25, 105)], fill='#e5484d'); d.rectangle([x + 6, 122 + 28, x + 44, 175], fill='#ffcf5c')
        _titrek(d, _cember(120, 95, 34, 40, 180, 330), '#6cc7ff', 9, r)
    elif tur == 'donut':
        d.polygon(_cember(260, 200, 150), fill='#ff8fc0'); _titrek(d, _cember(260, 200, 150), '#b4662f', 18, r); d.ellipse([210, 150, 310, 250], fill='#fdf8ea'); _titrek(d, _cember(260, 200, 50), '#b4662f', 12, r)
        for q in range(22): a = q * 2.4; x, y = 260 + 100 * cos(a), 200 + 100 * sin(a); d.line([x, y, x + 16 * cos(q), y + 16 * sin(q)], fill=['#ffcf33', '#3fb8ff', '#fff', '#47c97a'][q % 4], width=8)
        for x, y in ((60, 70), (460, 80), (70, 330), (450, 320)): d.polygon(_yld(x, y, 34), fill='#ffc533')
    elif tur == 'roket':
        d.polygon([(170, 160), (350, 160), (370, 280), (150, 280)], fill='#c9935a'); _titrek(d, [(170, 160), (350, 160), (370, 280), (150, 280), (170, 160)], '#8a5a2b', 10, r)
        d.polygon(_cember(260, 115, 48), fill='#f3c197'); _titrek(d, _cember(260, 105, 52, 48, 180, 360), '#4b2a1c', 22, r); d.ellipse([240, 110, 250, 122], fill='#111'); d.ellipse([272, 110, 282, 122], fill='#111'); _titrek(d, _cember(261, 126, 18, 14, 20, 160), '#c22', 6, r)
        d.polygon([(150, 200), (60, 280), (152, 270)], fill='#4a6fdc'); d.polygon([(368, 200), (460, 280), (368, 270)], fill='#4a6fdc')
        for x in (200, 260, 320): _titrek(d, [(x, 290), (x - 10, 330), (x + 6, 370)], '#ff7a1a', 16, r)
    elif tur == 'ay':
        im.paste('#26306b', [0, 0, 520, 400]); d.polygon(_cember(260, 200, 120), fill='#ffe59a'); _titrek(d, _cember(260, 200, 120), '#ffc533', 12, r)
        _titrek(d, _cember(215, 180, 18, 14, 0, 180), '#333', 7, r); _titrek(d, _cember(305, 180, 18, 14, 0, 180), '#333', 7, r); _titrek(d, _cember(260, 225, 40, 24, 10, 170), '#c22', 9, r)
        for x, y in ((60, 70), (460, 80), (70, 330), (450, 320)): d.polygon(_yld(x, y, 30), fill='#fff')
    return resimli('cizim' + tur, im, .9, tekrar=False, sheen=0)

def karton_yuz():
    """Kutunun önündeki pastel boya süsler"""
    r = random.Random(5); a = np.random.default_rng(3).normal(0, 7, (420, 700, 1)) + np.array([[[203, 150, 96]]]); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x, c in ((120, '#e5484d'), (580, '#2f9e8f')): d.polygon(_cember(x, 190, 62), fill='#bfe6ff'); _titrek(d, _cember(x, 190, 66), c, 18, r); _titrek(d, [(x - 30, 215), (x + 20, 160)], '#ffffff', 10, r)
    for q in range(12): _titrek(d, [(q * 62, 385 - 22 * (q % 2)), (q * 62 + 62, 385 - 22 * ((q + 1) % 2))], ['#ffb224', '#e5484d'][0], 14, r)
    _titrek(d, [(0, 30), (700, 36)], '#4a6fdc', 16, r)
    for x in (240, 460): d.polygon(_yld(x, 110, 34), fill='#ffc533'); _titrek(d, _yld(x, 110, 36), '#e07b00', 6, r)
    return resimli('kartonyuz', im, .9, tekrar=False, sheen=0)

def kagit_duvar():
    r = random.Random(1); im = Image.new('RGB', (512, 512), '#5a6fb8'); d = ImageDraw.Draw(im)
    for x in range(0, 512, 128): d.rectangle([x, 0, x + 63, 512], fill='#6379c2')
    for i, (x, y) in enumerate([(32, 60), (96, 190), (160, 330), (224, 90), (288, 230), (352, 400), (416, 130), (480, 290), (96, 440), (224, 460)]):
        d.polygon(_yld(x, y, 17, .2 * i), fill='#ffe9ae') if i % 2 else d.polygon(_cember(x, y, 9), fill='#c9d6ff')
    return resimli('duvar', im, .95, sheen=0)

def sarmal():
    im = Image.new('RGB', (512, 512)); yy, xx = np.mgrid[-1:1:512j, -1:1:512j]; a = np.arctan2(yy, xx); q = np.hypot(xx, yy); k = np.floor(((a / (2 * pi) * 2 + q * 2.6) % 1) * 2).astype(int)
    P = np.array([[255, 92, 138], [255, 246, 236]], np.uint8); return resimli('sarmal', Image.fromarray(P[k % 2]), .15, tekrar=False)

# ------------------------------------------------------------ yüz
class Yuz:
    """Boncuk gözlü, kil ağızlı yüz. Baş: merkezde elipsoid (yarıçaplar R). Ayar: goz(0-1), gul(-1..1), ac(0-1), kas, bak(x,z)"""
    def __init__(s, kok, R, cizgi='#3a2320', yanak='#f58a8a', goz_ac=.36, goz_yer=(.40, .02), goz_r=.13, agiz=(-.36, .27), kalin=.028, kas=True, agiz_renk=None, agiz_kalin=None, yanak_dus=.27):
        s.R = Vector(R); s.k = kok; s.g = []; koyu = malz('parlak', '#1a1016'); beyaz = malz('isik', '#ffffff', guc=1.6); cz = malz('kil', cizgi)
        s.goz_yer, s.goz_r, s.ag, s.kl = goz_yer, goz_r, agiz, kalin
        for y in (-1, 1):
            e = bos(kok); kure(koyu, (0, 0, 0), (goz_r * .82, goz_r * .42, goz_r * 1.12), e); a = kure(beyaz, (-goz_r * .26, -goz_r * .40, goz_r * .42), goz_r * .24, e, ince=12)
            b = kure(beyaz, (goz_r * .3, -goz_r * .34, -goz_r * .42), goz_r * .12, e, ince=12); s.g.append((e, Boru(cz, kalin, kok), Boru(cz, kalin * .95, kok) if kas else None, y))
        s.agiz = Boru(malz('kil', agiz_renk) if agiz_renk else cz, agiz_kalin or kalin, kok, 11); s.acik = Kumas(malz('kil', '#7a1f2b'), 21, 9, .006, kok); s.dil = kure(malz('kil', '#ff7f8f'), ebeveyn=kok)
        for y in (-1, 1): p = s.p(y * goz_yer[0] * 1.62, goz_yer[1] - yanak_dus, -.02); q = kure(malz('kil', yanak), p, (.15 * R[0] / .5, .04 * R[0] / .5, .1 * R[0] / .5), kok); s._yon(q, y * goz_yer[0] * 1.62, goz_yer[1] - yanak_dus)
    def p(s, a, e, h=0.):
        """yüzey noktası (a: sağa açı, e: yukarı açı)"""
        d = Vector((sin(a) * cos(e), -cos(a) * cos(e), sin(e))); return Vector((d.x * s.R.x, d.y * s.R.y, d.z * s.R.z)) + d * h
    def _yon(s, o, a, e): o.rotation_euler = Matrix.Rotation(a, 3, 'Z').to_euler() if abs(e) < .01 else (Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(-e, 3, 'X')).to_euler()
    def ayar(s, goz=1., gul=.6, ac=0., kas=0., kalk=0., bak=(0, 0), gen=1., kapali_ters=False):
        r = s.goz_r
        for e, kap, ks, y in s.g:
            a, b = y * s.goz_yer[0] + bak[0] * .16, s.goz_yer[1] + bak[1] * .13
            e.location = s.p(a, b, -.004); s._yon(e, a, b); ac_mi = goz > .16
            e.scale = (1, 1, max(.12, goz)) if ac_mi else (.001,) * 3; kap.gizle(ac_mi)
            w = r * 1.1 / s.R.x; q = (.55 if not kapali_ters else -.6) * r / s.R.z
            kap.nokta([s.p(a + w * u, b + q * (u * u - .5), .004) for u in np.linspace(-1, 1, kap.n)])
            if ks: ks.nokta([s.p(a + w * 1.0 * u, b + r * 1.95 / s.R.z + kalk * .12 + kas * .16 * u * y * -1 - .05 * u * u, .012) for u in np.linspace(-1, 1, ks.n)], [.6 + .5 * (1 - u * u) for u in np.linspace(-1, 1, ks.n)])
        b, w = s.ag; w = w * gen; b -= .13 * max(0, -gul) * (.5 / s.R.x)   # üzgün ağız burundan uzaklaşır
        s.agiz.gizle(ac > .06)
        s.agiz.nokta([s.p(w * u, b + gul * .17 * (u * u - .5), .004) for u in np.linspace(-1, 1, 11)])
        k = sik(ac); s.acik.o.hide_render = s.dil.hide_render = k <= .06
        if k <= .06: return
        def f(U, V):
            u = 2 * U - 1; ust = b + .04 * k + gul * .17 * (u * u - .5); e = ust - V * k * (.36 - .06 * sik(gul)) * np.sqrt(np.maximum(0, 1 - np.abs(u) ** 2.4)); a = w * u * (.75 + .25 * sik(gul, 0, 1)); h = .012
            return (s.R.x + h) * np.sin(a) * np.cos(e), -(s.R.y + h) * np.cos(a) * np.cos(e), (s.R.z + h) * np.sin(e)
        s.acik.bicim(f); alt = b + .04 * k - gul * .085 - k * (.36 - .06 * sik(gul)) * .78
        s.dil.location = s.p(0, alt, -.012 * s.R.x / .5); s._yon(s.dil, 0, alt); s.dil.scale = (s.R.x * w * .42, .034 * s.R.x / .5, s.R.z * .085 * k)

# ------------------------------------------------------------ karakterler
class Ada:
    def __init__(s, ebeveyn=None, yer=(0, 0, 0), don=(0, 0, 0), pelerin=None, bacak=False):
        ten = malz('ten', '#eeb088'); pj = malz('kece', '#58c9b4'); sac = malz('kece', '#4a2618', olcek=1.4); r = random.Random(2)
        s.kok = bos(ebeveyn, yer, 1, don); s.govde = kure(pj, (0, 0, .5), (.35, .29, .47), s.kok)
        sari = malz('kece', '#ffd65c')
        for a, e in ((-.45, -.1), (.4, .15), (0, -.45), (.05, .45), (-.9, .3), (.95, -.25)):
            yildiz(sari, (.355 * sin(a) * cos(e), -.295 * cos(a) * cos(e), .5 + .47 * sin(e)), .075, s.kok, (0, 0, a))
        kure(malz('kece', '#fff1d6'), (0, 0, .9), (.2, .18, .08), s.kok)
        s.bas = bos(s.kok, (0, 0, .93)); s.b = bos(s.bas, (0, 0, .45)); R = (.52, .48, .475)
        kure(ten, (0, 0, 0), R, s.b, ince=48); s.yuz = Yuz(s.b, R, agiz=(-.44, .23), agiz_renk='#b5403f', agiz_kalin=.019)   # koyu/kalın ağız bıyık gibi duruyor
        kure(malz('ten', '#e99a76'), (0, -.49, -.07), (.055, .05, .045), s.b)
        for y in (-1, 1): kure(ten, (y * .51, 0, -.05), (.08, .07, .11), s.b)
        for i in range(170):
            z = 1 - 2 * (i + .5) / 170; f = i * 2.39996; q = math.sqrt(1 - z * z); d = Vector((q * cos(f), q * sin(f), z))
            if d.y < .12 and d.z < .60 - .16 * d.x: continue
            if d.z < -.45: continue
            kure(sac, (d.x * .53, d.y * .52, d.z * .5 + .02), r.uniform(.105, .15), s.b, ince=16)
        for y in (-1, 1):
            c = Vector((y * .43, .12, .46))
            for i in range(26): z = 1 - 2 * (i + .5) / 26; q = math.sqrt(1 - z * z); kure(sac, c + Vector((q * cos(i * 2.4), q * sin(i * 2.4), z)) * .17, r.uniform(.07, .1), s.b, ince=16)
            kure(malz('kece', '#ff6f91'), (y * .36, .1, .37), (.12, .12, .07), s.b, (0, y * .7, 0))
        s.kol = {y: (Boru(pj, .105, s.kok, 11), kure(ten, olcek=(.115, .1, .12), ebeveyn=s.kok), kure(ten, olcek=.05, ebeveyn=s.kok, ince=16)) for y in (-1, 1)}
        s.pel = Kumas(pelerin, 26, 26, .035, s.kok) if pelerin else None
        if pelerin: kure(malz('parlak', '#ffd65c'), (0, -.24, .86), .06, s.kok)
        if bacak == 'otur':
            for y in (-1, 1): Boru(pj, .13, s.kok, 11).yay((y * .14, -.05, .2), (y * .2, -.4, .22), (y * .21, -.72, .2)); kure(ten, (y * .22, -.86, .27), (.11, .1, .17), s.kok)
        elif bacak:   # yatarken dizler hafif öne kıvrık
            for y in (-1, 1): Boru(pj, .15, s.kok, 11).yay((y * .14, 0, .25), (y * .16, -.28, -.15), (y * .15, -.12, -.72)); kure(ten, (y * .15, -.2, -.84), (.12, .19, .11), s.kok)
        s.eller()
    def eller(s, sol=(-.42, -.3, .35), sag=(.42, -.3, .35), dirsek=.18):
        for y, h in ((-1, sol), (1, sag)):
            b, e, bp = s.kol[y]; h = Vector(h); o = Vector((y * .27, 0, .74)); m = (o + h) / 2 + Vector((y * dirsek, .05, -.1))
            b.yay(o, m, h, [1.1 - .02 * i for i in range(11)]); e.location = h + (h - m).normalized() * .07; bp.location = e.location + Vector((-y * .08, -.05, .05))
    def poz(s, egim=(0, 0, 0), **y): s.bas.rotation_euler = egim; s.yuz.ayar(**y)
    def pelerin(s, t, ruz=1.):
        """Arkaya uçuşan pelerin"""
        def f(U, V):
            u = (U - .5) * (.5 + V * .95); L = V * 1.35; k = .22 + .72 * ruz
            d = .09 * V * np.sin(7 * V - t * 9 + 3 * U) * (.35 + ruz)
            return u, .22 + L * k + .1 * np.cos(U * 2 * pi) * -.4 * (1 - V), .86 - L * (1 - k * .85) + d + .06 * np.cos((U - .5) * 11 + t * 3) * V
        s.pel.bicim(f)

class Tavsan:
    """Pofuduk: peluş tavşan"""
    def __init__(s, ebeveyn=None, yer=(0, 0, 0), olcek=1., don=(0, 0, 0)):
        k = malz('kece', '#f3ead9', olcek=1.6); p = malz('kece', '#f7a8b8', olcek=1.6); s.kok = bos(ebeveyn, yer, olcek, don); dg = malz('parlak', '#2a2030')
        kure(k, (0, 0, .25), (.2, .17, .26), s.kok); kure(p, (0, -.1, .23), (.12, .09, .16), s.kok); s.b = bos(s.kok, (0, 0, .5)); kure(k, (0, 0, .2), (.25, .22, .21), s.b); s.kulak = []
        for y in (-1, 1):
            g = bos(s.b, (y * .11, .02, .36)); kure(k, (0, 0, .24), (.075, .05, .27), g); kure(p, (0, -.03, .24), (.045, .035, .2), g); s.kulak.append((g, y))
            kure(dg, (y * .1, -.2, .23), (.036, .024, .042), s.b, ince=16); kure(malz('isik', '#ffffff', guc=1.6), (y * .1 - .01, -.222, .245), .01, s.b, ince=8)
            kure(k, (y * .2, -.08, .3), (.07, .07, .13), s.kok, (0, y * -.6, 0)); kure(k, (y * .12, -.14, .05), (.09, .14, .08), s.kok); kure(p, (y * .16, -.175, .15), (.04, .02, .025), s.b, ince=16)
        kure(p, (0, -.222, .185), (.03, .022, .02), s.b, ince=16); q = Boru(dg, .008, s.b, 7, False); q.nokta([(.05 * u, -.218, .14 + .02 * u * u) for u in np.linspace(-1, 1, 7)])
        s.oynat(0)
    def oynat(s, t, ruz=.2, egim=0.):
        s.b.rotation_euler = (0, .1 * sin(t * 3) + egim, 0)
        for g, y in s.kulak: g.rotation_euler = (-ruz + .12 * sin(t * 7 + y), y * (.22 + .1 * sin(t * 5 + y)), 0)

class Roket:
    """Karton kutu roket; içinde Ada ve Pofuduk"""
    def __init__(s, pelerin_m, ebeveyn=None, yer=(0, 0, 0), olcek=1., don=(0, 0, 0)):
        s.kok = bos(ebeveyn, yer, olcek, don); kt = malz('karton', '#c08a55'); yz = karton_yuz(); s.p = bos(s.kok)
        X, Y, Z, K = 1.5, 1.6, .85, .05
        kutu(kt, (0, 0, K / 2), (X, Y, K), s.p, pah=.01)
        for y in (-1, 1):
            kutu(kt, (0, y * Y / 2, Z / 2), (X, K, Z), s.p, pah=.012); kutu(kt, (y * X / 2, 0, Z / 2), (K, Y, Z), s.p, pah=.012)
            kutu(kt, (0, y * (Y / 2 + .15), Z - .08), (X * .97, .33, .035), s.p, (y * -.62, 0, 0), .01); kutu(kt, (y * (X / 2 + .14), 0, Z - .09), (.33, Y * .97, .035), s.p, (0, y * .62, 0), .01)
        def yama(P): ag(P, [(0, 1, 2, 3)], yz, s.p, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        e = .032; x, y, z0, z1 = X / 2 + e - .01, Y / 2 + e, .03, Z - .02
        yama([(-x, -y, z0), (x, -y, z0), (x, -y, z1), (-x, -y, z1)]); yama([(x + .01, -y, z0), (x + .01, y, z0), (x + .01, y, z1), (x + .01, -y, z1)]); yama([(-x - .01, y, z0), (-x - .01, -y, z0), (-x - .01, -y, z1), (-x - .01, y, z1)])
        s.kanat = []
        for yy in (-1, 1):
            g = bos(s.p, (yy * X / 2, .25, .32)); v = [(0, -.55, 0), (yy * 1.05, .35, .05), (yy * 1.0, .62, .05), (0, .5, 0)]
            o = ag(v, [(0, 1, 2, 3)], malz('karton', '#4a6fdc'), g, False); m = o.modifiers.new('k', 'SOLIDIFY'); m.thickness = .05; m.offset = 0; o.modifiers.new('p', 'BEVEL').width = .012
            for q in range(3): kutu(malz('kece', ['#ffd65c', '#fff1d6', '#ff6f91'][q]), (yy * (.24 + .25 * q), .12 + .1 * q, .035 + .012 * q), (.09, .62 - .12 * q, .03), g, (0, 0, 0), .01)
            s.kanat.append((g, yy))
        s.burun = bos(s.p, (0, -Y / 2 - .02, .42)); koni(malz('karton', '#e5484d'), (0, 0, 0), .3, .03, .5, s.burun, (pi / 2, 0, 0)); s.gul = bos(s.burun, (0, -.52, 0)); kure(malz('parlak', '#ffd65c'), (0, -.06, 0), .06, s.gul)
        for i, c in enumerate(['#ff6f91', '#58c9b4', '#ffd65c', '#4a9bff']):
            g = bos(s.gul, don=(0, i * pi / 2, 0)); o = ag([(0, 0, 0), (.27, -.09, .04), (.3, 0, .24), (.0, .02, .3)], [(0, 1, 2, 3)], malz('parlak', c), g, False); o.modifiers.new('k', 'SOLIDIFY').thickness = .015
        for yy in (-1, 1): koni(malz('parlak', '#9aa5b8'), (yy * .36, Y / 2, .32), .13, .2, .28, s.p, (-pi / 2, 0, 0))
        s.ada = Ada(s.p, (-.2, .1, .06), pelerin=pelerin_m); s.tav = Tavsan(s.p, (.42, -.12, .33), 1.05, (0, 0, -.15))
        r = random.Random(3); R = ['#ffb224', '#ff6f3d', '#ffe27a', '#ff6f91', '#7ad7ff']
        s.iz = [((yildiz if i % 3 == 0 else kure)(malz('isik', R[i % 5], guc=3.2), ebeveyn=s.kok), r.random(), r.uniform(-1, 1), r.uniform(-1, 1), (-1, 1)[i % 2], r.uniform(.6, 1.3)) for i in range(46)]
    def oynat(s, t, guc=1., ruz=1., boy=3.2, asagi=0.):
        """guc: motor (0-1). asagi: 1 ise alev aşağı gider"""
        s.gul.rotation_euler = (0, t * (3 + 9 * guc), 0); s.tav.oynat(t, .2 + .5 * ruz); s.ada.pelerin(t, ruz)
        for o, f, a, b, y, q in s.iz:
            k = (t * 1.5 + f) % 1; g = guc * (1 - k) ** .7 * .12 * q * min(1, k * 8)
            o.scale = (max(.0001, g),) * 3; d = 1.05 + k * boy; yy = .5 * k
            A = Vector((y * .36 + a * yy, d, .32 + b * yy)); B = Vector((y * .36 + a * yy, .5 + b * yy, -k * boy * .6)); o.location = A.lerp(B, asagi); o.rotation_euler = (t * 4 + f * 9, f * 6, 0)

class Ay:
    """Ay Dede: yarıçap 1. soguk=1 iken buz sarkıtlı ve kırmızı burunlu"""
    def __init__(s, yer=(0, 0, 0), olcek=1., ortu=None, don=(0, 0, 0), ince=True):
        s.kok = bos(None, yer, olcek, don); r = random.Random(11); m = malz('kil', '#ffe3a0'); p = [n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]; p.inputs['Emission Color'].default_value = hexr('#ffcf7a'); p.inputs['Emission Strength'].default_value = .28; m.cycles.emission_sampling = 'NONE'
        s.isik = p.inputs['Emission Strength']
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6 if ince else 5); o = bpy.context.object; me = o.data; me.materials.append(m); o.parent = s.kok; K = []
        while len(K) < 40:
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
            if d.y < 0 and (d - Vector((0, -1, -.05)).normalized()).length < .66: continue
            K.append((d, r.uniform(.09, .24)))
        for v in me.vertices:
            n = v.co.normalized(); h = noise.fractal(n * 2.2, 1., 2., 3) * .012
            for d, q in K:
                x = (n - d).length / q
                if x < 1.5: h += q * (.24 * math.exp(-((x - 1) / .2) ** 2) - (.36 * (1 - x * x) if x < 1 else 0))
            v.co = n * (1 + h)
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); s.top = o
        s.yuz = Yuz(s.kok, (1, 1, 1), '#6b4128', '#ff9d7d', goz_yer=(.34, .12), goz_r=.125, agiz=(-.30, .2), kalin=.026)
        s.bk = kure(malz('kil', '#ff7a55'), (0, -1.03, -.04), (.115, .12, .1), s.kok); s.bn = kure(malz('kil', '#ffd083'), (0, -1.02, -.04), (.11, .1, .095), s.kok)
        eld = malz('kece', '#e8a94e', olcek=.8); s.kol = {y: (Boru(malz('kil', '#ffdf98'), .085, s.kok, 11), kure(eld, olcek=(.15, .12, .15), ebeveyn=s.kok), kure(eld, olcek=(.06, .06, .08), ebeveyn=s.kok)) for y in (-1, 1)}
        buz = malz('buz', '#bfe9ff'); kr = malz('pamuk', '#fbfdff', olcek=2., isik=.5); s.buz = bos(s.kok)
        for i in range(80): a = i * 2.39996; e = pi / 2 - .60 * math.sqrt((i + .5) / 80) * (1 + .14 * sin(a * 3)); kure(kr, s.yuz.p(a, e, -.03), r.uniform(.15, .19), s.buz, ince=20)
        s.sark = [koni(buz, s.yuz.p(a, e, .03), .045, .004, L, s.buz, (pi, 0, 0), 12) for a, e, L in ((-.62, .86, .2), (-.35, .90, .14), (.1, .93, .2), (.42, .89, .26), (.72, .84, .15), (-.95, .78, .24), (1.0, .78, .22))]
        s.ortu = Kumas(ortu, 90, 64, .035, s.kok) if ortu else None
        s.sar(0)
    def kollar(s, sol, sag):
        for y, h in ((-1, sol), (1, sag)):
            b, e, bp = s.kol[y]; h = Vector(h); o = Vector((y * .9, -.35, -.32)); m = (o + h) / 2; m = m.normalized() * max(1.22, m.length * 1.1); b.yay(o, m, h); e.location = h; bp.location = h + Vector((-y * .06, -.04, .13))
    def sar(s, t, acik=0.):
        """kendine sarılma; acik=1 kollar iki yana"""
        k = .012 * sin(t * 40); A, B = Vector((.22 + k, -1.13, -.55 + k)), Vector((-.24 - k, -1.17, -.66 - k)); C, D = Vector((-1.35, -.65, .1)), Vector((1.35, -.65, .1))
        s.kollar(A.lerp(C, acik), B.lerp(D, acik))
    def tut(s, k):
        """battaniyenin üst kenarından tutar (k: 0 sarılı, 1 tutuyor)"""
        A, B = Vector((.24, -1.16, -.6)), Vector((-.24, -1.16, -.66)); P = {}
        for y, h in ((-1, A), (1, B)):
            u = min(1, k * 1.3); P[y] = h.lerp(Vector((y * 1.05, -.75, -.5)), min(1, u * 2)) if u < .5 else Vector((y * 1.05, -.75, -.5)).lerp(s.yuz.p(y * .56, -.50, .27), u * 2 - 1)
        for y in (-1, 1):
            b, e, bp = s.kol[y]; h = P[y]; o = Vector((y * .9, -.3, -.32)); b.yay(o, (o + h) / 2 * 1.05, h - h.normalized() * .1 * k, [1 - .3 * k] * 11); e.location = h; bp.location = h + Vector((-y * .07, -.06, .08))
    def soguk(s, k):
        """1: donmuş, 0: ısınmış"""
        s.bk.scale = (.12 * k + .001,) * 3; s.bn.scale = (.11, .1, .095) if k < .5 else (.05,) * 3; s.buz.scale = (max(.001, kar(.86, 1, k)),) * 3; s.buz.hide_render = k < .02
        for o in s.sark: o.scale = (max(.001, k),) * 3
        if k < .02:
            for o in s.buz.children: o.hide_render = True
    def ort(s, g, t=0.):
        """battaniye: g=0 burun kadar, g=1 çeneye kadar sarar"""
        W, H = kar(.16, 2.45, g), kar(.11, 1.12, g); az, el = kar(.0, 0, g), kar(1.18, -.50, g)
        def f(U, V):
            a = (U - .5) * 2 * W * .62; ust = el + H * .06 + .05 * g * np.cos(a * 2.2); e = ust - (1 - V) * H + .02 * g * np.sin(9 * a)
            e = np.maximum(e, -1.5); pf = np.abs(np.sin(pi * U * 7) * np.sin(pi * V * 5)) ** .5
            q = 1.035 + g * (.05 * pf + .02 * np.sin(5 * a + 3 * V) + .012 * np.sin(t * 2.2 + 4 * U)) + .10 * g * np.exp(-((V - 1) / .06) ** 2) + g * .06
            q = q + kar(.14, 0, g); return q * np.sin(a) * np.cos(e), -q * np.cos(a) * np.cos(e), q * np.sin(e)
        s.ortu.bicim(f)

class Balina:
    """Sırtında minik köy taşıyan gök balinası; boyu ~14, burnu -X'te"""
    def __init__(s, yer=(0, 0, 0), olcek=1., don=(0, 0, 0)):
        s.kok = bos(None, yer, olcek, don); nu, nv = 90, 56; s.ek = []
        T = np.linspace(0, 1, nu); prof = np.interp(T, [0, .015, .05, .12, .22, .35, .5, .65, .8, .92, 1], [.0, .55, 1.15, 1.75, 2.15, 2.3, 2.05, 1.5, .85, .42, .28])
        prof = np.convolve(np.pad(prof, 3, 'edge'), np.ones(7) / 7, 'valid'); prof[0] = 0
        V = []
        for i, t in enumerate(T):
            for j in range(nv):
                a = 2 * pi * j / nv; r = prof[i]; z = sin(a); g = 0
                if z < -.12 and .03 < t < .52: g = -.055 * (.5 + .5 * cos(a * 26)) * min(1, (t - .03) * 12, (.52 - t) * 9)
                V.append((-7 + 14 * t, (r + g) * cos(a) * .95, (r + g) * z * (.92 if z > 0 else .82)))
        F = [(i * nv + j, i * nv + (j + 1) % nv, (i + 1) * nv + (j + 1) % nv, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv)] + [tuple((nu - 1) * nv + j for j in range(nv))]
        s.V = np.array(V, np.float32); mat = malz('kece', '#3f6fd8', olcek=.45); s.sirt = mat
        N, L = mat.node_tree.nodes, mat.node_tree.links; pr = [n for n in N if n.type == 'BSDF_PRINCIPLED'][0]; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rm = N.new('ShaderNodeValToRGB'); mp = N.new('ShaderNodeMapRange'); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        mp.inputs[1].default_value = -.75; mp.inputs[2].default_value = -.35; L.new(tc.outputs['Object'], sx.inputs[0]); L.new(sx.outputs[2], mp.inputs[0]); eski = pr.inputs['Base Color'].links[0].from_socket
        L.new(mp.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = hexr('#f3e6d2'); L.new(eski, mx.inputs[7]); L.new(mx.outputs[2], pr.inputs['Base Color'])
        s.o = ag(V, F, mat, s.kok); deri = malz('kece', '#355fc0', olcek=.45)
        def tak(o, x, y, z, egim=True): s.ek.append((o, x, y, z, o.rotation_euler.copy(), egim)); return o
        for y in (-1, 1):
            g = tak(bos(s.kok), -4.7, y * 1.78, -.15); kure(malz('parlak', '#141018'), (0, 0, 0), (.2, .12, .23), g); kure(malz('isik', '#ffffff', guc=2.), (-.06, y * .12, .08), .055, g, ince=12); kure(malz('kece', '#355fc0', olcek=.45), (0, -y * .03, .13), (.28, .12, .19), g); kure(malz('kil', '#ff9fb0'), (.25, y * .13, -.42), (.24, .05, .14), g)
            ag_ = Boru(malz('kil', '#20407f'), .045, s.kok, 11, True)
            def yk(x): return float(np.interp((x + 7) / 14, T, prof))
            pts = []
            for u in np.linspace(0, 1, 11): x = -6.7 + 1.9 * u; z = -.62 - .22 * sin(pi * u) + .42 * u * u; r = yk(x); pts.append((x, y * .97 * math.sqrt(max(.02, r * r - (z / .82) ** 2)), z))
            s.ek.append((ag_, pts))
            g = tak(bos(s.kok), -2.6, y * 1.85, -.8); kure(deri, (.7, y * .9, -.15), (.62, 1.35, .13), g, (.25 * y, 0, -y * .55)); s.yz = getattr(s, 'yz', []) + [(g, y)]
        g = tak(bos(s.kok), 6.9, 0, 0)
        for y in (-1, 1): kure(deri, (.75, y * .95, .05), (.62, 1.3, .15), g, (0, 0, -y * .6))
        s.kuy = g
        # ışıklı benekler
        r = random.Random(6)
        for i in range(70):
            x = r.uniform(-5.6, 5.5); y = r.choice((-1, 1)); a = r.uniform(-.05, .75); q = yk(x) * 1.0; tak(kure(malz('isik', r.choice(['#8fe9ff', '#c9f6ff', '#ffe9a0']), guc=4.), olcek=r.uniform(.025, .06), ebeveyn=s.kok, ince=10), x, y * q * cos(a) * .96, q * sin(a) * .93)
        # köy
        cim = malz('kece', '#5cbf62', olcek=.6)
        for x, q in ((-2.6, 1.0), (-1.6, 1.35), (-.4, 1.4), (.7, 1.1)): tak(kure(cim, olcek=(q, q * .95, .42), ebeveyn=s.kok), x, 0, yk(x) * .92 - .1)
        cam = malz('isik', '#ffcf6a', guc=6.)
        def ev(x, y, h, c, ct):
            g = tak(bos(s.kok), x, y, yk(x) * .92 + .2); kutu(malz('kil', c), (0, 0, h / 2), (.62, .56, h), g, pah=.06); koni(malz('kece', ct), (0, 0, h - .02), .56, .02, .55, g, n=24)
            for sy in (-1, 1): kutu(cam, (-.13, sy * .285, h * .62), (.14, .03, .18), g, pah=.02); kutu(cam, (.15, sy * .285, h * .62), (.14, .03, .18), g, pah=.02); kutu(malz('tahta', '#8a5a2b'), (0, sy * .285, .13), (.15, .03, .26), g, pah=.02)
            kutu(cam, (-.315, 0, h * .6), (.03, .16, .18), g, pah=.02)
        ev(-2.3, -.3, .7, '#ffe9c9', '#e5484d'); ev(-1.2, .35, 1.0, '#cfe6ff', '#ff8a3d'); ev(-.2, -.35, .75, '#ffd1dc', '#8e4ec6'); ev(.7, .15, .6, '#e2f7d2', '#2f9e8f')
        for x, y, h in ((-3.0, .3, .6), (-1.75, -.65, .5), (-.75, -.7, .65), (.3, .6, .7), (1.15, -.35, .5), (-1.9, .6, .6)):
            g = tak(bos(s.kok), x, y, yk(x) * .92 + .12); koni(malz('tahta', '#8a5a2b'), (0, 0, 0), .06, .05, h, g, n=10); c = r.choice(['#ff8fb0', '#8fdc78', '#ffc36b']); kure(malz('kece', c, olcek=.7), (0, 0, h + .18), .3, g); kure(malz('kece', c, olcek=.7), (.16, -.08, h + .05), .2, g)
        s.su = [(yildiz if i % 2 else kure)(malz('isik', ['#8fe9ff', '#fff3b8', '#ffb3d1'][i % 3], guc=3.5), ebeveyn=s.kok) for i in range(50)]
    def oynat(s, t, fis=0.):
        d = lambda x: .42 * (.25 + ((x + 7) / 14) ** 1.6) * np.sin(.42 * x - 2.1 * t)
        P = s.V.copy(); P[:, 2] += d(P[:, 0]); s.o.data.vertices.foreach_set('co', P.ravel()); s.o.data.update()
        for e in s.ek:
            if len(e) == 2: e[0].nokta([(x, y, z + float(d(x))) for x, y, z in e[1]]); continue
            o, x, y, z, r, _ = e; q = float(d(x + .1) - d(x - .1)) / .2; o.location = (x, y, z + float(d(x))); o.rotation_euler = (r[0], r[1] - math.atan(q), r[2])
        for g, y in s.yz: g.rotation_euler.x += y * .4 * sin(t * 2.1)
        s.kuy.rotation_euler.y += .35 * cos(t * 2.1 - 2.8)
        for i, o in enumerate(s.su):
            k = (t * .55 + i * .618) % 1; a = i * 2.4; o.scale = (max(.0001, fis * .13 * (1 - k) ** .5 * min(1, k * 9)),) * 3; q = k * 1.5 * (.4 + .6 * ((i * 7) % 10) / 10); o.location = (-3.7 + q * cos(a), q * sin(a), 2.1 + 4.6 * k - 4.2 * k * k); o.rotation_euler = (t * 3 + i, i, 0)

# ------------------------------------------------------------ tatlı gezegenler
def _serpme(n, fn, ebeveyn, boy=.09, tohum=1):
    r = random.Random(tohum); R = ['#ffd23f', '#3fb8ff', '#ffffff', '#47c97a', '#ff5c8a', '#a06bff']
    for _ in range(n): p, nr = fn(r); q = Vector(nr).to_track_quat('Z', 'Y') @ Matrix.Rotation(r.uniform(0, 6), 3, 'Z').to_quaternion(); o = kure(malz('parlak', r.choice(R)), p, (boy * .3, boy, boy * .3), ebeveyn, ince=12); o.rotation_euler = q.to_euler()
def donut(yer, olcek=1., don=(0, 0, 0), renk='#ff7eb6', n=160):
    """Ekseni Y olan (deliği kameraya bakan) donut"""
    g = bos(None, yer, olcek, don); R, q = 1.0, .42; nu, nv = 96, 32
    def halka(r, sus):
        V = []
        for i in range(nu):
            a = 2 * pi * i / nu
            for j in range(nv):
                b = 2 * pi * j / nv
                if sus: w = 1.62 + .22 * sin(a * 7) + .14 * sin(a * 11 + 1); b = -pi / 2 + w * (2 * j / (nv - 1) - 1); rr = r * (1 - .55 * abs(2 * j / (nv - 1) - 1) ** 14)
                else: rr = r
                V.append(((R + rr * cos(b)) * cos(a), rr * sin(b) * (.88), (R + rr * cos(b)) * sin(a)))
        F = [(i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + (j + 1) % nv, i * nv + (j + 1) % nv) for i in range(nu) for j in range(nv - (1 if sus else 0))]; return V, F
    ag(*halka(q, 0), malz('kil', '#d8934a', olcek=2), g); ag(*halka(q * 1.09, 1), malz('parlak', renk), g)
    def fn(r): a, b = r.uniform(0, 2 * pi), -pi / 2 + r.uniform(-1.2, 1.2); k = q * 1.10; n = (cos(b) * cos(a), sin(b), cos(b) * sin(a)); return ((R + k * cos(b)) * cos(a), k * sin(b) * .88, (R + k * cos(b)) * sin(a)), n
    _serpme(n, fn, g, .075); return g
def dondurma(yer, olcek=1., don=(0, 0, 0)):
    g = bos(None, yer, olcek, don); m = malz('karton', '#e0a25c'); koni(m, (0, 0, -2.1), .06, .8, 2.1, g, n=40); r = random.Random(4)
    for i in range(10):
        for y in (-1, 1): b = Boru(malz('kil', '#b97436'), .028, g, 12, False); b.nokta([((.06 + .75 * u) * cos(i * pi / 5 + y * u * 2.2), (.06 + .75 * u) * sin(i * pi / 5 + y * u * 2.2), -2.1 + 2.1 * u) for u in np.linspace(0, 1, 12)])
    for z, q, c in ((.35, .95, '#ff9ec4'), (1.35, .8, '#a8f0d1'), (2.15, .62, '#fff0c2')):
        kure(malz('kil', c, olcek=2), (0, 0, z), (q, q, q * .85), g, ince=48)
        for i in range(12): a = i * pi / 6 + z; kure(malz('kil', c, olcek=2), (q * .86 * cos(a), q * .86 * sin(a), z - q * (.42 + .16 * r.random())), (q * .2, q * .2, q * .26), g, ince=20)
    kure(malz('parlak', '#e0142f'), (0, 0, 2.86), .24, g); b = Boru(malz('kil', '#47803a'), .025, g, 7); b.yay((0, 0, 3.05), (.05, 0, 3.4), (.3, 0, 3.55)); _serpme(70, lambda r: ((lambda n: (tuple(Vector((n.x * .81, n.y * .81, 1.35 + n.z * .69))), n))(Vector((r.gauss(0, 1), r.gauss(0, 1), abs(r.gauss(0, 1)))).normalized())), g, .09, 3); return g
def lolipop(yer, olcek=1., don=(0, 0, 0)):
    g = bos(None, yer, olcek, don); n = 64; V, F, U = [], [], []; R = [(0, .2), (.5, .2), (.85, .15), (1, 0), (.85, -.15), (.5, -.2), (0, -.2)]
    for r, y in R:
        for i in range(n): a = 2 * pi * i / n; V.append((r * cos(a), -y, r * sin(a))); U.append((.5 + .5 * r * cos(a), .5 + .5 * r * sin(a)))
    for j in range(6): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    ag(V, F, sarmal(), g, uv=U); koni(malz('parlak', '#fff6ea'), (0, 0, -3), .07, .07, 2.1, g, n=16); return g
def kurabiye(yer, olcek=1., don=(0, 0, 0)):
    g = bos(None, yer, olcek, don); kure(malz('kil', '#d59a55', olcek=3), (0, 0, 0), (1, .9, 1), g, ince=48); r = random.Random(9)
    for i in range(34): d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); kure(malz('parlak', '#4a2413'), (d.x, d.y * .9, d.z), r.uniform(.08, .15), g, ince=16)
    a = bos(g, don=(.35, .3, 0)); V = [((1.35 + .5 * k) * cos(q), (1.35 + .5 * k) * sin(q), 0) for q in np.linspace(0, 2 * pi, 80) for k in (0, 1)]; o = ag(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(79)], malz('parlak', '#ffe7f0'), a); o.modifiers.new('k', 'SOLIDIFY').thickness = .06; return g

# ------------------------------------------------------------ ortam, ışık, kamera
def gok(ust='#0b1040', orta='#3a3fa0', alt='#e07aa8', guc=.55):
    w = bpy.data.worlds.new('gok'); bpy.context.scene.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; bg.inputs[1].default_value = guc
    tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 6
    m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; m.inputs[1].default_value = .55; r = N.new('ShaderNodeValToRGB'); a = N.new('ShaderNodeMath'); a.operation = 'ADD'; a.inputs[1].default_value = .12
    L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(tc.outputs['Generated'], n.inputs[0]); L.new(n.outputs[0], m.inputs[0]); L.new(sx.outputs[2], a.inputs[0]); L.new(a.outputs[0], m.inputs[2]); L.new(m.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = .22; e[0].color = hexr(alt); e[1].position = .9; e[1].color = hexr(ust); q = e.new(.5); q.color = hexr(orta); L.new(r.outputs[0], bg.inputs[0]); return bg
def isik(tur, yer, guc, renk='#ffffff', boy=1., hedef=None):
    l = bpy.data.lights.new('i', tur); l.energy = guc; l.color = hexr(renk)[:3]
    if tur == 'AREA': l.size = boy
    elif tur == 'SUN': l.angle = boy
    else: l.shadow_soft_size = boy
    o = _ekle('isik', None); bpy.data.objects.remove(o); o = bpy.data.objects.new('isik', l); bpy.context.scene.collection.objects.link(o); o.location = yer; o.visible_camera = False
    if hedef is not None: o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    return o
class Kamera:
    def __init__(s, mm=35, f=2.8):
        c = bpy.data.cameras.new('k'); c.lens = mm; c.dof.use_dof = f > 0; c.dof.aperture_fstop = f or 8; c.clip_end = 500; s.c = c; s.o = bpy.data.objects.new('k', c); bpy.context.scene.collection.objects.link(s.o); bpy.context.scene.camera = s.o
    def bak(s, yer, hedef, net=None, yan=0.):
        yer, hedef = Vector(yer), Vector(hedef); s.o.location = yer; q = (hedef - yer).to_track_quat('-Z', 'Y'); s.o.rotation_euler = (q.to_matrix() @ Matrix.Rotation(yan, 3, 'Z')).to_euler(); s.c.dof.focus_distance = (Vector(net if net is not None else hedef) - yer).length
class AsiliYildizlar:
    """İplerle asılı keçe yıldızlar; tek tek sönüp yanabilir"""
    def __init__(s, yerler, olcek=(.12, .3), tohum=1, ip=True):
        r = random.Random(tohum); s.L = []
        for i, p in enumerate(yerler):
            m = malz('isik', ['#ffdf80', '#ffeeb0', '#ffc85c'][i % 3], guc=2.6 + i * 1e-4); pr = [n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]; pr.inputs['Base Color'].default_value = hexr('#8d86a8')
            o = yildiz(m, p, r.uniform(*olcek), None, (0, r.uniform(-.3, .3), r.uniform(-.4, .4)))
            if ip: b = Boru(malz('kil', '#cfd3ff'), .008, None, 2, False); b.nokta([p, (p[0], p[1], p[2] + 30)])
            s.L.append((o, pr.inputs['Emission Strength'], Vector(p), r.uniform(0, 6)))
    def oynat(s, t, yanik=lambda i, p: 1.):
        for i, (o, e, p, f) in enumerate(s.L): e.default_value = 1.15 * yanik(i, p) * (.85 + .25 * sin(t * 2.5 + f)) + .02; o.rotation_euler.z = .5 * sin(t * .8 + f)
