"""Kış oyuncuları ve dekoru: KardanAdam (kafası ve burnu çıkabilir), Kizilgerdan, Tavsancik, burunlar, karlı tepe. Karakterler -Y'ye bakar."""
from atolye import *
import atolye

def goster(g, acik):
    for o in [g] + list(g.children_recursive): o.hide_render = not acik
def kar_malz(renk='#f4f8ff', olcek=1., isik=.03):
    k = ('kar', renk, olcek, isik)
    if k in atolye._m: return atolye._m[k]
    m, nt, N, L, p = atolye._yeni('kar'); c = hexr(renk); p.inputs['Base Color'].default_value = c; p.inputs['Roughness'].default_value = .85; p.inputs['Sheen Weight'].default_value = .35
    p.inputs['Emission Color'].default_value = hexr('#a9c8ff'); p.inputs['Emission Strength'].default_value = isik; m.cycles.emission_sampling = 'NONE'
    tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9 * olcek; n.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], n.inputs['Vector'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .4; b.inputs['Distance'].default_value = .06 / olcek; L.new(n.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal']); atolye._m[k] = m; return m
def cevir(profil, mat, ebeveyn=None, n=40, dalga=0., dis=9, **k):
    """(yarıçap, z) profilini Z çevresinde döndürür; dalga: elişi kenar kıvrımı"""
    V = []
    for j, (r, z) in enumerate(profil):
        for i in range(n): a = 2 * pi * i / n; q = r * (1 + dalga * cos(dis * a)); V.append((q * cos(a), q * sin(a), z))
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profil) - 1) for i in range(n)]
    return ag(V, F, mat, ebeveyn, **k)
def atki_malz(a='#e5484d', b='#fff4e2'):
    im = Image.new('RGB', (240, 480), a); d = ImageDraw.Draw(im)
    for y in range(0, 480, 120): d.rectangle([0, y, 240, y + 46], fill=b)
    h = Image.new('L', im.size, 0); hd = ImageDraw.Draw(h)
    for x in range(0, 240, 20):
        for y in range(0, 480, 16): hd.line([x, y, x + 10, y + 10, x + 20, y], fill=255, width=5)
    return resimli('atki', im, 1, h)

# ------------------------------------------------------------ burunlar (hepsi -Y'ye uzanır, dibi 0,0,0)
def havuc(ebeveyn=None, isirik=False, yaprak=False, olcek=1.):
    g = bos(ebeveyn, olcek=olcek); m = malz('kil', '#ff8a1f', olcek=1.6); L = .9 if not isirik else .46; n = 14
    b = Boru(m, .15, g, n); R = [(1 - .82 * (i / (n - 1)) * L / .9) * (1 + .05 * sin(i * 2.6)) for i in range(n)]; b.nokta([(0, .06 - L * i / (n - 1), .03 * sin(i * .5)) for i in range(n)], R)
    for i in range(3 if isirik else 5): a = i * 2.3; y = -.1 - i * .13; q = .15 * (1 - .82 * (-y / .9)); kure(malz('kil', '#d9640c'), (q * cos(a) * .93, y, q * sin(a) * .93), (.035, .012, .035), g, ince=12)
    if isirik:
        for i in range(5): a = i * 1.257; kure(malz('kil', '#ffc27a'), (.055 * cos(a), -L + .04, .055 * sin(a)), (.05, .035, .05), g, ince=16)
    if yaprak:
        for i in range(5): Boru(malz('kece', '#3fae5a'), .03, g, 7).yay((0, .05, 0), ((i - 2) * .06, .25, .05), ((i - 2) * .15, .42, .04 + .06 * (i % 2)), [1, 1.2, 1.4, 1.5, 1.4, 1.1, .7])
    return g
