# Bölüm arşivi

| No | Başlık (TR / EN) | Ana karakterler | Ders | Mekânlar | Tarih | Durum |
|---|---|---|---|---|---|---|
| 001 | Üç Arkadaş ve Elma Ağacı / Three Friends and the Apple Tree | Fındık / Hazel (sincap), Dikencik / Prickles (kirpi), Bal / Honey (ayı) | Birlikte çalışınca en zor işler bile kolaylaşır. (yardımlaşma) | bahce (sabah, gündüz, akşam), ev_ici (akşam); vektör dekor, yapay zekâ görseli yok | 2026-12-14 | Onaylandı, konuşmasız sürüm (yükleme bekliyor) |
| 002 | La & Lu ve Sihirli Şekil Kapısı / La & Lu and the Magic Shape Gate | La (zürafa), Lu (flamingo) · dizi: La & Lu – Little Explorers, 1. bölüm, 2-6 yaş | Her şeklin kendine özgü bir biçimi vardır; acele etmeden bakınca doğru şekli buluruz. (daire, kare, üçgen) | cayir (gündüz), bahce (gündüz, akşam; 002 tarifi); vektör dekor, yapay zekâ görseli yok | 2026-12-15 | Onaylandı, 4K, insan sesi yok (yükleme bekliyor) |
| 003 | La & Lu ve Renksiz Gökkuşağı / La & Lu and the Colorless Rainbow | La (zürafa), Lu (flamingo) · dizi: La & Lu – Little Explorers, 2. bölüm, 2-6 yaş | Kırmızı, sarı ve mavi ana renklerdir; onları etrafımızda bulabilir, karıştırarak turuncu, yeşil ve mor yapabiliriz. (ana renkler + karışım) | cayir (gündüz, akşam), bahce (gündüz; 001 elma bahçesi tarifi), orman (gündüz; yeni); programla boyanmış dekor, yapay zekâ görseli yok | 2026-12-15 | Onaylandı, 4K 24 fps, 7:06, insan sesi yok (yükleme bekliyor) |

## Kalıcı karakterler

Birden fazla bölümde kullanılabilecek karakterler. Yeniden kullanırken `karakterler` tanımını aynen kopyalayın.

- **Fındık / Hazel** (sincap, ilk: 001): Hevesli, çevik, tırmanmayı sever; minicik olduğu için ağır şey taşıyamaz. Turuncu-kahve gövde, yeşil atkı.
  ```json
  "findik": { "tur": "sincap", "ad": "Fındık", "ad_en": "Hazel", "renk": "#c8732e", "aksesuar": "atki", "aksesuar_renk": "#43a047" }
  ```
- **Dikencik / Prickles** (kirpi, ilk: 001): Küçük ama zeki ve neşeli; fikir bulan, gülmeyi seven arkadaş. Mavi gözlük.
  ```json
  "dikencik": { "tur": "kirpi", "ad": "Dikencik", "ad_en": "Prickles", "aksesuar": "gozluk", "aksesuar_renk": "#1e88e5" }
  ```
- **Bal / Honey** (ayı, ilk: 001): İri, güçlü, yumuşak kalpli, biraz duygusal; ağır işleri kolayca kaldırır. Koyu kahve gövde, sarı şapka. Tekrarlanan hareketi: "hop hop hop" üçlü zıplama.
  ```json
  "bal": { "tur": "ayi", "ad": "Bal", "ad_en": "Honey", "renk": "#8d5524", "aksesuar": "sapka", "aksesuar_renk": "#fbc02d" }
  ```

### Dizi: La & Lu – Little Explorers (2-6 yaş, kılavuz: `kanal/LA-LU.md`)

Dizi bölümlerinde ikisi birlikte, `"seri": "lalu"`, `"mirilti": false`, `"hedef_dk": 7`, 4K. Tanımı **aynen** kopyalayın; renk/aksesuar değiştirmeyin.

