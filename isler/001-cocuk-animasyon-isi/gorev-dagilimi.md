# Görev dağılımı: Sözsüz çocuk animasyon kanalını işe dönüştürmek

## Özet (3 madde)
- 9 uzman, 4 dalgada çalışır; dalga içindekiler paralel, her dalga bir öncekinin dosyalarını okur. Tüm dosyalar `isler/001-cocuk-animasyon-isi/` (= **I**) altına yazılır.
- Varsayılan plandan **iki sapma** var: (1) `teknik-mimar` dalga 2'ye öne alındı (motor zaten var; bölüm başına süre/maliyet ölçümü finans ve ürün için girdi), dalga 3'te geliştirme işiyle devam eder; (2) `hukuk-uyum` dalga 3'te ikinci kez çalışır ve marka tasarımcının kısa listesindeki isimleri tarar (dalga 1'de henüz isim yok).
- Ortak çerçeve: bütçe 50.000 TL (tavan), kurucu haftada 10-15 saat `[V]`, gelir tek başına YouTube reklamına dayanmamalı, depo kuralları (konuşma/yazı yok, çocuk güvenliği, otomatik yükleme yok) iş planında da geçerli.

## Dalga planı
| Dalga | Ajanlar (paralel) | Girdi | Çıktı |
|---|---|---|---|
| 1 | pazar-arastirmaci, hukuk-uyum, marka-tasarimci | brief.md, CLAUDE.md, bolumler/ARSIV.md | pazar.md, hukuk.md, marka.md (isim önerileri) |
| 2 | is-modeli-stratejisti, urun-yoneticisi, teknik-mimar (ölçüm) | Dalga 1 dosyaları | is-modeli.md, urun.md, teknik.md (1. bölüm: mevcut durum) |
| 3 | finans-uzmani, pazarlama-uzmani, satis-is-gelistirme, teknik-mimar (geliştirme), hukuk-uyum (isim taraması), marka-tasarimci (kimlik) | Dalga 1-2 dosyaları | finans.md/.csv, pazarlama.md, satis.md, teknik.md + proje/, hukuk.md eki, marka.md + marka/ |
| 4 | genel-mudur | Hepsi | geri-bildirim.md veya IS-PLANI.md, isler/ARSIV.md satırı |

**Sapma gerekçeleri**
- Teknik mimar öne alındı: ürün ve finansın en kritik girdisi "bir bölüm kaç saat ve kaç TL'ye çıkıyor" sorusu; motor zaten var, MVP kapsamını beklemeden ölçülebilir.
- Hukuk ve marka iki aşamalı: isim önerileri olmadan marka/alan adı/tescil taraması yapılamaz; dalga 1'de hukuk yapısal konulara, dalga 3'te isim taramasına bakar. Marka tasarımcı kimlik/logo işini, hukuk taraması gelmeden kesinleştirmez (dalga 3 sonunda en fazla 2 aday için taslak).

## Görevler

### Dalga 1

#### pazar-arastirmaci → `pazar.md`
Bağımlılık: brief.md
1. Pazar büyüklüğü: küresel okul öncesi çocuk video içeriği ve YouTube Kids izleyicisi; TAM/SAM/SOM, kaynaklı ya da `[V]`.
2. Rakip tablosu (en az 8): sözsüz/müzikli çocuk kanalları ve yapımlar (ör. sözsüz kısa animasyon serileri), büyük okul öncesi kanallar, Türk çocuk kanalları; her biri için format, tempo, abone/izlenme, gelir modelleri (lisans, ürün, uygulama).
3. Made for Kids gelir gerçekleri: çocuk içeriğinde tipik RPM/CPM aralığı, ülke bazında fark, YPP eşiği ve **YouTube'un özgün olmayan / seri üretim / yapay zekâ içerik politikasının** güncel hâli.
4. Hedef müşteri profilleri (en az 3 persona): ebeveyn, okul öncesi öğretmeni/kurum, platform/lisans alıcısı; her biri için ödeme isteği ve erişim kanalı.
5. Öncelikli 3-5 ülke/dil önerisi (izlenme potansiyeli × RPM × rekabet).

