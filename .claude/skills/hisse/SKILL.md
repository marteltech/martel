---
name: hisse
description: Bir hisse senedi, endeks, döviz, emtia ya da kripto varlığın teknik analizini ve güncel haber/temel görünüm özetini çıkarır. "THYAO'yu analiz et", "AAPL nasıl", "hisse analizi", /hisse için kullanılır. Argüman: sembol (BIST için THYAO veya THYAO.IS) ve isteğe bağlı süre (1y, 2y, 5y).
---

# Hisse / varlık analizi

Argüman: `SEMBOL [SÜRE]`. BIST hisselerinde `.IS` eki yoksa ekle (THYAO → THYAO.IS). Takma adlar: BIST100, SP500, NASDAQ, USDTRY, EURTRY, ALTIN, BRENT, BTC, ETH.

## 1. Teknik veri

```bash
python3 finans/finans.py analiz SEMBOL --sure 1y --json
```

Hata verirse (ağ izni yoksa) kullanıcıdan CSV iste ya da `--csv dosya.csv` ile çalış; veri uydurma.

## 2. Temel görünüm ve haberler

WebSearch ile (sorgular aynı turda): son 1 ay önemli haberler, son çeyrek bilanço (gelir, net kâr, büyüme), F/K, PD/DD, temettü,
analist hedef fiyat. BIST için KAP bildirimlerine bak. Her bilginin kaynağını ve tarihini yaz; bulunamayanı "bulunamadı" diye belirt.

## 3. Rapor (Türkçe, kısa)

1. **Özet** — 2-3 cümle: fiyat, trend, teknik görünüm.
2. **Getiri ve risk** — dönem getirileri, yıllık oynaklık, maksimum düşüş (tablo).
3. **Teknik göstergeler** — SMA20/50/200, RSI, MACD, Bollinger; destek ≈ son dip/SMA, direnç ≈ son tepe/üst bant.
4. **Temel görünüm** — çarpanlar, bilanço, haberler (kaynaklı).
5. **Riskler ve izlenecekler** — 3 madde.
6. Son satır: *Bilgi amaçlıdır, yatırım tavsiyesi değildir.*

"Al/sat" emri verme; senaryoları (olumlu/olumsuz) koşullarıyla anlat.
