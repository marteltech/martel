#!/usr/bin/env python3
"""Üşüyen Ay: özgün ninni, küçük orkestra düzeni (3/4, 90 vuruş; 1 ölçü = 2 sn). Karakterler çalgılarla konuşur:
Ada = flüt, Ay Dede = fagot (esneme/hapşırık: trombon), Gök Balinası = çello + korno, yıldızlar = çelesta + arp.
Çalıştır: /opt/b3d/bin/python bolumler/002-usuyen-ay/ses.py  -> ses/muzik.wav, ses/efekt.wav, zamanlama.json"""
import sys, json, re, ast
from pathlib import Path
B = Path(__file__).resolve().parent; sys.path.insert(0, str(B.parents[1] / 'motor'))
from muzik import Iz, gurultu, ortam, tt, wav_yaz
from orkestra import *
PL = ast.literal_eval(re.search(r'PLANLAR = (\[.*?\)\])', (B / 'film.py').read_text(encoding='utf-8'), re.S).group(1))
BAS, an = {}, 0
for ad, s, *_ in PL: BAS[ad] = an; an += s
TOP = an; V = 2 / 3
M, K, F = Orkestra(1), Orkestra(2), Iz(TOP)     # müzik, karakter çalgıları, doğal sesler

AK = {'F': (5, 9, 0), 'Bb': (10, 2, 5), 'C': (0, 4, 7), 'C7': (0, 4, 10), 'Dm': (2, 5, 9), 'Gm': (7, 10, 2), 'A': (9, 1, 4), 'Bbm': (10, 1, 5)}
KOK = {'F': 41, 'Bb': 46, 'C': 36, 'C7': 36, 'Dm': 38, 'Gm': 43, 'A': 45, 'Bbm': 46}
T = [[(0, 2, 72), (2, 1, 69)], [(0, 2, 74), (2, 1, 70)], [(0, 1, 72), (1, 1, 69), (2, 1, 65)], [(0, 3, 67)], [(0, 2, 69), (2, 1, 65)], [(0, 1, 70), (1, 1, 74), (2, 1, 77)], [(0, 1.5, 76), (1.5, .5, 74), (2, 1, 72)], [(0, 3, 77)]]
U = [[(0, 2, 69), (2, 1, 65)], [(0, 2, 70), (2, 1, 67)], [(0, 1, 69), (1, 1, 65), (2, 1, 62)], [(0, 3, 64)]]

def eg(t, g):   # g sayı ya da (baş, son): cümle boyunca açılıp kısılma
    return g if not isinstance(g, tuple) else g[0] + (g[1] - g[0]) * t
def ezgi(t0, olculer, cal, g=.6, okt=0, bag=1.03, kes=1.):
    N = len(olculer)
    for i, o in enumerate(olculer):
        for v, s, m in o: M.nota(cal, t0 + i * 2 + v * V, s * V * bag * kes, m + okt, eg((i + v / 3) / N, g) * (1. if v == 0 else .9), sis=[(0, .7), (.3, 1), (.8, .92), (1, .7)] if kes == 1 else [(0, 1), (1, .5)])
def seslendir(akorlar, lo, n):
    """n sesli, en az hareketle yürüyen armoni"""
    out, once = [], None
    for ad in akorlar:
        P = [m for m in range(lo, lo + 24) if m % 12 in AK[ad]]; ad_ = [P[i:i + n] for i in range(len(P) - n + 1)]
        once = min(ad_, key=lambda q: abs(q[0] - lo) if once is None else sum(abs(a - b) for a, b in zip(q, once))); out.append(once)
    return out
def ortu(t0, akorlar, cal='yayli', lo=53, n=4, g=.4):
    for i, q in enumerate(S := seslendir(akorlar, lo, n)):
        for k, m in enumerate(q):   # ortak ses bağlı kalır
            if i and S[i - 1][k] == m: continue
            j = i
            while j + 1 < len(S) and S[j + 1][k] == m: j += 1
            M.nota(cal, t0 + i * 2, (j - i + 1) * 2 + .06, m, eg(i / len(S), g))
def bas(t0, akorlar, cal='bas', g=.5, tarz='uzun'):
    for i, a in enumerate(akorlar):
        k = KOK[a]
        if tarz == 'uzun': M.nota(cal, t0 + i * 2, 2.03, k, eg(i / len(akorlar), g))
        else: M.nota(cal, t0 + i * 2, .6, k if i % 2 == 0 or a in ('C', 'C7') else k, eg(i / len(akorlar), g))
