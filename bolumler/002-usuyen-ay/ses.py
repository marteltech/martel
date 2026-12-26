#!/usr/bin/env python3
"""Üşüyen Ay: özgün ninni (3/4, 90 vuruş; 1 ölçü = 2 sn) ve ses efektleri. Çıktı: ses/muzik.wav, ses/efekt.wav, zamanlama.json"""
import sys, json, re, ast
from pathlib import Path
B = Path(__file__).resolve().parent; sys.path.insert(0, str(B.parents[1] / 'motor'))
from muzik import *
PL = ast.literal_eval(re.search(r'PLANLAR = (\[.*?\)\])', (B / 'film.py').read_text(encoding='utf-8'), re.S).group(1))
BAS, an = {}, 0
for ad, s, *_ in PL: BAS[ad] = an; an += s
TOP = an; V = 2 / 3
mz, ef = Iz(TOP), Iz(TOP)

# ---------------- çalgılar
def yayli(m, sure, atak=.25):
    t = tt(sure + .5); f = mtof(m); vib = .005 * np.sin(2*np.pi*5.2*t) * np.clip(t * 1.5, 0, 1); s = np.zeros_like(t)
    for d in (-.003, .002, .004):
        faz = 2*np.pi*np.cumsum(f * (1 + d + vib)) / SR
        for h in range(1, 9): s += np.sin(h * faz + h * d * 900) / h ** 1.35
    b, a = signal.butter(2, 2600 / (SR/2)); return (signal.lfilter(b, a, s) * zarf(len(t), atak, .5) * .22).astype(np.float32)
def flut(m, sure):
    t = tt(sure + .15); f = mtof(m) * (1 + .006 * np.sin(2*np.pi*5*t) * np.clip(t * 3, 0, 1)); q = 2*np.pi*np.cumsum(f) / SR
    return ((np.sin(q) + .22 * np.sin(2*q) + .06 * np.sin(3*q) + .015 * gurultu(sure + .15, int(m))[:len(t)]) * zarf(len(t), .06, .15) * .5).astype(np.float32)
CAL = {'kutu': lambda m, s: muzik_kutusu(mtof(m + 12), max(1.4, s)), 'piyano': lambda m, s: piyano(mtof(m), max(1.6, s * 1.3)), 'yayli': yayli, 'flut': flut, 'marimba': lambda m, s: marimba(mtof(m + 12), .7), 'islik': lambda m, s: islik(mtof(m + 12), s * .9), 'can': lambda m, s: can(mtof(m + 12), 1.8)}
GUR = {'kutu': .26, 'piyano': .42, 'yayli': .34, 'flut': .24, 'marimba': .34, 'islik': .2, 'can': .15}

