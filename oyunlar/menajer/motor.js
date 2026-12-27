// Oyun motoru: lig, oyuncular, maç simülasyonu, ekonomi. Ekrana dokunmaz; oyunun durumu G'dedir.
const rnd = Math.random, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sum = a => a.reduce((x, y) => x + y, 0), avg = a => a.length ? sum(a) / a.length : 0;

// Kurgusal kulüpler. d: forma deseni, s: başlangıç gücü
const CLUBS = [
  { n: 'Yelkenova', c: '#c8102e', k: '#ffffff', d: 'cubuk', s: 76 }, { n: 'Demirkent', c: '#1b2a5b', k: '#f2b705', d: 'duz', s: 75 },
  { n: 'Akçaliman', c: '#ffffff', k: '#1a73c9', d: 'kusak', s: 73 }, { n: 'Karataşlı Gücü', c: '#1a1a1a', k: '#e8e8e8', d: 'cubuk', s: 71 },
  { n: 'Yıldıztepe', c: '#5b2a86', k: '#ffffff', d: 'duz', s: 70 }, { n: 'Altınvadi', c: '#f2b705', k: '#7a1420', d: 'yarim', s: 68 },
  { n: 'Kuzeyburnu', c: '#0b7a75', k: '#ffffff', d: 'halka', s: 67 }, { n: 'Çınaraltı', c: '#e8641b', k: '#1a1a1a', d: 'duz', s: 66 },
  { n: 'Gümüşdere', c: '#9fb2c0', k: '#7a1420', d: 'kusak', s: 64 }, { n: 'Rüzgârlı', c: '#62b5e5', k: '#ffffff', d: 'cubuk', s: 63 },
  { n: 'Bozkır İdman', c: '#7a1420', k: '#f0dfb8', d: 'halka', s: 61 }, { n: 'Mavikıyı', c: '#1a4fd6', k: '#e8641b', d: 'yarim', s: 60 }];
const AD = 'Efe,Kerem,Mert,Baran,Tolga,Onur,Deniz,Ufuk,Sarp,Kaan,Alp,Emir,Yiğit,Berk,Cihan,Doruk,Ege,Ferit,Görkem,Hakkı,İlker,Koray,Levent,Murat,Nihat,Oğuz,Poyraz,Rıza,Serhat,Taylan,Umut,Volkan,Yaman,Zafer,Marko,Luka,Diego,Andre,Samuel,Ibrahim,Jonas,Viktor'.split(',');
const SOY = 'Akyel,Bozdağ,Cankurt,Dereli,Elmacı,Fırtına,Gürsoy,Harman,Işıksal,Kavaklı,Korucu,Laleli,Mertoğlu,Narlı,Ocaklı,Örsel,Pınarcı,Reisli,Sarıkaya,Taşlı,Uçarlı,Ünsaldı,Varlık,Yazgan,Zeybek,Çamlı,Şenocak,Güneyli,Kuzulu,Demirel,Balkan,Tunalı,Kayaalp,Sönmezer,Petrak,Novel,Costera,Mendara,Okoru,Lindqvar'.split(',');
const PN = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' }, PK = { K: 'KL', D: 'DF', O: 'OS', F: 'FV' };
const FORM = {
  '4-4-2': [['D', 4, .24], ['O', 4, .51], ['F', 2, .78]], '4-3-3': [['D', 4, .24], ['O', 3, .5], ['F', 3, .77]],
  '4-2-3-1': [['D', 4, .24], ['O', 2, .43], ['O', 3, .62], ['F', 1, .82]], '3-5-2': [['D', 3, .23], ['O', 5, .51], ['F', 2, .78]],
  '3-4-3': [['D', 3, .23], ['O', 4, .5], ['F', 3, .77]], '5-3-2': [['D', 5, .23], ['O', 3, .5], ['F', 2, .77]] };
const slots = f => [{ pos: 'K', x: .06, y: .5 }].concat(...FORM[f].map(([pos, n, x]) => Array.from({ length: n }, (_, i) =>
  ({ pos, x: x + (n > 3 && (i === 0 || i === n - 1) ? .035 : 0), y: n === 1 ? .5 : .5 + (i - (n - 1) / 2) * (n === 2 ? .3 : .8 / (n - 1)) }))));
