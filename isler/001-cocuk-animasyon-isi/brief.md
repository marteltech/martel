# Brief: Sözsüz çocuk animasyon kanalını işe dönüştürmek

## Özet (3 madde)
- Depodaki konuşmasız, yazısız 3-7 yaş animasyon üretim hattını (motor + 3 kişilik yapım ekibi) 50.000 TL ile **gelir getiren, sürdürülebilir bir çocuk içerik markasına** dönüştürüyoruz.
- Çekirdek avantaj: dil gerektirmediği için tek videoyla dünya pazarı; karakterler ve müzik programla üretildiği için **düşük marjinal maliyet, tutarlı karakter, telifsiz ses**.
- İlk 90 gün kanalı açıp düzenli yayına geçmek ve izleyici sinyali toplamak; 12 ayda YouTube Partner Programı'na (YPP) girip YouTube dışı en az bir gelir kanalını (lisans, dijital ürün vb.) doğrulamak.

## Tek cümlelik tanım
Dünyanın her yerindeki 3-7 yaş çocuklar için, konuşmasız ve müzikle anlatılan, değer öğreten kısa animasyon hikâyeleri üreten ve bunları YouTube, lisans ve dijital ürünler üzerinden gelire çeviren küçük, yazılım destekli bir stüdyo.

## Çözülen sorun
| Kimin sorunu | Sorun |
|---|---|
| Ebeveyn (birincil alıcı/karar verici) | Küçük çocuk için hızlı kurgulu, aşırı uyarıcı, reklam ve dil kirliliği olan içerik çok; sakin, güvenli, değer öğreten kısa içerik bulmak zor. |
| Çok dilli / göçmen aileler, dil gelişimi farklı çocuklar | Dile bağlı içerik herkes için uygun değil; sözsüz içerik dil engeli olmadan izlenir. |
| Kreş, anaokulu, öğretmen (ikincil) | Derste "izle-konuş" etkinliği için kısa, sözsüz, tartışma başlatan materyal ihtiyacı (sözsüz olduğu için çocuk hikâyeyi kendi anlatır). |
| İçerik alıcıları (platform, kanal, uygulama) | Yerelleştirme maliyeti olmayan, her dilde yayınlanabilir kısa içerik. |

## Hedef müşteri (ilk varsayım, pazar araştırmasıyla doğrulanacak)
- **İzleyici:** 3-7 yaş çocuk (karar vermez, izler).
- **Ödeme yapan / karar veren:** 25-40 yaş ebeveyn; öncelik İngilizce, İspanyolca, Portekizce, Arapça, Hintçe konuşan pazarlar ve Türkiye `[V]`.
- **B2B:** okul öncesi eğitim kurumları, çocuk uygulamaları/platformları, TV ve yayın kuruluşları (ör. çocuk kanalları) `[V]`.

## Coğrafya
- Şirket ve kurucu: **Türkiye** (vergi, şirket, sözleşmeler Türk hukukuna göre).
- İzleyici: **dünya geneli** (içerik sözsüz; başlık/açıklama 8 dilde zaten hazırlanıyor).
- Gelir ödemeleri döviz (YouTube/AdSense, uluslararası platformlar) olabilir: döviz geliri ve stopaj konuları hukuka.

## Kurucunun kaynakları
| Kaynak | Durum |
|---|---|
| Bütçe | **50.000 TL toplam** (kurucunun beyanı). İlk 12 aya yayılacak; en az %20'si yedek tutulmalı `[V]`. |
| Zaman | **Haftada 10 saat** (kurucunun beyanı), yarı zamanlı |
| Yetenek | Teknik okuryazar, Claude Code ile çalışabiliyor; profesyonel animatör/müzisyen değil; satış/pazarlama deneyimi sınırlı `[V]` |
| Ekip | Ücretli çalışan yok; insan dışı "ekip" = Claude Code ajanları `[V]` |
| Şirket | Henüz kurulu şirket yok `[V]` |

## Depodaki mevcut varlıklar (işe yarayanlar)
| Varlık | Durum | İşe katkısı |
|---|---|---|
| Animasyon motoru (`motor/`: `cizim.js`, `render.js`, `muzik.py`, `yz.py`, `birlestir.sh`, `dogrula.js`) | Çalışıyor | SVG karakter + Chromium + ffmpeg ile video; programla müzik/efekt; **Yapay zekâ (Imagen/Veo) kullanılmayacak** (kurucu kararı): yalnızca vektör dekor. Bölüm başına neredeyse sıfır nakit maliyet. |
| Yapım ekibi (`hikaye-yazari`, `animator`, `yapim-sorumlusu`) ve `/yeni-bolum` akışı | Çalışıyor | Bölüm üretim süreci tanımlı; kalite kontrol ve çok dilli YouTube paketi var. |
| Bölüm 001 "Üç Arkadaş ve Elma Ağacı" | Onaylandı, **yüklenmedi** | İlk yayın içeriği; 8 dilde başlık/açıklama hazır. |
| Kalıcı karakterler: Fındık/Hazel (sincap), Dikencik/Prickles (kirpi), Bal/Honey (ayı) | Tanımlı | Marka ve ürünleşme (boyama sayfası, çıkartma, oyuncak lisansı) için çekirdek fikri mülk. |
| Kanal görselleri (`motor/kanal.js`, `kanal/`) | Banner + profil üretilebiliyor | Kanal açılışı hazır; kanal/marka adı: **La Lu** (kurucu kararı; marka taraması bekleniyor). |
| Yükleme betiği (`motor/yukle.py`) | Var, yalnızca sahip isteyince | Çok dilli yerelleştirmeli yükleme; otomatik yükleme yapılmaz (kural). |