class Muz:
    def __init__(s, ebeveyn=None): s.g = bos(ebeveyn); s.b = Boru(malz('kil', '#ffd52e', olcek=.8), .15, s.g, 15); s.u = kure(malz('kil', '#6b4a22'), olcek=.06, ebeveyn=s.g, ince=16); s.sark(0)
    def sark(s, q):   # q: 0 yukarı kıvrık, 1 aşağı sarkık
        P = []; y = z = 0; a = kar(.25, -.9, q)
        for i in range(15): P.append((0, y, z)); y -= .075 * cos(a); z += .075 * sin(a); a += kar(.095, -.05, q)
        s.b.nokta(P, [.55 + .5 * sin(pi * min(1, .12 + i / 15.)) for i in range(15)]); s.u.location = P[-1]
def trompet(ebeveyn=None):
    g = bos(ebeveyn); m = malz('parlak', '#ffbe2e', a=1); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .75; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .24
    can = bos(g, (0, -.55, 0), 1, (pi / 2, 0, 0)); o = cevir([(.055, -.65), (.055, .1), (.08, .3), (.14, .45), (.24, .55), (.40, .62), (.42, .635), (.39, .625), (.22, .54), (.10, .40), (.04, .3)], m, can); s = can
    t = Boru(m, .035, g, 24); P = [(0, -.2, -.02)] + [(0, -.42 - .3 * sin(q), -.17 + .15 * cos(q)) for q in np.linspace(0, pi, 11)] + [(0, -.42 + .22 * -sin(q), -.17 - .15 * cos(q)) for q in np.linspace(pi, 2 * pi, 11)] + [(0, -.42, -.02)]; t.nokta(P)
    for i in range(3): koni(m, (0, -.34 - .11 * i, -.06), .045, .045, .2, g, n=16); kure(malz('parlak', '#fff4e2'), (0, -.34 - .11 * i, .17), (.05, .05, .025), g, ince=16)
    return g, can
class Balon:
    def __init__(s, ebeveyn=None):
        s.g = bos(ebeveyn); m = malz('parlak', '#ff3b5c'); s.b = kure(m, ebeveyn=s.g, ince=48); s.d = kure(m, (0, -.03, 0), (.05, .06, .05), s.g, ince=16); s.p = kure(malz('isik', '#ffd9e0', guc=1.3), ebeveyn=s.g, ince=16); s.sis(0)
    def sis(s, q):
        r = .10 + .95 * q; k = 1 - .25 * (1 - min(1, q * 3)); s.b.scale = (r * k, r * 1.12, r * k); s.b.location = (0, -r * 1.08 - .04, -.12 * (1 - min(1, q * 4)) + r * .25 * q); s.p.location = s.b.location + Vector((-r * .42 * k, -r * .62, r * .55 * k)); s.p.scale = (r * .10, r * .05, r * .15)

# ------------------------------------------------------------ oyuncular
def sapka(ebeveyn=None, olcek=1.):
    """ponponlu mavi bere"""
    g = bos(ebeveyn, olcek=olcek); mv = malz('kece', '#2f7de0', olcek=.7); cevir([(.60, 0), (.585, .12), (.53, .28), (.42, .43), (.26, .54), (.05, .60), (0, .60)], mv, g, 48, .025, 16)
    cevir([(.56, -.08), (.65, -.08), (.70, 0), (.69, .10), (.64, .16), (.56, .15)], malz('kece', '#ffd05c', olcek=.7), g, 48, .03, 24); kure(malz('kece', '#fff4e2', olcek=1.3), (0, 0, .70), .17, g, ince=24); return g
