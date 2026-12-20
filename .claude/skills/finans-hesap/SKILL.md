---
name: finans-hesap
description: Kişisel finans hesaplayıcıları — bileşik faiz ve düzenli birikim, kredi taksiti ve ödeme planı (KKDF/BSMV dahil), vadeli mevduat net getirisi (stopaj), enflasyondan arındırılmış reel getiri, hedef birikim için aylık tutar. "Kredi hesapla", "mevduat faizi", "faiz getirisi", "reel getiri", /finans-hesap için kullanılır.
---

# Finans hesaplayıcıları

Kullanıcının isteğini uygun alt komuta çevir; eksik zorunlu değeri sor. Güncel oranlar (mevduat faizi, stopaj, KKDF/BSMV, enflasyon)
gerekiyorsa WebSearch ile kontrol et ve kullandığın değeri belirt.

| İstek | Komut |
|---|---|
| Bileşik faiz / birikim | `python3 finans/finans.py hesap faiz --anapara 100000 --oran 40 --yil 5 [--katki 5000 --siklik 12]` |
| Kredi taksiti | `python3 finans/finans.py hesap kredi --tutar 200000 --oran 3.5 --vade 24 [--kkdf 15 --bsmv 15] [--tablo]` (konut: `--kkdf 0 --bsmv 0`) |
| Vadeli mevduat | `python3 finans/finans.py hesap mevduat --tutar 500000 --oran 45 --gun 32 [--stopaj 15]` |
| Reel getiri | `python3 finans/finans.py hesap reel --nominal 45 --enflasyon 35 [--tutar 100000]` |
| Hedef birikim | `python3 finans/finans.py hesap hedef --hedef 1000000 --yil 3 --oran 30 [--mevcut 100000]` |

Sonucu sade Türkçe ile özetle; kredi için toplam maliyeti, mevduat için enflasyona göre reel durumu da söyle.
Kısa bir not ekle: *Hesaplar yaklaşıktır; bankanızın kesin koşullarını kontrol edin.*
