# Üşüyen Ay / The Chilly Moon

**Bölüm:** 2 · **Süre:** 2 dk 12 sn · **Teknik:** 3B kukla animasyonu (Blender Cycles; keçe, kil, karton ve pamuk dünyası)
**Ders:** En sevdiğin şeyi paylaşınca ısınan yalnızca karşındaki değildir. (şefkat, paylaşmak)
**Anlatım:** Konuşmasız ve yazısız. Beş yaş mantığı: karton kutu roket olur, battaniye pelerin olur, sarılınca battaniye büyür.
**Gizli motif:** Ada'nın odasındaki pastel boya resimleri (balina, donut, kutu roket, Ay) filmde gerçeğe dönüşür.

## Karakterler

| Ad (TR / EN) | Görünüş | Kişilik |
|---|---|---|
| Ada | Kıvırcık topuzlu, yeşil yıldızlı pijama | Meraklı, çözüm bulan, yufka yürekli |
| Pofuduk / Fluff | Krem peluş tavşan | Sessiz yol arkadaşı |
| Ay Dede / Grandpa Moon | Kilden, kırmızı burunlu, kar başlıklı | Üşümüş, nazik, uykulu |
| Gök Balinası / Sky Whale | Lacivert keçe, sırtında ışıklı köy | Bulut denizinde yüzer |

## Sahneler (1 ölçü = 2 sn)

1. **oda** (10 sn): Ada uyuyamaz; penceredeki Ay titriyordur.
2. **hapsu** (10): Ay kollarına sarılır, hapşırır; bütün yıldızlar söner.
3. **fikir** (10): Ada battaniyesine bakar, gözleri parlar; battaniye pelerin olur.
4. **kutu** (12): Karton kutudan kanat ve pervane çıkar; pencereden uçarlar.
5. **bulutlar** (10): Pamuk bulut denizi.
6. **balina** (14): Sırtında köy taşıyan balina bulutlardan yükselir, yıldız fışkırtır.
7. **seker** (12): Dev donutun deliğinden geçiş; kamera da geçer.
8. **varis** (12): Battaniye Ay'ın alnında minicik kalır. İkisi de üzülür.
9. **saril** (14): Ada sarılır; battaniye büyüyüp Ay'ı sarar. Buzlar erir, yıldızlar tek tek yanar.
10. **uyku** (12): Ay esner ve uyur; Ada el sallayıp döner.
11. **donus** (16): Ada battaniyesiz uyurken bir yıldız gelir, yıldızlı bir battaniyeye dönüşür. Pencerede Ay uyur.

## Müzik

Özgün ninni (Fa majör, 3/4), gerçek çalgı kayıtlarıyla küçük orkestra. Müzik kutusuyla başlar, hapşırıkta minöre döner, uçuşta ve sarılmada bütün orkestra açılır, sonda yine müzik kutusu.
Karakterler çalgılarla konuşur: Ada = flüt, Ay Dede = fagot (hapşırık ve esneme: trombon), Gök Balinası = çello + korno, yıldızlar = çelesta + arp.

## Yeniden üretim (ücretsiz, internet servisi kullanmaz)

```bash
python3 -m venv /opt/b3d && /opt/b3d/bin/pip install bpy scipy pillow
bash motor/b3d/cek_hepsi.sh bolumler/002-usuyen-ay
apt-get install -y fluidsynth musescore-general-soundfont-lossless   # çalgı kütüphanesi (MIT/CC0)
/opt/b3d/bin/python bolumler/002-usuyen-ay/ses.py
python3 motor/b3d/kurgu.py bolumler/002-usuyen-ay --kapak bulutlar:50   # yalnızca sesi yenilemek için: --ses
```
