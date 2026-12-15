# La & Lu ve Sihirli Şekil Kapısı / La & Lu and the Magic Shape Gate

**Dizi:** La & Lu – Little Explorers (`"seri": "lalu"`), bölüm 1 (kanal bölüm no 2)
**Kavram:** Daire, kare, üçgen: şekilleri tanıma ve eşleştirme
**Ders:** Her şeklin kendine özgü bir biçimi vardır: daire yuvarlaktır, karenin dört eşit kenarı, üçgenin üç köşesi vardır. Acele etmeden bakınca doğru şekli buluruz.
**Anlatım:** Konuşma, anlatıcı, mırıltı ve yazı yok (`"mirilti": false`). Hikâyeyi hareketler, yüz ifadeleri, düşünce balonlarındaki şekiller ve müzik anlatır.
**Hedef süre:** 7 dk (`"hedef_dk": 7`). 23 sahne, doğrulayıcı tahmini 7.0 dk.

## Tekrarlanan yapı (tekrar = öğrenme)

Her şekil için aynı dört adım, aynı müzik ve aynı jestlerle:

1. **Yuva ışıldar** (`gizemli`, `parla`, `parilti` + `zil`). La aranan şeklin balonuyla yuvayı gösterir, Lu aynı balonla `evet` deyip zıplar.
2. **Lu'nun aceleci hatası** (`komik`). Lu koşup gider, yanlış şekille döner. Şekil sığmaz: `hayir` + iki `boing`, şaşkınlık, soru balonu, ardından ikisi birlikte güler. Hata kısa ve neşelidir.
3. **Doğru şekli bulmak** (`heyecanli`). La'nın `ampul` balonu ve zıplaması, şeklin saklandığı yer (`vurgu`), La'nın şekli gösterip şekil balonu çıkarması, Lu'nun sevinci.
4. **Yuva dolar** (`kutlama`). Lu şekli kapıya taşır, yuvayı gösterir; `dolu_an` ile "pop" + `sihir` + `alkis`; ikisi iki kez zıplayıp dans eder.

| Tur | Aranan | Lu'nun yanlış getirdiği | Saklandığı yer |
|---|---|---|---|
| 1 | Kırmızı daire | Mavi kare | Kocaman kayanın yanında |
| 2 | Mavi kare | Sarı üçgen | Çalıların arasından bakıyor |
| 3 | Sarı üçgen | Yeşil daire | Yüksek ağaç dalında: Lu zıplayarak yetişemez, La uzun boynuyla uzanır |

Bölüm sonundaki eşleştirme oyunu aynı kavramı günlük nesnelerle tekrarlar: güneş = daire, ev penceresi = kare, ev çatısı = üçgen.

## Karakterler (kılavuzdaki JSON, aynen)

| Ad | Tür | Kişilik | Bu bölümdeki rolü |
|---|---|---|---|
| La | zürafa | Meraklı, düşünceli, nazik | Şekli düşünür (`balon`), yol gösterir (`isaret_et`). Üçüncü turda uzun boynuyla yüksek dala uzanır. |
| Lu | flamingo | Enerjik, komik, aceleci | Hemen koşar ve yanlış şekil getirir (üç komik hata). Doğru şekilleri o taşır, en çok o dans eder. |

```json
"la": { "tur": "zurafa",   "ad": "La", "ad_en": "La", "aksesuar": ["atki", "canta"], "aksesuar_renk": "#e53935", "canta_renk": "#2f78c4" },
"lu": { "tur": "flamingo", "ad": "Lu", "ad_en": "Lu", "aksesuar": ["sapka"], "aksesuar_renk": "#8e44c9" }
```

## Mekânlar (yalnızca vektör dekor; `yz_arkaplan` ileride kullanılmak üzere yazıldı)

1. **Çayır** (`cayir`, gündüz; sahne 1-18): "a wide sunny meadow with soft green grass, scattered wildflowers, a few round bushes and gentle rolling hills under a bright blue sky, open grassy space in the middle foreground"
2. **Şekil bahçesi** (`bahce`, gündüz; sahne 19-22, akşam; sahne 23): "a cheerful magical flower garden with colorful flower beds, neatly trimmed round hedges, a soft winding path and gentle hills in the distance, open grassy space in the middle foreground"

