// Oyun motoru: lig, oyuncular, maç simülasyonu, ekonomi. Ekrana dokunmaz; oyunun durumu G'dedir.
const rnd = Math.random, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sum = a => a.reduce((x, y) => x + y, 0), avg = a => a.length ? sum(a) / a.length : 0;

const AD = 'Efe,Kerem,Mert,Baran,Tolga,Onur,Deniz,Ufuk,Sarp,Kaan,Alp,Emir,Yiğit,Berk,Cihan,Doruk,Ege,Ferit,Görkem,Hakkı,İlker,Koray,Levent,Murat,Nihat,Oğuz,Poyraz,Rıza,Serhat,Taylan,Umut,Volkan,Yaman,Zafer,Arda,Batuhan,Cem,Çağrı,Devrim,Erdem,Furkan,Gökhan,Halil,Kutay,Mahir,Okan,Özgür,Polat,Sinan,Tarık,Tuna,Yavuz'.split(',');
const SOY = 'Akyel,Bozdağ,Cankurt,Dereli,Elmacı,Fırtına,Gürsoy,Harman,Işıksal,Kavaklı,Korucu,Laleli,Mertoğlu,Narlı,Ocaklı,Örsel,Pınarcı,Reisli,Sarıkaya,Taşlı,Uçarlı,Ünsaldı,Varlık,Yazgan,Zeybek,Çamlı,Şenocak,Güneyli,Kuzulu,Demirel,Balkan,Tunalı,Kayaalp,Sönmezer,Altınok,Bağcı,Çelikel,Duman,Erdoğmuş,Gökmen,Karasu,Köprülü,Marangoz,Özdağlı,Palabıyık,Sağlamer,Tekinay,Yaylalı'.split(',');
const PN = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' }, PK = { K: 'KL', D: 'DF', O: 'OS', F: 'FV' };
const FORM = {
  '4-4-2': [['D', 4, .24], ['O', 4, .51], ['F', 2, .78]], '4-3-3': [['D', 4, .24], ['O', 3, .5], ['F', 3, .77]],
  '4-2-3-1': [['D', 4, .24], ['O', 2, .43], ['O', 3, .62], ['F', 1, .82]], '3-5-2': [['D', 3, .23], ['O', 5, .51], ['F', 2, .78]],
  '3-4-3': [['D', 3, .23], ['O', 4, .5], ['F', 3, .77]], '5-3-2': [['D', 5, .23], ['O', 3, .5], ['F', 2, .77]] };
const slots = f => [{ pos: 'K', x: .06, y: .5 }].concat(...FORM[f].map(([pos, n, x]) => Array.from({ length: n }, (_, i) =>
  ({ pos, x: x + (n > 3 && (i === 0 || i === n - 1) ? .035 : 0), y: n === 1 ? .5 : .5 + (i - (n - 1) / 2) * (n === 2 ? .3 : .8 / (n - 1)) }))));
const STIL = { savunma: ['Savunma', .8, .82], dengeli: ['Dengeli', 1, 1], hucum: ['Hücum', 1.2, 1.17] }; // [ad, kendi şansı, rakibin şansı]
const PRES = { dusuk: ['Düşük', .95, .75], orta: ['Orta', 1, 1], yuksek: ['Yüksek', 1.07, 1.35] };       // [ad, orta saha, yorgunluk]
const PAS = { kisa: ['Kısa pas', 1.04, .96], karma: ['Karma', 1, 1], uzun: ['Uzun top', .96, 1.05] };            // [ad, orta saha, kendi şansı]
const YON = { kanat: ['Kanatlar', 1.09, .93], karma: ['Karma', 1, 1], merkez: ['Merkez', .92, 1.1] };             // [ad, şut sayısı, şut kalitesi]
const TEMPO = { dusuk: ['Yavaş', .9, .85], normal: ['Normal', 1, 1], yuksek: ['Hızlı', 1.11, 1.2] };              // [ad, iki takımın şansı, yorgunluk]
const SERT = { yumusak: ['Temiz', .5, 1.04], normal: ['Normal', 1, 1], sert: ['Sert', 1.8, .96] };               // [ad, faul ve kart, rakibin şansı]
const TAK = { stil: [STIL, 'Oyun anlayışı', 'dengeli'], pres: [PRES, 'Pres', 'orta'], pas: [PAS, 'Pas oyunu', 'karma'], yon: [YON, 'Hücum yönü', 'karma'], tempo: [TEMPO, 'Tempo', 'normal'], sert: [SERT, 'Mücadele', 'normal'],
  gec: [{ yerles: ['Topa sahip ol'], karma: ['Karma'], kontra: ['Kontra atak'] }, 'Geçiş oyunu', 'karma'], sik: [{ az: ['Sür, dene'], normal: ['Normal'], sik: ['Sık pas'] }, 'Pas sıklığı', 'normal'], gen: [{ dar: ['Dar'], normal: ['Normal'], genis: ['Geniş'] }, 'Oyun genişliği', 'normal'], risk: [{ az: ['Temkinli'], normal: ['Normal'], cok: ['Riskli'] }, 'Risk', 'normal'],
  blok: [{ derin: ['Derin'], orta: ['Orta blok'], on: ['Önde'] }, 'Savunma bloğu', 'orta'], cizgi: [{ geride: ['Geride'], normal: ['Normal'], onde: ['Önde'] }, 'Savunma çizgisi', 'normal'], mark: [{ alan: ['Alan savunması'], adam: ['Adam markajı'] }, 'Markaj', 'alan'], komp: [{ siki: ['Sıkı'], normal: ['Normal'], acik: ['Gevşek'] }, 'Hatlar arası', 'normal'] }; // etkileri: mac.js
const TAKG = { 'Hücum': ['stil', 'pas', 'yon', 'gec', 'sik'], 'Savunma': ['pres', 'blok', 'cizgi', 'mark', 'komp'], 'Takım davranışı': ['tempo', 'gen', 'risk', 'sert'] };
// Her seçimin getirdiği ve götürdüğü
const TAKN = { stil: 'Hücum daha çok adam çıkarır, arkada boşluk bırakır.', pres: 'Yüksek pres top kazandırır ama çabuk yorar.', pas: 'Kısa pas prese, uzun top isabet kaybına açıktır.', yon: 'Kanatta orta, merkezde ara pası çoğalır.', gec: 'Kontra hızlı çıkar; topa sahip olmak acele etmez.', sik: 'Sık pas top kaybını, sürmek adam eksiltmeyi artırır.', blok: 'Önde kapan, geride bekle ya da ortada karşıla.', cizgi: 'Önde çizgi alanı daraltır, arkasını hızlı forvete açar.', mark: 'Adam markajı pası zorlaştırır, koşu yolları açar.', komp: 'Sıkı hatlar ortayı kapatır, kanadı bırakır.', tempo: 'Hızlı tempo çok pozisyon ve çok yorgunluk demek.', gen: 'Geniş oyun sahayı açar, dar oyun pası kolaylaştırır.', risk: 'Riskli pas pozisyon da getirir, top kaybı da.', sert: 'Sert oyun top kazandırır; faul ve kart da getirir.' };
const ANT = { dengeli: 'Dengeli', kondisyon: 'Kondisyon', hucum: 'Hücum', savunma: 'Savunma', genc: 'Genç oyuncular' };
const HAFTA = () => G.fix.length; // sezon uzunluğu gruptaki takım sayısına bağlı
let G = null;

// --- Takvim. Günler 1970'ten beri geçen gün sayısıdır; G.gun bugündür. İlk sezon 2026 ağustosunda başlar ---
const ilkCts = y => { let d = Date.UTC(2025 + y, 7, 15) / 864e5; while ((d + 4) % 7 !== 6) d++; return d; };
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], GN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
// w. haftanın cumartesisi. İlk yarıda iki, ikinci yarıda bir milli maç arası vardır; ikinci yarı ocak ortasında başlar
const ikiYari = y => { let d = Date.UTC(2026 + y, 0, 14) / 864e5; while ((d + 4) % 7 !== 6) d++; return d; };
const cts = w => { const Y = HAFTA() / 2, i = w - Y; return i < 0 ? ilkCts(G.year) + 7 * (w + (w >= 6) + (w >= 12)) : ikiYari(G.year) + 7 * (i + (i >= 10)); };
const milliAra = () => [cts(6) - 7, cts(12) - 7, cts(HAFTA() / 2 + 10) - 7];
const haftaGun = w => w === HAFTA() / 2 ? cts(w) - 12 : w ? cts(w - 1) + 1 : cts(0) - 10; // w. hafta için çalışılmaya başlanan gün; devre arası ocak başında biter
// Haftanın maçlarının gün ve saatleri, fikstür sırasıyla. z: başlangıç sırası. Son üç haftada bütün maçlar aynı saattedir
function program(w) { const F = G.fix[w] || [], S = w >= HAFTA() - 3 ? [[99, 1, '17.00']] : G.tier < 2 ? [[1, -1, '20.00'], [3, 0, '16.00'], [3, 1, '16.00'], [99, 1, '20.00']] : G.tier < 5 ? [[4, 0, '14.00'], [99, 1, '14.00']] : [[99, 1, '14.00']];
  const own = F.findIndex(m => m.includes(G.me)), l = F.map((_, i) => (i + w) % F.length).filter(i => i !== own), out = []; if (own >= 0) l.splice(G.tier < 2 ? 1 + w % 6 : w % F.length, 0, own);
  l.forEach((i, n) => { let z = 0; while (n >= S[z][0]) n -= S[z++][0]; out[i] = { z, g: cts(w) + S[z][1], s: S[z][2] }; }); return out; }
const benimMac = w => { const F = G.fix[w], i = F ? F.findIndex(m => m.includes(G.me)) : -1; return i < 0 ? { g: cts(w) + 1, s: '' } : program(w)[i]; };
const kupaGun = r => cupW(r) === HAFTA() / 2 ? cts(cupW(r)) - 3 : cts(cupW(r) - 1) + 4, poGun = r => cts(HAFTA() - 1) + 8 + 7 * r;
const siradaki = () => G.cup && G.cup.due ? { g: kupaGun(G.cup.r), s: '20.00' } : G.week < HAFTA() ? benimMac(G.week) : G.po && G.po.my ? { g: poGun(G.po.my.r), s: '19.00' } : null;
const gunKur = () => { G.gun = haftaGun(G.week); };

const act = () => G.L[G.tier][G.gi], isAct = t => act().includes(t), shuf = a => a.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const squad = t => Object.values(G.P).filter(p => p.t === t);
const usable = p => p && !p.inj && !p.sus;
const FIT = { DO: .86, OD: .86, OF: .86, FO: .86, DF: .7, FD: .7 };
const fit = (p, pos) => p.pos === pos ? 1 : (p.pos === 'K' || pos === 'K') ? .4 : FIT[p.pos + pos];
const eff = (p, pos) => p.p * fit(p, pos) * (.75 + .25 * p.c / 100) * (1 + (p.m - 60) / 1000);
const yuv = v => v >= 1 ? Math.round(v * 20) / 20 : Math.max(.005, Math.round(v * 200) / 200);
const value = p => { // milyon avro
  const age = p.a < 21 ? 1.5 : p.a < 24 ? 1.3 : p.a < 29 ? 1 : p.a < 32 ? .65 : .35;
  return yuv(4 * 1.17 ** (p.p - 70) * age * (1 + Math.max(0, p.pot - p.p) * .03) * (p.t >= 0 && p.until <= G.year ? .8 : 1)); };
const wage = p => p.loan ? p.w * p.loan.f : p.w;                              // sözleşmedeki haftalık maaş, milyon avro
const mwage = p => .0168 * 1.17 ** (p.p - 70);     // aynı güçteki oyuncunun piyasa maaşı
// Sözleşme alanları: w maaş, until sözleşmenin bittiği sezon. Eski kayıtlara da eklenir.
const contract = (p, extra) => { p.w = mwage(p) * (.9 + rnd() * .2); p.until = p.t < 0 ? 0 : G.year + extra; return p; };
// Transfer sistemi alanları; eski kayıtlara eksikler eklenir
const newIst = () => ({ o: 0, a: Array(12).fill(0), b: Array(12).fill(0), gd: Array(6).fill(0), yd: Array(6).fill(0), t0: 0 });
function defaults(g) { g.ist ??= newIst(); if (g.gun == null && g.fix.length) gunKur(); g.sc ??= 1; g.watch ??= []; g.fav ??= []; g.on ??= []; g.td ??= []; g.debt ??= []; g.pay ??= []; g.bol ??= -1; g.red ??= 0; g.sey ??= [0, 0, 0]; Object.values(g.P).forEach(p => { p.sb ??= rnd() * 1.4 - .7; p.h ??= p.t >= 0 && rnd() < .4 ? BASE[p.t].g : ri(0, 80); if (p.u == null) { const u = ESKI[p.n.split(' ')[0]]; p.u = u || ''; if (u) p.h = -1; } }); }
function migrate(g) { const o = G; G = g; if (g.v < 3) g.P = Object.fromEntries(Object.entries(g.P).filter(([, p]) => p.t === g.me)); defaults(g); Object.values(g.P).forEach(p => { if (!(p.w > 0) || p.until == null) contract(p, ri(0, 3)); });
  if (g.v < 3) reseat(g); else if (g.L.length === 8) pglBol(g);
  if (g.v === 3) { g.v = 4; // kupa eklendi, 4. Lig'den yükselen sayısı değişti
    if (!g.cup && g.week < 2) newCup();
    if (g.po && g.tier === 4) startPO(); else if (g.po) g.L[4].forEach((_, i) => { const q = poTeams(4, i); g.po.up[4][i] = ko(ko(q[0], q[3]), ko(q[1], q[2])); }); }
  g.v = 5; g.kes ??= '';
  { const C = g.cup; if (C && !C.f && C.champ == null && (C.r < 5 || C.r === 5 && g.week < 15)) { C.f = 1; if (C.r === 5) { grupKur(C.pairs.flat()); C.due = false; } } } // grup aşaması eklendi; elemesi bitmiş kupa eski düzende tamamlanır
  if (g.tb && g.tb[0].length < 12) { g.tb.forEach(r => r.push(0, 0, 0, 0, 0, '', 0)); if (g.week) { const e = g.tb.map(r => [...r]), ok = g.res.every(Boolean), id = act(); g.tbe = ok ? g.tier + '/' + g.gi : 'yok'; if (ok) { id.forEach(c => g.tb[c] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, '', 0]); g.res.forEach(w => w.forEach(addRes)); if (id.some(c => g.tb[c].slice(0, 6).join() !== e[c].slice(0, 6).join())) { id.forEach(c => g.tb[c] = e[c]); g.tbe = 'yok'; } } } } // ayrıntılı puan durumu
  if (!g.bt) { const gl = g.goal; openMeet(); G.goal = gl; if (g.week >= HAFTA()) g.bt.open = 0; }
  if (!g.tkv && g.fix.length) { gunKur(); g.tkv = 1; } // gerçek transfer takvimine geçiş
  if (!g.week && g.fix.length) g.fix = fixOf(act()); // başlamamış sezon, iç saha ve deplasmanı dengeli yeni fikstürü alır
  menHaz(); applyOwn(g.own); G = o; return g; }