class KardanAdam:
    KAFA = 2.86
    def __init__(s, yer=(0, 0, 0), don=0.):
        s.kok = bos(None, yer, 1, (0, 0, don)); k = kar_malz(); s.alt = kure(k, (0, 0, .80), (1.0, .96, .92), s.kok, ince=64); s.orta = bos(s.kok, (0, 0, 1.5)); kure(k, (0, 0, .40), (.72, .69, .66), s.orta, ince=64)
        dg = malz('kil', '#2b2f45')
        for z, y in ((.62, -.645), (.38, -.70), (.14, -.665)): kure(dg, (0, y, z), (.075, .05, .075), s.orta, ince=20)
        at = atki_malz(); A = Kumas(at, 60, 12, .05, s.orta); A.bicim(lambda U, V: ((.50 + .13 * np.cos(2 * pi * V)) * np.cos(2 * pi * U), (.48 + .13 * np.cos(2 * pi * V)) * np.sin(2 * pi * U), .90 + .11 * np.sin(2 * pi * V) + .03 * np.sin(2 * pi * U * 3)))
        A.o.data.uv_layers[0].data.foreach_set('uv', np.array([(l.uv[1], l.uv[0] * 5) for l in A.o.data.uv_layers[0].data], np.float32).ravel()); s.uc = Kumas(at, 8, 20, .06, s.orta)
        s.bas = bos(s.kok, (0, 0, s.KAFA)); R = (.70, .65, .62); kure(k, (0, 0, 0), R, s.bas, ince=64)
        s.yuz = Yuz(s.bas, R, cizgi='#2b2436', yanak='#ff9fa8', goz_yer=(.38, .10), goz_r=.145, agiz=(-.46, .30), kalin=.027, agiz_renk='#7d2b3a', agiz_kalin=.026, yanak_dus=.37)
        s.yuva = bos(s.bas, (0, -.625, -.09)); s.delik = kure(malz('kil', '#b9cbe6'), (0, -.005, 0), (.085, .03, .085), s.yuva, ince=24)
        s.sapka = sapka(s.bas); s.sapka.location = (0, .04, .33); s.sapka.rotation_euler = (-.10, .06, 0)
        dl = malz('tahta', '#7a4f2e', olcek=2.); el = malz('kece', '#e5484d', olcek=1.); s.kol = {}
        for y in (-1, 1): g = bos(s.kok); kure(el, (0, 0, 0), (.17, .13, .19), g); kure(el, (-y * .15, -.05, .02), (.065, .065, .10), g, (0, -y * .6, 0), 16); kure(malz('kece', '#fff4e2', olcek=1.), (0, 0, -.17), (.135, .115, .06), g, ince=24); s.kol[y] = (Boru(dl, .048, s.kok, 11), g)
        s.sp = [Boru(malz('kil', '#2b2436'), .02, s.bas, 34, False) for _ in (0, 1)]; [q.gizle(True) for q in s.sp]; s.eller(); s.atki(0)
    def eller(s, sol=(-1.25, -.35, 1.5), sag=(1.25, -.35, 1.5), kivrim=.12):
        for y, h in ((-1, sol), (1, sag)):
            b, g = s.kol[y]; o = Vector((y * .60, -.12, 2.02)); h = Vector(h); m = (o + h) / 2 + Vector((y * kivrim, .02, -kivrim)); b.yay(o, m, h, [1.2 - .03 * i for i in range(11)]); d = (h - m).normalized(); g.location = h + d * .13; g.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    def atki(s, t, ruz=.3): s.uc.bicim(lambda U, V: (.30 + (U - .5) * .26 + V * .16 * ruz + .03 * np.sin(5 * V + t * 4), -.60 - .10 * np.sin(np.minimum(1, V * 1.6) * pi * .6) - .16 * V * ruz * (1 + .4 * np.sin(t * 5 + V * 4)), .88 - .78 * V + .3 * ruz * V * V))
    def ifade(s, sasi=0., donme=None, **k):
        """sasi: gözler burna döner; donme: sersem sarmal göz (açı)"""
        s.yuz.ayar(**k)
        if sasi:
            for e, kap, ks, y in s.yuz.g: a = y * s.yuz.goz_yer[0] * (1 - .10 * sasi); b = s.yuz.goz_yer[1] - .05 * sasi; e.location = s.yuz.p(a, b, -.004); e.rotation_euler.z += -y * .5 * sasi
        for q, y in zip(s.sp, (-1, 1)):
            q.gizle(donme is None)
            if donme is not None: q.nokta([s.yuz.p(y * .38 + .20 * u * sin(u * 14 + donme * y), .10 + .23 * u * cos(u * 14 + donme * y), .012) for u in np.linspace(.05, 1, 34)])
        if donme is not None:
            for e, kap, ks, y in s.yuz.g: e.scale = (.001,) * 3; kap.gizle(True)
    def egil(s, x=0., y=0., zipla=0., bas=(0, 0, 0), yassi=0.):
        """gövde sallanması: x yana, y öne; yassi: çömelme/uzama"""
        s.kok.location.z = s.z0 + zipla if hasattr(s, 'z0') else zipla; s.alt.scale = (1.0 + .10 * yassi, .96 + .10 * yassi, .92 - .12 * yassi); s.orta.location = (x * .5, -y * .4, 1.5 - .16 * yassi); s.orta.rotation_euler = (y * .5, x * .35, 0); s.bas.location = (x * 1.25, -y, s.KAFA - .30 * yassi); s.bas.rotation_euler = bas
    def burun_yeri(s): bpy.context.view_layer.update(); return s.yuva.matrix_world.translation.copy()

