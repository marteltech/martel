# İlçeler Ligi: kurgu

Yapımcı: Dokuyucu. Yapımcının soyadıdır; logo kâğıda dolma kalemle atılmış bir imza olarak çizildi (`index.html`, açılış jeneriği).

Bu ülkede futbolun kalbi ilçelerde atar. İl takımı yoktur; Türkiye'nin 973 ilçesinin tamamı on kademede yarışır.
Her ilçe bağlı olduğu ille yazılır: "Ardeşen (Rize)". Resmî ilçe sayılan 51 merkez ilçe de "Rize (Merkez)" biçiminde yer alır.

İlçeler gerçektir. Kulüpler, lakaplar, renkler, ezeli rakipler ve oyuncular kurgusaldır.
Her ilçenin kendi arması vardır (`armalar.js`). Armalar bu oyun için çizildi; belediyelerin resmî amblemleri kullanılmadı ve taklit edilmedi.
Simge ilçenin adından, coğrafyasından, bilinen ürününden ya da lakabından seçilir; alttaki zemin ilin denizini, dağını ya da ovasını gösterir.
İlk 132 kulüp elle seçildi ve üst liglerden başlar; kalanların başlangıç kademesi sabit bir karışımla belirlenir. Kullanıcı hangi ilçeyi seçerse seçsin kariyeri PGL 5'te başlar: üst kademeden bir ilçe seçilirse PGL 5'teki en yakın ilçeyle yer ve güç değiştirir.

| Kademe | Takım | Grup | Doğrudan yükselen | Play-off (gruptan bir takım) | Düşen |
|---|---|---|---|---|---|
| Süper Lig | 16 | 1 | birinci şampiyon olur | yok | son 3 |
| 1. Lig | 18 | 1 | ilk 2 | 3-6 | son 4 |
| 2. Lig | 36 | 2 × 18 | birinci | 2-5 | gruptan son 4 |
| 3. Lig | 72 | 4 × 18 | birinci | 2-5 | gruptan son 4 |
| 4. Lig | 72 | 4 × 18 | ilk 3 | 4-7 | gruptan son 4 |
| PGL 1 (Profesyonelliğe Geçiş Ligi, eski adı BAL) | 128 | 8 × 16 | birinci | 2-5 | gruptan son 2 |
| PGL 2 | 128 | 8 × 16 | birinci | 2-5 | gruptan son 2 |
| PGL 3 | 128 | 8 × 16 | birinci | 2-5 | gruptan son 2 |
| PGL 4 | 128 | 8 × 16 | birinci | 2-5 | gruptan son 4 |
| PGL 5 | 247 | 16 grup, 15 ya da 16 takımlı | birinci | 2-5 | gruptan son 2 lig dışı kalır |

## Kovulma yok, oyunun sonu

- Yönetim menajeri kovmaz. Güven düşükse bütçe küçülür ve yönetim bir plan ister; yeni sezon en az 35 güvenle başlar.
- Oyun yalnızca kulüp PGL 5'te son iki sıraya düşünce biter: bütün liglerden düşülmüştür. Kariyer özeti gösterilir, oradan yeni oyuna ya da ana menüye geçilir. Uyarı sezon boyunca ana ekranda durur.
- Bilgisayarın yönettiği lig dışı ilçeler yaz elemesiyle geri döner; böylece 973 ilçe hep oyundadır.

## Puan durumu

Sütunlar: oynanan maç, galibiyet, beraberlik, mağlubiyet, attığı gol, yediği gol, averaj, puan. Takıma dokununca sezonunun ayrıntıları açılır: karne, seri, liderle fark, sıradaki maç ve son sonuçlar.

## Maç sahnesi (`saha3.js`, yedeği `gorsel.js`)

Maç üç boyutlu çizilir; yayın kamerası topu izler, pozisyonda alçalır, golde sevince geçer. Kamera düğmesi beş açıyı gezer: Yayın, Saha kenarı, Kale arkası (oyuncunun kendi kalesinden hücum yönüne), Kuşbakışı ve Bütün saha. Cihaz üç boyutu açamazsa iki boyutlu sahne gelir. Tribünün büyüklüğü stat kapasitesine, doluluğu seyirciye göredir. Hava ve gece, maçın tarihinden ve saatinden hesaplanır; yalnızca görüntüdür, sonucu etkilemez. Pozisyonlarda kamera yaklaşır; Hareketli geçişler kapalıysa kamera, konfeti ve tribün hareketi durur.

Şutlar fizikle uçar (`fizik3.js`): yer çekimi, hava direnci ve topun dönüşünden doğan falso hesaplanır. Altı vuruş biçimi vardır: ayak içi ve ayak dışı falso, dalan, sert, yerden, plase; hızı ve biçimi vuruşta ekranda yazar. Şutun sonucunu maç motoru belirler, fizik yalnızca o sonuca varan yörüngeyi bulur. Kaleci topun varacağı yere sıçrar, ya tutar ya yana çeler.