def vals(t0, akorlar, cal='pizz', lo=60, g=.4):
    for i, q in enumerate(seslendir(akorlar, lo, 3)):
        for v in (1, 2):
            for m in q: M.nota(cal, t0 + (i * 3 + v) * V, .28, m, eg(i / len(akorlar), g) * (1 if v == 1 else .85))
def arp(t0, akorlar, g=.4, cal='arp', lo=48, adim=6):
    for i, a in enumerate(akorlar):
        P = [m for m in range(lo, lo + 40) if m % 12 in AK[a]]; r = min(range(len(P)), key=lambda x: abs(P[x] - KOK[a] - 12))
        y = [0, 1, 2, 3, 4, 2] if adim == 6 else [0, 2, 1, 3, 2, 4, 3, 5, 4, 3, 2, 1]
        for k in range(adim): M.nota(cal, t0 + i * 2 + k * 2 / adim, 1.6, P[min(len(P) - 1, r + y[k])], eg(i / len(akorlar), g) * (1.15 if k == 0 else .85))
def karsi(t0, akorlar, cal, lo, g=.4):   # iç ses: ikilik + dörtlük
    for i, q in enumerate(seslendir(akorlar, lo, 2)): M.nota(cal, t0 + i * 2, 2 * V * 1.02, q[1], eg(i / len(akorlar), g)); M.nota(cal, t0 + (i * 3 + 2) * V, V * 1.02, q[0], eg(i / len(akorlar), g) * .9)
FA = [m for m in range(41, 101) if m % 12 in (5, 7, 9, 10, 0, 2, 4)]
def suzul(t, sure, a, b, g=(.35, .6), O=None, cal='arp'):
    """arp glissandosu"""
    P = [m for m in FA if min(a, b) <= m <= max(a, b)]; P = P if b > a else P[::-1]
    for k, m in enumerate(P): (O or M).nota(cal, t + sure * (k / len(P)) ** .85, 1.8, m, g[0] + (g[1] - g[0]) * k / len(P), insan=.4)
def tremolo(t, sure, m, g, cal='timpani', hiz=13, O=None):
    n = int(sure * hiz)
    for k in range(n): (O or M).nota(cal, t + k / hiz, .3, m, eg(k / n, g), insan=.6)
ZIL, CARP, UCGEN, TEF, TRAMPET, BDAVUL, CAN = 49, 57, 81, 54, 38, 36, 84
def vur(t, n, g): M.nota('vurmali', t, 1.2, n, g)
def zil_kabar(t, sure, g=.5): tremolo(t, sure, ZIL, (.03, g * .6), 'vurmali', 14)

