"""
Gerçek çalgı örnekleriyle (General MIDI ses bankası, FluidR3_GM, MIT lisanslı) müzik.

muzik.py'deki Besteci aynı motifi ve tonu verir; burada her duygu (stil) için çocuk orkestrası
düzenlemesi MIDI olarak yazılır ve fluidsynth ile seslendirilir. Sentez yerine kaydedilmiş
marimba, ksilofon, piyano, flüt, pizzicato yaylılar, arp, çelesta, glockenspiel ve hafif perküsyon.

Gerekenler: apt-get install fluidsynth fluid-soundfont-gm ; pip install mido
"""
import shutil, subprocess, tempfile, wave
from pathlib import Path
import numpy as np

SF2_ADAYLAR = ['/usr/share/sounds/sf2/FluidR3_GM.sf2', '/usr/share/soundfonts/FluidR3_GM.sf2']
TPB = 480

# GM program numaraları
P = dict(piyano=0, celesta=8, glock=9, muzik_kutusu=10, vibrafon=11, marimba=12, ksilofon=13, yaylilar=48, yavas_yaylilar=49,
         pizz=45, arp=46, korno=60, fagot=70, klarnet=71, pikolo=72, flut=73, okarina=79)

# stil -> (ana melodi, ikinci ses, eşlik, bas, ped, davul deseni)
DUZEN = {
    'neseli':    dict(melodi='marimba', ikinci='flut', eslik='piyano', bas='pizz', ped='yaylilar', davul='hafif', sus='glock'),
    'sakin':     dict(melodi='muzik_kutusu', ikinci='flut', eslik='arp', bas='pizz', ped='yavas_yaylilar', davul=None, sus='celesta'),
    'gizemli':   dict(melodi='celesta', ikinci='flut', eslik='arp', bas='pizz', ped='yavas_yaylilar', davul='cin', sus='glock'),
    'uzgun':     dict(melodi='piyano', ikinci='klarnet', eslik='arp', bas='yaylilar', ped='yavas_yaylilar', davul=None, sus=None),
    'heyecanli': dict(melodi='ksilofon', ikinci='pikolo', eslik='pizz', bas='pizz', ped='yaylilar', davul='tam', sus='glock'),
    'kutlama':   dict(melodi='flut', ikinci='marimba', eslik='piyano', bas='pizz', ped='korno', davul='tam', sus='glock'),
    'komik':     dict(melodi='klarnet', ikinci='ksilofon', eslik='pizz', bas='fagot', ped=None, davul='tahta', sus=None),
}
KANAL = {}  # çalgı -> MIDI kanalı (9 davul)

def hazir():
    try:
        import mido  # noqa: F401
    except ImportError:
        return None
    if not shutil.which('fluidsynth'): return None
    for s in SF2_ADAYLAR:
        if Path(s).exists(): return s
    return None

class Yazici:
    def __init__(self):
        self.olaylar = {}  # kanal -> [(sn, nota, sure, hiz)]
        self.programlar = {}
    def kanal(self, calgi):
        if calgi not in KANAL:
            kullanilan = set(KANAL.values())
            KANAL[calgi] = next(k for k in range(16) if k != 9 and k not in kullanilan)
        k = KANAL[calgi]; self.programlar[k] = P[calgi]
        return k
    def nota(self, calgi, t, m, sure, hiz=80):
        k = 9 if calgi == 'davul' else self.kanal(calgi)
        self.olaylar.setdefault(k, []).append((t, int(m), max(0.05, sure), int(np.clip(hiz, 1, 127))))

    def kaydet(self, yol, bpm=120):
        import mido
        mf = mido.MidiFile(ticks_per_beat=TPB)
        sn2tick = lambda s: int(round(s * TPB * bpm / 60))
        t0 = mido.MidiTrack(); mf.tracks.append(t0)
        t0.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm)))
        panlar = {}
        for k, liste in sorted(self.olaylar.items()):
            tr = mido.MidiTrack(); mf.tracks.append(tr)
            if k != 9: tr.append(mido.Message('program_change', channel=k, program=self.programlar[k], time=0))
            pan = 64 if k == 9 else [40, 88, 56, 72, 32, 96, 48, 80, 64, 64, 44, 84, 60, 68, 52, 76][k]
            tr.append(mido.Message('control_change', channel=k, control=10, value=pan, time=0))
            tr.append(mido.Message('control_change', channel=k, control=91, value=70, time=0))  # yankı
            tr.append(mido.Message('control_change', channel=k, control=93, value=25, time=0))  # koro
            ev = []
            for (t, m, d, v) in liste:
                a = sn2tick(t); b = max(a + 1, sn2tick(t + d))
                ev.append((a, 1, m, v)); ev.append((b, 0, m, 0))
            ev.sort(key=lambda e: (e[0], e[1]))
            son = 0
            for tk, ac, m, v in ev:
                tr.append(mido.Message('note_on' if ac else 'note_off', channel=k, note=m, velocity=v, time=tk - son)); son = tk
        mf.save(yol)