# ---------------- ninni teması: (vuruş, süre, nota), Fa majör; 8 ölçü
AK = {'F': (53, 57, 60), 'Bb': (58, 62, 65), 'C': (55, 60, 64), 'C7': (58, 60, 64), 'Dm': (57, 62, 65), 'Gm': (55, 58, 62), 'Am': (57, 60, 64), 'A': (57, 61, 64), 'Db': (56, 61, 65)}
KOK = {'F': 41, 'Bb': 46, 'C': 36, 'C7': 36, 'Dm': 38, 'Gm': 43, 'Am': 45, 'A': 45, 'Db': 37}
T1 = [[(0, 2, 72), (2, 1, 69)], [(0, 2, 74), (2, 1, 70)], [(0, 1, 72), (1, 1, 69), (2, 1, 65)], [(0, 3, 67)], [(0, 2, 69), (2, 1, 65)], [(0, 1, 70), (1, 1, 74), (2, 1, 77)], [(0, 1.5, 76), (1.5, .5, 74), (2, 1, 72)], [(0, 3, 77)]]
A1 = ['F', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C7', 'F']
U1 = [[(0, 2, 69), (2, 1, 65)], [(0, 2, 70), (2, 1, 67)], [(0, 1, 69), (1, 1, 65), (2, 1, 62)], [(0, 3, 64)], [(0, 2, 65), (2, 1, 62)], [(0, 3, 61)], [(0, 3, 62)]]
def cal(t0, akorlar, ezgi=(), calgi=('kutu',), okt=0, ped_g=.12, arp=0., bas=.0, vur='', yay=0., g=1., arp_c='pizz'):
    for i, ad in enumerate(akorlar):
        t = t0 + i * 2; a = AK[ad]
        if ped_g: mz.ekle(t, ped([mtof(m) for m in a], 2.4, 3), ped_g * g)
        if yay:
            for k, m in enumerate(a): mz.ekle(t, yayli(m, 2.0, .35), yay * g * .5, (-.5, .1, .5)[k])
        if bas: mz.ekle(t, piyano(mtof(KOK[ad]), 2.2, .6), bas * g, -.1); mz.ekle(t, pizz(mtof(KOK[ad]), 1., .4), bas * g * .8, -.1)
        if arp:
            for k in range(6): m = (a + (a[0] + 12, a[2], a[1]))[k] + 12; mz.ekle(t + k * V / 2, pizz(mtof(m), .9, .7) if arp_c == 'pizz' else muzik_kutusu(mtof(m + 12)), arp * g * (1.2 if k == 0 else .9), .45 - .15 * k)
        if 'oom' in vur:
            for k in (1, 2):
                for m in a[1:]: mz.ekle(t + k * V, pizz(mtof(m + 12), .3, .6), .16 * g, .3)
        if 'davul' in vur: mz.ekle(t, tekme(), .42 * g); [mz.ekle(t + k * V, trampet(), .10 * g, .2) for k in (1, 2)]
        if 'sal' in vur: [mz.ekle(t + k * V / 2, shaker(k), .6 * g, .4) for k in range(6)]
        if 'tik' in vur: [mz.ekle(t + k * V, tahta(1000 if k else 700), .12 * g, -.3) for k in range(3)]
        if i < len(ezgi):
            for v, s, m in ezgi[i]:
                for c in calgi: mz.ekle(t + v * V, CAL[c](m + okt, s * V), GUR[c] * g, .12)
def arpej(t, notalar, ara=.06, g=.2):
    for k, m in enumerate(notalar): mz.ekle(t + k * ara, pizz(mtof(m), 1.2, .8), g, -.5 + k / len(notalar))
PENTA = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93, 96]

