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
         pizz=45, arp=46, korno=60, fagot=70, klarnet=71, pikolo=72, flut=73, okarina=79,
         timpani=47, trombon=57, tuba=58, bakir=61, obua=68, orkestra_vurus=55)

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
        self.kanallar = {}  # çalgı -> MIDI kanalı (9 davul); en çok 15 çalgı
    def kanal(self, calgi):
        if calgi not in self.kanallar:
            kullanilan = set(self.kanallar.values())
            self.kanallar[calgi] = next(k for k in range(16) if k != 9 and k not in kullanilan)
        k = self.kanallar[calgi]; self.programlar[k] = P[calgi]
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
    y = Yazici()
    for k, sg in enumerate(segler):
        sonraki = segler[k + 1]['muzik'] if k + 1 < len(segler) else None
        sahne_yaz(y, besteci, stiller, sg['bas'], sg['sure'], sg['muzik'], sonraki is not None and sonraki != sg['muzik'], tohum + k, MAJOR, MINOR)
    # kapanış akoru: yaylılar + arp + çan
    kok = besteci.kok
    for c, h in (('yavas_yaylilar', 70), ('arp', 70), ('glock', 55)):
        for m in (kok - 12, kok, kok + 4, kok + 7, kok + 12): y.nota(c, toplam - 2.4, m, 2.2, h)
    return seslendir(y, sf2, SR)

