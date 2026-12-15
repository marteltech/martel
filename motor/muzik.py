#!/usr/bin/env python3
"""
Konuşmasız anlatım için ses kurgusu: sahne duygusuna göre değişen müzik + ses efektleri.

Kullanım: python3 motor/muzik.py <bolum_klasoru>
Çıktılar:
  <bolum>/zamanlama.json   segmentler (sahne süreleri müziğin ölçülerine oturtulur)
  <bolum>/ses/muzik.wav    müzik (stereo, 44.1 kHz)
  <bolum>/ses/efekt.wav    efektler, mırıltılar ve ortam sesleri

Senaryo alanları (sahne başına):
  "sure": 4-20 sn (ölçüye yuvarlanır)
  "muzik": neseli | sakin | gizemli | uzgun | heyecanli | kutlama | komik
  "ortam": kuslar | circir | yagmur | ruzgar | dalga | yok   (verilmezse arka plandan seçilir)
  "efektler": [{"tip": "pop|boing|parilti|vuus|zil|vurgu|davul|alkis|kanat|su|sihir", "an": 0-1}]
  Üst düzey "mirilti": false -> karakter mırıltısı yok; tepkiler (gülme, evet, hayır...) çalgı motifleriyle verilir.
Karakter hareketlerinden efektler kendiliğinden eklenir (zıplama, balon, konuşma mırıltısı, gülme...).
"""
import json, sys, wave, hashlib
from pathlib import Path
import numpy as np
from scipy import signal

SR = 44100
KOK = Path(__file__).resolve().parent

# ------------------------------------------------------------------ yardımcılar
def zarf(n, atak=0.005, birak=0.05):
    e = np.ones(n, np.float32)
    a = min(n, int(atak * SR)); r = min(n, int(birak * SR))
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e

def tt(sure):
    return np.arange(int(sure * SR)) / SR

def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)

class Iz:
    """Stereo kayıt izi."""
    def __init__(self, sure):
        self.a = np.zeros((int(sure * SR) + SR * 4, 2), np.float32)
    def ekle(self, bas, dalga, kazanc=1.0, pan=0.0):
        if dalga is None or len(dalga) == 0: return
        i = int(bas * SR)
        if i < 0: dalga = dalga[-i:]; i = 0
        j = min(len(self.a), i + len(dalga))
        if j <= i: return
        sol = np.cos((pan + 1) * np.pi / 4) * kazanc; sag = np.sin((pan + 1) * np.pi / 4) * kazanc
        self.a[i:j, 0] += dalga[: j - i] * sol
        self.a[i:j, 1] += dalga[: j - i] * sag

# ------------------------------------------------------------------ çalgılar
def marimba(f, sure=0.6):
    t = tt(sure)
    return ((np.sin(2*np.pi*f*t) * np.exp(-t*7) + 0.3*np.sin(2*np.pi*4*f*t) * np.exp(-t*28) + 0.12*np.sin(2*np.pi*10*f*t)*np.exp(-t*60)) * zarf(len(t), 0.002, 0.05)).astype(np.float32)

def muzik_kutusu(f, sure=1.4):
    t = tt(sure)
    return ((np.sin(2*np.pi*f*t) * np.exp(-t*2.6) + 0.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*4.5) + 0.12*np.sin(2*np.pi*5.04*f*t)*np.exp(-t*9)) * zarf(len(t), 0.002, 0.1)).astype(np.float32)

def piyano(f, sure=1.6, hiz=1.0):
    t = tt(sure)
    s = np.zeros_like(t)
    for n in range(1, 8):
        s += (1 / n ** 1.3) * np.sin(2*np.pi*f*n*(1 + 0.0004*n*n)*t) * np.exp(-t*(1.2 + n*0.9)*hiz)
    return (s * zarf(len(t), 0.004, 0.12) * 0.6).astype(np.float32)

def can(f, sure=1.8):
    t = tt(sure)
    s = np.sin(2*np.pi*f*t)*np.exp(-t*2) + 0.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*3.5) + 0.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*6)
    return (s * zarf(len(t), 0.001, 0.2) * 0.6).astype(np.float32)

