// Kulüp çalışanları: adaylar, görev atama, görevlerin haftalık etkisi ve kendi başına yapılan işler. Ekran bölümü dosyanın sonundadır.
// G.ekip çalışanlar, G.aday iş arayanlar: { id, n, u, a, y: { görev: 1-5 beceri }, uz: uzmanlığı, w: haftalık maaş, rol: atandığı görev }. G.eg görev ayarlarıdır.
const ROL = {
  ant: ['Yardımcı antrenör', s => `Oyuncular %${s * 8} daha hızlı gelişir.`, 'Oyuncuların gelişimini hızlandırır, istersen ilk 11’i kurar.'],
  kon: ['Kondisyoner', s => `Maçtan sonra yorgunluğun %${s * 6} fazlası daha atılır.`, 'Oyuncular haftalar arasında daha çabuk dinlenir.'],
  dok: ['Doktor', s => `Sakat oyuncu her hafta %${s * 12} ihtimalle bir hafta erken iyileşir.`, 'Sakat oyuncuların dönüşünü öne çeker.'],
  tra: ['Transfer sorumlusu', s => `Pazarlıkta istenen bedeli %${s * 3} kadar düşürmeye çalışır.`, 'Verdiğin tarife göre oyuncu bulur, önerir ya da kendisi alır.'],
  goz: ['Baş gözlemci', s => `Gözlem raporu her hafta %${s * 12} ihtimalle iki kat ilerler.`, 'Boştaki gözlemcileri uygun oyunculara kendisi yollar.'],
  alt: ['Altyapı sorumlusu', s => `Gençler ${s} puan daha yüksek potansiyelle yetişir.`, 'Altyapıdan daha yetenekli gençler çıkarır.'],
  soz: ['Sözleşme sorumlusu', s => `Yenilemelerde maaşı %${s * 2} kadar düşürmeye çalışır.`, 'Biten sözleşmeleri sezonun ikinci yarısında kendisi yeniler.'] };
const EKMAX = 8, AMAC = { on: 'İlk 11’e takviye', genc: 'Genç yetenek', der: 'Ucuz yedek' };
const eg0 = () => ({ tra: { on: 0, pos: '', amac: 'on', but: 50, yet: 'oner', adet: 1, sat: 0 }, ant: { xi: 0 }, goz: { on: 1 }, soz: { on: 1 }, no: 0, oneri: 0 });
const gorevli = r => G.ekip && G.ekip.find(e => e.rol === r), EK = r => { const e = gorevli(r); return e ? e.y[r] : 0; };
const ekMaas = e => mwage({ p: LIG[G.tier].s }) * (.1 + .045 * e.y[e.uz] ** 2), ekipGider = () => sum((G.ekip || []).map(e => e.w));
function yeniCalisan(uz, ust) { const yab = rnd() < YORAN[G.tier] * .6, u = yab ? pick(YAB) : '', [A1, S1] = u ? ULKE[u].slice(2).map(x => x.split(',')) : [AD, SOY];
  const y = {}, R = Object.keys(ROL); R.forEach(r => y[r] = rnd() < .25 ? 2 : 1); y[uz] = ust || clamp(Math.round(4.1 - Math.min(G.tier, 5 + (G.tier - 5) / 2) * .28 + (rnd() + rnd() - 1) * 1.7), 1, 5); const iki = pick(R.filter(r => r !== uz)); y[iki] = Math.max(1, y[uz] - 1);
  const e = { id: 9e5 + ++G.eg.no, n: pick(A1) + ' ' + pick(S1), u, a: ri(31, 61), pos: 'O', t: -1, y, uz, rol: '' }; e.w = ekMaas(e) * (.9 + rnd() * .2); return e; }
function adayDoldur() { const R = Object.keys(ROL); while (G.aday.length < 9) { const say = r => G.aday.filter(e => e.uz === r).length, az = Math.min(...R.map(say)); G.aday.push(yeniCalisan(pick(R.filter(r => say(r) === az)))); } }
// Ayarlar yoksa kurar. İşe yeni başlayan menajere kulüpte bir yardımcı antrenör bulunur
function ekipHaz() { if (G.eg && G.ekip && G.aday) return; G.eg = eg0(); G.ekip = []; G.aday = []; const e = yeniCalisan('ant', G.tier < 3 ? 2 : 1); e.rol = 'ant'; e.t = G.me; G.ekip.push(e); adayDoldur(); }
function iseAl(id, rol) { const e = G.aday.find(e => e.id === id); if (!e) return 'Bu aday artık boşta değil.'; if (G.ekip.length >= EKMAX) return 'En fazla ' + EKMAX + ' çalışanın olabilir.'; if (G.cash < e.w * 4) return 'Kasada en az dört haftalık maaşı kadar para olmalı.';
  G.aday.splice(G.aday.indexOf(e), 1); e.t = G.me; G.ekip.push(e); gorevVer(e.id, ROL[rol] ? rol : ''); news(e.n + ' ekibe katıldı.'); return ''; }
