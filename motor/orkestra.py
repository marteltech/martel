"""Gerçek çalgı kayıtlarıyla (MuseScore General ses kütüphanesi: MIT/CC0) orkestra. Kurulum: apt-get install fluidsynth musescore-general-soundfont-lossless
Her çalgı ayrı kanala kuru çekilir, sahnedeki yerine oturtulur, sonra ortak salon yankısı eklenir."""
import os, struct, subprocess, tempfile, warnings
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 44100; warnings.filterwarnings('ignore', message='Chunk')
SF = os.environ.get('SES_KUTUPHANESI', '/usr/share/sounds/sf2/MuseScore_General_Full.sf2')
# ad: (banka, program, yer -1..1, kazanç, salon payı, nefes/yay ile şiddet denetimi)
CALGI = {
    'keman': (20, 49, -.40, .9, .42, 0), 'keman_k': (20, 48, -.40, .8, .40, 0), 'yayli': (0, 49, .10, .62, .45, 0), 'titrek': (0, 44, 0, .7, .45, 0), 'bas': (50, 49, .42, .9, .32, 0), 'pizz': (0, 45, .05, 1.5, .34, 0), 'pizz_bas': (50, 45, .35, 1.3, .30, 0),
    'solo_keman': (17, 40, -.25, .8, .42, 1), 'cello': (17, 42, .28, 1., .40, 1), 'arp': (0, 46, -.55, 1.25, .42, 0), 'piyano': (8, 0, -.12, .8, .34, 0), 'celesta': (0, 8, -.30, 1.35, .45, 0), 'kutu': (0, 10, 0, 2.0, .40, 0), 'glock': (0, 9, .38, .9, .45, 0), 'ksilofon': (0, 13, .45, 1.2, .34, 0), 'marimba': (0, 12, .40, .8, .34, 0),
    'flut': (17, 73, -.12, .9, .42, 1), 'pikolo': (17, 72, -.08, .8, .42, 1), 'obua': (17, 68, .08, .7, .42, 1), 'klarnet': (17, 71, .16, 1.05, .42, 1), 'fagot': (17, 70, .24, .95, .38, 1), 'korno': (17, 60, -.45, .62, .55, 1), 'trombon': (17, 57, .45, .7, .45, 1), 'koro': (17, 53, 0, .6, .60, 1),
    'trompet': (17, 56, .30, .55, .42, 1), 'sordin': (17, 59, .30, .6, .4, 1), 'tuba': (17, 58, .40, .8, .36, 1),
    'timpani': (0, 47, .20, .9, .45, 0), 'vurmali': (128, 48, .12, .8, .42, 0), 'firca': (128, 40, .15, .7, .3, 0), 'kastanyet': (8, 115, .3, .6, .3, 0), 'tahta': (0, 115, .3, .7, .3, 0), 'ters_zil': (0, 119, 0, .5, .4, 0)}

def _deg(n):
    b = [n & 127]; n >>= 7
    while n: b.append(n & 127 | 128); n >>= 7
    return bytes(b[::-1])