def pizz(f, sure=0.5, parlaklik=0.5):
    """Karplus-Strong telli çalgı (bloklar hâlinde vektörel)."""
    n = int(sure * SR); N = max(2, int(SR / f))
    rng = np.random.default_rng(int(f * 100))
    buf = rng.uniform(-1, 1, N).astype(np.float32)
    buf = signal.lfilter([parlaklik, 1 - parlaklik], [1], buf).astype(np.float32)
    out = np.zeros(n + N, np.float32); out[:N] = buf
    k = N
    while k < n:
        m = min(N, n - k)
        prev = out[k - N:k - N + m + 1]
        out[k:k + m] = 0.996 * 0.5 * (prev[:m] + prev[1:m + 1]) if len(prev) > m else 0.996 * prev[:m]
        k += m
    return (out[:n] * zarf(n, 0.001, 0.05)).astype(np.float32)

def ped(frekanslar, sure, parlak=4):
    t = tt(sure)
    s = np.zeros_like(t)
    for f in frekanslar:
        for d in (-0.004, 0.0, 0.005):
            for h in range(1, parlak + 1):
                s += (0.5 / h) * np.sin(2*np.pi*f*(1+d)*h*t + h)
    s *= zarf(len(t), min(0.6, sure * 0.3), min(0.8, sure * 0.4))
    return (s / (len(frekanslar) * 3 * 1.2)).astype(np.float32)

def islik(f, sure=0.4):
    t = tt(sure)
    vib = 1 + 0.012*np.sin(2*np.pi*5.5*t)
    s = np.sin(2*np.pi*f*np.cumsum(vib)/SR) + 0.1*np.random.default_rng(1).normal(0, 1, len(t))*np.exp(-t*30)
    return (s * zarf(len(t), 0.03, 0.08) * 0.5).astype(np.float32)

def tekme():
    t = tt(0.35); f = 45 + 90*np.exp(-t*30)
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*9)).astype(np.float32)

def gurultu(sure, tohum=0):
    return np.random.default_rng(tohum).normal(0, 1, int(sure*SR)).astype(np.float32)

def trampet():
    t = tt(0.25)
    n = np.diff(gurultu(0.25 + 1/SR, 3)) * np.exp(-t*20)
    return (0.5*n + 0.4*np.sin(2*np.pi*190*t)*np.exp(-t*25)).astype(np.float32)

def shaker(tohum=0):
    t = tt(0.08)
    return (np.diff(gurultu(0.08 + 1/SR, tohum)) * np.exp(-t*60) * 0.25).astype(np.float32)

def tahta(f=900):
    t = tt(0.12)
    return (np.sin(2*np.pi*f*t)*np.exp(-t*45)).astype(np.float32)

# ------------------------------------------------------------------ armoni
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]
STILLER = {
    #            bpm  mod     ilerlemeler (derece, 0=I)                     melodi        davul
    'neseli':   (104, MAJOR, [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4]],      'marimba',    'hafif'),
    'sakin':    (72,  MAJOR, [[0, 3, 0, 4], [0, 5, 3, 4], [3, 0, 4, 0]],      'kutu',       None),
    'gizemli':  (80,  MINOR, [[0, 5, 2, 6], [0, 3, 6, 2], [0, 5, 3, 4]],      'can',        'tik'),
    'uzgun':    (64,  MINOR, [[0, 5, 3, 4], [0, 3, 5, 4], [5, 3, 0, 4]],      'piyano',     None),
    'heyecanli':(132, MINOR, [[0, 5, 6, 4], [0, 6, 5, 6], [0, 3, 6, 4]],      'marimba',    'tam'),
    'kutlama':  (116, MAJOR, [[0, 4, 5, 3], [3, 4, 0, 0], [0, 3, 4, 4]],      'can+marimba','tam'),
    'komik':    (112, MAJOR, [[0, 4, 0, 4], [0, 3, 4, 0], [3, 0, 4, 0]],      'islik',      'tahta'),
}

def derece_midi(kok, mod, derece, oktav=0):
    o, d = divmod(derece, 7)
    return kok + mod[d] + 12 * (o + oktav)

def akor(kok, mod, derece):
    return [derece_midi(kok, mod, derece + k) for k in (0, 2, 4)]