cal(BAS['oda'], A1[:4] + ['Dm'], T1[:4] + [[(0, 3, 65)]], ('kutu',), ped_g=.10)
cal(BAS['hapsu'], ['Dm', 'Gm', 'A'], U1[:2] + [[(0, 3, 64)]], ('piyano',), ped_g=.14, yay=.12); cal(BAS['hapsu'] + 8, ['Dm'], [[(1, 2, 62)]], ('piyano',), ped_g=.14, yay=.15)
b = BAS['fikir']; cal(b, ['Dm', 'Bb'], [[(0, 1, 65), (2, 1, 62)], [(0, 2, 62)]], ('piyano',), ped_g=.1); cal(b + 4, ['C7'], [[(0, 1, 64), (1, 1, 67), (2, 1, 70)]], ('piyano',), arp=.12); arpej(b + 5.5, PENTA, .05); cal(b + 6, ['F', 'Bb'], T1[:2], ('marimba', 'kutu'), arp=.14, bas=.4, vur='oom tik')
b = BAS['kutu']; cal(b, ['F', 'Bb', 'F', 'C', 'Dm', 'C7'], [[(0, .5, 65), (.5, .5, 69), (1, .5, 72), (2, 1, 69)], [(0, .5, 70), (.5, .5, 74), (1, .5, 77), (2, 1, 74)], [(0, 1, 72), (1, 1, 69), (2, 1, 65)], [(0, 1, 67), (1, 1, 72), (2, 1, 76)], [(0, 1.5, 77), (1.5, .5, 76), (2, 1, 74)], [(0, 1, 76), (1, 1, 79), (2, 1, 82)]], ('marimba', 'islik'), ped_g=.06, bas=.5, vur='oom tik', g=.95)
cal(b + 8, ['Dm', 'C7'], (), (), yay=.4, vur='sal davul', ped_g=0); mz.ekle(b + 10.6, davul_ruloru(), .22); arpej(b + 11.2, PENTA, .055, .25)
b = BAS['bulutlar']; cal(b, A1[:4] + ['C7'], T1[:4] + [[(0, 1, 76), (1, 1, 74), (2, 1, 72)]], ('yayli', 'flut', 'can'), arp=.16, bas=.55, yay=.36, vur='davul sal', g=1.05)
b = BAS['balina']; cal(b, ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'F', 'C7'], [[(0, 3, 70)], [(0, 3, 69)], [(0, 2, 74), (2, 1, 70)], [(0, 3, 77)], [(0, 2, 82), (2, 1, 81)], [(0, 2, 77), (2, 1, 72)], [(0, 3, 76)]], ('yayli', 'piyano'), arp=.17, bas=.7, yay=.42, vur='', g=1.05)
b = BAS['seker']; cal(b, ['F', 'C7', 'F', 'Bb', 'C7', 'F'], [[(0, .5, 77), (.5, .5, 76), (1, .5, 77), (2, 1, 72)], [(0, .5, 79), (.5, .5, 77), (1, .5, 76), (2, 1, 72)], [(0, 1, 77), (1, 1, 81), (2, 1, 84)], [(0, .5, 86), (.5, .5, 84), (1, .5, 82), (2, 1, 79)], [(0, .5, 79), (.5, .5, 81), (1, .5, 82), (2, 1, 76)], [(0, 1, 77), (1, 1, 72), (2, 1, 77)]], ('marimba', 'islik'), okt=-12, ped_g=.07, bas=.6, vur='oom davul sal tik'); arpej(b + 6.9, PENTA, .04, .22)
b = BAS['varis']; cal(b, ['Dm', 'Gm', 'A', 'Bb', 'F', 'Gm'], U1[:2] + [[(0, 3, 64)], [(0, 2, 70), (2, 1, 69)], [(0, 1, 69), (1, 1, 72), (2, 1, 69)], [(0, 3, 67)]], ('piyano',), ped_g=.13, yay=.14, g=.95)
b = BAS['saril']; cal(b, ['C7', 'F'], [[(0, 3, 64)], T1[0]], ('piyano',), ped_g=.12, yay=.18); cal(b + 4, ['Bb', 'F', 'Dm', 'Bb', 'C7'], [T1[1], T1[2], [(0, 2, 69), (2, 1, 77)], T1[5], T1[6]], ('yayli', 'piyano', 'can'), arp=.17, bas=.6, yay=.42, g=1.1); mz.ekle(b + 8, vurgu(53), .16)
b = BAS['uyku']; cal(b, ['F', 'Bb', 'F', 'C', 'Bb', 'C7'], T1[:4] + [[(0, 2, 70), (2, 1, 74)], [(0, 3, 72)]], ('kutu', 'flut'), ped_g=.12, yay=.16, g=.85)
b = BAS['donus']; cal(b, A1[:6], T1[:6], ('kutu',), ped_g=.11, arp=.07, arp_c='kutu', yay=.10, g=.9); cal(b + 12, ['C7'], [[(0, 1.5, 64), (1.5, .5, 65), (2, 1, 67)]], ('kutu',), ped_g=.11, g=.8); cal(b + 14, ['F'], [[(0, 3, 65)]], ('kutu', 'piyano'), ped_g=.14, g=.8); arpej(b + 14.1, [53, 60, 65, 69, 72, 77], .12, .12)

# ---------------- efektler
def e(plan, t, d, g=.4, pan=0.): ef.ekle(BAS[plan] + t, d, g, pan)
def suz(x, lo, hi): b, a = signal.butter(2, [lo / (SR/2), hi / (SR/2)], 'band'); return signal.lfilter(b, a, x).astype(np.float32)
def titreme(sure, tohum=1):       # diş takırtısı
    out = np.zeros(int(sure * SR) + SR, np.float32); t = 0; r = np.random.default_rng(tohum)
    while t < sure:
        for k in range(int(r.integers(5, 9))): d = tahta(r.uniform(1500, 2100)); i = int((t + k * .075) * SR); out[i:i + len(d)] += d * .5
        t += r.uniform(.9, 1.3)
    return out
def ses(f0, sure, unlu, egri, tohum=1): return hece(f0, sure, unlu, egri, np.random.default_rng(tohum))
def hapsu():
    t = tt(.9); p = suz(gurultu(.9, 5), 900, 7000) * np.exp(-t * 7) * np.clip(t * 90, 0, 1); q = np.zeros(len(t), np.float32); d = ses(190, .45, 'u', -.5); q[:len(d)] = d; return p * 1.1 + q * 1.3
