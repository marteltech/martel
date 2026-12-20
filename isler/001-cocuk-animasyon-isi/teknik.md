# Teknik: mevcut motorun ölçümü ve La Lu teknoloji yığını (Dalga 2)

## Özet (3 madde)
- **Motor çalışıyor ve hızlı. Darboğaz makine değil, insan.** Bölüm 001 (2,76 dk), yapay zekâ olmadan, yalnızca vektör dekorla bu ortamda (4 çekirdek) ölçüldü: müzik 8 sn, önizleme 10 sn, video render'ı tahminen **~3,5 dk** (ölçülen hız 19,9 kare/sn), birleştirme ve kapak birkaç saniye. Bölüm başına makine süresi **~6-8 dk**, nakit maliyet **~0 TL**. Kurucunun harcayacağı süre ise bölüm başına **~3,5-5 saat** `[V]`.
- **Tek kayda değer sabit gider Claude aboneliği.** Bölümleri Claude Code ajanları yazıp üretiyor. Pro planı ~1.030 TL/ay `[V]`, 12 ayda ~12.400 TL, yani bütçenin ~%25'i. Diğer teknik giderler (alan adı, depolama, web, e-posta) ücretsiz katmanlarla **~100 TL/ay** altında tutulabilir. Toplam: **~1.150 TL/ay + ~2.000 TL tek seferlik yedek disk**.
- **Kreşe teslim için yeni sunucu gerekmiyor, ama üç açık var:** (1) Depo **herkese açık** (`marteltech/martel`, ölçüldü). Mevcut "GitHub Release ile teslim" akışında ücretli kreş içeriği de herkese açık olur. (2) Videolar yalnızca 16:9 ve 1080p H.264 **Level 5.0** ile kodlanıyor. Eski akıllı TV'ler USB'den bunu oynatamayabilir; 720p/Level 4.1 kreş kopyası gerekir. (3) Kreş paketinin PDF kısmı (etkinlik kartı, boyama) için araç yok. MVP önerisi: **kurum başına özel Google Drive klasörü** (MP4 + PDF, çevrimdışı oynatılabilir). İleride Cloudflare R2 ve statik sayfa.

---

## 1. Mevcut hattın envanteri

### 1.1 Bileşenler
| Bileşen | Teknoloji | Ne yapıyor | Durum (2026-12-20) |
|---|---|---|---|
| `motor/cizim.js` (1.011 satır) | JS, SVG | Karakter (14 tür), 23 nesne, 8 vektör arka plan, ifade ve hareketler | Çalışıyor |
| `motor/render.js` | Node 22 + Playwright (Chromium) + ffmpeg/libx264 | Önizleme kontak sayfası, kare kare video (paralel işçiler), kapak | Çalışıyor, **yalnızca 1920x1080 sabit** |
| `motor/muzik.py` | Python + numpy/scipy | Sahne duygusuna göre müzik, efekt, mırıltı, ortam sesi; `zamanlama.json` | Çalışıyor, telifsiz |
| `motor/birlestir.sh` | ffmpeg | Video + müzik + efekt, loudness −16 LUFS | Çalışıyor |
| `motor/dogrula.js` | Node | Senaryo şeması denetimi | Çalışıyor |
| `motor/yz.py` | Google Imagen/Veo | **Kullanılmayacak** (kurucu kararı). Bu ortamda zaten 403 dönüyor, motor vektöre düşüyor | Devre dışı kalmalı |
| `motor/kanal.js` | Playwright | Banner 2560x1440, profil 800x800 | Çalışıyor. Logo "La Lu" ile güncellenmeli (marka) |
| `motor/yukle.py` | YouTube Data API (OAuth, ağ sırrı) | Çok dilli meta veriyle yükleme | Yalnızca kurucu isteyince |
| Ajanlar + `/yeni-bolum` | Claude Code | Hikâye → animasyon → kalite kontrol → `youtube.md` | Çalışıyor. **Claude aboneliğine bağımlı** |

