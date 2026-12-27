# Bölüm arşivi

| No | Başlık (TR / EN) | Ana karakterler | Ders | Mekânlar | Tarih | Durum |
|---|---|---|---|---|---|---|
| 001 | Üç Arkadaş ve Elma Ağacı / Three Friends and the Apple Tree | Fındık / Hazel (sincap), Dikencik / Prickles (kirpi), Bal / Honey (ayı) | Birlikte çalışınca en zor işler bile kolaylaşır. (yardımlaşma) | bahce (sabah, gündüz, akşam), ev_ici (akşam); vektör dekor, yapay zekâ görseli yok | 2026-12-14 | Onaylandı, konuşmasız sürüm (yükleme bekliyor) |
| 002 | Üşüyen Ay / The Chilly Moon | Ada (çocuk), Pofuduk / Fluff (peluş tavşan), Ay Dede, Gök Balinası | Sevdiğin şeyi paylaşmak herkesi ısıtır. (şefkat) | 3B: Ada'nın odası, bulut denizi, şeker gezegenleri, Ay'ın yanı | 2026-12-26 | Üretildi (sahip kontrolü bekliyor) |
| 003 | Burnum Nerede? / Where's My Nose? | Kartopu / Snowy (kardan adam), Fıstık / Peanut (tavşan), Cik / Chip (kızılgerdan) | Paylaşınca yarım havuç da yeter; en güzeli birlikte gülmek. (paylaşmak, dostluk) | 3B: karlı tepe, kulübe, çam ormanı, tavşan yuvası | 2026-12-27 | Üretildi (sahip kontrolü bekliyor) |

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

- **Ada, Pofuduk, Ay Dede, Gök Balinası** (3B, ilk: 002): `motor/b3d/atolye.py` içindeki `Ada`, `Tavsan`, `Ay`, `Balina`, `Roket` sınıfları.
- **Kartopu, Fıstık, Cik** (3B, ilk: 003): `motor/b3d/kis.py` içindeki `KardanAdam`, `Tavsancik`, `Kizilgerdan` sınıfları. Çalgı sesleri: klarnet, obua, pikolo.

## Mekân kütüphanesi

Yapay zekâ ile üretilmiş mekânlar (`varliklar/arkaplanlar/`). Yeniden kullanırken kodu ve tarifi aynen kopyalayın.

Henüz yapay zekâ mekânı üretilmedi (001 anahtarsız, vektör dekorla çıktı). 001'de kullanılan vektör dekorlar ve ileride Imagen ile üretilecek tarifler:

- **bahce** (elma bahçesi; zaman: sabah, gündüz, akşam; kullanıldığı bölüm: 001). Büyük elma ağacı ayrı vektör nesne (`elma_agaci`).
  Tarif: "a sunny autumn orchard meadow with soft green grass, a small wooden fence, a few distant apple trees and gentle rolling hills, open grassy space in the middle foreground"
- **ev_ici** (Bal'ın evi; zaman: akşam; kullanıldığı bölüm: 001).
  Tarif: "a cozy wooden cottage interior with a round window, wooden floor, shelves with clay jars and a warm glowing fireplace, open floor space in the foreground"
