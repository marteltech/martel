#!/usr/bin/env python3
"""Burnum Nerede?: komedi polkası (Do majör, 4/4, 120 vuruş; 1 ölçü = 2 sn), orkestra. Şakalar tam karesinde çalgılarla vurulur.
Kardan adam = klarnet, tavşan = obua, kuş = pikolo, düşen burunlar = trombon. Çalıştır: /opt/b3d/bin/python bolumler/003-burnum-nerede/ses.py"""
import sys, json, re, ast
from pathlib import Path
B = Path(__file__).resolve().parent; sys.path.insert(0, str(B.parents[1] / 'motor'))
from duzen import *
PL = ast.literal_eval(re.search(r'PLANLAR = (\[.*?\)\])', (B / 'film.py').read_text(encoding='utf-8'), re.S).group(1))
BAS, an = {}, 0
for ad, s, *_ in PL: BAS[ad] = an; an += s
TOP = an; M, K, F = Orkestra(1), Orkestra(2), Iz(TOP); D, E = Duzen(M, .5), Duzen(K, .5)
A = [[(0, .5, 67), (.5, .5, 72), (1, .5, 76), (1.5, .5, 72), (2, 1, 79), (3, 1, 76)], [(0, .5, 77), (.5, .5, 76), (1, .5, 74), (1.5, .5, 72), (2, 1, 74), (3, 1, 67)], [(0, .5, 67), (.5, .5, 71), (1, .5, 74), (1.5, .5, 71), (2, 1, 77), (3, 1, 74)], [(0, .5, 76), (.5, .5, 77), (1, .5, 76), (1.5, .5, 74), (2, 2, 72)]]; HA = ['C', 'G7', 'G7', 'C']
C = [[(0, 1, 81), (1, .5, 79), (1.5, .5, 77), (2, 1, 84), (3, 1, 81)], [(0, 1, 79), (1, .5, 76), (1.5, .5, 72), (2, 2, 67)], [(0, .5, 71), (.5, .5, 72), (1, .5, 74), (1.5, .5, 71), (2, 1, 77), (3, 1, 74)], [(0, 1, 72), (1, .5, 67), (1.5, .5, 71), (2, 2, 72)]]; HC = ['F', 'C', 'G7', 'C']
SOL = [(0, 1), (.4, .9), (1, .3)]
def kn(p, cal, t, sure, m, g=.65, kay=None, sis=None, insan=.3): K.nota(cal, BAS[p] + t, sure, m, g, kay, sis or SOL, insan)
def pok(p, t, m=72, g=.8): kn(p, 'tahta', t, .15, m, g); kn(p, 'pizz', t, .25, m, g * .9); kn(p, 'pizz_bas', t, .3, m - 24, g * .6)          # burun takılır/çıkar
def boing(p, t, m=60, g=.7): kn(p, 'marimba', t, .5, m, g); kn(p, 'pizz.kay', t, .5, m, g, [(0, -5), (.2, 3), (.4, -2), (.6, 1.5), (1, 0)])
def kay(p, cal, t, sure, m, a, b, g=.6): kn(p, cal, t, sure, m, g, [(0, a), (1, b)], [(0, .7), (.5, 1), (1, .5)])
def kus(p, t, tur='cik', g=.5):
    for dt, s, m, k in {'cik': [(0, .07, 91, 3), (.12, .07, 91, 3), (.24, .12, 96, -4)], 'hayir': [(0, .11, 88, -2), (.2, .11, 86, -2), (.4, .11, 88, -2), (.6, .16, 84, -3)], 'saskin': [(0, .3, 86, 6)], 'gul': [(i * .1, .06, 96 - i % 2 * 3, 0) for i in range(9)]}[tur]: kn(p, 'pikolo.kus', t + dt, s, m, g, [(0, 0), (1, k)])
