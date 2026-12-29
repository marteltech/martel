// Görüntü yönetmeni: maç motorunun (mac.js) hesapladığı eylem zincirini sahada canlandırır.
// Burada hiçbir sonuç üretilmez: kim kime pas verdi, orta nereden geldi, topu kim kaptı motordan gelir.
// Oyuncular rollerine, takım taktiğine, hızlarına ve yorgunluklarına göre yer değiştirir. L canlı maçın görüntü durumudur (arayuz.js).
// Seçilen hızın maç zamanına oranı: 1x gerçek koşu ve pas hızına yakındır
const HIZ_ORAN = { 1: .6, 2: 1.2, 4: 2.6 };
const alan = k => L.M.S[k].xi.map((id, i) => id ? i : -1).filter(i => i >= 0);
const Oynat = (() => {
  const uz = (a, b) => Math.sqrt(a * a + b * b), ad = (k, i) => k + '-' + i, ORAN = Fizik.ORAN;
  // Bir oyuncunun maç zamanındaki en yüksek hızı ve ivmesi (metre)
  function hizi(k, i) { const id = L.M.S[k].xi[i], c = L.hzl ||= {}; let v = c[id]; if (!v || v.m !== L.M.min) { const p = P(id); if (!p) return { v: 11, a: 16, m: 0 }; const d = ozellik(p).d, f = Mac.yorgun(p.c)[0], q = clamp(((d.hiz ? d.hiz[0] : 45) - 35) / 60, 0, 1), w = clamp(((d.ivm ? d.ivm[0] : 45) - 35) / 60, 0, 1); v = c[id] = { v: (6.7 + 2.3 * q) * (.55 + .45 * f) / ORAN, a: (4.2 + 2.6 * w) * (.6 + .4 * f) / ORAN / ORAN, m: L.M.min }; } return v; }
  const hedef = (k, i, x, y, s, sure = 1.4) => { L.hdf[ad(k, i)] = { x: clamp(x, .5, 104.5), y: clamp(y, .5, 67.5), s, t: L.clk2 + sure }; };
  const sahip = (k, i) => L.own && L.own[0] === k && L.own[1] === i;

  // --- Top ---
  // Ayaktan çıkan top: yerden giderse sürtünmeyle yavaşlar, havadan giderse yer çekimiyle iner ve seker (fizik3.js)
  function gonder(k, i, x, y, tip) { const B = L.ball, b = L.own && Saha3.topYer(B.x - 52.5, B.y - 34), x0 = b ? b.x + 52.5 : B.x, y0 = b ? b.z + 34 : B.y, p = Fizik.pas(uz(x - x0, y - y0), tip); MacOlay.yay('PassPlayed', { k: k ?? L.poss, i, x: x0, y: y0, tip, d: uz(x - x0, y - y0) }); if (L.own) L.son = [...L.own]; L.own = null; L.fly = { x: x0, y: y0, tx: x, ty: y, k, i, t: 0, d: p.T * ORAN, p, tip }; }
  const tipi = d => d > 27 ? 'uzun' : 'yer';
  function kisaPas(k, i) { const p = L.pl[k][i], B = L.ball, d = uz(p.x - B.x, p.y - B.y), v = p.vx != null ? .35 : 0; hedef(k, i, p.x + (p.vx || 0) * v, p.y + (p.vy || 0) * v, 0, .9); gonder(k, i, clamp(p.x + (p.vx || 0) * v, 1, 104), clamp(p.y + (p.vy || 0) * v, 1, 67), tipi(d)); }
  function topHareket(dt) { const B = L.ball, f = L.fly;
    if (f && f.u) { f.t += dt; const p = f.u.yer(f.t / ORAN); B.x = p.x + 52.5; B.y = p.z + 34; B.h = (p.y - Fizik.YC) * .4; if (f.t >= f.d) L.fly = null; }
    else if (f) { f.t += dt; const q = f.p.q(f.t / ORAN); B.x = f.x + (f.tx - f.x) * q; B.y = f.y + (f.ty - f.y) * q; B.h = f.p.y(f.t / ORAN) * .4; if (f.t >= f.d) { L.fly = null; B.h = 0; if (f.i != null) { const ks = !!L.ey && L.ey.k !== f.k; L.own = [f.k, f.i]; MacOlay.yay('BallReceived', { k: f.k, i: f.i, x: f.tx, y: f.ty, tip: f.tip, kes: ks }); if (ks && f.tip === 'orta' && L.ph === 'atak') anlat('aKes', { k: f.k, a: L.M.S[f.k].xi[f.i] }); } } }
    else if (L.own) { const p = L.pl[L.own[0]][L.own[1]]; if (!p) return; const v = uz(p.vx || 0, p.vy || 0), n = v > 1 ? [p.vx / v, p.vy / v] : [L.own[0] ? -1 : 1, 0], a = .6 + Math.min(.7, v * .06) * Math.abs(Math.sin(L.clk2 * 7)), q = Math.min(1, dt * 14); B.x += (p.x + n[0] * a - B.x) * q; B.y += (p.y + n[1] * a - B.y) * q; B.h = 0; } }

  // --- Oyuncular ---
  function oyuncular(dt) { const M = L.M, B = L.ball, Y = L.yb ||= { x: B.x, y: B.y }, yq = 1 - Math.exp(-dt * 2); Y.x += (B.x - Y.x) * yq; Y.y += (B.y - Y.y) * yq; const top = L.fly && !L.fly.u && L.fly.i != null ? L.fly.k : L.own ? L.own[0] : L.poss, sans = L.ph === 'sans', e = L.cur, pen = sans && e.pt && !L.shot;
    M.S.forEach((s, k) => { const pl = L.pl[k], rk = L.pl[1 - k], o = M.S[1 - k], don = (x, y) => k ? [105 - x, 68 - y] : [x, y], bn = don(Y.x, Y.y), hucum = top === k, dir = k ? -1 : 1, rol = Mac.roller(s), topY = don(B.x, B.y);
      let cz = 52.5; alan(1 - k).forEach(i => { if (i) cz = Math.max(cz, don(rk[i].x, rk[i].y)[0]); });
      // topa basanlar: herkes değil, taktiğe göre bir ya da iki oyuncu
      const basan = {}; if (!hucum && L.ph !== 'sans' && !(L.own && !L.own[1])) { const l = alan(k).filter(i => i).map(i => [uz(pl[i].x - B.x, pl[i].y - B.y), i]).sort((a, b) => a[0] - b[0]), uzakta = topY[0] > { derin: 58, orta: 72, on: 100 }[s.blok]; if (l[0]) basan[l[0][1]] = uzakta && s.pres !== 'yuksek' ? 7 : { dusuk: 3.4, orta: 2.2, yuksek: 1.5 }[s.pres]; if (l[1] && s.pres === 'yuksek' && !uzakta) basan[l[1][1]] = 4.2; }
      const adam = s.mark === 'adam' ? .7 : .28, rl = !hucum && alan(1 - k).filter(i => i);
      pl.forEach((p, i) => { if (!s.xi[i]) return; const key = ad(k, i), z = hizi(k, i), ov = L.ov[key], h = L.hdf[key]; let x, y, hz = .74, acil = 0; const [a, b] = Mac.yer(s, i, bn[0], bn[1], hucum, cz); x = a; y = b;
        if (!i) { if (sans && k !== e.k) { x = 1.6; if (L.save) y = k ? 68 - L.save : L.save; hz = 1; } }
        else { const f = i * 2.1 + k; if (hucum) { if (rol[i] === 'SF' || rol[i] === 'KF' || rol[i] === 'KNT') { const w = Math.max(0, Math.sin(L.clk2 * .8 + f)) ** 5; if (w > .15 && bn[0] > 38) { x = Math.min(x + w * 9, Math.max(cz - .4, bn[0])); y += Math.sin(f * 3) * w * 5; hz = 1; } } else if (rol[i] !== 'STP') { const w = Math.sin(L.clk2 * .55 + f); x += w * 2.4; y += (topY[1] - y) * .12 * (1 + w); } }
          else if (rl.length) { let en = 9, r = null; for (const j of rl) { const [rx, ry] = don(rk[j].x, rk[j].y), d = uz(rx - x, ry - y); if (d < en) { en = d; r = [rx, ry]; } } if (r && bn[0] < 80) { x += (Math.max(2, r[0] - 1.3) - x) * adam; y += (r[1] + (34 - r[1]) * .06 - y) * adam; } }
          if (basan[i]) { const u = basan[i], gx = 1 - topY[0], gy = 34 - topY[1], g = uz(gx, gy) || 1; x = topY[0] + gx / g * u; y = topY[1] + gy / g * u; hz = s.pres === 'yuksek' ? 1 : .92; acil = 1; }
          if (pen && i !== (k === e.k ? L.i : -1)) { const c = k === e.k ? 1 : 0; x = c ? Math.min(x, 85 - i % 3) : Math.max(x, 20 + i % 3); y = 14 + i * 4; } }
        [x, y] = don(x, y); if (h) { if (L.clk2 > h.t) delete L.hdf[key]; else { x = h.x; y = h.y; hz = h.s ? 1 : .9; acil = 1; } } if (ov) { x = ov.x; y = ov.y; hz = 1; acil = 1; } x = clamp(x, .6, 104.4); y = clamp(y, .6, 67.4);
        // ivmeli koşu: yön ve hız bir anda değişmez, hedefe yaklaşınca yavaşlar
        const dx = x - p.x, dy = y - p.y, d = uz(dx, dy), en = z.v * hz * (acil || d > 14 ? 1 : d > 7 ? .72 : .5), v = d < (acil ? .25 : .9) ? 0 : Math.min(en, d * 2.6), ux = d ? dx / d * v : 0, uy = d ? dy / d * v : 0; p.vx ??= 0; p.vy ??= 0; const ax = ux - p.vx, ay = uy - p.vy, am = uz(ax, ay), al = z.a * dt * (v < uz(p.vx, p.vy) ? 1.7 : 1), q = am > al ? al / am : 1; p.vx += ax * q; p.vy += ay * q; p.x = clamp(p.x + p.vx * dt, -1, 106); p.y = clamp(p.y + p.vy * dt, -1, 69); }); });
    // kimse kimsenin içinden geçmez: yakınlaşan iki oyuncu yana kayar
    const l = L.pl.flatMap((pl, k) => pl.map((p, i) => L.M.S[k].xi[i] ? p : null).filter(Boolean)); for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { const p = l[a], q = l[b], dx = q.x - p.x, dy = q.y - p.y; if (dx > 1.1 || dx < -1.1 || dy > 1.1 || dy < -1.1) continue; const d = uz(dx, dy); if (d < 1.1) { const w = (1.1 - d) * .32 / (d || 1), ex = d ? dx * w : .3, ey = d ? dy * w : .3; p.x -= ex; p.y -= ey; q.x += ex; q.y += ey; } } }

  // --- Eylem zinciri ---
  const kalan = () => L.kuy.length + (L.ey ? 1 : 0);
  // Motorun son dakikasından gösterilecek bölüm: olaya bağlanan kesintisiz hücum. Gol ve büyük şanslar baştan, sıradanlar son pastan
  function kes(ak, n) { const l = []; for (let j = ak.length - 1; j >= 0 && l.length < n; j--) { const a = ak[j]; if (l.length && a.k !== l[0].k) break; l.unshift({ ...a }); if (a.du) break; } return l; }
  // Zincirde sırası gelecek oyuncular, top onlara gelmeden koşularına başlar (topsuz koşu)
  function onKosu() { const l = L.kuy, a = l[0]; if (!a || a.du) return; if (L.pl[a.k][a.i]) hedef(a.k, a.i, a.x, a.y, 1, 2.5); l.forEach((b, m) => { if (m > 2 || !b.ok || b.j == null) return; hedef(b.k, b.j, b.x2 - (b.k ? -1 : 1) * Math.min(9, 2 + m * 4), b.y2, m === 0 || b.ara, 2.5 + m); }); }
  function dagit(r) { const M = L.M, ak = r.ak || [], e = r.ev, sut = e && e.tip === 'sut', hiz = L.sp > 2 ? 1 : 0;
    L.as1 = L.as2 = 0; if (sut || M.karar) { const n = sut ? (e.res === 'gol' || e.g > .2 ? 4 : e.g > .06 ? 3 : e.g < .035 && e.res !== 'kurtar' ? 1 + hiz : 2) - hiz : 3 - hiz; L.kuy = kes(ak, n); if (sut) L.hide = e; else { L.kbek = M.karar; M.karar = null; const D = M.d; if (D && D.du && !L.kbek.pen) L.kuy = [{ t: 'dur', du: D.du, k: D.k, i: D.i, x: D.k ? 105 - D.x : D.x, y: D.k ? 68 - D.y : D.y }]; D && (D.du = null); } L.ph = 'atak'; onKosu(); L.sonra = sut ? () => shoot(e) : () => { M.karar = L.kbek; L.kbek = null; L.ph = 'oyun'; titre(45); L.say = M.karar.b; ctl(); $('#kar').scrollIntoView({ block: 'nearest' }); }; L.at = 0; return; }
    // korner, şut çıkmasa da gösterilir
    { const j = ak.findLastIndex(a => a.du === 'korner' && !a.gor); ak.forEach(a => { a.gor = 1; }); if (j >= 0 && !e) { const a = { ...ak[j] }; L.kuy = [a]; L.ph = 'atak'; L.at = 0; L.sonra = () => { L.ph = 'oyun'; L.acc = .4; feed(); }; anlat('kor', { k: a.k }); return; } }
    if (e) { L.kuy = kes(ak, 1); L.ph = 'atak'; L.at = 0; L.sonra = () => { L.ph = 'oyun'; L.say = evText(e); anlat(e.tip, e); feed(); if (M.need) A.sub(); }; return; }
    if (kalan() < 2) { const l = kes(ak, 2); if (l.length) { l[l.length - 1].son = () => doldur(r.yan); L.kuy.push(...l); return; } } doldur(r.yan); }
  // Duran topta yayın keser: top yerine konur, takımlar dizilir
  function yerles(a) { const B = L.ball; L.fly = null; B.x = clamp(a.x, .3, 104.7); B.y = clamp(a.y, .3, 67.7); B.h = 0; L.yb = { x: B.x, y: B.y }; L.poss = a.k; L.own = [a.k, a.i]; L.hdf = {}; const kor = a.du === 'korner'; L.M.S.forEach((s, k) => { const hu = k === a.k, don = (x, y) => k ? [105 - x, 68 - y] : [x, y], [bx, by] = don(B.x, B.y); let n = 0; L.pl[k] = s.sl.map((z, i) => { let [x, y] = Mac.yer(s, i, kor ? hu ? 92 : 13 : bx, by, hu, 88); if (kor && i) { const uzun = z.pos !== 'O' || n % 2; if (hu ? uzun && n < 6 : n < 8) { const u = n++; x = hu ? 92 + u % 3 * 2.2 : 11 - u % 3 * 2.4; y = 26 + (u * 5 % 17); } } if (!hu && !i) { x = 1.6; y = 34; } if (!hu && !kor && i && uz(x - bx, y - by) < 9.2) x = Math.max(4, bx - 9.2); [x, y] = don(x, y); return { x, y, vx: 0, vy: 0 }; }); });
    const p = L.pl[a.k][a.i]; if (p) { const g = uz(52.5 - B.x, 34 - B.y) || 1; p.x = clamp(B.x + (B.x - 52.5) / g * .8, 0, 105); p.y = clamp(B.y + (B.y - 34) / g * .8, 0, 68); hedef(a.k, a.i, p.x, p.y, 0, 1.2); } L.dyz = .8; }
  // Hücum anlatımı: söylenen, motorun o an oynattığı eylemdir. Bir atakta en çok bir gelişim, bir de son pas cümlesi
  function atakSoz(a, son) { if (L.ph !== 'atak' || L.kbek || L.sp > 2 || a.du) return; const o = { k: a.k, a: L.M.S[a.k].xi[a.i] }, il = a.k ? 105 - a.x : a.x, y = a.k ? 68 - a.y : a.y; if (son) { if (L.as2) return; L.as2 = 1; return anlat(a.ty === 'orta' ? 'aOrta' : 'aAra', o); } if (L.as1 || L.as2) return; if (a.ty === 'sur' && a.ok && Math.random() < .6) { L.as1 = 1; return anlat('aCal', o); } if (il > 58 && Math.abs(y - 34) > 15) { L.as1 = 1; return anlat(y > 34 ? 'aSag' : 'aSol', o); } if (il > 52 && Math.random() < .45) { L.as1 = 1; anlat('aHuc', o); } }
  function basla(a) { L.ey = a; a.t = 0; a.ev = 0; L.poss = a.k; atakSoz(a); if (a.du && L.ph === 'atak') { yerles(a); return; } if (!L.M.S[a.k].xi[a.i]) { bitir(a); return; } if (!sahip(a.k, a.i) && !(L.fly && L.fly.k === a.k && L.fly.i === a.i)) { if (L.own && L.own[0] === a.k && uz(L.pl[a.k][a.i].x - L.ball.x, L.pl[a.k][a.i].y - L.ball.y) < 3.5) L.own = [a.k, a.i]; else if (!L.fly) kisaPas(a.k, a.i); } }
  function bitir(a) { L.ey = null; if (a.son) a.son(); }
  function varis(k, i, x, y) { const p = L.pl[k][i]; return p ? uz(p.x - x, p.y - y) / (hizi(k, i).v * .8) : 0; }
  function eylemOyna(dt) { const a = L.ey; a.t += dt; if (L.dyz > 0) { L.dyz -= dt; return; } if (L.fly) { if (a.ev === 1 && a.al) hedef(...a.al, 1, .4); return; }
    if (a.ev === 1) { // top vardı
      if (a.disari) { if ((a.b = (a.b || 0) + dt) > .5) { const k = 1 - a.k, l = alan(k).filter(i => i || !a.tac), B = L.ball, x = clamp(B.x, .4, 104.6), y = clamp(B.y, .4, 67.6); let i = l[0], en = 1e9; if (a.tac) l.forEach(j => { const d = uz(L.pl[k][j].x - x, L.pl[k][j].y - y); if (d < en) { en = d; i = j; } }); hedef(k, i, x, y, 1, .5); if (uz(L.pl[k][i].x - x, L.pl[k][i].y - y) < 1.4 || a.b > 2.2) { L.own = [k, i]; L.poss = k; bitir(a); } } return; }
      if (a.t > a.bit) bitir(a); return; }
    if (!sahip(a.k, a.i)) { if (!L.own) { L.own = [a.k, a.i]; } else if (a.t > .12) kisaPas(a.k, a.i); return; }
    const B = L.ball, me = L.pl[a.k][a.i], kars = 1 - a.k;
    if (a.t0 == null) { a.t0 = a.t; if (a.j != null && a.x2 != null && a.ok) hedef(a.k, a.j, a.x2, a.y2, a.ara || a.ty === 'orta', 3); if (a.ki != null && a.x2 != null) hedef(kars, a.ki, a.x2, a.y2, 1, 3); if (a.ty !== 'sur') hedef(a.k, a.i, me.x + (a.x - me.x) * .5, me.y + (a.y - me.y) * .5, 0, 1); }
    const gec = a.t - a.t0;
    if (a.ty === 'sur') { hedef(a.k, a.i, a.x2, a.y2, 1, .5); if (uz(me.x - a.x2, me.y - a.y2) < 1.6 || gec > 1.5) bitir(a); return; }
    if (a.ty === 'kap' || a.ty === 'faul') { const q = L.pl[kars][a.ki]; if (!q || !L.M.S[kars].xi[a.ki]) return bitir(a); hedef(kars, a.ki, B.x, B.y, 1, .4); if (uz(q.x - B.x, q.y - B.y) < 1.5 || gec > 1.6) { a.ev = 1; a.bit = a.t + (a.ty === 'faul' ? .45 : .12); if (a.ty === 'kap') { L.own = [kars, a.ki]; L.poss = kars; me.vx *= .3; me.vy *= .3; MacOlay.yay('TackleMade', { k: kars, x: B.x, y: B.y }); } else { me.vx = me.vy = q.vx = q.vy = 0; MacOlay.yay('ContactMade', { k: kars, x: B.x, y: B.y }); MacOlay.yay('FoulCommitted', { k: kars }); } } return; }
    if (a.ty === 'sut' || a.ty === 'dur') return bitir(a);
    // pas ve orta: top, alıcı yetişebilecekken çıkar
    const dis = a.x2 < 0 || a.x2 > 105 || a.y2 < 0 || a.y2 > 68, al = a.ok ? [a.k, a.j] : a.ki != null ? [kars, a.ki] : null, d = uz(a.x2 - B.x, a.y2 - B.y), tip = a.ty === 'orta' ? 'orta' : a.u || d > 32 ? 'uzun' : a.ara ? 'ara' : 'yer', T = Fizik.pas(d, tip).T * ORAN; let x = a.x2, y = a.y2;
    if (al && L.pl[al[0]][al[1]]) { const v = varis(al[0], al[1], x, y); if (gec < .16 || v > T + .1 && gec < .6) return; if (v > T + .25) { const p = L.pl[al[0]][al[1]], q = clamp((T + .15) / v, .35, 1); x = p.x + (x - p.x) * q; y = p.y + (y - p.y) * q; } hedef(al[0], al[1], x, y, 1, 3); a.al = [al[0], al[1], x, y]; } else if (gec < .16) return;
    a.ev = 1; a.bit = 0; if (a.ty === 'orta' || a.ara && a.ok) atakSoz(a, 1); if (dis || !al) { a.disari = 1; gonder(null, null, x, y, tip); } else gonder(al[0], al[1], x, y, tip); }

  // Eylem yokken aynı takım topu sakince çevirir: yakındaki, çoğunlukla geriye ya da yana paslar
  function cevir(dt) { if ((L.pass -= dt) > 0 || L.fly) return; const M = L.M, B = L.ball, k = L.own ? L.own[0] : L.poss, s = M.S[k]; L.pass = (.75 + Math.random() * .8) * { dusuk: 1.25, normal: 1, yuksek: .8 }[s.tempo]; const cur = L.own ? L.own[1] : -1, dir = k ? -1 : 1, w = alan(k).filter(i => i !== cur && (i || Math.random() < .12)).map(i => { const p = L.pl[k][i], d = uz(p.x - B.x, p.y - B.y); let y = 9; alan(1 - k).forEach(j => { const q = L.pl[1 - k][j]; y = Math.min(y, uz(q.x - p.x, q.y - p.y)); }); return [i, Math.abs(d - 13) / 12 + Math.max(0, dir * (p.x - B.x) - 6) / 9 + Math.max(0, 4 - y) * .4 + Math.random() * 1.3]; }).sort((a, b) => a[1] - b[1]); if (w[0]) kisaPas(k, w[0][0]); }

  function adim(dt) { L.clk2 = (L.clk2 || 0) + dt; L.hdf ||= {}; L.kuy ||= [];
    oyuncular(dt); topHareket(dt); L.t += dt;
    if (L.ph === 'oyun' || L.ph === 'atak') {
      if (!L.ey && L.kuy.length) { const a = L.kuy.shift(); a.ty = a.t; basla(a); if (L.kuy[0]) { const b = L.kuy[0]; if (b.ok && b.j != null) hedef(b.k, b.j, b.x2 + (b.k ? 1 : -1) * 4, b.y2, 1, 1.8); else if (b.t === 'sut' && a.j !== b.i) hedef(b.k, b.i, b.x, b.y, 1, 2); } } if (L.ey) eylemOyna(dt);
      if (L.ph === 'atak') { L.at += dt; if (!kalan() && !L.fly || L.at > 11) { L.ey = null; L.kuy = []; const f = L.sonra; L.sonra = null; f(); } }
      else { if (!kalan()) cevir(dt); return 1; } }
    return 0; }
  const temizle = () => { L.kuy = []; L.ey = null; L.hdf = {}; L.fly = null; };
  return { adim, dagit, temizle, kisaPas, gonder, hizi };
})();