def dizi(kok, mod, derece, oktav=0):
    o, d = divmod(derece, 7)
    return kok + mod[d] + 12 * (o + oktav)

def akor(kok, mod, d):
    return [dizi(kok, mod, d + k) for k in (0, 2, 4)]

def sahne_yaz(y, besteci, stiller, bas, sure, stil, sonraki_farkli, tohum, MAJOR, MINOR):
    bpm, mod, ilerlemeler, _, _ = stiller.get(stil, stiller['neseli'])
    dz = DUZEN.get(stil, DUZEN['neseli'])
    rng = np.random.default_rng(tohum)
    kok = besteci.kok - (3 if mod is MINOR else 0)
    v = 60.0 / bpm; olcu = v * 4
    ilerleme = ilerlemeler[int(rng.integers(len(ilerlemeler)))]
    n_olcu = max(1, int(round(sure / olcu)))
    yumusak = stil in ('sakin', 'uzgun', 'gizemli')
    for b in range(n_olcu):
        t0 = bas + b * olcu
        dr = ilerleme[b % 4]
        ak = akor(kok, mod, dr)
        son_olcu = b == n_olcu - 1
        # ped (uzun akor)
        if dz['ped']:
            for m in ak: y.nota(dz['ped'], t0, m, olcu * 1.02, 44 if yumusak else 50)
        # bas
        if stil in ('sakin', 'uzgun'):
            y.nota(dz['bas'], t0, ak[0] - 24, olcu * (0.98 if dz['bas'] != 'pizz' else 0.5), 70)
        elif stil == 'komik':
            for q in range(4): y.nota(dz['bas'], t0 + q * v, (ak[0] if q % 2 == 0 else ak[2]) - 24, v * 0.35, 85)
        else:
            vuruslar = (0, 2) if stil in ('neseli', 'kutlama', 'gizemli') else (0, 1, 2, 3)
            for q in vuruslar: y.nota(dz['bas'], t0 + q * v, (ak[0] if q != 2 or stil == 'gizemli' else ak[2]) - 24, v * 0.8, 88)
        # eşlik
        e = dz['eslik']
        if e == 'piyano':
            for q in range(4):
                for m in ak: y.nota('piyano', t0 + q * v + v / 2, m, v * 0.45, 48)
        elif e == 'arp':
            desen = [0, 1, 2, 1, 2, 1, 0, 1] if stil != 'gizemli' else [0, 2, 1, 2, 0, 2, 1, 2]
            for q in range(8): y.nota('arp', t0 + q * v / 2, ak[desen[q]] + 12, v * 1.5, 58)
        elif e == 'pizz':
            for q in range(8): y.nota('pizz', t0 + q * v / 2, ak[[0, 1, 2, 1][q % 4]], v * 0.4, 62 if q % 2 else 74)
        # melodi (motif, akora göre kaydırılır) + ikinci ses
        yarim = (b % 2) * 8
        for k in range(8):
            deg = besteci.motif[yarim + k]
            if deg is None: continue
            if yumusak and k % 2: continue
            m = dizi(kok, mod, deg + dr, 1 if stil != 'uzgun' else 0)
            if b % 4 == 3 and k >= 4 and rng.random() < 0.5: m = ak[int(rng.integers(3))] + 12
            tm = t0 + k * v / 2
            uz = v * (1.4 if yumusak else 0.5)
            y.nota(dz['melodi'], tm, m, uz, 92 if not yumusak else 78)
            # ikinci ses: tekrarlarda (her 2. ölçü çifti) üçlü aşağıdan ya da oktav
            if dz['ikinci'] and (b // 2) % 2 == 1:
                y.nota(dz['ikinci'], tm, dizi(kok, mod, deg + dr - 2, 1) if stil != 'kutlama' else m + 12, uz, 62)
        # süs: ölçü başında parıltılı çan
        if dz['sus'] and b % 2 == 0:
            y.nota(dz['sus'], t0, ak[2] + 24, olcu, 46)
        # davul (GM davul notaları)
        dv = dz['davul']
        if dv == 'hafif':
            for q in range(8): y.nota('davul', t0 + q * v / 2, 70, 0.1, 38 if q % 2 else 52)  # marakas
            y.nota('davul', t0, 36, 0.2, 55); y.nota('davul', t0 + 2 * v, 36, 0.2, 45)
            y.nota('davul', t0 + v, 54, 0.1, 34); y.nota('davul', t0 + 3 * v, 54, 0.1, 34)  # tef
        elif dv == 'tam':
            for q in range(4): y.nota('davul', t0 + q * v, 36 if q % 2 == 0 else 38, 0.2, 62 if q % 2 == 0 else 42)
            for q in range(8): y.nota('davul', t0 + q * v / 2, 54 if q % 2 else 70, 0.1, 40)
        elif dv == 'cin':
            y.nota('davul', t0, 81, 0.5, 30); y.nota('davul', t0 + 2 * v, 80, 0.3, 26)  # üçgen
        elif dv == 'tahta':
            for q in range(4): y.nota('davul', t0 + q * v, 76 if q % 2 == 0 else 77, 0.1, 60)
        if son_olcu and stil in ('kutlama', 'heyecanli'):
            y.nota('davul', t0 + 3.5 * v, 49, 0.5, 45)
    # duygu değişiyorsa: arp glissandosu
    if sonraki_farkli:
        son = bas + n_olcu * olcu
        for k in range(12): y.nota('arp', son - 0.62 + k * 0.05, dizi(kok, mod, k, 1), 0.8, 60)

def uret(segler, besteci, stiller, MAJOR, MINOR, toplam, tohum, SR=44100):
    sf2 = hazir()
    if not sf2: return None
    KANAL.clear()
    y = Yazici()
    for k, sg in enumerate(segler):
        sonraki = segler[k + 1]['muzik'] if k + 1 < len(segler) else None
        sahne_yaz(y, besteci, stiller, sg['bas'], sg['sure'], sg['muzik'], sonraki is not None and sonraki != sg['muzik'], tohum + k, MAJOR, MINOR)
    # kapanış akoru: yaylılar + arp + çan
    kok = besteci.kok
    for c, h in (('yavas_yaylilar', 70), ('arp', 70), ('glock', 55)):
        for m in (kok - 12, kok, kok + 4, kok + 7, kok + 12): y.nota(c, toplam - 2.4, m, 2.2, h)
    with tempfile.TemporaryDirectory() as d:
        mid, wav = Path(d) / 'm.mid', Path(d) / 'm.wav'
        y.kaydet(str(mid))
        subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-r', str(SR), '-o', 'synth.reverb.room-size=0.6', '-o', 'synth.reverb.level=0.5',
                        '-F', str(wav), sf2, str(mid)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with wave.open(str(wav)) as w:
            ham = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
            kanal = w.getnchannels()
    ses = ham.reshape(-1, kanal)
    if kanal == 1: ses = np.repeat(ses, 2, axis=1)
    return ses
