# La & Lu – Little Explorers (dizi kılavuzu)

2-6 yaş için, **sesli anlatımı, konuşması ve yazısı olmayan**, müzikle anlatılan eğitici eğlence dizisi.
Her bölüm yeni bir macera ve **tek bir öğretici kavram** (şekiller, renkler, sayma, eşleştirme, büyük-küçük, basit problem çözme).
Önce eğlence gelir, eğitim maceranın içine doğal biçimde yerleşir.

## Biçim

| | |
|---|---|
| Süre | ~7 dk (`"hedef_dk": 7`), 20-24 sahne |
| Görüntü | Klasik çizgi film stili (`"stil": "klasik"`: mürekkep kontur, cel boyama, esneme-büzülme), 16:9, 4K, 24 fps (`node motor/render.js B video --4k`) |
| Ses | İnsan sesi **yok**: konuşma, anlatıcı, şarkı, sözler, mırıltı yok (`"mirilti": false`). Altyazı/yazı yok. |
| Müzik | Özgün enstrümantal çocuk orkestrası: marimba/ksilofon, piyano, flüt, hafif perküsyon, çanlar. Dizinin motifi `"seri": "lalu"` ile her bölümde aynıdır; gerçek çalgı örnekleriyle çalınır (`motor/orkestra.py`). |
| Açılış | Sabit dizi açılışı: gökkuşağı belirir, La ve Lu pırıltıyla çıkar, Lu zıplar, ikisi el sallar. |
| Kapanış | Son sahnenin hâli; ikisi el sallar, kalpler ve pırıltılar. |

## Klasik çizgi film ilkeleri (zorunlu)

Görünüm: altın çağ sinema çizgi filmlerinin sıcaklığı + modern üretim kalitesi. Mürekkep konturlu, cel boyalı karakterler
**boyalı (suluboya) dekor** üzerinde (`node motor/render.js B boya` her mekânı bir kez 4K boyar). Sıcak, nostaljik renkler.
Motor `"stil": "klasik"` ile şunları **kendiliğinden** uygular; yazar ve animatör bunları sahneye yerleştirerek kullanır:

| İlke | Motorda | Senaryoda nasıl tetiklenir |
|---|---|---|
| Esneme-büzülme | zıplama, iniş, şaşırma, düşme | `zipla`, `ifade: saskin`, `dus` |
| Hazırlık (anticipation) | zıplamadan önce çömelme, koşudan önce geri yaylanma, şaşırmadan önce sinme | `zipla`, `yuru`/`kos`, `ifade: saskin` |
| Devam eden hareket | kuyruk, kulak, boyun, atkı, şapka, kanat hızdan gecikmeli ve sönümlü sallanır | her hareket; özellikle `kos` sonrası durma |
| Abartı | şaşırma "take"i, şakşak düşme + sersemleme yıldızları | `ifade: saskin`, `dus` (en az 2,5 sn) |
| Zamanlama | yumuşak hızlanma/yavaşlama; durunca sallanıp oturma | süreleri müzik ölçüsüne göre ver |
| İkincil hareket | göz kırpma, nefes, kuyruk sallama, şapka/atkı | kendiliğinden |
| Yaylar | zıplama yayları, yürüyüşte baş/gövde salınımı | kendiliğinden |

Kaçınılacaklar: uzun süre kıpırtısız duran karakter, aynı anda hiçbir şey olmayan sahne, hızlı karışık kesme.
Her sahnede en az bir ana eylem ve bir tepki olsun (eylem → tepki → müzik vurgusu).

## Kare hızı ve kalite (zorunlu)

- **24 fps** (sinema) ya da daha akıcı hareket gerekirse **30 fps** (`--fps 30`); asla 12/15/18 değil. Her kare ayrı çizilir
  (kare tekrarı, ara kare üretimi yok), kare aralığı sabittir.
- 3840×2160 (`--4k`), 16:9. Kamera hareketleri yumuşak (`kamera.zoom_bas/zoom_bit`, yavaş yakınlaşma).

## Müzik senkronu (mickey-mousing)

Müzik hikâyeyi sürükler; önemli her eylemin kare hassasiyetinde çalgı karşılığı vardır (`motor/orkestra.py`, `aksan_uret`):

| Eylem | Müzik vurgusu |
|---|---|
| Şaşırma (`ifade: saskin/korkmus`, `balon: unlem`) | kısa orkestra vurgusu: yaylılar + bakır + timpani |
| Komik düşme (`dus`) / hayır (`hayir`) | trombon kayışı + tuba + timpani / trombon "vah-vah" |
| Keşif (`balon: ampul/yildiz`, `gorun`, `sihir`, kapı yuvası dolması) | arp glissandosu + çanlar + çelesta |
| Kovalamaca (`kos`) | giderek hızlanan pizzicato yaylılar |
| Kutlama (`muzik: kutlama`, kapı açılışı) | tam orkestra, timpani rulosu |
| Zıplama / yürüme | kalkışta ksilofon koşusu, inişte tahta + timpani / müzikli adımlar (La pizz, Lu ksilofon) |
| Gülme, evet, ağlama, soru | ksilofon kıkırtısı, iki çan, obua inişi, klarnet sorusu |