# ------------------------------------------------------------------ besteci
class Besteci:
    def __init__(self, tohum):
        self.rng = np.random.default_rng(tohum)
        self.kok = 60 + int(self.rng.choice([0, 2, 5, 7, -3]))  # C, D, F, G, A
        # bölümün ana melodisi (motif): 8'lik gridde 2 ölçü, diyatonik dereceler
        ritimler = [[1,0,1,0,1,1,1,0, 1,0,1,0,1,0,0,0], [1,0,0,1,1,0,1,0, 1,1,1,0,1,0,0,0], [1,1,1,0,1,0,1,0, 1,0,1,1,1,0,0,0]]
        self.ritim = ritimler[int(self.rng.integers(len(ritimler)))]
        d, self.motif = 4, []
        for r in self.ritim:
            if r:
                d = int(np.clip(d + self.rng.choice([-2, -1, -1, 1, 1, 2, 0]), 0, 9))
                self.motif.append(d)
            else:
                self.motif.append(None)
        self.motif[-4] = 4 if self.motif[-4] is not None else None

    def sahne(self, iz, bas, sure, stil, sonraki_farkli, tohum):
        bpm, mod, ilerlemeler, melodi, davul = STILLER.get(stil, STILLER['neseli'])
        rng = np.random.default_rng(tohum)
        kok = self.kok - (3 if mod is MINOR else 0)  # göreli minör
        vurus = 60.0 / bpm; olcu = vurus * 4
        ilerleme = ilerlemeler[int(rng.integers(len(ilerlemeler)))]
        olcu_sayisi = max(1, int(round(sure / olcu)))
        for b in range(olcu_sayisi):
            t0 = bas + b * olcu
            dr = ilerleme[b % 4]
            ak = akor(kok, mod, dr)
            # ped
            iz.ekle(t0, ped([mtof(m) for m in ak], olcu * 1.15, 3 if stil in ('uzgun', 'gizemli', 'sakin') else 5), 0.10, 0)
            # bas
            if stil in ('sakin', 'uzgun'):
                iz.ekle(t0, piyano(mtof(ak[0] - 24), olcu * 1.1, 0.6), 0.5, -0.1)
            else:
                for v in ((0, 2) if stil not in ('heyecanli', 'komik') else (0, 1, 2, 3)):
                    nota = ak[0] - 24 + (7 if (stil == 'komik' and v % 2) else 0)
                    iz.ekle(t0 + v * vurus, pizz(mtof(nota), vurus * 1.2, 0.4), 0.55, -0.15)
            # eşlik (arpej)
            if stil in ('neseli', 'kutlama', 'heyecanli', 'gizemli'):
                desen = [0, 1, 2, 1] if stil != 'gizemli' else [0, 2, 1, 2]
                adim = vurus / 2 if stil != 'gizemli' else vurus
                for k in range(int(olcu / adim)):
                    m = ak[desen[k % 4]] + (12 if stil == 'gizemli' else 0)
                    iz.ekle(t0 + k * adim, pizz(mtof(m), 0.35, 0.65), 0.16, 0.35)
            # melodi: motifi akora göre diyatonik kaydır
            yarim = (b % 2) * 8
            for k in range(8):
                deg = self.motif[yarim + k]
                if deg is None: continue
                if stil in ('sakin', 'uzgun') and k % 2: continue
                m = derece_midi(kok, mod, deg + dr, 1 if stil != 'uzgun' else 0)
                if b % 4 == 3 and k >= 4 and rng.random() < 0.5:
                    m = ak[int(rng.integers(3))] + 12
                f = mtof(m); tm = t0 + k * vurus / 2
                if melodi == 'marimba': iz.ekle(tm, marimba(f), 0.30, 0.15)
                elif melodi == 'kutu': iz.ekle(tm, muzik_kutusu(f * 2), 0.22, 0.2)
                elif melodi == 'can': iz.ekle(tm, can(f * 2, 1.6), 0.16, 0.25)
                elif melodi == 'piyano': iz.ekle(tm, piyano(f, 1.8), 0.40, 0.1)
                elif melodi == 'islik': iz.ekle(tm, islik(f * 2, vurus * 0.45), 0.20, 0.1)
                elif melodi == 'can+marimba':
                    iz.ekle(tm, marimba(f), 0.26, 0.15); iz.ekle(tm, can(f * 2, 1.2), 0.08, -0.3)
            # davullar
            if davul == 'hafif':
                for k in range(8):
                    iz.ekle(t0 + k * vurus / 2, shaker(k), 0.5 if k % 2 else 0.8, 0.4)
                iz.ekle(t0, tekme(), 0.35); iz.ekle(t0 + 2 * vurus, tekme(), 0.3)
            elif davul == 'tam':
                for k in range(4):
                    iz.ekle(t0 + k * vurus, tekme() if k % 2 == 0 else trampet(), 0.45 if k % 2 == 0 else 0.3, 0)
                for k in range(8): iz.ekle(t0 + k * vurus / 2, shaker(k + 3), 0.7, 0.35)
            elif davul == 'tik':
                for k in range(4): iz.ekle(t0 + k * vurus, tahta(1400), 0.05, 0.5)
            elif davul == 'tahta':
                for k in range(4): iz.ekle(t0 + k * vurus, tahta(700 if k % 2 else 1000), 0.12, -0.3)
        # duygu değişiyorsa geçişte arp glissando
        if sonraki_farkli:
            son = bas + olcu_sayisi * olcu
            ak = akor(kok, mod, 0)
            for k in range(10):
                m = derece_midi(kok, mod, k, 1)
                iz.ekle(son - 0.6 + k * 0.055, pizz(mtof(m), 0.6, 0.8), 0.12, -0.5 + k * 0.1)

