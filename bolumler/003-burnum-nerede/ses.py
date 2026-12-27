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
C = [[(0, 1, 81), (1, .5, 79), (1.5, .5, 77), (2, 1, 76), (3, 1, 77)], [(0, 1, 79), (1, .5, 76), (1.5, .5, 72), (2, 2, 67)], [(0, .5, 71), (.5, .5, 72), (1, .5, 74), (1.5, .5, 71), (2, 1, 77), (3, 1, 74)], [(0, 1, 72), (1, .5, 67), (1.5, .5, 71), (2, 2, 72)]]; HC = ['F', 'C', 'G7', 'C']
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
(B / 'ses').mkdir(exist_ok=True); karistir(M, K, F, TOP, [(q[0], BAS[q[0]], q[1]) for q in PL], B / 'ses', .12); print({**M.tepe, **{'K:' + a: b for a, b in K.tepe.items()}})
(B / 'zamanlama.json').write_text(json.dumps({'segmentler': [{'tip': 'plan', 'ad': a, 'bas': BAS[a], 'sure': s} for a, s, *_ in PL], 'toplam': TOP}, ensure_ascii=False, indent=1), encoding='utf-8')