class Kizilgerdan:
    """Meraklı küçük kuş"""
    def __init__(s, olcek=.8):
        s.kok = bos(None, olcek=olcek); s.g = bos(s.kok, (0, 0, .30)); kh = malz('kece', '#8a6248', olcek=1.4); kz = malz('kece', '#ff6a3d', olcek=1.4); kr = malz('kece', '#fff1dc', olcek=1.4)
        kure(kh, (0, 0, 0), (.27, .27, .28), s.g); kure(kz, (0, -.065, .03), (.235, .235, .235), s.g); kure(kr, (0, -.10, -.10), (.19, .19, .17), s.g); s.gz = []
        for y in (-1, 1): e = bos(s.g, (y * .115, -.245, .12)); kure(malz('parlak', '#1a1016'), (0, 0, 0), (.055, .035, .068), e, ince=20); kure(malz('isik', '#ffffff', guc=1.6), (-.015, -.03, .025), .016, e, ince=10); s.gz.append(e)
        gm = malz('kil', '#ffb224'); s.ga = [koni(gm, (0, -.27, .06 + .012 * y), .05, .004, .15, s.g, (pi / 2 + y * .02, 0, 0), 16) for y in (1, -1)]; s.kn = []
        for y in (-1, 1): k = bos(s.g, (y * .22, .02, .08)); kure(kh, (y * .06, .06, -.09), (.055, .15, .17), k); s.kn.append((k, y)); Boru(gm, .014, s.kok, 5).nokta([(y * .08, -.02, .08), (y * .08, -.02, .05), (y * .08, -.03, .02), (y * .08, -.07, .01), (y * .08, -.12, .005)])
        s.ky = kutu(kh, (0, .33, -.02), (.13, .28, .04), s.g, (.45, 0, 0), .015); s.tp = [kure(kh, (dx, -.02, .29), (.02, .02, .07), s.g, (0, dx * 8, 0), 12) for dx in (-.03, 0, .03)]
    def oynat(s, t, yer, don=0., uc=0., gaga=0., egim=0., goz=1., yat=0.):
        s.kok.location = yer; s.kok.rotation_euler = (0, 0, don); s.g.rotation_euler = (egim, yat, 0)
        for k, y in s.kn: k.rotation_euler = (0, -y * uc * (1.0 + .95 * sin(t * 34)), 0)
        for e in s.gz: e.scale = (1, 1, max(.1, goz))
        s.ga[0].rotation_euler.x = pi / 2 - .02 - .35 * gaga; s.ga[1].rotation_euler.x = pi / 2 + .02 + .35 * gaga