const STIL = { savunma: ['Savunma', .8, .82], dengeli: ['Dengeli', 1, 1], hucum: ['Hücum', 1.2, 1.17] }; // [ad, kendi şansı, rakibin şansı]
const PRES = { dusuk: ['Düşük', .95, .75], orta: ['Orta', 1, 1], yuksek: ['Yüksek', 1.07, 1.35] };       // [ad, orta saha, yorgunluk]
const ANT = { dengeli: 'Dengeli', kondisyon: 'Kondisyon', hucum: 'Hücum', savunma: 'Savunma', genc: 'Genç oyuncular' };
const HAFTA = 22;
let G = null;

const squad = t => Object.values(G.P).filter(p => p.t === t);
const usable = p => p && !p.inj && !p.sus;
const FIT = { DO: .86, OD: .86, OF: .86, FO: .86, DF: .7, FD: .7 };
const fit = (p, pos) => p.pos === pos ? 1 : (p.pos === 'K' || pos === 'K') ? .4 : FIT[p.pos + pos];
const eff = (p, pos) => p.p * fit(p, pos) * (.75 + .25 * p.c / 100) * (1 + (p.m - 60) / 1000);
const value = p => { // milyon avro
  const age = p.a < 21 ? 1.5 : p.a < 24 ? 1.3 : p.a < 29 ? 1 : p.a < 32 ? .65 : .35;
  return Math.max(.05, Math.round(4 * 1.14 ** (p.p - 70) * age * (1 + Math.max(0, p.pot - p.p) * .03) * (p.t >= 0 && p.until <= G.year ? .8 : 1) * 20) / 20); };
const wage = p => p.w;                              // sözleşmedeki haftalık maaş, milyon avro
const mwage = p => .0168 * 1.14 ** (p.p - 70);     // aynı güçteki oyuncunun piyasa maaşı
// Sözleşme alanları: w maaş, until sözleşmenin bittiği sezon. Eski kayıtlara da eklenir.
const contract = (p, extra) => { p.w = mwage(p) * (.9 + rnd() * .2); p.until = p.t < 0 ? 0 : G.year + extra; return p; };
function migrate(g) { const o = G; G = g; Object.values(g.P).forEach(p => { if (!(p.w > 0) || p.until == null) contract(p, ri(0, 3)); }); G = o; return g; }

function newP(t, pos, s, a) {
  const used = new Set(Object.values(G.P).map(p => p.n)); let n, i = 0;
  do n = pick(AD) + ' ' + pick(SOY); while (used.has(n) && i++ < 50);
  a = a || ri(18, 34); const p = clamp(s + (rnd() + rnd() + rnd() - 1.5) * 9 - (a < 21 ? 5 : 0), 42, 90);
  const o = { id: ++G.nid, n, a, pos, p, pot: a < 25 ? clamp(p + rnd() * (27 - a) * 2, p, 93) : p, c: 100, m: 65, t, g: 0, as: 0, gp: 0, y: 0, inj: 0, sus: 0 };
  G.P[o.id] = contract(o, ri(0, 3)); return o; }

function newGame(me) {
  G = { v: 1, P: {}, nid: 0, me, year: 1, week: 0, T: [], fix: [], res: [], news: [], offers: [], market: [], cash: 0, conf: 60, ant: 'dengeli', cap: 0, acad: 1, log: [], hist: [], form: [] };
  CLUBS.forEach((c, t) => { G.T.push({ f: pick(Object.keys(FORM)), stil: 'dengeli', pres: 'orta', xi: [] });
    for (const [pos, n] of [['K', 2], ['D', 7], ['O', 7], ['F', 4]]) for (let i = 0; i < n; i++) newP(t, pos, c.s - (i > n * .6 ? 5 : 0)); });
  takeOver(me); G.T.forEach((_, t) => autoXI(t)); startSeason(); return G; }
