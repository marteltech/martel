"""Oyunun ses paketlerini kurar: python3 hazirla.py [kayit klasoru]
Kayıtlar FSD50K'dan (Hugging Face, Fhrozen/FSD50k) numarasıyla indirilir. Yalnızca CC0 lisanslı kayıtlar kullanılır, liste: KAYNAKLAR.md
Çıktı: ../ses-mac-paket.js (maç) ve ../ses-menu-paket.js (arayüz ve müzik); içlerinde base64 mp3 durur. Gerekenler: numpy, scipy, ffmpeg."""
import sys, os, subprocess, base64, json, tempfile
import numpy as np
from scipy.signal import butter, sosfiltfilt, oaconvolve
from concurrent.futures import ThreadPoolExecutor
H = 32000; R = np.random.default_rng(1907); BURA = os.path.dirname(os.path.abspath(__file__)); KL = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), 'fsd'); os.makedirs(KL, exist_ok=True)
EVAL = {'57587', '410866', '410868', '369419', '264376', '264377', '267246'}  # FSD50K'nın değerlendirme bölümünde duranlar
def indir(i):
    p = f'{KL}/{i}.wav'
    if not os.path.exists(p): subprocess.run(['curl', '-fsSL', '--retry', '3', '-o', p, f"https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{'eval' if i in EVAL else 'dev'}/{i}.wav"], check=True)
    return p
KAY = {}; KUL = set()
def al(i, a=0, b=None):
    KUL.add(str(i))
    if i not in KAY: KAY[i] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', indir(str(i)), '-f', 'f32le', '-ac', '1', '-ar', str(H), '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    return KAY[i][int(a * H):None if b is None else int(b * H)].copy()
sure = lambda s: np.arange(int(s * H)) / H
def suz(x, alt=None, ust=None, d=2):
    if alt: x = sosfiltfilt(butter(d, alt, 'high', fs=H, output='sos'), x, axis=0)
    if ust: x = sosfiltfilt(butter(d, ust, 'low', fs=H, output='sos'), x, axis=0)
    return x
gurluk = lambda x: np.sqrt((x ** 2).mean() + 1e-12)
def kis(x, r=None, tepe=.9):  # yumuşak sınırlayıcı: hedef gürlüğe çeker, tepeleri kırpmadan bastırır
    if r: x = x * (r / gurluk(x))
    m = np.abs(x).max(); return x if m <= tepe else np.tanh(x / tepe * 1.0) * tepe if m < tepe * 2.2 else np.tanh(x / m * 2.2) * tepe
perde = lambda x, k: np.interp(np.arange(max(8, int(len(x) / k))) * k, np.arange(len(x)), x)
def zarf(n, *n_):  # (saniye, düzey) noktaları
    t, v = zip(*n_); return np.interp(np.arange(n) / H, t, v)
kes = lambda x, bas=.004, son=.03: x * np.minimum(1, np.minimum(np.arange(x.shape[-1]) / (bas * H + 1), np.arange(x.shape[-1])[::-1] / (son * H + 1)))
def ekle(y, x, t, g=1.):
    i = int(t * H); n = min(len(x), len(y) - i)
    if n > 0: y[i:i + n] += (x[:n] * g if y.ndim == x.ndim else x[:n, None] * g)
def yan(x, p): a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
# Stat yankısı: ilk yansımalar ve sönen kuyruk
def yanki(x, sn=1.5, islak=.3, ust=4200):
    n = int(sn * H); k = suz(R.standard_normal((n, 2)), 180, ust, 1) * np.exp(-np.arange(n) / n * 6.2)[:, None]; k[:int(.018 * H)] = 0
    for t in (.031, .047, .072, .098): k[int(t * H), R.integers(2)] += 1.2
    k /= np.sqrt((k ** 2).sum(0)); y = x if x.ndim == 2 else np.stack([x, x], 1); u = np.zeros((len(y) + n - 1, 2)); u[:len(y)] = y
    for c in (0, 1): u[:, c] += oaconvolve(y[:, c], k[:, c]) * islak
    return u
