// Kurgu: yalnızca ilçelerin yarıştığı beş kademeli lig. İlçeler gerçek; kulüpler, lakaplar ve renkler kurgusaldır.
// Her bölgede 33 ilçe: 3 Süper Lig, 3 1. Lig, 6 2. Lig, 9 3. Lig, 12 BAL (bu sırayla). Biçim: İlçe/İl/Lakap
const BOLGE = ['Marmara ve Ege', 'Akdeniz ve İç Anadolu', 'Karadeniz', 'Doğu ve Güneydoğu'];
const ILCE = [`Ayvalık/Balıkesir/Zeytinciler,Çeşme/İzmir/Rüzgârcılar,İznik/Bursa/Çiniciler,
Gelibolu/Çanakkale/Fenerciler,Foça/İzmir/Foklar,Şile/İstanbul/Dalgalar,
Edremit/Balıkesir/Körfezliler,Tire/İzmir/Urgancılar,Mudanya/Bursa/İskeleciler,Lüleburgaz/Kırklareli/Köprücüler,Söke/Aydın/Pamukçular,Marmaris/Muğla/Kaptanlar,
Keşan/Edirne/Ovacılar,Şarköy/Tekirdağ/Bağcılar,Bergama/İzmir/Parşömenciler,Kuşadası/Aydın/Kuşlar,Milas/Muğla/Halıcılar,Salihli/Manisa/Kirazcılar,Gönen/Balıkesir/Oyacılar,Ezine/Çanakkale/Peynirciler,Geyve/Sakarya/Ayvacılar,
Urla/İzmir/Enginarcılar,Datça/Muğla/Bademciler,Orhangazi/Bursa/Zeytindalları,Karacabey/Bursa/Taylar,Babaeski/Kırklareli/Gündöndüler,Uzunköprü/Edirne/Kemerler,Bozcaada/Çanakkale/Poyrazlar,Erdek/Balıkesir/Martılar,Kula/Manisa/Volkanlar,Buldan/Denizli/Dokumacılar,Sivaslı/Uşak/Çilekçiler,Taraklı/Sakarya/Kaşıkçılar`,
`Ürgüp/Nevşehir/Peribacaları,Kaş/Antalya/Dalgıçlar,Anamur/Mersin/Muzcular,
Beypazarı/Ankara/Havuççular,Akşehir/Konya/Nükteciler,Eğirdir/Isparta/Gölcüler,
Kozan/Adana/Portakalcılar,Elbistan/Kahramanmaraş/Pınarlar,Silifke/Mersin/Keklikler,Polatlı/Ankara/Başaklar,Develi/Kayseri/Erciyesliler,Samandağ/Hatay/Kumsallar,
Beyşehir/Konya/Adalılar,Avanos/Nevşehir/Çömlekçiler,Kalecik/Ankara/Üzümcüler,Finike/Antalya/Turunçlar,Bucak/Burdur/Salepçiler,Mut/Mersin/Kayısıcılar,Sivrihisar/Eskişehir/Kilimciler,Kadirli/Osmaniye/Turpçular,Emirdağ/Afyonkarahisar/Yaylacılar,
Ereğli/Konya/Beyaz Kirazlar,Kaman/Kırşehir/Cevizciler,Bor/Niğde/Elmacılar,Ermenek/Karaman/Mağaralar,Demre/Antalya/Seracılar,Gülnar/Mersin/Göçerler,Karataş/Adana/Kıyıcılar,Yalvaç/Isparta/Çınarlar,Haymana/Ankara/Kaplıcalar,Güzelyurt/Aksaray/Vadiler,Nallıhan/Ankara/İpekçiler,Sandıklı/Afyonkarahisar/Termaller`,
`Safranbolu/Karabük/Konaklar,Of/Trabzon/Çaycılar,Ünye/Ordu/Fındıkçılar,
Amasra/Bartın/Çekiciler,Bafra/Samsun/Pideciler,Ardeşen/Rize/Atmacalar,
Merzifon/Amasya/Değirmenciler,Akçakoca/Düzce/Yelkenler,Devrek/Zonguldak/Bastoncular,Tirebolu/Giresun/Kaleler,Vezirköprü/Samsun/Kanyonlar,Tosya/Kastamonu/Pirinççiler,
Sürmene/Trabzon/Takacılar,Hopa/Artvin/Hamsiler,Gerze/Sinop/Horozlar,Niksar/Tokat/Asmalar,Mudurnu/Bolu/Ahiler,Osmancık/Çorum/Çeltikler,Fatsa/Ordu/Dereler,Çayeli/Rize/Kazancılar,İnebolu/Kastamonu/Kayıkçılar,
Pazar/Rize/Tulumcular,Görele/Giresun/Kemençeciler,Akçaabat/Trabzon/Köfteciler,Terme/Samsun/Amazonlar,Boyabat/Sinop/Tuğlacılar,Çaycuma/Zonguldak/Yoğurtçular,Eflani/Karabük/Göletler,Taşova/Amasya/Bamyacılar,Zile/Tokat/Pekmezciler,Şavşat/Artvin/Karagöller,Göynük/Bolu/Kuleliler,İskilip/Çorum/Dolmacılar`,
`Midyat/Mardin/Telkâriciler,Ahlat/Bitlis/Kubbeler,Doğubayazıt/Ağrı/Doruklar,
Kâhta/Adıyaman/Nemrutlar,Birecik/Şanlıurfa/Kelaynaklar,Kemaliye/Erzincan/Tokmaklar,
Sarıkamış/Kars/Kayakçılar,Nizip/Gaziantep/Fıstıkçılar,Erciş/Van/İnci Kefalleri,Siverek/Şanlıurfa/Karacadağlar,Darende/Malatya/Şelaleler,Ergani/Diyarbakır/Bakırcılar,
Oltu/Erzurum/Kehribarlar,Adilcevaz/Bitlis/Cevizler,Halfeti/Şanlıurfa/Kara Güller,Savur/Mardin/Kirazlar,Arapgir/Malatya/Reyhanlar,Göle/Ardahan/Kaşarcılar,Divriği/Sivas/Taş Ustaları,Hasankeyf/Batman/Köprüler,İspir/Erzurum/Fasulyeciler,
Gevaş/Van/Akdamarlar,Tatvan/Bitlis/Feribotlar,Pervari/Siirt/Balcılar,Solhan/Bingöl/Yüzen Adalar,Ovacık/Tunceli/Munzurlar,Palu/Elazığ/Fıratlar,Varto/Muş/Laleler,Tuzluca/Iğdır/Tuzcular,Posof/Ardahan/Yaylalar,Gürün/Sivas/Gökpınarlar,Besni/Adıyaman/Bağlar,Yüksekova/Hakkâri/Ters Laleler`]
  .map(s => s.replace(/\n/g, '').split(',').map(x => x.split('/')));
