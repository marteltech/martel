// Ses motoru: paketler, kanallar, miksaj, ses havuzu, tekrar önleme, arayüz sesleri ve menü müziği.
// Maçta neyin ne zaman çalacağına burası karar vermez: ses-mac.js maç olaylarını dinler, sesleri buradan ister.
// Kayıtlar sesler/hazirla.py ile hazırlanır (CC0, bkz. sesler/KAYNAKLAR.md) ve ilk gerektiğinde yüklenir.
const SesPaket = (() => { const V = {}, bek = {};
  return { V, don: {}, gel(ad, o, don) { V[ad] = o; Object.assign(this.don, don); },
    yukle(ad) { return bek[ad] ||= new Promise(ok => { const k = document.getElementById('sp-' + ad), s = document.createElement('script'), son = () => { ok(!!V[ad]); if (!V[ad]) delete bek[ad]; };
      if (k) { s.textContent = k.textContent; document.head.append(s); son(); } else { s.src = `ses-${ad}-paket.js`; s.onload = s.onerror = son; document.head.append(s); } }); } }; })();
const Ses = (() => {
  const HIZ = 32000, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, r = Math.random, ar = (a, b) => a + r() * (b - a);
  // --- Kanallar --- v: temel düzey, ay: ayarlardaki kaydırıcı, y: yankıya giden pay
  const KANAL = { amb: { v: .62, ay: 'stad' }, tep: { v: .8, ay: 'sey' }, top: { v: .95, ay: 'sah' }, oyn: { v: .62, ay: 'sah' }, hak: { v: .54, ay: 'hak' }, sta: { v: .7, ay: 'stad' }, ara: { v: .8, ay: 'men' }, muz: { v: .9, ay: 'muz' } };
  // Biri konuşurken ya da düdük çalarken öbür kanallar yumuşakça kısılır (ducking)
  const KIS = { spk: { amb: .5, tep: .5, top: .7, oyn: .55, hak: .8, sta: .5 }, hak: { amb: .72, tep: .68, sta: .7, oyn: .8 }, gol: { top: .6, oyn: .7, amb: .5 }, bek: { amb: .85 } };
  // Aynı kümeden iki ses arasındaki en kısa süre (sn) ve perde oynaması. Düdüğün perdesi neredeyse hiç oynamaz
  const ARA = { gol: 3, golk: 3, ooh: .7, aww: 1.2, bek: 2.5, yuh: 2, alk: .9, isl: 1.2, tek: 2, pas: .09, uzn: .12, sut: .25, kaf: .2, zem: .09, eld: .3, yum: .3, dir: .5, ag: .8, adm: .1, kay: .35, tem: .2, bag: 1.2, sev: 3, can: 2, tik: .05, gec: .12, sec: .06, ok: .4, hata: .3, bil: .8, odul: 2 };
  const PERDE = { d: .006, dir: .02, gol: .025, golk: .03, ooh: .035, aww: .03, yuh: .03, alk: .04, can: 0, hey: .02, el: .04, dav: .01, not: 0, tik: .03, gec: .05, sec: .01, ok: 0, hata: 0, bil: 0, odul: 0, sev: .04, bag: .06, tek: .05 };
  const VAR = { ac: true, ana: .9, stad: .8, sey: .8, sah: .8, hak: .8, spk: .9, men: .6, muz: .35, spkAc: true, cik: 'hop' }, ay = { ...VAR };
  try { const x = JSON.parse(localStorage.getItem('kulube-ses')) || {}; if (x.ana == null) { if (typeof x.t === 'number') ay.stad = ay.sey = x.t; if (typeof x.e === 'number') ay.sah = ay.hak = x.e; } for (const k in VAR) if (typeof x[k] === typeof VAR[k]) ay[k] = x[k]; } catch (e) {} // eski sürümün iki kaydırıcısı yeni kanallara dağıtılır
  const yazAy = () => { try { localStorage.setItem('kulube-ses', JSON.stringify(ay)); } catch (e) {} };
  let C = null, ana, yanki, alcak, macta = 0, dokun = 0, durT = 0, sayac = 0; const K = {}, B = {}, KUME = {}, sonC = {}, sonS = {}, havuz = [], don = {}, kisan = {}, UZUN = new Set(['mir1', 'mir2', 'ugu', 'cos', 'ger', 'muz']);
  const kaz = (v = 1) => { const g = C.createGain(); g.gain.value = v; return g; }, suz = (tip, f, q = .7) => { const s = C.createBiquadFilter(); s.type = tip; s.frequency.value = f; s.Q.value = q; return s; };
  const yumus = (p, v, tau = .06, t = C.currentTime) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tau); };
  function kur() { if (C) return C; const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !OAC) return null; try { C = new AC({ latencyHint: 'interactive' }); } catch (e) { return null; }
    // ana çıkış: kanallar → hoparlör süzgeci → yapıştırıcı sıkıştırma → sınırlayıcı
    ana = kaz(0); alcak = suz('highpass', 100, .6); const y = C.createDynamicsCompressor(), s = C.createDynamicsCompressor(), son = kaz(.8); y.threshold.value = -20; y.ratio.value = 2.2; y.knee.value = 14; y.attack.value = .02; y.release.value = .3; s.threshold.value = -7; s.ratio.value = 20; s.knee.value = 0; s.attack.value = .002; s.release.value = .12;
    ana.connect(alcak); alcak.connect(y); y.connect(s); s.connect(son); son.connect(C.destination); K.son = son;
    for (const k in KANAL) { const g = kaz(KANAL[k].v), d = kaz(), a = kaz(ay[KANAL[k].ay] ** 1.6); g.connect(d); d.connect(a); a.connect(ana); K[k] = { g, d, a }; }
    { const n = C.sampleRate * 1.1 | 0, b = C.createBuffer(2, n, C.sampleRate); for (const k of [0, 1]) { const d = b.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a = a * .6 + (r() * 2 - 1) * .4; d[i] = i < n * .02 ? 0 : a * Math.exp(-i / n * 6); } } yanki = C.createConvolver(); yanki.buffer = b; const g = kaz(.45); yanki.connect(g); g.connect(K.sta.d); }
    for (let i = 0; i < 26; i++) { const f = suz('lowpass', 16000, .5), g = kaz(0), p = C.createStereoPanner ? C.createStereoPanner() : kaz(), e = kaz(0); f.connect(g); g.connect(p); g.connect(e); e.connect(yanki); havuz.push({ f, g, p, e, kan: null, s: null, onc: 0, bit: 0 }); }
    yumus(ana.gain, ay.ac ? ay.ana ** 1.4 : 0, .05); cikUy(); return C; }
  const cikUy = () => { if (alcak) alcak.frequency.value = ay.cik === 'kul' ? 32 : 95; }; // telefon hoparlörü derin bası veremez, boşuna zorlanmasın
  const gen = () => ay.cik === 'kul' ? 1 : .55; // hoparlörde sahne daraltılır, tek hoparlörde de bir şey kaybolmaz
  // --- Örnekler --- kısalar bellekte kalır, uzun döngüler maç bitince bırakılır
  const cozer = () => new OAC(2, 1, HIZ);
  function coz(ad) { if (B[ad]) return B[ad].h; for (const p in SesPaket.V) { const x = SesPaket.V[p][ad]; if (!x) continue; const o = B[ad] = { b: null, bas: 0 }; return o.h = (async () => { try { const d = atob(x), u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); const b = await cozer().decodeAudioData(u.buffer); if (!SesPaket.don[ad]) { const c = b.getChannelData(0); let t = 0; for (let i = 0; i < c.length; i += 3) t = Math.max(t, Math.abs(c[i])); let i = 0; while (i < c.length && Math.abs(c[i]) < t * .02) i++; o.bas = Math.max(0, i / b.sampleRate - .002); } o.b = b; } catch (e) { delete B[ad]; } })(); } return Promise.resolve(); }
  const kume = ad => KUME[ad] || (() => { const l = []; for (const p in SesPaket.V) for (const k in SesPaket.V[p]) if (k === ad || k.replace(/\d+$/, '') === ad) l.push(k); return l.length ? KUME[ad] = l : l; })();
  const hazirla = l => Promise.all(l.flatMap(kume).map(coz)); const birak = hep => { const m = SesPaket.V.mac || {}; for (const k in B) if (m[k] && (hep || UZUN.has(k))) delete B[k]; };
  // --- Ses çal --- ad: küme (her seferinde başka örnek). k: kanal, g: düzey, p: yön (-1 sol, 1 sağ), u: uzaklık (0 yakın, 1 uzak), t: gecikme (sn), onc: öncelik
  const calar = () => C && ay.ac && C.state === 'running';
  function cal(ad, { k = 'tep', g = 1, p = 0, u = 0, t = 0, hz = 1, onc = 3, y = .2, sure = 0, atla = 0, zorla = 0, ara } = {}) {
    if (!calar()) return null; const z = C.currentTime + t; if (!zorla && z - (sonC[ad] ?? -99) < (ara ?? ARA[ad] ?? 0)) return null; let l = kume(ad).filter(x => B[x] && B[x].b); if (!l.length) { kume(ad).forEach(coz); return null; }
    if (l.length > 1) l = l.filter(x => x !== sonS[ad]); const q = l[r() * l.length | 0], o = B[q]; if (ay[KANAL[k].ay] <= 0 || !ay.ana) return null;
    let h = havuz.find(x => !x.s); if (!h) { h = havuz.reduce((a, b) => b.onc < a.onc || b.onc === a.onc && b.bit < a.bit ? b : a); if (h.onc > onc) return null; h.s.onended = null; try { h.s.stop(); h.s.disconnect(); } catch (e) {} }
    sonC[ad] = z; sonS[ad] = q; sayac++; const s = C.createBufferSource(), pr = PERDE[ad] ?? (ad[0] === 'd' && ad !== 'dav' ? PERDE.d : .045), hiz = hz * (1 + ar(-pr, pr)), v = g * ar(.9, 1.08) * (1 - .62 * u); s.buffer = o.b; s.playbackRate.value = hiz;
    if (h.kan !== k) { h.p.disconnect(); h.p.connect(K[k].g); h.kan = k; } h.f.frequency.value = u ? 15500 * (1 - u) ** 1.6 + 1100 : 15500; if (h.p.pan) h.p.pan.value = clamp(p, -1, 1) * .8 * gen(); h.e.gain.value = y * (1 + u) * ay[KANAL[k].ay]; h.g.gain.cancelScheduledValues(0); h.g.gain.setValueAtTime(v, z); if (sure) { h.g.gain.setValueAtTime(v, z + sure * .6); h.g.gain.linearRampToValueAtTime(0, z + sure); }
    s.connect(h.f); h.s = s; h.onc = onc; h.bit = z + (sure || (o.b.duration - o.bas - atla) / hiz); s.onended = () => { if (h.s === s) { h.s = null; s.disconnect(); } }; s.start(z, o.bas + atla); if (sure) s.stop(z + sure + .03); return h; }
  const sustur = (h, s, tau = .12) => { if (h && h.s && (!s || h.s === s)) { h.g.gain.cancelScheduledValues(C.currentTime); h.g.gain.setTargetAtTime(0, C.currentTime, tau); try { h.s.stop(C.currentTime + tau * 5); } catch (e) {} } };
  // Kopmasız döngü. Altta kısık ikinci bir kopya farklı yerden ve hızda döner, böylece kalıp yinelenmez; ikisi eşit olsaydı tek tek sesler erir, uğultu motora benzerdi. Dönen d.v(düzey) yumuşak geçer
  function dongu(ad, k = 'amb', cift = 1) { const o = B[ad]; if (don[ad]) return don[ad]; if (!C || !o || !o.b) return null; const g = kaz(0), n = SesPaket.don[ad], ks = []; g.connect(K[k].g); for (let i = 0; i < 1 + cift; i++) { const s = C.createBufferSource(), p = C.createStereoPanner ? C.createStereoPanner() : kaz(); s.buffer = o.b; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + n; s.playbackRate.value = i ? .957 : 1; if (p.pan) p.pan.value = i ? .5 * gen() : 0; const q = kaz(i ? .26 : .97); s.connect(q); q.connect(p); p.connect(g); s.start(0, .2 + r() * n); ks.push(s, p, q); }
    return don[ad] = { g, h: 0, ks, v(x, tau = .5) { if (Math.abs(x - this.h) < .004) return; this.h = x; yumus(g.gain, x, tau); } }; }
  function donguBit(tau = .35) { for (const k in don) { const d = don[k]; delete don[k]; yumus(d.g.gain, 0, tau); d.ks.forEach(s => { if (s.stop) try { s.stop(C.currentTime + tau * 5); } catch (e) {} }); setTimeout(() => { d.ks.forEach(s => s.disconnect()); d.g.disconnect(); }, tau * 6000); } }
  // --- Kısma --- süreli ya da aç/kapa; birkaçı üst üste gelirse en çok kısanı geçerlidir
  function kisUy() { if (!C) return; for (const k in KANAL) { let v = 1; for (const n in kisan) v = Math.min(v, KIS[n][k] ?? 1); if (K[k].kd === v) continue; const in_ = v < (K[k].kd ?? 1); K[k].kd = v; yumus(K[k].d.gain, v, in_ ? .07 : .45); } }
  function kis(ad, sure) { clearTimeout(kisan[ad]); if (sure === 0) delete kisan[ad]; else kisan[ad] = sure ? setTimeout(() => { delete kisan[ad]; kisUy(); }, sure * 1000) : 1; kisUy(); }
  // --- Menü müziği --- uzun kayıt akıştan çalınır, belleğe açılmaz
  let muz = null, muzT = 0;
  function muzik(ac) { clearTimeout(muzT); if (ac && ay.ac && ay.muz > 0 && dokun && C && !document.hidden) { if (!muz) { const x = SesPaket.V.menu && SesPaket.V.menu.muz; if (!x) return; const d = atob(x), u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); const e = new Audio(URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); e.loop = true; muz = { e, g: kaz(0) }; try { C.createMediaElementSource(e).connect(muz.g); } catch (h) { muz = null; return; } muz.g.connect(K.muz.g);
        e.onerror = () => { const m = muz; muz = { g: m.g, e: { paused: true, async play() { if (!this.paused) return; this.paused = false; await coz('muz'); if (this.paused || !B.muz || !B.muz.b) return; const q = this.s = C.createBufferSource(); q.buffer = B.muz.b; q.loop = true; q.connect(m.g); q.start(); }, pause() { this.paused = true; if (this.s) { this.s.stop(); this.s.disconnect(); this.s = null; } } } }; if (!macta) muzik(1); }; } // sayfa ses akışına izin vermiyorsa bellekten çalınır
      if (muz.e.paused) muz.e.play().catch(() => 0); yumus(muz.g.gain, 1, .8); }
    else if (muz && !muz.e.paused) { yumus(muz.g.gain, 0, .3); muzT = setTimeout(() => muz.e.pause(), 1300); } }
  // --- Durum ---
  const uyanik = () => { if (C && C.state !== 'running' && C.state !== 'closed') return C.resume().catch(() => 0); };
  const menu = () => { if (macta || !dokun || !ay.ac) return; SesPaket.yukle('menu').then(ok => { if (!ok || !kur()) return; hazirla(['tik', 'gec', 'sec', 'ok', 'hata', 'bil', 'odul']); if (!macta) muzik(1); }); };
  // --- Arayüz ve kutlama ---
  const bip = (f0, f1, sure, g, t = 0) => { const z = C.currentTime + t, o = C.createOscillator(), k = kaz(0); o.frequency.setValueAtTime(f0, z); o.frequency.exponentialRampToValueAtTime(f1, z + sure); k.gain.setValueAtTime(g, z); k.gain.exponentialRampToValueAtTime(.0008, z + sure); o.connect(k); k.connect(K.sta.g); k.connect(yanki); o.start(z); o.stop(z + sure + .02); };
  return { ay, VAR, KANAL, cal, dongu, donguBit, kis, hazirla, kume, sustur, bip, r, ar, birak, calar, saat: () => C ? C.currentTime : 0,
    // İlk dokunuşta açılır, tarayıcılar sesi ancak dokunuştan sonra çalar
    uyan() { dokun = 1; if (!ay.ac) return; if (!kur()) return; uyanik(); if (!macta) menu(); },
    // Maç ya da kutlama başlar: müzik çekilir, maç paketi gelir
    async sahne(l) { macta++; const ben = macta; clearTimeout(durT); if (!ay.ac || !kur()) return false; muzik(0); uyanik(); if (!await SesPaket.yukle('mac')) return false; await hazirla(l); return macta === ben; },
    sahneBit() { if (!macta) return; macta = 0; if (!C) return; donguBit(.4); for (const k in kisan) kis(k, 0); havuz.forEach(h => h.bit > C.currentTime + 1.5 && sustur(h, 0, .4)); setTimeout(() => { if (!macta) { birak(); menu(); } }, 1600); clearTimeout(durT); durT = setTimeout(() => !macta && birak(1), 9e4); }, sahnede: () => macta,
    arayuz(ad) { if (macta && ad !== 'tik') return; cal(ad, { k: 'ara', y: 0, onc: 5 }); },
    fisek(g = 1) { if (!calar()) return; bip(120, 34, .5, .4 * g); cal('ag', { k: 'sta', g: .5 * g, hz: .5, zorla: 1, y: .7 }); cal('alk', { k: 'sta', g: .3 * g, t: .3, sure: .8, zorla: 1, hz: 1.6 }); },
    fanfar() { if (!calar()) return; const t = C.currentTime + .01, nota = (n, x, s, g = .05) => [1, 1.004, .5].forEach((k, i) => { const o = C.createOscillator(), q = kaz(0), f = suz('lowpass', 2600); o.type = 'sawtooth'; o.frequency.value = 262 * 2 ** (n / 12) * k; q.gain.setValueAtTime(0, t + x); q.gain.linearRampToValueAtTime(g * (i > 1 ? .7 : 1), t + x + .03); q.gain.setValueAtTime(g * .8, t + x + s * .7); q.gain.linearRampToValueAtTime(0, t + x + s); o.connect(f); f.connect(q); q.connect(K.sta.g); q.connect(yanki); o.start(t + x); o.stop(t + x + s + .05); });
      for (const [n, x, s] of [[0, 0, .16], [0, .18, .16], [4, .36, .16], [7, .54, .5], [4, 1.08, .16], [9, 1.26, .5], [7, 1.8, .3], [12, 2.14, 1.5]]) { nota(n, x, s); nota(n - 5, x, s, .03); } [4, 7, 16].forEach(n => nota(n, 2.14, 1.5, .035)); [0, .36, .54, 1.26, 1.8, 2.14, 2.3, 2.46].forEach(x => cal('dav', { t: x, zorla: 1, g: 1 })); cal('gol', { t: .1, onc: 9, zorla: 1 }); cal('alk', { t: 2.4 }); },
    // --- Ayarlar ---
    ac(v) { ay.ac = v; yazAy(); if (!v) { if (C) { yumus(ana.gain, 0, .03); muzik(0); } if (typeof Spiker === 'object') Spiker.sus(); return; } dokun = 1; if (kur()) { yumus(ana.gain, ay.ana ** 1.4, .05); uyanik(); menu(); } },
    duzey(k, v) { ay[k] = v; yazAy(); if (!C) return; if (k === 'ana') yumus(ana.gain, ay.ac ? v ** 1.4 : 0, .03); for (const n in KANAL) if (KANAL[n].ay === k) yumus(K[n].a.gain, v ** 1.6, .03); if (k === 'muz') muzik(!macta && v > 0); },
    sec(k, v) { ay[k] = v; yazAy(); if (k === 'cik') cikUy(); if (k === 'spkAc' && !v && typeof Spiker === 'object') Spiker.sus(); },
    varsay() { const ac = ay.ac; Object.assign(ay, VAR, { ac }); yazAy(); if (C) { for (const k in VAR) if (typeof VAR[k] === 'number') this.duzey(k, VAR[k]); cikUy(); } },
    // Arka plana geçince her şey susar, dönünce kaldığı yerden sürer
    uyu() { if (typeof Spiker === 'object') Spiker.sus(); if (muz) muz.e.pause(); if (C && C.suspend) C.suspend().catch(() => 0); }, don() { if (!dokun || !ay.ac || !C) return; uyanik(); if (!macta) muzik(1); },
    // Ölçüm: aynı anda çalan ses, bellek (MB), başlatılan ses sayısı
    durum: () => ({ C, son: K.son, durum: C ? C.state : 'yok', calan: havuz.filter(h => h.s).length, dongu: Object.keys(don).map(k => [k, +don[k].h.toFixed(2)]), mb: +(Object.values(B).reduce((a, o) => a + (o.b ? o.b.length * o.b.numberOfChannels * 4 : 0), 0) / 1e6).toFixed(1), sayac, kis: Object.keys(kisan), muzik: !!muz && !muz.e.paused, kan: K }) };
})();
document.addEventListener('visibilitychange', () => document.hidden ? Ses.uyu() : Ses.don());
document.addEventListener('pointerup', () => Ses.uyan()); document.addEventListener('keydown', () => Ses.uyan());