ort = lambda x, k: oaconvolve(x, np.ones(k) / k, 'same').clip(1e-12)
# Kopmasız döngü: kaynaklardan rastgele parçalar çember üstünde eşit güçle bindirilir; başı sonu yoktur, tek tek sesler seçilmez
def doku(kay, s, kat=3, parca=(2.2, 4.), pk=.05):
    n = int(s * H); y = np.zeros((n, 2)); kay = [k / gurluk(k) for k in kay]
    for u in range(kat):
        t = R.uniform(0, 2)
        ilk = t
        while t < ilk + s - .01:
            d = R.uniform(*parca); k = kay[R.integers(len(kay))]; d = min(d, len(k) / H * .95, (ilk + s - t) + 1.); m = int(d * H); a = R.integers(0, len(k) - m); x = k[a:a + m]
            if pk: x = perde(x, R.uniform(1 - pk, 1 + pk))
            m = len(x); f = min(int(.9 * H), m // 2); w = np.ones(m); w[:f] = np.sin(np.linspace(0, np.pi / 2, f)); w[-f:] = np.cos(np.linspace(0, np.pi / 2, f)); q = yan(x * w, R.uniform(-.75, .75)); i = (int(t * H) + np.arange(m)) % n; np.add.at(y, i, q); t += (m - f) / H
    e = np.sqrt(ort(np.concatenate([(y ** 2).mean(1)] * 3), H)[n:2 * n]); return y * (e.mean() / e)[:, None] ** .7
P = {}  # ad -> (dalga, kbit)
def koy(ad, x, r=.12, kb=64, tepe=.9, bas=.004, son=.03): P[ad] = (kis(kes(x.T, bas, son).T, r, tepe), kb)
DON = {}  # döngülerin gerçek uzunluğu; başa ve sona .3 sn taşma eklenir, mp3'ün baş boşluğu dikişi bozmaz
def dongu(ad, x, r, kb=72, tepe=.92): x = kis(x, r, tepe); p = int(.3 * H); DON[ad] = len(x) / H; P[ad] = (np.concatenate([x[-p:], x, x[:p]]), kb)

# --- Tribün yatakları ---
leip = suz(al(189822, 4.2, 16.2), 90, 7000); mar = suz(al(369419, .2, 11.5), 80, 9000); mar2 = suz(al(369419, 19, 27.4), 80, 9000); golk = suz(al(113698, .1, 5.1), 80, 9000); kal = suz(al(354057, .8, 6), 110, 6500); kal2 = suz(al(354058, .5, 6), 110, 6500); uzak = suz(al(360702, .3, 11), 110, 7000); isin = suz(al(410866, 4, 16), 110, 7000); per = suz(al(340928, .2, 6), 140, 6000); kuc = suz(al(264377, 6, 23), 130, 9000); kala = suz(al(184833, .3, 8), 90, 9000); vahsi = suz(al(81194, .3, 17), 110, 9000)
dongu('mir1', doku([kal, kal2, uzak, leip], 17, 4), .1)       # büyük kalabalığın konuşma uğultusu
dongu('mir2', doku([suz(isin, None, 4200), suz(per, None, 4200), leip, uzak], 13, 3, (3, 5), .05), .1)  # az seyirci: sesler tek tek seçilir
dongu('ugu', doku([mar, mar2, leip, kala], 19, 4), .12)         # ayakta, istekli tribün
dongu('cos', doku([golk, kala, vahsi, mar], 14, 5), .15)        # coşku
ofke = suz(al(316640, .2, 11.8), 120, 7000); yh = suz(al(333391, .1, 6.3), 120, 7000)
dongu('ger', doku([ofke, mar, kala], 15, 3), .12)     # gergin, homurdanan tribün (derbi, düşme hattı)

# --- Gol ---
alks = [suz(al(57587, .1, 5.7), 200), suz(al(381359, 1, 13), 200), suz(al(221568, 1, 10), 200)]; top6 = suz(al(346689, 4.3, 12), 110, 9000)
juh = [suz(al(62375), 120), suz(al(62378), 120)]
def rs(k, s, pk=.06): x = k[int(R.uniform(0, max(1, len(k) - s * 1.1 * H))):]; return perde(x, R.uniform(1 - pk, 1 + pk))[:int(s * H)]
def gol(buyuk, s=7.):
    n = int(s * H); y = np.zeros((n, 2)); K = [vahsi, kuc, kala, golk, top6, mar] if buyuk else [kuc, vahsi, top6]
    for i in range(16 if buyuk else 6):
        k = K[i % len(K)]; x = rs(k, 4.8); x = x / gurluk(x); d = R.uniform(0, .22); b = R.uniform(.12, .3); x = x * zarf(len(x), (0, 0), (b, 1), (R.uniform(1.6, 2.6), 1), (4.8, 0)); ekle(y, yan(x, R.uniform(-.9, .9)), d, R.uniform(.6, 1))
    for i in range(8 if buyuk else 3): j = juh[i % 2]; x = perde(j, R.uniform(.88, 1.1)); x = x / gurluk(x) * zarf(len(x), (0, 0), (.1, 1), (.6, .8), (1.6, 0)); ekle(y, yan(x, R.uniform(-.8, .8)), R.uniform(.05, .5), .8)
    for a in alks: x = rs(a, 5.); x = x / gurluk(x) * zarf(len(x), (0, 0), (1.2, .5), (2.8, .8), (5, 0)); ekle(y, yan(x, R.uniform(-.6, .6)), 1.6, 1.4 if buyuk else 1.1)
    return yanki(y, 1.4, .3)[:n] * zarf(n, (0, 1), (2.2, 1), (4.5, .5), (s, 0))[:, None]
for i in (1, 2, 3): koy(f'gol{i}', gol(1), .24, 80, .95, .001, .4)
for i in (1, 2): koy(f'golk{i}', gol(0), .2, 72, .95, .001, .4)

# --- Tribün tepkileri ---
oo = [suz(al(324890, *a), 110, 9000) for a in ((.75, 4.9), (6.35, 10.6), (11.3, 15.8))]; aw = suz(al(124996, .1, 1.95), 120)
def tepki(kay, s, n, pk=.09, yay=.12):
    y = np.zeros((int(s * H), 2))
    for i in range(n): x = perde(kay[i % len(kay)], R.uniform(1 - pk, 1 + pk)); ekle(y, yan(x / gurluk(x), R.uniform(-.85, .85)), R.uniform(0, yay), R.uniform(.6, 1))
    return y
for i in (0, 1, 2): koy(f'ooh{i+1}', yanki(tepki([oo[i], oo[i], oo[(i + 1) % 3]], 3.6, 6), 1.2, .25)[:int(4 * H)] * zarf(int(4 * H), (0, 1), (2.4, .8), (4, 0))[:, None], .17, 64, son=.3)
for i in (1, 2): koy(f'aww{i}', yanki(tepki([perde(aw, .82), perde(oo[i], .8), perde(aw, .74)], 2.8, 6, .05, .2), 1.2, .25)[:int(3.2 * H)] * zarf(int(3.2 * H), (0, .4), (.3, 1), (3.2, 0))[:, None], .13, 64, son=.3)
for i in (1, 2):  # beklenti: tribün ayağa kalkarken yükselen ses
    s = 2.4; n = int(s * H); y = doku([kala, vahsi, mar], s, 4) * zarf(n, (0, .05), (1.5, .8), (1.9, 1), (s, 0))[:, None] ** 1.3; koy(f'bek{i}', y, .13, 64, son=.25)
for i in (1, 2): koy(f'yuh{i}', yanki(tepki([yh, ofke[:int(4 * H)], perde(yh, .86)], 4, 6, .08, .3), 1.2, .2)[:int(4 * H)] * zarf(int(4 * H), (0, .2), (.5, 1), (2.6, .8), (4, 0))[:, None], .14, 64, son=.3)
for i, a in enumerate(alks, 1): s = 4.2; n = int(s * H); koy(f'alk{i}', yanki(np.stack([rs(a, s), rs(a, s)], 1), 1., .15)[:n] * zarf(n, (0, .1), (.35, 1), (1.8, .8), (s, 0))[:, None], .11, 56, son=.3)
il = suz(al(274516, 2.25, 3.75), 1700, 7500)  # tribünden tek ıslık
for i, k in enumerate((1, .9), 1):
    y = np.zeros((int(2.2 * H), 2)); [ekle(y, yan(perde(il, k * R.uniform(.9, 1.12)), R.uniform(-.9, .9)), t, R.uniform(.5, 1)) for t in (0, .22, .55)]; koy(f'isl{i}', yanki(y, 1.2, .5), .06, 56, .8, son=.3)
fan = [suz(al(410868, .1, 3.5), 200), suz(al(333404), 150), suz(al(333418), 150)]
for i, f in enumerate(fan, 1): koy(f'tek{i}', yanki(f[:int(3 * H)], 1.2, .4), .08, 56, .8, son=.3)  # tek tek seçilen seyirciler

# --- Tezahürat gereçleri ---
for i, (j, p) in enumerate(((0, 1), (1, .93)), 1):  # hep bir ağızdan kısa "hey"
    y = np.zeros((int(.75 * H), 2))
    for q in range(6): x = perde(juh[(j + q) % 2], p * R.uniform(.9, 1.1))[:int(.5 * H)]; ekle(y, yan(x / gurluk(x) * zarf(len(x), (0, 0), (.05, 1), (.2, .9), (.42, 0)), R.uniform(-.8, .8)), R.uniform(0, .035))
    koy(f'hey{i}', yanki(y, .9, .3)[:int(.9 * H)], .2, 56, son=.2)
rit = suz(al(424793), 300); e = np.convolve(np.abs(rit), np.ones(400) / 400, 'same'); tp = []
while len(tp) < 6: q = int(e.argmax()); tp.append(q); e[max(0, q - 8000):q + 8000] = 0
for i in (1, 2, 3):
    y = np.zeros((int(.35 * H), 2))
    for q in range(10): a = max(0, tp[(q + i) % 6] - 500); x = perde(rit[a:a + int(.16 * H)], R.uniform(.92, 1.1)); ekle(y, yan(x / gurluk(x), R.uniform(-.9, .9)), R.uniform(0, .03))
    koy(f'el{i}', y * np.exp(-np.maximum(0, np.arange(len(y)) / H - .05) / .06)[:, None], .13, 48, son=.05)
# Söylenen nota: gerçek tribün sesi sol notasının (196 Hz) doğuşkanlarına ve ünlünün biçimlendiricilerine süzülür
def nota(unlu, s=1.1, f0=196.):
    x = doku([golk, kala, mar], 3., 4)[:int(s * H)]; F = np.fft.rfftfreq(len(x), 1 / H); X = np.fft.rfft(x, axis=0); m = np.zeros(len(F))
    for h in range(1, 22):
        for o, g in ((1, 1), (2, .35)):
            f = f0 * h * o; m += g * np.exp(-.5 * ((F - f) / (f * .011 + 2)) ** 2)
    b = sum(g * np.exp(-.5 * ((F - f) / w) ** 2) for f, w, g in unlu) + .02; oz = ort(np.abs(X).mean(1), 400)
    y = np.fft.irfft(X * (m * b / oz)[:, None], len(x), axis=0); return y / gurluk(y) + .12 * x / gurluk(x)
for i, u in enumerate((((480, 130, 1), (900, 160, .7), (2500, 300, .1)), ((740, 150, 1), (1200, 180, .7), (2600, 300, .2))), 1): n = int(1.1 * H); koy(f'not{i}', nota(u) * zarf(n, (0, 0), (.07, 1), (.62, .9), (1.1, 0))[:, None], .17, 56, son=.1)
yum = [al(369084), al(369089), al(369073), al(369076), al(369074)]
def davul(f): t = sure(.75); y = np.sin(2 * np.pi * (f * t + f * .035 * (1 - np.exp(-t / .035)) * .9)) * np.exp(-t / .17); ekle(y, suz(yum[3], None, 900)[:int(.5 * H)], 0, .8); ekle(y, suz(R.standard_normal(int(.05 * H)), 500, 3000) * np.exp(-sure(.05) / .012), 0, .25); return y
for i, f in enumerate((62, 58), 1): koy(f'dav{i}', yanki(davul(f), .9, .25)[:int(.95 * H)], .16, 56, .92, .001, .1)

# --- Top ---
def basla(x, es=.12): e = np.abs(x); return x[max(0, int(np.argmax(e > e.max() * es)) - 40):]
sek = suz(al(13959), 60, 9000); don = al(88499); e = np.convolve(np.abs(suz(don, 100)), np.ones(300) / 300, 'same'); dn = []
while len(dn) < 7: q = int(e.argmax()); dn.append(don[max(0, q - 500):q + int(.22 * H)]); e[max(0, q - 9000):q + 9000] = 0
thm = [al(369085), al(164583, .1), al(164585, .1), al(389665, .45), al(386007, .55, 1.3)]
# vuruş: ayağın gövdesi (yumruk/tok kayıt) + derinin tokluğu (gerçek top) + içi hava dolu topun kısa titreşimi
def vurus(guc, f, i, tiz):
    s = .34; t = sure(s); y = np.zeros(len(t)); a = basla(suz(yum[i % 5], 45, 500 + 1500 * guc)); a = perde(a, R.uniform(.92, 1.08)); ekle(y, a / np.abs(a).max() * np.exp(-np.arange(len(a)) / H / (.05 + .03 * guc)), 0, .9)
    b = basla(suz(perde(dn[i % 7], R.uniform(.78, .95)), 420, 3500 + 4500 * guc)); ekle(y, b / np.abs(b).max() * np.exp(-np.arange(len(b)) / H / .035), .001, .35 + .35 * tiz)
    y += np.sin(2 * np.pi * (f * t + f * .5 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / (.035 + .02 * guc)) * (.35 + .5 * guc); c = suz(R.standard_normal(int(.05 * H)), 700, 4600) * np.exp(-sure(.05) / (.006 + .006 * (1 - guc))); ekle(y, c / np.abs(c).max(), 0, .34 * tiz); return y
for i in range(5): koy(f'pas{i+1}', vurus(.15, R.uniform(150, 185), i, .5), .1, 48, .7, .0005, .06)
for i in range(4): koy(f'uzn{i+1}', vurus(.6, R.uniform(115, 140), i + 1, .8), .15, 48, .85, .0005, .06)
for i in range(4): koy(f'sut{i+1}', vurus(1, R.uniform(88, 108), i, 1), .2, 56, .95, .0005, .06)
def tok(x, alt, ust, s, r): return kes(perde(basla(suz(x, alt, ust)), r)[:int(s * H)], .001, s * .4)
for i, x in enumerate((yum[1], thm[0], thm[1]), 1): koy(f'kaf{i}', tok(x, 220, 2400, .13, 1.35) , .13, 48, .8, .0005)
for i, x in enumerate((thm[4], thm[2], sek), 1): koy(f'zem{i}', tok(x, 60, 1500, .16, .95), .11, 48, .7, .0005)
for i in range(3): x = tok(dn[i + 2], 250, 6500, .12, .95); y = np.zeros(int(.3 * H)); ekle(y, x / np.abs(x).max(), 0); z = tok(thm[i], 90, 1400, .16, 1.1); ekle(y, z / np.abs(z).max(), .004, .7); koy(f'eld{i+1}', y, .14, 48, .85, .0005)
for i in range(2): x = tok(yum[i], 120, 3200, .15, 1.15); y = np.zeros(int(.22 * H)); ekle(y, x / np.abs(x).max(), 0); z = tok(dn[i], 300, 7000, .1, 1.1); ekle(y, z / np.abs(z).max(), .001, .6); koy(f'yum{i+1}', y, .16, 48, .9, .0005)
bor = [al(369094), al(369082), al(369111)]
for i, (x, p) in enumerate(zip(bor, (1., 1.12, .92)), 1):  # alüminyum direk: boru kaydı + eğilme titreşimleri
    s = 1.5; t = sure(s); y = np.zeros(len(t)); a = perde(basla(suz(x, 90, 8000)), p); ekle(y, a / np.abs(a).max(), 0, .8); y += sum(g * np.sin(2 * np.pi * f * p * t + i) * np.exp(-t / d) for f, g, d in ((412, .3, .5), (1135, .26, .34), (2224, .16, .2), (3670, .08, .1))); b = basla(suz(dn[i], 150, 5000)); ekle(y, b / np.abs(b).max() * np.exp(-np.arange(len(b)) / H / .03), 0, .5); koy(f'dir{i}', yanki(y, 1.1, .2)[:int(1.9 * H)], .12, 64, .9, .0005, .3)
ot = [suz(al(140776, 2, 11), 900, 11000), suz(al(395564, 1, 20), 700, 9000), suz(al(411148), 700, 9000)]
def hisir(s, z, alt, ust, k=0): x = suz(rs(ot[k], s, .1), alt, ust); x = np.resize(x, int(s * H)); g = suz(R.standard_normal(len(x)), alt, ust); return (x / gurluk(x) * .8 + g / gurluk(g) * .5) * zarf(len(x), *z)
for i in (1, 2, 3):  # ağ: topun fileyi germesi, ilmeklerin hışırtısı ve geri salınım
    s = .95; y = hisir(s, ((0, 0), (.012, 1), (.09, .55), (.24, .16), (.38, .3), (.55, .1), (.95, 0)), 1400, 7500, i % 3); z = tok(thm[i % 3], 60, 500, .2, .8); ekle(y, z / np.abs(z).max(), 0, 1.6); koy(f'ag{i}', y, .13, 56, .85, .001, .1)
dongu('yuv', doku([suz(ot[1], 250, 2400), suz(ot[2], 250, 2400)], 5, 3, (.8, 1.4), .1), .07, 56, .6)  # çimde yuvarlanan top
# --- Oyuncular ---
adim = suz(al(362249), 90, 6500); e = np.convolve(np.abs(adim), np.ones(600) / 600, 'same'); ad = []
while len(ad) < 6: q = int(e.argmax()); ad.append(adim[max(0, q - 1400):q + 3400]); e[max(0, q - 6000):q + 6000] = 0
for i, x in enumerate(ad, 1): y = kes(x, .004, .05); z = tok(thm[i % 5], 60, 420, .09, 1.1); y = y / np.abs(y).max(); ekle(y, z / np.abs(z).max(), .03, .6); koy(f'adm{i}', y, .09, 48, .6, .003, .04)
for i in (1, 2, 3): s = .55; koy(f'kay{i}', hisir(s, ((0, 0), (.06, 1), (.2, .8), (.55, 0)), 350, 5200, i % 3), .1, 48, .7, .01, .1)  # kayarak müdahale, ani duruş
dus = [al(346692, .45), al(346693, .75), al(346694, .4), al(187136, .1, .5)]
for i, x in enumerate(dus, 1): koy(f'tem{i}', tok(x, 60, 2200, .32, .95), .13, 48, .85, .001, .1)
sesl = [suz(al(242622), 120), suz(al(242623), 120), suz(al(252231), 120), suz(al(256603, .25, .95), 120), suz(al(256603, 3.6, 4.3), 120), suz(al(161340), 150)]
for i, x in enumerate(sesl, 1): koy(f'bag{i}', yanki(kes(x, .01, .08), .8, .18, 5000), .12, 48, .8, .005, .15)  # zorlanma, kısa bağırış
sev = suz(al(274510), 120); koy('sev1', yanki(sev, 1., .25), .15, 56, .85, .01, .3); ust = perde(sev, 1.07); ekle(ust, perde(suz(al(333418), 120), .93), .08, 1.2); koy('sev2', yanki(ust, 1., .25), .14, 56, .85, .01, .3)

# --- Hakem düdüğü (üretilmiş): üç odacıklı düdük; tonlar birbirine vurur, nefes gürültüsü ve bilye titremesi eklenir ---
def duduk(ufler, f=2950, bilye=34, sert=1.):
    y = np.zeros(int((sum(u[0] + u[1] for u in ufler) + .1) * H)); t0 = 0
    for d, ara, g in ufler:
        t = sure(d); b = np.cumsum(suz(R.standard_normal(len(t)), None, 14)) ; b = b / (np.abs(b).max() + 1e-9) * .004; bas = .93 + .07 * (1 - np.exp(-t / .018)); son = 1 - .035 * np.clip((t - (d - .05)) / .05, 0, 1); fz = 2 * np.pi * np.cumsum(f * (bas * son + b)) / H
        x = np.sin(fz) + .75 * np.sin(fz * 1.068 + 1) + .5 * np.sin(fz * 1.158 + 2); x = np.tanh(x * (1.1 + .5 * sert)); ph = 2 * np.pi * np.cumsum(bilye * (1 + .18 * np.interp(t, np.linspace(0, d, 12), R.standard_normal(12)))) / H; x *= .72 + .28 * np.sign(np.sin(ph)) * np.abs(np.sin(ph)) ** .4
        n = suz(R.standard_normal(len(t)), 1900, 7000); x += n / np.abs(n).max() * .5; x *= zarf(len(t), (0, 0), (.012, 1), (.05, .9), (max(.06, d - .06), 1), (d, 0)); ekle(y, x, t0, g); t0 += d + ara
    return yanki(y, 1.3, .3, 6500)
D = {'dbas': ([(.95, 0, 1)], 2920, 30, 1.2), 'dfa1': ([(.26, 0, 1)], 3010, 38, 1), 'dfa2': ([(.34, 0, .95)], 2980, 36, .9), 'dfa3': ([(.14, .05, .8), (.24, 0, 1)], 3000, 40, 1), 'dofs': ([(.42, 0, .75)], 2880, 26, .5), 'dpen': ([(.2, .05, 1), (.75, 0, 1)], 3040, 42, 1.6), 'dkar': ([(.13, .07, .9), (.13, .07, .9), (.2, 0, .9)], 2990, 38, 1), 'duya': ([(.1, 0, .6)], 2940, 30, .5), 'dara': ([(.32, .16, 1), (1.15, 0, 1)], 2930, 31, 1.1), 'dson': ([(.3, .15, 1), (.3, .15, 1), (1.7, 0, 1)], 2940, 32, 1.3)}
for k, a in D.items(): koy(k, duduk(*a), .16, 64, .85, .002, .3)
# Stat hoparlörü: üç notalı çan (oyuncu değişikliği, öbür sahadan haber)
def can(ns, ar=.28, d=.9):
    y = np.zeros(int((len(ns) * ar + d) * H))
    for i, n in enumerate(ns): t = sure(d); f = 440 * 2 ** (n / 12); ekle(y, sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t / z) for k, g, z in ((1, 1, .35), (2, .3, .2), (3.01, .12, .1))), i * ar, .7)
    return y
