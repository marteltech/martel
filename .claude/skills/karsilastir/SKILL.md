---
name: karsilastir
description: İki ya da daha çok hisse, endeks, döviz, altın veya kriptoyu getiri, oynaklık, Sharpe oranı, maksimum düşüş ve korelasyonla karşılaştırır. "X mi Y mi", "altın ile borsayı karşılaştır", /karsilastir için kullanılır. Argüman: semboller ve isteğe bağlı süre.
---

# Varlık karşılaştırma

```bash
python3 finans/finans.py karsilastir S1 S2 ... --sure 1y --risksiz 0.0
```

- BIST sembollerine `.IS` ekle. Takma adlar: BIST100, SP500, NASDAQ, USDTRY, ALTIN, BTC...
- **Para birimi tuzağı:** TL ve USD varlıklar karşılaştırılıyorsa uyar; TL bazlı getirinin büyük kısmı kur etkisi olabilir.
  Gerekirse USDTRY'yi de listeye ekleyip dolar bazlı yorum yap.
- Risksiz oran için uygun para biriminin güncel politika/hazine faizini WebSearch ile bul ve `--risksiz` olarak ver (TL için yüksek olduğunu unutma).

Rapor: tablo + 3-5 madde yorum (hangisi daha yüksek getiri/risk, risk başına getiri, birlikte tutmanın çeşitlendirmeye katkısı).
Son satır: *Bilgi amaçlıdır, yatırım tavsiyesi değildir.*