// PGL üç aşamadan beşe çıktı. Eski 16 + 16 + 16 grup bozulmadan 8 + 8 + 8 + 8 + 16 olur: ilk iki aşamanın güçlü sekiz grubu üstte kalır, kendi grubun hep üsttedir. Fikstür, puan durumu ve sezon aynen sürer
function pglBol(g) { const ot = g.tier, og = g.gi, L = g.L.slice(0, 5), yer = {}, po = g.po, guc = ids => avg(ids.map(c => g.s[c]));
  [5, 6].forEach((t, k) => { const sira = g.L[t].map((ids, i) => ({ ids, i, z: t === ot && i === og ? 1e9 : guc(ids) })).sort((a, b) => b.z - a.z); [sira.slice(0, 8), sira.slice(8)].forEach((l, y) => { l.sort((a, b) => a.i - b.i); const n = 5 + k * 2 + y; L[n] = l.map(x => x.ids); l.forEach((x, i) => yer[t + '/' + x.i] = [n, i]); }); });
  L[9] = g.L[7]; g.L[7].forEach((_, i) => yer['7/' + i] = [9, i]); g.L = L; if (ot > 4) [g.tier, g.gi] = yer[ot + '/' + og];
  if (po) { startPO(); if (ot !== 5) { g.po.my = po.my ? { ...po.my, t: g.tier, g: g.gi } : null; g.po.up[g.tier][g.gi] = po.up[ot][og]; } } // süren play-off korunur; eski PGL 1'de play-off yoktu
  news('PGL artık beş aşamalı. Yeni yerin: ' + kisa(g.tier, g.gi) + '. Grubun, fikstürün ve puanların aynı kaldı.'); }

// Eski kayıtlar: kulüp, oyuncular ve kasa korunur; kulüp yeni piramitte denk lige yerleşir ve o sezon baştan başlar
function reseat(g) { const old = g.v, me0 = g.me, tm = [0, 1, 2, 3, 5]; g.v = 3; const tier = old === 1 ? 0 : tm[g.tier] ?? 5; g.hist.forEach(h => { h.tier = old === 1 ? 0 : tm[h.tier] ?? 5; });
  if (g.own) { const k = x => String(x).toLocaleLowerCase('tr'), i = BASE.findIndex(c => k(c.ad) === k(g.own.n) && (k(c.il) === k(g.own.il) || BASE.filter(x => k(x.ad) === k(g.own.n)).length === 1)); if (i >= 0) { g.me = i; g.own = { ...g.own, i, n: '' }; g.hist.forEach(h => { if (h.t === me0) h.t = i; }); } }
  applyOwn(g.own); Object.values(g.P).forEach(p => { if (p.t === me0) p.t = g.me; else delete g.P[p.id]; delete p.no; delete p.tk; }); const T = g.T[me0]; g.T = { [g.me]: T }; g.s = BASE.map(c => c.s); g.L = firstLeagues(g.me, tier); g.market = []; g.offers = []; g.po = null;
  g.tier = null; const [t, q] = where(g.me); activate(t, q); g.s[g.me] = strength(g.me); const cf = g.conf; startSeason(); g.conf = cf; act().forEach(c => { if (c !== g.me) autoXI(c); }); fixXI(g.me); news('Ligler büyüdü: artık 973 ilçe yarışıyor. Yeni ligin ' + kisa(t, q) + '.'); }

// --- Oyuncu özellikleri (1-99). Kayda yazılmaz: oyuncunun gücü, mevkisi, yaşı ve kimliğinden her zaman aynı biçimde hesaplanır.
// Güç, mevkinin ana özelliklerinin ortalamasıdır; bu yüzden özellikler lig düzeyiyle birlikte büyür ---
const OZ = { hiz: ['Hız', 'fiz'], day: ['Dayanıklılık', 'fiz'], kuv: ['Kuvvet', 'fiz'], sut: ['Şut', 'tek'], pas: ['Pas', 'tek'], top: ['Top sürme', 'tek'], dur: ['Duran top', 'tek'], kaf: ['Kafa vuruşu', 'tek'], kap: ['Top kapma', 'zih'], yer: ['Yer tutma', 'zih'], gor: ['Oyun görüşü', 'zih'], sog: ['Soğukkanlılık', 'zih'], ivm: ['Hızlanma', 'fiz'], cev: ['Çeviklik', 'fiz'], kon: ['Top kontrolü', 'tek'], bit: ['Bitiricilik', 'tek'], mar: ['Markaj', 'zih'], kar: ['Karar verme', 'zih'] };
const OZK = { ref: ['Refleks', 'kal'], yer: ['Yer tutma', 'kal'], tut: ['Topu tutma', 'kal'], hav: ['Hava topları', 'kal'], cik: ['Kaleden çıkış', 'kal'], pas: ['Ayakla oyun', 'dig'], sog: ['Soğukkanlılık', 'dig'], kuv: ['Kuvvet', 'dig'], day: ['Dayanıklılık', 'dig'] };
const OZG = { fiz: 'Fizik', tek: 'Teknik', zih: 'Savunma ve zihin', kal: 'Kalecilik', dig: 'Diğer' };
// Mevkiye göre sapmalar ve ana özellikler
const PROF = { K: [{ ref: 1, yer: 0, tut: 0, hav: -1, cik: 0, pas: -16, sog: 0, kuv: -4, day: -8 }, ['ref', 'yer', 'tut', 'hav', 'cik']],
  D: [{ hiz: -3, day: 0, kuv: 2, sut: -20, pas: -7, top: -11, dur: -19, kaf: 0, kap: 2, yer: 2, gor: -8, sog: -2, ivm: -3, cev: -6, kon: -7, bit: -24, mar: 2, kar: -1 }, ['kap', 'yer', 'kaf', 'kuv', 'hiz']],
  O: [{ hiz: -3, day: 1, kuv: -6, sut: -6, pas: 3, top: -1, dur: -4, kaf: -13, kap: -6, yer: -4, gor: 2, sog: -2, ivm: -2, cev: 0, kon: 2, bit: -9, mar: -8, kar: 1 }, ['pas', 'gor', 'top', 'day', 'sog']],
  F: [{ hiz: 1, day: -5, kuv: -3, sut: 4, pas: -9, top: 0, dur: -8, kaf: -2, kap: -25, yer: -18, gor: -7, sog: 0, ivm: 1, cev: 0, kon: 0, bit: 4, mar: -26, kar: -3 }, ['sut', 'hiz', 'top', 'sog', 'kaf']] };
const YENI = new Map([['ivm', 'hiz'], ['cev', 'top'], ['kon', 'pas'], ['bit', 'sut'], ['mar', 'kap'], ['kar', 'gor']]); // sonradan eklenen özellikler: eski kayıtlardaki değerleri kaydırmaz, yakın özelliği izler
const OZC = new WeakMap(), ozT = p => p.pos === 'K' ? OZK : OZ;
// Kişisel sapmalar: mevkinin ortalamasından ne kadar iyi ya da kötü. On beş oyuncudan birinin tek bir özelliği liginin çok üstündedir
function sapma(p) { let c = OZC.get(p); if (c) return c; let h = 2166136261; for (const x of p.n + '#' + p.id) h = Math.imul(h ^ x.charCodeAt(0), 16777619); const r = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r();
  const TK = Object.keys(ozT(p)), K = TK.filter(k => !YENI.has(k)), ana = PROF[p.pos][1], f = {}; K.forEach(k => f[k] = (r() + r() + r() - 1.5) * 13); const o = avg(ana.map(k => f[k])), oa = avg(ana.map(k => PROF[p.pos][0][k])); K.forEach(k => f[k] -= o);
  c = { f, yild: null, oa }; if (r() < 1 / 15) { c.yild = pick2(K, r()); f[c.yild] = 17 + r() * 8; } TK.forEach(k => { if (YENI.has(k)) f[k] = (r() + r() + r() - 1.5) * 11 + (f[YENI.get(k)] || 0) * .45; }); OZC.set(p, c); return c; }
const pick2 = (l, z) => l[Math.floor(z * l.length)];
const sap = (p, k) => p ? sapma(p).f[k] || 0 : 0;
// Bugünkü ve ulaşabileceği değerler. Fizik az, teknik ve zihin çok gelişir; 30'dan sonra hız düşer, tecrübe artar
function ozellik(p) { const { f, yild, oa } = sapma(p), T = ozT(p), pr = PROF[p.pos][0], a = p.a, son = {}; for (const k in T) { const g = T[k][1], yas = a > 30 && (k === 'hiz' || k === 'day' || k === 'cik' || k === 'ivm' || k === 'cev') ? (30 - a) * 1.5 : a > 28 && (k === 'gor' || k === 'sog' || k === 'yer' || k === 'kar') ? Math.min(5, (a - 28) * .7) : 0;
    const v = clamp(p.p + pr[k] - oa + f[k] + yas, 5, 99); son[k] = [v, clamp(v + Math.max(0, p.pot - p.p) * (g === 'fiz' ? .75 : 1.12), v, 99)]; } return { d: son, ana: PROF[p.pos][1], yild }; }
// Gücün hangi lige yakıştığı
const duzey = v => v >= 82 ? 'Süper Lig yıldızı' : LIG.reduce((b, l) => Math.abs(l.s - v) < Math.abs(b.s - v) ? l : b).n;

function newP(t, pos, s, a, yerli) {
  const used = new Set(Object.values(G.P).map(p => p.n)); let n, i = 0;
  const u = !yerli && rnd() < YORAN[t >= 0 ? (where(t) || [9])[0] : G.tier ?? 9] ? pick(YAB) : '', [A1, S1] = u ? ULKE[u].slice(2).map(x => x.split(',')) : [AD, SOY];
  do n = pick(A1) + ' ' + pick(S1); while (used.has(n) && i++ < 50);
  a = a || ri(18, 34); const ist = rnd(); // istisnalar: ligini aşan genç cevherler ve alt ligde son yıllarını oynayan eski yıldızlar
  const p = clamp(s + (rnd() + rnd() + rnd() - 1.5) * 9 - (a < 21 ? 5 : 0) + (a > 30 && ist < .04 ? 7 + rnd() * 6 : 0), 30, 90);
  const o = { id: ++G.nid, n, a, pos, p, pot: a < 23 && ist < .03 ? clamp(p + 15 + rnd() * 14, p, 94) : a < 25 ? clamp(p + rnd() * (27 - a) * 2, p, 93) : p, c: 100, m: 65, t, g: 0, as: 0, gp: 0, y: 0, inj: 0, sus: 0, sb: rnd() * 1.4 - .7, h: u ? -1 : t >= 0 && rnd() < .4 ? BASE[t].g : ri(0, 80), u };
  G.P[o.id] = contract(o, ri(0, 3)); return o; }

// --- Lig yapısı ---
const newT = () => ({ f: pick(Object.keys(FORM)), stil: 'dengeli', pres: 'orta', xi: [] });
const tac = t => G.T[t] || (G.T[t] = newT());
// Kulüpleri coğrafi sıraya dizip olabildiğince eşit gruplara böler
const chunk = (ids, tier) => { const a = shuf(ids).sort((x, y) => BASE[x].g - BASE[y].g), n = LIG[tier].g; return Array.from({ length: n }, (_, i) => shuf(a.slice(Math.round(i * a.length / n), Math.round((i + 1) * a.length / n)))); };
// İlk dağılım. c kulübü başka bir ligden başlayacaksa oradaki bir kulüple yer değiştirir
const firstLeagues = (c, tier) => { const T = BASE.map(x => x.tier); if (c != null && tier != null && T[c] !== tier) { const o = BASE.map((_, i) => i).filter(i => T[i] === tier).sort((a, b) => Math.abs(BASE[a].g - BASE[c].g) - Math.abs(BASE[b].g - BASE[c].g))[0]; T[o] = T[c]; T[c] = tier; if (G) { G.s[o] = BASE[c].s; G.s[c] = BASE[o].s; } }
  return LIG.map((_, t) => chunk(T.map((x, i) => x === t ? i : -1).filter(i => i >= 0), t)); };
const where = c => { for (let t = 0; t < LIG.length; t++) for (let g = 0; g < G.L[t].length; g++) if (G.L[t][g].includes(c)) return [t, g]; };
// Çift devreli fikstür. Takım sayısı tekse her hafta bir takım bay geçer
const FXC = {}, sched = n => FXC[n] || (FXC[n] = (() => { const N = n + n % 2, ids = [...Array(N).keys()], h = []; for (let r = 0; r < N - 1; r++) { const w = []; for (let i = 0; i < N / 2; i++) { const a = ids[i], b = ids[N - 1 - i]; if (a < n && b < n) w.push((i ? i : r) % 2 ? [a, b] : [b, a]); } h.push(w); ids.splice(1, 0, ids.pop()); }
  return h.concat(h.map(w => w.map(([a, b]) => [b, a]))); })());
const fixOf = ids => sched(ids.length).map(w => w.map(([a, b]) => [ids[a], ids[b]]));
// Tüm grupların puanları: G.tb[kulüp] = [oynanan, galibiyet, beraberlik, mağlubiyet, attığı, yediği, iç saha: g, b, m, attığı, yediği, son beş maç, geçen haftaki sıra]
// G.tbe: ayrıntısı sezon ortasında başlayan eski kayıtta ayrıntısı tam olan tek grup
function newTables() { G.tb = BASE.map(() => [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, '', 0]); G.tbe = ''; G.kes = ''; }
const detayVar = (t, g) => !G.tbe || G.tbe === t + '/' + g;
function addRes([h, a, x, y]) { for (const [i, f, c] of [[h, x, y], [a, y, x]]) { const r = G.tb[i]; r[0]++; const s = f > c ? 1 : f === c ? 2 : 3; r[s]++; r[4] += f; r[5] += c; if (i === h) { r[5 + s]++; r[9] += f; r[10] += c; } r[11] = (r[11] + ' GBM'[s]).slice(-5); } }
const poisson = l => { let k = 0, p = rnd(); const e = Math.exp(-l); while (p > e) { p *= rnd(); k++; } return k; };
const quick = (h, a, home = 1.1) => { const q = (G.s[h] / G.s[a]) ** 3.5; return [h, a, poisson(1.35 * q * home), poisson(1.35 / q / home)]; };
function otherGroups(w) { G.L.forEach((gs, t) => gs.forEach((ids, g) => { if (t === G.tier && g === G.gi) return; (sched(ids.length)[w] || []).forEach(([a, b]) => addRes(quick(ids[a], ids[b]))); })); }
const finishOthers = () => { for (let w = G.week; w < 34; w++) otherGroups(w); }; // sezonu daha uzun süren gruplar

function fillSquad(t) { const s = G.s[t]; for (const [pos, n] of [['K', 2], ['D', 7], ['O', 7], ['F', 4]]) for (let i = 0; i < n; i++) newP(t, pos, s - (i > n * .6 ? 5 : 0)); tune(t); }
// Kadronun gücünü kulübün güç puanına oturtur
function tune(t) { const l = squad(t), d = G.s[t] - avg(l.map(p => p.p).sort((a, b) => b - a).slice(0, 14)); l.forEach(p => { p.p = clamp(p.p + d, 30, 92); p.pot = Math.max(p.p, clamp(p.pot + d, 30, 94)); }); }
// Yalnızca bulunduğun grubun kadroları tutulur; diğer kulüpler güç puanıyla yaşar
function activate(tier, gi) { if (G.tier != null) act().forEach(t => { if (squad(t).length > 10) G.s[t] = strength(t); }); G.tier = tier; G.gi = gi;
  Object.values(G.P).forEach(p => { if (p.t >= 0 && !isAct(p.t)) delete G.P[p.id]; }); G.market = [];
  act().forEach(t => { if (squad(t).length < 11) { squad(t).forEach(p => delete G.P[p.id]); fillSquad(t); } }); }