koy('can1', yanki(suz(can((3, 7, 10)), 300, 3500), 1.6, .5), .07, 56, .7, son=.4); koy('can2', yanki(suz(can((10, 3), .22), 300, 3500), 1.6, .5), .06, 56, .7, son=.4)
MAC = P

# --- Arayüz ---
P = {}
def dok(f, d, g=1, u=.15): t = sure(d); return g * (np.sin(2 * np.pi * f * t) + u * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (d * .08))) * np.exp(-t / (d * .22))
def dizi(ns, s): y = np.zeros(int(s * H)); [ekle(y, dok(440 * 2 ** (n / 12), d, g), t) for n, t, d, g in ns]; return y
koy('tik', kes(dok(1250, .07, 1, .4) + .4 * dok(310, .07)), .06, 48, .5, .001, .02); koy('gec', suz(R.standard_normal(int(.16 * H)), 700, 3800) * zarf(int(.16 * H), (0, 0), (.05, 1), (.16, 0)), .04, 48, .4, .005, .04); koy('sec', dizi(((5, 0, .16, 1), (10, .045, .18, .7)), .24), .07, 48, .5, .001)
koy('ok', yanki(dizi(((3, 0, .4, .8), (7, .09, .4, .8), (12, .18, .6, 1)), .9), .5, .15), .08, 48, .55, .001, .1); koy('hata', suz(dizi(((-9, 0, .22, 1), (-10, .12, .3, 1)), .45), None, 1600), .09, 48, .6, .002); koy('bil', yanki(dizi(((12, 0, .5, .8), (7, .12, .6, 1)), .8), .6, .2), .06, 48, .5, .001, .1)
koy('odul', yanki(dizi(((-2, 0, .5, .7), (3, .11, .5, .8), (7, .22, .5, .8), (10, .33, .6, .9), (15, .46, 1.2, 1), (10, .46, 1.2, .5), (7, .46, 1.2, .5)), 1.9), .9, .25), .1, 56, .7, .001, .3)
# --- Menü müziği (özgün): sakin elektro piyano, bas ve fırça ritmi; 80 vuruş, 24 ölçü ---
def muzik():
    b = 60 / 80; oc = 24; s = oc * 4 * b + 3; y = np.zeros((int(s * H), 2)); m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
    def ep(m, d, g): t = sure(d); f = m2f(m); return g * np.sin(2 * np.pi * f * t + (1.1 * g) * np.exp(-t / .5) * np.sin(2 * np.pi * f * t) + .25 * np.exp(-t / .06) * np.sin(2 * np.pi * f * 7 * t)) * np.exp(-t / (d * .45)) * np.minimum(1, t / .006)
    AK = [(45, (60, 64, 67, 71)), (41, (60, 64, 67, 69)), (48, (59, 62, 64, 67)), (43, (59, 62, 67, 69)), (45, (60, 64, 67, 71)), (50, (60, 65, 69, 72)), (41, (60, 64, 67, 69)), (43, (60, 62, 65, 69))]; EZ = [(76, 0, 1.5), (74, 1.5, .5), (72, 2, 2), None, (71, 1, 1), (74, 2, 1.5), (72, 3.5, .5), (69, 4, 3), None]
    for o in range(oc):
        kok, ak = AK[o % 8]; t0 = o * 4 * b; yog = .55 if o < 4 else 1 if o < 20 else .7
        for v, u, g in ((0, 2.4, 1), (1.5, 1.2, .55), (2.75, 1.6, .7)):
            for j, n in enumerate(ak): ekle(y, yan(ep(n, u * b * 1.5, .16 * g), -.4 + j * .25), t0 + v * b + j * .008 + R.uniform(0, .006), yog)
        if o >= 2:
            for v, u, g in ((0, 1.7, 1), (2.5, .8, .7)): t = sure(u * b); ekle(y, np.tanh(1.5 * np.sin(2 * np.pi * m2f(kok - 12 + 12 * (kok < 44)) * t)) * np.exp(-t / (u * b * .7)) * np.minimum(1, t / .01), t0 + v * b, .2 * g)
        if 4 <= o < 22:
            for v in range(8): d = suz(R.standard_normal(int(.09 * H)), 5000, 12000) * np.exp(-sure(.09) / (.03 if v % 2 else .018)); ekle(y, yan(d, .3), t0 + (v * .5 + (.06 if v % 2 else 0)) * b, .02 if v % 2 else .03)
            for v in (0, 2.5): t = sure(.22); ekle(y, np.sin(2 * np.pi * (52 * t + 1.1 * (1 - np.exp(-t / .03)))) * np.exp(-t / .08), t0 + v * b, .24)
            for v in (1, 3): d = suz(R.standard_normal(int(.18 * H)), 900, 5000) * np.exp(-sure(.18) / .05); ekle(y, yan(d, -.15), t0 + v * b, .035)
        if o >= 8 and o % 4 in (0, 1, 2):
            for q in ([(76, 0, 1.5), (74, 1.5, .5), (72, 2, 2)], [(69, .5, 1), (72, 1.5, 1), (74, 2.5, 1.5)], [(71, 0, 2), (67, 2, 2)], [])[o % 4]: x = ep(q[0], q[2] * b * 2, .2); [ekle(y, yan(x, p), t0 + q[1] * b + e, g) for p, e, g in ((.1, 0, 1), (-.6, .75 * b, .3), (.6, 1.5 * b, .14))]
    n = len(y); return suz(yanki(y, 1.6, .22, 5000)[:n], 35, 9000, 1) * zarf(n, (0, 0), (.4, 1), (s - 3.5, 1), (s, 0))[:, None]