function takeOver(t) {
  const s = CLUBS[t].s; G.me = t; G.conf = 60; G.offers = []; G.market = [];
  G.cash = Math.round((3 + (s - 58) ** 1.6 * .28) * 10) / 10; G.cap = Math.round((8 + (s - 58) * 2) * 1000 / 500) * 500; G.acad = s > 70 ? 3 : s > 65 ? 2 : 1;
  G.T[t].stil = 'dengeli'; G.T[t].pres = 'orta'; }
const strength = t => avg(squad(t).map(p => p.p).sort((a, b) => b - a).slice(0, 14));

function startSeason() {
  const ids = CLUBS.map((_, i) => i).sort(() => rnd() - .5), n = 12, half = []; G.week = 0; G.res = []; G.form = []; G.log = []; G.news = [];
  for (let r = 0; r < n - 1; r++) { const w = [];
    for (let i = 0; i < n / 2; i++) { const a = ids[i], b = ids[n - 1 - i]; w.push((r + i) % 2 ? [a, b] : [b, a]); }
    half.push(w); ids.splice(1, 0, ids.pop()); }
  G.fix = half.concat(half.map(w => w.map(([a, b]) => [b, a])));
  setTarget();
  Object.values(G.P).forEach(p => Object.assign(p, { g: 0, as: 0, gp: 0, y: 0, sus: 0, inj: 0, c: 100 }));
  fillMarket(); }
function setTarget() {
  const r = CLUBS.map((_, t) => strength(t)).filter(x => x > strength(G.me)).length + 1;
  G.goal = r <= 1 ? 1 : r <= 3 ? 3 : r <= 6 ? 6 : r <= 9 ? 9 : r <= 10 ? 10 : 11;
  G.spons = Math.round((sum(squad(G.me).map(mwage)) * .7 + .05) * 100) / 100; }
const goalText = () => G.goal === 1 ? 'Şampiyon ol' : 'İlk ' + G.goal + ' içinde bitir';

// --- Kadro ---
function assign(pool, sl) { const left = [...pool], xi = [];
  for (const s of sl) { let b = null, be = -1; for (const p of left) { const e = eff(p, s.pos); if (e > be) { be = e; b = p; } }
    xi.push(b ? b.id : null); if (b) left.splice(left.indexOf(b), 1); }
  return xi; }
function autoXI(t) { const T = G.T[t]; T.xi = assign(squad(t).filter(usable), slots(T.f)); }
function setForm(t, f) { const T = G.T[t], old = T.xi.map(i => G.P[i]).filter(Boolean); T.f = f; T.xi = assign(old, slots(f)); fixXI(t); }
function fixXI(t) { // sakat, cezalı ya da ayrılan oyuncuların yerini doldurur
  const T = G.T[t], sl = slots(T.f); let n = 0;
  T.xi = T.xi.map(i => G.P[i] && G.P[i].t === t && usable(G.P[i]) ? i : null);
  sl.forEach((s, k) => { if (T.xi[k]) return; const c = squad(t).filter(p => usable(p) && !T.xi.includes(p.id)).sort((a, b) => eff(b, s.pos) - eff(a, s.pos))[0]; if (c) { T.xi[k] = c.id; n++; } });
  return n; }

// --- Maç ---
function newMatch(h, a) {
  const side = t => { const T = G.T[t]; if (t !== G.me) autoXI(t); else fixXI(t);
    const xi = [...T.xi], rest = squad(t).filter(p => usable(p) && !xi.includes(p.id)).sort((x, y) => y.p - x.p), gk = rest.find(p => p.pos === 'K');
    return { t, f: T.f, stil: T.stil, pres: T.pres, xi, sl: slots(T.f), bench: [gk, ...rest.filter(p => p !== gk)].filter(Boolean).slice(0, 8).map(p => p.id), subs: 0, gol: 0, sut: 0, isa: 0, top: 0, y: {}, played: new Set(xi) }; };
  return { S: [side(h), side(a)], min: 0, ev: [], need: false }; }
