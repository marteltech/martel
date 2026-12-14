# Çocuk Animasyon Stüdyosu

3-7 yaş arası çocuklar için Türkçe, 2-5 dakikalık animasyonlu hikâyeler üreten bir YouTube kanalı.
Her bölüm programla çizilir (SVG → Chromium → ffmpeg), Piper ile Türkçe seslendirilir, müziği her bölüm için üretilir (telifsiz).

## Ekip (`.claude/agents/`)

| Ajan | Rol |
|---|---|
| `hikaye-yazari` | Özgün hikâyeyi ve `senaryo.json`'u yazar |
| `animator` | Yerleşim/hareketleri iyileştirir, seslendirme + video + kapak üretir, gerekirse motoru genişletir |
| `yapim-sorumlusu` | Kalite kontrol, YouTube paketi (`youtube.md`), arşiv; onaylar ya da geri gönderir |

Tüm akış: `/yeni-bolum [konu]` (`.claude/skills/yeni-bolum/SKILL.md`).

## Yapı

- `motor/`: çizim (`cizim.js`), render (`render.js`), seslendirme+müzik (`seslendir.py`), birleştirme (`birlestir.sh`), doğrulama (`dogrula.js`). Senaryo biçimi: `motor/SENARYO.md`.
- `bolumler/NNN-ad/`: `hikaye.md`, `senaryo.json`, `zamanlama.json`, `youtube.md`; üretilen dosyalar `cikti/` altında (git'e girmez).
- `bolumler/ARSIV.md`: yayınlanan bölümler ve kalıcı karakterler.
- İlk iş: `bash kurulum.sh`.

## Kurallar

- Videolar YouTube'a **otomatik yüklenmez**; kanal sahibi kontrol edip yükler.
- İçerik özgün olmalı: var olan çizgi film/marka karakterleri kullanılmaz.
- Çocuk güvenliği: şiddet, korkutucu öğe, tehlikeli davranış yok.
