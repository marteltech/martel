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

### Kurucu ekip (10 kişi): yeni proje ve iş kurma

| Ajan | Rol |
|---|---|
| `genel-mudur` | Brief, **iş dağılımı** (`gorev-dagilimi.md`), tutarlılık denetimi, `IS-PLANI.md` |
| `pazar-arastirmaci` | Pazar büyüklüğü, rakipler, hedef müşteri, doğrulama deneyleri |
| `is-modeli-stratejisti` | Değer önerisi, iş modeli kanvası, gelir modeli, fiyat, birim ekonomisi |
| `urun-yoneticisi` | MVP kapsamı, kullanıcı hikâyeleri, metrikler, yol haritası |
| `teknik-mimar` | Teknoloji ve mimari, maliyet, çalışan proje iskeleti (`proje/`) |
| `marka-tasarimci` | İsim, marka kimliği, SVG logo |
| `pazarlama-uzmani` | Konumlandırma, kanallar, lansman, 90 günlük içerik takvimi |
| `satis-is-gelistirme` | İlk 10 müşteri, satış süreci, ortaklıklar, operasyon |
| `finans-uzmani` | Kuruluş bütçesi, 12/36 aylık projeksiyon, başabaş, finansman |
| `hukuk-uyum` | Şirket türü, kuruluş, vergi, KVKK, marka tescili, sözleşmeler |

Akış: `/yeni-is [iş fikri]` (`.claude/skills/yeni-is/SKILL.md`). Çıktılar `isler/NNN-ad/`, liste `isler/ARSIV.md`.
Hukuki ve mali çıktılar ön hazırlıktır; avukat ve mali müşavirle doğrulanmalıdır.

## Yapı

- `motor/`: `cizim.js` (çizim), `render.js` (video), `muzik.py` (müzik/efekt/zamanlama), `yz.py` (Imagen/Veo), `birlestir.sh`, `dogrula.js`. Biçim: `motor/SENARYO.md`.
- `bolumler/NNN-ad/`: `hikaye.md`, `senaryo.json`, `zamanlama.json`, `youtube.md`, `gorseller/`; üretilenler `cikti/` (git'e girmez).
- `varliklar/arkaplanlar/`: yapay zekâ mekân kütüphanesi (bölümler arasında tekrar kullanılır).
- `bolumler/ARSIV.md`: bölümler, kalıcı karakterler, mekân kütüphanesi.
- İlk iş: `bash kurulum.sh`. Yapay zekâ için ortamda `generativelanguage.googleapis.com` ağ sırrı (`x-goog-api-key`) gerekir.

## Kurallar

- Videoda konuşma ve yazı/harf/rakam yok.
- Videolar YouTube'a **otomatik yüklenmez**; kanal sahibi kontrol edip yükler.
- İçerik özgün; var olan çizgi film/marka karakterleri kullanılmaz. Çocuk güvenliği: şiddet, korkutucu öğe, tehlikeli davranış yok.
- Yapay zekâ ücretlidir: bölüm başına en fazla 3-4 yeni mekân ve 2 klip; kütüphanedeki mekânları tercih et.