function rates(s) { const l = s.xi.map((id, i) => id ? [s.sl[i].pos, eff(G.P[id], s.sl[i].pos)] : null).filter(Boolean);
  const w = k => { let a = 0, b = 0; for (const [p, e] of l) { a += e * k[p]; b += k[p]; } return b ? a / b : 30; }, n = q => l.filter(x => x[0] === q).length, miss = .93 ** (11 - l.length);
  return { A: w({ K: 0, D: .1, O: .5, F: 1 }) * (1 + .035 * (n('F') - 2) + .012 * (n('O') - 4)) * miss, M: w({ K: 0, D: .3, O: 1, F: .3 }) * (1 + .05 * (n('O') - 4)) * miss * PRES[s.pres][1], D: w({ K: 1.6, D: 1, O: .35, F: 0 }) * (1 + .03 * (n('D') - 4)) * miss }; }
const who = (s, k, not) => { const l = s.xi.map((id, i) => [id, i]).filter(([id]) => id && id !== not); if (!l.length) return null;
  const w = l.map(([id, i]) => k[s.sl[i].pos] * (G.P[id].p / 65) ** 2); let r = rnd() * sum(w); for (let j = 0; j < l.length; j++) if ((r -= w[j]) <= 0) return l[j][0]; return l[l.length - 1][0]; };
function doSub(M, k, out, inn) { const s = M.S[k], i = s.xi.indexOf(out), b = s.bench.indexOf(inn); if (i < 0 || b < 0 || s.subs >= 5) return false;
  s.xi[i] = inn; s.bench.splice(b, 1); s.subs++; s.played.add(inn); M.ev.push({ m: M.min, k, tip: 'deg', a: inn, b: out }); return true; }
function autoSub(M, k, out) { const s = M.S[k], i = s.xi.indexOf(out), pos = s.sl[i].pos, c = s.bench.map(x => G.P[x]).sort((a, b) => eff(b, pos) - eff(a, pos))[0];
  return !!c && fit(c, pos) > .4 && doSub(M, k, out, c.id); }
// Bir dakikayı oynatır. auto: oyuncunun takımını da bilgisayar yönetir (hızlı bitirme)
function minute(M, auto) {
  M.min++; const [H, A] = M.S, r = [rates(H), rates(A)]; let out = null;
  M.S.forEach((s, k) => { const mine = s.t === G.me && !auto, d = s.gol - M.S[1 - k].gol;
    s.xi.forEach((id, i) => { if (id && i) { const p = G.P[id]; p.c = Math.max(20, p.c - .29 * PRES[s.pres][2] * (p.a > 31 ? 1.15 : 1)); } });
    if (s.t !== G.me) s.stil = M.min > 70 && d < 0 ? 'hucum' : M.min > 80 && d > 0 ? 'savunma' : s.stil;
    if (!mine && [60, 70, 78].includes(M.min)) { const l = s.xi.slice(1).filter(Boolean).sort((a, b) => G.P[a].c - G.P[b].c)[0]; if (l) autoSub(M, k, l); } });
  const mh = r[0].M ** 3 * 1.12, k = rnd() < mh / (mh + r[1].M ** 3) ? 0 : 1, s = M.S[k], o = M.S[1 - k]; s.top++;
  const q = clamp(r[k].A / r[1 - k].D, .5, 2) ** 1.5 * (k ? .95 : 1.05);
  if (rnd() < .25 * q * STIL[s.stil][1] * STIL[o.stil][2]) { s.sut++;
    const a = who(s, { K: 0, D: .25, O: 1, F: 2.4 }), z = rnd(), g = .115 * q; let res = z < g ? 'gol' : z < g + .3 ? 'kurtar' : z < g + .34 ? 'direk' : 'dis';
    if (res === 'gol' || res === 'kurtar') s.isa++;
    const as = rnd() < .75 ? who(s, { K: .03, D: .5, O: 1.6, F: 1 }, a) : null;
    if (res === 'gol') { s.gol++; G.P[a].g++; if (as) G.P[as].as++; }
    out = { m: M.min, k, tip: 'sut', res, a, b: as, kl: o.xi[0], sk: [H.gol, A.gol] }; M.ev.push(out);
  } else if (rnd() < .04) { const f = 1 - k, x = M.S[f], a = who(x, { K: .05, D: 1.4, O: 1, F: .5 }); if (a) { const red = rnd() < .03 || x.y[a]; x.y[a] = 1; G.P[a].y++;
      out = { m: M.min, k: f, tip: red ? 'kirmizi' : 'sari', a }; M.ev.push(out);
      if (red) { x.xi[x.xi.indexOf(a)] = null; G.P[a].sus = 2; } else if (G.P[a].y % 4 === 0) G.P[a].sus = 2; } }
  else if (rnd() < .0035) { const a = who(s, { K: .2, D: 1, O: 1, F: 1 }); if (a) { G.P[a].inj = ri(2, 7); out = { m: M.min, k, tip: 'sakat', a }; M.ev.push(out);
      if (s.t === G.me && !auto && s.subs < 5 && s.bench.length) M.need = a; else if (!autoSub(M, k, a)) s.xi[s.xi.indexOf(a)] = null; } }
  return { poss: k, ev: out }; }