## Karakterler (hiçbir bölümde değişmez)

Karakterler programla çizilir (`motor/cizim.js` → `zurafaGovde`, `flamingoGovde`); renk, yüz, oran ve göz tasarımı koddadır,
bu yüzden her sahnede birebir aynıdır. Senaryoya **aynen** kopyalayın, renk/aksesuar değiştirmeyin:

```json
"karakterler": {
  "la": { "tur": "zurafa",   "ad": "La", "ad_en": "La", "aksesuar": ["atki", "canta"], "aksesuar_renk": "#e53935", "canta_renk": "#2f78c4" },
  "lu": { "tur": "flamingo", "ad": "Lu", "ad_en": "Lu", "aksesuar": ["sapka"], "aksesuar_renk": "#8e44c9" }
}
```

### La – zürafa
- Sarı (#f7c234), kahverengi benekli, krem ağız ve karın, uzun zarif boyun, kahverengi yeleli; iki boynuzcuk, pembe içli kulaklar.
- Kirpikli, iri, parlak kahverengi gözler; sıcak gülümseme. Kırmızı atkı, sarı yıldızlı mavi sırt çantası.
- **Kişilik:** meraklı, düşünceli, nazik, maceracı. Keşfederek öğrenir.
- **Beden dili:** düşünürken `balon: soru` / `ampul`, bulduğunu `isaret_et`, sakin `evet`.
- **Yeteneği:** uzun boynu ve boyu; yüksekteki şeylere uzanır (ağaç dalı, yüksek raf).

### Lu – flamingo
- Pembe (#f77fae) yumuşak tüylü, kıvrık S boyunlu, uzun pembe bacaklı; ucu siyah kıvrık gaga.
- Kirpikli, iri, parlak gözler. Mor bantlı, mor çiçekli hasır şapka. Dururken tek ayak üstünde durur.
- **Kişilik:** enerjik, komik, neşeli, maceracı. Dans etmeyi, zıplamayı, oyunu sever.
- **Beden dili:** `dans`, `zipla`, `kollar_yukari` (kanat açar), `gul`; aceleci olduğu için sık sık komik hatalar yapar.

### Birlikte
Lu hızlı dener ve yanılır, La düşünür ve yol gösterir; sonunda **birlikte** çözer ve dans ederek kutlarlar.
Hiçbir zaman kavga, korku, tehlike yok.

## Eğitim yaklaşımı (sözsüz)

- **Tek kavram**, üç kez tekrarlanan yapı: *keşif → deneme/hata → doğru çözüm → kutlama*.
  Her tekrarda aynı müzik ipucu ve aynı jest (ör. doğru eşleşmede `sihir` + `zipla` + `kutlama`).
- **Hata gösterimi:** yanlış parça → `hayir` (inen tahta sesi), komik `boing`, kısa şaşkınlık; asla üzücü uzun sahne değil.
- **Görsel ipucu:** balonlarda aranan şekil/nesne; kamera yakınlaşması; ışıldayan hedef (`parla`).
- **Tekrar/eşleştirme oyunu:** bölüm sonuna doğru kavram, günlük nesnelerle yeniden gösterilir (güneş = daire, pencere = kare, çatı = üçgen).
- Yavaş kurgu: her yeni fikir için en az 5-6 sn, önemli balon en az 2 sn ekranda. Hızlı ve karışık kesme yok.

## Müzik duyguları

`gizemli` keşif · `komik` hata ve şakalar · `heyecanli` arama/koşma · `kutlama` başarı ve dans · `neseli` yolculuk · `sakin` mutlu son.
Efektler: `sihir` (dönüşüm), `parilti`, `zil`, `su`, `kanat`, `boing`, `pop`, ayak sesleri (otomatik). Ses efektleri görüntüyü bastırmaz.

## Bölümler

| No | Başlık | Kavram | Durum |
|---|---|---|---|
| 002 | La & Lu ve Sihirli Şekil Kapısı / La & Lu and the Magic Shape Gate | Daire, kare, üçgen | Onaylandı (yükleme bekliyor) |
| 003 | La & Lu ve Renksiz Gökkuşağı / La & Lu and the Colorless Rainbow | Ana renkler (kırmızı, sarı, mavi) ve karışımları (turuncu, yeşil, mor) | Onaylandı, 7:06 (yükleme bekliyor) |
