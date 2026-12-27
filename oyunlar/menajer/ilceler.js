// Türkiye'nin 81 ili ve 973 ilçesi, batıdan doğuya coğrafi sırayla. Biçim: İl|kurgusal lakap havuzu|ilçeler
// İlçe adları iki açık veri paketiyle (turkey-neighbourhoods, memleketim-tr-cities) karşılaştırılıp doğrulandı.
const ILLER = `
Edirne|Meriçler,Süpürgeciler,Badem Ezmeciler,Sınır Taşları,Selimiyeler,Pehlivanlar,Tuncalar,Çeltikçiler|Enez,Havsa,İpsala,Keşan,Lalapaşa,Meriç,Merkez,Süloğlu,Uzunköprü
Kırklareli|Istrancalar,Longozlar,Hardaliyeciler,Meşeler,Dupnisalar,Sığırcıklar|Babaeski,Demirköy,Kofçaz,Lüleburgaz,Merkez,Pehlivanköy,Pınarhisar,Vize
Tekirdağ|Ayçiçekleri,Bağbozumları,Ganoslar,Karaevliler,Kıyı Rüzgârları,Trakyalılar,Buğdaylar|Çerkezköy,Çorlu,Ergene,Hayrabolu,Kapaklı,Malkara,Marmaraereğlisi,Muratlı,Saray,Süleymanpaşa,Şarköy
İstanbul|Martılar,Vapurlar,Erguvanlar,Lodoslar,Surlar,Kuleler,Simitçiler,Lüferler,Tramvaylar,Çarşılar,Poyrazlar,İskeleler,Köprüler,Kemerler,Laleler,Boğaz Rüzgârları,Sarnıçlar,Yunuslar,Fenerler,Çınaraltılar|Adalar,Arnavutköy,Ataşehir,Avcılar,Bağcılar,Bahçelievler,Bakırköy,Başakşehir,Bayrampaşa,Beşiktaş,Beykoz,Beylikdüzü,Beyoğlu,Büyükçekmece,Çatalca,Çekmeköy,Esenler,Esenyurt,Eyüpsultan,Fatih,Gaziosmanpaşa,Güngören,Kadıköy,Kağıthane,Kartal,Küçükçekmece,Maltepe,Pendik,Sancaktepe,Sarıyer,Silivri,Sultanbeyli,Sultangazi,Şile,Şişli,Tuzla,Ümraniye,Üsküdar,Zeytinburnu
Çanakkale|Truvalılar,Boğazlar,Kazdağları,Seramikçiler,Bozcalar,Domatesçiler|Ayvacık,Bayramiç,Biga,Bozcaada,Çan,Eceabat,Ezine,Gelibolu,Gökçeada,Lapseki,Merkez,Yenice
Balıkesir|Kazdağlılar,Kaymaklar,Efeler,Kolonyacılar,Mermerciler,Zeytin Dalları,Adalar,Höşmerimciler,Körfezler|Altıeylül,Ayvalık,Balya,Bandırma,Bigadiç,Burhaniye,Dursunbey,Edremit,Erdek,Gömeç,Gönen,Havran,İvrindi,Karesi,Kepsut,Manyas,Marmara,Savaştepe,Sındırgı,Susurluk
Bursa|Uludağlar,İpekler,Kestaneciler,Şeftaliciler,Bıçakçılar,Teleferikler,Kozahanlar,Karagözler,Tophaneler|Büyükorhan,Gemlik,Gürsu,Harmancık,İnegöl,İznik,Karacabey,Keles,Kestel,Mudanya,Mustafakemalpaşa,Nilüfer,Orhaneli,Orhangazi,Osmangazi,Yenişehir,Yıldırım
Yalova|Kaplıcalar,Orkideler,Yürüyen Köşkler,Karanfiller,Körfez Yelleri|Altınova,Armutlu,Çınarcık,Çiftlikköy,Merkez,Termal
Kocaeli|Pişmaniyeciler,Körfezler,Kartepeler,Tersaneler,Çelikler,Saat Kuleleri,Makineciler|Başiskele,Çayırova,Darıca,Derince,Dilovası,Gebze,Gölcük,İzmit,Kandıra,Karamürsel,Kartepe,Körfez
Sakarya|Sapancalar,Kabaklar,Islamacılar,Longozlar,Sakaryalar,Acarlar,Mısırlar,Tren Yolcuları|Adapazarı,Akyazı,Arifiye,Erenler,Ferizli,Geyve,Hendek,Karapürçek,Karasu,Kaynarca,Kocaali,Pamukova,Sapanca,Serdivan,Söğütlü,Taraklı
Bilecik|Çınarlar,Şerbetçiotları,Kınalar,Ayvalar,Mermerler,Seramikler|Bozüyük,Gölpazarı,İnhisar,Merkez,Osmaneli,Pazaryeri,Söğüt,Yenipazar
Kütahya|Çiniciler,Porselenciler,Murat Dağları,Aizanoiler,Leblebiciler,Cimcikler,Termaller|Altıntaş,Aslanapa,Çavdarhisar,Domaniç,Dumlupınar,Emet,Gediz,Hisarcık,Merkez,Pazarlar,Simav,Şaphane,Tavşanlı
Eskişehir|Lületaşları,Porsuklar,Midasçılar,Tayyareciler,Çibörekler,Haşhaşlar,Göçmenler|Alpu,Beylikova,Çifteler,Günyüzü,Han,İnönü,Mahmudiye,Mihalgazi,Mihalıççık,Odunpazarı,Sarıcakaya,Seyitgazi,Sivrihisar,Tepebaşı
Düzce|Melenler,Samandereler,Fındıklar,Tütüncüler,Efteniler|Akçakoca,Cumayeri,Çilimli,Gölyaka,Gümüşova,Kaynaşlı,Merkez,Yığılca
Bolu|Abantlar,Yedigöller,Aşçılar,Kartalkayalar,Köroğlular,Göknarlar|Dörtdivan,Gerede,Göynük,Kıbrıscık,Mengen,Merkez,Mudurnu,Seben,Yeniçağa
Zonguldak|Kömürcüler,Madenciler,Gökgöller,Lavuarlar,Karaelmaslar|Alaplı,Çaycuma,Devrek,Ereğli,Gökçebey,Kilimli,Kozlu,Merkez
Bartın|Tel Kırmacılar,Çileciler,Irmaklar,Tekneler|Amasra,Kurucaşile,Merkez,Ulus
Karabük|Demirciler,Safranlar,Çelikler,Yeniceler|Eflani,Eskipazar,Merkez,Ovacık,Safranbolu,Yenice
Kastamonu|Ilgazlar,Sarımsakçılar,Taş Köprüler,Valla Kanyonları,Horma Kanyonları,Çekme Helvacılar,Karaçamlar,Kestaneler,Dokumacılar,Küreler|Abana,Ağlı,Araç,Azdavay,Bozkurt,Cide,Çatalzeytin,Daday,Devrekani,Doğanyurt,Hanönü,İhsangazi,İnebolu,Küre,Merkez,Pınarbaşı,Seydiler,Şenpazar,Taşköprü,Tosya
Çankırı|Tuz Mağaraları,Ilgaz Dağları,Yarenler,Kavunlar,Ardıçlar|Atkaracalar,Bayramören,Çerkeş,Eldivan,Ilgaz,Kızılırmak,Korgun,Kurşunlu,Merkez,Orta,Şabanözü,Yapraklı
Ankara|Tiftikçiler,Sığırcıklar,Kaleliler,Anka Kuşları,Armutçular,Keçi Çobanları,Ballılar,Simitçiler,Bozkırlar,Çiğdemler,Kızılırmaklar,Uzay Yolcuları|Akyurt,Altındağ,Ayaş,Bala,Beypazarı,Çamlıdere,Çankaya,Çubuk,Elmadağ,Etimesgut,Evren,Gölbaşı,Güdül,Haymana,Kahramankazan,Kalecik,Keçiören,Kızılcahamam,Mamak,Nallıhan,Polatlı,Pursaklar,Sincan,Şereflikoçhisar,Yenimahalle
Kırıkkale|Irmaklar,Çelikler,Bozkır Yelleri,Kavunlar,Keskinler|Bahşılı,Balışeyh,Çelebi,Delice,Karakeçili,Keskin,Merkez,Sulakyurt,Yahşihan
Çorum|Leblebiciler,Hattuşalar,Güneş Kursları,Hititler,Kunduzlar,İncesular|Alaca,Bayat,Boğazkale,Dodurga,İskilip,Kargı,Laçin,Mecitözü,Merkez,Oğuzlar,Ortaköy,Osmancık,Sungurlu,Uğurludağ
Samsun|Kızılırmak Deltaları,Leylekler,Mandalar,İlkadımlar,Kazlar,Tütüncüler,Yeşilırmaklar,Tramvaylar|19 Mayıs,Alaçam,Asarcık,Atakum,Ayvacık,Bafra,Canik,Çarşamba,Havza,İlkadım,Kavak,Ladik,Salıpazarı,Tekkeköy,Terme,Vezirköprü,Yakakent
Sinop|Kaleler,Yelkenler,Fiyortlar,Nokulcular,Fenerler|Ayancık,Boyabat,Dikmen,Durağan,Erfelek,Gerze,Merkez,Saraydüzü,Türkeli
Amasya|Elmacılar,Yalıboyular,Şehzadeler,Kral Kayaları,Kirazlar|Göynücek,Gümüşhacıköy,Hamamözü,Merkez,Merzifon,Suluova,Taşova
Tokat|Yazmacılar,Ballıcalar,Kebapçılar,Kelkitler,Bakırcılar,Bağ Yaprakları|Almus,Artova,Başçiftlik,Erbaa,Merkez,Niksar,Pazar,Reşadiye,Sulusaray,Turhal,Yeşilyurt,Zile
Ordu|Boztepeler,Perşembeler,Balcılar,Çambaşılar,Teleferikler,Yasonlar,Melet Irmakları,Kiviciler,Ulugöller|Akkuş,Altınordu,Aybastı,Çamaş,Çatalpınar,Çaybaşı,Fatsa,Gölköy,Gülyalı,Gürgentepe,İkizce,Kabadüz,Kabataş,Korgan,Kumru,Mesudiye,Perşembe,Ulubey,Ünye
Giresun|Kirazlar,Kümbetler,Aretiaslar,Mavi Göller,Kuzalanlar,Yaylalar,Karagöller|Alucra,Bulancak,Çamoluk,Çanakçı,Dereli,Doğankent,Espiye,Eynesil,Görele,Güce,Keşap,Merkez,Piraziz,Şebinkarahisar,Tirebolu,Yağlıdere
Trabzon|Hamsiler,Uzungöller,Kemençeciler,Horonlar,Ekmekçiler,Telkâriciler,Sümelalar,Kalkancılar,Keşanlar,Çakırgöller|Akçaabat,Araklı,Arsin,Beşikdüzü,Çarşıbaşı,Çaykara,Dernekpazarı,Düzköy,Hayrat,Köprübaşı,Maçka,Of,Ortahisar,Sürmene,Şalpazarı,Tonya,Vakfıkebir,Yomra
Rize|Çaylar,Fırtına Dereleri,Kaçkarlar,Atmacalar,Tulumlar,Muhlamacılar,Kemerler|Ardeşen,Çamlıhemşin,Çayeli,Derepazarı,Fındıklı,Güneysu,Hemşin,İkizdere,İyidere,Kalkandere,Merkez,Pazar
Artvin|Boğalar,Çoruhlar,Karçallar,Balcılar,Maçaheller,Cancirler|Ardanuç,Arhavi,Borçka,Hopa,Kemalpaşa,Merkez,Murgul,Şavşat,Yusufeli
Gümüşhane|Kuşburnular,Pestilciler,Karacalar,Gümüşçüler,Zigana Yelleri|Kelkit,Köse,Kürtün,Merkez,Şiran,Torul
Bayburt|Kaleler,Ehramcılar,Dede Korkutlar|Aydıntepe,Demirözü,Merkez
Erzincan|Tulumcular,Girlevikler,Munzurlar,Bakırcılar,Üzümler,Kayakçılar|Çayırlı,İliç,Kemah,Kemaliye,Merkez,Otlukbeli,Refahiye,Tercan,Üzümlü
Sivas|Kangallar,Kızılırmaklar,Bıçakçılar,Gök Medreseler,Âşıklar,Yıldız Dağları,Tarakçılar,Sıcak Çermikler|Akıncılar,Altınyayla,Divriği,Doğanşar,Gemerek,Gölova,Gürün,Hafik,İmranlı,Kangal,Koyulhisar,Merkez,Suşehri,Şarkışla,Ulaş,Yıldızeli,Zara
Yozgat|Çamlıklar,Testiciler,Saat Kuleleri,Mercimekler,Bozoklar,Arabaşılar|Akdağmadeni,Aydıncık,Boğazlıyan,Çandır,Çayıralan,Çekerek,Kadışehri,Merkez,Saraykent,Sarıkaya,Sorgun,Şefaatli,Yenifakılı,Yerköy
Kırşehir|Bozlaklar,Abdallar,Turnalar,Oniksçiler,Seyfe Gölleri|Akçakent,Akpınar,Boztepe,Çiçekdağı,Kaman,Merkez,Mucur
Nevşehir|Balonlar,Vadiler,Testiciler,Yeraltı Şehirleri,Güvercinler|Acıgöl,Avanos,Derinkuyu,Gülşehir,Hacıbektaş,Kozaklı,Merkez,Ürgüp
Aksaray|Ihlaralar,Hasandağları,Tuz Gölleri,Atlar,Kervanlar|Ağaçören,Eskil,Gülağaç,Güzelyurt,Merkez,Ortaköy,Sarıyahşi,Sultanhanı
Niğde|Aladağlar,Patatesçiler,Gazozlar,Bolkarlar|Altunhisar,Bor,Çamardı,Çiftlik,Merkez,Ulukışla
Kayseri|Erciyesler,Pastırmacılar,Mantıcılar,Yılkı Atları,Kapuzbaşılar,Halıcılar,Sultan Sazları,Tüccarlar|Akkışla,Bünyan,Develi,Felahiye,Hacılar,İncesu,Kocasinan,Melikgazi,Özvatan,Pınarbaşı,Sarıoğlan,Sarız,Talas,Tomarza,Yahyalı,Yeşilhisar
Konya|Semazenler,Tuz Gölleri,Buğdaylar,Obruklar,Çatalhöyükler,Bozkırlar,Şekerciler,Laleler,Kaşıkçılar,Flamingolar,Etliekmekçiler,Havuççular,Nasreddinler,Kervansaraylar|Ahırlı,Akören,Akşehir,Altınekin,Beyşehir,Bozkır,Cihanbeyli,Çeltik,Çumra,Derbent,Derebucak,Doğanhisar,Emirgazi,Ereğli,Güneysınır,Hadim,Halkapınar,Hüyük,Ilgın,Kadınhanı,Karapınar,Karatay,Kulu,Meram,Sarayönü,Selçuklu,Seydişehir,Taşkent,Tuzlukçu,Yalıhüyük,Yunak
Karaman|Bisküviciler,Taşkaleler,Elmacılar,Türkçeciler,Karadağlar|Ayrancı,Başyayla,Ermenek,Kazımkarabekir,Merkez,Sarıveliler
Afyonkarahisar|Mermerciler,Kaymakçılar,Lokumcular,Frigler,Kocatepeler,Sucukçular,Kirazlar,Termaller,Eber Gölleri|Başmakçı,Bayat,Bolvadin,Çay,Çobanlar,Dazkırı,Dinar,Emirdağ,Evciler,Hocalar,İhsaniye,İscehisar,Kızılören,Merkez,Sandıklı,Sinanpaşa,Sultandağı,Şuhut
Uşak|Kilimciler,Kanyonlar,Karunlar,Tarhanacılar|Banaz,Eşme,Karahallı,Merkez,Sivaslı,Ulubey
Manisa|Mesirciler,Spillüler,Üzümler,Tarzanlar,Sardesler,Zeytinler,Yılkılar,Kavunlar|Ahmetli,Akhisar,Alaşehir,Demirci,Gölmarmara,Gördes,Kırkağaç,Köprübaşı,Kula,Salihli,Sarıgöl,Saruhanlı,Selendi,Soma,Şehzadeler,Turgutlu,Yunusemre
İzmir|İmbatlar,Kordonlar,Boyozcular,Efeler,İncirler,Saat Kuleleri,Flamingolar,Gevrekler,Mandalinalar,Körfez Vapurları,Kumrucular,Sakızlar,Enginarlar,Asansörler|Aliağa,Balçova,Bayındır,Bayraklı,Bergama,Beydağ,Bornova,Buca,Çeşme,Çiğli,Dikili,Foça,Gaziemir,Güzelbahçe,Karabağlar,Karaburun,Karşıyaka,Kemalpaşa,Kınık,Kiraz,Konak,Menderes,Menemen,Narlıdere,Ödemiş,Seferihisar,Selçuk,Tire,Torbalı,Urla
Aydın|İncirler,Efeler,Menderesler,Zeybekler,Kestaneler,Çilekler,Afrodisyaslar,Deveciler|Bozdoğan,Buharkent,Çine,Didim,Efeler,Germencik,İncirliova,Karacasu,Karpuzlu,Koçarlı,Köşk,Kuşadası,Kuyucak,Nazilli,Söke,Sultanhisar,Yenipazar
Denizli|Horozlar,Travertenler,Bezciler,Kekikler,Leblebiciler,Kaklıklar,Camcılar,Üzümler|Acıpayam,Babadağ,Baklan,Bekilli,Beyağaç,Bozkurt,Buldan,Çal,Çameli,Çardak,Çivril,Güney,Honaz,Kale,Merkezefendi,Pamukkale,Sarayköy,Serinhisar,Tavas
Muğla|Balıkçılar,Caretta Carettalar,Günlükler,Arıcılar,Süngerciler,Yamaç Paraşütleri,Gökovalar|Bodrum,Dalaman,Datça,Fethiye,Kavaklıdere,Köyceğiz,Marmaris,Menteşe,Milas,Ortaca,Seydikemer,Ula,Yatağan
Burdur|Salda Gölleri,Teke Yöreleri,Sipsiler,Dalaman Çayları,Lavantalar,İnsuyular|Ağlasun,Altınyayla,Bucak,Çavdır,Çeltikçi,Gölhisar,Karamanlı,Kemer,Merkez,Tefenni,Yeşilova
Isparta|Güller,Lavantalar,Elmacılar,Halıcılar,Davrazlar,Kovadalar|Aksu,Atabey,Eğirdir,Gelendost,Gönen,Keçiborlu,Merkez,Senirkent,Sütçüler,Şarkikaraağaç,Uluborlu,Yalvaç,Yenişarbademli
Antalya|Portakallar,Falezler,Düdenler,Toroslar,Muzlar,Likyalılar,Kaşıkçılar,Sedirler,Yörükler,Köprülü Kanyonlar|Akseki,Aksu,Alanya,Demre,Döşemealtı,Elmalı,Finike,Gazipaşa,Gündoğmuş,İbradı,Kaş,Kemer,Kepez,Konyaaltı,Korkuteli,Kumluca,Manavgat,Muratpaşa,Serik
Mersin|Narenciyeler,Tantuniciler,Kız Kaleleri,Cennet Obrukları,Limanlar,Yörükler,Çilekler|Akdeniz,Anamur,Aydıncık,Bozyazı,Çamlıyayla,Erdemli,Gülnar,Mezitli,Mut,Silifke,Tarsus,Toroslar,Yenişehir
Adana|Pamuklar,Seyhanlar,Şalgamcılar,Taş Köprüler,Portakal Çiçekleri,Ceyhanlar,Anavarzalar,Kebapçılar|Aladağ,Ceyhan,Çukurova,Feke,İmamoğlu,Karaisalı,Karataş,Kozan,Pozantı,Saimbeyli,Sarıçam,Seyhan,Tufanbeyli,Yumurtalık,Yüreğir
Osmaniye|Yer Fıstıkları,Karatepeler,Zorkunlar,Kastabalalar|Bahçe,Düziçi,Hasanbeyli,Kadirli,Merkez,Sumbas,Toprakkale
Hatay|Defneler,Künefeciler,Mozaikler,Asiler,İpekçiler,Amanoslar,Zahterler,Pamuklar,Harbiyeler|Altınözü,Antakya,Arsuz,Belen,Defne,Dörtyol,Erzin,Hassa,İskenderun,Kırıkhan,Kumlu,Payas,Reyhanlı,Samandağ,Yayladağı
Kahramanmaraş|Dondurmacılar,Biberciler,Oymacılar,Ahır Dağları,Sim Sırmalar,Tarhanacılar|Afşin,Andırın,Çağlayancerit,Dulkadiroğlu,Ekinözü,Elbistan,Göksun,Nurhak,Onikişubat,Pazarcık,Türkoğlu
Kilis|Zeytinler,Katmerciler,Üzümler,Yorgancılar|Elbeyli,Merkez,Musabeyli,Polateli
Gaziantep|Baklavacılar,Bakırcılar,Zeugmalar,Yemeniciler,Rumkaleler,Menengiççiler|Araban,İslahiye,Karkamış,Nizip,Nurdağı,Oğuzeli,Şahinbey,Şehitkamil,Yavuzeli
Adıyaman|Nemrutlar,Cendereler,Tütüncüler,Pirinler,Çiğköfteciler|Besni,Çelikhan,Gerger,Gölbaşı,Kahta,Merkez,Samsat,Sincik,Tut
Şanlıurfa|Göbeklitepeler,Balıklıgöller,İsotçular,Harranlar,Sıra Geceleri,Ceylanlar,Pamuklar,Fırat Kıyıları|Akçakale,Birecik,Bozova,Ceylanpınar,Eyyübiye,Halfeti,Haliliye,Harran,Hilvan,Karaköprü,Siverek,Suruç,Viranşehir
Malatya|Kayısılar,Aslantepeler,Beydağları,Kağıtkebaplar,Levent Vadileri,Dutlar|Akçadağ,Arapgir,Arguvan,Battalgazi,Darende,Doğanşehir,Doğanyol,Hekimhan,Kale,Kuluncak,Pütürge,Yazıhan,Yeşilyurt
Elazığ|Hazarlar,Çayda Çıralar,Öküzgözüler,Harputlar,Orcikler,Keban Yelleri|Ağın,Alacakaya,Arıcak,Baskil,Karakoçan,Keban,Kovancılar,Maden,Merkez,Palu,Sivrice
Tunceli|Munzur Çayları,Dağ Keçileri,Ters Laleler,Sarı Sarımsaklar,Düzgün Babalar|Çemişgezek,Hozat,Mazgirt,Merkez,Nazımiye,Ovacık,Pertek,Pülümür
Bingöl|Yayla Gölleri,Balcılar,Kayakçılar,Güneş Doğuşları,Göynükler|Adaklı,Genç,Karlıova,Kiğı,Merkez,Solhan,Yayladere,Yedisu
Diyarbakır|Karpuzcular,Bazalt Surlar,Dicleler,Ongözler,Hevseller,Burmalar,Puşiciler,Kadayıfçılar|Bağlar,Bismil,Çermik,Çınar,Çüngüş,Dicle,Eğil,Ergani,Hani,Hazro,Kayapınar,Kocaköy,Kulp,Lice,Silvan,Sur,Yenişehir
Batman|Petrolcüler,Malabadiler,Sasonlar,Dicle Yelleri|Beşiri,Gercüş,Hasankeyf,Kozluk,Merkez,Sason
Mardin|Taş Ustaları,Bakırcılar,Güvercinler,Kaleliler,Süryaniler,Mezopotamyalar,Kervanlar|Artuklu,Dargeçit,Derik,Kızıltepe,Mazıdağı,Midyat,Nusaybin,Ömerli,Savur,Yeşilli
Siirt|Fıstıklar,Büryancılar,Battaniyeciler,Botanlar,Narlar|Baykan,Eruh,Kurtalan,Merkez,Pervari,Şirvan,Tillo
Şırnak|Cudiler,Gabarlar,Kasrıklar,Şal Şepikler,Dicleler|Beytüşşebap,Cizre,Güçlükonak,İdil,Merkez,Silopi,Uludere
Hakkari|Cilolar,Zap Suları,Kilimciler,Ters Laleler|Çukurca,Derecik,Merkez,Şemdinli,Yüksekova
Van|Van Kedileri,Kahvaltıcılar,Muradiyeler,Otlu Peynirciler,Urartular,Artoslar,Savatçılar|Bahçesaray,Başkale,Çaldıran,Çatak,Edremit,Erciş,Gevaş,Gürpınar,İpekyolu,Muradiye,Özalp,Saray,Tuşba
Bitlis|Beş Minareler,Kraterler,Balcılar,Büryancılar,Süphanlar|Adilcevaz,Ahlat,Güroymak,Hizan,Merkez,Mutki,Tatvan
Muş|Ova Laleleri,Murat Köprüleri,Tütüncüler,Bulanıklar|Bulanık,Hasköy,Korkut,Malazgirt,Merkez,Varto
Ağrı|Ağrı Dağları,Balık Gölleri,Meteor Çukurları,Buz Atları|Diyadin,Doğubayazıt,Eleşkirt,Hamur,Merkez,Patnos,Taşlıçay,Tutak
Iğdır|Kayısılar,Aras Kuşları,Gökkuşağı Tepeleri|Aralık,Karakoyunlu,Merkez,Tuzluca
Kars|Kazlar,Kaşarcılar,Aniler,Çıldırlar,Baltıklar|Akyaka,Arpaçay,Digor,Kağızman,Merkez,Sarıkamış,Selim,Susuz
Ardahan|Çıldır Buzları,Kazcılar,Balcılar,Kaleliler|Çıldır,Damal,Göle,Hanak,Merkez,Posof
Erzurum|Palandökenler,Cağcılar,Oltu Taşları,Tortumlar,Kayakçılar,Çifte Minareler,Barcılar,Dadaşlar,Kadayıfçılar|Aşkale,Aziziye,Çat,Hınıs,Horasan,İspir,Karaçoban,Karayazı,Köprüköy,Narman,Oltu,Olur,Palandöken,Pasinler,Pazaryolu,Şenkaya,Tekman,Tortum,Uzundere,Yakutiye`.trim().split('\n').map(s => { const [il, lk, ic] = s.split('|'); return { il, lk: lk.split(','), ic: ic.split(',') }; });
