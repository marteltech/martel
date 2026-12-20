---
name: portfoy
description: Kullanıcının portföyünü (finans/portfoy.csv) güncel fiyatlarla değerler; kâr/zarar, dağılım, risk, yoğunlaşma ve çeşitlendirme yorumu verir. Varlık ekleme/çıkarma da yapar. "Portföyüm", "portföy durumu", "hisse ekle", /portfoy için kullanılır. Argüman: boş (rapor), "ekle SEMBOL ADET MALİYET", "sil SEMBOL" ya da para birimi (USD/EUR).
---

# Portföy takibi

Dosya: `finans/portfoy.csv` (git'e girmez; kişisel). Sütunlar: `sembol,adet,maliyet,para`. Yoksa `finans/portfoy.ornek.csv`'yi kopyalamayı öner,
kullanıcının gerçek varlıklarını sor; örnek veriyi gerçekmiş gibi raporlama.

## Argümanlar

- **ekle SEMBOL ADET MALİYET [PARA]**: Aynı sembol varsa ağırlıklı ortalama maliyetle birleştir (yeni maliyet = toplam tutar / toplam adet).
- **sil SEMBOL [ADET]**: Adet verilmezse satırı kaldır; verilirse adedi düş (maliyet değişmez).
- **boş / USD / EUR**: rapor.

## Rapor

```bash
python3 finans/finans.py portfoy --para TRY
python3 finans/finans.py karsilastir <portföydeki semboller> --sure 1y
```

Sonra yorumla:
1. Toplam değer, K/Z, en çok kazandıran/kaybettiren.
2. Dağılım: varlık sınıfı (BIST hisse, yabancı hisse, emtia, kripto, döviz) ve para birimi bazında yüzdeler.
3. Risk: oynaklık, maks. düşüş, yüksek korelasyonlu çiftler (> 0,8), tek varlık > %35 yoğunlaşma.
4. Çeşitlendirme gözlemleri (tavsiye değil, genel ilkeler).
5. Son satır: *Bilgi amaçlıdır, yatırım tavsiyesi değildir.*