Görüntü kalitesi (`kalite.js`) düşük, orta, yüksek ve ultradır (ultra: ekranın tam çözünürlüğü, 4096 gölge; otomatikte yalnızca ekranı 2 kattan keskin ve rahat cihaz çıkar, yetişemezse doğrudan yükseğe döner); Ayarlar'dan seçilir ya da otomatik bırakılır. Otomatikte oyun maçta kare sürelerini ölçer: yetişemezse önce çözünürlüğü, sonra kaliteyi, en son kare hızını (30) indirir; uzun süre rahatsa bir basamak çıkar. Karar sonraki maça saklanır. Kare hızı ayrıca 30, 60 ya da ekranın en yükseği seçilebilir. Duran maçta ve pencere arkasında saniyede 20 kare, sahne ekranda değilken hiç çizilmez.

Çizim yükünü düşük tutan kurallar: sabit stat parçaları gerece göre birleşir; tribün 14 metrelik bölümlerdir, görünmeyen bölüm çizilmez, uzaktaki sade gövdeyle çizilir; oyuncu gövdesi uzaklığa göre üç ayrıntıdadır, gölge en sadesiyle çizilir; gürültü piksel başına hesaplanmaz, hazır dokudan okunur; vücut yüzeyleri menüdeyken hazırlanır; oyuncu dokuları yalnız maça çıkan yüzler için açılır, maçtan sonra bırakılır.

Oyuncu hareketi: hızlanırken ve dönüşte yaslanır, savunurken yüzünü toptan ayırmadan yan ya da geri adım atar, top kapmada uzanır ya da kayar, faulde düşer. Duruş türü değişince eklemler kısa bir geçişle yeni duruşa gelir.

### Yüksek çözünürlüklü varlıklar (`varlik.js`, `varlik/`)

Oyunun büyüyen bölümü burasıdır: 2048 piksellik malzeme taramaları (çim, toprak, parke, asfalt, sıva, tuğla, beton, sac, kiremit, ağaç, kaya) ve 8192 piksellik gökyüzü fotoğrafları. Şu an 123 dosya, 143 MB. Hepsi CC0 lisanslıdır, liste `varlik/KAYNAKLAR.md`.

- **Taşıma:** Dosyalar sayfanın içine gömülmez. Web'de yanındaki klasörden, Android'de uygulama paketinden istendikçe okunur (`Oyun.java`). Üst sınır 200 MB'tır; `hazirla.py`, `derle.sh` ve test bunu denetler.
- **Seçim:** Malzemeler ilçeye bağlıdır, bir stat hep aynı görünür. Gökyüzü maçın gününe, saatine ve havasına göre seçilir. Bir maçta en çok 12 dosya açılır (15-20 MB).
- **Kalite:** Düşükte yalnızca gökyüzü (2048), ortada gökyüzü 4096 ve malzemeler 512-1024, yüksekte 8192 ve 1024-2048 piksel. Ekran kartında yaklaşık 2, 30 ve 120 MB yer tutar; ana bellekteki kopyalar sahne kurulunca, geri kalanı maç bitince bırakılır.
- **Yedek:** Dosya yoksa ya da 1,9 saniyede yetişmezse o parça programla çizilir. Oyun varlık klasörü olmadan da çalışır.
- **Yeni varlık eklemek:** `varlik/hazirla.py` içindeki listeye satır eklenir, betik çalıştırılır (`YALNIZ=ad` yalnızca eşleşenleri üretir). Yeni bir tür için `varlik.js` içindeki `plan` listesine rol eklenir. Android tarafı ses (mp3) ve video (webm) dosyalarını da verebilir; henüz böyle bir dosya yoktur ve denenmemiştir.

## Menajerin dünyası (`olay.js`, ekranlar `menajer.js`)

- **Olaylar:** Haftaların yarısından çoğunda bir olay çıkar; iki ya da üç seçeneğin etkisi ve varsa ihtimali önceden yazar. Bazılarının devamı gelir ya da söz verdirir. Karar vermemek ceza getirmez.
- **Görevler:** Aynı anda üç görev vardır, süre sınırı yoktur. Bitince iki ödülden biri seçilir; haftada bir görev değiştirilebilir.
- **Menajer:** Maç, görev, olay ve başarımlar deneyim kazandırır. Her seviye bir yetenek puanıdır; altı yetenek üçer basamaktır. 25 başarım vardır.
- **Taraftar desteği:** Sonuçlarla ve kararlarla değişir, maça gelen seyirciyi etkiler.
- **Basın:** Lig maçından sonra isteğe bağlı bir açıklama yapılır.
- **Kulüp müzesi** (`muze.js`, Kulüp > Müze): vitrinde şampiyonluk, kupa ve yükselmeler; 150 maç ya da 60 gole ulaşan oyuncular efsane olur; maç, seri ve transfer rekorları ile sezon özetleri tutulur. Lig, kupa ve play-off maçları sayılır. Eski kayıtlarda oyuncu sayıları süren sezondan başlar, geçmiş sezonlar ve kupalar kayıttaki geçmişten gelir.
- **Çıkış:** Üst çubukta ve Ayarlar’da çıkış düğmesi vardır, önce sorar. Maç yarıda bırakılırsa kaydedilmez, baştan oynanır. Android’de uygulama kapanır, tarayıcıda veda ekranı görünür; Android geri tuşu da ana sekmede ve maçta aynı soruyu açar.
- Oyunda gerçek para, şans kutusu, günlük giriş zorunluluğu ya da oynamayana ceza yoktur.