### 1.2 Darboğazlar ve elle yapılan adımlar
| # | Konu | Etki | Öneri (Dalga 3'te tahminlenecek) |
|---|---|---|---|
| D1 | Kurulum sürüm sabitlemesiz (`npm i -g playwright`, `pip install numpy scipy`). `package.json` ve `requirements.txt` yok | Kurucunun bilgisayarında kurulum sürprizleri | Sürümleri sabitle, `kurulum.sh`'i bunlara göre güncelle |
| D2 | **Depo herkese açık**, `/yeni-bolum` videoları GitHub Release olarak yayınlıyor | Ücretli kreş içeriği ve iş planı (fiyatlar dahil) herkese açık | Depoyu **özel** yap ya da Release adımını kaldır (kurucu kararı) |
| D3 | Yalnızca 16:9 çıktı | Shorts (9:16) üretilemiyor | Dikey kadraj/kırpma modu |
| D4 | Derleme (30-60 dk) aracı yok | YPP için en kısa yol derlemeler (pazar.md) | ffmpeg concat betiği (kolay) |
| D5 | Kreş paketi için PDF (konuşma soruları, boyama sayfası) aracı yok | Paket her bölümde elle hazırlanır (~1,5-2 sa `[V]`) | Playwright `page.pdf` + karakterlerin dış çizgi (boyama) modu |
| D6 | 1080p çıktı H.264 High **Level 5.0** (ölçüldü) | Eski TV/projektörler USB'den oynatamayabilir `[V]` | Kreş kopyası: 720p, Level 4.1, AAC. Dönüştürme ~35 sn/bölüm |
| D7 | Vektör dekor kataloğu dar: 8 arka plan, 23 nesne | Bölümler birbirine benzer; "özgün olmayan içerik" riski (pazar.md 0.3) | Her 3-4 bölümde bir yeni mekân/nesne ekleme (Claude ile motor genişletme) |
| D8 | `dogrula.js`, senaryoda `klipler` alanı varken yapay zekâ kapalı olsa da "16 sn klip dahil" diyor | Süre tahmini ~16 sn fazla | Küçük düzeltme. Hikâye yazarı yapay zekâ alanlarını hiç yazmasın |
| D9 | Ara ses dosyaları büyük (`ses/` 56 MB/bölüm, WAV) | Disk | Gitignore'da. Bölüm onaylandıktan sonra silinebilir |
| D10 | Kalite kontrol ve YouTube yüklemesi elle | Kural gereği öyle kalmalı | Değişiklik yok |

---

## 2. Bölüm başına süre ve maliyet ölçümü (yapay zekâ yok, vektör dekor)

### 2.1 Makine süresi (ölçüm)
Yöntem: Bölüm 001'in bir **kopyası** geçici klasörde çalıştırıldı (`bolumler/` değişmedi). Video render'ı için zamanlama ilk 3 segmentle (23,1 sn, 554 kare) sınırlandı, tam süre buradan tahmin edildi. Ortam: Linux, 4 çekirdek, 15 GB RAM, Node 22.23, ffmpeg 6.1.

| Adım | Ölçülen | Tam bölüm (165,6 sn, 3.974 kare) |
|---|---|---|
| `dogrula.js` | < 0,1 sn | < 0,1 sn |
| `muzik.py` (müzik + efekt + zamanlama) | 8,1 sn | 8,1 sn (tam bölüm üzerinde ölçüldü) |
| `render.js onizleme` (32 kare + kontak sayfası) | 9,8 sn | 9,8 sn × 3-5 düzeltme turu ≈ 0,5-1 dk |
| `render.js video` (4 işçi) | 554 kare / 28,9 sn = **19,9 kare/sn** | **~200 sn ≈ 3,3-3,5 dk** (tahmin) |
| `birlestir.sh` | 1,5 sn (23 sn video) | ~5-10 sn `[V]` |
| `render.js kapak` | 0,8 sn | 0,8 sn |
| 720p kreş kopyası (ffmpeg) | 5 sn (23 sn video) | ~35 sn (tahmin) |
| **Toplam makine süresi** | | **~6-8 dk/bölüm** (bu ortamda). Kurucunun dizüstünde 1,5-2 kat yavaş olabilir: **~10-15 dk** `[V]` |

Not: animator ajanının belgesi render için "10-20 dk" diyor. Ölçüm bunun altında. Uzun sahneli ya da kalabalık bölümlerde süre artar `[V]`.

### 2.2 Çıktı boyutları (ölçüm, ölçekleme ile)
| Dosya | 23 sn örnek | 2,76 dk bölüm (tahmin) | 40 bölüm (12. ay hedefi) |
|---|---|---|---|
| 1080p `video.mp4` (CRF 19) | 7,97 MB | **~57 MB** | ~2,3 GB |
| 720p kreş kopyası (CRF 23, AAC 128k) | 2,27 MB | **~16 MB** | ~0,65 GB |
| Kapak PNG | 1,2 MB | 1,2 MB | ~50 MB |
| **Arşiv toplamı** | | ~75 MB/bölüm | **~3 GB** (derlemeler dahil ~5 GB `[V]`) |