def motor(sure, hiz=11, tohum=2):  # pıt pıt pıt karton roket
    out = np.zeros(int(sure * SR) + SR, np.float32); r = np.random.default_rng(tohum); t = 0
    while t < sure: d = suz(gurultu(.09, int(t * 100)), 120, 900) * np.exp(-tt(.09) * 40) + .5 * np.sin(2*np.pi*95*tt(.09)) * np.exp(-tt(.09) * 30); i = int(t * SR); out[i:i + len(d)] += d * r.uniform(.7, 1.); t += 1 / hiz
    return out * zarf(len(out), .5, 1.2)
def balina_sesi(tohum=1, sure=3.4):
    t = tt(sure); r = np.random.default_rng(tohum); f = np.interp(t / sure, [0, .25, .5, .75, 1], [150, 290, 230, 390, 250 + 60 * r.random()]) * (1 + .012 * np.sin(2*np.pi*4.5*t)); q = 2*np.pi*np.cumsum(f) / SR
    return ((np.sin(q) + .4 * np.sin(2*q + .5) + .15 * np.sin(3*q)) * np.sin(np.pi * t / sure) ** .8 * .5).astype(np.float32)
def yuksel(sure): t = tt(sure); f = np.interp(t / sure, [0, 1], [220, 880]); return (np.sin(2*np.pi*np.cumsum(f)/SR) * (t / sure) ** 1.5 * (.6 + .4 * np.sin(2*np.pi*9*t)) * zarf(len(t), .1, .3) * .4).astype(np.float32)
def hisirti(): t = tt(.5); return suz(gurultu(.5, 7), 1500, 6000) * np.sin(np.pi * t / .5) ** 2 * (.6 + .4 * np.sin(2*np.pi*13*t)) * .7
zilc = lambda m: can(mtof(m), 1.6)