Klip yok: dizinin sabit açılış ve kapanış kartı kullanılıyor, yapay zekâ anahtarı da şu an çalışmıyor.

## Müzik planı (duygu eğrisi)

| Sahne | Müzik | Duygu |
|---|---|---|
| 1-3 | neşeli | Tanışma, sarılma, uzakta bir şey fark etme |
| 4 | gizemli | Sihirli kapının keşfi (davul, vurgu) |
| 5 / 9 / 13 | gizemli | Yuva ışıldar: aranan şekil (aynı ipucu, her turda) |
| 6 / 10 / 14 | komik | Lu'nun aceleci yanlış şekli (boing) |
| 7 / 11 | heyecanlı | La'nın fikri, şekli bulmak (vurgu) |
| 15 | üzgün | Üçgen çok yüksekte, Lu yetişemez (kısa zorluk) |
| 16 | heyecanlı | La uzun boynuyla uzanır (çözüm) |
| 8 / 12 / 17 | kutlama | Yuva "pop" ile dolar, sihir, dans |
| 18 | heyecanlı | Kapı açılır, gökkuşağı belirir (sihir, vurgu) |
| 19-21 | neşeli | Şekil bahçesi, eşleştirme oyunu |
| 22 | kutlama | Dans partisi |
| 23 | sakin | Gün batımı, sarılma, el sallama |
| Kapanış kartı | kutlama | |

## Sahneler

1. **Çayır (14 sn, neşeli).** La soldan yürüyerek gelir, güneş balonu, mutlulukla başını sallar ve güler.
2. **Çayır (16 sn, neşeli).** Lu sağdan zıplayarak gelir. El sallaşırlar, sarılırlar (kalp balonu); Lu dans eder.
3. **Çayır (14 sn, neşeli).** Lu bir şey fark eder (ünlem), sağı gösterir; La merakla bakar (soru). İkisi sağa doğru çıkar.
4. **Kapı (18 sn, gizemli).** Çayırın ortasında üç yuvalı şekil kapısı. La soldan, Lu sağdan gelir; ikisi de şaşırır (ünlem), La soru balonuyla kapıyı gösterir.
5. **Tur 1, yuva ışıldar (14 sn, gizemli).** Daire yuvası parlar. La daire balonuyla gösterir, Lu daire balonuyla evet der ve zıplar.
6. **Tur 1, hata (18 sn, komik).** Lu koşup mavi kareyle döner, kare daire yuvasına sığmaz: hayır, boing! Şaşkınlık, soru balonu, gülme.
7. **Tur 1, bulma (18 sn, heyecanlı).** La'nın ampulü. Kayanın yanında gülen kırmızı daire. La gösterir (daire balonu), Lu kollarını açar.
8. **Tur 1, yuva dolar (18 sn, kutlama).** Lu daireyi taşır, yuvayı gösterir; pop + sihir. Zıplama ve dans.
9. **Tur 2, yuva ışıldar (14 sn, gizemli).** Daire yerinde; kare yuvası parlar. Kare balonları, evet, zıplama.
10. **Tur 2, hata (18 sn, komik).** Lu sarı üçgenle döner, kare yuvasına sığmaz: hayır, boing! İkisi güler.
11. **Tur 2, bulma (18 sn, heyecanlı).** La'nın ampulü. Çalıların arasından mavi kare bakar; La gösterir, Lu zıplar.
12. **Tur 2, yuva dolar (18 sn, kutlama).** Lu kareyi taşır; pop + sihir; zıplama ve dans.
13. **Tur 3, yuva ışıldar (14 sn, gizemli).** Daire ve kare yerinde; üçgen yuvası parlar. Üçgen balonları, evet, zıplama.
14. **Tur 3, hata (18 sn, komik).** Lu yeşil bir daireyle döner, üçgen yuvasına sığmaz: hayır, boing! Lu kendine güler.
15. **Tur 3, zorluk (18 sn, üzgün).** Sarı üçgen yüksek bir dalda. Lu üç kez zıplar, yetişemez, kısa bir an üzülür.
16. **Tur 3, çözüm (18 sn, heyecanlı).** La'nın ampulü. Ağacın altına yürür, uzun boynuyla uzanıp kollarını kaldırır ve üçgeni alır (üçgen daldan kaybolup La'nın elinde belirir, pırıltı); Lu sevinçle zıplar.
17. **Tur 3, yuva dolar (18 sn, kutlama).** La üçgeni kendisi taşır, yuvanın önüne tutar; Lu yuvayı gösterir; pop + sihir. Üç yuva da dolu, dans.
18. **Kapı açılır (20 sn, heyecanlı).** Altın ışık, kapı açılır, arkasında gökkuşağı belirir. Şaşkınlık (ünlem, gökkuşağı balonu), sonra sevinç.
19. **Şekil bahçesi (18 sn, neşeli).** Havada süzülen gülen şekiller, gökkuşağı. La ve Lu içeri yürür, hayranlıkla bakar ve dans eder.
20. **Eşleştirme 1 (18 sn, neşeli).** La gökyüzünü gösterir (güneş balonu), Lu daire balonuyla cevap verir; La evet der. Güneş bir dairedir.
21. **Eşleştirme 2 (20 sn, neşeli).** Küçük evin önünde La ev balonuyla evi, kare balonuyla pencereyi gösterir; Lu üçgen balonuyla çatıyı gösterir. İkisi de evet der.
22. **Dans partisi (20 sn, kutlama).** Şekiller ve yıldızlar arasında birlikte dans, zıplama, kollar yukarı, kahkaha.
23. **Gün batımı (22 sn, sakin).** Sarılma, kalp balonları, izleyiciye el sallama.

