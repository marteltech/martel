"""Oyunun yüksek çözünürlüklü görüntü varlıklarını hazırlar: python3 hazirla.py [indirme klasörü]
Kaynaklar CC0 (kamu malı): ambientCG malzeme taramaları ve Poly Haven gökyüzleri; Hugging Face'teki kopyalarından tek tek indirilir.
Çıktı: bu klasördeki .webp dosyaları, ../varlik-liste.js (oyunun okuduğu dizin) ve KAYNAKLAR.md. Gerekenler: numpy, scipy, pillow, requests.
Yeni varlık eklemek için aşağıdaki listelere bir satır eklemek yeter; toplam BUTCE'yi aşarsa betik durur."""
import sys, os, io, re, json, tempfile, time, hashlib
import numpy as np, requests
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from scipy.ndimage import gaussian_filter, zoom
from PIL import Image; Image.MAX_IMAGE_PIXELS = None
BUTCE = 200e6  # bayt: bütün paketlerin toplamı (Play Store'un temel paket sınırına göre)
BURA = os.path.dirname(os.path.abspath(__file__)); KL = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), 'varlik'); os.makedirs(KL, exist_ok=True)
MAL = 'https://huggingface.co/datasets/nyuuzyou/cc0-textures/resolve/main/'; GOK = 'https://huggingface.co/datasets/Azily/polyhaven_outdoor/resolve/main/'

# --- Listeler ---
# gökyüzü: dosya adı -> (tür, parlaklık çarpanı). tür: acik, parcali (güneşli hava), kapali, yagmur, kar, gece
GOKLER = { 'kloofendal_48d_partly_cloudy': ('acik', 1), 'kloofendal_38d_partly_cloudy': ('acik', 1), 'kloofendal_43d_clear': ('acik', 1), 'kloppenheim_05': ('acik', 1), 'pizzo_pernice': ('acik', 1), 'rustig_koppie': ('acik', 1), 'table_mountain_1': ('acik', 1), 'table_mountain_2': ('acik', 1), 'sunflowers': ('acik', 1), 'citrus_orchard': ('acik', 1), 'qwantani_noon': ('acik', 1), 'qwantani_mid_morning': ('acik', 1), 'kloppenheim_03': ('acik', 1), 'rocky_ridge': ('acik', 1), 'wasteland_clouds': ('acik', 1), 'kloppenheim_06': ('acik', 1), 'farm_field': ('kapali', 1.05), 'evening_road_01': ('acik', 1), 'autumn_field': ('acik', 1), 'drakensberg_solitary_mountain': ('acik', 1), 'qwantani': ('acik', 1), 'qwantani_afternoon': ('acik', 1), 'qwantani_late_afternoon': ('acik', 1), 'qwantani_morning': ('acik', 1), 'syferfontein_18d_clear': ('acik', 1), 'syferfontein_6d_clear': ('acik', 1), 'lonely_road_afternoon': ('acik', 1), 'mpumalanga_veld': ('acik', 1), 'hilly_terrain_01': ('acik', 1), 'quarry_01': ('acik', 1), 'industrial_sunset_02': ('acik', 1), 'citrus_orchard_road': ('acik', 1),
  'kloofendal_overcast': ('kapali', 1.1), 'aristea_wreck': ('kapali', 1), 'kloppenheim_07': ('kapali', 1.1), 'scythian_tombs': ('acik', 1), 'snow_field': ('kapali', 1.15), 'drackenstein_quarry': ('acik', 1), 'quarry_04': ('acik', 1),
  'overcast_soil': ('yagmur', 1), 'mud_road': ('yagmur', .8), 'snow_field_2': ('yagmur', .95),
  'kloofendal_misty_morning': ('kar', .95), 'kloofendal_28d_misty': ('kar', 1.05),
  'kloppenheim_02': ('gece', .42), 'qwantani_moonrise': ('gece', .34), 'qwantani_dusk_1': ('gece', .3), 'kloppenheim_01': ('gece', .34), 'qwantani_dusk_2': ('gece', .26), 'belfast_sunset': ('gece', .26), 'industrial_sunset': ('gece', .26) }