def olcu_suresi(stil):
    return 4 * 60.0 / STILLER.get(stil, STILLER['neseli'])[0]

# ------------------------------------------------------------------ efektler
def boing():
    t = tt(0.45); f = 180 + 520 * (1 - np.exp(-t * 9))
    f = f * (1 + 0.05 * np.sin(2*np.pi*14*t))
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*5) * zarf(len(t), 0.005, 0.05) * 0.5).astype(np.float32)

def pop():
    t = tt(0.12); f = 500 + 900 * t / 0.12
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*35) * 0.7).astype(np.float32)

def parilti(tohum=0):
    rng = np.random.default_rng(tohum); out = np.zeros(int(0.9*SR), np.float32)
    for k in range(7):
        d = can(mtof(84 + int(rng.choice([0, 2, 4, 7, 9, 12, 14]))), 0.6)
        i = int(k * 0.07 * SR); out[i:i+len(d)] += d[:len(out)-i] * 0.5
    return out

def vuus():
    n = gurultu(0.6, 9); t = tt(0.6)
    b, a = signal.butter(2, [600 / (SR/2), 3000 / (SR/2)], 'band')
    s = signal.lfilter(b, a, n) * np.sin(np.pi * t / 0.6) ** 2
    return (s * 0.6).astype(np.float32)

def vurgu(kok=60):
    s = np.zeros(int(2.0*SR), np.float32)
    for m in (kok - 12, kok, kok + 4, kok + 7, kok + 12):
        p = piyano(mtof(m), 2.0); s[:len(p)] += p * 0.5
    t = tt(2.0); s += (gurultu(2.0, 4) * np.exp(-t*6) * 0.15)
    return s

def davul_ruloru():
    out = np.zeros(int(1.2*SR), np.float32)
    for k in range(24):
        d = trampet() * (0.3 + k / 30); i = int(k * 0.045 * SR); out[i:i+len(d)] += d[:len(out)-i]
    return out

def alkis():
    out = np.zeros(int(2.0*SR), np.float32); rng = np.random.default_rng(5)
    for k in range(60):
        t = tt(0.05); d = np.diff(gurultu(0.05 + 1/SR, k)) * np.exp(-t*80)
        i = int(rng.uniform(0, 1.8) * SR); out[i:i+len(d)] += d * 0.3
    return out

# Karakter "mırıltısı": dil içermeyen, sevimli hece sesleri (tüm dünyaya hitap)
SESLI = {'a': (800, 1200), 'e': (500, 1900), 'i': (320, 2300), 'o': (500, 900), 'u': (350, 750)}
PERDE = {'kus': 700, 'civciv': 820, 'tavsan': 430, 'kirpi': 470, 'sincap': 520, 'kedi': 460, 'tilki': 340, 'kopek': 300,
         'ayi': 170, 'fil': 130, 'cocuk': 320, 'kaplumbaga': 210, 'kurbaga': 250, 'baykus': 260}

def hece(f0, sure, sesli, egri, rng):
    t = tt(sure)
    f = f0 * (1 + egri * (t / sure - 0.5)) * (1 + 0.03 * np.sin(2*np.pi*6*t))
    faz = 2*np.pi*np.cumsum(f)/SR
    F1, F2 = SESLI[sesli]
    s = np.zeros_like(t)
    for h in range(1, int(4000 / f0) + 1):
        fh = f0 * h
        g = np.exp(-((fh - F1) / 220) ** 2) + 0.6 * np.exp(-((fh - F2) / 300) ** 2) + 0.05
        s += g * np.sin(h * faz) / h ** 0.3
    return (s * zarf(len(t), 0.015, 0.04) / max(1e-6, np.abs(s).max()) * 0.5).astype(np.float32)

