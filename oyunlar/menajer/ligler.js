// Kurgu: Türkiye'nin 973 ilçesinin tamamının yarıştığı on kademeli lig. İlçeler gerçek; kulüpler, lakaplar ve renkler kurgusaldır.
// İlk 132 kulüp elle seçildi ve kayıtlarda sıra numarasıyla geçtiği için yeri değişmez. Biçim: İlçe/İl/Lakap
const ILK = [`Ayvalık/Balıkesir/Zeytinciler,Çeşme/İzmir/Rüzgârcılar,İznik/Bursa/Çiniciler,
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
Kahta/Adıyaman/Nemrutlar,Birecik/Şanlıurfa/Kelaynaklar,Kemaliye/Erzincan/Tokmaklar,
Sarıkamış/Kars/Kayakçılar,Nizip/Gaziantep/Fıstıkçılar,Erciş/Van/İnci Kefalleri,Siverek/Şanlıurfa/Karacadağlar,Darende/Malatya/Şelaleler,Ergani/Diyarbakır/Bakırcılar,
Oltu/Erzurum/Kehribarlar,Adilcevaz/Bitlis/Cevizler,Halfeti/Şanlıurfa/Kara Güller,Savur/Mardin/Kirazlar,Arapgir/Malatya/Reyhanlar,Göle/Ardahan/Kaşarcılar,Divriği/Sivas/Taş Ustaları,Hasankeyf/Batman/Köprüler,İspir/Erzurum/Fasulyeciler,
Gevaş/Van/Akdamarlar,Tatvan/Bitlis/Feribotlar,Pervari/Siirt/Balcılar,Solhan/Bingöl/Yüzen Adalar,Ovacık/Tunceli/Munzurlar,Palu/Elazığ/Fıratlar,Varto/Muş/Laleler,Tuzluca/Iğdır/Tuzcular,Posof/Ardahan/Yaylalar,Gürün/Sivas/Gökpınarlar,Besni/Adıyaman/Bağlar,Yüksekova/Hakkari/Ters Laleler`]
  .map(s => s.replace(/\n/g, '').split(',').map(x => x.split('/')));
const RENK = [['#c8102e', '#ffffff'], ['#1b2a5b', '#f2b705'], ['#ffffff', '#1a73c9'], ['#1f7a3d', '#ffffff'], ['#5b2a86', '#ffffff'], ['#f2b705', '#1a1a1a'], ['#0b7a75', '#ffffff'], ['#e8641b', '#1b2a5b'], ['#9fb2c0', '#7a1420'], ['#62b5e5', '#ffffff'], ['#7a1420', '#f0dfb8'], ['#1a4fd6', '#e8641b'], ['#1a1a1a', '#e8e8e8']];
const DESEN = { duz: 'Düz', cubuk: 'Çubuklu', kusak: 'Çapraz kuşak', yarim: 'İki parça', halka: 'Halkalı' };

// Yukarıdan aşağıya kademeler. g: grup sayısı, n: toplam takım, up: doğrudan yükselen, po: play-off'un ilk sırası (dört takım, biri yükselir), dn: düşen (hepsi grup başına)
// s: ortalama güç, bilet: avro, cap: ortalama koltuk, para: lig ödülü çarpanı, sp: sabit sponsor (milyon avro/hafta)
const LIG = [
  { n: 'Süper Lig', g: 1, n2: 16, up: 0, po: 0, dn: 3, s: 75, bilet: 18, cap: 30000, para: 1, sp: .16, acad: 2.5, kural: 'Birinci şampiyon olur, son 3 takım düşer.' },
  { n: '1. Lig', g: 1, n2: 18, up: 2, po: 3, dn: 4, s: 69, bilet: 11, cap: 16000, para: .35, sp: .05, acad: 1.2, kural: 'İlk 2 yükselir, 3-6 arası play-off oynar, son 4 düşer.' },
  { n: '2. Lig', g: 2, n2: 36, up: 1, po: 2, dn: 4, s: 64, bilet: 8, cap: 10000, para: .16, sp: .025, acad: .6, kural: 'Birinci yükselir, 2-5 arası play-off oynar, son 4 düşer.' },
  { n: '3. Lig', g: 4, n2: 72, up: 1, po: 2, dn: 4, s: 59, bilet: 6, cap: 6000, para: .09, sp: .016, acad: .35, kural: 'Birinci yükselir, 2-5 arası play-off oynar, son 4 düşer.' },
  { n: '4. Lig', g: 4, n2: 72, up: 3, po: 4, dn: 4, s: 55, bilet: 5, cap: 4000, para: .05, sp: .01, acad: .2, kural: 'İlk 3 yükselir, 4-7 arası play-off oynar, son 4 düşer.' },
  { n: 'PGL 1', g: 8, n2: 128, up: 1, po: 2, dn: 2, s: 50, bilet: 3, cap: 2000, para: .025, sp: .006, acad: .1, kural: 'Birinci yükselir, 2-5 arası play-off oynar, son 2 düşer.' },
  { n: 'PGL 2', g: 8, n2: 128, up: 1, po: 2, dn: 2, s: 48, bilet: 2.75, cap: 1600, para: .02, sp: .005, acad: .08, kural: 'Birinci yükselir, 2-5 arası play-off oynar, son 2 düşer.' },
  { n: 'PGL 3', g: 8, n2: 128, up: 1, po: 2, dn: 2, s: 46, bilet: 2.5, cap: 1300, para: .015, sp: .004, acad: .06, kural: 'Birinci yükselir, 2-5 arası play-off oynar, son 2 düşer.' },
  { n: 'PGL 4', g: 8, n2: 128, up: 1, po: 2, dn: 4, s: 44, bilet: 2.2, cap: 1000, para: .012, sp: .0035, acad: .05, kural: 'Birinci yükselir, 2-5 arası play-off oynar, son 4 düşer.' },
  { n: 'PGL 5', g: 16, n2: 247, up: 1, po: 2, dn: 0, cik: 2, s: 42, bilet: 2, cap: 800, para: .01, sp: .003, acad: .04, kural: 'Birinci yükselir, 2-5 arası play-off oynar. Son 2 bütün liglerin dışında kalır.' }];
