// Maç motoru: maç, birbirine bağlı eylemlerden oluşur (pas, sürüş, ara pası, orta, şut, müdahale...).
// Her eylemde topu taşıyan oyuncu; yerine, rolüne, özelliklerine, yorgunluğuna, baskıya ve takım taktiğine göre karar verir.
// Ekrana dokunmaz. Oynanan zincir M.ak içinde durur, görüntü (arayuz.js) aynı zinciri canlandırır.
// Rastgelelik maçın tohumundan (M.tohum) gelir: aynı tohum, kadro ve taktik aynı maçı verir.
// Yerler metredir; motor her takımı kendi hücum yönünde (0 kendi kalesi, 105 rakip kale) düşünür.
const Mac = (() => {
  const uz = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lj = z => 1 / (1 + Math.exp(-z)), kar = (a, b, t) => a + (b - a) * t;
  function tohumla(s) { let h = s >>> 0; return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // --- Roller: dizilişteki yerden çıkar ---
  const ROLAD = { K: 'Kaleci', STP: 'Stoper', BEK: 'Bek', DOS: 'Ön libero', MO: 'Merkez orta saha', KNT: 'Kanat', OFS: 'Ofansif orta saha', KF: 'Kanat forvet', SF: 'Santrfor' };
  function rolBul(sl) { const n = p => sl.filter(z => z.pos === p).length, nD = n('D'), nF = n('F'); return sl.map(z => { const yan = Math.abs(z.y - .5), l = sl.filter(q => q.pos === z.pos && Math.abs(q.x - z.x) < .06).length; if (z.pos === 'K') return 'K'; if (z.pos === 'D') return nD > 3 && yan > .25 ? 'BEK' : 'STP'; if (z.pos === 'F') return nF > 2 && yan > .25 ? 'KF' : 'SF'; if (yan > .3 && !(l === 3 && z.x < .58)) return 'KNT'; return z.x > .58 ? 'OFS' : z.x < .46 ? 'DOS' : 'MO'; }); }
  const roller = s => s.rl && s.rlf === s.sl ? s.rl : (s.rlf = s.sl, s.rl = rolBul(s.sl));

  // --- Dizilme: topun yerine ve taktiğe göre on bir oyuncunun yeri (kendi hücum yönünde) ---
  const HX = { STP: [27, .42], BEK: [33, .62], DOS: [40, .55], MO: [48, .6], KNT: [57, .62], OFS: [62, .58], KF: [69, .52], SF: [74, .48] }, SX = { STP: 0, BEK: .08, DOS: .8, MO: 1.15, KNT: 1.2, OFS: 1.8, KF: 1.9, SF: 2.5 };
  const eS = { savunma: -4, dengeli: 0, hucum: 4 }, eB = { derin: -8, orta: 0, on: 8 }, eC = { geride: -3.5, normal: 0, onde: 6 }, eK = { siki: 9.5, normal: 12, acik: 15 }, eG = { dar: .78, normal: 1, genis: 1.14 };
  const savHat = (s, bx) => Math.min(clamp(8 + bx * .4 + eB[s.blok] * .5 * Math.min(1, bx / 40) + eC[s.cizgi] * Math.min(1, bx / 50) + eS[s.stil] * .5, 6, 56), Math.max(4.5, bx - 1));
  // topta: takım topa sahip mi; cz: rakibin son savunmacısının çizgisi (ofsayt)
  function yer(s, i, bx, by, topta, cz, hat) { const z = s.sl[i], r = roller(s)[i], y0 = (z.y - .5) * 68; if (r === 'K') return topta ? [5 + bx * .13, 34 + (by - 34) * .1] : [clamp(1.6 + bx * .1 + eC[s.cizgi] * .5 * Math.min(1, bx / 60), 1.4, 17), 34 + (by - 34) * .16 * Math.min(1, 22 / Math.max(8, bx))];
    const dar = (r === 'STP' && Math.abs(y0) > 20) || r === 'MO' && Math.abs(y0) > 20 ? .55 : 1;
    if (topta) { const [a, b] = HX[r], st = eS[s.stil] + (s.ruh || 0) * 3; let x = a + (bx - 50) * b + st * (r === 'STP' ? .5 : 1) + (r === 'BEK' ? (s.yon === 'kanat' ? 3 : 0) + (s.risk === 'cok' ? 3 : s.risk === 'az' ? -5 : 0) : 0), y = 34 + y0 * dar * eG[s.gen] + (by - 34) * .16;
      if (r === 'STP') x = Math.min(x, 57); if ((r === 'KNT' || r === 'KF') && s.yon === 'merkez') y = 34 + (y - 34) * .72;
      if (bx > 74) { const k = clamp((bx - 74) / 12, 0, 1), uzak = (y0 > 0) !== (by > 34); if (r === 'SF') { x = kar(x, 95, k); y = kar(y, 34 + (Math.abs(y0) > 4 ? Math.sign(y0) * 5.5 : (by > 34 ? -2 : 2)), k); } else if (r === 'KF' || r === 'KNT') { if (uzak) { x = kar(x, 93, k); y = kar(y, 34 + Math.sign(y0) * 8.5, k); } } else if (r === 'OFS') { x = kar(x, 88, k); y = kar(y, 34 + (by - 34) * .2, k); } else if (r === 'MO') x = Math.min(x, 83); }
      if (r !== 'STP' && r !== 'BEK' && cz != null) x = Math.min(x, Math.max(cz - .5, bx)); return [clamp(x, 3, 102), clamp(y, 2, 66)]; }
    const h = hat ?? savHat(s, bx), g = eK[s.komp], en = { siki: .64, normal: .74, acik: .86 }[s.komp]; let x = h + g * SX[r], y = 34 + y0 * dar * en + (by - 34) * (r === 'SF' ? .3 : .44); if (r !== 'SF' && r !== 'KF') x = Math.min(x, Math.max(bx + 4, h + g * .5)); return [clamp(x, 3.5, 88), clamp(y, 2.5, 65.5)]; }

  // --- Özellikler: bütün maç hesapları buradan okur ---
  const FIZ = { hiz: 1, ivm: 1, day: 1, kuv: 1, cev: 1 }, HUC = { sut: 1, bit: 1, top: 1, dur: 1 }, SAV = { kap: 1, mar: 1, yer: 1, ref: 1, tut: 1, cik: 1, hav: 1 };
  // Karşılaştırma maçın kendi düzeyinde yapılır (kay): alt ligde de futbol futbola benzer, güç farkı aynen kalır
  const taban = (M, id) => M.oz[id] || (M.oz[id] = (() => { const p = G.P[id], d = ozellik(p).d, v = {}; for (const k in d) v[k] = d[k][0]; for (const k in OZ) v[k] ??= Math.max(8, p.p - 22); if (p.pos !== 'K') for (const k in OZK) v[k] ??= 12; { const kay = M.kay ??= (() => { const l = M.S.flatMap(s => s.ilk).map(i => G.P[i]).filter(Boolean); return l.length ? 62 - avg(l.map(p => p.p)) : 0; })() * .85; for (const k in v) v[k] = clamp(v[k] + kay, 4, 104); } v.gun = 1 + (M.r() + M.r() - 1) * .075; return v; })());
  // Yorgunluğun payı: 100 dinç. Fizik daha çok, teknik ve karar daha az düşer
  const yorgun = c => { const y = clamp((100 - c) / 70, 0, 1); return [1 - .32 * y ** 1.3, 1 - .16 * y ** 1.5]; };
  // Üç dakikada bir ve kadro, diziliş ya da destek değişince yenilenir
  function hal(M, k) { const s = M.S[k], h = s.hal, im = s.xi.join() + s.f + (s.bo ? s.bo.t + '/' + s.bo.A : ''); if (h && h.im === im && M.min - h.m < 3) return h.V; const V = halYeni(M, k); s.hal = { im, m: M.min, V }; return V; }
  // Seyrek kullanılan son vuruş, duran top ve karar özelliklerinde oyuncunun kendi ortalamasından sapması ayrıca sayılır:
  // iyi bitirici ile aynı güçte ama kötü bitirici belli olur, takımlar arası güç farkı büyümez
  const SAP = { sut: 2.6, bit: 1.9, sog: 1.7, kar: 1.8, dur: 3, kaf: .6, ref: 1.6 };
  const ETKI = .34; // farkların tek eyleme payı; yüzlerce eylemde üst üste biner
  function halYeni(M, k) { const s = M.S[k], B = s.bo || { A: 1, M: 1, D: 1 }, n = s.xi.filter(Boolean).length; return s.xi.map((id, i) => { if (!id || !G.P[id]) return null; const p = G.P[id], t = taban(M, id), [f, z] = yorgun(p.c), o = fit(p, s.sl[i].pos) ** .8 * t.gun * (1 + (p.m - 62) / 850) * (1 + clamp((p.fr ?? 6.6) - 6.6, -1.5, 1.5) * .013) * (1 + (s.uy - 75) / 800) * (M.nt || k ? 1 : 1.04) * (1 - (11 - n) * .012) * s.gunT, v = { id, i }, or = t.ort ??= avg(Object.keys(p.pos === 'K' ? OZK : OZ).map(q => t[q]));
    for (const q in t) if (q !== 'gun' && q !== 'ort') v[q] = (SAP[q] ? clamp(t[q] - or, -30, 30) * SAP[q] * ETKI : 0) + 62 + (t[q] * o * (FIZ[q] ? f : z) * (HUC[q] ? B.A : SAV[q] ? B.D : B.M) - 62) * ETKI; return v; }); }
  // Kaptan ve duran top görevlileri: tac(G.me).gor = { kap, pen, frk, kor } oyuncu kimlikleri. Boşsa ya da oyuncu sahada değilse seçim kendiliğinden olur
  const lider = p => Math.round(clamp(ozellik(p).d.sog[0] * .45 + (Math.min(34, p.a) - 17) * 2.2 + Math.min(3, p.j != null ? (now() - p.j) / 34 : 3) * 4, 1, 99));
  const gorId = (s, ad) => { const id = s.t === G.me && (tac(G.me).gor || {})[ad]; return id && s.xi.indexOf(id) > 0 ? id : 0; };
  function kaptan(s) { return gorId(s, 'kap') || s.xi.filter(id => G.P[id]).sort((a, b) => lider(G.P[b]) - lider(G.P[a]))[0] || 0; }
  const kapEtki = p => p ? clamp(Math.round((lider(p) - 55) * .15), -4, 5) : 0;
  const gorevli = (s, ad, i) => { const id = gorId(s, ad); return id ? s.xi.indexOf(id) : i; };
  // Takım uyumu (0-100): birlikte geçen süre, moral, doğru mevki ve bozulmayan kadro
  function uyum(s) { const T = tac(s.t), son = new Set(T.son || []), l = s.xi.map((id, i) => [G.P[id], s.sl[i]]).filter(([p]) => p); if (!l.length) return 50; const u = l.map(([p, z]) => { const h = p.j != null ? clamp((now() - p.j) / 12, 0, 1) : 1; return 74 - 20 * (1 - h) + (p.m - 62) * .2 - (fit(p, z.pos) < 1 ? 12 : 0) + (son.has(p.id) ? 9 : T.son ? -3 : 3); }); return Math.round(clamp(avg(u) + (s.t === G.me ? kapEtki(G.P[kaptan(s)]) : 0), 30, 99)); }

  // --- Bilgisayar takımlarının planı: kadro farkına ve kulübün alışkanlığına göre ---
  const PLAN = {
    denge: ['Dengeli', {}, 'Zayıf yanı da güçlü yanı da yok.'],
    sahip: ['Topa sahip ol', { pas: 'kisa', gec: 'yerles', sik: 'sik', tempo: 'normal', gen: 'genis', komp: 'siki', risk: 'az', blok: 'orta', cizgi: 'onde' }, 'Top sende kalır, rakip koşar. Az ama temiz pozisyon.'],
    kontra: ['Kontra atak', { gec: 'kontra', blok: 'derin', cizgi: 'geride', komp: 'siki', tempo: 'yuksek', risk: 'normal', pas: 'karma', stil: 'dengeli' }, 'Geride bekle, kapınca koş. Öne çıkan rakibe birebir.'],
    onde: ['Önde baskı', { pres: 'yuksek', blok: 'on', cizgi: 'onde', komp: 'siki', tempo: 'yuksek', gec: 'karma', stil: 'dengeli' }, 'Topu rakip sahada kap. Çok yorar, arkada boşluk bırakır.'],
    kapan: ['Kapan ve koru', { stil: 'savunma', blok: 'derin', cizgi: 'geride', komp: 'siki', pres: 'dusuk', tempo: 'dusuk', risk: 'az', gen: 'dar' }, 'Güçlü rakibe ve öne geçince. Az gol olur.'],
    kanat: ['Kanat oyunu', { yon: 'kanat', gen: 'genis', pas: 'karma', tempo: 'normal', sik: 'normal' }, 'Çizgiden in, ortala. Uzun santrfor ister.'],
    uzun: ['Uzun top', { pas: 'uzun', tempo: 'yuksek', sik: 'normal', gec: 'kontra', risk: 'cok' }, 'Orta sahayı atla. Prese karşı iyi, pas isabeti düşer.'],
    bastir: ['Hücuma yüklen', { stil: 'hucum', risk: 'cok', tempo: 'yuksek', blok: 'on', cizgi: 'onde', gen: 'genis', pres: 'yuksek' }, 'Herkes ileri. Gol de atarsın, gol de yersin.'] };
  function planSec(t, opp, r) { const d = G.s[t] - G.s[opp], l = d > 4 ? ['sahip', 'onde', 'kanat', 'denge', 'sahip'] : d < -4 ? ['kontra', 'kapan', 'uzun', 'kontra', 'denge'] : ['denge', 'kanat', 'onde', 'kontra', 'sahip', 'uzun', 'denge']; return l[Math.floor(r() * l.length)]; }
  const planUygula = (o, ad) => { for (const k in TAK) if (k !== 'sert') o[k] = PLAN[ad][1][k] || TAK[k][2]; return o; };
  const planAdi = o => Object.keys(PLAN).find(a => Object.keys(TAK).every(k => k === 'sert' || (PLAN[a][1][k] || TAK[k][2]) === o[k]));
  // Skor ve dakika: bütün takımlar biraz, bilgisayar takımları planıyla da tepki verir
  function gidisat(M, auto) { M.S.forEach((s, k) => { const d = s.gol - M.S[1 - k].gol, gec = clamp((M.min - 55) / 35, 0, 1), ben = s.t === G.me && !auto; s.ruh = (d < 0 ? Math.min(2, -d) * .6 : d > 0 ? -Math.min(2, d) * .4 : 0) * gec * (ben ? .5 : 1); if (ben) return;
    const f = M.min > 80 && d < 0 ? 'bastir' : M.min > 64 && d < 0 && s.plan === 'kapan' ? 'denge' : M.min > 78 && d === 1 ? 'kapan' : null; if (f && s.simdi !== f) { s.simdi = f; planUygula(s, f); M.yeniPlan = k; } }); }

  // --- Tehdit: topun o noktada olmasının gol değeri ---
  const kaleUz = (x, y) => uz(105 - x, y - 34);
  const tehdit = (x, y) => { const d = kaleUz(x, y); return .002 + .00011 * x + .34 * Math.exp(-d / 9.5) * (.35 + .65 * Math.max(0, 105 - x) / Math.max(1, d)); };
  // Şutun gol beklentisi: uzaklık, açı, baskı, kafa/ayak, savunmanın yerleşmemiş olması
  const golB = (x, y, pr, bos, kafa) => { const d = Math.max(2, kaleUz(x, y)), a = Math.max(.12, (105 - x) / d); return clamp(.475 * Math.exp(-d / 9.6) * a ** 1.1 * (1 - .5 * pr) * (1 + bos * .95) * (kafa ? .62 : 1), .008, .62); };

  const say = (s, id, k, v = 1) => { if (id) { const q = s.is[id] ||= { ps: 0, pi: 0, sut: 0, isa: 0, kp: 0, cal: 0, mud: 0, kes: 0, kay: 0, faul: 0, km: 0 }; q[k] += v; } };
  const mut = (k, x, y) => k ? [105 - x, 68 - y] : [x, y]; // takım yönünden sahaya
  function ekle(M, o) { if (M.yeniAk) { M.ak = []; M.yeniAk = 0; } const D = M.d, [x, y] = mut(D.k, D.x, D.y); M.ak.push({ k: D.k, i: D.i, x, y, ...(D.du ? { du: D.du } : null), ...o }); D.du = null; if (M.ak.length > 9) M.ak.shift(); return M.ak[M.ak.length - 1]; }
  // Topu yakalayan takım: geçiş başlar. acik: kaybeden takımın yerleşememe payı
  function kaptir(M, i, x, y) { const D = M.d, s = M.S[D.k], o = M.S[1 - D.k], ileri = clamp((x - 30) / 55, 0, 1), acik = clamp(ileri * (.5 + { az: -.14, normal: 0, cok: .16 }[s.risk] + eS[s.stil] * .05 + eC[s.cizgi] * .018 + { siki: -.03, normal: 0, acik: .04 }[s.komp] + (s.ruh || 0) * .12), 0, .85), k = { yerles: .66, karma: .75, kontra: .93 }[o.gec] * (o.blok === 'derin' ? 1.2 : 1), geri = { dusuk: 1.05, orta: 1, yuksek: .84 }[s.pres];
    M.d = { k: 1 - D.k, i, x: clamp(105 - x, 1, 104), y: clamp(68 - y, 1, 67), bos: clamp(acik * k * geri * .62, 0, .7), gec: acik * k * geri, fz: acik * k > .3 ? 'kontra' : 'oyun', n: 0, son: null }; }
  const enYakin = (l, x, y, not) => { let b = -1, m = 1e9; l.forEach((p, i) => { if (!p || !i && not) return; const d = uz(p[0] - x, p[1] - y); if (d < m) { m = d; b = i; } }); return [b, m]; };
  const secA = (r, l) => { let z = r() * sum(l.map(q => q.w)); for (const q of l) if ((z -= q.w) <= 0) return q; return l[l.length - 1]; };
  const biri = (M, V, f) => { const l = V.map((v, i) => v && { i, w: Math.max(0, f(v, i)) }).filter(q => q && q.w > 0); return l.length ? secA(M.r, l).i : 0; };

  function santra(M, k) { M.ak = M.ak.slice(); M.yeniAk = 1; const s = M.S[k], i = s.sl.findLastIndex((z, i) => s.xi[i]); M.d = { k, i: Math.max(1, i), x: 52.5, y: 34, bos: 0, gec: 0, fz: 'oyun', n: 0, son: null }; }
  // Duran topla başlama
  function basla(M, k, i, x, y, fz = 'oyun') { M.d = { k, i, x: clamp(x, 1, 104), y: clamp(y, 1, 67), bos: 0, gec: 0, fz, n: 0, son: null, du: fz === 'oyun' ? null : fz }; }
  const kaleVurusu = (M, k) => { basla(M, k, 0, 6, 34 + (M.r() < .5 ? -6 : 6)); };

  // --- Faul, kart, sakatlık ---
  function faul(M, V, j) { const D = M.d, r = M.r, k = D.k, s = M.S[k], o = M.S[1 - k], a = V[1 - k][j], kurban = V[k][D.i], sert = SERT[o.sert][1], ceza = D.x > 88.5 && Math.abs(D.y - 34) < 20.2; o.faul++; say(o, a.id, 'faul'); ver(o, a.id, -.05); ekle(M, { t: 'faul', ki: j }); let ev = null, sn = 24;
    const sarili = o.y[a.id], pk = clamp(.115 * sert ** .7 * (D.fz === 'kontra' ? 2 : 1) * (D.x > 70 ? 1.25 : 1) * (1.35 - a.kar / 140) * (sarili ? .42 : 1), .01, .6), kirm = r() < .0035 * sert * (D.bos > .4 && D.x > 70 ? 6 : 1);
    if (kirm || r() < pk) ev = kartVer(M, 1 - k, a.id, kirm); if (r() < .007 * sert ** .6 * (2 - kurban.kuv / 100)) return { ev: sakatla(M, k, kurban.id) || ev, sn: 60 };
    if (ceza) { M.d.fz = 'pen'; if (ev) return { ev, sn: 40 }; return penalti(M, V); }
    M.d.fz = D.x > 70 && Math.abs(D.y - 34) < 25 ? 'frikik' : 'oyun'; M.d.du = M.d.fz === 'frikik' ? 'frikik' : null; M.d.bos = 0; M.d.gec = 0; return { ev, sn, yan: { tip: 'faul', k: 1 - k, a: a.id } }; }
  function sakatla(M, k, id) { const s = M.S[k]; if (!id || M.sktl > 2) return null; M.sktl = (M.sktl || 0) + 1; G.P[id].inj = 2 + Math.floor(M.r() * 6); const e = { m: M.min, k, tip: 'sakat', a: id }; M.ev.push(e); if (s.t === G.me && !M.oto && s.subs < 5 && s.bench.length) M.need = id; else if (!autoSub(M, k, id)) s.xi[s.xi.indexOf(id)] = null; return e; }
  function penalti(M, V) { const k = M.d.k, i = gorevli(M.S[k], 'pen', biri(M, V[k], (v, i) => i ? Math.exp((v.bit + v.sog) / 14) : 0)), id = M.S[k].xi[i]; M.d.i = i; M.d.x = 94; M.d.y = 34; if (M.canli && !M.oto) { M.karar = kararSec(M, k, M.ben, { b: 'pen', a: id }); if (M.karar) return { dur: 1, sn: 60 }; } return { ev: sutCek(M, V, .76, { pt: 1 }), sn: 60, son: 1 }; }

  // --- Şut ---
  function sutCek(M, V, g, ek = {}) { const D = M.d, k = D.k, s = M.S[k], [sx, sy] = mut(k, D.x, D.y), b = D.son != null && D.son !== D.i ? s.xi[D.son] : null; ekle(M, { t: 'sut' }); const e = vurus(M, k, g, { a: s.xi[D.i], b, V, sx, sy, ...ek }); if (!e) { kaleVurusu(M, 1 - k); return null; }
    M.nb = clamp(M.nb + (k ? -.18 : .18), -1, 1); if (e.res === 'gol') santra(M, 1 - k); else if (e.kor) { basla(M, k, D.i, 104, D.y < 34 ? 1 : 67, 'korner'); } else if (e.res === 'blok') { const j = biri(M, V[1 - k], (v, i) => i ? v.yer : 0); if (M.r() < .3) { const x = 88 + M.r() * 6; basla(M, k, biri(M, V[k], (v, i) => ({ O: 2, F: 1.4, D: .3 })[s.sl[i].pos] || 0), x - 12, 34 + (M.r() - .5) * 26); } else kaptir(M, j, 92, D.y); } else if (e.res === 'direk' && M.r() < .5) kaptir(M, biri(M, V[1 - k], (v, i) => i ? v.yer : 0), 90, 34 + (M.r() - .5) * 20); else kaleVurusu(M, 1 - k); return e; }
  // Canlı maçta bazı pozisyonların yerine karar anı gelir. bag: pozisyonun nasıl doğduğu
  function kararMi(M, k, bag, a, b) { if (!M.canli || M.oto || M.ks >= 6 || M.min - M.kd <= 6 || M.r() >= (bag ? .5 : .13)) return false; M.karar = kararSec(M, k, M.ben, { b: bag, a, bb: b, sol: M.d.y < 34, orta: Math.abs(M.d.y - 34) < 14 }); return !!M.karar; }

  // Hava topu: ceza sahasına gelen orta. Kimin yükseleceği kafa, kuvvet ve yer tutmadan çıkar
  function havaTopu(M, V, A, B, kaynak, isabet) { const D = M.d, r = M.r, k = D.k, s = M.S[k], o = M.S[1 - k], kal = V[1 - k][0], atan = D.i; const l = A.map((p, i) => p && i && i !== atan && V[k][i] && (kaynak !== 'orta' ? s.sl[i].pos !== 'O' || r() < .5 : p[0] > 84) ? { i, w: Math.exp((V[k][i].kaf * .7 + V[k][i].yer * .15 + V[k][i].kuv * .15) / 11) } : null).filter(Boolean);
    const hx = 93 + r() * 5, hy = 34 + (r() - .5) * 13, kes = j => { say(o, o.xi[j], 'kes'); ver(o, o.xi[j], .05); const [x2, y2] = mut(k, 80, 34 + (r() - .5) * 40); ekle(M, { t: 'orta', x2, y2, ok: 0, ki: j }); if (r() < .2 && j) { s.kor++; const y = D.y; basla(M, k, atan, 104, y < 34 ? 1 : 67, 'korner'); return { sn: 22, yan: { tip: 'kor', k } }; } kaptir(M, j, r() < .5 ? 78 : 92, 34 + (r() - .5) * 30); if (!j) { M.d.x = 9; M.d.bos *= .7; } return { sn: 6 }; };
    if (!l.length) return kes(biri(M, V[1 - k], (v, i) => i ? v.kaf : 0)); if (r() < lj((kal.hav * .6 + kal.cik * .4 - 60) / 16 - 1.5 - (isabet - 60) / 40)) return kes(0);
    const h = secA(r, l).i, H = V[k][h], j = biri(M, V[1 - k], (v, i) => i ? Math.exp((v.kaf + v.mar * .5) / 12) * ({ D: 2.4, O: 1, F: .3 })[o.sl[i].pos] : 0), S_ = V[1 - k][j], p = lj((H.kaf * .55 + H.kuv * .2 + H.yer * .1 - S_.kaf * .45 - S_.kuv * .15 - S_.mar * .25) / 13 - .62 + (isabet - 60) / 36 + (s.yon === 'kanat' ? .2 : 0) + (s.gen === 'genis' ? .06 : 0) + Math.min(3, l.length) * .1 + (o.mark === 'adam' ? -.12 : .06)); if (r() > p) return kes(j);
    const [x2, y2] = mut(k, hx, hy); ekle(M, { t: 'orta', j: h, x2, y2, ok: 1 }); D.son = atan; D.i = h; D.x = hx; D.y = hy; say(s, s.xi[atan], 'kp'); return { vur: 1, kafa: r() < .72 }; }

  // --- Bir eylem ---
  function eylem(M, V) { const D = M.d, r = M.r, k = D.k, s = M.S[k], o = M.S[1 - k], H = V[k], T = V[1 - k]; if (!H[D.i]) { D.i = biri(M, H, (v, i) => i ? 1 : .1); D.x = Math.min(D.x, 60); }
    const me = H[D.i], rol = roller(s)[D.i], bx = D.x, by = D.y, nb = (k ? -1 : 1) * M.nb;
    // savunmanın ve arkadaşların yeri
    const hat = savHat(o, 105 - bx), B = T.map((v, i) => { if (!v) return null; let [x, y] = yer(o, i, 105 - bx, 68 - by, 0, null, hat); if (D.gec > .08 && i) { const q = yer(o, i, Math.min(95, 105 - bx + 25), 68 - by, 1); x = kar(x, q[0], Math.min(.75, D.gec)); y = kar(y, q[1], D.gec * .5); } const e = (118 - v.yer) * .055; return [105 - x + (r() - .5) * e, 68 - y + (r() - .5) * e]; });
    let cz = 0; B.forEach((p, i) => { if (p && i && p[0] > cz) cz = p[0]; }); cz = Math.max(cz, 52.5);
    const A = H.map((v, i) => { if (!v) return null; if (i === D.i) return [bx, by]; const [x, y] = yer(s, i, bx, by, 1, cz); return [Math.min(x + (r() - .5) * 6, i ? 103 : 40), clamp(y + (r() - .5) * 8, 1.5, 66.5)]; });
    // duran toplar
    if (D.fz === 'korner') { D.fz = 'oyun'; const i = gorevli(s, 'kor', biri(M, H, (v, i) => i ? Math.exp(v.dur / 7) : 0)); D.i = i; if (kararMi(M, k, 'Korner', s.xi[biri(M, H, (v, i) => i ? Math.exp(v.kaf / 10) : 0)])) return { dur: 1, sn: 25 }; if (r() < .16) { D.x = 98; return { sn: 20 }; } const h = havaTopu(M, V, A.map((p, i) => p && i ? [94, 34] : p), B, 'korner', H[i].dur * .7 + H[i].pas * .3); if (!h.vur) return h; return { ev: sutCek(M, V, golB(D.x, D.y, .62, 0, h.kafa), { kafa: h.kafa, oz: h.kafa ? 'kaf' : 'bit' }), sn: 30, son: 1 }; }
    if (D.fz === 'frikik') { D.fz = 'oyun'; const i = gorevli(s, 'frk', biri(M, H, (v, i) => i ? Math.exp(v.dur / 6) : 0)), d = kaleUz(bx, by); D.i = i; D.son = null; if (d < 31 && kararMi(M, k, 'Serbest vuruş', s.xi[i])) return { dur: 1, sn: 40 }; if (d < 29 && Math.abs(by - 34) < 15 && r() < .55) return { ev: sutCek(M, V, clamp(.16 * Math.exp(-(d - 17) / 13), .03, .13), { oz: 'dur', yas: 1, blok: .22 }), sn: 45, son: 1 }; if (bx > 74 && r() < .7) { const h = havaTopu(M, V, A.map((p, i) => p && i ? [94, 34] : p), B, 'korner', H[i].dur * .7 + H[i].pas * .3); if (!h.vur) return { ...h, sn: h.sn + 20 }; return { ev: sutCek(M, V, golB(D.x, D.y, .55, 0, h.kafa), { kafa: h.kafa, oz: h.kafa ? 'kaf' : 'bit' }), sn: 40, son: 1 }; } }
    if (D.fz === 'pen') return penalti(M, V);
    // baskı: rakibin presi, bloğu ve gücü; topun yeri
    const pw = kar(1, { dusuk: .66, orta: 1, yuksek: 1.38 }[o.pres], bx > 68 ? .5 : 1) * { savunma: bx > 60 ? 1.05 : 1, dengeli: 1, hucum: .97 }[o.stil], bol = bx < 42 ? { derin: .3, orta: .5, on: .72 }[o.blok] : bx < 68 ? { derin: .84, orta: .95, on: 1 }[o.blok] : { derin: 1.22, orta: 1.1, on: .96 }[o.blok], [yk, yd] = enYakin(B, bx, by, 1), din = o.din, PI = pw * bol * din * (1 - nb * .14) * (1 + (o.ruh || 0) * .06), pr = clamp(PI * (.3 + .42 * Math.exp(-yd / 5)) * (yk > 0 ? 1 + (T[yk].ivm * .5 + T[yk].kap * .5 - 62) * .018 : 1) * (1 - D.bos * .9), 0, 1); o.yuk += PI; D.n++;
    // 1) ikili mücadele
    if (D.i && r() < .094 * PI * (1 - D.bos * .7) * SERT[o.sert][1] ** .22) { const j = biri(M, B, (p, i) => p && i ? Math.exp(-uz(p[0] - bx, p[1] - by) / 7) * (T[i].kap + (o.y[T[i].id] ? -12 : 0)) : 0), d = T[j]; if (d) { const f = (d.kap * .42 + d.yer * .12 + d.ivm * .14 + d.kuv * .32) - (me.kon * .3 + me.top * .28 + me.cev * .18 + me.kuv * .24), ceza = bx > 88.5 && Math.abs(by - 34) < 20.2;
        if (r() < clamp(.4 * SERT[o.sert][1] ** .75 * (1 - f / 70) * (ceza ? .1 : 1), .02, .75)) return faul(M, V, j);
        if (r() < lj(f / 13 - .05)) { o.mud++; say(o, d.id, 'mud'); say(s, me.id, 'kay'); ver(o, d.id, .06); ver(s, me.id, -.045); ekle(M, { t: 'kap', ki: j }); if (r() < .16 && Math.abs(by - 34) > 22) { s.tac++; const x = bx; M.d.y = by < 34 ? 1 : 67; D.x = x; return { sn: 13 }; } kaptir(M, j, bx, by); return { sn: 2 }; }
        D.bos = clamp(D.bos + .2 * pw ** 1.5, 0, .85); ver(s, me.id, .02); } }
    if (D.i && r() < .00016 * (1 + clamp((62 - G.P[me.id].c) / 14, 0, 3))) return { ev: sakatla(M, k, me.id), sn: 60 };
    // 2) seçenekler
    const l = [], ku = me.kar * .6 + me.gor * .4, tau = clamp(.034 - ku * .00022, .011, .034), risk = { az: 1.3, normal: 1, cok: .74 }[s.risk] * (1 - (s.ruh || 0) * .22), kont = D.fz === 'kontra', kGec = kont ? 1.55 : { yerles: 1.08, karma: 1, kontra: 1.02 }[s.gec], T0 = tehdit(bx, by);
    const ek0 = { yerles: .34, karma: 0, kontra: -.08 }[s.gec] + { az: -.08, normal: 0, sik: .16 }[s.sik]; const opt = (t, U, b, e) => { const w = b * Math.exp(clamp((U - T0) / tau, -6, 6)); if (w > 1e-4) l.push({ t, w, ...e }); };
    A.forEach((p, j) => { if (!p || j === D.i) return; const tx = Math.min(102, p[0] + (p[0] > bx ? 1.5 : 0)), ty = p[1], d = uz(tx - bx, ty - by); if (d < 5 || d > 58) return; const uzun = d > 27; let lane = 0, mk = 0, ka = -1, kb = 0, yk2 = 1e9, yi = -1; const ux = (tx - bx) / d, uy = (ty - by) / d;
      for (let i = 1; i < 11; i++) { const q = B[i]; if (!q) continue; const qx = q[0] - bx, qy = q[1] - by, a = qx * ux + qy * uy; if (a > 1.5 && a < d + 1) { const h = (qx * uy - qy * ux) / (1.5 + a * .045), h2 = h * h; if (h2 < 6) { const e = Math.exp(-h2) * (.96 + (T[i].yer - 62) * .022); lane += e; if (e > kb) { kb = e; ka = i; } } } const m = uz(q[0] - tx, q[1] - ty); if (m < yk2) { yk2 = m; yi = i; } } mk = Math.exp(-yk2 / 4.2) * (yi > 0 ? 1 + (T[yi].mar - 62) * .02 : 1); if (ka < 0) ka = yi; mk *= (o.mark === 'adam' ? 1.18 : 1) * (1 - D.bos * .5) * din;
      const z = 3.3 + (me.pas - 61) * .075 + (H[j].kon - 61) * .035 + (s.uy - 75) * .008 - d * (uzun ? .047 : .036) - lane * (uzun ? .55 : 1.5) + (s.komp === 'acik' ? .07 : 0) - pr * 1.25 - mk * (tx > 70 ? 1.75 : 1.2) + nb * .2 + D.bos * .5 + ek0 - (uzun ? 0 : { kisa: d < 20 ? -.22 : 0, karma: 0, uzun: 0 }[s.pas]), pc = lj(z), dx = tx - bx, kn = Math.abs(ty - 34) > 19, kay = tehdit(105 - tx, 68 - ty) * 1.1 + (tx < 40 ? .02 : .006);
      const b = (uzun ? { kisa: .22, karma: .55, uzun: 1.7 }[s.pas] : d < 17 ? { kisa: 1.5, karma: 1.1, uzun: .72 }[s.pas] : 1) * (kn ? { kanat: 1.6, karma: 1, merkez: .6 }[s.yon] : { kanat: .75, karma: 1, merkez: 1.4 }[s.yon]) * (dx > 7 ? kGec * (s.tempo === 'yuksek' ? 1.18 : s.tempo === 'dusuk' ? .85 : 1) : dx < -5 ? { yerles: 1, karma: .9, kontra: .8 }[s.gec] * (kont ? .3 : 1) : 1) * (j ? 1 : bx < 32 ? .5 : .08) * { az: .8, normal: 1, sik: 1.25 }[s.sik];
      opt('pas', pc * tehdit(tx, ty) * (1.35 - mk * .7) - (1 - pc) * kay * risk + (pc - .75) * .055 * risk, b, { j, tx, ty, d, pc, uzun, ka, mk, dx }); });
    // sürüş ve çalım
    if (D.i) { const d = T[yk > 0 ? yk : 1] || me, pd = lj((me.top * .38 + me.cev * .22 + me.ivm * .22 + me.kon * .18 - (d.kap * .4 + d.yer * .3 + d.ivm * .3)) / 13 + .95 - pr * 1.5 + D.bos * 1.6), ic = (rol === 'KF' || rol === 'KNT') && bx > 72, nx = Math.min(101, bx + 6 + r() * 6 * (kont ? 1.7 : 1)), ny = clamp(by + (34 - by) * (ic ? .3 : .05) + (r() - .5) * 6, 2, 66);
      opt('sur', pd * tehdit(nx, ny) - (1 - pd) * (tehdit(105 - bx, 68 - by) + .012) * risk, { STP: .22, BEK: .7, DOS: .5, MO: .8, KNT: 1.7, OFS: 1.25, KF: 1.8, SF: .9 }[rol] * { az: 1.35, normal: 1, sik: .72 }[s.sik] * kGec * (.55 + me.top / 130), { pd, nx, ny, j: yk }); }
    // savunma arkasına ara pası: boşluk rakibin çizgisinden doğar
    const bosluk = 105 - cz, hs = avg(T.filter((q, i) => q && o.sl[i].pos === 'D').map(q => q.hiz * .6 + q.ivm * .2 + q.yer * .2)) || 45; if (D.i && bx > 34 && bx < 90 && cz > bx - 4 && bosluk > 11) A.forEach((p, j) => { if (!p || !j || j === D.i || p[0] < cz - 13) return; const w = roller(s)[j], v = H[j], pc = lj(-1.75 + (me.pas * .45 + me.gor * .55 - 60) * .032 + (v.hiz * .5 + v.ivm * .35 + v.yer * .15 - hs) * .05 + (Math.min(40, bosluk) - 26) * .1 - pr * 1.1 + D.bos * 1.3 + (o.mark === 'adam' ? .1 : 0) - (T[0].cik - 60) * .012 * (bosluk > 25 ? 1 : .3));
      opt('ara', pc * .12 - (1 - pc) * .014 * risk, .17 * clamp(1.2 - Math.max(0, bosluk - 26) / 24, .25, 1) * kGec * { SF: 1.3, KF: 1.3, KNT: 1, OFS: .8, MO: .35, BEK: .3 }[w] * (s.risk === 'cok' ? 1.35 : s.risk === 'az' ? .6 : 1), { j, pc, tx: clamp(cz + 5 + bosluk * .22, 60, 97), ty: clamp(p[1] + (34 - p[1]) * .3, 6, 62) }); });
    // orta
    if (D.i && bx > 77 && Math.abs(by - 34) > 15) { const n = A.filter((p, i) => p && i && i !== D.i && p[0] > 85 && Math.abs(p[1] - 34) < 15).length; opt('orta', T0 + .02 + n * .012 + (me.pas - 60) * .0005, 1.5 * { kanat: 1.6, karma: 1, merkez: .55 }[s.yon] * (n ? 1 : .15), {}); }
    // şut
    if (D.i && bx > 70) { const g = golB(bx, by, clamp(pr * (yk > 0 ? 1 + (T[yk].mar - 62) * .02 : 1), 0, 1), D.bos), sb = (.75 + me.sut / 200) * (g < .05 ? clamp(1.5 - ku / 90, .35, 1.2) : 1) * ({ SF: 1.35, KF: 1.15, OFS: 1.1, KNT: .95, MO: .8, DOS: .55, BEK: .4, STP: .4 }[rol]) * (1 + (s.ruh || 0) * .12) * (s.risk === 'az' && g < .06 ? .95 : 1); if (kaleUz(bx, by) < 33) opt('sut', g * 1.12 + .003, .345 * sb, { g }); }
    if (bx < 24 && pr > .5) opt('uzak', T0 + .002, .25 + pr * .8 + (s.risk === 'az' ? .4 : 0), {});
    if (!l.length) l.push({ t: 'uzak', w: 1 }); const c = secA(r, l), tek = { dusuk: 1.24, normal: 1, yuksek: .76 }[s.tempo] * (s.gec === 'yerles' && !kont ? 1.04 : 1) * (kont ? .7 : 1) * (1 + (s.ruh || 0) * -.12) * (1 + clamp((66 - G.P[me.id].c) / 66, 0, .6) * .42), sure = d => .9 + 1.55 * tek + d / 15; D.bos *= .62; D.gec *= .55; if (kont && (D.n > 5 || D.gec < .05 && D.bos < .06)) D.fz = 'oyun';

    // 3) uygulama
    if (c.t === 'pas') { const v = H[c.j], [x2, y2] = mut(k, c.tx, c.ty); s.ps++; say(s, me.id, 'ps'); if (c.dx > 5 && A[c.j][0] > cz - 2.5 && c.tx > 55 && r() < clamp(.012 + eC[o.cizgi] * .0005 - (v.yer + v.kar - 100) * .0003, .003, .03)) { s.ofs++; ekle(M, { t: 'pas', j: c.j, x2, y2, ok: 1, ofs: 1 }); basla(M, 1 - k, biri(M, T, (v, i) => i && o.sl[i].pos === 'D' ? 1 : .05), 105 - c.tx, 68 - c.ty); return { sn: 20, yan: { tip: 'ofs', k, a: v.id } }; }
      if (r() < c.pc) { s.pi++; say(s, me.id, 'pi'); ver(s, me.id, .004 + Math.max(0, tehdit(c.tx, c.ty) - T0) * .5); ekle(M, { t: 'pas', j: c.j, x2, y2, ok: 1, u: c.uzun }); D.son = D.i; D.i = c.j; D.x = c.tx; D.y = c.ty; if (c.dx > 7 && c.mk < .35) D.bos = clamp(D.bos + .09 * pw ** 1.9 * ({ derin: .7, orta: 1, on: 1.45 }[o.blok]) * (1 + eC[o.cizgi] * .03), 0, .8); return { sn: sure(c.d) }; }
      ver(s, me.id, -.018); say(s, me.id, 'kay'); const z = r(); if (z < (c.uzun ? .42 : .26) || c.ka < 0) { const kn = Math.abs(c.ty - 34) > 16; if (c.tx > 96 && !kn) { ekle(M, { t: 'pas', j: c.j, x2: k ? -2 : 107, y2, ok: 0 }); kaleVurusu(M, 1 - k); return { sn: 20 }; } if (kn) { const yy = c.ty < 34 ? 0 : 68, [a2, b2] = mut(k, c.tx, c.ty < 34 ? -1 : 69); ekle(M, { t: 'pas', j: c.j, x2: a2, y2: b2, ok: 0, tac: 1 }); o.tac++; basla(M, 1 - k, enYakin(B, c.tx, yy, 1)[0], 105 - c.tx, 68 - yy); return { sn: 13 }; } }
      const j = c.ka < 0 ? enYakin(B, c.tx, c.ty, 1)[0] : c.ka, q = B[j] || [c.tx, c.ty], [a2, b2] = mut(k, kar(c.tx, q[0], .6), kar(c.ty, q[1], .6)); say(o, o.xi[j], 'kes'); ver(o, o.xi[j], .035); ekle(M, { t: 'pas', j: c.j, x2: a2, y2: b2, ok: 0, ki: j, u: c.uzun }); kaptir(M, j, kar(c.tx, q[0], .6), kar(c.ty, q[1], .6)); return { sn: sure(c.d) }; }
    if (c.t === 'sur') { const [x2, y2] = mut(k, c.nx, c.ny); s.yukS++; G.P[me.id].c = Math.max(15, G.P[me.id].c - .035); if (r() < c.pd) { say(s, me.id, 'cal'); ver(s, me.id, .018); ekle(M, { t: 'sur', x2, y2, ok: 1 }); D.x = c.nx; D.y = c.ny; D.bos = clamp(D.bos + .16 + (me.ivm - 60) * .003, 0, .85); return { sn: 2.6 }; } const j = c.j > 0 ? c.j : 1; o.mud++; say(o, o.xi[j], 'mud'); say(s, me.id, 'kay'); ver(o, o.xi[j], .05); ver(s, me.id, -.04); ekle(M, { t: 'kap', ki: j }); kaptir(M, j, bx + 2, by); return { sn: 2.4 }; }
    if (c.t === 'ara') { const v = H[c.j], [x2, y2] = mut(k, c.tx, c.ty); s.ps++; say(s, me.id, 'ps'); G.P[v.id].c = Math.max(15, G.P[v.id].c - .12); if (r() < clamp(.06 + eC[o.cizgi] * .002 + (o.mark === 'alan' ? .01 : -.015) - (v.yer * .4 + v.kar * .6 - 60) * .0025, .02, .3)) { s.ofs++; ekle(M, { t: 'pas', j: c.j, x2, y2, ok: 1, ofs: 1 }); basla(M, 1 - k, biri(M, T, (v, i) => i && o.sl[i].pos === 'D' ? 1 : .05), 105 - cz, 68 - c.ty); return { sn: 20, yan: { tip: 'ofs', k, a: v.id } }; }
      if (r() < c.pc) { s.pi++; say(s, me.id, 'pi'); say(s, me.id, 'kp'); ver(s, me.id, .1); ekle(M, { t: 'pas', j: c.j, x2, y2, ok: 1, ara: 1 }); D.son = D.i; D.i = c.j; D.x = c.tx; D.y = c.ty; D.bos = .78; D.gec = .4; D.fz = 'kontra'; D.kk = 1; return { sn: 4 }; }
      const kal = r() < lj((T[0].cik - 60) / 18 + (bosluk - 26) / 14), j = kal ? 0 : biri(M, T, (v, i) => i && o.sl[i].pos === 'D' ? v.hiz + v.yer : 0), xx = kal ? Math.max(90, c.tx) : cz + 3, [a2, b2] = mut(k, xx, c.ty); if (j) say(o, o.xi[j], 'kes'); ekle(M, { t: 'pas', j: c.j, x2: a2, y2: b2, ok: 0, ki: j, ara: 1 }); kaptir(M, j, xx, c.ty); return { sn: 4 }; }
    if (c.t === 'orta') { s.ps++; s.orta++; const h = havaTopu(M, V, A, B, 'orta', me.pas * .7 + me.gor * .3); if (h.vur) { s.pi++; say(s, me.id, 'pi'); say(s, me.id, 'ps'); if (kararMi(M, k, '', s.xi[D.i], s.xi[D.son])) return { dur: 1, sn: 10 }; return { ev: sutCek(M, V, golB(D.x, D.y, .5, 0, h.kafa), { kafa: h.kafa, oz: h.kafa ? 'kaf' : 'bit' }), sn: 10, son: 1 }; } say(s, me.id, 'ps'); return h; }
    if (c.t === 'sut') { if (kararMi(M, k, D.kk ? 'Karşı karşıya' : kont ? 'Kontra atak!' : '', me.id, s.xi[biri(M, H, (v, i) => i && i !== D.i ? { D: .2, O: 1, F: 1.5 }[s.sl[i].pos] : 0)])) return { dur: 1, sn: 10 }; return { ev: sutCek(M, V, c.g, { oz: kaleUz(bx, by) < 14 ? 'bit' : 'sut', blok: clamp(.12 + .3 * pr + (kaleUz(bx, by) - 12) * .008 - D.bos * .15, .04, .42) }), sn: 10, son: 1 }; }
    // uzaklaştırma
    { const x = 46 + r() * 22, y = 34 + (r() - .5) * 56, j = biri(M, B, (p, i) => p && i ? Math.exp(-uz(p[0] - x, p[1] - y) / 10) : 0), [x2, y2] = mut(k, x, y); if (r() < .3) { const f = biri(M, A, (p, i) => p && i ? Math.exp(-uz(p[0] - x, p[1] - y) / 9) * H[i].kaf : 0); ekle(M, { t: 'pas', j: f, x2, y2, ok: 1, u: 1 }); D.i = f; D.x = x; D.y = y; D.son = null; return { sn: 4 }; } ekle(M, { t: 'pas', j: D.i, x2, y2, ok: 0, ki: j, u: 1 }); kaptir(M, j, x, y); return { sn: 4 }; } }

  // Kalecisi atılan ya da sakatlanan takım: yedek kaleci bir forvetin yerine girer, yoksa sahadan biri kaleye geçer
  function kaleciYok(M, k) { const s = M.S[k]; if (s.xi[0] && G.P[s.xi[0]]) return; const l = s.xi.map((id, i) => [id, i]).filter(([id, i]) => id && i).sort((a, b) => 'FOD'.indexOf(s.sl[a[1]].pos) - 'FOD'.indexOf(s.sl[b[1]].pos) || G.P[a[0]].p - G.P[b[0]].p), y = s.bench.find(id => G.P[id] && G.P[id].pos === 'K'); if (!l.length) return; const [c, i] = l[0]; if (y && s.subs < 5) { doSub(M, k, c, y); s.xi[0] = y; s.xi[i] = null; } else { s.xi[0] = c; s.xi[i] = null; } }

  // Yorulma: temel koşu, pres yükü, tempo, dayanıklılık ve yaş
  const KOS = { K: .1, STP: .82, BEK: 1.1, DOS: 1, MO: 1.14, KNT: 1.14, OFS: 1.04, KF: 1.05, SF: .95 };
  function yor(M, k, V) { const s = M.S[k], R = roller(s), pr = PRES[s.pres][2] ** 1.15 * ({ derin: .93, orta: 1, on: 1.1 }[s.blok]) * ({ alan: 1, adam: 1.07 }[s.mark]) * TEMPO[s.tempo][2]; s.xi.forEach((id, i) => { const p = id && G.P[id]; if (!p) return; const d = taban(M, id).day; p.c = Math.max(15, p.c - .265 * KOS[R[i]] * pr * (p.a > 31 ? 1.12 : 1) * clamp(1.55 - d / 110 - (d - p.p) * .006, .7, 1.45)); say(s, id, 'km', KOS[R[i]] * .108 * (i ? .55 + .45 * p.c / 100 : 4 * .1)); }); s.din = clamp(avg(V[k].filter((v, i) => v && i).map(v => yorgun(G.P[v.id].c)[0])) / .93, .6, 1.08); }

  // Takımın o günkü havası: iyi ya da kötü gün
  const gunT = r => 1 + (r() + r() + r() - 1.5) * .05;

  // Bir dakikayı oynatır. auto: oyuncunun takımını da bilgisayar yönetir
  function dakika(M, auto) { M.min++; M.oto = auto; M.ak = M.ak.slice(-4); M.yeniPlan = null; M.ben ??= M.S[0].t === G.me ? 0 : 1; M.S.forEach(s => { if (s.bo && M.min > s.bo.t) s.bo = null; }); gidisat(M, auto);
    if (!M.d) { M.ilk = M.r() < .5 ? 0 : 1; santra(M, M.ilk); } if (M.min === 46) santra(M, 1 - M.ilk);
    M.S.forEach((s, k) => { if ((s.t !== G.me || auto) && [58, 66, 74, 81].includes(M.min)) degistir(M, k); });
    kaleciYok(M, 0); kaleciYok(M, 1); M.S.forEach(s => { s.gunT ??= gunT(M.r); }); const V = [hal(M, 0), hal(M, 1)]; yor(M, 0, V); yor(M, 1, V); M.nb = clamp(M.nb * .94 + (M.r() + M.r() - 1) * .5, -1.4, 1.4);
    let sn = 0, ev = null, yan = null, gu = [0, 0], son = false; const durak = 4 + M.r() * 5; // taç, avut, oyunun durması
    while (sn < 60 - durak && !son && !ev && !M.karar && !M.need) { const k = M.d.k, x = eylem(M, V); M.S[k].top += x.sn > 15 ? 0 : x.sn / 60; sn += x.sn; if (M.d.x > 70) gu[M.d.k] += 1; if (x.ev) ev = x.ev; if (x.yan) yan = x.yan; if (x.son || x.dur) son = true; }
    const kz = ev && ev.tip === 'sut' ? ev.k : gu[0] === gu[1] ? (M.S[0].top > M.S[1].top ? 0 : 1) : gu[0] > gu[1] ? 0 : 1, b = ev && ev.tip === 'sut' ? (ev.g > .28 ? 5 : 3) : Math.min(2.5, 1 + Math.abs(gu[0] - gu[1]) * .25); M.mo.push(kz ? -b : b);
    return { poss: M.d.k, ev, yan, ak: M.ak }; }
  // Bilgisayarın değişiklikleri: en yorgun ya da kartlı oyuncu, gerekiyorsa skora göre
  function degistir(M, k) { const s = M.S[k]; if (s.subs >= 5) return; const l = s.xi.map((id, i) => [id, i]).filter(([id, i]) => id && i).map(([id, i]) => [id, G.P[id].c + (s.y[id] ? -9 : 0) + puan(M, k, id) * 1.5]).sort((a, b) => a[1] - b[1]); if (l[0] && G.P[l[0][0]].c < 84) autoSub(M, k, l[0][0]); }

  // Karar anındaki şutun yeri: motorun pozisyonu
  function sutYer(M, K) { const D = M.d, k = K.k; if (!D || K.pen) return {}; const kose = /orner/.test(K.b), x = kose ? 94 + M.r() * 3 : clamp(D.x, 74, 98), y = kose ? 34 + (M.r() - .5) * 10 : clamp(D.y, 16, 52), [sx, sy] = mut(k, x, y); return { sx, sy, kafa: kose && M.r() < .6 }; }
  // Karar anından sonra oyun nasıl sürer
  function devam(M, k, e) { if (!e) kaptir(M, biri(M, hal(M, 1 - k), (v, i) => i ? 1 : 0), 60, 34); else if (e.res === 'gol') santra(M, 1 - k); else if (e.kor) basla(M, k, 1, 104, M.d.y < 34 ? 1 : 67, 'korner'); else kaleVurusu(M, 1 - k); }

  return { sutYer, devam, taban, tohumla, dakika, yer, roller, ROLAD, uyum, lider, kaptan, kapEtki, PLAN, planSec, planUygula, planAdi, golB, tehdit, hal, yorgun, savHat };
})();
const minute = (M, auto) => Mac.dakika(M, auto);

// Şut: g pozisyonun gol beklentisi. Sonucu vuranın, kalecinin ve savunmanın özellikleri belirler.
// ek: { a vuran, b pas veren, pt penaltı, oz kullanılan özellik, blok engellenme payı, V güncel özellikler }
function vurus(M, k, g, ek = {}) { const s = M.S[k], o = M.S[1 - k], r = M.r || rnd, a = ek.a || who(s, { K: 0, D: .25, O: 1, F: 2.4 }, null, 'sut', r); if (!a) return null; const V = ek.V || [Mac.hal(M, 0), Mac.hal(M, 1)], bul = (kk, id) => V[kk].find(v => v && v.id === id), A = bul(k, a) || V[k].find(Boolean), gk = o.xi[0], Kl = V[1 - k][0] || { ref: 20, yer: 20, sog: 20, tut: 20 }, oz = ek.oz || 'bit', vur = oz === 'bit' ? A.bit * .7 + A.sut * .3 : A[oz];
  g = clamp(g, .01, .95); const bec = vur * .68 + A.sog * .32, kal = Kl.ref * .6 + Kl.yer * .4, gg = clamp(ek.pt ? g + (A.sog * .5 + A.bit * .5 - Kl.ref) * .0035 : g * clamp(.92 + (bec - kal) * .022, .42, 1.85), .005, .95); s.sut++; s.xg += g; if (g > .28) s.bs++;
  const z = r(), bl = ek.pt || ek.kafa ? .0 : ek.blok ?? .2, is = ek.pt ? .74 : clamp(.36 + (vur - 60) * .004, .2, .55); let res; if (z < gg) res = 'gol'; else { const y = r(); res = y < bl ? 'blok' : y < bl + (1 - bl) * is ? 'kurtar' : y < bl + (1 - bl) * is + .028 ? 'direk' : 'dis'; }
  if (res === 'gol' || res === 'kurtar') s.isa++; if (res === 'blok') s.blo++; const q = s.is[a]; if (q) { q.sut++; if (res === 'gol' || res === 'kurtar') q.isa++; } else s.is[a] = { ps: 0, pi: 0, sut: 1, isa: +(res === 'gol' || res === 'kurtar'), kp: 0, cal: 0, mud: 0, kes: 0, kay: 0, faul: 0, km: 0 };
  const as = ek.pt || ek.yas ? null : ek.b !== undefined ? ek.b : r() < .75 ? who(s, { K: .03, D: .5, O: 1.6, F: 1 }, a, 'gor', r) : null; if (as && s.is[as]) s.is[as].kp++;
  if (res === 'gol') { s.gol++; G.P[a].g++; if (as) G.P[as].as++; ver(s, a, 1.05); ver(s, as, .6); ver(o, gk, -.15); } else { ver(s, a, res === 'dis' ? -.05 : .06); if (as) ver(s, as, .06); if (res === 'kurtar') ver(o, gk, .15 + g); }
  const e = { m: M.min, k, tip: 'sut', res, a, b: as, kl: gk, g, pt: ek.pt, sk: M.S.map(x => x.gol), kafa: ek.kafa ? 1 : 0 }; if (ek.sx != null) { e.sx = ek.sx; e.sy = ek.sy; } if (!ek.pt && r() < { gol: 0, kurtar: .4, blok: .42, dis: .07, direk: .1 }[res]) { s.kor++; e.kor = 1; }
  M.ev.push(e); return e; }