// --- Hafta sonu ---
function table() { const t = CLUBS.map((_, i) => ({ t: i, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 }));
  G.res.forEach(w => w.forEach(([h, a, x, y]) => { for (const [i, f, c] of [[h, x, y], [a, y, x]]) { const r = t[i]; r.o++; r.a += f; r.y += c; if (f > c) { r.g++; r.p += 3; } else if (f === c) { r.b++; r.p++; } else r.m++; } }));
  return t.sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || a.t - b.t); }
const news = (x, bad) => { G.news.unshift({ x, bad, y: G.year, w: Math.max(1, G.week) }); G.news.length = Math.min(G.news.length, 14); };
const money = (x, v) => { G.cash += v; G.log.unshift({ x, v, w: G.week }); G.log.length = Math.min(G.log.length, 40); };

function endWeek(M) {
  const res = [], me = G.me, W = G.week, cond0 = {}, all = [M];
  for (const [h, a] of G.fix[W]) { if (h === me || a === me) { res.push([h, a, M.S[0].gol, M.S[1].gol]); continue; }
    const m = newMatch(h, a); while (m.min < 90) minute(m, true); all.push(m); res.push([h, a, m.S[0].gol, m.S[1].gol]); }
  const k = M.S[0].t === me ? 0 : 1, mine = M.S[k], opp = M.S[1 - k], R = Math.sign(mine.gol - opp.gol), diff = strength(me) - strength(opp.t) + (k ? -2 : 2);
  const before = G.conf; G.conf = clamp(G.conf + ((R + 1) / 2 - 1 / (1 + 10 ** (-diff / 18))) * 13, 0, 100);
  G.form.push(R); G.res.push(res);
  const played = new Set(); all.forEach(m => m.S.forEach((s, i) => { const r = Math.sign(s.gol - m.S[1 - i].gol);
    squad(s.t).forEach(p => { const pl = s.played.has(p.id); if (pl) { p.gp++; played.add(p.id); }
      p.m = clamp(p.m + r * 4 + (pl ? 2 : p.p > strength(s.t) ? -3 : 0) + (62 - p.m) * .1 - (unhappy(p) ? 3 : 0), 10, 100); }); }));
  // iyileşme ve gelişim
  Object.values(G.P).forEach(p => { const my = p.t === me, an = my ? G.ant : 'dengeli';
    p.c = Math.min(100, p.c + (100 - p.c) * (an === 'kondisyon' ? .72 : .55) + 6 - Math.max(0, p.a - 30) * .6);
    if (p.inj && --p.inj === 0 && my) news(p.n + ' iyileşti, takımla çalışmaya başladı.');
    if (p.sus) p.sus--;
    const grp = an === 'hucum' && (p.pos === 'F' || p.pos === 'O') || an === 'savunma' && (p.pos === 'D' || p.pos === 'K') || an === 'genc' && p.a < 23;
    const up = (p.a < 24 ? .1 : p.a < 29 ? .035 : 0) * (played.has(p.id) ? 1.5 : .7) * (grp ? 1.8 : an === 'dengeli' ? 1.1 : .7);
    if (p.p < p.pot) p.p = Math.min(p.pot, p.p + up * rnd() * 2); else if (grp && p.a < 31 && p.p < 90) p.p += .015;
    if (p.a > 31) p.p -= .03 * (p.a - 31); });
  // para
  if (k === 0) { const pos = table().findIndex(r => r.t === me), fill = clamp(.88 - pos * .035 + (G.conf - 60) / 400, .4, 1); G.att = Math.round(G.cap * fill); money('Bilet geliri (' + G.att.toLocaleString('tr-TR') + ' seyirci)', G.att * 18 / 1e6); }
  money('Sponsor ödemesi', G.spons); money('Haftalık maaşlar', -sum(squad(me).map(wage)));
  G.week++;
  mine.xi.concat(squad(me).map(p => p.id)).filter((x, i, a) => a.indexOf(x) === i).forEach(id => { const p = G.P[id]; if (p && p.inj && M.ev.some(e => e.tip === 'sakat' && e.a === id)) news(p.n + ' sakatlandı, ' + p.inj + ' hafta yok.', 1); else if (p && p.sus && M.ev.some(e => e.a === id && (e.tip === 'sari' || e.tip === 'kirmizi'))) news(p.n + ' cezalı, bir maç yok.', 1); });
  fixXI(me); makeOffers(); fillMarket();
  if (G.week === 11 && squad(me).length < 28) { const y = youth(); news('Altyapıdan ' + y.n + ' (' + PN[y.pos].toLowerCase() + ', ' + y.a + ' yaş) A takıma katıldı.'); }
  if (G.week === 11 || G.week === 18) { const n = expiring().length; if (n) news(n + ' oyuncunun sözleşmesi sezon sonunda bitiyor.', 1); }
  if (G.cash < 0) { G.conf = Math.max(0, G.conf - 4); news('Kasa ekside. Yönetim oyuncu satmanı istiyor.', 1); }
  return { res, dc: Math.round(G.conf - before), fired: G.conf < 8 }; }

