// Senaryo ölçer: iki takımı istenen güç, taktik ve kondisyona getirip çok sayıda maç oynatır, ortalamaları verir.
const kos = require('./yukle.js')(undefined, +process.env.TOHUM || 1907);
kos(`globalThis.OLC = (() => { newGame(500, null, 2); const ids = act(), A = ids[0], B = ids[1], ALAN = ['gol','xg','sut','isa','bs','blo','ps','pi','kor','faul','ofs','tac','mud','kart','orta'];
  // B takımı A'nın kopyasıdır: fark yalnızca verilen koşullardan doğar
  const kopya = squad(A); squad(B).forEach(p => delete G.P[p.id]); kopya.forEach(p => { const q = { ...p, id: ++G.nid, t: B }; OZC.set(q, sapma(p)); G.P[q.id] = q; }); const sira = l => l.slice().sort((a, b) => a.n < b.n ? -1 : 1), asil = sira(kopya).map(p => p.p - avg(kopya.map(q => q.p)));
  const hazir = (t, ort, kon, mor, oz) => { sira(squad(t)).forEach((p, i) => { p.p = clamp(ort + asil[i], 20, 95); p.c = kon; p.m = mor; p.inj = p.sus = 0; p.y = 0; p.fr = 6.6; p.ozEk = oz; }); };
  // a, b: { guc, kon, mor, plan, tak: {...}, f: diziliş }
  return (n, a, b, tohum0 = 1, tarafsiz) => { const T = { A: {}, B: {}, W: [0, 0, 0], fark: {}, top: 0, buyuk: 0, sifir: 0, ayni: 0, kc: [0, 0], pu: [0, 0], skor: {}, maclar: [] };
    for (let i = 0; i < n; i++) { [[A, a], [B, b]].forEach(([t, x]) => { hazir(t, x.guc ?? 65, x.kon ?? 100, x.mor ?? 65, x.oz); G.s[t] = x.guc ?? 65; tac(t).f = x.f || '4-4-2'; tac(t).son = null; });
      const ters = i % 2, M = newMatch(ters ? B : A, ters ? A : B, tohum0 * 100003 + i * 7919); if (tarafsiz !== 0) M.nt = true; M.S.forEach(s => s.ilk.concat(s.bench).forEach(id => { const e = G.P[id].ozEk; if (e) { Mac.taban(M, id); for (const k in e) M.oz[id][k] += e[k]; } })); const sa = M.S[ters ? 1 : 0], sb = M.S[ters ? 0 : 1];
      [[sa, a], [sb, b]].forEach(([s, x]) => { if (x.plan || x.tak) { Mac.planUygula(s, x.plan || 'denge'); Object.assign(s, x.tak); s.plan = x.plan || 'denge'; if (!x.sert) s.sert = (x.tak || {}).sert || 'normal'; } });
      while (M.min < 90) { minute(M, true); [[sa, a], [sb, b]].forEach(([s, x]) => { if (x.plan || x.tak) { Mac.planUygula(s, x.plan || 'denge'); Object.assign(s, x.tak); } }); }
      ALAN.forEach(k => { T.A[k] = (T.A[k] || 0) + sa[k] / n; T.B[k] = (T.B[k] || 0) + sb[k] / n; }); const tp = sa.top / (sa.top + sb.top); T.top += tp / n; T.maclar.push([sa.gol, sb.gol, sa.sut + sb.sut, Math.round(tp * 1000), sa.isa - sa.gol, sb.isa - sb.gol]);
      T.W[sa.gol > sb.gol ? 0 : sa.gol === sb.gol ? 1 : 2] += 1 / n; const g = sa.gol + sb.gol; if (g > 8) T.buyuk++; if (!g) T.sifir++; T.skor[sa.gol + '-' + sb.gol] = (T.skor[sa.gol + '-' + sb.gol] || 0) + 1;
      [sa, sb].forEach((s, j) => { T.kc[j] += avg(s.ilk.slice(1).map(id => G.P[id].c)) / n; T.pu[j] += avg(s.ilk.map(id => puan(M, M.S.indexOf(s), id))) / n; }); }
    return T; }; })();`);
module.exports = { olc: kos('globalThis.OLC'), kos };
