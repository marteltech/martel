# Çocuk Animasyon Stüdyosu

Dünyanın her yerindeki 3-7 yaş çocuklar için **konuşmasız ve yazısız**, müzikle anlatılan 2-5 dakikalık animasyon hikâyeleri üreten bir YouTube kanalı.

- **Görüntü:** Karakterler programla çizilir (SVG → Chromium → ffmpeg): hacimli ışık-gölge, canlı gözler, tüy dokusu. Gerçekçi arka planlar
  Google Imagen, sinematik açılış/kapanış planları Google Veo ile üretilir (anahtar yoksa vektör dekor kullanılır). Karakterleri yapay zekâ çizmez,
  bu yüzden bölümler arasında hep aynı görünürler.
- **Ses:** Konuşma yok. Sahne duygusuna göre değişen, her bölüme özgü motifli müzik; hareketlere bağlı efektler, dil içermeyen karakter mırıltıları, ortam sesleri. Hepsi programla üretilir (telifsiz).

## Ekip (`.claude/agents/`)

| Ajan | Rol |
|---|---|
| `hikaye-yazari` | Konuşmasız, görsel anlatımlı özgün hikâye; müzik planı; `senaryo.json` |
| `animator` | Yapay zekâ arka plan/klipleri, yerleşim ve beden dili, müzik, video, kapak; gerekirse motoru genişletir |
| `yapim-sorumlusu` | Anlaşılırlık ve kalite kontrolü, çok dilli YouTube paketi (`youtube.md`), arşiv; onaylar ya da geri gönderir |

Tüm akış: `/yeni-bolum [konu]` (`.claude/skills/yeni-bolum/SKILL.md`).

## Yapı

