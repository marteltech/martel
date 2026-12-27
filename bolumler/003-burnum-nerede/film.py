"""Burnum Nerede?: planlar. Her plan sahneyi kurar ve t (saniye) alan bir poz fonksiyonu döndürür."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'motor', 'b3d'))
from kis import *

# (ad, süre sn, açılış karartma, kapanış karartma); 1 ölçü = 2 sn (4/4, 120 bpm)
PLANLAR = [('acilis', 12, 1.2, 0), ('dusus', 12, 0, 0), ('yuvar', 10, 0, 0), ('ara', 12, 0, 0), ('iz', 20, 0, 0), ('muz', 8, 0, 0), ('buz', 12, 0, 0), ('boru', 10, 0, 0),
           ('kovuk', 12, 0, 0), ('can', 16, 0, 0), ('kusburun', 20, 0, 0), ('balon', 16, 0, 0), ('ters', 10, 0, 0), ('tavsan', 16, 0, 0), ('takma', 10, 0, 0), ('yedek', 16, 0, 0), ('kizak', 22, 0, 0),
           ('kartopu', 16, 0, 0), ('kartavsan', 20, 0, 0), ('son', 18, 0, 1.0), ('bis', 12, .8, 1.6)]
POZ = .62
V3 = Vector; TUN = (2.15, .35, 2.15); YUVA = (7.5, -1.0); K_YER = (-2.0, -.55, 0)
def yz(x, y=0): return yer_z(x, y)
def kirp(t, *A): return 0 if any(a <= t < a + .17 for a in A) else 1
def yayla(t, a, sure=.6, g=.12): x = t - a; return g * math.exp(-5 * x / sure) * sin(x * 22) if x > 0 else 0
def ad(*T): """ilk koşulu sağlanan değer"""; return next(v for k, v in T if k)
def onu(a, u=1., z=0.): return V3((u * sin(a), -u * cos(a), z))   # a yönüne bakanın önü
def dekor(kasali=True):
    tepe(); d = direk(TUN); kasali and kasa(K_YER); y = KarYagisi(); return d, y

def p_acilis():
    d, ky = dekor(); A = KardanAdam(); H = havuc(A.yuva); goster(A.delik, False); B = Kizilgerdan(); k = Kamera(34, 5)
    def poz(t):
        ky.oynat(t); s = sin(t * pi); g = 1 - yum(7.4, 8.3, t); kon = t > 8.4; otur = yayla(t, 8.4, .7, .16); H.rotation_euler = (otur, 0, 0)
        A.egil(.16 * s * g, 0, .10 * abs(sin(t * pi)) * g, (0, .16 * s * g, .12 * s * g), .25 * abs(cos(t * pi)) * g); u = yum(8.3, 9., t); q = .35 * s * g
        dn = .75 * yum(6.6, 8.0, t); A.kok.rotation_euler.z = dn; A.eller((-1.25 - .1 * s * g, -.4, kar(2.35 + q, 1.55, 1 - g)), (1.25 - .1 * s * g, -.4, kar(2.35 - q, 1.55, 1 - g))); A.atki(t, .3 + .5 * g)
        A.ifade(goz=0 if t < 5.6 or 9.9 < t < 10.07 else 1.0 + .15 * u, gul=.95, ac=.42 * abs(sin(t * pi)) * g if t < 7.6 else .25 * yum(10.4, 11, t), kalk=.35 + .6 * u, bak=(0, -.9 * u), sasi=u)
        n = A.burun_yeri() + onu(dn, .52, .11 - .52 * sin(otur)); w = sik((t - 5.2) / 3.2); a = 3.6 * (1 - w) * pi
        yol = V3((5.5 * (1 - w) * cos(a * .5), -2.2 * (1 - w) * abs(sin(a * .5)) + onu(dn, .52).y * w, 4.6 * (1 - w) + n.z * w + .5 * sin(pi * w))); p = n if kon else V3((yol.x + n.x * w, yol.y + (n.y - onu(dn, .52).y) * w, yol.z))
        B.oynat(t, p, 0 if w > .85 else .9 * cos(a * .5 + 1), 0 if kon else 1, .8 * (abs(sin(t * 9)) > .7) * (9.4 < t < 11), .15 * sin(t * 5) * kon, kirp(t, 9.2, 11.1))
        q = yum(0, 7.5, t); k.bak((kar(-4.6, .9, q), kar(-15.5, -8.0, q), kar(7.0, 3.1, q)), (kar(1.2, .35, q), 0, kar(2.6, 2.35, q)), (0, -.5, 2.7))
    return poz

def p_dusus():
    d, ky = dekor(); A = KardanAdam(don=.75); H = havuc(A.yuva); S = havuc(); B = Kizilgerdan(); P1 = Puf(16, [malz('parlak', c) for c in ('#ffd23f', '#ffffff', '#ff8a1f')], (.03, .06), 4, 1.6); k = Kamera(42, 5)
    def poz(t):
        ky.oynat(t); q = .22 * esnek(1.0, 1.6, t) + .33 * esnek(2.2, 2.8, t) + .55 * esnek(3.4, 4.2, t); on = t < 4.7; goster(H, on); goster(S, not on); goster(A.delik, not on); H.rotation_euler = (q, 0, 0)
        ur = darbe(1., 1.5, t) + darbe(2.2, 2.7, t) + darbe(3.4, 4, t); pan = yum(8.7, 9.2, t); b1 = yum(6.6, 7.0, t) * (1 - yum(8.4, 8.8, t)); tit = .035 * sin(t * 45) * pan * (t < 10.6); sag = yum(10.6, 11.1, t)
        dn = .75 * (1 - yum(5.0, 5.6, t)); A.kok.rotation_euler.z = dn; f0 = onu(.75); A.egil(.05 * sag + tit, 0, .22 * darbe(9.0, 9.7, t), (.08 * yum(4.9, 5.4, t) * (1 - pan) - .12 * pan * (1 - sag), 0, .55 * sag), -.5 * pan * (1 - sag) + .3 * darbe(8.6, 9.1, t))
        dk = .10 * abs(sin((t - 6.8) * 6)) * b1; hs = V3((-1.2, -.4, 1.55)); hg = V3((1.2, -.4, 1.55)); n = V3((.0, -.83, 2.62 + dk)); u = yum(4.7, 5.3, t) * (1 - yum(6.2, 6.6, t))
        A.eller(hs.lerp(n + V3((-.20, 0, -.05)), b1).lerp((-.78, -.62, 2.55), pan * (1 - sag * .0)), hg.lerp(n + V3((.20, 0, -.05)), b1).lerp((.78, -.62, 2.55), pan * (1 - sag)).lerp((1.55, -.95, 1.75), sag)); A.atki(t, .3 + .5 * pan)
        A.sapka.location.z = .33 + .75 * darbe(9.0, 9.75, t); A.sapka.rotation_euler = (-.10, .06 + .5 * darbe(9.0, 9.75, t), 0)
        A.ifade(goz=kirp(t, 5.5, 5.95, 6.35) * (1.05 + .25 * pan), gul=ad((t < 1.1, .8), (t < 3.4, .8 - .5 * q), (t < 4.7, -.2), (t < 8.6, .0), (True, -.35)), ac=max(.22 * ur, .30 * darbe(4.6, 5.6, t), .98 * pan * (1 - .55 * sag)), kalk=.3 + .3 * ur + .7 * pan, kas=.7 * yum(3.4, 4, t) * (1 - yum(4.7, 5, t)) + .6 * pan, bak=(.9 * sag + .55 * darbe(5.1, 6.4, t), -1.0 * (1 - pan) * (t < 4.7 or t > 6.3)), sasi=1 if t < 4.7 or 6.3 < t < 8.6 else 0, gen=1 + .25 * pan)
        n = A.burun_yeri(); L = .52; hz = .12 * (darbe(.75, 1.05, t) + darbe(1.95, 2.25, t) + darbe(3.15, 3.45, t)) * 1.6; sl = yum(3.6, 4.6, t) * .30; otr = n + onu(dn, (L + sl) * cos(q), -(L + sl) * sin(q) + .11 + hz); kc = yum(4.65, 5.5, t)
        B.oynat(t, otr if t < 4.65 else otr.lerp(d, kc) + V3((0, -.5 * sin(pi * kc), .9 * sin(pi * kc))), .75 * (t < 4.65) - .52 * yum(5.4, 6, t), 1 if 4.4 < t < 5.6 else .25 * (3.6 < t), .9 * (3.6 < t < 5.4), .5 * q * (t < 4.65), kirp(t, .4, 6.8, 9.9), .0)
        x = max(0, t - 4.7); yv = V3((.62 + .25 * x, -.60 - .75 * min(x, 1), 0)); z = 2.45 + .9 * x - 4.6 * x * x; yr = .14; dus = .84
        if x > dus: yv = V3((.83 + (x - dus) * .75 + .8 * max(0, x - 1.3) ** 2, -1.25, 0)); z = yr + .35 * abs(sin(min(1, (x - dus) / .5) * pi)) * (x - dus < .5)
        S.location = (yv.x, yv.y, max(yr, z) + yz(yv.x, yv.y)); S.rotation_euler = (x * 7 if x < dus else 0, 0, 0) if x < dus else (0, (x - dus) * 5, .5 * pi * yum(dus, dus + .4, x)); P1.oynat(t - 4.7, V3((.55, -.75, 2.75)), True)
        z1 = yum(8.8, 9.3, t); z2 = yum(10.5, 11.2, t); k.bak((kar(.7, .15, z1) + .6 * z2, kar(-6.4, -5.0, z1) - 1.2 * z2, kar(2.75, 2.85, z1)), (kar(.3, 0, z1) + .5 * z2, 0, kar(2.45, 2.80, z1) - .25 * z2), (0, -.6, 2.7), .02 * sin(t * 40) * pan * (t < 10))
    return poz

def p_yuvar():
    dekor(False); H = havuc(); T = Tavsancik((*YUVA, yz(*YUVA)), .72); ky = KarYagisi(tohum=5); yx, yy = YUVA; z0 = yz(*YUVA); yuva_delik((yx, yy, z0)); top = kure(kar_malz(), ince=48); cam(2, (9.7, -.4, yz(9.7, -.4) - .1), 1.0); P1, P2 = Puf(40, None, (.08, .22), 5, 3.4), Puf(18, None, (.05, .1), 6, 1.8); I = [Puf(10, None, (.04, .08), 7 + i, 1.2) for i in range(3)]; k = Kamera(36, 5); TA = cam(1, (30, 30, 0), .1)
    A = [(0, -.6, .85, 1.1, .75), (.85, 1.1, 1.65, 2.6, .55), (1.65, 2.6, 2.7, 4.3, 1.35)]
    def poz(t):
        ky.oynat(t); y = -1.0; r = 0
        for t0, x0, t1, x1, h in A:
            if t0 <= t < t1: u = (t - t0) / (t1 - t0); x = kar(x0, x1, u); z = yz(x, y) + .15 + h * 4 * u * (1 - u); H.rotation_euler = (0, t * 9, 1.2)
        for i, q in enumerate(A): I[i].oynat(t - q[2], (q[3], y - .1, yz(q[3], y) + .1))
        if 2.7 <= t < 4.9: u = (t - 2.7) / 2.2; x = kar(4.3, 9.0, u ** 1.35); r = kar(.14, .58, u); z = yz(x, y) + r * .9; H.rotation_euler = (0, x * 2.6, .7)
        if t >= 4.9: u = sik((t - 4.9) / 1.35); x = kar(9.0, yx, u); y = kar(-1.0, yy - .05, u); z = kar(yz(9, -1) + .5, z0 + .42, u) + 2.0 * 4 * u * (1 - u) * .8; w = t - 6.25; H.rotation_euler = (u * (4 * pi + pi / 2), yayla(t, 6.25, 1., .5), 0)
        al = yum(8.55, 8.95, t) ** 2; g = yum(6.9, 7.3, t); H.location = (x, y, z - 2.2 * al); top.location = (x, y, z); top.scale = (max(r, .0001),) * 3; top.rotation_euler = (0, x * 2.2, 0); P1.oynat(t - 4.9, (9.0, -1.0, yz(9, -1) + .5)); P2.oynat(t - 8.75, (yx, yy, z0 + .2))
        T.kok.location = (yx, yy + .12, z0 - 1.85 + 1.62 * g - 2.3 * al); b = 1. * darbe(7.35, 7.9, t) - 1. * darbe(7.9, 8.45, t); T.poz((0, 0, b * .7), goz=kirp(t, 7.25) * 1.1, gul=kar(.3, 1, yum(8.4, 8.6, t)), kalk=.6, bak=(b, -.2 + .6 * (t < 7.3))); T.kulak(t, 1, .12); c = yum(8.3, 8.6, t); T.eller(V3((-.42, -.3, .9)).lerp((-.16, -.35, 1.0), c), V3((.42, -.3, .9)).lerp((.16, -.35, 1.0), c))
        cx = kar(kar(-.2, 6.9, yum(.2, 4.9, t)), yx, yum(5.2, 7, t)); q = yum(5.3, 7.2, t); cz = yz(cx, -1); k.bak((cx + kar(1.2, .2, q), kar(-7.6, -5.4, q), cz + kar(2.3, 1.55, q)), (cx + kar(.5, 0, q), -.6, cz + kar(1.0, .72, q)), H.location if t < 6.3 else (yx, yy, z0 + .5))
    return poz

def deneme(k_mm=40, don=0.):   # muz/boru/balon ortak kurulum
    d, ky = dekor(); A = KardanAdam(don=don); B = Kizilgerdan(); return d, ky, A, B, Kamera(k_mm, 5)
def al_tak(t, a, b, don=0.):
    """sandıktan alıp burna takan sağdaki el: sandık -> yüz -> aşağı"""
    u, w = yum(a, b, t), yum(b + .15, b + .6, t); return (Matrix.Rotation(-don, 3, 'Z') @ V3((-1.75, -.65, 1.0))).lerp((-.55, -1.15, 2.72), u).lerp((-1.2, -.4, 1.55), w)

def p_muz():
    d, ky, A, B, k = deneme(don=.6); M = Muz(A.yuva); M2 = Muz(); P1 = Puf(12, None, (.03, .06), 3, 1.2)
    def poz(t):
        ky.oynat(t); tak = 1.05; q = yum(3.0, 4.7, t); dus = t > 5.0; goster(M.g, tak < t < 5.0); goster(M2.g, t < tak or dus); goster(A.delik, not tak < t < 5.0); M.sark(q * 1.05); M.g.rotation_euler = (.55 * q + yayla(t, tak), 0, 0)
        gur = yum(1.5, 1.9, t) * (1 - yum(3.0, 3.6, t)); A.egil(.05 * sin(t * 6) * gur, 0, 0, (.05 - .2 * gur + .20 * q * (1 - yum(5, 5.4, t)), .15 * sin(t * 3) * gur, .25 * sin(t * 2.4) * gur - .45 * yum(5.3, 5.8, t) * -1), -.25 * gur)
        el = al_tak(t, .25, 1., .6); A.eller(el, V3((1.2, -.4, 1.55)).lerp((.95, -.35, 1.75), gur)); A.atki(t)
        A.ifade(goz=kirp(t, 1.15, 5.2, 7.2) * (1 - .35 * gur + .1 * q), gul=kar(.3, 1, gur) - .75 * q, ac=.25 * gur + .4 * darbe(4.9, 5.6, t), kalk=.3 + .7 * gur, kas=.6 * q * (t < 5), bak=(-.9 * (t < .5) + .95 * yum(5.4, 5.7, t), -.95 * q * (t < 5.0) + .1), sasi=q if t < 5 else 0)
        n = A.burun_yeri()
        if t < tak: g = A.kok.matrix_world @ el; M2.g.location = g + V3((.10, .10, .12)); M2.g.rotation_euler = (0, 0, .5); M2.sark(0)
        kf = V3(d) + V3((0, -.03, .56))
        if dus: u = sik((t - 5.) / .75); M2.sark(1.05 * (1 - u)); M2.g.location = n.lerp(kf + V3((-.50, 0, -.10)), u) + V3((0, -.3 * sin(pi * u), 1.0 * 4 * u * (1 - u) * .6)); M2.g.rotation_euler = (kar(.5, .95, u) + 2 * pi * u, pi * u, kar(.6, pi / 2, u))
        x = t - 5.75; hay = .35 * sin((t - 2.) * 13) * (1.9 < t < 2.9); B.oynat(t, V3(d) - V3((0, 0, .05 * math.exp(-6 * max(0, x)) * (x > 0) * 2)), -.55 + hay + .45 * yum(6.6, 6.9, t), .35 * darbe(5.6, 6.3, t), .8 * darbe(5.6, 6.2, t), .1, kirp(t, .8, 3.4, 6.95, 7.3)); P1.oynat(x, V3(d) + V3((0, 0, .5)))
        w = yum(5.1, 5.8, t); k.bak((kar(.45, 1.0, w), kar(-6.5, -6.3, w), 2.75), (kar(.2, .85, w), 0, kar(2.35, 2.45, w)), (kar(0, 1.5, w), -.4, 2.6))
    return poz

def p_boru():
    d, ky, A, B, k = deneme(38, .8); TR, can = trompet(A.yuva); T2, can2 = trompet(); yig = kure(kar_malz(), (0, 0, 9), (1.35, 1.2, 1.35), ince=64); yk = [kure(kar_malz(), (0, 0, 9), .5, ince=32) for _ in range(9)]; P1 = Puf(50, None, (.08, .24), 9, 3.2); hv = [Puf(14, None, (.03, .07), 11 + i, 2.6) for i in range(3)]
    def poz(t):
        ky.oynat(t); tak = 1.05; goster(TR, t > tak); goster(T2, t <= tak); goster(A.delik, t < tak); OT = ((2.4, .5, .6), (3.9, .4, .5), (6.2, 1.1, 1.)); ot = max(g * yum(a, a + .06, t) * (1 - yum(a + s, a + s + .15, t)) for a, s, g in OT); nf = max(darbe(1.8, 2.5, t) * .5, darbe(3.4, 4.0, t) * .45, yum(4.8, 6.1, t) * (1 - yum(6.2, 6.5, t)))
        kap = t > 7.45; tut = .02 * sin(t * 60) * ot; A.egil(tut, 0, .1 * darbe(2.4, 2.8, t), (-.14 * nf + .10 * ot, 0, tut * 3), -.9 * nf + .4 * ot); can.scale = (1 + .22 * ot + .05 * sin(t * 70) * ot,) * 2 + (1,); TR.rotation_euler = (yayla(t, tak) - .12 * ot, 0, 0)
        el = al_tak(t, .25, 1., .8); pr = yum(4.4, 4.9, t) * (1 - yum(7.3, 7.5, t)); A.eller(el.lerp((-1.3, -.3, 1.95), pr), V3((1.2, -.4, 1.55)).lerp((1.3, -.3, 1.95), pr)); A.atki(t, .3 + ot)
        sk = 1 if 2.4 < t < 3.2 else 0; A.ifade(goz=kirp(t, 1.15, 4.35) * (1 + .3 * sk) if not 4.9 < t < 6.2 and not 6.2 <= t < 7.45 else 0 if t > 4.9 else 1, gul=ad((t < 2.4, .6), (sk, -.1), (t < 7.4, .9), (True, -.55)), ac=.45 * sk, kalk=.3 + .7 * sk + .3 * nf, kas=.8 * kap, bak=(-.9 * (t < .5) + .3 * sin(t * 3) * (3.0 < t < 3.8) + .8 * (8.9 < t < 9.7), .1 - .8 * (3.0 < t < 3.8) + .8 * darbe(6.9, 7.6, t)))
        n = A.burun_yeri(); [h.oynat(t - a, n + V3((.93, -.9, 0)), True) for h, (a, s, g) in zip(hv, OT)]
        if t < tak: g = A.kok.matrix_world @ el; T2.location = g + V3((.12, .2, .12)); T2.rotation_euler = (0, 0, .5)
        u = sik((t - 7.05) / .42) ** 2; yig.location = (0, .12, kar(9, 1.32, u)); yig.scale = (1.42 + .12 * yayla(t, 7.45, .5, 1), 1.02, 1.42)
        for i, o in enumerate(yk): a = i * .698; o.location = (1.25 * cos(a), .1 + .85 * sin(a), kar(8.4 + .4 * (i % 3), .25 + yz(1.2 * cos(a), .8 * sin(a)), sik((t - 7.0 - .03 * i) / .5) ** 2)); o.scale = (.52, .5, .38)
        if t > 7.45: o = yk[0]; o.location = (.03, .03, 3.78); o.scale = (.62, .58, .30)
        P1.oynat(t - 7.42, (0, -.5, 1.6)); kr = darbe(2.4, 3.2, t) + yum(6.2, 6.4, t) * (1 - yum(7.3, 7.5, t)); B.oynat(t, V3(d) + V3((.0 + .10 * kr, .12 * kr, .05 * abs(sin(t * 30)) * kr)), -.55, .8 * kr, .9 * kr, -.5 * kr + .15 * sin(t * 4) * (t > 8.3), kirp(t, 1.4, 5.5, 8.2, 9.3), .35 * kr)
        z = yum(4.6, 6.0, t); w = yum(7.0, 7.6, t); k.bak((.45, kar(kar(-6.8, -5.9, z), -7.4, w), 2.75), (.25, 0, kar(2.35, 2.3, w)), (0, -.7, 2.7), .03 * sin(t * 50) * (ot if t > 6 else 0))
    return poz

def p_balon():
    d, ky, A, B, k = deneme(34, 1.0); L = Balon(A.yuva); L2 = Balon(); PP = Puf(26, [malz('parlak', '#ff3b5c')], (.05, .11), 5, 3.); PK = Puf(20, None, (.05, .12), 8, 2.)
    xp = .55 * sin(5.0 * 1.1); PT = Matrix.Rotation(1.0, 3, 'Z') @ V3((xp, -1.75, 0)) + V3((0, 0, A.KAFA + 2.55 + .1))
    def poz(t):
        ky.oynat(t); tak = 1.05; pat = 10.7; goster(L.g, tak < t < pat); goster(L2.g, t <= tak); goster(A.delik, t <= tak or t >= pat); s = .22 * esnek(2.0, 2.6, t) + .26 * esnek(3.1, 3.7, t) + .34 * esnek(4.2, 4.9, t); L.sis(s)
        ic = darbe(1.6, 2.1, t) + darbe(2.7, 3.2, t) + darbe(3.8, 4.3, t); ck = darbe(2., 2.7, t) + darbe(3.1, 3.8, t) + darbe(4.2, 5., t); yk = yum(5.7, 9.6, t); h = 2.5 * yk + .10 * sin(t * 2.6) * yk; x = .55 * sin((t - 5.7) * 1.1) * yk
        dn = 0; iniş = 12.0
        if t >= pat: v = min(t, iniş) - pat; h = max(0, 2.5 + 1.2 * v - 2.40 * v * v) if t < iniş else 0; x = .5 * (1 - sik(v / 1.3)); dn = pi * 5 * sik(v / 1.3)
        A.egil(0, 0, 0, (0, 0, 0), -.4 * ic + .3 * ck); u0 = t > 5.7
        if u0: A.bas.location = (x, -.1 * yk * (t < pat), A.KAFA + h - .08 * (t >= iniş) + yayla(t, iniş, .7, -.16)); A.bas.rotation_euler = (-.35 * yk * (t < pat), dn, 0)
        else: A.bas.rotation_euler = (-.16 * ic + .06 * ck, .05 * sin(t * 30) * yum(4.9, 5.6, t), 0)
        kos = 1 if 6.3 < t < iniş else 0; bx = (.42 * sin(t * 5.2) if t > pat else .12 * sin(t * 7)) * kos * yum(6.3, 6.8, t); A.alt.location.x = bx * .8; A.orta.location.x = bx; A.orta.rotation_euler = (0, .25 * sin(t * 7) * kos, 0); el = al_tak(t, .25, 1., 1.0); yu = yum(6.2, 6.7, t) * (1 - yum(12.6, 13.2, t)); f = .28 * sin(t * 13)
        A.eller(el.lerp((-.95 + bx, -.35, 2.95 + f), yu), V3((1.2, -.4, 1.55)).lerp((.95 + bx, -.35, 2.95 - f), yu)); A.atki(t, .3 + .4 * yu)
        ga = 9.0; tr = t >= iniş; A.ifade(goz=ad((t < 5, kirp(t, 1.15) * (1 - .75 * ck)), (tr, kirp(t, 12.35, 13.1, 13.5, 14.8)), (True, 1.1 + .2 * (t > ga))), gul=ad((t < 5, .3), (t < ga, .9), (tr, 0.), (True, -.35)), ac=ad((t < 5, .12 * ck), (t < 6.3, .3), (t < ga, .35), (tr, .0), (True, .9)), kalk=.3 + .7 * (t > 5), kas=.6 * (ga < t < iniş), bak=(-.9 * (t < .5) + .3 * sin(t * 2) * (6 < t < ga) + .8 * darbe(13.6, 14.6, t) - .8 * darbe(14.6, 15.6, t), .1 - 1.1 * yum(ga - .1, ga + .2, t) * (not tr)), sasi=1 if 1.2 < t < 5.6 else 0)
        if t <= tak: g = A.kok.matrix_world @ el; L2.g.location = g + V3((.12, 0, .12)); L2.sis(0)
        bpy.context.view_layer.update(); bc = L.g.matrix_world @ L.b.location; P0 = V3(d); yn = bc + V3((1.28, -.15, -.2)); v = yum(8.6, 9.9, t); gg = darbe(10.35, 10.8, t); w = yum(11.0, 12.4, t); 0
        if t < pat: hedef = yn
        else: hedef = PT + V3((1.3, -.15, -.2))
        p = P0.lerp(hedef, v) + V3((-.30 * gg, 0, .25 * sin(pi * v))); p = p.lerp(P0, w); B.oynat(t, p, kar(-.55, -pi / 2 + .25, v) if t < pat + .3 else kar(-1.3, -.55, w), 1 if 8.5 < t < 12.4 else 0, .7 * darbe(10.8, 11.4, t), .15 * v * (1 - w), kirp(t, 3, 7, 13.2, 14.9)); PP.oynat(t - pat, PT, True); PK.oynat(t - iniş, (0, -.4, 2.45))
        q = yum(4.9, 6.2, t); z = yum(6.0, 9.4, t) * (1 - yum(pat + .1, 12.0, t)); m = yum(12.6, 13.6, t); k.bak((.45 + .2 * z, kar(kar(-6.6, -8.2, q * (1 - m)), -11.4, z), 2.8 + 1.4 * z), (.45 + .2 * z, 0, kar(2.35, 2.45, q) + 1.5 * z), (0, -.8, 2.8 + 3 * z))
    return poz

def p_ters():
    d, ky, A, B, k = deneme(42); Y = [yildiz(malz('isik', c, guc=1.5), olcek=.13) for c in ('#ffd23f', '#ff9fb0', '#9be7ff', '#ffd23f', '#b7f0a0')]
    def poz(t):
        ky.oynat(t); a = pi - (pi / 2) * esnek(1.9, 2.5, t) - (pi / 2) * esnek(6.4, 7.0, t) * 1.0; don = pi * esnek(3.6, 4.2, t); tur = 6 * pi * sik((t - 5.0) / 1.6) ** 1.4; dz = don + (tur if t > 5 else 0) + pi * yum(5.0, 6.6, t)
        sr = yum(6.9, 7.2, t) * (1 - yum(8.4, 8.8, t)); uz = yum(8.6, 9.2, t); A.egil(.10 * sin(t * 4) * sr, .06 * uz, 0, (0, 0, 0), .35 * uz); A.bas.location.z -= .06 * abs(sin(a)); A.bas.rotation_euler = (Matrix.Rotation(dz, 3, 'Z') @ Matrix.Rotation(a, 3, 'Y')).to_euler()
        if t > 7.1: A.bas.rotation_euler = (.22 * uz, .22 * sin(t * 4) * sr, .10 * sr * cos(t * 4))
        tt_ = max(darbe(1.2, 2.7, t), darbe(3.1, 4.4, t), darbe(4.7, 7.1, t)); f = .10 * sin(t * 24) * (4.9 < t < 6.7); yo = sin(t * 7) * .10 * (1.2 < t < 1.9)
        A.eller(V3((-1.2, -.4, 1.55)).lerp((-.92, -.35 - f, 2.80 + yo), sik(tt_ * 1.8)).lerp((-.75, -.85, 1.75), uz), V3((1.2, -.4, 1.55)).lerp((.92, -.35 + f, 2.80 - yo), sik(tt_ * 1.8)).lerp((.75, -.85, 1.75), uz)); A.atki(t)
        se = 6.7 < t < 8.5; A.ifade(goz=ad((uz > .5, .72 * kirp(t, 9.5)), (True, kirp(t, .5, .9, 2.8, 4.5))), gul=ad((t < 2, -.1), (t < 6.7, .1), (t < 8.6, .45), (True, -.85 * uz)), ac=.25 * (4.9 < t < 6.7) + .18 * sr, kalk=.5 - .3 * uz, kas=.95 * uz, bak=(.7 * sin(t * 2.2) * (t < 1.9), -.9 * uz), donme=t * 7 if se else None)
        for i, o in enumerate(Y): q = t * 3.4 + i * 1.257; o.location = A.bas.location + V3((1.02 * cos(q), .8 * sin(q), .72 + .06 * sin(q * 2))); o.scale = (.001 + .21 * yum(6.8, 7.1, t) * (1 - yum(8.3, 8.6, t)),) * 3; o.rotation_euler = (0, 0, q)
        B.oynat(t, d, -.55, 0, .7 * (6.9 < t < 7.6) * (sin(t * 18) > 0), .35 * sin(t * 2.2) * (t < 6), kirp(t, 1.6, 4.4, 8.8), .7 * yum(2., 2.4, t) * (1 - yum(3.4, 3.7, t))); q = yum(8.4, 10, t); k.bak((.45 - .25 * q, -6.9 + 1.3 * q, 2.75), (.3 - .25 * q, 0, 2.35 + .1 * q), (0, -.6, 2.7))
    return poz

def p_tavsan():
    dekor(); x0, y0 = YUVA; z0 = yz(x0, y0); yuva_delik((x0, y0, z0)); A = KardanAdam((0, 0, 0), .85); T = Tavsancik((x0, y0, z0), .85); B = Kizilgerdan(); ky = KarYagisi(tohum=5); H, H2 = havuc(), havuc(isirik=True); PK = Puf(14, [malz('kil', '#ff8a1f')], (.02, .05), 4, 1.3); PZ = Puf(16, None, (.05, .1), 5, 1.6); k = Kamera(28, 5)
    HP = [(x0, y0), (6.1, -1.5), (4.7, -1.75), (3.3, -1.75), (1.95, -1.45)]
    def poz(t):
        ky.oynat(t); uz = 1 - yum(13.6, 14.2, t); A.egil(.03 * sin(t * 1.5), .06 * uz, .12 * abs(sin(t * 6)) * yum(14.2, 14.5, t), (.24 * uz, 0, 0), .4 * uz); A.eller(V3((-1.2, -.4, 1.55)).lerp((-.75, -.85, 1.75), uz).lerp((-1.1, -.5, 2.6), 1 - uz), V3((1.2, -.4, 1.55)).lerp((.75, -.85, 1.75), uz).lerp((1.1, -.5, 2.6), 1 - uz)); A.atki(t); A.ifade(goz=kar(1.2, .7, uz) * kirp(t, 2.2, 5.1, 9, 13.4), gul=kar(1, -.9, uz), ac=.6 * (1 - uz), kas=.95 * uz, kalk=.2 + .7 * (1 - uz), bak=(.35 * (1 - uz) * 1, -.9 * uz - .5 * (1 - uz)))
        c = esnek(.6, 1.3, t); z = z0 - 1.65 * (1 - c); PZ.oynat(t - .6, (x0, y0, z0 + .1)); i = (t - 9.9) / .72; px, py, hop = x0, y0, 0
        if i > 0: j = min(3, int(i)); u = sik(i - j); px = kar(HP[j][0], HP[j + 1][0], u); py = kar(HP[j][1], HP[j + 1][1], u); hop = .75 * 4 * u * (1 - u); z = yz(px, py)
        yn = yum(9.6, 10, t); d1 = -1.15; dr = kar(kar(-.15, d1, yum(3.7, 4.0, t) * (1 - yum(4.7, 5.0, t)) + yum(5.6, 5.9, t) * (1 - yum(6.6, 6.9, t)) + yum(8.7, 9.0, t)), 0, 0); T.kok.location = (px, py, z + hop); T.kok.rotation_euler = (.15 * hop, 0, -.95 * yn + .2); yg = max(yum(1.8, 2.6, t) * (1 - yum(3.5, 3.6, t)), yum(7.1, 7.35, t) * (1 - yum(7.6, 7.8, t))); isi = t >= 7.5; cig = 7.6 < t < 9.0; sun = yum(12.9, 13.3, t)
        T.poz((-.12 * yg + .03 * sin(t * 22) * cig, 0, dr * (1 - yn) + .0), goz=ad((1.8 < t < 3.5, .0), (7.1 < t < 7.6, 0), (True, 1.05 * kirp(t, 1.5, 4.4, 6.75, 8.5, 9.4, 13))), gul=ad((t < 3.5, 1.), (t < 6.8, -.15), (t < 9.0, .5), (t < 10, -.35), (True, .8)), ac=max(.95 * yg * (t < 3.6 or t < 7.55), .30 * abs(sin(t * 11)) * cig, .25 * sun), kalk=.4 + .6 * (3.6 < t < 5), kas=.7 * (3.6 < t < 6.8 or 9.0 < t < 10), bak=(ad((3.6 < t < 4.8 or 5.6 < t < 6.7 or 8.7 < t, -.9), (True, .0)) * (1 - yn), -.6 * (4.8 < t < 5.6 or 6.7 < t < 7.1)))
        T.dis.hide_render = .5 < yg; T.kulak(t, kar(.95, .25, yum(3.6, 4.1, t) * (1 - yum(9.8, 10.2, t))), .06 + .12 * cig + .15 * hop); hy = V3((.50, -.50, .60)).lerp((.04, -.66, .16 + .34 * isi), yg).lerp((0, -.72, .95), sun); iki = max(yg, sun); T.eller(V3((-.34, -.36, .52)).lerp(hy + V3((-.13, .05, .08)), iki), hy + V3((.13 * iki, .05, .08))); g = T.kok.matrix_world if 0 else None
        bpy.context.view_layer.update(); w = T.kok.matrix_world
        for o, v in ((H, not isi), (H2, isi)): goster(o, v); o.matrix_world = w @ Matrix.Translation(hy) @ Matrix.Rotation(-pi / 2 - .12 + .75 * sun, 4, 'X') @ Matrix.Scale(1.1, 4); 
        PK.oynat(t - 7.5, w @ V3((0, -.6, 1.1))); B.oynat(t, V3(TUN), .8, 0, 0, .1 * sin(t * 2), kirp(t, 2, 6, 11)); q = yum(9.7, 12.6, t); k.bak((kar(9.3, 4.4, q), kar(-7.2, -7.6, q), kar(z0 + 2.8, 2.1, q)), (kar(4.3, .95, q), kar(0, -.3, q), kar(.05, 1.55, q)), w @ V3((0, -.2, 1.1)))
    return poz

def p_takma():
    d, ky = dekor(); A = KardanAdam((0, 0, 0), .35); T = Tavsancik((1.75, -1.35, 0), .85, -.95); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); H2 = havuc(isirik=True); KL = [ag(*kalp_ag(), malz('kil', c)) for c in ('#ff5c7a', '#ff8fa3', '#ff5c7a', '#ffb3c0', '#ff5c7a', '#ff8fa3')]; P1 = Puf(12, [malz('parlak', '#ffd23f')], (.03, .05), 3, 1.4); k = Kamera(38, 5)
    def poz(t):
        ky.oynat(t); tk = 1.95; on = t >= tk; goster(N, on); goster(H2, not on); goster(A.delik, not on); eg = yum(.2, .9, t) * (1 - yum(2.1, 2.6, t)); ko = yum(3.0, 3.3, t) * (1 - yum(4.2, 4.5, t)); sv = yum(4.6, 5.0, t); sr = yum(6.6, 7.2, t); s = sin(t * pi * 2)
        A.egil(.10 * s * sv * (1 - sr) + .05 * sr * sin(t * 3), .34 * eg, .28 * abs(sin(t * pi * 2)) * sv * (1 - sr), (.12 * eg, .10 * s * sv, .15 * sr), .45 * eg - .2 * sv * (1 - sr)); N.rotation_euler = (yayla(t, tk, .8, .3), 0, .22 * sin(t * 26) * darbe(3.4, 4.1, t))
        n = V3((.1, -.95, 2.62)); A.eller(V3((-1.2, -.4, 1.55)).lerp(n + V3((-.22, 0, 0)), ko).lerp((-1.0, -.5, 3.1), sv * (1 - sr)).lerp((-.35, -1.05, 1.75), sr), V3((1.2, -.4, 1.55)).lerp(n + V3((.22, 0, 0)), ko * .0).lerp((1.0, -.5, 3.1), sv * (1 - sr)).lerp((.50, -1.05, 1.65), sr)); A.atki(t, .3 + .4 * sv)
        A.ifade(goz=ad((sr > .5, 0), (True, 1.1 * kirp(t, 2.0, 2.5))), gul=kar(.6, 1, sv), ac=ad((t < tk, .3), (True, .65 * sv * (1 - sr))), kalk=.6 + .4 * sv, bak=(.3 * (t < tk), -.9 * (t < 4.5)), sasi=1 if 2.2 < t < 4.5 else 0)
        J = sik((t - 1.35) / 1.15); y1 = 1.55 * 4 * J * (1 - J) if J < 1 else 0; ks = yum(5.6, 6.5, t); bs = V3((1.75, -1.35, 0)).lerp((1.25, -1.35, 0), yum(1.35, 1.9, t)); v = V3((.98, -1.05, .45)); T.kok.location = bs.lerp(v, ks) + V3((.05 * sin(t * 3) * sr, 0, y1 + .6 * sin(pi * ks) + (.2 * abs(sin(t * pi * 2)) * yum(4.6, 5, t) * (1 - ks)))); T.kok.rotation_euler = (0, 0, kar(kar(-1.9, -1.9, 0), .25, ks))
        u = 1 if not on else 0; q = V3((0, -.62, 1.0)).lerp((0, -.7, 1.35), yum(1.2, 1.6, t)); T.eller(V3((-.36, -.36, .6)).lerp(q + V3((-.12, 0, 0)), u).lerp((-.5, -.25, 1.15), sv), V3((.36, -.36, .6)).lerp(q + V3((.12, 0, 0)), u).lerp((.5, -.25, 1.15), sv)); T.poz((-.35 * (1 - ks), 0, 0), goz=0 if sr > .5 else kirp(t, .8, 3.6), gul=1, ac=.35 * (t < 2) + .45 * sv * (1 - sr), kalk=.7); T.kulak(t, 1, .08 + .2 * (0 < J < 1)); bpy.context.view_layer.update()
        H2.matrix_world = T.kok.matrix_world @ Matrix.Translation(q + V3((0, .12, .10))) @ Matrix.Scale(1.1, 4); P1.oynat(t - tk, A.burun_yeri() + V3((0, -.3, 0)), True)
        for i, o in enumerate(KL): x = sik((t - 6.8 - .3 * i) / 2.6); o.location = (-.9 + .42 * i + .15 * sin(t * 3 + i), -1.3 + .1 * i, 2.6 + 2.0 * x + .25 * (i % 2)); o.scale = (.001 + .20 * sin(pi * x),) * 3; o.rotation_euler = (0, .2 * sin(t * 2 + i), 0)
        B.oynat(t, V3(d) + V3((0, 0, .12 * abs(sin(t * 7)) * sv)), -.6, .5 * sv, .8 * sv * (sin(t * 12) > 0), .1, kirp(t, 1.2, 3.8)); q = yum(5.4, 7.4, t); k.bak((.9 - .2 * q, -8.0 + 1.0 * q, 2.45), (.55 - .1 * q, 0, 1.75 + .25 * q), (.1, -.9, 2.4))
    return poz
def kalp_ag():
    P = [(.06 * 16 * sin(q) ** 3, .06 * (13 * cos(q) - 5 * cos(2 * q) - 2 * cos(3 * q) - cos(4 * q))) for q in np.linspace(0, 2 * pi, 40, endpoint=False)]; R = [(0, .24), (.45, .21), (.8, .13), (1, 0), (.8, -.13), (.45, -.21), (0, -.24)]; n = 40
    return [(x * r, y, z * r) for r, y in R for x, z in P], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(6) for i in range(n)]

def p_son():
    d, ky = dekor(); A = KardanAdam(); T = Tavsancik((1.95, -1.1, 0), .85); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); N2 = havuc(isirik=True); N3 = havuc(T.yuva, isirik=True, olcek=1.1); M = Muz(); M.sark(0); P1 = Puf(14, [malz('parlak', c) for c in ('#ffd23f', '#ff8a1f')], (.03, .06), 4, 1.7); P2 = Puf(12, [malz('parlak', '#ffd23f')], (.03, .05), 7, 1.4); k = Kamera(36, 5)
    def poz(t):
        ky.oynat(t); po, ko = 9.5, 10.8; dn = 1 - yum(7.6, 8.1, t); gl = yum(7.8, 8.2, t) * (1 - yum(9.5, 9.7, t)) + yum(12.8, 13.1, t); don = ko < t < 12.7; s = sin(t * pi); s2 = abs(sin(t * pi * 2)); goster(N, t < po); goster(A.delik, t >= po); goster(N2, po <= t < ko); goster(N3, t >= ko); goster(T.brn, t < ko)
        A.egil(.20 * s * dn + .02 * sin(t * 25) * gl, -.10 * gl, .14 * abs(sin(t * pi)) * dn, (-.28 * gl * (1 + .15 * sin(t * 18)), .18 * s * dn, .10 * s * dn - .0 + .5 * yum(ko, ko + .3, t) * (1 - yum(12.7, 13, t))), .25 * abs(cos(t * pi)) * dn + .10 * s2 * gl); q = .4 * s * dn; N.rotation_euler = (.12 * sin(t * 20) * gl * (t < po) + .5 * yum(9.1, 9.5, t), 0, 0)
        A.eller(V3((-1.25, -.4, 1.6)).lerp((-1.25, -.4, 2.45 + q), dn).lerp((-.55, -.75, 1.75), gl), V3((1.25, -.4, 1.6)).lerp((1.25, -.4, 2.45 - q), dn).lerp((.55, -.75, 1.75), gl)); A.atki(t, .3 + .5 * dn)
        A.ifade(goz=ad((gl > .5, 0), (dn > .5, 1 if int(t) % 3 else .0), (True, 1.25 * kirp(t, 11.7))), gul=ad((po < t < 12.7, .1), (True, 1)), ac=ad((gl > .3, .55 + .25 * abs(sin(t * 12))), (po < t < ko + .2, .5), (don, .0), (True, .4 * abs(sin(t * pi)))), kalk=.8, bak=(.95 * yum(po, po + .4, t) * (t < 11.9) * 1., -.5 * (po < t < 12)))
        tz = .35 * abs(sin(t * pi * 1.0 + .4)) * dn; T.kok.location = (1.95 + .12 * sin(t * pi) * dn, -1.1, tz); T.kok.rotation_euler = (0, 0, 2 * pi * yum(3.0, 4.0, t) - .35 * (1 - dn) * (t < ko)); kg = gl * (t > 12); T.eller(V3((-.36, -.36, .6)).lerp((-.55, -.2, 1.15 + .15 * s), dn).lerp((-.2, -.45, .6), gl), V3((.36, -.36, .6)).lerp((.55, -.2, 1.15 - .15 * s), dn).lerp((.2, -.45, .6), gl))
        T.poz((-.22 * gl * (1 + .2 * sin(t * 17)) - .15 * darbe(ko - .1, ko + .5, t), .2 * s * dn, -.55 * yum(11.4, 11.6, t) * (1 - yum(12.2, 12.4, t))), goz=ad((gl > .5, 0), (True, 1.25 * kirp(t, 2.2, 5.4, 11.1, 11.35))), gul=ad((po < t < 12.7, .0), (True, 1)), ac=ad((gl > .3, .5 + .25 * abs(sin(t * 13))), (po < t < ko, .45), (don, 0), (True, .3)), kalk=.8, bak=(0, -.9 * (ko < t < 11.5) + .8 * (po < t < ko))); T.kulak(t, 1 - .0, .06 + .25 * dn + .10 * gl + .3 * darbe(ko, ko + .6, t))
        n = A.burun_yeri(); m = T.yuva.matrix_world.translation.copy(); w = sik((t - po) / (ko - po)); N2.location = V3((0, -.72, 2.75)).lerp(m, w) + V3((0, -.55 * sin(pi * w), 1.5 * 4 * w * (1 - w))); N2.rotation_euler = (w * 4 * pi, 0, w * 2 * pi); P1.oynat(t - po, (0, -1.0, 2.75), True); P2.oynat(t - ko, m + V3((0, -.3, 0)), True); N3.rotation_euler = (yayla(t, ko, .9, .35), 0, 0)
        bp = V3(d) + V3((0, 0, .16 * abs(sin(t * pi * 2)) * dn + .05 * s2 * gl)); yt = .3 * s * dn; B.oynat(t, bp, -.5 + .4 * s * dn, .5 * dn + .4 * gl, .8 * (sin(t * 14) > 0) * max(dn, gl), -.2 * gl, ad((gl > .5, 0), (True, kirp(t, 11.2, 11.9))), 0)
        M.g.location = bp + V3((-.50, -.03, .46)); M.g.rotation_euler = (.95, pi, pi / 2); z = yum(13.4, 18, t); kc = yum(9.3, 9.9, t) * (1 - yum(13, 14.5, t)); k.bak((.75 - 1.2 * z + .25 * kc, -8.2 + 1.3 * kc - 8.5 * z, 2.7 + 4.8 * z - .3 * kc), (.75 + .1 * kc, 0, 1.95 - .22 * kc + .9 * z), (.9, -.8, 2.2))
    return poz
# ------------------------------------------------------------ uzun sürüm sahneleri
def hopla(t, a, b, n, h=.45):
    """n zıplayışla ilerleme: (yol 0..1, yükseklik)"""
    u = sik((t - a) / (b - a)) * n; j = min(n - 1, int(u)); f = u - j; return (j + yum(0, 1, f)) / n, h * 4 * f * (1 - f)
def basamak(t, S, d=.22):
    v = S[0][1]
    for a, x in S[1:]: v = kar(v, x, yum(a, a + d, t))
    return v
def at(t, a, b, p, q, h):
    """a..b arasında p'den q'ya yay çizen konum"""
    u = sik((t - a) / (b - a)); return V3(p).lerp(V3(q), u) + V3((0, 0, h * 4 * u * (1 - u)))
SOL0, SAG0 = V3((-1.2, -.4, 1.55)), V3((1.2, -.4, 1.55))

def p_ara():   # sandıkta ve şapkanın altında burun arar
    d, ky = dekor(); A = KardanAdam(); B = Kizilgerdan(); mini = sapka(A.bas, .42); mini.location = (0, .0, .55); k = Kamera(36, 5)
    F = [kure(malz('kil', '#ffd05c'), (0, 0, -9), .22), yildiz(malz('kil', '#ff6f91'), (0, 0, -9), .26), kure(malz('kil', '#4fb8a8'), (0, 0, -9), .2)]; yr = V3((-1.95, -.6, .9))
    Y = [((1.35, -1.5), .22, 2.6), ((3.7, -1.5), .2, 2.6), None]; at0 = (2.5, 3.2, 3.9)
    def poz(t):
        ky.oynat(t); eg = yum(1.5, 2.1, t) * (1 - yum(4.9, 5.4, t)); hl = yum(5.5, 5.9, t) * (1 - yum(8.1, 8.5, t)); li = esnek(6.0, 6.5, t) * (1 - yum(7.6, 8.0, t)); om = yum(8.5, 8.8, t) * (1 - yum(9.4, 9.8, t)); p, h = hopla(t, 10.7, 12.1, 2); x, y = 2.9 * p, -1.6 * yum(0, .5, p)
        dn = .9 * yum(10.1, 10.6, t); A.kok.location.x, A.kok.location.y = x, y; A.kok.rotation_euler.z = dn; sg = .8 * darbe(.2, .85, t) - .8 * darbe(.85, 1.5, t)
        A.egil(-.55 * eg, .12 * eg, h + yz(x, y), (.25 * eg, -.20 * eg, sg - .45 * eg), .25 * eg + .3 * om - .3 * (h > .05)); kz = .22 * sin(t * 15) * eg
        A.eller(SOL0.lerp((-1.80, -.65, 1.0 + kz), eg).lerp((-.74, -.25, 3.12 + .75 * li), hl).lerp((-1.25, -.75, 2.15), om), SAG0.lerp((-1.05, -1.0, 1.15 - kz), eg).lerp((.74, -.25, 3.12 + .75 * li), hl).lerp((1.25, -.75, 2.15), om)); A.atki(t, .3 + .4 * (h > .05))
        A.sapka.location.z = .33 + .75 * li; goster(mini, li > .03); A.ifade(goz=1.05 * kirp(t, .1, 5.3, 7.0, 9.9) + .2 * li, gul=ad((t < 5.6, -.2), (t < 8.2, .2), (t < 10, -.5), (True, .6)), ac=.35 * li, kalk=.3 + .7 * max(li, om), kas=.45 * eg, bak=(-.8 * eg + .4 * sin(t * 2.2) * om, -.7 * eg + .95 * li))
        for i, o in enumerate(F):
            a = at0[i]
            if t < a: o.location = (0, 0, -9); continue
            if Y[i]: (qx, qy), r, H = Y[i]; q = (qx, qy, yz(qx, qy) + r); o.location = at(t, a, a + .95, yr, q, H) + V3((0, 0, .45 * abs(sin(sik((t - a - .95) / .5) * pi))))
            else: kf = V3(d) + V3((0, 0, .72)); q = (3.2, -1.0, yz(3.2, -1.) + .2); o.location = at(t, a, a + .85, yr, kf, 1.9) if t < a + .85 else at(t, a + .85, a + 1.5, kf, q, .5)
            o.rotation_euler = (min(t - a, 1.4) * 6, 0, min(t - a, 1.4) * 4)
        v = yum(9.2, 9.5, t) * (1 - yum(10.4, 10.7, t)); ez = darbe(4.7, 5.2, t); B.oynat(t, V3(d) - V3((0, 0, .10 * ez)), -.55 + 1.3 * yum(9.1, 9.4, t), .9 * v + .7 * darbe(4.75, 5.5, t), .9 * (v * (sin(t * 16) > 0) + darbe(4.75, 5.4, t)), .1 + .2 * v - .35 * li, kirp(t, 1.2, 3.3, 7.3, 8.7) * (1 + .2 * li))
        q = yum(5.3, 6.1, t); k.bak((kar(-.1, .5, q), -8.8 - 1.0 * q, 2.9), (kar(-.1, .5, q), 0, 2.0 + .35 * q), (0, -.7, 2.4))
    return poz

def p_iz():   # "arkanda!": tavşan bir çıkar bir saklanır
    d, ky = dekor(); A = KardanAdam(); B = Kizilgerdan(); yx, yy = YUVA; z0 = yz(yx, yy); yuva_delik((yx, yy, z0)); T = Tavsancik((yx, yy, z0), .72); H = havuc(); top = kure(kar_malz(), (yx, yy - .02, z0 + .34), (.60, .52, .60), ince=48); P = [Puf(16, None, (.05, .11), 5 + i, 1.8) for i in range(6)]; k = Kamera(34, 5)
    def poz(t):
        ky.oynat(t); p, h = hopla(t, 0, 2.6, 4); q, h2 = hopla(t, 16.4, 19.0, 4, .3); x = kar(kar(.4, 5.2, p), .2, q); y = kar(kar(-1.7, -.1, p), -1.7, q); A.kok.location.x, A.kok.location.y = x, y; A.kok.rotation_euler.z = basamak(t, [(0, .85), (2.7, .25), (16.1, -.95)], .4)
        L = basamak(t, [(0, 0), (3.0, -.95), (4.9, .85), (6.5, -.95), (9.1, .85), (10.4, 0), (11.4, -.95), (13.1, .85), (15.9, 0)]); yk = yum(13.5, 14.2, t) * (1 - yum(15.2, 15.6, t)); om = yum(15.2, 15.5, t) * (1 - yum(16.0, 16.3, t))
        A.egil(.30 * yk, .10 * yk, max(h, h2) + yz(x, y), (.20 * yk - .20 * darbe(10.4, 11.5, t), .10 * yk, L), .25 * om - .25 * (max(h, h2) > .05)); A.eller(SOL0.lerp((-1.2, -.7, 2.2), om), SAG0.lerp((1.2, -.7, 2.2), om)); A.atki(t, .3 + .4 * (max(h, h2) > .05))
        A.ifade(goz=1.05 * kirp(t, 2.8, 5.9, 10.2, 14.3, 14.7, 15.1), gul=ad((t < 9, .1), (t < 13, -.1), (t < 15.2, 0), (True, -.6)), kalk=.4 + .5 * max(om, yk), kas=.5 * (t > 16.2), bak=(.75 * L, .9 * darbe(10.4, 11.5, t) - .6 * yk - .35 * (L > .5)), ac=.0)
        tx = [(3.4, 3.75, 4.72, 4.92), (7.0, 7.35, 8.92, 9.12), (11.8, 12.2, 98, 99)]; g = max(esnek(a, b, t) * (1 - yum(c, e, t)) for a, b, c, e in tx); kamu = 13.08 < t < 18.2; goster(top, kamu)
        T.kok.location = (yx, yy + (.10 if not kamu else 0), z0 - 1.95 + 1.72 * g); oy = (3.8 < t < 4.7) + (7.6 < t < 8.9) + (12.3 < t < 13.05); T.kok.rotation_euler = (0, 0, -.25)
        tak = 7.6 < t < 8.85; goster(T.brn, not tak); T.poz((0, .22 * sin(t * 9) * oy, .3 * sin(t * 4.5) * oy), goz=ad((3.8 < t < 4.6, 0), (True, 1.1 * kirp(t, 7.5, 18.6, 19.3))), gul=1, ac=.35 * oy, kalk=.7, bak=(-.8 * (not 18.8 < t) , .1)); T.kulak(t, 1, .08 + .14 * oy); hy = V3((.48, -.45, .85)); T.eller(V3((-.46, -.25, 1.0 + .12 * sin(t * 9) * oy)), hy + V3((0, .04, .05))); bpy.context.view_layer.update()
        if kamu: H.matrix_world = Matrix.Translation((yx - .10, yy - .50, z0 + .42)) @ Matrix.Rotation(-.55, 4, 'Z') @ Matrix.Scale(.8, 4)
        elif tak: H.matrix_world = T.yuva.matrix_world.copy()
        else: H.matrix_world = T.kok.matrix_world @ Matrix.Translation(hy) @ Matrix.Rotation(-pi / 2 - .1, 4, 'X')
        for q_, a in zip(P, (3.45, 4.85, 7.05, 9.05, 13.08, 18.2)): q_.oynat(t - a, (yx, yy, z0 + .35))
        bp = A.sapka.matrix_world @ V3((0, 0, .85)); gr = (3.6 < t < 4.8) + (7.2 < t < 9.0) + (12.2 < t < 13.0); hy2 = max(yum(9.9, 10.1, t) * (1 - yum(11.3, 11.5, t)), gr); yz_ = yum(15.2, 15.5, t)
        B.oynat(t, bp, .85 * (t < 15.3) - .3 * yz_, .8 * hy2 + .9 * (max(h, h2) > .1) * .6, .9 * hy2 * (sin(t * 17) > 0), .22 * hy2 + .55 * yz_ * (1 - yum(16.4, 16.8, t)), kirp(t, 6.0, 14.1) * (1 - .9 * yz_ * (t < 16.4)))
        w = yum(12.9, 13.9, t); v = yum(17.6, 18.6, t); g0 = 1 - yum(1.6, 3.0, t); k.bak((6.3 + .3 * w + .9 * v - 2.2 * g0, -10.2 + .5 * w + 3.3 * v - 1.6 * g0, 1.3 - .5 * v + .9 * g0), (5.9 + .3 * w + 1.0 * v - 2.4 * g0, -.5, .35 - .25 * w - .95 * v + 1.0 * g0), (yx - 1.0, yy, z0 + .8))
    return poz

def p_buz():   # buz burun güneşte erir
    d, ky, A, B, k = deneme(35, .65); m = malz('parlak', '#5cc0ff')
    def sarkit(e=None): g = bos(e); c = bos(g, (0, .05, 0), 1, (pi / 2, 0, 0)); cevir([(.0, -.02), (.13, 0), (.135, .10), (.105, .24), (.115, .34), (.08, .50), (.085, .58), (.045, .76), (0, .98)], m, c, 24); return g, c
    N, c1 = sarkit(A.yuva); N2, c2 = sarkit(); DM = [5.2, 6.0, 6.7, 7.3, 7.8, 8.2, 8.55, 8.85, 9.1, 9.35, 9.9]; DL = [kure(m, (0, 0, -9), (.08, .08, .12), ince=16) for _ in DM]; gn = kure(malz('isik', '#ffd75e', guc=2.4), (15, 60, 0), 3.4, ince=48); isn = [kutu(malz('isik', '#ffe79a', guc=1.6), (0, 0, 0), (.7, .2, 1.7)) for _ in range(10)]; P1 = Puf(10, [malz('parlak', '#ffffff')], (.03, .05), 3, 1.3)
    def poz(t):
        ky.oynat(t); tak, son = 1.05, 9.9; on = tak < t < son; goster(N, on); goster(N2, t <= tak); goster(A.delik, not on); q = yum(4.9, 9.9, t) ** .8; c1.scale = (1 - .55 * q, 1 - .55 * q, 1 - .90 * q); N.rotation_euler = (yayla(t, tak), 0, 0); gur = yum(1.5, 1.9, t) * (1 - yum(5.2, 5.7, t)); tl = yum(6.0, 6.4, t) * (1 - yum(9.9, 10.2, t)); uz = yum(10.3, 10.9, t)
        A.egil(.05 * sin(t * 6) * gur, .06 * uz, 0, (-.16 * gur + .12 * tl + .18 * uz, .12 * sin(t * 3) * gur, .22 * sin(t * 2.2) * gur), -.25 * gur + .35 * uz); el = al_tak(t, .25, 1., .65); A.eller(el.lerp((-.80, -1.25, 1.95 + .06 * sin(t * 12)), tl).lerp((-.75, -.85, 1.75), uz), SAG0.lerp((.95, -.35, 1.75), gur).lerp((.20, -1.45, 1.90 - .06 * sin(t * 12)), tl).lerp((.75, -.85, 1.75), uz)); A.atki(t)
        A.ifade(goz=1.05 * kirp(t, 1.2, 5.35, 10.1, 10.5, 11.4) * (1 - .3 * gur), gul=ad((t < 5.3, .3 + .7 * gur), (t < 10, -.3), (True, -.8)), ac=.45 * tl * (sin(t * 5) > -.3) + .2 * gur, kalk=.35 + .6 * max(gur, tl), kas=.8 * uz, bak=(-.9 * (t < .5) + .5 * darbe(4.6, 5.3, t), -.95 * tl - .8 * uz + .4 * darbe(4.6, 5.3, t)), sasi=1 if 5.3 < t < 9.9 else 0)
        if t <= tak: N2.location = A.kok.matrix_world @ el + V3((.10, .10, .12)); N2.rotation_euler = (0, 0, .5)
        A.burun_yeri(); uc = A.yuva.matrix_world @ V3((0, .05 - .98 * (1 - .90 * q), -.05))
        for i, (o, a) in enumerate(zip(DL, DM)):
            x = t - a; o.location = (uc if x < 0 else o['p'] if 'p' in o else uc) if x > -.25 else (0, 0, -9)
            u = min(max(0., (t - a)), 1); fr = .05 - .98 * (1 - .90 * yum(4.9, 9.9, a) ** .8); b0 = A.yuva.matrix_world @ V3((0, fr, -.06)); o.location = b0 - V3((0, 0, 4.9 * u * u)) if -.3 < x < .75 else (0, 0, -9); o.scale = V3((.08, .08, .12)) * max(.01, min(1, (x + .3) / .3))
        gz = kar(3, 17.5, yum(3.6, 5.0, t)); gn.location.z = gz
        for i, o in enumerate(isn): a = i * pi / 5 + t * .5; o.location = (15 + 5.0 * sin(a), 60, gz + 5.0 * cos(a)); o.rotation_euler = (0, a, 0)
        P1.oynat(t - tak - .1, A.burun_yeri() + V3((.5, -.6, 0)), True); us = darbe(1.6, 3.6, t); B.oynat(t, V3(d) + V3((.012 * sin(t * 50) * us, 0, 0)), -.6, .15 * us + .5 * darbe(9.9, 10.6, t), .6 * (2.2 < t < 3.2) * (sin(t * 20) > 0), .1 + .25 * tl, kirp(t, 1., 4.2, 7.1, 10.8))
        z = yum(5.0, 6.4, t); k.bak((.55 - .1 * z, -8.3 + 1.7 * z, 2.7), (.65 - .30 * z, 0, 2.75 - .35 * z), (.2, -.8, 2.6))
    return poz

def p_kovuk():   # tavşan bir türlü ısıramaz
    dekor(False); yx, yy = YUVA; z0 = yz(yx, yy); yuva_delik((yx, yy, z0)); T = Tavsancik((yx, yy, z0), .72); H = havuc(); ky = KarYagisi(tohum=5); kt = kure(kar_malz(), (0, 0, -9), (.46, .42, .26), ince=48); P1, P2, P3 = Puf(18, None, (.05, .1), 5, 1.7), Puf(30, None, (.05, .13), 8, 2.4), Puf(18, None, (.05, .1), 6, 1.8); k = Kamera(36, 5)
    def poz(t):
        ky.oynat(t); g = esnek(.2, .7, t); dal = yum(10.95, 11.3, t) ** 2; irk = darbe(3.4, 3.9, t); T.kok.location = (yx, yy + .10, z0 - 1.95 + 1.72 * g + .35 * irk - 2.3 * dal); ye = max(yum(2.2, 3.0, t) * (1 - yum(3.4, 3.5, t)), yum(5.2, 5.9, t) * (1 - yum(6.35, 6.5, t)), yum(9.8, 10.3, t) * (1 - yum(10.7, 10.9, t))); sev = yum(.9, 1.2, t) * (1 - yum(2.0, 2.3, t)); sak = yum(3.5, 3.8, t) * (1 - yum(4.9, 5.2, t)); sil = 8.6 < t < 9.4
        bk = 1.0 * darbe(3.8, 4.4, t) - 1.0 * darbe(4.4, 5.0, t); T.poz((-.12 * ye + .35 * yum(10.45, 10.8, t), .18 * sin(t * 6) * sev, .7 * bk + .6 * sin(t * 38) * sil), goz=ad((1.0 < t < 2.0, 0), (2.4 < t < 3.38, 0), (5.4 < t < 6.36, 0), (sil, 0), (9.9 < t < 10.5, 0), (True, (1.1 + .25 * sak) * kirp(t, 6.9, 7.6, 7.85, 9.6))), gul=ad((t < 3.4, 1), (t < 5.1, -.1), (t < 6.4, 1), (t < 9.4, -.25), (t < 10.5, 1), (True, -.2)), ac=max(.95 * ye, .5 * irk, .5 * yum(10.5, 10.7, t)), kalk=.5 + .5 * sak, kas=.35 * (6.5 < t < 9.4), bak=(bk, -.9 * (t > 10.5))); T.dis.hide_render = ye > .5; T.kulak(t, kar(1, .25, yum(6.38, 6.6, t) * (1 - yum(8.6, 8.8, t))) - .3 * sak, .07 + .15 * sev + .3 * sil)
        hy = V3((.40, -.50, .78)).lerp((.10, -.52, 1.02), sev).lerp((.04, -.66, .36), ye).lerp((.46, -.20, .60), sak); T.eller(V3((-.36, -.36, .70)).lerp(hy + V3((-.14, .02, .05)), max(sev, ye)), hy + V3((.13, .04, .06)) if t < 10.45 else V3((.30, -.5, .9))); bpy.context.view_layer.update(); M = T.kok.matrix_world @ Matrix.Translation(hy) @ Matrix.Rotation(-pi / 2 - .12, 4, 'X') @ Matrix.Rotation(.35 * sev, 4, 'Y') @ Matrix.Scale(1.1, 4)
        x = t - 10.45
        if x > 0: M = Matrix.Translation((0, .25 * min(x, .4), 1.6 * x - 7.5 * x * x)) @ M
        H.matrix_world = M; w = T.b.matrix_world; ust = w @ V3((0, -.02, .44)); u = sik((t - 6.05) / .33) ** 2; kt.location = V3((yx, yy, z0 + 5)).lerp(ust, u) if 6.05 < t < 8.95 else V3((0, 0, -9)); kt.rotation_euler = T.b.rotation_euler; kt.scale = V3((.46, .42, .26)) * (1 - .9 * yum(8.7, 8.95, t))
        P1.oynat(t - .3, (yx, yy, z0 + .2)); P2.oynat(t - 8.75, ust); P3.oynat(t - 11.15, (yx, yy, z0 + .2)); s = darbe(3.38, 3.8, t) + darbe(6.35, 6.7, t); k.bak((yx + .2, -5.6 + .5 * yum(6.5, 8, t), z0 + 1.55), (yx, -.6, z0 + .82), (yx, yy - .2, z0 + .8), .03 * sin(t * 45) * s)
    return poz

def p_kusburun():   # kuş burun olur... hapşuu!
    d, ky, A, B, k = deneme(35, .6); mx, my = 3.5, -1.4; mz = yz(mx, my); tm = kure(kar_malz(), (mx, my, mz + .02), (.62, .55, .42), ince=48); kp = kure(kar_malz(), (0, -.02, .27), (.20, .19, .10), B.g, ince=24); P1, P2, P3 = Puf(40, None, (.04, .1), 5, 4.2), Puf(20, None, (.05, .12), 6, 2.2), Puf(14, None, (.03, .07), 7, 1.5); ty = Puf(8, [malz('kece', '#8a6248'), malz('kece', '#ff6a3d')], (.04, .07), 9, 1.6)
    def poz(t):
        ky.oynat(t); hp = 11.2; ko = t > 2.9; bu = 2.9 < t < hp; goster(A.delik, not bu); gur = yum(3.1, 3.5, t) * (1 - yum(6.3, 6.7, t)); nf = max(.45 * darbe(7.2, 8.0, t), .7 * darbe(8.3, 9.3, t), yum(9.7, 10.9, t) * (1 - yum(hp - .04, hp + .08, t))); pt = yum(hp - .04, hp + .1, t) * (1 - yum(11.8, 12.4, t)); om = yum(17.6, 17.9, t) * (1 - yum(19.0, 19.4, t)); yw = .28 * sin((t - 3.1) * 2.4) * gur
        uz0 = 1 - yum(1.4, 2.0, t); A.egil(.05 * sin(t * 4.8) * gur, .28 * pt - .10 * nf, 0, (-.32 * nf + .30 * pt + .15 * uz0 - .10 * gur, .10 * sin(t * 4.8) * gur, yw), -.7 * nf + .6 * pt + .25 * uz0 + .3 * om); A.sapka.location.z = .33 + .55 * darbe(hp, 11.9, t); bg = max(gur * .0, nf)
        A.eller(SOL0.lerp((-1.05, -.45, 1.9 + .15 * sin(t * 4.8)), gur).lerp((-1.35, -.2, 2.3), bg).lerp((-1.2, .25, 1.5), pt).lerp((-1.2, -.7, 2.15), om), SAG0.lerp((1.05, -.45, 1.9 - .15 * sin(t * 4.8)), gur).lerp((1.35, -.2, 2.3), bg).lerp((1.2, .25, 1.5), pt).lerp((1.2, -.7, 2.15), om)); A.atki(t, .3 + .8 * pt)
        gz = ad((t < 6.4, 1.05 * kirp(t, .5, 2.4, 3.0) * (1 - .3 * gur)), (nf > .55 or hp - .1 < t < 11.75, 0), (6.8 < t < hp, .75), (True, 1.1 * kirp(t, 12.6, 14.9, 17.3))); sr = 4.0 < t < 6.2; A.ifade(goz=gz, gul=ad((t < 1.5, -.6), (t < 6.4, .9), (t < hp, .0), (t < 11.9, .3), (t < 14.3, -.2), (True, .55)), ac=ad((sr, .45 * abs(sin(t * pi * 2))), (t < 6.4, .0), (t < hp, .75 * nf), (t < 11.75, 1.), (t < 13, .35), (True, .15 * om)), kalk=.4 + .5 * max(nf, gur, pt), kas=.5 * uz0 + .4 * (6.8 < t < hp), bak=ad((t < 1.4, (0, -.8)), (t < 3, (.8, .1)), (t < 6.4, (0, -.1)), (t < hp, (0, -.3)), (t < 17, (.9, -.5)), (True, (.7, 0))), sasi=1 if 6.5 < t < hp else 0)
        n = A.burun_yeri(); dn = .6 + yw; nb = n + onu(dn, .19, -.24); fb = V3(d); mp = V3((mx, my, mz + .22)); us = V3((mx, my, mz + .40)); goster(kp, 14.15 < t < 15.75); gd = darbe(6.5, 7.3, t) + darbe(7.9, 8.4, t)
        if t < 1.7: p, dd, uc, eg = fb + V3((0, 0, .14 * abs(sin(t * 7)) * (.4 < t < 1.5))), -.6, .6 * (.4 < t < 1.5), .1
        elif t < 2.9: u = yum(1.7, 2.9, t); p, dd, uc, eg = fb.lerp(nb, u) + V3((0, -.9 * sin(pi * u), .5 * sin(pi * u))), kar(-.6, dn, u), 1, .1
        elif t < hp: p, dd, uc, eg = nb, dn + .30 * sin(t * 30) * gd, .35 * gd + .9 * yum(10.0, 10.3, t), -.15 * gd
        elif t < 12.2: u = (t - hp) / 1.0; p, dd, uc, eg = at(t, hp, 12.2, nb, mp, 1.0) + V3((0, -.8 * sin(pi * u), 0)), dn, 1, 2.55 + 4 * pi * u - 4 * pi
        elif t < 14.15: p, dd, uc, eg = mp, .9, .8 * (sin(t * 5) > .3), 2.55 + .16 * sin(t * 22) * (t > 12.9)
        elif t < 16.2: u = yum(14.15, 14.5, t); p, dd, uc, eg = mp.lerp(us, u) + V3((0, 0, .5 * sin(pi * u))), -.3 + .7 * sin(t * 40) * (15.3 < t < 15.9), .6 * (15.3 < t < 15.9), 2.55 * (1 - u) + .15 * sin(t * 6)
        elif t < 17.2: u = yum(16.2, 17.2, t); p, dd, uc, eg = us.lerp(fb, u) + V3((0, 0, .5 * sin(pi * u))), -.4, 1, .1
        else: p, dd, uc, eg = fb, -.55 + .55 * sin((t - 17.4) * 10) * (17.4 < t < 19.0), .4 * (17.4 < t < 19.0), 0
        B.oynat(t, p, dd, uc, .9 * ((sr or .5 < t < 1.4 or 17.4 < t < 19) and sin(t * 14) > 0 or 10.2 < t < 11.6), eg, (0 if 2.9 < t < 0 else 1.0 + .25 * (10.0 < t < hp)) * kirp(t, 3.2, 14.7, 15.1)); tm.scale = (.62 + .05 * yayla(t, 12.2, .6, 1), .55, .42 - .06 * yayla(t, 12.2, .6, 1))
        P1.oynat(t - hp, n + onu(.6, .5), True); P2.oynat(t - 12.2, (mx, my, mz + .4)); P3.oynat(t - 15.6, us + V3((0, 0, .5))); ty.oynat(t - hp - .05, n + onu(.6, .8), True)
        z = yum(8.2, 10.8, t); w = yum(hp, 12.1, t); v = yum(16.2, 17.4, t); r = w * (1 - .75 * v); k.bak((.5 + 1.5 * r, kar(-7.0, -5.8, z) - 3.0 * w + 1.2 * v, 2.75 - .1 * r), (.40 + 1.7 * r + .1 * v, 0, 2.45 - 1.25 * r), (.3 + 2.5 * r, -.9, 2.5 - 1.5 * r), .05 * sin(t * 50) * darbe(hp - .05, 11.8, t))
    return poz

def p_kizak():   # üçü bir arada kızakla kayar
    d, ky = dekor(False); U = bos(None); A = KardanAdam(don=.9); T = Tavsancik((0, 0, 0), .85); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); A.delik.hide_render = True; KE = bos(None)
    for o in (A.kok, T.kok): o.parent = U
    for q in ky.L: q[0].parent = KE
    mt = malz('tahta', '#c0503a', olcek=1.2, yon='X'); ks = bos(U); [kutu(mt, (.35, y, .30), (4.0, .42, .09), ks, pah=.03) for y in (-.46, 0, .46)]; mr = malz('parlak', '#ffbe2e')
    for y in (-.52, .52): Boru(mr, .06, ks, 14).nokta([(-1.6 + .3 * i, y, .07) for i in range(12)] + [(2.15, y, .20), (2.35, y, .48)]); [kutu(mt, (x, y, .18), (.12, .10, .24), ks) for x in (-1.1, .3, 1.6)]
    TP = [9., 15., 21.]; [kure(kar_malz(), (x, -1.0, yz(x, -1.) - .10), (1.3, 1.5, .55), ince=48) for x in TP]; X1 = 26.6; zb = yz(X1, -1.); yg = kure(kar_malz(), (X1 + .3, -1.0, zb), (2.5, 1.7, 1.55), ince=64); [cam(i, (x, y, yz(x, y) - .1), q) for i, (x, y, q) in enumerate(((13.0, 3.6, 1.1), (18.5, 4.2, 1.3), (22.5, 6.2, 1.4), (25.5, 4.4, 1.2), (30.5, 4.0, 1.4), (33, 7.5, 1.6)))]; hb = sapka(T.b, .72); hb.location = (0, .04, .36); hb.rotation_euler = (-.22, .06, 0)
    P1 = Puf(60, None, (.08, .26), 9, 4.6); PT = [Puf(20, None, (.05, .13), 11 + i, 2.6) for i in range(3)]; IZ = [kure(kar_malz(), (0, 0, -9), .1, ince=12) for _ in range(18)]; k = Kamera(34, 5); C = 13.3
    def xt(t): return -.4 + (0 if t < 2.8 else 1.5 * .333 * (t - 2.8) ** 2 if t < 5.8 else 4.5 + 3.0 * (t - 5.8))
    TT = [5.8 + (x + .4 - 4.5) / 3.0 for x in TP]
    def poz(t):
        cr = t >= C; x = min(xt(t), X1); y = -1.0; h = 0; uc = 0; po = (0, 0)
        for a in TT:
            u = (t - a + .10) / .95
            if 0 < u < 1: h = 1.0 * 4 * u * (1 - u); uc = sin(pi * u)
        e = (yz(x + .8, y) - yz(x - .8, y)) / 1.6; z = (yz(x + .8, y) + yz(x - .8, y)) / 2; sl = .10 * sin(t * 5.2) * yum(.8, 1.2, t) * (1 - yum(2.6, 2.9, t)); U.location = (x + 1.6 * sl, y, z + h); U.rotation_euler = (0, -math.atan(e) - .20 * uc * cos(t * 3) + sl * .3, 0); goster(ks, not cr); hz = yum(3.2, 5.5, t) * (not cr); ky.oynat(t); KE.location = (x + 1, 0, min(0, z))
        for i, o in enumerate(IZ): u = (t * 2.2 + i / 18 * 3) % 1; o.location = (x - 1.6 - 1.8 * u - .2 * (i % 3), y - .55 + 1.1 * (i % 2) - .3 * u, z + .1 + .9 * u * (1 - u) * 2 * (.5 + (i % 4) * .25)); o.scale = (max(.001, .13 * (1 - u) * hz * (h < .1)),) * 3
        bpy.context.view_layer.update(); gl = yum(18.4, 18.8, t); c1, c2, c3 = esnek(14.8, 15.3, t), esnek(15.6, 16.1, t), esnek(16.4, 16.9, t); s2 = sin(t * 18)
        if not cr:
            hh = .55 * uc; A.kok.location.x, A.kok.location.y = -.45, 0; A.egil(-.18 * hz + .05 * sin(t * 7) * hz, .10 * hz, .30 + hh, (-.12 * hz, 0, .15 * sin(t * 2) * (1 - hz)), -.25 * uc + .1 * abs(sin(t * 9)) * hz); q = .18 * sin(t * 11); el = max(hz, uc); A.eller(SOL0.lerp((-1.0, -.45, 3.1 + q), el), SAG0.lerp((1.0, -.45, 3.1 - q), el)); A.sapka.location.z = .33 + .35 * uc; goster(A.sapka, True); goster(hb, False)
            T.kok.location = (1.35, -.05, .36 + hh * 1.7); T.kok.rotation_euler = (0, 0, .95); T.poz((-.10 * hz, 0, -.8 * darbe(.4, 1.6, t)), goz=1.15 * kirp(t, 1.9, 6.6, 10.4), gul=1, ac=.6 * hz + .3 * uc, kalk=.9, bak=(0, 0)); T.kulak(t, 1 - .55 * hz, .10 + .15 * hz); T.eller(V3((-.36, -.36, .6)).lerp((-.55, -.25, 1.25), hz), V3((.36, -.36, .6)).lerp((.55, -.25, 1.25), hz))
        else:
            U.location = (X1, y, zb); U.rotation_euler = (0, 0, 0); A.kok.location.x, A.kok.location.y = .0, 0; A.kok.rotation_euler.z = .15; A.egil(.05 * s2 * gl, 0, -3.3 + 2.35 * c1, (-.20 * gl, 0, .8 * darbe(16.2, 17.4, t) - .8 * darbe(17.3, 18.3, t)), 0); A.eller((-.95, -.55, 2.55 + .15 * gl * s2), (.95, -.55, 2.55 - .15 * gl * s2)); goster(A.sapka, False)
            T.kok.location = (1.75, -.35, -2.1 + 2.35 * c2); T.kok.rotation_euler = (0, 0, -.25); T.poz((-.2 * gl, .06 * s2 * gl, -.6 * darbe(16.9, 18.2, t)), goz=0 if gl > .5 else 1.15 * kirp(t, 16.2, 17.0), gul=1 if gl > .1 else .2, ac=(.5 + .2 * s2) * gl, kalk=.8, bak=(-.8 * darbe(16.9, 18.3, t), 0)); T.kulak(t, .55, .06 + .1 * gl); T.eller((-.5, -.35, .95), (.5, -.35, .95)); goster(hb, True)
        A.atki(t, .3 + 1.4 * hz); A.ifade(goz=0 if gl > .5 else 1.15 * kirp(t, 1.4, 4.9, 8.9, 15.5, 16.0), gul=1 if not cr or gl > .1 else .1, ac=max(.75 * hz, .5 * uc, (.55 + .25 * s2) * gl), kalk=.8, bak=(.6 * (t < 2.6) + .8 * darbe(16.2, 17.4, t) - .8 * darbe(17.3, 18.3, t), -.2)); bpy.context.view_layer.update()
        bp = V3((X1 - 1.75, y - .75, zb + .95 - 1.6 * (1 - c3))) if cr else A.sapka.matrix_world @ V3((0, 0, .85)) + V3((0, 0, .5 * uc)); B.oynat(t, bp, .9 if not cr else .25, .55 * hz + .5 * gl + .6 * darbe(16.4, 17, t), .8 * (sin(t * 13) > 0) * max(hz, gl), -.15 * gl, 0 if gl > .5 else kirp(t, 2.2, 7.4, 17.2)); P1.oynat(t - C, (X1, y - .8, zb + .9))
        for q, a, xx in zip(PT, TT, TP): q.oynat(t - a - .85, (xx + 2.4, y - .6, yz(xx + 2.4, y) + .1))
        yg.scale = (2.5, 1.7, 1.55 - .15 * yayla(t, C, .8, 1)); w = yum(2.6, 5.5, t); v = yum(C - .2, 14.6, t); cx = kar(x + .5 + .9 * w, X1 + .1, v); cz = kar(z, zb, v); k.bak((cx + .8 * (1 - v), kar(-11.4 - .6 * w, -8.0, v), cz + 2.6), (cx, -.6, cz + kar(2.35, 1.75, v) + .25 * h), (cx if cr else x - .3, -1.8, cz + 2.2), .06 * sin(t * 50) * darbe(C, 14.0, t))
    return poz

def kalpler(n=5): return [ag(*kalp_ag(), malz('kil', c)) for c in ('#ff5c7a', '#ff8fa3', '#ff5c7a', '#ffb3c0', '#ff8fa3')[:n]]
def kalp_oynat(K, t, a, yer, boy=.18):
    for i, o in enumerate(K): x = sik((t - a - .35 * i) / 2.4); o.location = V3(yer) + V3((-.5 + .28 * i + .12 * sin(t * 3 + i), 0, 1.7 * x + .2 * (i % 2))); o.scale = (.001 + boy * sin(pi * x),) * 3; o.rotation_euler = (0, .2 * sin(t * 2 + i), 0)

def p_can():   # susmayan çıngırak burun
    d, ky, A, B, k = deneme(38, .65); m = malz('parlak', '#ffbe2e')
    def cingirak(e=None):
        g = bos(e); s = bos(g, (0, -.14, .06)); cevir([(0, .02), (.05, .02), (.13, -.03), (.18, -.14), (.20, -.27), (.29, -.40), (.29, -.43), (.25, -.42), (.12, -.30), (0, -.28)], m, s, 36); kure(malz('parlak', '#d9822b'), (0, 0, -.44), .075, s, ince=20); kure(m, (0, .02, .03), (.07, .10, .06), s, ince=20); return g, s
    N, s1 = cingirak(A.yuva); N2, s2 = cingirak(); P1 = Puf(12, [malz('parlak', c) for c in ('#ffd23f', '#ffffff')], (.03, .06), 4, 1.5)
    def poz(t):
        ky.oynat(t); tak, at_ = 1.05, 13.2; on = tak < t < at_; goster(N, on); goster(N2, not on); goster(A.delik, not on); dns = yum(2.2, 2.6, t) * (1 - yum(5.8, 6.3, t)); tut = max(yum(7.5, 7.7, t) * (1 - yum(8.5, 8.6, t)), yum(9.5, 9.7, t) * (1 - yum(10.5, 10.7, t))); sil = yum(12.1, 12.3, t) * (1 - yum(13.2, 13.4, t)); s = sin(t * pi * 2); hz = max(dns, .55 * (6.2 < t < 7.5), .9 * (8.6 < t < 9.6), .7 * darbe(11.3, 12.0, t), .5 * darbe(1.05, 1.9, t), sil) * (1 - tut)
        s1.rotation_euler = (.35 * hz * sin(t * 21), .75 * hz * sin(t * 4 * pi), 0); dr = .5 * sin(t * 26) * sil
        A.egil(.14 * s * dns, .05 * tut, .14 * abs(s) * dns, (.18 * tut, .14 * s * dns, dr), .2 * abs(cos(t * pi * 2)) * dns); el = al_tak(t, .25, 1., .65); tp = V3((-.16, -1.08, 2.62)); tq = V3((.16, -1.08, 2.62)); pr = yum(10.8, 11.1, t) * (1 - yum(12.0, 12.2, t))
        A.eller(el.lerp((-1.1, -.45, 2.4 + .3 * s), dns).lerp(tp, tut).lerp((-1.35, -.3, 1.95), pr), SAG0.lerp((1.1, -.45, 2.4 - .3 * s), dns).lerp(tq, tut).lerp((1.35, -.3, 1.95), pr)); A.atki(t, .3 + .4 * max(dns, sil))
        A.ifade(goz=ad((3.0 < t < 5.6, 0), (sil > .3, 0), (True, 1.1 * kirp(t, 1.2, 6.8, 8.0, 10.0, 14.6))) + .15 * pr, gul=ad((t < 6, .4 + .6 * dns), (t < 13.3, -.25), (True, .8 * yum(14.2, 14.7, t))), ac=ad((dns > .3, .35 * abs(s)), (8.6 < t < 9.5, .4), (True, 0)), kalk=.4 + .5 * max(dns, pr), kas=.5 * (6.3 < t < 10.6), bak=((-.9 if t < .5 else .9 if t > 13.4 else .8 * sin(t * 5) * pr), -.9 * (6.2 < t < 12)), sasi=1 if 6.2 < t < 12 else 0)
        if t <= tak: N2.location = A.kok.matrix_world @ el + V3((.12, .1, .35)); N2.rotation_euler = (0, 0, .5); s2.rotation_euler = (0, .4 * sin(t * 18), 0)
        kf = V3(d) + V3((0, .14, .46)); x = t - 14.05
        if t >= at_: u = sik((t - at_) / .85); N2.location = at(t, at_, 14.05, A.burun_yeri(), kf, 1.1) + V3((.05 * sin(t * 30) * (x > 0) * math.exp(-1.2 * max(0, x)), 0, 0)); N2.rotation_euler = (0, 2 * pi * u, 0); s2.rotation_euler = (0, .45 * sin(t * 4 * pi) * math.exp(-.8 * max(0, x)), 0); N2.scale = (1 + .12 * u,) * 3
        ku = (6.4 < t < 7.5) or (8.6 < t < 9.5) or (sil > .3); tt_ = V3(d) + V3((0, 0, .10 * abs(s) * dns)); B.oynat(t, tt_, -.55 + .4 * s * dns, .55 * dns if not ku else 1.0, .8 * dns * (s > 0) + .6 * ku, .35 * ku, kirp(t, 2., 7.9, 10.2) * (1 - .9 * ku)); B.g.scale = (1 - .15 * (x > 0),) * 3; P1.oynat(t - 14.05, kf, True)
        w = yum(13.2, 14.2, t); k.bak((.45 + .75 * w, -7.0 - .3 * w, 2.75), (.35 + .65 * w, 0, 2.4 + .1 * w), (.2 + 1.5 * w, -.6 * (1 - w), 2.6))
    return poz

def p_yedek():   # sandıkta baştan beri yedek havuç varmış
    d, ky = dekor(); A = KardanAdam(don=.3); T = Tavsancik((2.35, -1.35, 0), .85); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); goster(A.delik, False); H = havuc(yaprak=True, olcek=1.45); K = kalpler(); P1 = Puf(16, [malz('parlak', c) for c in ('#ffd23f', '#ffffff')], (.03, .06), 4, 1.7); P2 = Puf(18, None, (.05, .11), 6, 1.8); k = Kamera(35, 5)
    def poz(t):
        ky.oynat(t); eg = yum(2.4, 2.9, t) * (1 - yum(4.7, 5.0, t)); tj = yum(4.8, 5.2, t) * (1 - yum(7.0, 7.4, t)); ind = yum(7.0, 7.4, t) * (1 - yum(11.0, 11.4, t)); dk = yum(7.6, 7.9, t) * (1 - yum(8.5, 8.8, t)); gl = yum(10.0, 10.4, t) * (1 - yum(11.0, 11.3, t)); ver = yum(11.1, 11.6, t) * (1 - yum(12.3, 12.8, t)); sv = yum(12.8, 13.2, t); s = sin(t * pi * 2); dn = kar(.3, .75, yum(11.0, 11.5, t)) + .15 * yum(1, 1.4, t); A.kok.rotation_euler.z = dn; kz = .22 * sin(t * 15) * eg
        A.egil(-.55 * eg + .10 * s * sv + .22 * ver, .12 * eg + .25 * ver, .12 * abs(s) * sv, (.25 * eg + .16 * ver - .15 * gl, -.20 * eg, .35 * darbe(1.0, 2.4, t) - .45 * eg - .55 * ind * (1 - yum(8.6, 8.8, t))), .25 * eg + .08 * abs(sin(t * 12)) * gl)
        el = SOL0.lerp((-1.85, -.35, 1.0 + kz), eg).lerp((-1.15, -.55, 2.95), tj).lerp((-1.15, -.9, 2.15), ind).lerp((.55, -1.6, 1.55), ver).lerp((-1.0, -.45, 2.7 + .2 * s), sv); er = SAG0.lerp((.25, -.95, 2.35), darbe(1.3, 2.5, t)).lerp((-1.15, -.8, 1.15 - kz), eg).lerp((1.15, -.45, 2.5), tj).lerp((.14, -1.18, 2.60), dk).lerp((.35, -.85, 2.2), gl).lerp((1.0, -1.35, 1.6), ver).lerp((1.0, -.45, 2.7 - .2 * s), sv); A.eller(el, er); A.atki(t, .3 + .3 * sv)
        kam = 8.7 < t < 9.9; A.ifade(goz=1.1 * kirp(t, .5, 2.2, 6.4, 8.95, 9.35, 12.0) * (1 - .4 * gl), gul=ad((t < 1.2, .7), (t < 2.4, .1), (t < 4.8, .5), (t < 6.6, 1), (t < 9.9, -.05), (True, 1)), ac=.55 * tj * (t < 6.4) + (.4 + .2 * abs(sin(t * 12))) * gl + .4 * sv, kalk=.4 + .5 * max(tj, gl) + .2 * kam, bak=ad((t < 2.4, (.8, -.6)), (t < 4.8, (-.8, -.7)), (t < 6.4, (0, 0)), (t < 7.5, (-.9, .3)), (t < 8.0, (0, -.9)), (t < 8.7, (-.9, -.2)), (t < 11, (0, 0)), (True, (.7, -.4))), sasi=1 if 7.6 < t < 8.2 else 0)
        al = yum(11.9, 12.2, t); hop = .55 * abs(sin(t * pi * 1.5)) * yum(12.8, 13.1, t); ac_ = darbe(.1, 1.4, t) + darbe(1.3, 2.6, t); T.kok.location = (2.35, -1.35, yz(2.35, -1.35) + hop); T.kok.rotation_euler = (0, 0, -.55); q = V3((.05, -.62, .75)); T.eller(V3((-.36, -.36, .6)).lerp((-.18, -.44, .55 + .06 * sin(t * 9)), min(1, ac_)).lerp(q + V3((-.16, .04, .1)), al), V3((.36, -.36, .6)).lerp((.18, -.44, .5 - .06 * sin(t * 9)), min(1, ac_)).lerp(q + V3((.16, .04, .0)), al))
        T.poz((.2 * min(1, ac_), .1 * sin(t * 6) * sv, 0), goz=0 if t > 13.3 else (1.1 + .25 * (5.2 < t < 10)) * kirp(t, 1.4, 3.6, 7.2, 9.1), gul=ad((t < 2.6, -.5), (t < 5.2, .3), (t < 10, 0), (True, 1)), ac=ad((5.1 < t < 6.2, .4), (al > .5, .5), (True, 0)), kalk=.4 + .5 * (t > 5), bak=(-.8 * (2.6 < t < 8.7 or 10 < t), -.7 * min(1, ac_) + .5 * (5 < t < 7))); T.kulak(t, kar(.55, 1, yum(5.0, 5.3, t)), .06 + .2 * (hop > .02)); bpy.context.view_layer.update()
        sag_ = A.kok.matrix_world @ el
        if t < 4.7: goster(H, False)
        else: goster(H, True); M0 = Matrix.Translation(sag_ + V3((.02, -.12, .45))) @ Matrix.Rotation(.15 * sin(t * 5) * tj, 4, 'Y') @ Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Scale(1.45, 4); M1 = T.kok.matrix_world @ Matrix.Translation(q + V3((0, -.06, .25))) @ Matrix.Rotation(pi / 2 + .1, 4, 'X') @ Matrix.Scale(1.45 / .85 * .8, 4); H.matrix_world = M0.lerp(M1, al)
        P1.oynat(t - 5.1, sag_ + V3((0, -.2, .3)), True); f = 9.6; u = sik((t - f) / .55); gk = yum(12.3, 12.9, t); by = V3(d); yr = V3((2.9, .9, yz(2.9, .9) + .1)); p = by.lerp(yr, u) - V3((0, 0, (by.z - yr.z) * (u * u - u))); p = p.lerp(by, gk) + V3((0, 0, .1 * abs(s) * sv * gk)); B.oynat(t, p, -.75, ad((gk > 0 and gk < 1, 1), (True, .5 * sv)), .8 * (5.2 < t < 6.2 or 8.9 < t < 9.6) + .7 * sv * (s > 0), -2.6 * u * (1 - gk) + .1, (1.3 if 5.2 < t < 9.6 else 1) * kirp(t, 2, 6.6, 9.0)); P2.oynat(t - f - .55, yr); kalp_oynat(K, t, 13.0, (2.3, -1.6, 1.6))
        w = yum(8.4, 8.9, t) * (1 - yum(10.6, 11.6, t)); v = yum(10.8, 12, t); k.bak((.35 + .5 * v, -9.3 + .5 * w, 2.75), (.30 + .55 * v, 0, 1.90 + .10 * w), (.3, -.9, 2.2))
    return poz

def p_kartopu():   # her isabette şişen kardan adam
    d, ky = dekor(False); A = KardanAdam(don=.7); T = Tavsancik((4.3, -1.3, 0), .85); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); goster(A.delik, False); bx, by = 4.3, -1.3; bz = yz(bx, by)
    AT = [2.0, 3.3, 4.2, 4.9, 5.5, 6.0, 6.4, 6.8, 7.2, 7.6]; HD = [(.55, -.75, 1.0), (.5, -.65, 1.9), (.62, -.7, .8), (.5, -.72, 1.6), (.6, -.75, 1.1), (.45, -.6, 2.0), (.6, -.8, .9), (.5, -.7, 1.5), (.6, -.8, 1.1), (.45, -.55, 3.3)]; S = [kure(kar_malz(isik=.1), (0, 0, -9), .17, ince=20) for _ in AT]; P = [Puf(12, None, (.04, .1), 20 + i, 1.7) for i in range(len(AT))]; BP = Puf(110, None, (.08, .30), 31, 7.5); BP2 = Puf(60, None, (.08, .22), 33, 5.); L1 = kure(kar_malz(), (bx, by, bz + .75), (.56, .52, .82), ince=48); L2 = kure(kar_malz(), V3(d) + V3((0, 0, .22)), (.30, .29, .32), ince=32); P1, P2 = Puf(24, None, (.05, .12), 41, 2.3), Puf(14, None, (.04, .09), 42, 1.7); k = Kamera(34, 5)
    def poz(t):
        ky.oynat(t); pt = 10.4; sis_ = sum(yum(a + .55, a + .75, t) for a in AT) / len(AT); sis_ *= t < pt; sar = yum(8.6, 9.4, t) * (t < pt); L = pt + .1 < t < 13.0; L_2 = pt + .1 < t < 13.7; gl = yum(13.4, 13.8, t); s = sin(t * 18); tit = .03 * sin(t * 50) * sar; gur = 1 - yum(8.4, 8.8, t)
        A.egil(tit, 0, 0, (.10 * sis_ - .18 * gl, tit * 2, .15 * sin(t * 2) * (t < 2)), .1 * abs(s) * gl + .12 * sum(darbe(a + .5, a + .85, t) for a in AT)); b = 1 + .62 * sis_ + .18 * sar; A.alt.scale = tuple(np.array(A.alt.scale) * (b, b, 1 + .20 * sis_)); A.orta.scale = (1 + .60 * sis_ + .15 * sar, 1 + .60 * sis_ + .15 * sar, 1 + .12 * sis_); A.bas.location.z += .12 * sis_; A.alt.location.z = .80 + .15 * sis_
        kc = .75 * sis_; A.eller(SOL0.lerp((-1.35 - kc, -.4, 1.9 + .2 * sis_), max(sis_, .0)).lerp((-.95, -.5, 2.7), yum(pt, pt + .3, t) * (1 - gl)).lerp((-.55, -.8, 1.75), gl), SAG0.lerp((1.35 + kc, -.4, 1.9 + .2 * sis_), max(sis_, .0)).lerp((.95, -.5, 2.7), yum(pt, pt + .3, t) * (1 - gl)).lerp((.55, -.8, 1.75), gl)); A.atki(t)
        vr = sum(darbe(a + .5, a + .95, t) for a in AT); A.ifade(goz=ad((gl > .5, 0), (9.4 < t < pt + .15, 0), (True, 1.1 * kirp(t, 1.0, 2.62, 3.95, 8.3, 11.4, 12.2))), gul=ad((t < 8.4, .8), (t < pt, -.3), (True, 1)), ac=ad((gl > .3, .5 + .25 * abs(s)), (t < 8.4, .4 * min(1, vr) + .2 * (sis_ > .3)), (True, .0)), kalk=.6, kas=.6 * sar, bak=(ad((2.6 < t < 3.3, 0), (8.5 < t < 9.4, 0), (True, .7)), -.9 * (2.6 < t < 3.3 or 8.5 < t < 9.4)))
        fr = sum(darbe(a - .30, a + .25, t) for a in AT); fr = min(1, fr); T.kok.location = (bx, by, bz + .35 * abs(sin(t * pi * 2)) * (7.9 < t < 8.8)); T.kok.rotation_euler = (0, 0, -.85); kk = L; ac2 = yum(8.8, 9.3, t) * (t < pt); T.eller(V3((-.36, -.36, .6)).lerp((-.30, -.45, 1.05), max(ac2, 1 - yum(1.4, 1.7, t))).lerp((-.2, -.45, .6), gl), V3((.40, -.36, .7)).lerp((.55, .05, 1.35), fr * (sin(t * 40) * 0 + 1) * (any(a - .30 < t < a for a in AT))).lerp((.30, -.75, .95), any(a <= t < a + .2 for a in AT)).lerp((.30, -.45, 1.05), ac2).lerp((.2, -.45, .6), gl)); T.poz((-.18 * gl, 0, 0), goz=ad((gl > .5, 0), (True, (1.05 + .3 * ac2) * kirp(t, .7, 3.0, 8.5))), gul=ad((ac2 > .4, -.3), (True, 1)), ac=ad((gl > .3, .5 + .25 * abs(s)), (ac2 > .5, .4), (True, .3 * fr)), kalk=.7, bak=(-.6, .1)); T.kulak(t, 1 - .5 * ac2, .08 + .15 * fr)
        for o, a, h, p in zip(S, AT, HD, P):
            hd = A.kok.matrix_world @ V3(h) + V3((.35 * sis_, -.35 * sis_, 0)); el = V3((bx - .5, by - .45, bz + 1.0)); o.location = at(t, a, a + .55, el, hd, .55) if a <= t < a + .55 else (0, 0, -9); p.oynat(t - a - .55, hd, True)
        goster(L1, L); goster(L2, L_2); L1.rotation_euler = (0, .06 * sin(t * 30) * yum(12.3, 12.9, t), 0); L2.location = V3(d) + V3((.02 * sin(t * 45) * yum(13.0, 13.6, t), 0, .22)); BP.oynat((t - pt) * .75, (0, -.6, 1.7), True); BP2.oynat((t - pt) * .8, (.3, -.8, 1.4)); P1.oynat(t - 13.0, (bx, by, bz + .8)); P2.oynat(t - 13.7, V3(d) + V3((0, 0, .3)))
        goster(B.kok, not L_2); B.oynat(t, V3(d) + V3((0, 0, .06 * abs(s) * gl)), .2 if t < 8.6 else -.6, .5 * gl + .4 * min(1, vr), .8 * (sin(t * 14) > 0) * max(gl, min(1, vr)), -.15 * gl, 0 if gl > .8 else kirp(t, 1.7, 5.2, 9.0))
        z = yum(5.5, 8.5, t) * (1 - yum(pt + .3, 12, t)); k.bak((1.9, -10.2 + .2 * z, 2.2), (1.85, 0, 1.15), (1.2, -1., 1.8), .07 * sin(t * 50) * darbe(pt, 11.2, t))
    return poz

def p_kartavsan():   # kardan tavşan yaparlar; arkalarından göz kırpar
    d, ky = dekor(False); A = KardanAdam((.3, 0, 0)); T = Tavsancik((0, 0, 0), .85); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); goster(A.delik, False); X, Y = -2.75, -.75; Z = yz(X, Y); G = Tavsancik((X, Y, Z), 1.12, .62); km = kar_malz(isik=.06);
    for o in G.kok.children_recursive:
        if o.material_slots and o.material_slots[0].material in (G.kr, malz('kece', '#fff1dc', olcek=1.2)): o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = km
    goster(G.brn, False); M = Muz(G.yuva); M.g.scale = (.8,) * 3; M2 = Muz(); M2.g.scale = (.9,) * 3; b1, b2 = kure(kar_malz(), ince=48), kure(kar_malz(), ince=48); PP = [Puf(16, None, (.05, .12), 50 + i, 1.9) for i in range(4)]; P1 = Puf(14, [malz('parlak', c) for c in ('#ffd23f', '#ffffff')], (.03, .06), 4, 1.6); k = Kamera(35, 5)
    def poz(t):
        ky.oynat(t); yap = 6.9; mz = 8.8; u = yum(.2, 3.4, t); x = kar(3.4, X, u); y = kar(-2.5, Y, u); r = kar(.22, .60, u); b1.location = (x, y, yz(x, y) + r * .95); b1.scale = (r,) * 3; b1.rotation_euler = (0, -x * 1.8, 0); kal = yum(4.0, 5.2, t); r2 = .42; b2.location = V3((-.45, -1.75, .42)).lerp((X, Y, Z + 1.42), kal) + V3((0, -.3 * sin(pi * kal), .9 * sin(pi * kal))); b2.scale = (r2,) * 3; [goster(o, t < yap) for o in (b1, b2)]; goster(b2, 2.6 < t < yap); goster(G.kok, t >= yap); goster(G.brn, False)
        goster(M.g, t >= mz); goster(M2.g, 7.4 < t < mz); cn = 12.4 < t < 13.5 or t > 15.4; kc = yum(15.4, 15.8, t); sar = .42 + .58 * yum(16.6, 17.3, t) * (1 - yum(18.2, 18.6, t)); M.sark(sar); gz = ad((12.6 < t < 13.0, 1.1), (13.0 <= t < 13.2, .1), (13.2 <= t < 13.45, 1.1), (15.5 < t < 15.9, 1.15), (15.9 <= t < 16.2, 0), (16.2 <= t < 18.3, 1.15), (True, 0)); hz = .30 * abs(sin(t * pi * 2)) * yum(17.6, 18.0, t); G.kok.location = (X, Y, Z + hz); t >= yap and G.poz((0, .12 * sin(t * 6) * yum(17.6, 18, t), 0), goz=gz, gul=.6 if not cn else 1, ac=.35 * yum(15.5, 15.8, t), kalk=.5, bak=(.6 * (t < 13.6), 0)); G.kulak(t if cn else 0, 1, .22 if cn else .0)
        goster(G.brn, False); sk = yum(11.4, 11.8, t) * (1 - yum(13.5, 13.75, t)); kr = yum(16.0, 16.2, t) * (1 - yum(17.3, 17.7, t)); gl = yum(17.5, 17.9, t); hay = yum(9.3, 9.8, t) * (1 - yum(11.2, 11.6, t)); s = sin(t * 18); ptp = yum(5.9, 6.1, t) * (1 - yum(6.9, 7.2, t)); tut = yum(3.5, 3.9, t) * (1 - yum(5.2, 5.6, t)); mu = yum(7.4, 7.8, t) * (1 - yum(8.9, 9.3, t))
        dn = kar(-.65, .30, sk) ; dn = kar(dn, -.55, yum(13.5, 13.75, t)) if t > 13 else dn; A.kok.rotation_euler.z = dn; A.egil(-.35 * max(ptp, mu * yum(8.2, 8.7, t)) + .10 * s * gl * .2, .15 * ptp, .35 * darbe(16.0, 16.6, t), (.10 * ptp - .15 * gl - .1 * hay, -.10 * hay, 0), -.3 * kr + .1 * abs(s) * gl); inv = Matrix.Rotation(-dn, 3, 'Z'); D = lambda w: inv @ (V3(w) - V3((.3, 0, 0)))
        bl = b2.location; mzp = V3((X + .25, Y - .75, Z + 1.55)); sol = SOL0.lerp(D(bl + V3((-.35, -.1, 0))), tut).lerp(D((X + .5, Y - .5, Z + 1.0 + .25 * sin(t * 20))), ptp).lerp(D(V3((-.6, -1.5, 1.7)).lerp(mzp + V3((.3, -.1, 0)), yum(8.1, 8.7, t))), mu).lerp((-1.05, -.5, 2.9), kr).lerp((-.55, -.8, 1.75), gl); sag = SAG0.lerp(D(bl + V3((.40, -.05, 0))), tut).lerp(D((X + .8, Y - .3, Z + 1.3 - .25 * sin(t * 20))), ptp).lerp((1.05, -.5, 2.9), kr).lerp((.55, -.8, 1.75), gl); A.eller(sol, sag); A.atki(t)
        if 7.4 < t < mz: M2.sark(0); M2.g.location = A.kok.matrix_world @ sol + V3((-.12, -.05, .12)); M2.g.rotation_euler = (0, 0, -.4)
        A.ifade(goz=ad((gl > .5, 0), (True, (1.05 + .25 * kr) * kirp(t, 1.4, 4.9, 9.2, 12.1, 14.3, 14.9) * (1 - .3 * hay))), gul=ad((13.6 < t < 17.4, 0), (True, .9)), ac=ad((gl > .3, .5 + .25 * abs(s)), (kr > .2, .7), (True, .25 * hay)), kalk=.5 + .5 * max(kr, hay), bak=ad((t < 11.4, (-.5, -.4)), (t < 13.5, (.1, .1)), (14.5 < t < 15.4, (.6, 0)), (True, (-.7, 0))))
        iv = V3((X + 1.5, Y - 1.05, 0)); by = V3((x + .95, y - .25, 0)); p = by.lerp(iv, yum(3.3, 3.9, t)) if t > 3.3 else by; p.z = yz(p.x, p.y) + .12 * abs(sin(t * 9)) * (t < 3.4) + .5 * darbe(16.0, 16.5, t); T.kok.location = p; it = 1 - yum(3.3, 3.6, t); T.kok.rotation_euler = (0, 0, kar(kar(-1.45, -.85, yum(3.3, 3.8, t)), .25, sk) if t < 13.4 else kar(.25, -.85, yum(13.5, 13.8, t))); T.eller(V3((-.36, -.36, .6)).lerp((-.25, -.62, .75 + .1 * sin(t * 9)), it).lerp((-.25, -.65, .9 + .2 * sin(t * 20)), ptp).lerp((-.5, -.25, 1.2), max(kr, hay)).lerp((-.2, -.45, .6), gl), V3((.36, -.36, .6)).lerp((.25, -.62, .75 - .1 * sin(t * 9)), it).lerp((.25, -.65, .9 - .2 * sin(t * 20)), ptp).lerp((.5, -.25, 1.2), max(kr, hay)).lerp((.2, -.45, .6), gl))
        T.poz((-.18 * gl, .1 * sin(t * 6) * hay, 0), goz=ad((gl > .5, 0), (True, (1.05 + .25 * kr) * kirp(t, 2.2, 5.5, 9.9, 12.2, 14.4))), gul=ad((13.6 < t < 17.4, 0), (True, 1)), ac=ad((gl > .3, .5 + .25 * abs(s)), (kr > .2, .6), (True, .2 * hay)), kalk=.7, bak=(-.4 * (t < 11) - .5 * (t > 13.5), .2)); T.kulak(t, 1, .08 + .2 * kr)
        us = V3((X + .1, Y - .1, Z + 2.55)); gt = yum(4.8, 5.8, t); gd = yum(7.0, 8.2, t); bp = V3(d).lerp(us, gt).lerp(d, gd) + V3((0, 0, .5 * sin(pi * gt) * (gt < 1) + .5 * sin(pi * gd) + .3 * darbe(16, 16.5, t))); uc = 1 if .02 < gt < 1 or .0 < gd < 1 or 5.8 <= t < 7 else .7 * hay + .8 * kr + .5 * gl; ik = yum(12.9, 13.1, t); B.oynat(t, bp, kar(-.7, -1.1, ik), max(uc, .9 * (13.1 < t < 13.6)), .8 * (sin(t * 15) > 0) * max(hay, gl, float(13.0 < t < 13.7), kr), .1, 0 if gl > .8 else kirp(t, 2, 9, 14.6)); [q.oynat(t - a, (X + .1, Y - .5, Z + h)) for q, a, h in zip(PP, (5.2, 6.1, 6.5, 6.9), (1.2, .9, 1.4, 1.2))]; P1.oynat(t - mz, (X + .2, Y - .8, Z + 1.5), True)
        w = yum(3.0, 4.2, t); k.bak((kar(.2, -.75, w), -9.0 + .4 * w, 2.45), (kar(.2, -.75, w), 0, 1.65), (-1.2, -1., 1.8))
    return poz

def p_bis():   # final şakası: burnu ısırmaya gelir, öper
    d, ky = dekor(False); A = KardanAdam(don=.55); T = Tavsancik((0, 0, 0), .85); B = Kizilgerdan(); N = havuc(A.yuva, isirik=True); goster(A.delik, False); mx, my = 1.85, -1.75; kure(kar_malz(), (mx + .15, my, -.05), (.95, .8, 1.40), ince=48); K = kalpler(); PH = [(5.2, -2.4), (4.1, -2.3), (3.1, -2.1), (mx, my)]; k = Kamera(40, 5)
    def poz(t):
        ky.oynat(t); uy = 1 - yum(5.1, 5.2, t); ns = sin(t * 2.6); mt = yum(8.0, 8.5, t); A.egil(.12, .16, 0, (.16 * uy + .03 * ns * uy, .06, 0), .35 + .10 * ns * uy - .2 * mt); A.eller((-1.15, -.4, 1.4), (1.1, -.35, 1.4)); A.atki(t, .2); A.ifade(goz=ad((t < 5.15, 0), (t < 7.9, 1.0 * kirp(t, 6.0, 6.3)), (True, 0)), gul=ad((t < 5.15, .4), (t < 7.4, 0), (True, 1)), ac=.16 * max(0, ns) * uy, kalk=.3 + .4 * (1 - uy), bak=(.75, -.35))
        a = [(.6, 1.2), (1.5, 2.1), (2.5, 3.2)]; px, py, pz = PH[0][0], PH[0][1], yz(*PH[0]); hop = 0
        for i, (t0, t1) in enumerate(a):
            if t >= t0: u = sik((t - t0) / (t1 - t0)); q0, q1 = PH[i], PH[i + 1]; z0 = yz(*q0); z1 = yz(*q1) if i < 2 else 1.30; px, py, pz = kar(q0[0], q1[0], u), kar(q0[1], q1[1], u), kar(z0, z1, u); hop = (.45 if i < 2 else .8) * 4 * u * (1 - u)
        eg = yum(3.7, 4.9, t) * (1 - yum(7.0, 7.3, t)); op = darbe(7.5, 8.3, t); T.kok.location = (px - .62 * eg - .80 * op, py + .16 * eg + .22 * op, pz + hop); T.kok.rotation_euler = (0, -.10 * eg - .15 * op, -1.05); T.poz((-.10 * eg, 0, 0), goz=ad((4.0 < t < 5.2, 0), (7.6 < t < 8.2, 0), (t > 9, 0), (True, (1.05 + .3 * (5.2 < t < 7)) * kirp(t, 2.3, 6.1, 6.5))), gul=ad((5.25 < t < 6.9, -.1), (True, 1)), ac=max(.95 * eg * (t < 7), .0), kalk=.6 + .4 * (5.2 < t < 7), bak=(-.5, .5 * (t > 3)))
        T.dis.hide_render = eg > .5; T.kulak(t, 1 - .25 * eg, .06 + .2 * (hop > .02)); T.eller(V3((-.36, -.36, .6)).lerp((-.3, -.42, .62), max(eg, op)), V3((.36, -.36, .6)).lerp((.3, -.42, .62), max(eg, op))); kalp_oynat(K, t, 8.0, (1.0, -1.5, 2.7), .17)
        bpy.context.view_layer.update(); pm = A.sapka.matrix_world @ V3((0, 0, .85)); g = yum(8.8, 9.9, t); B.oynat(t, V3(d).lerp(pm, g) + V3((0, 0, .5 * sin(pi * g))), -.55 + .9 * g, 1 if 0 < g < 1 else 0, .7 * (4.2 < t < 5.0) * (sin(t * 16) > 0), .1, 0 if t > 10.4 else kirp(t, 1.4, 3.3, 6.2)); w = yum(8.6, 11.8, t); k.bak((.9, -7.1 - 2.4 * w, 2.6 + .3 * w), (.95, 0, 2.15 + .45 * w), (.8, -1.3, 2.4))
    return poz

KUR = {'acilis': p_acilis, 'dusus': p_dusus, 'yuvar': p_yuvar, 'muz': p_muz, 'boru': p_boru, 'balon': p_balon, 'ters': p_ters, 'tavsan': p_tavsan, 'takma': p_takma, 'son': p_son,
       'ara': p_ara, 'iz': p_iz, 'buz': p_buz, 'kovuk': p_kovuk, 'kusburun': p_kusburun, 'kizak': p_kizak, 'can': p_can, 'yedek': p_yedek, 'kartopu': p_kartopu, 'kartavsan': p_kartavsan, 'bis': p_bis}