function youth() { const p = newP(G.me, pick(['K', 'D', 'D', 'O', 'O', 'F']), 50 + G.acad * 2.5, ri(16, 18)); p.pot = clamp(p.p + 8 + rnd() * (10 + G.acad * 4), p.p, 94); p.until = G.year + 2; return p; }
function endSeason() {
  const tb = table(), pos = tb.findIndex(r => r.t === G.me) + 1, prize = Math.round((9 - (pos - 1) * .65) * 10) / 10, ok = pos <= G.goal;
  const all = Object.values(G.P), kral = all.slice().sort((a, b) => b.g - a.g || a.gp - b.gp)[0];
  const h = { y: G.year, t: G.me, pos, ch: tb[0].t, goal: G.goal, ok, prize, kral: kral.n, kg: kral.g, kt: kral.t }; G.hist.unshift(h); G.cash += prize;
  const conf = clamp(G.conf + (ok ? 18 : -10 - (pos - G.goal) * 5), 0, 100); h.fired = conf < 8; h.left = []; h.gone = [];
  all.forEach(p => { p.a++; if (p.a > 35 || p.a > 33 && rnd() < .4) { if (p.t === G.me) h.left.push(p.n); delete G.P[p.id]; } });
  Object.values(G.P).forEach(p => { if (p.t < 0 || p.until > G.year) return; // sözleşmesi biten: rakipler çoğunu yeniler
    if (p.t !== G.me && rnd() < .8) { contract(p, ri(1, 4)); return; }
    if (p.t === G.me) h.gone.push(p.n); p.t = -1; p.until = 0; p.lst = 0; });
  Object.values(G.P).filter(p => p.t < 0).sort((a, b) => b.p - a.p).slice(30).forEach(p => delete G.P[p.id]);
  CLUBS.forEach((c, t) => { if (t === G.me) return; // rakipler kadrosunu tamamlar
    for (const [q, n] of [['K', 2], ['D', 7], ['O', 7], ['F', 4]]) while (squad(t).filter(p => p.pos === q).length < n) newP(t, q, c.s + 1, ri(18, 27));
    const drift = (c.s - strength(t)) * .35; squad(t).forEach(p => p.p = clamp(p.p + drift, 40, 92)); });
  G.year++;
  h.y1 = squad(G.me).length > 26 ? [] : [youth(), youth()].map(p => p.n);
  while (squad(G.me).length < 16) youth();
  if (!squad(G.me).some(p => p.pos === 'K')) newP(G.me, 'K', CLUBS[G.me].s - 5, 22);
  G.offers = []; G.market = []; startSeason(); G.conf = conf; G.T.forEach((_, t) => autoXI(t)); return h; }

