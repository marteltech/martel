---
name: piyasa
description: Günlük piyasa özeti hazırlar — BIST100, ABD ve Avrupa endeksleri, dolar/euro/TL, altın, petrol, kripto ve günün önemli ekonomik gelişmeleri. "Piyasalar nasıl", "günlük bülten", "borsa özeti", /piyasa için kullanılır. İsteğe bağlı argüman: odak (ör. "bist", "abd", "kripto").
---

# Günlük piyasa bülteni

## 1. Fiyatlar

```bash
python3 finans/finans.py fiyat BIST100 BIST30 SP500 NASDAQ DAX USDTRY EURTRY ALTIN BRENT BTC
python3 finans/finans.py kur USD EUR GBP
```

Argümanda odak varsa listeyi ona göre daralt/genişlet (ör. "bist" → en büyük BIST hisseleri: THYAO.IS ASELS.IS GARAN.IS AKBNK.IS KCHOL.IS BIMAS.IS TUPRS.IS EREGL.IS).
Komut ağ hatası verirse WebSearch'teki güncel fiyatlarla devam et ve bunu belirt.

## 2. Gündem

WebSearch (aynı turda): bugünkü Borsa İstanbul kapanışı/öne çıkanlar, TCMB/Fed/ECB faiz kararı ve açıklamaları,
enflasyon/istihdam verileri, bu haftanın ekonomik takvimi. Kaynak ve tarih yaz.

## 3. Bülten

- Başlık: tarih.
- Tablo: varlık, son, 1G, 1H, YBB.
- "Öne çıkanlar": 3-5 madde (neden hareket etti, kaynaklı).
- "Takvim": önümüzdeki önemli veriler/kararlar.
- Son satır: *Bilgi amaçlıdır, yatırım tavsiyesi değildir.*

Kullanıcı isterse `finans/raporlar/YYYY-MM-DD-piyasa.md` dosyasına kaydet.