function gorevVer(id, rol) { G.ekip.forEach(e => { if (rol && e.rol === rol) e.rol = ''; }); const e = G.ekip.find(e => e.id === id); if (e) e.rol = rol; }
const ekTaz = e => e.w * 4;
function istenCikar(id) { const e = G.ekip.find(e => e.id === id); if (!e) return; money('Tazminat: ' + e.n, -ekTaz(e)); G.ekip.splice(G.ekip.indexOf(e), 1); }
const ilk11 = pos => { const x = tac(G.me).xi.map(i => G.P[i]).filter(p => p && p.t === G.me && p.pos === pos).map(p => p.p); return x.length ? Math.min(...x) : 0; }; // mevkisindeki en zayıf ilk 11 oyuncusunun gücü

// Transfer sorumlusu: tarife uyan oyuncular, en uygunu başta. Yalnızca gözlemcinin bildiği tahmini güce bakar
function traAdaylar() { const T = G.eg.tra, s = EK('tra'), me = strength(G.me), but = spend() * T.but / 100;
  return G.market.filter(m => !m.kir && !m.opt && !m.fee && m.ask <= but).map(m => ({ m, p: G.P[m.id], r: rng(G.P[m.id]).mid })).filter(({ p, r }) => (!T.pos || p.pos === T.pos) && (p.t < 0 || winOpen()) && r < me + 9 && (T.amac === 'on' ? r > ilk11(p.pos) + .5 : T.amac === 'genc' ? p.a < 23 && r > me - 9 : r > me - 5) && demand(p, 2) < room())
    .map(x => ({ ...x, z: T.amac === 'on' ? x.r - ilk11(x.p.pos) - x.m.ask / (but || 1) * 2 : T.amac === 'genc' ? (x.p.pot - x.p.p) * s / 5 + (x.r - me) * .5 - x.p.a * .4 : x.r * .4 - x.m.ask / (but || 1) * 6 })).sort((a, b) => b.z - a.z); }
function traHafta() { const T = G.eg.tra, s = EK('tra'); G.eg.oneri = 0; if (!s) return;
  if (T.sat) for (const o of [...G.offers]) { const p = G.P[o.id]; if (p && !o.kira && p.lst && o.v >= value(p) * (.8 + s * .03)) { const n = p.n; if (!sell(o)) news('Transfer sorumlusu ' + n + ' için gelen teklifi kabul etti.'); } }
  if (!T.on || G.bt.open || G.cash < 0 || squad(G.me).length >= 27) return; const x = traAdaylar()[0]; if (!x) return; const { m, p } = x;
  if (T.yet !== 'al') { G.eg.oneri = p.id; if (!G.fav.includes(p.id)) { G.fav.push(p.id); news('Transfer sorumlusu ' + p.n + ' adlı oyuncuyu öneriyor. Listene eklendi.'); } return; }
  if (rnd() > .25 + s * .12) return; const need = m.ask * m.min * (m.riv ? 1.08 : 1), y = p.a > 30 ? 1 : p.a > 27 ? 2 : 3;
  if (bid(p.id, Math.max(need, m.ask * (1 - s * .03)), {})[0] !== 'anlasti') return; const d = demand(p, y), q = propose(p.id, y, d * Math.max(talk(p).r, 1.04 - s * .02)); if (q[0] !== 'ok') { delete m.fee; delete m.d; return; }
  if (--T.adet <= 0) { T.on = 0; T.adet = 1; news('Transfer sorumlusu verdiğin işi bitirdi.'); } }
function gozHafta() { if (!EK('goz') || !G.eg.goz.on) return; const l = G.market.filter(m => !m.opt && !m.fee && !G.watch.includes(m.id) && known(G.P[m.id]) < 3).map(m => ({ id: m.id, z: (G.fav.includes(m.id) ? 99 : 0) + rng(G.P[m.id]).mid - ilk11(G.P[m.id].pos) - (m.ask > spend() ? 30 : 0) - (m.kir ? 10 : 0) })).sort((a, b) => b.z - a.z); while (G.watch.length < G.sc && l.length) G.watch.push(l.shift().id); }
function sozHafta() { const s = EK('soz'); if (!s || !G.eg.soz.on || G.week < HAFTA() / 2) return; const p = expiring().filter(p => p.a < 34 && p.p > strength(G.me) - 5 && !blocked(p)).sort((a, b) => b.p - a.p).find(p => { const y = p.a > 30 ? 1 : p.a > 27 ? 2 : 3; return propose(p.id, y, demand(p, y) * Math.max(talk(p).r, 1.04 - s * .02))[0] === 'ok'; }); if (p) news('Sözleşme sorumlusu ' + p.n + ' ile yeni sözleşme imzaladı.'); }
// Haftalık işler, endWeek'ten çağrılır
function ekipHafta() { ekipHaz(); const g = ekipGider(); if (g) money('Çalışan maaşları', -g); traHafta(); gozHafta(); sozHafta(); if (EK('ant') && G.eg.ant.xi) autoXI(G.me); if (G.week % 4 === 0) { G.aday = G.aday.filter(() => rnd() < .5); } adayDoldur(); }
// Sezon sonu: yaşlanma, emeklilik, ayrılma ve yeni lige göre maaş
function ekipSezon() { ekipHaz(); G.ekip = G.ekip.filter(e => { e.a++; if (e.a > 65) { news(e.n + ' emekli oldu, kulüpten ayrıldı.', 1); return false; } if (rnd() < .06) { news(e.n + ' başka bir kulüpten teklif aldı ve ayrıldı.', 1); return false; } e.w = ekMaas(e); return true; }); G.aday = []; adayDoldur(); G.eg.oneri = 0; }
