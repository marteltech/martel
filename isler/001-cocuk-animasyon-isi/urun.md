# Ürün: La Lu İzle-Konuş Paketi (MVP ve yol haritası)

## Özet (3 madde)
- **MVP, kreşe satılabilecek tek bir paket:** "La Lu İzle-Konuş: 4 Haftalık Değerler Programı". İçinde 4 sözsüz bölüm var (001 ve 3 yeni bölüm). Her bölümle birlikte 1 sayfalık öğretmen kartı, boyama sayfası ve hikâye sıralama kartları gelir. Videolar internetsiz ve reklamsız oynatılabilen MP4 dosyalarıdır. Paket kurum başına paylaşılan bir klasörle teslim edilir. Uygulama, web platformu, Shorts ve derleme MVP'de yok.
- **Kapasite sınırı:** 6 hafta × 10 saat = 60 kurucu saati. Bunun yaklaşık 1/3'ü üretime, 1/3'ü öğretmen materyaline, 1/3'ü pilot ve satışa gidiyor. Bu yüzden MVP'de **yalnızca 7 "Must" hikâye** var. YouTube yalnızca vitrin: bölümler yüklenir, kreşe ve aileye bağlantı olarak verilir, büyütme işi yapılmaz.
- **Kuzey yıldızı metriği:** *Aktif sınıf sayısı*, yani son 30 günde en az 2 La Lu etkinliği uygulayan sınıf. MVP çıkış ölçütleri: **en az 3 pilot kurum** paketi sınıfta uyguladı, **en az 1 kurum** para ödedi ya da yazılı ön sipariş verdi, bir bölüm kurucuya **en fazla 5 saate** mal oldu `[V]`.

---

## 1. Ürün tanımı

**La Lu**, 3-6 yaş sınıfları için sözsüz, müzikli, 2-5 dakikalık animasyon hikâyelerine dayanan bir **sohbet başlatma paketidir**. Öğretmen bölümü izletir, iki noktada durdurur ve çocuklara hikâyeyi kendi sözleriyle anlattırır. Ardından karttaki tek etkinliği yapar: boyama, sıralama ya da bir hareket oyunu. Videoda dil olmadığı için Türkçesi gelişmekte olan, iki dilli ya da göçmen çocuklar da hikâyeye katılır. Hikâyeyi anlatan öğretmen değil, çocuk olur. Kreşin satın aldığı şey video değildir. Satın aldığı şey **hazırlık gerektirmeyen, 25 dakikalık bir değer etkinliğidir**: en fazla 5 dakikası ekran, kalanı sohbet ve oyun. Bölümler Fındık, Dikencik ve Bal'ın ("Bahçe Arkadaşları") hikâyeleridir. Depodaki `/yeni-bolum` akışıyla, üretken yapay zekâ kullanılmadan, vektör dekorla üretilir. YouTube kanalı vitrindir: kurum satın almadan önce örnek görür, aile evde tekrar izler.

### Ne değildir (kapsam dışı, ilk 6 ay)
| Kapsam dışı | Neden |
|---|---|
| Mobil uygulama, web platformu, öğretmen paneli, kullanıcı hesabı | 10 saat/hafta ile yapılamaz; bir klasör ve PDF aynı işi görür |
| Abonelik sistemi, otomatik ödeme, e-ticaret sitesi | İlk 10 müşteri elle faturalanır (satış ve hukuk netleştirecek) |
| Shorts, derleme, YouTube büyütme çalışması | Kreş satışına katkısı yok. Derleme v1'de, kurala bağlı olarak gelir (bkz. 5) |
| B2C dijital ürün (Etsy boyama paketi vb.) | İkincil gelir; v2'de |
| İngilizce ya da başka dilde öğretmen materyali | Önce Türkiye; v2 |
| Konuşmalı/dublajlı sürüm, videoda yazı | Depo kuralı ve ürünün özü |
| Imagen/Veo ile arka plan ya da klip | Kurucu kararı: yapay zekâ yok |
| Fiziksel ürün (basılı kart seti, peluş, kitap) | Stok ve nakit riski. Kurum isterse PDF'i kendisi basar |
| "MEB programıyla uyumludur", "dil gelişimini hızlandırır" gibi iddialar | Kanıt ve onay yok; hukuki risk. Eşleme tablosu v1'de, öğretmen danışmanla ve iddia içermeden yapılır |
| Çocuktan veri, fotoğraf ya da isim toplamak | Gizlilik; geri bildirimi yalnızca öğretmen verir |
| Yeni karakter ve yeni vektör dekor geliştirme | Mevcut 3 karakter ve 8 dekor (`cayir, orman, bahce, koy, dag, deniz, kar, ev_ici`) MVP için yeterli |