# düz malzemeler: ad -> (kaynak, ortalama parlaklık, renk payı, kabartma, kontrast). Oyun bunları kendi rengiyle çarpar
DUZ = { **{f'cim{i}': (k, .49, .55, .5, 1.25) for i, k in enumerate(['Grass001', 'Grass002', 'Grass004', 'Grass003'])},
  **{f'siva{i}': (k, .93, .35, .8, c) for i, (k, c) in enumerate([('PaintedPlaster017', 1.6), ('Plaster003', 1.2), ('PaintedPlaster015', .8), ('Plaster006', 1.2), ('PaintedPlaster011', .6), ('Plaster002', 1.5), ('PaintedPlaster006', 1), ('PaintedPlaster012', 1), ('PaintedPlaster014', .6), ('Plaster001', 1.5), ('Plaster005', 1.2), ('PaintedPlaster009', .6)])},
  **{f'tugla{i}': (k, .86, .45, .7, .9) for i, k in enumerate(['Bricks021', 'Bricks061', 'Bricks051', 'Bricks001', 'Bricks011', 'Bricks031', 'Bricks041', 'Bricks071'])},
  **{f'beton{i}': (k, .86, .3, .7, c) for i, (k, c) in enumerate([('Concrete020', 1.1), ('Concrete035', .8), ('Concrete010', 1), ('Plaster004', 1.2), ('Concrete017', 1), ('Concrete023', 1.1), ('Concrete007', 1), ('Concrete029', 1), ('Concrete041A', 1), ('Concrete001', .8)])},
  **{f'sac{i}': (k, .9, .2, 1, c) for i, (k, c) in enumerate([('CorrugatedSteel005', 1), ('CorrugatedSteel007A', .8), ('CorrugatedSteel001', 1), ('CorrugatedSteel003', .5), ('CorrugatedSteel006B', .8)])} }
KIREMIT = ['RoofingTiles006', 'RoofingTiles007', 'RoofingTiles008']  # kendi rengiyle
# saha çevresi: kırmızı kanal beton/parke, yeşil toprak ve ot, mavi asfalt
ZEMIN = [('PavingStones037', 'Ground037', 'Asphalt015'), ('PavingStones072', 'Ground003', 'Asphalt001'), ('Concrete010', 'Ground013', 'Asphalt026B'), ('PavingStones001', 'Ground037', 'Asphalt005'), ('PavingStones115A', 'Ground013', 'Asphalt022'), ('PavingStones009', 'Ground037', 'Asphalt009'), ('PavingStones016', 'Ground003', 'Asphalt023S'), ('PavingStones030', 'Ground013', 'Asphalt024B'), ('PavingStones044', 'Ground037', 'Asphalt007'), ('PavingStones093', 'Ground003', 'Asphalt003'), ('PavingStones108', 'Ground013', 'Asphalt020S'), ('PavingStones023', 'Ground037', 'Asphalt013')]
# arazi: kırmızı kanal çayır, yeşil kaya, mavi orman örtüsü
ARAZI = [('Ground037', 'Rock023', 'Moss003'), ('Ground013', 'Rock003', 'Moss003'), ('Ground003', 'Rock005', 'Moss001'), ('Ground037', 'Rock027', 'Moss003'), ('Ground013', 'Rock001', 'Moss001'), ('Ground003', 'Rock011', 'Moss003')]
AGAC = [('LeafSet016', 'meşe'), ('LeafSet010', 'akçaağaç'), ('LeafSet009', 'fındık'), ('LeafSet024', 'kayın'), ('LeafSet004', 'ıhlamur'), ('LeafSet023', 'dut'), ('LeafSet003', 'zeytin'), ('LeafSet014', 'gürgen')]; IGNE = 'LeafSet019'
GOVDE = ['Bark001', 'Bark012', 'Bark002', 'Bark008']

# --- İndirme ---
def istek(u, bas=None):
    for i in range(8):
        try:
            r = requests.get(u, headers=bas or {}, timeout=60)
            if r.status_code < 300: return r
            if r.status_code == 404: r.raise_for_status()
        except requests.ConnectionError: pass
        time.sleep(2 * (i + 1))
    raise SystemExit('indirilemedi: ' + u)
