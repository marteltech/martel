// Oyun sesleri. Hepsi programla üretilir (hazır kayıt yok): tribün uğultusu, coşku, tezahürat, düdük, top, direk, ağ.
// Tribün seyirci sayısına göre kurulur: küçük ilçede tek tek sesler seçilir, büyük statta uğultuya dönüşür.
const Ses = (() => {
  let C = null, ana, tar, efk, yanki, az, cok, m = null, sonKalp = 0, sonPas = 0, sonTez = 0, dur = 0;
  const ay = { ac: true, t: .8, e: .8 }, HAVUZ = {}, r = Math.random, ar = (a, b) => a + r() * (b - a);
  try { Object.assign(ay, JSON.parse(localStorage.getItem('kulube-ses')) || {}); } catch (e) {}
  const yazAy = () => { try { localStorage.setItem('kulube-ses', JSON.stringify(ay)); } catch (e) {} };
  const HIZ = 32000, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let gur; const GB = new WeakMap(), PB = new WeakMap(); // ortak gürültü örneği ve yön düğümleri
  const gurultu = c => { if (!gur) { gur = new Float32Array(HIZ * 4); let a = 0; for (let i = 0; i < gur.length; i++) { a = a * .96 + (r() * 2 - 1) * .28; gur[i] = a; } } let b = GB.get(c); if (!b) { b = c.createBuffer(1, gur.length, HIZ); b.getChannelData(0).set(gur); GB.set(c, b); } const s = c.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  const kaz = (c, v = 1) => { const g = c.createGain(); g.gain.value = v; return g; };
  const suz = (c, tip, f, q = .7) => { const s = c.createBiquadFilter(); s.type = tip; s.frequency.value = f; s.Q.value = q; return s; };
  // İnsan sesi: testere dişi dalga, ünlünün biçimlendirici frekanslarından geçer
  const UNLU = { a: [[720, 1], [1180, .6], [2600, .18]], o: [[460, 1], [860, .6], [2500, .08]], e: [[480, 1], [1850, .4], [2550, .2]], u: [[330, 1], [760, .35], [2300, .04]] };
  function koro(c, cikis) { const g = {}; for (const u in UNLU) { g[u] = kaz(c); for (const [f, v] of UNLU[u]) { const s = suz(c, 'bandpass', f, 5), k = kaz(c, v * 2.4); g[u].connect(s); s.connect(k); k.connect(cikis); } } return g; }
  const yon = (c, h) => { let l = PB.get(h); if (!l) { l = [-.8, -.4, 0, .4, .8].map(x => { const p = c.createStereoPanner ? c.createStereoPanner() : kaz(c); if (p.pan) p.pan.value = x; p.connect(h); return p; }); PB.set(h, l); } return l[Math.floor(r() * 5)]; };
  function insan(c, hedef, t, sure, f0, f1, v, orta) { const o = c.createOscillator(), g = kaz(c, 0), p = yon(c, hedef); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t); if (orta) o.frequency.linearRampToValueAtTime(orta, t + sure * .3); o.frequency.linearRampToValueAtTime(f1, t + sure);
    if (sure > .7 && r() < .4) { const vib = c.createOscillator(), vg = kaz(c, f0 * .012); vib.frequency.value = ar(4.5, 7); vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + sure); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.12, sure * .25)); g.gain.setValueAtTime(v, t + sure * .6); g.gain.linearRampToValueAtTime(0, t + sure); o.connect(g); g.connect(p); o.start(t); o.stop(t + sure + .02); }
  const ton = () => r() < .22 ? ar(210, 300) : ar(105, 190);
  async function isle(sure, kur, dongu, hedef) { const pay = dongu ? 1 : 0, c = new OAC(2, Math.round(HIZ * (sure + pay)), HIZ), cik = kaz(c); cik.connect(c.destination); kur(c, cik, sure + pay); const b = await c.startRendering(), n = Math.round(HIZ * sure), f = Math.round(HIZ * pay);
    const s = c.createBuffer(2, n, HIZ); let top = 0, tepe = 0; for (const k of [0, 1]) { const x = b.getChannelData(k), y = s.getChannelData(k); for (let i = 0; i < n; i++) { let v = x[i]; if (i < f) { const q = i / f; v = v * Math.sqrt(q) + x[n + i] * Math.sqrt(1 - q); } y[i] = v; top += v * v; tepe = Math.max(tepe, Math.abs(v)); } }
    const kat = Math.min(hedef / (Math.sqrt(top / n / 2) || 1), .97 / (tepe || 1)); for (const k of [0, 1]) { const y = s.getChannelData(k); for (let i = 0; i < n; i++) y[i] *= kat; } return s; }
  const yatak = (c, cik, bant, v, dalga = .35) => bant.forEach(([f, q, k]) => { const n = gurultu(c), s = suz(c, 'bandpass', f, q), g = kaz(c, v * k), l = c.createOscillator(), lg = kaz(c, v * k * dalga); l.frequency.value = ar(.12, .5); l.connect(lg); lg.connect(g.gain); n.connect(s); s.connect(g); g.connect(cik); n.start(0, ar(0, 3)); l.start(); });
  const vurma = (c, cik, t, v, f = 1500) => { const n = gurultu(c), s = suz(c, 'bandpass', f * ar(.75, 1.3), 1.1), g = kaz(c, 0); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + ar(.05, .1)); n.connect(s); s.connect(g); g.connect(cik); n.start(t, ar(0, 3)); n.stop(t + .12); };
  // Seyirci büyüklüğüne göre sesler: n insan sesi, z kalabalığın uğultu payı
  const BOY = { k: [16, .25], o: [36, .75], b: [60, 1.5] };
  const TARIF = {
    ugultu: b => isle(9, (c, o, T) => { const [n, z] = BOY[b], k = koro(c, o); yatak(c, o, [[260, .7, 1], [560, .8, .9], [1100, .9, .4]], .5 * z); for (let i = 0; i < n * 3; i++) { const f = ton(), s = ar(.15, .6); insan(c, k['aoeu'[i % 4]], ar(0, T - s), s, f, f * ar(.8, 1.1), ar(.02, .09), f * ar(1, 1.25)); } }, 1, .13),
    cosku: b => isle(7, (c, o, T) => { const [n, z] = BOY[b], k = koro(c, o); yatak(c, o, [[620, .7, 1], [1250, .7, .9], [2300, .8, .35]], .7 * z); for (let i = 0; i < n * 2.4; i++) { const f = ton() * ar(1.5, 2), s = ar(.6, 1.8); insan(c, k['aeo'[i % 3]], ar(0, T - s), s, f, f * ar(.8, .95), ar(.03, .09), f * 1.12); } for (let i = 0; i < n * 3; i++) vurma(c, o, ar(0, T - .2), ar(.1, .5)); }, 1, .17),
    gol: b => isle(6, (c, o) => { const [n, z] = BOY[b], g = kaz(c, 0), k = koro(c, o); g.connect(o); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, .22); g.gain.setValueAtTime(1, 1.8); g.gain.exponentialRampToValueAtTime(.05, 6); yatak(c, g, [[650, .6, 1], [1400, .6, 1], [2700, .8, .5]], .95 * z, .2);
      for (let i = 0; i < n * 1.5; i++) { const f = ton() * ar(1.6, 2.1), t = ar(0, .3), s = ar(1.6, 3); insan(c, k[r() < .7 ? 'o' : 'a'], t, s, f * .8, f * .72, ar(.05, .12), f * 1.1); } for (let i = 0; i < n * 2; i++) { const f = ton() * ar(1.5, 2.1), s = ar(.3, .9); insan(c, k['ae'[i % 2]], ar(1.4, 4.8), s, f, f * .85, ar(.02, .07), f * 1.15); } for (let i = 0; i < n * 5; i++) vurma(c, o, ar(.8, 5.6), ar(.1, .5)); }, 0, .24),
    ooh: b => isle(1.9, (c, o) => { const [n, z] = BOY[b], g = kaz(c, 0), k = koro(c, o); g.connect(o); g.gain.linearRampToValueAtTime(.7, .18); g.gain.exponentialRampToValueAtTime(.01, 1.7); yatak(c, g, [[480, .9, 1], [900, .9, .6]], .6 * z, .1); for (let i = 0; i < n * 1.4; i++) { const f = ton() * ar(1.35, 1.7); insan(c, k[r() < .75 ? 'o' : 'u'], ar(0, .16), ar(.9, 1.6), f, f * .58, ar(.05, .11), f * 1.08); } }, 0, .2),
    yuh: b => isle(2.8, (c, o) => { const [n, z] = BOY[b], g = kaz(c, 0), k = koro(c, o); g.connect(o); g.gain.linearRampToValueAtTime(.5, .4); g.gain.linearRampToValueAtTime(0, 2.7); yatak(c, g, [[330, .9, 1], [720, .9, .5]], .5 * z, .1); for (let i = 0; i < n * 1.3; i++) { const f = ton() * ar(1.05, 1.25); insan(c, k.u, ar(0, .5), ar(1.4, 2.1), f, f * .85, ar(.05, .11), f); }
      for (let i = 0; i < n / 8; i++) { const w = c.createOscillator(), q = kaz(c, 0), t = ar(.1, 1.2), f = ar(2100, 2900); w.frequency.setValueAtTime(f, t); w.frequency.linearRampToValueAtTime(f * ar(.8, 1.15), t + .8); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(.012, t + .06); q.gain.linearRampToValueAtTime(0, t + .85); w.connect(q); q.connect(o); w.start(t); w.stop(t + .9); } }, 0, .17),
    alkis: b => isle(3.2, (c, o) => { const n = BOY[b][0]; for (let i = 0; i < n * 14; i++) { const t = 3 * r() ** 1.3; vurma(c, o, t, ar(.1, .5) * (1 - t / 3.2)); } }, 0, .12),
    // Hep bir ağızdan tek nota (sol, 196 Hz) ve tek el çırpış: tezahürat bunlardan kurulur
    nota: b => isle(.9, (c, o) => { const n = Math.max(10, BOY[b][0] * .7), k = koro(c, o); for (let i = 0; i < n; i++) { const f = (r() < .75 ? 196 : 392) * ar(.978, 1.022); insan(c, k[r() < .8 ? 'o' : 'a'], ar(0, .07), ar(.62, .8), f * .96, f * .985, ar(.04, .09), f); } }, 0, .2),
    el: b => isle(.3, (c, o) => { const n = BOY[b][0]; for (let i = 0; i < n; i++) vurma(c, o, ar(0, .05), ar(.2, .6)); }, 0, .16),
  };
  const ses = (ad, b) => HAVUZ[ad + b] ??= { s: TARIF[ad](b).then(x => HAVUZ[ad + b].b = x, () => 0) };
  function kur(baska) { if (C && !baska) return C; const AC = window.AudioContext || window.webkitAudioContext; if (!baska && (!AC || !OAC)) return null; try { C = baska || new AC(); } catch (e) { return null; }
    const s = C.createDynamicsCompressor(); s.threshold.value = -14; s.ratio.value = 5; s.attack.value = .004; s.release.value = .25; ana = kaz(C, ay.ac ? 1 : 0); ana.connect(s); { const c = kaz(C, .78); s.connect(c); c.connect(C.destination); } tar = kaz(C, ay.t); efk = kaz(C, ay.e); { const y = suz(C, 'highpass', 130, .5); tar.connect(y); y.connect(ana); } efk.connect(ana);
    // stat yankısı
    const n = C.sampleRate * 1.7 | 0, b = C.createBuffer(2, n, C.sampleRate); for (const k of [0, 1]) { const d = b.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a = a * .55 + (r() * 2 - 1) * .45; d[i] = a * Math.exp(-i / n * 6.5); } } yanki = C.createConvolver(); yanki.buffer = b; const y = kaz(C, .5); yanki.connect(y); y.connect(ana); return C; }
  const hazir = () => ay.ac && C && m, an = () => C.currentTime + .01;
  function cal(ad, g = 1, hiz = 1, t = an(), sure) { const h = m && HAVUZ[ad + m.b]; if (!hazir() || !h || !h.b) return; const s = C.createBufferSource(), k = kaz(C, g * m.g); s.buffer = h.b; s.playbackRate.value = hiz; s.connect(k); k.connect(tar); if (ay.t) { const y = kaz(C, .25 * ay.t); k.connect(y); y.connect(yanki); } if (sure) { k.gain.setValueAtTime(g * m.g, t + sure * .5); k.gain.linearRampToValueAtTime(0, t + sure); } s.start(t); if (sure) s.stop(t + sure + .05); return s; }
  const cik = (g, y = .3) => { const k = kaz(C, g); k.connect(efk); const e = kaz(C, y * ay.e); k.connect(e); e.connect(yanki); return k; };
  const bip = (f0, f1, sure, g, tip = 'sine', t = an(), y = .3) => { const o = C.createOscillator(), k = kaz(C, 0); o.type = tip; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sure); k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.0008, t + sure); o.connect(k); k.connect(cik(1, y)); o.start(t); o.stop(t + sure + .02); };
  const hisir = (f, q, sure, g, t = an(), y = .3) => { const n = gurultu(C), s = suz(C, 'bandpass', f, q), k = kaz(C, 0); k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.0008, t + sure); n.connect(s); s.connect(k); k.connect(cik(1, y)); n.start(t, ar(0, 3)); n.stop(t + sure + .02); };
  // Hakem düdüğü: iki yakın ton, içindeki bilye titremesi
  function duduk(ds, t = an()) { if (!hazir()) return; for (const d of ds) { const k = kaz(C, 0), tr = kaz(C, .6), l = C.createOscillator(), lg = kaz(C, .4); l.type = 'square'; l.frequency.value = 34; l.connect(lg); lg.connect(tr.gain); [2830, 3060].forEach(f => { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * .93, t); o.frequency.linearRampToValueAtTime(f, t + .04); o.connect(tr); o.start(t); o.stop(t + d + .05); });
      const n = gurultu(C), ns = suz(C, 'bandpass', 3000, 3), ng = kaz(C, .5); n.connect(ns); ns.connect(ng); ng.connect(tr); n.start(t); n.stop(t + d + .05); l.start(t); l.stop(t + d + .05); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.17, t + .02); k.gain.setValueAtTime(.17, t + d - .04); k.gain.linearRampToValueAtTime(0, t + d); tr.connect(k); k.connect(cik(1, .5)); t += d + .13; } }
  const davul = (t, g = .5) => { bip(118, 52, .26, g, 'sine', t, .5); hisir(240, .8, .07, g * .5, t, .4); };
  // Her kulübün kendi ezgisi: addan hesaplanan beş sesli dizi, davul ve el çırpma
  function tezahurat(ilce, g = 1) { if (!hazir() || C.currentTime < sonTez) return; const z = zar('tezahürat' + ilce), D = [0, 2, 4, 7, 9], v = .36 - z() * .06, k = [[1, 1, 2, 1, 1, 2], [2, 1, 1, 2, 2], [1, 1, 1, 1, 2, 2], [2, 2, 1, 1, 2]][Math.floor(z() * 4)]; let i = Math.floor(z() * 3), t = an() + .05; const mot = k.map(u => { i = clamp(i + Math.floor(z() * 5) - 2, 0, 4); return [u, D[i]]; }); mot[mot.length - 1][1] = D[Math.floor(z() * 2) * 2];
    for (let tur = 0; tur < 2; tur++) { let x = t; for (const [u, n] of mot) { cal('nota', .62 * g * (tur ? 1.1 : .85), 2 ** ((n - 3) / 12), x); davul(x, .2 * g * m.g); x += u * v; } for (const q of [0, 1, 2, 2.5, 3]) { cal('el', .75 * g, ar(.96, 1.04), x + q * v); davul(x + q * v, .26 * g * m.g); } t = x + 4 * v; } sonTez = t + 9; }
  return { ay,
    // İlk dokunuşta açılır, tarayıcılar sesi ancak dokunuştan sonra çalar
    uyan() { if (!ay.ac || !m && !C) return; if (kur() && C.state !== 'running' && m) C.resume().catch(() => 0); },
    async basla(M) { if (!ay.ac || !kur()) return; clearTimeout(dur); C.resume && C.state !== 'running' && C.resume().catch(() => 0); Ses.sus(); const b = M.att < 1500 ? 'k' : M.att < 12000 ? 'o' : 'b', ben = m = { b, g: clamp(.5 + Math.log10(Math.max(100, M.att)) * .11, .6, 1), M, h: .2, al: [] }; sonTez = C.currentTime + 6;
      az = kaz(C, 0); cok = kaz(C, 0); ben.hz = 1; for (const a of ['ugultu', 'gol', 'cosku', 'ooh', 'nota', 'el', 'yuh', 'alkis']) { const x = ses(a, b); await x.s; if (m !== ben) return; const k = { ugultu: az, cosku: cok }[a]; if (!k || !x.b) continue; const s = C.createBufferSource(); s.buffer = x.b; s.loop = true; s.connect(k); k.connect(tar); s.start(0, ar(0, 5)); ben.al.push(s, k); } },
    sus() { if (!m) return; const x = m.al; m = null; if (!C) return; x.forEach(s => { if (s.gain) s.gain.setTargetAtTime(0, C.currentTime, .3); else s.stop(C.currentTime + 1.6); }); },
    bitir() { Ses.sus(); clearTimeout(dur); dur = setTimeout(() => { if (C && !m && C.suspend) C.suspend().catch(() => 0); }, 2500); },
    // Tribünün o anki coşkusu, h: 0 durgun, 1 ayakta. Karar beklenirken yürek atışı duyulur
    nabiz(h, karar) { if (!hazir() || !m.hz) return; const t = C.currentTime; m.h += (h - m.h) * .3; az.gain.setTargetAtTime(m.g * (.45 + .45 * m.h), t, .25); cok.gain.setTargetAtTime(m.g * m.h ** 2 * 1.05, t, .25); if (karar && t - sonKalp > .95) { sonKalp = t; bip(64, 40, .2, .55, 'sine', t + .01, 0); bip(58, 38, .22, .4, 'sine', t + .25, 0); } },
    pas(s) { if (!hazir() || C.currentTime - sonPas < .13) return; sonPas = C.currentTime; bip(ar(150, 185), 70, .07, .1 + s * .1, 'sine', an(), .1); hisir(1500, .8, .025, .05 + s * .05, an(), .1); },
    vur() { if (!hazir()) return; bip(210, 58, .16, .75, 'sine', an(), .35); hisir(1300, .7, .05, .5); },
    duduk, tezahurat,
    // Kutlama: tribün, fanfar ve havai fişek
    kutla(ilce, buyuk) { if (!ay.ac) return; const M = { att: buyuk ? 30000 : 9000 }; Ses.basla(M); const ben = m; if (!ben) return; ben.kt = ilce; ben.kz = setInterval(() => m === ben ? tezahurat(ilce, .8) : clearInterval(ben.kz), 4000); },
    fisek(g = 1) { if (!hazir()) return; const t = an(); bip(120, 34, .5, .4 * g, 'sine', t, .7); hisir(900, .5, .5, .4 * g, t, .8); for (let i = 0; i < 7; i++) hisir(ar(2600, 5200), 2, .05, .07 * g, t + .35 + r() * .6, .5); },
    fanfar() { if (!hazir()) return; const t = an(), nota = (n, x, s, g = .05) => [1, 1.004, .5].forEach((k, i) => { const o = C.createOscillator(), q = kaz(C, 0), f = suz(C, 'lowpass', 2600); o.type = 'sawtooth'; o.frequency.value = 262 * 2 ** (n / 12) * k; q.gain.setValueAtTime(0, t + x); q.gain.linearRampToValueAtTime(g * (i > 1 ? .7 : 1), t + x + .03); q.gain.setValueAtTime(g * .8, t + x + s * .7); q.gain.linearRampToValueAtTime(0, t + x + s); o.connect(f); f.connect(q); q.connect(cik(1, .5)); o.start(t + x); o.stop(t + x + s + .05); });
      for (const [n, x, s] of [[0, 0, .16], [0, .18, .16], [4, .36, .16], [7, .54, .5], [4, 1.08, .16], [9, 1.26, .5], [7, 1.8, .3], [12, 2.14, 1.5]]) { nota(n, x, s); nota(n - 5, x, s, .03); } [4, 7, 16].forEach(n => nota(n, 2.14, 1.5, .035)); [0, .36, .54, 1.26, 1.8, 2.14, 2.3, 2.46].forEach(x => davul(t + x, .5)); cal('gol', 1.1, 1, t + .1); cal('alkis', .8, 1, t + 2.4); },
    // Maç olayları. ev: olay ev sahibi takımla mı ilgili, ben: benim takımım mı, nt: tarafsız saha
    olay(tip, { ev, ben, nt, fark = 0, ilce = '' } = {}) { if (!hazir()) return; const t = an(), yan = nt ? 1 : ev ? 1 : ben ? .6 : .38; // deplasman tribünü daha az sesli
      if (tip === 'gol') { hisir(3200, .6, .45, .3, t, .2); cal('gol', 1.5 * yan, 1, t + .04); m.h = yan; if (!ev && !nt) cal('ooh', .5, .84, t + .1); if (yan > .5) { davul(t + 2.6, .4); sonTez = 0; setTimeout(() => m && tezahurat(ilce, .95 * yan), 3400); } if (m.b === 'b' && yan === 1) [233, 294, 349].forEach(f => { const o = C.createOscillator(), k = kaz(C, 0); o.type = 'sawtooth'; o.frequency.value = f; k.gain.setValueAtTime(0, t + .5); k.gain.linearRampToValueAtTime(.035, t + .56); k.gain.setValueAtTime(.035, t + 1.5); k.gain.linearRampToValueAtTime(0, t + 1.6); o.connect(k); k.connect(cik(1, .5)); o.start(t + .5); o.stop(t + 1.65); }); }
      else if (tip === 'kurtar') { bip(190, 90, .09, .4); hisir(700, .8, .08, .6); cal('ooh', .75 * Math.max(yan, .5), ev ? 1 : .95, t + .08); cal('alkis', ev ? .35 : .7, 1, t + .7); }
      else if (tip === 'direk') { [820, 1370, 2210].forEach((f, i) => bip(f, f * .985, .7 - i * .15, .3 / (i + 1), 'sine', t, .5)); hisir(1900, 1, .04, .5); cal('ooh', 1.1, 1.05, t + .1); }
      else if (tip === 'dis') cal('ooh', .8 * Math.max(yan, .45), ar(.94, 1.03), t);
      else if (tip === 'faul') { duduk([.22]); if (!ev && r() < .5) cal('yuh', .35, 1.05, t + .3); }
      else if (tip === 'ofs') { duduk([.3]); if (ev) cal('ooh', .35, .9, t + .3); }
      else if (tip === 'sari' || tip === 'kirmizi') { duduk(tip === 'sari' ? [.32] : [.7]); cal(ev || nt ? 'yuh' : 'alkis', tip === 'sari' ? .6 : 1, 1, t + .4); }
      else if (tip === 'penalti') { duduk([.6]); cal(ev || nt ? 'gol' : 'yuh', ev || nt ? .5 : 1, 1, t + .35); }
      else if (tip === 'kor') { cal('alkis', .7 * yan, 1.05, t); for (let i = 0; i < 6; i++) davul(t + .3 * .85 ** i * i * 1.3, .22 * m.g * yan); }
      else if (tip === 'buyuk') cal('ooh', .3, .7, t);
      else if (tip === 'sakat') duduk([.2, .2]); else if (tip === 'deg') cal('alkis', .7 * yan, 1, t); else if (tip === 'saha') { bip(880, 878, .16, .12, 'triangle', t, .2); bip(1174, 1172, .26, .12, 'triangle', t + .13, .2); }
      else if (tip === 'bas' || tip === 'ikinci') { duduk([.75]); cal('cosku', .6, 1, t + .1, 4.5); } else if (tip === 'ara') { duduk([.3, .9]); cal('alkis', .6, 1, t + 1.1); }
      else if (tip === 'son') { duduk([.3, .3, 1.1]); if (fark > 0) { cal('gol', .85, 1, t + 1.6); sonTez = 0; setTimeout(() => m && tezahurat(ilce, 1), 4300); } else cal(fark < 0 ? 'yuh' : 'alkis', .8, 1, t + 1.7); } },
    ac(v) { ay.ac = v; yazAy(); if (!v) { if (C) ana.gain.setTargetAtTime(0, C.currentTime, .03); return; } if (kur()) { ana.gain.setTargetAtTime(1, C.currentTime, .05); C.resume && C.resume().catch(() => 0); } },
    duzey(k, v) { ay[k] = v; yazAy(); if (C) (k === 't' ? tar : efk).gain.setTargetAtTime(v, C.currentTime, .03); },
    uyu() { if (C && C.suspend) C.suspend().catch(() => 0); }, aktif: () => !!m, _deney: c => { kur(c); return HAVUZ; } };
})();
document.addEventListener('visibilitychange', () => document.hidden ? Ses.uyu() : Ses.uyan()); // sekme arkadayken susar
document.addEventListener('pointerup', () => Ses.uyan());