class Tavsancik:
    """Obur, iyi kalpli tavşan"""
    def __init__(s, yer=(0, 0, 0), olcek=.72, don=0.):
        s.kok = bos(None, yer, olcek, (0, 0, don)); k = malz('kece', '#b88a66', olcek=1.2); kr = malz('kece', '#fff1dc', olcek=1.2); p = malz('kece', '#ffa3ad', olcek=1.2); s.kr = k
        kure(k, (0, 0, .48), (.40, .35, .48), s.kok); kure(kr, (0, -.11, .46), (.29, .27, .36), s.kok); kure(kr, (0, .36, .28), .14, s.kok, ince=20)
        for y in (-1, 1): kure(k, (y * .24, -.24, .09), (.15, .27, .10), s.kok)
        s.b = bos(s.kok, (0, -.02, 1.22)); R = (.47, .43, .42); kure(k, (0, 0, 0), R, s.b, ince=48); [kure(kr, (y * .10, -.355, -.13), (.145, .11, .11), s.b) for y in (-1, 1)]; s.yuz = Yuz(s.b, R, cizgi='#3a2320', yanak='#ff8f8f', goz_yer=(.42, .16), goz_r=.135, agiz=(-.62, .22), kalin=.022, agiz_renk='#8f3440', agiz_kalin=.018, yanak_dus=.34)
        s.brn = kure(malz('kil', '#ff6f86'), (0, -.455, -.055), (.055, .04, .042), s.b, ince=20); s.dis = kutu(malz('parlak', '#ffffff'), (0, -.445, -.255), (.105, .03, .10), s.b, (.1, 0, 0), .02)
        s.yuva = bos(s.b, (0, -.44, -.055)); s.kl = {y: (Boru(k, .105, s.b, 13), Boru(p, .055, s.b, 13)) for y in (-1, 1)}; s.kol = {y: (Boru(k, .085, s.kok, 9), kure(kr, olcek=(.105, .10, .11), ebeveyn=s.kok, ince=20)) for y in (-1, 1)}; s.eller(); s.kulak(0)
    def eller(s, sol=(-.34, -.36, .52), sag=(.34, -.36, .52)):
        for y, h in ((-1, sol), (1, sag)): b, e = s.kol[y]; o = Vector((y * .30, -.04, .76)); h = Vector(h); b.yay(o, (o + h) / 2 + Vector((y * .12, 0, -.05)), h); e.location = h
    def kulak(s, t, dik=1., sal=.05):
        for y in (-1, 1):
            K = []; a = .12 * y + sal * sin(t * 6 + y); x, z = y * .17, .30; q = (1 - dik)
            for i in range(13): K.append((x, .03 + .10 * q * i / 12, z)); x += .075 * sin(a); z += .075 * cos(a); a += y * q * .26
            r = [.75 + .55 * sin(pi * min(1, .1 + i / 13)) for i in range(13)]; s.kl[y][0].nokta(K, r); s.kl[y][1].nokta([(q_[0], q_[1] - .065 * r[i], q_[2]) for i, q_ in enumerate(K)], [.9 * v for v in r])
    def poz(s, bas=(0, 0, 0), **k): s.b.rotation_euler = bas; s.yuz.ayar(**k)

# ------------------------------------------------------------ mekân
def yer_z(x, y): return -2.2 * yum(1.9, 7.0, x) * (1 if y < 6 else 1) + .10 * sin(x * .9 + 1) * cos(y * .7) * min(1, abs(x) / 3 + abs(y) / 5) + .22 * max(0, y - 3.5) ** .9 * .55 + .35 * max(0, -x - 4) ** 1.1 * .3
def cam(tohum, yer, olcek=1.):
    """Karlı keçe çam"""
    a = ('cam', tohum % 3)
    if a not in atolye._bl:
        L = []; r = random.Random(tohum % 3)
        for i in range(4):
            z = .55 + i * .72; q = 1.25 - i * .27; L.append((q, z, r.uniform(0, 6)))
        atolye._bl[a] = [([(q * .3, z + .02), (q, z), (q * .97, z + .10), (q * .55, z + .55), (.04, z + 1.15)], [(q * .985, z + .075), (q * 1.0, z + .12), (q * .84, z + .30), (q * .52, z + .64), (0, z + 1.21)], d) for q, z, d in L]
    g = bos(None, yer, olcek, (0, 0, tohum)); koni(malz('tahta', '#8a5a36'), (0, 0, -.3), .17, .14, 1.1, g, n=16)
    for i, (A, K, d) in enumerate(atolye._bl[a]): cevir(A, malz('kece', '#2f8f74', olcek=.5), g, 40, .07, 9, don=(0, 0, d)); cevir(K, kar_malz(), g, 40, .09, 9, don=(0, 0, d))
    return g