Üç aşamalı eski kayıtlarda gruplar bozulmadan yeni aşamalara dağıtılır (`motor.js`, `pglBol`).

## Türkiye Kupası

- 973 ilçenin hepsi katılır. Beş eleme turu, grup aşaması ve dört eleme turu vardır. Elemede tek maç oynanır, beraberlikte penaltılara gidilir.
- En güçlü 51 ilçe ilk turu bay geçer: 922 ilçe 461 maç oynar, ikinci tura 512, gruplara 32 ilçe kalır.
- İlk dört turda yakın iller eşleşir, sonra kura serbesttir. Alt ligdeki ilçe ev sahibidir, final tarafsız sahadadır.
- **Gruplar:** 32 ilçe güce göre dört torbadan çekilen dörderli sekiz gruba ayrılır. Herkes birbiriyle bir kez oynar, beraberlik geçerlidir. Sıra puan, averaj, atılan gol. İlk ikisi Son 16'ya kalır; grup birincisi başka bir grubun ikincisini kendi sahasında ağırlar.
- Turlar 2, 4, 7, 10 ve 13., grup maçları 15, 17 ve 19., Son 16'dan finale kadar olanlar 21, 23, 25 ve 28. lig haftalarından sonra oynanır. Her tur, grupta galibiyet, beraberlik ve gruptan çıkma para getirir.
- Eski kayıtta ilk beş turu bitmemiş kupa yeni düzene geçer (15. haftadan önceyse Son 32 kurası da gruplara çevrilir); daha ilerisi o sezon eski düzende biter (`CUPF[0]`).

## Transfer

- **Gözlemci:** Başka kulüplerin oyuncuları güç aralığıyla görünür; kendi grubundakiler daha dar aralıkla. İzlettikçe her hafta daralır, sonunda kesinleşir. Aynı anda gözlemci sayısı kadar (1-4) oyuncu izlenir. Gözlem bölgesi seçilirse listeye o ilden daha çok oyuncu girer.
- **Teklif:** Peşin ya da iki taksit (kulüp %7 fazla ister, ikinci taksit sezon sonunda ödenir), sonraki satıştan %10-20 pay (bedeli düşürür) ve takas oyuncusu bir arada kullanılabilir.
- **Talipler:** Başka ilçeler listedeki oyuncuya talip olabilir; fiyat %8 artar ve her hafta %40 olasılıkla oyuncuyu alırlar.
- **Kiralama:** En fazla 5 kiralık alınır, 6 genç verilir. Maaş payı pazarlıkla belirlenir. Kiralık oyuncu sezon sonunda döner, satın alma opsiyonu vardır. Verilen genç devre arasından sonra geri çağrılabilir.
- **Serbest kalma maddesi:** Oyuncu %7 az maaş ister; değerinin 1,8 katını ödeyen kulüp onu sormadan alır.
- **Hemşehri:** Kulübün ilinden oyuncu %12 az maaş ister ve yüksek moralle başlar.
- Satın alınan oyuncu 15 hafta satılamaz ve takas edilemez.

## Bütçe