# =============================== MÜZİK
b = BAS['oda']; H = ['F', 'Bb', 'F', 'C', 'Dm']          # müzik kutusu, altında uykulu yaylılar
ezgi(b, T[:4] + [[(0, 3, 65)]], 'kutu', .55, 12); ortu(b + 2, H[1:], 'yayli', 53, 3, (.10, .2)); [M.nota('arp', b + i * 2, 2.5, KOK[a] + 12, .35) for i, a in enumerate(H)]; [M.nota('kutu', b + i * 2 + v * V, .6, m + 12, .28) for i, q in enumerate(seslendir(H, 58, 2)) for v, m in zip((1, 2), q)]
M.nota('klarnet', b + 6, 2.0, 64, .22); M.nota('klarnet', b + 8, 1.9, 62, .22)
b = BAS['hapsu']; H = ['Dm', 'Gm', 'A']                    # Ay'ın teması: fagot, titreyen kemanlar
ezgi(b, U[:2], 'fagot', (.5, .62), -12); ortu(b, H, 'titrek', 57, 3, (.12, .42)); bas(b, H, 'bas', (.22, .5)); [M.nota('pizz_bas', b + i * 2 + v * V, .5, KOK[a] + (0, 7, 12)[v], .35) for i, a in enumerate(H[:2]) for v in range(3)]
tremolo(b + 4.6, 1.95, 45, (.06, .5)); zil_kabar(b + 5.0, 1.55, .6)
M.nota('cello', b + 8, 1.98, 50, .42); ortu(b + 8, ['Dm'], 'yayli', 53, 3, .16)
b = BAS['fikir']                                           # hüzünden parlak fikre
ezgi(b, [[(0, 1.5, 65), (1.5, .5, 64), (2, 1, 62)], [(0, 3, 62)], [(0, 1, 64), (1, 1, 67), (2, 1, 70)]], 'klarnet', (.38, .55)); ortu(b, ['Dm', 'Bb', 'C7'], 'yayli', 53, 4, (.18, .36)); bas(b, ['Dm', 'Bb', 'C7'], 'bas', (.2, .32)); [M.nota('pizz', b + 4 + k * V / 2, .4, [60, 64, 67, 70, 72, 76][k], .3 + .05 * k) for k in range(6)]
suzul(b + 5.45, .55, 53, 93, (.3, .65)); H = ['F', 'Bb']; vur(b + 6, UCGEN, .5)
ezgi(b + 6, T[:2], 'flut', .62); ezgi(b + 6, T[:2], 'glock', .28, 12); vals(b + 6, H, g=.42); bas(b + 6, H, 'pizz_bas', .6, 'kisa'); karsi(b + 6, H, 'klarnet', 57, .3); ortu(b + 6, H, 'yayli', 57, 3, .22)
b = BAS['kutu']; H = ['F', 'Bb', 'F', 'C']                 # atölye valsi
KU = [[(0, .5, 65), (.5, .5, 69), (1, 1, 72), (2, 1, 69)], [(0, .5, 70), (.5, .5, 74), (1, 1, 77), (2, 1, 74)], [(0, 1, 72), (1, 1, 69), (2, 1, 65)], [(0, 1, 67), (1, 1, 72), (2, 1, 76)]]
ezgi(b, KU, 'klarnet', .62, kes=.6); ezgi(b, KU, 'ksilofon', .5, 12, kes=.5); vals(b, H, g=.45); bas(b, H, 'pizz_bas', .65, 'kisa'); [M.nota('fagot', b + (i * 3 + v) * V, .3, KOK[a] + (12, 7 if a != 'C' else 19, 12)[v], .42, sis=[(0, 1), (1, .4)]) for i, a in enumerate(H) for v in (0, 2)]
[vur(b + i * 2 + v * V, UCGEN, .22) for i in range(4) for v in (1, 2)]; ezgi(b + 4, KU[2:], 'pikolo', .32, 12, kes=.6)
H = ['Dm', 'C7']; ortu(b + 8, H, 'keman_k', 65, 3, (.35, .7)); ortu(b + 8, H, 'yayli', 48, 4, (.35, .7)); bas(b + 8, H, 'bas', (.4, .7)); karsi(b + 8, H, 'korno', 53, (.4, .75)); ezgi(b + 8, [[(0, 1, 74), (1, 1, 77), (2, 1, 81)], [(0, 1, 82), (1, 1, 79), (2, 1, 84)]], 'keman_k', (.45, .8))
tremolo(b + 10, 1.95, 36, (.1, .65)); zil_kabar(b + 10.2, 1.75, .8); suzul(b + 11.1, .88, 48, 96, (.35, .8))
b = BAS['bulutlar']; H = ['F', 'Bb', 'F', 'C', 'C7']       # bütün orkestra açılır
TB = T[:4] + [[(0, 1, 76), (1, 1, 74), (2, 1, 72)]]; vur(b, CARP, .5); vur(b, BDAVUL, .55); M.nota('timpani', b, 1.5, 41, .75)
ezgi(b, TB, 'keman', (.85, .75), 12); ezgi(b, TB, 'keman_k', .55); ezgi(b, TB, 'flut', .6, 12); ortu(b, H, 'yayli', 53, 4, .5); bas(b, H, 'bas', .62); karsi(b, H, 'korno', 55, .5); karsi(b, H, 'cello', 48, .45); arp(b, H, .5, adim=12)
[M.nota('timpani', b + i * 2, 1.2, KOK[a] if KOK[a] > 40 else KOK[a] + 12, .42) for i, a in enumerate(H) if i]; [vur(b + i * 2 + v * V, UCGEN, .16) for i in range(5) for v in (1, 2)]
b = BAS['balina']; H = ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'F', 'C7']   # geniş ve ağır: korno + çello
BA = [[(0, 3, 58)], [(0, 3, 57)], [(0, 2, 62), (2, 1, 58)], [(0, 3, 65)], [(0, 2, 70), (2, 1, 69)], [(0, 2, 65), (2, 1, 60)], [(0, 3, 64)]]
ezgi(b, BA, 'korno', (.55, .8)); ezgi(b, BA, 'cello', (.55, .8)); ezgi(b + 6, BA[3:], 'keman', (.5, .72), 12); ortu(b, H, 'yayli', 53, 4, (.34, .5)); ortu(b + 2, H[1:], 'koro', 60, 3, (.22, .42)); bas(b, H, 'bas', (.5, .62)); arp(b, H, (.35, .5), adim=12)
tremolo(b + .2, 1.6, 46, (.05, .5)); zil_kabar(b + .4, 1.5, .7); vur(b + 2, CARP, .3); vur(b + 2, BDAVUL, .5); [M.nota('timpani', b + t, 1.5, m, .4) for t, m in ((2, 41), (6, 38), (8, 46), (12, 48))]
b = BAS['seker']; H = ['F', 'C7', 'F', 'Bb', 'C7', 'F']    # şeker valsi: pikolo, ksilofon, çelesta
SE = [[(0, .5, 77), (.5, .5, 76), (1, 1, 77), (2, 1, 72)], [(0, .5, 79), (.5, .5, 77), (1, 1, 76), (2, 1, 72)], [(0, 1, 77), (1, 1, 81), (2, 1, 84)], [(0, .5, 86), (.5, .5, 84), (1, 1, 82), (2, 1, 79)], [(0, .5, 79), (.5, .5, 81), (1, 1, 82), (2, 1, 76)], [(0, 1, 77), (1, 1, 72), (2, 1, 77)]]
ezgi(b, SE, 'celesta', .62, kes=.8); ezgi(b, SE, 'ksilofon', .42, kes=.5); ezgi(b, SE[:3], 'pikolo', .42, kes=.6); ezgi(b + 6, SE[3:], 'flut', .6); ezgi(b + 6, SE[3:], 'keman_k', .5); vals(b, H, g=.48); bas(b, H, 'pizz_bas', .68, 'kisa'); karsi(b, H, 'klarnet', 57, .36); ortu(b + 6, H[3:], 'yayli', 57, 3, (.38, .3))
[vur(b + i * 2 + v * V, n, g) for i in range(6) for v, n, g in ((0, BDAVUL, .22), (1, TEF, .2), (2, TEF, .16))]; suzul(b + 6.4, .6, 53, 93, (.35, .7)); vur(b + 7, CARP, .34); vur(b + 7, UCGEN, .5)
b = BAS['varis']; H = ['Dm', 'Gm', 'A', 'Bb', 'F', 'Gm']   # fagotla obua dertleşir
ezgi(b, U[:2], 'fagot', .55, -12); ezgi(b + 4, [[(0, 1, 69), (1, 1, 65), (2, 1, 64)], [(0, 2, 70), (2, 1, 69)], [(0, 1, 69), (1, 1, 72), (2, 1, 69)], [(0, 3, 67)]], 'obua', (.45, .55)); ortu(b, H[:2], 'titrek', 57, 3, (.2, .14)); ortu(b + 4, H[2:], 'yayli', 53, 4, (.22, .28)); bas(b, H, 'bas', .3); arp(b + 6, H[3:5], .25)
b = BAS['saril']                                           # sarılma: tek kemandan bütün orkestraya
ezgi(b, [[(0, 3, 64)], T[0]], 'solo_keman', (.4, .6)); ortu(b, ['C7', 'F'], 'yayli', 53, 4, (.18, .34)); bas(b, ['C7', 'F'], 'bas', (.22, .36)); H = ['Bb', 'F', 'Dm', 'Bb', 'C7']; SA = [T[1], T[2], [(0, 2, 69), (2, 1, 77)], T[5], T[6]]
arp(b + 2, ['F'], .35); arp(b + 4, H, (.4, .6), adim=12); ortu(b + 4, H, 'yayli', 53, 4, (.4, .6)); bas(b + 4, H, 'bas', (.42, .65)); karsi(b + 4, H, 'korno', 55, (.35, .62)); karsi(b + 4, H, 'cello', 48, (.4, .6)); ezgi(b + 4, SA[:2], 'solo_keman', (.65, .8)); ezgi(b + 4, SA[:2], 'keman_k', (.35, .6)); ezgi(b + 8, SA[2:], 'keman', (.85, .7), 12); ezgi(b + 8, SA[2:], 'keman_k', .6); ezgi(b + 8, SA[2:], 'flut', .55, 12); ortu(b + 8, H[2:], 'koro', 60, 3, .4)
tremolo(b + 6.4, 1.55, 45, (.05, .55)); zil_kabar(b + 6.4, 1.55, .8); suzul(b + 7.2, .78, 48, 96, (.3, .7)); vur(b + 8, CARP, .45); vur(b + 8, BDAVUL, .5); M.nota('timpani', b + 8, 1.6, 38, .6); M.nota('timpani', b + 12, 1.6, 48, .4)
b = BAS['uyku']; H = ['F', 'Bb', 'F', 'C', 'Bb', 'C7']     # ninni geri döner
ezgi(b, T[:4] + [[(0, 2, 70), (2, 1, 74)], [(0, 3, 72)]], 'flut', (.5, .36)); ezgi(b, T[:4], 'celesta', .32, 12); ortu(b, H, 'yayli', 53, 4, (.32, .2)); bas(b, H, 'bas', (.34, .22)); arp(b, H, (.36, .24)); karsi(b + 4, H[2:], 'klarnet', 55, (.28, .2))
b = BAS['donus']; H = ['F', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C7']
ezgi(b, T[:6] + [[(0, 1.5, 64), (1.5, .5, 65), (2, 1, 67)]], 'kutu', (.62, .52), 12); ortu(b, H, 'yayli', 53, 3, (.08, .12)); bas(b + 4, H[2:], 'bas', .2); arp(b, H, (.24, .3)); M.nota('solo_keman', b + 8, 2.04, 69, .3); M.nota('solo_keman', b + 10, 2.04, 70, .32); M.nota('solo_keman', b + 12, 2, 67, .28)
ortu(b + 14, ['F'], 'yayli', 53, 4, .16); M.nota('bas', b + 14, 2, 41, .2); M.nota('kutu', b + 14, 2, 77, .4); M.nota('piyano', b + 14, 2.2, 41, .3); [M.nota('arp', b + 14.05 + k * .14, 2.5, m, .32) for k, m in enumerate([53, 60, 65, 69, 72, 77, 81])]

# =============================== KARAKTERLERİN ÇALGILARI
def kn(plan, cal, t, sure, m, g=.6, kay=None, sis=None): K.nota(cal, BAS[plan] + t, sure, m, g, kay, sis)
def ada(plan, t, tur):
    N = {'hm': [(0, .22, 72, [(0, 0), (1, 0)]), (.24, .34, 76, [(0, -1), (.5, 0), (1, 1.5)])], 'soru': [(0, .5, 74, [(0, -2), (.4, 0), (1, 3)])], 'uzgun': [(0, .3, 74, None), (.3, .6, 70, [(0, 1), (.4, 0), (1, -1.5)])],
         'aha': [(0, .14, 72, None), (.15, .14, 77, None), (.3, .7, 84, [(0, -1), (.2, 0), (1, 0)])], 'gul': [(k * .13, .1, m, None) for k, m in enumerate((84, 81, 84, 81, 79, 81, 77))], 'yihu': [(0, .9, 77, [(0, 0), (.45, 7), (.7, 7), (1, 5)])], 'uyku': [(0, .8, 72, [(0, 0), (.5, -1), (1, -3)])]}[tur]
    for a, s, m, k in N: kn(plan, 'flut.ada', t + a, s, m, .72 if tur != 'uyku' else .3, k, [(0, .8), (.3, 1), (1, .5)])
def ay(plan, t, tur, g=.7):
    N = {'ah': (0, .75, 45, [(0, 1), (.3, 0), (1, -2)]), 'soru': (0, .7, 48, [(0, 0), (.5, 0), (1, 3)]), 'oh': (0, 1.1, 53, [(0, -3), (.35, 0), (.7, 0), (1, -2)]), 'evet': None}[tur]
    if N: kn(plan, 'fagot.ay', t, N[1], N[2], g, N[3], [(0, .6), (.35, 1), (1, .35)])
    else: kn(plan, 'fagot.ay', t, .22, 50, g); kn(plan, 'fagot.ay', t + .26, .4, 53, g)
def titreme(plan, t, sure, g=.4, tohum=1):               # diş takırtısı: ksilofon + kastanyet
    r = np.random.default_rng(tohum); s = 0
    while s < sure:
        for k in range(int(r.integers(5, 9))): kn(plan, 'ksilofon.dis', t + s + k * .07, .06, 74 + k % 2, g * r.uniform(.6, 1)); kn(plan, 'kastanyet', t + s + k * .07, .06, 72, g * .55)
        s += r.uniform(.95, 1.35)
def isilti(plan, t, tohum=1, g=.4, n=9):                 # yıldız tozu: çelesta + çan ağacı
    r = np.random.default_rng(tohum); P = [m for m in range(77, 104) if m % 12 in (5, 7, 9, 0, 2)]
    for k in range(n): kn(plan, 'celesta.yildiz', t + k * .07, .7, P[int(r.integers(0, len(P)))], g * (1 - .5 * k / n))
    kn(plan, 'vurmali', t, 1.2, CAN, g * .5)
def balina(plan, t, tur=1, g=.7):                        # balina şarkısı: çelloda uzun kaydırmalar, uzakta korno
    k, s, m = {1: ([(0, -5), (.25, 3), (.45, 0), (.75, 7), (1, 2)], 3.4, 50), 2: ([(0, 0), (.3, 5), (.6, -2), (1, 5)], 4.0, 50), 3: ([(0, 5), (.5, 0), (1, -5)], 2.8, 53)}[tur]; q = [(0, .2), (.3, 1), (.8, .8), (1, .1)]
    kn(plan, 'cello.balina', t, s, m, g, k, q); kn(plan, 'korno.balina', t + .06, s, m, g * .6, k, q)

titreme('oda', 3, 6, .22); ada('oda', 4.4, 'soru')
titreme('hapsu', .2, 3.6, .42, 3)
for t, m, s in ((4.35, 45, .5), (5.05, 48, .5), (5.75, 52, .8)): kn('hapsu', 'fagot.ay', t, s, m, .75, [(0, -2), (1, 3)], [(0, .4), (1, 1)]); kn('hapsu', 'trombon', t, s, m, .45, [(0, -2), (1, 3)], [(0, .3), (1, 1)])
h = 6.58; kn('hapsu', 'trombon', h, .55, 57, .95, [(0, 3), (.25, 0), (1, -9)], [(0, 1), (.4, .8), (1, .2)]); kn('hapsu', 'fagot.ay', h, .5, 57, .9, [(0, 3), (1, -9)], [(0, 1), (1, .2)]); [kn('hapsu', 'vurmali', h, 2, n, g) for n, g in ((BDAVUL, .9), (CARP, .75), (TRAMPET, .5))]; kn('hapsu', 'timpani', h, 1.5, 41, .9); [kn('hapsu', 'pikolo', h + .02 + k * .035, .06, 96 - k, .6) for k in range(9)]
for k in range(14): kn('hapsu', 'celesta.yildiz', 6.95 + k * .115, .5, 98 - k * 2 - (k % 3 == 0), .55 - .025 * k); kn('hapsu', 'pizz', 6.95 + k * .115, .3, 86 - k * 2 - (k % 3 == 0), .4 - .02 * k)
ay('hapsu', 8.6, 'ah', .6)
ada('fikir', .4, 'soru'); ada('fikir', 2.6, 'uzgun'); ada('fikir', 5.55, 'aha'); isilti('fikir', 5.6, 3); ada('fikir', 8.1, 'gul')
for t, m in ((1.05, 60), (1.55, 65), (2.45, 72)): kn('kutu', 'pizz', t, .3, m, .8, [(0, -5), (.35, 0), (1, 0)]); kn('kutu', 'tahta', t, .2, m + 6, .55)
kn('kutu', 'vurmali', 2.6, 1, UCGEN, .5); ada('kutu', 5.5, 'yihu'); isilti('kutu', 9.4, 5); ada('kutu', 9.3, 'gul')
ada('bulutlar', 2.4, 'yihu'); ada('bulutlar', 5.2, 'gul')
balina('balina', 1.0, 1); balina('balina', 7.6, 2, .6); balina('balina', 11.1, 3, .4); ada('balina', 5.2, 'aha'); [isilti('balina', 6.3 + k * .9, k + 9, .3, 7) for k in range(6)]
ada('seker', 7.5, 'yihu'); ada('seker', 8.7, 'gul'); [kn('seker', 'pizz', 7.1 + k * .07, .2, 72 + (k * 5) % 17, .5 - .02 * k) for k in range(14)]; [isilti('seker', t, k + 20, .25, 6) for k, t in enumerate((1.2, 3.6, 9.6))]
titreme('varis', .1, 3.3, .36, 7); ay('varis', 4.1, 'soru'); ada('varis', 5.1, 'hm'); kn('varis', 'pizz', 7.85, .3, 77, .7); kn('varis', 'tahta', 7.85, .2, 84, .4); ay('varis', 8.3, 'evet'); ada('varis', 9.7, 'uzgun'); titreme('varis', 10.7, 1.1, .3, 9)
titreme('saril', .2, 2.2, .22, 8); isilti('saril', 2.7, 31, .4); isilti('saril', 4.4, 32, .4); isilti('saril', 5.9, 33, .4); ay('saril', 4.7, 'oh', .5); ay('saril', 8.7, 'oh', .7); ada('saril', 10.0, 'gul')
P = [m for m in range(77, 106) if m % 12 in (5, 7, 9, 0, 2)]
for i in range(26): kn('saril', 'celesta.yildiz', 9.6 + i * .16, .9, P[(i * 3) % len(P)], .42); (i % 4 == 0) and kn('saril', 'glock', 9.6 + i * .16, .9, P[(i * 3) % len(P)], .3)
kn('uyku', 'trombon', 1.25, 2.2, 48, .55, [(0, -3), (.35, 5), (.55, 5), (1, -7)], [(0, .2), (.45, 1), (1, .1)]); kn('uyku', 'fagot.ay', 1.25, 2.2, 48, .55, [(0, -3), (.35, 5), (.55, 5), (1, -7)], [(0, .2), (.45, 1), (1, .1)]); balina('uyku', 4.3, 3, .25)
for t in (5.2, 9.2): kn('uyku', 'fagot.ay', t, 1.5, 41, .22, None, [(0, .1), (.6, 1), (1, .1)]); kn('uyku', 'flut.ada', t + 1.9, .8, 77, .2, [(0, 0), (1, -4)], [(0, .3), (.4, 1), (1, .1)])
for k in range(8): kn('uyku', 'celesta.yildiz', 5.2 + k * .4, .9, P[(k * 3) % len(P)], .26)
[isilti('donus', t, k, .3, 7) for t, k in ((1.6, 41), (3.4, 42), (5.7, 43))]; suzul(BAS['donus'] + 6.6, .9, 89, 60, (.4, .22), K); ada('donus', 9.2, 'uyku')

# =============================== DOĞAL SESLER (yalnızca hava, kumaş, nefes)
def e(plan, t, d, g=.4, pan=0.): F.ekle(BAS[plan] + t, d, g, pan)
def suz(x, lo, hi): return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x).astype(np.float32)
def esinti(sure, lo, hi, tohum, tepe=.4):                # süzgeci kayan, yumuşak hava sesi
    n = tt(sure); u = n / sure; x = gurultu(sure, tohum)[:len(n)]; a, c, d = suz(x, lo, lo * 2.2), suz(x, lo * 1.8, hi * .7), suz(x, hi * .6, hi); z = np.where(u < tepe, (u / tepe) ** 2, ((1 - u) / (1 - tepe)) ** 1.6); return ((a + c * z + .5 * d * z ** 2) * z).astype(np.float32)