const RENK = [['#c8102e', '#ffffff'], ['#1b2a5b', '#f2b705'], ['#ffffff', '#1a73c9'], ['#1f7a3d', '#ffffff'], ['#5b2a86', '#ffffff'], ['#f2b705', '#1a1a1a'], ['#0b7a75', '#ffffff'], ['#e8641b', '#1b2a5b'], ['#9fb2c0', '#7a1420'], ['#62b5e5', '#ffffff'], ['#7a1420', '#f0dfb8'], ['#1a4fd6', '#e8641b'], ['#1a1a1a', '#e8e8e8']];
const DESEN = { duz: 'Düz', cubuk: 'Çubuklu', kusak: 'Çapraz kuşak', yarim: 'İki parça', halka: 'Halkalı' };

// Yukarıdan aşağıya kademeler. up: doğrudan yükselen (grup başına), po: play-off sıraları açıklaması, dn: düşen (grup başına)
// s: ortalama güç, bilet: avro, cap: ortalama koltuk, para: lig ödülü çarpanı, sp: sabit sponsor (milyon avro/hafta)
const LIG = [
  { n: 'Süper Lig', g: 1, dn: 3, s: 75, bilet: 18, cap: 30000, para: 1, sp: .16, acad: 2.5, kural: 'Birinci şampiyon olur, son 3 takım 1. Lig’e düşer.' },
  { n: '1. Lig', g: 1, up: 2, dn: 3, s: 68.5, bilet: 11, cap: 16000, para: .35, sp: .05, acad: 1.2, kural: 'İlk 2 yükselir, 3-6 arası play-off oynar, son 3 düşer.' },
  { n: '2. Lig', g: 2, up: 1, dn: 2, s: 62, bilet: 7, cap: 9000, para: .14, sp: .02, acad: .5, kural: 'Birinci yükselir, ikinci ve üçüncü play-off oynar, son 2 düşer.' },
  { n: '3. Lig', g: 3, up: 1, dn: 2, s: 56, bilet: 5, cap: 4500, para: .06, sp: .012, acad: .25, kural: 'Birinci yükselir, ikinciler ve en iyi üçüncü play-off oynar, son 2 düşer.' },
  { n: 'BAL', uzun: 'Bölgesel Amatör Lig', g: 4, up: 1, dn: 0, s: 50, bilet: 3, cap: 2000, para: .025, sp: .006, acad: .1, kural: 'Birinci yükselir, ikinci play-off oynar. Daha altı yok, düşme de yok.' }];
const NB = 12, DILIM = [[0, 3], [3, 6], [6, 12], [12, 21], [21, 33]];
const BASE = []; // kulüp listesi: önce Süper Lig, sonra aşağı doğru
DILIM.forEach(([a, b], tier) => ILCE.forEach((l, r) => l.slice(a, b).forEach(([n, il, lk]) => { const i = BASE.length, [c, k] = RENK[(i * 5 + tier) % RENK.length];
  BASE.push({ n, il, l: lk, r, tier, c, k, d: Object.keys(DESEN)[(i * 3 + r) % 5], s: Math.round((LIG[tier].s + ((i * 7) % 12 - 5.5) * .7) * 10) / 10 }); })));
const CLUBS = BASE.map(c => ({ ...c }));
// Oyuncunun kurduğu ilçe kulübü, bir BAL takımının yerine geçer
function applyOwn(o) { BASE.forEach((c, i) => CLUBS[i] = { ...c }); if (!o || !BASE[o.i] || !/^#[0-9a-f]{6}$/i.test(o.c) || !/^#[0-9a-f]{6}$/i.test(o.k) || !DESEN[o.d]) return;
  Object.assign(CLUBS[o.i], { n: String(o.n).slice(0, 18), il: String(o.il).slice(0, 18), l: String(o.l).slice(0, 18), c: o.c, k: o.k, d: o.d }); }
const kisa = (t, g) => LIG[t].n + (LIG[t].g > 1 ? ' ' + 'ABCD'[g] + ' grubu' : '');
