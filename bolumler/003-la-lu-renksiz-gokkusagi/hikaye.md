# La & Lu ve Renksiz Gökkuşağı / La & Lu and the Colorless Rainbow

**Dizi:** La & Lu – Little Explorers (`"seri": "lalu"`), bölüm 2 (kanal bölüm no 3)
**Kavram:** Renkler: kırmızı, sarı, mavi (ana renkler) + sürpriz: karışımla turuncu, yeşil, mor
**Ders:** Kırmızı, sarı ve mavi ana renklerdir. Onları etrafımızda bulabilir, karıştırarak turuncu, yeşil ve mor yapabiliriz.
**Anlatım:** Konuşma, anlatıcı, mırıltı ve yazı yok (`"mirilti": false`). Hikâyeyi hareketler, yüz ifadeleri, düşünce balonları, renk değişimleri ve müzik anlatır.
**Stil:** `"stil": "klasik"` (mürekkep kontur, cel boyama, esneme-büzülme, şaşırma take'leri, şakşak düşmeler).
**Hedef süre:** 7 dk (`"hedef_dk": 7`). 23 sahne, 413 sn sahne süresi, doğrulayıcı tahmini 7.1 dk.

## Kısa özet

Çayırdaki gökkuşağının renkleri solmuş, gri. Gökkuşağının şeritleri birer birer ışıldar ve La ile Lu'ya hangi rengi bulmaları gerektiğini gösterir.
Kırmızı (ağacın tepesindeki elma), sarı (kocaman sarı çiçek) ve mavi (mavi kelebeğin götürdüğü mavi çiçekler) bulunup gökkuşağına getirildikçe şeritler renklenir.
Ama üç şerit hâlâ gri kalır. La'nın fikri: iki rengin damlası birleşince yeni renk olur. Kırmızı + sarı = turuncu, sarı + mavi = yeşil, kırmızı + mavi = mor
(Lu'nun şapkası gibi!). Gökkuşağı tamamlanır; renk oyunu, dans ve gün batımında el sallama.

## Tekrarlanan yapı (tekrar = öğrenme)

Her ana renk için aynı dört adım, aynı müzik ve aynı jestler:

1. **Şerit ışıldar** (`gizemli`, çayır). Gri gökkuşağında aranan rengin şeridi parlar (`parla`). La: `ampul` + `zipla` + `sihir`, sonra rengin balonu (elma / güneş / göl) ve şeridi gösterir (`isaret_et`). Lu aynı balonla `evet` der ve zıplar; ikisi koşarak çıkar.
2. **Lu'nun aceleci hatası** (`komik`). Lu yanlış renkte bir şey kapar. La rengin balonuyla `hayir` der, `boing`; Lu'nun şaşırma take'i (`ifade: saskin` + `unlem`), şakşak düşme (`dus`), sonunda ikisi güler.
3. **Doğru rengi bulmak** (`heyecanli`). La'nın `ampul`ü + `sihir` + `vurgu`; doğru renkteki nesne bulunur, alınır (`kaybol` + `tasi`), Lu kollarını açar ve zıplar.
4. **Şerit renklenir** (`kutlama`, çayır). Nesne havaya kaldırılır (`kollar_yukari`), şerit "pop" ile renklenir (`renk_an` + `sihir` + `alkis`), nesne çimene konur; iki kez zıplama ve dans.

| Tur | Renk | Lu'nun yanlışı | Doğru nesne | Kim alır / getirir |
|---|---|---|---|---|
| 1 | Kırmızı | Yerdeki yeşil elma (take) | Ağacın tepesindeki kırmızı elma: Lu zıplar, yetişemez, düşer; La uzun boynuyla uzanır | La |
| 2 | Sarı | Mor çiçek (şapkası gibi), onunla dönüp düşer | Çalının yanındaki kocaman sarı çiçek | Lu |
| 3 | Mavi | Turuncu kelebeği kovalar, ayağı takılıp düşer | Gölden çıkan mavi kelebeği kovalarlar; kelebek mavi çiçeklere konar | Lu |

**Sürpriz (karışım, aynı yapı 3 kez):** iki renk damlası belirir → havada birleşir → yeni renk damlası (`sihir` + `vurgu`) → şerit renklenir (`sihir` + `alkis`).
Fikir sırayla La'dan, Lu'dan, ikisinden birlikte gelir (Lu da öğrenmiştir).

| Karışım | Damlalar | Sonuç |
|---|---|---|
| 18 | kırmızı + sarı | turuncu |
| 19 | sarı + mavi | yeşil |
| 20 | kırmızı + mavi | mor |

**Tekrar oyunu (sahne 21):** elma balonu → kırmızı şerit, güneş balonu → sarı şerit, göl balonu → mavi şerit; her biri `zil` + `evet`.
Çimendeki üç nesne (kırmızı elma, sarı çiçek, mavi çiçek) sahne 7'den itibaren yan yana birikir ve kavramı sürekli görünür tutar.

## Karakterler (kılavuzdaki JSON, aynen)

| Ad | Tür | Kişilik | Bu bölümdeki rolü |
|---|---|---|---|
| La | zürafa | Meraklı, düşünceli, nazik | Şeridin rengini düşünür (balon), yol gösterir; 1. turda uzun boynuyla yüksekteki elmaya uzanır; karışım fikrini bulur. |
| Lu | flamingo | Enerjik, komik, aceleci | Yanlış renkleri kapar (3 komik hata, 3 şakşak düşme); sarı ve mavi çiçeği o getirir; ikinci karışımı kendisi bulur; mor onun şapkasının rengi. |

```json
"la": { "tur": "zurafa",   "ad": "La", "ad_en": "La", "aksesuar": ["atki", "canta"], "aksesuar_renk": "#e53935", "canta_renk": "#2f78c4" },
"lu": { "tur": "flamingo", "ad": "Lu", "ad_en": "Lu", "aksesuar": ["sapka"], "aksesuar_renk": "#8e44c9" }
```

## Mekânlar (4 arkaplan + zaman birleşimi; boyalı dekor her birine bir kez)

1. **Gökkuşağı çayırı** (`cayir`, gündüz; sahne 1-4, 7-8, 11-12, 16-22). Kütüphanedeki 002 tarifi aynen:
   "a wide sunny meadow with soft green grass, scattered wildflowers, a few round bushes and gentle rolling hills under a bright blue sky, open grassy space in the middle foreground"
2. **Gökkuşağı çayırı, akşam** (`cayir`, akşam; sahne 23). Aynı tarif.
3. **Elma bahçesi** (`bahce`, gündüz; sahne 5-6, 9-10). Kütüphanedeki 001 tarifi aynen:
   "a sunny autumn orchard meadow with soft green grass, a small wooden fence, a few distant apple trees and gentle rolling hills, open grassy space in the middle foreground"
4. **Orman açıklığı** (`orman`, gündüz; sahne 13-15). Yeni tarif (göl vektör `gol` nesnesi olarak ayrı çizilir, tarifte su yok):
   "a bright sunny forest clearing with tall leafy green trees, ferns, soft moss and dappled sunlight, open grassy space in the middle foreground"

Klip yok: dizinin sabit açılış ve kapanış kartı kullanılıyor.

## Müzik planı (duygu eğrisi)

| Sahne | Müzik | Duygu / an |
|---|---|---|
| 1-2 | neşeli | Tanışma, el sallama, sarılma |
| 3 | gizemli | Gökkuşağı gri! (davul, vurgu, iki şaşırma take'i) |
| 4 / 8 / 12 | gizemli | Şerit ışıldar: aranan renk (aynı ipucu: parilti + sihir + zil) |
| 5 / 9 / 13 | komik | Lu'nun yanlış rengi (boing, vurgu, take, düşme) |
| 6 / 10 / 14-15 | heyecanlı | Doğru rengi bulma; 14 mavi kelebek kovalamacası (pizzicato) |
| 7 / 11 / 16 | kutlama | Şerit "pop" ile renklenir (sihir, alkış), dans |
| 17 | üzgün | Üç şerit hâlâ gri (kısa zorluk, ağlama yok) |
| 18-20 | heyecanlı | Renk karışımı: turuncu, yeşil, mor (sihir, vurgu, alkış) |
| 21 | neşeli | Renk oyunu (tekrar) |
| 22 | kutlama | Rengârenk gökkuşağında dans partisi |
| 23 | sakin | Gün batımı, sarılma, el sallama |
| Kapanış kartı | kutlama | |

## Sahneler

1. **Çayır (16 sn, neşeli).** Arkada gri gökkuşağı. La soldan yürür, güneş balonu, evet, güler.
2. **Çayır (16 sn, neşeli).** Lu zıplayarak gelir; el sallaşırlar, sarılırlar (kalp), Lu dans eder.
3. **Gri gökkuşağı (18 sn, gizemli).** İkisi ayrılıp gökkuşağına döner; iki şaşırma take'i (ünlem, vurgu). Lu gökkuşağını düşler ve üzülür (üzgün balonu); La şeridi gösterir, soru balonu.
4. **Tur 1 ipucu (16 sn, gizemli).** Kırmızı şerit ışıldar. La: ampul + zıplama + sihir, elma balonu, gösterir. Lu: elma balonu, evet, zıplama. Sola koşarlar.
5. **Tur 1 hata (18 sn, komik).** Bahçe. Lu sağdan koşup yeşil elmayı kapar, gururla kaldırır. La elma balonu + hayır (boing). Lu'nun take'i, soru balonu, ikisi güler.
6. **Tur 1 bulma (20 sn, heyecanlı).** La'nın ampulü, ağacın tepesindeki kırmızı elmayı gösterir. Lu üç kez zıplar, yetişemez, şakşak düşer (yıldızlar). La ağacın altına yürür, uzanıp kırmızı elmayı alır (pırıltı); Lu sevinçle zıplar.
7. **Tur 1 renklenme (18 sn, kutlama).** La elmayı gökkuşağına doğru kaldırır; kırmızı şerit "pop" (sihir, alkış). Elma çimene konur. Zıplama, dans.
8. **Tur 2 ipucu (15 sn, gizemli).** Sarı şerit ışıldar. La: ampul, güneş balonu, gösterir. Lu: güneş balonu, evet, zıplama. Sola koşarlar.
9. **Tur 2 hata (18 sn, komik).** Lu mor çiçeği koparır, onunla döne döne dans eder. La güneş balonu + hayır. Lu'nun take'i, sendeleyip şakşak düşer; ikisi güler.
10. **Tur 2 bulma (18 sn, heyecanlı).** La'nın ampulü: çalının yanında kocaman sarı çiçek. La gösterir (güneş balonu); Lu koşup çiçeği alır, kollarını açar, zıplar; La evet.
11. **Tur 2 renklenme (18 sn, kutlama).** Lu sarı çiçeği kaldırır; sarı şerit "pop". Çiçek elmanın yanına konur. Zıplama, dans.
12. **Tur 3 ipucu (15 sn, gizemli).** Mavi şerit ışıldar. La: ampul, göl balonu, gösterir. Lu: göl balonu, evet, zıplama. Sağa, ormana koşarlar.
13. **Tur 3 hata (20 sn, komik).** Orman gölü. Lu turuncu kelebeği sağa sola kovalar, şakşak düşer. La güler, sonra göl balonu + hayır, gölü gösterir. Lu'nun take'i, gülme.
14. **Tur 3 kovalamaca (20 sn, heyecanlı).** Gölün üstünde pırıltıyla mavi kelebek belirir (sihir, La'nın take'i, ampul). İkisi kelebeği sağa, sonra sola kovalar; nefes nefese gülerler.
15. **Tur 3 bulma (16 sn, heyecanlı).** Kelebek kıyıdaki mavi çiçeklere konar. La'nın ampulü, gösterir. Lu koşup bir mavi çiçek alır (su sıçraması), kollarını açar, zıplar; La evet.
16. **Tur 3 renklenme (18 sn, kutlama).** Sağdan gelirler. Lu mavi çiçeği kaldırır; mavi şerit "pop". Çiçek diğerlerinin yanına konur. Zıplama, dans.
17. **Zorluk (15 sn, üzgün).** Lu dansı keser: üç şerit hâlâ gri (take, ünlem). Üzgün balonu, kısa titreme; La şeritleri gösterir, soru balonu.
18. **Karışım 1 (20 sn, heyecanlı).** La'nın ampulü. Kollarını şeritlere kaldırır; kırmızı ve sarı damla belirir, birleşir, turuncu olur; turuncu şerit renklenir. Lu'nun take'i, zıplama.
19. **Karışım 2 (18 sn, heyecanlı).** Bu kez Lu'nun ampulü. Sarı + mavi = yeşil; yeşil şerit renklenir. La şaşırır, evet der; ikisi güler, Lu dans eder.
20. **Karışım 3 (18 sn, heyecanlı).** İkisi birlikte kollarını kaldırır. Kırmızı + mavi = mor (Lu'nun şapkasının rengi); gökkuşağı tamamlanır. Sarılma, kalp. (Kapak anı: `kapak_sahne 19`, `kapak_an 0.9`.)
21. **Renk oyunu (20 sn, neşeli).** Elma balonu → kırmızı şerit, güneş balonu → sarı şerit, göl balonu → mavi şerit; her birinde zil ve evet.
22. **Dans partisi (20 sn, kutlama).** Rengârenk gökkuşağı, yıldızlar, mavi kelebek; dans, zıplama, kollar yukarı, kahkaha.
23. **Gün batımı (22 sn, sakin).** Yan yana gelip sarılırlar (kalp balonları), izleyiciye el sallarlar.

## Animatöre notlar

**1. Gökkuşağı durumu (motor eklemesi gerekiyor, hikâyenin merkezi).** `gokkusagi` şu an hep tam renkli çiziliyor ve `nesneHazirla` ek alanları geçirmiyor.
Senaryoda şu yeni alanlar kullanıldı (doğrulayıcı geçiyor, motor şimdilik yok sayıyor):

- `"solgun": true`: şeritler gri/soluk (ör. `#c9c9c9`-`#b0b0b0` tonları, hafif şeffaf) çizilir; `"solgun": false` ya da alan yoksa tam renkli (mevcut davranış).
- `"renkli": ["kirmizi", "sari", ...]`: solgun gökkuşağında baştan renkli olan şeritler. Şerit adları sırasıyla `kirmizi, turuncu, sari, yesil, mavi, mor` (mevcut renk dizisi `#ef5350, #ffa726, #ffee58, #66bb6a, #42a5f5, #7e57c2`).
- `"renk_an": {"mavi": 0.42}`: şerit sahnenin o anında griden renge "pop" ile geçer (soldan sağa boyanma ya da pırıltılı dolma; `sekil_kapisi.dolu_an` gibi). Aynı ana senaryoda `sihir` efekti var.
- `"parla": "sari"`: o şerit nabız gibi ışıldar (sıradaki görev; `sekil_kapisi.parla` gibi). `renk_an` gelince parlama bitebilir.
- Süreklilik: 1-6 hepsi gri · 7 kırmızı dolar · 8-10 `renkli [kirmizi]` · 11 sarı dolar · 12-15 `[kirmizi, sari]` · 16 mavi dolar · 17 `[kirmizi, sari, mavi]` · 18 turuncu · 19 yeşil · 20 mor · 21-23 `solgun: false` (tam renkli).
- Yerleşim: `x 0.5`, `derinlik 0.9`, `olcek 1.6` (002'deki gibi; ekranın yaklaşık 0.29-0.71 aralığı). Gri gökkuşağı arka planda yine net görünmeli ki çocuk "renkleri yok" farkını anlasın; sahne 3'te kamera ona yakınlaşıyor.

**2. Renk damlaları (karışım, sahne 18-20).** Şimdilik `daire` (`yuz: false`, `yuzer: true`, `renk`, `y 0.3`, `derinlik 0.5`) + `gorun`/`kaybol` ile yapıldı: iki damla belirir (0.20-0.24), birleşme anında kaybolur (0.46-0.5), aynı anda ortada yeni renkte damla belirir, şerit dolunca (0.62-0.66) o da kaybolur.
Daha iyi okunması için: iki damlanın birbirine doğru süzülüp birleşmesi (konum animasyonu) ve damla biçimi (boya damlası) güzel olur; istenirse `boya_damlasi` nesnesi (`renk`) eklenebilir. Damlalar gökkuşağının önünde, karakterlerin başı hizasında net görünmeli.

**3. Renkli taşıma ve balonlar.** `tasi` için `renk` alanı kullanıldı (`elma` yeşil/kırmızı, `cicek` mor/sarı/mavi); motor bunu destekliyor. Balonlar renk almadığı için renk ipuçları doğası gereği renkli nesnelerle verildi: kırmızı = `elma`, sarı = `gunes`, mavi = `gol`. İstenirse balon hareketine `renk` desteği (ör. balonda o renkte boya lekesi) eklenebilir; senaryoyu değiştirmeye gerek yok.

**4. Çimendeki üç nesne.** Kırmızı elma `x 0.42`, sarı çiçek `x 0.5`, mavi çiçek `x 0.58`, `derinlik 0.25` (karakterlerin arkasında, gökkuşağının altında). 7, 11, 16'da `gorun 0.46` ile taşıyanın elinden (`tasi` 0.46'da biter) çimene geçer; sonraki çayır sahnelerinde kalır.

**5. Düşmeler (`dus`) ve kenar payı.** Önizlemede kontrol edildi:
- Sahne 6: Lu `x 0.5`, sağa bakar, sola (~0.25) düşer; La sağda 0.82 → 0.68. Kırmızı elma `y 0.95`, ağaç `olcek 2.8`, `x 0.68`; La `kollar_yukari` 0.72-0.78, elma `kaybol 0.76` ile La'nın eline geçer. Lu'nun zıplaması (`yukseklik 0.4`) elmaya yetişmemeli.
- Sahne 9: Lu `x 0.46`, sağa döner (La'ya bakar), sola (~0.21) düşer.
- Sahne 13: Lu son koşuyla `x 0.6`'ya sağa koşar, sola (~0.35) düşer; La 0.18'de.

**6. Kelebekler.** `kelebek` nesnesi kendi yerinde sinüsle salınıyor. Sahne 14'teki kovalamaca iki mavi kelebekle yapıldı: ilki `x 0.62` (`gorun 0.08`, `kaybol 0.5`, `vuus`), ikincisi `x 0.3` (`gorun 0.52`); karakterler önce sağa sonra sola koşar. Kelebeğe hedefli uçuş (`x` animasyonu) eklenirse daha akıcı olur. Sahne 13'te turuncu kelebek Lu'nun koşu çizgisi (0.42-0.6) üstünde salınmalı.

**7. Mekân/zaman birleşimleri:** `cayir+gunduz`, `cayir+aksam`, `bahce+gunduz`, `orman+gunduz` (dört boyalı dekor). Orman yeni mekân; Imagen kullanılırsa `orman` kodu ve tarifi kütüphaneye eklenmeli. `bahce` tarifi 001'in elma bahçesi tarifiyle aynı (002'nin çiçek bahçesi değil).

**8. Kapak:** sahne 20 (`kapak_sahne 19`, `kapak_an 0.9`): tamamlanmış gökkuşağı önünde sarılma, kalp balonu.