// --- Şut ---
function shoot(e, sus) { if (!sus && e.g > .28) anlat('buyuk', e); if (e.pt) anlat('penalti', e); const s = L.M.S[e.k], gx = e.k ? 0 : 105, i = Math.max(0, s.xi.indexOf(e.a)), dir = e.k ? -1 : 1; L.hide = e; L.cur = e; L.ph = 'sans'; MacOlay.yay('ChanceCreated', { e, k: e.k }); L.t = 0; L.i = i; L.shot = false; L.ger = 0; L.hdf = {}; L.kuy = []; L.ey = null; e.ay = zar('ayak' + e.a)() < .74 ? 1 : -1;
  if (e.pt) { e.sx = gx - dir * 11; e.sy = 34; } else if (e.sx == null) { e.sx = gx - dir * clamp(25 - e.g * 45 + (rnd() - .5) * 6, 6, 27); e.sy = 34 + (rnd() - .5) * Math.max(6, 30 - e.g * 40); } else { e.sx = clamp(e.sx, 1.5, 103.5); e.sy = clamp(e.sy, 2, 66); }
  const p = L.pl[e.k][i], B = L.ball; L.ov = { [e.k + '-' + i]: { x: e.sx - dir * .5, y: e.sy } }; // e.sx, e.sy: motorun hesapladığı vuruş yeri
  if (e.pt) { B.x = e.sx; B.y = 34; B.h = 0; L.fly = null; L.own = null; L.pl[e.k][i] = { ...p, x: e.sx - dir * 2.6, y: 34, vx: 0, vy: 0 }; }
  else { const u = Math.hypot(p.x - e.sx, p.y - e.sy), benim = L.own && L.own[0] === e.k && L.own[1] === i, bu = Math.hypot(B.x - e.sx, B.y - e.sy); if (!benim && bu > 14) { if (u > 9) { p.x = e.sx - dir * 5; p.y = clamp(e.sy + (p.y > e.sy ? 5 : -5), 2, 66); p.vx = p.vy = 0; } Oynat.gonder(e.k, i, e.sx - dir * .4, e.sy, e.kafa || bu > 24 ? 'orta' : 'yer'); } else { if (u > 13) { p.x = e.sx - dir * 5; p.y = clamp(e.sy + (p.y > e.sy ? 4 : -4), 2, 66); p.vx = p.vy = 0; if (benim) { B.x = p.x + dir * .6; B.y = p.y; } } /* vuruş yerine yetişemeyecekse yayın keser */ if (!benim) Oynat.kisaPas(e.k, i); if (u > 3) e.kafa = 0; } }
  if (e.res === 'blok') { const l = alan(1 - e.k).filter(j => j), q = L.pl[1 - e.k], dx = gx - e.sx, dy = 34 - e.sy, d = Math.hypot(dx, dy), bx = e.sx + dx / d * 3.4, by = e.sy + dy / d * 3.4, j = l.sort((a, b) => Math.hypot(q[a].x - bx, q[a].y - by) - Math.hypot(q[b].x - bx, q[b].y - by))[0]; if (j) L.ov[(1 - e.k) + '-' + j] = { x: bx, y: by }; } }