def kumas(tohum=7): n = tt(.55); r = np.random.default_rng(tohum); q = np.interp(n, np.linspace(0, .55, 14), r.uniform(.2, 1, 14)); return suz(gurultu(.55, tohum)[:len(n)], 900, 5200) * np.sin(np.pi * n / .55) ** 1.5 * q
def ruzgar(sure, tohum): n = tt(sure); r = np.random.default_rng(tohum); q = np.interp(n, np.linspace(0, sure, int(sure / 1.3) + 2), r.uniform(.25, 1, int(sure / 1.3) + 2)); return suz(gurultu(sure, tohum)[:len(n)], 140, 620) * q * np.clip(np.minimum(n, sure - n) / .8, 0, 1)
def pervane(sure, hiz=9, tohum=2):                       # karton pervane pırpırı
    n = tt(sure); f = .5 + .5 * np.sin(2 * np.pi * hiz * n + .6 * np.sin(n * 1.7)); return suz(gurultu(sure, tohum)[:len(n)], 180, 1500) * f ** 5 * np.clip(np.minimum(n / .5, (sure - n) / 1.2), 0, 1)
e('oda', 0, ortam('circir', 10, 1), .16); e('hapsu', 0, ruzgar(10, 2), .35); n = tt(.8); e('hapsu', 6.56, suz(gurultu(.8, 5)[:len(n)], 700, 7500) * np.exp(-n * 8) * np.clip(n * 120, 0, 1), .8); e('hapsu', 6.7, esinti(1.6, 250, 3500, 6, .15), .6)
for t, g in ((4.35, .15), (5.05, .2), (5.7, .3)): e('hapsu', t, esinti(.6, 700, 4000, int(t * 10), .7), g)
e('fikir', 4.3, kumas(7), .5); e('fikir', 7.05, esinti(.6, 400, 4500, 8), .5); e('fikir', 7.35, kumas(9), .4)
for t in (1.0, 1.5, 2.4): e('kutu', t, kumas(int(t * 10)), .35)
e('kutu', 4.0, pervane(7.8), .5); e('kutu', 5.1, esinti(1., 200, 3000, 11), .55); e('kutu', 8.1, esinti(1.5, 250, 4200, 12), .7)
e('bulutlar', 0, ruzgar(10, 4), .6); e('bulutlar', 0, pervane(9.8), .22); [e('bulutlar', t, esinti(1.4, 220, 2800, int(t * 9)), .4, p) for t, p in ((1.2, -.6), (4.4, .6), (7.7, -.5))]
e('balina', 0, ortam('dalga', 14, 5), .8); e('balina', 1.1, esinti(3., 160, 3200, 14, .25), .9); e('balina', 0, pervane(13), .1); [e('balina', 6.3 + k * 1.8, esinti(1.2, 800, 6000, 20 + k, .2), .25, -.3) for k in range(3)]
e('seker', 0, pervane(11), .14); e('seker', 6.7, esinti(1.4, 300, 4500, 15), .7); e('seker', 7.9, esinti(1.6, 260, 3200, 16), .4)
e('varis', 0, ruzgar(12, 6), .35); e('varis', 0, pervane(3), .16, -.4); e('varis', 6.4, esinti(.9, 400, 4000, 17), .4); e('saril', 5.8, esinti(2.4, 200, 3000, 18, .6), .6); e('saril', 7.4, kumas(19), .4); e('uyku', 1.3, esinti(2.1, 350, 2600, 21, .5), .25); e('uyku', 5.6, pervane(5.5), .1, -.6)
for p, S_, g in (('uyku', (5.2, 9.2), .3), ('donus', (8.4, 12.4), .14)): [e(p, t, esinti(1.7, 220, 1100, int(t), .5), g) for t in S_]
e('donus', 0, ortam('circir', 15, 9), .15); e('donus', 7.2, kumas(23), .3, -.4)