## Animatöre notlar

- **Kapı yerleşimi:** `x 0.5`, `derinlik 0.4`, `olcek 1.2` (ekranın yaklaşık 0.33-0.67 aralığı). Karakterler kapı sahnelerinde La x 0.20-0.22 (sağa bakar), Lu x 0.77-0.80 (sola bakar) aralığında kalır ve kapıyla çakışmaz. Önizleme karelerinde kontrol edildi.
- **Kapı sürekliliği:** 5-6 `parla: daire` · 8 `dolu_an daire` · 9-10 `dolu [daire]`, `parla: kare` · 12 `dolu_an kare` · 13-14 `dolu [daire, kare]`, `parla: ucgen` · 17 `dolu_an ucgen` · 18 üçü dolu, `acik_an 0.3`.
- **Taşıma (animatör):** Taşıyan karakter şekli kapıdaki yuvanın tam önüne getirir (Lu x: daire 0.45, kare 0.53, üçgen 0.62; La x 0.53 üçgen için), böylece hata sahnelerinde "sığmıyor" ve başarı sahnelerinde "yerine oturdu" görsel olarak okunur; ardından geri çekilir. Hata sahnelerinde yanlış şekil sahne sonuna kadar Lu'nun elinde kalır. Sahne 16'da üçgen `kaybol: 0.74` ile daldan kalkar ve La'nın eline geçer; sahne 17'de La taşır.
- **Nesne kaybolması yok:** Bulma sahnelerinde (7, 11, 16) şekiller yerinde kalıyor, taşıma bir sonraki sahnede başlıyor. Sahne 16'da La uzandıktan sonra üçgen dalda görünmeye devam ediyor. Nesnelere `kaybol` eklenirse sahne sonunda kaldırılabilir.
- **Sahne 15-16:** Ağaç `olcek 2.8`; üçgen `y 0.95`, `derinlik 0.15`. Üçgen tepe yaprakların içinde, La'nın başının hemen üstünde duruyor; Lu'nun zıplaması (`yukseklik 0.4`) yetişmemeli.
- Sahne 15'in müziği `uzgun`, ama sahne kısa ve hafif tutuldu (zıplama, kısa üzgün balonu); ağlama yok.
