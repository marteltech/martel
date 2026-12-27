// Gerçek futbol kulüplerinin kısa tarihi. Kaynak: Türkçe Vikipedi kulüp ve ilçe maddeleri (Kasım 2023 ve Nisan 2026 dökümleri), CC BY-SA 4.0;
// büyük kulüplerin kupa ve en üst lig yılları ayrıca genel bilgiyle tamamlandı. Kaynakta yılı bulunmayan olay yazılmadı.
// Satır: İl/İlçe|Kulüp|renkler|olaylar. "İl/*" o ilin şehir kulübüdür. Olay: yıl kod[:ad]; yılsız olay "- kod".
// K kuruldu (K:ad ilk adı), B yerel kulüplerin birleşmesiyle kuruldu, B2 başka kulüplerle birleşti, N adını aldı, S/1/2/3/L ilk kez en üst lig/ikinci kademe/2. Lig/3. Lig/BAL,
// G1 en üst lige döndü, C en üst ligde şampiyon, T Türkiye Kupası, P Süper Kupa, E UEFA Kupası, M Türkiye Futbol Şampiyonası, W kadınlarda şampiyon, F kupa finali,
// D en üst ligden düştü, A amatöre düştü, PR profesyonel oldu, G ilçeye taşındı, X kapandı, Y yerine kurulan kulüp, U amatör liglerde. Lig yılı o düzeyde oynanan ilk sezondur.
const FUTBOL = `
Adana/*|Adana Demirspor|mavi-lacivert|1940 K;1960-61 S;1978 F;2021-22 G1
Adana/*|Adanaspor|turuncu-beyaz|1954 K;1971-72 S
Adana/Ceyhan|Ceyhanspor||1927 K;1967 PR
Adana/Kozan|Kozanspor|turuncu-yeşil|1955 K
Adana/Seyhan|Seyhan Belediyespor||1989 K
Adıyaman/*|Adıyamanspor|sarı-yeşil|1946 K;1984-85 3
Adıyaman/Besni|Besni Akınspor||1966 K;1986-87 3
Adıyaman/Kahta|Kahta 02 Spor|yeşil-beyaz|1995 K:Tut Gençlikspor;2018 G
Adıyaman/Tut|Tut Gençlikspor|yeşil-beyaz|1995 K;2018 N:Kahta 02 Spor
Afyonkarahisar/*|Afyonspor||1967 B;1974 X
Afyonkarahisar/*|Yeni Afyonspor||1981 K:Afyonspor;1983 N;2006 X
Afyonkarahisar/Bolvadin|Belediye Bolvadin Termalspor||- U
Afyonkarahisar/Çobanlar|Çobanlar Belediyespor||- U
Afyonkarahisar/Dinar|Dinar Belediyespor||1966 K:Yeni Dinarspor;1986-87 1
Afyonkarahisar/Sandıklı|Sandıklıspor||1986 B
Ağrı/*|Ağrıspor||1970 K;1984-85 3;1998-99 1
Ağrı/*|Ağrı 1970 Spor||2013 K
Ağrı/Doğubayazıt|Doğubayazıtspor||2004 X
Aksaray/*|Aksarayspor||1967 K
Aksaray/*|68 Aksaray Belediyespor||2009 K
Amasya/*|Amasyaspor||1967 K;2005 X
Amasya/Merzifon|Merzifonspor||1968 K;1984-85 3
Amasya/Suluova|Suluovaspor||1990-91 3;2006 X
Ankara/*|MKE Ankaragücü|sarı-lacivert|1910 K;1959 S;1972 T;1981 T
Ankara/*|Gençlerbirliği|kırmızı-siyah|1923 K;1959 S;1987 T;2001 T
Ankara/*|Ankara Demirspor||1932 K;1959 S
Ankara/Altındağ|Altındağspor||1951 K;1963-64 1
Ankara/Beypazarı|Beypazarı Belediyespor||1986-87 3;1995-96 1
Ankara/Çankaya|Çankayaspor||1993 K:Ankara Adliyespor
Ankara/Çankaya|Tarım Kredispor||1986 K;2003-04 3
Ankara/Çubuk|Çubukspor 1959||1959 K
Ankara/Etimesgut|Etimesgut Belediyespor|siyah-beyaz|2000-01 3
Ankara/Keçiören|Ankara Keçiörengücü||1945 K:Hacettepe Gençlik
Ankara/Keçiören|Bağlumspor||1963 K
Ankara/Kızılcahamam|Kızılcahamamspor|yeşil-beyaz|- U
Ankara/Mamak|Mamakspor||1947 K;1986-87 3
Ankara/Polatlı|Polatlıspor||1963 K;1984-85 3;1988-89 1
Ankara/Polatlı|Polatlı 1926 SK||1986 K:Polatlı Esentepespor;2024-25 3
Ankara/Sincan|Sincanspor||1947 K;1970-71 3
Ankara/Sincan|Ankaraspor||1978 K;2004-05 S
Ankara/Sincan|Başkent Şafakspor||1984 K:Egospor
Ankara/Yenimahalle|Yenimahallespor||1952 K
Ankara/Yenimahalle|Yenimahalle Belediyespor||1986 K
Antalya/*|Antalyaspor|kırmızı-beyaz|1966 B;1982-83 S;2000 F;2021 F
Antalya/Akseki|Akseki Aromaspor||1956 K;2004-05 3
Antalya/Alanya|Alanyaspor|turuncu-yeşil|1948 K;2016-17 S;2020 F
Antalya/Alanya|Alanya Kestelspor||1992 K
Antalya/Demre|Demrespor||- U
Antalya/Kemer|Antalya Kemerspor|mavi-beyaz|2003 K:Tekirova Belediyespor
Antalya/Kepez|Kepezspor||1995 K;2010 3
Antalya/Korkuteli|Korkuteli Belediyespor||1965 K:Korkutelispor;2020 L
Antalya/Manavgat|Manavgat Belediyespor||1989 K;1999-00 3
Antalya/Manavgat|Manavgatspor||2010 K:Manavgat Evrensekispor;2014 N
Antalya/Serik|Serikspor||1955 K
Ardahan/*|Serhat Ardahanspor||- U
Artvin/*|Artvinspor||1956 K;1984-85 3
Artvin/Arhavi|Arhavispor||1955 K
Artvin/Borçka|Borçkaspor||- U
Artvin/Hopa|Artvin Hopaspor||1961 K;1984-85 3;1985-86 1
Artvin/Murgul|Murgul Bakırspor||1965 K;2002-03 3
Artvin/Şavşat|Şavşat Gençlikspor||- U
Aydın/*|Aydınspor|siyah-beyaz|1966 B;1990-91 S
Aydın/Çine|Çine Madranspor|yeşil-sarı|1926 K;1984-85 3
Aydın/Didim|Didimspor||2006 K
Aydın/Efeler|Efeler 09 SFK||2006 K:Didimspor;2021 G
Aydın/İncirliova|İncirliova Belediyespor||- U
Aydın/Kuşadası|Kuşadasıspor||1934 K;1984-85 3
Aydın/Nazilli|Nazillispor||1967 K;1975 X
Aydın/Söke|Sökespor||1970 K;1984-85 3;1986-87 1
Aydın/Sultanhisar|Sultanhisarspor||- U
Balıkesir/*|Balıkesirspor|kırmızı-beyaz|1966 K;1975-76 S
Balıkesir/Ayvalık|Ayvalıkgücü Belediyespor|kırmızı-beyaz|1966 K;1988-89 1
Balıkesir/Bandırma|Bandırmaspor|bordo-beyaz|1965 B;1965-66 1
Balıkesir/Burhaniye|Burhaniyespor||2000 X
Balıkesir/Edremit|Edremitspor||1966 K;1984-85 3;2002 N:Edremit Belediyespor
Balıkesir/Erdek|Erdekspor||1973 K;1984-85 3
Balıkesir/Gönen|Gönenspor||1973 K
Bartın/*|Bartınspor|yeşil-beyaz|1935 K;1970 N
Batman/*|Batman Petrolspor|kırmızı-beyaz|1960 K;1997-98 1
Bayburt/*|Bayburt Özel İdarespor||2012-13 L
Bilecik/*|Bilecikspor|kırmızı-beyaz|1969 B
Bilecik/Bozüyük|Bozüyükspor||1973 B;1990-91 1;2016 X
Bingöl/*|Bingölspor||1981 K
Bingöl/*|12 Bingölspor||2012 K
Bingöl/Genç|Genç Muratspor||1975 K;1995-96 3
Bitlis/*|Bitlis Özgüzelderespor||- U
Bitlis/Tatvan|Tatvanspor||1971 K;1986-87 3
Bolu/*|Boluspor|kırmızı-beyaz|1965 B;1970-71 S;1981 F
Bolu/Mudurnu|Mudurnuspor||1980 K:Düzce Kervan Doğsanspor;1984-85 3;1985-86 1
Burdur/*|Burdurspor||1968 K;1968-69 3;1981-82 1;2001 X
Bursa/*|Bursaspor|yeşil-beyaz|1963 B;1967-68 S;1986 T;2010 C
Bursa/Karacabey|Karacabeyspor||1985 B
Bursa/Karacabey|Karacabey Belediyespor||1999 K:Nilüfer Belediyespor;2018 G;2020-21 2
Bursa/Kestel|Kestelspor||1952 K;1998-99 3
Bursa/İnegöl|İnegölspor|bordo-beyaz|1954 K;1984 B
Bursa/İznik|İznikspor||1953 K;1984-85 3
Bursa/Mudanya|Mudanyaspor||1924 K
Bursa/Mustafakemalpaşa|Mustafakemalpaşaspor||1923 K;2013 X
Bursa/Nilüfer|Nilüfer Belediyespor||1999 K
Bursa/Orhangazi|Orhangazi Gençlerbirliği||1947 K
Bursa/Orhangazi|Orhangazi Belediyespor||1982 K
Bursa/Osmangazi|Bursa Kültürspor||1984-85 3
Bursa/Yıldırım|Bursa Yıldırımspor||2000 K:Yıldırım Belediyespor
Çanakkale/*|Çanakkale Dardanelspor|kırmızı-beyaz|1966 B:Çanakkalespor;1996-97 S
Çanakkale/Biga|Bigaspor|lacivert-beyaz-kırmızı|1966 B
Çanakkale/Çan|Çanspor||1946 K;1984-85 3
Çanakkale/Gelibolu|Geliboluspor||1970 K;2000-01 3
Çanakkale/Lapseki|Lapsekispor||- U
Çankırı/*|Çankırıspor|mavi-beyaz|1993 K:Çankırı Belediyespor
Çorum/*|Çorumspor||1967 K;1967-68 3
Çorum/*|Çorum FK|kırmızı-siyah|1997 K
Çorum/Osmancık|Osmancık Belediyespor||- U
Denizli/*|Denizlispor|yeşil-siyah|1966 K;1983-84 S
Denizli/Buldan|Buldan Belediyespor||1932 K;1984-85 3
Denizli/Çivril|Yeşil Çivril Belediyespor||1977 K;1985-86 3
Denizli/Sarayköy|Sarayköyspor|kırmızı-siyah|1926 K
Denizli/Serinhisar|Serinhisar Belediyespor||- U
Denizli/Tavas|Kızılcabölükspor||1982 K;2013-14 3
Diyarbakır/*|Diyarbakırspor|yeşil-kırmızı|1968 B;1977-78 S
Diyarbakır/*|Amed SFK||1972 K:Melikahmet Turanspor;1990 N:Diyarbakır Belediyespor
Diyarbakır/Bağlar|Bağlar Vuralspor||1978 K:Kuyumcularspor
Diyarbakır/Bismil|Bismil Belediyespor||1965 K;2018 X
Diyarbakır/Ergani|Erganispor||1938 K
Diyarbakır/Kayapınar|Kayapınar Belediyespor||1986 K:Diyarbakır PTT Spor
Diyarbakır/Silvan|Silvanspor||1988-89 3
Düzce/*|Düzcespor|kırmızı-lacivert|1967 B;2003 A
Düzce/Akçakoca|Akçakocaspor||1982 K;1996-97 3
Edirne/*|Edirnespor|sarı-kırmızı|1966 B
Edirne/İpsala|İpsalaspor||- U
Edirne/Keşan|Keşanspor|yeşil-siyah|1959 K;1984-85 3;2016 X
Edirne/Uzunköprü|Uzunköprüspor|sarı-yeşil|1970 K;1988-89 1
Elazığ/*|Elazığspor|bordo-beyaz|1967 B;2002-03 S
Erzincan/*|Erzincanspor||1968 K;1969-70 3
Erzincan/Refahiye|24 Erzincanspor||1984 K:Refahiyespor
Erzurum/*|Erzurumspor|mavi-beyaz|1968 K;1998-99 S;2010 A
Erzurum/*|Erzurumspor FK||1972 K;2011-12 3;2017-18 1;2018-19 S
Erzurum/Palandöken|Palandökenspor||1944 K
Eskişehir/*|Eskişehirspor|kırmızı-siyah|1965 B;1966-67 S;1971 T
Eskişehir/*|Eskişehir Demirspor||1930 K
Gaziantep/*|Gaziantepspor|kırmızı-siyah|1969 K;1979-80 S;2020 X
Gaziantep/*|Gaziantep FK||1988 K;1997-98 1;2019-20 S
Gaziantep/İslahiye|İslahiyespor||1951 K;1984-85 3
Gaziantep/Nizip|Nizipspor||1972 K;1984-85 3
Gaziantep/Şehitkamil|Şehitkamil Belediyespor|sarı-siyah|1989 K;1996-97 3
Giresun/*|Giresunspor|yeşil-beyaz|1925 K;1967 B;1971-72 S
Giresun/Bulancak|Bulancakspor||1926 K:Bulancak Gençlerbirliği;1989-90 1;2011 X;- Y:1926 Bulancakspor
Giresun/Espiye|1957 Espiyespor||1959 K:Giresun Köy Hizmetleri;1994-95 3
Giresun/Eynesil|Eynesil Belediyespor||1968 K;2022-23 3
Giresun/Görele|Görelespor||1956 K
Gümüşhane/*|Gümüşhanespor||1995-96 3
Gümüşhane/Kelkit|Kelkit 1954 SK|yeşil-beyaz|1954 K:Kelkit Gençlerbirliği
Hakkari/*|Hakkarispor||1991 B;2001-02 2
Hakkari/Yüksekova|Yüksekova Cilospor||1968 K;1986-87 3
Hatay/*|Hatayspor|bordo-beyaz|1967 B;2020-21 S
Hatay/Defne|Defne Anadolu FK|mavi-beyaz|1984-85 3;- G
Hatay/Erzin|Erzin Belediyespor||1978 K;2021 N:İskenderunspor
Hatay/İskenderun|İskenderunspor||1967 K;1971-72 1;2007 X
Hatay/İskenderun|İskenderunspor A.Ş.|turuncu-mavi|1978 K:Erzin Belediyespor;2021 N;2022-23 2
Hatay/İskenderun|Hatay Sahilspor||1948 K:İskenderun Sahilspor;1999 X
Hatay/Kırıkhan|Kırıkhanspor|sarı-lacivert|1938 K;2022 X
Hatay/Payas|Payasspor|mavi-beyaz|1975 K:Payas Gençlikspor;2013-14 3
Hatay/Reyhanlı|Reyhanlıspor||1946 K;1984-85 3;1986-87 1
Hatay/Samandağ|Yeni Samandağspor||1994-95 3
Iğdır/*|Iğdırspor||1952 K
Iğdır/*|Iğdır FK||2016 K:76 Iğdır Belediyespor;2023-24 2;2024-25 1
Isparta/*|Ispartaspor||1967 K
Isparta/*|Isparta 32 Spor||1976 K;2020-21 3;2021-22 2
Isparta/Şarkikaraağaç|Şarkikaraağaçspor||- U
İstanbul/*|Beşiktaş|siyah-beyaz|1903 K;1959 S;1959-60 C
İstanbul/*|Galatasaray|sarı-kırmızı|1905 K;1959 S;1961-62 C;1963 T;2000 E
İstanbul/*|Fenerbahçe|sarı-lacivert|1907 K;1959 C;1968 T
İstanbul/Arnavutköy|Arnavutköy Belediyespor||2006 K
İstanbul/Ataşehir|Ataşehir Belediyespor||2007 K;2010-11 W
İstanbul/Bağcılar|Bağcılar SK|mavi-beyaz|1989 K;- G
İstanbul/Bakırköy|Bakırköyspor||1949 K;1984-85 3;1985-86 1;1990-91 S
İstanbul/Bakırköy|Yücespor||1954 K
İstanbul/Başakşehir|İstanbul Başakşehir|turuncu-lacivert|1990 K:İstanbul Büyükşehir Belediyespor;2007-08 S;2014 N;2020 C
İstanbul/Bayrampaşa|Bayrampaşa SK|yeşil-kırmızı|1942 K:Sağmalcılar Gençlik;1959 N;1984-85 3
İstanbul/Bayrampaşa|Bayrampaşa Altıntepsispor||1956 K;1996-97 3
İstanbul/Beşiktaş|Beşiktaş|siyah-beyaz|1903 K;1959 S;1959-60 C
İstanbul/Beşiktaş|Ortaköy SK|turuncu-siyah|1930 K
İstanbul/Beykoz|Beykoz 1908|sarı-siyah|1908 K;1959 S;1966 D
İstanbul/Beykoz|Paşabahçe SK|kırmızı-yeşil|1950 K
İstanbul/Beyoğlu|Galatasaray|sarı-kırmızı|1905 K;1959 S;1961-62 C;2000 E
İstanbul/Beyoğlu|Beyoğluspor||1914 K:Pera Kulübü;1923 N;1959 S
İstanbul/Beyoğlu|Kasımpaşa|lacivert-beyaz|1921 K;1959-60 S
İstanbul/Beyoğlu|Hasköy SK||1923 K;1970-71 3
İstanbul/Beyoğlu|Çıksalınspor|yeşil-sarı|1955 K;2013-14 3
İstanbul/Büyükçekmece|Tepecikspor||- U
İstanbul/Çatalca|Çatalcaspor||1942 K
İstanbul/Çekmeköy|1877 Alemdağspor||2010 K
İstanbul/Esenler|Esenler Erokspor|yeşil-sarı|1959 K;2017 G;2017-18 3
İstanbul/Eyüpsultan|Eyüpspor|eflatun-sarı|1919 K:Eyüp İdman Yurdu;2024-25 S
İstanbul/Eyüpsultan|Alibeyköyspor|kırmızı-beyaz|1950 K:Adalet Gençlik
İstanbul/Fatih|Vefa SK|yeşil-beyaz|1908 K;1959 S
İstanbul/Fatih|İstanbulspor|sarı-siyah|1926 K;1932 M;1959 S
İstanbul/Fatih|Fatih Karagümrük|kırmızı-siyah|1926 K;1959 S
İstanbul/Fatih|Yedikulespor||1944 K;1982-83 1
İstanbul/Gaziosmanpaşa|Gaziosmanpaşa SK|yeşil-kırmızı|- U
İstanbul/Gaziosmanpaşa|Küçükköyspor|yeşil-siyah|1968 K
İstanbul/Güngören|İstanbul Güngörenspor||1983 K:Kapalıçarşıspor;1990-91 3;2000-01 1
İstanbul/Kadıköy|Fenerbahçe|sarı-lacivert|1907 K;1959 C;1968 T
İstanbul/Kartal|Kartalspor||1949 K
İstanbul/Maltepe|Maltepespor||1923 K
İstanbul/Pendik|Pendikspor|kırmızı-beyaz|1950 K;1998-99 1;2023-24 S
İstanbul/Sancaktepe|Sancaktepe Elitspor||1992 K:Denizcilik İşletmeleri SK;1995-96 3
İstanbul/Sarıyer|Sarıyer SK|lacivert-beyaz|1940 K;1982-83 S;1997 D
İstanbul/Sarıyer|Yeniköyspor||1973 K;2003-04 3
İstanbul/Sarıyer|Ayazağaspor||1976 K;1998-99 3
İstanbul/Silivri|Silivrispor||1957 K
İstanbul/Sultanbeyli|Sultanbeyli Belediyespor||- U
İstanbul/Şile|Şile Yıldızspor||1990 K;2017-18 L
İstanbul/Şişli|Feriköy SK|kırmızı-beyaz|1959-60 S
İstanbul/Şişli|Nişantaşıspor||1914 K;1990-91 3
İstanbul/Şişli|Mecidiyeköyspor||1947 K;2004-05 3
İstanbul/Tuzla|Tuzlaspor||1954 K;2015-16 2
İstanbul/Ümraniye|Ümraniyespor|kırmızı-beyaz|1938 K;2014-15 2;2022-23 S
İstanbul/Üsküdar|Üsküdar Anadolu SK||1908 K
İstanbul/Üsküdar|Çengelköyspor|yeşil-beyaz|1980 K;1984-85 3
İstanbul/Üsküdar|Beylerbeyi SK||- U
İstanbul/Zeytinburnu|Zeytinburnuspor|lacivert-beyaz|1953 K;1965 B;1989-90 S;1997 D
İzmir/*|Altay|siyah-beyaz|1914 K;1959 S;1967 T;1980 T
İzmir/*|Göztepe|sarı-kırmızı|1925 K;1959 S;1969 T;1970 T
İzmir/*|İzmirspor|lacivert-beyaz|1923 K:Altınay;1930 N;1959 S
İzmir/*|Altınordu|kırmızı-lacivert|1923 K;1959 S;1970 D
İzmir/Aliağa|Aliağa Petkimspor||1988 K;1990-91 3;2015 X
İzmir/Aliağa|Aliağa FK||1970 K:Bozyaka Yeşiltepespor;2014 G
İzmir/Balçova|Balçova Yaşamspor||2013-14 3
İzmir/Bergama|Bergamaspor||1970 K;1984-85 3;1994-95 1
İzmir/Bornova|Yeşilovaspor||1954 K
İzmir/Bornova|Yeni Bornovaspor|yeşil-beyaz|1959 K:Yükselspor
İzmir/Buca|Bucaspor|sarı-lacivert|1928 K;2010-11 S
İzmir/Buca|Bucaspor 1928||2014-15 3
İzmir/Çeşme|Çeşmespor||1940 K;1986-87 3;1996 X
İzmir/Çiğli|Çiğli Belediyespor||- U
İzmir/Gaziemir|Gaziemirspor||1954 K
İzmir/Karşıyaka|Karşıyaka SK|yeşil-kırmızı|1912 K;1959 S
İzmir/Kemalpaşa|Kemalpaşaspor||1954 K;1984-85 3
İzmir/Menemen|Menemenspor||1942 K;1984-85 3;1987-88 1;1992 X;1992 Y:Menemen Belediyespor
İzmir/Ödemiş|Ödemişspor||1969 K;1970-71 3
İzmir/Tire|Tirespor||1970 K;1973-74 1
İzmir/Tire|Tire 2021 FK||1997 K:Buca Zaferspor;2021 G;2024-25 3
İzmir/Torbalı|Torbalıspor||1974 K;1985-86 3
Kahramanmaraş/*|Kahramanmaraşspor|kırmızı-beyaz|1969 K;1984-85 PR;1988-89 S
Kahramanmaraş/Afşin|Afşin Belediyespor||1956 K:Afşinspor
Kahramanmaraş/Elbistan|Elbistanspor||1981 K
Kahramanmaraş/Pazarcık|Pazarcık Aksuspor||1985-86 3
Karabük/*|Kardemir Karabükspor|kırmızı-mavi|1969 K;1993-94 S
Karaman/*|Karamanspor|sarı-kırmızı|1984-85 3;2010 X
Karaman/*|Karaman FK||1992 K
Kars/*|Karsspor||1967 K:Kars Köy Hizmetlerispor;1995 N
Kars/Sarıkamış|Sarıkamış Belediyespor||1991 K
Kastamonu/*|Kastamonuspor|yeşil-siyah|1950 K;1967-68 1
Kastamonu/Azdavay|Azdavay Doğuşspor||- U
Kastamonu/İnebolu|İneboluspor||- B;- U
Kastamonu/Küre|Küre Belediye Bakırspor||- U
Kastamonu/Şenpazar|Şenpazarspor||- U
Kastamonu/Tosya|Tosya Belediyespor||1942 K;2011-12 L;2014 N:Kastamonuspor 1966
Kayseri/*|Kayserispor|sarı-kırmızı|1966 K;2008 T
Kayseri/*|Kayseri Erciyesspor|mavi-siyah|1932 K;2007 F;2018 X
Kayseri/Hacılar|Hacılar Erciyesspor||- U
Kayseri/Talas|Talasgücü Belediyespor||1984 K
Kırıkkale/*|MKE Kırıkkalespor|kırmızı-lacivert-beyaz|1967 K;1978-79 S
Kırıkkale/Keskin|Keskinspor|mavi-beyaz|1959 K;1994-95 3
Kırklareli/*|Kırklarelispor|yeşil-beyaz|1968 K;1969-70 3
Kırklareli/Babaeski|Babaeskispor||1969 B;1984-85 1
Kırklareli/Lüleburgaz|Lüleburgazspor||1967 B;1967-68 3;1972-73 1
Kırklareli/Pehlivanköy|Pehlivanköyspor||- U
Kırşehir/*|Kırşehirspor||1969 K
Kırşehir/*|Kırşehir Futbol SK|yeşil-beyaz|1985 K
Kırşehir/Kaman|Kamanspor||1965 K:Kaman Gençlikspor;2008 Y:Yeni Kamanspor
Kilis/*|Kilis Belediyespor||- U
Kocaeli/*|Kocaelispor|yeşil-siyah|1966 B;1980-81 S;1997 T;2002 T
Kocaeli/Darıca|Darıca Gençlerbirliği||1934 K;1986-87 3;1999-00 1
Kocaeli/Derince|Derincespor||1994 K:Derince Belediyespor
Kocaeli/Dilovası|Tavşancılspor||1954 K;2001-02 3
Kocaeli/Gebze|Gebzespor||1955 K:Gebze Gençlik;1977 N
Kocaeli/Gebze|Güzide Gebzespor||- K:Kocaeli Demirspor;2025 G
Kocaeli/Gölcük|Gölcükspor||1984 B
Kocaeli/İzmit|İzmitspor||1996-97 3
Kocaeli/Karamürsel|Karamürselspor||1923 K:Karamürsel Gençlik;1993-94 3
Konya/*|Konyaspor|yeşil-beyaz|1922 K;1981 B2;1988-89 S;2017 T;2017 P
Konya/Akşehir|Akşehirspor||2003-04 3;2007 X
Konya/Ereğli|Ereğlispor||1967 K;1969-70 3;1982-83 1
Konya/Seydişehir|Eti Alüminyumspor||1955 K:Seydişehir Etispor
Kütahya/*|Kütahyaspor|mavi-lacivert|1966 B;1966-67 1
Kütahya/Simav|Simav Eynalspor||1995-96 3
Kütahya/Tavşanlı|Tavşanlı Linyitspor|siyah-kırmızı|1984-85 3;2010-11 1
Malatya/*|Malatyaspor|sarı-kırmızı|1966 B;1984-85 S
Malatya/*|Yeni Malatyaspor||1986 K:Malatya Belediyespor;2015-16 1;2017-18 S
Malatya/Arapgir|Arapgirspor||- U
Malatya/Arguvan|Malatya Arguvan SK||- K:Arguvan Belediyespor;2022 N
Malatya/Pütürge|Pütürge Belediyespor||1983 K
Malatya/Yeşilyurt|Malatya Yeşilyurtspor||1984 K:Malatya İl Özel İdarespor
Manisa/*|Manisaspor||1931 K:Sakaryaspor Gençlik;1964-65 1;2005-06 S
Manisa/*|Manisa FK||1994 K;2021-22 1
Manisa/Akhisar|Akhisarspor|yeşil-siyah|1970 B;2012-13 S;2018 T;2018 P;2019 F
Manisa/Alaşehir|Alaşehir Belediyespor||1974 K;1984-85 3
Manisa/Kırkağaç|Acar İdman Yurdu||- U
Manisa/Soma|Soma Sotesspor||1958 K;1984-85 3
Manisa/Soma|Soma Linyitspor||1984 K:Ege Linyitspor;1989 N;1990-91 3
Manisa/Soma|Somaspor||2005 B;2021-22 2
Manisa/Turgutlu|Turgutluspor|kırmızı-siyah|1984 B;1984-85 3
Mardin/*|Mardinspor||1969 B
Mardin/*|Mardin 1969 Spor||2015 K;2020-21 3
Mardin/Kızıltepe|Kızıltepespor||1946 K;1984-85 3
Mardin/Mazıdağı|Mazıdağı Fosfatspor||2018 K;2024-25 3
Mardin/Nusaybin|Nusaybin Demirspor||1984 K;1997-98 3
Mersin/*|Mersin İdman Yurdu|kırmızı-lacivert|1925 K;1967-68 S;1983 F
Mersin/Anamur|Anamur Belediyespor||1982 K;1998-99 3
Mersin/Mezitli|Mezitlispor||1973 K;1994-95 3
Mersin/Mut|Mut İdmanyurdu Belediyespor||- U
Mersin/Silifke|Silifke Belediyespor||1964 K
Mersin/Silifke|Silifkespor||- K:İçel Polisgücü;1994-95 1;2003 X
Mersin/Tarsus|Tarsus İdman Yurdu|sarı-lacivert|1923 K;1969-70 1
Muğla/*|Muğlaspor||1967 K
Muğla/Bodrum|Bodrumspor|yeşil-beyaz|1931 K;1995-96 3;2022-23 1;2024-25 S
Muğla/Dalaman|Dalaman Kağıtspor||- U
Muğla/Fethiye|Fethiyespor|lacivert-beyaz|1933 K;2013-14 1
Muğla/Marmaris|Marmarisspor||1931 K;1986-87 3;1997-98 1
Muğla/Milas|Yeni Milasspor||- U
Muş/*|Muşspor||1984 B;1984-85 3;1991-92 1
Muş/Bulanık|Kopspor||- U
Nevşehir/*|Nevşehirspor||1969 K;2007 X
Nevşehir/*|Nevşehir Belediyespor|yeşil-beyaz|1956 K:Nevşehir Narspor
Nevşehir/Derinkuyu|Suvermez Kapadokyaspor||1987 K:Suvermez Kalespor
Niğde/*|Niğdespor||1970 K;1984-85 3;1987-88 1;2007 X
Niğde/Bor|Borspor||1984 K;1984-85 3
Ordu/*|Orduspor|mor-beyaz|1967 K;1975-76 S
Ordu/Fatsa|Fatsaspor||1955 K;1984-85 3;1995 X
Ordu/Perşembe|Perşembespor||2023-24 L
Ordu/Ünye|Ünyespor||1957 K;1985 N
Osmaniye/*|Osmaniyespor|yeşil-sarı|1946 K;1984-85 3
Osmaniye/Bahçe|Bahçespor||- U
Osmaniye/Kadirli|Kadirli İdman Yurdu||1973 K
Rize/*|Çaykur Rizespor|yeşil-mavi|1953 K;1968 B2;1979-80 S;1991 N
Rize/Ardeşen|Ardeşenspor||1967 K
Rize/Çayeli|Çayelispor||1949 K;1986-87 3
Rize/Fındıklı|Fındıklıspor||1974 K
Rize/Kalkandere|Kalkanderespor||1968 K
Rize/Pazar|Pazarspor|mavi-beyaz|1968 K:Pazar Doğuşspor;1973 N
Sakarya/*|Sakaryaspor|yeşil-siyah|1965 B;1981-82 S;1988 T
Sakarya/Akyazı|Akyazıspor||1983 K;1985-86 3
Sakarya/Hendek|Hendekspor|siyah-beyaz|1949 K:Hendek Gençlik
Sakarya/Karasu|Sakarya Karadenizspor|kırmızı-sarı|1952 K;- N:Sapancaspor
Sakarya/Sapanca|Sapancaspor||1952 K:Sakarya Karadenizspor;- G
Samsun/*|Samsunspor|kırmızı-beyaz|1927 K;1965 PR;1969-70 S;1988 F
Samsun/Atakum|Atakum Belediyespor|turuncu-mavi|1994 K
Samsun/Bafra|Bafraspor|kırmızı-siyah|1930 K:Bafra Kızılırmak İdman;1999 X
Samsun/Çarşamba|Çarşambaspor||1924 K
Samsun/Havza|Havza Belediyespor||- U
Samsun/İlkadım|Yabancılar Pazarıspor||1985 K;2005-06 3
Samsun/Terme|Termespor||1953 K;1996-97 3
Samsun/Vezirköprü|Vezirköprü Belediyespor||1970 K
Siirt/*|Siirtspor|sarı-mavi|1969 K;1999 N:Siirt Jet-PA;2000-01 S;2020 X
Siirt/Kurtalan|Kurtalanspor||1969 K;1994-95 3;2012 X
Sinop/*|Sinopspor||- U
Sinop/Boyabat|Boyabat 1868 Spor||- U
Sivas/*|Sivasspor|kırmızı-beyaz|1967 K;2005-06 S;2022 T
Sivas/Divriği|Demir Çelik Divriğispor||1977 K;1999-00 3
Sivas/Zara|Zara Belediyespor||1955 K;2015-16 3
Şanlıurfa/*|Şanlıurfaspor|sarı-yeşil|1969 K
Şanlıurfa/Karaköprü|Karaköprü Belediyespor||1986 K;2017-18 3
Şanlıurfa/Viranşehir|Viranşehirspor||1976 K;1985-86 3
Şırnak/*|Şırnakspor|sarı-kırmızı|1995 K;2001-02 3
Şırnak/Cizre|Cizrespor|yeşil-kırmızı|1972 K:Cizre Serhat;2000-01 1;2010 X
Şırnak/Silopi|Silopi Cudispor||1973 K;1996-97 3;2001-02 2
Tekirdağ/*|Tekirdağspor|sarı-siyah|1967 K
Tekirdağ/Çerkezköy|Çerkezköyspor||1956 K;1994-95 3
Tekirdağ/Çorlu|Çorluspor|sarı-kırmızı|1947 K:Doğanspor;1984-85 3
Tekirdağ/Çorlu|Çorluspor 1947||1991 K;2024-25 3
Tekirdağ/Ergene|Ergene Velimeşe SK||1979 K;2017-18 3;2019-20 2
Tekirdağ/Hayrabolu|Hayraboluspor|kırmızı-sarı|1985 K;1985-86 3;1989 Y:Yeni Hayraboluspor
Tekirdağ/Malkara|Malkaraspor||1985 B;1985-86 3
Tekirdağ/Saray|Sarayspor 1953||1953 K
Tekirdağ/Şarköy|Şarköyspor||- U
Tokat/*|Tokatspor|bordo-beyaz|1969 B
Tokat/Erbaa|Erbaaspor||1947 K;2024-25 2
Tokat/Niksar|Niksar Belediyespor||1926 K
Tokat/Turhal|Turhalspor||1966 K;1986-87 3
Trabzon/*|Trabzonspor|bordo-mavi|1967 K;1974-75 S;1976 C;1977 T;2022 C
Trabzon/*|Trabzon İdmanocağı||1921 K
Trabzon/Akçaabat|Akçaabat Sebatspor||1923 K:Sebat İdman Yurdu;2003-04 S;2018 X;2018 Y:Sebat Gençlikspor
Trabzon/Araklı|Araklıspor||2007-08 2
Trabzon/Arsin|Arsinspor|siyah-sarı|1973 K
Trabzon/Beşikdüzü|Beşikdüzüspor||1957 K
Trabzon/Of|Ofspor|bordo-sarı|1994-95 3;2008-09 2
Trabzon/Ortahisar|Yalıspor|mavi-beyaz|1980 K;1987-88 3
Trabzon/Ortahisar|Düzyurtspor||1986 K;- N:1461 Trabzon FK
Trabzon/Sürmene|Sürmenespor||1967 K:Sürmene Çay;1999-00 3
Trabzon/Vakfıkebir|Vakfıkebir 1874 FK||- U
Trabzon/Yomra|Yomraspor||1968 K;2015-16 3
Tunceli/*|Tuncelispor||1984-85 3;2002 X
Tunceli/*|Dersimspor||2009 K;2015-16 3
Uşak/*|Uşakspor||1967 B;1967-68 1;2010 X
Van/*|Vanspor|kırmızı-siyah|1974 B;1994-95 S;2014 X
Van/*|Vanspor FK|kırmızı-siyah|1982 K:Van Belediyespor
Van/Erciş|Ercişspor||- 3;1995 A;- X
Yalova/*|Yalovaspor|yeşil-kırmızı|1963 B
Yozgat/*|Yozgatspor||1959 K:Karagümrük;2000-01 S
Yozgat/Şefaatli|Yozgatspor 1959 FK|kırmızı-siyah|1984 K:Şefaatli Belediyespor;2015 N
Zonguldak/*|Zonguldakspor|kırmızı-lacivert|1942 K:Kömürspor;1966 B2;1974-75 S
Zonguldak/Çaycuma|Çaycumaspor||1947 K;1994-95 3
Zonguldak/Ereğli|Erdemir Ereğlispor||1977 K:Ereğlispor;1984-85 3
Zonguldak/Ereğli|Karadeniz Ereğli Belediyespor||1980 K;1994-95 3
Zonguldak/Kilimli|Kilimli Belediyespor||1951 K;1998-99 1
Zonguldak/Kozlu|Kozlu Belediyespor||1955 K;1995-96 3
`;
