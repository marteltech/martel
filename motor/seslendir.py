#!/usr/bin/env python3
"""
Senaryodaki anlatımları Türkçe seslendirir, sahne sürelerini hesaplar,
fon müziği üretir ve altyazı (SRT) dosyası yazar.

Kullanım: python3 motor/seslendir.py <bolum_klasoru>
Çıktılar:
  <bolum>/zamanlama.json      sahne başlangıç/süreleri (render.js kullanır)
  <bolum>/ses/anlatim.wav     tüm anlatım, doğru zamanlarda
  <bolum>/ses/muzik.wav       telifsiz, üretilmiş fon müziği
  <bolum>/cikti/altyazi.srt   YouTube'a yüklenecek altyazı
"""
import json, re, sys, wave
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent
SES_MODELI = KOK.parent / "sesler" / "tr_TR-dfki-medium.onnx"
SR_MUZIK = 44100

ON_BOSLUK = 0.6     # sahne başında sessizlik (sn)
ARD_BOSLUK = 0.9    # sahne sonunda sessizlik (sn)
CUMLE_ARASI = 0.35  # cümleler arası (sn)
BASLIK_MIN = 5.0
SON_MIN = 8.0


def cumlelere_bol(metin):
    parcalar = re.split(r'(?<=[.!?…])\s+', metin.strip())
    return [p.strip() for p in parcalar if p.strip()]


def seslendirici():
    from piper import PiperVoice, SynthesisConfig
    ses = PiperVoice.load(str(SES_MODELI))
    return ses, SynthesisConfig


def sentezle(ses, Cfg, metin, hiz):
    parcalar = []
    for chunk in ses.synthesize(metin, syn_config=Cfg(length_scale=hiz, noise_scale=0.6, noise_w_scale=0.7)):
        parcalar.append(chunk.audio_int16_array)
    sr = ses.config.sample_rate
    a = np.concatenate(parcalar).astype(np.float32) / 32768.0 if parcalar else np.zeros(1, np.float32)
    return a, sr


def wav_yaz(yol, dizi, sr):
    yol.parent.mkdir(parents=True, exist_ok=True)
    d = np.clip(dizi, -1, 1)
    with wave.open(str(yol), "wb") as w:
        w.setnchannels(1 if d.ndim == 1 else d.shape[1])
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((d * 32767).astype(np.int16).tobytes())