Sonuç: 12 aylık arşiv, ücretsiz katmanlara sığıyor (Google Drive 15 GB, Cloudflare R2 10 GB).

### 2.3 Kurucu saati (tahmin `[V]`, henüz ölçülmedi)
| Adım | Kim yapar | Kurucu saati |
|---|---|---|
| Konu ve ders seçimi, `/yeni-bolum` başlatma | Kurucu | 0,25 |
| Hikâye, animasyon, kalite kontrol (ajanlar; Claude çalışma süresi ~30-60 dk `[V]`) | Claude, kurucu bekler ya da başka işe geçer | 0,5 (yönlendirme) |
| Düzeltme turları (en fazla 2), önizlemelere bakma | Kurucu + Claude | 0,5-1 |
| Bitmiş videoyu baştan sona izleyip onaylama | Kurucu | 0,25-0,5 |
| YouTube yükleme (başlık, kapak, 8 dil, MfK ayarı) | Kurucu (kural gereği) | 0,5 |
| Kreş paketi: konuşma soruları + boyama sayfası (PDF) | Elle (araç yok) | 1,5-2 (araçla ~0,5) |
| **Toplam** | | **~3,5-5 sa/bölüm** (PDF aracıyla **~2,5-3,5 sa**) |

**Tempo sonucu:** Haftada 10 saatin ~6'sı kreş satışına ayrılırsa üretime ~4 saat kalır. Bu da **haftada en fazla 1 bölüm** demek; gerçekçi tempo ayda 3 bölüm. Brief'teki "90 günde ≥ 10 bölüm" hedefi ancak PDF aracı yapılırsa ve düzeltme turları kısa tutulursa tutar. Shorts (dikey araç yapıldıktan sonra) kesit başına ~15 dk `[V]`.

**Claude kullanılmazsa** (bkz. Açık sorular): senaryo JSON'u elle yazılır, motor genişletmesi yapılamaz. Bölüm başına ~10-15 sa `[V]`, yani haftalık 10 saatle ayda ~1 bölüm.

### 2.4 Bölüm başına maliyet
| Kalem | TL/bölüm | Not |
|---|---|---|
| Yapay zekâ (Imagen/Veo) | **0** | Kurucu kararı |
| İşlem/elektrik | ~0 | Kurucunun bilgisayarı, ~15 dk |
| Depolama | ~0 | Ücretsiz katman |
| Claude payı | ~260-340 | Pro ~1.030 TL/ay ÷ ayda 3-4 bölüm `[V]`. Abonelik zaten sabit gider, marjinal maliyet 0 |
| Kurucu emeği | 3,5-5 sa | Finans isterse saat ücretiyle fiyatlasın |
| Kreş USB teslimi (isteğe bağlı) | ~150 TL/kurum | 32 GB USB bellek `[V]`. Bölüm başına değil, kurum başına |

---

## 3. Aylık sabit teknik giderler (finansa girdi)
Kur: 1 $ ≈ 43 TL `[V, pazar.md ile aynı]`. Yabancı dijital hizmetlerde %20 KDV varsayıldı `[V]`.

