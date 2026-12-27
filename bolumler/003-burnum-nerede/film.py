"""Burnum Nerede?: planlar. Her plan sahneyi kurar ve t (saniye) alan bir poz fonksiyonu döndürür."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'motor', 'b3d'))
from kis import *

# (ad, süre sn, açılış karartma, kapanış karartma); 1 ölçü = 2 sn (4/4, 120 bpm)
PLANLAR = [('acilis', 12, 1.2, 0), ('dusus', 12, 0, 0), ('yuvar', 10, 0, 0), ('muz', 8, 0, 0), ('boru', 10, 0, 0), ('balon', 16, 0, 0),
           ('ters', 10, 0, 0), ('tavsan', 16, 0, 0), ('takma', 10, 0, 0), ('son', 18, 0, 1.8)]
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
KUR = {'acilis': p_acilis, 'dusus': p_dusus, 'yuvar': p_yuvar, 'muz': p_muz, 'boru': p_boru, 'balon': p_balon, 'ters': p_ters, 'tavsan': p_tavsan, 'takma': p_takma, 'son': p_son}