const GENEL = 'Fırtınalar,Boralar,Yıldırımlar,Şafaklar,Doruklar,Çınarlar,Kuzgunlar,Şahinler,Doğanlar,Vaşaklar,Geyikler,Tilkiler,Yaban Atları,Ceylanlar,Kunduzlar,Turnalar,Leylekler,Kırlangıçlar,Arılar,Demirciler,Marangozlar,Değirmenler,Çobanlar,Meşeler,Ardıçlar,Kavaklar,Pınarlar,Irmaklar,Kayalar,Kuleler,Meteorlar,Kutup Yıldızları,Gökkuşakları,Çelikler,Yelkenler,Papatyalar'.split(',');
// Kulüp listesi. İlk 132 kulüp üst liglerden başlar, kalan 841 ilçe sabit bir karışımla dağıtılır.
const BASE = [];
{ const RK = i => RENK[(i * 5 + (i / 13 | 0)) % RENK.length], DS = i => Object.keys(DESEN)[(i * 3 + (i / 5 | 0)) % 5];
  const ekle = (n, il, l, g) => { const i = BASE.length, [c, k] = RK(i); BASE.push({ ad: n, n, il, l, g, c, k, d: DS(i) }); };
  const ilNo = Object.fromEntries(ILLER.map((x, i) => [x.il, i])), D = [[0, 3], [3, 6], [6, 12], [12, 21], [21, 33]];
  D.forEach(([a, b]) => ILK.forEach(l => l.slice(a, b).forEach(([n, il, lk]) => ekle(n, il, lk, ilNo[il]))));
  const var_ = new Set(BASE.map(c => c.il + '/' + c.n));
  ILLER.forEach((x, g) => { const dolu = new Set(BASE.filter(c => c.g === g).map(c => c.l)), havuz = x.lk.concat(GENEL.map((_, i) => GENEL[(i + g * 7) % GENEL.length])).filter(l => !dolu.has(l) && dolu.add(l)); let k = 0;
    x.ic.forEach(n => { if (!var_.has(x.il + '/' + n)) ekle(n, x.il, havuz[k++], g); }); });
  BASE.forEach(c => { c.p = c.il; if (c.ad === 'Merkez') { c.ad = c.il; c.p = 'Merkez'; } c.n = c.ad + ' (' + c.p + ')'; }); // Ardeşen (Rize), merkez ilçede Rize (Merkez)
  let s = 1923; const rs = () => (s = s * 48271 % 2147483647) / 2147483647;
  const sira = BASE.map((_, i) => i).slice(132).map(i => [rs(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let j = 0;
  [...Array(132).keys(), ...sira].forEach((i, r) => { while (r >= j) { const t = LIG.findIndex((l, q) => r < LIG.slice(0, q + 1).reduce((a, x) => a + x.n2, 0)); BASE[i].tier = t; BASE[i].s = Math.round((LIG[t].s + ((i * 7) % 12 - 5.5) * .6) * 10) / 10; j++; } });
  // ezeli rakip: aynı ilde sırayla eşleşen iki ilçe
  ILLER.forEach((_, g) => { const l = BASE.map((c, i) => c.g === g ? i : -1).filter(i => i >= 0); for (let i = 0; i + 1 < l.length; i += 2) { BASE[l[i]].rakip = l[i + 1]; BASE[l[i + 1]].rakip = l[i]; } }); }
const CLUBS = BASE.map(c => ({ ...c }));
// Oyuncunun kendi kulübünde değiştirdiği lakap ve forma (eski kayıtlarda ilçe adı da olabilir)
function applyOwn(o) { BASE.forEach((c, i) => CLUBS[i] = { ...c }); if (!o || !BASE[o.i] || !/^#[0-9a-f]{6}$/i.test(o.c) || !/^#[0-9a-f]{6}$/i.test(o.k) || !DESEN[o.d]) return;
  Object.assign(CLUBS[o.i], { l: String(o.l).slice(0, 18), c: o.c, k: o.k, d: o.d }); if (o.m && typeof SIMGE !== 'undefined' && Object.hasOwn(SIMGE, o.m)) CLUBS[o.i].m = o.m; if (o.n) { const ad = String(o.n).slice(0, 18), il = String(o.il || CLUBS[o.i].il).slice(0, 18); Object.assign(CLUBS[o.i], { ad, il, p: il, n: ad + ' (' + il + ')' }); } }
const kisa = (t, g) => LIG[t].n + (LIG[t].g > 1 ? ', ' + (g + 1) + '. grup' : '');