def mirilti(tur, sure, tohum, mod='konus'):
    rng = np.random.default_rng(tohum)
    f0 = PERDE.get(tur, 350)
    out = np.zeros(int(sure * SR) + SR, np.float32)
    t = 0.0
    while t < sure - 0.1:
        if mod == 'gul':
            d = 0.09; seg = hece(f0 * 1.3 * rng.uniform(0.95, 1.1), d, 'i', -0.2, rng); bosluk = 0.05
        elif mod == 'evet':
            d = 0.16; seg = np.concatenate([hece(f0, d, 'u', 0.1, rng), np.zeros(int(0.05*SR), np.float32), hece(f0 * 1.25, d * 1.3, 'u', 0.3, rng)]); bosluk = 1.0
        elif mod == 'hayir':
            d = 0.16; seg = np.concatenate([hece(f0 * 1.2, d, 'u', -0.1, rng), np.zeros(int(0.05*SR), np.float32), hece(f0 * 0.9, d * 1.3, 'u', -0.3, rng)]); bosluk = 1.0
        elif mod == 'agla':
            d = 0.5; seg = hece(f0 * 1.1, d, 'u', -0.5, rng); bosluk = 0.35
        elif mod == 'saskin':
            seg = hece(f0 * 1.2, 0.35, 'o', 0.6, rng); bosluk = 10
        else:
            d = rng.uniform(0.08, 0.16); seg = hece(f0 * rng.uniform(0.9, 1.2), d, rng.choice(list(SESLI)), rng.uniform(-0.4, 0.4), rng)
            bosluk = rng.choice([0.03, 0.04, 0.06, 0.25], p=[0.4, 0.3, 0.2, 0.1])
        i = int(t * SR); out[i:i+len(seg)] += seg[:len(out)-i]
        t += len(seg) / SR + bosluk
    return out

def ortam(tip, sure, tohum):
    rng = np.random.default_rng(tohum)
    n = int(sure * SR); out = np.zeros(n, np.float32)
    if tip == 'kuslar':
        t = 0.3
        while t < sure:
            f0 = rng.uniform(2500, 4200); d = rng.uniform(0.05, 0.12)
            for k in range(int(rng.integers(2, 5))):
                tc = tt(d); f = f0 * (1 + 0.3 * np.sin(2*np.pi*tc/d)) * (1 + 0.1 * rng.uniform(-1, 1))
                c = (np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*tc/d) ** 2 * 0.12).astype(np.float32)
                i = int((t + k * d * 1.3) * SR); out[i:i+len(c)] += c[:max(0, n-i)]
            t += rng.uniform(1.0, 3.5)
    elif tip == 'circir':
        t = 0.0
        while t < sure:
            tc = tt(0.025); c = (np.sin(2*np.pi*4600*tc) * np.sin(np.pi*tc/0.025) * 0.12).astype(np.float32)
            for k in range(3):
                i = int((t + k * 0.04) * SR); out[i:i+len(c)] += c[:max(0, n-i)]
            t += rng.uniform(0.35, 0.8)
    elif tip in ('yagmur', 'ruzgar', 'dalga'):
        g = gurultu(sure, tohum)
        if tip == 'yagmur':
            b, a = signal.butter(2, [1500 / (SR/2), 8000 / (SR/2)], 'band'); out = signal.lfilter(b, a, g).astype(np.float32) * 0.12
        else:
            b, a = signal.butter(2, 500 / (SR/2), 'low'); out = signal.lfilter(b, a, g).astype(np.float32)
            tc = tt(sure)[:len(out)]
            mod = 0.5 + 0.5 * np.sin(2*np.pi*tc/(6 if tip == 'dalga' else 9) + 1) ** 2
            out = out * mod * (0.25 if tip == 'dalga' else 0.15)
    return out[:n] * zarf(n, 0.8, 0.8)

# Sessiz (vokalsiz) diziler için: karakter tepkileri insan sesine benzemeyen çalgı motifleriyle verilir
def tepki(mod, sure, tohum, kok=72):
    rng = np.random.default_rng(tohum)
    out = np.zeros(int(max(sure, 0.3) * SR) + SR, np.float32)
    def koy(t, d, k=1.0):
        i = int(t * SR)
        if i < len(out): out[i:i+len(d)] += d[:len(out)-i] * k
    if mod == 'gul':      # kıkırdama yerine yukarı koşan ksilofon
        t = 0.0
        while t < sure - 0.1:
            for k, m in enumerate((0, 4, 7, 12)): koy(t + k * 0.07, marimba(mtof(kok + 12 + m), 0.3), 0.5)
            t += 0.55
    elif mod == 'evet':   # iki yükselen çan
        koy(0, can(mtof(kok + 12), 0.8), 0.6); koy(0.18, can(mtof(kok + 19), 1.0), 0.6)
    elif mod == 'hayir':  # iki inen tahta + marimba
        koy(0, marimba(mtof(kok + 7), 0.4), 0.7); koy(0.0, tahta(900), 0.25); koy(0.22, marimba(mtof(kok + 1), 0.5), 0.7); koy(0.22, tahta(600), 0.25)
    elif mod == 'agla':   # inen yumuşak piyano
        for k, m in enumerate((7, 3, 0, -5)): koy(k * 0.32, piyano(mtof(kok + m), 1.2), 0.6)
    elif mod == 'saskin': # hızla yükselen arp
        for k in range(6): koy(k * 0.04, pizz(mtof(kok + [0, 4, 7, 12, 16, 19][k]), 0.4, 0.8), 0.5)
    return out