- **Toplantı:** Her sezon başında (ve yeni kulüpte) yapılır. Kasanın %80'i, en çok bir sezonluk sponsor geliri kadarı üzerinden, transfer bütçesi ve maaş tavanı arasında bölünür. Kalan para kasada durur, tesislere harcanabilir.
- **Söz:** Yönetimin hedefinden en çok iki basamak yükseğine söz verilebilir; her basamak için sezonluk sponsor gelirinin %12'si eklenir. Güven kaybı sezon içinde basamak başına %20, sezon sonunda %50 artar. Sezon ortasında gelen menajer söz veremez.
- **Maaş tavanı:** Tavanı aşan sözleşme ve kiralama onaylanmaz; mevcut maaşı artırmayan uzatma serbesttir. Kulüp ekranından transfer bütçesi ile tavan arasında para kaydırılabilir. Satış gelirinin %70'i transfer bütçesine girer.
- **Transfer dönemleri** (`motor.js` `donemler`, ekran `donem.js`): TFF’nin 2026-27 takvimi. Süper Lig - 4. Lig: 22 Haziran-4 Eylül ve 1 Ocak-5 Şubat. PGL (amatör takvim): 31 Temmuz-13 Kasım ve 4 Ocak-26 Mart. Sonraki sezonlarda kapanış aynı sıradaki cumaya denk gelir. İlk yarıda iki, ikinci yarıda bir milli maç arası vardır; ikinci yarı ocak ortasında başlar.
- **Son hafta:** Kulüpler bedelde %6 iner, talipler ve gelen teklifler hızlanır. Dönem açıkken gruptaki rakipler de aralarında transfer yapar; hepsi “Biten transferler”de görünür.
- **Ön sözleşme:** İkinci yarıda, sözleşmesi sezon sonunda biten oyuncuyla bonservissiz anlaşılır (maaş isteği %8 fazla, sezonda en fazla 3). Senin sözleşmesi biten oyuncularını da rakipler böyle alabilir.
- Dönem dışında yalnızca serbest oyuncu alınır; satış, kiralama ve takas yapılamaz. Kiralık oyuncunun satın alma opsiyonu her zaman kullanılabilir.
- **Sponsor:** Sabit ödeme ya da %70 taban + lig galibiyeti başına %75 prim (başa baş noktası %40 galibiyet).
- **Borç:** Kasa eksideyken oyuncu alınamaz ve güven her hafta düşer; satış listesindekilere dönem dışında da teklif gelir. Dört hafta üst üste ekside kalırsa yönetim borcu kapatacak en ucuz oyuncuyu değerinin %75'ine satar.
- Oynayabilecek oyuncu 13'ün altına inerse ya da kaleci kalmazsa altyapıdan takviye gelir.

## Maç

- Maç 1x hızda yaklaşık 8, 2x hızda 4-5, 4x hızda 2 dakika sürer, sonuca atlama yoktur. 1-5 dakika uzatma oynanır.
- **Motor (`mac.js`):** Maç, topa sahip oyuncunun art arda kararlarından oluşur: pas, sürüş, ara pası, orta, şut, uzaklaştırma. Her seçenek topun gideceği yerin tehdidine, başarı olasılığına ve takımın taktiğine göre tartılır; karar verme ve oyun görüşü yüksek oyuncu daha doğru seçer. Yerler rol ve dizilişten çıkar. İkili mücadele, faul, kart, ofsayt, taç, korner, serbest vuruş, penaltı, bloke şut ve sakatlık bu zincirin içinde doğar.
- **Sonucu belirleyenler:** oyuncu özellikleri, mevki uyumu, kondisyon, moral, form (son puanlar), takım uyumu (birlikte geçen süre, bozulmayan kadro), taktik, saha, günün formu, skor ve dakika. Rastgelelik maçın tohumundan gelir: aynı tohum aynı maçı verir.
- **Taktik:** Hücum (oyun anlayışı, pas oyunu, hücum yönü, geçiş, pas sıklığı), savunma (pres, blok, çizgi, markaj, hatlar arası) ve takım davranışı (tempo, genişlik, risk, mücadele). Her ayarın getirdiği ve götürdüğü vardır. Sekiz hazır oyun planı tek dokunuşla ayarların hepsini kurar. Bilgisayar takımları kadro farkına göre plan seçer, skora ve dakikaya göre değiştirir.
- **Gol sevinci (`sevinc.js`):** 16 hareket vardır; her oyuncunun bir imza sevinci olur (adından ve numarasından gelir). Menajer kendi oyuncusununkini oyuncu kartından değiştirir (`p.svn`). Gerçek futbolcu adı, tescilli söz, askeri ya da siyasi işaret kullanılmaz. Gollerin yaklaşık yarısı takımca kutlanır: yedi toplu sevinç vardır (yığılma, kenetlenme, halay, dans, kürek, diz kayması, köşe bayrağı; `Sevinc.T`), her kulübün gözdesi daha sık gelir, 80. dakikadan sonra eşitlik ya da öne geçiren gol hep topludur. Menajer kendi takımınınkini Taktik sayfasından seçer (`G.tsv`). Kamera golcüye kestiği anda uzaktaki oyuncular yaklaştırılır. Hareketler kayıt değil, programla kurulmuş anahtar karelerdir.
- **Oyuncu bedeni (`oyuncu3.js`, `oyuncu/`):** Sahadaki herkes taranmış insan gövdesi ve 24 yüzden biriyle çıkar; yüz, portredeki ten, saç, sakal ve kelliğe en yakın olandır ve kadroya az tekrarla dağıtılır. Bekleme, yürüme, koşma, depar, şut, pas ve yumruklu sevinç gerçek insandan kaydedilmiştir; kaleci hamlesi, kafa, müdahale, düşme, topu tutma ve kollar havada sevinç aşağıdaki kurallarla üretilip aynı bedene aktarılır. Veri açılamazsa oyun kendi çizdiği eski bedenle sürer.
- **Oyuncu hareketi (`saha3.js`, `HAREKET.md`):** Yürüyüş ve koşu insan anatomisinden ve fizikten üretilir: basan ayak yerde sabit kalır, topuk basar parmak iter, koşuda uçuş anı yer çekimini izler, oyuncu hızlanırken öne, frende geriye, dönüşte içe yaslanır. Eklemler insan sınırlarını aşmaz.
- **Görüntü (`oynat.js`):** Şuttan önceki son eylemler motorun hesapladığı oyuncularla ve yerlerle oynatılır. Topsuz oyuncular rol ve taktiğe göre yer alır, koşu yapar, pres yapar; hızları özelliklerine ve yorgunluklarına bağlıdır. Pas yörüngeleri `fizik3.js` içindedir.
- **Testler:** `node test/motor-test.js [maç sayısı]` senaryoları, `node test/goruntu-test.js` görüntü ile motorun uyumunu ölçer. Motorun sabitleri değişince ikisi de çalıştırılır.
- **Karar anları:** Bazı şutların yerine gelir, maçta en çok altı kez. Doğru seçenek metindeki ipucundan anlaşılır (kontra, serbest vuruş, korner, karşı karşıya, penaltı ve bunların savunması). Doğru okumak maç başına yaklaşık 0,3 puan kazandırır.
- **Kadro tahtası:** Maçtan önce ve maç sırasında oyuncular stat zemininde dizilişe göre görünür. Dokunarak ya da sürükleyerek yer ve oyuncu değişir. Maçta 5 değişiklik hakkı vardır; sahadakilerin yer değiştirmesi hak harcamaz.
- **Kenardan seslenme** 10 dakika sürer, 12 dakikada bir yapılır. Cesaret geride, sakinleştirme öndeyken, bastırma 70'ten sonra daha etkilidir. Devre arası konuşması ters tepebilir.
- **Oyuncu puanı** 6'dan başlar; gol, asist, şut, kurtarış, top kapma, kart ve takımın skoru değiştirir.
- **Anlatım:** Spiker Kemal Coşar ve yorumcu Rıfat Hoca (ikisi de kurgusal) `anlatim.js` içindeki sözlerle anlatır.
- **Canlı puan durumu:** Aynı saatteki maçlar seninkiyle birlikte oynanır; önce başlayanlar bitmiş, sonrakiler başlamamış sayılır.

