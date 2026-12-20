---
name: yeni-is
description: 10 kişilik kurucu ekiple (genel-mudur ve 9 uzman) bir iş fikrini baştan sona iş planına ve proje iskeletine dönüştürür. Genel müdür iş dağılımını yapar, uzmanlar dalgalar hâlinde paralel çalışır, genel müdür birleştirip onaylar. "Yeni iş", "iş kur", "yeni proje", "iş planı", "girişim" ya da /yeni-is için kullanılır. İsteğe bağlı argüman: iş fikri (verilmezse mevcut animasyon kanalını işe dönüştürme planı yapılır).
---

# Yeni iş / proje kurulumu

Sen kurucunun (kullanıcının) **koordinatörüsün**. İşi kendin yapmazsın; ajanları çağırır, aralarında bilgi taşır, sonucu denetlersin.
Ajanlar birbirini göremez: her çağrıda iş klasörünü, iş fikrini ve okuması gereken dosyaları açıkça ver.

## Ekip (10 kişi)

| # | Ajan | Dalga | Teslim |
|---|---|---|---|
| 1 | `genel-mudur` | 0 ve 4 | `brief.md`, `gorev-dagilimi.md`, `IS-PLANI.md` |
| 2 | `pazar-arastirmaci` | 1 | `pazar.md` |
| 3 | `hukuk-uyum` | 1 | `hukuk.md` |
| 4 | `marka-tasarimci` | 1 | `marka.md`, `marka/` |
| 5 | `is-modeli-stratejisti` | 2 | `is-modeli.md` |
| 6 | `urun-yoneticisi` | 2 | `urun.md` |
| 7 | `teknik-mimar` | 3 | `teknik.md`, `proje/` |
| 8 | `finans-uzmani` | 3 | `finans.md`, `finans.csv` |
| 9 | `pazarlama-uzmani` | 3 | `pazarlama.md` |
| 10 | `satis-is-gelistirme` | 3 | `satis.md` |

Genel müdür `gorev-dagilimi.md`'de dalgaları değiştirebilir; **onun dağılımına uy**.

## 0. Hazırlık

```bash
ls isler/
```

Sonraki iş numarasını bul (en büyük `NNN` + 1, üç haneli; ilk iş `001`). Klasörü `isler/NNN-gecici` ile aç.
İş fikri verilmediyse ve kullanıcıya sorabiliyorsan bir kez sor; soramıyorsan varsayılan konu:
"Bu depodaki konuşmasız çocuk animasyon kanalını sürdürülebilir bir işe dönüştürmek".

## 1. Dalga 0: İş dağılımı

`genel-mudur`'u **Görev A** ile çağır (iş klasörü, iş fikri, kullanıcının verdiği her bilgi: bütçe, zaman, ülke).
Dönüşte `brief.md` ve `gorev-dagilimi.md`'yi oku; klasörü işin kısa adıyla yeniden adlandır (ör. `001-cocuk-kanali`, Türkçe karaktersiz).
Genel müdür kurucunun vermesi gereken kritik bir karar bildirdiyse (ör. bütçe hiç bilinmiyor) ve kullanıcıya sorabiliyorsan sor; yoksa varsayımla devam et.

## 2. Dalgalar 1-3: Uzmanlar

Her dalgadaki ajanları **aynı mesajda paralel** çağır; bir sonraki dalgaya önceki dalga bitince geç.
Her ajana: iş klasörü, "önce `brief.md` ve `gorev-dagilimi.md`'yi oku", okuması gereken önceki dalga dosyaları.
Bir ajan dosyasını üretmeden dönerse bir kez yeniden çağır; yine olmazsa raporda belirt ve devam et.

## 3. Dalga 4: Birleştirme

`genel-mudur`'u **Görev B** ile çağır.

- **DÜZELTME GEREKLİ** derse: `geri-bildirim.md`'deki notları ilgili ajanlara ilet (paralel), sonra genel müdürü tekrar çağır.
  Fiyat ya da maliyet değiştiyse `finans-uzmani`'nı da yeniden çalıştır. **En fazla 2 düzeltme turu.**
- **ONAYLANDI** derse devam et.

## 4. Kaydet

`isler/NNN-ad/` içeriğini ve `isler/ARSIV.md`'yi commit edip push et. Mesaj: `İş NNN: <Ad>`.
Gizli bilgi (anahtar, parola, kişisel veri) commit edilmez; `proje/.env` varsa `.gitignore`'da olmalı.

## 5. Son rapor (Türkçe, kısa)

- İşin adı ve tek cümlelik tanımı; genel müdürün kararı (devam / pivot / dur)
- İş dağılımı özeti: kim ne yaptı (10 satırlık tablo)
- Kilit sayılar: hedef pazar, fiyat, 12. ay gelir hedefi, başabaş ayı, gereken sermaye
- İlk 30 günün en önemli 5 işi
- **Kurucunun vermesi gereken kararlar** ve avukat/mali müşavirle doğrulanması gerekenler
- Dosya yolları (`isler/NNN-ad/IS-PLANI.md` önce)