def kanat():
    out = np.zeros(int(0.7*SR), np.float32)
    b, a = signal.butter(2, [300 / (SR/2), 1800 / (SR/2)], 'band')
    for k in range(3):
        t = tt(0.14); d = signal.lfilter(b, a, gurultu(0.14, 20 + k)).astype(np.float32) * np.sin(np.pi * t / 0.14) ** 2 * 0.7
        i = int(k * 0.2 * SR); out[i:i+len(d)] += d
    return out

def su():
    out = np.zeros(int(0.9*SR), np.float32); rng = np.random.default_rng(11)
    t = tt(0.5); b, a = signal.butter(2, [800 / (SR/2), 5000 / (SR/2)], 'band')
    out[:len(t)] += (signal.lfilter(b, a, gurultu(0.5, 12)) * np.exp(-t * 9) * 0.6).astype(np.float32)
    for k in range(8):
        tc = tt(0.06); f = rng.uniform(900, 2200) * (1 + 2 * tc / 0.06)
        d = (np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*tc/0.06) * 0.25).astype(np.float32)
        i = int(rng.uniform(0.05, 0.7) * SR); out[i:i+len(d)] += d[:len(out)-i]
    return out

def sihir():
    out = np.zeros(int(2.2*SR), np.float32)
    for k, m in enumerate((84, 88, 91, 96, 100, 103, 108)):
        d = can(mtof(m), 1.4); i = int(k * 0.09 * SR); out[i:i+len(d)] += d[:len(out)-i] * 0.4
    t = tt(2.2); out += (ped([mtof(72), mtof(76), mtof(79)], 2.2, 3) * 0.8)[:len(out)]
    return out

EFEKTLER = {'pop': pop, 'kanat': kanat, 'su': su, 'sihir': sihir, 'boing': boing, 'parilti': parilti, 'vuus': vuus, 'zil': lambda: can(mtof(88), 1.5), 'vurgu': vurgu,
            'davul': davul_ruloru, 'alkis': alkis}