def seslendir(y, sf2, SR=44100, kazanc=0.6):
    with tempfile.TemporaryDirectory() as d:
        mid, wav = Path(d) / 'm.mid', Path(d) / 'm.wav'
        y.kaydet(str(mid))
        subprocess.run(['fluidsynth', '-ni', '-g', str(kazanc), '-r', str(SR), '-o', 'synth.reverb.room-size=0.6', '-o', 'synth.reverb.level=0.5',
                        '-F', str(wav), sf2, str(mid)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with wave.open(str(wav)) as w:
            ham = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
            kanal = w.getnchannels()
    ses = ham.reshape(-1, kanal)
    if kanal == 1: ses = np.repeat(ses, 2, axis=1)
    return ses

# ------------------------------------------------------------------ eylem-müzik eşlemesi (mickey-mousing)
# Her önemli karakter eylemine kare hassasiyetinde çalgı vurgusu: zaman = segment başı + oran * sahne süresi,
# render.js ile aynı hesap; böylece vurgu tam eylemin karesinde çalar.
AKSAN_EFEKT = ('sihir', 'zil', 'vurgu', 'davul', 'parilti')  # bunların orkestra karşılığı var

def aksan_uret(senaryo, segler, besteci, stiller, MAJOR, MINOR, SR=44100):
    sf2 = hazir()
    if not sf2: return None
    y = Yazici()
    sahneler = senaryo.get('sahneler', [])
    kar = senaryo.get('karakterler', {})
    klasik = senaryo.get('stil') == 'klasik'
    for sg in segler:
        if sg['tip'] != 'sahne': continue
        sh = sahneler[sg['i']]; b0, D = sg['bas'], sg['sure']
        bpm, mod, _, _, _ = stiller.get(sg['muzik'], stiller['neseli'])
        kok = besteci.kok - (3 if mod is MINOR else 0)
        d = lambda der, okt=0: dizi(kok, mod, der, okt)
        ak = [d(0), d(2), d(4)]
        def gliss(t, yukari=True, n=10, calgi='arp', hiz=70, okt=1):
            for k in range(n): y.nota(calgi, t + k * 0.045, d(k if yukari else n - k, okt), 0.9, hiz)
        def vurus(t, guclu=1.0):  # kısa orkestra vurgusu
            for m in ak: y.nota('yaylilar', t, m + 12, 0.28, int(100 * guclu)); y.nota('bakir', t, m, 0.25, int(92 * guclu))
            y.nota('timpani', t, ak[0] - 12, 0.6, int(105 * guclu))
        for o in sh.get('oyuncular', []):
            tur = kar.get(o.get('karakter'), {}).get('tur', '')
            for h in o.get('hareketler', []):
                bas = h.get('bas', 0) or 0; bit = h.get('bit', 1) if h.get('bit') is not None else 1
                t = b0 + bas * D; T = max(0.2, (bit - bas) * D); tip = h.get('tip')
                if tip == 'ifade' and h.get('ifade') in ('saskin', 'korkmus'):
                    vurus(t + (0.1 if klasik else 0))
                elif tip == 'dus':
                    for k, m in enumerate((7, 5, 3, 1, 0)): y.nota('trombon', t + k * 0.06, d(m) - 12, 0.12, 90)
                    y.nota('tuba', t + 0.55, ak[0] - 24, 0.7, 115); y.nota('timpani', t + 0.55, ak[0] - 12, 0.8, 110); y.nota('davul', t + 0.55, 49, 0.6, 60)
                    k = 0.8
                    while k < T - 0.7: y.nota('glock', t + k, d(4 + (int(k * 4) % 3) * 2, 2), 0.3, 55); k += 0.24
                    for j in range(5): y.nota('ksilofon', t + T - 0.6 + j * 0.08, d(j * 2, 1), 0.2, 80)
                elif tip == 'hayir':
                    y.nota('trombon', t, d(1) - 12, 0.28, 85); y.nota('trombon', t + 0.32, d(0) - 13, 0.5, 85)
                elif tip == 'evet':
                    y.nota('glock', t, d(2, 1), 0.4, 70); y.nota('glock', t + 0.18, d(4, 1), 0.6, 75)
                elif tip == 'gul':
                    k = 0.0
                    while k < T - 0.1:
                        for j, m in enumerate((0, 2, 4, 7)): y.nota('ksilofon', t + k + j * 0.07, d(m, 1), 0.15, 70)
                        k += 0.55
                elif tip == 'agla':
                    for j, m in enumerate((4, 3, 2, 0)): y.nota('obua', t + j * 0.35, d(m), 0.4, 70)
                elif tip == 'balon':
                    ic = h.get('icerik')
                    if ic in ('ampul', 'yildiz'): gliss(t, True, 12); y.nota('celesta', t + 0.5, d(7, 1), 1.0, 70)
                    elif ic == 'unlem': vurus(t, 0.8)
                    elif ic == 'soru': y.nota('klarnet', t, d(2), 0.3, 75); y.nota('klarnet', t + 0.3, d(4), 0.5, 80)
                    elif ic == 'kalp': gliss(t, True, 8); [y.nota('yavas_yaylilar', t, m + 12, 1.6, 60) for m in ak]
                    elif ic in ('uzgun',): y.nota('obua', t, d(2), 0.6, 65); y.nota('obua', t + 0.5, d(1), 0.8, 60)
                    else: y.nota('celesta', t, d(4, 1), 0.8, 70); y.nota('celesta', t + 0.12, d(7, 1), 0.8, 65)
                elif tip in ('gorun', 'kaybol'):
                    gliss(t, tip == 'gorun', 8, 'arp', 60); y.nota('glock', t + 0.3, d(7, 1), 0.8, 55)
                elif tip == 'el_salla':
                    for j in range(3): y.nota('arp', t + j * 0.09, d(4 + j * 2, 1), 0.5, 45)
                elif tip == 'kos':
                    # hızlanan pizzicato kovalamaca
                    k, ara, j = 0.0, 0.26, 0
                    while k < T:
                        y.nota('pizz', t + k, d(j % 8, 0), 0.15, 80); k += ara; ara = max(0.1, ara * 0.93); j += 1
                elif tip == 'yuru':
                    # müzikli adımlar: zürafa alçak pizz, flamingo uç parmak ksilofon
                    k, j = 0.0, 0
                    while k < T - 0.05:
                        if tur == 'flamingo': y.nota('ksilofon', t + k, d(4 + (j % 2) * 2, 1), 0.1, 38)
                        else: y.nota('pizz', t + k, d((j % 2) * 4) - 12, 0.2, 55)
                        k += 0.349; j += 1
                elif tip == 'zipla':
                    n = int(h.get('kez', 1)); hop = T / n
                    for z in range(n):
                        th = t + z * hop
                        kalkis, inis = (th + 0.2 * hop, th + 0.86 * hop) if klasik else (th, th + hop)
                        for j in range(4): y.nota('ksilofon', kalkis + j * min(0.06, hop * 0.08), d(j * 2, 1), 0.15, 80)
                        y.nota('davul', inis, 76, 0.1, 75); y.nota('timpani', inis, ak[0] - 12, 0.3, 60)
        for e in sh.get('efektler', []):
            t = b0 + float(e.get('an', 0)) * D; tip = e.get('tip')
            if tip in ('sihir', 'parilti'): gliss(t, True, 14 if tip == 'sihir' else 8); [y.nota('glock', t + 0.65 + j * 0.1, d(j * 2, 2), 0.8, 60) for j in range(4)]
            elif tip == 'zil': y.nota('glock', t, d(7, 1), 1.2, 80); y.nota('celesta', t, d(4, 1), 1.2, 60)
            elif tip == 'vurgu': vurus(t, 1.1); [y.nota('yavas_yaylilar', t, m + 12, 1.8, 80) for m in ak]
            elif tip == 'davul':
                for j in range(16): y.nota('timpani', t + j * 0.06, ak[0] - 12, 0.1, 50 + j * 4)
        # nesne olayları: şekil kapısı yuvası dolunca / kapı açılınca
        for n in sh.get('nesneler', []):
            for an in (n.get('dolu_an') or {}).values():
                t = b0 + an * D; gliss(t - 0.15, True, 10); y.nota('davul', t + 0.3, 49, 0.8, 45); [y.nota('glock', t + 0.3, m + 24, 1.0, 70) for m in ak]
            if n.get('acik_an') is not None:
                t = b0 + n['acik_an'] * D
                for j in range(20): y.nota('timpani', t - 1.0 + j * 0.05, ak[0] - 12, 0.1, 40 + j * 3)
                for m in ak: y.nota('yaylilar', t, m + 12, 2.5, 95); y.nota('korno', t, m, 2.5, 85); y.nota('bakir', t, m - 12, 1.2, 80)
                gliss(t, True, 16); y.nota('davul', t, 49, 1.5, 70)
            # gökkuşağı şeridi renklenince (renk_an): keşif aksanı, zil + yukarı arp glisandosu + çelesta parıltısı
            for an in (n.get('renk_an') or {}).values():
                t = b0 + an * D
                gliss(t - 0.25, True, 14, 'arp', 75)
                for m in ak: y.nota('glock', t + 0.4, m + 24, 1.4, 85)
                y.nota('glock', t + 0.55, d(7, 2), 1.6, 80); y.nota('celesta', t + 0.55, d(4, 1), 1.4, 70)
                for m in ak: y.nota('yavas_yaylilar', t + 0.4, m + 12, 1.6, 70)
            if n.get('gorun') is not None and n.get('tur') in ('gokkusagi', 'yildiz', 'daire', 'kare', 'ucgen', 'boya_damlasi'):
                gliss(b0 + n['gorun'] * D, True, 8, 'arp', 55)
    if not y.olaylar: return None
    return seslendir(y, sf2, SR, 0.55)
