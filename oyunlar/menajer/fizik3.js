// Şut fiziği: top; yer çekimi, hava direnci ve dönüşün yarattığı yana/aşağı kuvvetle (Magnus) uçar.
// Şutun sonucu maç motorundan gelir; burada o sonuca varan gerçek yörünge, ilk hız çözülerek bulunur.
// Birimler metre ve saniyedir: x sahanın boyu, y yükseklik, z sahanın eni; orta nokta sıfırdır.
const Fizik = (() => {
  const G = 9.81, YC = .11, ADIM_ = 1 / 120, KD = .0128, KM = .053, KALE = 52.5, uz = Math.hypot;
  // Maç motorunun bir saniyesi 1x hızda .6 sayılır; gerçek saniye = maç süresi / ORAN
  const ORAN = .6;
  function it(p, v, w, dt, o) { // tek adım: kuvvetler, sonra yer
    const s = uz(...v) || 1e-6, W = uz(...w), a = [-KD * s * v[0], -G - KD * s * v[1], -KD * s * v[2]];
    if (W > .5) { const q = W * YC / s, k = KM * Math.min(.45, 1 / (1.15 + .75 / q)) * s / W; a[0] += k * (w[1] * v[2] - w[2] * v[1]); a[1] += k * (w[2] * v[0] - w[0] * v[2]); a[2] += k * (w[0] * v[1] - w[1] * v[0]); }
    if (o && o.yalpa) { const n = o.yalpa * Math.sin(o.t * 9 + o.f); a[2] += n; a[1] += n * .5; } // dönmeyen topun titremesi
    for (let i = 0; i < 3; i++) { v[i] += a[i] * dt; p[i] += v[i] * dt; }
    if (p[1] < YC) { p[1] = YC; if (o && o.yerden) v[1] = 0; else if (v[1] < -.7) { v[1] *= -.58; v[0] *= .82; v[2] *= .82; w[0] = kar_(w[0], v[2] / YC, .5); w[2] = kar_(w[2], -v[0] / YC, .5); w[1] *= .7; } else { v[1] = 0; const f = Math.max(0, 1 - dt * (.35 + 1.2 / Math.max(.3, uz(v[0], v[2])))); v[0] *= f; v[2] *= f; w[0] = v[2] / YC; w[2] = -v[0] / YC; w[1] *= 1 - dt; } } }
  const kar_ = (a, b, t) => a + (b - a) * t;
  // Verilen sürede hedefe varan ilk hız
  function coz(a, b, w, T, o) { const v = [0, 1, 2].map(i => (b[i] - a[i]) / T); if (!o.yerden) v[1] += G * T / 2; for (let n = 0; n < 12; n++) { const p = [...a], u = [...v], q = [...w], N = Math.max(1, Math.round(T / ADIM_)); if (o.yerden) u[1] = 0; for (let i = 0; i < N; i++) { o.t = i * ADIM_; it(p, u, q, T / N, o); } let h = 0; for (let i = 0; i < 3; i++) { if (i === 1 && o.yerden) continue; const e = b[i] - p[i]; v[i] += e / T; h += Math.abs(e); } o.fark = h; if (h < .004) break; } if (o.yerden) v[1] = 0; return v; }

  // e: şut (res, g, pt), bas: topun yeri, kal: kalecinin yeri, hz: motorun seçtiği yan hedef (metre, orta sıfır)
  function sut(e, bas, kal, hz) {
    const r = zar('sut' + e.g + '/' + e.k + '/' + e.sx + '/' + hz), yon = e.k ? -1 : 1, yan = Math.sign(hz) || 1, KX = yon * KALE; let H, son = e.res, n = null;
    if (son === 'gol') H = [KX, .14 + r() ** 1.3 * 2.02, yan * Math.min(3.36, Math.abs(hz) + .42)];
    else if (son === 'kurtar') { const sr = Math.max(0, uz(bas.x - kal.x, bas.z - kal.z) / 25 - .15), ug = Math.min(2.65, 1.15 + 4 * sr), z = clamp(kal.z + clamp(hz * 1.15 - kal.z, -ug, ug), -3.2, 3.2), d = Math.abs(z - kal.z); H = [kal.x - yon * .42, d < .6 ? .3 + r() * 1.9 : .22 + r() * 1.95, z]; son = d > 1.35 && r() < .5 || d > 2.5 ? 'cel' : 'tut'; }
    else if (son === 'direk') { const a = .2 + r() * .45, c = .07 + YC; if (r() < .4) { n = [-yon * Math.cos(a), Math.sin(a), 0]; H = [KX + n[0] * c, 2.44 + n[1] * c, (r() - .5) * 5.4]; } else { n = [-yon * Math.cos(a), 0, yan * Math.sin(a)]; H = [KX + n[0] * c, .2 + r() * 1.9, yan * 3.66 + n[2] * c]; } }
    else if (son === 'blok') { const g = uz(KX - bas.x, hz - bas.z), q = Math.min(3.4, g * .45) / g; H = [bas.x + (KX - bas.x) * q, .25 + r() * .75, bas.z + (hz - bas.z) * q]; } // önündeki savunmacıya çarpar
    else H = r() < .4 ? [KX, 2.8 + r() * 1.3, clamp(hz * .35, -3.2, 3.2)] : [KX, .15 + r() * 2.4, yan * (4.15 + Math.max(0, Math.abs(hz) - 5) * .42)];
    const a = [bas.x, e.kafa ? 1.95 : YC, bas.z], D = uz(H[0] - a[0], H[2] - a[2]), dx = (H[0] - a[0]) / D, dz = (H[2] - a[2]) / D, q = r();
    // vuruş biçimi: iç falso, dış falso, tepesinden (dalan), sert düz, yerden, plase
    let tip = e.kafa ? 'kafa' : e.pt ? (q < .5 ? 'plase' : q < .8 ? 'sert' : 'falso') : H[1] < .55 && q < .55 ? 'yerden' : D < 9 ? (q < .6 ? 'plase' : 'sert') : q < .46 ? 'falso' : q < .6 ? 'dis' : q < .78 ? 'dalan' : 'sert';
    const hiz = { falso: 23 + r() * 4, dis: 24 + r() * 4, dalan: 25 + r() * 4, sert: 27 + r() * 5, yerden: 22 + r() * 5, plase: 18 + r() * 4, kafa: 15 + r() * 4 }[tip], T = clamp(D / (hiz * .9), son === 'blok' ? .1 : .3, 1.5);
    // falsonun yönü: sağ ayağın içi topu sola, dışı sağa kıvırır; solaklarda tersi
    const ayak = e.ay || 1, tur = { falso: 7.5 + r() * 3, dis: 6 + r() * 2.5, dalan: 1.5, sert: .3, yerden: 0, plase: 2.5 + r() * 2, kafa: .3 }[tip] * Math.PI * 2, wy = tur * ayak * (tip === 'dis' ? -1 : 1), ust = tip === 'dalan' ? 48 : tip === 'falso' ? 9 : tip === 'sert' ? -4 : 0;
    const w = tip === 'yerden' ? [dz * hiz / YC, 0, -dx * hiz / YC] : [dz * ust, wy, -dx * ust], o = { yerden: tip === 'yerden', yalpa: tip === 'sert' && D > 16 ? 3.2 : 0, f: r() * 6, t: 0 };
    if (o.yerden) H[1] = YC; let v = coz(a, H, w, T, o); if (o.fark > .05) { w.fill(0); o.yalpa = 0; v = coz(a, H, w, T, o); if (o.fark > .05) { o.yerden = true; H[1] = YC; v = coz(a, H, w, T, o); } if (tip !== 'kafa') tip = 'sert'; } const yol = [], p = [...a], u = [...v], W = [...w], ilk = uz(...v), N1 = Math.round(T / ADIM_), N = N1 + Math.round(4 / ADIM_); let ag = null; o.t = 0;
    for (let i = 0; i <= N; i++) { yol.push(p[0], p[1], p[2]);
      if (i === N1) { o.yalpa = 0; o.yerden = false; if (son === 'tut') { u.fill(0); break; }
        if (son === 'cel') { const zy = Math.sign(H[2] - kal.z) || 1, vz = 5 + r() * 2.5, kac = Math.max(.12, (4.7 - Math.abs(p[2])) / vz), m = Math.abs(KX - p[0]); u[0] = yon * (Math.sign(p[2]) === zy ? Math.min(7, m / kac) : -2.5); u[1] = 1.2 + r() * 2.6; u[2] = zy * vz; W[0] *= -.3; W[1] = -zy * 20; W[2] *= -.3; }
        if (son === 'blok') { const v = uz(u[0], u[2]) * (.3 + r() * .25), c = Math.atan2(u[2], u[0]) + (r() < .5 ? -1 : 1) * (1.3 + r() * 1.5); u[0] = Math.cos(c) * v; u[2] = Math.sin(c) * v; u[1] = 1.5 + r() * 3.5; W.fill(0); }
        if (n) { const d = u[0] * n[0] + u[1] * n[1] + u[2] * n[2]; for (let j = 0; j < 3; j++) u[j] -= 1.62 * d * n[j]; W[1] *= -.4; } }
      const x0 = p[0], s0 = uz(...u); it(p, u, W, i < N1 ? T / N1 : ADIM_, o); o.t += ADIM_;
      if (i >= N1) { const ic = yon * (p[0] - KX);
        if (e.res === 'gol') { // ağ: esner, topun hızını alır, top içeri düşer
          const der = p[1] > 1.76 ? .9 + (2.44 - p[1]) * 1.75 : 2.1 - (p[1] / 1.76) * .02 - Math.max(0, p[1] - .2) * .5, sin = Math.max(.75, Math.min(der, 2.1)) - YC; if (ic > sin) { if (!ag) ag = { t: (i - N1) * ADIM_, y: p[1], z: p[2], v: s0 }; const g = ic - sin; u[0] -= yon * (g * 900 + 34 * Math.max(0, yon * u[0])) * ADIM_; u[1] *= 1 - 5 * ADIM_; u[2] *= 1 - 7 * ADIM_; if (g > .42) { p[0] = x0; u[0] = -yon * .8; } }
          if (Math.abs(p[2]) > 3.52) { p[2] = Math.sign(p[2]) * 3.52; u[2] *= -.15; } if (p[1] > 2.3) { p[1] = 2.3; u[1] = Math.min(0, u[1]); } if (ic < .5 && yon * u[0] < 0) u[0] *= .8; if (ic < .24 && i > N1 + 6) { p[0] = KX + yon * .24; u[0] = 0; } }
        else if (p[1] < 1.05 && ic > 4.9 && ic < 5.4 && yon * u[0] > 0) { p[0] = x0; u[0] *= -.4; u[2] *= .7; } // reklam panosu
        else if (ic > 10) { p[0] = x0; u[0] *= -.1; u[2] *= .4; } } }
    const son_ = yol.length / 3 - 1;
    // sapma: topun düz çizgiden en çok ne kadar ayrıldığı (metre)
    let sap = 0; for (let i = 0; i <= N1; i++) { const x = yol[i * 3] - a[0], z = yol[i * 3 + 2] - a[2]; sap = Math.max(sap, Math.abs(x * dz - z * dx)); }
    return { yol, T, tip, son, ayak, w, ag, sap, hedef: H, yon, kmh: Math.round(ilk * 3.6),
      yer(t) { const f = clamp(t < T ? t / T * N1 : N1 + (t - T) / ADIM_, 0, son_), i = Math.min(son_ - 1, f | 0) * 3, q = f - i / 3; return { x: kar_(yol[i], yol[i + 3], q), y: kar_(yol[i + 1], yol[i + 4], q), z: kar_(yol[i + 2], yol[i + 5], q) }; } }; }

  // Kalecinin hamlesi: topla buluşacağı yer ve an bilinir; sıçrayış o ana yetişecek ilk hızla başlar, sonrası serbest düşüştür
  const UZAN = 1.24, YAT = .2; // kalçadan ellere uzaklık, yan yatarken kalça yüksekliği
  function kaleci(u, k) { if (u.son === 'blok') return null; // k: {x, z} kalecinin yeri
    const yon = u.yon, KX = k.x - yon * .42; let tc = u.T; if (u.son !== 'tut' && u.son !== 'cel') { let a = 0, b = u.T; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if ((u.yer(m).x - KX) * yon < 0) a = m; else b = m; } tc = (a + b) / 2; }
    const top = u.yer(tc), yan = Math.sign(top.z - k.z) || 1, kurt = u.son === 'tut' || u.son === 'cel'; let D = Math.abs(top.z - k.z); if (!kurt && D > 4.3) return null; // yetişilmez: bakakalır
    let cy = top.y, cz = D; if (!kurt) { cz = Math.min(D - (u.son === 'gol' ? .42 : .3), 2.95); cy = Math.min(cy, 2.35); if (cz < .3) cz = .3; }
    const dal = cz > .62, s = { t: 0, tc, yan, top, kurt, son: u.son, dal, x0: k.x, x1: kurt ? top.x + yon * .34 : k.x - yon * .1, z0: k.z, D: cz, cy };
    if (!dal) { s.hy = cy > 1.95 ? cy - 1.02 : cy < .75 ? .5 : .86; s.dz = cz * .8; s.zip = cy > 1.95; if (s.zip) { s.vy = Math.sqrt(2 * G * Math.max(.05, s.hy - .9)); s.t1 = tc - s.vy / G; s.tl = tc + s.vy / G; } else { s.t1 = Math.max(.02, tc - .34); s.tl = tc; } s.kalk = s.tl + .45; s.bit = s.kalk + (cy < .75 ? .8 : .5); return s; }
    let hy = clamp(.3 + (cy - .2) * .56, .3, 1.42), aci = Math.acos(clamp((cy - hy) / UZAN, -.1, .92)), git = cz - UZAN * Math.sin(aci); if (git < .12) { git = .12; aci = Math.min(aci, Math.asin(clamp((cz - .12) / UZAN, .3, 1))); }
    const adim = Math.min(.45, git * .3), uc = git - adim, tf = clamp(Math.max(uc / 4.4, .2), .2, Math.max(.2, tc - .1)); s.t1 = Math.max(.04, tc - tf); const f = tc - s.t1; s.y1 = clamp(hy + .12, .5, .88); s.vy = (hy - s.y1 + G * f * f / 2) / f; s.vz = uc / f; s.adim = adim; s.aci = aci; s.hy = hy;
    const b = s.vy, c = s.y1 - YAT; s.tl = Math.max(tc + .02, s.t1 + (b + Math.sqrt(Math.max(0, b * b + 2 * G * c))) / G); s.kalk = s.tl + .75; s.bit = s.kalk + 1.05; return s; }
  // Hamlenin t anındaki gövdesi: kalça yüksekliği, yana gidiş, yatma açısı, evre
  function govdeAn(s, t) { const yum = q => q * q * (3 - 2 * q), o = {};
    if (!s.dal) { const b = Math.max(0, s.tc - .7), q = clamp((t - b) / Math.max(.05, s.tc - b), 0, 1); o.z = s.dz * yum(q); o.aci = 0; if (s.zip) { const a = t - s.t1, c = clamp(1 - Math.abs(t - s.t1 + .1) / .16, 0, 1), i = clamp(1 - Math.abs(t - s.tl - .1) / .18, 0, 1); o.y = a > 0 && t < s.tl ? .9 + s.vy * a - G * a * a / 2 : .9 - .2 * Math.max(c, i); o.hava = a > 0 && t < s.tl; } else { const a = yum(clamp((t - s.t1) / Math.max(.05, s.tc - s.t1), 0, 1)) * (1 - yum(clamp((t - s.kalk) / (s.bit - s.kalk), 0, 1))); o.y = kar_(.86, s.hy, a); o.egil = a * (s.hy < .7 ? 1 : .15); } return o; }
    const ilk = s.aci * .34, hizA = (s.aci - ilk) / Math.max(.05, s.tc - s.t1);
    if (t < s.t1) { const b = Math.max(0, s.t1 - .42), q = clamp((t - b) / (s.t1 - b), 0, 1); o.z = s.adim * yum(q); o.y = kar_(.84, s.y1, q) - .2 * Math.sin(Math.min(1, q * 1.15) * Math.PI) * (s.y1 > .7 ? 1 : .4); o.aci = ilk * q * q; return o; }
    const a = Math.min(t, s.tl) - s.t1; o.z = s.adim + s.vz * a; o.y = Math.max(YAT, s.y1 + s.vy * a - G * a * a / 2); o.hava = t < s.tl; o.aci = Math.min(1.5, ilk + hizA * a);
    if (t >= s.tl) { const b = t - s.tl; o.y = YAT; o.aci = kar_(o.aci, 1.5, clamp(b / .08, 0, 1)); o.z += s.vz * .5 * (1 - Math.exp(-5 * b)) / 5; // yerde sürtünmeyle kayar
      const k = clamp((t - s.kalk) / (s.bit - s.kalk), 0, 1); if (k) { o.kalk = k; o.aci *= 1 - yum(clamp(k / .7, 0, 1)); o.y = k < .5 ? kar_(YAT, .46, yum(k * 2)) : kar_(.46, .92, yum(k * 2 - 1)); } }
    return o; }
  // Pas: D metre uzağa giden topun süresi, yolun ne kadarını aldığı (q) ve yüksekliği (y).
  // yer: çim sürtünmesiyle yavaşlar. ara: biraz daha sert, koşu yoluna. uzun ve orta: atış yayı, uzun topta bir sekme
  function pas(D, tip) { D = Math.max(.5, D); if (tip === 'yer' || tip === 'ara') { const a = 3.4, v1 = tip === 'ara' ? 6.5 : 5 + Math.min(3, D * .08), v0 = Math.sqrt(v1 * v1 + 2 * a * D), T = (v0 - v1) / a; return { T, v0, q: t => { t = Math.min(t, T); return clamp((v0 * t - a * t * t / 2) / D, 0, 1); }, y: t => D > 9 ? .05 * Math.abs(Math.sin(t * 13)) * Math.max(0, 1 - t / T) : 0 }; }
    const orta = tip === 'orta', T1 = orta ? .75 + D * .018 : .62 + D * .03, y1 = orta ? 1.85 : 0, vy = (y1 + G * T1 * T1 / 2) / T1, T2 = orta ? 0 : .34, pay = orta ? 1 : .9, T = T1 + T2, vy2 = G * T2 / 2; // hava direnci: top yolun başında daha hızlıdır
    return { T, v0: uz(D * pay / T1 * 1.15, vy), q: t => { if (t >= T) return 1; if (t < T1) { const u = t / T1; return pay * (u + .15 * u * (1 - u)); } return pay + (1 - pay) * (t - T1) / T2; }, y: t => { if (t < T1) return Math.max(0, vy * t - G * t * t / 2); const u = Math.min(t, T) - T1; return orta ? y1 : Math.max(0, vy2 * u - G * u * u / 2); } }; }
  return { sut, pas, kaleci, govdeAn, ORAN, G, YC };
})();