// Yeni kariyer hangi kulüple olursa olsun en alt kademede başlar; tier yalnızca testler için verilir
function newGame(me, own, tier = LIG.length - 1) {
  applyOwn(own);
  G = { sc: 1, watch: [], fav: [], debt: [], pay: [], bol: -1, v: 5, P: {}, nid: 0, me, own, year: 1, week: 0, T: {}, tier: null, s: BASE.map(c => c.s), fix: [], res: [], news: [], offers: [], market: [], cash: 0, conf: 60, ant: 'dengeli', cap: 0, acad: 1, log: [], hist: [], form: [] };
  G.L = firstLeagues(me, tier); [G.tier, G.gi] = where(me); act().forEach(fillSquad); takeOver(me); startSeason(); act().forEach(autoXI); menHaz(); return G; }
function takeOver(t) {
  const [tr, g] = where(t); if (tr !== G.tier || g !== G.gi) { activate(tr, g); G.fix = fixOf(act()); G.res = Array(G.week).fill(null); }
  const s = strength(t); G.me = t; G.watch = []; G.fav = []; G.ekip = G.aday = G.eg = G.gnc = G.hzl = null; G.td = []; G.on = []; G.debt = []; G.pay = []; G.bol = -1; G.red = 0; G.conf = 60; G.offers = []; G.market = []; G.po = null; G.form = [];
  G.cash = Math.round(5 * 1.17 ** (s - 70) * 100) / 100; G.cap = cap0(t, tr, s); G.sey = [0, 0, 0]; G.ist = newIst(); G.acad = tr < 1 ? 3 : tr < 4 ? 2 : 1; G.sc = tr < 1 ? 3 : tr < 4 ? 2 : 1;
  for (const k in TAK) tac(t)[k] = TAK[k][2]; if (G.fix.length) gunKur(); if (G.fix.length && G.week >= HAFTA()) { finishOthers(); startPO(); } cupCheck(); }
const strength = t => isAct(t) ? avg(squad(t).map(p => p.p).sort((a, b) => b - a).slice(0, 14)) : G.s[t];

function startSeason() { G.td = []; G.on = []; G.tkv = 1; G.sey = [0, 0, 0]; G.ist = newIst();
  G.week = 0; G.res = []; G.form = []; G.log = []; G.news = []; G.po = null; G.T = Object.fromEntries(act().map(t => [t, tac(t)])); G.L = G.L.map(l => l.map(shuf)); newTables(); G.fix = fixOf(act()); setTarget();
  Object.values(G.P).forEach(p => Object.assign(p, { g: 0, as: 0, rt: 0, rn: 0, mm: 0, cs: 0, gp: 0, y: 0, sus: 0, inj: 0, c: 100 }));
  newCup(); fillMarket(); gunKur(); }
const safe = () => act().length - (LIG[G.tier].dn || LIG[G.tier].cik); // cik: en alt kademede bütün liglerin dışında kalan takım sayısı
function setTarget() {
  const r = act().filter(t => strength(t) > strength(G.me)).length + 1;
  G.goal = r <= 1 ? 1 : r <= 3 ? 3 : r <= 6 ? 6 : r <= 9 ? 9 : safe();
  G.spons = sum(squad(G.me).map(mwage)) * .75 + LIG[G.tier].sp; openMeet(); }

// --- Bütçe toplantısı. G.bt: { open: toplantı bekliyor, g0: yönetimin hedefi, lv: verilen sözün düzeyi, tb: transfer bütçesi, cap: haftalık maaş tavanı, sp: sponsor türü } ---
const wageBill = () => sum(squad(G.me).map(wage)) + sum(loansOut().map(p => p.w * p.out.f));
const goals = () => [safe(), 9, 6, 3, 1].filter((g, i) => (!i || g < safe()) && g <= G.bt.g0).slice(0, 3); // yönetimin hedefi ve en çok iki üst basamağı
const lateMeet = () => G.week > 5; // sezon ortasında gelen yeni söz veremez
// Yönetim kasadan en çok bir sezonluk sponsor geliri kadarını bütçeye açar, gerisi yedek akçedir.
// Seçimlerin sonucu. lv: hedefi kaç basamak yükselttiği, sh: transfere ayrılan yüzde
function budget(lv, sh) { const inc = G.spons * HAFTA(), ex = lv * .12 * inc, pool = clamp(G.cash, 0, inc) * .8 * clamp(.7 + G.conf / 200, .75, 1.1) + ex, w = squad(G.me).map(mwage).sort((a, b) => b - a).slice(0, 16);
  return { ex, tb: pool * sh / 100, cap: Math.max(wageBill(), avg(w) * 20) * 1.06 + pool * (1 - sh / 100) / HAFTA() }; }
function openMeet() { G.bt = { open: 1, g0: G.goal, lv: 0, sp: 'sabit' }; const b = budget(0, 60); G.bt.tb = b.tb; G.bt.cap = b.cap; }
function closeMeet(lv, sh, sp) { if (!G.bt.open) return; const g = goals(); lv = lateMeet() ? 0 : clamp(lv, 0, g.length - 1); const b = budget(lv, sh);
  G.goal = g[lv]; if (b.ex) money('Yönetimin hedef desteği', b.ex); Object.assign(G.bt, { open: 0, lv, sp, tb: b.tb, cap: b.cap });
  news('Bütçe onaylandı. Hedef: ' + goalText().toLocaleLowerCase('tr') + '.'); }
const spend = () => Math.max(0, Math.min(G.cash, G.bt.tb));
const pay = (x, v) => { money(x, -v); G.bt.tb = Math.max(0, G.bt.tb - v); };
const room = () => G.bt.cap - wageBill();
// Bütçenin beşte birini transferden maaşa (1) ya da maaştan transfere (-1) kaydırır
const shiftAmt = d => d > 0 ? G.bt.tb * .2 : Math.max(0, room()) * .2 * HAFTA();
function shiftBudget(d) { const x = shiftAmt(d); G.bt.tb -= d * x; G.bt.cap += d * x / HAFTA(); }

// --- Transfer dönemleri ---
// TFF'nin 2026-27 takvimi: profesyonel ligler 22 Haziran-4 Eylül ve 1 Ocak-5 Şubat, amatör (PGL) 31 Temmuz-13 Kasım ve 4 Ocak-26 Mart. Sonraki sezonlarda kapanış aynı sıradaki cumaya denk gelir
const cuma = (y, ay, n) => { let d = Date.UTC(y, ay, 1) / 864e5; while ((d + 4) % 7 !== 5) d++; d += 7 * (n - 1); return new Date(d * 864e5).getUTCMonth() === ay ? d : d - 7; };
const donemler = () => { const y = 2025 + G.year, g = (y, a, d) => Date.UTC(y, a, d) / 864e5; return G.tier < 5 ? [[g(y, 5, 22), cuma(y, 8, 1)], [g(y + 1, 0, 1), cuma(y + 1, 1, 1)]] : [[g(y, 6, 31), cuma(y, 10, 2)], [g(y + 1, 0, 4), cuma(y + 1, 2, 5)]]; };
const acikDonem = w => w >= HAFTA() ? null : donemler().find(([a, b]) => haftaGun(w) <= b && cts(w) > a);
const winOpen = (w = G.week) => !!acikDonem(w), sonHafta = () => winOpen() && !winOpen(G.week + 1);
const gunAd = g => { const d = new Date(g * 864e5); return d.getUTCDate() + ' ' + AY[d.getUTCMonth()] + ' ' + GN[d.getUTCDay()]; };
function winText() { const d = acikDonem(G.week); if (d) return 'Transfer dönemi açık. Son gün ' + gunAd(d[1]) + ', ' + Math.max(0, d[1] - G.gun) + ' gün kaldı.';
  const s = donemler().find(x => x[0] > G.gun); return 'Transfer dönemi kapalı. ' + (s ? 'Açılış ' + gunAd(s[0]) + '.' : 'Yeni sezonda açılacak.') + ' Şimdi yalnızca serbest oyuncu alabilirsin.'; }
// Biten transferler: a eski, b yeni kulüp (-1 serbest), v bedel, k: kiralık ya da ön sözleşme
const bitti = (p, a, b, v, k) => { mzTransfer(p, a, b, v, k); G.td.unshift({ n: p.n, u: p.u, pos: p.pos, a, b, v, k, g: G.gun }); if (G.td.length > 60) { const i = G.td.findLastIndex(x => x.a !== G.me && x.b !== G.me); if (i >= 0) G.td.splice(i, 1); } };
// Dönem açıkken grubundaki rakipler de aralarında oyuncu alıp satar
function ligTransfer() { if (!winOpen()) return; const l = act().filter(t => t !== G.me), bos = p => !G.market.some(m => m.id === p.id) && !G.on.some(o => o.id === p.id) && !p.loan && !p.out;
  for (let n = sonHafta() ? 4 : ri(1, 2); n--;) { const a = pick(l), b = pick(l); if (a === b) continue; const p = pick(squad(a).filter(bos)), q = p && squad(b).find(q => q.pos === p.pos && Math.abs(q.p - p.p) < 4 && bos(q)); if (!q) continue;
    for (const [x, c, d] of [[p, a, b], [q, b, a]]) { bitti(x, c, d, yuv(value(x) * (.8 + rnd() * .4))); x.t = d; contract(x, ri(1, 3)); } tac(a).xi = []; tac(b).xi = []; } }
function donemHafta() { const w = G.week; ligTransfer(); if (winOpen() && !winOpen(w - 1)) news('Transfer dönemi açıldı. Son gün ' + gunAd(acikDonem(w)[1]) + '.');
  else if (!winOpen() && winOpen(w - 1)) { const d = donemler()[+(w > HAFTA() / 2)], l = G.td.filter(x => x.g >= d[0]); news('Transfer dönemi kapandı. Bu dönemde ' + l.filter(x => x.b === G.me).length + ' oyuncu aldın, ' + l.filter(x => x.a === G.me).length + ' oyuncu verdin.'); }
  else if (sonHafta()) news('Transfer döneminin son haftası. Kulüpler daha kolay anlaşıyor, talipler de daha hızlı.', 1);
  if (w > HAFTA() / 2 + 2 && w < HAFTA()) expiring().forEach(p => { if (p.a < 33 && p.p > strength(G.me) - 4 && rnd() < .025) { const c = BASE.map((_, t) => t).filter(t => t !== G.me && Math.abs(G.s[t] - p.p) < 7); if (c.length) { p.ong = pick(c); news(p.n + ', ' + CLUBS[p.ong].n + ' ile ön sözleşme imzaladı. Sezon sonunda ayrılacak.', 1); } } }); }

// --- Ön sözleşme: ocaktan sonra sözleşmesi sezon sonunda bitecek oyuncuyla bedelsiz anlaşılır, oyuncu yeni sezonda gelir. G.on: { id, y, w } ---
const onOlur = p => G.week >= HAFTA() / 2 && G.week < HAFTA() && p.t >= 0 && p.t !== G.me && !p.loan && !p.out && p.until <= G.year && p.ong == null && G.market.some(m => m.id === p.id && !m.kir && !m.opt);
const onIster = (p, y) => demand(p, y) * 1.08, onYer = () => G.bt.cap - wageBill() + sum(squad(G.me).filter(p => p.until <= G.year).map(wage)) - sum(G.on.map(o => o.w));
function onSoz(id, y, w) { const p = G.P[id]; if (!p || !onOlur(p)) return ['yok', 'Bu oyuncuyla ön sözleşme yapılamaz.']; if (blocked(p)) return ['yok', 'Oyuncu ' + blocked(p) + ' hafta görüşmek istemiyor.']; if (G.cash < 0) return ['yok', 'Kasa ekside, transfer yasağın var.'];
  if (G.on.length >= 3) return ['yok', 'Bir sezonda en fazla 3 ön sözleşme yapabilirsin.']; if (squad(G.me).filter(p => !p.loan && p.until > G.year).length + G.on.length >= 26) return ['yok', 'Gelecek sezon için kadronda yer yok.']; if (p.p > strength(G.me) + 9) return ['yok', p.n + ' kulübünün seviyesini yeterli bulmadı.'];
  if (w > onYer()) return ['ret', 'Yönetim onaylamadı: maaş tavanını aşıyor. Bu oyuncuya en çok haftada ' + tl(Math.max(0, onYer())) + ' verebilirsin.'];
  const t = talk(p); if (w < onIster(p, y) * t.r) { if (--t.tr <= 0) { delete p.tk; p.no = now() + 6; return ['bitti', p.n + ' masadan kalktı. Transfer gerçekleşmedi.']; } return ['ret', 'Oyuncu biraz daha istiyor. Kalan hak: ' + t.tr]; }
  delete p.tk; G.on.push({ id, y, w }); G.market = G.market.filter(m => m.id !== id); G.watch = G.watch.filter(i => i !== id); G.fav = G.fav.filter(i => i !== id); bitti(p, p.t, G.me, 0, 'on'); news(p.n + ' ile ön sözleşme imzalandı. Yeni sezonda takıma katılacak.'); return ['ok', p.n + ' yeni sezonda bedelsiz olarak senin oyuncun olacak.']; }

// --- Borç: kasa ekside kaldıkça önce transfer yasağı, 4 haftada bir zorunlu satış ---
function debtWeek() { if (G.cash >= 0) { if (G.red) news('Kasa düze çıktı, transfer yasağı kalktı.'); G.red = 0; return; }
  G.red++; G.conf = Math.max(0, G.conf - 4);
  if (G.red % 4) { const n = 4 - G.red % 4; news((G.red === 1 ? 'Kasa ekside, transfer yasağı başladı. ' : 'Kasa hâlâ ekside. ') + n + ' hafta içinde düzelmezse yönetim oyuncu satacak.', 1); return; }
  const l = squad(G.me).filter(p => !p.loan && !canGo(p)).sort((a, b) => value(a) - value(b)), p = l.find(p => value(p) * .75 >= -G.cash) || l[l.length - 1]; if (!p) return;
  const c = shuf(BASE.map((_, t) => t).filter(t => t !== G.me && Math.abs(G.s[t] - p.p) < 9))[0]; if (c == null) return;
  const v = yuv(value(p) * .75); money('Zorunlu satış: ' + p.n, v); news('Yönetim borcu kapatmak için ' + p.n + ' adlı oyuncuyu ' + CLUBS[c].n + ' kulübüne sattı.', 1); gone(p, c); }
const goalText = (g = G.goal) => g === 1 ? (G.tier ? 'Birinci olup yüksel' : 'Şampiyon ol') : g === safe() ? 'Ligde kal' : 'İlk ' + g + ' içinde bitir';

// --- Kadro ---
function assign(pool, sl) { const left = [...pool], xi = [];
  for (const s of sl) { let b = null, be = -1; for (const p of left) { const e = eff(p, s.pos); if (e > be) { be = e; b = p; } }
    xi.push(b ? b.id : null); if (b) left.splice(left.indexOf(b), 1); }
  return xi; }