- `motor/`: `cizim.js` (çizim), `render.js` (video), `muzik.py` (müzik/efekt/zamanlama), `yz.py` (Imagen/Veo), `birlestir.sh`, `dogrula.js`. Biçim: `motor/SENARYO.md`.
- `bolumler/NNN-ad/`: `hikaye.md`, `senaryo.json`, `zamanlama.json`, `youtube.md`, `gorseller/`; üretilenler `cikti/` (git'e girmez).
- `varliklar/arkaplanlar/`: yapay zekâ mekân kütüphanesi (bölümler arasında tekrar kullanılır).
- `bolumler/ARSIV.md`: bölümler, kalıcı karakterler, mekân kütüphanesi.
- `oyunlar/menajer/`: kanaldan bağımsız futbol menajerlik oyunu "Oblon Futbol" (düz HTML/JS). Kurgu ve lig kuralları `KURGU.md`; `ilceler.js` 973 ilçe, `ligler.js` kademeler ve kulüpler, `nufus.js` yaklaşık ilçe nüfusları, `bilgi.js` ilçe künyeleri, `futbol.js` ilçelerin gerçek futbol tarihi, `takim.js` takım bilgisi penceresi, `armalar.js` özgün ilçe armaları, `motor.js` kurallar, sezon ve haftalar, `mac.js` maç motoru (eylem zinciri, taktik, roller), `oynat.js` motorun eylemlerini sahada oynatma, `anlatim.js` spiker sözleri, `uyruk.js` uyruklar, bayraklar ve yabancı adlar, `yuzler.js` oyuncu portreleri ve kişisel bilgiler, `ses.js` ses motoru (kanallar, miksaj, menü müziği), `ses-mac.js` maç olay sistemi ve tribün/saha/hakem sesleri, `ses-mac-paket.js` ve `ses-menu-paket.js` ses paketleri (`sesler/hazirla.py` üretir, elle değiştirilmez; kaynak ve lisanslar `sesler/KAYNAKLAR.md`), `ayarlar.js` ayarlar, `dil.js` İngilizce sözlük (yeni metin eklenince buraya da eklenir), `anlatim-en.js` İngilizce spiker, `ekip.js` kulüp çalışanları ve görevleri, `calisan.js` çalışanlar ekranı, `altyapi.js` genç kadro, hazırlık maçları, kaptan ve duran top seçimi, `olay.js` haftalık olaylar, görevler, menajer yetenekleri ve başarımlar, `menajer.js` bunların ekranları ve oyun sonu, `muze.js` kulüp müzesi (vitrin, efsaneler, rekorlar, geçmiş sezonlar), `puan.js` puan durumu tabloları, `kutlama.js` şampiyonluk, yükselme ve kupa kutlaması, `donem.js` transfer dönemi ekranları, `kadro.js` ilk 11, taktik tahtası, oyuncular ve ortak oyuncu kartı, `pazar.js` transfer ekranları (bütçe, liste, filtre, teklifler, sözleşmeler, karşılaştırma), `saha3.js` üç boyutlu maç sahnesi (vücutlar, stat, ışık, kamera; yürüyüş ve koşunun anatomi ve fizik ölçüleri `HAREKET.md`; `three.min.js` hazır kitaplıktır, elle değiştirilmez), `kalite.js` görüntü kalitesi profilleri, kare hızı ve cihaza uyum, ortak gürültü dokuları, sahne birleştirme, `varlik.js` yüksek çözünürlüklü görüntü varlıkları (fotoğraftan malzemeler ve gökyüzleri: maça göre seçme, kaliteye göre küçültme, bellekten bırakma), `varlik-liste.js` dizini ve `varlik/` dosyaları (143 MB, `varlik/hazirla.py` üretir, elle değiştirilmez; kaynak ve lisanslar `varlik/KAYNAKLAR.md`; toplam 200 MB'ı geçemez), `fizik3.js` şut fiziği (yer çekimi, hava direnci, falso, ağ ve direk sekmesi) ve kalecinin hamlesi, `cevre3.js` stadın çevresi (ilçe binaları, yollar, ağaçlar, dağlar, skor tabelası), `gorsel.js` iki boyutlu yedek sahne, sahne üstü yazılar ve maç grafikleri, `arayuz.js` ekranlar ve canlı maç, `anamenu.js` ana menü, üç kayıt yeri ve kayıt kodları (oyuna giriş ve çıkış buradan geçer). `sevinc.js` gol sevinçleri (16 bireysel, 7 toplu hareket, anahtar kareleri ve oyuncuya dağıtımı; `oyuncu3.js` ile oynar). `oyuncu3.js` maçtaki oyuncuların bedenidir (taranmış gövde, 24 yüz, kaydedilmiş hareketler; `saha3.js` iskeletinden kumanda alır; verisi `oyuncu/`, üreticisi `oyuncu/hazirla/`, elle değiştirilmez; kaynak ve lisanslar `oyuncu/KAYNAKLAR.md`). `test/` motor ve görüntü testleri (`node test/motor-test.js`, `node test/goruntu-test.js`, `node test/kalite-test.js`, `node test/ses-test.js olay|ayar|uzun|mix`, `node test/varlik-test.js`, `node test/yuruyus-test.js`, `node test/oyuncu-test.js`, `node test/menu-test.js`, `node test/altyapi-test.js`, `node test/tekrar-test.js`, `node test/ad-test.js` (aynı adlı iki işlev birbirini ezmesin); motor, görüntü, kalite, ses ya da varlık değişince çalıştırılır). `tek-dosya.py` oyunu tek HTML dosyasında toplar (varlıklar içine girmez), `android/derle.sh` bundan APK üretir (imza anahtarı depoda yoktur, kanal sahibindedir).
- İlk iş: `bash kurulum.sh`. Yapay zekâ için ortamda `generativelanguage.googleapis.com` ağ sırrı (`x-goog-api-key`) gerekir.

## Kurallar

- Videoda konuşma ve yazı/harf/rakam yok.
- Videolar YouTube'a **otomatik yüklenmez**; kanal sahibi kontrol edip yükler.
- İçerik özgün; var olan çizgi film/marka karakterleri kullanılmaz. Çocuk güvenliği: şiddet, korkutucu öğe, tehlikeli davranış yok.
- Yapay zekâ ücretlidir: bölüm başına en fazla 3-4 yeni mekân ve 2 klip; kütüphanedeki mekânları tercih et.