function step(dt) { if (L.tekrar) return; const M = L.M, B = L.ball;
  if (Oynat.adim(dt)) { if ((L.acc += dt) > 1) { L.acc = 0;
      if (M.min === 90 && !L.uzd) { L.uzd = 1; anlat('uzat', { d: L.uz }); } if (M.min >= 90 + L.uz) return done();
      if (M.min === 45 && !L.half) { L.half = true; L.run = false; L.say = 'Devre arası'; anlat('ara'); anlat('ara2'); feed(); ctl(); sahne('ara'); return; }
      if (M.min === 45) { anlat('ikinci', { k: 1 - (M.ilk || 0) }); santraKur(1 - (M.ilk || 0)); }
      const r = minute(M); L.say = '';
      if (M.yan) M.yan.forEach(x => { if (x.z || x.m.min >= 90) return; const e = minute(x.m, true).ev; if (e && e.res === 'gol') yaz({ saha: 1, t: `${CLUBS[x.m.S[0].t].ad} ${e.sk.join('–')} ${CLUBS[x.m.S[1].t].ad}, golü atan ${nm(e.a)}.` }, 'saha'), MacOlay.yay('OtherGroundNews'); });
      if (M.yeniPlan != null) anlat('plan', { k: M.yeniPlan });
      Oynat.dagit(r); if (M.min % 4 === 0 && L.tab === 'taktik') ctl(); feed(); } }
  else if (L.ph === 'sans') { const e = L.cur;
    const sp = L.pl[e.k][L.i], so = L.ov[e.k + '-' + L.i], bekle = e.pt ? 1.3 : e.kafa ? 0 : .12; const vur = !L.shot && (L.ger > 0 || L.t > bekle && !L.fly && (!so || L.t > 3 || e.kafa || Math.hypot(sp.x - so.x, sp.y - so.y) < (e.pt ? .9 : 1.8)));
    if (vur && (L.ger += dt) >= (e.kafa ? .09 : .17)) { L.shot = true; L.t = 0; L.own = null; const y = e.res === 'gol' ? 34 + (rnd() < .5 ? -1 : 1) * (1.5 + rnd() * 1.4) : e.res === 'kurtar' ? 34 + (rnd() - .5) * 5 : e.res === 'direk' ? 34 + (rnd() < .5 ? -3.7 : 3.7) : e.res === 'blok' ? 34 + (rnd() - .5) * 3 : 34 + (rnd() < .5 ? -1 : 1) * (5 + rnd() * 6);
      const kl = L.pl[1 - e.k][0], b = Saha3.topYer(B.x - 52.5, B.y - 34), u = Fizik.sut(e, b, { x: kl.x - 52.5, z: kl.y - 34 }, y - 34); L.sut = u; // yörünge: fizik3.js
      L.save = e.res === 'blok' ? 34.01 : 34 + clamp(u.hedef[2], -3.4, 3.4) * (e.res === 'gol' ? .6 : e.res === 'dis' && Math.abs(u.hedef[2]) > 5 ? .2 : 1) || 34.01; if (e.res !== 'blok') Gor.vurus(u); L.fly = { x: B.x, y: B.y, t: 0, d: u.T * Fizik.ORAN, u }; MacOlay.yay('ShotTaken', { e, k: e.k, u, x: B.x, y: B.y }); }
    else if (L.shot && !L.fly && L.hide) { L.hide = null; if (e.res === 'gol') { MacOlay.yay('BallHitNet', { e, k: e.k, x: B.x, y: B.y, t: L.sut && L.sut.ag ? Math.min(.25, L.sut.ag.t * Fizik.ORAN / HIZ_ORAN[L.sp]) : 0 }); L.sh = [...e.sk]; Gor.kutla(e.k); Gor.bant('gol', e); sevincYeri(e); } L.say = e.res === 'gol' ? 'GOL! ' + nm(e.a) : { kurtar: 'Kaleci kurtardı', direk: 'Direk!', dis: 'Az farkla aut', blok: 'Savunma engelledi' }[e.res]; L.t = 0; { const z = L.sut ? Math.abs(L.sut.hedef[2]) : 9, ust = L.sut ? L.sut.hedef[1] : 9; anlat(e.res !== 'dis' ? e.res : z < 5.2 && ust < 3.3 && Math.random() < .7 ? 'disA' : Math.abs((e.k ? 0 : 105) - e.sx) > 23 && Math.random() < .6 ? 'disU' : 'dis', e); } if (e.res === 'gol') { if (e.b && rnd() < .45) anlat('asist', e, 'gol'); else if (rnd() < .85) anlat('gol2', e, 'gol'); } feed(); }
    else if (L.shot && !L.hide && L.t > (e.res === 'gol' ? L.grup ? 6 : 4.2 : e.res === 'kurtar' ? 1.6 : e.res === 'blok' ? .8 : 1.3)) { if (e.res === 'gol' && L.tkE !== e) { L.tkE = e; if (L.sp < 4 && L.tab === 'mac' && (L.tekrar = Saha3.tekrarKur())) return tekrarGor(1); } L.ph = 'oyun'; L.grup = null; L.ov = {}; L.hdf = {}; L.save = 0; L.acc = .4; L.pass = e.res === 'kurtar' ? 1.1 : .6; L.poss = 1 - e.k; if (M.need) A.sub();
      if (e.res === 'gol') santraKur(1 - e.k); else { let i = 0; if (e.res === 'blok') { let en = 1e9; alan(1 - e.k).forEach(j => { const p = L.pl[1 - e.k][j], d = Math.hypot(p.x - B.x, p.y - B.y); if (d < en) { en = d; i = j; } }); } L.own = [1 - e.k, i]; } } } }