function autoXI(t) { const T = tac(t); T.xi = assign(squad(t).filter(usable), slots(T.f)); }
function setForm(t, f) { const T = tac(t), old = T.xi.map(i => G.P[i]).filter(Boolean); T.f = f; T.xi = assign(old, slots(f)); fixXI(t); }
function fixXI(t) { // sakat, cezalı ya da ayrılan oyuncuların yerini doldurur
  const T = tac(t), sl = slots(T.f); let n = 0;
  T.xi = T.xi.map(i => G.P[i] && G.P[i].t === t && usable(G.P[i]) ? i : null);
  sl.forEach((s, k) => { if (T.xi[k]) return; const c = squad(t).filter(p => usable(p) && !T.xi.includes(p.id)).sort((a, b) => eff(b, s.pos) - eff(a, s.pos))[0]; if (c) { T.xi[k] = c.id; n++; } });
  return n; }

// --- Maç ---
// --- Seyirci: ev sahibi ilçenin nüfusuyla orantılı, stat kapasitesiyle sınırlı ---
const ILGI = [.25, .18, .13, .1, .08, .05, .042, .035, .03, .025]; // kademeye göre maça gelen nüfus payı
const talep = t => BASE[t].nuf * ILGI[where(t)[0]];
const cap0 = (t, tr, s) => Math.max(200, Math.round(LIG[tr].cap * clamp(1 + (s - LIG[tr].s) * .06, .7, 1.4) * clamp(Math.sqrt(BASE[t].nuf * ILGI[tr] / (LIG[tr].cap * .8)), .5, 1.6) / 100) * 100);
const stat = t => t === G.me ? G.cap : cap0(t, where(t)[0], G.s[t]);
// Beklenen seyirci: sıralama, güven, derbi ve maçın önemi ilgiyi değiştirir
function seyirci(h, a, tur) { if (tur === 'final') return Math.round(Math.min(40000, (talep(h) + talep(a)) * 1.5));
  let c = 1; if (isAct(h) && !tur) { const n = act().length, i = table().findIndex(r => r.t === h); c = 1.15 - .35 * (G.week ? i / (n - 1) : .5); if (derby(h, a)) c *= 1.35; } if (h === G.me) c *= (1 + ((G.tar ?? 50) - 50) / 250) * (1 + YT('hal') * .03); if (tur === 'po') c *= 1.5; if (tur === 'kupa') c *= .9 + G.cup.r / (cf().n.length - 1) * .72;
  return Math.max(20, Math.round(Math.min(stat(h), talep(h) * c))); }
const att = M => M.att ??= Math.min(M.nt ? 40000 : stat(M.S[0].t), Math.round(seyirci(M.S[0].t, M.S[1].t, M.nt ? 'final' : M.po ? 'po' : M.cup ? 'kupa' : '') * (.94 + rnd() * .12)));
const sayi = v => v.toLocaleString('tr-TR');

function newMatch(h, a, tohum = Math.floor(rnd() * 4294967296)) { const r = Mac.tohumla(tohum);
  const side = (t, opp) => { const T = tac(t); if (t !== G.me) autoXI(t); else fixXI(t);
    const xi = [...T.xi], rest = squad(t).filter(p => usable(p) && !xi.includes(p.id)).sort((x, y) => y.p - x.p), gk = rest.find(p => p.pos === 'K');
    const o = Object.fromEntries(Object.keys(TAK).map(k => [k, T[k] || TAK[k][2]])); let plan; if (t !== G.me) { plan = Mac.planSec(t, opp, r); Mac.planUygula(o, plan); o.sert = ['yumusak', 'normal', 'normal', 'sert'][Math.floor(r() * 4)]; }
    const s = { t, f: T.f, ...o, xg: 0, bs: 0, kor: 0, faul: 0, ofs: 0, tac: 0, blo: 0, orta: 0, yuk: 0, yukS: 0, din: 1, is: {}, plan, ps: 0, pi: 0, mud: 0, kart: 0, pu: Object.fromEntries(xi.map(id => [id, 6.1 + r() * .5 - .25])), xi, sl: slots(T.f), bench: [gk, ...rest.filter(p => p !== gk)].filter(Boolean).slice(0, 8).map(p => p.id), subs: 0, gol: 0, sut: 0, isa: 0, top: 0, y: {}, played: new Set(xi), bo: t === G.me && G.mb ? { A: 1.05, M: 1.05, D: 1.05, t: 45 } : null }; s.ilk = [...xi]; s.uy = Mac.uyum(s); return s; }; // G.mb: rakibi iyi çalışmış takımın ilk yarı avantajı
  const S = [side(h, a), side(a, h)]; if (h === G.me || a === G.me) G.mb = 0;
  return { S, tohum, r, oz: {}, nb: 0, ak: [], min: 0, ev: [], need: false, mo: [], ks: 0, kd: 0 }; }
function rates(s) { const B = s.bo || { A: 1, M: 1, D: 1 }, l = s.xi.map((id, i) => id ? [s.sl[i].pos, eff(G.P[id], s.sl[i].pos)] : null).filter(Boolean);
  const w = k => { let a = 0, b = 0; for (const [p, e] of l) { a += e * k[p]; b += k[p]; } return b ? a / b : 30; }, n = q => l.filter(x => x[0] === q).length, miss = .93 ** (11 - l.length);
  return { A: w({ K: 0, D: .1, O: .5, F: 1 }) * (1 + .035 * (n('F') - 2) + .012 * (n('O') - 4)) * miss * B.A, M: w({ K: 0, D: .3, O: 1, F: .3 }) * (1 + .05 * (n('O') - 4)) * miss * PRES[s.pres][1] * B.M, D: w({ K: 1.6, D: 1, O: .35, F: 0 }) * (1 + .03 * (n('D') - 4)) * miss * B.D }; }
const who = (s, k, not, oz, rnd = Math.random) => { const l = s.xi.map((id, i) => [id, i]).filter(([id]) => id && id !== not); if (!l.length) return null;
  const w = l.map(([id, i]) => k[s.sl[i].pos] * (G.P[id].p / 65) ** 2 * (oz ? clamp(1 + sap(G.P[id], oz) * .02, .5, 1.6) : 1)); let r = rnd() * sum(w); for (let j = 0; j < l.length; j++) if ((r -= w[j]) <= 0) return l[j][0]; return l[l.length - 1][0]; };
function doSub(M, k, out, inn) { const s = M.S[k], i = s.xi.indexOf(out), b = s.bench.indexOf(inn); if (i < 0 || b < 0 || s.subs >= 5) return false;
  s.xi[i] = inn; s.bench.splice(b, 1); s.subs++; s.played.add(inn); s.pu[inn] = 6; s.uy = Mac.uyum(s); M.ev.push({ m: M.min, k, tip: 'deg', a: inn, b: out }); return true; }
function autoSub(M, k, out) { const s = M.S[k], i = s.xi.indexOf(out), pos = s.sl[i].pos, c = s.bench.map(x => G.P[x]).sort((a, b) => eff(b, pos) - eff(a, pos))[0];
  return !!c && fit(c, pos) > .4 && doSub(M, k, out, c.id); }
const ver = (s, id, v) => { if (id && s.pu[id] != null) s.pu[id] += v; };
function kartVer(M, k, a, red) { const x = M.S[k]; if (!a) return null; red ||= !!x.y[a]; x.y[a] = 1; x.kart++; G.P[a].y++; ver(x, a, red ? -1.5 : -.3); const e = { m: M.min, k, tip: red ? 'kirmizi' : 'sari', a }; M.ev.push(e);
  if (red) { x.xi[x.xi.indexOf(a)] = null; G.P[a].sus = 2; } else if (G.P[a].y % 4 === 0) G.P[a].sus = 2; return e; }
// Oyuncu puanı (1-10): olaylar, takımın skoru ve savunma katkısı
function puan(M, k, id) { const s = M.S[k], d = s.gol - M.S[1 - k].gol, y = M.S[1 - k].gol, p = G.P[id]; if (!p) return 6; return clamp(s.pu[id] + clamp(d, -3, 3) * .16 + (p.pos === 'K' || p.pos === 'D' ? (y ? -.14 * y : M.min / 90 * .45) : 0), 3, 10); }
const enIyi = M => { let b = null; M.S.forEach((s, k) => Object.keys(s.pu).forEach(id => { const r = puan(M, k, +id); if (!b || r > b.r) b = { id: +id, k, r }; })); return b; };

// --- Karar anları: yalnızca canlı maçta, bir şutun yerine gelir. Her seçenek: [yazı, gol olasılığı, sonuç cümlesi, kart görür mü] ---
// biz 1: karar hücumda, 0: savunmada. Doğru seçenek metindeki ipucundan anlaşılır.
const KARAR = [
  { biz: 1, w: 3, b: 'Kontra atak!', t: '{a} topu kaptı, önünde bomboş saha var. Rakip kaleci çizgisinden epey açılmış.', o: [['Uzaktan aşırt', .3, 'Kalecinin üstünden denedi!'], ['Topu sürüp vur', .19, 'Koştu, koştu ve vurdu.'], ['Arkadaşlarını bekle', .08, 'Bekledi, savunma da yerleşti.']] },
  { biz: 1, w: 3, b: 'Kontra atak!', t: '{a} ceza sahasına giriyor. Karşısında iki savunmacı var, {b} öbür tarafta bomboş.', o: [['Pası ver', .33, 'Pas tam zamanında!'], ['Kendin vur', .12, 'İki kişinin arasından denedi.'], ['Geri çevir', .07, 'Atağı yavaşlattı, uzaktan vuruş geldi.']] },
  { biz: 1, w: 2, b: 'Serbest vuruş', t: 'Kaleye 20 metre. Baraj düzensiz kurulmuş, kaleci hâlâ bağırıp duruyor.', o: [['Direkt kaleye vur', .24, 'Topun başına geçti ve vurdu.'], ['Ortala', .13, 'Ceza sahasına kesti.'], ['Kısa kullan', .08, 'Kısa oynadılar.']] },
  { biz: 1, w: 2, b: 'Serbest vuruş', t: 'Sol çizgiye yakın bir faul. Açı dar ama uzun boylu stoperlerin ceza sahasında bekliyor.', o: [['Stoperlere ortala', .24, 'Orta geldi, kafa vuruşu!'], ['Direkt kaleye vur', .06, 'Dar açıdan şansını denedi.'], ['Kısa kullan', .1, 'Kısa oynayıp içeri çevirdiler.']] },
  { biz: 1, w: 2, b: 'Korner', t: 'Rakip bütün uzunlarını arka direğe yığmış. Ön direkte kimse yok.', o: [['Ön direğe sert kes', .25, 'Ön direkte dokundu!'], ['Arka direğe ortala', .08, 'Arka direk kalabalıktı ama vurmayı başardı.'], ['Ceza yayına çıkar', .12, 'Yaydan gelişine vurdu.']] },
  { biz: 1, w: 2, b: 'Korner', t: 'Herkes ceza sahasına dolmuş. Ceza yayında {a} tek başına el sallıyor.', o: [['{a} için geriye çıkar', .23, 'Gelişine vurdu!'], ['Kalabalığa ortala', .1, 'Kalabalıkta bir kafa.'], ['Kısa korner', .08, 'Kısa oynadılar, sonra şut.']] },
  { biz: 1, w: 2, b: 'Karşı karşıya', t: '{a} savunmanın arkasına sarktı. Kaleci hızla üstüne geliyor.', o: [['Kaleciyi çalımla', .42, 'Kaleciyi geçmeye çalıştı!'], ['Hemen vur', .27, 'Beklemeden vurdu.'], ['Yan pas ara', .17, 'Pası aradı, sonra vurmak zorunda kaldı.']] },
  { biz: 1, w: 2, b: 'Karşı karşıya', t: '{a} kaleciyle baş başa. Kaleci çizgisinde kaldı, köşeler boş görünüyor.', o: [['Köşeye plase', .42, 'Köşeyi aradı.'], ['Kaleciyi çalımla', .22, 'Kaleci çalımı yemedi, açı daraldı.'], ['Aşırtma', .15, 'Aşırtmayı denedi, kaleci yerindeydi.']] },
  { biz: 0, w: 3, b: 'Rakip kontraya çıktı', t: '{a} orta sahayı hızla geçiyor. Savunman eksik, en yakın adamın ona yetişebilir.', o: [['Taktik faul yap', 0, 'Atak kesildi, sarı kart geldi. Bazen en iyi savunma utanmadan çekmektir.', 1], ['Geri çekilip bekle', .2, 'Savunma geri koştu ama şut geldi.'], ['Üstüne bas', .27, 'Baskı kırıldı, şut geldi!']] },
  { biz: 0, w: 3, b: 'Rakip baskı kuruyor', t: 'Top ceza sahanın çevresinde dönüyor. Rakip pas atacak adam arıyor, şut çeken yok.', o: [['Pas yollarını kapat', .07, 'Aradılar, bulamadılar, uzaktan vurdular.'], ['Topa koş', .22, 'Bir adam boş kaldı, şut geldi.'], ['Ofsayta düşür', .17, 'Çizgi çıktı ama biri unuttu.']] },
  { biz: 0, w: 2, b: 'Aleyhte serbest vuruş', t: '{a} topun başında. Uzaktan sert vurmasıyla tanınıyor, gözü kalede.', o: [['Barajı kalabalık kur', .08, 'Barajı aşmaya çalıştı.'], ['Adam adama dur', .2, 'Doğrudan kaleye vurdu.'], ['Barajı zıplatma', .14, 'Barajın üstünden geçirdi.']] },
  { biz: 0, w: 2, b: 'Aleyhte korner', t: 'Rakibin uzun stoperleri geldi. {a} penaltı noktasında tek başına dolaşıyor.', o: [['{a} için adam ver', .08, 'Markajdaydı, zor pozisyonda vurdu.'], ['Alan savunması yap', .19, 'Alanda bekleyen çok, topa çıkan az.'], ['Bir adamı kontraya bırak', .23, 'Bir kişi eksik savundun.']] },
  { biz: 1, w: 2, b: 'Hızlı taç', t: 'Rakip savunma itirazla meşgul. {a} çizgide bomboş koşuyor, top elinizde.', o: [['Hemen {a} için at', .27, 'Rakip dönene kadar vurdu!'], ['Uzun taç kullan', .13, 'Ceza sahası karıştı.'], ['Bekle, yerleş', .06, 'Herkes yerini aldı, rakip de.']] },
  { biz: 1, w: 2, b: 'Dönen top', t: 'Kaleci yumrukladı, top ceza yayında {a} önüne düştü. Kaleci hâlâ yerde.', o: [['Bekletmeden vur', .36, 'Boş kaleye gelişine!'], ['Kontrol edip bak', .16, 'Kontrol ederken kaleci kalktı.'], ['Kanada aç', .09, 'Yeniden orta geldi.']] },
  { biz: 1, w: 2, b: 'Kanatta ikiye bir', t: '{a} ve {b} çizgide tek savunmacıyla karşı karşıya. Savunmacı {a} üstüne geliyor.', o: [['Ver kaç yap', .29, 'Savunmacı ortada kaldı!'], ['Çalımla geç', .15, 'Çalım atmaya kalktı, açı daraldı.'], ['Erken orta kes', .11, 'Orta geldi, savunma hazırdı.']] },
  { biz: 0, w: 2, b: 'Geri pas tehlikesi', t: 'Stoperin baskı altında, {a} üstüne koşuyor. Kalecin sol tarafı işaret ediyor, orası boş.', o: [['Sol tarafa oyna', .05, 'Baskı boşa çıktı, uzaktan bir deneme kaldı.'], ['Kaleciye bırak', .22, 'Kaleci sıkıştı, top rakibe gitti!'], ['Ortadan çık', .26, 'Ortada top kaptırıldı!']] },
  { biz: 0, w: 2, b: 'İkiye bir yakalandın', t: '{a} sürüyor, {b} arka direğe koşuyor. Stoperin tek başına, kaleci {a} için açıyı kapattı.', o: [['Pas yolunu kes', .13, 'Pas gelmedi, dar açıdan vurdu.'], ['Topa kay', .27, 'Kayış boşa gitti!'], ['Geri geri çekil', .21, 'Yaklaştı ve vurdu.']] },
  { biz: 1, pen: 1, w: 1.1, b: 'Penaltı kazandın!' }, { biz: 0, pen: 1, w: 1.1, b: 'Rakip penaltı kazandı' } ];