def ev(yer, olcek=1., don=0.):
    g = bos(None, yer, olcek, (0, 0, don)); d = malz('tahta', '#b9704a', yon='Z'); kutu(d, (0, 0, .9), (2.6, 2.2, 1.9), g); [ag([(-1.3, y, 1.8), (1.3, y, 1.8), (0, y, 3.0)], [(0, 1, 2)], d, g, False) for y in (-1.09, 1.09)]
    for s in (-1, 1): kutu(kar_malz(), (s * .80, 0, 2.43), (2.1, 2.9, .26), g, (0, s * .745, 0), .12)
    kutu(malz('kil', '#a34a3c'), (.8, .3, 3.0), (.42, .42, 1.1), g); kutu(kar_malz(), (.8, .3, 3.58), (.52, .52, .16), g, pah=.06); kutu(malz('kil', '#2f7de0'), (.55, -1.12, .7), (.7, .08, 1.35), g)
    kutu(malz('kil', '#fff4e2'), (-.55, -1.12, 1.1), (.86, .08, .86), g); kutu(malz('isik', '#ffc65c', guc=2.2), (-.55, -1.15, 1.1), (.68, .06, .68), g); [kutu(malz('kil', '#fff4e2'), (-.55, -1.19, 1.1), b, g, pah=.01) for b in ((.06, .03, .7), (.7, .03, .06))]
    return g
def kasa(yer, don=.25):
    """Eski oyuncak sandığı"""
    g = bos(None, yer, 1, (0, 0, don)); m = malz('tahta', '#c98a4a', olcek=1.2, yon='X')
    for y in (-1, 1):
        for z in (.14, .38, .62): kutu(m, (0, y * .42, z), (1.15, .07, .20), g, pah=.02); kutu(m, (y * .56, 0, z), (.07, .84, .20), g, pah=.02)
    kutu(m, (0, 0, .05), (1.1, .8, .06), g); [kutu(malz('tahta', '#a96c3a'), (x * .56, y * .42, .38), (.12, .12, .82), g, pah=.02) for x in (-1, 1) for y in (-1, 1)]
    kure(malz('kil', '#4fb8a8'), (.25, .1, .62), .27, g); kure(malz('kil', '#ffd05c'), (-.25, .15, .60), .22, g); yildiz(malz('kil', '#a06bff'), (.0, -.12, .74), .22, g, (.3, .2, 0)); return g
def direk(yer):
    """Kuşun tünediği çit direği"""
    m = malz('tahta', '#a9714a', yon='Z'); x, y, z = yer; kutu(m, (x, y, z / 2 - .2), (.26, .26, z + .4 - .08), pah=.05); kure(kar_malz(), (x, y, z - .05), (.21, .21, .09)); return Vector((x, y, z + .02))