Kısıtlar (depo kuralları, iş planında da geçerli): videoda konuşma/yazı yok; özgün içerik; çocuk güvenliği; yapay zekâ **kullanılmıyor** (kurucu kararı; `motor/yz.py` devre dışı); YouTube'a otomatik yükleme yok.

## Bilinen dış koşullar (doğrulanacak)
- YouTube çocuk içeriği "Çocuklara özel" (Made for Kids) işaretlenmeli: kişiselleştirilmiş reklam yok, yorumlar kapalı, bu yüzden reklam geliri genel içeriğe göre düşük `[V]`, COPPA kapsamı.
- YPP eşiği: 1.000 abone + 12 ayda 4.000 saat izlenme (veya 90 günde 10M Shorts görüntülemesi) `[K: YouTube YPP koşulları, genel bilgi; güncelliği pazar-arastirmaci doğrulasın]`.
- YouTube "tekrarlayan / özgün olmayan, seri üretim" içeriği para kazanmadan çıkarabiliyor; programla üretilen içeriğin **özgünlük ve emek** göstermesi kritik `[V]`.

## Başarı ölçütleri
| Ufuk | Ölçüt | Hedef `[V]` |
|---|---|---|
| 90 gün | Kanal adı + marka + kanal açılışı | Tamam |
| 90 gün | Yayınlanan bölüm | ≥ 10 uzun bölüm + ≥ 20 Shorts |
| 90 gün | Abone / toplam izlenme saati | ≥ 300 abone, ≥ 800 saat |
| 90 gün | Harcanan bütçe | ≤ 20.000 TL |
| 90 gün | B2B görüşme | ≥ 5 kurum/platform ile görüşme, 1 pilot teklifi |
| 12 ay | YPP | Kabul edildi |
| 12 ay | YouTube dışı gelir | En az 1 kanaldan ilk gelir (lisans/dijital ürün/kurum paketi) |
| 12 ay | Aylık toplam gelir | Aylık sabit giderleri karşılıyor (başabaş) |
| 12 ay | İçerik kütüphanesi | ≥ 40 bölüm, ≥ 2 derleme (30-60 dk) |
| 12 ay | Bütçe | 50.000 TL aşılmadı, ek sermaye gerekmedi |

## Kapsam dışı (ilk 12 ay)
- Fiziksel ürün üretimi ve stok (oyuncak, peluş, basılı kitap stoğu); yalnızca dijital ürün veya baskı-talep (print-on-demand) / lisans.
- Konuşmalı/dublajlı sürümler, uzun metraj, TV dizisi formatı.
- Kendi mobil uygulaması ya da abonelik platformu kurmak (yalnızca ileri faz olarak değerlendirilir).
- Ücretli çalışan, ofis, yatırımcı turu.
- Reklam ajanslarına içerik içi ürün yerleştirme (çocuk içeriğinde uygun değil).
- Videoların otomatik yüklenmesi.

## Açık sorular / riskler
- Kurucunun yetenekleri bilinmiyor `[V]`; zaman haftada 10 saatle sınırlı, üretim temposu buna göre planlanmalı.
- Kanal adı La Lu seçildi; marka taraması ve YouTube kullanıcı adı kontrolü bitmeden kanal herkese açık başlatılmamalı.
- Made for Kids reklam geliri düşük olabilir; iş modeli tek başına AdSense'e dayanmamalı.
- YouTube'un yapay zekâ/seri üretim içerik politikası para kazanmayı engelleyebilir.
- Şirket kurulmadan gelir elde edilirse vergi riski (Türkiye'de sosyal içerik üreticisi istisnası vb. hukuk doğrulamalı).
- Yapay zekâ kullanılmadığı için arka planlar vektör dekorla sınırlı; görsel çeşitlilik ve kalite algısı riski.

## Kurucu kararları (2026-12-20)

- **Zaman:** haftada 10 saat.
- **Yapay zekâ:** Imagen/Veo **kullanılmayacak**; yapay zekâ maliyeti bütçede **0 TL**. Arka planlar programla çizilen vektör dekor.
- **Marka adı:** **La Lu** (kurucu kararı; marka-tasarimci kısa listesinin yerine geçer). Hukuk taraması ve logo bu isimle yapılır.
- **Öncelikli gelir:** **önce Türkiye'deki kreşlere (okul öncesi kurumlar) B2B satış**; YouTube vitrin, dijital ürün ikincil.
