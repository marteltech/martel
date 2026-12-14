#!/usr/bin/env python3
"""
Yapay zekâ varlıkları (Google Gemini API): gerçekçi arka planlar (Imagen) ve sinematik klipler (Veo).

Kullanım:
  python3 motor/yz.py <bolum> durum              # API erişimi ve kullanılabilir modeller
  python3 motor/yz.py <bolum> plan               # ne üretileceğini ve tahmini birim sayısını göster (ücretsiz)
  python3 motor/yz.py <bolum> arkaplan           # yz_arkaplan isteyen sahneler için görsel üret/yeniden kullan
  python3 motor/yz.py <bolum> klip [--en-fazla 2]  # klipler.acilis / klipler.kapanis videolarını üret

Kimlik doğrulama: ortamın ağ sırrı (generativelanguage.googleapis.com için x-goog-api-key) ya da GEMINI_API_KEY değişkeni.
Erişim yoksa komut "YZ kullanılamıyor" der ve 0 ile çıkar; üretim ücretsiz motorla devam eder.

Senaryo alanları:
  sahne.yz_arkaplan: "İngilizce dekor tarifi" -> sahne.arkaplan_gorsel otomatik doldurulur
  klipler: {"acilis": {"istek": "kamera hareketi/atmosfer tarifi", "kaynak_sahne": 0},
            "kapanis": {"istek": "...", "kaynak_sahne": 12}}  -> klipler.X.dosya otomatik doldurulur
Üretilen arka planlar varliklar/arkaplanlar/ altında saklanır ve sonraki bölümlerde aynı tarif için tekrar kullanılır.
"""
import base64, hashlib, json, os, shutil, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

API = 'https://generativelanguage.googleapis.com/v1beta'
DEPO = Path(__file__).resolve().parent.parent
KUTUPHANE = DEPO / 'varliklar' / 'arkaplanlar'

STIL = ("Background plate for a children's animated feature film. {tarif}. {zaman}{hava}"
        "Photorealistic-leaning 3D animated movie look: rich natural textures, soft global illumination, gentle atmospheric depth, "
        "warm and inviting, vibrant but natural colors, shallow depth of field in the far distance. "
        "Wide establishing shot, camera at a small child's eye level, 16:9. "
        "A clear, open, mostly flat walkable ground area fills the bottom third of the frame, from left to right, with nothing blocking its center. "
        "Absolutely no characters, no animals, no people, no text, no letters, no logos, no watermark.")
ZAMAN = {'sabah': 'Soft early-morning golden light, light mist. ', 'gunduz': 'Bright sunny midday, blue sky with a few clouds. ',
         'aksam': 'Warm sunset light, orange and pink sky, long soft shadows. ', 'gece': 'Calm moonlit night, deep blue sky with stars, gentle cool moonlight, still clearly visible and not scary. '}
HAVA = {'yagmur': 'Light gentle rain. ', 'kar': 'Snow-covered landscape, soft falling snow. ', 'yaprak': 'Autumn colors with a few falling leaves. '}
KLIP_STIL = ("Animate this exact scene as a smooth, slow cinematic shot for a children's film: {istek}. "
             "Keep the scenery, colors and lighting identical to the image. Gentle natural motion only (leaves, grass, clouds, water, light). "
             "No characters, no animals, no people, no text appear at any time. Calm, warm, magical mood.")
NEGATIF = 'people, person, child, animal, character, creature, text, letters, words, logo, watermark, scary, dark, violence'


class YZHata(Exception):
    pass


def istek(yol, govde=None, yontem=None, ham=False, zaman_asimi=180):
    url = yol if yol.startswith('http') else f'{API}/{yol}'
    basliklar = {'Content-Type': 'application/json'}
    if os.environ.get('GEMINI_API_KEY'):
        basliklar['x-goog-api-key'] = os.environ['GEMINI_API_KEY']
    veri = json.dumps(govde).encode() if govde is not None else None
    r = urllib.request.Request(url, data=veri, headers=basliklar, method=yontem or ('POST' if veri else 'GET'))
    try:
        with urllib.request.urlopen(r, timeout=zaman_asimi) as y:
            icerik = y.read()
            return icerik if ham else json.loads(icerik or b'{}')
    except urllib.error.HTTPError as e:
        metin = e.read().decode(errors='replace')[:600]
        raise YZHata(f'HTTP {e.code}: {metin}')
    except urllib.error.URLError as e:
        raise YZHata(f'Bağlantı hatası: {e.reason}')


def modeller():
    sonuc, sayfa = [], None
    while True:
        y = istek('models?pageSize=1000' + (f'&pageToken={sayfa}' if sayfa else ''))
        sonuc += y.get('models', [])
        sayfa = y.get('nextPageToken')
        if not sayfa:
            return sonuc