| Kalem | Seçim | TL/ay | Tek seferlik | Kaynak / not |
|---|---|---|---|---|
| **Claude Code** | Pro planı (~20 $/ay) | **~1.030** | | `[K: anthropic.com fiyat sayfası, genel bilgi; güncel fiyat ve KDV doğrulanmalı]`. Kullanım sınırına takılırsa Max (~100 $/ay ≈ 5.160 TL), **önerilmez**. Kurucu zaten ödüyorsa 0 |
| Alan adı | `.com` + `.com.tr` (La Lu, hukuk taramasından sonra) | ~70-90 | | ~15 $/yıl + ~400 TL/yıl `[V]` |
| Web sitesi barındırma | Cloudflare Pages (statik) | 0 | | Ücretsiz katman `[K: genel bilgi]` |
| Teklif/iletişim formu | Google Forms veya Tally | 0 | | Ücretsiz |
| Kreş teslimi + arşiv | Google Drive 15 GB (MVP) → Cloudflare R2 10 GB ücretsiz, çıkış trafiği ücretsiz | 0 | | `[K: Cloudflare R2 fiyatlandırması, genel bilgi]`. 15 GB aşılırsa Google One 100 GB ~80 TL/ay `[V]` |
| E-posta | Cloudflare Email Routing (merhaba@alanadi → mevcut Gmail) | 0 | | Google Workspace alternatifi ~7 $/kullanıcı ≈ 360 TL/ay `[V]`, ilk 12 ayda gereksiz |
| Kaynak kod | GitHub (özel depo, Free) | 0 | | `[K: GitHub Free planı özel depoya izin verir, genel bilgi]` |
| Yedek | Harici disk 1-2 TB | | ~2.000 | `[V]` |
| Ödeme alma | MVP: havale/EFT + fatura | 0 | | Sanal POS (iyzico/PayTR) ileri faz, işlem başına ~%3-4 komisyon `[V]` |
| Fatura (e-arşiv) | Şirket türüne bağlı | ? | | Hukuk ve finans karar verecek, teknik gider değil |
| **Toplam** | | **~1.100-1.200 TL/ay** | **~2.000 TL** | **12 ay ≈ 15.000-16.500 TL** (Claude dahil) |

---

## 4. Teknoloji yığını önerisi (MVP)
Kurucunun profili: teknik okuryazar, Claude Code kullanıyor, profesyonel yazılımcı değil `[V]`. İlke: **yeni sunucu yok, veritabanı yok, ücretsiz katman, motoru yeniden kullan.**

| Katman | Seçim | Alternatif | Neden bu seçim |
|---|---|---|---|
| Video üretimi | **Mevcut motor** (Node + Playwright + ffmpeg + Python) | Blender / Toon Boom / After Effects | Çalışıyor, karakter tutarlı, maliyet 0. Alternatifler aylarca öğrenme ve lisans demek |
| Senaryo ve üretim otomasyonu | **Claude Code ajanları** (`/yeni-bolum`) | Elle JSON yazmak | Bölüm başına ~10 saat tasarruf `[V]`. Görsel üreten yapay zekâ değil, kurucu kararıyla çelişip çelişmediği teyit edilmeli |
| Shorts, derleme, kreş kopyası | Motora **eklenecek** ffmpeg/Playwright modları (Dalga 3) | CapCut ile elle kurgu | Tekrarlanabilir, bölüm başına dakikalar |
| Kreş PDF'leri (etkinlik kartı, boyama) | Playwright `page.pdf` + motor SVG'leri | Canva'da elle | Karakterler birebir aynı, otomatik. Canva yedek seçenek |
| Kreş teslimi | **MVP: kurum başına Google Drive klasörü** (yalnızca davetli e-posta, indirme açık). 2. aşama: Cloudflare R2 + süreli bağlantılı statik sayfa | YouTube liste dışı oynatma listesi; Vimeo; USB | Kurucu Drive'ı zaten biliyor, 0 geliştirme, çevrimdışı indirme var, erişim kurum bazında kapatılabilir |
| Tanıtım sitesi | Tek sayfa statik HTML, Cloudflare Pages | Wix/WordPress | 0 TL, bakım yok. Wix aylık ücretli `[V]` |
| Müşteri (kreş) takibi | Google Sheets | HubSpot Free CRM | Az sayıda kurum. Sheets yeterli ve KVKK açısından veri tek yerde |
| Ödeme | Havale/EFT + e-arşiv fatura | iyzico/PayTR | B2B yıllık tek ödeme. Komisyon ve entegrasyon gereksiz |
| Kod ve sürüm | GitHub **özel** depo | GitLab | Mevcut. Görünürlük özel yapılmalı |
| Arşiv/yedek | Drive (ya da R2) + harici disk (3-2-1 benzeri) | Yalnızca GitHub Release | Release açık depoda herkese açık. Boyut sınırları da var |