- **Kesinleşme:** Kalan maçların en kötü ve en iyi sonucunda bile değişmeyecek şampiyonluk, yükselme, play-off ve düşme puan durumunda işaretlenir (`motor.js`, `kesin`). Puan eşitliği maç bitene kadar açık sayılır.

- **Kutlama gecesi:** Şampiyonluk, yükselme ve kupada tam ekran gösteri (`kutlama.js`). Kupa, kazanıldığı gece ve sezon sonunda; play-off yükselmesi final gecesinde kutlanır. Azaltılmış hareket ayarında durağan sahne gösterilir.

## Takvim

- İlk sezon Ağustos 2026'da başlar (15 Ağustos ya da sonraki ilk cumartesi). Devre arasında üç hafta maç yoktur.
- Üst iki lig cuma-pazar, 2-4. Lig cumartesi ve pazar, PGL pazar 14.00'te oynar. Son üç haftada bütün maçlar aynı saattedir. Kupa çarşamba 20.00'dedir.
- Oyun maç gününe ilerletilir; haftalık gelir, gelişim ve teklifler maç haftası bitince işlenir.

## Oyuncu özellikleri

- Her oyuncunun uydurma bir portresi, doğum tarihi, boyu, kilosu, ayağı, karakteri ve uğraşı vardır (`yuzler.js`). Hepsi oyuncunun adı ve kimliğinden hesaplanır, hep aynı kalır; gerçek kişilere benzetilmemiştir. Yaş sezon içinde doğum gününde artar, oyun hesapları sezon başı yaşını kullanır.
- Saha oyuncularında 12, kalecilerde 9 özellik vardır (1-99). Güç, mevkinin beş ana özelliğinin ortalamasıdır; lig düzeyi yükseldikçe özellikler de aynı oranda yükselir (Süper Lig ortalaması 75, PGL 5 ortalaması 42).
- Potansiyel her özellik için ayrı hesaplanır: teknik ve zihin daha çok, fizik daha az gelişir. 30 yaşından sonra hız ve dayanıklılık düşer, oyun görüşü ve soğukkanlılık artar.
- **İstisnalar:** 23 yaş altının yaklaşık %3'ü ligini aşan cevherdir. 31 yaş ve üstünün yaklaşık %4'ü alt lige inmiş eski yıldızdır. On beş oyuncudan birinin tek bir özelliği liginin çok üstündedir.
- Maça etkisi: on sekiz özelliğin hepsi motorda ayrı yerde kullanılır (`mac.js`). Bitiricilik yakın, şut uzak vuruşu; soğukkanlılık her vuruşu; top kontrolü pas almayı; markaj ve yer tutma rakibin pasını; hızlanma ikili mücadele ve ara pasını; karar verme seçimi etkiler. `test/motor-test.js` her birinin etkisini ölçer.
- Başka kulüplerin oyuncularında özellikler aralıkla görünür, potansiyel ancak izletince açılır.