def model_sec(liste, tur):
    ad = lambda m: m['name'].split('/', 1)[1]
    yontem = lambda m: m.get('supportedGenerationMethods', [])
    if tur == 'gorsel':
        if os.environ.get('YZ_GORSEL_MODEL'):
            return os.environ['YZ_GORSEL_MODEL'], 'predict' if 'imagen' in os.environ['YZ_GORSEL_MODEL'] else 'gemini'
        im = [m for m in liste if 'imagen' in ad(m) and 'predict' in yontem(m) and 'ultra' not in ad(m)]
        if im:
            im.sort(key=lambda m: (ad(m).replace('-fast', ''), 'fast' not in ad(m)))
            return ad(im[-1]), 'predict'
        gm = [m for m in liste if 'image' in ad(m) and 'gemini' in ad(m) and 'generateContent' in yontem(m)]
        if gm:
            gm.sort(key=lambda m: ad(m))
            return ad(gm[-1]), 'gemini'
        return None, None
    if os.environ.get('YZ_VIDEO_MODEL'):
        return os.environ['YZ_VIDEO_MODEL'], 'veo'
    vm = [m for m in liste if 'veo' in ad(m) and 'predictLongRunning' in yontem(m)]
    if not vm:
        return None, None
    # en yeni sürümün "fast" varyantı (maliyet için), yoksa en yenisi
    vm.sort(key=lambda m: ad(m).replace('-fast', '').replace('-preview', ''))
    en_yeni = ad(vm[-1]).replace('-fast', '').split('-generate')[0]
    hizli = [m for m in vm if ad(m).startswith(en_yeni) and 'fast' in ad(m)]
    return ad((hizli or vm)[-1]), 'veo'


def erisim():
    try:
        liste = modeller()
    except YZHata as e:
        return None, str(e)
    return liste, None


def gorsel_uret(model, yontem, istem, hedef):
    if yontem == 'predict':
        y = istek(f'models/{model}:predict', {'instances': [{'prompt': istem}], 'parameters': {'sampleCount': 1, 'aspectRatio': '16:9', 'personGeneration': 'dont_allow'}})
        tahmin = (y.get('predictions') or [{}])[0]
        b64 = tahmin.get('bytesBase64Encoded')
        if not b64:
            raise YZHata(f'Görsel dönmedi (güvenlik filtresi olabilir): {json.dumps(y)[:300]}')
    else:
        y = istek(f'models/{model}:generateContent', {'contents': [{'parts': [{'text': istem}]}],
                                                       'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '16:9'}}})
        b64 = None
        for p in (y.get('candidates') or [{}])[0].get('content', {}).get('parts', []):
            if 'inlineData' in p:
                b64 = p['inlineData']['data']
        if not b64:
            raise YZHata(f'Görsel dönmedi: {json.dumps(y)[:300]}')
    ham = hedef.with_suffix('.ham')
    ham.write_bytes(base64.b64decode(b64))
    # 1920x1080'e ölçekle/kırp, JPEG olarak sakla
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(ham), '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080', '-q:v', '2', str(hedef)], check=True)
    ham.unlink()


def video_uret(model, istem, gorsel, hedef, sure=8):
    ornek = {'prompt': istem}
    if gorsel:
        ornek['image'] = {'bytesBase64Encoded': base64.b64encode(Path(gorsel).read_bytes()).decode(), 'mimeType': 'image/jpeg'}
    params = {'aspectRatio': '16:9', 'negativePrompt': NEGATIF, 'personGeneration': 'dont_allow' if not gorsel else 'allow_adult'}
    try:
        op = istek(f'models/{model}:predictLongRunning', {'instances': [ornek], 'parameters': dict(params, durationSeconds=sure)})
    except YZHata as e:
        # bazı modeller durationSeconds/personGeneration kabul etmez: sade parametrelerle yeniden dene
        if 'HTTP 400' not in str(e):
            raise
        op = istek(f'models/{model}:predictLongRunning', {'instances': [ornek], 'parameters': {'aspectRatio': '16:9', 'negativePrompt': NEGATIF}})
    ad = op.get('name')
    if not ad:
        raise YZHata(f'İşlem başlatılamadı: {json.dumps(op)[:300]}')
    basla = time.time()
    while True:
        time.sleep(10)
        d = istek(ad)
        if d.get('done'):
            break
        if time.time() - basla > 900:
            raise YZHata('Video 15 dakikada tamamlanmadı')
    if 'error' in d:
        raise YZHata(f"Video hatası: {d['error']}")
    yanit = d.get('response', {})
    ornekler = (yanit.get('generateVideoResponse') or yanit).get('generatedSamples') or yanit.get('videos') or []
    if not ornekler:
        raise YZHata(f'Video dönmedi (güvenlik filtresi olabilir): {json.dumps(yanit)[:400]}')
    v = ornekler[0].get('video', ornekler[0])
    if v.get('bytesBase64Encoded'):
        hedef.write_bytes(base64.b64decode(v['bytesBase64Encoded']))
    else:
        hedef.write_bytes(istek(v['uri'], ham=True, zaman_asimi=600))


def senaryo_oku(bolum):
    return json.loads((bolum / 'senaryo.json').read_text(encoding='utf-8'))