const KOSE = ['sola', 'ortaya', 'sağa'];
// ba: pozisyonun nasıl doğduğu { b başlık, a oyuncu, bb ikinci oyuncu }; karar motorun kurduğu pozisyona uyar
const KBAG = { 'Kontra atak!': ['Kontra atak!', 'Rakip kontraya çıktı', 'İkiye bir yakalandın'], 'Karşı karşıya': ['Karşı karşıya', 'İkiye bir yakalandın'], 'Serbest vuruş': ['Serbest vuruş', 'Aleyhte serbest vuruş'], Korner: ['Korner', 'Aleyhte korner'], '': ['Kanatta ikiye bir', 'Dönen top', 'Rakip baskı kuruyor', 'Geri pas tehlikesi'] };
function kararSec(M, k, me, ba = {}) { const rnd = M.r || Math.random, pick = a => a[Math.floor(rnd() * a.length)], biz = +(k === me); let l = KARAR.filter(d => d.biz === biz && (ba.b === 'pen' ? d.pen : ba.b == null || !d.pen && KBAG[ba.b].includes(d.b)) && (d !== M.sonK || d.pen)); if (ba.b === 'Serbest vuruş' && biz) l = l.filter(d => /Kaleye 20/.test(d.t) ? ba.orta : /Sol/.test(d.t) ? !ba.orta && ba.sol : 1); if (!l.length) return null; let z = rnd() * sum(l.map(d => d.w)), d = l.find(d => (z -= d.w) <= 0) || l[0]; M.sonK = d;
  const s = M.S[k], a = ba.a || who(s, d.pen ? { K: 0, D: .1, O: .6, F: 2 } : { K: 0, D: .15, O: 1, F: 2 }, null, null, rnd), b = ba.bb && ba.bb !== a ? ba.bb : who(s, { K: 0, D: .2, O: 1, F: 1.5 }, a, null, rnd); if (!a) return null; M.ks++; M.kd = M.min;
  const ad = x => x.replace('{a}', G.P[a].n).replace('{b}', b ? G.P[b].n : 'takım arkadaşı');
  if (d.pen) { const e = pick([0, 0, 1, 2, 2]); return { k, a, pen: 1, biz, e, b: d.b, not: biz ? [a, 'sog'] : null, t: biz ? `${G.P[a].n} topu noktaya koydu. Kaleci ${KOSE[e]} ${e === 1 ? 'kilitlenmiş, hiç kıpırdamıyor' : 'doğru ufak ufak kayıyor'}. Nereye vurulsun?` : `${G.P[a].n} topun başında, gözü ${KOSE[e]} kayıyor. Kalecin ne yapsın?`, o: biz ? ['Sola vur', 'Ortaya vur', 'Sağa vur'] : ['Sola atla', 'Ortada kal', 'Sağa atla'] }; }
  return { k, a, biz, b: d.b, not: biz ? [a, d.b === 'Kontra atak!' ? 'hiz' : d.b === 'Serbest vuruş' ? 'dur' : d.b === 'Korner' ? 'kaf' : 'bit'] : null, t: ad(d.t), d, o: d.o.map(o => ad(o[0])) }; }
const kGol = (M, k, g, o) => { const e = vurus(M, k, g, o); if (e && e.res === 'gol' && M.S[k].t === G.me) M.kg = (M.kg || 0) + 1; return e; }; // karar anında bulunan goller
function kararCoz(M, i) { const x = kararCoz1(M, i), e = x.ev; if (M.d) Mac.devam(M, M.sonKk, e && e.tip === 'sut' ? e : null); return x; }
function kararCoz1(M, i) { const K = M.karar, k = M.sonKk = K.k, H = M.S.map(rates), q = clamp(H[k].A / H[1 - k].D, .75, 1.35); M.karar = null;
  if (K.pen) { const x = rnd() < .6 ? K.e : pick([0, 1, 2].filter(v => v !== K.e)), ayni = x === i, e = kGol(M, k, ayni ? .3 : .92, { a: K.a, pt: 1 }); return { ev: e, say: ayni ? (K.biz ? 'Kaleci köşeyi bildi!' : 'Kalecin doğru köşede!') : (K.biz ? 'Kaleci ters köşede!' : 'Kalecin ters tarafta kaldı!') }; }
  const o = K.d.o[i]; if (!o[1]) { const x = M.S[1 - k], id = who(x, { K: 0, D: 1.2, O: 1, F: .2 }); x.faul++; return { ev: o[3] ? kartVer(M, 1 - k, id) : null, say: o[2] }; }
  return { ev: kGol(M, k, o[1] * q * (1 + (M.S[k].t === G.me ? .07 : -.07) * YT('tak')), { a: K.a, oz: K.not && K.not[1], blok: .15, ...Mac.sutYer(M, K) }), say: o[2] }; }
// Kenardan seslenme: 10 dakika sürer, 12 dakikada bir yapılabilir. Etkisi skora ve dakikaya göre değişir
const SES = { cesaret: 'Cesaret ver', sakin: 'Sakinleştir', bastir: 'Bastırın!' };
function seslen(M, k, v) { const s = M.S[k], d = s.gol - M.S[1 - k].gol, gec = M.min >= 70; let iyi = true, B;
  if (v === 'cesaret') { iyi = d < 0; B = { A: iyi ? 1.09 : 1.02, M: iyi ? 1.04 : 1.01, D: 1 }; } else if (v === 'sakin') { iyi = d > 0; B = { A: .98, M: iyi ? 1.04 : 1, D: iyi ? 1.09 : 1.02 }; }
  else { iyi = gec && d <= 0; B = { A: iyi ? 1.12 : 1.05, M: 1, D: .95 }; s.xi.forEach((id, i) => { if (id && i) G.P[id].c = Math.max(20, G.P[id].c - 2.5); }); }
  s.bo = { ...B, t: M.min + 10 }; s.sesT = M.min; return iyi; }
const sesHazir = (M, s) => s.sesT == null || M.min - s.sesT >= 12;
// Devre arası konuşması
const KONUS = { ov: 'Öv', gaz: 'Gaza getir', kiz: 'Fırça at' };
function konus(M, k, v) { const s = M.S[k], d = s.gol - M.S[1 - k].gol, iyi = rnd() < { ov: d > 0 ? .85 : d ? .3 : .6, gaz: .62, kiz: d < 0 ? .68 : d ? .15 : .4 }[v], c = iyi ? (v === 'kiz' ? 1.09 : 1.06) : (v === 'kiz' ? .94 : .98);
  s.bo = { A: c, M: c, D: iyi ? 1.03 : 1, t: M.min + 22 }; s.xi.forEach(id => { if (id) G.P[id].m = clamp(G.P[id].m + (iyi ? 2 : v === 'kiz' ? -4 : -1), 10, 100); }); return iyi; }

// --- Türkiye Kupası ---
// 973 ilçe: beş eleme turu, 32 takımlı grup aşaması (sekiz grup, üçer maç, ilk ikisi çıkar), sonra tek maç eleme.
// En güçlü 51 ilçe ilk turu bay geçer; kalan 922 ilçe 461 maçla ikinci tura kalanları belirler.
// w: turun hangi lig haftasından sonra oynandığı, n: adı, p: geçme ödülü (milyon avro), g: grup maçlarının ilk turu
const ELE = ['1. tur', '2. tur', '3. tur', '4. tur', '5. tur'], SONT = ['Son 16', 'Çeyrek final', 'Yarı final', 'Final'];
const CUPF = [ // 0: grupsuz eski düzen, yalnızca o düzende başlamış kayıtlar için
  { w: [2, 4, 7, 10, 13, 16, 19, 22, 25, 28], n: [...ELE, 'Son 32', ...SONT], p: [.004, .008, .015, .03, .06, .12, .25, .5, 1, 3], g: 99 },
  { w: [2, 4, 7, 10, 13, 15, 17, 19, 21, 23, 25, 28], n: [...ELE, 'Grup ilk maçı', 'Grup ikinci maçı', 'Grup son maçı', ...SONT], p: [.004, .008, .015, .03, .06, .05, .05, .05, .25, .5, 1, 3], g: 5 }];
const GRB = .02, GRC = .12; // grupta beraberlik ve gruptan çıkma ödülü
const cf = () => CUPF[G.cup && G.cup.f || 0], cupW = r => cf().w[r], cupAd = (r, f) => (f == null ? cf() : CUPF[f]).n[r], cupSon = r => r === cf().n.length - 1, cupGr = (r, F = cf()) => r >= F.g && r < F.g + 3;
const cupEle = (r, f) => cupGr(r, f == null ? cf() : CUPF[f]) ? 'Grup aşaması' : cupAd(r, f); // elendiği aşamanın adı
const tierMap = () => { const T = []; G.L.forEach((l, t) => l.forEach(g => g.forEach(c => T[c] = t))); return T; };
function newCup() { const T = tierMap(), all = BASE.map((_, i) => i).sort((a, b) => T[a] - T[b] || G.s[b] - G.s[a]);
  G.cup = { f: 1, r: 0, bye: all.slice(0, 51), pairs: [], log: [], my: [], due: false, champ: null, out: null }; drawCup(all.slice(51)); }
// İlk dört turda yakın iller eşleşir, sonra kura serbesttir. Alt ligdeki ilçe ev sahibi olur.
function drawCup(ids) { const C = G.cup, T = tierMap(); let a = shuf(ids); if (C.r < 4) { a.sort((x, y) => BASE[x].g - BASE[y].g); const o = []; while (a.length) o.push(...shuf(a.splice(0, 16))); a = o; }
  C.pairs = []; for (let i = 0; i < a.length; i += 2) C.pairs.push(T[a[i]] >= T[a[i + 1]] ? [a[i], a[i + 1]] : [a[i + 1], a[i]]); }
// Grup kurası: 32 takım güce göre dört torbaya ayrılır, her gruba her torbadan bir takım düşer
const GMAC = [[[3, 0], [2, 1]], [[0, 2], [1, 3]], [[1, 0], [3, 2]]];
function grupKur(ids) { const C = G.cup, T = tierMap(), a = [...ids].sort((x, y) => T[x] - T[y] || G.s[y] - G.s[x]), tb = [0, 1, 2, 3].map(i => shuf(a.slice(i * 8, i * 8 + 8))); C.g = tb[0].map((_, i) => tb.map(t => t[i])); C.pairs = grupFix(C.r); }
const grupFix = r => G.cup.g.flatMap(g => GMAC[r - cf().g].map(([h, a]) => [g[h], g[a]]));
const grupNo = t => G.cup && G.cup.g ? G.cup.g.findIndex(g => g.includes(t)) : -1;
const grupMac = i => G.cup.log.filter(([r]) => cupGr(r)).flatMap(([r, l]) => l.filter(m => G.cup.g[i].includes(m[0])).map(m => [r, m])).reverse();
// Sıra: puan, averaj, atılan gol, kura torbası
function grupTablo(i) { const R = G.cup.g[i].map((t, z) => ({ t, z, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 }));
  grupMac(i).forEach(([, m]) => [[0, 2, 3], [1, 3, 2]].forEach(([k, a, y]) => { const r = R.find(x => x.t === m[k]), d = m[a] - m[y]; r.o++; r.a += m[a]; r.y += m[y]; if (d > 0) { r.g++; r.p += 3; } else if (d) r.m++; else { r.b++; r.p++; } }));
  return R.sort((x, y) => y.p - x.p || (y.a - y.y) - (x.a - x.y) || y.a - x.a || x.z - y.z).map((r, n) => ({ ...r, i: n + 1 })); }
const cupPair = t => G.cup && G.cup.pairs.find(p => p.includes(t));
// Turu oynatır. mine: oyuncunun kendi maçının sonucu [ev, dep, gol, gol, penaltılar]
function cupRound(mine) { const C = G.cup, win = [], log = [], r = C.r, son = cupSon(r), gr = cupGr(r);
  for (const p of C.pairs) { const own = mine && p[0] === mine[0], m = own ? mine : quick(p[0], p[1], son ? 1 : 1.1); if (!gr && m[2] === m[3] && !m[4]) m[4] = pens();
    const w = m[2] === m[3] && gr ? null : (m[4] ? m[4][0] > m[4][1] : m[2] > m[3]) ? m[0] : m[1]; win.push(w); if (C.pairs.length <= 16) log.push(m);
    if (p.includes(G.me)) { C.my.push([r, ...m]); if (w === G.me) money('Kupa ödülü, ' + cupAd(r), cf().p[r]); else if (gr) { if (w == null) money('Kupa ödülü, ' + cupAd(r), GRB); } else { C.out = r; if (son) money('Kupa finalisti ödülü', 1); } } }
  if (log.length) C.log.unshift([r, log]); C.due = false; C.pairs = []; C.r++;
  if (son) { C.champ = win[0]; news(CLUBS[win[0]].n + ' Türkiye Kupası’nı kazandı.'); return; }
  if (gr) { if (cupGr(C.r)) C.pairs = grupFix(C.r); else grupBit(r); return; }
  const l = r === 0 ? win.concat(C.bye) : win; if (cupGr(C.r)) grupKur(l); else drawCup(l);
  if (cupGr(C.r) && grupNo(G.me) >= 0) news('Kupada grup aşamasına kaldın: ' + 'ABCDEFGH'[grupNo(G.me)] + ' grubu.'); }
// Gruplar biter: birinciler, başka bir grubun ikincisini kendi sahasında ağırlar
function grupBit(r) { const C = G.cup, T = C.g.map((_, i) => grupTablo(i)), ben = grupNo(G.me); let k; do k = shuf(C.g.map((_, i) => i)); while (k.some((x, i) => x === i)); C.pairs = T.map((l, i) => [l[0].t, T[k[i]][1].t]);
  if (ben >= 0) { if (cupPair(G.me)) money('Kupada gruptan çıkma ödülü', GRC); else C.out = r; } }