def kardan(p, t, tur, g=.7):
    for dt, s, m, k in {'hm': [(0, .2, 60, [(0, 0), (1, 0)]), (.22, .4, 64, [(0, -1), (1, 3)])], 'of': [(0, .9, 60, [(0, 2), (.3, 0), (1, -5)])], 'aa': [(0, 1.3, 72, [(0, -7), (.15, 2), (.6, 3), (1, -3)])], 'tada': [(0, .14, 67, None), (.16, .6, 72, None)], 'gul': [(i * .125, .09, 76 - (i % 4) * 2 - (i // 4), None) for i in range(9)], 'oh': [(0, .6, 67, [(0, -4), (.4, 0), (1, 2)])], 'nefes': [(0, .5, 55, [(0, 0), (1, 10)])]}[tur]: kn(p, 'klarnet.kardan', t + dt, s, m, g, k)
def tavsan(p, t, tur, g=.65):
    for dt, s, m, k in {'hop': [(0, .12, 76, [(0, -4), (1, 2)])], 'mmm': [(0, .7, 74, [(0, 0), (.5, 2), (1, -1)])], 'eyvah': [(0, .25, 72, [(0, 0), (1, 1)]), (.3, .55, 68, [(0, 1), (1, -3)])], 'gul': [(i * .11, .08, 84 - (i % 3) * 3, None) for i in range(9)], 'al': [(0, .2, 72, None), (.22, .2, 76, None), (.44, .5, 79, [(0, -1), (.3, 0), (1, 0)])]}[tur]: kn(p, 'obua.tavsan', t + dt, s, m, g, k)
def e(p, t, d, g=.4, pan=0.): F.ekle(BAS[p] + t, d, g, pan)

# ================ acilis: neşeli polka, kuş konunca müzik tek ayak üstünde kalır
b = BAS['acilis']; D.polka(b, HA, .48); D.ezgi(b, A, 'klarnet', .62, kes=.75); D.ezgi(b, A, 'ksilofon', .38, 12, .5); D.ezgi(b + 4, A[2:], 'flut', .5, 12, .8); D.ortu(b + 4, HA[2:], 'yayli', 55, 3, .2); [D.vur(b + i * .5 + .5, UCGEN, .16) for i in range(0, 14, 2)]; D.suz(b, .5, 55, 84, (.2, .4))
for i, m in enumerate((67, 71, 74, 77, 79, 77, 74, 71)): M.nota('pizz', b + 8 + i * .5, .3, m, .36 - .02 * i)
M.nota('titrek', b + 10, 2, 67, .16); M.nota('titrek', b + 10, 2, 71, .16); kus('acilis', 5.6); kus('acilis', 7.0); pok('acilis', 8.42, 76, .5); kus('acilis', 9.4, g=.6); kus('acilis', 10.4); kardan('acilis', 10.45, 'hm')
# ================ dusus
b = BAS['dusus']; [M.nota('pizz_bas', b + i * .5, .3, (43, 38)[i % 2], .4) for i in range(8)]
for t, a in ((1.0, 0), (2.2, -3), (3.4, -7)): boing('dusus', t, 67 + a, .6); kay('dusus', 'trombon', t + .05, .75 if a > -7 else 1.15, 58 + a, 0, -4 if a > -7 else -9, .55); kus('dusus', t - .1, 'cik', .4)
kus('dusus', 4.45, 'saskin'); pok('dusus', 4.7, 79, 1.); D.vur(b + 4.7, UCGEN, .4); kn('dusus', 'marimba', 5.54, .3, 55, .6); kn('dusus', 'marimba', 6.04, .3, 60, .45); kn('dusus', 'marimba', 6.25, .3, 62, .3)
for i in range(4): kn('dusus', 'tahta', 6.95 + i * .42, .1, 74 - i % 2 * 3, .5); kn('dusus', 'pizz', 6.95 + i * .42, .2, 67 - i % 2, .4)
kardan('dusus', 8.0, 'hm', .5); D.trem(b + 8.6, .45, 43, (.2, .7)); kardan('dusus', 9.0, 'aa', .9); [M.nota('trompet', b + 9.0, 1.2, m, .75, sis=SOL) for m in (63, 69, 72)]; [M.nota('titrek', b + 9, 1.4, m, .7) for m in (60, 63, 66, 69, 72)]; D.vur(b + 9, CARP, .7); D.vur(b + 9, BDAVUL, .8); M.nota('timpani', b + 9, 1, 42, .8)
D.polka(b + 10.5, ['G7'], (.4, .6)) ; kardan('dusus', 10.9, 'oh', .7)
# ================ yuvar: kovalamaca
b = BAS['yuvar']; GA = [[(i * .5, .5, m) for i, m in enumerate(q)] for q in ((69, 72, 76, 72, 81, 76, 72, 76), (71, 74, 80, 74, 83, 80, 74, 71))]; D.ezgi(b, GA, 'keman_k', (.5, .62), kes=.6); D.ezgi(b, GA, 'ksilofon', .4, 0, .4); D.polka(b, ['Am', 'E7'], .55); D.ezgi(b + 4, [[(i * .5, .5, 69 + i) for i in range(2)]], 'keman_k', .7, kes=.6)
for t, m in ((.85, 60), (1.65, 57), (2.7, 53)): boing('yuvar', t, m, .7)
D.trem(b + 2.7, 2.15, 40, (.15, .8)); D.trem(b + 2.7, 2.15, ZIL, (.03, .5), 'vurmali', 14); D.suz(b + 2.9, 1.95, 48, 88, (.3, .75), 'keman_k', tuple(range(12))); D.vur(b + 4.9, CARP, .8); D.vur(b + 4.9, BDAVUL, .9); M.nota('timpani', b + 4.9, 1, 40, .85); M.nota('tuba', b + 4.9, .5, 40, .7)
kn('yuvar', 'flut.islik', 4.95, 1.3, 79, .7, [(0, -6), (.45, 9), (1, -12)], [(0, .6), (.5, 1), (1, .8)]); boing('yuvar', 6.25, 55, .8); pok('yuvar', 6.25, 67, .7)
for i, m in enumerate((57, 64, 60, 64, 56, 62, 59)): M.nota('pizz', b + 6.95 + i * .25, .2, m, .42); M.nota('fagot', b + 6.95 + i * .25, .12, m - 12, .3, sis=SOL)
tavsan('yuvar', 7.4, 'hop', .5); tavsan('yuvar', 7.95, 'hop', .5); tavsan('yuvar', 8.35, 'mmm', .5); D.suz(b + 8.55, .4, 88, 50, (.6, .4)); pok('yuvar', 8.95, 60, .6); M.nota('pizz_bas', b + 9.5, .4, 36, .6); M.nota('pizz', b + 9.5, .4, 72, .5)
# ================ muz
b = BAS['muz']; kay('muz', 'klarnet.kardan', .3, .6, 60, 0, 7, .45); pok('muz', 1.05, 76); kardan('muz', 1.45, 'tada', .75); D.ezgi(b + 1.5, [[(0, .5, 60), (.5, .5, 64), (1, .5, 67), (1.5, .5, 64), (2, 1, 72)]], 'fagot', .7, -12, .6); D.polka(b, ['C'], .5); D.polka(b + 2, ['C'], .42); [M.nota('yayli', b + 3.05, 1.7, m, .3) for m in (57, 60, 63)]; [M.nota('pizz_bas', b + 5.75 + i * .25, .2, m, .55) for i, m in enumerate((36, 43, 36))]; [M.nota('pizz', b + 1.5 + i * .5, .2, m, .4) for i, m in enumerate((72, 76, 72))]; kus('muz', 2.05, 'hayir', .6)
kay('muz', 'trombon', 3.05, 1.65, 60, 0, -11, .75); kay('muz', 'fagot', 3.05, 1.65, 48, 0, -8, .5); pok('muz', 5.0, 72, .9); kn('muz', 'flut.islik', 5.05, .65, 79, .5, [(0, -2), (.4, 5), (1, -6)]); boing('muz', 5.75, 72, .6); D.vur(b + 5.76, UCGEN, .6); kus('muz', 5.85, 'saskin', .5)
for t, m in ((6.5, 67), (6.75, 66), (7.0, 65), (7.25, 64)): M.nota('sordin', b + t, .22 if t < 7.2 else .7, m, .8, kay=[(0, 0), (1, 0 if t < 7.2 else -2)], sis=SOL)
# ================ boru
b = BAS['boru']; pok('boru', 1.05, 74); [M.nota('pizz_bas', b + t, .3, m, .45) for t, m in ((0, 36), (.5, 43), (1.5, 36), (2.0, 43), (3.5, 36), (4.4, 43), (4.6, 43), (4.8, 43))]; kardan('boru', 1.85, 'nefes', .4)
kn('boru', 'trompet', 2.4, .5, 67, .85, [(0, -2), (.3, .5), (.7, -.5), (1, 1)], [(0, 1), (.8, .9), (1, .4)]); kus('boru', 2.75, 'saskin', .6); kardan('boru', 3.35, 'nefes', .4); kn('boru', 'trompet', 3.9, .15, 72, .7); kn('boru', 'trompet', 4.1, .25, 76, .7)
D.trem(b + 4.9, 1.25, 43, (.1, .8)); D.trem(b + 4.9, 1.25, TRAMPET, (.05, .6), 'vurmali', 16); D.suz(b + 4.9, 1.25, 55, 86, (.3, .7), 'keman_k', tuple(range(12)))
[kn('boru', c, 6.2, 1.15, m, .6, [(0, -1), (.08, 0), (.85, 0), (1, 1)], [(0, 1), (.9, 1), (1, .4)]) for c, m in (('trompet', 79), ('trompet.b', 76), ('trompet.c', 72), ('trombon', 55), ('korno', 64), ('tuba', 36))]; D.vur(b + 6.2, CARP, .8); D.vur(b + 6.2, BDAVUL, .8)
for i in range(7): kn('boru', 'timpani', 6.98 + i * .07, .4, 41, .5 + .06 * i)
D.vur(b + 7.45, BDAVUL, 1.); D.vur(b + 7.45, CARP, .5); M.nota('tuba', b + 7.45, .8, 29, .7, sis=SOL); kn('boru', 'sordin', 8.9, .8, 67, .55, [(0, 0), (.3, 0), (1, -4)], [(0, .8), (1, .2)]); D.vur(b + 9.75, UCGEN, .25)
# ================ balon
b = BAS['balon']; pok('balon', 1.05, 77, .7); [M.nota('pizz_bas', b + t, .3, m, .42) for t, m in ((0, 36), (.5, 43), (1.5, 36))]
for t, m in ((2.0, 57), (3.1, 62), (4.2, 67)): kay('balon', 'klarnet.kardan', t, .65, m, 0, 8, .65); kay('balon', 'fagot', t, .65, m - 12, 0, 8, .5); M.nota('pizz_bas', b + t - .45, .3, 43, .5)
D.trem(b + 4.9, 1.2, 79, (.1, .4), 'marimba', 14); [M.nota('titrek', b + 4.9, 1.2, m, .3) for m in (67, 71, 74, 77)]; pok('balon', 6.15, 84, .5); D.suz(b + 6.15, .7, 55, 91, (.3, .5))
U = [[(0, 1, 79), (1, 1, 76), (2, 2, 84)], [(0, .5, 83), (.5, .5, 81), (1, 1, 79)]]; D.ezgi(b + 6.5, U, 'celesta', .6, kes=1); D.ezgi(b + 6.5, U, 'flut', .45, kes=1); D.arp(b + 6.5, ['C'], .4); D.ortu(b + 6.5, ['C', 'G7'], 'koro', 60, 3, .35, 1.3); D.ortu(b + 6.5, ['C', 'G7'], 'yayli', 55, 4, .3, 1.3); kardan('balon', 7.4, 'oh', .5)
kardan('balon', 9.05, 'aa', .8); [M.nota('titrek', b + 9.05, 1.6, m, .5 + .02 * i) for i, m in enumerate((60, 63, 66, 69))]; D.vur(b + 9.05, BDAVUL, .5); [M.nota('pizz_bas', b + 9.1 + i * .2, .15, 40 + i, .5) for i in range(8)]; kus('balon', 9.9); kus('balon', 10.3)
pok('balon', 10.7, 84, 1.); D.vur(b + 10.7, TRAMPET, 1.); D.vur(b + 10.7, BDAVUL, .8); D.vur(b + 10.7, CARP, .45); kn('balon', 'flut.islik', 10.78, 1.22, 84, .75, [(0, 4), (1, -12)], [(0, .8), (.7, 1), (1, .7)]); D.trem(b + 10.9, 1.05, 45, (.2, .7))
boing('balon', 12.0, 48, .9); D.vur(b + 12.0, BDAVUL, .9); M.nota('tuba', b + 12.0, .35, 36, .8, sis=SOL); D.vur(b + 12.05, UCGEN, .5); kus('balon', 12.7, 'saskin', .5)
TA = [[(v, d, 144 - m) for v, d, m in o] for o in A]; D.ezgi(b + 13, [TA[0]], 'fagot', .55, -12, .6); [M.nota('pizz', b + 13.25 + i * .5, .2, 64 + i % 2 * 3, .32) for i in range(4)]; kardan('balon', 15.1, 'hm', .55)   # ters kafa: ezgi de baş aşağı
# ================ ters
b = BAS['ters']; D.ezgi(b, [TA[3][:4]], 'fagot', .5, -12, .6); kardan('ters', 1.1, 'hm', .5)
for t0, m in ((1.9, 60), (3.6, 64)): [kn('ters', 'tahta', t0 + k * .07, .06, 70 + k, .55) for k in range(5)]; kay('ters', 'klarnet.kardan', t0, .45, m, 0, 6, .5); pok('ters', t0 + .42, m + 12, .6)
kus('ters', 2.7, 'hayir', .4); D.suz(b + 5.0, 1.5, 55, 96, (.4, .75), 'keman_k', tuple(range(12))); D.suz(b + 5.0, 1.5, 60, 100, (.3, .6), 'ksilofon', tuple(range(12))); D.trem(b + 5, 1.5, 43, (.1, .6)); pok('ters', 6.55, 79, .9); D.vur(b + 6.55, CARP, .4)
TT = (72, 74, 76, 78, 80, 82, 84, 82, 80, 78, 76, 74); [M.nota('celesta', b + 6.8 + i * .14, .6, TT[i % 12] + 5, .5 - .015 * i) for i in range(12)]; [M.nota('kutu', b + 6.87 + i * .14, .6, TT[(i + 4) % 12] + 12, .35) for i in range(12)]; kn('ters', 'klarnet.kardan', 6.9, 1.5, 64, .5, [(k / 12, 1.6 * (-1) ** k) for k in range(13)]); kus('ters', 7.0, 'gul', .4)
kardan('ters', 8.75, 'of', .6); [M.nota('yayli', b + 8.6, 1.4, m, .25) for m in (57, 60, 64)]; M.nota('cello', b + 8.6, 1.4, 45, .4)
# ================ tavsan
b = BAS['tavsan']; pok('tavsan', .62, 72, .6); tavsan('tavsan', .75, 'hop'); TV = [[(0, .5, 69), (1, .5, 72), (1.5, .5, 74), (2, .5, 76), (3, .5, 72)]]; D.ezgi(b + 1, TV, 'marimba', .5, 0, .5); D.ezgi(b + 1, TV, 'pizz', .5, 0, .5); [M.nota('pizz_bas', b + 1 + i * .5, .3, (45, 40)[i % 2], .42) for i in range(4)]; tavsan('tavsan', 1.9, 'mmm'); D.trem(b + 2.7, .85, 76, (.1, .4), 'marimba', 14)
b2 = b + 3.7; [M.nota('yayli', b2, 1.1, m, .26) for m in (57, 60, 64)]; M.nota('solo_keman', b2, 1.1, 76, .5, kay=[(0, 0), (.7, 0), (1, -2)]); M.nota('pizz', b + 4.9, .3, 72, .5); M.nota('pizz', b + 5.15, .3, 76, .5); [M.nota('yayli', b + 5.7, 1., m, .28) for m in (57, 62, 65)]; M.nota('solo_keman', b + 5.7, 1., 74, .5, kay=[(0, 0), (.7, 0), (1, -2)]); M.nota('pizz', b + 6.75, .3, 71, .5); M.nota('pizz', b + 6.95, .3, 74, .5)
D.trem(b + 7.05, .42, 77, (.2, .6), 'marimba', 16); [kn('tavsan', 'kastanyet', 7.5 + k * .03, .05, 72, .8) for k in range(3)]; kn('tavsan', 'tahta', 7.5, .1, 80, .8); [kn('tavsan', 'tahta', 7.72 + k * .285 / 2, .06, 76 - k % 2 * 4, .38) for k in range(9)]; tavsan('tavsan', 9.05, 'eyvah')
for k in range(4): boing('tavsan', 9.92 + k * .72, 60 + 2 * k, .5); tavsan('tavsan', 9.95 + k * .72, 'hop', .5)
tavsan('tavsan', 13.0, 'al'); D.ortu(b + 12, ['F', 'G7', 'C', 'C'], 'yayli', 53, 4, (.2, .5), 1.0); D.suz(b + 13.3, .7, 55, 91, (.3, .6)); kardan('tavsan', 14.15, 'oh', .8); D.ezgi(b + 14, [A[0]], 'keman_k', .55, kes=.8); D.polka(b + 14, ['C'], .45)
# ================ takma
b = BAS['takma']; [M.nota('pizz', b + i * .5, .3, m, .4) for i, m in enumerate((67, 71, 74))]; D.suz(b + 1.35, .58, 55, 88, (.3, .6)); tavsan('takma', 1.35, 'hop', .8); pok('takma', 1.95, 79, 1.); kn('takma', 'ksilofon', 1.95, .3, 84, .9); kn('takma', 'vurmali', 1.95, .5, TRAMPET, .6); D.vur(b + 1.95, UCGEN, .5); [M.nota('pizz', b + 2.5 + i * .25, .2, m, .35) for i, m in enumerate((72, 71, 72))]
for i in range(6): kn('takma', 'klarnet.kardan', 3.35 + i * .12, .06, 76 + i % 2 * 2, .5)
D.trem(b + 3.45, .5, 43, (.15, .5)); kardan('takma', 4.6, 'gul', .7); D.vur(b + 4, CARP, .3); D.ezgi(b + 4, C[:3], 'keman', (.75, .6), 0, .95); D.ezgi(b + 4, C[:3], 'flut', .55, 12, .9); D.ortu(b + 4, HC[:3], 'yayli', 53, 4, (.45, .3)); D.polka(b + 4, HC[:1], .5); D.ortu(b + 6, HC[1:3], 'korno', 55, 2, .35); [M.nota('bas', b + 6 + i * 2, 2, m, .4) for i, m in enumerate((36, 43))]; D.arp(b + 6, HC[1:3], .4); kus('takma', 5.4)
[kn('takma', 'celesta.kalp', 6.8 + .3 * i, .8, m, .4) for i, m in enumerate((84, 88, 91, 96, 91, 95))]
# ================ son: herkes dans eder, burun yine düşer
b = BAS['son']; D.vur(b, CARP, .4); D.polka(b, HA, .58); D.polka(b, HA, .4, 'tuba', 'yayli', 60); D.ezgi(b, A, 'keman_k', .7, 0, .8); D.ezgi(b, A, 'flut', .55, 12, .8); D.ezgi(b, A, 'klarnet', .5, 0, .75); D.ezgi(b + 4, A[2:], 'trompet', .42, 0, .6); D.ezgi(b, A, 'glock', .28, 12, .8); [D.vur(b + i * .5, BDAVUL if i % 2 == 0 else TEF, .28) for i in range(16)]; [D.vur(b + i * .5 + .5, TRAMPET, .16) for i in range(0, 16, 2)]
kardan('son', 8.05, 'gul', .8); tavsan('son', 8.2, 'gul'); kus('son', 8.35, 'gul'); [M.nota('pizz_bas', b + 8 + i * .25, .15, 43, .3 + .04 * i) for i in range(5)]
pok('son', 9.5, 82, 1.); kn('son', 'vurmali', 9.5, .6, TRAMPET, 1.); kn('son', 'vurmali', 9.5, .8, BDAVUL, .9); kn('son', 'ksilofon', 9.5, .3, 84, 1.); kn('son', 'pizz.kay', 9.5, .3, 72, 1.); kn('son', 'flut.islik', 9.55, 1.22, 79, .7, [(0, -4), (.45, 8), (1, -9)], [(0, .6), (.5, 1), (1, .7)]); D.trem(b + 9.6, 1.15, ZIL, (.02, .25), 'vurmali', 14); pok('son', 10.8, 74, 1.); boing('son', 10.82, 67, .7)
kn('son', 'tahta', 11.45, .1, 72, .5); kn('son', 'tahta', 12.0, .1, 67, .5); kus('son', 12.3, 'saskin', .5); D.trem(b + 12.45, .5, TRAMPET, (.1, .5), 'vurmali', 16)
kardan('son', 12.95, 'gul', .8); tavsan('son', 13.1, 'gul'); kus('son', 13.2, 'gul'); f = b + 13; D.vur(f, CARP, .5); CB = [C[2], C[3][:3] + [(2, 1, 72)]]
for c, g, o in (('keman_k', .72, 0), ('flut', .55, 12), ('trompet', .5, 0), ('klarnet', .5, 0), ('glock', .3, 12)): D.ezgi(f, CB, c, g, o, .8)
D.polka(f, ['G7', 'C'], .6); D.polka(f, ['G7', 'C'], .42, 'tuba', 'yayli', 60); [D.vur(f + i * .5, BDAVUL if i % 2 == 0 else TEF, .3) for i in range(6)]; D.suz(f + 3.0, .5, 55, 96, (.4, .7))
for t, g in ((3.5, .75), (4.0, .8)):
    for c, m in (('trompet', 76), ('trompet.b', 72), ('korno', 60), ('tuba', 36), ('keman_k', 84), ('yayli', 64), ('yayli', 67), ('pizz', 72), ('pizz_bas', 36)): M.nota(c, f + t, .22 if t < 4 else .45, m, g, sis=SOL)
    D.vur(f + t, BDAVUL, .8); D.vur(f + t, CARP, .4); M.nota('timpani', f + t, .8, 48, .7)
# ================ UZUN SÜRÜM SAHNELERİ
def patla(p, t, g=.8): D.vur(BAS[p] + t, CARP, g * .7); D.vur(BAS[p] + t, BDAVUL, g); M.nota('timpani', BAS[p] + t, 1, 40, g)
def hepsi_guler(p, t): kardan(p, t, 'gul', .8); tavsan(p, t + .15, 'gul'); kus(p, t + .3, 'gul'); kardan(p, t + 1.35, 'gul', .6); tavsan(p, t + 1.5, 'gul', .5)
def final_vurus(t, g=.75):
    for c, m in (('trompet', 76), ('korno', 60), ('tuba', 36), ('keman_k', 84), ('yayli', 64), ('yayli', 67), ('pizz', 72), ('pizz_bas', 36)): M.nota(c, t, .4, m, g, sis=SOL)
    D.vur(t, BDAVUL, g); D.vur(t, CARP, g * .5); M.nota('timpani', t, .8, 48, g * .8)
# ara: meraklı fagot-pizzicato arayışı
b = BAS['ara']; AR = [[(0, .5, 60), (1, .5, 63), (1.5, .5, 64), (2, 1, 67), (3, .5, 64)], [(0, .5, 65), (.5, .5, 62), (1, .5, 59), (2, .5, 62), (2.5, .5, 65), (3, .5, 67)]]; D.polka(b, ['C', 'G7', 'C'], .42); D.ezgi(b, AR, 'fagot', .6, -12, .6); D.ezgi(b, AR, 'marimba', .4, 0, .4); kardan('ara', .3, 'hm', .5)
for i in range(18): kn('ara', 'tahta', 2.15 + i * .15, .08, 66 + (i * 5) % 7, .35)
for t, a in ((2.5, 0), (3.2, 2), (3.9, 4)): kn('ara', 'flut.islik', t, .8, 74 + a, .5, [(0, -3), (.45, 5), (1, -5)]); boing('ara', t + .95 if t < 3.8 else 4.75, 64 + a, .5)
kus('ara', 4.8, 'saskin', .6); D.suz(b + 5.95, .5, 60, 88, (.3, .55)); [M.nota('celesta', b + 6.45 + i * .16, .8, m, .5) for i, m in enumerate((84, 88, 91, 96))]; [M.nota('titrek', b + 6.5, 1.1, m, .22) for m in (67, 71, 74)]; kardan('ara', 6.8, 'oh', .5); D.suz(b + 7.6, .4, 84, 60, (.4, .3)); pok('ara', 8.02, 67, .6); kardan('ara', 8.6, 'of', .5); kus('ara', 9.25); kus('ara', 9.7, g=.6); kus('ara', 10.1)
D.polka(b + 10, ['G7'], .5); D.suz(b + 10.6, 1.3, 55, 79, (.3, .6), 'keman_k'); [boing('ara', 10.7 + .7 * i, 60 + 3 * i, .4) for i in range(2)]
# iz: sinsi pizzicato "arkanda!" oyunu
b = BAS['iz']; [boing('iz', .65 * i, 62 - i, .45) for i in range(4)]; D.polka(b, ['C'], .4)
for i in range(26):
    t = 2.6 + i * .5
    if t < 13: M.nota('pizz_bas', b + t, .3, (45, 40, 45, 41)[i % 4], .38)
for a, z, n in ((3.4, 4.85, 0), (7.0, 9.05, 2), (11.8, 13.05, 4)):
    D.suz(b + a, .3, 60, 84, (.3, .6), 'ksilofon'); L = [(76, 79, 81, 79, 76, 79, 84, 81)[k % 8] + n for k in range(int((z - a - .35) / .25))]
    for k, m in enumerate(L): K.nota('obua.tavsan', b + a + .35 + k * .25, .14, m, .55, sis=SOL); M.nota('ksilofon', b + a + .35 + k * .25, .2, m, .35)
    if z < 13: D.suz(b + z - .15, .3, 84, 55, (.6, .35), 'ksilofon')
for t in (4.9, 6.5, 9.1, 11.4): kn('iz', 'klarnet.kardan', t, .3, 60, .45, [(0, 0), (1, 5)])
kus('iz', 7.6); kus('iz', 8.3); kus('iz', 9.95, g=.6); kus('iz', 10.45, g=.6); kus('iz', 10.9, g=.6); kus('iz', 12.4, 'saskin', .6)
pok('iz', 13.08, 72, .8); patla('iz', 13.08, .4); [M.nota('titrek', b + 13.2, 2.2, m, .2) for m in (69, 72, 76)]; kn('iz', 'tahta', 14.3, .1, 72, .5); kn('iz', 'tahta', 14.7, .1, 72, .5); kn('iz', 'tahta', 15.1, .1, 69, .5); kardan('iz', 15.25, 'hm', .6); kus('iz', 15.5, 'hayir', .5)
D.ezgi(b + 16.4, [TA[0]], 'fagot', .5, -12, .6); [boing('iz', 16.4 + .65 * i, 58 - i, .3) for i in range(4)]; pok('iz', 18.2, 76, .8); tavsan('iz', 18.4, 'gul', .7); [M.nota('pizz', b + 19.3 + i * .22, .2, m, .5) for i, m in enumerate((67, 71, 72))]
# buz: zarif vals gibi celesta, sonra damla damla
b = BAS['buz']; kay('buz', 'klarnet.kardan', .3, .6, 62, 0, 7, .4); pok('buz', 1.05, 81); [M.nota('celesta', b + 1.1 + i * .07, 1.2, m, .5) for i, m in enumerate((84, 88, 91, 95, 96, 100))]; D.vur(b + 1.1, UCGEN, .5)
BU = [[(0, 1, 79), (1, .5, 84), (1.5, .5, 88), (2, 1, 84), (3, .5, 79), (3.5, .5, 76)], [(0, 1, 76), (1, .5, 79), (1.5, .5, 77), (2, 1.5, 74)]]; D.ezgi(b + 1.5, BU, 'celesta', .55, 0, 1.); D.ezgi(b + 1.5, BU, 'flut', .45, 0, .95); D.ortu(b + 1.5, ['C', 'G7'], 'yayli', 55, 4, .28); D.arp(b + 1.5, ['C', 'G7'], .35); [M.nota('korno', b + 3.8, 1.3, m, .4, sis=[(0, .3), (1, 1)]) for m in (55, 60, 64)]; kardan('buz', 1.9, 'tada', .5)
DM = [5.2, 6.0, 6.7, 7.3, 7.8, 8.2, 8.55, 8.85, 9.1, 9.35, 9.9]
for i, t in enumerate(DM): m = 91 - 2 * i; kn('buz', 'marimba', t, .4, m - 12, .6); kn('buz', 'pizz.kay', t + .02, .25, m, .5, [(0, 0), (1, 4)]); M.nota('pizz', b + t + .4, .2, m - 24, .3)
[M.nota('titrek', b + 6.2 + 1.2 * i, 1.25, m, .2 + .04 * i) for i in range(3) for m in (60 + i, 63 + i, 66 + i)]; kardan('buz', 6.3, 'oh', .5); kardan('buz', 8.0, 'oh', .6); kay('buz', 'trombon', 10.0, 1.3, 58, 0, -9, .55); kardan('buz', 10.7, 'of', .6)
# kovuk: üç kez yarım kalan ziyafet
b = BAS['kovuk']; pok('kovuk', .3, 72, .6); D.ezgi(b + .5, [[(0, 1, 76), (1, .5, 79), (1.5, .5, 77), (2, 1, 76)]], 'obua', .6, 0, .95); D.ortu(b + .5, ['C'], 'yayli', 55, 3, .25); tavsan('kovuk', 1.4, 'mmm', .5)
for t0, t1 in ((2.2, 3.35), (5.2, 6.3), (9.7, 10.4)): D.trem(b + t0, t1 - t0, 76 if t0 < 9 else 79, (.08, .45), 'marimba', 14); [M.nota('titrek', b + t0, t1 - t0, m, .22, sis=[(0, .3), (1, 1.3)]) for m in (65, 67, 71)]
kn('kovuk', 'sordin', 3.38, .55, 67, .8, [(0, -2), (.3, .5), (1, 1)]); kn('kovuk', 'sordin', 3.38, .55, 60, .6); tavsan('kovuk', 3.65, 'hop', .7); [M.nota('pizz', b + 3.9 + i * .25, .2, m, .4) for i, m in enumerate((64, 63, 67, 66))]
pok('kovuk', 6.38, 60, .9); D.vur(b + 6.4, BDAVUL, .7); M.nota('tuba', b + 6.42, .5, 34, .6, sis=SOL); kn('kovuk', 'tahta', 6.95, .1, 72, .5); kn('kovuk', 'tahta', 7.6, .1, 72, .4); kn('kovuk', 'tahta', 7.86, .1, 69, .4); D.trem(b + 8.6, .75, 72, (.5, .4), 'ksilofon', 16); tavsan('kovuk', 9.35, 'hop', .5)
boing('kovuk', 10.45, 72, .7); kay('kovuk', 'flut.islik', 10.5, .5, 86, 4, -12, .7); tavsan('kovuk', 10.6, 'eyvah', .7); D.suz(b + 10.95, .4, 84, 50, (.6, .4), 'ksilofon'); pok('kovuk', 11.35, 55, .7); M.nota('pizz_bas', b + 11.7, .3, 36, .5)
# can: çıngırak burun; çan sesi = glock + üçgen
b = BAS['can']
def cin(t, g=.5, m=96): kn('can', 'glock', t, .9, m, g); kn('can', 'celesta', t, .7, m - 12, g * .8); kn('can', 'vurmali', t, .8, UCGEN, g * .5)
pok('can', 1.05, 76, .7); [cin(1.1 + .22 * i, .5 - .1 * i) for i in range(4)]; kardan('can', 1.5, 'oh', .5); JA = [A[0], A[1]]; D.polka(b + 2.2, ['C', 'G7'], .55); D.ezgi(b + 2.2, JA, 'klarnet', .6, 0, .7); D.ezgi(b + 2.2, JA, 'glock', .4, 12, .6); [D.vur(b + 2.2 + i * .25, TEF, .28 if i % 2 else .16) for i in range(15)]; kus('can', 4.2)
[cin(6.2 + .24 * i, .4, 96 if i % 2 else 93) for i in range(6)]; pok('can', 7.65, 55, .5); kn('can', 'tahta', 8.0, .1, 67, .35); [cin(8.6 + .16 * i, .5, (96, 93, 98)[i % 3]) for i in range(6)]; kus('can', 8.7, 'hayir', .5); pok('can', 9.65, 52, .5)
[M.nota('pizz', b + 10.8 + i * .25, .15, m, .25) for i, m in enumerate((60, 62, 63))]; cin(11.55, .6, 98); kardan('can', 11.75, 'of', .5); [cin(12.15 + .11 * i, .5, (96, 93, 98, 91)[i % 4]) for i in range(10)]; D.trem(b + 12.1, 1.05, 55, (.2, .6)); D.suz(b + 12.2, 1.0, 60, 88, (.3, .65), 'keman_k', tuple(range(12)))
pok('can', 13.2, 79, .9); kay('can', 'flut.islik', 13.22, .8, 84, 3, -9, .6); cin(14.05, .9, 91); cin(14.3, .5, 91); cin(14.6, .3, 91); patla('can', 14.05, .4); kus('can', 14.45, 'saskin', .35); kardan('can', 14.9, 'gul', .5)
# kusburun: düet ve büyük hapşırık
b = BAS['kusburun']; kus('kusburun', .4, g=.6); kus('kusburun', .95, g=.6); D.suz(b + 1.7, 1.15, 67, 91, (.3, .5)); pok('kusburun', 2.95, 79); D.polka(b + 3, ['C', 'G7'], .5); D.ezgi(b + 3, A[:2], 'keman_k', .4, 0, .7)
for i, m in enumerate((72, 76, 79, 76)): kn('kusburun', 'klarnet.kardan', 4.0 + i * .5, .3, m, .6); kn('kusburun', 'pikolo.kus', 4.25 + i * .5, .2, m + 19 - (m == 76) * 3, .5, [(0, 0), (1, 1)])
D.trem(b + 6.5, .8, 91, (.15, .3), 'marimba', 16); D.trem(b + 7.9, .5, 91, (.15, .3), 'marimba', 16)
for t, d, m in ((7.2, .7, 57), (8.3, .9, 61), (9.7, 1.4, 65)): kn('kusburun', 'klarnet.kardan', t, d, m, .7, [(0, 0), (1, 9)]); kn('kusburun', 'fagot', t, d, m - 12, .5, [(0, 0), (1, 9)]); [M.nota('titrek', b + t, d, m + x, .3, sis=[(0, .3), (1, 1.4)]) for x in (0, 3, 6)]
D.trem(b + 9.8, 1.35, 43, (.1, .9)); D.suz(b + 9.8, 1.35, 55, 91, (.25, .7), 'keman_k', tuple(range(12))); kus('kusburun', 10.3, 'saskin', .7)
[kn('kusburun', c, 11.2, .55, m, .7, [(0, 3), (.2, 0), (1, -5)]) for c, m in (('trompet', 77), ('trombon', 53), ('korno', 65), ('tuba', 41))]; patla('kusburun', 11.2, .95); D.vur(b + 11.2, TRAMPET, 1.); kn('kusburun', 'flut.islik', 11.25, .95, 86, .7, [(0, 0), (.4, 5), (1, -12)]); boing('kusburun', 12.2, 52, .8); D.vur(b + 12.2, BDAVUL, .6)
kn('kusburun', 'tahta', 12.6, .1, 67, .4); [kn('kusburun', 'pizz', 12.95 + i * .18, .12, 84 - i % 2 * 3, .4) for i in range(6)]; pok('kusburun', 14.2, 76, .8); [M.nota('celesta', b + 14.5 + i * .13, .5, 88 + (i % 3) * 3, .35) for i in range(6)]; D.trem(b + 15.3, .55, 86, (.4, .3), 'ksilofon', 16); D.suz(b + 16.2, .9, 60, 88, (.3, .5)); kus('kusburun', 17.4, 'hayir', .7); kus('kusburun', 18.3, 'hayir', .7); kardan('kusburun', 17.7, 'hm', .5); D.ezgi(b + 18, [A[3]], 'fagot', .5, -12, .6); D.polka(b + 18, ['C'], .4)
# yedek: sandıktan çıkan havuç
b = BAS['yedek']; kay('yedek', 'fagot', .3, .9, 40, 0, -4, .7); kay('yedek', 'fagot', 1.5, .8, 41, 0, -5, .6); tavsan('yedek', .9, 'eyvah', .4); kardan('yedek', 1.35, 'hm', .6); [M.nota('pizz_bas', b + i * .5, .3, (36, 43)[i % 2], .35) for i in range(9)]; [kn('yedek', 'tahta', 2.75 + i * .15, .08, 66 + (i * 5) % 7, .35) for i in range(13)]; D.trem(b + 4.0, .95, 43, (.1, .6)); D.suz(b + 4.4, .65, 60, 91, (.3, .7))
[M.nota(c, b + 5.1, 1.5, m, .55, sis=[(0, 1), (.7, .8), (1, .3)]) for c, m in (('trompet', 72), ('trompet.b', 76), ('korno', 60), ('korno', 67), ('yayli', 64), ('yayli', 72), ('tuba', 36))]; patla('yedek', 5.1, .5); kardan('yedek', 5.4, 'tada', .7)
[kn('yedek', 'tahta', t, .1, m, .5) for t, m in ((7.2, 72), (7.65, 69), (8.95, 72), (9.35, 72))]; M.nota('solo_keman', b + 7.9, 1.6, 77, .3, kay=[(0, 0), (.7, 0), (1, -1)]); kn('yedek', 'pizz_bas', 8.75, .4, 38, .7); kus('yedek', 9.35, 'saskin', .5); kay('yedek', 'flut.islik', 9.6, .55, 84, 2, -12, .7); boing('yedek', 10.15, 50, .8); kardan('yedek', 10.25, 'gul', .6)
D.ortu(b + 11, ['F', 'G7'], 'yayli', 53, 4, (.25, .45), 1.); tavsan('yedek', 12.1, 'al', .7); D.polka(b + 13, ['C'], .5); D.ezgi(b + 13, [A[0]], 'keman_k', .6, 0, .8); D.ezgi(b + 13, [A[0]], 'flut', .5, 12, .8); [kn('yedek', 'celesta.kalp', 13.1 + .35 * i, .8, m, .4) for i, m in enumerate((84, 88, 91, 96, 91))]; [M.nota(c, b + 15 + .5 * i, .3, m, .5) for i in (0, 1) for c, m in (('pizz', 72), ('pizz', 76), ('pizz_bas', 36), ('yayli', 67))]
# kizak: dört nala
b = BAS['kizak']; [M.nota('pizz', b + i * .5, .2, m, .4) for i, m in enumerate((67, 71, 67, 71))]; kus('kizak', 1.0); tavsan('kizak', 1.5, 'hop'); D.trem(b + 1.9, .95, 43, (.1, .6)); KZ = ['C', 'F', 'G7', 'C', 'F']; GL = [[(i * .5, .5, m) for i, m in enumerate(q)] for q in ((72, 76, 79, 76, 84, 79, 76, 72), (77, 81, 84, 81, 77, 81, 84, 81), (79, 83, 86, 83, 79, 77, 74, 71), (72, 76, 79, 76, 84, 79, 76, 72), (77, 81, 84, 81, 86, 84, 81, 77))]
D.polka(b + 2.9, KZ, (.5, .65)); D.ezgi(b + 2.9, GL, 'keman_k', (.55, .75), 0, .6); D.ezgi(b + 2.9, GL, 'ksilofon', .4, 0, .4); D.ezgi(b + 4.9, C[:2], 'trompet', .45, -12, .85); D.ezgi(b + 8.9, [C[3], C[0]], 'trompet', .5, -12, .85); [D.vur(b + 2.9 + i * .25, TRAMPET, .22 if i % 2 == 0 else .12) for i in range(40)]; [D.vur(b + 2.9 + i, BDAVUL, .35) for i in range(10)]; kardan('kizak', 3.4, 'aa', .5); tavsan('kizak', 4.6, 'gul', .5)
for x in (9., 15., 21.): t = 5.8 + (x + .4 - 4.5) / 3 - .1; kn('kizak', 'flut.islik', t, .9, 76, .6, [(0, -5), (.5, 7), (1, -6)]); D.suz(b + t, .45, 60, 88, (.3, .5)); boing('kizak', t + .95, 55, .6); D.vur(b + t + .95, BDAVUL, .5)
D.trem(b + 12.9, .4, 40, (.4, .9)); kus('kizak', 12.9, 'saskin', .7); patla('kizak', 13.3, 1.); M.nota('tuba', b + 13.35, .8, 31, .8, sis=SOL); kn('kizak', 'pizz', 14.3, .2, 60, .3); pok('kizak', 14.85, 60, .8); kardan('kizak', 15.2, 'oh', .5); pok('kizak', 15.65, 67, .8); tavsan('kizak', 16.0, 'hop'); pok('kizak', 16.45, 79, .8); kus('kizak', 16.7); [M.nota('pizz', b + 17.1 + i * .25, .15, m, .35) for i, m in enumerate((64, 63, 62, 61))]
hepsi_guler('kizak', 18.4); D.polka(b + 18, ['F', 'G7'], .55); D.ezgi(b + 18, C[:1] + [C[2]], 'keman_k', .6, 0, .8); D.ezgi(b + 18, C[:1] + [C[2]], 'flut', .5, 12, .8)
# kartopu: şiş, şiş, PUF
b = BAS['kartopu']; D.polka(b, HA[:2] + ['C'], .5); D.ezgi(b, [A[0]], 'klarnet', .55, 0, .7); D.ezgi(b, [A[0]], 'ksilofon', .4, 12, .5); tavsan('kartopu', .8, 'gul', .5); AT = [2.0, 3.3, 4.2, 4.9, 5.5, 6.0, 6.4, 6.8, 7.2, 7.6]
for i, t in enumerate(AT): kn('kartopu', 'flut.islik', t, .5, 80, .35, [(0, 0), (.5, 4), (1, 0)]); boing('kartopu', t + .55, 60 + i, .6); kn('kartopu', 'tuba', t + .58, .3, 36 + i, .6, [(0, -2), (1, 2)])
kardan('kartopu', 2.8, 'oh', .5); kus('kartopu', 5.2, 'gul', .4); D.trem(b + 8.5, 1.9, 43, (.1, .95)); D.suz(b + 8.6, 1.8, 48, 91, (.25, .8), 'keman_k', tuple(range(12))); D.trem(b + 8.6, 1.8, ZIL, (.02, .4), 'vurmali', 14); [M.nota('titrek', b + 8.6, 1.8, m, .4, sis=[(0, .3), (1, 1.4)]) for m in (60, 63, 66, 69)]; kn('kartopu', 'klarnet.kardan', 8.6, 1.7, 55, .7, [(0, 0), (1, 14)]); tavsan('kartopu', 9.0, 'eyvah', .6)
patla('kartopu', 10.4, 1.); [kn('kartopu', c, 10.4, .7, m, .6) for c, m in (('trompet', 76), ('trombon', 52), ('korno', 60), ('tuba', 36))]; kardan('kartopu', 11.5, 'tada', .5); kn('kartopu', 'tahta', 12.2, .1, 67, .4); D.trem(b + 12.4, .5, 79, (.1, .4), 'marimba', 14); pok('kartopu', 13.0, 72, .9); pok('kartopu', 13.7, 84, .8); hepsi_guler('kartopu', 13.6); D.polka(b + 14, ['C'], .5); D.ezgi(b + 14, [A[3]], 'keman_k', .55, 0, .8)
# kartavsan: çalışma şarkısı, arkadan göz kırpan kar tavşanı
b = BAS['kartavsan']; W = [A[0], A[1], C[0], C[1]]; WH = ['C', 'G7', 'F', 'C']; D.polka(b, WH, .48); D.ezgi(b, W, 'fagot', .55, -12, .6); D.ezgi(b, W, 'pizz', .5, 0, .5); D.ezgi(b + 4, W[2:], 'flut', .5, 0, .85); boing('kartavsan', 5.2, 60, .6); [kn('kartavsan', 'tahta', 5.95 + i * .16, .08, 66 + i % 2 * 4, .4) for i in range(6)]; pok('kartavsan', 6.9, 72, .6); pok('kartavsan', 8.8, 77); kardan('kartavsan', 9.1, 'tada', .7)
D.ortu(b + 9, ['F', 'G7', 'C'], 'yayli', 53, 4, .32, 1.); D.arp(b + 9, ['F'], .4); kus('kartavsan', 9.9); tavsan('kartavsan', 10.2, 'al', .5)
def sihir(t): [M.nota('celesta', b + t + i * .09, .8, m, .45) for i, m in enumerate((86, 90, 93, 98))]; [M.nota('kutu', b + t + .05 + i * .09, .8, m, .3) for i, m in enumerate((86, 90, 93, 98))]
sihir(12.45); kus('kartavsan', 13.05, 'saskin', .7); [kn('kartavsan', 'tahta', t, .1, m, .5) for t, m in ((13.55, 72), (14.3, 69), (14.9, 69))]; [M.nota('titrek', b + 13.7, 1.7, m, .18) for m in (67, 71, 74)]; sihir(15.45); M.nota('glock', b + 15.95, .8, 100, .5); kardan('kartavsan', 16.0, 'aa', .7); tavsan('kartavsan', 16.05, 'hop'); patla('kartavsan', 16.0, .5); kay('kartavsan', 'trombon', 16.6, .75, 58, 0, -9, .6); hepsi_guler('kartavsan', 17.6); D.polka(b + 18, ['G7'], .55); D.ezgi(b + 18, [A[2]], 'keman_k', .6, 0, .8); D.suz(b + 19.4, .55, 60, 84, (.3, .6))
# bis: ninni ve öpücük
b = BAS['bis']; NN = [[(0, 1.5, 76), (1.5, .5, 74), (2, 2, 72)], [(0, 1, 74), (1, 1, 71), (2, 1.8, 67)]]; D.ezgi(b, NN, 'kutu', .5, 12, 1.); D.ezgi(b, NN, 'celesta', .4, 0, 1.); D.ortu(b, ['C', 'G7'], 'yayli', 53, 4, .2); [kn('bis', 'fagot', t, .9, 38, .45, [(0, 0), (.5, 4), (1, 0)]) for t in (.3, 2.7)]; [kn('bis', 'pizz', t, .15, m, .4) for t, m in ((.65, 72), (1.2, 74), (1.55, 74), (2.1, 76), (2.55, 77), (3.2, 79))]
D.trem(b + 3.8, 1.3, 77, (.08, .4), 'marimba', 14); kn('bis', 'tahta', 5.15, .1, 76, .7); M.nota('solo_keman', b + 5.3, 1.5, 77, .28); kn('bis', 'tahta', 6.05, .1, 69, .4); kn('bis', 'tahta', 6.5, .1, 69, .4); tavsan('bis', 7.0, 'hop', .5); pok('bis', 7.9, 88, .7); kn('bis', 'flut', 7.9, .12, 91, .5, [(0, -5), (1, 3)]); D.suz(b + 7.95, .7, 60, 91, (.3, .5)); [kn('bis', 'celesta.kalp', 8.1 + .35 * i, .9, m, .45) for i, m in enumerate((84, 88, 91, 96, 91))]; kardan('bis', 8.4, 'oh', .45)
D.ortu(b + 8, ['F', 'G7'], 'yayli', 53, 4, .35, 1.); D.ezgi(b + 8, [[(0, 1, 81), (1, .5, 79), (1.5, .5, 77), (2, 1, 74), (3, 1, 79)]], 'keman', .5, 0, .95); [M.nota(c, b + 10, 1.4, m, .4) for c, m in (('yayli', 60), ('yayli', 64), ('yayli', 67), ('keman', 84), ('bas', 36), ('korno', 60))]; M.nota('pizz', b + 11.1, .3, 72, .55); M.nota('pizz_bas', b + 11.1, .3, 36, .55); D.vur(b + 11.1, UCGEN, .4)
# ================ doğal sesler
for p, _, *_ in PL: e(p, 0, ruzgar(BAS_S := dict((q[0], q[1]) for q in PL)[p], len(p) + BAS[p]), .22)
[e('acilis', t, esinti(.7, 500, 3500, int(t * 7)), .2, x) for t, x in ((5.4, .6), (6.4, .4), (7.6, .2))]; e('dusus', 5.54, kar_catirtisi(tohum=3), 1.2); e('dusus', 6.04, kar_catirtisi(tohum=4), .8); e('dusus', 8.55, esinti(.5, 500, 4000, 5, .8), .5)
for t in (.85, 1.65, 2.7): e('yuvar', t, kar_catirtisi(.3, int(t * 9)), 1.6)
e('yuvar', 2.7, esinti(2.3, 180, 2400, 8, .9), 1.1); e('yuvar', 4.9, kar_catirtisi(.7, 12), 3.); e('yuvar', 4.9, esinti(.9, 300, 5000, 13, .1), 1.2); e('yuvar', 8.75, kar_catirtisi(.4, 14), 1.4)
for p in ('muz', 'boru', 'balon'): e(p, .3, esinti(.6, 500, 3500, len(p)), .25)
for t in (1.8, 3.4, 5.0): e('boru', t, esinti(.6 if t < 5 else 1.2, 600, 4200, int(t * 5), .8), .5)
e('boru', 6.95, esinti(.7, 160, 3000, 21, .7), 1.6); e('boru', 7.42, kar_catirtisi(.9, 22), 3.5)
for t in (1.6, 2.7, 3.8): e('balon', t, esinti(.45, 600, 4200, int(t * 5), .8), .5); e('balon', t + .42, esinti(.6, 900, 6000, int(t * 6), .3), .5)
n = tt(.25); e('balon', 10.7, suzgec(gurultu(.25, 9)[:len(n)], 400, 9000) * np.exp(-n * 38), 5.); e('balon', 10.72, esinti(.5, 1200, 8000, 31, .1), .8); e('balon', 12.0, kar_catirtisi(.35, 32), 2.); e('ters', 5.0, esinti(1.6, 300, 3500, 33, .7), .8)
e('tavsan', .6, kar_catirtisi(.4, 41), 1.5); [e('tavsan', 7.5 + d, isirik(k), g) for k, (d, g) in enumerate([(0, 4.)] + [(.25 + .285 * j, 1.2) for j in range(5)])]; [e('tavsan', 10.6 + .72 * k, kar_catirtisi(.25, 50 + k), 1.4) for k in range(4)]; e('takma', 2.45, kar_catirtisi(.3, 60), 1.4)
kc = kar_catirtisi
for t in (.65, 1.3, 1.95, 2.6): e('iz', t, kc(.28, int(t * 9)), 1.3)
for t in (3.4, 7.0, 11.8, 13.08, 18.2): e('iz', t, kc(.3, int(t * 7)), 1.2)
for t in (3.45, 4.15): e('ara', t, kc(tohum=int(t * 9)), .9)
for t in (11.4, 12.0): e('ara', t - .05, kc(.28, int(t * 9)), 1.2)
for t in (.25, 11.2): e('kovuk', t, kc(.35, int(t * 9) + 1), 1.3)
e('kovuk', 6.38, kc(.4, 77), 2.4); e('kovuk', 8.6, esinti(.7, 700, 5000, 78, .5), .7)
e('kusburun', 1.7, esinti(1.1, 500, 3500, 81), .3); [e('kusburun', t, esinti(d, 600, 4200, int(t * 5), .85), g) for t, d, g in ((7.2, .7, .5), (8.3, .9, .6), (9.7, 1.4, .8))]; e('kusburun', 11.18, esinti(.9, 500, 8000, 83, .08), 2.4); e('kusburun', 12.2, kc(.45, 84), 2.4); e('kusburun', 15.3, esinti(.6, 700, 5000, 85, .5), .5)
e('can', 13.2, esinti(.8, 400, 3000, 86), .4); e('yedek', 10.15, kc(.4, 87), 1.8); [e('yedek', 13.0 + .67 * i, kc(.2, 88 + i), .9) for i in range(4)]
e('kizak', 2.8, esinti(10.5, 220, 2600, 90, .75), .8)
for x in (9., 15., 21.): e('kizak', 5.8 + (x + .4 - 4.5) / 3 + .85, kc(.4, int(x)), 2.2)
e('kizak', 13.3, kc(.9, 91), 4.); e('kizak', 13.3, esinti(1.1, 200, 5000, 92, .08), 1.6); [e('kizak', t, kc(.3, int(t * 9)), 1.4) for t in (14.85, 15.65, 16.45)]
[e('kartopu', t + .55, kc(.22, 100 + i), 1.8) for i, t in enumerate(AT)]; e('kartopu', 10.4, kc(1., 111), 4.); e('kartopu', 10.4, esinti(1.2, 200, 5500, 112, .06), 2.); e('kartopu', 13.0, kc(.35, 113), 1.6); e('kartopu', 13.7, kc(.25, 114), 1.1)
e('kartavsan', .2, esinti(3.2, 250, 1800, 120, .6), .6); [e('kartavsan', .3 + .35 * i, kc(.25, 121 + i), .7) for i in range(9)]; [e('kartavsan', t, kc(.25, int(t * 9)), 1.2) for t in (5.2, 6.1, 6.5, 6.9)]
[e('bis', t, kc(.2, int(t * 9)), .8) for t in (1.2, 2.1, 3.2)]; [e('bis', t, esinti(1., 150, 900, int(t * 9), .5), .25) for t in (.3, 2.7)]
(B / 'ses').mkdir(exist_ok=True); karistir(M, K, F, TOP, [(q[0], BAS[q[0]], q[1]) for q in PL], B / 'ses', .12); print({**M.tepe, **{'K:' + a: b for a, b in K.tepe.items()}})
(B / 'zamanlama.json').write_text(json.dumps({'segmentler': [{'tip': 'plan', 'ad': a, 'bas': BAS[a], 'sure': s} for a, s, *_ in PL], 'toplam': TOP}, ensure_ascii=False, indent=1), encoding='utf-8')