def dizin():  # malzeme arşivlerinin (78 tar) dizini aralık istekleriyle çıkarılır, arşivler bütünüyle inmez
    p = f'{KL}/dizin.json'
    if os.path.exists(p): return json.load(open(p))
    def f(n):
        s = requests.Session(); h = s.head(MAL + f'dataset_{n:02d}.tar', allow_redirects=True, timeout=30); r, o = [], 0
        if not h.ok: return r
        while o < int(h.headers['content-length']) - 1024:
            b = s.get(h.url, headers={'Range': f'bytes={o}-{o + 511}'}, timeout=30).content; ad = b[:100].split(b'\0')[0].decode('utf8', 'replace')
            if not ad: break
            z = int(b[124:136].split(b'\0')[0].strip() or b'0', 8); r.append((ad, n, o + 512, z)); o += 512 + (z + 511) // 512 * 512
        return r
    with ThreadPoolExecutor(24) as e: L = [x for r in e.map(f, range(78)) for x in r]
    json.dump(L, open(p, 'w')); return L
DIZ = None
def al(kim, tur, sart=True):
    global DIZ; DIZ = DIZ or dizin(); x = next((x for x in DIZ if x[0].startswith((kim + '_4K', kim + '_2K')) and re.search(f'_{tur}\\.(jpg|png)$', x[0])), None)
    if not x: assert not sart, f'{kim} {tur} yok'; return None
    p = f'{KL}/{kim}_{tur}.{x[0][-3:]}'
    if not os.path.exists(p):
        b = istek(MAL + f'dataset_{x[1]:02d}.tar', {'Range': f'bytes={x[2]}-{x[2] + x[3] - 1}'}).content; assert len(b) == x[3]; open(p + '.t', 'wb').write(b); os.replace(p + '.t', p)
    return p
def gokAl(ad):
    p = f'{KL}/{ad}_puresky_8k.png'
    if not os.path.exists(p): b = istek(GOK + f'{ad}_puresky_8k.png').content; open(p + '.t', 'wb').write(b); os.replace(p + '.t', p)
    return p

# --- İşleme ---
ac = lambda p, n, kip='RGB': np.asarray(Image.open(p).convert(kip).resize((n, n), Image.LANCZOS), np.float32) / 255
isil = lambda x: x @ np.array([.3, .59, .11], np.float32)
def bulanik(x, s):  # geniş bulanıklık küçük kopyada hesaplanır
    k = x.shape[0] // 128 if s > 60 else 1
    if k == 1: return np.stack([gaussian_filter(x[..., i], s, mode='wrap') for i in range(x.shape[-1])], -1)
    y = x.reshape(128, k, 128, k, -1).mean((1, 3)); y = np.stack([zoom(np.pad(gaussian_filter(y[..., i], s / k, mode='wrap'), 2, 'wrap'), k, order=1, grid_mode=True, mode='nearest')[2 * k:-2 * k, 2 * k:-2 * k] for i in range(y.shape[-1])], -1); return y.astype(np.float32)
def yaz(ad, x, q=88):
    im = Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)); im.save(f'{BURA}/{ad}.webp', quality=q, method=5, alpha_quality=90); return im.size
def malzeme(kim, ort, renk, kab, kon, N=2048):
    """Renk haritası + eğim haritasından pişirilmiş ışık + gölge haritası. Geniş lekeler yumuşatılır: tekrar eden döşeme göze batmaz"""
    c = ac(al(kim, 'Color'), N); g = bulanik(c, N / 7); c = c / np.maximum(g, .03) * (.35 * g + .65 * g.mean((0, 1)))
    l = isil(c); m = l.mean(); kr = c / np.maximum(l, .02)[..., None]; kr = 1 + (kr / kr.mean((0, 1)) - 1) * renk
    n = al(kim, 'NormalGL', False); isk = np.ones_like(l)
    if n: v = ac(n, N) * 2 - 1; isk = 1 + kab * (v @ np.array([-.5, .62, .6], np.float32) - v.mean((0, 1)) @ np.array([-.5, .62, .6], np.float32))
    o = al(kim, 'AmbientOcclusion', False)
    if o: a = ac(o, N, 'L'); isk = isk * (.45 + .55 * a / max(a.mean(), .1))
    l = (1 + (l / m - 1) * kon) * isk; l = l / l.mean() * ort; return np.clip(l, .02, 1.2)[..., None] * kr
def duz(a): ad, v = a; return ad, yaz(ad, malzeme(*v)), [v[0]], {}
def kiremit(a): i, k = a; x = malzeme(k, 1, .8, .8, 1); r = np.array([.60, .33, .23]) if i < 2 else np.array([.50, .28, .20]); return f'kiremit{i}', yaz(f'kiremit{i}', x * r), [k], {}
def ucKanal(a):  # üç malzemenin parlaklığı tek dosyada: tek örneklemeyle üçü okunur
    ad, ks = a; x = np.stack([isil(malzeme(k, .5, 0, .8, 1.25)) for k in ks], -1); return ad, yaz(ad, x, 92), list(ks), {}
