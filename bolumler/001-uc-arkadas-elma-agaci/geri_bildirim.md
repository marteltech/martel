# Geri bildirim: Bölüm 1, Üç Arkadaş ve Elma Ağacı

Kontrol tarihi: 2026-12-14. Yapım sorumlusu.

Teknik ölçümlerde sorun yok (3:17, 1920x1080, h264+aac, -16.1 LUFS, kapak 1280x720, altyazı anlatımla birebir).
Hikâye ve dil onaylı. Videoyu yayından tutan **tek** sorun aşağıdaki 1. madde.

## Zorunlu

### 1. Animatör: Sahne 4 (sn ~47-61): "kocaman elma" görünmüyor
Anlatım "Bir elma kopardı, kucağına aldı. Ama elma kocamandı, Fındık ise minicik. Elmayı bir türlü taşıyamadı."
diyor, ama ekranda Fındık dalda elmasız titriyor. Bu an, Fındık'ın "eksiğini" gösteren ve dersin dayandığı üç
kurulum anından biri; görselde olmayınca çocuk Fındık'ın neden zorlandığını göremiyor (titre de korku gibi okunuyor).

Nesneyi karaktere bağlamaya gerek yok: Fındık 0.5'ten sonra dalda (x=0.53, y=0.38) sabit duruyor, bu yüzden
aynı noktaya sonradan beliren büyük bir elma yeterli. `senaryo.json` sahne 4 `nesneler` listesine ekleyin:

```json
{"tur": "elma", "x": 0.53, "derinlik": 0.1, "y": 0.36, "olcek": 1.8, "katman": "on", "gorun": 0.42}
```

- `gorun` 0.42 ≈ "Bir elma kopardı" (sn ~52). Elma Fındık'ın gövdesinin önünde, kafasından büyük görünmeli
  (yüzünü kapatmasın; gerekirse y'yi 0.30-0.34 arası ayarlayın).
- İsteğe bağlı: `titre` yerine/yanında `ifade: "uzgun"` 0.85'te; titreme ağırlıktan zorlanma gibi okunur, sorun değil.
- Sahne 5'in başında (Fındık iner) elma görünmesin diye ek bir şey gerekmez; nesne sahneye özel.

Değişiklikten sonra yalnızca videoyu ve kapağı yeniden üretin; anlatım/altyazı değişmiyor.

## Kabul edildi (düzeltme gerekmez)

- **Sahne 9 (sn ~122-124), kirpi dönerken elmaların yerinde kalması:** Kirpi neredeyse simetrik ve elmalar sırtın
  iki yanında; karelerde fark edilmiyor. Komik an çalışıyor. Sorun değil.
- Sahne 5 "ağacın altına oturdu": kimse oturmuyor, ama üzgün ifadeler anlatımı taşıyor. Kabul.
- Sahne 8: Dikencik elmaları sepete "yuvarlamıyor", sadece yürüyor. Kabul; ileride `yuvarla` hareketi motora eklenebilir.
- Sahne 10: Bal sepeti "kucaklamıyor", yanında kollarını kaldırıyor; sepette yalnız iki elma var. Kabul.
  (Fırsat olursa sepet üstüne 3-4 elma daha eklemek "dolu sepet" hissini güçlendirir; zorunlu değil.)

## Hikâye Yazarı

Düzeltme yok. Dil yaşa uygun, ders net, tekrarlanan sözler iyi çalışıyor, yazım doğru.

## Çözüldü (2026-12-14, ikinci kontrol)

- **Sahne 4:** Elma eklendi (`gorun` 0.47). sn ~54'ten itibaren Fındık dalda, kafasından büyük kırmızı elmayı gövdesinin önünde tutuyor; yüzü açık. sn 50'de (dala çıkmadan önce) elma yok. Çözüldü.
- **Sahne 10:** Sepette artık 6 elma var, "dolu sepet" net okunuyor; Bal ile çakışma yok. Çözüldü.
- Teknik yeniden ölçüm: 3:17 (197,17 sn), 1920x1080, h264+aac, -16,1 LUFS, 40.881.845 bayt. Kapak 1280x720, temiz.
- Bölüm **ONAYLANDI**; youtube.md ve ARSIV.md güncellendi.