e('oda', 0, ortam('circir', 10, 1), .35); e('oda', 3, titreme(6), .10, .5); e('oda', 4.4, ses(330, .4, 'u', .5), .22, -.4)
e('hapsu', 0, ortam('ruzgar', 10, 2), .8); e('hapsu', .2, titreme(3.6, 3), .28)
for t, f in ((4.35, 190), (5.05, 215), (5.75, 250)): e('hapsu', t, ses(f, .55 if f < 250 else .8, 'a', .45), .34)
e('hapsu', 6.58, hapsu(), .85); e('hapsu', 6.7, vuus(), .5)
for k in range(12): e('hapsu', 6.85 + k * .11, zilc(96 - k * 2 - (k % 2)), .12, (-1) ** k * .5)
e('hapsu', 8.6, ses(170, .8, 'u', -.35), .25)
e('fikir', .4, ses(420, .4, 'o', .6), .34); e('fikir', 2.6, ses(330, .35, 'u', .3), .2); e('fikir', 4.3, hisirti(), .4); e('fikir', 5.6, ses(430, .5, 'a', .5), .32); e('fikir', 5.6, parilti(3), .4); e('fikir', 7.05, vuus(), .5); e('fikir', 7.3, hisirti(), .3); e('fikir', 8.0, mirilti('cocuk', 1.4, 4, 'gul'), .32)
for t in (1.05, 1.55): e('kutu', t, boing(), .32); e('kutu', t, pop(), .3)
e('kutu', 2.45, boing(), .34); e('kutu', 2.6, zilc(89), .16); e('kutu', 4.0, motor(8), .55); e('kutu', 5.2, vuus(), .5); e('kutu', 5.4, mirilti('cocuk', 1.5, 6, 'gul'), .32); e('kutu', 8.4, vuus(), .6); e('kutu', 9.4, parilti(5), .4); e('kutu', 9.6, ses(420, .9, 'i', .4), .25)
e('bulutlar', 0, ortam('ruzgar', 10, 4), 1.2); e('bulutlar', 0, motor(9.5), .28); e('bulutlar', 2.4, ses(400, 1.1, 'u', .5), .3); e('bulutlar', 3.8, mirilti('cocuk', 1.6, 8, 'gul'), .3); [e('bulutlar', t, vuus(), .28, p) for t, p in ((1.3, -.6), (4.6, .6), (7.9, -.5))]
e('balina', 0, ortam('dalga', 14, 5), 1.4); e('balina', 1.3, suz(gurultu(2.4, 8), 300, 4000) * np.exp(-tt(2.4) * 1.8) * np.clip(tt(2.4) * 3, 0, 1), .55); e('balina', 1.0, balina_sesi(1), .42, .2); e('balina', 7.6, balina_sesi(2, 4.), .4, -.2); e('balina', 11.4, balina_sesi(3, 2.6) , .25, -.4); [e('balina', 6.3 + k * .9, parilti(k + 9), .28, -.3) for k in range(6)]; e('balina', 5.2, ses(410, .8, 'a', .5), .3); e('balina', 0, motor(13), .16)
e('seker', 0, motor(11), .22); e('seker', 7.0, boing(), .36); e('seker', 7.05, vuus(), .5); [e('seker', 7.1 + k * .07, pop(), .22 * (1 - k / 16), (-1) ** k * .5) for k in range(14)]; e('seker', 7.9, vuus(), .4); e('seker', 7.5, mirilti('cocuk', 1.8, 12, 'gul'), .32); [e('seker', t, parilti(k + 20), .22) for k, t in enumerate((1.2, 3.6, 9.6))]
e('varis', 0, ortam('ruzgar', 12, 6), .7); e('varis', 0, titreme(3.4, 7), .24, .3); e('varis', 0, motor(3), .25, -.4); e('varis', 4.1, ses(180, .7, 'u', .5), .3, .3); e('varis', 5.1, ses(400, .5, 'a', .4), .26, -.3); e('varis', 6.4, vuus(), .35); e('varis', 7.85, pop(), .3); e('varis', 8.3, mirilti('ayi', .7, 5, 'evet'), .3, .3); e('varis', 9.7, ses(370, .5, 'o', -.4), .26, -.3); e('varis', 10.6, titreme(1.2, 9), .22, .3)
e('saril', .2, titreme(3.2, 8), .2); e('saril', 2.7, parilti(31), .35); e('saril', 4.3, yuksel(3.8), .22); e('saril', 4.4, parilti(32), .35); e('saril', 5.9, parilti(33), .35); e('saril', 4.6, ses(185, 1.0, 'a', .3), .3); e('saril', 7.9, zilc(84), .2); e('saril', 8.5, ses(190, 1.2, 'a', -.3), .28); e('saril', 9.7, mirilti('cocuk', 1.3, 15, 'gul'), .28, -.4)
for i in range(26): e('saril', 9.6 + i * .16, zilc(PENTA[(i * 3) % 14] + 12), .09, ((i * 7) % 10) / 6 - .8)
e('uyku', 1.25, ses(165, 2.3, 'a', .25), .36); e('uyku', 4.3, balina_sesi(4, 3.), .12, .4); e('uyku', 5.6, motor(5.5, 9), .18, -.6)
for t in (5.2, 9.2): n = tt(1.7); e('uyku', t, suz(gurultu(1.7, int(t)), 200, 900) * np.sin(np.pi * n / 1.7) ** 2, .5); e('uyku', t + 1.9, ses(420, .7, 'u', -.4), .10)
for k in range(8): e('uyku', 5.2 + k * .4, zilc(PENTA[k + 4] + 12), .08, .3)
e('donus', 0, ortam('circir', 15, 9), .35); e('donus', 1.6, parilti(41), .3, .5); e('donus', 3.4, parilti(42), .28); e('donus', 5.7, parilti(43), .32, -.4); e('donus', 7.2, hisirti(), .3, -.4)
for t in (8.4, 12.4): n = tt(1.8); e('donus', t, suz(gurultu(1.8, int(t)), 300, 1200) * np.sin(np.pi * n / 1.8) ** 2, .22, -.3)

n = int((TOP) * SR); m = yanki(mz.a[:n], 2.2, .30); q = yanki(ef.a[:n], 1.1, .14, 3); son = np.ones(n); k = int(1.6 * SR); son[-k:] = np.linspace(1, 0, k) ** 1.5; m, q = m * son[:, None], q * son[:, None]
wav_yaz(B / 'ses' / 'muzik.wav', m / np.abs(m).max() * .85); wav_yaz(B / 'ses' / 'efekt.wav', q / max(1., np.abs(q).max()) * .9)
(B / 'zamanlama.json').write_text(json.dumps({'segmentler': [{'tip': 'plan', 'ad': a, 'bas': BAS[a], 'sure': s} for a, s, *_ in PL], 'toplam': TOP}, ensure_ascii=False, indent=1), encoding='utf-8'); print('toplam', TOP, 'sn; tepe', np.abs(m).max(), np.abs(q).max())
