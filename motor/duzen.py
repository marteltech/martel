"""Orkestra düzeni yardımcıları (orkestra.py üstünde): ezgi, yürüyen armoni, bas, eşlik, arp, vurmalı, doğal sesler. t'ler saniye, notalar MIDI."""
from muzik import Iz, gurultu, ortam, tt, wav_yaz
from orkestra import *
from scipy.ndimage import maximum_filter1d
ZIL, CARP, UCGEN, TEF, TRAMPET, BDAVUL, CAN = 49, 57, 81, 54, 38, 36, 84
AKOR = {'C': (0, 4, 7), 'Dm': (2, 5, 9), 'D7': (2, 6, 0), 'E7': (4, 8, 2), 'F': (5, 9, 0), 'Fm': (5, 8, 0), 'G7': (7, 11, 5), 'G': (7, 11, 2), 'Am': (9, 0, 4), 'A7': (9, 1, 7), 'Bdim': (11, 2, 5)}
KOK = {'C': 36, 'Dm': 38, 'D7': 38, 'E7': 40, 'F': 41, 'Fm': 41, 'G7': 43, 'G': 43, 'Am': 45, 'A7': 45, 'Bdim': 47}
def eg(u, g): return g if not isinstance(g, tuple) else g[0] + (g[1] - g[0]) * u
class Duzen:
    def __init__(s, O, vurus): s.O, s.V, s.o = O, vurus, 4 * vurus
    def ezgi(s, t0, olculer, cal, g=.6, okt=0, kes=.9):
        for i, o in enumerate(olculer):
            for v, d, m in o: s.O.nota(cal, t0 + i * s.o + v * s.V, d * s.V * kes, m + okt, eg((i + v / 4) / len(olculer), g) * (1.08 if v in (0, 2) else .92), sis=[(0, .85), (.3, 1), (.8, .9), (1, .6)])
    def sesler(s, A, lo, n):
        out, once = [], None
        for a in A: P = [m for m in range(lo, lo + 26) if m % 12 in AKOR[a]]; L = [P[i:i + n] for i in range(len(P) - n + 1)]; once = min(L, key=lambda q: abs(q[0] - lo) if once is None else sum(abs(x - y) for x, y in zip(q, once))); out.append(once)
        return out
    def ortu(s, t0, A, cal='yayli', lo=52, n=4, g=.4, olcu=None):
        d = olcu or s.o
        for i, q in enumerate(s.sesler(A, lo, n)): [s.O.nota(cal, t0 + i * d, d * 1.02, m, eg(i / len(A), g)) for m in q]
    def polka(s, t0, A, g=.5, bas='pizz_bas', cal='pizz', lo=60):
        """um-pa um-pa"""
        for i, (a, q) in enumerate(zip(A, s.sesler(A, lo, 3))):
            for v in (0, 2): s.O.nota(bas, t0 + i * s.o + v * s.V, s.V * .7, KOK[a] + ((0, 7) if KOK[a] < 43 else (0, -5))[v // 2], eg(i / len(A), g) * 1.15)
            for v in (1, 3): [s.O.nota(cal, t0 + i * s.o + v * s.V, s.V * .45, m, eg(i / len(A), g) * .8) for m in q]
    def arp(s, t0, A, g=.4, lo=48, adim=8):
        for i, a in enumerate(A):
            P = [m for m in range(lo, lo + 40) if m % 12 in AKOR[a]]
            for k in range(adim): s.O.nota('arp', t0 + (i + k / adim) * s.o, 1.4, P[[0, 2, 4, 5, 6, 5, 4, 2][k % 8]], eg(i / len(A), g))
    def suz(s, t, sure, a, b, g=(.35, .6), cal='arp', gam=(0, 2, 4, 5, 7, 9, 11)):
        P = [m for m in range(min(a, b), max(a, b) + 1) if m % 12 in gam]; P = P if b > a else P[::-1]
        for k, m in enumerate(P): s.O.nota(cal, t + sure * k / len(P), 1.4 if cal == 'arp' else sure / len(P) * .9, m, eg(k / len(P), g), insan=.3)
    def trem(s, t, sure, m, g, cal='timpani', hiz=13): n = max(1, int(sure * hiz)); [s.O.nota(cal, t + k / hiz, .3, m, eg(k / n, g), insan=.5) for k in range(n)]
    def vur(s, t, n, g, sure=1.2): s.O.nota('vurmali', t, sure, n, g, insan=.3)
def suzgec(x, lo, hi): return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x).astype(np.float32)
def esinti(sure, lo, hi, tohum, tepe=.4):
    n = tt(sure); u = n / sure; x = gurultu(sure, tohum)[:len(n)]; a, c, d = suzgec(x, lo, lo * 2.2), suzgec(x, lo * 1.8, hi * .7), suzgec(x, hi * .6, hi); z = np.where(u < tepe, (u / tepe) ** 2, ((1 - u) / (1 - tepe)) ** 1.6); return ((a + c * z + .5 * d * z ** 2) * z).astype(np.float32)
def ruzgar(sure, tohum): n = tt(sure); r = np.random.default_rng(tohum); N = int(sure / 1.3) + 2; return suzgec(gurultu(sure, tohum)[:len(n)], 140, 620) * np.interp(n, np.linspace(0, sure, N), r.uniform(.25, 1, N)) * np.clip(np.minimum(n, sure - n) / .8, 0, 1)
def kar_catirtisi(sure=.22, tohum=1):
    """karda ayak/yumuşak çarpma: kısa taneli hışırtı"""
    n = tt(sure); r = np.random.default_rng(tohum); return suzgec(gurultu(sure, tohum)[:len(n)], 500, 5200) * np.interp(n, np.linspace(0, sure, 16), r.uniform(.1, 1, 16)) * np.exp(-n * 9) * np.clip(n * 150, 0, 1)
def isirik(tohum=1): n = tt(.2); r = np.random.default_rng(tohum); y = np.zeros(len(n), np.float32); [y.__setitem__(slice(i, i + 500), y[i:i + 500] + r.normal(0, 1, len(y[i:i + 500])) * np.exp(-np.arange(len(y[i:i + 500])) / 90) * r.uniform(.4, 1)) for i in (r.random(9) ** 1.5 * .12 * SR).astype(int)]; return suzgec(y, 900, 7000)
def parlat(x): a = signal.sosfiltfilt(signal.butter(1, [190, 520], 'band', fs=SR, output='sos'), x, axis=0); b = signal.sosfiltfilt(signal.butter(1, 4000, 'high', fs=SR, output='sos'), x, axis=0); return (x - .24 * a + .30 * b).astype(np.float32)
def karistir(M, K, F, TOP, plan, klasor, dogal=.10, efekt=1., kapanis=1.4):
    """müzik + karakter çalgıları + doğal sesler -> ses/muzik.wav, ses/efekt.wav; plan: [(ad, baş, süre)]"""
    n = int(TOP * SR); mk, ms = M.cal(TOP); kk, ks = K.cal(TOP); f = F.a[:n]; m = parlat(mk + salon(ms, 1.8) * .45); k = (kk + salon(ks, 1.6, tohum=6) * .38) * efekt; f = f + salon(f, 1.2, tohum=7) * .15
    son = np.ones(n); u = int(kapanis * SR); son[-u:] = np.linspace(1, 0, u) ** 1.2; o = .85 / np.abs(m).max(); rms = lambda x: round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)), 1)
    for ad, b, s in plan: q = slice(int(b * SR), int((b + s) * SR)); print(f'{ad:9s}', rms(m[q] * o), rms(k[q] * o), rms(f[q] * o * dogal))
    wav_yaz(klasor / 'muzik.wav', m * o * son[:, None]); q = (k + f * dogal) * o * son[:, None]; print('efekt tepe', np.abs(q).max()); z = signal.sosfiltfilt(signal.butter(1, 6, 'low', fs=SR, output='sos'), np.minimum(1, .62 / np.maximum(maximum_filter1d(np.abs(q).max(1), int(.12 * SR)), 1e-6))); q *= np.clip(z, 0, 1)[:, None]   # yalnızca taşan vuruşları kıs
    wav_yaz(klasor / 'efekt.wav', q * min(1, .95 / np.abs(q).max()))