- **La** (zürafa, ilk: 002): Meraklı, düşünceli, nazik, maceracı; keşfederek öğrenir, yol gösterir. Sarı, kahverengi benekli, uzun boyunlu; kırmızı atkı, sarı yıldızlı mavi sırt çantası. Yeteneği: uzun boynuyla yüksekteki şeylere uzanır. Beden dili: `balon: soru`/`ampul`, `isaret_et`, sakin `evet`.
- **Lu** (flamingo, ilk: 002): Enerjik, komik, neşeli, aceleci; hızlı dener, komik hatalar yapar; dans etmeyi, zıplamayı sever. Pembe, kıvrık S boyunlu, tek ayak üstünde durur; mor bantlı, mor çiçekli hasır şapka. Beden dili: `dans`, `zipla`, `kollar_yukari`, `gul`.
  ```json
  "la": { "tur": "zurafa",   "ad": "La", "ad_en": "La", "aksesuar": ["atki", "canta"], "aksesuar_renk": "#e53935", "canta_renk": "#2f78c4" },
  "lu": { "tur": "flamingo", "ad": "Lu", "ad_en": "Lu", "aksesuar": ["sapka"], "aksesuar_renk": "#8e44c9" }
  ```

## Mekân kütüphanesi

Yapay zekâ ile üretilmiş mekânlar (`varliklar/arkaplanlar/`). Yeniden kullanırken kodu ve tarifi aynen kopyalayın.

Henüz yapay zekâ mekânı üretilmedi (001 anahtarsız, vektör dekorla çıktı). 001'de kullanılan vektör dekorlar ve ileride Imagen ile üretilecek tarifler:

- **bahce** (elma bahçesi; zaman: sabah, gündüz, akşam; kullanıldığı bölüm: 001). Büyük elma ağacı ayrı vektör nesne (`elma_agaci`).
  Tarif: "a sunny autumn orchard meadow with soft green grass, a small wooden fence, a few distant apple trees and gentle rolling hills, open grassy space in the middle foreground"
- **ev_ici** (Bal'ın evi; zaman: akşam; kullanıldığı bölüm: 001).
  Tarif: "a cozy wooden cottage interior with a round window, wooden floor, shelves with clay jars and a warm glowing fireplace, open floor space in the foreground"

002'de (La & Lu) kullanılan vektör dekorlar ve tarifler (yine yapay zekâ görseli yok; API 403):

- **cayir** (güneşli çayır; zaman: gündüz; kullanıldığı bölüm: 002). Şekil kapısı (`sekil_kapisi`), kaya, çalı, ağaç ayrı vektör nesneler.
  Tarif: "a wide sunny meadow with soft green grass, scattered wildflowers, a few round bushes and gentle rolling hills under a bright blue sky, open grassy space in the middle foreground"
- **bahce** (002'de "şekil bahçesi"; zaman: gündüz, akşam). Dikkat: 001'deki `bahce` (elma bahçesi) ile aynı kod, farklı tarif. Imagen ile üretilecekse ayrı bir kod verin (ör. `cicek_bahcesi`), yoksa iki bölüm aynı görseli paylaşır.
  Tarif: "a cheerful magical flower garden with colorful flower beds, neatly trimmed round hedges, a soft winding path and gentle hills in the distance, open grassy space in the middle foreground"

003'te (La & Lu) kullanılan dekorlar (`render.js boya` ile programla boyanmış suluboya dekor; yapay zekâ görseli yok). Gökkuşağı (`gokkusagi`: `solgun`, `renkli`, `renk_an`, `parla`), göl (`gol`), boya damlası, kelebek, elma ağacı ayrı vektör nesneler:

- **cayir** (zaman: gündüz, akşam; kullanıldığı bölümler: 002, 003). 002 tarifi aynen kullanıldı (yukarıda).
- **bahce** (zaman: gündüz; kullanıldığı bölümler: 001, 003). 001'in elma bahçesi tarifi aynen kullanıldı (yukarıda); 002'nin çiçek bahçesi değil.
- **orman** (orman açıklığı; zaman: gündüz; kullanıldığı bölüm: 003). Göl tarifte yok, vektör `gol` nesnesi olarak ayrı çizilir. Not: sağ kenarda dekorun ağacı ile vektör ağaç yan yana düşüyor; tekrar kullanırken vektör ağacı başka yere koyun.
  Tarif: "a bright sunny forest clearing with tall leafy green trees, ferns, soft moss and dappled sunlight, open grassy space in the middle foreground"