---

## 2. Ana kullanıcı akışı (kreş: ilk temastan "aha" anına)

Alıcı **kreş sahibi ya da müdürüdür**. Kullanıcı **öğretmendir**, izleyici **çocuktur**. "Aha" anı öğretmende yaşanır.

| # | Adım | Kim | Ne görür / ne yapar | Ürünün sağladığı | Süre |
|---|---|---|---|---|---|
| 1 | Keşif | Kreş sahibi | WhatsApp mesajı, öğretmen grubu ya da tavsiye: "Hazırlıksız 25 dakikalık değer etkinliği, sözsüz video ile" | Tek sayfalık tanıtım PDF'i (satış hazırlar, ürün içeriği verir) | 1 dk |
| 2 | Kanıt | Kreş sahibi | YouTube'da 001'i izler, örnek öğretmen kartına bakar | Kanal ve 4 bölüm; örnek kart PDF'i | 5 dk |
| 3 | Pilot kabulü | Kreş sahibi | "1 hafta ücretsiz deneyelim" der | Pilot klasörü: 1 bölüm + kart + boyama + sıralama kartları | 2 dk |
| 4 | Hazırlık | Öğretmen | Kartı okur, MP4'ü akıllı tahtaya, TV'ye ya da USB'ye koyar | Kartın üstünde "Hazırlık: 0 malzeme, 3 dk okuma"; internet gerekmez | ≤ 5 dk |
| 5 | İzleme | Çocuklar | Videoyu izler; öğretmen karttaki 2 durdurma noktasında "Sence Bal şimdi ne hissediyor?" diye sorar | Karttaki zaman kodlu durdurma noktaları (`zamanlama.json`'dan) | 3-5 dk |
| 6 | **AHA** | Öğretmen | Konuşmayan ya da Türkçesi zayıf çocuklar dahil, çocuklar hikâyeyi **kendi sözleriyle** anlatır ve sıralama kartlarını dizer. Öğretmen hiçbir şey hazırlamadan 20 dakikalık canlı bir sohbet yönetmiş olur | Sözsüz anlatım ve açık uçlu sorular | 15-20 dk |
| 7 | Eve uzanma | Aile | Öğretmen aile notunu WhatsApp grubuna atar: "Bugün paylaşmayı konuştuk, bağlantıdan evde birlikte izleyin" | Karttaki hazır aile notu ve YouTube bağlantısı | 1 dk |
| 8 | Geri bildirim | Öğretmen | 3 soruluk kısa form ya da WhatsApp yanıtı (puan, çocuklar ne yaptı, devam?) | Öğretmenden veri alınır, çocuktan alınmaz | 2 dk |
| 9 | Satın alma | Kreş sahibi | 4 haftalık paketi satın alır (fiyat: `is-modeli.md`) | Kurum adına klasör, elle fatura | |

**Aha anının ölçüsü:** Pilot sonrası öğretmenlerin en az %70'i "çocukların çoğu hikâyeyi kendi anlattı" ve "hazırlık için 10 dakikadan az harcadım" der `[V]`.

---

## 3. Kullanıcı hikâyeleri

### 3.1 MVP: Must (7 hikâye)
| # | Hikâye | Kabul ölçütü | Öncelik |
|---|---|---|---|
| M1 | **Öğretmen** olarak, her bölüm için tek sayfalık bir izle-konuş kartı istiyorum, böylece hiç hazırlık yapmadan etkinliği yönetebileyim. | A4 tek sayfa, Türkçe, en az 12 pt. Kartta şunlar var: değer, süre, yaş (3-6), "hazırlık: 0 malzeme", izlemeden önce 1 soru, **2 zaman kodlu durdurma noktası**, izledikten sonra 3-5 açık uçlu soru, 1 etkinlik, 3 cümlelik aile notu ve YouTube bağlantısı. Okul öncesi öğretmeni bir danışman 4 kartı gözden geçirip onaylamış. Pilot öğretmenlerinin en az %70'i hazırlığa 10 dakikadan az harcamış | Must |
| M2 | **Öğretmen** olarak, videoyu internetsiz ve reklamsız oynatmak istiyorum, böylece sınıfta önüme beklenmedik bir reklam ya da öneri videosu çıkmasın. | Her bölüm 1080p H.264/AAC MP4 olarak geliyor. Akıllı tahtada, TV'de (USB) ve Windows/Android'in varsayılan oynatıcısında test edilmiş. Bölüm başına dosya boyutu en fazla ~200 MB `[V]`. Videonun içinde yazı ve konuşma yok | Must |
| M3 | **Çocuk** olarak (öğretmen gözlemiyle), sözsüz hikâyeyi anlayıp sonra kendim anlatabilmek istiyorum, böylece sohbete katılabileyim. | Her bölüm `yapim-sorumlusu` onayından geçmiş. D1/pilot testinde çocukların en az 7/10'u bölümü sonuna kadar izlemiş. Yetişkinlerin en az 5/10'u dersi kendi sözleriyle doğru anlatmış `[K: pazar.md D1 eşikleri]`. Korkutucu öğe yok. Ani parlama yok (saniyede 3'ten fazla flaş olmamalı) | Must |
| M4 | **Öğretmen** olarak, her bölüme ait bir boyama sayfası ve hikâye sıralama kartları istiyorum, böylece izlemeden sonra masa başı bir etkinlik yapabileyim. | Bölüm başına 1 adet A4 siyah-beyaz boyama sayfası var: karakterlerin kontur çizimi, dolgusuz, kalın çizgili, yazısız. Bölüm başına 4-6 kare sıralama kartı var (bölüm karelerinden, A4'e 4 ya da 6 kare). Siyah-beyaz yazıcıda okunaklı | Must |
| M5 | **Kreş sahibi** olarak, satın almadan önce gerçek bir bölümü ve gerçek bir kartı görmek ve 1 hafta ücretsiz denemek istiyorum, böylece paraya değip değmediğine karar verebileyim. | YouTube'da La Lu kanalı açık ve 4 bölüm yayında (yüklemeyi kurucu yapar). Örnek kart PDF'i var. Pilot klasörü (1 bölüm ve materyalleri) aynı gün paylaşılabiliyor. Tanıtım PDF'inin içeriği hazır | Must |
| M6 | **Kreş sahibi** olarak, 4 haftalık programı tek klasörde ve net bir fiyatla almak istiyorum, böylece öğretmenlerime tek bağlantı verebileyim. | Kurum adına ayrı klasör (Drive ya da benzeri; herkese açık değil). Klasörde haftalara göre `Hafta-1 … Hafta-4` alt klasörleri var, her birinde video, kart, boyama ve sıralama kartları. Klasörde 1 sayfalık "nasıl kullanılır" belgesi ve lisans koşulları özeti var (hukuk). Tek fiyat, elle fatura | Must |
| M7 | **Kurucu (yapımcı)** olarak, her yeni bölümün farklılık kontrol listesinden geçmesini ve bana en fazla 5 saate mal olmasını istiyorum, böylece haftada 10 saatle hem üretip hem satabileyim ve YouTube içeriği "özgün olmayan" saymasın. | Her bölüm `farklılık kontrol listesi`nin (aşağıda) tamamını karşılıyor. Kurucu saati bölüm başına kayıt altında ve en fazla 5 saat `[V: teknik.md ölçümü bekleniyor]`. Öğretmen materyali, aynı şablonla bölüm başına en fazla 1,5 saatte çıkıyor | Must |

### 3.2 Sonraki sürümler: Should / Could / Won't
| # | Hikâye (kısa) | Kabul ölçütü (özet) | Öncelik | Aşama |
|---|---|---|---|---|
| S1 | Kreş sahibi olarak 8 bölümlük, 2 aylık "Sezon 1" programı istiyorum ki çocuklar bir dönem boyunca devam etsin | 8 bölüm, aynı paket yapısı | Should | v1 |
| S2 | Kreş sahibi olarak programın okul öncesi programındaki değerlerle **eşleme tablosunu** görmek istiyorum ki velilere ve denetime anlatabileyim | Danışman öğretmen onaylı, "uyumludur" iddiası yok, yalnızca eşleme | Should | v1 |
| S3 | Veli olarak, çocuğumun o hafta izlediği hikâyenin aile sayfasını istiyorum ki evde konuşalım | Aile notunun ayrı, görselli bir sayfaya dönüşmesi | Should | v1 |
| S4 | Kreş sahibi olarak basit bir sipariş sayfası ve fatura istiyorum ki WhatsApp'ta pazarlık etmek zorunda kalmayayım | Tek sayfa ve form; ödeme yolu hukuk ve satışla uyumlu | Should | v1 |
| S5 | Ebeveyn olarak YouTube'da 25-35 dakikalık bir derleme istiyorum ki tek tıkla izletebileyim | Derleme kuralına uygun (bkz. 5) | Should | v1 |
| S6 | Ebeveyn olarak dikey Shorts kesitleri görmek istiyorum ki kanalı keşfedebileyim | Bölüm başına 1-2 adet 9:16 kesit; motorda dikey çıktı gerekir | Could | v1 sonu |
| S7 | Ebeveyn olarak boyama ve etkinlik paketini satın alabilmek istiyorum (B2C) | Pazar yeri ya da kendi sayfası; pazar.md D3 eşikleri | Could | v2 |
| S8 | Uluslararası okul öğretmeni olarak İngilizce kart istiyorum | Anadili İngilizce olan biri kontrol etmiş | Could | v2 |
| S9 | Kreş zinciri olarak birden çok şube için lisans istiyorum | Şube bazlı fiyat (iş modeli) | Could | v2 |
| S10 | Öğretmen olarak bir uygulamada ilerlemeyi takip etmek istiyorum | | Won't | — |
| S11 | Çocuk olarak karakterlerle etkileşimli oyun oynamak istiyorum | | Won't | — |
| S12 | Konuşmalı ya da Türkçe seslendirilmiş sürüm | Ürünün özüne aykırı | Won't | — |

### 3.3 MVP bölüm planı (4 bölüm, öneri; konuyu hikaye-yazari kesinleştirir)
Hepsinde aynı üç karakter var ve hepsi mevcut vektör dekorla çizilir. Değerler okul öncesinin klasik sosyal beceri konularından seçildi.

| Hafta | Bölüm | Değer | Ana dekor | Karakter odağı | Durum |
|---|---|---|---|---|---|
| 1 | 001 Üç Arkadaş ve Elma Ağacı | Yardımlaşma | bahce, ev_ici | Üçü eşit | Hazır, yüklenmedi |
| 2 | 002 (öneri) Son Çilek | Paylaşmak | cayir | Fındık | Üretilecek |
| 3 | 003 (öneri) Salıncak Sırası | Sıra beklemek / sabır | orman | Bal | Üretilecek |
| 4 | 004 (öneri) Kardan Adam Yıkılınca | Özür dilemek ve onarmak | kar | Dikencik | Üretilecek |

### 3.4 Farklılık kontrol listesi (pazar.md önerisi kabul edildi, M7'nin parçası)
Her yeni bölüm yayından önce **tüm** maddeleri karşılamalıdır. Bunu `yapim-sorumlusu` kontrol eder.

| # | Kontrol | Ölçüt |
|---|---|---|
| 1 | Değer | Son 4 bölümde aynı değer (ders) kullanılmamış |
| 2 | Mekân | Bir önceki bölümden farklı ana dekor ya da aynı dekor ama farklı zaman ve hava. Toplamda 4 bölümde en az 3 farklı dekor |
| 3 | Müzik | Bölüme özgü yeni müzik motifi; tempo ve çalgı rengi önceki bölümden farklı |
| 4 | Hikâye yapısı | Sorun türü farklı (fiziksel engel / duygusal çatışma / kural-sıra / hata-onarım); çözüm tekrar etmiyor |
| 5 | Karakter odağı | Ana karakter dönüşümlü; aynı karakter 2 bölüm üst üste tek başına odakta değil |
| 6 | Yeni öğe | En az 1 yeni nesne, oyun ya da hareket dizisi var (seri motifleri, örneğin Bal'ın "hop hop hop"u, ek olarak kalabilir) |
| 7 | Kapak | Kompozisyon ve baskın renk önceki 3 kapaktan farklı; yazısız |
| 8 | Emek kanıtı | `hikaye.md`'de insan tarafından seçilmiş konu ve kurucunun izleme notu var. Yayın açıklamasında "karakterler elle tasarlanır, yapay zekâ çizmez" ifadesi yer alıyor |

---

## 4. Başarı metrikleri

### Kuzey yıldızı
**Aktif sınıf sayısı:** son 30 günde en az 2 La Lu etkinliği uygulayan sınıf. Bu bilgi öğretmenin haftalık WhatsApp ya da form yanıtından elle sayılır.
Neden bu metrik: Hem değeri (çocuklar gerçekten kullanıyor) hem geliri (sınıf → kurum → yenileme) ölçüyor. YouTube izlenmesi ya da indirme sayısı kullanımı göstermez.

| Aşama | Hedef `[V]` |
|---|---|
| MVP sonu (6. hafta) | 5 aktif sınıf (en az 3 kurumda) |
| v1 sonu (3. ay) | 20 aktif sınıf |
| v2 sonu (6. ay) | 50 aktif sınıf |

### Destek metrikleri
| Metrik | Tanım | MVP hedefi | v1 hedefi | Kaynak / not |
|---|---|---|---|---|
| Pilot → ücretli dönüşüm | Pilotu tamamlayıp satın alan kurum / pilot kurum | En az 1 ücretli ya da yazılı ön sipariş (en az 3 pilottan) | %30 ve üzeri; 10 ücretli kurum | `[K: pazar.md D2]` eşik; %30 `[V]` |
| Öğretmen memnuniyeti | Pilot sonu "tekrar kullanır mısınız" puanı (1-5) | Ortalama 4,0 ve üzeri | 4,2 ve üzeri | `[V]` |
| Hazırlık süresi | Öğretmenin bildirdiği hazırlık süresi | Öğretmenlerin %70'inde 10 dakikanın altında | Aynı | `[V]` |
| Anlaşılırlık | D1/pilotta sonuna kadar izleyen çocuk oranı / dersi doğru anlatan yetişkin oranı | En az 7/10 / en az 5/10 | Aynı | `[K: pazar.md D1]` |
| Kurucu saati / bölüm | Konu seçimi, izleme, düzeltme ve yükleme | En fazla 5 saat | En fazla 4 saat | `[V]` teknik.md ölçecek |
| Nakit harcama | MVP boyunca | En fazla 5.000 TL | Toplam en fazla 20.000 TL (90 gün, brief) | Finans kesinleştirecek |

YouTube metrikleri (abone, izlenme saati) MVP'de **izlenir ama hedef konmaz**: kanal vitrin.

---

## 5. Yol haritası

| Aşama | Tarih `[V]` | Amaç | Kapsam | Çıkış ölçütü |
|---|---|---|---|---|
| **MVP** (0-6 hafta) | 21 Aralık 2026 - 31 Ocak 2027 | **Kreş para öder mi?** Paketin sınıfta işe yaradığını ve satılabildiğini kanıtlamak | M1-M7: 4 bölüm, 4 kart, 4 boyama, 4 sıralama seti, kurum klasörü, kanal açılışı ve 4 yükleme, tanıtım PDF içeriği, D1 ve 20 kurumla D2 | En az 3 kurum pilotu uyguladı. En az 1 ücretli satış ya da yazılı ön sipariş. Öğretmen puanı 4/5 ve üzeri. Bölüm başına kurucu en fazla 5 saat. Harcama en fazla 5.000 TL. **Geçemezse:** pazar.md karar kuralı (format düzeltme ya da pivot) |
| **v1** (2-3. ay) | Şubat - Mart 2027 (ikinci dönem) | **Tekrarlanabilir satış:** pazarlık ve elle iş olmadan 10 kuruma satmak | S1-S5: Sezon 1 = 8 bölüm (her 2 haftada 1 yeni bölüm), değer eşleme tablosu, aile sayfası, sipariş sayfası, YouTube'da **1 derleme** (8 bölüm tamamlanınca). Dönem sonunda S6 (Shorts) denenebilir | 10 ücretli kurum, 20 aktif sınıf. Pilot → ücretli en az %30. Satış başına kurucu en fazla 3 saat. En az 3 kurum yenileme ya da ikinci paket niyeti gösterdi |
| **v2** (4-6. ay) | Nisan - Haziran 2027 | **Yenileme ve ikinci gelir:** gelecek eğitim yılı (Eylül) satışına hazır, 1 dönemlik program ve ikinci gelir kanalı | 12-16 bölüm (tam dönem programı). Eylül için yıllık paket ve erken kayıt. S7 B2C boyama paketi denemesi. S8 İngilizce kart (uluslararası okullar). S9 şube lisansı. Derleme kuralıyla 2-3 derleme | 50 aktif sınıf, 25-30 ücretli kurum. Eylül için en az 10 yenileme ya da ön kayıt. B2C'den ilk satış. Aylık gelir sabit giderleri karşılıyor (finans doğrulayacak) |

**Derleme kuralı** (pazar.md önerisi; özgün olmayan içerik riskine karşı): (1) Derleme sayısı, yeni bölüm sayısının 1/4'ünü geçmez. (2) Her derlemede daha önce yayınlanmamış en az 1 bölüm ya da yeni bir açılış/kapanış bulunur. (3) Aynı bölüm sırası iki kez yüklenmez. (4) Derleme kreş paketinin parçası değildir, çünkü kreşte 30 dakikalık ekran süresi ürünün vaadine aykırı.
**Değerlendirme:** Derlemeler YPP'ye giden en kısa yol olsa da YPP şu an öncelik değil. 4 bölümle derleme yapmak hem anlamsız hem riskli, bu yüzden MVP'de yok; v1'de 8 bölüm tamamlanınca 1 adet.

### MVP kurucu saat bütçesi (60 saat)
| İş | Saat `[V]` |
|---|---|
| 3 yeni bölüm (bölüm başına konu, izleme, 1 düzeltme turu, kontrol: ~5 saat) | 15 |
| Öğretmen kartı şablonu (bir kez) ve 4 kart, danışman görüşmesi | 10 |
| Boyama ve sıralama çıktılarının kontrolü (üretimi teknik yapar) | 3 |
| Kanal açılışı ve 4 yükleme | 4 |
| D1: ebeveyn/öğretmen izletme testi (pazar.md planının kısaltılmış hâli) | 6 |
| D2: 20 kurumla temas, 5 görüşme, pilot takibi ve satış | 16 |
| Klasör, paketleme, tanıtım içeriği | 3 |
| Tampon | 3 |
| **Toplam** | **60** |

---

## 6. Teknik mimara notlar (zorunlu kısıtlar)

| Alan | Kısıt |
|---|---|
| **Yapay zekâ** | Imagen/Veo **çağrılmaz** (kurucu kararı, 0 TL). Tüm sahneler vektör dekorla çizilir. `yz.py`'nin anahtarsız çalışırken hiçbir ücretli çağrı yapmadığı doğrulanmalı. Claude ajanları kod ve metin için kullanılıyor; görsel üretmiyor |
| **Video çıktısı** | 1920×1080, H.264 + AAC, MP4, ≤ ~200 MB/bölüm `[V]`. Akıllı tahta, TV (USB) ve varsayılan oynatıcılarda açılmalı. Mevcut `render.js` 1920×1080 üretiyor; yeterli. Bölüm başında ve sonunda yazı yok |
| **MVP'de yeni geliştirme (yalnızca bunlar)** | (1) **Boyama sayfası dışa aktarımı:** karakter ve nesne SVG'lerinden siyah kontur, dolgusuz, kalın çizgi (≥ 2 mm baskıda), A4 PDF. (2) **Sıralama kartları:** `render.js onizleme` karelerinden 4-6 kareyi A4'e diz (PDF). (3) **Öğretmen kartı PDF'i:** HTML şablon + Chromium ile PDF; durdurma noktalarının zaman kodu `zamanlama.json`'dan otomatik gelsin. (4) **Kurum klasörü paketleyici:** `Hafta-N` yapısında video ve PDF'leri toplayan tek komut. Hepsi `proje/` altında; `motor/` değiştirilmez, öneri olarak yazılır |
| **MVP'de geliştirilmeyecek** | Dikey Shorts (v1 sonu), derleme birleştirici (v1), web sitesi/sipariş sayfası (v1, mümkünse hazır araçla), uygulama |
| **Dil** | Video dilsiz. Öğretmen materyali MVP'de **yalnızca Türkçe**; şablon v2'de İngilizce için çoğaltılabilir olmalı (metin ayrı dosyada). YouTube meta verisi mevcut 8 dilli akışla |
| **Erişilebilirlik** | Saniyede 3'ten fazla flaş yok (WCAG 2.3.1 eşiği). Ses yüksekliği bölümler arasında eşit ve sınıf hoparlörü için normalize, ani yüksek ses yok `[V: hedef LUFS teknik belirlesin]`. Hikâyede kritik ayrım yalnızca renge dayanmamalı (renk körlüğü). Materyal en az 12 pt, yüksek kontrast, siyah-beyaz yazıcıda okunaklı |
| **Gizlilik** | Çocuktan hiçbir veri, fotoğraf ya da isim toplanmaz. Geri bildirim formu yalnızca öğretmene sorar ve kişisel veri istemez (KVKK metni hukuktan). Kurum klasörleri herkese açık bağlantı değildir. Sınıf fotoğrafı pazarlamada kullanılmaz. Analitik ya da izleme kodu yok |
| **Yedek ve teslim** | MP4'ler git'e girmiyor: kurum klasörlerinin kaynağı olan **ana arşiv** için yedekleme yeri seçilmeli (teknik.md 2. bölüm) |
| **Marka** | PDF şablonlarında La Lu logosu ve paleti (marka.md 2. bölüm). Logo gecikirse yer tutucuyla başla |

---

## Ekibe notlar
- **teknik-mimar:** Bölüm 6'daki 4 geliştirme MVP'nin kritik yolunda; boyama dışa aktarımı en riskli iş (SVG'deki gölge ve doku katmanlarının ayıklanması gerekiyor). Bölüm başına kurucu saati ölçümün M7 ve saat bütçesi için şart. Farklılık kontrol listesi (3.4) için `yapim-sorumlusu` ajan talimatına bir madde eklenmesini öneriyorum; bu bir depo değişikliği olduğundan kurucu onayıyla yapılmalı.
- **is-modeli-stratejisti / finans-uzmani:** Satılan birim "4 haftalık program / kurum". Fiyat için pazar.md'deki 1.000-2.000 TL/yıl aralığı `[V]` 4 bölüm için fazla olabilir; "4 hafta = X TL, Sezon 1 (8 bölüm) = Y TL, yıllık = Z TL" basamaklı yapı öneriyorum. MVP nakit tavanı 5.000 TL; içinde danışman öğretmen ücreti `[V]` ve örnek baskılar var.
- **satis-is-gelistirme:** Pilot 1 hafta ve 1 bölüm; satış anı öğretmenin aha anından hemen sonrası. Takvim riski: Türkiye'de yarıyıl tatili Ocak sonu-Şubat başına denk geliyor `[V]`. İlk satışı Ocak ortasına kadar yap, olmazsa ikinci dönemin ilk haftasına bırak. Eylül en güçlü satış dönemi `[V]`.
- **pazarlama-uzmani:** YouTube'da MVP'de büyütme hedefi yok. Kanalın tek işi "kreş sahibinin 5 dakikada güvenmesi". Ana mesaj: "5 dakika ekran, 20 dakika sohbet".
- **hukuk-uyum:** (1) Kurum lisans koşulları özeti (M6): sınıf içi gösterim, kurum dışı paylaşım yok. (2) Öğretmen geri bildirim formu için KVKK. (3) Materyalde program uyumu iddiası yok (S2 yalnızca eşleme). (4) **marka.md 1. bölüm "Lalu"yu elenenler listesine koymuş** (Hindistan'da tanınmış bir siyasetçinin adı). Türkiye'de B2B için risk düşük, ama uluslararası v2 ve tescil taramasında dikkate alınmalı.
- **marka-tasarimci:** Öğretmen kartı ve PDF şablonu için logo, palet ve yazı tipi 3. haftaya kadar gerekiyor; boyama sayfası köşesinde küçük bir logo olabilir (sayfa video değil).

## Açık sorular / riskler
- **Kurucuya:** MVP'de yeni bölüm sayısı 3 (toplam 4) yeterli mi? Daha fazlası satışa ayrılan saati keser. Önerim: 4.
- **Kurucuya:** Bir okul öncesi öğretmeni danışmana (tanıdık, gönüllü ya da küçük bir ücretle) erişim var mı? M1'in kabul ölçütü buna bağlı.
- **Kurucuya:** Pilot ücretsiz mi olacak, sembolik ücretli mi? Önerim: ücretsiz, 1 hafta, karşılığında geri bildirim formu.
- **Kurucuya:** Ürün paketi adı "La Lu İzle-Konuş" olabilir mi?
- Bölüm başına 5 kurucu saati varsayım `[V]`; teknik.md ölçümü daha yüksek çıkarsa MVP 3 bölüme (001 + 2 yeni, 3 haftalık program) düşer.
- Boyama dışa aktarımı motorun mevcut hacimli çizim stilinden temiz kontur çıkaramayabilir. Yedek plan: karakterleri boyama için sadeleştirilmiş ayrı SVG ile çizmek (ek geliştirme süresi gerekir).
- Kreşlerin satın alma bütçesi, karar süresi ve "video izletme"ye bakışı (ekran süresi kaygısı) doğrulanmadı `[V]`. "5 dakika ekran" konumlandırması bu kaygıyı karşılamalı, D2'de test edilmeli.
- Yarıyıl tatili MVP'nin son haftalarıyla çakışıyor `[V]`; pilotlar aralık ve ocakta sıkışabilir.
- Sözsüz anlatımı 3 yaş çocuklar 6 yaşındakiler kadar iyi takip edemeyebilir; kartlar yaş grubuna göre (3-4 / 5-6) soru farkı içermeli mi? v1'de değerlendirilmeli.
- Yalnızca 8 vektör dekor ve 3 karakter var; v2'deki 12-16 bölümde farklılık listesinin "mekân" maddesi zorlanacak. v1 sonunda 2-3 yeni dekor gerekebilir.
