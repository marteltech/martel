# senaryo.json biçimi (konuşmasız, müzikle anlatım)

Kanal tüm dünyadaki çocuklara hitap eder: **videoda konuşma ve yazı yoktur**. Hikâye; karakterlerin hareketleri,
yüz ifadeleri, düşünce balonlarındaki resimler, müzik ve ses efektleriyle anlatılır (pandomim / sessiz film dili).

Her bölüm `bolumler/NNN-kisa-ad/senaryo.json` dosyasıyla tanımlanır. `node motor/dogrula.js <bolum>` bilinmeyen her değeri bildirir.

## Üst düzey alanlar

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `baslik` | evet | Hikâyenin Türkçe adı (yalnızca dosyalar ve YouTube için; ekranda yazmaz). |
| `baslik_en` | evet | İngilizce adı (YouTube'da ana başlık). |
| `bolum_no` | evet | Bölüm numarası. |
| `ders` | evet | Tek cümlelik ders (Türkçe). Ekranda yazmaz; hikâye bunu **gösterir**. |
| `karakterler` | evet | `{ "kimlik": { ... } }` (aşağıda). |
| `sahneler` | evet | 10-18 sahne. |
| `son_muzik` | hayır | Kapanış kartının müziği (varsayılan `kutlama`). |
| `klipler` | hayır | Yapay zekâ ile sinematik açılış/kapanış planı (aşağıda). |
| `kapak_sahne`, `kapak_an` | hayır | Kapak resmi için sahne indeksi (0'dan) ve o sahnedeki an (0-1). |
| `seri` | hayır | Dizi kimliği (ör. `"lalu"`). Ana müzik motifi dizi boyunca aynı kalır; `lalu` için açılış kartı La ve Lu'nun gökkuşağı önünde el sallamasıdır. Bkz. `kanal/LA-LU.md`. |
| `hedef_dk` | hayır | Hedef süre (dk). Verilirse doğrulayıcı hedef ± 1 dk arası kabul eder (yoksa 2-5 dk). |
| `stil` | hayır | `"klasik"`: klasik çizgi film (mürekkep kontur, cel boyama, esneme-büzülme, hazırlık, devam eden hareket, şaşırma take'i). Boyalı dekor için `node motor/render.js B boya`. |
| `mirilti` | hayır | `false`: karakter mırıltısı yok; gülme/evet/hayır/şaşkınlık tepkileri çalgı motifleriyle (ksilofon, çan, piyano) verilir. La & Lu'da zorunlu. |

## Karakterler

```json
"karakterler": {
  "findik": { "tur": "sincap", "ad": "Fındık", "ad_en": "Hazel", "aksesuar": "atki", "aksesuar_renk": "#43a047" },
  "ela":    { "tur": "cocuk", "ad": "Ela", "ad_en": "Ela", "sac_tipi": "atkuyrugu", "sac": "#5d4037", "kiyafet": "#ab47bc", "renk": "#f1c27d" }
}
```

- **tur**: `tavsan, ayi, tilki, kedi, kopek, kirpi, sincap, kaplumbaga, kurbaga, kus, civciv, baykus, fil, zurafa, flamingo, cocuk`
- `zurafa` ve `flamingo` özel gövdelidir (uzun boyun, büyük kirpikli gözler). `zurafa` `aksesuar: ["atki", "canta"]` destekler (`canta_renk`);
  `flamingo` `aksesuar: ["sapka"]` ile çiçekli hasır şapka takar (bant/çiçek rengi `aksesuar_renk`), dururken tek ayak üstünde durur (`tek_ayak: false` kapatır).
- **renk**, **gobek**, **goz_renk**: `#rrggbb`. **aksesuar**: `fiyonk, sapka, atki, gozluk, canta` (+ `aksesuar_renk`).
- **cocuk** için: `sac_tipi` (`kisa, uzun, atkuyrugu`), `sac`, `kiyafet`, `pantolon`, `renk` (ten).
- **olcek**: boyut çarpanı. **kurk**: `false` ise tüy dokusu kapatılır.

## Sahne

```json
{
  "aciklama": "Fındık en yüksek daldaki elmayı görür ve ona ulaşmak ister.",
  "sure": 9,
  "muzik": "neseli",
  "arkaplan": "bahce", "zaman": "sabah", "hava": "",
  "yz_arkaplan": "a lush apple orchard with a small wooden fence and a winding dirt path",
  "kamera": { "zoom_bas": 1.0, "zoom_bit": 1.12, "odak_x": 0.45, "odak_y": 0.65 },
  "nesneler": [ { "tur": "elma_agaci", "x": 0.55, "derinlik": 0.4 } ],
  "oyuncular": [
    { "karakter": "findik", "x": -0.12, "ifade": "mutlu",
      "hareketler": [
        { "tip": "yuru", "x": 0.35, "bas": 0.0, "bit": 0.35 },
        { "tip": "balon", "icerik": "elma", "bas": 0.4, "bit": 0.75 },
        { "tip": "isaret_et", "bas": 0.75, "bit": 1.0 }
      ] }
  ],
  "efektler": [ { "tip": "parilti", "an": 0.4 } ]
}
```

- **aciklama** (Türkçe): sahnede olanın tek cümlelik özeti. Ekranda görünmez; ekip içi iletişim içindir.
- **sure**: saniye (3-24). Müziğin ölçüsüne yuvarlanır, böylece sahne geçişleri vuruşa denk gelir. Bir sahnede
  izleyicinin olayı anlaması için yeterli zaman bırakın: yeni bir fikir/duygu için en az 4-5 sn.
- **muzik**: sahnenin duygusu → `neseli, sakin, gizemli, uzgun, heyecanli, kutlama, komik`. Müzik hikâyenin
  anlatıcısıdır: duygu değiştiğinde müzik de değişir (geçişte otomatik arp süslemesi çalar).
- **ortam** (isteğe bağlı): `kuslar, circir, yagmur, ruzgar, dalga, yok`. Verilmezse arka plana göre seçilir.
- **efektler** (isteğe bağlı): `[{ "tip": ..., "an": 0-1, "ses": 0-1 }]`; tipler: `pop, boing, parilti, vuus, zil, vurgu, davul, alkis, kanat, su, sihir`.
  `sihir` büyülü çan dizisi (kapı açılması, dönüşüm), `su` su sıçraması, `kanat` kanat çırpma.
  `vurgu` dramatik bir an için büyük akor; `davul` gerilim; `alkis` sevinç.
- **arkaplan**: `cayir, orman, bahce, koy, dag, deniz, kar, ev_ici` (vektör dekor; yapay zekâ görseli yoksa kullanılır).
- **zaman**: `sabah, gunduz, aksam, gece` · **hava**: `"", yagmur, kar, yaprak`
- **yz_arkaplan** (isteğe bağlı, **İngilizce**): gerçekçi arka plan tarifi. Karakter/hayvan/insan yazmayın;
  yalnızca mekânı tarif edin. Aynı mekânda geçen sahnelere **aynı metni** verin, tek görsel üretilip paylaşılır
  ve `varliklar/arkaplanlar/` kütüphanesinde sonraki bölümler için saklanır. Zaman ve hava otomatik eklenir.
  Üretimden sonra `arkaplan_gorsel` alanı kendiliğinden dolar. Yapay zekâ kullanılamazsa vektör dekor çizilir.
  Görselli sahnelerde vektör `nesneler` yine çizilir: dekorun parçası olmayan, hikâyede rol oynayan nesneler için kullanın.
- **kamera**: sahne boyunca yumuşak yakınlaşma (`zoom_bas` → `zoom_bit`) ve odak noktası (0-1).

### Konumlar

- `x`: 0 = sol, 1 = sağ; ekran dışından girmek için `-0.15` / `1.15`.
- `derinlik`: 0 = ön (büyük), 1 = en arka. Karakterler 0-0.3, ağaçlar 0.3-0.7.
- Aynı derinlikteki karakterler arasında en az **0.15** x farkı (fil/ayı için 0.2).
- `yukseklik` (oyuncu): yerden yükseklik 0-0.6 (dal, uçuş).
- Nesnelerde `y` (yükseltme), `olcek`, `dolu` (sepet için), `katman: "on"` (karakterin önünde), `bulanik: true` (ön planda odak dışı), `gorun` (0-1, belirme anı), `kaybol` (0-1, kaybolma anı; ör. karakter nesneyi eline alınca, aynı ana `parilti` efekti koyun). Balonda `ev`, `gokkusagi` gibi büyük nesneler otomatik küçülür, şekiller iri çizilir.

### Nesneler

`agac, elma_agaci, cam, ev, cicek, mantar, kaya, cali, cit, havuc, elma, sepet, bal, fener, kardan_adam, gol, yatak, masa, top, kelebek, yildiz, gokkusagi, daire, kare, ucgen, sekil_kapisi, kopru, boya_damlasi`

Eğitici nesneler:
- `daire`, `kare`, `ucgen`: gülen yüzlü parlak şekiller (varsayılan renkler kırmızı / mavi / sarı; `renk` ile değişir).
  `yuzer: true` havada süzülür, `yuz: false` yüzsüz. Balon içeriği ve `tasi` nesnesi olarak da kullanılabilir.
- `sekil_kapisi`: üç yuvalı (daire, kare, üçgen) büyülü ahşap kapı. `dolu: ["daire"]` baştan dolu yuvalar;
  `dolu_an: {"kare": 0.6}` yuva sahnenin o anında "pop" ile dolar; `parla: "ucgen"` boş yuva ışıldar (sıradaki görev);
  `acik_an: 0.8` kapı altın ışıkla açılır. Sahneler arası süreklilik için önceki sahnede dolan yuvaları `dolu` listesine yazın.
- `gokkusagi`: alan verilmezse tam renkli (eski davranış). Şerit adları (dıştan içe) `kirmizi, turuncu, sari, yesil, mavi, mor`.
  `solgun: true` şeritleri gri çizer (ince mürekkep kenarlı); `renkli: ["kirmizi", "sari"]` solgun gökkuşağında baştan renkli şeritler;
  `renk_an: {"mavi": 0.42}` şerit sahnenin o anında "pop" ile renklenir (renk tepeden iki yana yayılır, parlama, ölçek sıçraması, pırıltılar;
  aynı ana `sihir` koyun, müzikte keşif aksanı kendiliğinden çalar); `parla: "sari"` o şerit altın haleyle ve aranan rengin tonuyla nabız gibi ışıldar
  (sıradaki görev; `renk_an` gelince biter). Süreklilik için önceki sahnede renklenen şeritleri `renkli` listesine yazın; hepsi bitince `solgun: false`.
- `boya_damlasi`: parlak, jöle gibi titreyen boya damlası (`renk`); `gorun` anında "pop" ile belirir (müzikte arp). Renk karışımı için iki damlayı
  `git` ile ortada buluşturup `kaybol` ile söndürün, aynı anda yeni renkte damla `gorun`; o da `git` ile şeridin tepesine uçar, `renk_an` anında kaybolur.

Nesne hareketleri (tüm nesneler):
- `git`: `[{"x": 0.8, "y": 0.3, "bas": 0.4, "bit": 0.5}, ...]` nesne bu aralıkta yumuşakça yeni konuma süzülür (sıra önemli; `x`/`y` biri verilmeyebilir).
  Ör. kelebeğin hedefli uçuşu, damlaların birleşmesi.
- `kelebek` için `kon: 0.1`: o anda salınmayı bırakıp kendi konumuna (ör. bir çiçeğin tepesi; `y` ile ayarlayın) konar, kanatlarını yavaş çırpar.

## Oyuncular ve hareketler

| Alan | Açıklama |
|---|---|
| `karakter`, `x`, `derinlik`, `yukseklik`, `olcek`, `yon` (`sag`/`sol`) | konum |
| `ifade` | `normal, mutlu, uzgun, saskin, korkmus, kizgin, uyuyor` |
| `konusuyor` | `true`: ağız oynar ve karakter dil içermeyen sevimli bir **mırıltı** çıkarır |
| `tasiyor` | `{ "nesne": "elma", "olcek": 0.7 }`: sahne boyunca elinde taşır (`sepet` için `"dolu": true` elmalı sepet) |
| `ucuyor` | kuşlar için kanat çırpma |

`hareketler` zaman çizelgesidir; `bas`/`bit` sahne süresinin oranıdır (0-1).

| tip | Alanlar | Etki (sesi otomatik) |
|---|---|---|
| `yuru` / `kos` | `x` | hedefe yürür/koşar (adım sesi) |
| `uc` | `x`, `y` | uçarak gider |
| `zipla` | `kez`, `yukseklik` | zıplar ("boing") |
| `balon` | `icerik`, `tur` (`dusunce`/`konusma`), `renk` | başının üstünde resimli balon ("pop"); `renk` (`#rrggbb`) balonun köşesine o renkte küçük boya damlası ekler (renk ipucu) |
| `tasi` | `nesne`, `olcek`, `dolu`, `renk` | bu aralıkta elinde nesne taşır (`dolu: true` → dolu sepet). Aynı anda `kollar_yukari` verilirse nesneyi havaya kaldırır (zürafa öne-yukarı uzatır, flamingo gagasıyla kaldırıp kanatlarını açar) |
| `isaret_et` | | bakış yönünü kolla gösterir |
| `saril` | | iki kolunu öne uzatır (sarılma; iki karakteri yan yana getirin) |
| `evet` / `hayir` | | başını sallar ("mm-hm" / "ıh-ıh" mırıltısı) |
| `gul` | | kahkaha (zıplayarak güler, "hihi") |
| `agla` | | ağlar (gözyaşı, titreme, hıçkırık) |
| `uzan` / `kalk` | | yere uzanır (uyku, dinlenme) / kalkar; `uzanmis: true` oyuncu alanı sahneye uzanmış başlatır |
| `el_salla`, `dans`, `kollar_yukari`, `titre`, `gozyasi` | | beden dili |
| `konus` | | bu aralıkta mırıltıyla "konuşur" |
| `ifade` | `ifade` | `bas` anından itibaren ifade değişir (`saskin` → "oo!") |
| `don` | `yon` | döner |
| `gorun` / `kaybol` | | belirir / kaybolur (pırıltı) |
| `dus` | | şakşak düşme: sendeler, sırtüstü düşer (büzülme), başında sersemleme yıldızları döner, son 0,6 sn'de kalkar. En az 2,5 sn verin. Klasik stilde. |

**Balon içerikleri:** semboller `kalp, unlem, soru, ampul, nota, yildiz, uzgun, gunes, uyku` ya da herhangi bir nesne
(`elma, havuc, bal, top, ev, cicek, sepet, yildiz...`). Örnek: aç karakter → `balon: elma`; fikir → `balon: ampul`;
sevgi → `balon: kalp`; şaşkınlık → `balon: unlem`; merak → `balon: soru`; özlem → `balon: ev`.

## Yapay zekâ klipleri (isteğe bağlı)

```json
"klipler": {
  "acilis":  { "istek": "slow cinematic dolly-in over the orchard at sunrise, birds flying far away", "kaynak_sahne": 0 },
  "kapanis": { "istek": "slow crane shot pulling up and away into the warm sunset sky", "kaynak_sahne": 12 }
}
```

Klip, `kaynak_sahne`'nin yapay zekâ arka planından canlandırılır (stil tutarlılığı için o sahnede `yz_arkaplan` olmalı).
Kliplerde karakter yoktur. `acilis` hikâyeden önce, `kapanis` kapanış kartından sonra oynar. Ücretlidir: bölüm başına en fazla 2.

## Araçlar

```bash
node motor/dogrula.js bolumler/NNN-ad                       # biçim ve süre kontrolü
python3 motor/yz.py bolumler/NNN-ad plan                     # yapay zekâ ile neler üretilecek (ücretsiz)
python3 motor/yz.py bolumler/NNN-ad arkaplan                 # arka plan görselleri (kütüphane önce)
python3 motor/yz.py bolumler/NNN-ad klip                     # açılış/kapanış klipleri
python3 motor/muzik.py bolumler/NNN-ad                       # müzik + efekt + zamanlama.json
node motor/render.js bolumler/NNN-ad onizleme                # sahne başı/sonu kareleri, onizleme/kontak.png
node motor/render.js bolumler/NNN-ad onizleme --kareler "2:0.5,son:0.5,klip_acilis:0.5"
node motor/render.js bolumler/NNN-ad video                   # cikti/video_sessiz.mp4
bash motor/birlestir.sh bolumler/NNN-ad                      # cikti/video.mp4
node motor/render.js bolumler/NNN-ad kapak                   # cikti/kapak.png (yazısız)
node motor/render.js bolumler/NNN-ad boya                    # klasik stil: boyalı 4K dekorlar (gorseller/boya_*.jpg)
node motor/render.js bolumler/NNN-ad video --4k [--fps 30]   # 3840x2160, en az 24 fps
```