### 4.1 Kreşe içerik teslimi: ne gerekir?
| İhtiyaç | Neden | Teknik karşılık |
|---|---|---|
| **Çevrimdışı oynatma** | Sınıfta internet zayıf olabilir `[V]`. Akıllı TV/projektör çoğunlukla USB'den ya da bilgisayardan oynatır | MP4 (H.264 + AAC), **720p Level 4.1** kopya + 1080p. Dosya adları ASCII (`LaLu_001_ElmaAgaci_720p.mp4`) |
| İndirme | Öğretmen dosyayı bir kez indirip USB'ye atar | Drive klasöründe "indir". Toplam paket 40 bölümde ~0,65 GB (720p) |
| Özel bağlantı | Ücretli içerik herkese açık olmamalı | Kurum e-postasına davetli Drive klasörü. Lisans bitince erişim kaldırılır. Kopyalamaya karşı teknik koruma (DRM) MVP için değmez; koruma **sözleşme** ile sağlanır (hukuk) |
| Akış (isteğe bağlı) | İnterneti iyi kurumlar için | YouTube **liste dışı** oynatma listesi (MfK). Reklam ve öneri riski nedeniyle yalnızca yedek |
| Etkinlik materyali | "İzle-konuş" paketi | Her bölüm için A4 PDF: konuşma soruları (Türkçe), boyama sayfası. Yazı yalnızca PDF'te olur, videoda değil |
| İnternetsiz kurum | | USB bellekle elden ya da kargoyla teslim (~150 TL/kurum `[V]`) |

### 4.2 Mimari (önerilen MVP)
```mermaid
flowchart LR
  K[Kurucu] -->|konu| CC[Claude Code ajanları<br/>/yeni-bolum]
  CC --> SJ[senaryo.json]
  SJ --> MZ[muzik.py<br/>müzik+efekt+zamanlama]
  SJ --> RN[render.js<br/>Chromium+ffmpeg]
  MZ --> BR[birlestir.sh]
  RN --> BR
  BR --> V1080[video 1080p]
  V1080 --> T720[kreş kopyası 720p L4.1]
  V1080 --> SH[Shorts 9:16 - Dalga 3]
  V1080 --> DR[derleme - Dalga 3]
  SJ --> PDF[etkinlik + boyama PDF - Dalga 3]
  V1080 -->|elle yükleme| YT[YouTube MfK vitrin]
  T720 --> GD[(Drive / R2<br/>kurum klasörleri)]
  PDF --> GD
  GD -->|davetli bağlantı, indir| KR[Kreş: USB / akıllı TV]
  WEB[Statik site + form] -->|teklif talebi| GS[(Google Sheets<br/>kurum listesi)]
  GS --> K
  V1080 --> YD[(Harici disk yedek)]
```

### 4.3 Veri modeli (MVP: Google Sheets sekmeleri, veritabanı yok)
| Varlık | Ana alanlar | Nerede |
|---|---|---|
| Bölüm | no, başlık TR/EN, ders, süre, karakterler, durum, YouTube bağlantısı, dosya yolları | Depo (`senaryo.json`, `ARSIV.md`) |
| Kurum (kreş) | kurum adı, il/ilçe, yetkili adı, iş e-postası, telefon, kaynak, aşama (huni) | Sheets "Kurumlar" (**kişisel veri**) |
| Lisans | kurum, paket, başlangıç/bitiş, fiyat, fatura no, ödeme durumu | Sheets "Lisanslar" |
| Teslim | kurum, klasör bağlantısı, paylaşılan e-postalar, son eklenen bölüm, erişim kaldırma tarihi | Sheets "Teslimler" |
| Etkinlik paketi | bölüm no, PDF dosyaları, yaş grubu | Drive |

---

## 5. Güvenlik ve gizlilik (ön değerlendirme; hukuk.md henüz yazılmadı)
| Veri | Nerede | Koruma |
|---|---|---|
| **Çocuk verisi** | **Toplanmıyor.** Videolar ve PDF'ler çocuktan hiçbir veri almıyor. Sitede çocuk hedefli form yok | Tasarım gereği. Kreşten çocuk fotoğrafı/adı istenmez |
| Kreş yetkilisi bilgisi (ad, e-posta, telefon) | Google Sheets (kurucunun hesabı) | 2 adımlı doğrulama, paylaşım yalnızca kurucu. KVKK aydınlatma metni forma eklenir (hukuk). Lisans bitiminden sonra saklama süresi hukukça belirlenir |
| İzleme verisi | YouTube Studio (MfK: kişiselleştirme yok) | Site analitiğinde çerez yok. Gerekirse çerezsiz Cloudflare Web Analytics |
| Anahtarlar (YouTube OAuth) | Ağ sırrı/vekil (mevcut). Depoda anahtar yok | `.env` dosyası git'e girmez |
| İş belgeleri ve fiyatlar | `isler/` klasörü, **şu an herkese açık depoda** | Depo özel yapılmalı |
| Ücretli içerik | Drive klasörleri | Kurum bazında davet, lisans bitince erişim kaldırılır |

