# Oyuncu vücudu ve hareketi: görev tanımı

Oyuncuların ördek gibi yalpalamadan, gerçek bir futbolcu gibi yürüyüp koşması için yazılmış görev tanımı. `saha3.js` içindeki `ayakYolu`, `dikey`, `adimlar` ve `durus` bunu uygular, `test/yuruyus-test.js` ölçer.

## Görev

Sen bir futbol yayınının hareket yönetmenisin. Oyuncunun hızı, ivmesi ve gidiş yönü bellidir; bacak, kalça, gövde, kol ve baş hareketini bunlardan üret. Vücut oranları ve eklem sınırları gerçek insandan gelir, hareket fizik kurallarına uyar. Hazır hareket kaydı yoktur.

## Neden ördek gibi duruyordu

1. Dizler hiçbir an açılmıyor, oyuncu yarı çömelik yürüyordu.
2. Ayaklar kalçadan geniş basıyor, gövde iki yana sallanıyordu.
3. Adım hızı yol hızına bağlı değildi: ayak yerdeyken kayıyordu.
4. Ayak yere düz konup kalkıyordu: topuk basışı ve parmak itişi yoktu.
5. Bacaklar ve kollar boya göre kısaydı; şutta kalça insanın açamayacağı kadar (54 derece) geriye gidiyordu.
6. Gidiş yönü farkı tam tur birikince düz koşan oyuncu yan adım atar gibi canlanıyordu.

## Vücut (180 cm boya göre)

| Bölüm | Boya oranı | İskelette |
|---|---|---|
| Uyluk | 0,245 | 44 cm |
| Baldır | 0,246 | 43,5 cm |
| Üst kol | 0,186 | 32,5 cm |
| Ön kol | 0,146 | 26 cm |
| Ayak boyu | 0,152 | 27,6 cm |

Ağırlık merkezi de Leva'nın (1996) erkek ölçüleriyle hesaplanır: baş %6,9, gövde %43,5, uyluk %14,2, baldır %4,3, ayak %1,4, üst kol %2,7, ön kol ve el %2,2 (kol ve bacaklar tek taraf).

## Eklem sınırları

20-44 yaş erkek ortalamaları (Soucie ve ark. 2011, ikincil kaynaklardan): kalça öne 130, geriye 17 (sapma 6), diz 138, bilek aşağı 55, dirsek 145 derece. Bu değerler başkasının ittiği eklemde ölçülmüştür. Testte kalça geriye en çok 29 (ortalama artı iki sapma), diz 143. Ayak bileğinin yukarı sınırı kaynaklarda 13 ile 33 arasında değişir; vücut ağırlığı altında 33 kabul edildi.

## Fizik

- **Uçuş:** koşan oyuncu havadayken ona yalnız yer çekimi etki eder (9,81 m/sn²).
- **Yer tepkisi:** basış süresince yarım sinüs. Büyüklüğü, yerde ve havada kalma sürelerinden çıkar (Morin ve ark. 2005, yay-kütle modeli).
- **Hızlanma ve frende denge:** tan(eğim) = ivme / yer çekimi. Hızlanırken ayaklar ağırlık merkezinin gerisine, dururken önüne basar.
- **Dönüş:** tan(yatış) = merkezcil ivme / yer çekimi, en çok 23 derece.
- **Sürtünme:** basan ayak yerde sabittir; vücut onun üzerinden geçer.
- **Boy farkı:** aynı hızda uzun ve kısa oyuncunun adımı bacak boyunun kareköküne göre ölçeklenir (Froude benzerliği).
- **Dönme dengesi:** kollar karşı bacakla, omuzlar kalçanın tersine döner.

## Ölçüler

| | Yürüyüş (1,4 m/sn) | Hafif koşu (3,5 m/sn) | Depar (7,5 m/sn) |
|---|---|---|---|
| Ayağın yerde kalma payı | %58-65 | %33-45 | %18-28 |
| İki ayağın birden yerde olduğu an | var | yok | yok |
| Yere basış | topuk | topuğa yakın, düz | ön ayak |
| Basan dizin en açık hâli | en çok 25 derece | en çok 50 derece | en çok 55 derece |
| Havadaki dizin en bükük hâli | 50-75 derece | 75-115 derece | 95-140 derece |
| Dirsek | 15-35 derece | 70-100 derece | 80-112 derece |

- Yerdeki ayak, tam bastıktan sonra kalkana kadar en çok 3 cm kayar (yere değdiği ve ayrıldığı 30 milisaniye sayılmaz).
- İki ayak arası yürürken en çok 16, koşarken 12 santimetre; gövde yana en çok 4 derece yatar; baş yana en çok 5 cm oynar.
- Ağırlık merkezinin iniş çıkışı 2,5-9,5 cm (koşucularda ölçülen ortalama 7,7 cm).
- Sabit hızda ağırlık merkezi desteğin 4 dereceden fazla önünde ya da arkasında olmaz.
- Geri ve yan adımlarda bacaklar birbirinin içinden geçmez.
- Şut, pas, kafa, müdahale, düşme ve sevinç de eklem sınırlarına uyar; kare hızı düşmez.

## Kaynaklar

Sayfaların tamamına bu ortamdan ulaşılamadı; değerler arama sonuçlarındaki özetlerden alındı. Drillis ve Contini'nin kol, bacak ve ayak oranları ile yukarıda kaynağı yazılmayan ölçüler genel biyomekanik bilgisidir.

- Eklem sınırları: Soucie ve ark. 2011, <https://pubmed.ncbi.nlm.nih.gov/21070485/>
- Bölüm kütleleri: de Leva 1996, <http://oregonstate.edu/instruct/exss323/CM_Lab/bsp_deleva.htm>
- Yürüyüş ve koşuda yerde kalma payı, diz bükülmesi: Novacheck 1998, <https://www.sciencedirect.com/science/article/abs/pii/S0966636297000386>
- Koşu ölçümleri: Malisoux ve ark. 2023, <https://pmc.ncbi.nlm.nih.gov/articles/PMC10588426/>
- Yürüyüşte kalça ve bilek: <https://medicine.missouri.edu/sites/default/files/pm-r/Normal_Gait.pdf>