// Santra: takımlar kendi yarı alanına dizilir
// Golü atan köşeye doğru koşar, sevincini orada yapar; arkadaşları kameranın önünü kapatmadan arkasında ve yanlarında toplanır
// Toplu sevinç (sevinc.js, T): yeri, yönü ve kimin hangi yerde duracağı. Yönü kameranın geldiği yandır
const grupYer = (g, i) => { const y = Sevinc.T[g.ad].yer(i, g.N, g.t), s = Math.sin(g.a), c = Math.cos(g.a); return [g.cx + y[1] * s + y[0] * c, g.cz + y[1] * c - y[0] * s, g.a + y[2], ...y.slice(3)]; };
function sevincGrup(e, X, Y) { const M = L.M, t = M.S[e.k].t, l = alan(e.k).filter(j => j && j !== L.i); let ad = l.length > 2 && Sevinc.grup(t, t === G.me ? G.tsv : '', M.min, e.sk[e.k] - e.sk[1 - e.k], e.a); if (!ad) return null;
  const s = e.k ? 1 : -1, a = Math.atan2(s * .58, .81), q = L.pl[e.k][L.i], fx = -s * 52.5, kes = Ayar.an && Ayar.kam !== 'tepe'; if (ad === 'bayrak' && !kes && Math.hypot(q.x - 52.5 - fx, q.y) > 25) ad = 'halka';
  const g = { ad, k: e.k, a, cx: clamp(X - 52.5, -48, 48), cz: clamp(Y - 34, -30, 26), N: Math.min(Sevinc.T[ad].n, l.length + 1), t: 0, on: 0, sl: { [L.i]: 0 } }; if (ad === 'bayrak') { g.cx = fx - .42 * Math.cos(a); g.cz = -34 + .42 * Math.sin(a); g.tut = [fx, 1.14, -34]; }
  // herkes en yakın boş yere gider
  for (let i = 1; i < g.N; i++) { const [x, z] = grupYer(g, i); let en = 1e9, b = 0; for (const j of l) { const p = L.pl[e.k][j], d = Math.hypot(p.x - 52.5 - x, p.y - 34 - z); if (g.sl[j] == null && d < en) { en = d; b = j; } } g.sl[b] = i; } return g; }
