"""Üşüyen Ay: planlar. Her plan sahneyi kurar ve t (saniye) alan bir poz fonksiyonu döndürür."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'motor', 'b3d'))
from atolye import *

# (ad, süre sn, açılış karartma, kapanış karartma); 1 ölçü = 2 sn (3/4, 90 bpm)
PLANLAR = [('oda', 10, 1.5, 0), ('hapsu', 10, 0, 0), ('fikir', 10, 0, 0), ('kutu', 12, 0, .5), ('bulutlar', 10, .4, 0), ('balina', 14, 0, 0),
           ('seker', 12, 0, 0), ('varis', 12, 0, 0), ('saril', 14, 0, 0), ('uyku', 12, 0, .6), ('donus', 16, .6, 2.5)]
V3 = Vector

def kapat(t, *anlar):
    """göz kırpma: verilen anlarda kısa süre 0"""
    return 0 if any(a <= t < a + .17 for a in anlar) else 1

# ---------------------------------------------------------------- oda
def oda():
    r = random.Random(3); gok(guc=.35)
    for i in range(13):
        kutu(malz('tahta', ['#b9794a', '#c98a58', '#a96c40', '#c08250'][r.randrange(4)], olcek=.8, yon='Y'), (0, -6.6 + .78 * i, -.06), (15, .765, .12), pah=.015)
    dv = kagit_duvar(); X0, X1, Z0, Z1 = .7, 3.5, 1.55, 4.25
    for x0, x1, z0, z1 in ((-7.5, X0, 0, 6.2), (X1, 7.5, 0, 6.2), (X0, X1, 0, Z0), (X0, X1, Z1, 6.2)):
        K = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
        ag([(q, 3, w) for q, w in K], [(0, 1, 2, 3)], dv, puruzsuz=False, uv=[(q * .42, w * .42) for q, w in K]).modifiers.new('k', 'SOLIDIFY').thickness = .25
    ag([(-7, -7, 0), (-7, 3, 0), (-7, 3, 6.2), (-7, -7, 6.2)], [(0, 1, 2, 3)], dv, puruzsuz=False, uv=[(0, 0), (4, 0), (4, 2.6), (0, 2.6)])
    ag([(7, -7, 0), (7, 3, 0), (7, 3, 6.2), (7, -7, 6.2)], [(0, 3, 2, 1)], dv, puruzsuz=False, uv=[(0, 0), (4, 0), (4, 2.6), (0, 2.6)])
    bz = malz('kil', '#fff4e2'); xc, zc = (X0 + X1) / 2, (Z0 + Z1) / 2
    kutu(bz, (xc, 2.95, Z1 + .08), (3.2, .4, .2)); kutu(bz, (xc, 2.8, Z0 - .06), (3.3, .75, .16)); kutu(bz, (0, 2.93, .16), (15, .14, .34))
    for x in (X0 - .08, X1 + .08): kutu(bz, (x, 2.95, zc), (.2, .4, 2.8))
    pm = malz('kece', '#f2a65a', olcek=.8)
    for y, x in ((-1, X0 - .35), (1, X1 + .35)):
        Kumas(pm, 60, 12, .04).bicim(lambda U, V: (x + (U - .5) * (1.05 - .35 * np.sin(pi * np.clip(V * 1.2, 0, 1)) ** 2) + y * .12 * np.sin(pi * V), 2.62 + .09 * np.sin(U * 40), Z1 + .35 - V * 3.5))
    Boru(malz('tahta', '#8a5a2b'), .05).nokta([(X0 - 1.2 + 5.2 * i / 8, 2.62, Z1 + .38) for i in range(9)])
    # duvardaki çizimler: filmde göreceğimiz her şey
    for tur, x, z, q, a in (('balina', -4.6, 3.75, 1.25, .05), ('donut', -2.95, 4.1, 1.05, -.07), ('roket', -1.35, 3.6, 1.15, .04), ('ay', -3.1, 2.95, .95, .06)):
        g = bos(None, (x, 2.84, z), 1, (0, a, 0)); w, h = q * .65, q * .5
        ag([(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], [(0, 1, 2, 3)], cizim(tur), g, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        for y in (-1, 1): kutu(malz('kece', ['#58c9b4', '#ff6f91'][y > 0]), (y * w * .9, -.02, h * .95), (.26, .015, .1), g, (0, y * .7, 0), .004)
    P = [(-6.8 + 7.2 * u, 2.7, 5.2 - .5 * abs(sin(u * pi * 3))) for u in np.linspace(0, 1, 40)]; Boru(malz('kil', '#2f3a66'), .015, None, 40, False).nokta(P)
    for i, p in enumerate(P[1::3]): kure(malz('isik', ['#ffcf6a', '#ff9d7d', '#ffe9a0', '#8fe9ff'][i % 4], guc=9.), (p[0], p[1] - .02, p[2] - .09), .075, ince=16)
    for i, (q, c) in enumerate(((2.3, '#f2738c'), (1.85, '#ffe2b8'), (1.4, '#4fb8a8'), (.9, '#ffd05c'))):
        koni(malz('kece', c, olcek=.7), (1.2, -.9, .001 + .012 * i), q, q - .02, .025, n=64)
    # yatak: başlık solda
    ah = malz('tahta', '#d99a5b', olcek=.9, yon='Z')
    kutu(ah, (-5.35, 1.6, 1.05), (.22, 2.5, 2.1), pah=.1); kutu(ah, (-1.05, 1.6, .6), (.2, 2.5, 1.2), pah=.09); kutu(ah, (-3.2, .42, .48), (4.2, .16, .42), pah=.05)
    for y in (.45, 2.75): kure(malz('parlak', '#ffcf5c'), (-5.35, y, 2.2), .17); kure(malz('parlak', '#ffcf5c'), (-1.05, y, 1.28), .14)
    kutu(malz('kece', '#f5f0ff', olcek=.6), (-3.2, 1.6, .78), (4.05, 2.2, .5), pah=.16)
    kure(malz('kece', '#ffffff', olcek=.6), (-4.7, 1.55, 1.15), (.45, .85, .22), don=(0, .25, 0))
    # oyuncaklar
    for x, yy, z, c, a in ((-.2, 1.9, .2, '#ff6f91', .2), (.28, 1.95, .2, '#4a9bff', -.1), (.03, 1.92, .6, '#ffd05c', .4)): kutu(malz('kil', c), (x, yy, z), (.4, .4, .4), don=(0, 0, a), pah=.05)
    for i, (q, c) in enumerate(((.42, '#e5484d'), (.35, '#ff9d3d'), (.28, '#ffd05c'), (.21, '#58c9b4'))):
        bpy.ops.mesh.primitive_torus_add(major_radius=q * .68, minor_radius=.095, location=(4.55, 1.2, .1 + .18 * i)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(malz('kil', c))
    kure(malz('kil', '#a06bff'), (4.55, 1.2, .88), .14); kure(malz('kil', '#ff5c5c'), (3.6, -.3, .34), .34); kure(malz('kil', '#fff4e2'), (3.6, -.3, .34), (.345, .12, .345), don=(0, .5, .4))
    # mantar gece lambası
    kutu(ah, (-6.2, 1.9, .55), (.95, 1.0, 1.1), pah=.07); koni(malz('kil', '#fff4e2'), (-6.2, 1.8, 1.1), .16, .12, .42); kure(malz('isik', '#ff8a5c', guc=5.), (-6.2, 1.8, 1.55), (.4, .4, .27))
    for a in range(6): kure(malz('isik', '#fff1d6', guc=5.), (-6.2 + .3 * sin(a * 1.05), 1.8 - .3 * cos(a * 1.05), 1.66), .055, ince=12)
    isik('POINT', (-6.0, .9, 2.3), 130, '#ffa45c', .5); isik('AREA', (xc, 5.5, 5.2), 420, '#9fc0ff', 2.5, (xc - .8, -1.5, 0)); isik('AREA', (-1, -6.5, 5.5), 420, '#ffcf9e', 5, (-.8, 1.5, 1)); isik('POINT', (-2.6, -1.2, 3.6), 70, '#ffc07a', .6)
    bulut(1, (xc - 1.8, 9, 1.0), .9); bulut(2, (xc + 2.4, 10, .8), 1.1)
    return xc, zc

def yatak_ortu(m, x0=-3.75, tepe=.5):
    k = Kumas(m, 80, 60, .06)
    def b(U, V):
        x = x0 + U * (-1.25 - x0); L = V * 2.95; ken = np.clip((.55 - L) / .5, 0, 1.1); y = .42 + np.maximum(0, L - .5) - .12 * np.sin(np.clip((.62 - L) / .2, 0, 1) * pi / 2)
        g = tepe * np.exp(-((y - 1.6) / .42) ** 2) * np.clip((-1.35 - x) / .5, 0, 1) * (1 - .35 * U)
        pf = .05 * np.abs(np.sin(pi * U * 7) * np.sin(pi * V * 5)) ** .5; return x, y + .03 * np.sin(U * 30) * ken, 1.07 + g + pf - ken * .55
    k.bicim(b); return k

def pencere_yildizlari(xc): return AsiliYildizlar([(xc - 2.3, 11, 6), (xc + 2.6, 12, 6.3), (xc - 2.0, 12, 3.6), (xc + 2.3, 11, 3.7), (xc + 1., 12, 7.2), (xc - .8, 12, 7.0)], (.18, .32))

def p_oda():
    xc, zc = oda(); ay = Ay((xc + .95, 12, 3.95), 1.55, ince=False); st = pencere_yildizlari(xc); ay.soguk(1)
    yatak_ortu(kirkyama_malz(), -4.0, .42); a = Ada(None, (-4.0, 1.6, .95), (0, 0, .45)); tv = Tavsan(None, (-3.35, .95, 1.12), .95, (0, 0, .5))
    k = Kamera(28, 4); isik('AREA', (xc, 7, 7), 500, '#ffe3b0', 3, (xc, 12, 4.6))
    def poz(t):
        ay.kok.location.x = xc + .95 + sin(t * 42) * .03; ay.sar(t); ay.yuz.ayar(goz=.75, gul=-.7, kas=.9, kalk=.2, gen=.8, bak=(-.3, -.4)); st.oynat(t); d = yum(3, 4.2, t); u = yum(4.5, 5.5, t)
        a.eller((-.3, -.38, .3), (.32, -.38, .32))
        a.poz((.05 - .12 * d, -.05 * sin(t), .15 + .55 * d), goz=kapat(t, 1.7, 5.6), gul=kar(.55, -.25, u), kas=.8 * u, kalk=.5 * d, bak=(.5 * d, .3 * d)); tv.oynat(t * .5, .1)
        q = yum(1, 10, t); k.bak((kar(-1.0, -.1, q), kar(-8.6, -5.9, q), kar(3.1, 2.9, q)), (kar(-.9, .0, q), 2, kar(2.35, 2.7, q)), (kar(-3.5, -1.5, q), 1.9, 2))
    return poz

# ---------------------------------------------------------------- gökyüzü
def gece_isigi(h=(0, 0, 0)):
    isik('AREA', (-7, -9, 8), 1500, '#ffd9a6', 6, h); isik('AREA', (9, 4, 5), 1300, '#6f8bff', 5, h); isik('AREA', (-9, 6, -2), 700, '#ff7ab8', 6, h)
def yildiz_yerleri(n, tohum, x=(-9, 9), y=(3, 11), z=(-4, 6), bosluk=2.3):
    r = random.Random(tohum); L = []
    for _ in range(4000):
        p = (r.uniform(*x), r.uniform(*y), r.uniform(*z))
        if math.hypot(p[0], p[2]) > bosluk and all((V3(p) - V3(q)).length > .9 for q in L): L.append(p)
        if len(L) == n: break
    return L

def p_hapsu():
    gok(guc=.6); gece_isigi(); ay = Ay((0, 0, 0), 1.6); ay.soguk(1); st = AsiliYildizlar(yildiz_yerleri(26, 4, (-6, 6), (.5, 5), (-2.2, 3.6)), (.16, .34)); k = Kamera(38, 3.5)
    B = [bulut(i, (-6 + 2.6 * i, 1.5 + (i % 3), -3.1 - .3 * (i % 2)), 1.25, don=i) for i in range(6)]; r = random.Random(1); H = 6.6
    toz = [((yildiz if i % 3 == 0 else kure)(malz('isik', ['#dff4ff', '#ffe9a0', '#a9dcff'][i % 3], guc=2.6), olcek=.001), V3((r.gauss(0, .75), -r.uniform(.5, 1.6), r.gauss(-.12, .45))), r.uniform(.03, .075)) for i in range(110)]
    def poz(t):
        al = yum(4.3, 6.35, t) * (1 - yum(H - .05, H + .05, t)); pat = yum(H - .06, H + .05, t) * (1 - yum(H + .35, H + 1.1, t)); son = yum(H + .9, H + 1.6, t); tit = sin(t * 42) * .022 * (1 - al) * (1 - pat)
        ay.kok.location = (tit, .22 * al - .5 * pat, .10 * al); ay.kok.rotation_euler = (-.26 * al + .34 * pat, 0, .03 * sin(t * 1.3))
        s = 1.6 * (1 + .05 * al); ay.kok.scale = (s * (1 + .06 * pat), s, s * (1 - .05 * pat)); ay.sar(t, .55 * al + .7 * pat); kir = .85 * kapat(t, 1.6, 3.2)
        ay.yuz.ayar(goz=.05 if pat > .2 else kar(kar(kir, .3, al), .7, son), gul=kar(-.75, -.3, al), ac=max(.55 * al, 1.0 * pat), gen=kar(.9, .6, al) + .75 * pat, kas=1 - .8 * pat, kalk=.2 + .5 * al,
                    bak=(.25 * sin(t * .9) * (1 - al), -.2 + .5 * al - .5 * son), kapali_ters=pat > .2)
        st.oynat(t, lambda i, p: 1 - yum(H + .12 + p.length * .11, H + .35 + p.length * .11, t))
        for o, _, q, f in st.L: h = H + .05 + q.length * .1; d = darbe(h, h + .9, t); o.location = q + q.normalized() * .35 * d; o.rotation_euler.x = 1.6 * d
        x = t - H
        for o, v, q in toz:
            o.scale = (max(.0001, q * yum(0, .1, x) * (1 - yum(1.0, 2.8, x))),) * 3
            if x > 0: o.location = V3((0, -2.1, -.45)) + v * (1 - math.exp(-2.2 * x)) * 2.27 + V3((0, 0, -.12 * x * x)); o.rotation_euler = (x * 4, v.x * 5, 0)
        for i, b in enumerate(B): b.location.x = -6 + 2.6 * i + .06 * t
        sr = .06 * pat; k.bak((kar(-.9, .25, yum(0, 7, t)) + sr * sin(t * 50), kar(-9.6, -7.6, yum(0, 6, t)) - 1.4 * yum(H, H + 1.2, t), .35 + sr * cos(t * 43)), (0, 0, .15), (0, -1.6, 0))
    return poz

def p_fikir():
    xc, zc = oda(); o = Kumas(kirkyama_malz(), 60, 44, .05); A0 = .28; a = Ada(None, (-3.3, 1.5, .95), (0, 0, A0), bacak='otur'); tv = Tavsan(None, (-2.35, 1.35, 1.03), .95, (0, 0, .1)); k = Kamera(42, 2.6)
    isik('AREA', (-1.2, -2.6, 3.4), 60, '#ffd9b0', 1.5, (-3.2, 1.4, 1.8)); yl = [yildiz(malz('isik', '#ffe27a', guc=5.), olcek=.001) for _ in range(9)]
    def poz(t):
        ir = darbe(.35, 1.3, t); bk = yum(2.2, 2.9, t); kald = yum(4.2, 5.4, t); at = yum(7.0, 7.9, t); se = yum(5.6, 6.0, t); zp = yum(7.9, 8.1, t)
        hl = V3((-.34, -.44, .3)).lerp(V3((-.62, -.42, .62)), kald).lerp(V3((-.3, -.1, 1.0)), at); hr = V3((.34, -.44, .3)).lerp(V3((.62, -.42, .62)), kald).lerp(V3((.3, -.1, 1.0)), at)
        hl.z += .03 * sin(t * 5) * se; hr.z += .03 * sin(t * 5 + 1) * se; a.eller(hl, hr)
        def f(U, V):   # iki elde tutulan battaniye, sonra sırta atılıp pelerin olur
            x = (U - .5) * (hr[0] - hl[0] + .22) * (1 + V * .55); y0 = hl[1] - .13 - .30 * V + .03 * np.sin(U * 20) * V
            z0 = hl[2] + (hr[2] - hl[2]) * U - .10 * np.sin(pi * U) * (1 - V) - V * kar(.75, .95, kald) * kar(.55, .7, kald) * (1 - .3 * V); z0 = np.maximum(z0, .40 - .28 * np.clip(np.abs(U - .5) * 2.6 - .45, 0, 1) + .02 * np.sin(9 * U))
            x1 = (U - .5) * (.6 + V); y1 = .30 + V * .32; z1 = .92 - V; yuk = at * (1 - at) * 4
            X = x + (x1 - x) * at; Y = y0 + (y1 - y0) * at; Z = z0 + (z1 - z0) * at + yuk * (.9 + .3 * V); c, s = cos(A0), sin(A0)
            return X * c - Y * s - 3.3, X * s + Y * c + 1.5, np.maximum(Z + .95, 1.09)
        o.bicim(f); a.kok.location.z = .95 + .07 * abs(sin((t - 7.9) * 6)) * zp + .1 * ir
        a.poz((-.12 * ir + .25 * bk * (1 - kald) - .06 * se, .06 * sin(t * 2) * se, .45 * (1 - bk) - .1 * bk), goz=kapat(t, 3.2, 6.75) * (1 + .15 * ir), gul=kar(kar(-.3, -.75, bk), 1., se),
              ac=max(.5 * ir, .4 * se * (1 - yum(6.6, 6.9, t)), .45 * zp), gen=.62 - .1 * ir + .5 * se, kas=.7 * (1 - se), kalk=ir + .8 * se + .2, bak=(.5 * (1 - bk), .2 - .9 * bk * (1 - se)))
        tv.oynat(t * (1 + se), .15 + .2 * ir, .1 * se); tv.kok.location.z = 1.03 + .16 * abs(sin((t - 7.7) * 6)) * yum(7.7, 7.9, t)
        for i, y in enumerate(yl):
            q = sik((t - 5.6 - .05 * i) / 1.5); an = (i * .7 - .4) * 1.05; y.location = (-3.25 + (.75 + .4 * q) * cos(an), 1.0, 2.55 + (.55 + .35 * q) * sin(an)); y.scale = (max(.0001, .1 * sin(pi * q)),) * 3; y.rotation_euler = (0, t * 2 + i, 0)
        q = yum(0, 9, t); k.bak((kar(-2.3, -2.7, q), kar(-3.9, -3.3, q), 2.35), (kar(-2.95, -3.0, q), 1.4, 1.98), (-3.25, 1.05, 2.2))
    return poz

def p_kutu():
    xc, zc = oda(); R = Roket(kirkyama_malz(), None, (1.2, -.6, .05), 1., (0, 0, .35)); ay = Ay((xc + .2, 13, 5.4), 1.5, ince=False); ay.soguk(1); k = Kamera(27, 4)
    isik('AREA', (xc, 7, 7.5), 500, '#ffe3b0', 3, (xc, 13, 5)); isik('AREA', (3.5, -4, 3), 90, '#ffd9b0', 2, (1.2, -.6, 1)); al = isik('POINT', (1.2, -.2, .3), 0, '#ff9a3d', .3); r = random.Random(5)
    toz = [(kure(malz('pamuk', '#fff0dc'), olcek=.001, ince=16), i * 2.4, r.uniform(.6, 1.2)) for i in range(30)]
    def poz(t):
        kn = [esnek(1.0, 2.2, t), esnek(1.5, 2.7, t)]; bn = esnek(2.4, 3.5, t); mot = yum(4.0, 5.4, t); kal = yum(5.2, 7.0, t); don = yum(6.2, 7.8, t); u = sik((t - 7.7) / 3.2) ** 2; tit = .02 * mot * (1 - yum(6, 7, t))
        for g, y in R.kanat: q = kn[y > 0]; g.scale = (max(.001, q),) * 3; g.rotation_euler.y = -y * (.12 * sin(t * 9) * mot + 1.2 * (1 - q))
        R.burun.scale = (max(.001, bn),) * 3
        p = V3((1.2, -.6, .05 + 1.55 * kal)) * (1 - u) ** 2 + V3((xc, 1.6, 2.15)) * 2 * u * (1 - u) + V3((xc + .05, 11.5, 5.2)) * u * u
        p.x += tit * sin(t * 70); p.z += .06 * sin(t * 3.2) * kal * (1 - u); R.kok.location = p; R.kok.scale = (kar(1, .84, yum(7.2, 8.2, t)),) * 3
        R.kok.rotation_euler = (.10 * sin(t * 2.4) * kal - .2 * u, .07 * sin(t * 2.9) * kal + .02 * sin(t * 60) * mot * (1 - kal), .35 + don * (pi - .47)); R.oynat(t, mot, .15 + .5 * kal, 1.6 + u, 1 - yum(7.6, 8.4, t))
        al.data.energy = 90 * mot * (1 - u); al.location = p + V3((0, 0, -.1)); yk = yum(5.2, 5.8, t); a = R.ada; h = yk * (1 - u)
        a.eller(V3((-.42, -.5, .62)).lerp(V3((-.7, -.15, 1.35 + .08 * sin(t * 8))), h), V3((.42, -.5, .62)).lerp(V3((.7, -.15, 1.35 + .08 * sin(t * 8 + 1))), h))
        d1, d2 = darbe(.7, 1.8, t), darbe(1.5, 2.9, t)
        a.poz((-.1 * yk, .08 * sin(t * 2.2), .35 * d2 - .35 * d1), goz=kapat(t, 3.4), gul=1, ac=max(.35 * darbe(1, 2.4, t), .5 * yk), kalk=.5 + .4 * yk, bak=(-.6 * d1 + .6 * d2, -.4 * darbe(2.3, 3.6, t)))
        ay.sar(t); ay.yuz.ayar(goz=.75, gul=-.6, kas=.9, gen=.8); ay.kok.location.x = xc + .2 + .03 * sin(t * 42); x = sik((t - 5.0) / 2.2)
        for o, an, w in toz: o.location = (1.2 + (.6 + 2.0 * x * w) * cos(an), -.6 + (.6 + 1.7 * x * w) * sin(an), .12 + .3 * x * w); o.scale = (max(.0001, .26 * w * sin(pi * x)),) * 3
        q = yum(0, 5, t); w = yum(5.2, 8.4, t)
        k.bak((kar(.3, .9, q) + .5 * w, kar(-5.6, -6.2, q) - 1.2 * w, kar(1.9, 1.7, q) + .7 * w), (kar(1.05, 1.2, q) + .4 * w, .3 + 1.5 * w, kar(1.1, 1.25, q) + 1.25 * w), tuple(p + V3((0, -.3, .8))) if t < 9.4 else (xc, 5, 3))
    return poz

# ---------------------------------------------------------------- yolculuk
def bulut_denizi(n=70, tohum=2, z=-3.2, x=(-22, 22), y=(-3, 38), renk='#e2dbff'):
    r = random.Random(tohum); L = []
    ag([(-90, -40, z - 1.2), (90, -40, z - 1.2), (90, 140, z - 1.2), (-90, 140, z - 1.2)], [(0, 1, 2, 3)], malz('pamuk', '#a79cf0', isik=.35), puruzsuz=False)
    for i in range(n): yy = y[0] + (y[1] - y[0]) * ((i * .618) % 1); L.append(bulut(i, (r.uniform(*x) * (1 + yy / 45), yy, z + r.uniform(-.9, .1)), r.uniform(1.7, 3.0), renk if i % 3 else '#ffd3e6', don=r.uniform(0, 6)))
    for i in range(26): bulut(i, (-62 + 5 * i, y[1] + 9 + (i * 5) % 9, z - .8), 5.5 + (i * 3) % 4, ['#ffd3e6', '#d9ccff'][i % 2], don=i)
    return L
def yol_isigi(h=(0, 0, 0)): isik('SUN', (6, 14, 12), 2.4, '#ffe2b0', .1, h); isik('AREA', (-6, -9, 6), 800, '#9db4ff', 6, h); isik('AREA', (6, -7, 1), 380, '#ff9fc8', 5, h)

def p_bulutlar():
    gok(guc=.75); yol_isigi(); D = bulut_denizi(80, z=-4.5); Y0 = [b.location.y for b in D]; R = Roket(kirkyama_malz()); ay = Ay((-6, 44, 6.9), 4.0, ince=False); ay.soguk(1)
    isik('AREA', (-7, 28, 14), 3000, '#ffe3b0', 6, (-6, 44, 6.9)); st = AsiliYildizlar(yildiz_yerleri(24, 7, (-24, 24), (26, 40), (3, 22), 6), (.3, .6)); k = Kamera(33, 4)
    kc = [bulut(i + 1, (0, 0, 0), .8, '#ffffff', don=i) for i in range(5)]
    def poz(t):
        for b, y in zip(D, Y0): b.location.y = -7 + (y + 4 + t * 3.2) % 45     # bulutlar geriye akar
        for i, b in enumerate(kc): u = (t * .30 + i * .2) % 1; b.location = ((-1) ** i * (3.6 + i * .35), -9 + 32 * u, -1.2 + .7 * i - (i % 2)); b.scale = (max(.001, .8 * min(1, 5 * u)),) * 3
        R.kok.location = (.9 * sin(t * .9), 0, .35 * sin(t * 1.5)); R.kok.rotation_euler = (.08 * sin(t * 1.5 + 1), .22 * sin(t * .9 + 1.2), .25 + .18 * cos(t * .9)); R.oynat(t, 1, 1)
        for g, y in R.kanat: g.rotation_euler.y = -y * (.18 * sin(t * 5) + .05)
        a = R.ada; h = yum(2.2, 3.0, t) * (1 - yum(7.6, 8.3, t))
        a.eller(V3((-.42, -.5, .62)).lerp(V3((-.95, -.05, .95 + .12 * sin(t * 5))), h), V3((.42, -.5, .62)).lerp(V3((.95, -.05, .95 + .12 * sin(t * 5 + .4))), h))
        a.poz((-.08 - .12 * h, .1 * sin(t * 1.8), -.2 + .12 * sin(t)), goz=0 if 4.2 < t < 5.4 else kapat(t, 1.2, 8.6), gul=1, ac=.55 * h, kalk=.6)
        ay.sar(t); ay.yuz.ayar(goz=.7, gul=-.6, kas=.9); ay.kok.location.x = -6 + .06 * sin(t * 42); st.oynat(t, lambda i, p: .08)
        q = yum(0, 10, t); k.bak((kar(3.6, -2.4, q), kar(-6.6, -5.6, q), kar(1.9, 1.1, q)), (kar(-.5, .1, q), 0, .95), (0, -.5, 1.1), .05 * sin(t))
    return poz

def p_balina():
    gok('#0a1144', '#43409f', '#ff9a9e', .8); yol_isigi((0, 4, 0)); bulut_denizi(95, 5, -4.0, (-24, 24), (-5, 48)); B = Balina((0, 7, 0), 1.0, (0, 0, .28)); R = Roket(kirkyama_malz(), None, (0, 0, 0), .62); k = Kamera(27, 5)
    isik('AREA', (-8, -5, 7), 1100, '#ffdcb8', 5, (0, 6, 1)); st = AsiliYildizlar(yildiz_yerleri(22, 9, (-24, 24), (26, 36), (5, 20), 6), (.3, .6)); r = random.Random(2)
    dam = [(kure(malz('pamuk', '#ffffff', isik=.15), olcek=.001, ince=16), r.uniform(-5.5, 5), r.uniform(-1, 1), r.uniform(1.5, 4.5), r.uniform(.1, .34)) for _ in range(60)]
    def poz(t):
        c = yum(.4, 4.6, t); B.kok.location = (5.5 - .75 * t, 7, kar(-7.2, 1.0, c) + .35 * sin(t * .9) * c); B.kok.rotation_euler = (0, .30 * darbe(.6, 5.2, t), .28); B.oynat(t, yum(6.2, 6.8, t) * (1 - yum(11.5, 13, t)))
        for o, dx, y, v, q in dam: s = t - 1.4 - abs(dx) * .12; o.scale = (max(.0001, q * yum(0, .15, s) * (1 - yum(1.4, 2.3, s))),) * 3; o.location = (4.6 + dx, 6 + y * 3.2 - s * .5, -2.6 + max(0, s) * v * 1.35 - 2.2 * max(0, s) ** 2)
        q = yum(0, 13, t); R.kok.location = (kar(2.9, -.2, q) + .3 * sin(t * .8), -2.6 + .3 * sin(t), kar(-1.0, .45, q) + .18 * sin(t * 1.7)); R.kok.rotation_euler = (-.1 * darbe(1.5, 7, t), .12 * sin(t * 1.3), -.95 + .25 * sin(t * .5)); R.oynat(t, 1, .9, 2.6)
        a = R.ada; w = yum(5, 5.6, t); a.eller((-.42, -.5, .62), V3((.42, -.5, .62)).lerp(V3((.75 + .2 * sin(t * 9), -.2, 1.4)), w))
        a.poz((-.1, .08 * sin(t * 2), .55 + .1 * sin(t)), goz=1.1 * kapat(t % 3.1, 1.5), gul=1, ac=.55 * darbe(2, 6, t) + .35 * w, kalk=1, bak=(.3, .2)); st.oynat(t, lambda i, p: .08)
        q = yum(0, 13, t); k.bak((kar(-1.6, -3.0, q), kar(-8.6, -9.4, q), kar(.2, 2.6, q)), (kar(1.6, -1.6, q), 6, kar(-.2, 1.4, q)), R.kok.location + V3((0, 1.5, .5)))
    return poz

def p_seker():
    gok('#141052', '#6a3fae', '#ff9bc4', .85); yol_isigi((0, 6, 0)); isik('AREA', (0, -6, 9), 900, '#ffe6cf', 7, (0, 8, 0)); R = Roket(kirkyama_malz(), None, (0, 0, 0), .62); k = Kamera(27, 5); D = donut((0, 10, 1), 3.4, (0, 0, .2))
    L = [dondurma((-6.6, 13, 0), 1.7, (.1, .3, 0)), dondurma((9.5, 24, 5), 2.1, (.2, -.5, 0)), lolipop((6.2, 8, 2.6), 1.7, (0, -.25, -.35)), lolipop((-8.5, 22, 6.5), 2.6, (0, .3, .2)), kurabiye((6.6, 16, -2.4), 1.8),
         donut((-5.0, 6, 4.6), 1.0, (.5, .2, .6), '#8fe3ff', 60), donut((10, 14, 7), 1.5, (.5, -.2, -.6), '#a8f0d1', 60), kurabiye((-3.8, 3.5, -2.6), .55)]
    YZ = [(o, o.location.copy(), o.rotation_euler.copy()) for o in L]
    for i in range(24): bulut(i, (-20 + 1.75 * i, 16 + (i * 7) % 15, -6.5 + (i % 3) * .5), 2.4, ['#ffd3e6', '#e9e6ff', '#d3f5ff'][i % 3], don=i)
    st = AsiliYildizlar(yildiz_yerleri(26, 12, (-26, 26), (28, 38), (-3, 20), 3), (.35, .7)); ay = Ay((0, 60, 4.2), 3.2, ince=False); ay.soguk(1); isik('AREA', (0, 45, 8), 3000, '#ffe3b0', 6, (0, 60, 4)); r = random.Random(7)
    kon = [(kure(malz('parlak', ['#ffd23f', '#3fb8ff', '#ffffff', '#47c97a', '#ff5c8a'][i % 5]), olcek=.001, ince=12), i * 2.4, r.uniform(.4, 1.3), r.uniform(-.8, .8)) for i in range(60)]
    def yol(t):
        u = yum(0, 7.0, t); y = -3.4 + 13.4 * (t / 7.0) ** 1.25 if t < 7 else 10 + (t - 7) * 2.4 + .55 * (t - 7) ** 2
        return V3((-3.4 * (1 - u) * cos(u * 2.2), y, kar(-.4, 1.0, u) + .3 * sin(t * 1.4) * (1 - yum(5, 6.6, t))))
    def poz(t):
        p = yol(t); d = yol(t + .1) - p; R.kok.location = p; R.kok.rotation_euler = (0, 2 * pi * yum(7.8, 9.8, t) + .18 * sin(t * 1.4), math.atan2(d.x, -d.y)); R.oynat(t, 1, 1, 2.4)
        a = R.ada; h = yum(6.6, 7.1, t); a.eller(V3((-.42, -.5, .62)).lerp(V3((-.7, -.1, 1.4)), h), V3((.42, -.5, .62)).lerp(V3((.7, -.1, 1.4)), h)); a.poz((0, .15 * sin(t * 2), .8 * sin(t * .8) * (1 - h)), gul=1, ac=.5, kalk=.8)
        x = t - 7; e = .07 * math.exp(-max(0, x) * 2) * sin(x * 14) if x > 0 else 0; D.rotation_euler.y = t * .16; D.scale = (3.4 * (1 + e), 3.4, 3.4 * (1 - e))
        for i, (o, l, ro) in enumerate(YZ): o.location = l + V3((0, 0, .3 * sin(t * .9 + i * 1.7))); o.rotation_euler = (ro.x, ro.y + .12 * sin(t * .7 + i), ro.z + (.25 * t if i in (4, 7) else .15 * sin(t * .6 + i)))
        for o, an, w, vy in kon:
            q = 1.5 + (1 - math.exp(-1.6 * max(0, x))) * 2.6 * w; o.scale = (.03, .1, .03) if 0 < x < 3 else (.0001,) * 3
            o.location = (q * cos(an), 9.4 - 1.3 * (q - 1.5) + vy, 1 + q * sin(an) - .35 * max(0, x) ** 2); o.rotation_euler = (t * 5 + an, an, t * 3)
        st.oynat(t, lambda i, p: .08); ay.sar(t); ay.yuz.ayar(goz=.7, gul=-.6, kas=.9); ay.kok.location.x = .05 * sin(t * 42)
        q = yum(0, 7, t); w = yum(7.0, 9.4, t); g = sik((t - 7.0) / 5) ** 1.7   # kamera da donutun deliğinden geçer
        k.bak((kar(kar(-1.6, .5, q), 0, w), kar(kar(-9.6, -3.6, q), 25, g), kar(kar(.9, 1.5, q), 1.05, w) + .8 * yum(10.4, 12, t)), (kar(kar(-.6, 0, q), 0, w), kar(10, 60, w), kar(kar(.9, 1.1, q), 2.6, w)), p, .10 * sin(t * .5))
    return poz

# ---------------------------------------------------------------- Ay ile buluşma
def ay_sahnesi(n=26):
    gok(guc=.65); gece_isigi((0, 0, 1))
    isik('AREA', (0, -10, -1.5), 260, '#ffe2c4', 5, (0, 0, -.5))
    for i in range(10): bulut(i, (-9 + 2.1 * i, 1 + (i * 5) % 7, -4.0 - .5 * (i % 2)), 2.0, don=i, renk=['#e9e6ff', '#ffd9ea'][i % 2])
    return AsiliYildizlar(yildiz_yerleri(n, 21, (-10, 10), (3, 9), (-3, 6.5), 3.3), (.2, .42))

def p_varis():
    st = ay_sahnesi(); m = kirkyama_malz(); ay = Ay((1.3, 0, .3), 2.5); ay.soguk(1); R = Roket(m, None, (0, 0, 0), .5); k = Kamera(33, 4.5); isik('AREA', (-4, -7, 1), 140, '#ffd9b0', 2, (-2, -3, 0)); uc = Kumas(m, 40, 30, .05)
    def poz(t):
        g = yum(0, 3.2, t); p = V3((kar(-6.0, -2.25, g), kar(-5.2, -3.6, g), kar(-2.2, -.35, g) + .1 * sin(t * 2))); R.kok.location = p; R.kok.rotation_euler = (0, .06 * sin(t * 1.8) + .15 * (1 - g), kar(1.3, .8, g)); a = R.ada
        bk = yum(3.0, 3.8, t); ver = yum(5.0, 5.9, t); at = yum(6.3, 7.8, t); kon = yum(7.7, 8.1, t); hap = yum(9.6, 10.2, t); s = yum(10.2, 10.8, t); R.oynat(t, kar(1, .35, g), .15 + .6 * (1 - g), 2); a.pel.o.hide_render = t >= 5.2
        a.eller(V3((-.42, -.5, .62)).lerp(V3((-.3, -.5, 1.05)), ver), V3((.42, -.5, .62)).lerp(V3((.5, -.5, 1.2)), ver * (1 - at)))
        a.poz((-.22 * bk, .12 * bk, .55 * bk), goz=kapat(t, 4.3), gul=kar(kar(.9, -.3, bk), .9, ver) * (1 - s) - .4 * s, kas=.8 * bk * (1 - ver) + .8 * s, kalk=.6, ac=.3 * ver * (1 - at) + .5 * darbe(9.5, 10.5, t), bak=(.3, .5))
        ay.kok.location.x = 1.3 + .03 * sin(t * 42); ay.kok.rotation_euler = (.08 * bk, 0, -.32 * bk); ay.sar(t)
        ay.yuz.ayar(goz=kar(.85, 1.05, darbe(4.2, 9, t)) * kapat(t, 2.3, 6.5), gul=kar(-.75, .35, darbe(5.6, 11.4, t)), kas=.9 - .6 * darbe(5, 11, t), kalk=.2 + .5 * bk, ac=.28 * darbe(4.0, 5.4, t), gen=.85,
                    bak=(-.7 * bk + .7 * darbe(7.9, 9.8, t), -.4 * bk + .95 * kon * (1 - hap) - .2 * hap))
        # battaniye elden Ay'ın alnına uçar ve minicik kalır
        bpy.context.view_layer.update(); el = p + Matrix.Rotation(R.kok.rotation_euler.z, 3, 'Z') @ V3((-.05, -.35, .75)); AM = Matrix.LocRotScale(ay.kok.location, ay.kok.rotation_euler, ay.kok.scale); hd = AM @ V3((-.08, -.99, .50))
        c = el.lerp(hd, at) + V3((0, -1.0, .9)) * 2.8 * at * (1 - at); uc.o.hide_render = t < 5.2; bz = kar(.42, .62, at) * yum(5.1, 5.5, t)
        def f(U, V): x = (U - .5) * bz * 1.3; z = (.5 - V) * bz; return c.x + x, c.y + .05 * np.sin(8 * V + t * 8) * (1 - kon) - .02 + kon * (.32 * x * x + .2 * (z + .1) ** 2 + .015 * np.sin(20 * U) + z * .5), c.z + z
        uc.bicim(f); st.oynat(t, lambda i, p: .03); q = yum(0, 4, t); w = yum(5.5, 8.5, t)
        k.bak((kar(-1.8, -1.2, q) + .9 * w, kar(-12.5, -10.6, q) + 1.1 * w, kar(.6, .2, q) + .3 * w), (kar(-.5, .1, q) + .2 * w, 0, .15 + .15 * w), (-.8, -3.0, 0))
    return poz

def p_saril():
    st = ay_sahnesi(); m = kirkyama_malz(); ay = Ay((0, 0, .4), 2.5, ortu=m); R = Roket(m, None, (0, 0, 0), .5); k = Kamera(36, 4.5); isik('AREA', (-3, -8, 2), 120, '#ffd9b0', 2, (-1, -3, 0)); R.ada.pel.o.hide_render = True; al = isik('POINT', (0, -4.2, -.2), 0, '#ffb070', .8); r = random.Random(4)
    n = 40; Q = [(.062 * 16 * sin(q) ** 3, .062 * (13 * cos(q) - 5 * cos(2 * q) - 2 * cos(3 * q) - cos(4 * q))) for q in np.linspace(0, 2 * pi, n, endpoint=False)]
    V = [(x * s, y, z * s) for s, y in ((.02, -.32), (.5, -.27), (.85, -.15), (1, 0), (.85, .15), (.5, .27), (.02, .32)) for x, z in Q]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(6) for i in range(n)]
    kalp = [(ag(V, F, malz('isik', ['#ff5c7c', '#ff8fa8', '#ffc06a'][i % 3], guc=2.6)), r.random(), r.uniform(-2.8, 2.8), r.uniform(.09, .2)) for i in range(24)]
    def poz(t):
        yk = yum(.2, 2.2, t); sr = yum(2.0, 2.8, t); by = yum(4.2, 8.2, t); by += .03 * sin(pi * by) * sin(t * 6); uz = yum(8.4, 11, t); mut = yum(4.6, 6.4, t); el = yum(9.6, 10.2, t); s2 = sr * (1 - uz)
        p = V3((kar(-2.6, -1.62, yk), kar(-3.9, -2.62, yk), kar(-.6, -.62, yk) + .05 * sin(t * 2))).lerp(V3((-3.15, -3.9, -.35 + .1 * sin(t * 1.6))), uz)
        R.kok.location = p; R.kok.rotation_euler = (0, .05 * sin(t * 2), kar(kar(.9, 2.0, yk), .55, uz)); R.oynat(t, .3, .2, 1.4); a = R.ada
        a.eller(V3((-.42, -.5, .62)).lerp(V3((-.62, -.72, .85)), s2), V3((.42, -.5, .62)).lerp(V3((.62, -.72, .85)), s2).lerp(V3((.72 + .15 * sin(t * 8), -.2, 1.35)), el))
        a.poz((.05 * sr, .15 * s2, -.35 * s2 + .25 * uz), goz=0 if 2.4 < t < 7.6 else 1, gul=1, kalk=.4, ac=.4 * uz)
        ay.kok.rotation_euler = (.05 + .05 * uz, .04 * sin(t * 1.6) * mut, -.25 * (1 - uz)); ay.kok.location.x = .025 * sin(t * 42) * (1 - by); ay.soguk(1 - yum(5, 7.8, t)); ay.sar(t) if by < .05 else ay.tut(yum(.05, .95, by)); ay.isik.default_value = .28 + .35 * mut
        ay.yuz.ayar(goz=0 if 6.6 < t < 8.2 else kar(.85, 1, mut), gul=kar(-.5, 1.1, mut), ac=.35 * darbe(4.2, 6.2, t) + .32 * yum(8.4, 9, t) * (1 - yum(11, 11.6, t)), kas=.8 * (1 - mut), kalk=.3 + .4 * mut, bak=(-.7 * yk * (1 - .4 * uz), -.55 * (1 - uz)))
        ay.ort(max(0., by), t); al.data.energy = 260 * darbe(2.8, 8.6, t); al.location = p + V3((.7, -.8, .4)); go = yum(2.8, 3.6, t) * (1 - yum(11, 12.5, t))
        for o, f, x, q in kalp: v = ((t - 2.8) * .3 + f) % 1; o.location = (p.x * .5 + x + .25 * sin(t * 2 + f * 9), -3.6, -1.6 + 4.8 * v); o.scale = (max(.0001, q * go * sin(pi * v)),) * 3; o.rotation_euler = (0, .3 * sin(t * 2 + f * 7), .5 * sin(t + f * 5))
        st.oynat(t, lambda i, p: max(.03, yum(9.5 + i * .16, 9.9 + i * .16, t))); q = yum(.2, 3, t); w = yum(5, 11, t)
        k.bak((kar(-1.4, -2.2, q) * (1 - w) - .3 * w, kar(-9.5, -7.8, q) - 3.4 * w, .2 + .5 * w), (kar(-.6, -.75, q) * (1 - w), 0, kar(.1, .0, q) + .3 * w), p + V3((.2, -.2, .5)) if t < 6 else (0, -2.7, .3))
    return poz

def p_uyku():
    st = ay_sahnesi(34); m = kirkyama_malz(); ay = Ay((0, 0, .5), 2.5, ortu=m); ay.soguk(0); R = Roket(m, None, (0, 0, 0), .5); R.ada.pel.o.hide_render = True; B = Balina((0, 16, 3), .55)
    isik('AREA', (0, 4, 9), 900, '#cfe0ff', 5, (0, 16, 3)); k = Kamera(34, 5); balon = kure(malz('buz', '#ffffff'), olcek=.001)
    def poz(t):
        es = yum(1.2, 2.2, t) * (1 - yum(3.0, 3.8, t)); uy = yum(3.8, 5.0, t); nf = sin((t - 5) * pi / 2) * uy
        ay.kok.scale = (2.5 * (1 + .012 * nf),) * 3; ay.kok.rotation_euler = (-.12 * es + .06 * uy, .07 * uy + .02 * nf, 0); ay.ort(1, t); ay.tut(1); ay.isik.default_value = kar(.63, .5, uy)
        ay.yuz.ayar(goz=kar(1, .55, yum(.4, 1.2, t)) * (1 - es) * (1 - uy) * (1 if t < 3.8 else .8), gul=.9, ac=.75 * es + .10 * uy * (.5 + .5 * nf), gen=kar(1, .7, es) - .4 * uy, kalk=.3 + .5 * es - .3 * uy)
        q = (.5 + .5 * nf) * uy; balon.scale = (.02 + .30 * q,) * 3 if uy > .3 else (.0001,) * 3; balon.location = Matrix.LocRotScale(ay.kok.location, ay.kok.rotation_euler, ay.kok.scale) @ V3((.10, -1.16 - .10 * q, -.09))
        B.oynat(t * .8, 0); B.kok.location = (11 - 1.75 * t, 16, 4.4 + .4 * sin(t * .7)); g = yum(6, 11.5, t); w = yum(4.2, 4.8, t) * (1 - yum(6.6, 7.2, t))
        R.kok.location = V3((-3.15, -3.9, -.35 + .1 * sin(t * 1.6))).lerp(V3((-9.5, -5.2, -3.2)), g * g); R.kok.rotation_euler = (0, .05 * sin(t * 2), kar(.55, -1.2, yum(5.4, 7.2, t))); R.oynat(t, .3 + .7 * yum(5.5, 6.5, t), .2 + .6 * g, 2); a = R.ada
        a.eller((-.42, -.5, .62), V3((.42, -.5, .62)).lerp(V3((.75 + .18 * sin(t * 8), -.2, 1.35)), w)); a.poz((0, .1 * sin(t * 1.5), .3), goz=kapat(t, 3.1), gul=1, kalk=.4)
        st.oynat(t, lambda i, p: 1 if i < 26 else yum(5 + (i - 26) * .4, 5.5 + (i - 26) * .4, t)); q = yum(0, 11, t); k.bak((-.3 * (1 - q), kar(-11.2, -13, q), kar(.7, 1.1, q)), (0, 0, kar(.3, .7, q)), (0, -2.6, .4))
    return poz

def p_donus():
    xc, zc = oda(); m = kirkyama_malz(); R = Roket(m, None, (1.5, -.5, .05), .95, (0, 0, .3)); R.oynat(0, 0, 0)
    for o in list(R.ada.kok.children_recursive) + list(R.tav.kok.children_recursive) + [q[0] for q in R.iz]: o.hide_render = True
    ay = Ay((xc + .1, 12, 4.75), 1.55, ortu=m, ince=False); ay.soguk(0); ay.ort(1); ay.tut(1); ay.isik.default_value = .5; isik('AREA', (xc, 7, 7), 450, '#ffe3b0', 3, (xc, 12, 4.6)); st = pencere_yildizlari(xc)
    a = Ada(None, (-3.0, 1.4, 1.36), (0, -pi / 2 + .10, 0), bacak=True); tv = Tavsan(None, (-3.45, .82, 1.1), .8, (-.2, -1.0, .1)); y = Kumas(yildiz_ortu_malz(), 70, 50, .05); yd = yildiz(malz('isik', '#ffe27a', guc=6.), olcek=.2)
    yi = isik('POINT', (0, 0, 0), 40, '#ffd98a', .2); k = Kamera(30, 3.6); iz = [(yildiz if i % 2 else kure)(malz('isik', ['#ffe9a0', '#9be7ff'][i % 2], guc=5.), olcek=.001) for i in range(24)]
    def yol(t): u = yum(1.5, 6.2, t); return V3((xc, 7, 5.)) * (1 - u) ** 2 + V3((.6, -.6, 4.4)) * 2 * u * (1 - u) + V3((-2.6, 1.3, 2.7)) * u * u
    def poz(t):
        nf = sin(t * pi / 2); a.govde.scale = (.35 * (1 + .03 * nf), .29 * (1 + .03 * nf), .47); a.eller((-.2, -.5, .55), (.05, -.55, .6)); a.poz((.12, .0, .10), goz=0, gul=.5 + .5 * yum(8, 9.5, t), ac=0, kalk=.1)
        p = yol(t); ac = yum(5.6, 7.6, t); s = yum(6.8, 9.0, t); yd.location = p; yd.scale = (.2 * (1 - yum(6.6, 7.6, t)) + .0001,) * 3; yd.rotation_euler = (.3, t * 1.5, 0); yi.location = p + V3((0, -.4, .3)); yi.data.energy = 45 * (1 - .75 * yum(8, 10, t)) * yum(1.5, 3, t)
        for i, o in enumerate(iz):
            o.location = yol(max(0, t - .06 * (i + 1))) + V3((.12 * sin(i * 2.4 + t), .1 * cos(i * 3), -.012 * i + .1 * sin(i * 1.7))); o.scale = (max(.0001, .055 * (1 - i / 24) * yum(1.6, 2.2, t) * (1 - yum(6.2, 7.6, t))),) * 3; o.rotation_euler = (0, i + t * 3, 0)
        def f(U, V):   # yıldız, battaniyeye açılır ve Ada'nın üstüne iner
            x = -3.72 + U * 2.5; L = V * 3.0; kn = np.clip((.55 - L) / .5, 0, 1.1); yy = .42 + np.maximum(0, L - .5) - .12 * np.sin(np.clip((.62 - L) / .2, 0, 1) * pi / 2); gv = .74 * np.exp(-((yy - 1.32) / .55) ** 2) * np.clip((-1.3 - x) / .7, 0, 1) ** .7 * (1 - .28 * U)
            zz = 1.09 + gv * (1 + .02 * nf) - kn * .5; yy = yy + .03 * np.sin(U * 26) * kn; hx, hy = p.x + (U - .5) * 2.2 * ac, p.y + (V - .5) * 2.4 * ac; hz = p.z + .1 * np.sin(6 * U + t * 5) * np.sin(5 * V + t * 3) * ac
            return hx + (x - hx) * s, hy + (yy - hy) * s, hz + (zz - hz) * s
        y.bicim(f); y.o.hide_render = ac < .02; tv.oynat(0, .1); st.oynat(t); ay.kok.scale = (1.55 * (1 + .012 * nf),) * 3; ay.yuz.ayar(goz=0, gul=.9, gen=.9, kalk=0)
        q = yum(0, 7, t); w = yum(9.5, 15.5, t)
        k.bak((kar(kar(.2, -2.0, q), xc - .45, w), kar(kar(-7.6, -4.2, q), -1.6, w), kar(kar(2.9, 2.5, q), 3.1, w)), (kar(kar(-.6, -2.7, q), xc, w), 2, kar(kar(2.4, 1.6, q), 3.55, w)), V3((-3.6, 1, 1.6)).lerp(V3((xc, 11, 4.5)), yum(10.5, 14, t)))
    return poz

KUR = {'oda': p_oda, 'hapsu': p_hapsu, 'fikir': p_fikir, 'kutu': p_kutu, 'bulutlar': p_bulutlar, 'balina': p_balina, 'seker': p_seker, 'varis': p_varis, 'saril': p_saril, 'uyku': p_uyku, 'donus': p_donus}