function cupCheck(force) { const C = G.cup; while (C && C.champ == null && (force || G.week >= cupW(C.r))) { if (!force && cupPair(G.me)) { C.due = true; return; } cupRound(); } }
function cupMatch() { const [h, a] = cupPair(G.me), opp = h === G.me ? a : h; if (squad(opp).length < 15) { squad(opp).forEach(p => { if (!G.market.some(m => m.id === p.id)) delete G.P[p.id]; }); fillSquad(opp); } const M = newMatch(h, a); M.cup = true; M.ko = !cupGr(G.cup.r); M.nt = cupSon(G.cup.r); return M; }
function endCup(M) { const [h, a] = M.S, me = G.me, k = h.t === me ? 0 : 1, r = G.cup.r, opp = M.S[1 - k].t, x = h.gol, y = a.gol, gr = cupGr(r), son = cupSon(r); if (!gr && x === y && !M.pen) M.pen = pens();
  const ber = gr && x === y, win = (M.pen ? M.pen[k] > M.pen[1 - k] : M.S[k].gol > M.S[1 - k].gol), e = 1 / (1 + 10 ** (-(strength(me) - G.s[opp]) / 18));
  M.ev.forEach(v => { if (v.res === 'gol') { G.P[v.a].g--; if (v.b) G.P[v.b].as--; } }); // gol krallığı yalnızca lig golleridir
  G.conf = clamp(G.conf + ((win ? 1 : ber ? .5 : 0) - e) * 8 + (win && son ? 25 : 0), 0, 100); menKupa(win, gr ? null : opp, ber);
  { const n = att(M); if (!k || son) money('Kupa bilet geliri (' + sayi(n) + ' seyirci)', n * LIG[G.tier].bilet * (son ? .5 : 1) / 1e6); }
  mzMac(M); squad(me).forEach(p => { if (p.sus) p.sus--; if (p.inj && M.ev.some(v => v.tip === 'sakat' && v.a === p.id)) news(p.n + ' kupada sakatlandı, ' + p.inj + ' hafta yok.', 1); p.c = Math.min(100, p.c + (100 - p.c) * .4 + 4); p.m = clamp(p.m + (win ? 4 : ber ? 0 : -3), 10, 100); });
  G.gun = kupaGun(r); cupRound([h.t, a.t, x, y, M.pen]); cover(); fixXI(me); return { win, ber, r, opp, gr, son, ad: cupAd(r) }; }