function sevincYeri(e) { const q = L.pl[e.k][L.i], yon = e.k ? -1 : 1, dx = (e.k ? 4 : 101) - q.x, dy = 7 - q.y, d = Math.hypot(dx, dy) || 1, r = Math.min(11, d), sv = Sevinc.L[Sevinc.sec(P(e.a))], kay = sv.kay && !sv.onden, a0 = sv.onden ? Math.atan2(-dy, -dx) : Math.atan2(-.81, yon * .58); let n = 0, X = q.x + dx / d * r, Y = q.y + dy / d * r; const G_ = L.grup = sevincGrup(e, X, Y);
  if (G_) for (const j in G_.sl) { const [x, z] = grupYer(G_, G_.sl[j]); L.ov[e.k + '-' + j] = { x: x + 52.5, y: z + 34 }; }
  alan(e.k).forEach(j => { if (!j || G_ && G_.sl[j] != null) return; if (G_) { if (G_.ad === 'bayrak') { L.ov[e.k + '-' + j] = { x: clamp(G_.cx + 52.5 - yon * (3 + n * 3), 1, 104), y: G_.cz + 34 + 17 + n % 2 * 3 }; n++; return; } const a = Math.atan2(-Math.cos(G_.a), -Math.sin(G_.a)) + (n % 2 ? 1 : -1) * (.35 + (n >> 1) * .5); n++; L.ov[e.k + '-' + j] = { x: clamp(G_.cx + 52.5 + Math.cos(a) * 4.4, .5, 104.5), y: clamp(G_.cz + 34 + Math.sin(a) * 4.4, .5, 66.5) }; return; } if (j === L.i) { L.ov[e.k + '-' + j] = { x: X, y: Y }; return; } const s = n % 2 ? 1 : -1, m = n >> 1, a = a0 + s * (kay ? 1.1 + m * .3 : .2 + m * .3), R = (kay ? 3.6 : 2.7) + (n * 7 % 4) * .4; n++; L.ov[e.k + '-' + j] = { x: clamp(X + Math.cos(a) * R, 1, 104), y: clamp(Y + Math.sin(a) * R, 1.5, 66.5) }; });
  // gol yiyenler sevincin içinde durmaz, kale tarafında kalır
  if (G_) { X = G_.cx + 52.5; Y = G_.cz + 34; } L.pl[1 - e.k].forEach((p, j) => { if (j && G_) { if (Math.hypot(p.x - X, p.y - Y) < 30) L.ov[(1 - e.k) + '-' + j] = { x: clamp(X - yon * (2 + j % 5 * 4), 3, 102), y: Math.min(Y + 14 + j % 3 * 4, 67) }; } else if (j && Math.hypot(p.x - X, p.y - Y) < 13) L.ov[(1 - e.k) + '-' + j] = { x: clamp(X + yon * (9 + j % 3 * 2), 3, 102), y: clamp(Y + (j % 5 - 1) * 5, 6, 62) }; }); }
function santraKur(k) { const M = L.M, B = L.ball; L.pl = M.S.map((s, t) => s.sl.map(z => { const b = base(t, z); return { x: 52.5 + (b.x - 52.5) * .92 + (t ? 6 : -6), y: b.y, vx: 0, vy: 0 }; })); B.x = 52.5; B.y = 34; B.h = 0; L.yb = { x: 52.5, y: 34 }; Oynat.temizle(); L.poss = k; const i = M.S[k].sl.findLastIndex((z, i) => M.S[k].xi[i]); L.own = i > 0 ? [k, i] : null; if (i > 0) { L.pl[k][i].x = 52.5 + (k ? 1 : -1); L.pl[k][i].y = 34; } }
