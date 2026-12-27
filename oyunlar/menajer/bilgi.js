// İlçe künyesi, ilceler.js sırasıyla: yüzölçümü km²|ilçe olduğu yıl|rakım m|öne çıkan ürün ve işler|görülecek yerler|komşu ilçeler. Boş alan: kaynakta net bilgi yok.
// Kaynak: Türkçe Vikipedi ilçe maddelerinden (Kasım 2023 ve Nisan 2026 dökümleri) otomatik ayıklandı, CC BY-SA 4.0; bir bölümü elle tamamlandı.
const ILCE_BILGI = `
#Edirne
455||18|seramik,üzüm,ayçiçeği,buğday,çeltik||İpsala,Keşan
545|1969|80|||Süloğlu,Uzunköprü
||14|çeltik,ayçiçeği,buğday,arpa,mısır||Meriç,Uzunköprü,Keşan,Enez
||110|çeltik,seramik,hayvancılık,sanayi,ayçiçeği||İpsala,Uzunköprü,Malkara,Gelibolu,Enez
||160|hayvancılık,ayçiçeği,buğday,arpa||Süloğlu,Kofçaz
|1936|29|ayçiçeği,buğday,çeltik,şeker pancarı,üzüm||Uzunköprü,İpsala
||41|seramik||
|1991|151|ayçiçeği,bal,sanayi||Havsa,Lalapaşa
||32|mermer,çeltik,sanayi,ayçiçeği,buğday||Meriç,İpsala,Keşan,Havsa
#Kırklareli
||60|sanayi,karpuz,ayçiçeği,buğday,hayvancılık||Lüleburgaz,Pehlivanköy
|||ormancılık|Dupnisa Mağarası|
|1959|433|hayvancılık||
1016||74|sanayi||Ergene,Babaeski,Pınarhisar,Muratlı
||209|ayçiçeği,tekstil,buğday,hayvancılık,mısır|Yarımburgaz Mağarası|Çorlu,Muratlı,Hayrabolu,Uzunköprü,Havsa,Lalapaşa
104|||hayvancılık,ayçiçeği,buğday,mısır,çeltik||
518||195|sanayi,hayvancılık|Pınarhisar Kalesi|Vize,Demirköy,Lüleburgaz
1090||182||Vize Kalesi,Yenesu Mağarası,Çömlektepe Höyüğü|
#Tekirdağ
86||160|ayçiçeği,buğday,sanayi,hayvancılık||Çorlu
531||182|tekstil,sanayi||Ergene,Çerkezköy,Silivri,Süleymanpaşa,Muratlı,Marmaraereğlisi
|||ayçiçeği,buğday||Lüleburgaz,Kapaklı,Süleymanpaşa,Muratlı,Çorlu
1009||63|seramik,ayçiçeği,buğday,sanayi|Hacılı Koyu|Muratlı
182|2012||sanayi|Kazak Gölü|
||260|hayvancılık,ayçiçeği,buğday,seramik,tekstil||Süleymanpaşa,Şarköy,Gelibolu,Keşan
175||70|liman,ayçiçeği,buğday,arpa,karpuz||
388|1957|80|||
620||160|||Vize
1053|||ayçiçeği,üzüm,liman|Rakoczi Müzesi|
487|||zeytin,ayçiçeği,buğday,arpa,tütün||Gelibolu,Malkara
#İstanbul
11||6|turizm|Büyükada,Heybeliada|
|||||Başakşehir,Büyükçekmece
||110|||Kadıköy,Üsküdar,Ümraniye,Sancaktepe,Maltepe
||9|üzüm,balıkçılık,sanayi|Küçükçekmece Gölü|Küçükçekmece,Başakşehir,Beylikdüzü
||92|tekstil||Güngören,Bahçelievler
17||68|||Bakırköy,Küçükçekmece,Bağcılar,Güngören
|||sanayi||Küçükçekmece,Bahçelievler,Güngören,Zeytinburnu
||110||Yarımburgaz Mağarası,Sular Vadisi|Arnavutköy,Sultangazi,Esenler,Küçükçekmece,Avcılar
|1990|69|üzüm,sanayi,tekstil||Gaziosmanpaşa,Eyüpsultan,Zeytinburnu,Esenler
18|1930|21|||Şişli,Beyoğlu,Sarıyer
310||124|sanayi|Yoros Kalesi|Şile,Çekmeköy,Üsküdar,Ümraniye
39||109|sanayi,liman,mermer,bal,balıkçılık|Beylikdüzü Yaşam Vadisi|Avcılar,Büyükçekmece
||58|||Şişli,Beşiktaş
|||||Beylikdüzü,Esenyurt,Silivri,Çatalca,Arnavutköy
|1926|105|ayçiçeği,hayvancılık,sanayi,tekstil|Çatalburgaz Kalesi,Büyükçekmece Gölü,Durusu Gölü|Büyükçekmece,Silivri
152||150|buğday,arpa||Beykoz,Şile,Ümraniye,Sancaktepe
|1993|127|||Sultangazi,Gaziosmanpaşa,Bayrampaşa,Zeytinburnu,Başakşehir,Güngören
||55||Küçükçekmece Gölü|Büyükçekmece
228||71|||Sultangazi,Gaziosmanpaşa,Bayrampaşa
||29|turizm||Zeytinburnu
|1963|104|||Bayrampaşa,Esenler,Eyüpsultan,Sultangazi
||45|||Zeytinburnu,Esenler,Bakırköy,Bahçelievler,Bağcılar
|1930|||Haydarpaşa Koyu,Kalamış Koyu|Üsküdar,Ataşehir,Maltepe
|||sanayi|Sadabad|
||65|sanayi|Aydos Dağı|Maltepe,Sancaktepe,Sultanbeyli,Pendik
||10|sanayi|Küçükçekmece Gölü|Avcılar,Başakşehir,Bahçelievler,Bakırköy
||324|||Kadıköy,Kartal,Sancaktepe,Ataşehir
||39|tersane,sanayi||Gebze,Şile,Kartal,Sancaktepe,Sultanbeyli
63|2008|184|||Kartal,Maltepe,Ataşehir,Ümraniye,Çekmeköy,Pendik,Sultanbeyli
||59|balıkçılık,tersane||Beşiktaş
858|||üzüm,balıkçılık,fındık,elma,ceviz|Silivri Kalesi|Çorlu,Marmaraereğlisi,Büyükçekmece,Çatalca
35||135||Aydos Kalesi,Aydos Dağı|Kartal,Pendik,Sancaktepe
37||84|balıkçılık||Eyüpsultan,Esenler,Gaziosmanpaşa,Başakşehir
800||29|üzüm,turizm|Seyrek Kalesi,Gürlek Mağarası,Şile Kalesi|Kandıra,Derince,Körfez,Gebze,Pendik,Çekmeköy,Beykoz
|1987|99|||Beşiktaş,Beyoğlu
138||108|||Gebze,Çayırova,Darıca
46||152|sanayi||Üsküdar,Ataşehir,Sancaktepe,Çekmeköy,Beykoz
||30||Kurtlar Vadisi|Beykoz,Ümraniye,Ataşehir,Kadıköy
12|1957|24|zeytin,sanayi,hayvancılık||Fatih,Bayrampaşa,Güngören,Bakırköy,Esenler
#Çanakkale
||301|zeytin,hayvancılık,turizm|Assos Antik Kenti,Babakale Kalesi,Mıhlı Şelalesi|Edremit,Bayramiç,Ezine
1204||108|||
1310||28|sanayi,hayvancılık|Şahmelek Koyu,Kaz Dağı|Gönen,Çan
||12|üzüm,balıkçılık,turizm,domates|Bozcaada Kalesi|
887||84|hayvancılık,seramik,sanayi,kömür|Kaz Dağı|Biga,Yenice,Bayramiç
||9||Bigalı Kalesi,Kilitbahir Kalesi,Seddülbahir Kalesi|Gelibolu
||||Kestanbol Kaplıcaları,Geyikli Plajı,Ezine Plajı|Bayramiç,Ayvacık
823||34|balıkçılık|Gelibolu Kalesi|
285||50|hayvancılık,balıkçılık,turizm,liman|Sualtı Millî Parkı,Tuz Gölü|Gelibolu
821||13|kiraz,incir|Çimpe Kalesi|Gelibolu
||2|seramik,turizm,sanayi,zeytin,domates|Troya Antik Kenti,Çimenlik Kalesi,Sultaniye Kalesi|
1381||275||Güre Dağı,Asar Dağı|Çan,Bayramiç
#Balıkesir
||305|sanayi,hayvancılık|Balıkesir Saat Kulesi|
305||7|zeytin,turizm,mandalina,antep fıstığı,pamuk||Gömeç
||150|üzüm,madencilik,sanayi,seramik,buğday|Manyas Gölü|Manyas,Gönen,İvrindi,Havran
755||15|sanayi,liman,madencilik,mısır,şeker pancarı|Kuş Cenneti Millî Parkı,Manyas Gölü,Kuş Gölü|Erdek,Manyas,Gönen,Karacabey
1108||165|kiraz,kestane,ormancılık,elma,incir|Bigadiç Kalesi,Ulus Dağı|Sındırgı,Dursunbey
420||23|zeytin,turizm||Edremit
||644|hayvancılık,ormancılık,sanayi,elma,buğday||
||29|turizm,zeytin|Kazdağı Millî Parkı,Sarıkız Plajı,Belediye Halk Plajı|Ayvacık,Bayramiç,Havran,Burhaniye
||14|zeytin,turizm,soğan,balıkçılık,liman||
223|1991|14|zeytin,pamuk,buğday,domates,biber|Kızçiftliği Höyüğü,Madra Dağı|Ayvalık
||41|sanayi,turizm,çeltik|Alacaoluk Kalesi,Babayaka Kalesi,Daskylitis Gölü|Manyas,Bandırma,Biga,Erdek,Balya
565||43|zeytin,mandalina,sanayi,pamuk||
|1944|276|buğday,arpa,mısır,üzüm,elma||Savaştepe,Havran,Balya,Altıeylül
695||294|kavun,hayvancılık,sanayi||Susurluk,Altıeylül
889|1953|88|şeftali,elma,çilek,ormancılık||Dursunbey
634||48|||Bandırma,Gönen,Susurluk,Balya
134||28|mermer,turizm,zeytin,balıkçılık||
||277|||
||229|hayvancılık||Dursunbey,Bigadiç
652|||hayvancılık,ayçiçeği,buğday,domates,biber|Ilıcaboğazı Kaplıcaları,Yıldız Köyü Kaplıcaları|Mustafakemalpaşa,Karacabey,Manyas,Karesi
#Bursa
||816|sanayi,çilek,buğday,arpa,hayvancılık||Orhaneli,Mustafakemalpaşa,Dursunbey
||7|zeytin,elma,şeftali,domates,biber|İznik Gölü|Armutlu,Çınarcık,Orhangazi,Yenişehir,Gürsu
106||111|sanayi,tekstil||Gemlik
||688|madencilik,ayçiçeği,buğday,arpa,mısır|Asar Dağı,Küplü Dağı|
||295|ormancılık,kestane,çilek,sanayi,tekstil|Oylat Mağarası,Oylat Kaplıcaları|
|||zeytin,seramik,üzüm,turizm,elma|İznik Gölü|
1158||36|pamuk,ayçiçeği,buğday,arpa,mısır|Ayvaini Mağarası,Uluabat Gölü,Ulubat Gölü|Nilüfer,Mudanya,Mustafakemalpaşa,Bandırma,Susurluk
640||1050|kiraz,vişne,çilek,nohut,tütün||İnegöl,Domaniç,Tavşanlı,Orhaneli
396||122|tekstil,şeftali||
||8|zeytin,üzüm,ayçiçeği,soğan,balıkçılık||Karacabey,Osmangazi,Nilüfer
||40|arpa,mısır,sanayi,zeytin,üzüm|Suuçtu Şelalesi,Uluabat Gölü,Manyas Gölü|Orhaneli,Büyükorhan,Karacabey,Nilüfer,Dursunbey,Susurluk
552||201|sanayi,buğday,arpa,soğan,domates|Uluabat Gölü|Osmangazi,Orhaneli,Mudanya,Mustafakemalpaşa,Karacabey
838||513|vişne,çilek,hayvancılık|Adranos Kalesi|Keles,Mustafakemalpaşa,Nilüfer,Büyükorhan
506||121|sanayi,hayvancılık,ormancılık|İznik Gölü|Karamürsel,Gemlik,Yenişehir,İznik
621||201|üzüm,elma,kiraz,şeftali,ceviz|Bursa Kalesi,Balabancık Kalesi|Nilüfer,Mudanya
720||230|sanayi,domates,biber||İnegöl,İznik,Orhangazi,Gemlik
110||308|sanayi,buğday,arpa,kiraz,şeftali||
#Yalova
113||16|||
||20|turizm,zeytin|Armutlu Kaplıcaları|Gemlik
||15||Erikli Yaylası|
136|||kiraz,seracılık||Karamürsel
||2|||Orhangazi,Gemlik,İznik
67|1995|134|turizm||Çınarcık
#Kocaeli
||580|kiraz||Kartepe,İznik
23||68|||
23||104|sanayi,zeytin,üzüm|Darıca Kalesi|Gebze,Tuzla
198||14|||
125|||sanayi|Liyssa Kalesi|Körfez,Gebze
||188|sanayi|Ballıkayalar Tabiat Parkı|Dilovası,Darıca,Çayırova,Pendik,Tuzla,Şile
217||31|sanayi,tersane||
||4|sanayi||Kandıra,Adapazarı,Kartepe,Derince
||49|hayvancılık|Kerpe Koyu|
262||20|||
301||15||Kartepe Dağı|
301||5||Hereke Kalesi|Dilovası,Şile,Derince
#Sakarya
324||29|sanayi,fındık||
||50|fındık,mısır,ormancılık,sanayi,buğday||
75|2008|38||Arifiye Sapanca Gölü|Sapanca,Adapazarı
136||33|sanayi,buğday,mısır||Akyazı,Hendek,Serdivan,Adapazarı
||42|fındık,buğday,mısır,şeker pancarı||Adapazarı
||84|kiraz,üzüm,elma,şeftali,limon|Çoban Kalesi|Karapürçek,Taraklı,Pamukova,Sapanca,Adapazarı,Osmaneli,Gölpazarı
646|1954|177|fındık,sanayi||
||150|hayvancılık,fındık,buğday,arpa,mısır||Akyazı,Geyve
411|1954|7|fındık,turizm,buğday,mısır||Kocaali,Hendek,Kaynarca
||50|hayvancılık|Acarlar Gölü|Karasu,Kandıra,Adapazarı
254||45|fındık,bal,sanayi,hayvancılık,turizm|Çam Dağı|Hendek,Karasu
289||97|||Geyve,Sapanca,Adapazarı,Osmaneli
|1957|56|kiraz,turizm|Sapanca Gölü|Arifiye,Geyve,Pamukova
130||29||Sapanca Gölü|
145||83|||
292||444|||Geyve,Gölpazarı
#Bilecik
860||748|sanayi,elma,bal||Pazaryeri,Söğüt,İnönü,Tavşanlı,Domaniç,İnegöl
670||539|||Geyve,Taraklı,Yenipazar,İnhisar,Söğüt,Osmaneli
244|1990|221|||Gölpazarı,Yenipazar,Sarıcakaya,Mihalgazi,Tepebaşı,Söğüt
||513|madencilik,kestane||İnhisar
490|1926|110|zeytin,karpuz||Pamukova,Geyve,Gölpazarı,İznik
324||805|hayvancılık,ceviz,seramik|Ahı Dağı|Bozüyük,İnegöl
523||682|seramik|Ertuğrul Gazi Türbesi|Gölpazarı,İnhisar,Bozüyük
273||617||İnkaya Mağarası|Sarıcakaya,Gölpazarı,İnhisar,Mihalgazi
#Kütahya
941||1029|buğday,arpa,şeker pancarı,nohut,haşhaş||
731||1030|||
429||1005||Aizanoi Antik Kenti|
539||874|||
250||1230||Başkomutanlık Tarihî Millî Parkı|
951||901|domates,soğan,sarımsak,seracılık,üzüm||
1193||732||Murat Dağı|
370||751|hayvancılık,sanayi||Emet,Gediz
||949|seramik,porselen,mısır|Kütahya Kalesi,Banaz Kalesi|Tavşanlı,Çavdarhisar,Gediz
||925|hayvancılık,tekstil,elma,kiraz,vişne||
||818|kestane|Eynal Kaplıcaları,Naşa Kaplıcaları|Emet
229||982|hayvancılık,sanayi|Şaphane Dağı|Gediz,Pazarlar
1899||850|madencilik,kömür,sanayi|Göbel Kaplıcaları|
#Eskişehir
||765|||Sarıcakaya,Beylikova,Mahmudiye
|1987|769|hayvancılık||Alpu,Mahmudiye,Sivrihisar
858||877|hayvancılık,buğday,arpa,nohut,seramik||
828||889|ayçiçeği,buğday,arpa,şeker pancarı,haşhaş||
||1223||Yazılıkaya Vadisi|
345|1987|831|||
|1950|887|atçılık||
||213|||
1809||1323|hayvancılık,madencilik,kiraz|Gürleyik Doğal Şelalesi|Nallıhan,Beypazarı,Polatlı
||800|lületaşı,sanayi|Odunpazarı Evleri|
382||216|mermer||Yenipazar,Nallıhan,Mihalgazi,İnhisar,Alpu
||978|sanayi,şeker pancarı||
||1115|lületaşı|Sivrihisar Ulu Camii|
||800|sanayi||
#Düzce
380||10|fındık|Cuhallı Plajı|Adapazarı,Ereğli
113||132|fındık,mısır,hayvancılık||Gümüşova
85|1990|190|fındık,bal,tütün,sanayi,tekstil||
228||130|fındık,hayvancılık,tekstil|Efteni Gölü|
|||fındık||Cumayeri
237||296||Bolu Dağı|Yığılca
||146|fındık,sanayi||
636||331|fındık,buğday,arpa,mısır|Hasanlar Barajı Gölü|Kaynaşlı,Alaplı,Ereğli,Mengen
#Bolu
634|1990|1166|||Gerede,Yeniçağa
||1331|şeker pancarı|Asar Kalesi,Keçi Kalesi,Arkut Dağı|Kızılcahamam,Çamlıdere,Çerkeş,Eskipazar,Dörtdivan,Mengen,Yeniçağa
||747||Göynük Şelalesi,Çubuk Gölü,Çubuk Yaylası|
562||1308|||Seben,Beypazarı
874||615||Çorakkadirler Yaylası,Göl Yaylası|
||1000||Abant Gölü|Dörtdivan,Yeniçağa,Gerede,Mengen,Göynük,Mudurnu,Seben
1314||872|hayvancılık|Babas Kaplıcası|Adapazarı
683||754|elma|Seben Dağı|
163||1001||Yeniçağa Gölü|
#Zonguldak
||15|fındık,balıkçılık,sanayi||
490||36|tekstil,sanayi,hayvancılık,liman||
|1924|91|ceviz,bal|Yedigöller Millî Parkı,Madencioğlu Şelalesi,Beykoz Kalesi|
|||sanayi,çilek,liman|Cehennemağzı Mağaraları|
183||65|||Çaycuma
|2012||balıkçılık|Cumayanı Mağarası,Kızılelma Mağarası,İnağzı Mağarası|Çaycuma
177|2012||hayvancılık,ormancılık,turizm||
|||hayvancılık,sanayi,kömür|Kutsal İbadet Mağaraları,Filyos Vadisi|Kilimli,Kozlu
#Bartın
||14||Amasra Kalesi,Gürcüoluk Mağarası,Göldere Şelalesi|
152||13|||Amasra,Cide
|||||Amasra,Kurucaşile
909||179|||Safranbolu,Pınarbaşı,Azdavay
#Karabük
||909|hayvancılık,ormancılık||
754|||hayvancılık,ormancılık,sanayi,tekstil,turizm|Hadrianapolis Antik Kenti,Yazıboy Mağarası,Asar Kalesi|Çerkeş,Ovacık,Mengen,Gerede
||270|sanayi,tekstil|İncekaya Kanyonu,Şeker Kanyonu,Hızar Mağarası|Küre
398|||||Eskipazar,Safranbolu,Bayramören,Çerkeş,Araç
||504|üzüm,turizm,ormancılık,hayvancılık|Hızar Mağarası,Ağzıkara Mağarası|Ovacık,Eflani,Ulus,Araç
777|||||
#Kastamonu
28|1945|14|||
225||1169|||Seydiler,Küre,Azdavay,Daday
1446||677||Araç Kalesi,Şaban Kalesi,Erenbaba Kalesi|
759|1946|839|hayvancılık,madencilik|Küre Dağları Millî Parkı,Çatak Kanyonu,Horma Kanyonu|
308||42|||Abana,Küre,Devrekani,Çatalzeytin,İnebolu
||23|hayvancılık,ormancılık,tersane,üzüm|Çoban Kalesi,Timle Kalesi,Gazallı Kalesi|Doğanyurt,Şenpazar,Azdavay,Pınarbaşı,Kurucaşile
272|1954|12|||Devrekani,Türkeli,Abana,Bozkurt
||866|hayvancılık,sanayi,ormancılık,bal||
715||1082|hayvancılık||Taşköprü,Seydiler,Küre,İnebolu,Bozkurt,Çatalzeytin
193||19|kestane,bal,fındık,ceviz,balıkçılık||Cide,İnebolu,Şenpazar,Azdavay,Küre
417||462|||Taşköprü
445||869|||
||11|||Bozkurt,Doğanyurt,Devrekani,Küre
||981|ormancılık||
||775||Kastamonu Kalesi|Kalecik,Tosya,Bafra
546||671||Valla Kanyonu,Ilıca Şelalesi,Ilgarini Mağarası|Azdavay,Ulus,Cide,Daday,Eflani
233||1032|||
252||378|sanayi|Şehriban Kanyonu|Cide,Azdavay,Doğanyurt
1758||556|sarımsak,sanayi,hayvancılık,elma,buğday|Pompeiopolis Antik Kenti|Devrekani,Hanönü
1302||837|sanayi,çeltik||Ilgaz
#Çankırı
234||1246|hayvancılık,buğday,arpa,seracılık|Dumanlı Dağı|Çerkeş,Kurşunlu
310||857|hayvancılık||Araç,Çerkeş,Ovacık,Kurşunlu
||1131|tekstil,buğday,hayvancılık,sanayi,bal|Çal Yaylası,Işık Dağı,Dumanlı Dağı|Ovacık,Bayramören,Atkaracalar,Gerede,Eskipazar,Kızılcahamam
||947|kiraz,hayvancılık|Dümeli Höyüğü|Şabanözü,Korgun
845||931|||Yapraklı,Korgun,Kurşunlu,Tosya,İhsangazi
|||çeltik,hayvancılık,sanayi,buğday,arpa||Bayat
378||909|||
609||1128|||Bayramören,Ilgaz,Korgun,Şabanözü,Atkaracalar
||731|tuz|Çankırı Tuz Mağarası,Bakkal Gölü|
706||1260|||
594|1944|1030|hayvancılık,sanayi,seracılık|Sanı Dağı|Kurşunlu,Kalecik,Eldivan
741||1204|||
#Ankara
369||1035|||Çubuk,Kalecik,Elmadağ
|1953|1196||Ankara Kalesi|Pursaklar,Keçiören,Mamak
||954|domates|Asartepe Kanyonu|
|||||
1697||684||İnözü Vadisi|
782||1237||Çamlıdere Aluç Dağı|Kızılcahamam,Gerede,Güdül,Beypazarı
||1099|||Gölbaşı,Mamak
1198|1920|999|||Kalecik,Pursaklar,Kahramankazan,Akyurt,Kızılcahamam
||1099|bal|İdris Dağı|Bahşılı,Kalecik,Akyurt,Mamak
||853|||Sincan,Yenimahalle
222|1990|912||Hirfanlı Baraj Gölü|Şereflikoçhisar
1364||977||Mogan Gölü,İmrahor Vadisi|Haymana,Çankaya
540||737|turizm|Kirmir Çayı Vadisi,İnözü Vadisi,Kirmir Vadisi|Ayaş,Çamlıdere,Beypazarı,Kızılcahamam
2164||1219||Gavur Kalesi|Gölbaşı,Polatlı
|1987|886|kavun,buğday,seracılık,sanayi,bal|Karalar Asarkaya Mağarası|
1110||713||Kalecik Kalesi,Kızılırmak Vadisi|Akyurt,Çubuk,Elmadağ,Şabanözü
159||1026|||
||985||Soğuksu Millî Parkı|
321||1159||Hüseyin Gazi Dağı|Altındağ,Elmadağ,Bala,Çankaya
||629|domates,biber,çeltik,patates,turizm|Ilıca Şelalesi|
3618|1926|876|buğday,arpa,sanayi,şeker pancarı,kavun||
169||1058|||Kahramankazan,Çubuk,Altındağ,Keçiören
880||794|sanayi,hayvancılık||Etimesgut,Yenimahalle,Polatlı,Ayaş
2155||947|seramik|Koçhisar Kalesi,Tuz Gölü|
219||877|sanayi||Etimesgut,Sincan,Polatlı
#Kırıkkale
||687|||
623||867|hayvancılık,şeker pancarı|Denek Dağı|Sulakyurt,Keskin,Delice
223||1236|sanayi||Karakeçili
970||680|patates,buğday,üzüm,kavun,mısır||Keskin,Balışeyh,Sulakyurt
137|1990|841|ceviz,çeltik,üzüm||Bahşılı,Çelebi,Bala
||1154|tekstil,patates,bal,balıkçılık,hayvancılık||Delice,Balışeyh
||712|sanayi||
708||827|buğday,hayvancılık,bal,arpa,karpuz||Delice,Balışeyh
304||704|||
#Çorum
||921||Alacahöyük|
||697|hayvancılık,kömür,ormancılık||
264||1014||Hattuşa Antik Kenti,Yazılıkaya|
229||510|üzüm,ceviz,çeltik||
||730|üzüm,sanayi,ceviz,buğday,çeltik||Uğurludağ
||396|çeltik,soğan,ormancılık||
196|1990|715|hayvancılık,buğday,arpa,çeltik,şeker pancarı|Köse Dağı,Eğerci Dağı|
825||813|buğday,hayvancılık|Mecitözü Saat Kulesi|
||820|leblebi,sanayi,seramik|Çorum Saat Kulesi,Çorum Müzesi|
|1990|650|ceviz,çeltik,bal||
300||811|buğday,arpa,şeker pancarı,nohut,mercimek|İncesu Kanyonu|
1273||419|çeltik|Koyunbaba Köprüsü,Kandiber Kalesi,Osmancık Kalesi|
||761|leblebi,buğday|Sungurlu Saat Kulesi|
428||809|ayçiçeği,buğday,arpa,çeltik,soğan||
#Samsun
|||balıkçılık,hayvancılık,fındık,mısır,ceviz|Nebiyan Dağı|Atakum
|||||
253||797|||
351||61|turizm|Atakum Sahili|
382||78|fındık,buğday,mısır,balıkçılık,hayvancılık|Suat Uğurlu Barajı Gölü,Hasan Uğurlu Barajı Gölü,Yeşilırmak Vadisi|
1503||25|tütün,sanayi,karpuz|Kızılırmak Vadisi,Nebiyan Dağı|Alaçam,Kavak,Vezirköprü
||61|sanayi||İlkadım
774||27|fındık,çeltik|Çarşamba Ovası|Tekkeköy,Terme,Salıpazarı,Ayvacık
||632||Havza Kaplıcaları,İkizari Kalesi|Kavak,Ladik,Merzifon
||61|sanayi,liman,tütün|Amisos Tepesi,Bandırma Gemi Müze|Canik,Atakum,Kavak
||569|mısır,elma,buğday,arpa,patates|Kale Doruğu Höyüğü|Asarcık,Havza,İlkadım,Bafra,Ladik
||924|buğday,mısır,tütün,sanayi,seramik|Ladik Gölü,Kapaklı Kaplıcası|
||84|kestane,bal,çilek,fındık,mısır|Garpu Kalesi|Terme,Ayvacık,Çarşamba
326|1988|||Tekkeköy Mağaraları|
||10|mısır,sanayi,fındık,çeltik|Simenlik Gölü|Çarşamba,Ünye,Salıpazarı,İkizce
||348||Şahinkaya Kanyonu,Aşağı Kızılırmak Vadisi|Alaçam,Bafra,Osmancık,Saraydüzü
|1991|16|tütün,balıkçılık||
#Sinop
862||11|ormancılık,buğday||Boyabat,Türkeli,Erfelek
1512||328|ormancılık,sanayi,hayvancılık,buğday,arpa|Boyabat Kalesi,Gökırmak Vadisi|Durağan,Ayancık,Gerze,Erfelek,Saraydüzü
411||192|sanayi,buğday,arpa,mısır,bal|Güzelceçay Vadisi|Durağan,Gerze,Yakakent,Alaçam
||219|çeltik,hayvancılık||Dikmen,Boyabat,Saraydüzü
412||186|kiraz,kestane,sanayi,hayvancılık,fındık||Ayancık,Boyabat
||43|sanayi,buğday,arpa,mısır,tütün||Boyabat,Dikmen
||18|sanayi|Sinop Kalesi|Boztepe
334||423|sanayi,çeltik||Osmancık,Vezirköprü,Kargı,Boyabat,Durağan
263|1957|11|ormancılık,sanayi,tekstil,kestane,ceviz||Ayancık,Çatalzeytin
#Amasya
591||523|||
629||819|buğday,arpa,şeker pancarı,soğan,tütün|Tavşan Dağı,Ereğli Dağı,İnegöl Dağı|Merzifon,Osmancık,Hamamözü
204|1990|687|||Gümüşhacıköy,Laçin,Osmancık
|||elma,turizm|Amasya Kalesi,Kral Kaya Mezarları|
888||741||Bulak Kalesi|
456|1946|551|||
971|1944|241|||Koyulhisar,Erbaa
#Tokat
|1954|852|vişne,ceviz,sanayi|Akıncı Kalesi,Almus Baraj Gölü|Reşadiye
444|1944|1189|hayvancılık||
246|1990|1567|sanayi,patates,elma,buğday,arpa||Reşadiye
||235|tekstil,sanayi,üzüm,seracılık,ormancılık|Boğazkesen Kalesi|Taşova,Turhal
||623|üzüm|Tokat Kalesi,Ballıca Mağarası|
||359|sanayi,buğday,arpa,ceviz,ayçiçeği|Niksar Kalesi,Çamiçi Yaylası,Dönek Dağı|
188|1987|574||Ballıca Mağarası,Ocaklı Şelalesi,Kaz Gölü|Artova
||522|hayvancılık,madencilik|Kelkit Vadisi|Almus,Başçiftlik
266||1036|buğday,şeker pancarı||
940||536|sanayi,tekstil||Erbaa,Zile
280|1987|1080|||
|||kiraz,üzüm,hayvancılık,şeker pancarı,domates||Turhal,Artova,Kadışehri,Çekerek,Göynücek
#Ordu
||1281|fındık,mısır,hayvancılık||Ünye
410|||fındık,bal|Boztepe|
250||741|patates,fındık,hayvancılık,mısır|Perşembe Yaylası,Van Gölü|Mesudiye
||587|fındık,sanayi|Sarıçiçek Yaylası|Fatsa,Çatalpınar,Gürgentepe
101||146|fındık,hayvancılık,mısır||
102||757|||Ünye,İkizce
||13|fındık,çeltik,mısır,patates,sanayi|Perşembe Yaylası|Perşembe,Ünye,Korgan,Çamaş,Çatalpınar,Kumru
421|||fındık,hayvancılık|Gök Gölü|
62|1987|12|fındık,ceviz,kestane,bal,hayvancılık||
185|1987|1236|||Çamaş,Ulubey,Gölköy,Çatalpınar,Kabataş
148||140|||
|1990|578|ceviz,seracılık||
||446|fındık,hayvancılık,buğday,arpa,patates||Gölköy,Korgan,Çatalpınar,Gürgentepe
254||770|bal,fındık||
296||459|||Korgan,Fatsa,Ünye
||1114|hayvancılık||
||9|||Altınordu,Fatsa,Ulubey
295|1958|597|fındık||Perşembe,Gürgentepe,Mesudiye,Gölköy,Kabadüz
||10|fındık,madencilik,mısır|Ünye Kalesi|Fatsa,Terme,İkizce,Çaybaşı,Akkuş,Kumru
#Giresun
1138||1475|şeker pancarı,patates||
721||16|fındık,hayvancılık,turizm|Bektaş Yaylası|Piraziz,Altınordu,Kabadüz
444|1990|1050|buğday,bal||Alucra,Gölova
142||184|||
||273|fındık,bal,turizm|Kuşluhan Kalesi,Kümbet Yaylası,Bektaş Yaylası|Keşap,Yağlıdere
||194|||
248||9|liman,turizm|Andoz Kalesi,Espiyeli Çepniler Güvendi Yaylası|Tirebolu,Güce,Keşap,Yağlıdere,Alucra,Kürtün
||11|çay,fındık,hayvancılık,mısır,patates|Eynesil Kalesi,Görele Kalesi|
237||10||Koralla Kalesi|Tirebolu,Beşikdüzü
||342|bal,kestane,hayvancılık,fındık,kiraz|Şaban Kalesi,Ağaçbaşı Yaylası|
222||29|çay,bal,kiraz,fındık,balıkçılık||Dereli,Espiye,Yağlıdere
||10|çay,fındık||Bulancak,Dereli,Keşap
||17|çay,fındık,bal,balıkçılık,mısır|Bendehor Kalesi,Kozlar Kalesi|Bulancak
1396|1933|1371||Şebinkarahisar Kalesi,Kelkit Vadisi|Suşehri,Koyulhisar,Alucra
||18|çay,liman,fındık,mısır|Tirebolu Kalesi|Doğankent,Espiye,Görele,Güce
327||104|bal,fındık,hayvancılık,ormancılık||Espiye,Alucra,Keşap,Dereli
#Trabzon
375||11|fındık,zeytin,tütün,balıkçılık,hayvancılık|Sera Gölü,Hıdırnebi Yaylası,Kayabaşı Yaylası|Çarşıbaşı,Vakfıkebir,Düzköy,Maçka,Ortahisar
464||7|çay,fındık,mısır,turizm|Asmasu Şelalesi,Kalecik Kalesi,Canayer Kalesi|Arsin,Sürmene
157||21|mısır,patates,domates,biber,fındık||Araklı,Yomra
84|1987|10|||
66|1990|10|||Akçaabat,Vakfıkebir
574|1947|309|çay,turizm|Uzungöl|
89|1990|200|||Hayrat,Çaykara,Köprübaşı
125|||||Vakfıkebir,Akçaabat,Tonya,Maçka
244|1990|176|çay,hayvancılık,ormancılık,fındık||
189||303|hayvancılık,fındık,mısır|Harman Yaylası,Manahoz Vadisi,Küçükdere Vadisi|Sürmene,Çaykara,Dernekpazarı
||351|turizm|Sümela Manastırı,Lişer Yaylası,Şolma Yaylası|Tonya,Düzköy,Akçaabat,Ortahisar,Torul
||9|çay,fındık,buğday,arpa,üzüm|Solaklı Vadisi|Hayrat
235|||fındık,liman|Trabzon Kalesi,Boztepe|Yomra,Akçaabat,Maçka
|||turizm|Zarha Kalesi,Karadere Vadisi|Araklı,Köprübaşı
161||335|hayvancılık,fındık,mısır,patates,bal|Ağasar Vadisi|
||733|hayvancılık|Ağasar Vadisi|Düzköy,Maçka,Vakfıkebir
141||12|fındık,balıkçılık,hayvancılık||Beşikdüzü,Tonya,Düzköy,Çarşıbaşı,Akçaabat
200||14|elma,üzüm||Arsin,Ortahisar
#Rize
376||5|fındık,mısır|Tabrika Yaylası|Fındıklı
885|1957|298|çay,turizm,hayvancılık,bal|Peçamçoy Şelalesi,Deniz Gölü,Meterez Gölü|Çayeli,Hemşin,İkizdere,Yusufeli
442||13|çay||Çamlıhemşin,İkizdere,Güneysu
28|1990|18|çay,sanayi||
383||7|fındık,bal,hayvancılık||Arhavi,Ardeşen
||165|çay,sanayi,hayvancılık||Çayeli,İkizdere
||316|||Çamlıhemşin
||554|bal,fındık,mısır,patates|Anzer Yaylası,Ovit Yaylası,Demirkapı Yaylası|
||7|çay,balıkçılık,hayvancılık||Derepazarı
107|1957|128|çay,sanayi,mısır,fındık,ceviz|Çağlayan Köyü Şelalesi|İkizdere
||6|çay,portakal,limon||Çayeli,Güneysu,İkizdere,Derepazarı,Kalkandere
||5|çay,sanayi,tütün,kiraz,mısır||
#Artvin
|1945|486|tütün|Ardanuç Kalesi|
407|1954|7|çay,fındık,mısır,üzüm|Mençuna Şelalesi|Hopa,Fındıklı
805|1928|124|çay,seramik,fındık,mısır,hayvancılık|Borçka Kalesi,Maral Şelalesi|Hopa,Murgul,Şavşat
||8|çay,balıkçılık|Hupati Kalesi|Kemalpaşa,Borçka,Arhavi
74||71|||
||500||Artvin Kalesi,Çoruh Vadisi|
301||952|bal|Murgul Vadisi|Yusufeli,Borçka
||1108|sanayi,fındık,elma,kiraz,vişne|Şavşat Kalesi,Satleli Kalesi,Balık Gölü|Ardanuç,Borçka
2327||601|hayvancılık|Armaşen Kalesi,Kaçkar Dağı|Çamlıhemşin,Murgul
#Gümüşhane
||1408|bal,buğday,arpa,mısır,şeker pancarı|Kelkit Yaylası,Ernek Yaylası,Pernek Yaylası|Köse
353||1575|||Kelkit,Demirözü
|1990|593||Giresun Kalesi,Cezere Kalesi,Harşit Vadisi|Beşikdüzü,Espiye
||1150||Canca Kalesi|
965||1407|mermer,şeker pancarı,patates,elma,hayvancılık||Torul,Alucra
973||940||Torul Kalesi|Maçka,Alucra,Şiran
#Bayburt
446|1987|1623|||Çaykara
594||1684|||
||1550|hayvancılık,sanayi,şeker pancarı,bal|Bayburt Kalesi|
#Erzincan
1062||1525|||Tercan,Otlukbeli
1382||1103|hayvancılık,bal||Kemah,Kemaliye,Divriği,İmranlı
||1067|ceviz|Kemah Kalesi,Van Gölü|
1207||944|hayvancılık,halı,ceviz,arpa,üzüm|Kemaliye Karanlık Kanyonu,Karasu Vadisi|İliç,Divriği
||1185|hayvancılık,sanayi,buğday,arpa,patates|Kelkit Vadisi|Çayırlı,Üzümlü,Kemah,Refahiye
320|1990|1760|||Demirözü,Tercan,Çayırlı
||1588|hayvancılık,bal,ceviz,buğday,karpuz||İmranlı
1614||1432|||
591||1437|üzüm||Tercan
#Sivas
432||1062||Yukarı Kelkit Vadisi|Suşehri,Gölova,İmranlı
654||1453||Mergesen Yaylası,Yücekaya Yaylası|Şarkışla,Ulaş,Kangal
||1013|madencilik|Divriği Ulu Camii ve Darüşşifası,Divriği Kalesi,Çaltı Çayı Vadisi|İliç,Kemaliye,Kangal,İmranlı
370||1298|||Hafik,Koyulhisar
1131||1214||Gemerek İlçesi Sızır Şelalesi,Pur Dağı|Şarkışla
286||1332||Yukarı Kelkit Vadisi|Akıncılar,Çamoluk
2632||1324||Gökpınar Gölü,Şuğul Vadisi|Kangal,Sarız
1765||1311||Tekur Kalesi,Hafik Gölü,Lota Gölü|Doğanşar,Kangal
1292||1602|||Refahiye,İliç,Divriği,Zara,Suşehri,Akıncılar
3342||1526||Yarhisar Höyüğü|Hafik,Ulaş,Gürün,Divriği,Altınyayla
||943|domates,hayvancılık,ormancılık,bal,sanayi|Eğriçimen Yaylası,Kelkit Vadisi,Eğriçimen Höyüğü|
||1285|sanayi,buğday,arpa,şeker pancarı,patates|Değirmenaltı Şelalesi,Sivas Kalesi,Sıcak Çermik Kaplıcaları|Hafik,Ulaş,Altınyayla,Şarkışla,Yıldızeli
||1063|hayvancılık,buğday||Akıncılar,İmranlı,Koyulhisar,Şebinkarahisar
||1180|hayvancılık|Şarkışla Kalesi,Atatürk Kalesi,Kanak Çayı Vadisi|Altınyayla,Gemerek,Akdağmadeni
||1382|hayvancılık,tekstil||
||1368|ayçiçeği,şeker pancarı,patates|Yıldız Dağı,Çal Dağı|
2616||1350||Tödürge Gölü,Kızılçan Gölü|İmranlı
#Yozgat
1810||1312|elma,vişne,şeftali,kayısı||Şarkışla,Çayıralan,Saraykent,Kadışehri
|1991|857|kavun,buğday,soğan,üzüm|Kazankaya Kanyonu|Çekerek,Sorgun
||1070|buğday,arpa|Bozok Yaylası,Cavlak Kaplıcası|Yenifakılı,Kozaklı,Felahiye
205||1221|ayçiçeği,buğday,arpa,patates,kayısı||Çayıralan,Felahiye
||1359|turizm,mermer,buğday,arpa,bal||
790|1944|942|hayvancılık,buğday,arpa,soğan,nohut||Kadışehri,Saraykent,Sorgun,Aydıncık,Zile
||1051|üzüm||Artova,Akdağmadeni,Saraykent,Çekerek,Zile
||1296|buğday|Yozgat Çamlığı Millî Parkı|
319||1115|||Akdağmadeni,Sorgun,Kadışehri,Çekerek
1018|1957|1115|||
||1089|sanayi,arpa,nohut,mercimek,şeker pancarı||
882|||üzüm,elma,buğday,arpa,şeker pancarı||
|||buğday,arpa,şeker pancarı,patates,nohut||Boğazlıyan,Kozaklı,Şefaatli
|||hayvancılık,elma,ayçiçeği,buğday,arpa||Çiçekdağı
#Kırşehir
370||1392|||Akpınar,Çiçekdağı
582|1987|1164|hayvancılık,şeker pancarı||Kaman,Akçakent
747||1161|sanayi||Çiçekdağı,Mucur
891|||||Yerköy,Akçakent,Boztepe
||1128|ceviz,tekstil,bal,balıkçılık,hayvancılık|Hirfanlı Baraj Gölü,Baranlı Dağı|Akpınar
||978|hayvancılık,sanayi,şeker pancarı|Seyfe Gölü,Tuz Gölü,Karakurt Kaplıcası|Kozaklı,Hacıbektaş,Gülşehir,Ortaköy,Boğazlıyan,Yerköy
992||1069|||
#Nevşehir
456||1245|||
|1954|933|üzüm,seramik,kayısı,elma,balıkçılık||
473||1354|hayvancılık,turizm|Hasan Dağı|Ürgüp,Acıgöl
879||927|turizm|Açıksaray|
|1948|1285|||Avanos,Mucur,Gülşehir,Kozaklı
772||1061||Kozaklı Kaplıcaları,Alman Kaplıcaları|
||1194|patates,turizm|Nevşehir Kalesi|
587||1068|turizm,üzüm|Peribacaları|
#Aksaray
407||1237||Tuz Gölü|Sarıyahşi,Ortaköy
|1990|939||Tuz Gölü|
326||971|||
285||1501|turizm|Ihlara Vadisi|
||980|üzüm,elma,incir,buğday,arpa||
727|1957||mermer|Sımandı Kalesi,Koçhasan Höyüğü|
210||||Hirfanlı Baraj Gölü|Ağaçören,Ortaköy
463|2017|940|halı|Sultan Hanı|
#Niğde
||1236|||
1522||1137|elma,hayvancılık,halı,sanayi,patates||
1163||1494|elma|Üç Kapılı Yaylası|Ulukışla,Bor,Yahyalı
400|1990|1956|üzüm,elma,buğday,arpa,patates|Çiftlik Höyüğü|
|||sanayi,hayvancılık,elma,patates,şeker pancarı|Niğde Kalesi|
||1430|sanayi,buğday,hayvancılık,kiraz,bal||Ereğli,Bor,Çamardı
#Kayseri
371||1369|hayvancılık,halı|Pur Dağı,Hınzır Dağı|Pınarbaşı,Bünyan,Sarıoğlan
1302||1338|hayvancılık,halı,kayısı,elma,buğday|Kayabaşı Mağaraları,Koramaz Dağı|Pınarbaşı,Tomarza,Talas,Kocasinan,Melikgazi,Sarıoğlan,Akkışla
||1251|cıvıklı,buğday,hayvancılık,ayçiçeği,arpa|Sultan Sazlığı Millî Parkı,Kasabası Kaya Oyma Mağaraları,Öksüt Kalesi|Tomarza,Tufanbeyli,Yahyalı,Saimbeyli,Feke,Yeşilhisar
444||1304|||
187||1373|halı,tekstil,karpuz,sanayi|Erciyes Dağı|Melikgazi
874||1093||Çöl Gölü,Kara Mustafapaşa Kervansarayı|
1471||1056|sanayi,pastırma|Kültepe|
||1056|sanayi,mobilya,pastırma|Kayseri Kalesi|
270||1056||Zırha Kalesi|Sarıoğlan,Felahiye,Kocasinan
3418||1513|buğday,arpa,şeker pancarı,patates,nohut||Akkışla,Bünyan,Tomarza,Sarız,Şarkışla,Altınyayla
||1155||Tuzla Gölü,Sultansekisi Dağı|Felahiye,Özvatan,Akkışla,Bünyan,Kocasinan
1173||1567|halı||Tomarza,Pınarbaşı,Gürün,Tufanbeyli
||1150|tekstil|Erciyes Dağı,Ali Dağı|
1405|1953|1394|||
||1176|elma,hayvancılık,madencilik,tekstil||Develi,Feke,Çamardı
|1947|1132|kayısı,elma,hayvancılık,halı,tekstil||Develi,Ürgüp
#Konya
325||1213|nohut||
640||1106|hayvancılık,tekstil||Bozkır
895||1025|kiraz|Akşehir Gölü|
|1987|983|||
||1131||Beyşehir Gölü Millî Parkı,Beyşehir Gölü,Erbaba Höyüğü|Hüyük,Ilgın,Derbent,Şarkikaraağaç,Eğirdir,Meram
1105||1131||Zengibar Kalesi|
3702||955||Tuz Gölü|Sarayönü,Yunak
640||852|hayvancılık||Emirdağ,Yunak
2089||1015|şeker pancarı,buğday|Çatalhöyük|
359||1477|||
451||1228|||
482||1202|seramik,madencilik,sanayi|Doğan Kalesi|Ilgın,Akşehir
798|1990|1084|hayvancılık||Ereğli,Karapınar
|||kiraz,şeker pancarı|İvriz Kaya Anıtı|
482||1128|||
1165|1926|1523||Yerköprü Şelalesi|Taşkent,Bozkır
605||1168|hayvancılık,kiraz,üzüm,kayısı,elma||Ereğli,Ayrancı
443||1240|üzüm,çilek,madencilik,balıkçılık,hayvancılık|Beyşehir Gölü|Beyşehir
1636||1033|||
1568||1117|hayvancılık,ayçiçeği||Sarayönü,Selçuklu,Derbent,Ilgın,Yunak
||994|halı,koyunculuk|Meke Gölü|
||1028|sanayi|Mevlana Müzesi,Karatay Medresesi|
2234||994|||
1822||1028||Meram Bağları|
1620||1055|||
||1028|||Sarayönü,Kadınhanı,Derbent,Altınekin,Meram,Karatay
1458||1123|turizm,sanayi,madencilik|Tınaztepe Mağarası,Beyşehir Gölü,Suğla Gölü|Meram,Ahırlı,Yalıhüyük,Akseki,Derebucak
457||1526|hayvancılık||Hadim
704||991|||
94||1105|elma,buğday,arpa,nohut,şeker pancarı|Zengibar Kalesi,Suğla Gölü,Yirce Yaylası|Seydişehir,Ahırlı,Bozkır
2101||1076|||Cihanbeyli,Sarayönü,Kadınhanı,Ilgın,Tuzlukçu,Çeltik
#Karaman
2245||1141|kayısı,kiraz,hayvancılık|Saracık Yaylası|
141||1345|elma,kiraz,bal,turizm||Sarıveliler,Ermenek
||1290||Mennan Kalesi,Ermenek Kalesi|
423||1052|hayvancılık||
||1033|elma,bisküvi|Karaman Kalesi|
590||1555|elma,kiraz,ceviz||Ermenek,Başyayla,Gazipaşa,Alanya
#Afyonkarahisar
361|1987|856|gül||Dinar
411||1062|||
944||996|hayvancılık,sanayi,kayısı,elma,kiraz|Eber Gölü|Çobanlar,Bayat,Emirdağ,Sultandağı
803||1038|şeker pancarı,haşhaş||
165||992|hayvancılık,tekstil||Bayat,İscehisar,Bolvadin
408||889|||Acıgöl
1254||881|hayvancılık,üzüm,elma,vişne,ayçiçeği||Sandıklı,Şuhut,Başmakçı,Evciler,Keçiborlu
||966||Seki Yaylası,Göğüs Yaylası,Gedik Yaylası|Bayat,Bolvadin,Çeltik
252|1991|907|hayvancılık,ayçiçeği,buğday,arpa,haşhaş||Dinar
506|1990|1081|hayvancılık||
849||1102|sanayi,hayvancılık||İscehisar
||1079|mermer|Seydiler Kalesi,Seydiler Gölü|
111||1109|hayvancılık,sanayi||
||1021|turizm,mermer,patates|Afyonkarahisar Kalesi,Frig Vadisi,Afyonkarahisar Bedesteni|İhsaniye
1238||1093||Kumalar Dağı|
|1953|1118|arpa,ayçiçeği,buğday,mısır,patates||Banaz,Sandıklı,Şuhut
928|||hayvancılık,elma,kiraz,vişne,sanayi|Buzluk Mağarası,Akşehir Gölü|Bolvadin,Yalvaç,Akşehir
1044|1946|1144|hayvancılık,ayçiçeği,buğday,arpa,şeker pancarı|Asmakaya Kalesi,Synnada Antik Kenti,Karaadilli Höyüğü|Dinar,Sandıklı,Sinanpaşa
#Uşak
|1953|917|ayçiçeği,şeker pancarı,haşhaş,hayvancılık,sanayi|Banaz Evrendede Tabiat Parkı|Sinanpaşa,Sandıklı,Sivaslı
1156||820|tütün,sanayi,hayvancılık,madencilik,üzüm||Ulubey,Sarıgöl,Kula
330||926|tekstil,hayvancılık,üzüm,pamuk,buğday||Ulubey,Sivaslı,Bekilli,Çivril
||920|sanayi,seramik||Bergama
473|1953|942|ayçiçeği,buğday,arpa,şeker pancarı,nohut||Banaz,Sandıklı,Çivril,Karahallı
828||750|buğday,arpa,nohut,tütün,hayvancılık|Ulubey Kanyonu|Karahallı,Eşme,Çal,Bekilli
#Manisa
227||87|zeytin,üzüm,pamuk,domates,biber||Salihli,Turgutlu
1645||106|zeytin,tütün,pamuk,üzüm,sanayi|Marmara Gölü,Çamlıca Dağı|Gölmarmara,Saruhanlı,Kırkağaç,Soma
||198|zeytin,üzüm,pamuk,tütün,hayvancılık|Uluderbent Çayı Vadisi|
||882|tütün|Küçükoba Heyelân Set Gölü|Kula,Gördes,Köprübaşı
310||103|zeytin,üzüm,mısır,domates,biber|Marmara Gölü,Marmara Dağı|Saruhanlı,Akhisar,Salihli
||670|hayvancılık,sanayi,madencilik,haşhaş,tütün||Demirci,Salihli
541||183|kavun|Çamlıca Dağı|Akhisar,Soma
447||253|zeytin,üzüm,buğday,arpa,çilek|Demirköprü Baraj Gölü|Salihli,Demirci
||720|halı||Demirci,Eşme,Salihli
1359||100|sanayi,üzüm,kiraz,seracılık,turizm|Sardes Antik Kenti,Daldis Antik Kenti,Kurşunlu Kaplıcaları|Ahmetli,Gölmarmara,Gördes,Köprübaşı,Kula
423||320|üzüm,tütün,buğday,arpa,domates||Eşme,Buldan,Kuyucak
771|1956|41|üzüm,pamuk,mısır||Akhisar,Gölmarmara,Kınık,Turgutlu
||441|tütün,hayvancılık|Ters Tepe Höyüğü|
820||161|ceviz,madencilik|Yunt Dağı|Akhisar,Kırkağaç
515|||üzüm|Muradiye Camii|
||85|pamuk,domates,sanayi,zeytin,üzüm|Karaca Ali Kanyonu,Urganlı Kaplıcaları,Ovacık Yaylası|Ahmetli,Şehzadeler,Kemalpaşa,Saruhanlı
823|2012||sanayi|Yoğurtçu Kalesi,Spil Dağı,Yamanlar Dağı|Şehzadeler
#İzmir
||20|sanayi,zeytin,liman,üzüm,pamuk|Aliağa Koyu,Nemrut Koyu,Aliağa Halk Plajı|Bergama,Foça,Menemen
||42||Agememnon Kaplıcaları,Dede Dağı|Konak,Karabağlar,Narlıdere
||74|zeytin,sanayi,mısır,turizm,hayvancılık|Bayındır Kalesi|Kemalpaşa,Torbalı,Tire,Ödemiş
|2008|108|||Karşıyaka,Bornova,Konak
||70|zeytin,üzüm,pamuk,tütün,antep fıstığı|Kozak Yaylası|Aliağa,Kınık,Dikili
||216|hayvancılık,zeytin,incir,kestane||Ödemiş,Kiraz
||87|tütün||Kemalpaşa,Buca,Konak,Bayraklı,Menemen
178|1987|101|üzüm,liman|Nif Dağı|Konak,Bornova,Kemalpaşa,Torbalı,Menderes,Gaziemir,Karabağlar
||10|turizm|Çeşme Kalesi,Öküz Mehmet Paşa Kervansarayı|Urla
||3|sanayi,hayvancılık||Menemen,Karşıyaka
||8|zeytin,pamuk,tütün,seracılık,turizm|Çandarlı Kalesi,Dikili Aterneus Kalesi,Foça Kalesi|Bergama
||9|madencilik,tekstil||Aliağa,Menemen
||149|tekstil||Karabağlar,Buca,Menderes
||399|balıkçılık|İnkaya Mağarası|Narlıdere,Karabağlar,Urla,Seferihisar
|2008|552|||Konak,Buca,Gaziemir,Menderes,Güzelbahçe,Seferihisar,Balçova
||57|liman,üzüm,nar,badem|Bodrum Koyu,Kuyucak Koyu|Urla
||232|||Bayraklı,Menemen,Çiğli
||205|kiraz||Bornova,Buca,Torbalı,Bayındır,Şehzadeler,Turgutlu
||90|hayvancılık,ormancılık,madencilik||Bergama,Saruhanlı
||303|üzüm,kestane,zeytin,incir,ceviz||Ödemiş,Beydağ
||154|||Bayraklı,Bornova,Buca,Karabağlar,Balçova
||77|hayvancılık,turizm,pamuk,buğday,arpa||Seferihisar,Gaziemir,Karabağlar,Buca,Torbalı,Selçuk
||18|seramik||Aliağa,Foça,Çiğli,Karşıyaka,Bornova
||475||Sancakburnu Kalesi|Balçova,Güzelbahçe
||119|patates,badem,kestane,zeytin,sanayi|Gölcük Gölü|Kiraz,Beydağ,Bayındır,Tire
||27|balıkçılık,turizm,zeytin,hayvancılık,seracılık||Urla,Güzelbahçe,Karabağlar,Menderes
||16|hayvancılık,turizm,zeytin,üzüm,şeftali|Efes Antik Kenti,Belevi Gölü,Pamucak Plajı|Menderes,Torbalı,Tire,Kuşadası,Söke
||111|sanayi,zeytin,kiraz,incir,nar|Menderes Vadisi|Ödemiş,Bayındır,Torbalı,Selçuk
||35|sanayi,hayvancılık||Buca,Kemalpaşa,Bayındır,Tire,Selçuk,Menderes
||69|zeytin||Güzelbahçe,Seferihisar,Çeşme,Karaburun
#Aydın
859||305||Madran Baba Dağı|Nazilli
124||194|incir,zeytin,üzüm,pamuk,buğday|Menderes Vadisi|
||78|zeytin,madencilik,hayvancılık,pamuk,ceviz|Topçam Barajı Gölü|Yatağan
424||44|turizm,tütün,zeytin,balıkçılık,hayvancılık||
424|||incir,zeytin|Tralleis Antik Kenti|
||61|incir,zeytin,domates,sanayi|Magnesia Antik Kenti|Söke
188|1987|46|sanayi,bal,seracılık||
727|1923|536||Afrodisias Antik Kenti,Dandalaz Vadisi|Kuyucak,Nazilli
286|1990|96|karpuz,tütün||
455|1946|793|zeytin,pamuk,incir,kestane,hayvancılık||Efeler,Söke,İncirliova,Karpuzlu
187||75|şeftali,buğday,karpuz,çilek,hayvancılık||Sultanhisar,Efeler
||||Öküz Mehmet Paşa Kervansarayı|Selçuk,Söke
544||126|hayvancılık,zeytin,incir,portakal,pamuk||Nazilli,Tavas,Buldan,Sarıgöl,Karacasu
691||77|zeytin,incir,kestane,sanayi||Sultanhisar,Bozdoğan,Karacasu,Kuyucak
||68|pamuk|Priene Antik Kenti|Selçuk,Germencik,Koçarlı,Kuşadası,Didim
220||89|zeytin,incir,pamuk,çilek,sanayi|Nysa Antik Kenti|
245|1957|63|üzüm|Bey Dağı Yaylası|Sultanhisar,Efeler
#Denizli
||935|kavun,badem,tütün,elma,domates|Gireniz Vadisi|Çavdır,Yeşilova,Tavas,Beyağaç,Çardak
124||717|tekstil||
283||960|hayvancılık||
304||829|üzüm||
333||693|tütün,hayvancılık,madencilik|Kartal Gölü,Sandras Dağı|
462||855|buğday,arpa,mısır,nohut,tütün|Abat Kervansarayı|Çardak,Honaz,Baklan
||609|tekstil|Tripolis Antik Kenti,Süleymanlı Gölü|Kuyucak,Sarıgöl,Sarayköy
860||839|üzüm,pamuk,elma,ayçiçeği,mısır|Çökelez Dağı|
758||1288|||Elmalı,Dalaman
423||867|hayvancılık|Beylerli Gölü,Gölcük Gölü|
1570||830|turizm,sanayi|Miryokefalon Kalesi,Uluabat Gölü,Küfü Çayı Vadisi|Sivaslı,Karahallı
362||764|üzüm,pamuk||
||563|kiraz,elma,şeftali,pamuk,domates|Honaz Dağı|
||1013|biber,tütün,sanayi,zeytin,ceviz|Tabae Ören Yeri,Çürüksu Vadisi|Tavas,Beyağaç
336|2012||tekstil,sanayi||
823|||tekstil,turizm|Pamukkale Travertenleri,Hierapolis Antik Kenti|
|||kayısı,şeftali,pamuk,sanayi,tekstil||Buldan,Babadağ
||956|leblebi||Honaz
1432||948||Medet Höyüğü|
#Muğla
650||8||Bodrum Kalesi|
608||15|pamuk,ayçiçeği,buğday,turizm,sanayi|Boncuk Dağı|
||10|badem,turizm,kayısı,domates,seracılık|Aktur Tatil Sitesi Plajı,Aktur Kamping Plajı,Karaincir Plajı|Marmaris
||14||Kelebekler Vadisi,Kabak Koyu|Seydikemer,Dalaman
302||910|hayvancılık,ormancılık,mermer||Menteşe,Yatağan
||8|turizm,hayvancılık,ormancılık,bal|Soğuk Termal Kaplıcaları,Ağla Yaylası,Ekincik Koyu|
||6|liman,incir,badem,hayvancılık,zeytin|Karya Kalesi,Marmaris Kalesi,Bozuk Koyu|Datça,Ula
1659|||bal||
||60|zeytin,halı|Euromos Antik Kenti,Bafa Gölü|Bodrum
|1987|28|nar,portakal,mandalina,pamuk|Kaunos Antik Kenti,Sarıgerme Plajı,Aşı Koyu Plajı|Köyceğiz,Dalaman
2208|||||Çavdır,Elmalı,Fethiye
479|1954|606||Alicin Dağı|Köyceğiz,Marmaris
||379|kömür,hayvancılık,turizm,zeytin,mısır||Çine,Kavaklıdere,Menteşe
#Burdur
305|1958|1131|hayvancılık,elma,kiraz,vişne,ceviz||
221||962||Oyuk Dağı|
||811|mermer,sanayi,tütün|Karacaören Baraj Gölü,Kargı Baraj Gölü|Çeltikçi,Ağlasun
482||1080|||
161||857|çeltik,üzüm,soğan,karpuz,kavun||Bucak
494|1953|1006|biber|Gölhisar Gölü,Uylupınar Gölü,Böğrüdelik Yaylası|Dalaman
372||1157|||
373||1165|||Karamanlı,Tefenni
||1000|hayvancılık,mermer|Burdur Gölü|
582||1163|elma,bal,hayvancılık,mermer||
1108||1206||Salda Gölü|
#Isparta
544||1222|||
223||1037|||Eğirdir,Gönen
1315||924|elma,üzüm,ceviz|Eğirdir Kalesi,Eğirdir Gölü,Burdur Gölü|
610|1954|950|balıkçılık,hayvancılık|Eğirdir Gölü|
285||1053|||Keçiborlu,Uluborlu,Atabey
||995|hayvancılık,üzüm,gül,kayısı,elma||Gönen,Uluborlu,Dinar
||1050|gül,halı|Toprak Tol Höyüğü|Eğirdir,Atabey,Gönen
521|1952|965|üzüm,elma,kiraz,vişne,şeker pancarı|Eğirdir Gölü|Eğirdir
||991|ormancılık,balıkçılık,hayvancılık,elma,kiraz|Yazılı Kanyon,Adada Antik Kenti,Sanlı Yaylası|Eğirdir,Serik,Manavgat
||1168|ayçiçeği,buğday,arpa,şeker pancarı,haşhaş||Beyşehir,Yenişarbademli,Yalvaç,Akşehir,Gelendost,Eğirdir
240||1050|kiraz,elma|Yuvacça Yaylası,Kapı Dağı|Gönen,Keçiborlu
1402||1109|üzüm,kayısı,elma,kiraz,vişne|Pisidia Antiokheia Antik Kenti,Hoyran Gölü|Akşehir,Sultandağı,Şarkikaraağaç,Gelendost
|1990|1207|tersane|Pınargözü Mağarası,Kız Kalesi,Beyşehir Gölü|Aksu,Şarkikaraağaç
#Antalya
1544||1065|üzüm,badem,hayvancılık,ormancılık|Düdencik Mağarası,Bucakalan Mağarası,Göktepe Yaylası|Gündoğmuş,Bozkır,Manavgat,İbradı,Seydişehir
406||15|turizm||Muratpaşa,Kepez,Döşemealtı,Serik
1577||18|muz,incir,turizm,seracılık,sanayi|Alanya Kalesi,Kadıini Mağarası,Damlataş Mağarası|Manavgat,Gündoğmuş,Sarıveliler,Gazipaşa
||11|seracılık,turizm|Myra Antik Kenti,Andreake Antik Kenti,Simena Antik Kenti|Finike,Kaş
687||303|zeytin,pamuk,buğday,arpa,mısır|Adını Düden Şelalesi,Kırkgöz Gölü|
||1085|üzüm|Gilevgi Kalesi,Elmalı Dağı|
||3|portakal,turizm,mandalina,sanayi|Suluin Mağarası,Arykanda Antik Kenti|Kumluca,Elmalı,Demre
||19|seracılık,hayvancılık,ormancılık,muz,sanayi|Yalan Dünya Mağarası|Alanya,Sarıveliler,Anamur
||910|turizm,bal|Geyik Dağı|
||950|üzüm,badem,elma,hayvancılık,turizm|Düdensuyu Mağarası,Altınbeşik Mağarası,Dönemi Erimna Antik Kenti|
||10|turizm,seracılık,elma,balıkçılık|Uçarsu Şelalesi,Çakıl Plajı,Akçagerme Plajı|Demre,Elmalı
||12||Olimpos Antik Kenti,Göynük Kanyonu,Gedelme Yaylası|
292||53||Düden Şelalesi|Döşemealtı,Konyaaltı,Muratpaşa,Aksu
546||911|||Kepez,Muratpaşa,Kemer,Kumluca,Döşemealtı,Korkuteli
2433||993|bal,hayvancılık||Döşemealtı,Konyaaltı,Çavdır,Kumluca,Elmalı
||33|karpuz,seracılık,portakal|Beydağları Sahil Millî Parkı,Park Halk Plajı,Fener Halk Plajı|Finike,Elmalı,Korkuteli,Konyaaltı,Kemer
2351||10|kiraz,ceviz,ormancılık,turizm,karpuz|Manavgat Şelalesi,Side Antik Kenti|
96||54|||Kepez,Aksu,Konyaaltı
||32|turizm,pamuk,hayvancılık,ormancılık,buğday|Uçansu Şelalesi|Aksu,Manavgat,Sütçüler
#Mersin
265||10|liman,sanayi||
1430||49|muz,antep fıstığı,çilek,ormancılık,seracılık|Anemurium Antik Kenti,Mamure Kalesi,Titiopolis Antik Kenti|Gazipaşa,Ermenek,Gülnar,Bozyazı
352|1987|17|hayvancılık,domates,zeytin,üzüm,kayısı|Kelenderis Kalesi,Çavlı Bey Gilindire Kalesi|Gülnar,Bozyazı
|1988|8|muz,çilek,portakal,antep fıstığı,balıkçılık||Aydıncık,Anamur,Gülnar,Ermenek
602||1150|domates|Namrun Kalesi|Tarsus,Ereğli
2279|1954|13|muz,seracılık,limon,sanayi,tekstil|İmirzeli Örenyeri,Çatıören Örenyeri,Sinap Kalesi|Silifke
1416||10|üzüm,buğday,nohut,elma,şeftali||Silifke,Anamur,Bozyazı,Mut,Aydıncık
|||||Yenişehir
||304|kayısı,zeytin||Silifke,Ermenek,Gülnar
2692||25|zeytin,ormancılık,kiraz,çeltik,domates|Silifke Kalesi,Aphrodisias Antik Kenti,Astım Mağarası|Mut,Gülnar,Erdemli
||25|sanayi,tekstil,pamuk,zeytin,incir|Tarsus Şelalesi,Eshabı Kehf Mağarası,Gözlükule Höyüğü|Pozantı,Çamlıyayla
1075|||||
139||667|||Mezitli
#Adana
||967|turizm||Kozan,İmamoğlu,Karaisalı,Pozantı
1426|1933|29|zeytin,ormancılık,sanayi||Yumurtalık,Kozan,İmamoğlu,Kadirli,Erzin
250||80||Seyhan Baraj Gölü|Sarıçam,Karaisalı,Seyhan
||555|||
445||76|antep fıstığı,zeytin,şeftali,pamuk,ayçiçeği||Kozan,Ceyhan,Aladağ,Karaisalı
1165||270||Kapıkaya Kanyonu,Varda Köprüsü|
862||10|balıkçılık|Magarsus Antik Kenti|
||137|||Feke,Saimbeyli,Kadirli,Ceyhan,İmamoğlu,Aladağ
899|1954|783||Aladağ Millî Parkı,Ihlara Vadisi|
989||971|üzüm,kiraz,buğday,arpa,hayvancılık|Çatak Yaylası,Obruk Yaylası,Dibek Dağı|
770|2008|240|||Karaisalı,Çukurova
|||||Yüreğir,Çukurova,Karataş
851||1424|hayvancılık,buğday,patates,nohut||Develi,Tomarza,Saimbeyli,Sarız
447||18||Kız Kalesi,Ayas Antik Kenti|Ceyhan
835||28|||Seyhan,Karataş
#Osmaniye
208|||hayvancılık,ormancılık,sanayi,zeytin,üzüm|Bahçe Kalesi|
595||389|zeytin,nar,antep fıstığı,pamuk,ayçiçeği|Harun Reşit Kalesi,Saman Kalesi,Kurtlar Kalesi|Kadirli
168||756|||İslahiye
1021||87|hayvancılık,antep fıstığı,pamuk,buğday,arpa|Tırmıl Höyüğü|Feke,Saimbeyli,Düziçi,Ceyhan,Sumbas,Kozan
||121|hayvancılık|Harun Reşit Kalesi|Erzin,Dörtyol,Yumurtalık,Kadirli,Sumbas,Kozan
358||105|hayvancılık||
112||64|sanayi||
#Hatay
||502|zeytin,buğday,arpa,biber,tütün|Kuseyr Yaylası,Habibi Neccar Dağı|Antakya
||85|turizm|Amik Gölü,Aşağı Asi Vadisi,Habib Neccar Dağı|
||10|hayvancılık,turizm,zeytin,üzüm,kayısı|Arsuz Kalesi|İskenderun,Belen
||516|hayvancılık,zeytin,portakal,limon,muz|Bakras Kalesi|Kırıkhan,Antakya,Arsuz,İskenderun
|||turizm|Harbiye Şelalesi|
||70|portakal,mandalina,sanayi,zeytin|Payas Kalesi,Mancınık Kalesi,Dörtyol Çökek Yaylası|Payas
||182|seracılık|Karıncalı Yaylası,Burnaz Plajı|
||420|hayvancılık,üzüm,nar,zeytin,mısır||
247||5|çeltik|Amik Gölü,İsos Vadisi|Payas,Belen,Arsuz
||150|sanayi,mısır,tekstil||
||90|||Antakya,Reyhanlı,Kırıkhan
|||sanayi,hayvancılık,üzüm,incir,zeytin|Payas Kalesi,Fındık Yaylası,Sokullu Mehmet Paşa Kervansarayı|Dörtyol,İskenderun
||147|pamuk,sanayi,buğday,hayvancılık|Reyhanlı Hamamat Kaplıcaları,Amik Gölü,Yenişehir Gölü|Kumlu
||18|balıkçılık,zeytin,portakal,mandalina|Simeon Dağı,Musa Dağı,Kel Dağı|
445||450|zeytin,tütün,elma,nar,seramik|Salcan Dağı,Ziyaret Dağı|Antakya
#Kahramanmaraş
||1220|||Elbistan
1202||1054||Çokak Yaylası,Halbur Yaylası|
470||1086|ceviz|Öksüz Dağı|Nurhak,Pazarcık,Dulkadiroğlu
1176|||dondurma,biber|Kahramanmaraş Kalesi|
656||1281|||Nurhak,Elbistan,Dulkadiroğlu,Onikişubat
432||1136|hayvancılık,şeker pancarı,sanayi||Darende,Nurhak,Ekinözü,Doğanşehir,Akçadağ,Afşin,Göksun
||1347|elma,üzüm,buğday,nohut||Elbistan
1028||1398|||
2429|||dondurma,tekstil||
1253||745|hayvancılık||Çağlayancerit,Şehitkamil,Nurdağı,Türkoğlu,Dulkadiroğlu
660||492|hayvancılık,sanayi||
#Kilis
238||519|hayvancılık,antep fıstığı,buğday,mercimek||Oğuzeli
||664|zeytin,üzüm,sanayi,buğday,biber|Ravanda Kalesi|İslahiye,Oğuzeli
346||744|||İslahiye,Polateli
218||838|||Musabeyli,Şahinbey
#Gaziantep
|1957|529|zeytin,antep fıstığı,pamuk,buğday,arpa|Araban Kalesi|Yavuzeli,Besni,Halfeti
||525|üzüm,hayvancılık|Hızırlı Yaylası|
||358|zeytin,antep fıstığı||Oğuzeli,Nizip
944||531|zeytin,sanayi,üzüm,antep fıstığı,buğday||
|||pamuk,buğday,şeker pancarı,patates,soğan||
744||679|zeytin||Nizip,Karkamış,Elbeyli,Şahinbey,Şehitkamil
|||sanayi||
||833|zeytin,antep fıstığı||
||567|hayvancılık,sanayi,zeytin|Rum Kalesi|Araban,Nizip,Şehitkamil
#Adıyaman
1235||908|üzüm,hayvancılık,pamuk,buğday,arpa|Besni Kalesi|Gölbaşı,Tut,Halfeti,Araban
|||hayvancılık,kiraz,tütün,zeytin,kayısı|Jari Yaylası|Sincik,Doğanşehir,Yeşilyurt
668|1954|783|||
800||902|üzüm,incir,ceviz|Gölbaşı Gölü,İnekli Gölü,Azaplı Gölü|Besni,Tut
|||turizm|Nemrut Dağı,Cendere Köprüsü|
||669||Atatürk Baraj Gölü|Çelikhan,Samsat,Besni,Tut
319|1960|600||Atatürk Baraj Gölü|Kahta
||1372|hayvancılık||
290||1057||Hacı Muhammed Dağı|
#Şanlıurfa
1038|||pamuk,buğday,mısır||Ceylanpınar,Suruç,Harran,Eyyübiye
|||antep fıstığı|Birecik Kalesi|
1329||583||Atatürk Baraj Gölü|Halfeti,Suruç,Hilvan
1589|1982|366|||
1626|||biber,turizm|Balıklıgöl,Şanlıurfa Kalesi|
609||409|zeytin,antep fıstığı,buğday,arpa,mercimek||
|||antep fıstığı,pamuk|Göbeklitepe|
904||362||Harran Kalesi|
1111||598|||
1222|2012||nar||
3936||770|üzüm||Kahta,Gerger,Çermik,Hilvan
744|1923|498|hayvancılık,üzüm,pamuk,buğday,arpa||
2297||572|sarımsak,pamuk,buğday,arpa,mısır||Ceylanpınar
#Malatya
1118||1731|kayısı,hayvancılık|Ferik Kalesi|Yeşilyurt,Doğanşehir,Elbistan,Darende,Hekimhan
987||1166|üzüm,bal|Sarıçiçek Yaylası,Fırat Vadisi,Eğerli Dağı|Ağın,Arguvan,Keban
1096||1171|bal,hayvancılık||Baskil,Arapgir,Hekimhan,Yazıhan
||782|kayısı,sanayi|Arslantepe Höyüğü,Aslantepe Antik Kenti|
||1032|buğday,arpa,şeker pancarı,patates,nohut|Tohma Suyu Vadisi,Hezanlı Dağı|Hekimhan,Akçadağ,Elbistan,Kuluncak
1364||1223|tütün,hayvancılık,şeker pancarı,sanayi,elma|Göğtepe Yaylası|Çelikhan,Elbistan,Akçadağ,Yeşilyurt
177|1990|928|kayısı,nar,çilek||Pütürge,Sivrice
1514||1125|ceviz,madencilik||
237||728|çilek,hayvancılık|Karakaya Baraj Gölü|
645||1277|||Hekimhan,Darende
1086||1314|hayvancılık,bal,tekstil|Kerar Kalesi,Nemrut Dağı|
653||827|hayvancılık||Hekimhan,Arguvan
653||988|üzüm,kayısı,kiraz,buğday,arpa||Battalgazi,Akçadağ,Doğanşehir,Çelikhan
#Elazığ
242|1954|876||Keban Baraj Gölü|Çemişgezek,Arapgir,Keban
318||1146|||Arıcak,Maden,Dicle,Palu
354|1987|1090|hayvancılık||
1318||1214|kayısı,hayvancılık|Kara Leylek Kanyonu,Muşar Dağı|
1049|1936|1092|hayvancılık,sanayi|Golan Kaplıcası,Golan Kaplıcaları,Kalecik Baraj Gölü|Yayladere,Kiğı,Mazgirt,Kovancılar
641||798|||Arapgir,Çemişgezek,Ağın,Baskil
960||962|hayvancılık,pamuk,ayçiçeği,şeker pancarı,soğan|Keban Baraj Gölü,Şahmiran Dağı|Karakoçan,Palu
819||1020|hayvancılık|Hazar Gölü,Mihrap Dağı,Sındığık Dağı|Alacakaya,Ergani,Çermik,Sivrice
||1067|sanayi,mermer,pamuk,ayçiçeği,tekstil|Keban Baraj Gölü|Keban
730||869|hayvancılık|Şemşat Kalesi,Palu Kalesi|Arıcak,Alacakaya,Kovancılar
||1271|patates,hayvancılık,bal,mısır,şeker pancarı|Hazar Gölü,Hazar Dağı,Karaoğlan Dağı|Maden,Baskil,Doğanyol,Çüngüş
#Tunceli
851||999|sanayi,hayvancılık||
663|||hayvancılık,patates||
702||1411|hayvancılık,buğday,arpa,şeker pancarı,patates|Mazgirt Kalesi,Bağın Kalesi,Kale Köyü Kalesi|Karakoçan,Nazımiye
||914|bal|Munzur Vadisi Millî Parkı|
543||1531||Dereova Şelalesi,Harik Kaplıcaları|Mazgirt,Yayladere
1401||1252|ceviz,bal,turizm|Munzur Vadisi Millî Parkı,Mercan Vadisi,Munzur Vadisi|Çemişgezek,Hozat
858||1079|hayvancılık,buğday,arpa,şeker pancarı,nohut|Pertek Kalesi,Keban Baraj Gölü|
1437|||bal,hayvancılık|Pülümür Vadisi|Yayladere,Kiğı
#Bingöl
825|1987|1505||Yıldız Kalesi|
||1011|||
1566||1816|bal,hayvancılık|Bingöl Dağı|
483||1512|||
||1154|bal|Çapakçur Kalesi,Göynüksuyu Vadisi|Solhan,Adaklı,Karlıova,Kiğı
||1381|tekstil,elma,ceviz,buğday,arpa||Karlıova,Varto
417||1593||Sülbüs Dağı,Taru Dağı|Kiğı,Pülümür,Karakoçan,Nazımiye
423||1516|||
#Diyarbakır
|2008|688|||
1679||546|||
948||688|üzüm,mermer|Çermik Kaplıcası|
|1937|673||Süleyman Ağa Mağaraları,Şikeftan Mağaraları,Zerzevan Kalesi|
512||972|||Çermik,Sivrice,Pütürge,Gerger
738||936|hayvancılık||Alacakaya,Arıcak,Eğil,Ergani,Hani,Kocaköy
450|1936|851|||Dicle,Hani
1489||932||Kolat Dağı|Maden,Dicle,Çermik
||919|pamuk||
||1011|||Lice,Silvan,Kocaköy
480||688|||Yenişehir,Bağlar
248|1990||nar,hayvancılık,pamuk,tütün||
1493||1034|balıkçılık,üzüm,elma,ceviz,soğan|Kefrum Kalesi|
982||950|incir,nar,badem,soğan,domates||
1252||837|mısır,pamuk,buğday,nohut,tütün|Boşat Kalesi,Hasuni Mağaraları,Silvan Kalesi|Hazro,Lice,Kulp,Bismil
1227||702|karpuz|Diyarbakır Surları,On Gözlü Köprü|
358||688|||Bağlar,Kayapınar
#Batman
809||747|||Kurtalan,Hasankeyf,Kozluk
914||954|üzüm,buğday,arpa,nohut,mercimek||Midyat,Hasankeyf,Savur,Bismil
293||495|||Gercüş,Beşiri,Kurtalan
1101||872||Kozluk Kalesi,Hazo Kalesi,Hallan Çemi Höyüğü|
||560|sanayi,mercimek,pamuk,buğday,tütün||Dicle
706||885||Helkıs Dağı|
#Mardin
885||||Mardin Kalesi|
||901|||Güçlükonak,Midyat,İdil
||811|zeytin,üzüm,hayvancılık||
||489|||Nusaybin,Mazıdağı
|||üzüm,tütün,bal|Dermetinan Kalesi,Şamrah Kalesi|Artuklu,Kızıltepe
1241||957|hayvancılık||
1079||475|üzüm,çeltik|Hafemtay Kalesi,Marin Kalesi,Haytam Kalesi|
458|1953|1087|üzüm||
||876|üzüm,kiraz,antep fıstığı,ceviz||
168||821|kiraz,üzüm||
#Siirt
488||713|||
1061||1165||Tarti Dağı|Pervari,Güçlükonak
||698|tekstil||Beşiri,Hasankeyf,Baykan
||930|antep fıstığı||
1651||1381|||Hizan,Bahçesaray,Çatak,Beytüşşebap,Eruh,Şirvan
||1002|||
138|1990|1417|||Şirvan
#Şırnak
1647||2566|||Pervari,Çatak,Çukurca,Uludere
444||380||Cudi Dağı|İdil
466||787|||İdil,Eruh,Dargeçit
1148||771|üzüm,buğday,arpa,karpuz,kavun||
|||hayvancılık,madencilik||
831||517||Cudi Dağı|Uludere
841|1990|1226||Kel Mehmet Dağı|Çukurca,Silopi,Beytüşşebap
#Hakkari
725|1953|1309|incir,nar||Beytüşşebap,Uludere
|||||
|||bal,hayvancılık||
1207||1376|bal||
2547||1873|hayvancılık|Cilo ve Sat Dağları Millî Parkı|Başkale
#Van
|1987|1630|bal,ceviz,hayvancılık||
||2350|buğday,arpa,patates,hayvancılık|İspiriz Dağı|Yüksekova,Gürpınar
1478|1987|2050|hayvancılık,domates||
||1497|||
515||1687||Van Gölü|
2133||1690|sanayi|Erciş Kalesi,Van Gölü,Meydan Dağı|
1544||1685||Van Kalesi,Van Gölü|Gürpınar,Hizan,Tatvan,Edremit,Çatak,Bahçesaray
4028||2392||Ataların Vadisi|
956||||Van Kalesi|
912||1707||Muradiye Şelalesi|
1430||2006|||Gürpınar
|1990|2082|||Gürpınar
||||Van Kalesi,Van Gölü,Mollakasım Plajı|
#Bitlis
1586|1953|1676|ceviz,turizm|Kef Kalesi,Van Gölü,Batmış Gölü|
||1718||Van Gölü|Malazgirt,Erciş,Muradiye
515||1309||Van Gölü,Krater Gölü,Nemrut Dağı|
||1470||Van Gölü|
||1605|bal|Bitlis Kalesi,Van Gölü,Nemrut Dağı|Maden,Ergani
1069||1485|||Güroymak,Baykan,Sason,Kozluk
1885||1650||Van Gölü,Nemrut Dağı|Güroymak,Gevaş,Hizan
#Muş
||1477|tekstil,bal|Kazan Gölü,Haçlı Gölü,Van Gölü|Hınıs,Karaçoban,Varto,Korkut,Malazgirt
||1850|buğday,şeker pancarı,tütün,hayvancılık,soğan||Korkut
775||1313|hayvancılık,buğday,arpa,şeker pancarı,patates||Hasköy,Bulanık
||1531|hayvancılık,şeker pancarı,buğday,arpa,nohut|Malazgirt Kalesi,Bostan Kalesi,Tıkızlı Kalesi|Patnos,Bulanık,Ahlat
||1250|üzüm,sanayi,hayvancılık,nohut,tütün|Hasbet Kalesi,Mercimek Kalesi,Muşet Kalesi|Varto,Bulanık,Hasköy,Korkut
||1527|buğday,elma,hayvancılık|Akdoğan Gölü,Hamurpert Gölü|Hınıs,Solhan,Karlıova,Bulanık
#Ağrı
||1935||Diyadin Kaplıcaları,Meya Mağaraları|
2250||1624|buğday,arpa,şeker pancarı,sanayi|Bayazıt Kalesi,Beyazıt Kalesi,Şahlı Gölü|
||1816|||
898|1958|1689|||Taşlıçay,Tutak,Patnos,Erciş
||1640|hayvancılık||
1394||1637|||
822||1827|hayvancılık||
1407||1574|||
#Iğdır
852||818|||Doğubayazıt
269||848|pamuk,elma,antep fıstığı,buğday,arpa|Korhan Yaylası,Ağrı Dağı|
||850|şeker pancarı,kayısı,hayvancılık,pamuk,domates|Revan Kalesi,Kars Kalesi,Erhacı Gölü|Arpaçay
1270||1103|kayısı,hayvancılık,madencilik||
#Kars
417||1478|||Arpaçay
||1691|||Akyaka,Susuz
1092||1640||Yağlıca Dağı,Dumanlı Dağı|Kağızman
||1414|kayısı,hayvancılık,bal|Tunçkaya Köyünde Keçivan Kalesi,Köroğlu Kalesi|Selim,Tuzluca,Digor,Sarıkamış
||1750|hayvancılık,bal,buğday,arpa,haşhaş|Kars Kalesi,Çıldır Gölü,Van Gölü|Susuz,Arpaçay,Akyaka,Digor,Kağızman,Selim
||2087||Micingirt Kalesi,Kızlar Kalesi,Zivin Kalesi|Selim,Kağızman,Şenkaya,Eleşkirt
982||1856|||
578||1749|buğday,arpa,patates,nohut,bal|Susuz Vadisi|Arpaçay
#Ardahan
||1975|hayvancılık|Çıldır Kalesi,Çıldır Gölü,Aktaş Gölü|
165|1992|2051|buğday,arpa,patates,bal|Tamali Kalesi,Ilgar Dağı|Posof
1290||2018|buğday,arpa,patates,bal,hayvancılık|Köroğlu Kalesi,Kalecik Kalesi|Selim
647|1958|1818||Cin Dağı,Ilgar Dağı,Ural Dağı|Posof
||1829||Ardahan Kalesi,Parakan Kalesi,Parakani Kalesi|Hanak,Çıldır
|1923|1545|bal,buğday,arpa,hayvancılık,elma|Kveli Kalesi,Alabalık Gölü,Ilgar Dağı|Hanak,Damal
#Erzurum
1507||1659|hayvancılık,sanayi||İspir,Aziziye
1529||1766|sanayi,hayvancılık||İspir,Palandöken,Yakutiye,Aşkale
1448|1954|1918|hayvancılık,sanayi||Karlıova,Yedisu
1367||1713||Hınıs Kalesi,Hınıs Kanyonu,Kalecik Kalesi|Varto,Karlıova,Bulanık,Karaçoban,Karayazı
||1555|||Köprüköy,Pasinler,Narman
2129||1197|bal,seracılık,balıkçılık,çeltik,hayvancılık|İspir Kalesi,Serçeme Vadisi,Çoruh Vadisi|
|1987|1547|hayvancılık,buğday,arpa,mısır,şeker pancarı||Karayazı,Hınıs,Bulanık
||2287||Cunni Mağarası|Karaçoban,Hınıs,Eleşkirt,Tutak,Köprüköy
|||||
799||1632|hayvancılık,bal|Narman Kalesi|Tortum,Oltu,Horasan,Köprüköy,Pasinler
1441||1275|hayvancılık,ormancılık,madencilik||Olur,Şenkaya,Narman,Tortum,Uzundere
893||1346||Kveli Kalesi,Zamp Dağı|Şenkaya,Oltu
667||1893||Palandöken Dağı|
1134||1663|patates|Pasinler Kalesi|
654||1482|bal||İspir
1381|1946|1886|||Sarıkamış,Oltu,Olur
||1611||Palandöken Dağı|Palandöken
||1611|hayvancılık|Tortum Kalesi,Tortum Şelalesi,Tortum Gölü|Oltu,Pasinler,Narman,İspir,Uzundere
||1093||Köptek Mağarası,Tortum Şelalesi,Tortum Gölü|
||1893|||Aziziye,Palandöken,Pasinler
`;