koy('muz', muzik(), .1, 64, .8, .001, .5)
MENU = P

def mp3(o):
    ad, (x, kb) = o; x = np.clip(x, -1, 1).astype(np.float32); c = x.ndim; r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(H), '-ac', str(c), '-i', '-', '-codec:a', 'libmp3lame', '-b:a', f'{kb if c == 2 else max(40, kb - 8)}k', '-map_metadata', '-1', '-f', 'mp3', '-'], input=x.tobytes(), capture_output=True, check=True).stdout
    if os.environ.get('DINLE'): open(f"{os.environ['DINLE']}/{ad}.mp3", 'wb').write(r)
    return ad, base64.b64encode(r).decode(), len(x) / H
for ad, p in (('mac', MAC), ('menu', MENU)):
    with ThreadPoolExecutor(4) as h: l = list(h.map(mp3, p.items()))
    t = f'// Ses paketi, sesler/hazirla.py üretir. Kaynaklar: sesler/KAYNAKLAR.md\nSesPaket.gel("{ad}",' + json.dumps({a: b for a, b, _ in l}, separators=(',', ':')) + ',' + json.dumps({a: round(DON[a], 5) for a, _, _ in l if a in DON}, separators=(',', ':')) + ');\n'
    open(f'{BURA}/../ses-{ad}-paket.js', 'w').write(t); print(ad, len(l), 'ses', round(sum(s for *_, s in l), 1), 'sn', round(len(t) / 1e6, 2), 'MB')
# Kaynak listesi: başlık ve yükleyen FSD50K bilgisinden yazılır (CC0 atıf istemez, yine de anılırlar)
B = {}
for b in ('dev', 'eval'):
    p = f'{KL}/{b}_clips_info_FSD50K.json'
    if not os.path.exists(p): subprocess.run(['curl', '-fsSL', '-o', p, f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/metadata/{b}_clips_info_FSD50K.json'], check=True)
    B.update(json.load(open(p)))
assert all('publicdomain/zero' in B[i]['license'] for i in KUL), 'CC0 olmayan kayıt var'
s = open(f'{BURA}/KAYNAKLAR.md').read(); a = '<!-- liste -->\n'; tek = lambda x: ' '.join(x.replace('|', '/').split())
open(f'{BURA}/KAYNAKLAR.md', 'w').write(s[:s.index(a) + len(a)] + '| Freesound no | Başlık | Yükleyen |\n|---|---|---|\n' + ''.join(f"| [{i}](https://freesound.org/s/{i}/) | {tek(B[i]['title'])} | {B[i]['uploader']} |\n" for i in sorted(KUL, key=int)))