def senaryo_yaz(bolum, s):
    (bolum / 'senaryo.json').write_text(json.dumps(s, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def arkaplan_istemi(sahne):
    return STIL.format(tarif=sahne['yz_arkaplan'].strip().rstrip('.'), zaman=ZAMAN.get(sahne.get('zaman', 'gunduz'), ''), hava=HAVA.get(sahne.get('hava', ''), ''))


def anahtar(istem):
    return hashlib.sha1(istem.encode()).hexdigest()[:12]


def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    bolum = Path(sys.argv[1]).resolve(); mod = sys.argv[2]
    if mod == 'durum':
        liste, hata = erisim()
        if liste is None:
            print(f'YZ kullanılamıyor ({hata.splitlines()[0][:120]}). Ücretsiz motorla devam edilecek.'); return
        gm, gy = model_sec(liste, 'gorsel'); vm, _ = model_sec(liste, 'video')
        print(f'API erişimi: tamam\nGörsel modeli: {gm or "yok"} ({gy})\nVideo modeli: {vm or "yok"}'); return
    en_fazla = int(sys.argv[sys.argv.index('--en-fazla') + 1]) if '--en-fazla' in sys.argv else 2
    s = senaryo_oku(bolum)
    gorsel_klasor = bolum / 'gorseller'

    istekler = [(i, sh) for i, sh in enumerate(s['sahneler']) if sh.get('yz_arkaplan')]
    benzersiz = {}
    for i, sh in istekler:
        benzersiz.setdefault(anahtar(arkaplan_istemi(sh)), []).append(i)
    klipler = {k: v for k, v in (s.get('klipler') or {}).items() if v.get('istek')}

    if mod == 'plan':
        yeni = [k for k in benzersiz if not (KUTUPHANE / f'{k}.jpg').exists()]
        print(f'Arka plan: {len(benzersiz)} farklı dekor ({len(yeni)} yeni üretilecek, {len(benzersiz) - len(yeni)} kütüphaneden)')
        for k, idx in benzersiz.items():
            print(f"  {k}: sahneler {[i + 1 for i in idx]} {'(kütüphanede)' if k not in yeni else '(YENİ)'}")
        print(f"Klip: {min(len(klipler), en_fazla)} adet x ~8 sn ({', '.join(list(klipler)[:en_fazla]) or 'yok'})")
        return

    liste, hata = erisim()
    if liste is None:
        print(f'YZ kullanılamıyor ({hata.splitlines()[0][:120]}). Ücretsiz motorla devam edilecek.')
        return
    gm, gy = model_sec(liste, 'gorsel'); vm, _ = model_sec(liste, 'video')
    if mod == 'durum':
        print(f'API erişimi: tamam\nGörsel modeli: {gm or "yok"} ({gy})\nVideo modeli: {vm or "yok"}')
        return

    gorsel_klasor.mkdir(exist_ok=True)
    KUTUPHANE.mkdir(parents=True, exist_ok=True)
    if mod == 'arkaplan':
        if not gm:
            print('Görsel modeli bulunamadı; arka planlar vektörle çizilecek.'); return
        for k, idx in benzersiz.items():
            kutup = KUTUPHANE / f'{k}.jpg'
            if not kutup.exists():
                istem = arkaplan_istemi(s['sahneler'][idx[0]])
                print(f'Üretiliyor ({gm}): sahne {idx[0] + 1} ...', flush=True)
                try:
                    gorsel_uret(gm, gy, istem, kutup)
                    (KUTUPHANE / f'{k}.txt').write_text(istem + '\n', encoding='utf-8')
                except YZHata as e:
                    print(f'  başarısız: {e}'); continue
            shutil.copy(kutup, gorsel_klasor / f'{k}.jpg')
            for i in idx:
                s['sahneler'][i]['arkaplan_gorsel'] = f'gorseller/{k}.jpg'
            print(f'  sahneler {[i + 1 for i in idx]} -> gorseller/{k}.jpg')
        senaryo_yaz(bolum, s)
    elif mod == 'klip':
        if not vm:
            print('Video modeli bulunamadı; klipsiz devam.'); return
        for ad, k in list(klipler.items())[:en_fazla]:
            kaynak = s['sahneler'][int(k.get('kaynak_sahne', 0))].get('arkaplan_gorsel')
            hedef = gorsel_klasor / f'{ad}.mp4'
            print(f'Video üretiliyor ({vm}): {ad} (birkaç dakika sürebilir) ...', flush=True)
            try:
                video_uret(vm, KLIP_STIL.format(istek=k['istek']), bolum / kaynak if kaynak else None, hedef)
            except YZHata as e:
                print(f'  başarısız: {e}'); continue
            sure = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(hedef)], capture_output=True, text=True).stdout.strip() or 8)
            s['klipler'][ad].update(dosya=f'gorseller/{ad}.mp4', sure=round(min(sure, 8.0), 2))
            print(f'  -> gorseller/{ad}.mp4 ({sure:.1f} sn)')
        senaryo_yaz(bolum, s)
    else:
        print('Bilinmeyen mod: ' + mod); sys.exit(1)


if __name__ == '__main__':
    main()