---

## 6. İş tahmini (ön; urun.md gelince Dalga 3'te kesinleşecek)
Birim: kurucu günü = **Claude ile ~4 saatlik çalışma** `[V]`.

| İş (urun.md'de beklenen) | Tahmin |
|---|---|
| Kurulumu sabitleme (D1), depoyu özel yapma (D2) | 0,5 gün |
| Kreş kopyası: 720p/L4.1 dönüştürme ve dosya adlandırma | 0,25 gün |
| Derleme betiği (30-60 dk, ara geçişli) | 0,5 gün |
| Shorts 9:16 modu (kadraj/kamera ayarı + kesit seçimi) | 2-3 gün |
| Etkinlik ve boyama PDF'i (Playwright PDF + dış çizgi modu) | 2-3 gün |
| Tanıtım sitesi (tek sayfa + form) | 1 gün |
| Drive teslim düzeni + Sheets şablonu | 0,5 gün |
| Yeni vektör mekân/nesneler (sürekli, 3-4 bölümde bir) | 0,5 gün/mekân |
| **Toplam (tek seferlik)** | **~7-9 gün ≈ 28-36 saat ≈ haftada 4 saatle 7-9 hafta** |

Öncelik sırası (kreş önce): kreş kopyası → PDF → Drive/Sheets → site → derleme → Shorts.

---

## Ekibe notlar
- **finans-uzmani:** Sabit teknik gider ~1.100-1.200 TL/ay + ~2.000 TL tek seferlik. Kalemin ~%90'ı Claude Pro. Kurucu kişisel olarak zaten ödüyorsa bütçeden düşülebilir. Bölüm başına nakit ~0 TL, emek 3,5-5 sa.
- **urun-yoneticisi:** Ölçülen tempo üst sınırı haftada 1 bölüm (10 saatin 4'ü üretime giderse). 90 günde 10 bölüm için PDF aracı şart. Shorts aracı kreş önceliğinden sonra gelmeli.
- **hukuk-uyum:** (1) Depo herkese açık. Ticari içerik ve iş planı görünüyor. (2) Kreş lisansında koruma teknik değil sözleşmesel olacak (kopyalama/yayma yasağı, kurum içi kullanım). (3) Kreş yetkilisi verisi Google (yurt dışı aktarım?) üzerinde tutulacak, KVKK açısından değerlendirin. (4) Claude ile yazılan senaryo/kodun ve yapay zekâ etiketinin durumu.
- **satis-is-gelistirme:** Teslim biçimi: davetli Drive klasörü (MP4 720p + 1080p + PDF). İnternetsiz kurum için USB (~150 TL). Teklifte "çevrimdışı oynatılır" yazılabilir.
- **genel-mudur / kurucu:** `/yeni-bolum` SKILL'indeki "GitHub Release" adımı açık depoda içeriği herkese yayınlıyor. Depo özel yapılana kadar bu adım atlanmalı.

## Açık sorular / riskler
- **"Yapay zekâ kullanmayalım" kararının kapsamı:** Brief bunu Imagen/Veo olarak yorumluyor. Claude Code da yasaksa üretim bölüm başına ~10-15 saate çıkar ve tempo ayda ~1 bölüme düşer. **Kurucu teyit etmeli.**
- Claude Pro'nun kullanım sınırları bir bölümün tamamına yetiyor mu? Ölçülmedi `[V]`. Yetmezse ya bölüm üretimi iki güne yayılır ya da plan yükseltilir (~5.160 TL/ay).
- Kurucunun bilgisayarı (çekirdek sayısı, işletim sistemi) bilinmiyor. Render süreleri bu ortamdaki 4 çekirdeklik ölçüme dayanıyor.
- Kreşlerdeki oynatma donanımı (akıllı TV modeli, projektör, bilgisayar) bilinmiyor. İlk pilotta 720p dosya USB'den test edilmeli.
- Vektör dekorun dar kataloğu, görsel tekrar ve "özgün olmayan içerik" riski taşıyor. Motor genişletmesi süreklilik ister.
- Depo görünürlüğü ve Release akışı değişmezse ücretli içerik sızar.
- Kurucu saati tahminleri ölçülmedi. İlk 2 bölümde gerçek süre tutulmalı.