def yapraklar(kim):
    al_, op = al(kim, 'Color'), al(kim, 'Opacity'); c = Image.open(al_).convert('RGB').resize((1024, 1024), Image.LANCZOS); o = Image.open(op).convert('L').resize((1024, 1024), Image.LANCZOS); from scipy.ndimage import label, find_objects
    n = al(kim, 'NormalGL', False); a = np.asarray(o) > 100; L, _ = label(a); r = []
    for s in find_objects(L):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
        if h * w > 9000: k = (s[1].start, s[0].start, s[1].stop, s[0].stop); y = c.crop(k); y.putalpha(o.crop(k)); r.append(y)
    assert r, kim; return r
def agac(a):  # sol yarı geniş yapraklı dal, sağ yarı iğne yapraklı dal
    i, (kim, _) = a; R = np.random.default_rng(40 + i); T = Image.new('RGBA', (2048, 1024))
    for x0, k, n, b0, b1 in ((0, kim, 330, 120, 190), (1024, IGNE, 90, 300, 430)):
        Y = yapraklar(k); K = Image.new('RGBA', (1024, 1024))
        for j in range(n):
            t = j / n; q = np.sqrt(R.random()) * 400; f = R.random() * 6.283; y = Y[R.integers(len(Y))]; b = R.uniform(b0, b1); s = b / max(y.size); y = y.resize((max(4, int(y.size[0] * s)), max(4, int(y.size[1] * s))), Image.LANCZOS).rotate(R.uniform(0, 360), expand=True, resample=Image.BICUBIC)
            d = np.asarray(y).astype(np.float32); d[..., :3] *= (.42 + .58 * t) * R.uniform(.85, 1.1); y = Image.fromarray(np.clip(d, 0, 255).astype(np.uint8)); K.alpha_composite(y, (int(np.clip(512 + np.cos(f) * q - y.size[0] / 2, 0, 1023 - y.size[0])), int(np.clip(512 + np.sin(f) * q - y.size[1] / 2, 0, 1023 - y.size[1]))))
        T.paste(K, (x0, 0))
    x = np.asarray(T).astype(np.float32) / 255; al2 = x[..., 3:]
    for x0 in (0, 1024):  # rengi nötrle (mevsim rengini oyun verir), saydam yerlere yaprak rengi yay
        s = x[:, x0:x0 + 1024].copy(); c, m = s[..., :3], s[..., 3] > .5; or_ = c[m].mean(0); c = c / or_; l = isil(c)[..., None]; c = l * (1 + (c / np.maximum(l, .05) - 1) * .45) * .74; w = s[..., 3:]; p = bulanik(c * w, 6) / np.maximum(gaussian_filter(w[..., 0], 6)[..., None], .02); s[..., :3] = np.where(w > .3, c, np.clip(p, .3, 1)); x = x.copy(); x[:, x0:x0 + 1024] = s
    return f'agac{i}', yaz(f'agac{i}', x, 86), [kim, IGNE], {}