// --- Transfer ---
function fillMarket() {
  G.market = G.market.filter(m => G.P[m.id] && G.P[m.id].t !== G.me && (m.fee || rnd() > .3));
  const me = strength(G.me); let i = 0;
  while (G.market.length < 16 && i++ < 300) { const free = rnd() < .25; let p;
    if (free) { const old = Object.values(G.P).filter(p => p.t === -1); if (old.length > 5) p = pick(old); else p = newP(-1, pick(['K', 'D', 'O', 'F']), me - 3, ri(22, 33)); }
    else { p = pick(Object.values(G.P)); if (p.t < 0 || p.t === G.me || squad(p.t).length < 17 || Math.abs(p.p - me) > 11 || p.pos === 'K' && squad(p.t).filter(x => x.pos === 'K').length < 2) continue; }
    if (G.market.some(m => m.id === p.id)) continue;
    const ask = p.t < 0 ? Math.max(.05, value(p) * .15) : value(p) * (1.05 + rnd() * .4); G.market.push({ id: p.id, ask: Math.round(ask * 20) / 20 || .05, min: .82 + rnd() * .16, tr: 3 }); } }
function bid(id, v) { const m = G.market.find(m => m.id === id), p = m && G.P[id]; if (!p) return ['yok', 'Bu oyuncu artık satılık değil.'];
  if (v > G.cash) return ['yok', 'Kasada bu kadar para yok.'];
  if (squad(G.me).length >= 28) return ['yok', 'Kadron dolu (28). Önce oyuncu sat.'];
  if (p.p > strength(G.me) + 9) return ['yok', p.n + ' kulübünün seviyesini yeterli bulmadı.'];
  if (v < m.ask * m.min - .001) { if (--m.tr <= 0) { G.market.splice(G.market.indexOf(m), 1); return ['bitti', 'Görüşmeler kesildi. Kulübü teklifleri düşük buldu.']; } return ['ret', 'Teklif reddedildi. ' + (v < m.ask * .8 ? 'Beklentinin çok altında.' : 'Biraz daha yükselmen gerekiyor.') + ' Kalan hak: ' + m.tr]; }
  m.fee = v; return ['anlasti', p.t < 0 ? 'İmza bedelinde anlaştınız. Sıra maaşta.' : 'Kulüpler anlaştı. Sıra oyuncunun sözleşmesinde.']; }
function join(p, m) { const v = m.fee, from = p.t; money('Transfer: ' + p.n, -v); p.t = G.me; p.m = 75; G.market.splice(G.market.indexOf(m), 1);
  if (from >= 0) { G.T[from].xi = []; newP(from, p.pos, p.p - 3, ri(19, 26)); } news(p.n + ' takıma katıldı.'); }

// --- Sözleşme görüşmesi ---
const now = () => G.year * HAFTA + G.week, expiring = () => squad(G.me).filter(p => p.until <= G.year), unhappy = p => p.t === G.me && p.w < mwage(p) * .7;
// Oyuncunun y sezonluk uzatma için istediği maaş
function demand(p, y) {
  const len = p.a < 24 ? 1 + .05 * (y - 1) : p.a > 30 ? 1.1 - .06 * (y - 1) : 1.02 - .01 * y;
  let d = mwage(p) * len * (1 + Math.max(0, p.pot - p.p) * .008) * (1 + clamp(60 - p.m, -30, 40) / 250) * (1 + Math.max(0, p.p - strength(G.me) - 3) * .03);
  if (p.t === G.me && p.a < 31) d = Math.max(d, p.w * .95); return d * 1.1; }