class Orkestra:
    def __init__(s, tohum=1): s.o = {}; s.r = np.random.default_rng(tohum)
    def _k(s, ad): return s.o.setdefault(ad, [])
    def nota(s, ad, t, sure, m, g=.6, kay=None, sis=None, insan=1.):
        """g: şiddet 0-1; kay: [(oran, yarım ses)] kaydırma; sis: [(oran, çarpan)] nota içi şiddet eğrisi (yalnızca üflemeli/solo yaylı)"""
        cal = ad.split('.')[0]; b, p, *_, nef = CALGI[cal]; k = s._k(ad); t = max(.0, t + s.r.normal(0, .007) * insan); g = float(np.clip(g * (1 + s.r.normal(0, .05) * insan), .02, 1)); c = 9 if b == 128 else 0
        if nef:
            for u in np.linspace(0, 1, max(4, int(sure / .04))): q = np.interp(u, *zip(*(sis or [(0, .72), (.35, 1), (.75, .95), (1, .6)]))); k.append((t + u * sure - .001, 1, bytes([0xB0, 2, int(np.clip(127 * (.12 + .88 * g) * q, 1, 127))])))
        if kay:
            for u in np.linspace(0, 1, max(6, int(sure / .015))): v = int(np.clip(8192 + np.interp(u, *zip(*kay)) / 12 * 8191, 0, 16383)); k.append((t + u * sure, 1, bytes([0xE0, v & 127, v >> 7])))
        elif c == 0: k.append((t, 1, bytes([0xE0, 0, 64])))
        k.append((t, 2, bytes([0x90 | c, int(m), int(np.clip(20 + 107 * g, 1, 127))]))); k.append((t + sure, 0, bytes([0x80 | c, int(m), 0])))
    def _mid(s, ad):
        b, p = CALGI[ad.split('.')[0]][:2]; c = 9 if b == 128 else 0; out = b''; son = 0
        ilk = ([] if b == 128 else [bytes([0xB0, 0, b])]) + [bytes([0xC0 | c, p]), bytes([0xB0 | c, 101, 0]), bytes([0xB0 | c, 100, 0]), bytes([0xB0 | c, 6, 12]), bytes([0xB0 | c, 7, 100]), bytes([0xB0 | c, 91, 0])]
        for t, _, m in [(0, 0, x) for x in ilk] + sorted(s.o[ad], key=lambda e: (e[0], e[1])): n = max(son, int(round((t + .05) * 1000)) if t or m not in ilk else 0); out += _deg(n - son) + m; son = n
        out += _deg(3000) + b'\xff\x2f\0'; bas = b'\xff\x51\x03' + (500000).to_bytes(3, 'big')
        out = b'\0' + bas + out; return b'MThd' + struct.pack('>IHHH', 6, 0, 1, 500) + b'MTrk' + struct.pack('>I', len(out)) + out
    def cal(s, sure):
        """(kuru, salon) stereo dizileri"""
        n = int(sure * SR); kuru, sal = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32)
        with tempfile.TemporaryDirectory() as D:
            def bir(ad):
                f = f'{D}/{ad}'; open(f + '.mid', 'wb').write(s._mid(ad))
                subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.5', '-r', str(SR), '-o', 'synth.polyphony=512', '-O', 'float', '-T', 'wav', '-F', f + '.wav', SF, f + '.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                x = wavfile.read(f + '.wav')[1].astype(np.float32)[int(.05 * SR):][:n]; os.unlink(f + '.wav'); return ad, x
            with ThreadPoolExecutor(3) as h:
                for ad, x in h.map(bir, list(s.o)):
                    _, _, y, kz, sp, _ = CALGI[ad.split('.')[0]]; orta = x.mean(1); a = (y + 1) * np.pi / 4
                    st = (np.stack([orta * np.cos(a), orta * np.sin(a)], 1) * 1.41 * .75 + x * .25) * kz; kuru[:len(st)] += st * (1 - sp * .35); sal[:len(st)] += st * sp
                    s.tepe = getattr(s, 'tepe', {}); s.tepe[ad] = round(float(np.sqrt((orta[np.abs(orta) > 1e-4] ** 2).mean()) * kz), 4) if (np.abs(orta) > 1e-4).any() else 0
        return kuru, sal

def salon(x, sure=2.3, on=.022, tohum=5):
    """Orta boy konser salonu: erken yansımalar + tizleri daha çabuk sönen kuyruk"""
    n = int(sure * 1.2 * SR); r = np.random.default_rng(tohum); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for lo, hi, rt in ((60, 300, 1.15), (300, 1500, 1.), (1500, 5000, .72), (5000, 12000, .4)):
        ir += signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), r.normal(0, 1, (n, 2)), axis=0) * np.exp(-6.9 * t / (sure * rt))[:, None]
    ir *= np.clip(t / .05, 0, 1)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
    for k in range(14): i = int((.006 + .062 * r.random()) * SR); ir[i, k % 2] += r.choice([-1, 1]) * .16 * (1 - i / SR * 8)
    ir = np.concatenate([np.zeros((int(on * SR), 2)), ir]); y = signal.oaconvolve(x, ir, axes=0)[:len(x)]
    return signal.sosfilt(signal.butter(1, 110, 'high', fs=SR, output='sos'), y, axis=0).astype(np.float32)