## Sesler

Maç motoru olayların tek kaynağıdır. `oynat.js` ve `arayuz.js` gerçekleşen her olayı `MacOlay.yay` ile bir kez duyurur; tribün, saha, hakem ve kutlama sesleri yalnızca bunu dinler. Aynı olay nesnesi ikinci kez gelirse yutulur, gol iki kez çalmaz.

- **Dosyalar:** `ses.js` ses motoru (kanallar, miksaj, havuz, müzik), `ses-mac.js` olay sistemi ve tribün yönetimi, `ses-mac-paket.js` ve `ses-menu-paket.js` ses paketleri. Paketleri `sesler/hazirla.py` üretir, kaynaklar `sesler/KAYNAKLAR.md` içindedir. Paketler elle değiştirilmez.
- **Kanallar:** stadyum yatağı, seyirci tepkisi, top, oyuncu, hakem, stat efekti, arayüz, müzik. Düdük çalarken ve golde öbür kanallar yumuşakça kısılır. Çıkışta sınırlayıcı vardır.
- **Tribün:** yatak sesleri coşku ve gerginliğe göre birbirine geçer. Coşku topun yeri, skor, dakika, baskı süresi, tempo ve hücum anlayışıyla değişir. Ev sahibi gol yerse uğultu çöker, konuk tribünü uzaktan sevinir.
- **Maçın önemi:** normal, kupa, derbi (iki tribün karşılıklı söyler), zirve, düşme (gergin, ıslık ve yuhalama fazla), final. Seyirci 1.500'ün altındaysa uğultu yerine tek tek sesler duyulur, saha sesleri öne çıkar.
- **Tekrar önleme:** aynı kümeden aynı örnek art arda çalmaz, en kısa tekrar süresi ve küçük perde farkı vardır. Düdüğün perdesi neredeyse sabittir. Aynı anda en çok 26 ses çalar; dolunca önemsiz olan susar.
- **Anlatım** yalnızca yazıdır, sesli spiker yoktur. Bir cümle yalnızca motorda karşılığı olan olayda söylenir; yeni cümle yazarken gerçekleşmemiş pozisyon anlatılmaz.
- **Tezahüratlar** her kulübün adından hesaplanan özgün ritim ve ezgilerdir, gerçek marş kullanılmaz.
- **4x hızda** ayak sesi, top yuvarlanması ve sıradan anlatım kapanır.
- Ses ayarı kariyer kaydından ayrı tutulur (`kulube-ses`). Eski sürümün iki kaydırıcısı yeni kanallara dağıtılır.
- **Test:** `node test/ses-test.js olay`, `ayar`, `uzun`, `mix <sahne>`.

## Kadro ve transfer ekranları (`kadro.js`, `pazar.js`)

- **Kadro** üç bölümdür. İlk 11: takım gücü ve hatların gücü, sorun uyarıları, saha, mevkiye göre yedekler; bir oyuncu seçilince yedeklerde güç farkı yazar. Taktik: seçimlere göre değişen tahta (savunma çizgisi, presin başladığı yer, hücum yönü, pas bağlantıları), resimli dizilişler ve oyun planları, ayrıntılı ayarlar. Oyuncular: bütün kadro, beş sıralama.
- Taktik tahtası ayarın ne anlama geldiğini gösterir, maç hesabına girmez; etkileri `mac.js` belirler.
- **Transfer** üstte bütçe, maaş tavanı ve dönem durumuyla açılır. Listede yeşil güç kutusu ilk 11'e girecek oyuncuyu, kırmızı bedel bütçeyi aşanı gösterir. Açık filtreler dokununca kalkar.
- Oyuncu listelerinin hepsi aynı kartı kullanır (`okart`).

## Maç ekranı

Oyun hızı (1x, 2x, 4x) sahnenin sağında, kamera düğmesinin altındaki saydam düğmelerdedir. Maç ekranı yan yana altı tam sayfadır: Maç (saha, mini istatistik, anlatım), Anlatım, Taktik, İstatistik, Oyuncular ve Puan (kupa maçında Kupa, play-off maçında Play-off). Sayfalar parmağı yana kaydırarak ya da alttaki adlara dokunarak değişir; skor, duraklatma, ses ve ayarlar hepsinde görünür. Dik tutulan telefonda her sayfa ekrana sığar, yalnızca Anlatım geçmişi kendi içinde kayar. Karar anı hangi sayfada olunursa olunsun üstte açılır, maç bitince Maç sayfasına dönülür. Saha görünmezken çizilmez. Oyun öndeyken ekran kararmaz.