# ------------------------------------------------------------------ ana akış
def wav_yaz(yol, dizi):
    yol.parent.mkdir(parents=True, exist_ok=True)
    d = np.clip(dizi, -1, 1)
    with wave.open(str(yol), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((d * 32767).astype('<i2').tobytes())

def yanki(iz, sure_s=1.6, oran=0.22, tohum=1):
    n = int(sure_s * SR)
    rng = np.random.default_rng(tohum); tc = np.arange(n) / SR
    ir = rng.normal(0, 1, (n, 2)) * np.exp(-tc * 4.2)[:, None]
    ir[: int(0.01 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    islak = np.stack([signal.fftconvolve(iz[:, c], ir[:, c])[: len(iz)] for c in range(2)], axis=1)
    return iz + islak * oran

def kare_zamani(h, sure, varsayilan_bit=1.0):
    return (h.get('bas', 0) or 0) * sure, (h.get('bit', varsayilan_bit) if h.get('bit') is not None else varsayilan_bit) * sure

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    bolum = Path(sys.argv[1]).resolve()
    senaryo = json.loads((bolum / 'senaryo.json').read_text(encoding='utf-8'))
    tohum = int(hashlib.md5(senaryo.get('baslik', 'x').encode()).hexdigest()[:8], 16)
    # dizi ("seri") verilmişse ana motif ve ton dizi boyunca aynı kalır: tanınır müzik kimliği
    besteci = Besteci(int(hashlib.md5(senaryo['seri'].encode()).hexdigest()[:8], 16) if senaryo.get('seri') else tohum)
    sahneler = senaryo['sahneler']
    karakterler = senaryo.get('karakterler', {})
    klipler = senaryo.get('klipler', {})

    # --- zaman çizelgesi
    segler = []
    def klip_ekle(ad):
        k = klipler.get(ad)
        if k and k.get('dosya') and (bolum / k['dosya']).exists():
            segler.append({'tip': 'klip', 'ad': ad, 'dosya': k['dosya'], 'sure': float(k.get('sure', 8)), 'kirp': float(k.get('kirp', 0)), 'muzik': k.get('muzik', 'sakin')})
    klip_ekle('acilis')
    ilk_stil = sahneler[0].get('muzik', 'neseli') if sahneler else 'neseli'
    segler.append({'tip': 'baslik', 'muzik': ilk_stil, 'sure': olcu_suresi(ilk_stil) * 2})
    for i, s in enumerate(sahneler):
        stil = s.get('muzik', 'neseli'); olcu = olcu_suresi(stil)
        istenen = float(s.get('sure', 8))
        segler.append({'tip': 'sahne', 'i': i, 'muzik': stil, 'sure': max(1, round(istenen / olcu)) * olcu})
    son_stil = senaryo.get('son_muzik', 'kutlama')
    segler.append({'tip': 'son', 'muzik': son_stil, 'sure': olcu_suresi(son_stil) * 3})
    klip_ekle('kapanis')
    an = 0.0
    for sg in segler:
        sg['bas'] = round(an, 4); sg['sure'] = round(sg['sure'], 4); an += sg['sure']
    toplam = an

    # --- müzik: gerçek çalgı örnekleri (orkestra.py, fluidsynth) varsa onlar; yoksa sentez
    orkestra_ses = None
    if senaryo.get('orkestra', bool(senaryo.get('seri'))):
        sys.path.insert(0, str(KOK))
        import orkestra
        orkestra_ses = orkestra.uret(segler, besteci, STILLER, MAJOR, MINOR, toplam, tohum, SR)
        print('Müzik: gerçek çalgı örnekleri (FluidR3 GM)' if orkestra_ses is not None else 'Müzik: fluidsynth/ses bankası yok, sentez kullanılıyor (kurulum.sh)')
    mz = Iz(toplam)
    for k, sg in enumerate(segler):
        sonraki = segler[k + 1]['muzik'] if k + 1 < len(segler) else None
        stil = sg['muzik']
        sure = sg['sure']
        if sg['tip'] == 'klip':
            stil = sg['muzik']; sure = olcu_suresi(stil) * max(1, round(sg['sure'] / olcu_suresi(stil)))
        besteci.sahne(mz, sg['bas'], sure, stil, sonraki is not None and sonraki != stil, tohum + k)
    # son: kapanış akoru
    mz.ekle(toplam - 2.2, vurgu(besteci.kok), 0.35)
    muzik = mz.a[: int((toplam + 0.2) * SR)]
    muzik = yanki(muzik, 1.8, 0.28)
    if orkestra_ses is not None:
        muzik = np.zeros((int((toplam + 0.2) * SR), 2), np.float32)
        n = min(len(muzik), len(orkestra_ses)); muzik[:n] = orkestra_ses[:n]
        # eylemlere kare hassasiyetinde orkestra vurguları
        aksan = orkestra.aksan_uret(senaryo, segler, besteci, STILLER, MAJOR, MINOR, SR)
        if aksan is not None:
            n = min(len(muzik), len(aksan)); muzik[:n] += aksan[:n] * 1.0
            print('Müzik: eylem vurguları eklendi (mickey-mousing)')

    # --- efektler, mırıltılar, ortam
    ef = Iz(toplam)
    for sg in segler:
        if sg['tip'] != 'sahne': continue
        s = sahneler[sg['i']]; b0, sure = sg['bas'], sg['sure']
        ap, zaman = s.get('arkaplan', 'cayir'), s.get('zaman', 'gunduz')
        varsayilan_ortam = 'circir' if zaman == 'gece' and ap != 'ev_ici' else ('dalga' if ap == 'deniz' else ('ruzgar' if ap in ('kar', 'dag') else ('kuslar' if ap != 'ev_ici' else 'yok')))
        if s.get('hava') == 'yagmur': varsayilan_ortam = 'yagmur'
        ort = s.get('ortam', varsayilan_ortam)
        if ort and ort != 'yok': ef.ekle(b0, ortam(ort, sure, sg['i']), 0.8, 0)
        vokalsiz = senaryo.get('mirilti') is False
        aksanli = orkestra_ses is not None
        for o in s.get('oyuncular', []):
            tur = karakterler.get(o.get('karakter'), {}).get('tur', 'tavsan')
            pan = float(np.clip((o.get('x', 0.5) - 0.5) * 1.4, -0.8, 0.8))
            hs = o.get('hareketler', [])
            if o.get('konusuyor') and not vokalsiz:
                ef.ekle(b0 + 0.3, mirilti(tur, sure - 0.6, hash(o['karakter']) & 0xffff), 0.35, pan)
            for j, h in enumerate(hs):
                a, b = kare_zamani(h, sure)
                tip = h.get('tip')
                if tip == 'zipla':
                    kez = int(h.get('kez', 1))
                    for z in range(kez): ef.ekle(b0 + a + z * (b - a) / kez, boing(), 0.35, pan)
                elif tip == 'balon': ef.ekle(b0 + a + 0.02, pop(), 0.45, pan)
                elif tip in ('gorun', 'kaybol'): ef.ekle(b0 + a, parilti(j), 0.35, pan)
                elif tip == 'konus':
                    if not vokalsiz: ef.ekle(b0 + a, mirilti(tur, max(0.2, b - a), j + len(tur)), 0.35, pan)
                elif tip in ('gul', 'evet', 'hayir', 'agla'):
                    if vokalsiz and not aksanli: ef.ekle(b0 + a, tepki(tip, max(0.3, b - a), j, besteci.kok + 12), 0.22, pan)
                    else: ef.ekle(b0 + a, mirilti(tur, max(0.3, b - a), j, tip), 0.32, pan)
                elif tip == 'ifade' and h.get('ifade') == 'saskin':
                    if vokalsiz and not aksanli: ef.ekle(b0 + a, tepki('saskin', 0.5, j, besteci.kok + 12), 0.2, pan)
                    else: ef.ekle(b0 + a, mirilti(tur, 0.5, j, 'saskin'), 0.3, pan)
                elif tip in ('el_salla', 'kollar_yukari', 'dans') and tur in ('flamingo', 'kus', 'civciv', 'baykus'):
                    ef.ekle(b0 + a, kanat(), 0.12, pan)
                elif tip == 'dus':
                    ef.ekle(b0 + a + 0.55 * 1, boing(), 0.3, pan)
                elif tip in ('yuru', 'kos'):
                    if aksanli: continue
                    adim = 0.35 if tip == 'yuru' else 0.2
                    tc = a
                    while tc < b - 0.05:
                        ef.ekle(b0 + tc, tahta(260 if tur in ('ayi', 'fil') else (560 if tur == 'flamingo' else 420)), 0.06, pan); tc += adim
                elif tip == 'uc':
                    tc = a
                    while tc < b: ef.ekle(b0 + tc, vuus()[: int(0.2 * SR)], 0.05, pan); tc += 0.4
        for e in s.get('efektler', []):
            if orkestra_ses is not None and e.get('tip') in ('sihir', 'zil', 'vurgu', 'davul'): continue  # orkestra karşılığı çalıyor
            f = EFEKTLER.get(e.get('tip'))
            if f: ef.ekle(b0 + float(e.get('an', 0)) * sure, f(), float(e.get('ses', 0.5)), float(e.get('pan', 0)))
    # başlık ve son kartı efektleri
    for sg in segler:
        if sg['tip'] == 'baslik': ef.ekle(sg['bas'] + 0.3, parilti(1), 0.5)
        if sg['tip'] == 'son': ef.ekle(sg['bas'] + 0.4, parilti(2), 0.4)
    efekt = yanki(ef.a[: len(muzik)], 0.9, 0.12, 3)

    wav_yaz(bolum / 'ses' / 'muzik.wav', muzik / max(1e-6, np.abs(muzik).max()) * 0.85)
    wav_yaz(bolum / 'ses' / 'efekt.wav', efekt / max(1e-6, np.abs(efekt).max(), 1.0) * 0.85)
    (bolum / 'zamanlama.json').write_text(json.dumps({'segmentler': segler, 'toplam': round(toplam, 4)}, ensure_ascii=False, indent=1), encoding='utf-8')
    for sg in segler:
        ad = f"sahne {sg['i'] + 1}" if sg['tip'] == 'sahne' else sg['tip'] + (f" ({sg.get('ad')})" if sg['tip'] == 'klip' else '')
        print(f"  {ad:18s} {sg['sure']:6.2f} sn  müzik: {sg['muzik']}")
    print(f"Toplam süre: {toplam:.1f} sn ({toplam / 60:.2f} dk)")

if __name__ == '__main__':
    main()