#### hukuk-uyum → `hukuk.md` (1. bölüm)
Bağımlılık: brief.md
1. Şirket türü karşılaştırması: kuruluşsuz (sosyal içerik üreticisi istisnası / GVK 20/B, banka stopajı), şahıs şirketi, limited; maliyet, vergi, döviz geliri, kurucunun durumu `[V]` için öneri.
2. Çocuk içeriği uyumu: YouTube Made for Kids, COPPA, KVKK; kanal/web sitesi/e-posta listesi topluyorsa ebeveyn verisi; RTÜK kapsamı var mı.
3. Fikri mülkiyet: karakterlerin, müziğin ve kodun sahipliği; yapay zekâ (Imagen/Veo) çıktılarının telif ve ticari kullanım koşulları; lisans verirken nelere dikkat.
4. Sözleşme şablon listesi: içerik lisans sözleşmesi (platform/kurum), dijital ürün satış koşulları, iş birliği (müzisyen/illüstratör) sözleşmesi.
5. Yasal engel / kırmızı çizgi listesi (ör. çocuk içeriğinde sponsorlu ürün yerleştirme).

#### marka-tasarimci → `marka.md` (1. bölüm: isim)
Bağımlılık: brief.md, bolumler/ARSIV.md (karakterler), kanal/ ve motor/kanal.js (mevcut görseller)
1. Kanal/marka için **8-12 isim önerisi**: sözsüz ve dünya geneline uygun (kolay telaffuz, dile bağımsız, çocukça), her biri için anlam ve risk.
2. Her isim için ön kullanılabilirlik: YouTube'da benzer kanal, .com/.com.tr alan adı, sosyal medya kullanıcı adı (web çalışmazsa `[V]`).
3. **Kısa liste: en iyi 3 isim** ve gerekçe (hukuk dalga 3'te tarayacak).
4. Marka kişiliği ve ton (3-5 sıfat), mevcut karakterlerin (Fındık, Dikencik, Bal) marka içindeki yeri.

### Dalga 2

#### is-modeli-stratejisti → `is-modeli.md`
Bağımlılık: brief.md, pazar.md, hukuk.md
1. Değer önerisi (ebeveyn, kurum, platform için ayrı) ve iş modeli kanvası (9 kutu).
2. Gelir akışları ve önceliklendirme: YouTube reklam (Made for Kids), dijital ürünler (boyama/etkinlik paketleri, yazdırılabilir), kurum (kreş/anaokulu) içerik paketi, platform/TV lisansı, ileri faz (uygulama, karakter lisansı). Her biri için ilk gelir zamanı ve çaba.
3. **Fiyatlandırma**: her ücretli ürün için TL ve USD fiyat, birim ekonomisi; satış ve finans bu fiyatları aynen kullanacak.
4. 12 aylık gelir modeli varsayımları (dönüşüm oranları, RPM) `[V]` işaretli, finansa girdi.

#### urun-yoneticisi → `urun.md`
Bağımlılık: brief.md, pazar.md, marka.md (ton)
1. "Ürün" tanımı: bölüm formatı (uzun 2-5 dk, Shorts, 30-60 dk derleme), seri/sezon yapısı, karakter evreni; MVP = ilk 90 günde yayınlanacak paket.
2. İlk 90 günün **içerik takvimi**: 10+ bölüm konusu (değer/ders), Shorts kesitleri, derleme planı; tempoya göre haftalık üretim.
3. Kullanıcı hikâyeleri (ebeveyn, çocuk, öğretmen, lisans alıcısı) ve kabul ölçütleri.
4. MVP için motor/akış ihtiyaç listesi (ör. dikey Shorts çıktısı, derleme birleştirme, dijital ürün için karakter görsel dışa aktarımı) → teknik mimara.
5. 12 aylık yol haritası (çeyrek bazında) ve kuzey yıldızı metriği.

#### teknik-mimar → `teknik.md` (1. bölüm: mevcut durum ölçümü)
Bağımlılık: brief.md, CLAUDE.md, motor/, bolumler/001-*
1. Mevcut hattın envanteri ve darboğazları (kurulum, render süresi, elle yapılan adımlar).
2. **Bölüm başına süre ve maliyet ölçümü**: kurucu saati, işlem süresi, Claude maliyeti; **yapay zekâ yok, yalnızca anahtarsız (vektör dekor) senaryo** (kurucu kararı) `[V]` ya da ölçüm.
3. Aylık sabit teknik giderler (abonelikler, depolama, alan adı) listesi → finansa.

### Dalga 3

#### teknik-mimar → `teknik.md` (2. bölüm), `proje/`
Bağımlılık: urun.md (MVP ihtiyaç listesi), is-modeli.md
1. MVP ihtiyaçları için teknik çözüm ve iş tahmini (Shorts dikey çıktı, derleme, dijital ürün dışa aktarımı, basit web sayfası).
2. Yedekleme ve sürüm (çıktı videoları git'e girmiyor: nerede saklanacak).
3. `proje/` altında yalnızca yeni ihtiyaçlar için iskelet/plan; mevcut `motor/` dosyalarını **değiştirme**, öneri olarak yaz.

#### finans-uzmani → `finans.md`, `finans.csv`
Bağımlılık: is-modeli.md (fiyat, gelir varsayımları), teknik.md (maliyet), hukuk.md (kuruluş/vergi), urun.md (tempo)
1. **50.000 TL kuruluş/ilk yıl bütçesi** kalem kalem (şirket, marka tescili, yapay zekâ = 0 TL (kurucu kararı), araçlar, pazarlama, yedek ≥ %20 `[V]`).
2. 12 aylık aylık projeksiyon ve 36 aylık yıllık projeksiyon (kötümser/temel/iyimser); `finans.csv`.
3. Başabaş noktası ve nakit tükenme ayı; kur riski (döviz gider/gelir).
4. Harcama kuralları: hangi koşulda yapay zekâ/pazarlama bütçesi açılır veya durdurulur.

#### pazarlama-uzmani → `pazarlama.md`
Bağımlılık: pazar.md (hedef müşteri, ülkeler), marka.md, urun.md (takvim), is-modeli.md
1. Kanal açılış planı ve YouTube SEO (8 dil başlık/açıklama yapısı, kapak, oynatma listeleri, derleme stratejisi), Made for Kids kısıtlarına uygun büyüme.
2. Ebeveyn ve öğretmene ulaşma kanalları (Pinterest, Instagram, ebeveyn toplulukları, öğretmen grupları) ve bütçeli/bütçesiz dağılım.
3. **90 günlük içerik ve tanıtım planı** (haftalık tablo), ölçütler ve hedefler (brief'teki 90 gün ölçütleriyle uyumlu).
4. Çocuğa doğrudan reklam yapmama kuralı ve güvenli pazarlama ilkeleri.

#### satis-is-gelistirme → `satis.md`
Bağımlılık: is-modeli.md (fiyat), pazar.md (personalar), urun.md, hukuk.md (sözleşmeler)
1. B2B satış süreci: kreş/anaokulu paketi ve platform/TV lisansı için huni, adımlar, teklif şablonu (is-modeli fiyatlarıyla).
2. **İlk 10 müşteri/ortak aday listesi** (Türkiye + yurt dışı; kurum türü, neden uygun, ilk temas yolu) `[V]` işaretli.
3. Ortaklıklar: çocuk uygulamaları, eğitim içerik platformları, müzisyen/illüstratör iş birlikleri.
4. Dijital ürün satış yeri seçimi (ör. kendi sayfası, pazar yerleri) ve ödeme alma yolu (hukuk ile uyumlu).

#### hukuk-uyum → `hukuk.md` (2. bölüm: isim taraması)
Bağımlılık: marka.md (kısa liste)
1. Kısa listedeki 3 isim için TÜRKPATENT ve uluslararası (WIPO/EUIPO) ön marka taraması, sınıf önerisi (ör. 9, 16, 28, 41) ve tescil maliyeti `[V]`.
2. Önerilen isim için onay ya da ret ve gerekçe.

#### marka-tasarimci → `marka.md` (2. bölüm), `marka/`
Bağımlılık: marka.md (1. bölüm), hukuk.md (2. bölüm hazırsa; değilse en fazla 2 aday için taslak)
1. Renk paleti, yazı tipi (kanal dışı materyallerde), logo/simge taslağı (`marka/`, SVG), kapak (thumbnail) şablon kuralları (videoda yazı yok kuralı thumbnail için ayrıca değerlendirilir).
2. Kanal banner/profil için `motor/kanal.js` ile uyumlu öneri.

### Dalga 4
#### genel-mudur → `geri-bildirim.md` veya `IS-PLANI.md`, `isler/ARSIV.md`
Tutarlılık denetimi (fiyat, hedef müşteri, MVP ↔ maliyet, isim ↔ hukuk, yasal engeller), birleştirme ve karar.

## Bağımlılık özeti
| Ajan | Okuması gerekenler |
|---|---|
| pazar-arastirmaci | brief |
| hukuk-uyum | brief; dalga 3'te marka |
| marka-tasarimci | brief, bolumler/ARSIV.md; dalga 3'te hukuk |
| is-modeli-stratejisti | brief, pazar, hukuk |
| urun-yoneticisi | brief, pazar, marka |
| teknik-mimar | brief, motor/; dalga 3'te urun, is-modeli |
| finans-uzmani | is-modeli, teknik, hukuk, urun |
| pazarlama-uzmani | pazar, marka, urun, is-modeli |
| satis-is-gelistirme | is-modeli, pazar, urun, hukuk |

## RACI
R = Sorumlu, A = Onaylayan, C = Danışılan, I = Bilgilendirilen. Genel müdür (GM) her çıktıyı birleştirmede denetler; nihai iş kararlarını **kurucu** onaylar.

| Çıktı | Pazar | Hukuk | Marka | İş modeli | Ürün | Teknik | Finans | Pazarlama | Satış | GM | Kurucu |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Pazar analizi | R | I | I | C | C | | I | C | C | A | I |
| Şirket türü, vergi | I | R | | C | | | C | | | C | A |
| Kanal/marka adı | C | C | R | I | I | | | C | I | C | A |
| Marka tescili | | R | C | | | | C | | | I | A |
| Gelir modeli ve fiyat | C | C | | R | C | | C | I | C | C | A |
| MVP ve içerik takvimi | C | | C | C | R | C | I | C | I | A | I |
| Bölüm maliyeti, teknik plan | | | | I | C | R | C | | | A | I |
| Bütçe ve projeksiyon | | C | | C | I | C | R | C | C | C | A |
| 90 günlük pazarlama planı | C | C | C | I | C | | C | R | I | A | I |
| İlk 10 müşteri, sözleşmeler | I | C | | C | I | | I | I | R | A | I |
| İş planı (birleştirme) | C | C | C | C | C | C | C | C | C | R | A |
| Video yükleme (her bölüm) | | | | | I | | | C | | I | R/A |

## Kurucunun vermesi gereken kararlar
| # | Karar | Ne zaman | Kim hazırlar |
|---|---|---|---|
| 1 | **Gerçek zaman ve yetenek**: haftada kaç saat, hangi beceriler (müzik, çizim, satış, İngilizce)? `[V]` yerine gerçek değer | Dalga 1'den önce (mümkünse) | Kurucu |
| 2 | **Kanal/marka adı** (kısa listeden) | Dalga 3 sonu | Marka + Hukuk |
| 3 | **Şirket türü**: önce şirketsiz istisna ile mi başlanacak, şahıs şirketi mi, limited mi | Dalga 3 sonu, gelir başlamadan önce | Hukuk + Finans |
| 4 | ~~Yapay zekâ kullanılacak mı~~ **KARAR VERİLDİ: kullanılmayacak; zaman haftada 10 saat**: vektör dekorla sıfıra yakın maliyet mi, aylık tavanlı yapay zekâ mı | Dalga 2-3 | Teknik + Finans |
| 5 | **Öncelikli gelir akışı**: AdSense + dijital ürün mü, B2B kurum/lisans mı odak | Dalga 2 sonu | İş modeli |
| 6 | **Yayın temposu** (haftada kaç bölüm/Shorts) ve ilk yayın tarihi | Dalga 2 sonu | Ürün + Teknik |
| 7 | 50.000 TL'nin dağılımı ve yedek oranı; ek sermaye koyma isteği | Dalga 3 sonu | Finans |
| 8 | Kurucunun yüzü/adı markada görünecek mi (ebeveyn güveni vs gizlilik) | Dalga 3 | Pazarlama |
| 9 | Bölüm 001'in ne zaman, hangi gizlilik ayarıyla yükleneceği (yükleme her zaman kurucuda) | Kanal adı seçilince | Kurucu |

## Açık sorular / riskler
- Kurucunun zamanı/yeteneği bilinmeden tempo ve satış planı gerçekçi olmayabilir (karar 1 en kritik girdi).
- Dalga 3 kalabalık (6 iş); hukuk isim taraması geç gelirse marka kimliği bir tur gecikir.
- Web araçları çalışmazsa pazar, rakip ve marka taraması `[V]` ağırlıklı kalır; isim seçimi öncesi kurucunun TÜRKPATENT'te elle kontrol etmesi gerekir.
- Klasör adı geçici (`001-cocuk-animasyon-isi`); kanal adı kesinleşince yeniden adlandırma önerilir.

## Kurucu kararları (güncelleme, 2026-12-20)

Tüm ekip bu kararlara uyar; önceki dalga dosyalarındaki farklı öneriler geçersizdir:
- Zaman: haftada 10 saat. Yapay zekâ (Imagen/Veo): kullanılmayacak, 0 TL.
- Marka adı: **La Lu**. hukuk-uyum Dalga 3 taramasını bu isim (ve "LaLu", "La Lu Kids" gibi varyantlar) için yapar; marka-tasarimci logoyu bu isimle çizer.
- Öncelikli gelir: **önce Türkiye'deki kreşlere B2B satış**. is-modeli, ürün, finans, pazarlama ve satış planları buna göre önceliklendirilir.