## Ayarlar ve dil

- Ayarlar `ayarlar.js` içindedir ve kariyer kaydından ayrı durur (`kulube-ayar`): ses, titreşim, dil, görünüm, maç hızı, kamera, görüntü kalitesi, kare hızı, geçişler, jenerik.
- Oyun Türkçe yazılır. İngilizcede ekrana gelen her metin `dil.js` sözlüğünden çevrilir, spiker sözleri `anlatim-en.js` dosyasındadır. Yeni bir Türkçe metin eklenince sözlüğe de satırı eklenir.
- Takım lakapları ve özel adlar çevrilmez.

## Diğer kurallar

- 18 takımlı gruplarda sezon 34, diğerlerinde 30 haftadır. 15 takımlı grupta her takım sezonda iki hafta bay geçer.
- Gruplar her sezon coğrafi sıraya göre yeniden kurulur, yakın iller bir araya gelir.
- **Seyirci:** Ev sahibi ilçenin nüfusunun kademeye göre %2,5'i (PGL 5) ile %25'i (Süper Lig) arası maça gelir. Lig sırası, taraftar desteği, derbi ve maçın önemi bunu değiştirir; stat kapasitesi sınırlar. Başlangıç statları da nüfusa göre büyür ya da küçülür. Nüfuslar yaklaşıktır (`nufus.js`, kaynak ve lisans dosyada).
- Derbi: ilk üç ligde aynı ilin ilçeleri, alt liglerde ezeli rakipler. Seyirci artar, sonucun etkisi büyür.
- Play-off tek maçtır; beraberlikte penaltılara gidilir.
- Yalnızca oyuncunun grubunda tüm kadrolar tutulur; öbür gruplar güç puanıyla simüle edilir.
- İlçe listesi `ilceler.js` içindedir; iki açık veri paketi (turkey-neighbourhoods, memleketim-tr-cities) birebir aynı 973 ilçeyi verdi.

## Takım bilgisi

- Kulüp sekmesindeki "Takım bilgisi", puan durumundaki takım adı ve maç ekranındaki arma aynı pencereyi açar (`takim.js`): takım, ilçe künyesi, ilçenin gerçek futbol tarihi, şehrin kulüpleri.
- `bilgi.js`: yüzölçümü, ilçe olduğu yıl, rakım, öne çıkanlar, görülecek yerler, yakın ilçeler. `ilceler.js` sırasıyla; kaynakta net olmayan alan boş bırakılır.
- `futbol.js`: gerçek kulüpler ve öne çıkan yıllar. Gerçek kulüpler yalnızca burada geçer, oyunun kurgusal takımlarıyla karıştırılmaz.
- İki dosyanın kaynağı Türkçe Vikipedi'dir (Kasım 2023 ve Nisan 2026 dökümleri, CC BY-SA 4.0).

## Açılış

- Dokuyucu imzası, ardından beş saniye boyunca 973 ilçenin arması: kullanıcının kulübü ortada başlar, görüntü uzaklaşıp hepsini gösterir. Dokununca geçilir, Ayarlar'dan kapatılır.
- Armalar özgün çizimdir (`armalar.js`); belediyelerin gerçek amblemleri marka ve telif nedeniyle kullanılmaz.

## Ana menü ve kayıtlar (`anamenu.js`)

- Açılıştan sonra hep ana menü gelir: Devam et (son oynanan kariyer), Yeni oyun, Kayıtlı oyunlar, Ayarlar, Nasıl oynanır, Hakkında, Oyundan çık. Kariyer kendiliğinden açılmaz.
- Üç kayıt yeri vardır: `kulube-menajer-1` (eski sürümlerin tek kaydı da budur, adı değiştirilmez), `kulube-menajer-1-2`, `kulube-menajer-1-3`. Son oynanan yer ve kayıt anları `kulube-yuva` içindedir.
- Yeni oyun ilk boş yere yazılır. Boş yer yoksa hangisinin yerine geçeceği sorulur; eski kariyer ancak yeni ilçede göreve başlanınca silinir. Kayıt kodu yalnızca boş yere yüklenir.
- Oyunun içinden menüye Ayarlar'dan ya da çıkış penceresinden dönülür. Maçta onay istenir, yarım maç kaydedilmez. Android geri tuşu alt sayfadan menüye döner, menüde çıkışı sorar.

## Altyapı, hazırlık maçları, kaptan ve gol tekrarı