def gok(a):
    """Ufuktan 45 dereceye kadar olan kuşak 8192x1024; üstü oyunda tepe rengine yumuşar. Güneşin yönü, ufuk ve tepe rengi dizine yazılır"""
    ad, (tur, par) = a; im = Image.open(gokAl(ad)).convert('RGB'); W, H = im.size; t = np.asarray(im.resize((512, 256), Image.BOX), np.float32) / 255; ust = t[:128]
    l = isil(ust); l = gaussian_filter(l, 3, mode=('nearest', 'wrap')); gy, gx = np.unravel_index(l.argmax(), l.shape); s = np.asarray(im.crop((0, H // 4, W, H // 2)).resize((8192, 1024), Image.LANCZOS), np.float32) / 255 * par
    if tur == 'gece': g = isil(s)[..., None]; s = (s * .55 + g * np.array([.62, .78, 1.12], np.float32) * .45); s *= np.linspace(.55, 1, 1024)[:, None, None]
    # ufuk çizgisindeki aynalama izini kapat
    k = s[1012:1016].mean(0); k = np.stack([gaussian_filter(k[:, i], 120, mode='wrap') for i in range(3)], -1); w = np.clip((np.arange(1024) - 985) / 30, 0, 1)[:, None, None]; s = s * (1 - w) + k[None] * w
    dal = f'gok_{ad}'; yaz(dal, s, 95); ufk = s[940:1000].mean((0, 1)); tep = s[:40].mean((0, 1)); return dal, (8192, 1024), [ad], {'tur': tur, 'gunes': round(float(gx) / 512, 4), 'yuk': round(90 - float(gy) / 128 * 90, 1), 'ufuk': [round(float(v), 4) for v in ufk], 'tepe': [round(float(v), 4) for v in tep]}
def is_(x): f, a = x; return globals()[f](a)
if __name__ == '__main__':
    t0 = time.time(); D = {}; IS = [('gok', x) for x in GOKLER.items()] + [('duz', x) for x in DUZ.items()] + [('kiremit', x) for x in enumerate(KIREMIT)] + [('ucKanal', (f'zemin{i}', x)) for i, x in enumerate(ZEMIN)] + [('ucKanal', (f'arazi{i}', x)) for i, x in enumerate(ARAZI)] + [('agac', x) for x in enumerate(AGAC)] + [('duz', (f'govde{i}', (k, .8, .4, .9, 1.1))) for i, k in enumerate(GOVDE)]
    dizin(); yal = os.environ.get('YALNIZ')
    if yal: IS = [x for x in IS if re.search(yal, x[0] + str(x[1]))]
    ES = json.loads(open(f'{BURA}/../varlik-liste.js').read().split('VARLIK = ', 1)[1].rstrip(';\n')) if yal else {}; KY = json.load(open(f'{KL}/kaynak.json')) if yal else {}
    with ProcessPoolExecutor(int(os.environ.get('IS', 4))) as e:
        for ad, (w, h), ky, ek in e.map(is_, IS): b = os.path.getsize(f'{BURA}/{ad}.webp'); D[ad] = {'b': b, 'w': w, 'h': h, **ek}; KY[ad] = ky; print(f'{ad:42} {b / 1e6:5.2f} MB {time.time() - t0:5.0f} sn', flush=True)
    D = dict(sorted({**ES, **D}.items())); json.dump(KY, open(f'{KL}/kaynak.json', 'w')); top = sum(x['b'] for x in D.values())
    for f in os.listdir(BURA):
        if f.endswith('.webp') and f[:-5] not in D: print('listede olmayan dosya:', f)
    open(f'{BURA}/../varlik-liste.js', 'w').write('// Bu dosyayı varlik/hazirla.py üretir, elle değiştirilmez. b: bayt, w ve h: boyut; gökyüzünde güneşin yönü, ufuk ve tepe rengi\nconst VARLIK = ' + json.dumps(D, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
    mal, gk = sorted({k for a, l in KY.items() if a in D and not a.startswith('gok_') for k in l}), sorted(k for a, l in KY.items() if a in D and a.startswith('gok_') for k in l)
    open(f'{BURA}/KAYNAKLAR.md', 'w').write('# Görüntü varlıklarının kaynakları\n\nHepsi **CC0 1.0** (kamu malı): ticari kullanım serbesttir, atıf gerekmez. Bu dosyayı `hazirla.py` üretir.\n\n- Malzemeler [ambientCG](https://ambientcg.com) taramalarıdır; [nyuuzyou/cc0-textures](https://huggingface.co/datasets/nyuuzyou/cc0-textures) kopyasından indirilir (lisans alanı: cc0-1.0).\n- Gökyüzleri [Poly Haven](https://polyhaven.com/license) fotoğraflarıdır; [Azily/polyhaven_outdoor](https://huggingface.co/datasets/Azily/polyhaven_outdoor) kopyasından indirilir. Bu kopyanın sayfasında lisans yazmaz, dayanak Poly Haven\'ın bütün içeriği için ilan ettiği CC0\'dır.\n\nLisans bilgileri bu kaynaklara dayanır; mağazaya çıkmadan önce aşağıdaki sayfalardan bir kez daha bakılması iyi olur.\n\n## Malzemeler\n\n' + ', '.join(f'[{k}](https://ambientcg.com/a/{k})' for k in mal) + '\n\n## Gökyüzleri\n\n' + ', '.join(f'[{k}](https://polyhaven.com/a/{k}_puresky)' for k in gk) + '\n')
    print(f'{len(D)} varlık, toplam {top / 1e6:.1f} MB, bütçe {BUTCE / 1e6:.0f} MB'); assert top <= BUTCE, 'bütçe aşıldı'