// --- Hafta sonu ---
const pts = r => r[1] * 3 + r[2];
const cmp = (a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || a.t - b.t;
const table = (tier = G.tier, g = G.gi) => G.L[tier][g].map(t => { const r = G.tb[t]; return { t, o: r[0], g: r[1], b: r[2], m: r[3], a: r[4], y: r[5], p: pts(r), ic: r.slice(6, 11), f: r[11], e: r[12] }; }).sort(cmp);
// Kalan maçlar: grubun oynanmamış haftaları. Kulüplerin kalan maç sayısı kalanMac ile bulunur
const kalanHafta = (t, g) => { const ids = G.L[t][g]; return G.week >= HAFTA() ? [] : sched(ids.length).slice(G.week).map(w => w.map(([a, b]) => [ids[a], ids[b]])); };
const kalanMac = (t, g) => { const k = {}; kalanHafta(t, g).flat(2).forEach(c => k[c] = (k[c] || 0) + 1); return k; };
// Matematiksel olarak kesinleşenler. s: birinci, y: yükseldi, p: en az play-off, d: düştü, k: ligde kaldı. Kalan maç varken puan eşitliği her zaman açık sayılır, çünkü averaj değişebilir.
// Son haftadan önce rakiplerin birbirleriyle maçları hesaba katılmaz: işaret en kötü ihtimalle biraz geç gelir ama hiç yanlış çıkmaz. Son hafta hesap tamdır
function kesin(t = G.tier, g = G.gi) { const l = LIG[t], R = table(t, g), n = R.length, H = kalanHafta(t, g), kal = kalanMac(t, g), K = {}, by = Object.fromEntries(R.map(r => [r.t, r])), r0 = c => kal[c] || 0, up = l.up || (t ? 0 : 1), dn = l.dn || l.cik, po = G.po && G.po.up[t] && G.po.up[t][g];
  const say = (x, enc) => { const X = x.p + (enc ? 0 : r0(x.t) * 3), ust = (y, p) => p > X || p === X && (r0(x.t) || r0(y.t) ? enc : cmp(y, x) < 0); // enc: x hep kaybeder, en çok kaç takım geçebilir. değilse x hep kazanır, en az kaç takım üstte kalır
    if (H.length !== 1) return R.filter(y => y !== x && ust(y, y.p + (enc ? r0(y.t) * 3 : 0))).length;
    let s = R.filter(y => y !== x && !r0(y.t) && ust(y, y.p)).length; for (const m of H[0]) { const [a, b] = m.map(c => by[c]); if (a === x || b === x) { const y = a === x ? b : a; s += ust(y, y.p + (enc ? 3 : 0)); continue; } const o = [[3, 0], [1, 1], [0, 3]].map(([i, j]) => ust(a, a.p + i) + ust(b, b.p + j)); s += Math[enc ? 'max' : 'min'](...o); } return s; };
  for (const x of R) { const c = say(x, true); K[x.t] = c < 1 ? 's' : c < up ? 'y' : po === x.t ? 'y' : l.po && c < l.po + 3 && po == null ? 'p' : dn && say(x, false) >= n - dn ? 'd' : dn && c < n - dn ? 'k' : ''; } return K; }
const KESH = { s: () => G.tier ? 'Şampiyonluğu ve yükselmeyi garantiledin!' : 'Şampiyonluğu garantiledin!', y: () => 'Yükselmeyi garantiledin!', p: () => 'En az play-off garantilendi.', d: () => 'Küme düştün, matematiksel olarak şansın kalmadı.', k: () => 'Ligde kalmayı garantiledin.' };
function kesHafta() { const k = kesin()[G.me]; if (k && k !== G.kes) news(KESH[k](), k === 'd'); G.kes = k; }
const siraYaz = () => G.L.forEach((l, t) => l.forEach((_, g) => table(t, g).forEach((r, i) => G.tb[r.t][12] = r.o ? i + 1 : 0)));
const derby = (a, b) => CLUBS[a].il === CLUBS[b].il && (G.tier < 3 || BASE[a].rakip === b); // üst liglerde aynı ilin ilçeleri, alt liglerde ezeli rakip

// Haftanın öbür maçları: önce başlayanlar bitmiştir, aynı saattekiler seninkiyle birlikte oynanır, sonrakiler başlamamıştır
function yanMac(M) { const w = G.week, P = program(w), F = G.fix[w], ben = P[F.findIndex(m => m.includes(G.me))]; M.yan = [];
  F.forEach((f, i) => { if (f.includes(G.me)) return; const x = { m: newMatch(...f), p: P[i], z: Math.sign(P[i].z - ben.z) }; if (x.z < 0) while (x.m.min < 90) minute(x.m, true); M.yan.push(x); }); }
// O anki skorlarla puan durumu
function canliTablo(M, sh) { const ids = act(), eski = ids.map(t => [...G.tb[t]]), once = table().map(r => r.t); addRes([M.S[0].t, M.S[1].t, ...sh]); M.yan.forEach(x => { if (x.z <= 0) addRes([x.m.S[0].t, x.m.S[1].t, x.m.S[0].gol, x.m.S[1].gol]); });
  const l = table().map((r, i) => ({ ...r, i: i + 1, f: once.indexOf(r.t) - i })); ids.forEach((t, i) => G.tb[t] = eski[i]); return l; }

// --- Play-off ---
// Her grupta dört takım: 1-4 ve 2-3 eşleşir, final galibi yükselir. G.po.up[kademe][grup] = yükselen
const poTeams = (t, g) => table(t, g).slice(LIG[t].po - 1, LIG[t].po + 3).map(x => x.t);
const ko = (a, b) => { const [, , x, y] = quick(a, b); return x > y ? a : x < y ? b : rnd() < .5 ? a : b; };
function startPO() { G.po = { up: LIG.map(() => []), my: null };
  LIG.forEach((l, t) => l.po && G.L[t].forEach((_, g) => { const q = poTeams(t, g), i = q.indexOf(G.me);
    if (i >= 0) { const opp = q[3 - i]; G.po.my = { t, g, r: 0, h: i < 2 ? G.me : opp, a: i < 2 ? opp : G.me, other: i === 0 || i === 3 ? [q[1], q[2]] : [q[0], q[3]] }; }
    else G.po.up[t][g] = ko(ko(q[0], q[3]), ko(q[1], q[2])); })); }
function pens() { const s = [0, 0]; for (let i = 0; i < 5; i++) for (const k of [0, 1]) if (rnd() < .76) s[k]++; while (s[0] === s[1]) for (const k of [0, 1]) if (rnd() < .76) s[k]++; return s; }
function endPO(M) { G.gun = poGun(G.po.my.r); const m = G.po.my, [x, y] = M.S.map(s => s.gol); if (x === y && !M.pen) M.pen = pens(); menKupa(M.pen ? (M.pen[0] > M.pen[1]) === (m.h === G.me) : (x > y) === (m.h === G.me));
  const w = (M.pen ? M.pen[0] > M.pen[1] : x > y) ? m.h : m.a, me = G.me, win = w === me, t = m.t; let out;
  if (m.h === G.me) money('Play-off bilet geliri (' + sayi(att(M)) + ' seyirci)', att(M) * LIG[G.tier].bilet / 1e6);
  att(M); mzMac(M); squad(G.me).forEach(p => { p.c = Math.min(100, p.c + (100 - p.c) * .55 + 6); if (p.inj) p.inj--; if (p.sus) p.sus--; });
  if (m.r === 1) { G.po.up[t][m.g] = w; G.po.my = null; out = win ? 'up' : 'out'; }
  else { const o = ko(...m.other); if (win) { const ev = strength(o) <= strength(me); G.po.my = { t, g: m.g, r: 1, h: ev ? me : o, a: ev ? o : me }; out = 'final'; } else { G.po.up[t][m.g] = ko(w, o); G.po.my = null; out = 'out'; } }
  fixXI(G.me); return { out, win }; }
const news = (x, bad) => { G.news.unshift({ x, bad, y: G.year, w: Math.max(1, G.week) }); G.news.length = Math.min(G.news.length, 14); };
const money = (x, v) => { G.cash += v; G.log.unshift({ x, v, w: G.week }); G.log.length = Math.min(G.log.length, 40); };

function endWeek(M) {
  const res = [], me = G.me, W = G.week, all = M ? [M] : [], before = G.conf; let k = -1, drb = false; // M yoksa bay haftası
  for (const [h, a] of G.fix[W]) { if (h === me || a === me) { res.push([h, a, M.S[0].gol, M.S[1].gol]); continue; }
    const x = M && M.yan && M.yan.find(x => x.m.S[0].t === h), m = x ? x.m : newMatch(h, a); while (m.min < 90) minute(m, true); all.push(m); res.push([h, a, m.S[0].gol, m.S[1].gol]); }
  if (M) { k = M.S[0].t === me ? 0 : 1; const mine = M.S[k], opp = M.S[1 - k], R = Math.sign(mine.gol - opp.gol), diff = strength(me) - strength(opp.t) + (k ? -2 : 2);
  drb = derby(me, opp.t); G.conf = clamp(G.conf + ((R + 1) / 2 - 1 / (1 + 10 ** (-diff / 18))) * (drb ? 20 : 13), 0, 100);
  if (G.conf < before) G.conf = Math.max(0, before - (before - G.conf) * (1 + G.bt.lv * .2)); // verilen söz baskıyı artırır
  G.form.push(R);
  if (drb && R) news(CLUBS[opp.t].n + ' derbisini ' + (R > 0 ? 'kazandın, ilçe bayram ediyor.' : 'kaybettin, taraftar üzgün.'), R < 0); }
  if (M) { att(M); mzMac(M); } // tablo değişmeden önce
  all.forEach(m => { const b = enIyi(m); if (b && G.P[b.id]) G.P[b.id].mm = (G.P[b.id].mm || 0) + 1; m.S.forEach((s, i) => Object.keys(s.pu).forEach(id => { const p = G.P[id]; if (!p) return; { const z = puan(m, i, +id); p.fr = Math.round(((p.fr ?? 6.6) * .6 + z * .4) * 100) / 100; } p.rt = (p.rt || 0) + puan(m, i, +id); p.rn = (p.rn || 0) + 1; if (p.pos === 'K' && !m.S[1 - i].gol) p.cs = (p.cs || 0) + 1; })); });
  if (M) { const I = G.ist, sa = s => [s.gol, s.xg, s.sut, s.isa, s.bs, s.top / Math.max(1, M.S[0].top + M.S[1].top) * 100, s.ps, s.pi, s.kor, s.faul, s.kart, s.mud]; I.o++; sa(M.S[k]).forEach((v, i) => I.a[i] = Math.round((I.a[i] + v) * 100) / 100); sa(M.S[1 - k]).forEach((v, i) => I.b[i] = Math.round((I.b[i] + v) * 100) / 100); if (!M.S[1 - k].gol) I.t0++;
    M.ev.forEach(e => { if (e.res === 'gol') I[e.k === k ? 'gd' : 'yd'][Math.min(5, Math.floor((e.m - 1) / 15))]++; }); }
  all.forEach(m => m.S.forEach(s => { tac(s.t).son = s.ilk.filter(Boolean); }));
  siraYaz(); G.res.push(res); res.forEach(addRes); otherGroups(W);
  const played = new Set(Object.values(G.P).filter(p => p.out && !p.inj && rnd() < (p.out.s ?? .8)).map(p => (p.gp++, p.id))); all.forEach(m => m.S.forEach((s, i) => { const r = Math.sign(s.gol - m.S[1 - i].gol);
    squad(s.t).forEach(p => { const pl = s.played.has(p.id); if (pl) { p.gp++; played.add(p.id); }
      p.m = clamp(p.m + r * (s.t === me && drb ? 8 : 4) + (pl ? 2 : p.p > strength(s.t) ? -3 : 0) + (62 + (p.t === me ? YT('mot') * 3 : 0) - p.m) * .1 - (unhappy(p) ? 3 : 0), 10, 100); }); }));
  // iyileşme ve gelişim
  const eAnt = 1 + EK('ant') * .08, eKon = EK('kon') * .027, eDok = EK('dok') * .12;
  Object.values(G.P).forEach(p => { const my = p.t === me, an = my ? G.ant : 'dengeli';
    p.c = Math.min(100, p.c + (100 - p.c) * Math.min(.9, (an === 'kondisyon' ? .72 : .55) + (my ? eKon + YT('kon') * .025 : 0)) + 6 - Math.max(0, p.a - 30) * .6);
    if (my && p.inj > 1 && rnd() < eDok) p.inj--;
    if (p.inj && --p.inj === 0 && my) news(p.n + ' iyileşti, takımla çalışmaya başladı.');
    if (p.sus) p.sus--;
    const grp = an === 'hucum' && (p.pos === 'F' || p.pos === 'O') || an === 'savunma' && (p.pos === 'D' || p.pos === 'K') || an === 'genc' && p.a < 23;
    const up = (p.a < 24 ? .1 : p.a < 29 ? .035 : 0) * (played.has(p.id) ? 1.5 : .7) * (grp ? 1.8 : an === 'dengeli' ? 1.1 : .7) * (my ? eAnt * (p.a < 23 ? 1 + YT('gen') * .12 : 1) * (p.er || 1) : p.out && p.out.g || 1);
    if (p.p < p.pot) p.p = Math.min(p.pot, p.p + up * rnd() * 2); else if (grp && p.a < 31 && p.p < 90) p.p += .015;
    if (p.a > 31) p.p -= .03 * (p.a - 31); });
  // para
  if (k === 0) { G.att = M.att; G.sey[0] += M.att; G.sey[1]++; G.sey[2] = Math.max(G.sey[2], M.att); money('Bilet geliri (' + G.att.toLocaleString('tr-TR') + ' seyirci)', G.att * LIG[G.tier].bilet / 1e6); }
  money('Sponsor ödemesi', G.spons * (G.bt.sp === 'prim' ? .7 : 1) * (1 + YT('tic') * .05)); if (G.bt.sp === 'prim' && G.form.length && M && G.form[G.form.length - 1] > 0) money('Sponsor galibiyet primi', G.spons * .75); money('Haftalık maaşlar', -sum(squad(me).map(wage)));
  { const x = sum(loansOut().map(p => p.w * p.out.f)); if (x) money('Kiradaki oyuncuların maaş payı', -x); }
  G.week++; G.gun = haftaGun(G.week);
  if (M) M.S[k].xi.concat(squad(me).map(p => p.id)).filter((x, i, a) => a.indexOf(x) === i).forEach(id => { const p = G.P[id], e = t => M.ev.some(e => t.includes(e.tip) && e.a === id); if (!p || p.t !== me) return;
    if (p.inj && e(['sakat'])) news(p.n + ' sakatlandı, ' + p.inj + ' hafta yok.', 1); else if (p.sus && e(['sari', 'kirmizi'])) news(p.n + ' cezalı, bir maç yok.', 1); });
  cover(); fixXI(me); scoutWeek(); rivalWeek(); makeOffers(); fillMarket(); ekipHafta();
  altHafta();
  if (G.week === HAFTA() / 2 || G.week === HAFTA() - 4) { const n = expiring().length; if (n) news(n + ' oyuncunun sözleşmesi sezon sonunda bitiyor.', 1); }
  cupCheck();
  debtWeek(); donemHafta(); menHafta(M, k, drb); if (G.week < HAFTA()) kesHafta();
  if (G.week === HAFTA()) { finishOthers(); startPO(); kesHafta(); }
  return { res, att: M && M.att, dc: Math.round(G.conf - before) }; }

// Dönem kapalıyken kadro tükenmesin: oynayabilecek oyuncu azalırsa altyapıdan takviye gelir
function cover() { const l = () => squad(G.me).filter(usable), up = pos => news('Kadro daraldı. Altyapıdan ' + (altCek(pos) || youth(pos)).n + ' acil olarak A takıma çıktı.'); if (!l().some(p => p.pos === 'K')) up('K'); while (l().length < 13) up(); }
function youth(pos) { const p = newP(G.me, pos || pick(['K', 'D', 'D', 'O', 'O', 'F']), strength(G.me) - 8 + G.acad * 1.2, ri(16, 18), 1); p.pot = clamp(p.p + 8 + rnd() * (8 + G.acad * 3) + (rnd() < .05 ? 10 : 0) + EK('alt'), p.p, 94); p.until = G.year + 2; return p; }
// Sezonu kapatır: ödül, yükselme ve düşme, yeni gruplar, yaşlanma, biten sözleşmeler
function endSeason() {
  cupCheck(true);
  const T = G.tier, me = G.me, tb = table(), pos = tb.findIndex(r => r.t === me) + 1, all = Object.values(G.P), kral = all.filter(p => isAct(p.t)).sort((a, b) => b.g - a.g || a.gp - b.gp)[0];
  const up = [[]], dn = []; for (let t = 0; t < LIG.length; t++) { const L = G.L[t].map((_, g) => table(t, g).map(r => r.t)); dn.push(LIG[t].dn ? L.flatMap(l => l.slice(-LIG[t].dn)) : []); if (t) up.push(L.flatMap(l => l.slice(0, LIG[t].up)).concat(G.po.up[t])); }
  const yon = up[T].includes(me) ? 1 : dn[T].includes(me) ? -1 : 0, ok = pos <= G.goal || yon > 0, prize = Math.round(9 * (1 - (pos - 1) / (tb.length + 2)) * LIG[T].para * (yon > 0 ? 1.5 : 1) * 1000) / 1000;
  const h = { y: G.year, t: me, tier: T, g: G.gi, pos, ch: tb[0].t, sc: table(0, 0)[0].t, goal: G.goal, ok, yon, prize, kupa: G.cup && G.cup.champ, kr: G.cup && G.cup.my.length ? G.cup.my[G.cup.my.length - 1][0] : null, kf: G.cup && G.cup.f || 0, kral: kral.n, kg: kral.g, left: [], gone: [], ret: [], back: [], borc: 0, payG: 0 }; G.hist.unshift(h); G.cash += prize;
  const conf = clamp(G.conf + (yon > 0 ? 30 : ok ? 18 + G.bt.lv * 6 : (-8 - Math.min(8, pos - G.goal) * 3) * (1 + G.bt.lv * .5)) - (yon < 0 ? 12 : 0), 0, 100); h.n = tb.length;
  menSezon(h); if (LIG[T].cik && pos > tb.length - LIG[T].cik) { h.yon = -1; h.bit = 1; G.son = 1; return h; } // bütün liglerden düşüldü: oyun biter; bilgisayar takımları yaz elemesiyle geri döner
  // kulüp güçleri yeni kademeye doğru yavaşça kayar
  const L2 = G.L.map((l, t) => l.flat().filter(x => !up[t].includes(x) && !dn[t].includes(x)).concat(t ? dn[t - 1] : [], t < LIG.length - 1 ? up[t + 1] : []));
  act().forEach(t => G.s[t] = t === me ? strength(t) : G.s[t] * .7 + strength(t) * .3);
  L2.forEach((l, t) => l.forEach(c => G.s[c] = Math.round((G.s[c] + (LIG[t].s - G.s[c]) * .14 + (rnd() - .5) * 5) * 10) / 10));
  loansEnd(h);
  all.forEach(p => { p.a++; if (p.a > 35 || p.a > 33 && rnd() < .4) { if (p.t === me) h.left.push(p.n); delete G.P[p.id]; } });
  h.on = []; G.on.forEach(o => { const p = G.P[o.id]; if (!p) return; p.t = me; p.w = o.w; p.until = G.year + o.y; p.j = now(); p.m = 80; p.rc = p.so = p.lst = p.lo = 0; delete p.tk; delete p.no; h.on.push(p.n); });
  Object.values(G.P).forEach(p => { const og = p.ong; delete p.ong; if (p.t < 0 || p.until > G.year) return; // sözleşmesi biten: rakipler çoğunu yeniler
    if (p.t !== me && rnd() < .8) { contract(p, ri(1, 4)); return; }
    if (p.t === me) h.gone.push(p.n); if (og != null) { p.lst = p.lo = p.rc = p.so = 0; p.t = og; contract(p, 3); return; } p.t = -1; p.until = 0; p.lst = p.lo = p.rc = p.so = 0; });
  G.market = []; G.offers = []; G.watch = []; G.po = null; G.year++;
  h.borc = sum(G.debt.filter(d => d.y <= G.year).map(d => d.v)); G.cash -= h.borc; G.debt = G.debt.filter(d => d.y > G.year);
  G.pay = G.pay.filter(x => { if (rnd() < .3) { h.payG += x.v * (.8 + rnd() * .8) * x.r / 100; return false; } return true; }); G.cash += h.payG;
  const keep = { ...G.s }; while (squad(me).length < 16) altCek() || youth();
  G.L = L2.map((l, t) => chunk(l, t)); { const [t, g] = where(me); G.tier = t; G.gi = g; } // eski grubun gücü yukarıda yazıldı
  activate(G.tier, G.gi); Object.assign(G.s, keep);
  Object.values(G.P).filter(p => p.t < 0).sort((a, b) => Math.abs(a.p - strength(me)) - Math.abs(b.p - strength(me))).slice(30).forEach(p => delete G.P[p.id]);
  act().forEach(t => { if (t === me) return; // rakipler kadrosunu tamamlar
    for (const [q, n] of [['K', 2], ['D', 7], ['O', 7], ['F', 4]]) while (squad(t).filter(p => p.pos === q).length < n) newP(t, q, G.s[t] + 1, ri(18, 27));
    tune(t); });
  altSezon(h);
  if (!squad(me).some(p => p.pos === 'K')) newP(me, 'K', strength(me) - 5, 22);
  h.tier2 = G.tier; h.g2 = G.gi; startSeason(); G.conf = Math.max(35, conf); /* yeni sezon, temiz sayfa */ act().forEach(autoXI); ekipSezon();
  if (yon) news((yon > 0 ? 'Yükseldik! ' : 'Küme düştük. ') + 'Yeni lig: ' + kisa(G.tier, G.gi) + '.', yon < 0); return h; }

// --- Transfer ---
const PAZAR = 48, KIRPAZ = 14; // satılık ve kiralık listesinin boyu
function fillMarket(ekle) { // ekle: kimse çıkmadan yalnızca tamamlanır
  G.market = G.market.filter(m => G.P[m.id] && (G.P[m.id].t !== G.me || m.opt) && (m.fee || ekle || G.watch.includes(m.id) || G.fav.includes(m.id) || rnd() > (m.kir ? .15 : .3)));
  Object.values(G.P).forEach(p => { if (p.t >= 0 && !isAct(p.t) && !G.market.some(m => m.id === p.id) && !G.on.some(o => o.id === p.id)) delete G.P[p.id]; });
  const me = strength(G.me); let i = 0;
  for (let j = 0; j < 90 && G.market.filter(m => m.kir).length < KIRPAZ; j++) { // üst kulüplerin kiraya verdiği gençler
    const t = pick(BASE.map((_, i) => i).filter(t => !isAct(t) && G.s[t] > me + 1 && G.s[t] < me + 18)); if (t == null) break;
    const p = newP(t, pick(['K', 'D', 'D', 'O', 'O', 'F', 'F']), me, ri(18, 22)); p.p = clamp(me - 3 + rnd() * 9, 30, 88); p.pot = clamp(p.p + 3 + rnd() * 12, p.p, 93); p.k = 1; if (!p.u && G.bol >= 0 && rnd() < .5) p.h = G.bol; contract(p, ri(1, 3));
    G.market.push({ id: p.id, kir: 1, ask: yuv(value(p) * .05), b: yuv(value(p) * 1.2), min: pick([.25, .5, .5, .75, .75, 1]), tr: 3 }); }
  while (G.market.filter(m => !m.kir && !m.opt).length < PAZAR && i++ < 900) { const free = rnd() < .25; let p;
    if (free) { const old = Object.values(G.P).filter(p => p.t === -1); if (old.length > 14) p = pick(old); else p = newP(-1, pick(['K', 'D', 'O', 'F']), me - 3, ri(22, 33)); }
    else if (rnd() < .45) { // başka gruplardan ve kademelerden oyuncu
      const t = pick(BASE.map((_, i) => i).filter(t => !isAct(t) && Math.abs(G.s[t] - me) < 9)); if (t == null) continue; p = newP(t, pick(['K', 'D', 'D', 'O', 'O', 'F']), G.s[t]); if (p.p > me + 10) { delete G.P[p.id]; continue; } if (!p.u && G.bol >= 0 && rnd() < .6) p.h = G.bol; }
    else { p = pick(Object.values(G.P)); if (!isAct(p.t) || p.t === G.me || squad(p.t).length < 17 || Math.abs(p.p - me) > 11 || p.pos === 'K' && squad(p.t).filter(x => x.pos === 'K').length < 2) continue; }
    if (G.market.some(m => m.id === p.id) || G.on.some(o => o.id === p.id)) continue;
    const ask = p.t < 0 ? yuv(value(p) * .5) : value(p) * (1.05 + rnd() * .4); G.market.push({ id: p.id, ask: yuv(ask), min: .82 + rnd() * .16, tr: 3 }); }
  G.fav = G.fav.filter(id => G.market.some(m => m.id === id)); }
// Gözlem: rakip oyuncunun gücü aralık olarak görünür, izledikçe daralır. p.k: 0-3 bilgi düzeyi, p.sb: tahmin sapması
const mine = p => p.t === G.me || !!(p.out && p.out.o === G.me);
const known = p => mine(p) ? 3 : Math.min(3, (p.k || 0) + (isAct(p.t) ? 1 : 0));
function rng(p) { const w = [7, 4, 2, 0][known(p)], c = p.p + (p.sb || 0) * w; return { lo: Math.round(c - w), hi: Math.round(c + w), mid: c }; }
const hemsehri = p => p.h === BASE[G.me].g; // hemşehri: kulübün ilinden
function watch(id) { const i = G.watch.indexOf(id); if (i >= 0) { G.watch.splice(i, 1); return 'İzleme bırakıldı'; } if (G.watch.length >= G.sc) return 'Bütün gözlemcilerin görevde (' + G.sc + ')'; G.watch.push(id); return 'Gözlemci yola çıktı'; }
function scoutWeek() { G.watch = G.watch.filter(id => { const p = G.P[id]; if (!p || mine(p) || !G.market.some(m => m.id === id)) return false; p.k = (p.k || 0) + (G.sc > 3 ? 2 : 1) * (rnd() < EK('goz') * .12 ? 2 : 1); if (known(p) < 3) return true; news('Gözlemci raporu: ' + p.n + ', güç ' + Math.round(p.p) + (p.pot - p.p > 7 ? ', gelişimi çok parlak.' : '.')); return false; }); }
const scCost = () => Math.round(G.sc * LIG[G.tier].acad * .8 * 1000) / 1000;

// Oyuncuyu kulübünden alır; satan kulüp grubundaysa yerine yedek üretir
function leave(p) { if (isAct(p.t)) { tac(p.t).xi = []; newP(p.t, p.pos, p.p - 3, ri(19, 26)); } }
// Başka ilçeler de listedeki oyunculara talip olur ve beklersen alır
function rivalWeek() { const op = winOpen(); for (const m of [...G.market]) { const p = G.P[m.id]; if (p && p.t >= 0 && !op && !m.opt) { delete m.fee; delete m.d; delete m.riv; continue; } if (!p || m.fee || m.kir || m.opt) continue;
    if (!m.riv) { if (rnd() < .08) { const c = BASE.map((_, t) => t).filter(t => t !== G.me && t !== p.t && Math.abs(G.s[t] - p.p) < 7); if (c.length) m.riv = pick(c); } continue; }
    if (rnd() < (sonHafta() ? .6 : .4)) { if (G.watch.includes(p.id) || G.fav.includes(p.id) || m.tr < 3) news(p.n + ', ' + CLUBS[m.riv].n + ' ile anlaştı. Elinden kaçtı.', 1); bitti(p, p.t, m.riv, m.ask); leave(p); p.t = m.riv; contract(p, 3); G.market.splice(G.market.indexOf(m), 1); if (!isAct(p.t)) delete G.P[p.id]; } } }

const swapCredit = (q, t) => yuv(value(q) * (Math.abs(G.s[t] - q.p) < 10 ? .85 : .5));
// Yeni gelen oyuncu 15 hafta satılamaz ve takas edilemez (al-sat kârını önler)
const lock = p => { const j = p.j ?? p.jk; return j != null ? Math.max(0, j + 15 - now()) : 0; }; // jk: altyapıdan A takıma çıkış
const tl = v => v >= 1 ? (Math.round(v * 100) / 100).toLocaleString('tr-TR') + ' mn €' : v >= .01 ? (Math.round(v * 1e4) / 10).toLocaleString('tr-TR') + ' bin €' : Math.round(v * 1e6).toLocaleString('tr-TR') + ' €';
const debtSum = () => sum(G.debt.map(d => d.v)), dueNow = m => Math.max(0, m.fee - (m.d ? m.d.cr : 0)) * (m.d && m.d.tak ? .5 : 1);
const canGo = (q, plus) => { const l = squad(G.me).filter(x => x !== q).concat(plus || []); return l.length < 15 ? 'Kadroda en az 15 oyuncu kalmalı.' : !l.some(x => x.pos === 'K') ? 'Başka kalecin yok. Önce kaleci al.' : ''; };
// Teklif. d: { tak: iki taksit, pay: sonraki satıştan pay yüzdesi, sw: takas oyuncusunun kimliği }
function bid(id, v, d = {}) { const m = G.market.find(m => m.id === id && !m.kir), p = m && G.P[id]; if (!p) return ['yok', 'Bu oyuncu artık satılık değil.'];
  const q = d.sw && p.t >= 0 ? G.P[d.sw] : null; if (p.t < 0) d = {}; d = { tak: +!!d.tak, pay: +d.pay || 0, sw: q ? q.id : 0, cr: q ? swapCredit(q, p.t) : 0 };
  if (q) { const e = q.t !== G.me || q.loan || lock(q) ? 'Bu oyuncu takasa verilemez.' : canGo(q, p); if (e) return ['ret', e]; }
  if (G.cash < 0) return ['yok', 'Kasa ekside, transfer yasağın var.']; if (p.t >= 0 && !winOpen()) return ['yok', winText()];
  if (dueNow({ fee: v, d }) > spend()) return ['ret', 'Transfer bütçen bu teklife yetmiyor.'];
  if (d.tak && debtSum() + (v - d.cr) / 2 > Math.max(G.cash, G.spons * 25)) return ['ret', 'Yönetim bu kadar taksit borcuna izin vermiyor.'];
  if (squad(G.me).length >= 28 && !q) return ['yok', 'Kadron dolu (28). Önce oyuncu sat.'];
  if (p.p > strength(G.me) + 9) return ['yok', p.n + ' kulübünün seviyesini yeterli bulmadı.'];
  const need = m.ask * m.min * (m.riv ? 1.08 : 1) * (1 + (d.tak ? .07 : 0) - d.pay * .005) * (p.t >= 0 && sonHafta() ? .94 : 1);
  if (v < need - .001) { if (--m.tr <= 0) { G.market.splice(G.market.indexOf(m), 1); return ['bitti', 'Görüşmeler kesildi. Kulübü teklifleri düşük buldu.']; } return ['ret', 'Teklif reddedildi. ' + (v < need * .85 ? 'Beklentinin çok altında.' : 'Biraz daha yükselmen gerekiyor.') + ' Kalan hak: ' + m.tr]; }
  m.fee = v; m.d = d; return ['anlasti', p.t < 0 ? 'İmza bedelinde anlaştınız. Sıra maaşta.' : 'Kulüpler anlaştı. Sıra oyuncunun sözleşmesinde.']; }
function join(p, m) { const d = m.d || { tak: 0, pay: 0, sw: 0, cr: 0 }, from = p.loan ? p.loan.o : p.t, due = dueNow(m); bitti(p, from, G.me, m.fee); pay('Transfer: ' + p.n + (d.tak ? ', ilk taksit' : ''), due);
  if (d.tak && due) G.debt.push({ x: p.n, v: due, y: G.year + 1 });
  if (!p.loan) leave(p); delete p.loan; p.t = G.me; p.j = now(); p.m = hemsehri(p) ? 90 : 75; p.so = d.pay; p.lst = p.lo = 0; G.market.splice(G.market.indexOf(m), 1); G.watch = G.watch.filter(i => i !== p.id);
  if (d.sw) { const q = G.P[d.sw]; gone(q, from); news(q.n + ' takasla ' + CLUBS[from].n + ' kulübüne gitti.'); }
  news(p.n + ' takıma katıldı.' + (hemsehri(p) ? ' Hemşehrimiz evine döndü!' : '')); }
// Oyuncunun kulübümüzden kalıcı ayrılışı
function gone(p, t) { p.t = t; delete p.ong; delete p.j; p.lst = p.lo = p.rc = p.so = 0; delete p.tk; delete p.no; contract(p, 3); G.offers = G.offers.filter(x => x.id !== p.id); tac(G.me).xi = tac(G.me).xi.map(i => i === p.id ? null : i); fixXI(G.me); if (!isAct(t)) delete G.P[p.id]; }

// --- Kiralık ---
const loansIn = () => squad(G.me).filter(p => p.loan), loansOut = () => Object.values(G.P).filter(p => p.out && p.out.o === G.me);
// f: maaşın bizim ödediğimiz payı
function borrow(id, f) { const m = G.market.find(m => m.id === id && m.kir), p = m && G.P[id]; if (!p) return ['yok', 'Bu oyuncu artık kiralık değil.'];
  if (loansIn().length >= 5) return ['yok', 'En fazla 5 kiralık oyuncun olabilir.']; if (squad(G.me).length >= 28) return ['yok', 'Kadron dolu (28).']; if (G.cash < 0) return ['yok', 'Kasa ekside, transfer yasağın var.']; if (!winOpen()) return ['yok', winText()]; if (m.ask > spend()) return ['yok', 'Transfer bütçen kiralama bedeline yetmiyor.'];
  if (p.w * f > room()) return ['ret', 'Maaş tavanını aşıyor. Boş yer: haftada ' + tl(Math.max(0, room())) + '.'];
  if (f < m.min) { if (--m.tr <= 0) { G.market.splice(G.market.indexOf(m), 1); return ['bitti', 'Kulübü görüşmeleri kesti.']; } return ['ret', 'Kulübü maaşın daha büyük bölümünü ödemeni istiyor. Kalan hak: ' + m.tr]; }
  const o = p.t; bitti(p, o, G.me, m.ask, 'kir'); pay('Kiralama: ' + p.n, m.ask); leave(p); p.t = G.me; p.loan = { o, f, b: m.b }; p.until = Math.max(p.until, G.year + 1); p.m = hemsehri(p) ? 88 : 75; G.market.splice(G.market.indexOf(m), 1); G.watch = G.watch.filter(i => i !== id);
  news(p.n + ' sezon sonuna kadar ' + CLUBS[o].n + ' kulübünden kiralandı.'); return ['ok', p.n + ' sezon sonuna kadar senin. İstersen ' + 'kartından satın alma opsiyonunu kullanabilirsin.']; }
function lend(o) { const p = G.P[o.id], e = canGo(p); if (e) return e; if (loansOut().length >= 6) return 'En fazla 6 oyuncu kiraya verebilirsin.';
  bitti(p, G.me, o.t, 0, 'kir'); p.t = -2; p.out = { c: o.t, o: G.me, f: 1 - o.f, w: G.week }; p.lst = p.lo = 0; G.offers = G.offers.filter(x => x.id !== p.id); tac(G.me).xi = tac(G.me).xi.map(i => i === p.id ? null : i); fixXI(G.me); news(p.n + ' sezon sonuna kadar ' + CLUBS[o.t].n + ' kulübüne kiralandı.'); return ''; }
const canRecall = () => G.week >= HAFTA() / 2;
function recall(p) { if (squad(G.me).length >= 28) return 'Kadron dolu (28).'; p.t = G.me; delete p.out; news(p.n + ' kiradan geri çağrıldı.'); return ''; }
// Sezon sonunda bütün kiralıklar kulüplerine döner
function loansEnd(h) { Object.values(G.P).forEach(p => { if (p.loan) { const o = p.loan.o; if (p.t === G.me) h.ret.push(p.n); delete p.loan; p.t = o; if (!isAct(o)) delete G.P[p.id]; } else if (p.out) { const o = p.out.o; if (p.out.gnc && p.a < 18) { h.back.push(p.n + ' (güç ' + Math.round(p.p) + ')'); return gncDon(p); } delete p.out; p.t = o; if (o === G.me) h.back.push(p.n + ' (güç ' + Math.round(p.p) + ')'); else if (!isAct(o)) delete G.P[p.id]; } }); }

// --- Sözleşme görüşmesi ---
const now = () => G.year * 34 + G.week, expiring = () => squad(G.me).filter(p => p.until <= G.year && !p.loan && p.ong == null), unhappy = p => p.t === G.me && !p.loan && p.w < mwage(p) * .7;
// Oyuncunun y sezonluk uzatma için istediği maaş
function demand(p, y, rc) {
  const len = p.a < 24 ? 1 + .05 * (y - 1) : p.a > 30 ? 1.1 - .06 * (y - 1) : 1.02 - .01 * y;
  let d = mwage(p) * len * (1 + Math.max(0, p.pot - p.p) * .008) * (1 + clamp(60 - p.m, -30, 40) / 250) * (1 + Math.max(0, p.p - strength(G.me) - 3) * .03);
  if (p.t === G.me && p.a < 31) d = Math.max(d, p.w * .95); return d * 1.1 * (hemsehri(p) ? .88 : 1) * (rc ? .93 : 1); } // hemşehri ve serbest kalma maddesi indirimi
const talk = p => p.tk || (p.tk = { tr: 3, r: .84 + rnd() * .1 });
const blocked = p => p.no > now() ? p.no - now() : 0;
function propose(id, y, w, rc) { const p = G.P[id], m = G.market.find(m => m.id === id && m.fee); if (!p || (p.t !== G.me || p.loan) && !m) return ['yok', 'Bu oyuncuyla görüşemezsin.']; if (p.t === G.me && p.ong != null) return ['yok', p.n + ' başka kulüple ön sözleşme imzaladı, sezon sonunda ayrılacak.'];
  if (blocked(p)) return ['yok', 'Oyuncu ' + blocked(p) + ' hafta görüşmek istemiyor.'];
  if (m && G.cash < 0) return ['yok', 'Kasa ekside, transfer yasağın var.']; if (m && p.t >= 0 && !p.loan && !winOpen()) return ['yok', winText()]; if (m && dueNow(m) > spend()) return ['yok', 'Transfer bütçende anlaşılan bedel kadar para kalmadı.'];
  if (m && m.d && m.d.sw) { const q = G.P[m.d.sw]; if (!q || q.t !== G.me || canGo(q, p)) { delete m.fee; return ['yok', 'Takas oyuncusu artık uygun değil. Yeniden teklif ver.']; } }
  if (m && !p.loan && !(m.d && m.d.sw) && squad(G.me).length >= 28) return ['yok', 'Kadron dolu (28). Önce oyuncu sat.'];
  { const q = m && m.d && m.d.sw && G.P[m.d.sw], r = room() + (p.t === G.me ? wage(p) : 0) + (q ? wage(q) : 0); if (w > r && !(p.t === G.me && !p.loan && w <= p.w)) return ['ret', 'Yönetim onaylamadı: maaş tavanını aşıyor. Bu oyuncuya en çok haftada ' + tl(Math.max(0, r)) + ' verebilirsin.']; }
  const t = talk(p), d = demand(p, y, rc);
  if (w < d * t.r) { if (--t.tr <= 0) { delete p.tk; p.no = now() + 6; if (m) G.market.splice(G.market.indexOf(m), 1); else p.m = Math.max(10, p.m - 8); return ['bitti', p.n + ' masadan kalktı. ' + (m ? 'Transfer gerçekleşmedi.' : '6 hafta boyunca yeniden görüşmeyecek.')]; }
    return ['ret', (w < d * .75 ? 'Oyuncu teklifi çok düşük buldu.' : 'Oyuncu biraz daha istiyor.') + ' Kalan hak: ' + t.tr]; }
  if (m) join(p, m); else { p.m = Math.min(100, p.m + 8); news(p.n + ' sözleşmesini uzattı.'); }
  delete p.tk; delete p.no; p.w = w; p.until = G.year + y; p.rc = rc ? yuv(value(p) * 1.8) : 0; return ['ok', p.n + (m ? ' artık senin oyuncun. ' : ' imzaladı. ') + 'Sözleşme ' + p.until + '. sezonun sonuna kadar.']; }
// Serbest bırakma tazminatı: kalan maaşların yüzde 40'ı
const severance = p => p.w * (Math.max(0, p.until - G.year) * 32 + Math.max(0, HAFTA() - G.week)) * .4;
function makeOffers() {
  G.offers = G.offers.filter(o => G.P[o.id] && G.P[o.id].t === G.me && o.until > G.week);
  const op = winOpen(); if (!op && G.cash >= 0) { G.offers = []; return; } // kasa eksideyse satış listesine dönem dışında da teklif gelir
  squad(G.me).forEach(p => { if (!op && !p.lst || p.loan || p.ong != null || lock(p) && !p.lo) return;
    if (p.rc && !lock(p)) { const q = value(p) / p.rc; if (rnd() < (q > .9 ? .35 : q > .7 ? .12 : .01) && !canGo(p)) { const c = BASE.map((_, t) => t).filter(t => t !== G.me && G.s[t] >= p.p - 4 && G.s[t] < p.p + 9); if (c.length) { const t = pick(c), n = p.n; sell({ id: p.id, t, v: p.rc }); news(CLUBS[t].n + ', ' + n + ' için serbest kalma bedelini ödedi.', 1); return; } } }
    if (G.offers.length > 6 || G.offers.some(o => o.id === p.id)) return;
    if (p.lo && rnd() < .5) { const c = BASE.map((_, t) => t).filter(t => t !== G.me && G.s[t] > p.p - 7 && G.s[t] < p.p + 1.5); if (c.length) { G.offers.push({ id: p.id, t: pick(c), kira: 1, f: pick([.5, .75, 1]), until: G.week + 3 }); return; } }
    if (lock(p) || rnd() > (p.lst ? .5 : p.lo ? 0 : .05) * (sonHafta() ? 1.7 : 1)) return;
    const c = BASE.map((_, t) => t).filter(t => t !== G.me && Math.abs(G.s[t] - p.p) < 9); if (!c.length) return;
    G.offers.push({ id: p.id, t: pick(c), v: yuv(value(p) * (p.lst ? .6 + rnd() * .3 : .7 + rnd() * .5)), until: G.week + 2 }); }); }
// Satış. o.pay: bizim sonraki satıştan alacağımız yüzde; p.so: önceki kulübüne borçlu olduğumuz pay
function sell(o) { const p = G.P[o.id]; if (p.loan) return 'Kiralık oyuncu satılamaz.'; if (lock(p)) return 'Yeni geldi, ' + lock(p) + ' hafta daha satılamaz.'; const e = canGo(p); if (e) return e;
  bitti(p, G.me, o.t, o.v); money('Satış: ' + p.n, o.v); G.bt.tb += o.v * .7; if (p.so) money('Önceki kulübüne pay (%' + p.so + ')', -o.v * p.so / 100); if (o.pay) G.pay.push({ n: p.n, r: o.pay, v: value(p) });
  news(p.n + ', ' + CLUBS[o.t].n + ' kulübüne satıldı.'); gone(p, o.t); return ''; }
function askPay(o) { if (o.pay || o.kira) return; o.pay = 15; o.v = yuv(o.v * .92); }
function haggle(o) { if (o.h) return false; o.h = 1; if (rnd() < .55) { o.v = Math.max(o.v + .005, yuv(o.v * (1.08 + rnd() * .12))); return true; } G.offers.splice(G.offers.indexOf(o), 1); return false; }
const capAdd = () => Math.max(200, Math.round(G.cap * .15 / 100) * 100), capCost = () => Math.round(capAdd() * (.0001 + G.cap / 4e7) * 1000) / 1000, acadCost = () => Math.round(G.acad * LIG[G.tier].acad * 1000) / 1000;