**Genç kadro (`altyapi.js`):** 12 genç, 15-18 yaş, `G.gnc` içinde durur; A takıma çıkınca ya da kiraya gidince `G.P`'ye geçer. Mevki dağılımı 1 kaleci, 4 defans, 4 orta saha, 3 forvete tamamlanır. Kalitesi ve gelişimi altyapı seviyesine ve altyapı sorumlusuna bağlıdır. Eski kayıtta ilk kullanımda kendiliğinden kurulur.
**Karar:** *A takıma çıkar* (takım gücüne 9 puandan yakın ve 17 yaşında olan hazırdır; 14 puana kadar "az kaldı" gelişimi 0,8, daha uzağı 0,55 ile çarpar, takıma yaklaşınca ya da 20 yaşında kalkar), *kiralık gönder* (17 yaş, transfer dönemi, en çok 6 oyuncu; üç kulüpten biri: süresi kesin ama yavaş, dengeli, hızlı ama yedek kalabilir), *beklet* (düzenli, orta hızda). 19'una giren hazır ya da hazıra yakınsa A takıma çıkar, değilse ayrılır. Gençler artık kendiliğinden A takıma katılmaz; kadro 13 oynayabilir oyuncunun altına inerse en iyisi acil çıkar. Altyapıdan çıkan 15 hafta satılamaz.
**Bizim çocuklar:** müzede altyapıdan çıkıp A takımda oynayanlar, efsaneler üstte (`G.mz.P[id][9]`). İşaretleme 1.12 ile başladı, daha önce çıkanlar bilinmez.
**Hazırlık maçları:** ilk lig maçından önce, bütçe onaylanınca, en çok 3 maç, her biri 3 gün. Güçlü, dengeli ve zayıf üç rakip önerilir. Puan, istatistik, kart, güven, görev ve müze etkilenmez; bilet geliri, oynayanlara moral, 24 yaş altına küçük gelişim ve takım uyumu verir, sakatlık en çok 1 haftadır. Sonuçlar diziliş, plan, xG ve topla oynamayla yan yana listelenir.
**Kaptan ve duran toplar:** `tac(G.me).gor = { kap, pen, frk, kor }`, Kadro > Taktik. Liderlik soğukkanlılık, yaş ve kulüpteki süreden çıkar; kaptan takım uyumunu −4 ile +5 arasında değiştirir. Penaltıyı, serbest vuruşu ve korneri seçilen oyuncu kullanır; sahada değilse ya da seçim yoksa motor eskisi gibi seçer. Penaltı atışlarına (seri) etkisi yoktur.
**Gol tekrarı (`saha3.js`):** son üç saniyenin duruşları halka tampona yazılır, sevinçten sonra ağır çekimde üç açıdan biriyle (kale arkası, kenar, vuranın arkası) oynatılır. Yalnız görüntüdür, maç zamanı durur. Dokununca geçilir; 4x hızda, hareketli geçişler kapalıyken ve yedek bedende gösterilmez; Ayarlar'dan kapatılır. Ölçüm `test/tekrar-test.js` içindedir.

## Milliyet

- Oyuncuların çoğu Türk'tür. Yabancı payı lige göre artar: Süper Lig %45, 1. Lig %32, 2. Lig %16, PGL %3-5 (`uyruk.js`, `YORAN`). Altyapıdan yalnızca yerli oyuncu çıkar; yabancı sınırı kuralı yoktur.
- Yabancının memleketi yoktur, hemşehri sayılmaz. Adlar uydurmadır.

## Transfer listesi

- Satılık listesinde 48, kiralık listesinde 14 oyuncu tutulur (`motor.js`, `PAZAR`, `KIRPAZ`); her hafta bir bölümü yenilenir. Listeye alınan (`G.fav`) ve izletilen oyuncu yenilenmede düşmez ama başka kulübe gidebilir.
- Arama, mevki, yaş, güç, bedel, durum, milliyet ve lig filtreleri; yedi sıralama; kendi oyuncunla karşılaştırma (`pazar.js`). Sıralama ve karşılaştırma yalnızca gözlemcinin bildiği tahmini gücü kullanır.

## Çalışanlar

- Yedi görev vardır: yardımcı antrenör, kondisyoner, doktor, transfer sorumlusu, baş gözlemci, altyapı sorumlusu, sözleşme sorumlusu (`ekip.js`, `ROL`). Her görevde bir kişi, kulüpte en fazla 8 kişi. Her kişinin her görevde 1-5 becerisi vardır, etki göreve atandığı becerisiyle ölçülür.
- Maaş lig düzeyine göre belirlenir, kasadan ödenir, oyuncu maaş tavanına girmez. İşten çıkarma dört haftalık maaş tutar. Sezon sonunda küçük bir ihtimalle ayrılırlar, 65 yaşından sonra emekli olurlar.
- Transfer sorumlusu verilen tarife göre haftada en fazla bir oyuncu alır; bütçe, maaş tavanı ve transfer dönemi kuralları onun için de geçerlidir. Satışa yalnızca satış listesindeki oyuncular için karar verir.