const talk = p => p.tk || (p.tk = { tr: 3, r: .84 + rnd() * .1 });
const blocked = p => p.no > now() ? p.no - now() : 0;
function propose(id, y, w) { const p = G.P[id], m = G.market.find(m => m.id === id && m.fee); if (!p || p.t !== G.me && !m) return ['yok', 'Bu oyuncuyla görüşemezsin.'];
  if (blocked(p)) return ['yok', 'Oyuncu ' + blocked(p) + ' hafta görüşmek istemiyor.'];
  if (m && m.fee > G.cash) return ['yok', 'Kasada anlaşılan bedel kadar para kalmadı.'];
  if (m && squad(G.me).length >= 28) return ['yok', 'Kadron dolu (28). Önce oyuncu sat.'];
  const t = talk(p), d = demand(p, y);
  if (w < d * t.r) { if (--t.tr <= 0) { delete p.tk; p.no = now() + 6; if (m) G.market.splice(G.market.indexOf(m), 1); else p.m = Math.max(10, p.m - 8); return ['bitti', p.n + ' masadan kalktı. ' + (m ? 'Transfer gerçekleşmedi.' : '6 hafta boyunca yeniden görüşmeyecek.')]; }
    return ['ret', (w < d * .75 ? 'Oyuncu teklifi çok düşük buldu.' : 'Oyuncu biraz daha istiyor.') + ' Kalan hak: ' + t.tr]; }
  if (m) join(p, m); else { p.m = Math.min(100, p.m + 8); news(p.n + ' sözleşmesini uzattı.'); }
  delete p.tk; delete p.no; p.w = w; p.until = G.year + y; return ['ok', p.n + (m ? ' artık senin oyuncun. ' : ' imzaladı. ') + 'Sözleşme ' + p.until + '. sezonun sonuna kadar.']; }
// Serbest bırakma tazminatı: kalan maaşların yüzde 40'ı
const severance = p => p.w * (Math.max(0, p.until - G.year) * HAFTA + HAFTA - G.week) * .4;
function makeOffers() {
  G.offers = G.offers.filter(o => G.P[o.id] && G.P[o.id].t === G.me && o.until > G.week);
  squad(G.me).forEach(p => { if (G.offers.length > 5 || G.offers.some(o => o.id === p.id) || rnd() > (p.lst ? .5 : .018)) return;
    const c = CLUBS.map((_, t) => t).filter(t => t !== G.me && Math.abs(strength(t) - p.p) < 13); if (!c.length) return;
    G.offers.push({ id: p.id, t: pick(c), v: Math.max(.05, Math.round(value(p) * (p.lst ? .75 + rnd() * .4 : .95 + rnd() * .5) * 20) / 20), until: G.week + 2 }); }); }
function sell(o) { const p = G.P[o.id], left = squad(G.me).filter(x => x.id !== p.id);
  if (left.length < 15) return 'Kadroda en az 15 oyuncu kalmalı.'; if (p.pos === 'K' && !left.some(x => x.pos === 'K')) return 'Başka kalecin yok. Önce kaleci al.';
  money('Satış: ' + p.n, o.v); p.t = o.t; p.lst = 0; delete p.tk; delete p.no; contract(p, 3); G.offers = G.offers.filter(x => x.id !== p.id); G.T[G.me].xi = G.T[G.me].xi.map(i => i === p.id ? null : i); fixXI(G.me); news(p.n + ', ' + CLUBS[o.t].n + ' kulübüne satıldı.'); return ''; }
function haggle(o) { if (o.h) return false; o.h = 1; if (rnd() < .55) { o.v = Math.round(o.v * (1.08 + rnd() * .12) * 20) / 20; return true; } G.offers.splice(G.offers.indexOf(o), 1); return false; }
const capCost = () => Math.round((2 + G.cap / 9000) * 10) / 10, acadCost = () => G.acad * 2.5;