# =============================== KARIŞIM
n = int(TOP * SR); mk, ms = M.cal(TOP); kk, ks = K.cal(TOP); f = F.a[:n]
def parlat(x):   # 320 Hz çevresini seyrelt, 4 kHz üstünü hafif aç
    a = signal.sosfiltfilt(signal.butter(1, [190, 520], 'band', fs=SR, output='sos'), x, axis=0); b = signal.sosfiltfilt(signal.butter(1, 4000, 'high', fs=SR, output='sos'), x, axis=0); return (x - .24 * a + .30 * b).astype(np.float32)
DOGAL = .10   # doğal seslerin çalgılara göre düzeyi
def pik(x): return np.abs(x).max()
m = parlat(mk + salon(ms) * .55); k = kk + salon(ks, tohum=6) * .5; f = f + salon(f, 1.2, tohum=7) * .15
son = np.ones(n); u = int(1.4 * SR); son[-u:] = np.linspace(1, 0, u) ** 1.5; o = .85 / pik(m)
def rms(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('RMS müzik/karakter/doğal', *(round(rms(x * o), 1) for x in (m, k, f)))
for ad, s, *_ in PL: q = slice(BAS[ad] * SR, (BAS[ad] + s) * SR); print(f'{ad:9s}', *(round(rms(x[q] * o), 1) for x in (m, k, f)))
wav_yaz(B / 'ses' / 'muzik.wav', m * o * son[:, None]); q = (k + f * DOGAL) * o * son[:, None]
wav_yaz(B / 'ses' / 'efekt.wav', q * min(1, .95 / pik(q))); print('tepe efekt', pik(q)); print({**M.tepe, **{'K:' + a: b for a, b in K.tepe.items()}})
(B / 'zamanlama.json').write_text(json.dumps({'segmentler': [{'tip': 'plan', 'ad': a, 'bas': BAS[a], 'sure': s} for a, s, *_ in PL], 'toplam': TOP}, ensure_ascii=False, indent=1), encoding='utf-8')