def tepe(yakin=True, tohum=1):
    """Bütün planların geçtiği karlı tepe"""
    gok('#2f7fe0', '#8cc8fb', '#ffe2c0', .85); nx, ny = 150, 100; X, Y = np.linspace(-26, 34, nx), np.linspace(-9, 34, ny)
    V = [(x, y, yer_z(x, y)) for y in Y for x in X]; ag(V, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], kar_malz('#eef4ff', .35))
    isik('SUN', (0, 0, 20), 3.6, '#ffe0b0', .05).rotation_euler = (.86, .10, -.72); isik('AREA', (-6, -9, 6), 260, '#bcd8ff', 6, (0, 0, 1.5))
    r = random.Random(tohum); P = [(-4.6, 4.2, 1.25), (-7.2, 6.5, 1.5), (-2.4, 8.2, 1.3), (3.8, 6.4, 1.2), (6.6, 9.5, 1.5), (10.5, 5.2, 1.3), (13.5, 8.5, 1.6), (-10.5, 9.5, 1.7), (1.4, 12.5, 1.5), (-6, 13, 1.6), (9.5, 14, 1.7), (17, 13, 1.8), (-14, 15, 1.9), (4.6, 17, 1.7), (-10, 19, 1.9), (14, 20, 2), (21, 18, 2.1), (-1.5, 20, 1.9)]
    for i, (x, y, q) in enumerate(P): cam(i, (x, y, yer_z(x, y) - .1), q)
    ev((-5.0, 17, yer_z(-5, 17)), 1.5, .25)
    for i, (x, q) in enumerate(((-24, 13), (-9, 17), (7, 14), (22, 19), (36, 14))): cevir([(q * 1.15, -2), (q * .8, q * .25), (q * .42, q * .62), (q * .16, q * .86), (0, q * .95)], malz('kece', '#8fb2e8', olcek=.05), None, 40, .09, 7, yer=(x, 48 + 3 * (i % 2), -2)); cevir([(q * .44, q * .61), (q * .34, q * .70), (q * .165, q * .88), (0, q * .975)], kar_malz(), None, 40, .11, 7, yer=(x, 48 + 3 * (i % 2), -2))
    for i in range(7): bulut(i, (-26 + 9 * i, 38 + (i * 5) % 7, 13 + (i * 3) % 5), 2.6, '#ffffff', .25, i)
class KarYagisi:
    def __init__(s, n=70, tohum=3): r = random.Random(tohum); s.L = [(kure(kar_malz(isik=.25), olcek=r.uniform(.018, .04), ince=8), r.uniform(-6, 10), r.uniform(-4.5, 5), r.uniform(0, 7), r.uniform(.35, .7), r.uniform(0, 6)) for _ in range(n)]
    def oynat(s, t):
        for o, x, y, z, h, f in s.L: o.location = (x + .3 * sin(t * .8 + f), y, (z - t * h) % 7 - 2.2 + (1.5 if x < 3 else 0))
class Puf:
    """Kar tanesi/parça patlaması"""
    def __init__(s, n=24, renk=None, boy=(.05, .13), tohum=1, guc=2.2): r = random.Random(tohum); s.g = guc; s.L = [(kure(renk[i % len(renk)] if renk else kar_malz(), olcek=.001, ince=12), r.uniform(0, 2 * pi), r.uniform(.3, 1.), r.uniform(.4, 1.3), r.uniform(*boy)) for i in range(n)]
    def oynat(s, x, yer, yer_dik=False):
        """x: patlamadan bu yana geçen saniye"""
        for o, a, w, u, b in s.L:
            k = 0 if x <= 0 or x > 1.1 else b * (1 - x / 1.1) ** .6; o.scale = (max(k, .0001),) * 3; d = s.g * w * (1 - math.exp(-3 * max(x, 0))) / 3 * 1.6; o.location = Vector(yer) + Vector((d * cos(a), -.25 * d if yer_dik else d * sin(a) * .7, (d * sin(a) if yer_dik else s.g * u * max(x, 0)) - 2.4 * max(x, 0) ** 2))
def yuva_delik(yer):
    """Tavşan yuvası: koyu ağız + kardan halka"""
    x, y, z = yer; kure(malz('kil', '#3d3350'), (x, y, z - .02), (.62, .5, .07)); r = random.Random(2)
    for i in range(16): a = i * pi / 8; kure(kar_malz(), (x + .72 * cos(a), y + .58 * sin(a), z + .02), (r.uniform(.2, .27), .22, r.uniform(.13, .2)), ince=24)