def srt_zaman(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


# ---------------- müzik ----------------
NOTA = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def frek(ad, oktav):
    return 440.0 * 2 ** ((NOTA[ad] + 12 * (oktav + 1) - 69) / 12)


def muzik_uret(sure, tohum, ruh_hali="neseli"):
    rng = np.random.default_rng(tohum)
    n = int(sure * SR_MUZIK)
    out = np.zeros(n, np.float32)
    bpm = {"neseli": 92, "sakin": 70, "gizemli": 76}.get(ruh_hali, 84)
    vurus = 60.0 / bpm
    olcu = vurus * 4
    if ruh_hali == "gizemli":
        akorlar = [("A", ["A", "C", "E"]), ("F", ["F", "A", "C"]), ("D", ["D", "F", "A"]), ("E", ["E", "G", "B"])]
    else:
        akorlar = [("C", ["C", "E", "G"]), ("A", ["A", "C", "E"]), ("F", ["F", "A", "C"]), ("G", ["G", "B", "D"])]
        if rng.random() < 0.5:
            akorlar = [akorlar[0], akorlar[2], akorlar[1], akorlar[3]]
    pentatonik = ["C", "D", "E", "G", "A"]

    def ekle(baslangic, dalga):
        i = int(baslangic * SR_MUZIK)
        if i >= n:
            return
        j = min(n, i + len(dalga))
        out[i:j] += dalga[: j - i]

    t_olcu = np.arange(int(olcu * SR_MUZIK * 1.3)) / SR_MUZIK
    zarf_ped = np.minimum(1, t_olcu / 0.5) * np.exp(-np.maximum(0, t_olcu - olcu) * 4)
    k = 0
    zaman = 0.0
    onceki = 2
    while zaman < sure:
        kok, notalar = akorlar[k % len(akorlar)]
        # yumuşak ped
        ped = np.zeros_like(t_olcu)
        for ad in notalar:
            f = frek(ad, 4)
            ped += np.sin(2 * np.pi * f * t_olcu) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t_olcu)
        ekle(zaman, (ped * zarf_ped * 0.035).astype(np.float32))
        # bas
        for b in (0, 2):
            tb = np.arange(int(vurus * 1.8 * SR_MUZIK)) / SR_MUZIK
            f = frek(kok, 2)
            dal = (np.sin(2 * np.pi * f * tb) + 0.3 * np.sin(4 * np.pi * f * tb)) * np.exp(-tb * 2.5) * np.minimum(1, tb / 0.01)
            ekle(zaman + b * vurus, (dal * 0.09).astype(np.float32))
        # müzik kutusu melodisi
        for v in range(8):
            if rng.random() < (0.55 if ruh_hali != "sakin" else 0.35):
                if v % 2 == 0 and rng.random() < 0.6:
                    ad = notalar[rng.integers(len(notalar))]
                else:
                    onceki = int(np.clip(onceki + rng.integers(-2, 3), 0, len(pentatonik) - 1))
                    ad = pentatonik[onceki]
                f = frek(ad, 5 + (1 if rng.random() < 0.15 else 0))
                tm = np.arange(int(1.6 * SR_MUZIK)) / SR_MUZIK
                dal = (np.sin(2 * np.pi * f * tm) + 0.25 * np.sin(4 * np.pi * f * tm) * np.exp(-tm * 3)) * np.exp(-tm * 3.2) * np.minimum(1, tm / 0.004)
                ekle(zaman + v * vurus / 2, (dal * 0.11).astype(np.float32))
        zaman += olcu
        k += 1
    # basit yankı
    yanki = np.zeros_like(out)
    for gecikme, kazanc in ((0.23, 0.35), (0.41, 0.22), (0.67, 0.12)):
        d = int(gecikme * SR_MUZIK)
        yanki[d:] += out[:-d] * kazanc
    out = out + yanki
    # giriş/çıkış
    fi, fo = int(1.5 * SR_MUZIK), int(3.0 * SR_MUZIK)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)
    out /= max(1e-6, np.abs(out).max()) / 0.8
    stereo = np.stack([out, np.roll(out, int(0.012 * SR_MUZIK))], axis=1)
    return stereo


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    bolum = Path(sys.argv[1]).resolve()
    senaryo = json.loads((bolum / "senaryo.json").read_text(encoding="utf-8"))
    hiz = float(senaryo.get("anlatim_hizi", 1.12))
    ses, Cfg = seslendirici()

    segler = []
    baslik_metni = senaryo.get("baslik_anlatimi") or f"Bugünkü hikâyemizin adı: {senaryo['baslik']}."
    segler.append(("baslik", None, baslik_metni, BASLIK_MIN))
    for i, s in enumerate(senaryo["sahneler"]):
        segler.append(("sahne", i, s.get("anlatim", ""), s.get("min_sure", 0)))
    son_metni = senaryo.get("son_anlatimi") or f"Bu hikâyeden çıkardığımız ders: {senaryo.get('ders', '')} Yeni hikâyelerde görüşmek üzere. Hoşça kalın!"
    segler.append(("son", None, son_metni, SON_MIN))

    sr = ses.config.sample_rate
    parcalar, zamanlama, altyazi = [], [], []
    an = 0.0
    for tip, i, metin, min_sure in segler:
        cumleler = cumlelere_bol(metin)
        yerel = ON_BOSLUK
        sahne_sesi = [np.zeros(int(ON_BOSLUK * sr), np.float32)]
        for c in cumleler:
            a, _ = sentezle(ses, Cfg, c, hiz)
            # baştaki/sondaki sessizliği kırp
            esik = 0.01
            idx = np.where(np.abs(a) > esik)[0]
            if len(idx):
                a = a[max(0, idx[0] - int(0.03 * sr)): idx[-1] + int(0.08 * sr)]
            sure = len(a) / sr
            altyazi.append((an + yerel, an + yerel + sure, c))
            sahne_sesi.append(a)
            sahne_sesi.append(np.zeros(int(CUMLE_ARASI * sr), np.float32))
            yerel += sure + CUMLE_ARASI
        yerel += ARD_BOSLUK - CUMLE_ARASI if cumleler else ARD_BOSLUK
        yerel = max(yerel, float(min_sure or 0))
        dizi = np.concatenate(sahne_sesi)
        hedef = int(round(yerel * sr))
        dizi = np.pad(dizi, (0, max(0, hedef - len(dizi))))[:hedef]
        parcalar.append(dizi)
        seg = {"tip": tip, "bas": round(an, 4), "sure": round(len(dizi) / sr, 4)}
        if i is not None:
            seg["i"] = i
        zamanlama.append(seg)
        an += len(dizi) / sr
        etiket = f"sahne {i + 1}" if tip == "sahne" else tip
        print(f"  {etiket:10s} {seg['sure']:6.2f} sn  ({len(cumleler)} cümle)")

    anlatim = np.concatenate(parcalar)
    toplam = len(anlatim) / sr
    wav_yaz(bolum / "ses" / "anlatim.wav", anlatim, sr)
    tohum = abs(hash(senaryo["baslik"])) % (2 ** 32)
    muzik = muzik_uret(toplam + 0.5, int.from_bytes(senaryo["baslik"].encode()[:4].ljust(4, b"x"), "little"), senaryo.get("muzik", "neseli"))
    wav_yaz(bolum / "ses" / "muzik.wav", muzik, SR_MUZIK)
    (bolum / "zamanlama.json").write_text(json.dumps({"segmentler": zamanlama, "toplam": round(toplam, 4)}, ensure_ascii=False, indent=1), encoding="utf-8")
    (bolum / "cikti").mkdir(exist_ok=True)
    with open(bolum / "cikti" / "altyazi.srt", "w", encoding="utf-8") as f:
        for k, (b, e, c) in enumerate(altyazi, 1):
            f.write(f"{k}\n{srt_zaman(b)} --> {srt_zaman(e)}\n{c}\n\n")
    print(f"Toplam süre: {toplam:.1f} sn ({toplam / 60:.2f} dk)")


if __name__ == "__main__":
    main()
